/* 頑夜 TOY｜頑夜抽 v28.12.63：自己選籤；即時開獎或時間到一起開獎 */
(function(){
'use strict';
const $=s=>document.querySelector(s),root=()=>$('#timedRoot');if(!root())return;
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=n=>Number(n||0).toLocaleString('en-US'),img=u=>/^https:\/\//i.test(u||'')?esc(u):'';
const token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'';
const DEAD=/登入(已)?(失效|過期)|重新登入|裝置/,MISSING=/不支援的公開 API|此 API 不允許|is not defined/,KEY='wanye:timed';
let data=null,mine=null,openId=new URLSearchParams(location.search).get('set')||'',picked=new Set(),busy='',err='',msg='',bad=false,skew=0,confirming=false,dead='',reqId='',loading=false,seq=0,adult=false;
const authed=()=>!!token()&&token()!==dead,now=()=>Date.now()+skew,set=()=>data&&data.sets.find(s=>s.id===openId);
/* 籤很多的套組，後端用一個字元代表一張：. 沒人選、? 選走未公布、小寫 選走並公布、大寫 沒人選但公布了 */
const unpack=d=>{if(d&&d.sets)d.sets.forEach(s=>{if(!s.tk)return;s.taken=[];s.result={};for(let i=0;i<s.tk.length;i++){const c=s.tk.charCodeAt(i);if(c===46)continue;if(c===63||c>=97)s.taken.push(i+1);if(c!==63)s.result[i+1]=c>=97?c-97:c-65}delete s.tk});return d};
try{data=unpack(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){}

const p2=n=>String(n).padStart(2,'0'),when=ms=>{const d=new Date(ms+288e5);return `${d.getUTCMonth()+1}/${d.getUTCDate()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`};
const left=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?`${d} 天 ${h} 小時`:h?`${h} 小時 ${m} 分`:`${m} 分 ${p2(s%60)} 秒`};
/* v28.14.05 免費抽：不用付錢（含任務拿到的普通抽獎券）；付費抽：現金或要買的金色抽獎券 */
const gp=()=>data&&data.gp||0,paid=s=>s.mode==='cash'||s.mode==='gold',V7=()=>!!data&&data.v>=1427,tix=(s,n)=>s.mode==='gold'&&gp()&&!V7()?`（${num(s.price*n)} 張金色抽獎券）`:'';
/* v28.14.27 付費抽用頑夜幣，1 幣 NT$1。mine.gold 是以前買的金色抽獎券，照舊能用，會先扣 */
const coins=()=>mine&&mine.coin||0,oldN=(s,n)=>Math.min(n,Math.floor((mine&&mine.gold||0)/s.price)),dealSum=(s,n,used)=>{const e=s.each||0,d=s.deal;if(!d)return e*n;const go=k=>{const a=[0];for(let i=1;i<=k;i++){a[i]=a[i-1]+e;d.m.forEach(x=>{if(i>=x[0])a[i]=Math.min(a[i],a[i-x[0]]+x[1])})}return a[k]},gone=(s.taken?s.taken.length:0)+(used||0),k=d.f?Math.min(n,Math.max(0,d.f[0]-gone)):0;return Math.min(go(n),k*(d.f?d.f[1]:0)+go(n-k))},coinN=(s,n)=>{const u=oldN(s,n);return dealSum(s,n-u,u)},
 dealTxt=s=>{const d=s.deal;if(!d||!s.each)return '';const l=[],f=d.f?d.f[0]-s.taken.length:0;if(f>0)l.push(`<li class="f"><b>前 ${num(d.f[0])} 張每抽 ${num(d.f[1])} 幣</b><span>還剩 ${num(f)} 張優惠</span></li>`);d.m.forEach(x=>l.push(`<li><b>${num(x[0])} 抽 ${num(x[1])} 幣</b><span>省 ${num(x[0]*s.each-x[1])} 幣</span></li>`));return l.length?`<ul class="td-deal">${l.join('')}</ul>`:''},
 lackN=(s,n)=>V7()?Math.max(0,coinN(s,n)-coins()):Math.max(0,n*s.price-(mine&&mine.gold||0)),
 haveTxt=()=>`${num(coins())} 頑夜幣${mine&&mine.gold?`和 ${num(mine.gold)} 張舊的抽獎券`:''}`;
let kind='all',ip='',src='';try{src=new URLSearchParams(location.search).get('src')||sessionStorage.getItem('wanye:tdSrc')||'';kind=sessionStorage.getItem('wanye:tdKind')||'all';ip=new URLSearchParams(location.search).get('ip')||sessionStorage.getItem('wanye:tdIp')||''}catch(e){}
const phase=s=>s.status==='done'?'done':s.start>now()?'soon':s.drawAt>now()?'open':'drawing';
const cost=(s,n)=>s.mode==='free'?'免費':s.mode==='cash'?`NT$ ${num(s.price*n)}`:s.mode==='gold'&&V7()?s.each?`${num(dealSum(s,n))} 頑夜幣`:'頑夜幣':s.mode==='gold'&&gp()?`NT$ ${num(s.price*n*gp())}`:`${num(s.price*n)} 張${s.mode==='gold'?'金色':'普通'}抽獎券`;
const ckRow=(t,w,at)=>`<span class="ck"><i>${t}</i><span><small>${w}</small><b data-left="${at}">${left(at-now())}</b></span></span>`;
const clock=s=>{const p=phase(s);if(s.now&&p!=='soon')return p==='open'?ckRow('選了就開','距離結束',s.drawAt):p==='drawing'?'結束中，請稍等…':'已結束，全部公布';return p==='soon'?`${when(s.start)} 開始選籤`:p==='open'?ckRow('時間到一起開','距離開獎',s.drawAt):p==='drawing'?'開獎中，請稍等…':`${when(s.drawAt)} 已開獎`};
const px0=p=>p.icon?`<canvas data-px="${esc(p.icon)}"></canvas>`:'',pic=p=>OK.media({url:p.image,html:px0(p),mark:p.grade||'獎品'},260);

/* 選籤列放在頁面最外層，才能固定在畫面底部 */
const bar=document.createElement('div');bar.id='timedPick';bar.className='td';document.body.append(bar);
/* 像素圖只在需要時載入 */
let px=null;
function pics(){
  const list=[...root().querySelectorAll('[data-px]'),...document.querySelectorAll('.td-show [data-px]')];if(!list.length)return;
  const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
  px=px||(window.PX_THUMB?Promise.resolve():load('./pixel-avatar-v281237.js?v=281480a').then(()=>load('./pixel-icons-v281244.js?v=281429b')));
  px.then(()=>list.forEach(c=>{try{window.PX_THUMB(c.dataset.px,c)}catch(e){}})).catch(()=>{px=null});
}

/* 參數 seq 用來略過前台 6 秒快取：籤有沒有被選走一定要讀最新的 */
async function load(quiet){
  if(loading)return;loading=true;
  try{
    const d=await WANYE_RPC.read('getTimedListV281244',[seq=(seq+1)%8],30000);skew=d.now-Date.now();d.sets.forEach(s=>{const c=(window.WANWAN_TIMED_COVER||{})[String(s.name||'').trim()];if(!s.image&&c)s.image=c});try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}data=unpack(d);err='';
    const s=set();if(s)s.taken.forEach(n=>picked.delete(n));
  }catch(e){if(!quiet||!data)err=MISSING.test(e.message||'')?'頑夜抽正在準備中，請晚點再來。':e.message||'讀取失敗。'}
  loading=false;paint();
}
async function loadMine(){
  if(!authed())return;const tk=token();
  try{const d=await WANYE_RPC.write('getMyTimedV281244',[tk,device()],45000);if(tk===token())mine=d}catch(e){if(DEAD.test(e.message||'')){dead=tk;mine=null}}
  paint();
}
async function send(id,name,args,done,stage){
  if(busy)return false;const show=stage&&window.PX_SHOW?PX_SHOW.open(stage):null;busy=id;msg='';bad=false;paint();let ok=false;const tk=token();
  try{
    if(id==='pick'&&joining&&!(args[0].join&&opt)){await joining;const s=set();if(s&&s.q&&!turn(s))throw new Error(myQ(s)&&myQ(s).pos?`剛好有人先加入了，你排第 ${myQ(s).pos} 位。輪到你會響鈴。`:msg||'沒有加入成功，請再按一次「加入抽獎」。')}
    const d=await again(name,[tk,device(),...args]);qSeq++;if(tk!==token()){if(show)show.fail();return false}if(d.lite)fold(d);else mine={...d,need:d.need||(mine||{}).need};if(id==='pick')ring(3,d.picked||args[0].numbers,d.opened);if(d.q)takeQ(d.q);if(d.opened)local(args[0].setId,d);if(show)await show.ok(stage.end(d));msg=done(d);ok=true}
  catch(e){if(show)show.fail();msg=e.message||'沒有成功，請再試一次。';bad=true;if(DEAD.test(msg)){dead=tk;mine=null;msg='登入已過期，請重新登入。'}}
  busy='';confirming=false;paint();load(true);
  const m=root().querySelector('.td-msg');if(m)m.scrollIntoView({block:'nearest'});return ok;
}

/* 開獎編號固定，重送只會拿到同一個結果，所以忙線或斷線時自動再試，不用客人重按 */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function again(name,args){for(let i=0;;i++){try{return await WANYE_RPC.write(name,args,45000)}catch(e){if(i>=1||!/人數較多|連線中斷|連線逾時|送出逾時|Failed to fetch|暫時|忙/.test(e.message||''))throw e;await wait(900+i*1200)}}}
/* v28.14.06 後端只回這次抽到的，其他由畫面補上，少等一次重讀 */
function fold(d){if(!mine)return void loadMine();const seen=new Set(d.add.map(x=>x.id));mine={...mine,picks:[...d.add.slice().reverse(),...mine.picks.filter(x=>!seen.has(x.id))]};if(mine.used)d.add.forEach(x=>{if(x.pay!=='最後賞')mine.used[x.setId]=(mine.used[x.setId]||0)+1});if(d.left){mine[d.left[0]==='gold'?'gold':'tickets']=d.left[1];if(d.left.length>2)mine.coin=d.left[2]}}
/* ---- 同一套的即時消息 ---- 有人抽走或換人，大家約 0.2 秒就知道；沒開即時連線時照原本的方式定時更新 */
let W=null;const wid=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>('0'+x.toString(16)).slice(-2)).join(''),pk=(l,b)=>l.reduceRight((a,x)=>a*b+x,0),un=(n,b)=>{const l=[];while(n>0){l.push(n%b);n=Math.floor(n/b)}return l};
function listen(c){const k=c?c.u+'/v/'+c.r:'';if((W?W.k:'')===k)return;if(W){W.es.close();fetch(W.k+'/'+wid+'.json',{method:'DELETE',keepalive:true}).catch(()=>{});W=null}if(!c||!window.EventSource)return;const es=new EventSource(k+'.json'),w=W={k,es,on:false};
  const got=(id,d)=>{if(id===wid||!d||W!==w)return;const s=set();if(!s)return;if(d.x===3){const n=un(d.s,8192).concat(un(d.k,8192)).filter(x=>x>0&&x<=s.total),z=un(d.c,32).concat(un(d.y,32));n.forEach((x,i)=>{if(!s.taken.includes(x))s.taken.push(x);picked.delete(x);if(s.now&&z[i]>0&&s.prizes[z[i]-1]){s.result=s.result||{};s.result[x]=z[i]-1}});if(!busy&&!confirming)paint()}if(myQ(s)&&myQ(s).pos>1||d.x===2)line();clearTimeout(w.t);w.t=setTimeout(()=>{if(!busy&&!confirming)load(true)},1500)};
  const f=e=>{let m=null;try{m=JSON.parse(e.data)}catch(x){}if(!m)return;const p=String(m.path||'/').split('/').filter(Boolean);if(!p.length){w.on=true;return}if(p.length===1)got(p[0],m.data)};es.addEventListener('put',f);es.addEventListener('patch',f);es.onerror=()=>{w.on=false;if(es.readyState===2&&W===w)W=null}}
