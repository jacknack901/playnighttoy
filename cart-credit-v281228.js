/* 頑夜 TOY｜購物車的會員預購額度 v28.12.28
 * 銀牌以上會員在額度內可以先不付款。這支只在結帳區多加一個付款選項，
 * 訂金與全額的流程仍由各頁原本的程式處理。額度與價格一律由後端重新驗證。 */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const read=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?f:v}catch(e){return f}};
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const money=v=>'NT$ '+Math.round(Number(v||0)).toLocaleString('zh-TW');
const token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'';
let expired='',live=null,liveToken='',busy=false,pending=null;
const credit=()=>live&&liveToken===token()?live:(read('wanye:memberCache',null)?.data?.memberCenter?.credit||null);
const total=()=>Number(($('#cartTotal')?.textContent||'').replace(/[^\d.]/g,''))||0;
const ids=()=>[...document.querySelectorAll('#cartList [data-cart-remove]')].map(b=>b.dataset.cartRemove);

document.head.insertAdjacentHTML('beforeend',`<style>
.cart-credit{margin:0 0 10px;padding:12px;border:1px solid #d3deef;border-radius:12px;background:#fff;color:#33456a;font-size:14px;line-height:1.55}
.cart-credit label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}.cart-credit input{flex:0 0 auto;width:18px!important;height:18px;margin:3px 0 0}
.cart-credit b{display:block;font-size:15px;color:#29436f}.cart-credit small{display:block;font-size:13px;color:#5f6d87}.cart-credit a{color:#315eb1;text-decoration:underline}
.cart-credit.on{border-color:#2f7d54;background:#f1faf4}
.cart-use-credit :is(.cart-points-box,.cart-points-login,.cart-pay-breakdown,.cart-pay-summary,.cart-checkout-note),.cart-use-credit .cart-checkout-form label:not(:has(#cartOrderNote)){display:none!important}
</style>`);

