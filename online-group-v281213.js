(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
let groups=[],active=null,qty=1,delivery='門市取貨',loading=false,selected=new Set();
const GROUP_CACHE_KEY='wanye:group-kuji:v281219';
const GROUP_CACHE_TTL=15*1000;
let lastLoadedAt=0;
function readGroupCache(){
  try{
    const raw=localStorage.getItem(GROUP_CACHE_KEY); if(!raw)return null;
    const d=JSON.parse(raw); if(!d||!Array.isArray(d.items))return null;
    return d;
  }catch(e){return null}
}
function writeGroupCache(items){
  try{localStorage.setItem(GROUP_CACHE_KEY,JSON.stringify({ts:Date.now(),items:items||[]}))}catch(e){}
}
function useGroupCache(){
  const d=readGroupCache(); if(!d||!d.items.length)return false;
  groups=d.items; lastLoadedAt=Number(d.ts||0); renderGroups();
  const c=$('#groupCount');if(c)c.textContent=String(groups.length);
  return true;
}

function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function money(v){return 'NT$ '+Math.round(Number(v||0)).toLocaleString('zh-TW')}
function rpcRead(name,args=[]){if(!window.WANYE_RPC)throw Error('RPC 尚未載入');return WANYE_RPC.read(name,args,30000)}
function rpcWrite(name,args=[]){if(!window.WANYE_RPC)throw Error('RPC 尚未載入');return WANYE_RPC.write(name,args,18000)}
function arr(v){return Array.isArray(v)?v:[]}
function nums(v){return arr(v).map(x=>Number(typeof x==='object'?(x.number??x.no??x.ticketNo):x)).filter(n=>Number.isFinite(n)&&n>0)}
function prizeItems(x){
  const raw=arr(x?.prizes).length?x.prizes:(arr(x?.prizeList).length?x.prizeList:(arr(x?.prizeItems).length?x.prizeItems:[]));
  return raw.map((p,i)=>({grade:String(p.grade||p.rank||p.prize||p.label||String.fromCharCode(65+i)+'賞'),name:String(p.name||p.title||p.prizeName||''),imageUrl:String(p.imageUrl||p.image||''),back:String(p.imageFallbackUrl||''),qty:Number(p.originalQty??p.qty??p.quantity??0)})).filter(p=>p.grade||p.name);
}
function boardItems(x){
  const raw=arr(x?.board).length?x.board:(arr(x?.groupBoard).length?x.groupBoard:(arr(x?.tickets).length?x.tickets:[]));
  const target=Math.max(0,Number(x?.groupTargetQty||x?.total||x?.totalDraws||0));
  const reserved=new Set(nums(x?.groupReservedNumbers||x?.reservedNumbers||x?.selectedNumbers));
  const byNo=new Map();
  raw.forEach((b,i)=>{
    const n=Number(b?.number??b?.no??b?.ticketNo??i+1); if(!n)return;
    const status=String(b?.status||'');
    byNo.set(n,{number:n,status,grade:String(b?.grade||b?.prize||''),name:String(b?.name||b?.prizeName||''),imageUrl:String(b?.imageUrl||''),reserved:reserved.has(n)||/已選|保留|預約|reserved/i.test(status),opened:/已開|開獎|opened|revealed/i.test(status)||!!b?.grade});
  });
  const total=Math.max(target,...byNo.keys(),0);
  for(let n=1;n<=total;n++) if(!byNo.has(n))byNo.set(n,{number:n,status:'',grade:'',name:'',imageUrl:'',reserved:reserved.has(n),opened:false});
  return [...byNo.values()].sort((a,b)=>a.number-b.number);
}
function groupItems(raw){
  const items=raw&&Array.isArray(raw.items)?raw.items:(Array.isArray(raw)?raw:[]);
  return items.filter(x=>String(x.publicMode||'')==='group');
}
function stateOf(x){
  const b=boardItems(x),opened=b.filter(n=>n.opened).length,target=Math.max(0,Number(x.groupTargetQty||x.total||0)),reserved=Math.max(0,Number(x.groupReservedQty||0)),remain=Math.max(0,Number(x.remaining??(target-reserved)));
  if(opened>0)return {key:'opened',label:'開獎中',remain};
  if(x.closed||remain<=0)return {key:'ready',label:'集單完成',remain};
  return {key:'open',label:'集單中',remain};
}
function switchMode(mode,scroll){
  if(!['regular','timed','group','japan'].includes(mode))mode='timed';
  $$('.ok-tab').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));$$('.ok-tab').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  ['regular','timed','group','japan'].forEach(id=>{const el=document.getElementById(id);if(el)el.classList.toggle('is-active',id===mode)});
  if(mode==='group')loadGroups(false);
  if(mode==='timed'&&window.WANYE_LOAD_TIMED)window.WANYE_LOAD_TIMED();
  const mobile=window.matchMedia&&window.matchMedia('(max-width:820px)').matches;
  if(scroll){
    requestAnimationFrame(()=>{
      const el=mobile?$('.ok-tabs'):document.getElementById(mode);
      if(!el)return;
      const y=Math.max(0,el.getBoundingClientRect().top+(window.scrollY||window.pageYOffset||0)-(mobile?64:16));
      try{window.scrollTo({top:y,left:0,behavior:mobile?'auto':'smooth'})}catch(e){window.scrollTo(0,y)}
    });
  }
  try{
    const u=new URL(location.href);
    u.hash='';
    history.replaceState(null,'',u.pathname+u.search);
  }catch(e){}
}
window.WANYE_SWITCH_ONLINE_MODE=switchMode;

