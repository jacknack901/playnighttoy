/* 頑夜 TOY｜首頁第一區：頑夜抽 v28.14.31。先畫上次看到的或快照，再換成最新的 */
(()=>{'use strict';
const D=document,box=D.getElementById('homeTimed');if(!box)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=n=>Number(n||0).toLocaleString('en-US'),img=u=>/^https?:\/\/lh3\.googleusercontent\.com\/d\//.test(u)?u.replace(/=.*$/,'')+'=w480':u;
let sig='';
const n=s=>s.taken?s.taken.length:s.tk?[...s.tk].filter(c=>c!=='.'&&!(c>='A'&&c<='Z')).length:0;
function card(s,i){
  const left=Math.max(0,s.total-n(s)),z=(s.prizes||[])[0]||{},pic=s.image||z.image||(window.WANWAN_TIMED_COVER||{})[String(s.name||'').trim()]||'',free=s.mode==='free',cost=free?'免費抽':s.mode==='gold'?`${num(s.each||s.price)} 幣`:s.mode==='cash'?`NT$ ${num(s.price)}`:`${num(s.price)} 張抽獎券`;
  return `<a class="ht-c" href="./online.html?mode=timed&set=${encodeURIComponent(s.id)}"><span class="im">${pic?`<img src="${esc(img(pic))}" alt="" ${i?'loading="lazy"':'fetchpriority="high"'} decoding="async" onerror="this.remove()">`:'<i>頑夜抽</i>'}<b class="${left<=10?'hot':''}">剩 ${num(left)} 張</b></span><span class="tx"><strong>${esc(s.name)}</strong><small>${esc(z.grade||'')} ${esc(z.name||'')}</small><span class="bar"><u style="width:${s.total?Math.round(n(s)/s.total*100):0}%"></u></span><span class="ft"><em>${cost}${free?'':'／抽'}</em><span class="go">${s.now?'馬上抽':'選籤'}</span></span></span></a>`;
}
function paint(d){
  const now=Date.now(),l=(d&&d.sets||[]).filter(s=>(s.status==='open'||s.status==='開放')&&(!s.start||s.start<=now)&&(!s.drawAt||s.drawAt>now)&&s.total-n(s)>0).sort((a,b)=>(b.mode!=='free')-(a.mode!=='free')||(b.start||0)-(a.start||0)).slice(0,8);
  const h=l.length?`<div class="ht-h"><h2>頑夜抽</h2><p>自己選籤，馬上開獎。結果開賣前就排好，全程可以驗證。</p><a href="./online.html?mode=timed">看全部 ${l.length>=8?'':l.length+' 套'}</a></div><div class="ht-l">${l.map(card).join('')}</div>`:'';
  if(h===sig)return;sig=h;box.innerHTML=h;box.hidden=!l.length;
}
D.head.insertAdjacentHTML('beforeend',`<style>
#homeTimed{margin:14px 0 22px;padding:20px;border-radius:24px;background:linear-gradient(135deg,#2b1c63,#5b2a9d 55%,#a7347f);color:#fff}#homeTimed[hidden]{display:none}.ht-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:0 0 14px}.ht-h h2{margin:0!important;color:#fff!important;font-size:30px!important;line-height:1.2}.ht-h p{flex:1;min-width:200px;margin:0;color:#ecdffc;font-size:16px}.ht-h a{padding:8px 16px;border-radius:99px;background:rgba(255,255,255,.18);color:#fff;font-weight:700;text-decoration:none}
.ht-l{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.ht-c{display:flex;flex-direction:column;border-radius:18px;background:#fff;color:#1d2b4f;text-decoration:none;overflow:hidden;box-shadow:0 8px 20px rgba(20,8,60,.3)}.ht-c .im{position:relative;display:grid;place-items:center;flex:none;width:100%;height:0;padding:0 0 100%;overflow:hidden;background:#f1edfb}/* 圖片不撐開框：框永遠是正方形，直的橫的都完整放進去 */.ht-c .im img{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;object-fit:contain!important}.ht-c .im i{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;color:#8f79c4;font:700 22px/1 system-ui}.ht-c .im b{position:absolute;left:10px;bottom:10px;padding:4px 12px;border-radius:99px;background:rgba(29,18,64,.85);color:#fff;font-size:14px}.ht-c .im b.hot{background:#e0344a}
.ht-c .tx{display:flex;flex:1;flex-direction:column;gap:6px;padding:12px 14px 14px}.ht-c strong{color:#1d2b4f!important;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;height:2.8em;font-size:17px;line-height:1.4}.ht-c small{height:1.5em;line-height:1.5;overflow:hidden;color:#5b6787;font-size:14px;white-space:nowrap;text-overflow:ellipsis}.ht-c .bar{flex:none;height:8px;margin-top:auto;border-radius:4px;background:#e6e0f6;overflow:hidden}.ht-c .bar u{display:block;height:100%;background:#a7347f}.ht-c .ft{display:flex;align-items:center;justify-content:space-between;gap:8px}.ht-c em{font-style:normal;font-weight:800;font-size:18px;color:#7a1f63}.ht-c .go{padding:9px 16px;border-radius:12px;background:#ffd04a;color:#3d2400;font-weight:800;white-space:nowrap}
@media(max-width:900px){#homeTimed{margin:8px -4px 18px;padding:16px 0 16px 14px}.ht-h{padding-right:14px}.ht-h h2{font-size:26px!important}.ht-h p{flex-basis:100%;order:3;font-size:15px}.ht-h a{margin-left:auto}.ht-l{display:flex;overflow-x:auto;scroll-snap-type:x proximity;padding:0 14px 6px 0;scrollbar-width:none}.ht-l::-webkit-scrollbar{display:none}.ht-c{flex:0 0 66vw;width:66vw;max-width:270px;scroll-snap-align:start}}
</style>`);
try{paint(JSON.parse(localStorage.getItem('wanye:timed')||'null'))}catch(e){}
if(!sig)fetch('./snapshot/timed-list.json').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.data&&!sig)paint(j.data)}).catch(()=>{});
const live=()=>window.WANYE_RPC&&WANYE_RPC.read('getTimedListV281244',[],30000).then(d=>{if(d&&d.sets){paint(d);try{localStorage.setItem('wanye:timed',JSON.stringify(d))}catch(e){}}}).catch(()=>{});
setTimeout(live,500);D.addEventListener('visibilitychange',()=>{if(!D.hidden)live()});
})();
