/* 頑夜 TOY｜創角、衣櫃、寵物、造型商城 v28.12.43
 * 創角只有一次，選定後綁定帳號。擁有、價格、扣點、能不能改都由後端判斷，這裡只負責顯示。 */
(function(){
'use strict';
const $=i=>document.getElementById(i),N=window.PX,esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=v=>Math.round(Number(v||0)).toLocaleString('zh-TW');
const token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'';
const DEAD=/失效|重新登入|停用|裝置|重新輸入/,MISSING=/不支援的公開 API|此 API 不允許|is not defined/,KEY='wanye:avatar',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WEAR=[['outfit','服裝'],['hat','帽飾'],['back','背飾'],['hand','手持'],['hair','髮型'],['race','種族']],MAKE=[['race','種族'],['hair','髮型'],['outfit','服裝'],['color','顏色'],['face','表情']],SHOP=[...WEAR,['kind','寵物'],['acc','寵物配件']];
const COLOR=[['cloth','衣服主色',N.CLOTHC],['cloth2','衣服配色',N.CLOTHC],['hairC','髮色',N.HAIRC],['eye','眼睛',N.EYEC],['skin','膚色',N.SKIN]];
const PCOLOR=[['c','主色',N.PETC],['c2','配色',N.PETC],['eye','眼睛',N.EYEC]];
const BY={};Object.entries(N.ITEMS).forEach(([slot,l])=>l.forEach(x=>BY[x[0]]={id:x[0],slot,name:x[1],price:x[2],starter:x.length>3||x[2]===0}));
const START={gender:1,race:'race.human',hair:'hair.bob',outfit:'outfit.dress',hat:'hat.none',back:'back.none',hand:'hand.none',hairC:4,skin:0,eye:1,face:0,cloth:0,cloth2:3};
const STYLE=[{hair:'hair.ahoge',outfit:'outfit.tee',hairC:0},{hair:'hair.bob',outfit:'outfit.dress',hairC:4}];
/* 背包物品圖：形狀:顏色，例如 gem:3。全部原創 */
const HUE=[[2,72,58],[28,86,58],[47,90,60],[125,45,52],[208,72,58],[272,52,60],[338,72,72],[220,12,66]];
const mat=id=>{const[a,b]=id.split(':'),s=N.Sprite(26,26),c=N.ramp(...(HUE[+b]||HUE[7])),w=N.ramp(28,46,44),g=N.ramp(215,14,72),y=N.ramp(45,80,64),L=N.ramp(200,30,94),S=(p,k=c,o={sh:2})=>s.part(p,k,o);
  if(a==='gem'){S([[8,5],[18,5],[23,11],[13,23],[3,11]]);s.tone([[8,5],[18,5],[16,11],[10,11]],1);s.tone([[16,11],[23,11],[13,23]],-1)}
  else if(a==='ore'){S([[5,11],[11,5],[18,6],[23,13],[21,21],[6,22],[2,17]],g);[[8,12],[15,10],[13,17]].forEach(p=>s.stamp(p[0],p[1],['.h.','hcc','.d.'],{h:[c,5],c:[c,3],d:[c,2]}))}
  else if(a==='wood'){S([[3,12],[17,5],[23,9],[23,15],[9,22],[3,18]],w);S(N.oval(6.5,16,4.5,5),c,{sh:1});s.stamp(5,15,['dd','dd'],{d:[c,1]})}
  else if(a==='leaf'){S(N.spline([[22,3,1],[20,15],[11,21],[5,19],[5,12],[12,5]]));s.line([[19,6],[4,22]],c,1)}
  else if(a==='cloth'){S([[3,8],[19,4],[23,17],[7,22]]);s.line([[6,10],[18,7]],c,5);s.line([[8,19],[20,16]],c,5);S([[3,8],[8,7],[7,13]],c,{sh:0})}
  else if(a==='yarn'){S(N.oval(13,13,9.5,9.5));s.line([[6,9],[17,20]],c,1);s.line([[9,6],[20,16]],c,1);s.line([[6,17],[17,6]],c,5);s.line([[20,20],[24,23]],c,3)}
  else if(a==='feather'){S(N.spline([[22,3,1],[21,12],[13,20],[7,20],[6,14],[13,6]]));s.line([[20,5],[3,23]],L,2);s.dot(17,15,c,0);s.dot(9,10,c,0)}
  else if(a==='star'){const p=[];for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,k=i%2?5:11;p.push([13+Math.cos(q)*k,13.5+Math.sin(q)*k])}S(p);s.stamp(10,11,['e..e','e..e'],{e:[c,0]})}
  else if(a==='bottle'){S(N.oval(13,16,8,7.5),L);S([[10,5],[16,5],[16,11],[10,11]],L);S([[9,2],[17,2],[17,6],[9,6]],w,{sh:1});s.paint([[4,14],[22,14],[22,24],[4,24]],c);s.stamp(9,13,['w.','w.'],{w:[L,5]})}
  else if(a==='gear'){for(let i=0;i<8;i++){const q=i*Math.PI/4,x=13+Math.cos(q)*9,z=13+Math.sin(q)*9;S(N.oval(x,z,3,3),c,{sh:1})}S(N.oval(13,13,8,8));S(N.oval(13,13,3.4,3.4),N.ramp(230,20,34),{sh:0,hi:0})}
  else if(a==='candy'){S([[2,7],[8,11],[8,15],[2,19]],c,{sh:1});S([[24,7],[18,11],[18,15],[24,19]],c,{sh:1});S(N.oval(13,13,7,6.5));s.line([[10,8],[10,18]],L,4);s.line([[15,8],[15,18]],L,4)}
  else{S(N.oval(8,8,6.5,6.5));S([[10,12],[13,9],[23,19],[20,22]],c,{sh:1});S([[17,20],[20,17],[22,19],[17,23]],c,{sh:1});S(N.oval(7.5,7.5,2.2,2.2),y,{sh:0})}
  return s};
/* 給任務中心畫獎勵圖 */
const icon=id=>{if(id.includes(':'))return mat(id);const s=N.Sprite(30,24),y=N.ramp(45,88,62),d=N.ramp(28,70,46),k=N.ramp(350,72,58);
  if(id==='ticket'){s.part([[2,4],[28,4],[28,9],[26,12],[28,15],[28,20],[2,20],[2,15],[4,12],[2,9]],y,{sh:1});for(let i=6;i<19;i+=3)s.stamp(20,i,['d'],{d:[d,3]});s.stamp(8,9,['r.r','rrr','.r.'],{r:[k,3]});s.stamp(22,11,['rr','rr'],{r:[k,3]})}
  else if(id==='coupon'){const g=N.ramp(158,56,52),w=N.ramp(150,30,95);s.part([[2,5],[28,5],[28,19],[2,19]],g,{sh:1});s.part([[4,7],[19,7],[19,17],[4,17]],w,{sh:0,line:0});s.stamp(8,8,['..r..','.rrrr','r.r..','.rrr.','..r.r','rrrr.','..r..'],{r:[g,1]});for(let i=7;i<18;i+=3)s.stamp(22,i,['w'],{w:[w,5]})}
  else if(id==='vip'){const p=N.ramp(264,54,60);s.part([[2,5],[28,5],[28,19],[2,19]],p,{sh:1});s.stamp(11,7,['...y...','..yyy..','yyyyyyy','.yyyyy.','.yy.yy.','yy...yy'],{y:[y,4]})}
  else{s.part([[9,3],[20,5],[18,10],[23,13],[17,21],[8,19],[10,13],[6,9]],y,{sh:1});s.stamp(12,10,['r.r','rrr','.r.'],{r:[k,3]})}
  return s};
window.AVATAR_PIC=(id,c)=>{if(/^(shard|ticket|coupon|vip)$/.test(id)||id.includes(':')){tex(icon(id),c);return}const it=BY[id];if(!it)return;tex(it.slot==='kind'?N.pet(N.petLookDNA({kind:id,acc:'acc.none',c:0,c2:1}),2):it.slot==='acc'?N.pet(N.petLookDNA({...((activePet()||{}).look||{c:0,c2:1}),kind:(activePet()||{}).kind||'pet.cat',acc:id}),2):doll({...look,[it.slot]:id}),c)};
const hashTab=()=>({tasks:'task',look:'look',pet:'pet',bag:'bag',craft:'craft',trade:'trade',season:'season',shop:'shop'}[location.hash.slice(1)]||'task'),HASH={task:'tasks',look:'look',pet:'pet',bag:'bag',craft:'craft',trade:'trade',season:'season',shop:'shop'};
let data=null,picked=false,shop=null,expired='',look={...START},saved='',slot='race',tab=hashTab(),busy='',ready=false,seq=0,buying=null,noServer=false,bagKind='all',craftKind='can',extra=null,extraBusy=false,extraErr='';
const authed=()=>!!token()&&expired!==token(),member=()=>authed()&&data&&data.member,making=()=>!!member()&&!data.created,shopOn=()=>!!(member()&&data.created&&data.shopOpen);
const own=id=>{const i=BY[id];if(!i)return false;return making()?i.starter&&i.slot!=='kind':!!(member()&&data.owned.includes(id))};
const priceOf=id=>shop?shop.find(x=>x.id===id):null;
const tex=(s,c)=>{c=c||document.createElement('canvas');c.width=s.W;c.height=s.H;c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
const doll=(l,f)=>N.doll(N.lookDNA(l),f),petS=(p,stage,f)=>N.pet(N.petLookDNA({...p.look,kind:p.kind}),stage,f);
const activePet=()=>member()?data.pets.find(p=>p.id===data.petId)||null:null;

/* ---- 場景 ---- */
let lastBuild='';
function build(){
  const p=activePet(),egg=member()&&data.egg,show=!!member();
  const key=JSON.stringify([show,making(),look,p&&[p.id,p.look,p.adult],egg&&egg.now]);if(key===lastBuild)return;lastBuild=key;
  ISLAND.solo(making());if(!show){ISLAND.me(null);return}
  let ps=0,pf;const f=[0,1,2];
  if(p){ps=p.adult?2:1;pf=f.map(i=>tex(petS(p,ps,i)))}
  else if(egg&&egg.now){ps=1;pf=f.map(i=>tex(petS(egg.now,1,i)))}
  else{const e=tex(N.pet(N.petLookDNA({kind:'pet.cat',acc:'acc.none',c:3,c2:0,mark:1}),0,0));pf=[e,e,e]}
  ISLAND.me(f.map(i=>tex(doll(look,i))),pf,ps);
}
async function island(){
  const K='wanye:island';let d=null;try{const c=JSON.parse(sessionStorage.getItem(K)||'null');if(c&&Date.now()-c.at<300000)d=c.d}catch(e){}
  if(!d){try{d=await WANYE_RPC.read('getIslandV281242',[],30000);try{sessionStorage.setItem(K,JSON.stringify({at:Date.now(),d}))}catch(e){}}catch(e){return}}
  const mine=member()&&data.created?JSON.stringify(orderLook(data.look)):'';ISLAND.people((d.people||[]).filter(p=>JSON.stringify(orderLook(p.look))!==mine));
}

/* ---- 畫面 ---- */
const tryList=()=>['race','hair','outfit','hat','back','hand'].map(s=>look[s]).filter(id=>!own(id));
const tag=id=>{const p=priceOf(id);return own(id)?'':!p?'':p.left===0?'已兌完':num(p.price)+' 點'};
const cards=(l,on)=>l.map(x=>`<button type="button" class="av-card${on(x)?' on':''}" data-item="${x.id}" aria-pressed="${!!on(x)}"><canvas data-c="${x.id}" aria-hidden="true"></canvas><b>${esc(x.name)}</b><small class="${own(x.id)?'own':''}">${making()?'':on(x)&&own(x.id)?'使用中':tag(x.id)}${priceOf(x.id)&&!own(x.id)&&priceOf(x.id).left>0?`，剩 ${priceOf(x.id).left}`:''}</small></button>`).join('');
const all=s=>N.ITEMS[s].map(x=>BY[x[0]]),mine=s=>all(s).filter(x=>own(x.id)),sold=s=>all(s).filter(x=>priceOf(x.id)&&!own(x.id));
const swatch=(list,k,v,g)=>`<div class="av-sw" role="group" aria-label="${g}">${list.map((c,i)=>`<button type="button" data-${k.startsWith('p:')?'pc':'color'}="${k.replace('p:','')}" data-v="${i}" aria-pressed="${i===v}" aria-label="${esc(c[0])}" title="${esc(c[0])}" style="background:hsl(${c[1]} ${c[2]}% ${c[3]}%)"></button>`).join('')}</div>`;
const slotsOf=()=>making()?MAKE:tab==='shop'?SHOP.filter(([k])=>sold(k).length):WEAR.filter(([k])=>mine(k).filter(x=>!/none$/.test(x.id)).length>1||/^(hat|back|hand)$/.test(k)&&mine(k).length>1);
function paint(){
  const m=member(),inn=authed(),mk=making(),done=!!(m&&data.created);
  const hasBag=!!(m&&data.bag);
  if(tab==='shop'&&ready&&!shopOn()||tab==='bag'&&m&&!hasBag||/^(craft|trade|season)$/.test(tab)&&m&&!data.craft)tab='task';
  $('avPoints').textContent=m?num(data.points)+' 點':'';$('avPoints').parentNode.hidden=!done;
  $('avLogin').hidden=inn;$('avLoginText').textContent=expired?'登入已過期，請重新登入。':'任務、換裝和寵物都要先登入會員。';$('avLoginLink').href='./member.html?next='+HASH[tab];
  $('avWait').hidden=!inn||!!m||noServer;$('avSoon').hidden=!(inn&&noServer&&tab!=='task');
  $('avMake').hidden=!mk;$('avTabs').hidden=!(done||inn&&noServer);
  document.querySelectorAll('[data-tab]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.tab===tab);if(b.dataset.tab==='shop')b.hidden=!shopOn();if(b.dataset.tab==='bag')b.hidden=!hasBag;if(/^(craft|trade|season)$/.test(b.dataset.tab))b.hidden=!(m&&data.craft)});
  $('avGender').querySelectorAll('[data-gender]').forEach(b=>b.setAttribute('aria-pressed',picked&&+b.dataset.gender===look.gender));
  $('avTasks').hidden=!((done||inn&&noServer)&&tab==='task');$('avLook').hidden=!(mk&&picked||done&&(tab==='look'||tab==='shop'));$('avPet').hidden=!(done&&tab==='pet');$('avBag').hidden=!(done&&tab==='bag'&&hasBag);$('avCraft').hidden=!(done&&tab==='craft');$('avTrade').hidden=!(done&&tab==='trade');$('avSeason').hidden=!(done&&tab==='season');
  if(!$('avLook').hidden)paintLook();if(!$('avPet').hidden)paintPet();if(!$('avBag').hidden)paintBag();if(!$('avCraft').hidden)paintCraft();if(!$('avTrade').hidden)paintTrade();if(!$('avSeason').hidden)paintSeason();if(done&&/^(season|trade|bag)$/.test(tab)&&data.craft)loadExtra();
  build();bar();
}
function paintLook(){
  const list=slotsOf(),grid=$('avGrid');
  $('avNone').hidden=!!list.length;$('avNone').textContent=tab==='shop'?'目前沒有可以兌換的商品。':'衣櫃裡還沒有其他造型。完成任務就有機會拿到。';
  if(!list.some(x=>x[0]===slot))slot=list.length?list[0][0]:'';
  $('avSlots').innerHTML=list.map(([k,n])=>`<button type="button" data-slot="${k}" aria-pressed="${k===slot}">${n}</button>`).join('');
  if(!slot){grid.innerHTML='';return}
  if(slot==='color'){grid.className='av-colors';grid.innerHTML=COLOR.map(([k,n,l])=>`<div><h3>${n}</h3>${swatch(l,k,look[k],n)}</div>`).join('');return}
  grid.className='av-grid';
  if(slot==='face'){grid.innerHTML=N.FACE.map((n,i)=>`<button type="button" class="av-card${look.face===i?' on':''}" data-color="face" data-v="${i}" aria-pressed="${look.face===i}"><canvas data-f="${i}" aria-hidden="true"></canvas><b>${n}</b></button>`).join('');grid.querySelectorAll('[data-f]').forEach(c=>tex(doll({...look,face:+c.dataset.f}),c));return}
  const items=tab==='shop'&&!making()?sold(slot):mine(slot);
  grid.innerHTML=cards(items,x=>look[slot]===x.id);
  const cur=activePet()||{kind:'pet.cat',look:{c:0,c2:1,mark:0,eye:0}};
  grid.querySelectorAll('[data-c]').forEach((c,i)=>tex(slot==='kind'?N.pet(N.petLookDNA({kind:c.dataset.c,acc:'acc.none',c:[4,9,2,10,6,3,5,1,0][i%9],c2:[0,7,5,4][i%4],mark:i%3===1?1:0,eye:i%5}),2):slot==='acc'?N.pet(N.petLookDNA({...cur.look,kind:cur.kind,acc:c.dataset.c}),2):doll({...look,[slot]:c.dataset.c}),c));
}
function paintPet(){
  const m=member(),egg=m&&data.egg,box=$('avMine');let h='';
  if(egg)h+=`<div class="av-egg"><canvas id="avEgg" aria-hidden="true"></canvas><div><h3>${egg.now?'孵出來了：'+esc(BY[egg.now.kind].name):'你有一顆免費寵物蛋'}</h3>${egg.now?`<p>${N.PETC[egg.now.look.c][0]}色，${N.MARK[egg.now.look.mark]}，稀有度：${N.RARE[egg.now.look.rare]}。還能重抽 ${egg.left} 次，重抽後這隻就不見了。</p><label for="avEggName">幫牠取名（最多 8 個字，之後不能改）</label><input id="avEggName" maxlength="8" autocomplete="off" placeholder="${esc(BY[egg.now.kind].name)}"><div class="av-row"><button class="av-btn go" type="button" data-hatch="keep"${busy?' disabled':''}>留下牠</button><button class="av-btn" type="button" data-hatch="roll"${busy||!egg.left?' disabled':''}>重抽</button></div>`:`<p>孵化後可以免費重抽 ${egg.left} 次，選一隻留下。</p><button class="av-btn go" type="button" data-hatch="roll"${busy?' disabled':''}>${busy?'孵化中…':'孵化'}</button>`}</div></div>`;
  if(m&&data.pets.length)h+=`<h2>我的寵物</h2><div class="av-pets">${data.pets.map(p=>`<article class="${p.id===data.petId?'on':''}"><canvas data-p="${esc(p.id)}" aria-hidden="true"></canvas><div><h3>${esc(p.name)}</h3><p>${esc(BY[p.kind]?.name||'寵物')}${p.look.rare?'，'+N.RARE[p.look.rare]:''}</p><p>${p.adult?'已經長大了':`幼年，再餵 ${p.need-p.growth} 天長大`}</p><div class="av-row"><button class="av-btn" type="button" data-pet="feed" data-id="${esc(p.id)}"${busy||p.fedToday?' disabled':''}>${p.fedToday?'今天餵過了':'餵食'}</button>${p.bathedToday===undefined?'':`<button class="av-btn" type="button" data-pet="bath" data-id="${esc(p.id)}"${busy||p.bathedToday?' disabled':''}>${p.bathedToday?'今天洗過了':'洗澡'}</button>`}${p.id===data.petId?'<span class="av-now">跟著你</span>':`<button class="av-btn" type="button" data-pet="use" data-id="${esc(p.id)}"${busy?' disabled':''}>帶牠出門</button>`}</div><label>配件<select data-dress="${esc(p.id)}"${busy?' disabled':''}>${N.ITEMS.acc.map(x=>BY[x[0]]).filter(x=>own(x.id)).map(x=>`<option value="${x.id}"${p.look.acc===x.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></div></article>`).join('')}</div>`;
  box.innerHTML=h;
  const e=$('avEgg');if(e)tex(egg&&egg.now?petS(egg.now,1,0):N.pet(N.petLookDNA({kind:'pet.cat',acc:'acc.none',c:3,c2:0,mark:1}),0,0),e);
  box.querySelectorAll('[data-p]').forEach(c=>{const p=data.pets.find(x=>x.id===c.dataset.p);tex(petS(p,p.adult?2:1,0),c)});
}
/* ---- 背包 ---- */
const WORN=new Set(['race','hair','outfit','hat','back','hand']),SLOT=Object.fromEntries(SHOP);
function bagList(){
  const wear=data.owned.map(id=>BY[id]).filter(x=>x&&!x.starter&&x.slot!=='kind').map(x=>({id:x.id,name:x.name,desc:SLOT[x.slot],icon:x.id,kind:'wear',slot:x.slot,qty:1}));
  const cps=((extra&&extra.coupons)||[]).map(c=>({id:c.id,name:c.name,desc:`店面消費滿 ${num(c.min)} 元可用，${md(c.end)} 到期。結帳時報手機號碼，請店員幫你用。一筆限用一張。`,icon:'coupon',kind:'ticket',qty:1}));
  return [...data.bag.items,...cps,...wear];
}
function paintBag(){
  const list=bagList(),kinds=[['all','全部'],['mat','材料'],['ticket','票券'],['wear','造型']],show=list.filter(x=>bagKind==='all'||x.kind===bagKind);
  $('avBagKinds').innerHTML=kinds.map(([k,n])=>`<button type="button" data-bagkind="${k}" aria-pressed="${k===bagKind}">${n} ${list.filter(x=>k==='all'||x.kind===k).length}</button>`).join('');
  const box=$('avBagGrid');
  box.innerHTML=show.map(x=>`<button type="button" class="av-slot" data-bagitem="${esc(x.id)}" aria-label="${esc(x.name)}，${num(x.qty)} 個"><canvas data-i="${esc(x.icon)}" aria-hidden="true"></canvas>${x.kind==='wear'?'':`<i>${x.qty>999?'999+':x.qty}</i>`}<b>${esc(x.name)}</b></button>`).join('');
  const cols=getComputedStyle(box).gridTemplateColumns.split(' ').length||4,rows=Math.max(3,Math.ceil(show.length/cols));
  box.insertAdjacentHTML('beforeend','<span class="av-slot" aria-hidden="true"></span>'.repeat(Math.max(0,rows*cols-show.length)));
  box.querySelectorAll('[data-i]').forEach(c=>AVATAR_PIC(c.dataset.i,c));
  $('avBagNone').hidden=!!show.length;
  $('avBagLog').innerHTML=data.bag.log.length?data.bag.log.map(l=>`<li><span>${esc(l.at)}</span><b>${esc(l.name)}</b><em class="${l.delta>0?'in':''}">${l.delta>0?'+':''}${num(l.delta)}</em><span>${esc(l.source)}</span></li>`).join(''):'<li>還沒有紀錄。</li>';
}
function openItem(id){
  const x=bagList().find(i=>i.id===id);if(!x)return;
  const go=x.id==='shard'?['task','去合成抽獎券']:x.id==='ticket'?['trade','去抽獎']:x.kind==='wear'?(x.slot==='acc'?['pet','去幫寵物換上']:['look','去衣櫃換上']):null;
  $('avDlgBody').innerHTML=`<h2>${esc(x.name)}</h2><canvas id="avDlgPic" aria-hidden="true"></canvas><p class="av-sum">${x.kind==='wear'?'已擁有':`持有 <b>${num(x.qty)} 個</b>`}</p>${x.desc?`<p>${esc(x.desc)}</p>`:''}<div class="av-row"><button class="av-btn" type="button" data-close>關閉</button>${go?`<button class="av-btn go" type="button" data-goto="${go[0]}" data-slotto="${x.slot||''}">${go[1]}</button>`:''}</div>`;
  AVATAR_PIC(x.icon,$('avDlgPic'));$('avDlg').setAttribute('aria-label',x.name);$('avDlg').showModal();
}
/* ---- 季票、抽獎、優惠券：打開相關分頁才讀 ---- */
async function loadExtra(force){
  if(extraBusy||(extra||extraErr)&&!force)return;extraBusy=true;const tk=token();
  try{const d=await WANYE_RPC.write('getSeasonV281243',[tk,device()],45000);if(tk===token()){extra=d;extraErr=''}}
  catch(e){extraErr=MISSING.test(e.message||'')?'這個功能正在更新，請晚點再來。':e.message||'讀取失敗。';if(DEAD.test(e.message||'')){expired=tk;data=null}}
  extraBusy=false;paint();
}
const waiting=()=>extraErr?`<p class="av-err" role="alert">${esc(extraErr)}</p><button class="av-btn" type="button" data-extra>重新讀取</button>`:'<p role="status">讀取中…</p>';
const md=d=>String(d||'').slice(5).replace('-','/');
function lane(title,k,l,unit,sub){
  const next=l.tiers.find(t=>l.value<t.at),top=l.tiers[l.tiers.length-1].at;
  return `<section class="av-lane"><h2>${title}</h2><p class="av-lead">${sub}</p><div class="av-prog"><b>${num(l.value)} ${unit}</b><span>${next?`再 ${num(next.at-l.value)} ${unit}，拿${esc(next.rewards.map(r=>r.name).join('、'))}`:'全部達成了'}</span><i><u style="width:${Math.min(100,l.value/top*100)}%"></u></i></div><ol>${l.tiers.map(t=>`<li class="${t.state}"><b>${num(t.at)} ${unit}</b><div>${t.rewards.map(r=>`<span><canvas data-i="${esc(r.icon)}"${r.shiny?' data-shiny="1"':''} aria-hidden="true"></canvas>${esc(r.name)}</span>`).join('')}</div>${t.state==='ready'?`<button class="av-btn go" type="button" data-claim="${k}" data-key="${t.at}"${busy?' disabled':''}>領取</button>`:`<em>${{claimed:'已領取',wait:'退貨期內',closed:'已結束',lock:'還沒達成'}[t.state]}</em>`}</li>`).join('')}</ol></section>`;
}
function paintSeason(){
  const box=$('avSeason');if(!extra){box.innerHTML=waiting();return}
  const s=extra.season;
  box.innerHTML=`<div class="av-pass"><b>${esc(s.name)}</b><span>${md(s.start)} ～ ${md(s.end)}${s.open?'':'，已結束'}</span></div>`+lane('消費獎勵','spend',s.spend,'元',`這一季的累積消費。過了 ${s.hold} 天退貨期就能領，全部送，不用抽。`)+lane('活躍獎勵','active',s.active,'次','簽到、餵寵物、洗澡，每天各算 1 次。不用花錢。')+(extra.gifts.length?`<section class="av-lane"><h2>買就送造型</h2><ol>${extra.gifts.map(g=>`<li class="${g.state}"><b>${esc(g.product)}</b><div><span><canvas data-i="${esc(g.icon)}" aria-hidden="true"></canvas>${esc(g.name)}</span><small>${[g.end?md(g.end)+' 前購買':'',g.left>=0?'剩 '+num(g.left)+' 份':''].filter(Boolean).join('，')}</small></div>${g.state==='ready'?`<button class="av-btn go" type="button" data-claim="gift" data-key="${esc(g.id)}"${busy?' disabled':''}>領取</button>`:`<em>${{claimed:'已領取',wait:md(g.day)+' 可領',lock:'還沒購買',full:'已送完'}[g.state]||''}</em>`}</li>`).join('')}</ol></section>`:'')+lane('收藏獎勵','collect',s.collect,'款','得到過的造型和寵物都算，回收後也不會減少。只有基本款不算。');
  pics(box);
}
function luckyHtml(){
  if(!extra)return '<h2 id="avLucky">抽獎機</h2>'+waiting();
  const k=extra.lucky,n=have('ticket');if(!k.odds.length)return '';
  return `<h2 id="avLucky">抽獎機</h2><div class="av-lucky"><div><canvas data-i="ticket" aria-hidden="true"></canvas><p class="av-sum">你有 <b>${num(n)} 張抽獎券</b></p></div><p>再抽 ${k.pity-k.since} 次內，一定會得到 1 件造型。</p><button class="av-btn go" type="button" data-lucky${busy||n<1?' disabled':''}>${busy==='lucky'?'抽獎中…':n?'用 1 張抽一次':'沒有抽獎券'}</button><details><summary>獎項和機率</summary><table><tbody>${k.odds.map(x=>`<tr><th scope="row">${esc(x.name)}</th><td>${x.chance}%</td></tr>`).join('')}</tbody></table><p>造型從這些裡面隨機一件，不會重複：${esc(k.pool.join('、'))}。全部都有了，就改送抽獎券碎片 10 個。</p></details>${k.log.length?`<details><summary>我的抽獎紀錄</summary><ul class="av-log">${k.log.map(l=>`<li><span>${esc(l.at)}</span><b>${esc(l.text)}</b>${l.status==='已發放'?'':`<span>${l.status==='待領取'?'到店給店員看，就能領取':esc(l.status)}</span>`}</li>`).join('')}</ul></details>`:''}</div>`;
}

/* ---- 合成與商店 ---- */
const have=id=>(data.bag.items.find(x=>x.id===id)||{qty:0}).qty,maxOf=r=>Math.min(20,...r.need.map(n=>Math.floor(have(n.id)/n.qty)));
let luckyId='';
function showPrize(d){
  $('avDlgBody').innerHTML=`<h2>抽到了</h2><canvas id="avDlgPic" aria-hidden="true"></canvas><p class="av-sum"><b>${esc(d.drawn)}</b></p>${d.drawnId==='gift'?'<p>實體獎品請到店裡，向店員報手機號碼領取。</p>':''}<div class="av-row"><button class="av-btn go" type="button" data-close>收下</button></div>`;
  AVATAR_PIC(d.drawnIcon||'ticket',$('avDlgPic'));$('avDlg').setAttribute('aria-label','抽獎結果');$('avDlg').showModal();
}
const rid=()=>'IS-'+Date.now()+'-'+Math.random().toString(36).slice(2);
function paintCraft(){
  const all=data.craft.recipes.map(r=>({...r,own:r.type==='item'&&data.owned.includes(r.item),max:maxOf(r)})),can=r=>r.max>0&&!r.own&&r.left!==0;
  const kinds=[['can','現在可以做',can],['all','全部',()=>true],['mat','加工材料',r=>r.type==='bag'],['wear','造型',r=>r.type==='item'&&!/^pet\./.test(r.item)],['pet','寵物',r=>/^pet\./.test(r.item)],['coupon','優惠券',r=>r.type==='coupon']].filter(k=>k[0]!=='coupon'||all.some(k[2])),pick=kinds.find(k=>k[0]===craftKind);
  $('avCraftKinds').innerHTML=kinds.map(([k,n,f])=>`<button type="button" data-craftkind="${k}" aria-pressed="${k===craftKind}">${n} ${all.filter(f).length}</button>`).join('');
  const list=all.filter(pick[2]).sort((a,b)=>can(b)-can(a)),box=$('avCraftList');
  box.innerHTML=list.length?list.map(r=>{const lack=r.need.filter(n=>have(n.id)<n.qty);return `<article class="av-rec"><canvas data-i="${esc(r.icon)}" aria-hidden="true"></canvas><div><h3>${esc(r.name)}<small>${esc(r.tier)}</small></h3><ul>${r.need.map(n=>`<li class="${have(n.id)>=n.qty?'ok':''}"><canvas data-i="${esc(n.icon)}" aria-hidden="true"></canvas>${esc(n.name)} ${num(have(n.id))} / ${n.qty}</li>`).join('')}</ul>${r.own?'':lack.length?`<p>${lack.map(n=>`${esc(n.name)}：${esc(n.desc||'完成任務拿得到。')}`).join('<br>')}</p>`:''}${r.note?`<p>${esc(r.note)}</p>`:''}${r.left>=0||r.end?`<p>${[r.left<0?'':r.type==='coupon'?'這個月還能做 '+num(r.left)+' 張':'全店剩 '+num(r.left)+' 份',r.end?r.end.slice(5).replace('-','/')+' 結束':''].filter(Boolean).join('，')}</p>`:''}</div><button class="av-btn go" type="button" data-craft="${esc(r.id)}"${busy||!can(r)?' disabled':''}>${r.own?'已擁有':r.left===0?r.type==='coupon'?'這個月做滿了':'已做完':r.max?'合成':'材料不足'}</button></article>`}).join(''):`<p class="av-lead">現在材料還不夠。點「全部」看每樣東西需要什麼。</p>`;
  pics(box);
}
const pics=box=>box.querySelectorAll('[data-i]').forEach(c=>AVATAR_PIC(c.dataset.i,c));
function paintTrade(){
  const c=data.craft,k=c.recycle,s=have('shard'),box=$('avTrade'),mats=k.common.map(id=>data.bag.items.find(x=>x.id===id)).filter(x=>x&&x.qty>=k.per);
  const opened=[...box.querySelectorAll('details')].map(d=>d.open);
  box.innerHTML=`${luckyHtml()}<h2>碎片商店</h2><p class="av-sum">你有 <b>${num(s)} 個碎片</b></p><div class="av-goods">${c.shop.map(x=>`<article><canvas data-i="${esc(x.icon)}" aria-hidden="true"></canvas><h3>${esc(x.name)}${x.qty>1?' × '+x.qty:''}</h3><p>${x.left<0?'':x.left?'這個月還能換 '+x.left+' 次':'這個月換滿了'}</p><button class="av-btn go" type="button" data-shard="${esc(x.id)}"${busy||!x.left||s<x.price?' disabled':''}>${x.price} 碎片</button></article>`).join('')}<article><canvas data-i="ticket" aria-hidden="true"></canvas><h3>抽獎券</h3><p>在任務頁合成</p><button class="av-btn" type="button" data-goto="task">10 碎片</button></article></div>
<h2 id="avRecycle">回收站</h2><p class="av-lead">合成的造型和寵物可以換碎片。用到月光石的還能換點數，這個月還能換 ${num(k.pointsLeft)} 點。任務送的、店家送的不能回收。</p>${k.items.length||mats.length?`<div class="av-recy">${k.items.map(x=>`<article><canvas data-i="${esc(x.itemId)}" aria-hidden="true"></canvas><div><h3>${esc(x.name)}</h3>${x.using?`<p>${esc(x.using)}</p>`:''}</div><div class="av-row">${x.shards?`<button class="av-btn" type="button" data-recycle="${esc(x.bagId)}" data-want="shard"${busy||x.using?' disabled':''}>${x.pet?'送養，換':'換'} ${x.shards} 碎片</button>`:''}${x.points?`<button class="av-btn go" type="button" data-recycle="${esc(x.bagId)}" data-want="points"${busy||x.using||x.points>k.pointsLeft?' disabled':''}>${x.pet?'送養，換':'換'} ${x.points} 點</button>`:''}</div></article>`).join('')}${mats.map(x=>{const n=Math.min(100,Math.floor(x.qty/k.per));return `<article><canvas data-i="${esc(x.icon)}" aria-hidden="true"></canvas><div><h3>${esc(x.name)}</h3><p>有 ${num(x.qty)} 個，每 ${k.per} 個換 1 碎片</p></div><div class="av-row"><button class="av-btn" type="button" data-melt="${esc(x.id)}"${busy?' disabled':''}>${n>1?'選數量':'換 1 碎片'}</button></div></article>`}).join('')}</div>`:'<p>目前沒有可以回收的東西。</p>'}`;
  box.querySelectorAll('details').forEach((d,i)=>{d.open=!!opened[i]});pics(box);
}
/* 合成、兌換、回收共用一個確認視窗 */
function openAsk(o){buying={mode:'ask',requestId:rid(),n:1,max:1,...o};paintAsk();$('avDlg').setAttribute('aria-label',o.title);$('avDlg').showModal()}
function paintAsk(){
  const b=buying,old=$('avPetName')?.value;if(old!==undefined)b.name=old;
  $('avDlgBody').innerHTML=`<h2>${esc(b.title)}</h2><canvas id="avDlgPic" aria-hidden="true"></canvas>${b.pet?petForm(b,b.itemName):''}${b.max>1?`<div class="av-step"><button class="av-btn" type="button" data-n="-1" aria-label="減少"${b.n<=1?' disabled':''}>−</button><b aria-live="polite">${b.n} 份</b><button class="av-btn" type="button" data-n="1" aria-label="增加"${b.n>=b.max?' disabled':''}>＋</button><button class="av-btn" type="button" data-n="max">最多</button></div>`:''}<p class="av-sum">${b.text(b.n)}</p><p>${esc(b.warn)}</p>${b.err?`<p class="av-err" role="alert">${esc(b.err)}</p>`:''}<div class="av-row"><button class="av-btn" type="button" data-close>取消</button><button class="av-btn go" type="button" data-ask-ok>${esc(b.ok)}</button></div>`;
  if(b.pet)tex(N.pet(N.petLookDNA({...b.pet,kind:b.icon}),2),$('avDlgPic'));else AVATAR_PIC(b.icon,$('avDlgPic'));
}
async function confirmAsk(){
  const b=buying;if(b.pet)b.name=$('avPetName').value.trim();
  const btn=$('avDlgBody').querySelector('[data-ask-ok]');btn.disabled=true;btn.textContent='處理中…';
  const ok=await send(b.id,b.rpc,[{...b.args(b.n),requestId:b.requestId,pet:b.pet?{...b.pet,name:b.name}:undefined}],b.done);
  if(ok||!authed()){$('avDlg').close();buying=null;return}
  b.err=lastErr;paintAsk();refresh();
}
function askCraft(id){
  const r=data.craft.recipes.find(x=>x.id===id);if(!r)return;const pet=/^pet\./.test(r.item);
  openAsk({id:'craft',title:'合成「'+r.name+'」',icon:r.icon,itemName:r.name,pet:pet?{c:4,c2:0,mark:0,eye:1,acc:'acc.none'}:null,name:'',max:r.type==='bag'?maxOf(r):1,ok:'合成',rpc:'craftV281242',done:d=>'合成成功：'+r.name+(d.craftedQty>1?' '+d.craftedQty+' 個':''),
    text:n=>'會用掉 '+r.need.map(x=>`<b>${esc(x.name)} ${num(x.qty*n)}</b>`).join('、'),warn:(r.note||'')+'一定會成功。材料用掉後不能拿回來。',args:n=>({recipeId:r.id,sig:r.sig,times:n})});
}
function askShard(id){
  const x=data.craft.shop.find(y=>y.id===id);if(!x)return;
  openAsk({id:'shard',title:'兌換「'+x.name+'」',icon:x.icon,ok:'兌換',rpc:'buyShardItemV281242',done:d=>'兌換成功，得到'+(d.gotText||x.name),text:()=>`需要 <b>${x.price} 個碎片</b>，兌換後剩 ${num(have('shard')-x.price)} 個。`,warn:'兌換後不能退換。',args:()=>({shopId:x.id,price:x.price})});
}
function askRecycle(id,want){
  const x=data.craft.recycle.items.find(y=>y.bagId===id);if(!x)return;const got=want==='points'?x.points+' 點':x.shards+' 個碎片',p=x.pet&&data.pets.find(y=>y.kind===x.itemId);
  openAsk({id:'recycle',title:x.pet?'送養「'+(p?p.name:x.name)+'」':'回收「'+x.name+'」',icon:x.itemId,ok:x.pet?'送養':'回收',rpc:'recycleV281242',done:d=>'完成，得到'+(/^\d/.test(d.gotText||got)?' ':'')+(d.gotText||got),text:()=>`你會得到 <b>${got}</b>`,warn:x.pet?'送養後牠就不會回來了，成長紀錄也會消失。這個動作不能復原。':'回收後這件會從背包消失，不能復原。之後可以用材料重新合成。',args:()=>({bagId:x.bagId,want})});
}
function askMelt(id){
  const k=data.craft.recycle,x=data.bag.items.find(y=>y.id===id);if(!x)return;
  openAsk({id:'recycle',title:'回收「'+x.name+'」',icon:x.icon,max:Math.min(100,Math.floor(x.qty/k.per)),ok:'回收',rpc:'recycleV281242',done:d=>'完成，得到'+(d.gotText||'碎片'),text:n=>`${esc(x.name)} ${n*k.per} 個，換 <b>${n} 個碎片</b>`,warn:'回收後不能復原。',args:n=>({itemId:x.id,qty:n*k.per})});
}
const petForm=(b,ph)=>PCOLOR.map(([k,n,l])=>`<h3>${n}</h3>${swatch(l,'p:'+k,b.pet[k],n)}`).join('')+`<h3>花紋</h3><div class="av-row">${N.MARK.map((n,i)=>`<button type="button" class="av-btn" data-pc="mark" data-v="${i}" aria-pressed="${b.pet.mark===i}">${n}</button>`).join('')}</div><label for="avPetName">名字（最多 8 個字，之後不能改）</label><input id="avPetName" maxlength="8" autocomplete="off" value="${esc(b.name||'')}" placeholder="${esc(ph)}">`;
function bar(){
  const box=$('avBar');if(!authed()){box.hidden=true;return}
  let h='';
  if(making()){h=picked?`<p><b>選好了嗎？</b><span>選定後就綁定帳號，不能再改</span></p><div class="av-row"><button class="av-btn" type="button" id="avRandom">隨機</button><button class="av-btn go" type="button" data-final${busy?' disabled':''}>選定這個角色</button></div>`:'';box.innerHTML=h;box.hidden=!h;return}
  const wear=tab==='look'||tab==='shop',tr=wear&&member()?tryList():[],dirty=JSON.stringify(look)!==saved;
  if(tr.length){const it=BY[tr[0]],p=priceOf(it.id);h=`<p><b>試穿中：${tr.map(x=>esc(BY[x].name)).join('、')}</b><span>${!p?'這件目前沒有販售':p.left===0?'這件已經兌完':'兌換後才能儲存'}</span></p><div class="av-row"><button class="av-btn" type="button" data-undo>脫掉</button>${p&&p.left!==0?`<button class="av-btn go" type="button" data-buy="${it.id}"${busy?' disabled':''}>${num(p.price)} 點兌換${tr.length>1?esc(it.name):''}</button>`:''}</div>`}
  else if(wear&&ready&&member()&&dirty)h=`<p><b>換裝還沒儲存</b></p><div class="av-row"><button class="av-btn" type="button" data-undo>還原</button><button class="av-btn go" type="button" data-save${busy?' disabled':''}>${busy==='save'?'儲存中…':'儲存'}</button></div>`;
  box.innerHTML=h;box.hidden=!h;
}
let toastT,lastErr='';const say=(s,bad)=>{if(bad)lastErr=s;const e=$('avToast');e.textContent=s;e.className='av-toast'+(bad?' bad':'');e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,bad?6000:3200)};

/* ---- 連線 ---- */
function take(d,keep){
  data=d;shop=d.shop||[];
  if(d.member&&d.created){const v=JSON.stringify(orderLook(d.look));if(!keep||!saved)look=JSON.parse(v);saved=v}
  ready=true;try{localStorage.setItem(KEY,JSON.stringify({token:token(),data:d}))}catch(e){}
}
const orderLook=l=>Object.keys(START).reduce((o,k)=>(o[k]=l[k]??START[k],o),{});
async function refresh(){
  const mine=++seq;let d=null;const tk=token();
  try{
    if(authed())try{d=await WANYE_RPC.write('getMyAvatarV281237',[tk,device()],45000)}catch(e){if(!DEAD.test(e.message||''))throw e;expired=tk;data=null}
    if(!d)d=await WANYE_RPC.read('getAvatarShopV281237',[],30000);
    if(mine!==seq)return;take(d,JSON.stringify(look)!==saved&&!!saved);
  }catch(e){if(mine!==seq)return;if(MISSING.test(e.message||''))noServer=true;else say(e.message||'讀取失敗，請重新整理。',1)}
  paint();
}
async function send(id,name,args,done){
  if(busy)return false;
  if(noServer){say('這個功能正在更新，請晚點再來。',1);return false}
  if(!authed()){location.href='./member.html?next='+HASH[tab];return false}
  busy=id;++seq;paint();let ok=false;
  try{const d=await WANYE_RPC.write(name,[token(),device(),...args],60000);if(d.season){extra=d.season;delete d.season}else extra=null;take(d,id!=='save');ok=true;if(typeof done==='function')done=done(d);if(done)say(done+(d.gained?'，得到'+(d.gainedText||'抽獎券碎片 '+d.gained+' 個')+'。':/[。！]$/.test(done)||id==='buy'?'':'。'))}
  catch(e){if(DEAD.test(e.message||'')){expired=token();data=null}say(MISSING.test(e.message||'')?'這個功能正在更新，請晚點再來。':e.message||'沒有成功，請再試一次。',1)}
  busy='';paint();if(ok)window.dispatchEvent(new CustomEvent('wanye:avatar-changed'));return ok;
}
const need=()=>{if(noServer){say('這個功能正在更新，請晚點再來。',1);return true}if(!member()){say(authed()?'資料還在讀取，請稍等。':'請先登入會員。',1);return true}return false};

/* ---- 兌換視窗 ---- */
function openBuy(id){
  if(need())return;const p=priceOf(id),it=BY[id];if(!p||p.left===0)return say('這件目前不能兌換。',1);
  buying={id,price:p.price,requestId:'AV-'+Date.now()+'-'+Math.random().toString(36).slice(2),pet:it.slot==='kind'?{c:4,c2:0,mark:0,eye:1,acc:'acc.none'}:null,name:''};
  paintBuy();$('avDlg').setAttribute('aria-label','兌換');$('avDlg').showModal();
}
function paintBuy(){
  if(buying.mode==='ask')return paintAsk();
  const b=buying,it=BY[b.id],left=data.points-b.price,d=$('avDlgBody'),old=$('avPetName')?.value||b.name;b.name=old;
  d.innerHTML=`<h2>兌換「${esc(it.name)}」</h2><canvas id="avDlgPic" aria-hidden="true"></canvas>${b.pet?petForm({...b,name:old},it.name):''}<p class="av-sum">${left>=0?`需要 <b>${num(b.price)} 點</b>，兌換後剩 ${num(left)} 點。`:`需要 <b>${num(b.price)} 點</b>，你還差 ${num(-left)} 點。`}</p><p>兌換後不能退換。</p>${b.err?`<p class="av-err" role="alert">${esc(b.err)}</p>`:''}<div class="av-row"><button class="av-btn" type="button" data-close>取消</button><button class="av-btn go" type="button" data-ok${busy||left<0?' disabled':''}>${busy?'兌換中…':'確認兌換'}</button></div>`;
  tex(b.pet?N.pet(N.petLookDNA({...b.pet,kind:b.id}),2):it.slot==='acc'?N.pet(N.petLookDNA({...((activePet()||{}).look||{c:0,c2:1}),kind:(activePet()||{}).kind||'pet.cat',acc:b.id}),2):doll({...look,[it.slot]:b.id}),$('avDlgPic'));
}
async function confirmBuy(){
  const b=buying,it=BY[b.id];if(b.pet)b.name=$('avPetName').value.trim();
  const btn=$('avDlgBody').querySelector('[data-ok]');btn.disabled=true;btn.textContent='兌換中…';
  const ok=await send('buy','buyAvatarItemV281237',[{itemId:b.id,price:b.price,requestId:b.requestId,pet:b.pet?{...b.pet,name:b.name}:undefined}],'兌換成功：'+it.name);
  if(!ok){if(!authed())$('avDlg').close();else{b.err=lastErr;paintBuy();refresh().then(()=>{if($('avDlg').open&&buying){const q=priceOf(buying.id);if(q){buying.price=q.price;paintBuy()}}})}return}
  $('avDlg').close();buying=null;
  // 買到的已經穿在身上，而且沒有其他沒買的，就順手存起來
  if(['race','hair','outfit','hat','back','hand'].includes(it.slot)){look={...look,[it.slot]:it.id};paint();if(!tryList().length)send('save','saveMyAvatarV281237',[look],'兌換成功，已經穿上：'+it.name)}
}

/* ---- 操作 ---- */
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let b;
  if(b=q('[data-tab]')){tab=b.dataset.tab;history.replaceState(null,'','#'+HASH[tab]);paint();return}
  if(b=q('[data-gender]')){const g=+b.dataset.gender,first=!picked,o=STYLE[1-g],w=STYLE[g];if(g===look.gender&&!first)return;
    // 還穿著另一邊的預設造型才一起換；自己搭好的衣服和髮型不動
    const n={...look,gender:g};['hair','outfit','hairC'].forEach(k=>{if(look[k]===o[k])n[k]=w[k]});look=orderLook(n);picked=true;paint();return}
  if(b=q('[data-claim]')){send('claim','claimSeasonV281243',[{line:b.dataset.claim,key:b.dataset.key}],d=>d.replayed?'這個獎勵已經領過了':'領到'+(d.gotText||'獎勵'));return}
  if(q('[data-extra]')){extraErr='';loadExtra(true);paint();return}
  if(q('[data-lucky]')){luckyId=luckyId||rid();send('lucky','drawLuckyV281243',[luckyId],d=>{showPrize(d);return ''}).then(ok=>{if(ok||!/逾時|連線|network|timeout/i.test(lastErr))luckyId=''});return}
  if(b=q('[data-craftkind]')){craftKind=b.dataset.craftkind;paintCraft();$('avCraftKinds').querySelector('[aria-pressed=true]').focus();return}
  if(b=q('[data-craft]'))return askCraft(b.dataset.craft);
  if(b=q('[data-shard]'))return askShard(b.dataset.shard);
  if(b=q('[data-recycle]'))return askRecycle(b.dataset.recycle,b.dataset.want);
  if(b=q('[data-melt]'))return askMelt(b.dataset.melt);
  if(b=q('[data-n]')){const v=b.dataset.n;buying.n=v==='max'?buying.max:Math.max(1,Math.min(buying.max,buying.n+ +v));paintAsk();$('avDlgBody').querySelector(`[data-n="${v}"]:not(:disabled)`)?.focus();return}
  if(q('[data-ask-ok]'))return confirmAsk();
  if(b=q('[data-bagkind]')){bagKind=b.dataset.bagkind;paintBag();$('avBagKinds').querySelector('[aria-pressed=true]').focus();return}
  if(b=q('[data-bagitem]'))return openItem(b.dataset.bagitem);
  if(b=q('[data-goto]')){tab=b.dataset.goto;if(b.dataset.slotto)slot=b.dataset.slotto;if($('avDlg').open)$('avDlg').close();history.replaceState(null,'','#'+HASH[tab]);paint();$('avTabs').scrollIntoView({block:'start'});return}
  if(b=q('[data-slot]')){slot=b.dataset.slot;paint();$('avSlots').querySelector('[aria-pressed=true]').focus();return}
  if(b=q('[data-pc]')){buying.pet[b.dataset.pc]=+b.dataset.v;const k=b.dataset.pc,v=b.dataset.v;paintBuy();$('avDlgBody').querySelector(`[data-pc="${k}"][data-v="${v}"]`)?.focus();return}
  if(b=q('[data-color]')){const k=b.dataset.color,v=b.dataset.v;look={...look,[k]:+v};paint();$('avGrid').querySelector(`[data-color="${k}"][data-v="${v}"]`)?.focus();return}
  if(b=q('[data-item]')){const it=BY[b.dataset.item];if(it.slot==='kind'||it.slot==='acc'){if(own(it.id))return say(it.slot==='acc'?'已經有了，可以在「我的寵物」換上。':'你已經有這種寵物了。');return openBuy(it.id)}look={...look,[it.slot]:it.id};paint();$('avGrid').querySelector(`[data-item="${it.id}"]`)?.focus();return}
  if(q('#avRandom')){const rd=n=>Math.floor(Math.random()*n),n={gender:look.gender,hat:'hat.none',back:'back.none',hand:'hand.none'};['race','hair','outfit'].forEach(k=>{const l=mine(k);n[k]=l[rd(l.length)].id});look=orderLook({...n,hairC:rd(10),skin:rd(10)<8?rd(2):rd(4),eye:rd(5),face:rd(4),cloth:rd(10),cloth2:rd(10)});paint();return}
  if(q('[data-final]')){const d=$('avFinalPic');tex(doll(look),d);$('avFinalText').textContent=[N.GENDER[look.gender],BY[look.race].name,BY[look.hair].name,BY[look.outfit].name].join('、');$('avFinalErr').hidden=true;$('avFinal').showModal();return}
  if(q('[data-final-ok]')){const b=q('[data-final-ok]');b.disabled=true;b.textContent='選定中…';send('make','createMyAvatarV281239',[look],'角色選定了，歡迎加入。').then(ok=>{b.disabled=false;b.textContent='確定，就用這個角色';if(ok){$('avFinal').close();scrollTo(0,0)}else if(!authed())$('avFinal').close();else{$('avFinalErr').textContent=lastErr;$('avFinalErr').hidden=false}});return}
  if(q('[data-undo]')){if(tryList().length){const v=JSON.parse(saved);look={...look};['race','hair','outfit','hat','back','hand'].forEach(k=>{if(!own(look[k]))look[k]=v[k]})}else look=JSON.parse(saved);paint();return}
  if(q('[data-save]')){if(!authed()){location.href='./member.html?next=look';return}send('save','saveMyAvatarV281237',[look],'造型已儲存。');return}
  if(b=q('[data-buy]'))return openBuy(b.dataset.buy);
  if(b=q('[data-hatch]')){send('hatch','hatchPetV281237',[b.dataset.hatch,$('avEggName')?.value.trim()||''],b.dataset.hatch==='keep'?'牠以後就跟著你了。':'');return}
  if(b=q('[data-pet]')){const a=b.dataset.pet;const pid=b.dataset.id;if(a==='bath'&&pid===data.petId)ISLAND.bubble(999);send(a,'petActionV281237',[{petId:pid,action:a}],a==='feed'?'吃飽了':a==='bath'?'洗得香香的':'').then(ok=>{ISLAND.bubble(ok&&a==='bath'&&pid===data.petId?34:0)});return}
  if(q('[data-close]')||e.target.tagName==='DIALOG'){e.target.closest('dialog').close();return}
  if(q('[data-ok]'))confirmBuy();
});
document.addEventListener('change',e=>{const s=e.target.closest('[data-dress]');if(s)send('dress','petActionV281237',[{petId:s.dataset.dress,action:'dress',acc:s.value}],'換好了。')});
$('avDlg').addEventListener('close',()=>{if(!busy)buying=null});

window.addEventListener('hashchange',()=>{tab=hashTab();paint()});
window.addEventListener('wanye:tasks-changed',()=>{extra=null;if(!busy)refresh()});
window.addEventListener('wanye:expired',()=>{expired=token();data=null;extra=null;paint()});
try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.token===token()&&c.data&&c.data.look)take(c.data)}catch(e){}
ISLAND.mount($('avScene'),id=>{
  const T=id==='craft'?'craft':'trade';if(!authed()){location.href='./member.html?next='+T;return}
  if(!member()||!data.created)return;if(!data.craft)return say('這個功能正在更新，請晚點再來。',1);
  tab=T;history.replaceState(null,'','#'+HASH[tab]);paint();(id==='recycle'?$('avRecycle'):$('avTabs')).scrollIntoView({behavior:still?'auto':'smooth',block:'start'});
});
paint();refresh().then(island);
})();