async function loadGroups(force){
  const grid=$('#groupGrid');
  const fallback=readGroupCache();
  if(loading)return;
  if(!force&&lastLoadedAt&&Date.now()-lastLoadedAt<GROUP_CACHE_TTL)return;
  loading=true;
  if(grid&&!groups.length)OK.wait(grid,'正在取得最新集單');
  try{
    const data=await rpcRead('getPublicV283KujiLite',[]);
    const fresh=groupItems(data);
    groups=fresh;lastLoadedAt=Date.now();writeGroupCache(fresh);renderGroups();
    const c=$('#groupCount');if(c)c.textContent=String(groups.length);
    const wanted=new URLSearchParams(location.search).get('group');
    if(wanted&&groups.some(x=>String(x.id)===String(wanted))&&!active)setTimeout(()=>openGroup(wanted),40);
  }catch(e){
    if(!groups.length&&fallback&&Array.isArray(fallback.items)&&fallback.items.length){
      groups=fallback.items;lastLoadedAt=Number(fallback.ts||0);renderGroups();
      const c=$('#groupCount');if(c)c.textContent=String(groups.length);
    }else if(!groups.length&&grid){
      OK.wait(grid,'集單讀取失敗，請按「更新集單」。'+(e&&e.message||''));
    }
  }finally{loading=false}
}
window.WANYE_LOAD_GROUP_KUJI=()=>loadGroups(true);

function renderGroups(){
  OK.grid($('#groupGrid'),groups.map((x,i)=>{
    const target=Math.max(0,Number(x.groupTargetQty||x.total||0)),reserved=Math.max(0,Number(x.groupReservedQty||0)),state=stateOf(x);
    return OK.card({image:x.imageUrl,back:x.imageFallbackUrl,name:x.name||'一番賞集單',state:state.label,tone:{open:'',opened:'hot',ready:'off'}[state.key],price:money(x.price),unit:'／抽',facts:[['截止',x.groupCloseDate||'看公告']],left:state.key==='open'?'還差 '+state.remain+' 抽':'集滿了',right:'已集 '+reserved+' / '+target,pct:target?reserved/target*100:0,prizes:prizeItems(x).map(p=>({grade:p.grade,name:p.name,image:p.imageUrl,back:p.back})),open:'data-group-open="'+esc(x.id)+'"',cta:state.key==='open'?'看獎項、選號碼':state.key==='opened'?'看開獎':'看集單結果',eager:i<2});
  }),'目前沒有公開中的集單。');
}