function ring(x,nums=[],opened){if(!W||!W.on)return;const s=set(),n=nums.slice(0,8),g=n.map(no=>{const o=(opened||[]).find(q=>q.no===no);return o&&s?s.prizes.findIndex(z=>z.grade===o.grade&&z.name===o.name)+1:0}),d={x,s:pk(n.slice(0,4),8192),k:pk(n.slice(4),8192),c:pk(g.slice(0,4),32),y:pk(g.slice(4),32),q:Date.now(),t:{'.sv':'timestamp'}};fetch(W.k+'/'+wid+'.json?print=silent',{method:'PUT',body:JSON.stringify(d)}).catch(()=>{})}
/* 自己剛開的籤先補到畫面上，不用等重新讀取 */
function local(id,d){const s=data&&data.sets.find(x=>x.id===id);if(!s)return;d.opened.forEach(o=>{if(!s.taken.includes(o.no))s.taken.push(o.no);const k=s.prizes.findIndex(z=>z.grade===o.grade&&z.name===o.name);if(k>=0){s.result=s.result||{};s.result[o.no]=k}})}
/* 虛擬獎品在客人翻籤的時候先放進背包；沒成功就留著「領取」按鈕 */
async function autoClaim(id){if(!mine||!mine.picks.some(x=>x.setId===id&&x.give==='待領取'))return;const tk=token();try{const d=await again('claimTimedV281244',[tk,device(),id]);if(tk!==token())return;mine={...d,need:(mine||{}).need};if(d.gotText){msg=`開到的獎品已放進頑夜村的背包：${d.gotText}。`;bad=false}paint()}catch(e){}}

/* ---- 排隊抽 ---- */
let joining=null,opt=null,qSeq=0;
let Q=null,qAt=0,qBusy=false,qSay='',title='';
const myQ=s=>Q&&s&&Q.setId===s.id?Q:null,turn=s=>{if(!s.q)return true;if(opt&&opt.id===s.id)return true;const q=myQ(s);return !!q&&q.pos===1&&q.until>now()};
function chime(){try{const A=window.AudioContext||window.webkitAudioContext,c=new A();[0,.18,.36].forEach((t,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=[660,880,1175][i];g.gain.setValueAtTime(.18,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t+.3);o.connect(g).connect(c.destination);o.start(c.currentTime+t);o.stop(c.currentTime+t+.32)});setTimeout(()=>c.close(),1200)}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,200,100,400])}catch(e){}}
function takeQ(q,calm){
  const was=Q&&q&&Q.setId===q.setId?Q:null;Q=q;if(!q)return;if(q.rt!==undefined)listen(q.rt);
  if(q.pos===1&&q.until&&!(was&&was.pos===1)){qSay='';if(!calm){chime();title=title||document.title;document.title='輪到你抽了！'}load(true)}
  else if(q.pos!==1&&title){document.title=title;title=''}
  if(was&&was.pos&&!q.pos){picked.clear();confirming=false;if(busy!=='pick')qSay='你這一輪結束了。還想抽，可以再按一次「加入抽獎」。'}}
async function line(a){
  const s=set();if(!s||!s.q||!authed()||line.on||!a&&qBusy)return;if(a){qSeq++;line.on=true}
  /* 現在沒有人在抽：先讓客人選籤，加入的手續在背後辦 */
  if(a==='join'&&full(s)){line.on=false;msg=fullText(s);bad=true;return paint()}const quick=a==='join'&&!s.q.size;if(quick)opt={id:s.id,until:now()+s.q.min*60000};if(a)paint();while(qBusy)await wait(50);   /* 背後剛好在問位置時按加入：等它回來就送，不會白按 */
  qBusy=true;qAt=Date.now();if(a)paint();const tk=token(),id=s.id,k=qSeq;
  try{const d=a?await again('queueTimedV281286',[tk,device(),{setId:id,action:a}]):await WANYE_RPC.write('queueTimedV281286',[tk,device(),{setId:id,action:''}],30000);if(a)opt=null;if(tk===token()&&openId===id&&k===qSeq&&(a==='join'||busy!=='pick')){if(a==='join')qSay=quick&&d.q&&d.q.pos>1?'剛好有人先加入了。':'';takeQ(d.q,quick);if(d.q&&s.q)s.q.size=d.q.size;if(a)ring(2);if(a==='leave'&&!/^時間到/.test(qSay))qSay='已經換下一位了。'}}
  catch(e){if(a)opt=null;if(a&&!(a==='join'&&(k!==qSeq||busy==='pick'))){msg=e.message||'沒有成功，請再按一次。';bad=true}if(DEAD.test(e.message||'')){dead=tk;mine=null}}
  qBusy=false;if(a)line.on=false;paint();if(a==='join'&&navigator.wakeLock)navigator.wakeLock.request('screen').catch(()=>{})}
/* 每人限抽的次數用完：清楚說不能再抽 */
const today=()=>new Date(now()+288e5).toISOString().slice(0,10),todays=s=>mine?mine.picks.filter(x=>x.root===s.root&&x.day===today()&&/已付款|待/.test(x.pay)):[];
const used=s=>s.root?todays(s).length:mine?mine.used?mine.used[s.id]||0:mine.picks.filter(x=>x.setId===s.id&&/已付款|待/.test(x.pay)).length:0,full=s=>phase(s)==='open'&&authed()&&used(s)>=s.limit,unit=s=>s.mode==='free'?'次':'張';
const fullText=s=>s.root?'今天的免費抽用完了，明天 0:00 再來。':`這一套每人最多 ${s.limit} ${unit(s)}，你已經抽完了，不能再抽。`;
/* 抽獎前要先完善資料；缺什麼由伺服器說 */
const lack=()=>authed()&&mine&&mine.need&&mine.need.length?mine.need:null;
/* 每天免費一抽：按一下就抽，號碼由手機隨機挑，不用排隊 */
function dayBox(s,inList){
  const got=todays(s),out=s.taken.length>=s.total,done=authed()&&used(s)>=s.limit,rest=s.limit-used(s),name=inList?esc(s.name):'今天的免費抽';
  const act=done?'<span class="td-stamp">今天抽過了</span>':out?'<button class="td-btn" type="button" data-reload>重新整理</button>':!authed()?'<a class="td-btn go" href="./member.html?next=timed">登入後免費抽</a>':lack()?'<a class="td-btn go" href="./member.html#profile" data-setup>去填資料</a>':`<button class="td-btn go" type="button" data-day="${esc(s.id)}"${busy?' disabled':''}>${busy==='pick'?'開獎中…':'免費抽一次'}</button>`;
  return `<div class="td-line td-day${done?' done':''}" role="status"><div><b>${name}</b><p>${done?`今天抽到 ${got.map(x=>esc(x.prize)).join('、')||'的獎品在「我的籤」'}。明天 0:00 可以再抽。`:out?'這一套剛抽完，請重新整理看看有沒有新的。':lack()?`先填好${lack().map(esc).join('、')}，只要填一次。`:`每人每天 ${s.limit} 次，不用抽獎券，也不用排隊。${mine&&s.limit>1?`今天還有 ${rest} 次。`:''}`}</p></div><div class="td-row">${act}${inList?`<button class="td-btn" type="button" data-open="${esc(s.id)}">看獎項</button>`:''}</div></div>`}
