/* 頑夜 TOY｜每日遊玩：刮刮樂、猜商品、今日賞況、陀螺、卡片、展示櫃 v28.12.49
 * 結果都由後端決定，這裡只負責畫。賞況和新品讀每小時更新的靜態檔，沒有部署後端也看得到。 */
(function(){
'use strict';
const root=document.getElementById('avPlay');if(!root)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=v=>Math.round(Number(v||0)).toLocaleString('zh-TW'),img=u=>/^https:\/\//.test(u||'')?esc(String(u).replace(/sz=w\d+/,'sz=w400')):'';
const clock=h=>h===12?'中午 12 點':(h<18?'下午 ':'晚上 ')+(h-12)+' 點';
const token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MISSING=/不支援的公開 API|此 API 不允許|is not defined/,DEAD=/失效|重新登入|停用|裝置|重新輸入/,TYPE={atk:'攻擊型',def:'防禦型',sta:'持久型',even:'平衡型'},SLOT=[['c','上蓋'],['a','輔助刃'],['r','固鎖'],['t','軸心'],['k','紋章'],['o','超越刃']],KEY='wanye:play',KEEP='wanye:play2',copy=o=>JSON.parse(JSON.stringify(o));
let on='',data=null,base=null,shelf=null,news=null,view='day',err='',soon=false,msg='',bad=false,seq=0,slot='c',ptype='',pown='',pmax=24,pq='',look1='',fight=null,opened=null,reveal=null,swap='',loading=false,openBy='';
const rid=()=>'DP-'+Date.now()+'-'+Math.random().toString(36).slice(2);const snd=(n,v)=>n&&window.SFX&&SFX(n,v);const toast=()=>{const e=document.getElementById('avToast');if(!e||!msg)return;snd(bad?'bad':/網子滿了/.test(msg)?'bell':/^撒網/.test(msg)?'':/得到|換到|領/.test(msg)?'coin':'ok');e.textContent=msg;e.className='av-toast'+(bad?' bad':'');e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,bad?6000:3200)};

/* 先改畫面、背景存檔：base 是後端給的，ops 是還沒存完的動作，畫面＝base 加上 ops 的預期結果。
 * 後端回覆後換成真正的結果；失敗就拿掉那個動作，畫面自動還原。 */
const ops=[],failed={};let running=false,stamp=0;
const same=(a,x)=>a+JSON.stringify({...x,power:0,eq:0});   // 斷線後再按，用同一個編號，後端才認得是重送
const has=(a,x)=>ops.some(o=>o.action===a&&(x===undefined||o.k===x));
function build(){if(!base){data=null;return}data=copy(base);if(data.top)PX_TOP_PHOTOS(data.top.photo||{});ops.forEach(o=>{if(o.patch)try{o.patch(data)}catch(e){}})}
function merge(d){
  const b=base||{};['scratch','top','pack','guess','goods','fish','temple'].forEach(k=>{if(!d[k])return;const old=b[k]||{};if(k==='scratch'&&!d[k].gold)d[k].gold=old.gold;if(k==='top'&&d[k].limited===undefined)d[k].limited=old.limited;if(k==='top')['pick','feats','mat'].forEach(x=>{if(d[k][x]===undefined)d[k][x]=old[x]});if(k==='pack'&&d[k].special===undefined){d[k].special=old.special||0;d[k].wait=old.wait||0}b[k]=d[k]});
  if(d.today&&b.goods){b.goods.done=d.today.done;b.goods.todo=d.today.todo;b.goods.wait=d.today.wait}['day','now','on','hold','days'].forEach(k=>{if(d[k]!==undefined)b[k]=d[k]});b.off=d.now-Date.now();base=b;keep();
}
function keep(){try{localStorage.setItem(KEEP,JSON.stringify({token:token(),d:base}))}catch(e){}}
async function load(){
  if(loading||!token())return;loading=true;const tk=token(),my=stamp;
  try{const d=await WANYE_RPC.write('getDailyPlayV281249',[tk,device()],45000);if(tk===token()){if(my!==stamp||running){loading=false;if(!running)load();return}base=d;d.off=d.now-Date.now();keep();build();err='';soon=false}}
  catch(e){if(MISSING.test(e.message||''))soon=true;else if(!base)err=e.message||'讀取失敗，請再試一次。';if(DEAD.test(e.message||''))window.dispatchEvent(new Event('wanye:expired'))}
  loading=false;paint();
}
async function loadShelf(){const tk=token();try{const d=await WANYE_RPC.write('getDailyPlayV281249',[tk,device(),'shelf'],45000);if(tk===token())shelf=d.shelf}catch(e){err=e.message||'讀取失敗。'}paint()}
async function loadNews(){
  if(news)return;news={};const get=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  const [k,h,c]=await Promise.all([get('./snapshot/kuji-list.json'),get('./shop-head-v281105.json'),get('./closing-products-v281129.json')]);
  const list=((k&&((k.data&&k.data.items)||k.items))||[]).filter(x=>!x.closed&&x.publicMode!=='group'&&Number(x.remainingDraws)>0),day=(h&&h.items||[]).reduce((a,x)=>x.createdAt>a?x.createdAt:a,'');
  news={kuji:list.sort((a,b)=>(b.majorRemaining>0)-(a.majorRemaining>0)||a.remainingDraws-b.remainingDraws).slice(0,6),total:list.length,fresh:(h&&h.items||[]).filter(x=>x.createdAt===day&&!x.isClosed),day,closing:(c&&c.items||[]).filter(x=>!x.isClosed).sort((a,b)=>String(a.closeDate).localeCompare(String(b.closeDate))).slice(0,6),at:k&&k.generatedAt};
  paint();
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* k 用來分辨同一種動作的不同按鈕；同一顆還沒存完就不會重複送 */
function send(action,x={},done,patch,k=''){
  if(has(action,k)&&action!=='equip')return Promise.resolve(null);
  if(action==='equip'){const i=ops.findIndex((o,n)=>o.action==='equip'&&!(running&&n===0));if(i>=0)ops.splice(i,1)[0].resolve(null)}
  msg='';let resolve;const p=new Promise(f=>resolve=f);ops.push({action,x,done,patch,k,id:failed[same(action,x)]||rid(),resolve});build();paint();pump();return p;
}
async function pump(){
  if(running)return;running=true;let got=false;
  while(ops.length){
    const o=ops[0],tk=token();let r=null;
    for(let n=0;n<6;n++)try{const d=await WANYE_RPC.write('playDailyV281249',[tk,device(),{...o.x,action:o.action,requestId:o.id}],22000);if(tk!==token()){ops.splice(0).forEach(q=>q.resolve(null));running=false;return}
      stamp++;delete failed[same(o.action,o.x)];r=d.result;if(d.shelf)shelf=d.shelf;else merge(d);bad=false;msg=o.done?o.done(r):r.text?'得到 '+r.text:'';try{localStorage.setItem(KEY,JSON.stringify({day:d.day}))}catch(e){}break}
    catch(e){msg=e.message||'沒有成功，請再試一次。';bad=true;if(/逾時|連線|network|fetch|timeout/i.test(msg)){failed[same(o.action,o.x)]=o.id;if(n<5){await wait(Math.min(8000,1000*(n+1)));continue}}else delete failed[same(o.action,o.x)];if(DEAD.test(msg))window.dispatchEvent(new Event('wanye:expired'));else got='reload';break}
    ops.splice(ops.indexOf(o),1);o.resolve(r);build();paint();toast();if(r&&r.text)got=got||'bag';
  }
  running=false;if(got==='reload')load();if(got)window.dispatchEvent(new Event('wanye:tasks-changed'));
}

/* ---- 今天 ---- */
const odds=l=>`<ul class="pl-odds">${l.map(x=>`<li><canvas data-i="${esc(x.icon)}" aria-hidden="true"></canvas>${esc(x.name)}<b>${x.chance}%</b></li>`).join('')}</ul>`;
function card(r,gold){return `<div class="pl-scratch${gold?' gold':''}"><div class="prize" role="status">${r.wait?'<b class="pl-spin" aria-hidden="true"></b><b class="pl-dots">開獎中</b>':r.part?`<canvas data-part="${esc(r.part)}" aria-hidden="true"></canvas>`:r.icon?`<canvas data-i="${esc(r.icon)}" aria-hidden="true"></canvas>`:''}<span>${esc(r.text||'')}</span></div>${r.open?'':'<canvas class="foil" aria-hidden="true"></canvas>'}</div>`}
function scratchHtml(){
  const s=data.scratch;if(!s)return '';const g=s.gold,f=s.done;let h='<h2>每日刮刮樂</h2>';
  if(reveal)h+=card(reveal,reveal.gold)+(reveal.open?reveal.wait?'<p style="margin-top:8px">結果馬上出來。</p>':`<p style="margin-top:8px"><b>獎品已經放進背包。</b>${reveal.seven?'含第 7 天的加送。':''}</p><button class="av-btn" type="button" data-p="hide" style="margin-top:8px">收起來</button>`:`<button class="av-btn" type="button" data-p="open" style="margin-top:8px">直接打開</button>`);
  else if(f&&!f.wait)h+=`<p><b>今天刮到：${esc(f.text)}</b></p><p class="note">明天 0 點會有新的一張。</p>`;
  else h+=`<div class="row"><button class="av-btn go" type="button" data-p="scratch">拿今天的免費卡</button><span class="note">今天沒刮就會過期。</span></div>`;
  h+=`<div class="pl-seven" role="img" aria-label="已經刮了 ${s.seven} 天，滿 7 天加送">${[1,2,3,4,5,6,7].map(i=>`<i class="${i<=s.seven?'on':''}"></i>`).join('')}</div><p class="note">每刮 7 天，加送${esc((s.sevenText||[]).map(x=>x.name).join('、')||'抽獎券碎片 5 個')}。不用連續。</p>`;
  h+=`<h3>金卡 ${num(g.ready)} 張</h3><p class="note">同一天在店裡消費滿 ${num(s.goldMin)} 元送 1 張${s.wed?'，週三送 2 張':''}。結帳要報會員，過 ${data.hold} 天退貨期可以刮。${g.wait?`還有 ${num(g.wait)} 張在退貨期內。`:''}</p>${g.ready&&!(reveal&&!reveal.open)?`<button class="av-btn go" type="button" data-p="gold" style="margin-top:8px">刮 1 張金卡</button>`:''}
<details data-k="odds"><summary>看機率</summary><h3>免費卡</h3>${odds(s.odds)}<h3>金卡</h3>${odds(s.goldOdds)}<p class="note">零件都有了會改送星砂。優惠券額滿時，改送抽獎券 1 張。</p></details>`;
  return h;
}
function guessHtml(){
  const g=data.guess;if(!g)return '';const t=g.today,r=g.result;let h='<h2>猜今天的商品</h2>';
  if(r)h+=`<div class="pl-quiz"><div class="img"><img src="${img(r.image)}" alt="" referrerpolicy="no-referrer"></div><div><p class="note">${r.day===data.day?'今天':'昨天'}的答案</p><p><b>${esc(r.name)}</b></p><p>NT$ ${num(r.price)}</p>${r.mine?`<p style="margin:8px 0">${r.right?'<b>你猜對了！</b>':'你猜的是：'+esc(r.mine)}</p>`:''}<div class="row">${r.mine&&!r.paid?`<button class="av-btn go" type="button" data-p="answer" data-day="${esc(r.day)}">${r.right?'領取齒輪':'領取安慰獎'}</button>`:''}<a class="av-btn" href="./shop.html?q=${encodeURIComponent(r.name)}">看這件商品</a></div></div></div>`;
  if(t)h+=`${r?'<h3>今天的題目</h3>':''}<div class="pl-quiz"><div class="img"><img class="blur" src="${img(t.image)}" alt="模糊的商品照片" referrerpolicy="no-referrer"></div><div><p style="margin-bottom:8px">這是哪一件${esc(t.cat)}？${clock(g.hour)}公布。</p><ul>${t.choices.map((c,i)=>`<li><button type="button" data-p="guess" data-i2="${i}" aria-pressed="${t.mine===i}"${t.mine>=0?' disabled':''}>${esc(c)}</button></li>`).join('')}</ul><p class="note">${t.mine>=0?'已經送出，晚上回來看答案。':'只能猜一次。猜錯也有安慰獎。'}</p></div></div>`;
  return t||r?h:'';
}
function newsHtml(){
  const n=news;if(!n||!n.kuji)return '';const item=(u,i,name,sub)=>`<a href="${u}">${img(i)?`<img src="${img(i)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}<div style="min-width:0"><span>${esc(name)}</span><small>${sub}</small></div></a>`;let h='<h2>今日賞況</h2>';
  if(n.kuji.length)h+=`<h3>大賞還在的一番賞</h3><div class="pl-news">${n.kuji.map(x=>item('./kuji.html?id='+encodeURIComponent(x.id),x.imageUrl,x.name,`剩 ${num(x.remainingDraws)} 抽，大賞剩 ${num(x.majorRemaining)} 個`)).join('')}</div><p style="margin-top:8px"><a href="./kuji.html">看全部 ${num(n.total)} 套</a></p>`;
  if(n.fresh.length)h+=`<h3>${esc(n.day.slice(5).replace('-','/'))} 新上架 ${num(n.fresh.length)} 件</h3><div class="pl-news">${n.fresh.slice(0,6).map(x=>item('./shop.html?q='+encodeURIComponent(x.name),x.imageUrl,x.name,'NT$ '+num(x.price))).join('')}</div>`;
  if(n.closing.length)h+=`<h3>快要結單</h3><div class="pl-news">${n.closing.map(x=>item('./shop.html?q='+encodeURIComponent(x.name),x.imageUrl,x.name,`${/問價/.test(x.tags||'')||!(x.price>0)?'價格請洽詢':'NT$ '+num(x.price)}，${esc(String(x.closeDate).slice(5).replace('-','/'))} 結單`)).join('')}</div>`;
  return h+'<p class="note" style="margin-top:8px">賞況大約每小時更新，實際以店內為準。</p>';
}

/* 今天要做的事：一眼看完、一鍵過去 */
function todoHtml(){
  const t=data.top,l=[];if(data.scratch)l.push(['刮刮樂',!!data.scratch.done,'','day','star:2']);if(t){l.push([`陀螺 ${t.max||3} 場`,!t.left,`還有 ${t.left} 場`,'top','T']);if(t.boss)l.push([`挑戰 Boss ${t.boss.name}`,t.boss.done,`你的勝率約 ${t.boss.chance}%`,'top','B'])}
  if(data.fish)l.unshift([data.fish.cast?'收魚網':'撒魚網',data.fish.cast&&!netFull(),netFull()?'網子滿了，快來收':'撒網後 '+span(data.fish.minutes)+'可以收','fish','F']);
  if(typeof window.HUNT_DONE==='boolean')l.unshift(['打怪',window.HUNT_DONE,'收成掛機寶物，闖下一關','hunt','H']);if(typeof window.BOX_FREE==='boolean')l.unshift(['盲盒',!window.BOX_FREE,'今天免費開 1 個','box','O']);if(data.pack)l.push(['免費卡包',data.pack.done,'開 3 張','pack','C']);if(data.guess&&data.guess.today)l.push(['猜商品',data.guess.today.mine>=0,'','day','cloth:4']);const s=data.scratch;if(s&&!s.done||reveal&&!reveal.open)return '';const m=l.filter(x=>!x[1]&&x[3]!=='day').slice(0,3);if(!m.length)return '';
  return `<section class="pl-todo"><h2>接著玩</h2><ul>${m.map(x=>`<li class="${x[1]?'ok':''}"><canvas ${x[4]==='T'?`data-top="${esc(t.eq.join())}"`:x[4]==='B'?`data-top="${esc(t.boss.eqs[1].join())}"`:x[4]==='F'?'data-fish="f05"':x[4]==='H'?'data-hnmob':x[4]==='O'?'data-i="boxkey"':x[4]==='C'?'data-box="卡牌"':`data-i="${x[4]}"`} aria-hidden="true"></canvas><div><b>${esc(x[0])}</b>${x[2]&&!x[1]?`<small>${esc(x[2])}</small>`:''}</div>${x[1]?x[4]==='F'?`<button class="av-btn" type="button" data-p="view" data-k="fish"><span data-left>${left()}</span></button>`:'<span>完成</span>':x[3]==='day'?`<button class="av-btn go" type="button" data-p="jump" data-k="${x[0]==='刮刮樂'?'scratch':'guess'}">去玩</button>`:`<button class="av-btn go" type="button" data-p="view" data-k="${x[3]}">去玩</button>`}</li>`).join('')}</ul></section>`;
}

/* ---- 陀螺 ---- */
/* 和後端同一套算法，只用來馬上顯示換零件後的勝率；真正的勝負仍由後端算 */
const FIN=[3,2,2,1],by0=id=>data.top.parts.find(p=>p.id===id);
function pow(eq){const v=eq.reduce((a,id)=>{const p=by0(id);return p?[a[0]+p.atk,a[1]+p.def,a[2]+p.sta,a[3]+p.lock]:a},[0,0,0,0]),m=v.slice(0,3),top=Math.max(...m);return{atk:v[0],def:v[1],sta:v[2],lock:v[3],sum:v[0]+v[1]+v[2]+v[3],type:m.filter(x=>x>=top-1).length>1?'even':v[0]===top?'atk':v[1]===top?'def':'sta'}}
function odd(mine,foes,level){
  const M=Array.isArray(mine[0])?mine:[mine],la=M.length,lb=foes.length,cnt=la%lb===0?la:lb%la===0?lb:la*lb,beat={atk:'sta',sta:'def',def:'atk'},rs=Array.from({length:cnt},(_,z)=>{const a=pow(M[z%la]),b=pow(foes[z%lb]),e=beat[a.type]===b.type?1.25:beat[b.type]===a.type?.8:1,x=(a.sum*1.03*e)**2,y=(b.sum*level)**2,how=(w,l)=>{const k=[w.atk*.35,w.atk*10/(l.def+8),w.atk*6/(l.lock*2+6),w.sta*1.2+w.def*.6+1],t=k.reduce((n,v)=>n+v,0);return k.map(v=>v/t)};return{p:Math.max(level>1.3?.03:.15,Math.min(.85,x/(x+y))),w:how(a,b),l:how(b,a)}}),memo={};
  const go=(i,j,n)=>{if(i>=4)return 1;if(j>=4)return 0;const k=i+'-'+j+'-'+n,r=rs[n%rs.length];return memo[k]??(memo[k]=FIN.reduce((t,f,q)=>t+r.p*r.w[q]*go(i+f,j,n+1)+(1-r.p)*r.l[q]*go(i,j+f,n+1),0))};return go(0,0,0);
}
/* 整場對戰在手機上直接算，按發射就開打，不用等後端。後端用同一個種子、同一套算法再算一次才記錄，獎勵以後端為準。
 * 只有一般對手這樣做（獎勵只有夜礦）。這幾個函式和 AvatarShop.gs 的 dpRound、dpRng、dpFight 要一起改 */
const LAST=[['極限',3],['出場',2],['解體',2],['停轉',1]],pairs=(m,f)=>{const a=m.length,b=f.length,n=a%b===0?a:b%a===0?b:a*b;return Array.from({length:n},(_,i)=>({m:m[i%a],f:f[i%b],mi:i%a,fi:i%b}))};
function rng(seed,k){let a=(parseInt(seed.slice(0,8),16)^Math.imul(k+1,0x9E3779B1))|0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rnd1(m,f,level,pw){const a=pow(m),b=pow(f),beat={atk:'sta',sta:'def',def:'atk'},e=beat[a.type]===b.type?1.25:beat[b.type]===a.type?.8:1,x=Math.pow(a.sum*(1+.06*pw)*e,2),y=Math.pow(b.sum*(level||1),2),how=(w,l)=>{const k=[w.atk*.35,w.atk*10/(l.def+8),w.atk*6/(l.lock*2+6),w.sta*1.2+w.def*.6+1],t=k.reduce((n,v)=>n+v,0);return k.map(v=>v/t)};return{p:Math.max(level>1.3?.03:.15,Math.min(.85,x/(x+y))),w:how(a,b),l:how(b,a)}}
function fightNow(m,f,level,power,r){const ps=pairs(m,f),rs=ps.map(x=>rnd1(x.m,x.f,level,Math.max(0,Math.min(100,power))/100)),o={a:0,b:0,rounds:[]};while(o.a<4&&o.b<4){const n=o.rounds.length%rs.length,x=rs[n],w=r()<x.p,d=w?x.w:x.l;let q=r(),k=0;while(k<3&&(q-=d[k])>=0)k++;o[w?'a':'b']+=LAST[k][1];o.rounds.push({me:w,how:LAST[k][0],point:LAST[k][1],foe:ps[n].fi,mine:ps[n].mi})}return o}
/* 三顆一組。後端還沒更新時只有一顆，畫面照舊 */
let di=0;const deck=()=>data.top.deck||[data.top.eq],cur=()=>deck()[di]||deck()[0],inDeck=id=>deck().findIndex(e=>e.includes(id));
function putIn(dk,i,id){
  const j=dk.findIndex((e,n)=>n!==i&&e.includes(id)),q='cart'.indexOf(id[0]),e=fitEq(dk[i],id);if(typeof e==='string')return e;
  const out=dk.map((x,n)=>n===i?e:x);if(j>=0)out[j]=q>=0?fitEq(dk[j],dk[i][q]):dk[j].filter(x=>x!==id);out.from=j;return out}
function swapIn(d,dk){const eq=dk[0];if(d.top.deck)d.top.deck=dk;d.top.eq=eq;const o=data;data=d;try{d.top.power=pow(eq);d.top.foes.forEach(f=>f.chance=Math.round(odd(dk,f.eqs||[f.eq],f.level||1)*100));const B=d.top.boss;if(B&&B.rate)B.chance=Math.round(Math.max(B.rate*.6,Math.min(B.rate*1.6,.85,B.rate*odd(dk,B.eqs,1.12)/.45))*100)}finally{data=o}}

/* 陀螺強度：和目前所有零件能湊出的最高總和比 */
/* CX 上蓋（c.x）可以裝紋章，擴充上蓋（c.y）還能裝超越刃 */
const extraOf=id=>/^c\.x/.test(id)?'k':/^c\.y/.test(id)?'ko':'',sum4=p=>p.atk+p.def+p.sta+p.lock;
const most=l=>{const m=k=>Math.max(0,...l.filter(p=>p.id[0]===k).map(sum4)),x={k:m('k'),o:m('o')};return m('a')+m('r')+m('t')+Math.max(0,...l.filter(p=>p.id[0]==='c').map(p=>sum4(p)+[...extraOf(p.id)].reduce((n,k)=>n+x[k],0)))};
const kind=p=>{const m=[p.atk,p.def,p.sta],top=Math.max(...m);return m.filter(x=>x===top).length>1?'even':['atk','def','sta'][m.indexOf(top)]};
const FEAT={h:n=>`打怪到第 ${n} 關`,m:n=>`礦坑挖到第 ${n} 層`,w:n=>`陀螺累積贏 ${n} 場`,f:n=>`釣到 ${n} 種魚`,d:n=>`刮刮樂累積 ${n} 天`};
const WAY={c:'打贏 Boss、刮刮樂、每週挑戰',a:'工坊製作、刮刮樂、每週挑戰',r:'工坊製作、刮刮樂、每週挑戰',t:'工坊製作、貝殼商店、釣魚圖鑑、刮刮樂',k:'工坊製作、打贏 Boss。要先有 CX 上蓋',o:'工坊製作、打贏 Boss。要先有 CX 擴充上蓋'};
const cost=(p,t)=>{const c=t.make&&t.make[p.id[0]];return c?[[c[0],c[1]+(/[ko]/.test(p.id[0])?0:sum4(p))],['mat.gear',c[2]]]:null};
/* 點到還沒有的零件：說明怎麼拿，能做的直接做 */
function wayHtml(p,t){
  const c=cost(p,t),f=(t.feats||[]).find(x=>x.part===p.id&&x.state!=='claimed'),mat=t.mat||{},ex={k:'裝在 CX 上蓋中間。',o:'裝在 CX 擴充上蓋上面。'}[p.id[0]]||(p.id[0]==='c'&&extraOf(p.id)?`可以再裝${extraOf(p.id)==='k'?'紋章':'紋章和超越刃'}。`:'');
  return `<div class="box pl-way" id="plWay" role="group" aria-label="${esc(p.name)}怎麼拿"><canvas data-part="${esc(p.id)}" aria-hidden="true"></canvas><div><b>${esc(p.name)}</b><p>攻擊 ${p.atk}、防禦 ${p.def}、持久 ${p.sta}、鎖固 ${p.lock}。${ex}</p>${p.limited?'<p>在店裡買陀螺並報會員就送，請看下面的本週挑戰。</p>':t.make?`<p>哪裡拿：${WAY[p.id[0]]}。${f?FEAT[f.kind](f.need)+`也會送（目前 ${num(f.now)}）。`:''}</p>${c?`<p>製作要 ${c.map(([id,n])=>`${esc((mat[id]||[{'mat.ore':'夜礦','mat.wood':'軟木','mat.yarn':'棉線','mat.star':'星砂','mat.gear':'齒輪'}[id]])[0])} ${n} 個${mat[id]?`（你有 ${num(mat[id][1])}）`:''}`).join('、')}。這週還能做 ${t.makeLeft} 個。</p>`:''}<div class="row">${c?`<button class="av-btn go" type="button" data-p="make" data-k="${esc(p.id)}"${t.makeLeft<1?' disabled':''}>製作</button>`:''}${t.pick>0?`<button class="av-btn go" type="button" data-p="pick" data-k="${esc(p.id)}">用自選券拿（剩 ${t.pick} 張）</button>`:''}<button class="av-btn" type="button" data-p="wayend">關閉</button></div>${t.pick>0?'':`<p class="note">在店裡買 1 顆陀螺並報會員，過 ${data.hold} 天退貨期就有 1 張自選券，任何零件都能選。</p>`}`:'<p>從刮刮樂和每週挑戰拿。</p>'}</div></div>`;
}
/* 別顆正在用的零件：先問清楚再交換，免得誤觸 */
let swapAsk='';
function askSwap(p,dk){
  const j=dk.from,by=id=>(data.top.parts.find(x=>x.id===id)||{}).name||'',q='cart'.indexOf(p.id[0]),back=q>=0?by(deck()[di][q]):'',x=document.createElement('dialog');x.className='pl-ask';x.setAttribute('aria-label','確認交換零件');
  x.innerHTML=`<h2>第 ${j+1} 顆正在用這個零件</h2><p>「${esc(p.name)}」裝在第 ${j+1} 顆。${back?`交換後，第 ${di+1} 顆換成它，第 ${j+1} 顆改用「${esc(back)}」。`:`拿過來後，第 ${j+1} 顆就沒有這個零件。`}</p><div><button class="av-btn" type="button" value="0">不換</button><button class="av-btn go" type="button" value="1">${back?'交換':'拿過來'}</button></div>`;
  root.append(x);x.addEventListener('close',()=>x.remove());x.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target!==x&&!b)return;x.close();if(b&&b.value==='1'){swapAsk=di+p.id;[...root.querySelectorAll('[data-p=equip]')].find(y=>y.dataset.k===p.id)?.click()}});x.showModal()}