async function hydrateGroupDetail(){
  if(!active||!active.publicCode)return;
  if(prizeItems(active).length){active._detailLoaded=true;return;}
  try{
    const d=await rpcRead('getPublicKuji',[active.publicCode]);
    if(d&&typeof d==='object'){
      if(Array.isArray(d.prizes)&&d.prizes.length)active.prizes=d.prizes;
      if(!active.imageUrl&&d.imageUrl)active.imageUrl=d.imageUrl;
      if(!active.name&&d.name)active.name=d.name;
      active._detailLoaded=true;
      renderPrizes();
    }
  }catch(e){console.warn('[group] prize detail fallback',e&&e.message||e)}
}
function renderPrizes(){
  const box=$('#groupPrizeList');if(!box||!active)return;
  const ps=prizeItems(active);
  box.innerHTML=ps.length?'<ul class="ok-prizes">'+ps.map(p=>OK.prize({grade:p.grade,name:p.name||'獎項',image:p.imageUrl,back:p.back,sub:p.qty?p.qty+' 個':''})).join('')+'</ul>':'<p class="ok-empty">獎項資料還沒有上傳。</p>';
}
function renderNumberBoard(){
  const box=$('#groupNumberBoard');if(!box||!active)return;const keep=document.activeElement&&document.activeElement.dataset.groupNumber;
  const b=boardItems(active),open=stateOf(active).key==='open';$('#groupKey').hidden=!open;
  if(!b.length){box.className='';box.innerHTML='<p class="ok-empty">這一套還沒有號碼資料。</p>';return}
  box.className='ok-board';
  box.innerHTML=b.map(n=>{
    const on=selected.has(n.number);
    if(n.opened)return OK.ticket(n.number,'open',n.grade||'已開');
    if(n.reserved&&!on)return OK.ticket(n.number,'taken','已選','disabled',n.number+' 號，已被選走');
    return open?OK.ticket(n.number,on?'on':'free',on?'已選':'','data-group-number="'+n.number+'" aria-pressed="'+on+'"'):OK.ticket(n.number,'blank','');
  }).join('');
  if(keep){const k=box.querySelector('[data-group-number="'+keep+'"]');if(k)k.focus({preventScroll:true})}
}
function openGroup(id){
  active=groups.find(x=>String(x.id)===String(id));if(!active)return;
  qty=1;delivery='門市取貨';selected=new Set();
  const state=stateOf(active);
  $('#groupFormTitle').textContent=active.name||'一番賞集單';
  const target=Number(active.groupTargetQty||active.total||0);$('#groupCover').innerHTML=OK.media({url:active.imageUrl,back:active.imageFallbackUrl,alt:active.name,eager:true},900);$('#groupFormMeta').innerHTML=money(active.price)+' <small>／抽</small>';$('#groupNums').innerHTML='<div><dt>已集</dt><dd>'+Number(active.groupReservedQty||0)+'</dd></div><div><dt>目標</dt><dd>'+target+'</dd></div><div><dt>還差</dt><dd>'+state.remain+'</dd></div>';$('#groupState').textContent=state.key==='open'?'集滿 '+target+' 抽就開團。'+(active.groupCloseDate?'截止 '+active.groupCloseDate+'。':''):state.label+(state.key==='opened'?'，下面看每個號碼的結果。':'，等店家開獎。');
  ['groupName','groupPhone','groupLine','groupLast5','groupNote'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=''});
  $$('.ok-qty').forEach(b=>b.classList.toggle('active',Number(b.dataset.qty)===1));
  $$('#groupDeliver button').forEach(b=>b.classList.toggle('active',b.dataset.delivery==='門市取貨'));
  $('#groupQtyCustom').value='1';$('#groupMsg').textContent='';$('#groupMsg').className='ok-msg';
  renderPrizes();renderNumberBoard();updateSummary();hydrateGroupDetail();
  const order=$('#groupOrderFields'),submit=$('#groupFoot'),qtyArea=$('#groupQtyArea'),go=$('#groupSubmit');if(go){go.disabled=false;go.textContent='送出集單'}
  if(order)order.hidden=state.key!=='open';if(qtyArea)qtyArea.hidden=state.key!=='open';if(submit)submit.hidden=state.key!=='open';
  const modal=$('#groupModal'),card=modal?.querySelector('.ok-sheet');if(modal){modal.classList.remove('hidden');modal.scrollTop=0}if(card)card.scrollTop=0;if(window.WANYE_MOBILE_UI_LOCK)window.WANYE_MOBILE_UI_LOCK();else document.body.style.overflow='hidden';requestAnimationFrame(()=>{if(modal)modal.scrollTop=0;if(card)card.scrollTop=0});
}
function closeGroup(){active=null;selected.clear();$('#groupModal')?.classList.add('hidden');if(window.WANYE_MOBILE_UI_UNLOCK)window.WANYE_MOBILE_UI_UNLOCK();else document.body.style.overflow=''}
window.WANYE_CLOSE_GROUP=closeGroup;

