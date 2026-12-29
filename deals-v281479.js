/* 頑夜 TOY｜今日優惠、節日、運費 v28.14.79
 * 後台 getDealsV281446 每天選幾件現貨和店內一番賞打 9 折，這裡只負責顯示；結帳金額由後台重算。預購、寄賣不打折。
 * 舊後台沒有這支時，PN_DEAL 一律回原價，畫面跟以前一樣。上次的資料存在這台裝置，換頁馬上看得到。 */
(function(){
'use strict';
const D=document,W=window,KEY='wanye:deals',PG=()=>D.body.dataset.page||'';let d=null,off=false;
const ok=x=>x&&x.end>Date.now(),day=()=>new Date(Date.now()+288e5).toISOString().slice(0,10);
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(ok(x))d=x}catch(e){}
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),nt=n=>'NT$ '+Math.round(+n||0).toLocaleString('en-US');
const live=()=>d&&d.on&&ok(d);
W.PN_DEAL={get data(){return d},rate:()=>d?String(d.rate/10)+' 折':'',has:(k,id)=>!!live()&&(d[k]||[]).includes(String(id)),price(k,id,n){return n>0&&this.has(k,id)?Math.min(n,Math.ceil(Math.round(n*d.rate)/100)):n},ship:()=>d&&d.ship&&d.ship.cvs>=0?d.ship:null,fest:()=>d&&d.fest&&day()<=d.fest.to&&day()>=d.fest.from?d.fest:null,sig:()=>d?[d.day,d.on,d.rate,d.p,d.k,d.ship]:0};
D.head.insertAdjacentHTML('beforeend',`<style>
.dl{position:relative;box-sizing:border-box;max-width:1280px;margin:16px auto;padding:14px 14px 16px;border-radius:16px;background:#c8242f;color:#fff;overflow:hidden}.dl.f{background:var(--fc,#c8242f)}.dl *{box-sizing:border-box}.dl header{all:unset;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:0 2px 12px}.dl h2{margin:0!important;color:#fff!important;font-size:23px!important;line-height:1.3!important;text-shadow:0 1px 2px rgba(0,0,0,.35)}.dl header span{color:#fff;font-size:15px;line-height:1.5;text-shadow:0 1px 2px rgba(0,0,0,.35)}.dl time{margin-left:auto;padding:4px 12px;border-radius:9px;background:#1d2b4f;color:#fff;font:700 15px/1.5 "Noto Sans TC",sans-serif;font-variant-numeric:tabular-nums}
.dl ul{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(158px,1fr);gap:10px;margin:0;padding:0 0 4px;list-style:none;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scrollbar-width:thin}.dl li{scroll-snap-align:start;min-width:0}.dl li a{display:grid;grid-template-rows:auto 1fr auto;gap:6px;height:100%;padding:9px;border-radius:12px;background:#fff;color:#1d2b4f!important;text-decoration:none!important}.dl li a:focus-visible{outline:4px solid #ffd04a;outline-offset:-4px}.dl .im{position:relative;display:block;aspect-ratio:1;border-radius:8px;background:#eef3fc;overflow:hidden}.dl .im img{width:100%;height:100%;object-fit:contain}.dl .im i{position:absolute;left:0;top:0;padding:3px 9px 4px;border-radius:8px 0 8px 0;background:#1d2b4f;color:#ffd04a;font:700 13px/1.4 "Noto Sans TC",sans-serif;font-style:normal}.dl b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:15px;line-height:1.4}.dl .pr{font-size:14px;line-height:1.3}.dl .pr del{color:#6a7690}.dl .pr small{font-size:14px;white-space:nowrap}.dl .pr strong{display:block;white-space:nowrap;color:#c8242f;font-size:21px;font-variant-numeric:tabular-nums}
.dl-go{display:inline-grid;place-items:center;min-height:46px;margin-top:12px;padding:0 18px;border-radius:11px;background:#ffd04a;color:#1d2b4f!important;font-size:16px;font-weight:800;text-decoration:none!important}
.dl-k{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px}.dl-k del{color:#6a7690;font-size:.7em}.dl-k em{padding:2px 8px 3px;border-radius:7px;background:#c8242f;color:#fff;font:700 13px/1.35 "Noto Sans TC",sans-serif;font-style:normal}
@media(max-width:700px){.dl{margin-block:12px;padding:12px 11px 13px}.dl h2{font-size:21px!important}.dl time{margin-left:0}.dl ul{grid-auto-columns:148px}}
</style>`);
let pool={p:{},k:{}},el=null;
const img=u=>{u=String(u||'');const m=/[?&]id=([\w-]+)/.exec(u);return /drive\.google/.test(u)&&m?`https://drive.google.com/thumbnail?id=${m[1]}&sz=w360`:/^https:\/\//.test(u)?u:''};
/* 商品資料：官網已經有的靜態檔就夠用，不多打後台 */
async function goods(){
  const get=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null),jobs=[];
  if((d.p||[]).some(i=>!pool.p[i]))jobs.push(WANYE_RPC.read('getPublicShopNewsV281446',[''],20000).then(x=>(x.items||[]).forEach(q=>{pool.p[q.id]=q})).catch(()=>{}));
  if((d.k||[]).some(i=>!pool.k[i]))jobs.push(get('./snapshot/kuji-list.json').then(x=>((x&&x.data&&x.data.items)||[]).forEach(q=>{pool.k[q.id]=q})));
  await Promise.all(jobs)}
