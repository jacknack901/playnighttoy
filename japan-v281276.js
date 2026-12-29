/* 頑夜 TOY｜日本代購選購頁 v28.12.76。商品每 20 秒自動更新；價格、剩餘、額度都以後端為準。 */
(function(){
'use strict';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=n=>Math.round(Number(n)||0).toLocaleString('zh-TW'),nt=n=>'NT$'+num(n);
const root=$('jp'),KEY='wanye:japan',token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'',rid=()=>'JB-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const pic=(id,w)=>'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w'+w,line=()=>window.WANWAN_OFFICIAL_LINE_URL||'https://lin.ee/sUCSbJV';
let D=null,M=null,err='',off=0,shop='',only=false,shown=0,seen=new Set(),fresh=0,busy=false,merr='',cur=null;
try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.d&&Date.now()-c.at<12*36e5)D=c.d}catch(e){}
const srv=()=>Date.now()+off,endAt=()=>D&&D.end?new Date(D.end+':00+08:00').getTime():0,open=()=>!!(D&&D.on&&D.open&&(!endAt()||srv()<endAt()));
const left=()=>{const s=Math.max(0,Math.floor((endAt()-srv())/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?`${d} 天 ${h} 小時`:h?`${h} 小時 ${m} 分`:`${m} 分 ${s%60} 秒`};
const say=(t,bad)=>{const e=$('jpToast');e.textContent=t;e.className='jp-toast'+(bad?' bad':'');e.hidden=false;if(e.showPopover)try{if(e.matches(':popover-open'))e.hidePopover();e.showPopover()}catch(x){}clearTimeout(say.t);say.t=setTimeout(()=>{e.hidden=true;try{e.hidePopover()}catch(x){}},bad?6000:3200)};

async function load(){
  if(load.on)return;load.on=true;
  try{const r=await WANYE_RPC.raw('getJapanBuyV281276',[D&&D.rev||''],30000);off=r.now-Date.now();err='';
    if(r.same){const was=D.open;D.open=r.open;if(was!==r.open)paint()}
    else{const first=!D||!D.on||!seen.size,old=seen;if(!first&&r.on)fresh+=r.items.filter(x=>!old.has(x.id)).length;D=r;if(scrollY<300||first)fresh=0;seen=new Set((r.items||[]).map(x=>x.id));try{localStorage.setItem(KEY,JSON.stringify({at:Date.now(),d:D}))}catch(e){}paint();if(cur)detail(cur,true)}
  }catch(e){if(!D){err='商品沒有讀到，請再試一次。';paint()}}
  load.on=false}
/* 頑夜幣：後端有回傳 coin 才出現 */
const coinOk=()=>!!M&&M.coin!==undefined&&(M.coin>0||!!window.PN_WALLET?.on()),short=(sum,m)=>{const w=window.PN_WALLET;if(!w)return say(m||'頑夜幣不夠，請先儲值。',1);document.querySelectorAll('dialog[open]').forEach(d=>d.close());w.open(sum,'japan.html')};
async function mine(){if(!token()||!D||!D.on)return;const had=!!M;try{M=await WANYE_RPC.write('japanBuyV281276',[token(),device(),{trip:D.id}],30000);merr='';if(M.coin!==undefined)window.PN_WALLET?.set(M.coin);if(!had&&cur&&!busy)detail(cur,true)}catch(e){merr=e.message||'';if(!token())M=null}bar();if($('jpMine').open)mineHtml()}
const wait=new Map();let turn=Promise.resolve();
function act(p){const k=JSON.stringify({...p,requestId:0});if(wait.has(k))return Promise.resolve(null);wait.set(k,1);const r=turn.then(()=>act1(p)).finally(()=>{wait.delete(k)});turn=r.catch(()=>{});return r}
async function act1(p){busy=true;document.body.classList.add('jp-busy');try{const r=await WANYE_RPC.write('japanBuyV281276',[token(),device(),{trip:D.id,requestId:p.requestId||rid(),...p}],45000);M=r;if(M.coin!==undefined)window.PN_WALLET?.set(M.coin);bar();return r}catch(e){say(e.message||'沒有成功，請再試一次。',1);if(/價格|剩|喊完|下架|截止/.test(e.message||''))load();return null}finally{busy=wait.size>1;if(!busy)document.body.classList.remove('jp-busy')}}

const soldOut=x=>x.out||x.left===0;
function card(x){const n=M?M.orders.filter(o=>o.item===x.id&&/待購買|已買到/.test(o.buy)).reduce((a,o)=>a+o.n,0):0;
  return `<li class="${soldOut(x)?'out':''}"><button type="button" data-jp="open" data-id="${esc(x.id)}" aria-label="看${esc(x.name)}"><span class="ph-img">${x.img&&x.img[0]?`<img src="${pic(x.img[0],480)}" alt="" loading="lazy" decoding="async" width="240" height="240">`:'<i>照片上傳中</i>'}${n?`<em>已喊 ${n}</em>`:''}${soldOut(x)?`<u>${x.out?'買不到了':'喊完了'}</u>`:''}</span><b>${esc(x.name)}</b><strong>${nt(x.price)}</strong><small>${[x.left!==undefined&&!soldOut(x)?'剩 '+x.left+' 個':'',x.per?'限購 '+x.per+' 個':'',x.shop].filter(Boolean).map(esc).join('，')||'&nbsp;'}</small></button></li>`}
function paint(){
  if(!D){root.innerHTML=err?`<div class="jp-box"><p>${esc(err)}</p><button class="jp-btn" data-jp="retry" type="button">重新讀取</button></div>`:'<div class="jp-box"><p role="status">正在讀取商品…</p></div>';return}
  if(!D.on){root.innerHTML=`<div class="jp-box"><h1>日本代購</h1><p>目前沒有進行中的代購。下次出發前會在官網和 LINE 社群公告。</p><a class="jp-btn" href="./shop.html">先逛線上商城</a></div>`;bar();return}
  const shops=[...new Set(D.items.map(x=>x.shop).filter(Boolean))],l=D.items.filter(x=>(!shop||x.shop===shop)&&(!only||!soldOut(x)));if(!shown)shown=24;
  root.innerHTML=`<section class="jp-box jp-head"><div><h1>${esc(D.name)}</h1><p id="jpEnd"></p></div>${D.note?`<p class="jp-note">${esc(D.note).replace(/\n/g,'<br>')}</p>`:''}<details><summary>怎麼買</summary><ol><li>點商品按「我要」，就算喊單。</li><li id="jpHow">在「我的喊單」一次付清商品金額，回報後五碼。</li><li>我們在日本買到後會標示「已買到」；買不到會退款。</li><li>回台後統一計算運費，付完就出貨或到店領。</li></ol></details></section>
  <div class="jp-tool">${shops.length>1?`<label>店家<select id="jpShop"><option value="">全部</option>${shops.map(s=>`<option${s===shop?' selected':''}>${esc(s)}</option>`).join('')}</select></label>`:''}<label class="ck"><input id="jpOnly" type="checkbox"${only?' checked':''}> 只看還能買的</label><span>共 ${l.length} 件</span></div>
  ${l.length?`<ul class="jp-grid">${l.slice(0,shown).map(card).join('')}</ul>${l.length>shown?`<button class="jp-btn wide" type="button" data-jp="more">再看 24 件（還有 ${l.length-shown} 件）</button>`:''}`:'<div class="jp-box"><p>這裡還沒有商品。新商品會自動出現，不用重新整理。</p></div>'}`;
  tick();pill();bar()}
function pill(){const e=$('jpNew');e.hidden=!fresh;e.textContent=`有 ${fresh} 個新商品，點這裡看`}
function tick(){const e=$('jpEnd');if(!e)return;e.textContent=open()?(endAt()?`還有 ${left()} 截止`:'進行中'):D.status==='到貨結算'?'已經回台，正在結算運費':'已經截止，不能再喊單'}
function bar(){const e=$('jpBar'),how=$('jpHow');if(how&&coinOk())how.textContent='用頑夜幣付，喊單馬上成立；也可以匯款，再到「我的喊單」回報後五碼。';if(!D||!D.on){e.hidden=true;return}e.hidden=false;const o=M?M.orders.filter(x=>/待購買|已買到/.test(x.buy)):[],n=o.reduce((a,x)=>a+x.n,0),owe=M?M.owe+(M.ship.pay==='待付款'?M.ship.due:0):0;
  e.innerHTML=!token()?'<span>登入會員就能喊單</span><a class="jp-btn go" href="./member.html">登入</a>':`<span>${M?(n?`已喊 <b>${n}</b> 件${owe?`，待付 <b>${nt(owe)}</b>`:''}`:'還沒有喊單'):merr?'喊單紀錄沒有讀到':'讀取喊單紀錄…'}</span><button class="jp-btn${owe?' go':''}" type="button" data-jp="mine">${owe?'去付款':'我的喊單'}</button>`}

function detail(id,keep){const x=D.items.find(y=>y.id===id),d=$('jpItem');if(!x){d.open&&d.close();cur=null;return}cur=id;const q=keep&&$('jpN')?+$('jpN').value:1,later=M&&M.later&&M.later.ok,lk=keep&&d.querySelector('[name=jpPay]:checked'),way=lk?lk.value:later?'later':'now';
  const max=Math.min(99,x.left===undefined?99:x.left,x.per||D.per||99);
  d.querySelector('.in').innerHTML=`<button class="x" type="button" data-jp="x" aria-label="關閉">×</button><div class="shots">${(x.img||[]).map((i,k)=>`<img src="${pic(i,1000)}" alt="${esc(x.name)}，第 ${k+1} 張" loading="${k?'lazy':'eager'}">`).join('')||'<i>照片上傳中</i>'}</div><h2>${esc(x.name)}</h2><p class="pr">${nt(x.price)}</p><p>${[x.shop&&'店家：'+x.shop,x.left!==undefined?'剩 '+x.left+' 個':'',x.per||D.per?'每人限購 '+(x.per||D.per)+' 個':''].filter(Boolean).map(esc).join('，')}</p>${x.note?`<p>${esc(x.note)}</p>`:''}
  ${soldOut(x)?`<p class="jp-warn">${x.out?'這個在日本買不到了。':'已經被喊完了。'}</p>`:!open()?'<p class="jp-warn">已經截止，不能再喊單。</p>':!token()?'<a class="jp-btn go wide" href="./member.html">先登入會員才能喊單</a>':`<div class="qty"><span id="jpQl">數量</span><button type="button" data-jp="q" data-d="-1" aria-label="少一個">−</button><input id="jpN" type="number" inputmode="numeric" min="1" max="${max}" value="${Math.max(1,Math.min(max,q))}" aria-labelledby="jpQl"><button type="button" data-jp="q" data-d="1" aria-label="多一個">＋</button></div>${later||coinOk()?`<fieldset><legend>怎麼付款</legend>${coinOk()?`<label><input type="radio" name="jpPay" value="coin"${way==='coin'?' checked':''}> 頑夜幣，馬上付清（你有 ${num(M.coin)} 幣）</label>`:''}<label><input type="radio" name="jpPay" value="now"${way==='now'?' checked':''}> ${coinOk()?'匯款，喊單後再付':'現在先付'}</label>${later?`<label><input type="radio" name="jpPay" value="later"${way==='later'?' checked':''}> 到貨再付（${esc(M.later.tier)}會員，還能用 ${nt(M.later.left)}）</label>`:''}</fieldset>`:''}${PN_SHIP.html({when:'運費等商品回台、要寄出時收一次，現在不用付。',now:toOf(M&&M.ship&&M.ship.to)})}<button class="jp-btn go wide" type="button" data-jp="buy"><span id="jpSum"></span></button><p class="sm">日本寄回台灣的運費和關稅不含在內，回台後統一計算。</p>`}`;
  if(!d.open)d.showModal();sum()}
/* 以前自己打字的取貨方式認不出來時，用這台裝置上次選的 */const toOf=t=>{const m=/^(到店自取|超商取貨|宅配)(?:｜(.*))?$/.exec(t||'');return m?{way:m[1],to:m[2]||''}:null};
const pay=()=>document.querySelector('[name=jpPay]:checked')?.value||'now';
const sum=()=>{const x=D.items.find(y=>y.id===cur),e=$('jpSum');if(e&&x){const k=x.price*Math.max(1,+$('jpN').value||1);e.textContent=pay()!=='coin'?'我要，共 '+nt(k):M.coin<k?`幣不夠，先儲值 ${num(k-M.coin)} 幣`:`用頑夜幣付 ${num(k)} 幣`}};
const coinBtn=(sum,a)=>coinOk()?`<button class="jp-btn go wide" type="button" data-jp="${a}">${M.coin<sum?`幣不夠，先儲值 ${num(sum-M.coin)} 幣`:`用頑夜幣付 ${num(sum)} 幣`}</button><p class="sm">你有 ${num(M.coin)} 幣。付完馬上成立，不用等店家對帳。也可以匯款：</p>`:'';
const ST={待付款:'還沒付款',待確認:'店家確認中',已付款:'已付款',到貨付款:'到貨再付',待退款:'等待退款',已退款:'已退款',不用付:''};
function mineHtml(){const d=$('jpMine'),b=d.querySelector('.in');if(!M){b.innerHTML='<button class="x" type="button" data-jp="x" aria-label="關閉">×</button><h2>我的喊單</h2><p>'+(merr?esc(merr):'讀取中…')+'</p>';return}const s=M.ship,v5=$('jpL5')?$('jpL5').value:'',ps=PN_SHIP.read(d,1),keep=ps&&ps.way?ps.text:'';
  b.innerHTML=`<button class="x" type="button" data-jp="x" aria-label="關閉">×</button><h2>我的喊單</h2>
  ${M.owe?`<div class="pay"><p>請付商品金額 <b>${nt(M.owe)}</b></p>${coinBtn(M.owe,'coin')}<p class="acc">${esc(M.pay).replace(/\n/g,'<br>')}</p><label>匯款帳號後五碼<input id="jpL5" inputmode="numeric" maxlength="5" autocomplete="off" value="${esc(v5)}"></label><button class="jp-btn go wide" type="button" data-jp="paid">我付好了</button><p class="sm">請在喊單後 ${M.hours} 小時內付款，超過時間店家可能取消。</p></div>`:''}
  ${s.pay==='待付款'?`<div class="pay"><p>到貨結算，請付 <b>${nt(s.due)}</b></p><p class="sm">運費 ${nt(s.fee)}${s.due>s.fee?`，到貨再付的商品 ${nt(s.due-s.fee)}`:''}</p>${coinBtn(s.due,'shipcoin')}<p class="acc">${esc(M.pay).replace(/\n/g,'<br>')}</p><label>匯款帳號後五碼<input id="jpS5" inputmode="numeric" maxlength="5" autocomplete="off"></label><button class="jp-btn go wide" type="button" data-jp="shippaid">我付好了</button></div>`:s.pay==='待確認'?'<p class="jp-ok">運費和尾款已經回報，店家確認中。</p>':s.sent?'<p class="jp-ok">已經出貨，謝謝你。</p>':s.pay==='已付款'?'<p class="jp-ok">款項都收到了，準備出貨中。</p>':''}
  ${M.orders.length?`<ul class="ol">${M.orders.map(o=>`<li class="${/取消|買不到/.test(o.buy)?'no':''}"><div><b>${esc(o.name)}</b><span>${nt(o.price)} × ${o.n} ＝ ${nt(o.sum)}</span></div><div><em class="${o.buy==='已買到'?'ok':/買不到|取消/.test(o.buy)?'bad':''}">${esc(o.buy)}</em>${ST[o.pay]?`<small>${o.coin&&o.pay==='已付款'?'頑夜幣已付款':ST[o.pay]}</small>`:''}${o.cancel?`<button type="button" data-jp="cancel" data-id="${esc(o.id)}">取消</button>`:''}</div></li>`).join('')}</ul>${s.sent?'':`${s.to&&!toOf(s.to)?`<p class="sm">你之前填的：${esc(s.to)}</p>`:''}${PN_SHIP.html({when:'運費等商品回台、要寄出時收一次，現在不用付。',now:toOf(keep||s.to)})}<button class="jp-btn wide" type="button" data-jp="to">儲存取貨方式</button>`}`:'<p>還沒有喊單。點商品按「我要」就可以。</p>'}
  <p class="sm">有問題請問<a href="${esc(line())}" target="_blank" rel="noopener noreferrer">官方 LINE</a>。</p>`}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-jp]');if(!b)return;const a=b.dataset.jp,id=b.dataset.id;
  if(a==='open')return detail(id);if(a==='x'){b.closest('dialog').close();return}if(a==='retry'){err='';paint();return load()}if(a==='more'){shown+=24;return paint()}
  if(a==='new'){fresh=0;shown=24;shop='';only=false;paint();scrollTo({top:0,behavior:'smooth'});return}
  if(a==='q'){const i=$('jpN');i.value=Math.max(1,Math.min(+i.max,(+i.value||1)+ +b.dataset.d));return sum()}
  if(a==='mine'){mineHtml();$('jpMine').showModal();return mine()}
  if(a==='buy'){const x=D.items.find(y=>y.id===cur),n=Math.floor(+$('jpN').value);if(!(n>=1))return say('請填數量。',1);const w=pay(),later=w==='later',coin=w==='coin',all=x.price*n;const sh=PN_SHIP.read($('jpItem'));if(!sh)return;if(coin&&M.coin<all)return short(all);const same=[cur,n,x.price,w].join(),rq=act.k===same&&act.rq||rid();act.k=same;act.rq=rq;b.disabled=true;const old=b.innerHTML;b.textContent='送出中…';
    const o=await act({action:'order',id:cur,n,price:x.price,later,...(coin?{coin}:{}),to:sh.text,requestId:rq});b.disabled=false;b.innerHTML=old;if(o){/* 舊後台不會一起存，補送一次 */if(M&&M.ship.to!==sh.text&&!M.ship.sent)act({action:'to',to:sh.text});act.k='';$('jpItem').close();say(coin?'付款完成，喊單成立。':'喊單成功！'+(later?'到貨再付。':'記得到「我的喊單」付款。'));load();paint()}else if($('jpItem').open)sum();return}
  if(a==='cancel'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='確定取消？';return}const r=await act({action:'cancel',id});if(r){say('已經取消。');mineHtml();load()}return}
  if(a==='coin'||a==='shipcoin'){const k=a==='coin'?M.owe:M.ship.due;if(M.coin<k)return short(k);b.disabled=true;b.textContent='付款中…';const r=await act({action:a,sum:k});if(r)say('付款完成。');mineHtml();if(!r)mine();return}
  if(a==='paid'||a==='shippaid'){const v=$(a==='paid'?'jpL5':'jpS5').value.trim();if(!/^\d{5}$/.test(v))return say('後五碼要填 5 位數字。',1);const r=await act({action:a,last5:v,sum:a==='paid'?M.owe:M.ship.due});if(r){say('已經回報，店家確認後會更新。');mineHtml()}else mine();return}
  if(a==='to'){const sh=PN_SHIP.read($('jpMine'));if(!sh)return;const r=await act({action:'to',to:sh.text});if(r){say('已經儲存。');mineHtml()}}
});
document.addEventListener('change',e=>{if(e.target.id==='jpShop'){shop=e.target.value;shown=24;paint()}else if(e.target.name==='jpPay')sum();else if(e.target.id==='jpOnly'){only=e.target.checked;shown=24;paint()}});
document.addEventListener('input',e=>{if(e.target.id==='jpN')sum()});
['jpItem','jpMine'].forEach(k=>{const d=$(k);d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{if(k==='jpItem')cur=null})});
addEventListener('scroll',()=>{if(scrollY<200&&fresh){fresh=0;pill()}},{passive:true});
setInterval(()=>{if(document.hidden||!D||!D.on)return;tick();if(endAt()&&D.open&&srv()>=endAt()){D.open=false;paint()}},1000);
setInterval(()=>{if(!document.hidden)load()},20000);setInterval(()=>{if(!document.hidden&&M)mine()},90000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){load();mine()}});addEventListener('wanye:expired',()=>{M=null;bar()});
paint();load().then(mine);
})();