function paint(){
  const shell=$('#cartCheckout .cart-checkout-shell'),plan=shell&&$('.cart-plan',shell);if(!plan)return;
  const c=credit(),sum=total()+(window.CART_SHIP&&CART_SHIP()?CART_SHIP().fee:0),was=$('#cartCreditPick')?.checked;let box=$('.cart-credit',shell),html='',ok=false;
  if(window.CART_HAS_DIRECT&&CART_HAS_DIRECT())html='';   // 購物車有現貨就要先付款，不出現「先不付款」
  else if(!token()||expired===token())html='<b>銀牌會員開始可以先不付款</b><small><a href="./member.html">登入會員</a>，看你的預購額度。</small>';
  else if(!c)html=live===false?'':'<small>正在確認你的預購額度…</small>';
  else if(!(c.limit>0))html=`<b>這筆需要先付訂金或全額</b><small>銀牌開始有預購額度，可以先不付款。你現在是${esc(c.tier)}。</small>`;
  else if(sum>c.remaining)html=`<b>超過預購額度，請先付訂金或全額</b><small>這次 ${money(sum)}，額度還剩 ${money(c.remaining)}（${esc(c.tier)}共 ${money(c.limit)}）。</small>`;
  else{ok=true;html=`<label><input type="radio" name="cartPaymentPlan" value="credit" id="cartCreditPick"><span><b>先不付款，到貨再付 ${money(sum)}</b><small>${esc(c.tier)}，額度還剩 ${money(c.remaining)}，下單後剩 ${money(c.remaining-sum)}</small></span></label>`}
  if(!html){box?.remove();return use(false)}
  if(!box){plan.insertAdjacentHTML('beforebegin','<div class="cart-credit"></div>');box=$('.cart-credit',shell);box.fresh=true}
  if(box.dataset.h!==html){box.dataset.h=html;box.innerHTML=html;
    if(ok&&(box.fresh||was)&&!shell.dataset.picked)$('#cartCreditPick').checked=true;box.fresh=!ok&&!!box.fresh}
  use(!!$('#cartCreditPick')?.checked);
}
function use(on){
  const shell=$('#cartCheckout .cart-checkout-shell');if(!shell)return;
  shell.classList.toggle('cart-use-credit',on);$('.cart-credit',shell)?.classList.toggle('on',on);
  const b=$('[data-cart-submit]',shell);if(b&&!busy){if(on)b.textContent='確認預購，到貨再付款';else if(window.CART_HOW)CART_HOW();else b.textContent='我已匯款，確認送出訂單'}
}
async function refresh(){
  const t=token();if(!t||!window.WANYE_RPC)return;
  try{live=await WANYE_RPC.write('getPreorderCreditV281228',[t,device()],30000);liveToken=t}
  catch(e){if(/失效|重新登入|停用|裝置/.test(e.message||''))expired=t;else if(!credit())live=false}
  paint();
}
function requestId(sig){
  if(!pending)pending=read('wanye:cartCreditPending',null);
  if(!pending||pending.sig!==sig||Date.now()-pending.at>18e5){pending={sig,at:Date.now(),id:'CART-'+Date.now()+'-'+Math.random().toString(36).slice(2,10)};try{localStorage.setItem('wanye:cartCreditPending',JSON.stringify(pending))}catch(e){}}
  return pending.id;
}
async function submit(btn){
  if(busy)return;
  const sh=window.CART_SHIP&&CART_SHIP(),msg=$('#cartCheckoutMsg'),list=ids(),sum=total()+(sh?sh.fee:0),note=$('#cartOrderNote')?.value.trim()||'';
  const say=(t,c)=>{if(msg){msg.className='cart-checkout-msg'+(c?' '+c:'');msg.textContent=t}};
  if(sh&&sh.err){$('#cartShipTo')?.focus();return say(sh.err,'error')}
  busy=true;btn.disabled=true;btn.textContent='訂單處理中，請勿重複點擊…';say('正在建立預購單，請不要關閉這一頁。');
  try{
    const r=await WANYE_RPC.write('submitShopCartCreditV281228',[{cartRequestId:requestId(JSON.stringify([list,sum,note,...(sh?[sh.way,sh.to]:[])])),note,expectedTotal:sum,...(sh?{ship46:1,deliveryMethod:sh.way,shipTo:sh.to,shipFee:sh.fee}:{}),items:list.map(id=>({productId:id,qty:1,variantName:''}))},token(),device()],60000);
    pending=null;localStorage.removeItem('wanye:cartCreditPending');live=r.credit||null;liveToken=token();
    list.forEach(id=>document.querySelector(`#cartList [data-cart-remove="${CSS.escape(id)}"]`)?.click());
    const oid=esc(r.cartId||''),box=$('#cartCheckout');
    if(box)box.innerHTML=`<div class="cart-credit on"><b>${r.replayed?'這張預購單已經成立，沒有重複建立':'預購已成立，不用先付款'}</b><small>到貨通知後再付 ${money(r.total||sum)}。</small><small>購物車編號</small><strong style="word-break:break-all">${oid}</strong>${r.credit?`<small>預購額度還剩 ${money(r.credit.remaining)}</small>`:''}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn soft" type="button" data-copy-order="${oid}">複製編號</button><a class="btn soft" href="./member.html">查看我的預購</a></div></div>`;
  }catch(e){
    let t=e.message||'送出失敗，請再試一次。';if(/不支援的公開 API|此 API 不允許/.test(t))t='預購額度功能還沒開放，請先付訂金或全額。';
    say(t,'error');busy=false;btn.disabled=false;btn.textContent='確認預購，到貨再付款';refresh();
  }finally{busy=false}
}
// 比各頁原本的 document 監聽先收到；只有選了額度才攔下來
window.addEventListener('click',e=>{const b=e.target.closest?.('[data-cart-submit]');if(b&&$('#cartCreditPick')?.checked){e.preventDefault();e.stopImmediatePropagation();submit(b)}},true);
document.addEventListener('change',e=>{if(e.target.name==='cartShip')setTimeout(paint);if(e.target.name==='cartPaymentPlan'){const s=$('#cartCheckout .cart-checkout-shell');if(s)s.dataset.picked='1';use(e.target.value==='credit')}});
let shown=null,seen='';
new MutationObserver(()=>{
  const shell=$('#cartCheckout .cart-checkout-shell'),key=$('#cartTotal')?.textContent||'';
  if(shell&&shell!==shown){shown=shell;seen=key;paint();refresh()}
  else if(shell&&key!==seen){seen=key;paint()}
  else if(!shell)shown=null;
}).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
