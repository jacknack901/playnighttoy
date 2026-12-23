/* 頑夜 TOY｜陀螺圖鑑 v28.12.68：實品的型號、規格、建議售價，只有文字資料。
 * 零件示意圖是我們自己畫的遊戲零件，不是官方圖。點開才下載資料。 */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
.dx{margin-top:20px}.dx .note{margin:4px 0 12px}.dx-f{display:grid;gap:10px}.dx-f input{box-sizing:border-box;width:100%;min-height:48px;padding:0 14px;border:0;background:#fff;color:var(--ink);font:inherit;font-size:17px;box-shadow:inset 0 0 0 3px var(--ink)}
.dx-c{display:flex;flex-wrap:wrap;gap:6px}.dx-c button{min-height:44px;padding:0 13px;border:0;background:#dbe5f8;color:var(--ink);font:400 17px/1 var(--pix);cursor:pointer}.dx-c button[aria-pressed=true]{background:var(--ink);color:var(--gold)}
.dx-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:12px;margin:14px 0 0;padding:0;list-style:none}.dx-l li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-content:start;padding:12px;background:var(--paper);box-shadow:inset 5px 0 0 var(--k,#8d9ab8);padding-left:18px}
.dx-l b{font-size:17px;line-height:1.4;color:var(--ink);overflow-wrap:anywhere}.dx-l .en{grid-column:1/-1;font-size:14px;color:#51608a;overflow-wrap:anywhere}.dx-l .cd{font:400 16px/1.5 var(--pix);color:#2b4f94;white-space:nowrap}.dx-l p{grid-column:1/-1;margin:4px 0 0;font-size:15px;line-height:1.55;overflow-wrap:anywhere}
.dx-l .fit{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:6px;font-size:15px}.dx-l .fit span{display:inline-flex;gap:6px;align-items:center}.dx-l canvas{width:44px;height:44px;object-fit:contain}.dx-l details{grid-column:1/-1;margin-top:4px;font-size:15px}.dx-l summary{min-height:36px;display:flex;align-items:center;cursor:pointer;color:#2b4f94;font-weight:700}.dx-l ol{margin:0;padding-left:22px;line-height:1.7}.dx-m{margin-top:14px}`;
document.head.append(css);
const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])),num=n=>Number(n).toLocaleString('zh-TW'),K={攻擊:'#e0475c',防守:'#4a80ea',持久:'#3fa877',均衡:'#e8981c'},TAB=[['p','商品'],['c','上蓋'],['r','固鎖'],['t','軸心'],['x','配件']];
let D=null,root=null,open=false,load=false,err='',tab='p',q='',ser='',ty='',max=24;
const norm=s=>String(s).toLowerCase().replace(/[\s\-・]/g,'');
/* 原裝配置 3-60F → 固鎖 3-60、軸心 F；一體式或特殊寫法不拆 */
const fit=s=>{const m=/^([0-9M]-\d\d)([A-Za-z]{1,2})$/.exec(s);if(!m)return s?`<p>原裝配置 ${esc(s)}</p>`:'';const has=(k,v)=>D[k].some(x=>x[0]===v);return has('r',m[1])&&has('t',m[2])?`<div class="fit"><span><canvas data-part="r.${m[1]}" aria-hidden="true"></canvas>固鎖 ${m[1]}</span><span><canvas data-part="t.${m[2]}" aria-hidden="true"></canvas>軸心 ${m[2]}</span></div>`:`<p>原裝配置 ${esc(s)}</p>`};
const price=(tw,jp)=>[tw?'台灣 NT$ '+num(tw):'',jp?'日本 ¥'+num(jp):''].filter(Boolean).join('，'),src=s=>s?`<p>收錄商品：${esc(s.split(/[\s・]+/).join('、'))}</p>`:'',li=(k,h)=>`<li${K[k]?` style="--k:${K[k]}"`:''}>${h}</li>`;
const ROW={
 p:x=>li(x[4],`<b>${esc(x[2])}</b><span class="cd">${esc(x[0])}</span><span class="en">${esc(x[3])}</span><p>${[x[1],x[4]&&x[4]+'型',x[5]].filter(Boolean).map(esc).join('，')}</p>${fit(x[6])}${price(x[7],x[8])?`<p>官方建議售價 ${price(x[7],x[8])}</p>`:''}${x[9]?`<p>發售日 ${esc(x[9])}</p>`:''}${x[10]?`<details><summary>看全部款式</summary><ol>${x[10].split(' / ').map(y=>`<li>${esc(y.replace(/^\d+\s*/,''))}</li>`).join('')}</ol></details>`:''}`),
 c:x=>li(x[2],`<b>${esc(x[0])}</b><span class="cd">${esc(x[4])}</span><span class="en">${esc(x[1])}</span>${x[2]||x[3]?`<p>${[x[2]&&x[2]+'型',x[3]].filter(Boolean).join('，')}</p>`:''}${src(x[5])}`),
 r:x=>li(x[1],`<b>${esc(x[0])}</b><canvas data-part="r.${esc(x[0])}" aria-hidden="true"></canvas><p>${[x[1]&&x[1]+'型',x[2]==='M'?'金屬':'凸點 '+esc(x[2])+' 個','高度 '+esc(x[3])].filter(Boolean).join('，')}</p>${src(x[5])}`),
 t:x=>li(x[2],`<b>${esc(x[0])}</b><canvas data-part="t.${esc(x[0])}" aria-hidden="true"></canvas><span class="en">${esc(x[1])}</span><p>${[x[2]&&x[2]+'型',esc(x[3]),x[4]&&'高度 '+esc(x[4]),x[5]&&'齒數 '+esc(x[5])].filter(Boolean).join('，')}</p>${src(x[7])}`),
 x:x=>li('',`<b>${esc(x[2])}</b><span class="cd">${esc(x[0])}</span><span class="en">${esc(x[3])}</span><p>${esc(x[1])}</p>${price(x[4],x[5])?`<p>官方建議售價 ${price(x[4],x[5])}</p>`:''}`)};
const TYPE={p:4,c:2,r:1,t:2},hit=()=>{const w=norm(q);return D[tab].filter(x=>(!w||norm(x.join(' ')).includes(w))&&(!ty||TYPE[tab]===undefined||x[TYPE[tab]]===ty)&&(!ser||!/[px]/.test(tab)||String(x[0]).startsWith(ser)))};
const chip=(k,l,v)=>`<div class="dx-c" role="group" aria-label="${k==='tab'?'分類':k==='ser'?'系列':'類型'}">${l.map(([a,b])=>`<button type="button" data-dx="${k}" data-v="${a}" aria-pressed="${a===v}">${b}</button>`).join('')}</div>`;
function list(){const l=hit(),e=root.querySelector('#dxL');e.innerHTML=`<p class="note" role="status" style="margin-top:12px">${l.length?'找到 '+num(l.length)+' 筆':'找不到，換個關鍵字試試。'}</p><ul class="dx-l">${l.slice(0,max).map(ROW[tab]).join('')}</ul>${l.length>max?'<button class="av-btn dx-m" type="button" data-dx="more">再看 24 筆</button>':''}`;e.querySelectorAll('canvas[data-part]').forEach(c=>window.PX_PART&&PX_PART(c.dataset.part,c))}
function paint(){
  if(!root)return;let h='<section class="g-card dx"><h2>陀螺圖鑑</h2>';
  if(!open)h+='<p class="note">查實品的型號、原裝配置、發售日和建議售價。</p><button class="av-btn go" type="button" data-dx="open">打開圖鑑</button>';
  else if(!D)h+=err?`<p>${esc(err)}</p><button class="av-btn" type="button" data-dx="open">重新讀取</button>`:'<p role="status">正在打開圖鑑…</p>';
  else h+=`<p class="note">資料整理到 ${esc(D.date)}，參考玩家網站 BeybladeHub，不是官方資料。建議售價不是本店售價，要買請問<a href="${esc(window.WANWAN_OFFICIAL_LINE_URL||'https://lin.ee/sUCSbJV')}" target="_blank" rel="noopener noreferrer">官方 LINE</a>。</p><div class="dx-f">${chip('tab',TAB.map(([k,n])=>[k,n+' '+D[k].length]),tab)}<label class="g-sr" for="dxQ">搜尋圖鑑</label><input id="dxQ" type="search" autocomplete="off" placeholder="輸入型號、名稱或零件，例如 BX-01、3-60" value="${esc(q)}">${/[px]/.test(tab)?chip('ser',[['','全部系列'],['BX','BX'],['UX','UX'],['CX','CX']],ser):''}${TYPE[tab]!==undefined?chip('ty',[['','全部類型'],...Object.keys(K).map(k=>[k,k])],ty):''}</div><div id="dxL"></div><p class="note" style="margin-top:12px">零件圖是遊戲裡的示意圖，外形和顏色與實品不同。</p>`;
  root.innerHTML=h+'</section>';if(open&&D)list()}
async function get(){if(load||D)return;load=true;err='';paint();try{const r=await fetch('./top-dex-v281268.json?v=281268a');if(!r.ok)throw 0;D=await r.json()}catch(e){err='圖鑑沒有讀到，請再試一次。'}load=false;paint()}
document.addEventListener('click',e=>{const b=e.target.closest('#avDex [data-dx]');if(!b)return;const k=b.dataset.dx,v=b.dataset.v;
  if(k==='open'){open=true;return void(D?paint():get())}if(k==='more'){max+=24;return list()}
  if(k==='tab'){tab=v;ty=ser=''}else if(k==='ser')ser=v;else ty=v;max=24;paint();root.querySelector(`[data-dx="${k}"][data-v="${v}"]`)?.focus({preventScroll:true})});
let t=0;document.addEventListener('input',e=>{if(e.target.id!=='dxQ')return;q=e.target.value;max=24;clearTimeout(t);t=setTimeout(()=>{if(D&&root.querySelector('#dxL'))list()},150)});
window.TOP_DEX={show(el,on){el.hidden=!on;if(on&&root!==el){root=el;paint()}}};
})();