/* 組合裡換一件。回傳新的組合，裝不上去就回傳原因 */
function fitEq(eq,id){const i='cart'.indexOf(id[0]);if(i>=0){const n=eq.slice();n[i]=id;const can=extraOf(n[0]);return n.slice(0,4).concat(n.slice(4).filter(x=>can.includes(x[0])))}
  if(!extraOf(eq[0]).includes(id[0]))return id[0]==='k'?'紋章只能裝在 CX 上蓋，請先換上蓋。':'超越刃只能裝在 CX 擴充上蓋，請先換上蓋。';
  return eq.includes(id)?eq.filter(x=>x!==id):eq.slice(0,4).concat(eq.slice(4).filter(x=>x[0]!==id[0]),id)}
const tier=(v,t)=>{const best=most(t.parts.filter(p=>p.own||!p.off)),own=most(t.parts.filter(p=>p.own));return `強度 ${Math.round(v/best*100)}%。你的零件最高能湊到 ${own}，全部零件最高 ${best}。`};
const stat=p=>`<div class="pl-stat">${[['攻擊',p.atk],['防禦',p.def],['持久',p.sta],['鎖固',p.lock]].map(([n,v])=>`<span>${n}</span><i><u style="width:${Math.min(100,v/16*100)}%"></u></i><b>${v}</b>`).join('')}</div>`;
/* 陀螺場：對戰、組裝、Boss、獎勵分四頁。組裝台固定在上面，點零件位置，下面就只出現那個位置的零件 */
let tv='fight';
const NO=['第 1 顆','第 2 顆','第 3 顆'];
function topHtml(){
  const t=data.top;if(!t)return '<p>陀螺目前沒有開放。</p>';if(di>=deck().length)di=0;const w=t.week,B=t.boss;
  const prize=(t.last?1:0)+(!t.part.own&&w.wins>=t.part.need?1:0)+(t.limited==='ready'?1:0)+(t.feats||[]).filter(x=>x.state==='ready').length,boss=B?(B.done?0:1)+B.tiers.filter(x=>x.state==='ready').length:0;
  const tabs=[['fight','對戰',t.left],['build','組裝',t.pick||0],...(B?[['boss','Boss',boss]]:[]),['prize','獎勵',prize]];if(!tabs.some(x=>x[0]===tv))tv='fight';
  return `<div class="tp"><div class="vx-tabs tp-tabs" role="group" aria-label="陀螺場選單">${tabs.map(([k,n,c])=>`<button type="button" data-p="tv" data-k="${k}" aria-pressed="${tv===k}">${n}${c?`<sup>${c}</sup>`:''}</button>`).join('')}</div>${tv==='build'?buildHtml(t):tv==='boss'?bossHtml(t,B):tv==='prize'?prizeHtml(t,w):fightHtml(t)}</div>`;
}
function deckRow(t){const by=by0,dk=deck();return dk.length>1?`<div class="pl-deck" role="group" aria-label="選要改哪一顆">${dk.map((e,n)=>{const v=pow(e);return `<button type="button" data-p="deck" data-i2="${n}" aria-pressed="${tv==='build'&&di===n}"><canvas data-top="${esc(e.join())}" aria-hidden="true"></canvas><span><small>${NO[n]}</small><b>${esc(by(e[0]).name)}</b><small>${TYPE[v.type]} ${v.sum}</small></span></button>`}).join('')}</div>`:''}
function fightHtml(t){
  let h='';if(fight)h+=`<div class="box" role="status"><b>${fight.win?'你贏了！':'這場輸了。'} ${fight.score.join('：')}</b><p>${fight.point?`積分 +${fight.point}。`:''}${fight.damage!==undefined?`對 Boss 累積 +${fight.damage} 分。`:''}得到 ${esc(fight.text)}。</p><p class="note">${rounds(fight)}</p></div>`;
  h+=`<section class="g-card tp-my"><div class="row"><h2>出場的陀螺</h2><button class="av-btn" type="button" data-p="tv" data-k="build">換零件</button></div>${deckRow(t)||`<div class="pl-deck one"><button type="button" data-p="tv" data-k="build"><canvas data-top="${esc(cur().join())}" aria-hidden="true"></canvas></button></div>`}</section>`;
  h+=`<section class="g-card"><h2>選對手，今天還有 ${t.left} 場</h2>${t.left?`<ul class="pl-foes" style="margin-top:10px">${t.foes.map((f,i)=>`<li${f.eqs?' class="t3"':''}>${(f.eqs||[f.eq]).map((e,n)=>f.eqs?`<figure><canvas data-top="${esc(e.join())}" aria-hidden="true"></canvas><figcaption>${n+1} ${TYPE[pow(e).type]}</figcaption></figure>`:`<canvas data-top="${esc(e.join())}" aria-hidden="true"></canvas>`).join('')}<div><b>${esc(f.name)}</b><span class="note">${f.real?'其他玩家，':''}${f.eqs?'':TYPE[f.power.type]+'<br>'}勝率約 ${f.chance}%</span></div><button class="av-btn go" type="button" data-p="battle" data-i2="${i}"${has('battle')?' disabled>存檔中…':`>發射 +${f.point} 分`}</button></li>`).join('')}</ul>`:'<p style="margin-top:8px">今天打完了，明天會有新的對手。</p>'}
<details data-k="rule"><summary>對戰規則</summary><p class="note">${deck().length>1?'3 對 3：兩邊照順序，第 1 顆對第 1 顆、第 2 顆對第 2 顆。三顆都打完還沒分出勝負，就從第 1 顆再來一輪。':''}先拿 4 分的贏，贏了照按鈕上的分數加積分。旋轉 1 分，擊飛和爆裂 2 分，極限 3 分，和實體比賽一樣。攻擊剋持久，持久剋防禦，防禦剋攻擊。</p></details></section>`;
  return h;
}
function bossHtml(t,B){return `<div class="pl-boss"><div><h2>Boss：${esc(B.name)}</h2></div><div class="tri">${B.eqs.map(e=>`<canvas data-top="${esc(e.join())}" aria-hidden="true"></canvas>`).join('')}</div><div class="row">${B.done?'<b>今天挑戰過了，明天再來。</b>':`<button class="av-btn go" type="button" data-p="boss">挑戰 Boss</button><span>你的勝率約 ${B.chance}%</span>`}</div><p>打贏送${esc(B.win.map(r=>r.name).join('、'))}${B.goods&&B.goods[0]?`，再加 ${B.goods[0]} 個實體商品碎片`:''}。輸了也會累積你拿到的分數。</p><div><p><b>本週累積 ${num(B.damage)} 分</b></p><div class="bar"><i style="width:${Math.min(100,B.damage/B.tiers[B.tiers.length-1].at*100)}%"></i></div><ul>${B.tiers.map(x=>`<li><span>${x.at} 分：${esc(x.rewards.map(r=>r.name).join('、'))}</span>${x.state==='ready'?`<button class="av-btn go" type="button" data-p="bosstier" data-i2="${x.at}">領取</button>`:`<span class="note">${x.state==='claimed'?'已領取':'還沒達成'}</span>`}</li>`).join('')}</ul></div></div>`}
function buildHtml(t){
  const by=by0,dk=deck(),now=cur(),np=pow(now),can=extraOf(now[0]),live=t.parts.filter(p=>p.own||!p.off);
  if(slot==='all'||/[ko]/.test(slot)&&!can.includes(slot))slot='c';
  const sn=SLOT.find(x=>x[0]===slot)[1],all=live.filter(p=>p.id[0]===slot),have=all.filter(p=>p.own).length,own=pown!=='no',hit=p=>(!ptype||kind(p)===ptype)&&(!pq||p.name.toLowerCase().replace(/\s/g,'').includes(pq.toLowerCase().replace(/\s/g,''))),
    gain=p=>{const e=fitEq(now,p.id);return typeof e==='string'||now.includes(p.id)?0:pow(e).sum-np.sum},on1=id=>now.includes(id),pool=all.filter(p=>!!p.own===own&&hit(p)).sort((a,b)=>on1(b.id)-on1(a.id)||sum4(b)-sum4(a)),parts=pool.slice(0,pmax),
    rows=SLOT.filter(([k])=>'cart'.includes(k)||can.includes(k)).map(([k,n])=>{const id=now.find(x=>x[0]===k),p=id&&by(id);return `<button type="button" data-p="slot" data-k="${k}" aria-pressed="${slot===k}">${p?`<canvas data-part="${esc(id)}" aria-hidden="true"></canvas>`:'<i>＋</i>'}<span><small>${n}</small><b>${p?esc(p.name.replace(/（.*）/,'')):'還沒裝'}</b></span></button>`}).join('');
  return `${deckRow(t)}<section class="g-card tp-bench" aria-label="組裝台"><div class="tp-ex">${rows}</div><div class="tp-full"><canvas data-top="${esc(now.join())}" aria-hidden="true"></canvas><b>${TYPE[np.type]}　${np.sum}</b>${stat(np)}<button class="av-btn go" type="button" data-p="auto">配最強</button></div></section>
${look1&&by(look1)&&!by(look1).own?wayHtml(by(look1),t):''}<section class="g-card tp-pick"><h2>換${sn}</h2><div class="tp-seg" role="group" aria-label="顯示哪些零件"><button type="button" data-p="own" data-k="own" aria-pressed="${own}">我有的 ${have}</button><button type="button" data-p="own" data-k="no" aria-pressed="${!own}">還沒有 ${all.length-have}</button></div>
${all.length>12?`<details data-k="find"><summary>搜尋和篩選${pq||ptype?'（使用中）':''}</summary><div class="pl-find"><label><span>找零件</span><input id="plQ" type="search" maxlength="20" autocomplete="off" value="${esc(pq)}" placeholder="例如 3-60"></label><label><span>類型</span><select id="plType">${[['','全部'],['atk','攻擊'],['def','防禦'],['sta','持久'],['even','平衡']].map(([k,n])=>`<option value="${k}"${ptype===k?' selected':''}>${n}</option>`).join('')}</select></label></div></details>`:''}
${!own&&t.pick>0?`<p class="box">你有 ${t.pick} 張零件自選券。點一個還沒有的零件，就可以直接拿。</p>`:''}
<div class="pl-parts">${parts.map(p=>{const u=inDeck(p.id),me=on1(p.id),g=own&&!me?gain(p):0;return `<div><button type="button" data-p="equip" data-k="${esc(p.id)}" aria-pressed="${me}"${p.own?u>=0&&!me?' class="oth"':'':' class="no"'}>${me?'<em class="pl-use on">裝著</em>':dk.length>1&&u>=0?`<em class="pl-use n${u}">${NO[u]}在用</em>`:''}<canvas data-part="${esc(p.id)}" aria-hidden="true"></canvas><b>${esc(p.name)}</b><small>攻${p.atk} 防${p.def} 持${p.sta} 鎖${p.lock}</small>${extraOf(p.id)?`<small>${extraOf(p.id)==='k'?'可裝紋章':'可裝紋章、超越刃'}</small>`:''}${p.own?g?`<small class="${g>0?'up':'dn'}">總和 ${g>0?'+':''}${g}</small>`:'':`<small>${p.limited?'買陀螺限定':'怎麼拿？'}</small>`}</button>${p.shop&&!p.own?`<a href="./shop.html?q=${encodeURIComponent(p.shop)}">買實品</a>`:''}</div>`}).join('')||`<p>${own?`還沒有別的${sn}。按「還沒有」看怎麼拿。`:'沒有符合的零件。'}</p>`}</div>${pool.length>pmax?`<button class="av-btn" type="button" data-p="pmore" style="margin-top:10px">再看 24 個（還有 ${pool.length-pmax} 個）</button>`:''}
<details data-k="what"><summary>每個零件的作用</summary><p class="note">上蓋決定怎麼撞，輔助刃補強，固鎖讓零件不容易被打到爆裂，軸心決定怎麼跑。紋章只能裝在 CX 上蓋，超越刃只能裝在 CX 擴充上蓋。同一個零件只能用在一顆，別顆正在用的，按下去會先問你要不要交換。${tier(np.sum,t)}名稱和陀螺圖鑑相同，數值是遊戲自己的設定。</p></details></section>${dk.length>1?`<div class="row tp-tool"><button class="av-btn" type="button" data-p="order" data-i2="-1"${di?'':' disabled'}>${NO[di]}往前排</button><button class="av-btn" type="button" data-p="order" data-i2="1"${di<dk.length-1?'':' disabled'}>${NO[di]}往後排</button></div>`:''}`;
}
/* 自己有的零件裡，不動其他兩顆，湊出總和最高的一顆 */
function bestEq(){
  const used=new Set(deck().flatMap((e,n)=>n===di?[]:e)),mine=data.top.parts.filter(p=>p.own&&!used.has(p.id)),top=k=>mine.filter(p=>p.id[0]===k).sort((a,b)=>sum4(b)-sum4(a))[0],v=p=>p?sum4(p):0;
  const cs=mine.filter(p=>p.id[0]==='c').sort((a,b)=>v(b)+[...extraOf(b.id)].reduce((n,k)=>n+v(top(k)),0)-v(a)-[...extraOf(a.id)].reduce((n,k)=>n+v(top(k)),0)),c=cs[0],r=['a','r','t'].map(top);if(!c||r.some(x=>!x))return null;
  return [c,...r,...[...extraOf(c.id)].map(top).filter(Boolean)].map(p=>p.id);
}
function prizeHtml(t,w){
  const by=by0;return `${t.last?`<div class="box" style="background:#fff4cf"><b>上週第 ${t.last.rank} 名，${num(t.last.score)} 分</b><p>獎勵：${esc(t.last.rewards.map(r=>r.name).join('、'))}</p><button class="av-btn go" type="button" data-p="rank" style="margin-top:8px">領取</button></div>`:''}<section class="g-card"><h2>本週挑戰</h2><div class="box row"><canvas data-part="${esc(t.part.id)}" style="width:72px" aria-hidden="true"></canvas><div style="flex:1;min-width:150px"><b>${esc(t.part.name)}</b><p class="note">這週打贏 ${t.part.need} 場就送，已經贏 ${num(w.wins)} 場。下週一換新的零件。</p></div>${t.part.own?'<span>已經有了</span>':`<button class="av-btn go" type="button" data-p="weekpart"${w.wins<t.part.need?' disabled':''}>領取</button>`}</div>
${t.limited?`<div class="box row" style="margin-top:10px"><canvas data-part="c.comet" style="width:72px" aria-hidden="true"></canvas><div style="flex:1;min-width:150px"><b>${esc((by('c.comet')||{name:'限定上蓋'}).name)}</b><p class="note">在店裡買陀螺並報會員，過 ${data.hold} 天退貨期就能領。</p></div><button class="av-btn go" type="button" data-p="limited"${t.limited!=='ready'?' disabled':''}>領取</button></div>`:''}</section>
<section class="g-card"><h2>本週排名</h2>${w.board.length?`<ol class="pl-board" style="padding:0;list-style:none">${w.board.map((x,i)=>`<li class="${x.me?'me':''}"><span>${i+1}</span>${esc(x.name)}${x.me?'（你）':''}<b>${num(x.score)} 分</b></li>`).join('')}</ol>`:'<p>這週還沒有人上榜，打一場就有分數。</p>'}<p class="note">${w.rank?`你目前第 ${w.rank} 名。`:''}週日結算，打滿 ${t.rankMin||5} 場就有獎勵。${t.rankTop?'第 1 名：'+esc(t.rankTop.map(x=>x.name).join('、'))+'。':''}</p></section>
${t.feats?`<section class="g-card"><h2>零件成就 ${t.feats.filter(x=>x.state==='claimed').length} / ${t.feats.length}</h2><p class="note">達到目標就送指定的零件，每個只能領一次。已經有的零件改送星砂 3 個。</p>${featHtml(t,by)}</section>`:''}`;
}
function featHtml(t,by){
  const o={ready:0,lock:1,claimed:2},l=t.feats.filter(x=>by(x.part)).sort((a,b)=>o[a.state]-o[b.state]||b.now/b.need-a.now/a.need),row=x=>`<li><canvas data-part="${esc(x.part)}" aria-hidden="true"></canvas><div><b>${esc(by(x.part).name)}</b><span>${FEAT[x.kind](x.need)}</span><i><u style="width:${Math.min(100,x.now/x.need*100)}%"></u></i></div>${x.state==='ready'?`<button class="av-btn go" type="button" data-p="feat" data-k="${esc(x.id)}">領取</button>`:`<span class="note">${x.state==='claimed'?'已領取':num(x.now)+' / '+x.need}</span>`}</li>`;
  return `<ul class="pl-feat">${l.slice(0,5).map(row).join('')}</ul>${l.length>5?`<details data-k="feat"><summary>看全部成就</summary><ul class="pl-feat">${l.slice(5).map(row).join('')}</ul></details>`:''}`}
