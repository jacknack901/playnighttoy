/* 頑夜 TOY｜頑夜幣錢包與付款元件 v28.14.31
 * 1. 每一頁上方顯示頑夜幣餘額，按下去是唯一的儲值窗口。
 * 2. PN_PAY：付款方式卡片、餘額不足時直接補差額。
 * 3. 所有「匯款後五碼」欄位、匯款帳號，全站同一個樣子。 */
(()=>{'use strict';
const W=window,D=document,$=(s,r=D)=>r.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=n=>Number(n||0).toLocaleString('en-US');
const get=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},tk=()=>get('wanye:memberToken'),dev=()=>get('wanye:deviceId'),KEY='wanye:coin';
const rpc=(n,a,ms)=>W.WANYE_RPC.write(n,a,ms||60000),fail=e=>String(e&&e.message||'沒有成功，請再試一次。');
let S={coin:null,on:false,line:false,at:0},G=null,busy='',msg='',bad=false,n=300,need=0,adult=false,rq='',back='',t0=0,clock=0;
try{const c=JSON.parse(get(KEY)||'null');if(c&&c.t===tk().slice(-12))S=c}catch(e){}
const keep=()=>{S.t=tk().slice(-12);S.at=Date.now();put(KEY,JSON.stringify(S))};
const COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#f2a51f"/><circle cx="12" cy="12" r="8.200" fill="#ffd95e"/><path d="M13.800 6.500a5.800 5.800 0 1 0 3.900 8.900 6 6 0 0 1-3.900-8.900z" fill="#a85d00"/></svg>';
D.head.insertAdjacentHTML('beforeend',`<style>
.pn-coin{display:inline-flex;align-items:center;gap:5px;flex:none;min-height:44px;margin:0 6px 0 0;padding:0 11px 0 7px;border:0;border-radius:22px;background:#fff3cf!important;color:#5a3200!important;box-shadow:none!important;font:700 16px/1 system-ui,"Noto Sans TC",sans-serif;cursor:pointer;touch-action:manipulation}.pn-coin span{color:#5a3200!important}.pn-coin svg{width:24px;height:24px}.pn-coin i{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#e0344a;color:#fff;font:700 14px/1 system-ui;font-style:normal}
@media(max-width:560px){.site-header .brand:has(~.head-actions .pn-coin) .sub{display:none}.pn-coin{margin-right:4px;padding:0 8px 0 5px;font-size:15px}.pn-coin i{display:none}.site-header:has(.pn-top) .brand .name{display:none!important}}@media(max-width:430px){.site-header:has(.pn-coin) .brand .name{display:none!important}}
.pw{box-sizing:border-box;width:min(500px,100vw);max-width:none;max-height:calc(100dvh - 20px);margin:auto;padding:0;border:0;border-radius:24px;background:#f3f6fd;color:#1d2b4f;box-shadow:0 24px 70px rgba(10,18,48,.5);font:16px/1.6 system-ui,"Noto Sans TC",sans-serif;overflow:auto;overscroll-behavior:contain}.pw::backdrop{background:rgba(10,16,38,.6)}.pw *{box-sizing:border-box}.pw :is(h2,h3,p,ul){margin:0}.pw :is(button,input){font:inherit;color:inherit}
.pw-top{position:relative;padding:20px 20px 22px;background:linear-gradient(120deg,#ffd95e,#f7a823);color:#4c2800}.pw-top h2{font-size:17px;color:inherit}.pw-top b{display:flex;align-items:center;gap:8px;margin-top:2px;font-size:36px;line-height:1.2}.pw-top b svg{width:36px;height:36px}.pw-top small{font-size:15px}.pw-x{position:absolute;right:12px;top:12px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.55);font-size:22px!important;line-height:1;cursor:pointer}
.pn-xw{position:sticky;top:0;z-index:9;height:0;text-align:right}.pn-x{position:relative;display:inline-grid;place-items:center;width:48px;height:48px;margin:10px 10px 0 0;padding:0;border:0;border-radius:50%;background:#1d2b4f!important;color:#fff!important;font:700 26px/1 system-ui!important;box-shadow:0 2px 8px rgba(10,18,48,.35)!important;cursor:pointer;touch-action:manipulation}.pn-x::after{content:"";position:absolute;inset:-10px}
.pw-in{display:grid;gap:16px;padding:18px 20px 22px}.pw h3{font-size:17px;color:#1d2b4f}
.pw-am{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pw-am button{min-height:60px;border:2px solid #cfdaf0;border-radius:14px;background:#fff;font-weight:700;font-size:19px;cursor:pointer}.pw-am button small{display:block;font-size:14px;font-weight:400;color:#56658a}.pw-am [aria-pressed=true]{border-color:#e39213;background:#fff6dd}
.pw-own{display:flex;align-items:center;gap:10px}.pw-own input{flex:1;min-width:0;height:50px;padding:0 14px;border:2px solid #cfdaf0;border-radius:12px;background:#fff;font-size:18px}
.pn-step{display:inline-grid;grid-template-columns:48px 76px 48px;overflow:hidden;border:2px solid #b9c7e4;border-radius:14px;background:#fff}.pn-step>button{min-height:48px!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#e8eef9!important;color:#1d2b4f!important;font:700 24px/1 system-ui!important;box-shadow:none!important;cursor:pointer;touch-action:manipulation}.pn-step>input{width:100%!important;min-height:48px!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#fff!important;color:#1d2b4f!important;font:700 20px/1 system-ui!important;text-align:center;-moz-appearance:textfield}.pn-step>input::-webkit-inner-spin-button{appearance:none}.pn-step>input:focus-visible{outline:3px solid #f0a91c;outline-offset:-3px}
.pw-way{display:grid;gap:8px}.pn-way{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:12px;width:100%;min-height:68px;padding:10px 14px;border:2px solid #cfdaf0;border-radius:16px;background:#fff;color:#1d2b4f;text-align:left;cursor:pointer}.pn-way:not(:disabled):active{transform:translateY(1px)}.pn-way:disabled{opacity:.55;cursor:default}.pn-way .ic{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:#eaf0fc;font:800 13px/1.100 system-ui;text-align:center}.pn-way .ic svg{width:32px;height:32px}.pn-way .ic.l{background:#06c755;color:#fff}.pn-way b{display:block;font-size:17px}.pn-way small{display:block;color:#56658a;font-size:14px;line-height:1.400}.pn-way>u{padding:6px 12px;border-radius:99px;background:#1d2b4f;color:#fff;font-weight:700;text-decoration:none;white-space:nowrap}
.pw-ck{display:flex;gap:10px;align-items:flex-start;font-size:15px}.pw-ck input{flex:none;width:22px;height:22px;margin:1px 0 0;accent-color:#1d2b4f}.pw-ck.need{padding:10px;border-radius:12px;background:#fde4e2;color:#8c1d18;font-weight:700}
.pw-m{padding:12px 14px;border-radius:12px;background:#e4f6ea;color:#0b5a33;font-weight:700}.pw-m.bad{background:#fde4e2;color:#8c1d18}
.pw-od{display:grid;gap:8px;padding:0;list-style:none}.pw-od li{display:grid;grid-template-columns:1fr auto;gap:8px 12px;align-items:center;padding:12px 14px;border-radius:14px;background:#fff}.pw-od li small{display:block;color:#56658a}.pw-od em{font-style:normal;font-weight:700;color:#9a5c00}.pw-od em.ok{color:#0b6a40}.pw-od em.off{color:#68758c}.pw-od form,.pw-od .r{grid-column:1/-1;display:grid;gap:10px}.pw-od .r{grid-template-columns:1fr 1fr}
.pw-b{min-height:48px;padding:0 16px;border:0;border-radius:12px;background:#1d2b4f;color:#fff!important;font-weight:700!important;cursor:pointer}.pw-b.s{background:#e3eaf8;color:#1d2b4f!important}.pw-b.l{background:#06803b}.pw-b:disabled{opacity:.55}
.pw-wait{display:grid;justify-items:center;gap:10px;padding:40px 20px;text-align:center}.pw-wait i{width:46px;height:46px;border-radius:50%;border:5px solid #d3ddf2;border-top-color:#e39213;animation:pwr .8s linear infinite}@keyframes pwr{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){.pw-wait i{animation-duration:3s}}
@media(max-width:560px){.pw{margin:auto 0 0;width:100vw;border-radius:24px 24px 0 0}.pw-in{padding-bottom:calc(22px + env(safe-area-inset-bottom))}}
/* 後五碼：全站同一個樣子，五格 */
input.pn-five{--c:46px;box-sizing:border-box!important;display:block!important;width:calc(var(--c)*5 + 26px)!important;min-width:0!important;max-width:100%!important;height:56px!important;min-height:56px!important;margin:6px 0 0!important;padding:0 0 0 calc((var(--c) - 14px)/2)!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:#1d2b4f!important;font:700 24px/56px ui-monospace,Menlo,Consolas,monospace!important;letter-spacing:calc(var(--c) - 1ch)!important;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='230' height='56' fill='%23fff' stroke='%23aebcdb' stroke-width='2'%3E%3Crect x='3' y='2' width='40' height='52' rx='10'/%3E%3Crect x='49' y='2' width='40' height='52' rx='10'/%3E%3Crect x='95' y='2' width='40' height='52' rx='10'/%3E%3Crect x='141' y='2' width='40' height='52' rx='10'/%3E%3Crect x='187' y='2' width='40' height='52' rx='10'/%3E%3C/svg%3E") 0 0/230px 56px no-repeat!important;overflow:hidden}
input.pn-five::placeholder{color:transparent!important}input.pn-five:focus{outline:3px solid #a9c1ff!important;outline-offset:3px!important}input.pn-five.ok{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='230' height='56' fill='%23effaf2' stroke='%2323995a' stroke-width='2'%3E%3Crect x='3' y='2' width='40' height='52' rx='10'/%3E%3Crect x='49' y='2' width='40' height='52' rx='10'/%3E%3Crect x='95' y='2' width='40' height='52' rx='10'/%3E%3Crect x='141' y='2' width='40' height='52' rx='10'/%3E%3Crect x='187' y='2' width='40' height='52' rx='10'/%3E%3C/svg%3E")!important}
.pn-5n{display:block;margin:4px 0 0;color:#56658a;font-size:14px;font-weight:400;line-height:1.500}.pn-5n.ok{color:#0b6a40;font-weight:700}
/* 匯款帳號：一眼看清楚，一按就複製 */
.pn-ac{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;margin:2px 0;vertical-align:middle}.pn-ac>b{font:700 20px/1.400 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.03em;color:#1d2b4f;word-break:break-all}.pn-ac>button{min-height:36px!important;width:auto!important;margin:0!important;padding:0 12px!important;border:0!important;border-radius:10px!important;background:#1d2b4f!important;color:#fff!important;font:700 14px/1 system-ui,sans-serif!important;box-shadow:none!important;cursor:pointer}
/* 購物車的付款方式 */
#cartPayHow{display:grid!important;grid-template-columns:1fr!important;gap:8px}#cartPayHow[hidden]{display:none!important}#cartPayHow label{display:grid!important;grid-template-columns:44px minmax(0,1fr) 24px;align-items:center;gap:12px;min-height:66px;margin:0;padding:10px 14px;border:2px solid #cfdaf0;border-radius:16px;background:#fff;cursor:pointer}#cartPayHow label:has(:checked){border-color:#1d2b4f;background:#f2f6ff}#cartPayHow label:has(:disabled){opacity:.6}#cartPayHow input{order:3;width:22px;height:22px;margin:0;accent-color:#1d2b4f}#cartPayHow label::before{content:"匯款";display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:#eaf0fc;color:#1d2b4f;font:800 14px/1.100 system-ui}#cartPayHow label:has([value=line])::before{content:"LINE\\A Pay";white-space:pre;text-align:center;background:#06c755;color:#fff;font-size:13px}#cartPayHow label:has([value=coin])::before{content:"幣";background:#ffd95e;color:#7a4200;font-size:20px}
.cart-pay-summary{border-radius:16px!important;background:#1d2b4f!important;color:#fff!important;padding:14px 18px!important}.cart-pay-summary :is(span,strong){color:#fff!important}.cart-pay-summary strong{font-size:28px!important}
</style>`);
const dlg=D.createElement('dialog');dlg.className='pw';dlg.setAttribute('aria-label','頑夜幣儲值');dlg.innerHTML='<div class="pn-xw"><button type="button" class="pn-x" data-pw="x" aria-label="關閉視窗">×</button></div><div class="pw-bd"></div>';D.body.append(dlg);
/* 關閉鈕獨立一格，內容重畫時不會被換掉，任何時候都按得到 */const bd=dlg.lastChild;
const ST={待付款:'等你付款',待確認:'店家確認中',已付款待發券:'已付款，處理中',已發券:'已入帳',已取消:'已取消',已退款:'已退款'};

function chip(){
  const bar=$('.site-header .head-actions');let a=$('.pn-coin');if(!tk()||S.coin===null||!S.on&&!S.coin){a?.remove();vill();return}
  if(!a&&bar){a=D.createElement('button');a.type='button';a.className='pn-coin';['background:#fff3cf','color:#5a3200','border:0','border-radius:22px','width:auto','box-shadow:none'].forEach(x=>{const [k,v]=x.split(':');a.style.setProperty(k,v,'important')});a.onclick=()=>open(0);bar.insertBefore(a,$('.pn-top',bar)||$('[data-open-cart]',bar)||bar.firstChild)}
  if(a){const h=COIN+`<span style="color:#5a3200!important">${num(S.coin)}</span><i aria-hidden="true">+</i>`;if(a.__h!==h){a.__h=h;a.innerHTML=h;a.setAttribute('aria-label',`頑夜幣 ${num(S.coin)}，按這裡儲值`)}}vill();
}
/* 頑夜村的上方列 */
function vill(){const c=$('#gCoins');if(!c)return;let b=$('.g-nc',c);if(!tk()||S.coin===null||!S.on&&!S.coin){b?.remove();return}if(!b){b=D.createElement('button');b.type='button';b.className='g-nc';b.onclick=e=>{e.stopPropagation();open(0)};c.prepend(b)}const h=COIN+`<span>${num(S.coin)}</span><small>頑夜幣</small><i aria-hidden="true">+</i>`;if(b.__h!==h){b.__h=h;b.innerHTML=h;b.setAttribute('aria-label',`頑夜幣 ${num(S.coin)}，按這裡儲值`)}}
let asking=null;
function refresh(full){
  if(!tk()||!W.WANYE_RPC)return Promise.resolve(null);if(asking&&!full)return asking;const t=tk();
  return asking=rpc('linePayV281299',[{action:'wallet',full:!!full},t,dev()],40000).then(d=>{if(t!==tk()||!d||d.coin===undefined)return null;S={coin:d.coin,on:!!d.on,line:!!d.line};if(d.gold)G=d.gold;keep();chip();W.dispatchEvent(new CustomEvent('wanye:coin',{detail:S}));if(dlg.open)paint();return d}).catch(e=>{if(/登入|裝置/.test(fail(e))){S.coin=null;chip()}return null}).finally(()=>{asking=null});
}
const how=o=>o.how==='LINE Pay';
function waiting(t){clearInterval(clock);t0=Date.now();bd.innerHTML=`<div class="pw-wait"><i aria-hidden="true"></i><h3>${t}</h3><p role="status">已經收到，不用再按一次。想先離開可以按右上角的 ×。</p></div>`;clock=setInterval(()=>{const p=$('.pw-wait p',dlg);if(!p)return clearInterval(clock);const s=Math.floor((Date.now()-t0)/1000);if(s>=6)p.textContent=`已經等 ${s} 秒，還在處理。付款頁打開之前不會扣款。`},1000)}
function paint(){
  if(!dlg.open||busy==='go')return;const d=busy?' disabled':'',left=G&&G.cap?Math.max(0,G.cap-(G.used||0)):-1,over=left>=0&&n>left,typed=[...dlg.querySelectorAll('[data-pwf]')].map(f=>[f.dataset.pwf,f.l5.value]),act=D.activeElement,own=act&&act.name==='own';
  const od=G?G.orders.filter((o,i)=>o.status==='待付款'||o.status==='待確認'||i<4):[],bank=G&&G.orders.some(o=>o.status==='待付款'&&!how(o));
  bd.innerHTML=`<div class="pw-top"><h2>我的頑夜幣</h2><b>${COIN}${S.coin===null?'…':num(S.coin)}</b><small>1 頑夜幣＝NT$ 1，沒有使用期限</small></div><div class="pw-in">
  ${msg?`<p class="pw-m${bad?' bad':''}" role="${bad?'alert':'status'}">${esc(msg)}</p>`:''}${need?`<p><b>這次要 ${num(need)} 幣，還差 ${num(Math.max(0,need-(S.coin||0)))} 幣。</b>儲值後會帶你回去付款。</p>`:''}
  ${!tk()?'<p>登入會員就能儲值和使用頑夜幣。</p><a class="pw-b" style="display:grid;place-items:center;text-decoration:none" href="./member.html">登入會員</a>':!S.on?'<p>目前沒有開放儲值。手上的頑夜幣照常可以使用。</p>':`<h3>要儲值多少</h3><div class="pw-am">${[...new Set([need?Math.max(1,need-(S.coin||0)):0,100,300,500,1000,3000,5000].filter(Boolean))].slice(0,6).map(k=>`<button type="button" data-n="${k}" aria-pressed="${n===k}"${d}>${num(k)} 幣<small>NT$ ${num(k)}</small></button>`).join('')}</div><label class="pw-own">自己填<input name="own" type="number" inputmode="numeric" min="1" max="20000" value="${n}" aria-label="儲值金額"></label>
  ${over?`<p class="pw-m bad">每人每月最多儲值 NT$ ${num(G.cap)}，這個月還可以儲值 NT$ ${num(left)}。</p>`:''}
  <label class="pw-ck${bad&&!adult&&/勾選/.test(msg)?' need':''}"><input type="checkbox" name="ad"${adult?' checked':''}><span>我已滿 18 歲，或已經得到家長同意。</span></label>
  <div class="pw-way">${S.line?`<button type="button" class="pn-way" data-pay="line"${over?' disabled':d}><span class="ic l">LINE<br>Pay</span><span><b>LINE Pay</b><small>付完馬上入帳</small></span><u>付 ${num(n)}</u></button>`:''}<button type="button" class="pn-way" data-pay="bank"${over?' disabled':d}><span class="ic">匯款</span><span><b>銀行轉帳</b><small>店家確認後入帳</small></span><u>付 ${num(n)}</u></button></div>`}
  ${od.length?`<h3>儲值紀錄</h3>${bank?`<div class="pw-bank acc">${G.bank?esc(G.bank).replace(/\n/g,'<br>'):`請向<a href="${esc(W.WANWAN_OFFICIAL_LINE_URL||'https://lin.ee/sUCSbJV')}" target="_blank" rel="noopener">官方 LINE</a>索取匯款帳號。`}</div>`:''}<ul class="pw-od">${od.map(o=>`<li><div><b>${num(o.qty)} ${o.coin?'頑夜幣':'張抽獎券'}</b><small>NT$ ${num(o.amount)}，${esc(o.how)}</small></div><em class="${o.status==='已發券'?'ok':/取消|退款/.test(o.status)?'off':''}">${ST[o.status]||esc(o.status)}</em>${o.status==='待付款'?`${how(o)?'':`<form data-pwf="${esc(o.id)}"><label>匯好後，填你的帳號後五碼<input name="l5" inputmode="numeric" maxlength="5" autocomplete="off" required></label><button class="pw-b"${d}>我匯好了</button></form>`}<div class="r">${S.line?`<button type="button" class="pw-b l" data-pw="lp" data-id="${esc(o.id)}"${d}>改用 LINE Pay</button>`:''}<button type="button" class="pw-b s" data-pw="cancel" data-id="${esc(o.id)}"${d}>取消這筆</button></div>`:''}</li>`).join('')}</ul>`:''}</div>`;
  typed.forEach(([id,v])=>{const f=[...dlg.querySelectorAll('[data-pwf]')].find(x=>x.dataset.pwf===id);if(f&&v)f.l5.value=v});if(own){const e=$('[name=own]',dlg);if(e)e.focus()}dress(dlg);
}
function open(want,ret){need=Math.max(0,Math.ceil(Number(want)||0));back=ret||location.pathname.split('/').pop()+location.search+location.hash;msg='';bad=false;busy='';if(need)n=Math.max(1,need-(S.coin||0));if(!dlg.open)dlg.showModal();paint();refresh(true)}
async function call(p){busy=p.action;msg='';paint();try{const r=await rpc('storeGoldV281405',[tk(),dev(),p]);if(r.gold)G=r.gold;return r}catch(e){msg=fail(e);bad=true;return null}finally{busy='';paint()}}
async function lp(id){busy='go';waiting('正在打開 LINE Pay');try{const d=await rpc('linePayV281299',[{action:'start',kind:'GT',ref:id},tk(),dev()],80000);if(!dlg.open)return;if(!W.LPAY.go(d,back))location.href='./pay.html?o='+encodeURIComponent(d.id)}catch(e){clearInterval(clock);busy='';msg=fail(e)+' 還沒有扣款，可以再按一次。';bad=true;refresh(true);paint()}}
dlg.addEventListener('click',async e=>{
  if(e.target===dlg)return dlg.close();const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.n){n=+b.dataset.n;rq='';msg='';return paint()}const a=b.dataset.pw,w=b.dataset.pay;
  if(a==='x')return dlg.close();if(a==='lp')return lp(b.dataset.id);
  if(a==='cancel'){if(!b.dataset.s){b.dataset.s=1;b.textContent='確定取消？';return}if(await call({action:'cancel',id:b.dataset.id})){msg='取消了。';bad=false;paint()}return}
  if(w){if(!adult){msg='請先勾選年齡確認。';bad=true;paint();$('.pw-ck',dlg)?.scrollIntoView({block:'center'});return}
    if(!(n>=1&&n<=20000)){msg='一次可以儲值 1 到 20,000。';bad=true;return paint()}
    rq=rq||'NC-'+Date.now()+'-'+Math.random().toString(36).slice(2);const line=w==='line',p={action:'buy',unit:'coin',qty:n,amount:n,pay:line?'line':'bank',adult:true,set:'',go:line,requestId:rq};
    if(!line){const r=await call(p);if(r){rq='';msg='訂單建立好了。請照下面的帳號匯款，再填後五碼。';bad=false;paint();$('.pw-bank',dlg)?.scrollIntoView({block:'center'})}return}
    busy='go';waiting('正在打開 LINE Pay');try{const r=await rpc('storeGoldV281405',[tk(),dev(),p],80000);rq='';if(!dlg.open)return;if(r.pay&&W.LPAY.go(r.pay,back))return;if(r.id&&!r.payErr)return lp(r.id);throw Error(r.payErr||'LINE Pay 沒有打開。')}catch(x){clearInterval(clock);busy='';msg=fail(x)+' 還沒有扣款。';bad=true;refresh(true);paint()}}
});
dlg.addEventListener('change',e=>{if(e.target.name==='ad'){adult=e.target.checked;if(adult&&/勾選/.test(msg)){msg='';paint()}}if(e.target.name==='own'){n=Math.max(1,Math.min(20000,Math.floor(+e.target.value)||1));rq='';paint()}});
dlg.addEventListener('submit',async e=>{e.preventDefault();const f=e.target.closest('[data-pwf]'),v=f.l5.value.trim();if(!/^\d{5}$/.test(v)){msg='後五碼要 5 個數字。';bad=true;return paint()}if(await call({action:'paid',id:f.dataset.pwf,last5:v})){msg='收到了。店家確認後就會入帳。';bad=false;paint()}});
dlg.addEventListener('close',()=>{clearInterval(clock);busy=''});