function dayDraw(s){
  if(busy)return;const left=[];for(let i=1;i<=s.total;i++)if(!s.taken.includes(i))left.push(i);if(!left.length)return void load(true);
  const n=left[crypto.getRandomValues(new Uint32Array(1))[0]%left.length],had=mine?used(s):-1;msg='';holdShow([n]);
  send('pick','pickTimedV281244',[{setId:s.id,numbers:[n],auto:true,requestId:'TD-'+Date.now()+'-'+Math.random().toString(36).slice(2),lite:true}],d=>{openShow(d.last?[...d.opened,d.last]:d.opened);setTimeout(()=>autoClaim(s.id),60);return `抽到 ${d.opened.map(o=>o.grade+' '+o.name).join('、')}。${full(s)?'明天 0:00 可以再抽。':''}`}).then(async ok=>{if(ok)return;const why=msg;dropShow();if(!authed()||had<0||!/連線|逾時|Failed/.test(why))return void loadMine();
    await loadMine();if(used(s)>had){const x=todays(s)[0];msg='剛才連線中斷，但已經抽好了，沒有多算次數。';bad=false;paint();openShow([{no:x.no,grade:x.prize.split(' ')[0],name:x.prize.split(' ').slice(1).join(' '),icon:x.icon,image:x.image,real:x.give==='待交貨'}])}else{msg=why;bad=true;paint()}})}
function lineHtml(s){
  if(s.root&&phase(s)==='open')return dayBox(s);
  if(full(s))return `<div class="td-line full" role="status"><div><b>你的 ${s.limit} ${unit(s)}已經抽完，不能再抽</b><p>這一套每人最多 ${s.limit} ${unit(s)}。你抽到的都在下面的「我的籤」。</p></div><button class="td-btn go" type="button" data-back>看其他套組</button></div>`;
  if(phase(s)==='open'&&s.taken.length>=s.total)return '<div class="td-line full" role="status"><div><b>這一套全部抽完了，不能再抽</b></div><button class="td-btn go" type="button" data-back>看其他套組</button></div>';
  if(phase(s)==='open'&&lack())return `<div class="td-line full" role="status"><div><b>還不能抽，請先填好資料</b><p>還缺：${lack().map(esc).join('、')}。填好就能回來抽，只要填一次。</p></div><a class="td-btn go" href="./member.html#profile" data-setup>去填資料</a></div>`;
  if(!s.q||phase(s)!=='open')return '';const q=myQ(s),d=qBusy&&line.on?' disabled':'',n=q?q.size:s.q.size,rule=`同一套一次只有一個人能抽。輪到你有 ${s.q.min} 分鐘${s.q.max?`，一輪最多 ${s.q.max} 張`:''}。`;
  if(turn(s)){const u=opt?opt.until:q.until;return `<div class="td-line go" role="status"><div><b>輪到你了！還有 <span data-left="${u}">${left(u-now())}</span></b><p>${!opt&&q.left>=0?`這一輪還能抽 ${q.left} 張。`:s.q.max?`這一輪最多抽 ${s.q.max} 張。`:''}選好籤就送出。有人在等的話，時間到會換下一位。</p></div><button class="td-btn" type="button" data-line="leave"${d}>我抽完了</button></div>`}
  if(q&&q.pos)return `<div class="td-line" role="status"><div><b>你排第 ${q.pos} 位</b><p>前面還有 ${q.pos-1} 人，最多等 ${(q.pos-1)*s.q.min} 分鐘。請留在這一頁，不要關掉螢幕。輪到會響鈴，人不在會跳過。</p></div><button class="td-btn" type="button" data-line="leave"${d}>不排了</button></div>`;
  return `<div class="td-line"><div><b>${n?`前面有 ${n} 人，加入後要排隊`:'現在沒有人在抽，加入就輪到你'}</b><p>${qSay?esc(qSay)+' ':''}${rule}</p></div>${authed()?`<button class="td-btn go" type="button" data-line="join"${d}>加入抽獎</button>`:'<a class="td-btn go" href="./member.html?next=timed">登入後加入抽獎</a>'}</div>`}