/* 和實體比賽用同樣的叫法 */
const HOW={停轉:'旋轉',出場:'擊飛',解體:'爆裂'};
const rounds=r=>r.rounds.map((x,i)=>`第 ${i+1} 局${x.mine===undefined||!r.deck?'':`（第 ${x.mine+1} 顆）`}${x.me?'你':'對手'}${esc(HOW[x.how]||x.how)} ${x.point} 分`).join('、');
const look=()=>{try{const c=JSON.parse(localStorage.getItem('wanye:avatar')||'null');return c&&c.token===token()&&c.data&&c.data.look||null}catch(e){return null}};
/* 發射 → 後端算勝負 → 演出來。畫面關掉也沒關係，結果已經記好 */
const pick3=()=>data.top.deck?{deck:data.top.deck.map(e=>e.slice()),eq:data.top.eq.slice()}:{eq:data.top.eq.slice()};
function duel(action,x,foe){
  fight=null;const sd=action==='battle'&&data.top.sd,dk=deck().map(e=>e.slice()),f0=sd&&data.top.foes[x.foe];
  const go=async power=>{const job=send(action,{...x,power,...pick3()},()=>'',d=>{if(action==='boss')d.top.boss.done=true;else d.top.left--}).then(r=>{if(r)fight=r;return r});
    /* Boss 會送實體商品碎片，一定等後端 */if(!sd)return job;const q=fightNow(dk,foe.eqs,f0.level,power,rng(sd,x.foe)),win=q.a>=4;return{win,score:[q.a,q.b],rounds:q.rounds,deck:dk,point:win?f0.point:1,late:job}};
  if(still||!window.PX_BATTLE)return void go(50).then(r=>{if(r){paint();root.querySelector('.box[role=status]')?.scrollIntoView({block:'center'})}});
  PX_BATTLE.open({me:{name:'你',eqs:deck().map(e=>e.slice()),names:deck().map(e=>(by0(e[0])||{}).name||''),look:look()},foe,fire:go,error:()=>msg,summary:r=>`<b>${r.win?'你贏了！':'這場輸了。'}</b> ${r.point?`積分 +${r.point}。`:''}${r.damage!==undefined?`對 Boss 累積 +${r.damage} 分。`:''}${r.late?'獎勵存檔中…':`得到 ${esc(r.text)}。`}<small>${rounds(r)}</small>`});
}

