/* 頑夜 TOY｜線上商城裡的會員寄賣 v28.14.22
 * 預購永遠排在前面：先放 3 排預購，才插入一排可以左右滑的寄賣商品；往下每隔 40 件左右再放下一批，最多 3 排。
 * 搜尋時只有找得到相符的寄賣商品才出現。選了分類、廠商、結單日時不出現。沒有寄賣商品就整個不顯示。 */
(function(){
'use strict';
const D=document,W=window,KEY='wanye:consign',PER=10,esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),nt=n=>'NT$ '+Math.round(Number(n)||0).toLocaleString('zh-TW'),pic=id=>'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w400',grid=()=>D.getElementById('shopGrid');
let on=true,data=null,order=[],rows=[],busy=false,sig='';
D.head.insertAdjacentHTML('beforeend',`<style>.csh{grid-column:1/-1;min-width:0;margin:6px 0 10px;padding:14px 0 16px;border-radius:17px;background:#fff1bd;color:#14284b}.csh header{display:flex;align-items:baseline;gap:4px 12px;flex-wrap:wrap;padding:0 16px 10px}.csh h3{margin:0;font-size:18px;font-weight:800}.csh header span{flex:1 1 200px;font-size:14px;line-height:1.5}.csh header a{display:inline-flex;align-items:center;min-height:44px;margin:-10px 0;color:#14284b;font-size:15px;font-weight:800;text-decoration:underline;text-underline-offset:3px}.csh ul{display:flex;gap:10px;margin:0;padding:2px 16px 6px;list-style:none;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scroll-padding-left:16px;scrollbar-width:thin}.csh li{flex:0 0 168px;scroll-snap-align:start}.csh li a{display:block;height:100%;border-radius:12px;background:#fff;color:#14284b;text-decoration:none;overflow:hidden}.csh a:focus-visible{outline:3px solid #1f6feb;outline-offset:2px}.csh .im{display:block;position:relative;aspect-ratio:1;background:#e8eefb}.csh img{display:block;width:100%;height:100%;object-fit:cover}.csh .im i{position:absolute;left:8px;top:8px;padding:4px 8px;border-radius:7px;background:#14284b;color:#fff;font-size:12px;font-style:normal;font-weight:700;line-height:1.2}.csh .tx{display:block;padding:9px 10px 12px}.csh .tx b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;height:2.8em;font-size:14px;line-height:1.4;font-weight:700}.csh .tx small{display:block;margin-top:4px;font-size:12.5px;color:#4d5c82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.csh .tx strong{display:block;margin-top:6px;font-size:17px}@media(max-width:820px){.csh h3{flex:1}.csh header span{order:3;flex-basis:100%}.csh header span:empty{display:none}.csh{margin:2px 0 6px}.csh li{flex-basis:142px}}</style>`);
/* 公平曝光：每次進站順序不同，同一位賣家的商品不會連在一起 */
function mix(l){const seed=mix.s=mix.s||Math.random()*1e9|0,h=x=>{let n=seed;for(const c of x)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n},by={};l.slice().sort((a,b)=>h(a.id)-h(b.id)).forEach(x=>(by[x.k||x.shop]=by[x.k||x.shop]||[]).push(x));const q=Object.keys(by).sort((a,b)=>h(a)-h(b)).map(k=>by[k]),out=[];while(q.some(x=>x.length))q.forEach(x=>{if(x.length)out.push(x.shift())});return out}
const link=x=>x.set?'./online.html?mode=timed&set='+encodeURIComponent(x.set):'./consign.html?item='+encodeURIComponent(x.id);
const card=x=>`<li><a href="${link(x)}"><span class="im">${x.img&&x.img[0]?`<img src="${pic(x.img[0])}" alt="" width="168" height="168" loading="lazy" decoding="async" onerror="this.remove()">`:''}<i>${x.set?'寄賣抽賞':/二手/.test(x.cond||'')?'寄賣・二手':'寄賣'}</i></span><span class="tx"><b>${esc(x.name)}</b><small>${esc(x.cat||(x.set?'整套抽賞':'會員寄賣'))}</small><strong>${x.set?`每抽 ${Number(x.price)||0} 張金券`:nt(x.price)}</strong></span></a></li>`;
function make(l,k,q,total){const e=D.createElement('section');e.className='csh';e.setAttribute('aria-label',q?'相符的會員寄賣商品':'會員寄賣商品');e.innerHTML=`<header><h3>${q?`會員寄賣也有 ${total} 件`:k?'更多會員寄賣':'會員寄賣'}</h3><span>${q||k?'':'會員的收藏，店家點收過才上架，由店家出貨。'}</span><a href="./consign.html">看全部寄賣</a></header><ul>${l.map(card).join('')}</ul>`;return e}
function build(){
  const v=W.SHOP_VIEW||{plain:true,q:''},items=on&&data&&data.on?data.items||[]:[];let l=[],q='';
  if(v.q){q=v.q;const t=v.q.toLowerCase().split(/\s+/);l=items.filter(x=>t.every(w=>(x.name+' '+(x.cat||'')).toLowerCase().includes(w)))}else if(v.plain)l=order.filter(x=>items.includes(x));
  const s=JSON.stringify([q,l.map(x=>[x.id,x.name,x.price,x.shop,x.img&&x.img[0]])]);if(s===sig)return;sig=s;rows.forEach(e=>e.remove());rows=[];
  if(q){if(l.length)rows=[make(l.slice(0,20),0,q,l.length)]}else for(let k=0;k<3&&l.length>k*PER;k++)rows.push(make(l.slice(k*PER,(k+1)*PER),k,'',l.length))}
function place(){
  const g=grid();if(!g)return;build();const top=[...g.children].filter(e=>e.dataset.productId),n=Math.max(1,getComputedStyle(g).gridTemplateColumns.split(' ').length),q=(W.SHOP_VIEW||{}).q;
  rows.forEach((e,k)=>{
    const i=q?n:n*3+k*Math.ceil(40/n)*n,at=top[i-1],x=e.querySelector('ul').scrollLeft;
    if(!at){if(k===0&&(top.length||q&&g.children.length)){const z=top[top.length-1]||g.lastElementChild;if(z!==e&&z.nextElementSibling!==e)z.after(e)}else if(k)e.remove();return}
    if(at.nextElementSibling===e)return;
    /* 客人已經滑過這個位置時，補回高度，畫面不會跳 */
    const was=e.isConnected,above=at.getBoundingClientRect().bottom<0,mark=above&&[...top].find(c=>c.getBoundingClientRect().top>=0),y=mark&&mark.getBoundingClientRect().top;at.after(e);if(mark&&!was){const d=mark.getBoundingClientRect().top-y;if(Math.abs(d)>1)W.scrollBy(0,d)}if(x)e.querySelector('ul').scrollLeft=x});
}
function take(d){if(!d||!d.items&&d.on)return;data=d;order=mix(d.items||[]);place()}
async function load(){if(busy||!on||D.hidden)return;busy=true;try{const r=await W.WANYE_RPC.raw('getConsignV281417',[data&&data.rev||''],30000);if(!r.same){try{localStorage.setItem(KEY,JSON.stringify({at:Date.now(),d:r}))}catch(e){}take(r)}}catch(e){}busy=false}
W.CSSHELF={place,on(v){if(on===v)return;on=v;place();if(v)load()}};
try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&Date.now()-c.at<36e5)take(c.d)}catch(e){}
load();setInterval(load,120000);D.addEventListener('visibilitychange',()=>{if(!D.hidden)load()});
let w=0;addEventListener('resize',()=>{if(innerWidth===w)return;w=innerWidth;clearTimeout(place.t);place.t=setTimeout(place,150)},{passive:true});
})();