function card(s,i){
  const p=phase(s),n=s.taken.length,my=s.root?mine?mine.picks.filter(x=>x.setId===s.id&&/已付款|待/.test(x.pay)).length:0:used(s),z=s.prizes[0]||{};
  return OK.card({cls:'td-card'+(s.mode==='gold'?' gold':''),image:s.image||z.image,html:px0(z),name:s.name,state:(s.src?SRC[s.src]+'｜':'')+(paid(s)?'付費抽':s.root?'每天免費':'免費抽')+{soon:'｜即將開始',open:s.src?'':s.now?'｜即時開獎':'｜定時開獎',drawing:s.now?'｜結束中':'｜開獎中',done:s.now?'｜已結束':'｜已開獎'}[p],tone:{soon:'soon',open:'',drawing:'hot',done:'off'}[p],price:cost(s,1),unit:s.mode==='free'?`，每人${s.root?'每天':''} ${s.limit} 次`:'／張'+tix(s,1),clock:clock(s),left:p==='done'?'開出 '+n+' 張':'剩 '+(s.total-n)+' 張',right:`${s.q&&p==='open'&&s.q.size?`${s.q.size} 人在抽或排隊`:`共 ${s.total} 張`}${my?`，你有 ${my} 張`:''}`,pct:n/s.total*100,prizes:s.prizes.map(x=>({grade:x.grade,name:x.name,image:x.image,html:px0(x)})),open:`data-open="${esc(s.id)}"`,cta:full(s)?s.root?'今天抽過了，明天再來':'已抽完，不能再抽':p==='open'?(s.now?'去抽':'去選籤'):p==='done'?'看開獎結果':'看獎項',eager:i<2});
}
function myPicks(id){
  if(!authed())return '';if(!mine)return '<p role="status">讀取你的籤…</p>';
  const list=mine.picks.filter(x=>!id||x.setId===id);if(!list.length)return '';
  const by=[];list.forEach(x=>{let g=by.find(o=>o.orderId===x.orderId);if(!g)by.push(g={...x,rows:[]});if(x.pay!=='最後賞')g.pay=x.pay;g.rows.push(x)});
  const claim=[...new Set(list.filter(x=>x.give==='待領取').map(x=>x.setId))];
  return `<section class="td-mine"><h3>我的籤</h3>${claim.map(k=>`<button class="td-btn go" type="button" data-claim="${esc(k)}"${busy?' disabled':''}>${busy==='claim'?'領取中…':'領取獎品'+(id?'':'：'+esc(list.find(x=>x.setId===k).setName))}</button>`).join('')}<ul>${by.slice(0,40).map(g=>`<li>${id?'':`<b>${esc(g.setName)}</b>`}<div class="td-nums">${g.rows.slice().sort((a,b)=>a.no-b.no).map(x=>`<span class="${x.prize?'hit':''}"><b>${x.pay==='最後賞'?'加送':x.no+' 號'}</b>${x.prize?esc(x.prize):''}${x.give==='待交貨'?'<small>在實體背包，可以選出貨</small>':x.give==='已交貨'||x.give==='已領取'?'<small>已領取</small>':x.give==='待處理'||x.give==='發放中'?'<small>店家處理中</small>':''}</span>`).join('')}</div>${pay(g)}</li>`).join('')}</ul><div class="td-row"><a class="td-btn" href="./member.html#prizes">我的獎品：選出貨方式、驗證結果</a></div></section>`;
}
function pay(g){
  if(g.pay==='待付款')return `<div class="td-pay"><p>應付 <b>NT$ ${num(g.rows.reduce((a,x)=>a+x.amount,0))}</b>。${mine&&mine.line?`</p><button class="td-btn lp-btn" type="button" data-linepay="${esc(g.orderId)}"${busy?' disabled':''}>${busy==='line'?'正在打開 LINE Pay…':'用 LINE Pay 付款'}</button><p>付完馬上算數。也可以匯款：`:''}請向官方 LINE 索取匯款帳號，匯款後在這裡填後五碼。<b>開獎前沒有填，這些籤會作廢。</b></p><form data-pay="${esc(g.orderId)}"><label>匯款帳號後五碼<input inputmode="numeric" maxlength="5" autocomplete="off" required></label><button class="td-btn go"${busy?' disabled':''}>送出</button><a class="td-btn" href="${esc(window.WANWAN_OFFICIAL_LINE_URL||'#')}" target="_blank" rel="noopener">官方 LINE</a></form></div>`;
  return {待確認:'<p>已收到後五碼，等店家確認收款。</p>',未付款作廢:'<p>開獎前沒有付款，已作廢。</p>',已退券:'<p>這一套已取消，抽獎券已退回背包。</p>',已取消:'<p>已取消。</p>',待退款:'<p>這一套已取消，店家會聯絡你退款。</p>',已退款:'<p>已退款。</p>'}[g.pay]||(!g.now&&g.drawAt>now()?`<p>${when(g.drawAt)} 開獎</p>`:'');
}
function detail(s){
  const p=phase(s),taken=new Set(s.taken),wait=new Set(s.waiting),own=new Set(mine?mine.picks.filter(x=>x.setId===s.id&&/已付款|待/.test(x.pay)).map(x=>x.no):[]),r=s.result;
  const gone=s.prizes.map(()=>0);if(s.now&&r)s.taken.forEach(k=>{if(r[k]!==undefined)gone[r[k]]++});const rest=s.total-s.taken.length,live=s.now&&p!=='done';
  const cell=i=>{const me=own.has(i),t=taken.has(i),z=r&&r[i]!==undefined?s.prizes[r[i]]:null,g=wait.has(i)?'待確認':z?z.grade:'';
    if(p==='done'||live&&t)return OK.ticket(i,me?'mine':p==='done'&&!t?'blank':'open',g);
    if(me||t)return OK.ticket(i,me?'mine':'taken',me?'我的':'已選',`data-no="${i}" disabled`,i+' 號，'+(me?'你選的':'已被選走'));
    return p==='open'&&!s.root?OK.ticket(i,picked.has(i)?'on':'free',picked.has(i)?'已選':'',`data-no="${i}" aria-pressed="${picked.has(i)}"${busy||full(s)||lack()||!turn(s)?' disabled':''}`):OK.ticket(i,'blank','')};
  return `<button class="td-btn td-back" type="button" data-back>回頑夜抽列表</button><div class="td-head">${OK.media({url:s.image||(s.prizes[0]||{}).image,html:px0(s.prizes[0]||{}),alt:s.name,eager:true},500)}<div><h2>${esc(s.name)}</h2><p class="td-price">${cost(s,1)} <small>${s.mode==='free'?`，每個帳號${s.root?'每天':'最多'} ${s.limit} 次`:`／張${tix(s,1)}，每人最多 ${s.limit} 張`}</small></p><p class="td-clock ${p}">${clock(s)}</p>${s.mode==='gold'?V7()?`<p class="td-desc">${s.each?'1 頑夜幣＝NT$ 1，付多少拿多少，沒有使用期限。用 LINE Pay 付完就能抽，轉帳要等店家確認。':'這一套要用店家發的頑夜幣抽。'}${authed()&&mine?`<br>你有 <b>${haveTxt()}</b>${s.mode==='gold'&&s.each&&coins()>=s.each?`，可以抽 ${Math.floor(coins()/s.each)} 張`:''}。`:''}</p>${s.each&&phase(s)==='open'&&!full(s)&&s.taken.length<s.total?`<button class="td-btn go" type="button" data-buy="${esc(s.id)}">購買頑夜幣</button>`:''}`:gp()?`<p class="td-desc">這一套用金色抽獎券抽。LINE Pay 付完馬上拿到券，可以直接抽。轉帳要等店家確認收款、發券後才能抽。${authed()&&mine?`你現在有 <b>${num(mine.gold||0)}</b> 張。`:''}</p><button class="td-btn go" type="button" data-buy="${esc(s.id)}">購買抽獎券</button>`:'<p class="td-desc">這一套只收金色抽獎券。金色抽獎券由店家親自發放，不能合成。</p>':''}${phase(s)==='open'?dealTxt(s):''}${s.desc?`<p class="td-desc">${esc(s.desc)}</p>`:''}</div></div>
${p==='done'?myPicks(s.id):''}${lineHtml(s)}
<h3>獎項，共 ${s.total} 張籤，每張都有獎</h3><ul class="ok-prizes td-prizes">${s.prizes.map((z,k)=>OK.prize({grade:z.grade,name:z.name,image:z.image,html:px0(z),out:live&&gone[k]>=z.qty,sub:live?`剩 ${z.qty-gone[k]} / ${z.qty} 張，${rest?`現在 ${+((z.qty-gone[k])/rest*100).toFixed(2)}%`:'已抽完'}`:`${z.qty} 張，${+(z.qty/s.total*100).toFixed(2)}%`})).join('')}${s.last?OK.prize({grade:'最後賞',name:s.last.name,image:s.last.image,html:px0(s.last),sub:s.taken.length>=s.total?'已送出':'選走最後一張的人，多拿這個'}):''}</ul>
<h3>${p==='done'?'開獎結果':p==='open'&&!s.root?'選你要的籤':'籤盤'}</h3>${p==='open'?`<p class="td-lead">${s.root?'號碼由你的手機隨機挑，抽了馬上開獎，不能重抽。同一支手機登入過的帳號會合計次數。':s.now?s.mode==='free'?'送出後馬上開獎，不能重抽。同一支手機登入過的帳號會合計次數。':'送出後馬上開獎。扣掉的抽獎券不會退，也不能重抽。':'現在選，時間到才開獎。選好後不能換號，也不能取消。'}${s.min?`收款滿 ${s.min} 張才開獎，沒滿就全部退款。`:''}</p>`:''}${wait.size?'<p>有籤還在確認匯款，確認後會公布其他結果。</p>':''}${board(s,cell,p)}${p==='open'&&!s.root?'<p class="ok-key"><span><i></i>可以選</span><span><i class="on"></i>你選的</span><span><i class="taken"></i>被選走</span><span><i class="mine"></i>你的籤</span></p>':''}
${p==='open'&&paid(s)&&authed()&&!full(s)?PN_SHIP.html({id:'tdS',when:'運費等寄出時收一次，現在不用付。多抽幾次、幾件一起寄，也只收一次。'}):''}
${p==='done'?'':myPicks(s.id)}
<details class="td-fair"><summary>怎麼確定沒有作弊？</summary><p>每張籤的獎項在開放選籤時就決定了，當時會公布下面這組驗證碼。${s.now?'整套抽完或結束後':'開獎後'}會公布原始資料，重新計算會得到同一組驗證碼，代表中途沒有改過。</p><p class="td-code">驗證碼：${esc(s.commit)}</p><p>抽過的人，結束後到會員中心的「我的獎品」就能驗證自己的籤。</p><a class="td-btn" href="./member.html#prizes">去我的獎品</a></details>`;
}
/* 籤超過 300 張就分頁，一頁 200 張，手機才不會卡 */
const nos=()=>{const l=[...picked].sort((a,b)=>a-b);return l.length>12?l.slice(0,12).join('、')+` 等 ${l.length} 張`:l.join('、')};let pgNo=0,pgFree=false;const PG=200;
function board(s,cell,p){
  if(s.total<=300)return `<div class="ok-board td-board">${Array.from({length:s.total},(_,i)=>cell(i+1)).join('')}</div>`;
  const t=new Set(s.taken),free=p==='open'&&pgFree,l=[];for(let i=1;i<=s.total;i++)if(!free||!t.has(i))l.push(i);
  const n=Math.max(1,Math.ceil(l.length/PG));pgNo=Math.max(0,Math.min(n-1,pgNo));const at=l.slice(pgNo*PG,pgNo*PG+PG),can=p==='open'&&!s.root&&!busy&&!full(s)&&!lack()&&turn(s),nav=`<div class="td-pg"><button class="td-btn" type="button" data-pg="-1"${pgNo?'':' disabled'}>上一頁</button><label><span>跳到</span><select data-pgto>${Array.from({length:n},(_,i)=>{const x=l.slice(i*PG,i*PG+PG);return `<option value="${i}"${i===pgNo?' selected':''}>${x.length?`${x[0]}～${x[x.length-1]} 號`:'沒有籤'}</option>`}).join('')}</select></label><button class="td-btn" type="button" data-pg="1"${pgNo<n-1?'':' disabled'}>下一頁</button></div>`;
  return `${p==='open'?`<div class="td-lucky">${s.root?'':`<b>不想找號碼？隨機選</b><span class="pn-step"><button type="button" data-step="-1" aria-label="少 1 張">−</button><input type="number" inputmode="numeric" min="1" max="50" value="${luckN}" aria-label="張數" data-luckn><button type="button" data-step="1" aria-label="多 1 張">＋</button></span><button class="td-btn" type="button" data-luck${can?'':' disabled'}>隨機選</button>`}<label><input type="checkbox" data-pgfree${pgFree?' checked':''}> 只看還能選的（${num(s.total-s.taken.length)} 張）</label></div>`:''}${nav}<div class="ok-board td-board">${at.map(cell).join('')}</div>${nav}`}
