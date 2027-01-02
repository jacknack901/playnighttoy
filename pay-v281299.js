/* v28.12.99 LINE Pay 付款結果。扣款和入帳都由後端向 LINE Pay 確認，這一頁只顯示結果 */
(()=>{'use strict';
const box=document.getElementById('pay'),Q=new URLSearchParams(location.search),id=String(Q.get('o')||Q.get('orderId')||''),LINE='https://lin.ee/sUCSbJV';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),money=n=>'NT$ '+Number(n||0).toLocaleString(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const HOME={CART:['./shop.html','回商城'],BOX:['./avatar.html#box','去開盲盒'],PACK:['./avatar.html#bag','去背包看看'],LD:['./online.html','回頑夜抽'],GT:['./online.html?mode=timed','回頑夜抽'],CS:['./consign.html#buy','看我的寄賣訂單'],CF:['./consign.html#sell','回我的寄賣'],LV:['./kuji.html','回去等開視訊'],KG:['./online.html?mode=group','回集單抽'],CM:['./custom.html#mine','看我的客製訂單']};
let back='',last=null,busy=false;try{back=sessionStorage.getItem('wanye:payBack')||''}catch(e){}
const rpc=(action,ms)=>WANYE_RPC.write('linePayV281299',[{action,id}],ms||80000);
const sum=d=>`<div class="pay-sum"><span>${esc(d.title)}</span><b>${money(d.amount)}</b></div>${d.cart?`<p class="pay-id">訂單編號 ${esc(d.cart)}</p>`:''}`;
const home=(d,go)=>{const h=HOME[d.kind]||HOME.CART,u=/^(LD|GT|LV|KG)$/.test(d.kind)&&/^[\w.-]+\.html/.test(back)?'./'+back:h[0];return `<a class="${go?'go':''}" href="${esc(u)}">${h[1]}</a>`};
const wait=(t,p)=>{box.dataset.s='busy';box.innerHTML=`<h1>${t}</h1><p>${p}</p><div class="pay-bar"><i></i></div>`};
/* 取消的話，把商品放回購物車 */
function cartBack(d){
  if(d.kind!=='CART')return false;
  try{const s=JSON.parse(localStorage.getItem('wanye:payCart')||'null');if(!s||s.id!==String(d.id).replace(/-\d+$/,''))return false;
    const now=JSON.parse(localStorage.getItem('wanye:cart')||'[]'),it=JSON.parse(localStorage.getItem('wanye:cartItems')||'{}');
    localStorage.setItem('wanye:cart',JSON.stringify([...new Set([...now,...s.cart].map(String))]));localStorage.setItem('wanye:cartItems',JSON.stringify({...s.items,...it}));localStorage.removeItem('wanye:payCart');localStorage.removeItem('wanye:cartCheckoutPendingV281214');return true}catch(e){return false}
}
function show(d,note){
  last=d;box.dataset.s=d.state;const err=note?`<p role="alert"><b>${esc(note)}</b></p>`:'';let h='';
  if(d.state==='done'){try{localStorage.removeItem('wanye:payCart')}catch(e){}
    h=`<h1>付款完成</h1><p>${{CART:'我們收到你的訂單了。到貨後會用 LINE 通知你。',BOX:'盲盒券已經放進背包。',PACK:'禮包已經放進背包。',LD:'你的籤已經確定，等時間到開獎。',CS:'款項收到了，店家準備好會通知你取貨或寄出。',CF:'月費已經入帳，可以開始上架。',CM:'款項收到了，店家會開始製作。進度在「我的客製」看得到。',LV:'店家收到通知了，準備開視訊。請回到配率頁等候。',KG:'名額已經確定，湊滿後店家會通知你開抽。',GT:d.given?`${d.given} ${/頑夜幣/.test(d.title)?'頑夜幣已經入帳':'張抽獎券已經放進背包'}，可以抽了。`:'款項收到了，店家確認後就會入帳，入帳就能抽。'}[d.kind]}</p>${sum(d)}<div class="pay-act">${d.kind==='CART'?'<a class="go" href="./member.html">查看我的訂單</a>':''}${home(d,d.kind!=='CART')}</div>`}
  else if(d.state==='fix')h=`<h1>已經收到款項</h1><p>款項收到了，但訂單還在處理。店家已經收到通知，<b>請不要再付一次</b>。</p>${sum(d)}<p class="pay-id">付款編號 ${esc(d.id)}</p><div class="pay-act"><a class="go" href="${LINE}">聯絡官方 LINE</a>${home(d)}</div>`;
  else if(d.state==='busy')h=`<h1>還在確認付款</h1><p>LINE Pay 還沒有回覆。系統會自動繼續確認，<b>請先不要再付一次</b>。幾分鐘後重新整理這一頁就能看到結果。</p>${sum(d)}<p class="pay-id">付款編號 ${esc(d.id)}</p><div class="pay-act"><button type="button" class="go" data-a="look">再確認一次</button><a href="${LINE}">聯絡官方 LINE</a></div>`;
  else if(d.state==='cancel'){const b=cartBack(d);h=`<h1>付款取消了</h1><p>${esc(d.why&&d.why!=='客人取消'?d.why+'。':'沒有扣款。')}${b?'商品已經放回購物車。':''}</p>${sum(d)}<div class="pay-act">${home(d,true)}</div>`}
  else if(d.state==='back')h=`<h1>已經退款</h1><p>這筆付款已經辦理退款。實際入帳時間依 LINE Pay 為準。</p>${sum(d)}<div class="pay-act">${home(d,true)}</div>`;
  else h=`<h1>還沒有付款</h1><p>${d.state==='fail'?'LINE Pay 沒有付款成功，':''}沒有扣款。${d.kind==='CART'?'訂單保留 60 分鐘，超過會自動取消。':'訂單還在，也可以改用其他方式付。'}</p>${sum(d)}<div class="pay-act"><button type="button" class="go" data-a="again">用 LINE Pay 付款</button>${d.kind==='CART'?'<button type="button" data-a="cancel">取消訂單</button>':home(d)}</div>`;
  box.innerHTML=err+h;
}
const bad=e=>{const m=e&&e.message||'連線失敗，請再試一次。';if(last)return show(last,m);box.dataset.s='err';box.innerHTML=`<h1>讀不到付款結果</h1><p>${esc(m)}</p><p>如果已經付款，<b>請不要再付一次</b>。系統會自動確認，也可以把付款編號傳給我們。</p><p class="pay-id">付款編號 ${esc(id)}</p><div class="pay-act"><button type="button" class="go" data-a="look">再試一次</button><a href="${LINE}">聯絡官方 LINE</a></div>`};
/* 買券：券已經到了，直接帶回剛才那一套 */
function gold(d){try{const g=JSON.parse(sessionStorage.getItem('wanye:gtGo')||'null');if(!g||g.id!==String(d.id).replace(/-\d+$/,''))return;sessionStorage.setItem('wanye:gtGo',JSON.stringify({...g,done:d.given}))}catch(e){return}setTimeout(()=>location.replace(/^online\.html/.test(back)?'./'+back:'./online.html?mode=timed'),700)}
async function look(first){
  if(busy)return;busy=true;wait('正在確認付款','請不要關掉這一頁。');
  try{let d=await rpc(first);for(let i=0;d.state==='busy'&&i<14;i++){await sleep(i<5?2500:6000);d=await rpc('status')}show(d);if(d.state==='done'){rpc('told').catch(()=>{});if(d.given)gold(d)}}catch(e){bad(e)}busy=false;
}
box.addEventListener('click',async e=>{
  const a=e.target.closest('[data-a]')?.dataset.a;if(!a||busy)return;if(a==='look')return void look('confirm');
  busy=true;wait(a==='again'?'正在打開 LINE Pay':'正在取消訂單','請稍等一下。');
  try{const d=await rpc(a);if(a==='again'&&LPAY.go(d,back))return;show(d)}catch(x){bad(x)}busy=false;
});
addEventListener('pageshow',e=>{if(e.persisted){busy=false;look('confirm')}});
document.addEventListener('DOMContentLoaded',()=>{if(!/^PNW-[0-9a-f]{20}(-\d+)?$/.test(id)){box.innerHTML='<h1>找不到這筆付款</h1><p>請從商城或頑夜村重新付款。</p><div class="pay-act"><a class="go" href="./shop.html">回商城</a></div>';return}look(Q.get('x')?'status':'confirm')});
})();
