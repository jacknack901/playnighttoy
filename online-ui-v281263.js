/* 頑夜 TOY｜線上抽賞共用版型 v28.12.63
 * 線上抽賞、選籤抽、集單抽、日本代抽都用這裡的卡片、圖片框、獎項和籤號，四個分頁才會長得一樣。
 * 圖片一律放在固定比例的方框裡，完整顯示、上下左右置中；抓不到就換備用網址，再不行顯示店名。 */
(function(){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=v=>Math.round(Number(v||0)).toLocaleString('en-US');
const drive=(u,s)=>{try{const x=new URL(u);if(/drive\.google\.com$/i.test(x.hostname)){const id=x.searchParams.get('id')||(x.pathname.match(/\/d\/([^/]+)/)||[])[1];if(id)return'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w'+s}}catch(e){}return u};
const web=u=>/^https?:\/\//i.test(u||'');
/* o：url、back 備用網址、html 沒有圖時放的內容（像素圖）、eager */
function media(o,size=520){
  const u=web(o.url)?drive(o.url,size):'',b=web(o.back)&&o.back!==o.url?o.back:'';
  return `<span class="ok-media${u?'':o.html?' own':' none'}">${u?`<img src="${esc(u)}"${b?` data-spare="${esc(b)}"`:''} alt="${esc(o.alt||'')}" ${o.eager?'fetchpriority="high"':'loading="lazy"'} decoding="async" referrerpolicy="no-referrer">`:o.html||''}<span class="ok-none" aria-hidden="true">${esc(o.mark||'頑夜 TOY')}</span></span>`;
}
document.addEventListener('error',e=>{const i=e.target;if(!i||i.tagName!=='IMG'||!i.parentNode.classList||!i.parentNode.classList.contains('ok-media'))return;if(i.dataset.spare){i.src=i.dataset.spare;i.removeAttribute('data-spare')}else{i.parentNode.classList.add('none');i.hidden=true}},true);
/* 賞別的顏色：最後賞紅、A 賞金，其他深藍 */
const tone=g=>/最後|last/i.test(g||'')?'last':/^A/i.test(g||'')?'a':'';
const prize=(p,o={})=>`<li class="ok-prize ${tone(p.grade)}${p.out?' out':''}">${media({url:p.image,back:p.back,html:p.html,alt:'',mark:p.grade},260)}<div><em>${esc(p.grade)}</em><b>${esc(p.name)}</b>${p.sub?`<small>${esc(p.sub)}</small>`:''}</div></li>`;
/* 籤：k＝free 可選、on 選了、taken 被選走、mine 我的、open 已開 */
const ticket=(n,k,sub,attr='',label='')=>k==='free'||k==='on'||k==='taken'||k==='wait'||k==='mine'&&attr?`<button type="button" class="ok-no ${k}" ${attr} aria-label="${esc(label||n+' 號')}"><b>${n}</b><small>${esc(sub||'')}</small></button>`:`<span class="ok-no ${k} ${tone(sub)}"><b>${n}</b><small>${esc(sub||'')}</small></span>`;
/* 卡片。open 是整個按鈕的屬性字串；整張卡都可以點 */
function card(o){
  const pct=Math.max(0,Math.min(100,Number(o.pct||0))),ps=(o.prizes||[]).slice(0,4);
  return `<article class="ok-card ${o.cls||''}"${o.attr?' '+o.attr:''}><div class="ok-cover">${media({url:o.image,back:o.back,html:o.html,alt:o.name,eager:o.eager},700)}<span class="ok-state ${o.tone||''}">${esc(o.state)}</span></div>
<div class="ok-info"><h3>${esc(o.name)}</h3><p class="ok-price">${esc(o.price)} <small>${esc(o.unit||'')}</small></p>${o.clock?`<p class="ok-clock">${o.clock}</p>`:''}${o.facts?`<dl class="ok-facts">${o.facts.map(f=>`<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>`:''}
<div class="ok-prog"><p><b>${esc(o.left)}</b><span>${esc(o.right||'')}</span></p><i><u style="width:${pct}%"></u></i></div>${ps.length?`<ul class="ok-peek">${ps.map(p=>`<li class="${tone(p.grade)}">${media({url:p.image,back:p.back,html:p.html,alt:'',mark:p.grade},220)}<em>${esc(p.grade)}</em></li>`).join('')}</ul>`:''}
<button class="ok-btn go ok-open" type="button" ${o.open}>${esc(o.cta)}</button></div></article>`;
}
/* 套數少的時候卡片放大成一張橫的籤，不會孤零零一小張 */
function grid(el,list,empty){if(!el)return;el.className='ok-grid';el.dataset.n=list.length>2?'many':list.length;el.innerHTML=list.length?list.join(''):`<p class="ok-empty">${esc(empty)}</p>`}
const wait=(el,t)=>{if(el){el.className='ok-grid';el.dataset.n='0';el.innerHTML=`<p class="ok-empty" role="status">${esc(t)}</p>`}};
window.OK={esc,num,media,prize,ticket,card,grid,wait,tone};
})();