/* ---- 卡片、展示櫃 ---- */
const span=m=>m%60?(m>60?Math.floor(m/60)+' 小時 ':'')+m%60+' 分鐘':m/60+' 小時',srv=()=>Date.now()+((data&&data.off)||0);
const netFull=()=>{const f=data&&data.fish;return !!(f&&f.cast&&srv()>=f.ready)},left=()=>{const f=data&&data.fish,s=f?Math.max(0,Math.ceil((f.ready-srv())/1000)):0;return Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
/* ---- 釣魚 ---- */
const RN=['普通','少見','稀有','傳說'],WN={all:'全天',day:'白天',night:'晚上'};let haul=null,fv='play';
function fishHtml(){
  const f=data.fish;if(!f)return '<p>釣魚目前沒有開放。</p>';const full=netFull(),pull=haul&&haul.wait;let h='';
  h+='<div id="rdBox"></div>';
  h+=`<section class="g-card fs-top"><h2>掛網</h2><div class="fs-bar"><div>${pull?'<b class="pl-dots">正在把網子拉上來</b>':!f.cast?`<b>還沒撒網</b><p class="note">撒網後 ${span(f.minutes)}，回來收魚。</p>`:full?'<b>網子滿了！</b><p class="note">收網後會自動再撒下一網。</p>':`<b class="fs-time" data-left>${left()}</b><p class="note">時間到就能收網。滿了會一直等你，魚不會跑掉。</p>`}</div><button class="av-btn go" type="button" data-p="net"${pull||f.cast&&!full?' disabled':''}>${f.cast?'收網':'撒網'}</button></div></section>`;
  if(haul&&!haul.wait)h+=`<section class="g-card" id="fsHaul"><h2 role="status">這一網的收穫</h2><ul class="fs-got">${haul.catches.map((x,i)=>`<li class="r${x.chest?4:x.rare}" style="animation-delay:${i*.12}s"><canvas data-fish="${x.chest?'chest':esc(x.id)}" aria-hidden="true"></canvas><b>${esc(x.name)}</b><small>${x.chest?'寶箱打開':`${RN[x.rare]}，${x.cm} cm`}</small>${x.chest?'':`<small>貝殼 +${x.shell}</small>`}${x.fresh?'<em>圖鑑新增</em>':x.best?'<em>最大紀錄</em>':''}</li>`).join('')}</ul><div class="row" style="margin-top:12px"><button class="av-btn" type="button" data-p="haulend">收起來</button><span class="note">下一網已經撒好了。</span></div></section>`;
  const top=h,Y=f.today,W=f.big;
  if(!Y)return `<div class="g-stack">${top}<div class="g-two"><div class="g-col"><section class="g-card"><h2>貝殼商店</h2><p class="fs-sh"><canvas data-fish="shell" aria-hidden="true"></canvas>你有 <b>${num(f.shell)}</b> 個貝殼</p><ul class="fs-shop">${f.shop.map(x=>`<li><canvas ${x.goods?'data-box="公仔"':`data-i="${esc(x.icon)}"`} aria-hidden="true"></canvas><div><b>${esc(x.name)}</b><small>${x.left?`這週還能換 ${x.left} 次`:'這週換滿了，下週一再來'}</small></div><button class="av-btn go" type="button" data-p="shell" data-k="${esc(x.key)}"${!x.left||f.shell<x.price?' disabled':''}>${num(x.price)} 貝殼</button></li>`).join('')}</ul></section><section class="g-card"><h2>本週漁獲</h2>${f.board.length?`<ol class="pl-board" style="padding:0;list-style:none">${f.board.map((x,i)=>`<li class="${x.me?'me':''}"><span>${i+1}</span>${esc(x.name)}${x.me?'（你）':''}<b>${num(x.n)}</b></li>`).join('')}</ol><p class="note">數字是這週釣到的魚換了幾個貝殼。${f.rank>10?`你目前第 ${f.rank} 名。`:''}</p>`:'<p>這週還沒有人收網。</p>'}</section></div><section class="g-card"><h2>魚類圖鑑 ${f.got} / ${f.fish.length}</h2><ul class="fs-book">${f.fish.map(x=>`<li class="r${x.rare}${x.n?'':' no'}"><canvas data-fish="${esc(x.id)}"${x.n?'':' data-dark'} aria-hidden="true"></canvas><b>${x.n?esc(x.name):'還沒釣到'}</b><small>${RN[x.rare]}，${WN[x.when]}</small>${x.n?`<small>${num(x.n)} 條，最大 ${x.best} cm</small>`:''}</li>`).join('')}</ul>
<ul class="pl-odds" style="margin-top:12px">${f.book.map(t=>`<li>收集 ${t.at} 種：${esc(t.rewards.map(r=>r.name).join('、'))}<b>${t.state==='ready'?`<button class="av-btn go" type="button" data-p="book" data-i2="${t.at}">領取</button>`:t.state==='claimed'?'已領取':'還沒達成'}</b></li>`).join('')}</ul></section></div><section class="g-card"><details data-k="fsodds"><summary>規則和機率</summary><p>一網有 ${f.count} 樣東西，每一樣分開計算。早上 6 點到晚上 6 點算白天，看的是收網的時間。</p><ul class="pl-odds">${f.odds.map(x=>`<li>${x.name}的魚，換 ${x.shell} 個貝殼<b>${x.chance}%</b></li>`).join('')}<li>寶箱<b>${f.chest.chance}%</b></li></ul><p class="note">同一種稀有度裡，當時會出現的每種魚機會一樣。${f.pity?`最慢再收 ${f.pity} 網，一定會有一條傳說的魚。`:''}</p><h3>寶箱打開是什麼</h3>${odds(f.chest.items)}</details></section></div>`;
  const ready=Y.list.filter(x=>x.now>=x.at&&!x.got).length+(!Y.done&&Y.list.every(x=>x.now>=x.at)?1:0),bookN=f.book.filter(t=>t.state==='ready').length,tabs=[['play','釣魚',ready],['big','大魚賽',W.last?1:0],['book','圖鑑',bookN],['shop','貝殼商店',0]];
  const names=l=>esc(l.map(r=>r.name).join('、'));
  h=`<div class="vx-tabs tp-tabs" role="group" aria-label="釣魚選單">${tabs.map(([k,n,c])=>`<button type="button" data-p="fv" data-k="${k}" aria-pressed="${fv===k}">${n}${c?`<sup>${c}</sup>`:''}</button>`).join('')}</div>`;
  if(fv==='play')h+=`<section class="g-card fd"><h2>今日目標</h2><div class="fd-t"><span>目標魚，今天比較容易遇到</span>${Y.fish.map(x=>`<figure><canvas data-fish="${esc(x.id)}" aria-hidden="true"></canvas><figcaption>${esc(x.name)}</figcaption></figure>`).join('')}</div><ul>${Y.list.map((x,i)=>`<li class="${x.got?'ok':''}"><div><b>${esc(x.t)}</b><i><u style="width:${Math.min(100,x.now/x.at*100)}%"></u></i><small>${num(x.now)} / ${x.at}　貝殼 ${x.shell} 個</small></div>${x.got?'<span>領過了</span>':`<button class="av-btn${x.now>=x.at?' go':''}" type="button" data-p="fday" data-k="${i}"${x.now>=x.at?'':' disabled'}>領取</button>`}</li>`).join('')}<li class="all${Y.done?' ok':''}"><div><b>三項都完成</b><small>送${names(Y.all)}</small></div>${Y.done?'<span>領過了</span>':`<button class="av-btn go" type="button" data-p="fday" data-k="a"${Y.list.every(x=>x.now>=x.at)?'':' disabled'}>領取</button>`}</li></ul></section>${top}<section class="g-card"><details data-k="fsodds"><summary>規則和機率</summary><p>一網有 ${f.count} 樣東西，每一樣分開計算。早上 6 點到晚上 6 點算白天，看的是收網的時間。</p><ul class="pl-odds">${f.odds.map(x=>`<li>${x.name}的魚，換 ${x.shell} 個貝殼<b>${x.chance}%</b></li>`).join('')}<li>寶箱<b>${f.chest.chance}%</b></li></ul><p class="note">同一種稀有度裡，當時會出現的每種魚機會一樣。${f.pity?`最慢再收 ${f.pity} 網，一定會有一條傳說的魚。`:''}</p><h3>寶箱打開是什麼</h3>${odds(f.chest.items)}</details></section>`;
  else if(fv==='big')h+=`${W.last?`<section class="g-card" style="background:#fff4cf"><h2>上週第 ${W.last.rank} 名，共 ${W.last.of} 人</h2><p>獎勵：${names(W.last.rewards)}</p><button class="av-btn go" type="button" data-p="fweek" style="margin-top:8px">領取</button></section>`:''}<section class="g-card"><h2>本週大魚賽</h2><p>比誰釣到同種裡最大的。大魚指數 100 就是這種魚的最大尺寸，小魚也能贏大魚。週日 24 點結算。</p>${W.mine?`<p class="fb-me"><b>${W.mine.q}</b><span>你的最佳：${esc(W.mine.fn)} ${W.mine.cm} 公分<br>第 ${W.rank} 名，共 ${W.of} 人，這週釣了 ${W.days} 天</span></p>`:'<p class="note">你這週還沒釣魚，甩一竿就能上榜。</p>'}${W.top.length?`<ol class="pl-board fb-l" style="padding:0;list-style:none">${W.top.map((x,i)=>`<li class="${x.me?'me':''}"><span>${i+1}</span><canvas data-fish="${esc(x.fish)}" aria-hidden="true"></canvas><div>${esc(x.name)}${x.me?'（你）':''}<small>${esc(x.fn)} ${x.cm} 公分</small></div><b>${x.q}</b></li>`).join('')}</ol>`:''}<h3>獎勵</h3><ul class="pl-odds"><li>第 1 名：${names(W.prize.first)}<b>滿 ${W.prize.need} 人參加</b></li><li>第 2、3 名：${names(W.prize.top3)}</li><li>第 4 到 10 名：${names(W.prize.top10)}</li><li>這週釣滿 ${W.prize.days} 天：${names(W.prize.join)}</li></ul><p class="note">不滿 ${W.prize.need} 人時，第 1 名改送${names(W.prize.few)}。</p></section><section class="g-card"><h2>本週漁獲</h2>${f.board.length?`<ol class="pl-board" style="padding:0;list-style:none">${f.board.map((x,i)=>`<li class="${x.me?'me':''}"><span>${i+1}</span>${esc(x.name)}${x.me?'（你）':''}<b>${num(x.n)}</b></li>`).join('')}</ol><p class="note">數字是這週釣到的魚換了幾個貝殼。${f.rank>10?`你目前第 ${f.rank} 名。`:''}</p>`:'<p>這週還沒有人收網。</p>'}</section>`;
  else if(fv==='book')h+=`<section class="g-card"><h2>魚類圖鑑 ${f.got} / ${f.fish.length}</h2><ul class="fs-book">${f.fish.map(x=>`<li class="r${x.rare}${x.n?'':' no'}"><canvas data-fish="${esc(x.id)}"${x.n?'':' data-dark'} aria-hidden="true"></canvas><b>${x.n?esc(x.name):'還沒釣到'}</b><small>${RN[x.rare]}，${WN[x.when]}</small>${x.n?`<small>${num(x.n)} 條，最大 ${x.best} cm</small>`:''}</li>`).join('')}</ul>
<ul class="pl-odds" style="margin-top:12px">${f.book.map(t=>`<li>收集 ${t.at} 種：${esc(t.rewards.map(r=>r.name).join('、'))}<b>${t.state==='ready'?`<button class="av-btn go" type="button" data-p="book" data-i2="${t.at}">領取</button>`:t.state==='claimed'?'已領取':'還沒達成'}</b></li>`).join('')}</ul></section>`;
  else h+=`<section class="g-card"><h2>貝殼商店</h2><p class="fs-sh"><canvas data-fish="shell" aria-hidden="true"></canvas>你有 <b>${num(f.shell)}</b> 個貝殼</p><ul class="fs-shop">${f.shop.map(x=>`<li><canvas ${x.goods?'data-box="公仔"':`data-i="${esc(x.icon)}"`} aria-hidden="true"></canvas><div><b>${esc(x.name)}</b><small>${x.left?`這週還能換 ${x.left} 次`:'這週換滿了，下週一再來'}</small></div><button class="av-btn go" type="button" data-p="shell" data-k="${esc(x.key)}"${!x.left||f.shell<x.price?' disabled':''}>${num(x.price)} 貝殼</button></li>`).join('')}</ul></section>`;
  return `<div class="g-stack">${h}</div>`;
}
function sea(){if(!window.POND)return;const f=data&&data.fish;POND.net({mode:haul&&haul.wait?'pull':!f||!f.cast?'idle':netFull()?'full':'wait',now:srv})}
/* 每秒更新倒數；時間到就換成「收網」並提醒一次 */
let wasFull=null;
setInterval(()=>{if(!data||!data.fish)return;const n=netFull();if(n!==wasFull){const ring=wasFull===false&&n&&!(haul&&haul.wait);wasFull=n;badge();if(ring){msg='網子滿了，可以收網了！';bad=false;toast()}if(on&&!(reveal&&!reveal.open)&&!opened&&(view==='fish'||view==='day'))paint()}else if(!n&&on)root.querySelectorAll('[data-left]').forEach(e=>e.textContent=left())},1000);

const cd=(c,cls='')=>`<div class="pl-card ${c.rare} ${cls}"><canvas data-i="${esc(c.id)}" aria-hidden="true"></canvas><b>${esc(c.name)}</b><small>${c.fresh?'新的！':c.rare||''}</small></div>`;
function packHtml(){
  const p=data.pack;if(!p)return '<p>卡包目前沒有開放。</p>';const can=p.dup>=p.per;
  return `<div class="g-stack"><section class="g-card">${opened?`<h2>開出來的卡片</h2><div class="pl-cards" role="status" style="max-width:360px">${opened.map((c,i)=>c&&c.open?cd(c,Date.now()-(c.seen=c.seen||Date.now())<500?'flip':''):`<button type="button" class="pl-card back${c?' ready':''}" data-p="flip" data-i2="${i}" aria-label="翻開第 ${i+1} 張"><i>頑</i></button>`).join('')}</div>${opened.every(c=>c&&c.open)?'<button class="av-btn" type="button" data-p="packend" style="margin-top:8px">收進卡冊</button>':'<button class="av-btn" type="button" data-p="flipall" style="margin-top:8px">全部翻開</button>'}`:`<h2>今天的卡包</h2>${p.done?'<p>今天開過了，明天再來開 3 張。</p>':`<div class="row"><button class="av-btn go" type="button" data-p="pack">免費開 3 張</button><span class="note">每張 ${p.rate?`N ${100-p.rate[0]-p.rate[1]}%、R ${p.rate[1]}%、SR ${p.rate[0]}%`:'都有機會是 SR'}</span></div>`}`}
<h3>特別卡包 ${num(p.special)} 包</h3><p class="note">在店裡買卡牌滿 100 元送 1 包，保證有 1 張 SR。${p.wait?`還有 ${num(p.wait)} 包在退貨期內。`:''}</p>${p.special&&!opened?`<button class="av-btn go" type="button" data-p="special" style="margin-top:8px">開 1 包</button>`:''}</section>
<section class="g-card"><h2>卡冊</h2><p class="note">集滿一頁送${esc(p.reward.map(r=>r.name).join('和'))}。你有 ${num(p.dup)} 張重複的，${p.per} 張可以換 1 張指定的${can?'，請點一張還沒有的卡片。':'。'}</p>
<div class="pl-pages" style="margin-top:14px">${p.pages.map((g,i)=>`<div class="pl-page"><div class="row"><h3 style="margin:0">第 ${i+1} 頁，${g.cards.filter(c=>c.n).length} / 9</h3>${g.state==='ready'?`<button class="av-btn go" type="button" data-p="page" data-i2="${i}">領取整頁獎勵</button>`:g.state==='claimed'?'<span class="note">已領取</span>':''}</div><div class="pl-cards">${g.cards.map(c=>c.n?`<div class="pl-card ${c.rare}"><canvas data-i="${esc(c.id)}" aria-hidden="true"></canvas><b>${esc(c.name)}</b><small>${c.rare}${c.n>1?' ×'+c.n:''}</small></div>`:can?`<button type="button" class="pl-card no" data-p="swap" data-k="${esc(c.id)}" data-n2="${esc(c.name)}"><canvas data-i="${esc(c.id)}" aria-hidden="true"></canvas><b>${swap===c.id?'再按一次換':'換這張'}</b><small>${c.rare}</small></button>`:`<div class="pl-card no"><canvas data-i="${esc(c.id)}" aria-hidden="true"></canvas><b>？？？</b><small>${c.rare}</small></div>`).join('')}</div></div>`).join('')}</div></section></div>`;
}
const things=l=>`<ul class="pl-shelf">${l.map(x=>`<li>${img(x.img)?`<img src="${img(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<canvas data-box="${esc(x.cat)}" aria-hidden="true"></canvas>`}<span>${esc(x.name)}${x.qty>1?' ×'+x.qty:''}</span></li>`).join('')}</ul>`;
function shelfHtml(){
  const s=shelf;if(!s)return err?`<p>${esc(err)}</p>`:G_LOAD('正在打開展示櫃');
  return `<div class="g-stack"><section class="g-card"><h2>我的展示櫃，${num(s.items.length)} 款</h2><p class="note">在店裡結帳時報會員，買的公仔、盲盒、一番賞和卡牌會自動擺進來。</p>${s.items.length?`<div style="margin-top:10px">${things(s.items)}</div>`:'<div class="box" style="margin-top:10px"><b>櫃子還是空的</b><p>下次結帳時，記得跟店員說手機號碼。</p></div>'}
<ul class="pl-odds" style="margin-top:10px">${s.tiers.map(t=>`<li>滿 ${t.at} 款：${esc(t.rewards.map(r=>r.name).join('、'))}<b>${t.state==='ready'?`<button class="av-btn go" type="button" data-p="shelf" data-i2="${t.at}">領取</button>`:t.state==='claimed'?'已領取':'還沒達成'}</b></li>`).join('')}</ul></section>
<section class="g-card"><h2>讓別人參觀</h2><p class="note">打開後，其他會員看得到櫃子裡的商品名稱和你的人物名稱。看不到價格和日期。可以隨時關掉。</p><button class="av-btn${s.share?'':' go'}" type="button" data-p="share" style="margin-top:8px">${s.share?'關閉參觀':'開放參觀'}</button></section>
<section class="g-card"><h2>逛逛別人的櫃子</h2>${s.others.length?s.others.map(o=>`<h3>${esc(o.name)}，${num(o.items.length)} 款</h3>${things(o.items)}`).join(''):'<p>還沒有人開放參觀。</p>'}</section></div>`;
}

/* ---- 實體商品碎片 ---- */
const photo=x=>img(x.img)?`<img src="${img(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<canvas data-box="${esc(x.cat)}" aria-hidden="true"></canvas>`;
function stripHtml(){
  const g=data.goods;if(!g||!g.items.some(x=>x.open))return '';const x=g.items.find(i=>i.id===g.target);
  return `<div class="box row pl-goal">${x?photo(x):''}<div style="flex:1;min-width:180px">${x?`<b>${esc(x.name)}</b><p>${num(x.have)} / ${num(x.need)} 個碎片</p><div class="bar"><i style="width:${Math.min(100,x.have/x.need*100)}%"></i></div>`:'<b>選一件想要的真商品</b><p class="note">集滿碎片，到店裡拿走。</p>'}<p class="note">${g.done?'今天的碎片拿到了，明天再來。':`再玩 ${g.todo} 項，拿今天的碎片。`}</p></div><button class="av-btn${x?'':' go'}" type="button" data-p="view" data-k="goods">${x?'看商品':'去選'}</button></div>`;
}
function goodsHtml(){
  const g=data.goods;if(!g)return '<p>兌換目前沒有開放。</p>';
  return `<h2>集碎片，換真的商品</h2><p class="note">這些商品店裡都有，已經幫大家保留。集滿就能兌換，到店裡領取。每人每件限換 1 份。</p>
<div class="box" style="margin:10px 0"><b>怎麼拿碎片（固定給，不靠運氣）</b><ul class="pl-odds"><li>玩完當天的刮刮樂、3 場陀螺和卡包<b>${g.done?'今天拿到了':(g.per?g.per[0]:1)+' 個'}</b></li><li>刮 1 張金卡（店裡消費送）<b>${g.per?g.per[1]:3} 個</b></li>${data.top&&data.top.boss&&data.top.boss.goods?`<li>打贏 Boss<b>${data.top.boss.goods[0]} 個</b></li><li>本週對 Boss 累積 ${data.top.boss.tiers[2].at} 分<b>${data.top.boss.goods[1]} 個</b></li>`:''}</ul>${g.wait?`<p><b>你有 ${num(g.wait)} 個碎片還沒放。</b>選一件商品就會放進去。</p>`:''}</div>
${g.items.length?`<ul class="pl-goods">${g.items.map(x=>`<li class="${x.id===g.target?'on':''}">${photo(x)}<div><b>${esc(x.name)}</b><p class="note">市價 NT$ ${num(x.price)}${x.open?`，剩 ${num(x.left)} 份，${esc(x.end.slice(5).replace('-','/'))} 截止`:'，已結束'}</p><p>${num(x.have)} / ${num(x.need)} 個碎片</p><div class="bar"><i style="width:${Math.min(100,x.have/x.need*100)}%"></i></div><div class="row" style="margin-top:8px">${x.open&&!x.got?(x.have>=x.need?`<button class="av-btn go" type="button" data-p="redeem" data-k="${esc(x.id)}">${swap===x.id?'確定兌換 1 份':'兌換'}</button>`:x.id===g.target?'<span>正在收集這件</span>':`<button class="av-btn go" type="button" data-p="target" data-k="${esc(x.id)}">收集這件</button>`):`${x.got?'<span>你換過了</span>':''}${x.have>=2?`<button class="av-btn" type="button" data-p="melt" data-k="${esc(x.id)}">剩下的換成 ${Math.floor(x.have/2)} 個抽獎券碎片</button>`:''}`}</div></div></li>`).join('')}</ul>`:'<p>目前沒有可以兌換的商品，上架後會出現在這裡。先拿到的碎片會幫你留著。</p>'}
<p class="note" style="margin-top:10px">換完或到期後，剩下的碎片可以換成抽獎券碎片，2 個換 1 個。兌換需要累積消費達到門檻，不能換現金。</p>${g.mine.length?`<h2>我的兌換</h2><ul class="pl-odds">${g.mine.map(x=>`<li>${esc(x.name)}<b>${x.status==='待領取'?'到店領取':esc(x.status)}</b></li>`).join('')}</ul>`:''}`;
}

/* ---- 畫面 ---- */
function art(e){if(window.HN_ART)e.querySelectorAll('[data-hnmob]').forEach(c=>{const m=HN_ART.mob(8);c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0)});if(window.PX_FISH){const l=[...e.querySelectorAll('canvas[data-fish]')];PX_SOON(l.filter(c=>c.dataset.dark===undefined),'f','fish',(id,c)=>PX_FISH(id,c,false));PX_SOON(l.filter(c=>c.dataset.dark!==undefined),'fd','fish',(id,c)=>PX_FISH(id,c,true))}PX_SOON(e.querySelectorAll('canvas[data-i]'),'p','i',PX_THUMB);e.querySelectorAll('[data-part]').forEach(c=>PX_PART(c.dataset.part,c));e.querySelectorAll('[data-top]').forEach(c=>PX_TOP(c.dataset.top.split(','),c));e.querySelectorAll('[data-box]').forEach(c=>PX_BOX(c.dataset.box,c))}
const sec=h=>h?`<section class="g-card">${h}</section>`:'';
function badge(n){if(!data)return;const net=data.fish&&(netFull()||!data.fish.cast);document.querySelectorAll('.fs-n').forEach(e=>{e.hidden=!net;e.textContent=1;e.setAttribute('aria-label','可以收網')});const t=data.top,s=data.scratch,g=data.guess,l=(s&&!s.done?1:0)+(s&&s.gold&&s.gold.ready||0),k=(g&&g.today&&!(g.today.mine>=0)?1:0)+(g&&g.result&&g.result.mine&&!g.result.paid?1:0);[['.pl-n',l,`有 ${l} 張可以刮`],['.gs-n',k,`有 ${k} 件可以做`]].forEach(x=>document.querySelectorAll(x[0]).forEach(e=>{e.hidden=!x[1];e.textContent=x[1];e.setAttribute('aria-label',x[2])}))}
function paint(){
  if(!on)return;const act=document.activeElement,mark=act&&root.contains(act)&&act.dataset.p?`[data-p="${act.dataset.p}"]`+(act.dataset.k?`[data-k="${CSS.escape(act.dataset.k)}"]`:'')+(act.dataset.i2?`[data-i2="${act.dataset.i2}"]`:''):'',det=[...root.querySelectorAll('details[data-k]')].filter(d=>d.open).map(d=>d.dataset.k);
  let h='';const off=data&&!/^(day|guess|news)$/.test(view)&&!data.on[view];
  if(view==='news')h+=sec(newsHtml())||G_LOAD('正在看今天的賞況');
  else if(soon)h+='<p class="box">每日遊玩正在準備中，請晚點再來。</p>';
  else if(off)h+='<p class="box">這個項目目前沒有開放。</p>';
  else if(!data)h+=err?`<p class="av-err" role="alert">${esc(err)}</p><button class="av-btn" type="button" data-p="retry">重新讀取</button>`:G_LOAD({day:'正在拿刮刮卡',guess:'正在出題',top:'陀螺場開門中',pack:'正在拿卡冊',goods:'正在看有哪些商品',fish:'正在走到魚池',temple:'正在走進頑夜廟'}[view]);
  else h+=view==='top'?topHtml():view==='pack'?packHtml():view==='shelf'?shelfHtml():view==='goods'?goodsHtml():view==='fish'?fishHtml():view==='temple'?'<div id="tpBox"></div>':view==='guess'?sec(guessHtml())||'<p class="box">今天沒有題目，明天再來。</p>':`<div class="g-stack">${sec(scratchHtml())}${todoHtml()}</div>`;
  root.innerHTML=h;badge();
  if(view==='temple'&&data&&data.temple&&window.TEMPLE)TEMPLE.mount(root.querySelector('#tpBox'),{t:data.temple,send,why:()=>msg});
  art(root);sea();if(window.ROD)ROD.mount(root.querySelector('#rdBox'),{fish:()=>data&&data.fish,send:(ix,list)=>send('rod',{ix,list},()=>'',null,String(ix)),still});root.querySelectorAll('[data-p]').forEach(b=>{const p=b.dataset.p,k=b.dataset.k||b.dataset.i2||'';if(has(p,k))b.classList.add('is-fly')});
  det.forEach(k=>{const d=root.querySelector(`details[data-k="${k}"]`);if(d)d.open=true});foil();if(mark){const e=root.querySelector(mark);if(e)e.focus({preventScroll:true})}
}
/* 刮開銀漆：刮掉四成就自動全開 */
function foil(){
  const c=root.querySelector('.foil');if(!c||!reveal)return;const b=c.parentNode.getBoundingClientRect(),W=c.width=Math.max(200,Math.round(b.width)),H=c.height=Math.round(b.height)||100,g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle=reveal.gold?'#d9a520':'#9aa7bf';g.fillRect(0,0,W,H);g.fillStyle=reveal.gold?'#f1cd62':'#b9c4d8';for(let y=0;y<H;y+=16)for(let x=(y/16%2)*16;x<W;x+=32)g.fillRect(x,y,8,8);g.fillStyle='#1d2b4f';g.font='800 20px sans-serif';g.textAlign='center';g.fillText('用手指刮開',W/2,H/2+7);
  if(reveal.dots)reveal.dots.forEach(d=>rub(g,d));reveal.dots=reveal.dots||[];let down=false,last=null;
  const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]},move=e=>{if(!down)return;const p=at(e),d=[...(last||p),...p];last=p;reveal.dots.push(d);rub(g,d);snd('scratch')},up=()=>{if(!down)return;down=false;last=null;const a=g.getImageData(0,0,W,H).data;let n=0,t=0;for(let i=3;i<a.length;i+=64){t++;if(!a[i])n++}if(n/t>.4){reveal.open=true;snd(reveal.gold?'rare':'get');paint()}};
  c.addEventListener('pointerdown',e=>{down=true;c.setPointerCapture(e.pointerId);move(e)});c.addEventListener('pointermove',move);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
}
function rub(g,d){g.save();g.globalCompositeOperation='destination-out';g.lineWidth=38;g.lineCap='round';g.beginPath();g.moveTo(d[0],d[1]);g.lineTo(d[2]+.1,d[3]);g.stroke();g.restore()}