function setQty(n){
  if(!active)return;
  const remain=Math.max(1,Number(active.remaining||stateOf(active).remain||1));
  qty=Math.max(1,Math.min(remain,Number(n||1)));
  $$('.ok-qty').forEach(b=>b.classList.toggle('active',Number(b.dataset.qty)===qty));
  $('#groupQtyCustom').value=String(qty);
  while(selected.size>qty)selected.delete([...selected].pop());
  renderNumberBoard();updateSummary();
}
function toggleNumber(n){
  if(!active||stateOf(active).key!=='open')return;
  n=Number(n);const item=boardItems(active).find(x=>x.number===n);if(!item||item.opened||item.reserved)return;
  if(selected.has(n))selected.delete(n);else{
    if(selected.size>=qty){const msg=$('#groupMsg');msg.textContent='這次抽 '+qty+' 抽，最多選 '+qty+' 個號碼。要多選，請先改抽數。';msg.className='ok-msg bad';return}
    selected.add(n);
  }
  renderNumberBoard();updateSummary();
}
function updateSummary(){
  if(!active)return;
  const total=Math.round(Number(active.price||0)*qty),picked=[...selected].sort((a,b)=>a-b);
  const need=Math.max(0,qty-picked.length);
$('#groupOrderSummary').innerHTML='<strong>'+money(total)+'</strong><span>'+qty+' 抽，'+(picked.length?'號碼 '+picked.join('、'):'請選 '+qty+' 個號碼')+(need&&picked.length?'，還要選 '+need+' 個':'')+'</span>';const c=$('#groupPick');if(c)c.textContent='已選 '+picked.length+' / '+qty;
}
async function submitGroup(){
  if(!active)return;
  const msg=$('#groupMsg'),btn=$('#groupSubmit');
  const name=$('#groupName').value.trim(),phone=$('#groupPhone').value.replace(/\D/g,''),lineId=$('#groupLine').value.trim(),last5=$('#groupLast5').value.replace(/\D/g,'').slice(0,5),note=$('#groupNote').value.trim();
  const custom=Math.floor(Number($('#groupQtyCustom').value||qty));qty=Math.max(1,custom);
  const picked=[...selected].sort((a,b)=>a-b);
  if(picked.length!==qty){msg.textContent='請先在號碼盤選滿 '+qty+' 個號碼。';msg.className='ok-msg bad';return}
  if(!name){msg.textContent='請輸入姓名。';msg.className='ok-msg bad';return}
  if(!/^09\d{8}$/.test(phone)){msg.textContent='手機請輸入 09 開頭 10 碼。';msg.className='ok-msg bad';return}
  if(!lineId){msg.textContent='請輸入 LINE ID。';msg.className='ok-msg bad';return}
  if(last5&&!/^\d{5}$/.test(last5)){msg.textContent='匯款後五碼請輸入 5 位數字。';msg.className='ok-msg bad';return}
  btn.disabled=true;btn.textContent='送出中…';msg.textContent='正在鎖定號碼並建立集單紀錄…';msg.className='ok-msg';
  const requestId='WEBGROUP-'+Date.now()+'-'+Math.random().toString(36).slice(2,8).toUpperCase();
  const numberNote='選號：'+picked.join(',');
  try{
    const r=await rpcWrite('submitKujiGroupOrderV28124',[active.id,{name,phone,lineId,qty,selectedNumbers:picked,numbers:picked,bankLast5:last5,deliveryMethod:delivery,note:[note,numberNote].filter(Boolean).join('｜'),requestId}]);
    msg.innerHTML='集單已送出，編號 <b>'+esc(r.id||'')+'</b><br>選號 <b>'+picked.join('、')+'</b>｜應付 '+money(r.expectedAmount||Number(active.price||0)*qty);
    msg.className='ok-msg ok';btn.textContent='已送出';if(!last5&&window.PN_WALLET)PN_WALLET.after(msg,'KG',r.id,Number(r.expectedAmount||Number(active.price||0)*qty),'online.html?mode=group');
    setTimeout(async()=>{await loadGroups(true);active=groups.find(x=>String(x.id)===String(active?.id))||active;renderNumberBoard()},180);
  }catch(e){
    msg.textContent=e&&e.message||'送出失敗';msg.className='ok-msg bad';btn.disabled=false;btn.textContent='送出集單';
    if(/被選走/.test(msg.textContent)){const id=active.id;await loadGroups(true);const x=groups.find(g=>String(g.id)===String(id));if(x&&active){active=x;boardItems(x).forEach(n=>{if(n.reserved)selected.delete(n.number)});renderNumberBoard();updateSummary()}}
  }
}
document.addEventListener('click',e=>{
  const modeBtn=e.target.closest('.ok-tab');if(modeBtn){switchMode(modeBtn.dataset.mode,true);return}
  const heroLink=e.target.closest('[data-online-mode-link]');if(heroLink){e.preventDefault();switchMode(heroLink.dataset.onlineModeLink,true);return}
  const og=e.target.closest('[data-group-open]');if(og){openGroup(og.dataset.groupOpen);return}
  const q=e.target.closest('.ok-qty');if(q){setQty(q.dataset.qty);return}
  const n=e.target.closest('[data-group-number]');if(n){toggleNumber(n.dataset.groupNumber);return}
  const d=e.target.closest('#groupDeliver button');if(d){delivery=d.dataset.delivery;$$('#groupDeliver button').forEach(b=>b.classList.toggle('active',b===d));return}
  if(e.target.id==='groupModal')closeGroup();
});
document.addEventListener('input',e=>{if(e.target.id==='groupQtyCustom'){qty=Math.max(1,Math.floor(Number(e.target.value||1)));while(selected.size>qty)selected.delete([...selected].pop());$$('.ok-qty').forEach(b=>b.classList.toggle('active',Number(b.dataset.qty)===qty));renderNumberBoard();updateSummary()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#groupModal').classList.contains('hidden'))closeGroup()});
window.WANYE_SUBMIT_GROUP=submitGroup;
// pageshow-v281224: 手機回到線上抽賞頁時固定從頁首開始，避免瀏覽器恢復舊捲動位置。
window.addEventListener('pageshow',()=>{
  const mobile=window.matchMedia&&window.matchMedia('(max-width:820px)').matches;
  if(!mobile)return;
  try{window.scrollTo({top:0,left:0,behavior:'auto'})}catch(e){window.scrollTo(0,0)}
});
window.addEventListener('DOMContentLoaded',()=>{
  const qs0=new URLSearchParams(location.search),qsMode=qs0.get('mode');
  const mode=['regular','timed','group','japan'].includes(qsMode)?qsMode:qs0.get('draw')?'regular':'timed';   // 頑夜抽是主要頁面
  const mobile=window.matchMedia&&window.matchMedia('(max-width:820px)').matches;
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  if(mobile){
    try{window.scrollTo({top:0,left:0,behavior:'auto'})}catch(e){window.scrollTo(0,0)}
    requestAnimationFrame(()=>{try{window.scrollTo({top:0,left:0,behavior:'auto'})}catch(e){window.scrollTo(0,0)}});
    setTimeout(()=>{try{window.scrollTo({top:0,left:0,behavior:'auto'})}catch(e){window.scrollTo(0,0)}},80);
  }
  switchMode(mode,false);
  const groupModeActive=()=>document.getElementById('group')?.classList.contains('is-active');
  window.addEventListener('wanye:live-data',e=>{if(e.detail.action==='getPublicV283KujiLite'&&groupModeActive())loadGroups(true)});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&groupModeActive())loadGroups(true)});
  window.addEventListener('pageshow',()=>{if(groupModeActive())loadGroups(true)});
});
})();