(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
async function rpc(name,args=[]){
  if(typeof window.rpcRead==='function')return window.rpcRead(name,args);
  if(!window.WANYE_RPC&&typeof window.ensureRpcV281109==='function')await window.ensureRpcV281109();
  if(!window.WANYE_RPC)throw Error('RPC 尚未載入');
  return WANYE_RPC.read(name,args,30000);
}
/* 線上抽賞的套組不放進配率 */
let onlineIds=null;
function rows(raw){
  const a=raw&&Array.isArray(raw.items)?raw.items:(Array.isArray(raw)?raw:[]);
  return a.filter(x=>{
    if(!x||String(x.publicMode||'')==='group'||x.closed)return false;
    const s=String(x.status||'');
    if(/暫停|下架|關閉|結束|截止/.test(s))return false;
    return true;
  });
}
function remainingFromPrizes(x){
  const prizes=Array.isArray(x?.prizes)?x.prizes:[];
  if(prizes.length){
    let seen=false,total=0;
    for(const p of prizes){
      if(!p||p.lastPrize)continue;
      const n=Number(p.remainingQty);
      if(Number.isFinite(n)){seen=true;total+=Math.max(0,n)}
    }
    if(seen)return total;
  }
  return Math.max(0,Number(x?.remainingDraws??x?.remaining??x?.remainingCount??x?.left??x?.totalRemaining??0));
}
function majorFromPrizes(x){
  const prizes=Array.isArray(x?.prizes)?x.prizes:[];
  if(prizes.length){
    let seen=false,total=0;
    for(const p of prizes){
      if(!p||p.lastPrize||!p.major)continue;
      const n=Number(p.remainingQty);
      if(Number.isFinite(n)){seen=true;total+=Math.max(0,n)}
    }
    if(seen)return total;
  }
  return Math.max(0,Number(x?.majorRemaining??0));
}
function card(x){
  const total=Math.max(0,Number(x.totalDraws??x.total??x.initialCount??0));
  const remain=remainingFromPrizes(x);
  const major=majorFromPrizes(x);
  const pct=total?Math.max(0,Math.min(100,Math.round((total-remain)/total*100))):0;
  const img=x.imageUrl?'<img loading="lazy" decoding="async" src="'+esc(x.imageUrl)+'" alt="'+esc(x.name||x.title||'')+'">':'';
  const id=String(x.id||x.settingId||'');
  return '<article class="home-group-card">'+
    '<div class="home-group-media">'+img+'<span class="home-group-badge">公開中</span></div>'+
    '<div class="home-group-body">'+
      '<h3>'+esc(x.name||x.title||'一番賞配率')+'</h3>'+
      '<div class="home-group-metrics"><div><small>剩餘</small><strong>'+remain+'</strong></div><div><small>總抽數</small><strong>'+total+'</strong></div><div><small>大賞</small><strong>'+major+'</strong></div></div>'+
      '<div class="home-group-progress"><i style="width:'+pct+'%"></i></div>'+
      '<div class="home-group-meta">目前已抽 '+pct+'%</div>'+
      '<a class="home-group-cta" href="./kuji.html'+(id?'?id='+encodeURIComponent(id):'')+'">查看完整配率 →</a>'+
    '</div></article>';
}
async function correctPriorityRemaining(items){
  for(const x of (Array.isArray(items)?items:[])){
    if(String(x?.id||x?.kujiId||'')!=='KUJI-85BDB1320496')continue;
    try{
      const code=String(x.publicCode||'');
      if(!code)continue;
      const d=await rpc('getPublicKuji',[code]);
      if(!d)continue;
      Object.assign(x,d,{publicCode:code,prizes:Array.isArray(d.prizes)?d.prizes:x.prizes});
      x.remainingDraws=remainingFromPrizes(x);
      x.majorRemaining=majorFromPrizes(x);
      if(Number(x.totalDraws||0)>0)x.soldDraws=Math.max(0,Number(x.totalDraws)-Number(x.remainingDraws||0));
    }catch(e){console.warn('[home-rate] priority remaining refresh failed',e)}
  }
  return items;
}
async function load(){
  const section=$('#homeRateSection'),grid=$('#homeRateGrid');if(!section||!grid)return;
  try{
    let data=null;try{data=await rpc('getPublicKujiList',[])}catch(e){data=await rpc('getPublicV283KujiLite',[])}
    if(!onlineIds)onlineIds=await fetch('./snapshot/online-realtime.json').then(r=>r.ok?r.json():null).then(d=>new Set((d?.data?.regular||[]).map(x=>String(x.kujiId||'')))).catch(()=>null);
    const all=rows(data).filter(x=>!onlineIds||!onlineIds.has(String(x.id||x.kujiId||'')));
    const draw=()=>{const list=all.slice(0,3);section.hidden=!all.length;const html=all.length?list.map(card).join(''):'';if(grid.__html!==html){grid.innerHTML=html;grid.__html=html}};
    // Show the list first; the per-set correction is another 4-7s round trip.
    if(!grid.children.length)draw();
    await correctPriorityRemaining(all);draw();
  }catch(e){
    section.hidden=true;grid.innerHTML='';grid.__html='';
  }
}
window.addEventListener('DOMContentLoaded',()=>{load();const t=setInterval(()=>{if(!document.hidden)load()},60000);window.addEventListener('wanye:live-data',e=>{if(e.detail.action==='getPublicKujiList')load()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});window.addEventListener('pageshow',load);window.addEventListener('pagehide',()=>clearInterval(t),{once:true})});
})();