root.addEventListener('click',e=>{
  const b=e.target.closest('[data-p]');if(!b||b.disabled)return;const a=b.dataset.p,k=b.dataset.k,i=+b.dataset.i2;
  if(a!=='swap'&&a!=='redeem')swap='';
  if(a==='view'){location.hash={day:'today',top:'top'}[k]||k;return}
  if(a==='retry'){err='';paint();return load()}
  if(a==='scratch'||a==='gold'){const nx=a==='gold'?data.scratch.nextGold:data.scratch.next,mine=reveal=nx?{gold:a==='gold',text:nx.name,icon:nx.icon}:{wait:true,gold:a==='gold'};send(a,{},()=>'',d=>{if(a==='gold')d.scratch.gold.ready--;else{d.scratch.done=d.scratch.done||{text:'',wait:true};d.scratch.seven=(d.scratch.seven+1)%7}}).then(r=>{if(reveal!==mine)return;if(!r)reveal=null;else{Object.assign(mine,r);mine.wait=false}const p=root.querySelector('.pl-scratch .prize');if(r&&p&&!mine.open){const t=document.createElement('div');t.innerHTML=card({...mine,open:true},mine.gold);p.innerHTML=t.querySelector('.prize').innerHTML;art(p)}else paint()});paint();root.querySelector('.pl-scratch')?.scrollIntoView({block:'center',behavior:still?'auto':'smooth'});return}
  if(a==='open'){snd(reveal.gold?'rare':'get');reveal.open=true;return paint()}
  if(a==='hide'){reveal=null;return paint()}
  if(a==='guess')return void send('guess',{day:data.guess.today.day,choice:i},()=>`已經送出，${clock(data.guess.hour)}公布。`,d=>{d.guess.today.mine=i});
  if(a==='answer')return void send('answer',{day:b.dataset.day},null,d=>{d.guess.result.paid=true});
  if(a==='fv'){fv=k;return paint()}
  if(a==='fday')return void send('fday',{i:k==='a'?'a':+k,day:data.day},null,d=>{const Y=d.fish.today;if(k==='a')Y.done=true;else{Y.list[+k].got=true;d.fish.shell+=Y.list[+k].shell}},k);
  if(a==='fweek')return void send('fweek',{},null,d=>{d.fish.big.last=null});
  if(a==='tv'){tv=k;look1='';fight=null;paint();const y=root.getBoundingClientRect().top+scrollY-90;if(scrollY>y)scrollTo(0,y);return}
  if(a==='slot'){slot=k;pmax=24;look1='';pq='';ptype='';return paint()}
  if(a==='own'){pown=k==='no'?'no':'';pmax=24;look1='';return paint()}
  if(a==='auto'){const e=bestEq(),dk=deck().slice();if(!e)return;if(pow(e).sum<=pow(dk[di]).sum){msg='現在已經是最強的組合。';bad=false;return toast()}dk[di]=e;snd('clack');msg=`總和 ${pow(e).sum}，換好了。`;bad=false;toast();return void send('equip',data.top.deck?{deck:dk.map(x=>x.slice()),eq:dk[0]}:{eq:dk[0]},()=>'',d=>swapIn(d,dk))}
  if(a==='pmore'){pmax+=24;return paint()}
  if(a==='wayend'){look1='';return paint()}
  if(a==='make'||a==='pick'){const p=data.top.parts.find(x=>x.id===k);if(!p)return;return void send(a,{id:k},null,d=>{const t=d.top,q=t.parts.find(x=>x.id===k);if(a==='pick')t.pick--;else{t.makeLeft--;(cost(q,t)||[]).forEach(([id,n])=>{if(t.mat&&t.mat[id])t.mat[id][1]=Math.max(0,t.mat[id][1]-n)})}q.own=true},k)}
  if(a==='feat')return void send('feat',{id:k},null,d=>{const x=d.top.feats.find(y=>y.id===k),q=d.top.parts.find(y=>y.id===x.part);x.state='claimed';if(q)q.own=true},k);
  if(a==='equip'){const p=data.top.parts.find(x=>x.id===k);if(!p)return;if(!p.own){look1=look1===k?'':k;paint();root.querySelector('#plWay')?.scrollIntoView({block:'center',behavior:still?'auto':'smooth'});return}const dk=putIn(deck(),di,k);if(typeof dk==='string'){msg=dk;bad=true;return toast()}if(dk.join('|')===deck().join('|'))return;if(dk.from>=0&&swapAsk!==di+k){return askSwap(p,dk)}swapAsk='';snd('clack');if(dk.from>=0){msg=`和第 ${dk.from+1} 顆交換好了。`;bad=false;toast()}return void send('equip',data.top.deck?{deck:dk.map(e=>e.slice()),eq:dk[0]}:{eq:dk[0]},()=>'',d=>swapIn(d,dk))}
  if(a==='deck'){di=i;look1='';tv='build';return paint()}
  if(a==='order'){const n=di+i,dk=deck().slice();if(n<0||n>=dk.length)return;[dk[di],dk[n]]=[dk[n],dk[di]];di=n;snd('clack');return void send('equip',{deck:dk.map(e=>e.slice()),eq:dk[0]},()=>'',d=>swapIn(d,dk))}
  if(a==='battle'){const f=data.top.foes[i];return duel('battle',{foe:i,no:(data.top.max||3)-data.top.left},{name:f.name,eqs:f.eqs||[f.eq]})}
  if(a==='boss')return duel('boss',{},{name:data.top.boss.name,eqs:data.top.boss.eqs,boss:true});
  if(a==='bosstier')return void send('bosstier',{at:i},null,d=>{d.top.boss.tiers.find(x=>x.at===i).state='claimed'},String(i));
  if((a==='pack'||a==='special')&&window.PX_PACK){const nx=a==='pack'?data.pack.next:data.pack.nextSpecial,p=PX_PACK.open({special:a==='special',pic:(id,c)=>PX_THUMB(id,c),end:()=>paint()});if(nx){p.cards(nx);return void send(a,{},()=>'',d=>{if(a==='pack')d.pack.done=true;else d.pack.special--;d.pack.next=d.pack.nextSpecial=null}).then(r=>{if(!r)p.fail()})}return void send(a,{},()=>'',d=>{if(a==='pack')d.pack.done=true;else d.pack.special--}).then(r=>{if(r)p.cards(r.cards);else p.fail()})}
  if(a==='pack'||a==='special'){snd('pack');const mine=opened=[null,null,null];mine.want=new Set();send(a,{},()=>'',d=>{if(a==='pack')d.pack.done=true;else d.pack.special--}).then(r=>{if(opened!==mine)return;if(!r)opened=null;else r.cards.forEach((c,n)=>mine[n]={...c,open:mine.want.has(n)});paint()});paint();return}
  if(a==='flip'||a==='flipall'){const w=(a==='flip'?[i]:[0,1,2]).map(n=>opened[n]).filter(x=>x&&!x.open);snd(w.some(x=>x.rare==='SR')?'rare':'flip');(a==='flip'?[i]:[0,1,2]).forEach(n=>{if(opened[n])opened[n].open=true;else{opened.want.add(n);b.classList.add('is-fly')}});if(opened.some(Boolean))paint();return}
  if(a==='jump'){root.querySelector(k==='scratch'?'[data-p=scratch],.pl-scratch,.pl-seven':'.pl-quiz')?.scrollIntoView({block:'center',behavior:still?'auto':'smooth'});return}
  if(a==='packend'){opened=null;return paint()}
  if(a==='swap'){if(swap!==k){swap=k;return paint()}swap='';return void send('swap',{card:k},()=>'換到「'+b.dataset.n2+'」。',d=>{d.pack.dup-=d.pack.per;d.pack.pages.forEach(p=>p.cards.forEach(c=>{if(c.id===k)c.n=1}))},k)}
  if(a==='target')return void send('target',{id:k},()=>'開始收集這件商品。',d=>{d.goods.target=k;const x=d.goods.items.find(y=>y.id===k);x.have+=d.goods.wait;d.goods.wait=0});
  if(a==='redeem'){if(swap!==k){swap=k;return paint()}swap='';const it=data.goods.items.find(x=>x.id===k),im=root.querySelector(`[data-p="redeem"][data-k="${CSS.escape(k)}"]`)?.closest('li')?.querySelector('canvas'),show=PX_SHOW.open({kind:'gift',title:'兌換中',icon:im||PX_SHOW_PIC(c=>PX_BOX(it?it.cat:'公仔',c)),lines:['正在確認碎片…','幫你保留商品…']});
    return void send('redeem',{id:k},()=>'').then(r=>r?show.ok({title:'兌換成功！',text:r.text+'。到店裡報手機號碼就能領。'}):show.fail())}
  if(a==='melt')return void send('melt',{id:k});
  if(a==='page')return void send('page',{page:i},null,d=>{d.pack.pages[i].state='claimed'},String(i));
  if(a==='net'){const f=data.fish,go=d=>{d.fish.cast=true;d.fish.ready=srv()+d.fish.minutes*6e4};
    if(!f.cast){snd('cast');return void send('net',{},()=>`撒網了，${span(f.minutes)}後回來收。`,go)}
    const land=l=>{snd('splash');l.forEach((x,i)=>setTimeout(()=>snd(x.chest?'chest':'fish'+x.rare),(still?0:i*140)+80));haul={catches:l};if(window.POND)POND.got(l.filter(x=>!x.chest).sort((a,b)=>b.rare-a.rare||b.cm-a.cm)[0]);wasFull=null};if(f.haul){land(f.haul);void send('net',{},()=>'',go).then(r=>{if(r&&r.catches&&JSON.stringify(r.catches.map(x=>x.id||x.name))!==JSON.stringify(f.haul.map(x=>x.id||x.name))){haul={catches:r.catches};paint()}});paint();return void root.querySelector('#fsHaul')?.scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})}
    const mine=haul={wait:true},t0=Date.now(),hush=window.SFX?SFX.loop('reel',210):()=>{};void send('net',{},()=>'',null).then(async r=>{if(haul!==mine)return hush();if(r&&r.catches){hush();snd('splash');r.catches.forEach((x,i)=>setTimeout(()=>snd(x.chest?'chest':'fish'+x.rare),(still?0:i*280)+180));haul={catches:r.catches};if(window.POND)POND.got(r.catches.filter(x=>!x.chest).sort((a,b)=>b.rare-a.rare||b.cm-a.cm)[0])}else{hush();haul=null}wasFull=netFull();paint();root.querySelector('#fsHaul')?.scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})});return paint()}
  if(a==='haulend'){haul=null;return paint()}
  if(a==='shell'){const x=data.fish.shop.find(y=>y.key===k);return void send('shell',{key:k,price:x.price},null,d=>{d.fish.shell-=x.price;d.fish.shop.find(y=>y.key===k).left--},k)}
  if(a==='book')return void send('book',{at:i},null,d=>{d.fish.book.find(x=>x.at===i).state='claimed'},String(i));
  if(a==='share')return void send('share',{on:!shelf.share},()=>shelf.share?'已經開放參觀。':'已經關閉參觀。');
  if(a==='shelf')return void send('shelf',{at:i},null,null,String(i));
  if(/^(weekpart|limited|rank)$/.test(a))send(a,{},null,d=>{const t=d.top;if(a==='rank')t.last=null;else{const id=a==='limited'?'c.comet':t.part.id;t.parts.find(p=>p.id===id).own=true;if(a==='limited')t.limited=null;else t.part.own=true}});
});
root.addEventListener('change',e=>{const v=e.target.value;if(e.target.id==='plType')ptype=v;else return;const id=e.target.id;pmax=24;paint();root.querySelector('#'+id)?.focus({preventScroll:true})});
let qT=0;root.addEventListener('input',e=>{if(e.target.id!=='plQ')return;pq=e.target.value;if(e.isComposing)return;clearTimeout(qT);qT=setTimeout(()=>{pmax=24;const i=root.querySelector('#plQ');if(!i)return;const at=i.selectionStart,f=document.activeElement===i;paint();const n=root.querySelector('#plQ');if(f&&n){n.focus({preventScroll:true});try{n.setSelectionRange(at,at)}catch(x){}}},350)});
root.addEventListener('compositionend',e=>{if(e.target.id==='plQ')e.target.dispatchEvent(new Event('input',{bubbles:true}))});
window.addEventListener('wanye:box',()=>{if(on)paint()});
window.addEventListener('wanye:play',e=>{
  on=e.detail||'';if(!on)return;const v=on==='today'?'day':on;if(v!==view){view=v;fight=null;opened=null;swap='';if(haul&&!haul.wait)haul=null}
  const tk=token();if(openBy!==tk){openBy=tk;base=null;shelf=null;haul=null;wasFull=null;ops.length=0;try{const c=JSON.parse(localStorage.getItem(KEEP)||'null'),day=new Date(Date.now()+288e5).toISOString().slice(0,10);if(c&&c.token===tk&&c.d&&c.d.day===day)base=c.d}catch(x){}build();load()}
  if(view==='top'&&window.PX_BATTLE&&PX_BATTLE.art)PX_BATTLE.art();
  paint();loadNews();if(view==='shelf'&&!shelf&&!soon)loadShelf();if(!data&&!loading&&!soon)load();
});
/* 遊戲世界的碼頭用 */
window.PLAY_API={ready:()=>!!(data&&data.fish&&data.fish.rod),load(){const tk=token();if(openBy!==tk){openBy=tk;base=null;try{const c=JSON.parse(localStorage.getItem(KEEP)||'null'),day=new Date(Date.now()+288e5).toISOString().slice(0,10);if(c&&c.token===tk&&c.d&&c.d.day===day)base=c.d}catch(x){}build()}if(!loading)load()},rod:()=>({fish:()=>data&&data.fish,send:(ix,list)=>send('rod',{ix,list},()=>'',null,String(ix)),still})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on&&data&&!ops.length&&!(reveal&&!reveal.open)&&!(window.PX_BATTLE&&PX_BATTLE.busy())){const d=new Date(Date.now()+288e5),now=d.toISOString().slice(0,10);if(now!==data.day||data.guess&&data.guess.today&&d.getUTCHours()>=data.guess.hour)load()}});
})();