let luckN=1;
function luck(s,k){const t=new Set(s.taken),l=[];for(let i=1;i<=s.total;i++)if(!t.has(i)&&!picked.has(i))l.push(i);const q=myQ(s),room=Math.min(50,s.limit-used(s),q&&q.left>=0?q.left:50)-picked.size,r=new Uint32Array(1);let n=Math.min(k,room,l.length);if(n<=0){msg=room<=0?'已經選到上限了。':'沒有籤可以選了。';bad=true;return paint()}msg='';confirming=false;reqId='';while(n-->0){crypto.getRandomValues(r);picked.add(l.splice(r[0]%l.length,1)[0])}paint()}
function pickBar(s){
  const p=phase(s),n=picked.size,own=used(s),have=mine?(s.mode==='gold'?mine.gold||0:mine.tickets):0,byTicket=/^(ticket|gold)$/.test(s.mode),room=s.limit-own,short=authed()&&mine&&byTicket&&(s.mode==='gold'?lackN(s,n)>0:have<n*s.price),over=!!s.q&&myQ(s)&&myQ(s).left>=0&&n>myQ(s).left;
  return `${p==='open'&&n&&!full(s)&&!lack()&&turn(s)?`<div class="td-pick">${confirming?`<div><b>確定選 ${nos()} 號？</b><span>${s.mode==='cash'?`應付 ${cost(s,n)}。`:s.mode==='free'?`免費，會用掉 ${n} 次。`:s.mode==='gold'&&V7()?(()=>{const u=oldN(s,n),r=coinN(s,n);return `會用掉 ${[u?`舊的抽獎券 ${num(u*s.price)} 張`:'',r?`${num(r)} 頑夜幣`:''].filter(Boolean).join('和 ')}，剩 ${num(coins()-r)} 頑夜幣。`})():`會用掉 ${num(s.price*n)} 張${s.mode==='gold'?'金色':'普通'}抽獎券。`}${s.now?'送出後馬上開獎，不能重抽。':'送出後不能換號，也不能取消。'}</span>${s.mode==='cash'?`<label class="td-adult"><input type="checkbox" data-adult${adult?' checked':''}> 我已滿 18 歲，或家長已經同意</label>`:''}</div><button class="td-btn" type="button" data-no-go>再想想</button><button class="td-btn go" type="button" data-send${busy||s.mode==='cash'&&!adult?' disabled':''}>${busy==='pick'?(s.now?'開獎中…':'送出中…'):s.now?'馬上開獎':'確定送出'}</button>`:`<div><b>已選 ${n} 張：${nos()}</b><span>${!authed()?'登入會員後才能送出':short?s.mode==='gold'&&V7()?`要 ${num(coinN(s,n))} 頑夜幣，你有 ${num(coins())}，還差 ${num(lackN(s,n))}`:`需要 ${num(s.price*n)} 張${s.mode==='gold'?'金色':'普通'}抽獎券，你有 ${num(have)} 張`:n>room?`你還能選 ${Math.max(0,room)} 張`:over?`這一輪還能抽 ${myQ(s).left} 張`:s.mode==='gold'&&V7()?mine?`${cost(s,n)}，你有 ${haveTxt()}`:'讀取你的頑夜幣…':(s.mode==='gold'?`${num(s.price*n)} 張金色抽獎券`:cost(s,n))+(byTicket&&mine?`，你有 ${num(have)} 張`:'')}</span></div><button class="td-btn" type="button" data-clear>清除</button>${authed()&&short&&s.mode==='gold'&&gp()?`<button class="td-btn go" type="button" data-buy="${esc(s.id)}" data-n="${lackN(s,n)}">${V7()?`購買 ${num(lackN(s,n))} 頑夜幣`:`購買 ${num(lackN(s,n))} 張`}</button>`:authed()?`<button class="td-btn go" type="button" data-ask${!mine||short||n>room||over||busy?' disabled':''}>下一步</button>`:'<a class="td-btn go" href="./member.html?next=timed">登入</a>'}`}</div>`:''}`;
}
/* 結束的即時套組馬上下架；定時開獎的留 10 分鐘看結果 */
/* 最新上架的在最前面，開完的在最後。編號裡有建立時間；每天免費自動補的照第一套的時間，不會每次補貨就跳到最前面 */
const born=s=>(String(s.root||s.id).match(/\d{14}/)||['0'])[0],on=()=>data.sets.filter(s=>phase(s)!=='done'||!s.now&&now()-s.drawAt<6e5).sort((a,b)=>(phase(a)==='done')-(phase(b)==='done')||born(b).localeCompare(born(a)));
/* 官方套／自製套：後端有回傳 src 才出現（o 官方、c 自製） */
const SRC={o:'官方套',c:'自製套'},hasSrc=()=>on().some(s=>s.src),inSrc=s=>!SRC[src]||!s.src||s.src===src;
const srcBar=()=>{const l=on();return l.length&&hasSrc()?`<div class="ok-seg td-src" role="group" aria-label="官方套或自製套">${[['','全部',l.length],...Object.keys(SRC).map(k=>[k,SRC[k],l.filter(s=>s.src===k).length])].map(x=>`<button type="button" data-src="${x[0]}" aria-pressed="${(SRC[src]?src:'')===x[0]}">${x[1]}<span>${x[2]}</span></button>`).join('')}</div>`:''};
const see0=()=>on().filter(s=>(kind==='all'||paid(s)===(kind==='paid'))&&inSrc(s));
/* 作品分類：先看套組名稱，認不出來再看獎品名稱（只有一個作品時才採用）。規則和商城、一番賞共用 vendor/facets.js */
const ipMemo=new Map(),ipOf=s=>{if(s.ip)return s.ip==='*'?[]:[s.ip];const w=window.WLS_FACETS;if(!w)return [];const k=s.id+s.name;if(ipMemo.has(k))return ipMemo.get(k);let l=w.works(String(s.name||''),'').slice(0,2);if(!l.length){const p=w.works((s.prizes||[]).map(x=>x.name).join(' '),'');if(p.length===1)l=p}ipMemo.set(k,l);return l};
const inIp=s=>!ip||(ip==='*'?!ipOf(s).length:ipOf(s).includes(ip)),see=()=>see0().filter(inIp);
function ipBar(){
  const l=see0(),n={};let other=0;l.forEach(s=>{const w=ipOf(s);w.forEach(k=>n[k]=(n[k]||0)+1);if(!w.length)other++});const ks=Object.keys(n).sort((a,b)=>n[b]-n[a]);if(ip&&(ip==='*'?!other:!n[ip]))ip='';if(!ks.length)return '';
  const b=(k,t,c)=>`<button type="button" data-ip="${esc(k)}" aria-pressed="${ip===k}">${esc(t)}<span>${c}</span></button>`;return window.WLS_FACETS.bar('timed',b('','全部作品',l.length)+ks.map(k=>b(k,k,n[k])).join('')+(other?b('*','其他',other):''),'照作品看')}
