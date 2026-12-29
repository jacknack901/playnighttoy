/* 頑夜 TOY｜一番賞連線抽 v28.12.87：按「線上抽」先確認，再呼叫店家，付款後用視訊看店家現場抽 */
(function(){
'use strict';
const D=document,$=(s,r=D)=>r.querySelector(s),grid=$('#kujiRateGrid');if(!grid||!window.WANYE_RPC)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),nt=n=>'NT$ '+Number(n||0).toLocaleString('en-US');
const get=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}},put=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
const token=()=>get('wanye:memberToken'),device=()=>get('wanye:deviceId'),DEAD=/登入(已)?(失效|過期)|重新登入|裝置/,FLAG='wanye:live',READY='wanye:liveReady',DONE=['已完成','已取消','已婉拒','已逾時','已退款'],p2=n=>String(n).padStart(2,'0');
let lineOn=false,pub=null,mine=null,sure=false,wished={},skew=0,busy=false,msg='',bad=false,openId='',n=1,ship='到店取貨',addr='',five='',pubAt=0,askAt=0,sig='',title='',dead='',asked=0;
const authed=()=>!!token()&&token()!==dead,now=()=>Date.now()+skew,left=t=>{const s=Math.max(0,Math.ceil((t-now())/1000));return Math.floor(s/60)+' 分 '+p2(s%60)+' 秒'};
/* 今日優惠的套組，線上抽也是同樣的價格 */const cut=x=>{if(!x||!window.PN_DEAL||!PN_DEAL.has('k',x.id))return x;const n=PN_DEAL.price('k',x.id,Number(x.price));return n<x.price?{...x,price:n}:x},/* 紅包的購買按鈕一定要在：後台沒回應、店家不在線上、還沒回傳紅包池，都用官網已有的套組和價格先顯示。只有店家在後台關掉紅包，或數量是 0，才拿掉。不要改回「等後台回來才出現」。 */red=()=>{if(pub&&pub.pool)return pub.pool;if(pub&&(pub.off||[]).includes('RED'))return null;const l=window.WANYE_KUJI_RED?WANYE_KUJI_RED():[],S=window.WANYE_SITE,I=(k,d)=>S&&S.int?Number(S.int(k,d))||0:d,left=I('redpacket_count',94),five=I('redpacket_five',0);return l.length&&left>0?{id:'RED',name:`紅包一番賞（${l.length} 套一起抽）`,price:I('redpacket_price',1500)||1500,promotions:five>0?[{qty:5,totalPrice:five}]:[],remainingDraws:left,sets:l.length,guess:1}:null},find=id=>id==='RED'?red():cut(window.WANYE_KUJI_FIND&&window.WANYE_KUJI_FIND(id));
const active=()=>!!mine&&!DONE.includes(mine.st),follow=()=>active()||!!(mine&&mine.owes),can=id=>!!pub&&pub.on&&pub.until>now()&&pub.ids.includes(id),seeBtn=id=>id==='RED'?!!red():!!id&&(pub?pub.ready&&!(pub.off||[]).includes(id):get(READY)==='1');
D.head.insertAdjacentHTML('beforeend',`<style>
.kf-act{align-self:end;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:8px;margin-bottom:14px!important;margin-top:10px!important}#kujiRateGrid .kuji-fix .kf-act .draw-cta{margin:0!important;width:100%!important;padding-left:4px!important;padding-right:4px!important;white-space:nowrap}.kf-act:has(>[data-live-draw][hidden]){grid-template-columns:1fr}
.kf-live{background:#ffd04a!important;color:#1d2b4f!important;border-color:#1d2b4f!important}.kf-live[hidden]{display:none!important}.kf-act .draw-cta:not(.kf-live):not(:last-child){background:#fff!important}.kf-act:has(>[data-live-draw][hidden]) .draw-cta{background:#ffd04a!important}.kuji-rate-summary .kf-live{width:100%;min-height:48px;margin-top:12px}
.lv-note{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin:0 0 16px;padding:12px 16px;background:#fff;box-shadow:inset 0 0 0 2px #1d2b4f;color:#1d2b4f;font-size:16px;line-height:1.6}.lv-note i{flex:none;width:10px;height:10px;background:#8b95ab}.lv-note.on i{background:#2fa866}
.lv-bar{position:fixed;left:12px;right:12px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:900;display:flex;gap:12px;align-items:center;justify-content:space-between;max-width:560px;min-height:56px;margin:auto;padding:10px 16px;border:3px solid #1d2b4f;background:#ffd04a;color:#1d2b4f;font:700 16px/1.4 inherit;font-family:inherit;text-align:left;cursor:pointer}.lv-bar[hidden]{display:none}.lv-bar u{flex:none}
.lv{width:min(520px,100vw);max-width:none;max-height:calc(100dvh - 24px);margin:auto;padding:0;border:3px solid #1d2b4f;background:#f4f7fd;color:#1d2b4f;font-size:16px;line-height:1.7}.lv::backdrop{background:rgba(10,16,38,.6)}
.lv *{box-sizing:border-box}.lv .lv-top{position:sticky;top:0;z-index:1;display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 12px 12px 18px;background:#1d2b4f;color:#fff}.lv h2{margin:0;color:#fff;font-size:20px;line-height:1.3}.lv .lv-top button{width:44px;height:44px;border:0;background:none;color:#fff;font-size:30px!important;line-height:1;cursor:pointer}
.lv .lv-in{display:grid;gap:14px;padding:18px}.lv p,.lv ol,.lv ul{margin:0}.lv ol,.lv ul{padding-left:22px}.lv h3{margin:0;font-size:22px;line-height:1.4}.lv .set{font-weight:700}
.lv label{display:grid;gap:4px;font-weight:700}.lv :is(input[type=text],textarea){width:100%;min-height:48px;padding:10px 12px;border:2px solid #1d2b4f;border-radius:0;background:#fff;color:inherit;font:inherit;font-size:16px}
.lv .step{display:flex;gap:10px;align-items:center}.lv .step button{width:52px;height:52px;border:2px solid #1d2b4f;background:#fff;color:inherit;font-size:24px;cursor:pointer}.lv .step b{min-width:64px;font-size:24px;text-align:center}.lv .sum{margin-left:auto;font-size:20px;font-weight:800}
.lv .way{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lv .way button{min-height:48px;border:2px solid #1d2b4f;background:#fff;color:inherit;font:inherit;font-weight:700;cursor:pointer}.lv .way button[aria-pressed=true]{background:#1d2b4f;color:#fff}
.lv .go,.lv .no{display:grid;place-items:center;width:100%;min-height:52px;padding:8px 16px;border:3px solid #1d2b4f;background:#ffd04a;color:#1d2b4f;font:inherit;font-size:18px;font-weight:800;text-align:center;text-decoration:none;cursor:pointer}.lv .no{border-width:2px;background:#fff;font-size:16px}.lv button:disabled{opacity:.55;cursor:default}
.lv .box{padding:14px 16px;background:#fff;box-shadow:inset 0 0 0 2px #c9d4ea;white-space:pre-wrap;overflow-wrap:anywhere}.lv .err{padding:10px 14px;background:#fde4e2;color:#8c1d18;font-weight:700}.lv .got{display:grid;gap:8px;padding:0;list-style:none}.lv .got li{padding:12px 14px;background:#ffe9a8;font-weight:700}
.lv :focus-visible,.lv-bar:focus-visible{outline:3px solid #2f6fed;outline-offset:2px}
@media(max-width:560px){.lv{width:100vw;height:100dvh;max-height:none;border:0}}
</style>`);
const dlg=D.createElement('dialog');dlg.className='lv';dlg.setAttribute('aria-label','線上抽');D.body.append(dlg);
const bar=D.createElement('button');bar.type='button';bar.className='lv-bar';bar.hidden=true;D.body.append(bar);