/* 訂單用頑夜幣付。成功回傳結果；幣不夠就打開儲值窗口，回傳 null */
async function pay(kind,ref,amount,ret){
  if(amount&&S.coin!==null&&S.coin<amount){open(amount,ret);return null}
  try{const d=await rpc('linePayV281299',[{action:'coin',kind,ref},tk(),dev()],60000);if(d&&d.coin!==undefined){S.coin=d.coin;keep();chip()}return d}
  catch(e){if(/頑夜幣不夠/.test(fail(e))){const m=fail(e).match(/還差 (\d+)/);await refresh();open((S.coin||0)+Number(m&&m[1]||0),ret);return null}throw e}
}
/* 選付款方式的小視窗：LINE Pay 或頑夜幣 */
const pick=D.createElement('dialog');pick.className='pw';pick.setAttribute('aria-label','選擇付款方式');D.body.append(pick);
function choose(){return new Promise(ok=>{pick.innerHTML=`<div class="pw-in"><h3>怎麼付款</h3><div class="pw-way"><button type="button" class="pn-way" data-w="line"><span class="ic l">LINE<br>Pay</span><span><b>LINE Pay</b><small>前往 LINE Pay 付款</small></span><u>選這個</u></button><button type="button" class="pn-way" data-w="coin"><span class="ic">${COIN}</span><span><b>頑夜幣</b><small>你有 ${num(S.coin)} 幣，不用離開這一頁</small></span><u>選這個</u></button></div><button type="button" class="pw-b s" data-w="">先不要</button></div>`;let r='';pick.onclick=e=>{const b=e.target.closest('[data-w]');if(b){r=b.dataset.w;pick.close()}else if(e.target===pick)pick.close()};pick.onclose=()=>ok(r);pick.showModal()})}
const COINS=/^(BOX|PACK|LD|CF|LV|KG)$/,HOME={BOX:'盲盒券放進背包了',PACK:'禮包放進背包了',LD:'付款完成',CF:'月費付好了',LV:'付款完成，等店家開視訊',KG:'付款完成，名額是你的了'};
function hook(){const L=W.LPAY;if(!L||L.__w)return;L.__w=1;const old=L.start;L.start=async(kind,ref,token,device,ret)=>{
  if(!COINS.test(kind)||S.coin===null||!(S.on||S.coin))return old(kind,ref,token,device,ret);
  const w=await choose();if(!w)throw Error('還沒有付款。');if(w==='line')return old(kind,ref,token,device,ret);
  const d=await pay(kind,ref,0,ret);if(!d)throw Error('頑夜幣不夠，儲值後再付。');note(HOME[kind]||'付款完成');setTimeout(()=>location.reload(),900);return d}}