const OWNI={c:'<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#c97a08"/><circle cx="20" cy="19" r="17" fill="#ffc52e"/><circle cx="20" cy="19" r="12.5" fill="none" stroke="#c97a08" stroke-width="1.6"/><path d="M24.6 24.8a8 8 0 1 1-4.4-13 6.6 6.6 0 0 0 4.4 13z" fill="#8a4a00"/></svg>',t:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 11h32v6a3.4 3.4 0 0 0 0 6.6V30H4v-6.400a3.4 3.4 0 0 0 0-6.6z" fill="#5b8def"/><path d="M14 13v15" stroke="#fff" stroke-width="1.8" stroke-dasharray="2.4 2.4"/><path d="M25 14.500l1.700 3.500 3.900.5-2.800 2.700.7 3.900-3.500-1.900-3.500 1.900.7-3.900-2.800-2.700 3.900-.5z" fill="#fff"/></svg>'};
/* 我的頑夜幣和抽獎券：左右兩格，各自一個動作 */
function ownHtml(){
  const v=V7(),n=x=>mine?num(x):'…',buy=gp()?`<button class="td-btn go" type="button" data-buy="">${v?'儲值':'買券'}</button>`:'';
  return `<div class="td-own2">${v||mine&&mine.gold!==undefined?`<div class="c">${OWNI.c}<div><small>${v?'頑夜幣':'金色抽獎券'}</small><b>${n(v?coins():mine&&mine.gold)}</b></div>${buy}</div>`:''}<div class="t">${OWNI.t}<div><small>普通抽獎券</small><b>${n(mine&&mine.tickets)}</b></div><a class="td-btn" href="./avatar.html#tasks">怎麼拿</a></div><p>${v&&mine&&mine.gold?`還有舊的抽獎券 ${num(mine.gold)} 張，付費套組照舊能用。`:'付費套組用頑夜幣，免費套組用普通抽獎券。'}${gp()?'<button type="button" data-buy="">看我的訂單</button>':''}</p></div>`}
const kinds=()=>{const l=on().filter(inSrc),n=l.filter(paid).length;return l.length?`<div class="ok-seg td-kind" role="group" aria-label="分類">${[['all','都看',''],['free','免費抽',l.length-n],['paid','付費抽',n]].map(x=>`<button type="button" data-kind="${x[0]}" aria-pressed="${kind===x[0]}">${x[1]}${x[2]===''?'':`<span>${x[2]}</span>`}</button>`).join('')}</div>`:''},kindNote=()=>kind==='free'?'<p class="td-kn">不用付錢。有的直接抽，有的用任務拿到的普通抽獎券。</p>':kind==='paid'?'<p class="td-kn">用頑夜幣付，1 幣＝1 元。可以用 LINE Pay 或轉帳儲值。</p>':'';
function paint(){
  const box=root(),s=set(),open=[...box.querySelectorAll('details')].map(d=>d.open),act=document.activeElement,no=act&&act.dataset?act.dataset.no:'',at0=act&&act.id==='tdSTo'?act.selectionStart:-1,form=box.querySelector('[data-pay] input'),typed=form&&form.value,typedId=form&&form.closest('form').dataset.pay;
  const note=msg?`<p class="td-msg${bad?' bad':''}" role="${bad?'alert':'status'}">${esc(msg)}</p>`:'';
  if(!data)box.innerHTML=err?`<p class="td-msg bad" role="alert">${esc(err)}</p><button class="td-btn" type="button" data-reload>重新讀取</button>`:'<p role="status">讀取中…</p>';
  else if(s)box.innerHTML=note+detail(s);
  else{const ib=ipBar(),at=box.querySelector('.ki-list')?.scrollLeft||0;box.innerHTML=`<div class="td-top"><div><h2>頑夜抽</h2><p>自己選籤。有的選了就開，有的時間到一起開。</p></div>${authed()?ownHtml():'<a class="td-btn go" href="./member.html?next=timed">登入看我的籤</a>'}</div>${note}${window.PN_PUSH?PN_PUSH.html():''}${kind==='paid'?'':on().filter(x=>x.root&&phase(x)==='open'&&inIp(x)&&inSrc(x)).slice(0,3).map(x=>dayBox(x,true)).join('')}${srcBar()}<div class="fx-line">${kinds()}${ib}</div>${kindNote()}<div class="ok-grid" data-n="${see().length>2?'many':see().length}">${see().map(card).join('')||`<p class="ok-empty">${on().length?`目前沒有${SRC[src]&&hasSrc()?SRC[src]:''}${kind==='all'?'':kind==='free'?'免費':'付費'}的套組，看看另一類。`:'目前沒有開放的套組。新的一套上架後會出現在這裡。'}</p>`}</div>${myPicks('')}`;const q=box.querySelector('.ki-list');if(q)q.scrollLeft=at}
  bar.innerHTML=s?pickBar(s):'';box.classList.toggle('picking',!!bar.firstElementChild);
  box.querySelectorAll('details').forEach((d,i)=>{d.open=!!open[i]});if(typed){const f=box.querySelector(`[data-pay="${CSS.escape(typedId)}"] input`);if(f)f.value=typed}
  if(at0>=0){const i=box.querySelector('#tdSTo');if(i){i.focus({preventScroll:true});i.setSelectionRange(at0,at0)}}
  if(no){const b=box.querySelector(`[data-no="${no}"]`);if(b)b.focus({preventScroll:true})}
  const c=document.getElementById('timedCount');if(c){const k=data?data.sets.filter(x=>phase(x)==='open').length:0;c.hidden=!k;c.textContent=k}
  pics();
}
/* 送出失敗時回頭查一次：伺服器其實已經收到的話，直接顯示結果，不讓人重抽或以為券不見 */
async function recover(s,list){
  const why=msg;await loadMine();if(!mine)return;
  const got=list.map(n=>mine.picks.find(x=>x.setId===s.id&&x.no===n&&/已付款|待/.test(x.pay))).filter(Boolean);
  if(got.length!==list.length){msg=why;bad=true;return paint()}
  picked.clear();reqId='';adult=false;confirming=false;bad=false;msg=`剛才連線中斷，但已經完成：${list.join('、')} 號。沒有重複扣款或扣券。`;paint();
  if(s.now&&got.every(x=>x.prize))openShow(got.map(x=>({no:x.no,grade:x.prize.split(' ')[0],name:x.prize.split(' ').slice(1).join(' '),icon:x.icon,image:x.image,real:x.give==='待交貨'})));
}
/* 即時開獎：先蓋著，點一下翻開；也可以全部打開 */
const show=document.createElement('dialog');show.className='td td-show';show.setAttribute('aria-label','開獎結果');document.body.append(show);
let cards=[];const snd=()=>{try{navigator.vibrate&&navigator.vibrate([30,40,30,40,60])}catch(e){}};
function openShow(list){const want=cards.wait?cards.filter(c=>c.want).map(c=>c.no):[],all=cards.wait&&cards.all;cards=list.map(x=>({...x,open:all||want.includes(x.no)&&x.grade!=='最後賞'}));paintShow();if(!show.open)show.showModal()}
/* 送出的當下就把籤發到手上，結果在背景核對；先點的那幾張，結果一到就自己翻開 */
function holdShow(nums){cards=nums.map(no=>({no,open:false}));cards.wait=true;paintShow();if(!show.open)show.showModal()}
function dropShow(){if(cards.wait){cards=[];if(show.open)show.close()}}
function paintShow(){
  const all=cards.length>0&&cards.every(c=>c.open);
  show.innerHTML=`<h2>${all?'開獎結果':'點籤打開'}</h2><div class="td-flip">${cards.map((c,i)=>c.open?`<div class="td-tk open" role="status"><b>${c.grade==='最後賞'?'加送':c.no+' 號'}</b>${pic(c)}<strong>${esc(c.grade)}</strong><span>${esc(c.name)}</span></div>`:`<button type="button" class="td-tk${c.want||cards.all?' go':''}" data-tk="${i}" aria-label="打開${c.grade==='最後賞'?'最後賞':` ${c.no} 號籤`}"><b>${c.grade==='最後賞'?'最後賞':c.no+' 號'}</b><em>${c.want||cards.all?'翻開中…':'點我打開'}</em></button>`).join('')}</div>${all?`<p>${cards.some(c=>!c.real)?'虛擬獎品會自動放進頑夜村的背包。':''}${cards.some(c=>c.real)?'實體獎品已放進你的實體背包，可以選到店拿或寄送。':''}</p>`:''}<div class="td-row">${all?'<button class="td-btn go" type="button" data-shut>完成</button>':'<button class="td-btn go" type="button" data-all>全部打開</button>'}</div>`;
  pics();
}
show.addEventListener('click',e=>{const b=e.target.closest('[data-tk]');if(b){const i=+b.dataset.tk;if(cards.wait){cards[i].want=true;snd();return paintShow()}cards[i].open=true;paintShow();(show.querySelector('[data-tk]')||show.querySelector('[data-shut]')).focus()}else if(e.target.closest('[data-all]')){if(cards.wait){cards.all=true;snd();return paintShow()}cards.forEach(c=>c.open=true);paintShow();show.querySelector('[data-shut]').focus()}else if(e.target.closest('[data-shut]'))show.close()});
show.addEventListener('close',()=>{paint();const m=root().querySelector('.td-mine');if(m)m.scrollIntoView({block:'center'})});
/* ---- 購買頑夜幣 v28.14.27 ---- 視窗馬上打開（價格用清單裡的），訂單在背後讀；付款時整個視窗換成進度，不會以為沒按到 */
const shop=document.createElement('dialog');shop.className='td td-show td-buy';shop.setAttribute('aria-label','購買頑夜幣');shop.innerHTML='<div class="pn-xw"><button type="button" class="pn-x" data-g="x" aria-label="關閉視窗">×</button></div><div></div>';document.body.append(shop);
/* 關閉鈕獨立一格，內容重畫時不會被換掉；等付款頁的時候也能關 */const shopBox=shop.lastChild;
let G=null,gs=null;
const gst={待付款:'等你付款',待確認:'店家確認中',已付款待發券:'已付款，等店家發放',已發券:'已入帳',已取消:'已取消',已退款:'已退款'};
/* 現在賣的條件；舊版後端賣的是券，照原本的讀法 */
const deal=()=>V7()?{on:!!gp(),price:1,line:!!data.line,cap:data.cap||0,used:G?G.used:0}:G,unitN=s=>V7()?s?s.each||100:100:s?s.price:1,maxN=()=>V7()?20000:500;
function buyOpen(id,n){const s=data&&data.sets.find(x=>x.id===id);gs={set:id||'',n:Math.max(1,Math.min(maxN(),n||unitN(s))),adult:false,busy:'',msg:'',bad:false,rq:'',load:false};G=null;buyPaint();shop.showModal();buyLoad()}
async function buyLoad(){const g=gs,tk=token();if(g.load)return;g.load=true;buyPaint();try{const r=await again('storeGoldV281405',[tk,device(),{}]);if(tk===token()&&gs===g)G=r.gold}catch(e){if(gs===g&&!g.msg)buyErr(e)}g.load=false;if(gs===g&&!paying())buyPaint()}
function buyErr(e){gs.msg=MISSING.test(e.message||'')?'購買功能正在準備中，請晚點再來。':e.message||'沒有成功，請再試一次。';gs.bad=true;if(DEAD.test(gs.msg)){dead=token();mine=null;gs.msg='登入已過期，請重新登入。'}}
async function buyCall(p,ok){if(gs.busy)return null;const tk=token(),g=gs;g.busy=p.action;g.msg='';if(p.go)payStart();else buyPaint();let r=null;try{r=await again('storeGoldV281405',[tk,device(),p]);if(tk!==token()||gs!==g)return null;if(r.gold)G=r.gold;if(ok){g.msg=ok;g.bad=false}}catch(e){if(gs!==g)return null;buyErr(e)}if(r&&r.pay&&r.pay.url)return r;payStop();g.busy='';if(r&&r.payErr){g.msg=`LINE Pay 沒有打開：${r.payErr}訂單在下面，可以再按一次付款，還沒有扣款。`;g.bad=true}buyPaint();return r}
/* 付款頁要等後端和 LINE Pay 都回應，這段時間把整個視窗換成進度和經過秒數 */
let payT=0,payAt=0;const paying=()=>!!payT;
function payStart(){clearInterval(payT);payAt=Date.now();shopBox.innerHTML='<div class="td-paying"><i aria-hidden="true"></i><h2>正在打開 LINE Pay</h2><p role="status" data-pt>已經收到，不用再按一次。想先離開可以按右上角的 ×。</p><div class="bar" aria-hidden="true"><b></b></div><p class="sec" aria-hidden="true">通常 5～10 秒</p><p>付款頁打開之前，不會扣款。</p></div>';
  payT=setInterval(()=>{const n=Math.floor((Date.now()-payAt)/1000),b=shop.querySelector('.bar b'),t=shop.querySelector('.sec'),p=shop.querySelector('[data-pt]');if(!b)return;b.style.width=Math.round(95*(1-Math.exp(-n/5)))+'%';t.textContent=`已經等 ${n} 秒，通常 5～10 秒`;const w=n>=20?'LINE Pay 這次回得比較慢，還在等。沒有成功的話會告訴你，不會扣款。':n>=10?'還在等 LINE Pay 回應，請再等一下。':'';if(w&&p.textContent!==w)p.textContent=w},500)}
function payStop(){clearInterval(payT);payT=0}
function payGo(){clearInterval(payT);const h=shop.querySelector('.td-paying h2'),b=shop.querySelector('.bar b');if(h)h.textContent='付款頁好了，正在前往';if(b)b.style.width='100%'}
function buyPaint(){
  if(!gs||paying())return;const s=data&&data.sets.find(x=>x.id===gs.set),P=deal(),st=unitN(s),max=maxN(),d=gs.busy?' disabled':'',sum=P?gs.n*P.price:0,left=P&&P.cap?Math.max(0,P.cap-(P.used||0)):-1,act=document.activeElement,keep=shop.contains(act)&&(act.id==='buySTo'?'#buySTo':act.name),line=P?P.line:G&&G.line;
  const note=gs.msg?`<p class="td-msg${gs.bad?' bad':''}" role="${gs.bad?'alert':'status'}">${esc(gs.msg)}</p>`:'',no=left>=0&&sum>left||gs.n>max;
  const od=G?G.orders.map(o=>`<li><div><b>${num(o.qty)} ${o.coin?'頑夜幣':'張抽獎券'}</b> NT$ ${num(o.amount)}<small>${when(o.at)}　${esc(o.how)}</small></div><span class="td-st${o.status==='已發券'?' ok':/取消|退款/.test(o.status)?' off':''}">${gst[o.status]||esc(o.status)}</span>${o.status==='待付款'?`<div class="td-od">${G.line?`<button class="td-btn lp-btn" type="button" data-g="line" data-id="${esc(o.id)}"${d}>用 LINE Pay 付款</button>`:''}${o.how!=='LINE Pay'?`<form data-g5="${esc(o.id)}"><label>匯款帳號後五碼<input name="l5" inputmode="numeric" maxlength="5" autocomplete="off" required></label><button class="td-btn go"${d}>送出</button></form>`:''}<button class="td-btn" type="button" data-g="cancel" data-id="${esc(o.id)}"${d}>取消這筆</button></div>`:''}</li>`).join(''):'';
  const typed=[...shop.querySelectorAll('[data-g5]')].map(f=>[f.dataset.g5,f.l5.value]);
  const c7=V7(),top=c7&&s&&s.each?Math.max(1,Math.min(s.limit-used(s),s.total-s.taken.length,Math.floor(max/s.each))):0,kn=()=>{let k=1;while(k<top&&dealSum(s,k+1)<=gs.n)k++;return k},chips=c7?s&&s.each?[]:[100,300,500,1000].map(k=>[k,num(k)]):[],after=coins()+gs.n;
  const form=()=>!P.on?'<p>目前沒有開放購買。</p>':`${c7?`<p class="td-for"><b>1 頑夜幣＝NT$ 1</b><span>付多少就拿多少，沒有使用期限，頑夜抽的每一套付費抽都能用。${s&&s.each?`「${esc(s.name)}」每抽 ${num(s.each)} 幣。`:''}</span><span>你現在有 <b>${mine?haveTxt():'…'}</b></span></p>${chips.length?`<div class="td-chips" role="group" aria-label="常用數量">${chips.map(x=>`<button class="td-btn" type="button" data-g="n" data-n="${x[0]}" aria-pressed="${gs.n===x[0]}"${d}>${x[1]}</button>`).join('')}</div>`:''}${top?`<div class="td-many"><b>要抽幾張</b><span class="pn-step"><button type="button" data-step="-1" aria-label="少 1 張">−</button><input type="number" inputmode="numeric" min="1" max="${top}" value="${kn()}" aria-label="張數" name="k"><button type="button" data-step="1" aria-label="多 1 張">＋</button></span><span>${num(dealSum(s,kn()))} 幣</span></div>`:''}<div class="td-qty"><label>${top?'或直接填要買幾枚':'要買幾枚頑夜幣'}<input name="n" type="number" min="1" max="${max}" inputmode="numeric" value="${gs.n}"></label></div>`:`<p>每張 <b>NT$ ${num(P.price)}</b></p>${s?`<p>「${esc(s.name)}」每張要 ${num(s.price)} 張。</p>`:''}<div class="td-qty"><button class="td-btn" type="button" data-g="-" aria-label="少 ${st} 張"${gs.n<=1?' disabled':d}>−</button><label>張數<input name="n" type="number" min="1" max="${max}" inputmode="numeric" value="${gs.n}"></label><button class="td-btn" type="button" data-g="+" aria-label="多 ${st} 張"${d}>＋</button></div>`}<p class="td-sum">共 <b>NT$ ${num(sum)}</b></p>${c7&&mine&&s&&s.each?`<p class="td-aft">付完有 ${num(after)} 幣，這一套可以抽 ${num(Math.min(Math.floor(after/s.each),Math.max(0,s.limit-used(s)),s.total-s.taken.length))} 張</p>`:''}${gs.n>max?`<p class="td-msg bad" role="alert">一次最多買 ${num(max)}。</p>`:''}${left>=0&&sum>left?`<p class="td-msg bad" role="alert">每人每月最多買 NT$ ${num(P.cap)}，你這個月還能買 NT$ ${num(left)}。</p>`:''}${PN_SHIP.html({id:'buyS',when:'運費等寄出時收一次，現在不用付。多抽幾次、幾件一起寄，也只收一次。'})}<label class="td-adult"><input type="checkbox" name="adult"${gs.adult?' checked':''}> 我已滿 18 歲，或家長已經同意</label>${gs.need&&!gs.adult?'<p class="td-msg bad" role="alert">請先勾選上面這一格，再按付款。</p>':''}<div class="td-row">${line?`<button class="td-btn lp-btn" type="button" data-g="buyline"${no?' disabled':d}>LINE Pay，付完馬上抽</button>`:''}<button class="td-btn${line?'':' go'}" type="button" data-g="buybank"${no?' disabled':d}>${gs.busy==='buy'?'建立訂單中…':'轉帳，等店家確認'}</button></div><p class="td-how">${line?`<b>LINE Pay</b>：付款成功，${c7?'頑夜幣':'券'}立刻進背包，回來就能抽。<br>`:''}<b>轉帳</b>：匯款後填後五碼，店家確認收款後才會入帳。</p>`;
  shopBox.innerHTML=`<h2>${V7()?'購買頑夜幣':'購買抽獎券'}</h2>${note}${P?form():gs.load?'<p role="status">讀取中…</p>':'<button class="td-btn go" type="button" data-g="load">重新讀取</button>'}${od?`<h3>我的訂單</h3>${G.orders.some(o=>o.status==='待付款'&&o.how!=='LINE Pay')?`<div class="td-bank">${G.bank?`<b>轉帳資料</b><p>${esc(G.bank)}</p>`:''}<p>${G.bank?'匯款後填後五碼。':`請向<a href="${esc(window.WANWAN_OFFICIAL_LINE_URL||'#')}" target="_blank" rel="noopener">官方 LINE</a>索取匯款帳號，匯款後填後五碼。`}店家確認後就會入帳。</p></div>`:''}<ul class="td-ol">${od}</ul>`:gs.load&&P?'<p class="td-how" role="status">正在讀取你的訂單，可以先付款，不用等。</p>':''}<div class="td-row"><button class="td-btn" type="button" data-g="x">關閉</button></div>`;
  typed.forEach(([id,v])=>{const f=[...shop.querySelectorAll('[data-g5]')].find(x=>x.dataset.g5===id);if(f&&v)f.l5.value=v});if(keep){const e=shop.querySelector(keep[0]==='#'?keep:`[name="${keep}"]`);if(e)e.focus()}}
/* 離開去付款前，記住選好的籤和現在有幾張券；付完回來直接接著抽 */
const hold=(pay,qty)=>{try{sessionStorage.setItem('wanye:gtGo',JSON.stringify({id:String(pay).replace(/-\d+$/,''),set:gs.set,picked:[...picked],qty,q:Q&&Q.pos===1?Q:null,mine:mine&&{...mine,picks:mine.picks.slice(0,40)},at:Date.now()}))}catch(e){}},backTo=()=>location.pathname.split('/').pop()+location.search+location.hash;
function resume(){let g=null;try{g=JSON.parse(sessionStorage.getItem('wanye:gtGo')||'null')}catch(e){}if(!g||!g.done)return;try{sessionStorage.removeItem('wanye:gtGo')}catch(e){}if(Date.now()-g.at>36e5||!authed())return;
  if(g.mine){mine={...g.mine};if(V7())mine.coin=(mine.coin||0)+g.done;else mine.gold=(mine.gold||0)+g.done}msg=`收到 ${num(g.done)} ${V7()?'頑夜幣':'張抽獎券'}，可以抽了。`;bad=false;if(!g.set||openId!==g.set)return;
  back=g.picked||[];if(g.q&&g.q.until>now()+5000){Q=g.q;listen(g.q.rt||null)}}
let back=null;
/* 籤盤一出來就把剛才選的籤放回去，沒人在抽的話直接輪到你 */
function resume2(){if(!back)return;const s=set();if(!s)return;const l=back;back=null;if(phase(s)!=='open')return;l.forEach(n=>{if(!s.taken.includes(n))picked.add(n)});if(picked.size<l.length)msg+=` ${l.filter(n=>!picked.has(n)).join('、')} 號剛被選走了，請換別的。`;const ok=()=>{confirming=picked.size>0&&turn(s)&&(!mine||!lackN(s,picked.size))};if(s.q&&!turn(s)){joining=line('join');joining.finally(()=>{joining=null;if(!busy){ok();paint()}})}ok();paint()}
async function buyLine(id){const g=gs;g.busy='pay';g.msg='';payStart();try{const od=G&&G.orders.find(o=>o.id===id),d=await WANYE_RPC.write('linePayV281299',[{action:'start',kind:'GT',ref:id},token(),device()],80000);if(gs!==g)return;hold(d.id,od?od.qty:0);payGo();if(!LPAY.go(d,backTo()))location.href='./pay.html?o='+encodeURIComponent(d.id)}catch(x){payStop();if(gs!==g)return;g.msg=(x.message||'LINE Pay 沒有開啟成功。')+' 還沒有扣款。訂單還在下面，可以再按一次或改用轉帳。';g.bad=true;g.busy='';buyPaint()}}
shop.addEventListener('click',async e=>{const b=e.target.closest('[data-g]');if(!b||b.disabled)return;const a=b.dataset.g,s=data&&data.sets.find(x=>x.id===gs.set),st=unitN(s),P=deal();
  if(a==='x')return shop.close();if(a==='load')return buyLoad();if(a==='n'){gs.n=+b.dataset.n;gs.rq='';return buyPaint()}if(a==='-'||a==='+'){gs.n=Math.max(1,Math.min(maxN(),gs.n+(a==='+'?st:-st)));gs.rq='';return buyPaint()}
  if(a==='cancel'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='確定取消？';return}return buyCall({action:'cancel',id:b.dataset.id},'訂單取消了。')}if(a==='line')return buyLine(b.dataset.id);
  if((a==='buyline'||a==='buybank')&&!gs.adult){gs.need=true;buyPaint();const c=shop.querySelector('[name=adult]');c.focus({preventScroll:true});c.closest('label').scrollIntoView({block:'center'});return}
  if(a==='buyline'||a==='buybank'){const sh=PN_SHIP.read(shop);if(!sh)return;PN_SHIP.save(sh);gs.rq=gs.rq||'GT-'+Date.now()+'-'+Math.random().toString(36).slice(2);const line=a==='buyline',qty=gs.n,r=await buyCall({action:'buy',unit:V7()?'coin':'',qty,amount:qty*P.price,pay:line?'line':'bank',adult:gs.adult,set:gs.set,go:line,requestId:gs.rq},line?'':'訂單建立好了。請照下面的資料匯款，再填後五碼。');if(!r)return;gs.rq='';if(line){if(r.pay&&r.pay.url){hold(r.pay.id,qty);payGo();if(LPAY.go(r.pay,backTo()))return;payStop();gs.busy='';buyPaint()}else if(!r.payErr)return buyLine(r.id);return}const u=shop.querySelector('.td-bank');if(u)u.scrollIntoView({block:'nearest'})}});
