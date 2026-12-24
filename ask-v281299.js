/* 頑夜 TOY｜問價商品 v28.12.99
 * 標籤有「問價」，或沒有填售價的商品：不顯示金額、不能進購物車，按鈕直接打開官方 LINE，並把商品名稱、編號、連結先打好。 */
(function(){
'use strict';
const LINE='@716hgtgt',esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const is=p=>!!p&&(/問價/.test(String(p.tags||''))||!(Number(p.price)>0));
const text=p=>`你好，我想問這個商品的價格：\n${p.name||'商品'}\n商品編號：${p.id||p.productId||''}\n${location.origin}/shop.html?q=${encodeURIComponent(p.name||'')}`;
const url=p=>'https://line.me/R/oaMessage/'+encodeURIComponent(LINE)+'/?'+encodeURIComponent(text(p));
const btn=(p,cls)=>`<a class="${cls} ask-btn" href="${esc(url(p))}" target="_blank" rel="noopener noreferrer" data-ask="${esc(text(p))}">LINE 問價</a>`;
window.WANYE_ASK={is,url,text,btn,label:'價格請洽詢'};
const css=document.createElement('style');css.textContent='body a.ask-btn.ask-btn.ask-btn.ask-btn{display:inline-flex!important;align-items:center;justify-content:center;text-decoration:none!important;background:#067a3c!important;border-color:#067a3c!important;color:#fff!important;font-weight:800;font-size:16px!important}.ask-btn:focus-visible{outline:3px solid #9f63e7;outline-offset:2px}.ask-tip{position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;max-width:88vw;padding:12px 18px;border-radius:12px;background:#14284b;color:#fff;font-size:15px;font-weight:700;line-height:1.5}';document.head.append(css);
/* 電腦版 LINE 不一定會帶入文字，所以同時複製一份 */
document.addEventListener('click',e=>{const a=e.target.closest('[data-ask]');if(!a)return;e.stopPropagation();try{navigator.clipboard.writeText(a.dataset.ask).then(()=>{const t=document.createElement('div');t.className='ask-tip';t.setAttribute('role','status');t.textContent='正在打開 LINE。沒有自動帶入文字的話，直接貼上就好，商品資料已經複製。';document.body.append(t);setTimeout(()=>t.remove(),5000)}).catch(()=>{})}catch(x){}},true);
})();