function note(t){const e=D.createElement('div');e.setAttribute('role','status');e.style.cssText='position:fixed;z-index:2147483000;left:50%;top:24px;transform:translateX(-50%);padding:14px 22px;border-radius:14px;background:#0b6a40;color:#fff;font:700 17px/1.5 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)';e.textContent=t;D.body.append(e);setTimeout(()=>e.remove(),3500)}

/* ---- 全站的匯款欄位 ---- */
function five(i){
  if(i.__five)return;i.__five=1;i.classList.add('pn-five');i.setAttribute('pattern','[0-9]{5}');if(!i.getAttribute('aria-label')&&!i.labels?.length)i.setAttribute('aria-label','匯款帳號後五碼');
  let t=i.nextElementSibling;if(!t||!t.classList.contains('pn-5n')){t=D.createElement('span');t.className='pn-5n';i.after(t)}
  const up=()=>{const v=i.value.replace(/\D/g,'').slice(0,5);if(v!==i.value)i.value=v;const ok=v.length===5;i.classList.toggle('ok',ok);t.classList.toggle('ok',ok);const s=ok?'填好了':v.length?`還差 ${5-v.length} 個數字`:'你匯款的那個帳號，最後 5 個數字';if(t.textContent!==s)t.textContent=s};
  i.addEventListener('input',up);up();
}
const COPY=/((?:\(?\d{3}\)?[ -]?)?\d(?:[ -]?\d){8,15})/;
function acc(box){
  if(box.__ac||box.querySelector('.pn-ac'))return;const w=D.createTreeWalker(box,NodeFilter.SHOW_TEXT),l=[];while(w.nextNode())if(COPY.test(w.currentNode.nodeValue)&&!w.currentNode.parentElement.closest('a,button,input,textarea'))l.push(w.currentNode);if(!l.length)return;box.__ac=1;
  l.forEach(x=>{const m=x.nodeValue.match(COPY),r=x.splitText(m.index);r.nodeValue=r.nodeValue.slice(m[0].length);const s=D.createElement('span');s.className='pn-ac';s.innerHTML=`<b>${esc(m[0])}</b><button type="button">複製帳號</button>`;let no=m[0].replace(/[^\d]/g,'');const bk=m[0].match(/^\(?(\d{3})\)?[ -]/);if(bk)no=no.slice(3);
    s.lastChild.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const b=e.currentTarget,ok=()=>{b.textContent='已複製';setTimeout(()=>b.textContent='複製帳號',1600)},old=()=>{const a=D.createElement('textarea');a.value=no;(b.closest('dialog')||D.body).append(a);a.select();D.execCommand('copy');a.remove();ok()};navigator.clipboard?navigator.clipboard.writeText(no).then(ok,old):old()});r.before(s)});
}
function dress(r){r.querySelectorAll('input[maxlength="5"][inputmode="numeric"]').forEach(five);r.querySelectorAll('.acc,.td-bank,.lv-bank,.st-pay,.bx-pay,[data-bank]').forEach(acc)}
let due=0;new MutationObserver(l=>{if(due||!l.some(m=>m.addedNodes.length&&!(m.target.closest&&m.target.closest('.wd')&&!m.target.closest('.wd-pan,.wd-win'))))return;/* 遊戲世界的數字一直在變，不用每次都掃整頁 */due=requestAnimationFrame(()=>{due=0;dress(D.body);if(!$('.pn-coin')&&S.coin!==null)chip();else vill()})}).observe(D.body,{childList:true,subtree:true});