shop.addEventListener('input',e=>{if(e.target.name==='k'){const s=data&&data.sets.find(x=>x.id===gs.set),k=Math.floor(+e.target.value);if(s&&k>=1&&k<=+e.target.max){gs.n=dealSum(s,k);gs.rq='';buyPaint()}return}if(e.target.name==='n'){const v=Math.floor(+e.target.value);if(v>=1&&v<=maxN()&&v!==gs.n){gs.n=v;gs.rq='';buyPaint()}}});shop.addEventListener('change',e=>{if(e.target.name==='adult'){gs.adult=e.target.checked;buyPaint()}if(e.target.name==='n')buyPaint()});
shop.addEventListener('submit',e=>{e.preventDefault();const f=e.target.closest('[data-g5]');if(!f)return;const v=f.l5.value.trim();if(!/^\d{5}$/.test(v)){gs.msg='後五碼請輸入 5 位數字。';gs.bad=true;return buyPaint()}buyCall({action:'paid',id:f.dataset.g5,last5:v},'已送出。店家確認後就會入帳。')});
shop.addEventListener('close',()=>{payStop();gs=null;shopBox.innerHTML='';loadMine()});
/* 演出用的籤 */
function ticketPic(c){c.width=40;c.height=60;const g=c.getContext('2d'),f=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};f('#1d2b4f',0,0,40,60);f('#ffd04a',3,3,34,54);f('#fffaf0',8,11,24,32);f('#d9363e',18,18,4,4);[[16,20],[22,20],[14,24],[24,24],[17,27],[21,27],[18,22]].forEach(p=>f('#d9363e',p[0],p[1],3,3));f('#1d2b4f',12,48,16,3)}
function go(id){if(Q&&Q.pos&&Q.setId!==id&&!confirm('離開這一頁，會放棄排隊。確定嗎？'))return;if(Q&&Q.pos&&Q.setId!==id){const k=Q.setId;WANYE_RPC.write('queueTimedV281286',[token(),device(),{setId:k,action:'leave'}],30000).catch(()=>{})}if(title){document.title=title;title=''}Q=null;qAt=0;qSay='';pgNo=0;pgFree=false;listen(null);openId=id;picked.clear();confirming=false;msg='';paint();try{const u=new URL(location.href);u.searchParams.set('mode','timed');id?u.searchParams.set('set',id):u.searchParams.delete('set');history.replaceState(null,'',u.pathname+u.search)}catch(e){}$('#timed').scrollIntoView({block:'start'})}