function price(x){
  const f=[0],pr=(x.promotions||[]).filter(p=>p.qty>=2&&p.totalPrice>=0);
  for(let i=1;i<=n;i++){f[i]=f[i-1]+Number(x.price||0);pr.forEach(p=>{if(i>=p.qty)f[i]=Math.min(f[i],f[i-p.qty]+Number(p.totalPrice))})}
  return Math.round(f[n]);
}
const room=x=>Math.max(1,Math.min(pub?pub.max:1,Number(x.remainingDraws??x.remaining??1)||1));
function chime(){try{const c=new (window.AudioContext||window.webkitAudioContext)();[0,.18,.36].forEach((t,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=[660,880,1175][i];g.gain.setValueAtTime(.18,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t+.3);o.connect(g).connect(c.destination);o.start(c.currentTime+t);o.stop(c.currentTime+t+.32)});setTimeout(()=>c.close(),1200)}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,300])}catch(e){}}

function body(){
  const e=msg?`<p class="err" role="alert">${esc(msg)}</p>`:'',off=busy?' disabled':'',m=mine,head=m?`<p class="set">${esc(m.name)}，${m.n} 抽，${nt(m.sum)}</p>`:'';
  if(!openId&&m){
    const close='<button class="no" type="button" data-lx="close">關閉</button>',cancel=`<button class="no" type="button" data-lx="cancel"${off}>取消，不抽了</button>`;
    const payForm=`<div class="lv-ways">${m.line||lineOn?`<button class="pn-way" type="button" data-lx="line"${off}><span class="ic l">LINE<br>Pay</span><span><b>LINE Pay</b><small>付完店家馬上知道</small></span><u>付 ${Number(m.sum).toLocaleString()}</u></button>`:''}${window.PN_WALLET&&PN_WALLET.on()?`<button class="pn-way" type="button" data-lx="coin"${off}><span class="ic">幣</span><span><b>頑夜幣</b><small>你有 ${Number(PN_WALLET.coin()).toLocaleString()} 幣</small></span><u>付 ${Number(m.sum).toLocaleString()}</u></button>`:''}</div><div class="box lv-bank">${esc(m.pay)}</div><p>或是匯款 <b>${nt(m.sum)}</b>，然後填你匯款帳號的後五碼。</p><label>匯款帳號後五碼<input type="text" id="lvFive" inputmode="numeric" maxlength="5" autocomplete="off" value="${esc(five)}"></label>${e}<button class="go" type="button" data-lx="pay"${off}>${busy?'送出中…':'我匯好了'}</button>`;
    if(m.st==='呼叫中')return `<h3>${m.ahead?`前面還有 ${m.ahead} 位，請稍等`:'正在呼叫店家'}</h3>${head}<p>${m.ahead?'輪到你時，這一頁會響鈴。':m.until?`最多再等 <b data-lt="${m.until}">${left(m.until)}</b>。沒有接到會自動取消，不會收錢。`:''}請留在這一頁，不要關掉螢幕。</p>${e}${cancel}`;
    if(m.st==='待付款')return `<h3>店家接受了，請付款</h3>${head}<p>請在 <b data-lt="${m.until}">${left(m.until)}</b> 內完成。</p>${m.note?`<p class="err">${esc(m.note)}</p>`:''}${payForm}${cancel}`;
    if(m.st==='待確認付款'&&/^(LINEP|NCOIN)$/.test(m.last5))return `<h3>付款完成</h3>${head}<p>店家準備開視訊。這裡會出現進入視訊的按鈕，也會響鈴，請留在這一頁。</p>${e}`;
    if(m.st==='待確認付款')return `<h3>店家正在對帳</h3>${head}<p>後五碼 ${esc(m.last5)}。確認收到後，這裡會出現進入視訊的按鈕，也會響鈴。</p>${e}`;
    if(m.st==='連線中')return `<h3>輪到你了，請進視訊</h3>${head}<a class="go" href="${esc(/^https:\/\//i.test(m.meet)?m.meet:'#')}" target="_blank" rel="noopener noreferrer">進入視訊</a><p>進去後按「要求加入」，店家會讓你進來，現場抽給你看。抽完回到這一頁看結果。</p>${e}`;
    if(m.st==='已完成')return `<h3>抽獎結果</h3>${head}<ul class="got">${m.got.map(g=>`<li>${g.s?`<small>${esc(g.s)}</small><br>`:''}${esc(g.g)} ${esc(g.n)} × ${g.q}</li>`).join('')}</ul><p>${m.sent==='已交貨'?'獎品已經交給你了。':m.ship==='寄送'?'店家會依你填的資料寄出。':'獎品留在門市，到店報手機號碼就能領取。'}</p>${close}`;
    if(m.owes)return `<h3>超過付款時間了</h3>${head}<p>還沒匯款的話，請不要再匯，重新按一次「線上抽」就好。</p><p>如果已經匯款，請填後五碼，店家會處理。</p><label>匯款帳號後五碼<input type="text" id="lvFive" inputmode="numeric" maxlength="5" autocomplete="off" value="${esc(five)}"></label>${e}<button class="go" type="button" data-lx="pay"${off}>我已經匯款了</button>${close}`;
    const t={'已逾時':['店家沒有接到','這次沒有收錢。可以晚點再試一次。'],'已婉拒':['店家這次沒辦法接',''],'已取消':['已經取消','這次沒有收錢。'],'待退款':['店家會退款給你',''],'已退款':['已經退款','款項已經退回。有問題請用 LINE 聯絡店家。']}[m.st]||[m.st,''];
    return `<h3>${t[0]}</h3>${head}<p>${esc([m.st==='已取消'?'':m.note,t[1]].filter(Boolean).join('。'))}</p>${close}`;
  }
  const x=find(openId);if(!x)return '<p>這一套的資料還在讀取，請稍等。</p>';
  n=Math.max(1,Math.min(n,room(x)));
  const intro=(openId==='RED'?`<p class="box">紅包是 ${x.sets} 套一起抽，不能指定哪一套。目前剩 ${x.remainingDraws} 包。抽到哪一套、什麼獎，店家現場開給你看。</p>`:'')+`<p class="set">${esc(x.name||x.title)}</p><ol><li>選抽數，按「呼叫店家」。</li><li>店家接受後，你匯款並填後五碼。</li><li>店家對帳完成，你進視訊看現場抽。</li></ol>`;
  if(!sure)return `<h3>要線上抽這一套嗎？</h3><p class="set">${esc(x.name||x.title)}，${nt(x.price)}／${openId==='RED'?'包':'抽'}</p>${openId==='RED'?`<p>紅包是 ${x.sets} 套一起抽，不能指定哪一套。</p>`:''}<p>線上抽會跟店家視訊連線，看店家現場抽。要先匯款才開抽，抽到什麼就是什麼，開抽後不能退換。</p><button class="go" type="button" data-lx="sure">要，我要線上抽</button><button class="no" type="button" data-lx="close">先不要</button>`;
  if(!authed())return intro+'<a class="go" href="./member.html?next=kuji">先登入會員</a>';
  const ask0=`<a class="no" href="${esc(window.WANWAN_OFFICIAL_LINE_URL||'https://line.me/')}" target="_blank" rel="noopener noreferrer">用 LINE 跟店家說我要抽</a>`;if(!pub)return `<p>正在確認店家在不在線上…</p>${openId==='RED'?ask0:''}`;
  if(!can(openId)){
    if(pub.on&&pub.until>now()&&openId==='RED')return `<h3>紅包還不能直接呼叫店家</h3><p class="set">${esc(x.name)}，${nt(x.price)}／包</p><p>店家在線上，先用 LINE 說你要抽幾包，店家會幫你安排。</p>${ask0}<button class="no" type="button" data-lx="close">關閉</button>`;if(pub.on&&pub.until>now())return `<p class="set">${esc(x.name||x.title)}</p><p class="err">這一套現在不能線上抽，請換一套。</p>`;
    if(wished[openId])return `<h3>已經通知店家了</h3><p class="set">${esc(x.name||x.title)}</p><p>店家上線後會用 LINE 跟你聯絡。你也可以晚點回到這一頁，再按一次「線上抽」。</p><button class="no" type="button" data-lx="close">關閉</button>`;
    return `<h3>店家目前沒有在線上</h3><p class="set">${esc(x.name||x.title)}</p><p>可以先通知店家你想抽。店家上線後會用 LINE 跟你聯絡，現在不用付款。</p>${e}<button class="go" type="button" data-lx="wish"${off}>${busy?'通知中…':'通知店家，我想抽'}</button>${openId==='RED'?ask0:''}<button class="no" type="button" data-lx="close">關閉</button>`;
  }
  return `${intro}<div class="step"><button type="button" data-lx="less" aria-label="少一抽">−</button><b>${n} 抽</b><button type="button" data-lx="more" aria-label="多一抽">+</button><span class="sum">${nt(price(x))}</span></div>
${PN_SHIP.html({id:'lvS',when:'運費等寄出的時候再收，不用現在付。'})}
${pub.note?`<p>${esc(pub.note)}</p>`:''}<p>${pub.wait?`現在有 ${pub.wait} 位在前面，呼叫後要排隊。`:''}店家抽到什麼就是什麼，開抽後不能退換。</p>${e}<button class="go" type="button" data-lx="call"${off}>${busy?'呼叫中…':'呼叫店家'}</button>`;
}
function paint(force){
  const s=JSON.stringify([openId,sure,wished[openId],n,ship,busy,msg,mine,pub&&[pub.on,pub.wait,pub.note,can(openId)]]);
  if(dlg.open&&(force||s!==sig)){sig=s;const f=D.activeElement&&dlg.contains(D.activeElement)&&D.activeElement.id,at=dlg.scrollTop;dlg.innerHTML=`<div class="lv-top"><h2>線上抽</h2><button type="button" data-lx="close" aria-label="關閉">×</button></div><div class="lv-in" aria-live="polite">${body()}</div>`;dlg.scrollTop=at;if(f){const i=$('#'+f,dlg);if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}}
  bar.hidden=dlg.open||!active();if(!bar.hidden)bar.innerHTML=`<span>線上抽：${esc({'呼叫中':mine.ahead?`前面還有 ${mine.ahead} 位`:'正在呼叫店家','待付款':'店家接受了，請付款','待確認付款':'店家正在對帳','連線中':'輪到你了，請進視訊','待退款':'店家會退款'}[mine.st]||mine.st)}</span><u>查看</u>`;
  marks();
}
function marks(){
  D.querySelectorAll('[data-live-draw]').forEach(b=>{const h=!seeBtn(b.dataset.liveDraw);if(b.hidden!==h)b.hidden=h;if(b.dataset.liveDraw==='RED'&&!h){const q=(b.classList.contains('red-live')?'線上抽紅包　':'線上抽 ')+nt(red().price)+'／抽';if(b.textContent!==q)b.textContent=q}});
  let o=$('.lv-note');if(!pub||!pub.ready){o&&o.remove();return}
  if(!o){o=D.createElement('div');o.className='lv-note';grid.before(o)}
  const on=pub.on&&pub.until>now(),t=`<i aria-hidden="true"></i><b>${on?'店家在線上，現在可以線上抽':'線上抽：店家目前不在線上'}</b><span>${on?(pub.wait?`前面有 ${pub.wait} 位。`:'')+'選一套按「線上抽」，跟店家視訊看現場抽。':'按「線上抽」可以先通知店家你想抽。'}</span>`;
  if(o.__h!==t){o.__h=t;o.className='lv-note'+(on?' on':'');o.innerHTML=t}
}
function take(d){
  skew=d.now-Date.now();lineOn=!!d.line;const was=mine;mine=d.mine;put(FLAG,follow()?'1':'');
  if(was&&mine&&was.id===mine.id&&was.st!==mine.st){msg='';if(['待付款','連線中','已完成','已婉拒','已逾時'].includes(mine.st)){chime();title=title||D.title;D.title={'待付款':'店家接受了，請付款','連線中':'輪到你了，請進視訊','已完成':'抽獎結果出來了'}[mine.st]||'線上抽有更新'}}
}
async function look(){pubAt=Date.now();try{const d=await window.WANYE_RPC.read('getLiveDrawV281287',[]);if(!d||!d.ids)return;skew=d.now-Date.now();pub=d;put(READY,d.ready?'1':'');paint()}catch(e){if(/不支援|不允許/.test(e.message||''))pubAt=Infinity}}
async function ask(p){
  if(!authed()||busy)return;const tk=token(),my=++asked;askAt=Date.now();if(p){busy=true;msg='';paint()}
  try{const d=await window.WANYE_RPC.write('liveDrawV281287',[tk,device(),p||{}],p?45000:25000);if(tk!==token()||my!==asked)return;take(d);if(p&&p.action==='wish')wished[p.id]=1;if(p&&p.action==='call')openId='';if(p&&p.action==='pay')five=''}
  catch(e){if(DEAD.test(e.message||'')){dead=tk;mine=null}if(p){msg=e.message||'沒有成功，請再按一次。';pubAt=0}}
  finally{if(p)busy=false}
  paint();
}
function show(id){openId=id||'';msg='';sure=false;if(openId){n=1;if(!pub||Date.now()-pubAt>15000)look();if(active())openId=''}if(!dlg.open)dlg.showModal();sig='';paint(true)}
D.addEventListener('click',e=>{
  const o=e.target.closest('[data-live-draw]');if(o){e.preventDefault();return show(o.dataset.liveDraw)}
  if(e.target.closest('.lv-bar'))return show('');
  if(!dlg.contains(e.target))return;
  const b=e.target.closest('[data-lx]');if(!b||b.disabled)return;const a=b.dataset.lx;msg='';
  if(a==='close')return dlg.close();
  if(a==='less'||a==='more'){const x=find(openId);n=Math.max(1,Math.min(room(x),n+(a==='more'?1:-1)));return paint(true)}
  if(a==='sure'){sure=true;return paint(true)}
  if(a==='wish')return void ask({action:'wish',id:openId});
  if(a==='call'){const x=find(openId);const sh=PN_SHIP.read(dlg);if(!sh)return;ship=sh.way==='到店自取'?'到店取貨':pub.ship?sh.way:'寄送';addr=sh.to?(sh.way==='宅配'?'宅配地址：':'取貨門市：')+sh.to:'';return void ask({action:'call',id:openId,n,sum:price(x),ship,addr})}
  if(a==='cancel'){if(confirm('要取消這次線上抽嗎？如果已經匯款，請不要取消，改填後五碼。'))ask({action:'cancel',id:mine.id});return}
  if(a==='line'){busy=true;paint(true);window.LPAY.__w=window.LPAY.__w||0;WANYE_RPC.write('linePayV281299',[{action:'start',kind:'LV',ref:mine.id},token(),device()],80000).then(d=>{if(!LPAY.go(d,'kuji.html'))location.href='./pay.html?o='+encodeURIComponent(d.id)}).catch(x=>{busy=false;msg=(x.message||'LINE Pay 沒有打開。')+' 還沒有扣款。';paint(true)});return}
  if(a==='coin'){busy=true;paint(true);PN_WALLET.pay('LV',mine.id,mine.sum,'kuji.html').then(d=>{busy=false;if(d)ask();else paint(true)}).catch(x=>{busy=false;msg=x.message||'沒有付成功。';paint(true)});return}
  if(a==='pay'){if(!/^\d{5}$/.test(five)){msg='請填 5 個數字。';return paint(true)}return void ask({action:'pay',id:mine.id,last5:five})}
});
dlg.addEventListener('input',e=>{if(e.target.id==='lvFive')five=e.target.value=e.target.value.replace(/\D/g,'')});
dlg.addEventListener('close',()=>{openId='';sig='';if(title){D.title=title;title=''}paint()});
D.addEventListener('visibilitychange',()=>{if(!D.hidden){if(title&&!active()){D.title=title;title=''}if(Date.now()-askAt>3000&&(follow()||get(FLAG)))ask()}});
new MutationObserver(marks).observe(grid,{childList:true,subtree:true});const modal=()=>$('#productModal');
setInterval(()=>{
  dlg.querySelectorAll('[data-lt]').forEach(b=>{const v=left(+b.dataset.lt);if(b.textContent!==v)b.textContent=v});
  if(modal()&&!modal().__lv){modal().__lv=1;new MutationObserver(marks).observe(modal(),{childList:true,subtree:true})}
  // 進行中就算切到視訊或別的分頁也要繼續問，店家才知道你還在
  if(authed()&&!busy&&(active()||get(FLAG))&&Date.now()-askAt>(active()?6000:30000))ask();
  if(!D.hidden&&Date.now()-pubAt>(pub&&pub.on?25000:60000))look();
},1000);
setTimeout(()=>{look();if(authed()&&get(FLAG))ask()},800);
})();