/* 購物車：多一個「頑夜幣」 */
function cart(){const box=$('#cartPayHow');if(!box||box.querySelector('[value=coin]')||!tk()||S.coin===null||!(S.on||S.coin))return;const l=D.createElement('label');l.innerHTML=`<input type="radio" name="cartPayHow" value="coin"><span><b>頑夜幣</b><small>你有 ${num(S.coin)} 幣</small></span>`;box.insertBefore(l,box.lastElementChild)}
/* 訂單已經送出、還沒付錢：在畫面上直接給付款按鈕 */
function after(el,kind,ref,amount,ret){
  const line=!!(W.LPAY&&W.LPAY.on()),coin=S.coin!==null&&(S.on||S.coin>0);if(!el||!ref||!(amount>0)||!line&&!coin)return;const d=document.createElement('div');d.className='pw-after';
  d.innerHTML=`<b>現在付款，訂單馬上成立</b><div class="pw-way">${line?`<button type="button" class="pn-way" data-pa="line"><span class="ic l">LINE<br>Pay</span><span><b>LINE Pay</b><small>前往 LINE Pay 付款</small></span><u>付 ${num(amount)}</u></button>`:''}${coin?`<button type="button" class="pn-way" data-pa="coin"><span class="ic">${COIN}</span><span><b>頑夜幣</b><small>你有 ${num(S.coin)} 幣</small></span><u>付 ${num(amount)}</u></button>`:''}</div><p role="status"></p>`;el.append(d);
  const say=t=>{d.querySelector('p').textContent=t},set=v=>d.querySelectorAll('button').forEach(b=>b.disabled=v);
  d.onclick=async e=>{const b=e.target.closest('[data-pa]');if(!b)return;set(true);say(b.dataset.pa==='line'?'正在打開 LINE Pay…':'付款中…');
    try{if(b.dataset.pa==='line'){const r=await rpc('linePayV281299',[{action:'start',kind,ref},tk(),dev()],80000);if(!W.LPAY.go(r,ret))location.href='./pay.html?o='+encodeURIComponent(r.id);return}
      const r=await pay(kind,ref,amount,ret);if(r){d.innerHTML='<b role="status">付款完成，訂單成立了。</b>';return}say('');set(false)}catch(x){say(x.message||'沒有付成功，請再試一次。');set(false)}};
}
W.PN_WALLET={after,coin:()=>S.coin,on:()=>S.coin!==null&&(S.on||S.coin>0),refresh,open,pay,choose,cart,set:c=>{S.coin=c;keep();chip()},note};
/* 數量：全站共用的 − 數字 ＋，要幾個都可以 */
D.addEventListener('click',e=>{const b=e.target.closest('.pn-step>button[data-step]');if(!b)return;const i=b.parentNode.querySelector('input');if(!i||i.disabled)return;const lo=+i.min||1,hi=+i.max||9999,v=Math.max(lo,Math.min(hi,(Math.floor(+i.value)||lo)+ +b.dataset.step));if(String(v)===i.value)return;i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))});
hook();chip();dress(D.body);if(location.hash==='#topup')setTimeout(()=>open(),300);if(tk()&&Date.now()-(S.at||0)>45000)setTimeout(()=>refresh(),D.body.dataset.page==='shop'?300:1800);
addEventListener('pageshow',e=>{if(e.persisted)refresh()});D.addEventListener('visibilitychange',()=>{if(!D.hidden&&Date.now()-(S.at||0)>60000)refresh()});
})();