[root(),bar].forEach(el=>el.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let b;
  if(q('[data-setup]')){try{sessionStorage.setItem('wanye:backDraw',location.pathname+location.search)}catch(x){}return}
  if(b=q('[data-ip]')){ip=b.dataset.ip;try{sessionStorage.setItem('wanye:tdIp',ip)}catch(x){}return paint()}
  if(b=q('[data-src]')){src=b.dataset.src;try{sessionStorage.setItem('wanye:tdSrc',src)}catch(x){}return paint()}
  if(b=q('[data-kind]')){kind=b.dataset.kind;try{sessionStorage.setItem('wanye:tdKind',kind)}catch(x){}return paint()}
  if(b=q('[data-buy]')){if(!authed()){location.href='./member.html?next=timed';return}if(!b.dataset.buy&&V7()&&window.PN_WALLET)return PN_WALLET.open(0);return buyOpen(b.dataset.buy,+b.dataset.n||0)}
  if(b=q('[data-day]')){const x=data.sets.find(z=>z.id===b.dataset.day);if(x)dayDraw(x);return}
  if(b=q('[data-open]'))return go(b.dataset.open);
  if(q('[data-back]'))return go('');
  if(b=q('[data-line]')){msg='';const a=b.dataset.line,p=line(a);if(a==='join'){joining=p;p.finally(()=>{joining=null})}return}
  if(q('[data-reload]')){err='';paint();load();loadMine();return}
  if(b=q('[data-pg]')){pgNo+=+b.dataset.pg;paint();const g=root().querySelector('.td-pg');if(g)g.scrollIntoView({block:'start'});return}
  if(b=q('[data-luck]'))return luck(set(),luckN);
  if(b=q('[data-no]')){const n=+b.dataset.no,s=set();msg='';confirming=false;reqId='';if(picked.has(n))picked.delete(n);else if(picked.size>=Math.min(50,s.limit)){msg=s.limit>50?'一次最多選 50 張，抽完可以再選。':`這一套每人最多 ${s.limit} 張。`;bad=true}else picked.add(n);return paint()}
  if(q('[data-clear]')){picked.clear();return paint()}
  if(q('[data-ask]')){confirming=true;reqId='';return paint()}
  if(q('[data-no-go]')){confirming=false;return paint()}
  if(q('[data-send]')){const s=set(),list=[...picked].sort((x,y)=>x-y);if(paid(s)){const sh=PN_SHIP.read(root());if(!sh){confirming=false;msg='先填取貨門市或地址，再送出。';bad=true;paint();PN_SHIP.read(root());return}PN_SHIP.save(sh)}reqId=reqId||'TD-'+Date.now()+'-'+Math.random().toString(36).slice(2);if(s.now)holdShow(list);
    return void send('pick','pickTimedV281244',[{setId:s.id,numbers:list,requestId:reqId,adult,lite:true,join:!!data.v,pay:s.mode==='gold'&&s.each?coinN(s,list.length):0}],d=>{const last=d.last?` 你選走最後一張，多拿到最後賞「${d.last.name}」！`:'';if(d.opened){openShow(d.last?[...d.opened,d.last]:d.opened);setTimeout(()=>autoClaim(s.id),60);return `已開出 ${d.opened.map(o=>o.no).join('、')} 號。${last}結果在「我的籤」。${full(s)?fullText(s):''}`}return `選籤成功：${(d.picked||list).join('、')} 號。${s.mode==='cash'?'請在開獎前完成匯款，並在「我的籤」填後五碼。':when(s.drawAt)+' 開獎。'}${last}`},s.now?null:{kind:'ticket',title:'送出你的籤',icon:PX_SHOW_PIC&&PX_SHOW_PIC(ticketPic),min:s.now?500:700,lines:s.now?['正在撕開你的籤…','核對獎項…']:['正在保留你選的號碼…'],end:d=>d.opened?{title:'開出來了！',text:'點籤看你抽到什麼。',auto:250}:{title:'選籤成功！',text:(d.picked||list).join('、')+' 號是你的了。'}}).then(ok=>{if(!ok)dropShow();if(ok){picked.clear();reqId='';adult=false;paint()}else if(authed())recover(s,list)})}
  if(b=q('[data-claim]'))return void send('claim','claimTimedV281244',[b.dataset.claim],d=>d.gotText?`領到${/^\d/.test(d.gotText)?' ':''}${d.gotText}，已放進頑夜村的背包。`:'已經領過了。');
}));
root().addEventListener('input',e=>{if(e.target.matches('[data-luckn]'))luckN=Math.max(1,Math.min(50,Math.floor(+e.target.value)||1))});
root().addEventListener('change',e=>{if(e.target.matches('[data-pgto]')){pgNo=+e.target.value;paint()}if(e.target.matches('[data-pgfree]')){pgFree=e.target.checked;pgNo=0;paint()}});
bar.addEventListener('change',e=>{if(e.target.matches('[data-adult]')){adult=e.target.checked;paint()}});
root().addEventListener('click',e=>{const b=e.target.closest('[data-linepay]');if(!b||busy)return;busy='line';paint();LPAY.start('LD',b.dataset.linepay,token(),device(),location.pathname.split('/').pop()+location.search+location.hash).catch(x=>{busy='';msg=x.message||'LINE Pay 沒有開啟成功，請再試一次。';bad=true;paint()})});
addEventListener('pageshow',e=>{if(!e.persisted)return;if(busy==='line'){busy='';paint()}if(gs&&paying()){payStop();gs.busy='';buyPaint();buyLoad()}});
root().addEventListener('submit',e=>{e.preventDefault();const f=e.target.closest('[data-pay]'),v=f.querySelector('input').value.trim();if(!/^\d{5}$/.test(v)){msg='後五碼請輸入 5 位數字。';bad=true;return paint()}send('pay','reportTimedPayV281244',[f.dataset.pay,v],()=>'已送出，等店家確認收款。')});

/* 倒數每秒更新；到時間自動重讀，直到結果出來 */
const active=()=>!document.hidden&&$('#timed').classList.contains('is-active');let tries=0,last=0;
setInterval(()=>{
  /* 排隊時就算切到別的分頁也要回報，不然會被當成離開 */
  {const s=set(),q=s&&myQ(s);if(s&&s.q&&authed()&&!qBusy&&busy!=='pick'&&!busy){if(q&&q.pos===1&&q.until&&q.until<=now()){if(q.size>1){qSay='時間到了，換下一位。還想抽，可以再加入一次。';line('leave')}else if(Date.now()-qAt>3000)line()}else if(Date.now()-qAt>(q&&q.pos?q.pos===1?15000:q.pos===2?5000:12000:q?30000:0))line()}}
  if(!active()||!data)return;
  root().querySelectorAll('[data-left]').forEach(b=>{const v=left(+b.dataset.left-now());if(b.textContent!==v)b.textContent=v});
  const due=data.sets.some(s=>phase(s)==='drawing'||s.status==='soon'&&s.start<=now()),gap=due?Math.min(30000,2500*(tries+1)):25000;
  if(!busy&&!loading&&!confirming&&Date.now()-last>gap){last=Date.now();tries=due?tries+1:0;const before=due;load(true).then(()=>{if(before&&!data.sets.some(s=>phase(s)==='drawing'))loadMine()})}
},1000);
document.addEventListener('visibilitychange',()=>{if(active())load(true)});
let started=false;
window.WANYE_LOAD_TIMED=()=>{if(started)return load(true);started=true;last=Date.now();resume();if(data)resume2();paint();load().then(resume2);loadMine()};
if($('#timed').classList.contains('is-active'))window.WANYE_LOAD_TIMED();else paint();
})();