const left=()=>{const s=Math.max(0,Math.floor((d.end-Date.now())/1000)),z=n=>('0'+n).slice(-2);return `剩 ${z(Math.floor(s/3600))}:${z(Math.floor(s/60)%60)}:${z(s%60)}`};
function strip(){
  const pg=PG();if(!/^(home|shop|kuji)$/.test(pg)){if(el)el.remove();el=null;return}const f=W.PN_DEAL.fest(),want=pg==='kuji'?['k']:pg==='shop'?['p']:['p','k'],l=live()?want.flatMap(t=>d[t].map(i=>[t,pool[t][i]]).filter(x=>x[1]&&x[1].price>0&&!(t==='p'&&x[1].availableStock===0)&&!(t==='k'&&(x[1].closed||x[1].remainingDraws<1)))):[];
  if(!l.length&&!f){if(el)el.remove();el=null;return}
  if(!el){el=D.createElement('section');el.className='dl';const at=pg==='home'?D.querySelector('#fukubukuro2027')||D.querySelector('.home-new-section'):pg==='shop'?D.getElementById('shopDates')||D.getElementById('shopBar'):D.querySelector('#kujiRateGrid');if(!at)return;pg==='home'?at.before(el):at.before(el);el.addEventListener('click',e=>{const a=e.target.closest('[data-dp]');if(a&&pg==='shop'){const b=D.createElement('button');b.dataset.productOpen=a.dataset.dp;b.hidden=true;D.body.append(b);b.click();b.remove();e.preventDefault()}const k=e.target.closest('[data-dk]');if(k&&pg==='kuji'){const b=D.querySelector(`[data-kuji-rate-open="${CSS.escape(k.dataset.dk)}"]`);if(b){e.preventDefault();b.click()}}})}
  el.classList.toggle('f',!!f);if(f)el.style.setProperty('--fc',f.c==='#f0b429'?'#b0202a':f.c==='#e8772a'?'#b04a08':f.c==='#3aa6e8'?'#1a6fae':f.c);el.setAttribute('aria-label',f?f.name+'優惠':'今日優惠');
  const h=`<header><h2>${f?esc(f.name)+(l.length?'加碼，':'活動'):'今日 '}${l.length?W.PN_DEAL.rate():''}</h2><span>${l.length?(pg==='kuji'?'店內抽這幾套，每一抽都打折。':pg==='shop'?'現貨限定，加入購物車自動打折。':'現貨和店內一番賞，每天換一批。'):`${f.from.slice(5).replace('-','/')} 到 ${f.to.slice(5).replace('-','/')}，遊戲世界每天領節日禮物。`}</span>${l.length?`<time>${left()}</time>`:''}</header>${l.length?`<ul>${l.map(([t,x])=>{const n=W.PN_DEAL.price(t,x.id,x.price),u=t==='p'?`./shop.html?p=${encodeURIComponent(x.id)}`:`./kuji.html?id=${encodeURIComponent(x.id)}`;return `<li><a href="${u}" ${t==='p'?'data-dp':'data-dk'}="${esc(x.id)}"><span class="im">${img(x.imageUrl)?`<img src="${esc(img(x.imageUrl))}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}<i>${t==='p'?'現貨':'店內一番賞'}</i></span><b>${esc(x.name)}</b><span class="pr"><del>${nt(x.price)}</del><strong>${nt(n)}${t==='k'?' <small>／抽</small>':''}</strong></span></a></li>`}).join('')}</ul>`:''}${f&&pg==='home'?'<a class="dl-go" href="./avatar.html#hunt">去遊戲世界領節日禮物</a>':''}`;
  if(el.dataset.h!==h.replace(/<time>.*?<\/time>/,'')){el.dataset.h=h.replace(/<time>.*?<\/time>/,'');const x=el.querySelector('ul');const sx=x?x.scrollLeft:0;el.innerHTML=h;const y=el.querySelector('ul');if(y)y.scrollLeft=sx}
}
setInterval(()=>{if(D.hidden||!d)return;if(!ok(d)){d.on=false;load();return}const t=el&&el.querySelector('time');if(t)t.textContent=left()},1000);
async function show(){if(d)try{await goods()}catch(e){}strip();W.dispatchEvent(new CustomEvent('wanye:deals'))}
let at=0;async function load(){if(off||!W.WANYE_RPC||Date.now()-at<30000)return;at=Date.now();try{const x=await WANYE_RPC.read('getDealsV281446',[],20000);if(!x||!x.ok)return;d=x;try{localStorage.setItem(KEY,JSON.stringify(x))}catch(e){}show()}catch(e){if(/不支援/.test(e.message||'')){off=true;d=null;try{localStorage.removeItem(KEY)}catch(x){}strip();W.dispatchEvent(new CustomEvent('wanye:deals'))}}}
const go=()=>{show();load()};D.readyState==='loading'?D.addEventListener('DOMContentLoaded',go):go();D.addEventListener('visibilitychange',()=>{if(!D.hidden&&Date.now()-at>240000)load()});
})();
