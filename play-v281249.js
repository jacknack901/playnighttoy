/* 頑夜 TOY｜每日遊玩：刮刮樂、猜商品、今日賞況、陀螺、卡片、展示櫃 v28.12.49
 * 結果都由後端決定，這裡只負責畫。賞況和新品讀每小時更新的靜態檔，沒有部署後端也看得到。 */
(function(){
'use strict';
const root=document.getElementById('avPlay');if(!root)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=v=>Math.round(Number(v||0)).toLocaleString('zh-TW'),img=u=>/^https:\/\//.test(u||'')?esc(String(u).replace(/sz=w\d+/,'sz=w400')):'';
const token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MISSING=/不支援的公開 API|此 API 不允許|is not defined/,DEAD=/失效|重新登入|停用|裝置|重新輸入/,TYPE={atk:'攻擊型',def:'防禦型',sta:'持久型',even:'平衡型'},SLOT=[['c','上蓋'],['a','輔助刃'],['r','固鎖'],['t','軸心']],KEY='wanye:play';
let on=false,data=null,shelf=null,news=null,view='day',err='',soon=false,busy='',msg='',bad=false,seq=0,slot='all',fight=null,opened=null,reveal=null,swap='',loading=false,openBy='';
const rid=()=>'DP-'+Date.now()+'-'+Math.random().toString(36).slice(2);const pending={};
const toast=()=>{const e=document.getElementById('avToast');if(!e||!msg)return;e.textContent=msg;e.className='av-toast'+(bad?' bad':'');e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,bad?6000:3200)};

async function load(){
  if(loading||!token())return;loading=true;const tk=token(),my=++seq;
  try{const d=await WANYE_RPC.write('getDailyPlayV281249',[tk,device()],45000);if(my===seq&&tk===token()){data=d;err='';soon=false}}
  catch(e){if(MISSING.test(e.message||''))soon=true;else err=e.message||'讀取失敗，請再試一次。';if(DEAD.test(e.message||''))window.dispatchEvent(new Event('wanye:expired'))}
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
/* 同一個動作失敗後再按，用同一個編號，後端才認得是重送 */
async function send(action,x={},done){
  if(busy)return null;busy=action;msg='';paint();const tk=token(),k=action+JSON.stringify({...x,power:0});pending[k]=pending[k]||rid();let r=null;
  try{const d=await WANYE_RPC.write('playDailyV281249',[tk,device(),{...x,action,requestId:pending[k]}],60000);if(tk!==token())return null;delete pending[k];++seq;r=d.result;if(d.shelf)shelf=d.shelf;else data=d;bad=false;msg=done?done(r):r.text?'得到 '+r.text:'';try{localStorage.setItem(KEY,JSON.stringify({day:d.day}))}catch(e){}}
  catch(e){msg=e.message||'沒有成功，請再試一次。';bad=true;if(!/逾時|連線|network|fetch|timeout/i.test(msg))delete pending[k];if(DEAD.test(msg))window.dispatchEvent(new Event('wanye:expired'));else if(/換過|換了|重新整理|已經/.test(msg))load()}
  busy='';paint();toast();if(r&&r.text)window.dispatchEvent(new Event('wanye:tasks-changed'));return r;
}

/* ---- 今天 ---- */
const odds=l=>`<ul class="pl-odds">${l.map(x=>`<li><canvas data-i="${esc(x.icon)}" aria-hidden="true"></canvas>${esc(x.name)}<b>${x.chance}%</b></li>`).join('')}</ul>`;
function card(r,gold){return `<div class="pl-scratch${gold?' gold':''}"><div class="prize" role="status">${r.part?`<canvas data-part="${esc(r.part)}" aria-hidden="true"></canvas>`:r.icon?`<canvas data-i="${esc(r.icon)}" aria-hidden="true"></canvas>`:''}<span>${esc(r.text)}</span></div>${r.open?'':'<canvas class="foil" aria-hidden="true"></canvas>'}</div>`}
function scratchHtml(){
  const s=data.scratch;if(!s)return '';const g=s.gold,f=s.done;let h='<h2>每日刮刮樂</h2>';
  if(reveal)h+=card(reveal,reveal.gold)+(reveal.open?`<p style="margin-top:8px"><b>獎品已經放進背包。</b>${reveal.seven?'第 7 天加送抽獎券碎片 5 個。':''}</p><button class="av-btn" type="button" data-p="hide" style="margin-top:8px">收起來</button>`:`<button class="av-btn" type="button" data-p="open" style="margin-top:8px">直接打開</button>`);
  else if(f)h+=`<p><b>今天刮到：${esc(f.text)}</b></p><p class="note">明天 0 點會有新的一張。</p>`;
  else h+=`<div class="row"><button class="av-btn go" type="button" data-p="scratch"${busy?' disabled':''}>${busy==='scratch'?'拿卡中…':'拿今天的免費卡'}</button><span class="note">今天沒刮就會過期。</span></div>`;
  h+=`<div class="pl-seven" role="img" aria-label="已經刮了 ${s.seven} 天，滿 7 天加送">${[1,2,3,4,5,6,7].map(i=>`<i class="${i<=s.seven?'on':''}"></i>`).join('')}</div><p class="note">每刮 7 天，加送抽獎券碎片 5 個。不用連續。</p>`;
  h+=`<h3>金卡 ${num(g.ready)} 張</h3><p class="note">同一天在店裡消費滿 ${num(s.goldMin)} 元送 1 張${s.wed?'，週三送 2 張':''}。結帳要報會員，過 ${data.hold} 天退貨期可以刮。${g.wait?`還有 ${num(g.wait)} 張在退貨期內。`:''}</p>${g.ready&&!(reveal&&!reveal.open)?`<button class="av-btn go" type="button" data-p="gold"${busy?' disabled':''} style="margin-top:8px">刮 1 張金卡</button>`:''}
<details data-k="odds"><summary>看機率</summary><h3>免費卡</h3>${odds(s.odds)}<h3>金卡</h3>${odds(s.goldOdds)}<p class="note">零件都有了會改送星砂。優惠券額滿時，改送抽獎券 1 張。</p></details>`;
  return h;
}
function guessHtml(){
  const g=data.guess;if(!g)return '';const t=g.today,r=g.result;let h='<h2>猜今天的商品</h2>';
  if(r)h+=`<div class="pl-quiz"><div class="img"><img src="${img(r.image)}" alt="" referrerpolicy="no-referrer"></div><div><p class="note">${r.day===data.day?'今天':'昨天'}的答案</p><p><b>${esc(r.name)}</b></p><p>NT$ ${num(r.price)}</p>${r.mine?`<p style="margin:8px 0">${r.right?'<b>你猜對了！</b>':'你猜的是：'+esc(r.mine)}</p>`:''}<div class="row">${r.mine&&!r.paid?`<button class="av-btn go" type="button" data-p="answer" data-day="${esc(r.day)}"${busy?' disabled':''}>${r.right?'領取齒輪':'領取安慰獎'}</button>`:''}<a class="av-btn" href="./shop.html?q=${encodeURIComponent(r.name)}">看這件商品</a></div></div></div>`;
  if(t)h+=`${r?'<h3>今天的題目</h3>':''}<div class="pl-quiz"><div class="img"><img class="blur" src="${img(t.image)}" alt="模糊的商品照片" referrerpolicy="no-referrer"></div><div><p style="margin-bottom:8px">這是哪一件${esc(t.cat)}？晚上 ${g.hour-12} 點公布。</p><ul>${t.choices.map((c,i)=>`<li><button type="button" data-p="guess" data-i2="${i}" aria-pressed="${t.mine===i}"${t.mine>=0||busy?' disabled':''}>${esc(c)}</button></li>`).join('')}</ul><p class="note">${t.mine>=0?'已經送出，晚上回來看答案。':'只能猜一次。猜錯也有安慰獎。'}</p></div></div>`;
  return t||r?h:'';
}
function newsHtml(){
  const n=news;if(!n||!n.kuji)return '';const item=(u,i,name,sub)=>`<a href="${u}">${img(i)?`<img src="${img(i)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}<div style="min-width:0"><span>${esc(name)}</span><small>${sub}</small></div></a>`;let h='<h2>今日賞況</h2>';
  if(n.kuji.length)h+=`<h3>大賞還在的一番賞</h3><div class="pl-news">${n.kuji.map(x=>item('./kuji.html?id='+encodeURIComponent(x.id),x.imageUrl,x.name,`剩 ${num(x.remainingDraws)} 抽，大賞剩 ${num(x.majorRemaining)} 個`)).join('')}</div><p style="margin-top:8px"><a href="./kuji.html">看全部 ${num(n.total)} 套</a></p>`;
  if(n.fresh.length)h+=`<h3>${esc(n.day.slice(5).replace('-','/'))} 新上架 ${num(n.fresh.length)} 件</h3><div class="pl-news">${n.fresh.slice(0,6).map(x=>item('./shop.html?q='+encodeURIComponent(x.name),x.imageUrl,x.name,'NT$ '+num(x.price))).join('')}</div>`;
  if(n.closing.length)h+=`<h3>快要結單</h3><div class="pl-news">${n.closing.map(x=>item('./shop.html?q='+encodeURIComponent(x.name),x.imageUrl,x.name,`NT$ ${num(x.price)}，${esc(String(x.closeDate).slice(5).replace('-','/'))} 結單`)).join('')}</div>`;
  return h+'<p class="note" style="margin-top:8px">賞況大約每小時更新，實際以店內為準。</p>';
}

/* ---- 陀螺 ---- */
const stat=p=>`<div class="pl-stat">${[['攻擊',p.atk],['防禦',p.def],['持久',p.sta],['鎖固',p.lock]].map(([n,v])=>`<span>${n}</span><i><u style="width:${Math.min(100,v/16*100)}%"></u></i><b>${v}</b>`).join('')}</div>`;
function topHtml(){
  const t=data.top;if(!t)return '<p>陀螺目前沒有開放。</p>';const by=id=>t.parts.find(p=>p.id===id),mine=t.parts.filter(p=>p.own),parts=slot==='all'?mine:t.parts.filter(p=>p.id[0]===slot),w=t.week,B=t.boss;let h='';
  if(fight)h+=`<div class="box" role="status"><b>${fight.win?'你贏了！':'這場輸了。'} ${fight.score.join('：')}</b><p>${fight.point?`積分 +${fight.point}。`:''}${fight.damage!==undefined?`對 Boss 累積 +${fight.damage} 分。`:''}得到 ${esc(fight.text)}。</p><p class="note">${rounds(fight)}</p></div>`;
  {
    if(t.last)h+=`<div class="box" style="background:#fff4cf"><b>上週第 ${t.last.rank} 名，${num(t.last.score)} 分</b><p>獎勵：${esc(t.last.rewards.map(r=>r.name).join('、'))}</p><button class="av-btn go" type="button" data-p="rank"${busy?' disabled':''} style="margin-top:8px">領取</button></div>`;
    if(B)h+=`<div class="pl-boss"><div><h2>Boss：${esc(B.name)}</h2><p class="note">三顆陀螺輪流上場，配置參照 2026 世界冠軍的三顆：持久、攻擊、攻擊。每天可以挑戰一次。很強，大約 95% 的人會輸。</p></div><div class="tri">${B.eqs.map(e=>`<canvas data-top="${esc(e.join())}" aria-hidden="true"></canvas>`).join('')}</div><div class="row">${B.done?'<b>今天挑戰過了，明天再來。</b>':`<button class="av-btn go" type="button" data-p="boss"${busy?' disabled':''}>挑戰 Boss</button><span>你的勝率約 ${B.chance}%</span>`}</div><p>打贏送${esc(B.win.map(r=>r.name).join('、'))}${B.goods&&B.goods[0]?`，再加 ${B.goods[0]} 個實體商品碎片`:''}。輸了也會累積你拿到的分數。</p><div><p><b>本週累積 ${num(B.damage)} 分</b></p><div class="bar"><i style="width:${Math.min(100,B.damage/B.tiers[B.tiers.length-1].at*100)}%"></i></div><ul>${B.tiers.map(x=>`<li><span>${x.at} 分：${esc(x.rewards.map(r=>r.name).join('、'))}</span>${x.state==='ready'?`<button class="av-btn go" type="button" data-p="bosstier" data-i2="${x.at}"${busy?' disabled':''}>領取</button>`:`<span class="note">${x.state==='claimed'?'已領取':'還沒達成'}</span>`}</li>`).join('')}</ul></div></div>`;
    h+=`<h2>選對手，今天還有 ${t.left} 場</h2><p class="note">先拿 4 分的贏。停轉 1 分，出場和解體 2 分，極限 3 分。攻擊剋持久，持久剋防禦，防禦剋攻擊。</p>${t.left?`<ul class="pl-foes" style="margin-top:10px">${t.foes.map((f,i)=>`<li><canvas data-top="${esc(f.eq.join())}" aria-hidden="true"></canvas><div><b>${esc(f.name)}</b><span class="note">${f.real?'其他玩家，':''}${TYPE[f.power.type]}<br>勝率約 ${f.chance}%</span></div><button class="av-btn go" type="button" data-p="battle" data-i2="${i}"${busy?' disabled':''}>發射，贏了 +${f.point} 分</button></li>`).join('')}</ul>`:'<p style="margin-top:8px">今天打完了，明天會有新的對手。</p>'}`;
  }
  h+=`<h2>組你的陀螺</h2><div class="box pl-mine"><canvas data-top="${esc(t.eq.join())}" aria-hidden="true"></canvas><div><b>${TYPE[t.power.type]}</b><p class="note">${t.eq.map(id=>esc(by(id).name)).join('、')}</p>${stat(t.power)}</div></div><div class="pl-nav" role="group" aria-label="零件位置" style="margin:12px 0"><button type="button" data-p="slot" data-k="all" aria-pressed="${slot==='all'}">我的零件 ${mine.length} / ${t.parts.length}</button>${SLOT.map(([k,n])=>`<button type="button" data-p="slot" data-k="${k}" aria-pressed="${slot===k}">${n}</button>`).join('')}</div>
<div class="pl-parts">${parts.map(p=>`<button type="button" data-p="equip" data-k="${esc(p.id)}" aria-pressed="${t.eq.includes(p.id)}"${!p.own||busy?' disabled':''}><canvas data-part="${esc(p.id)}" aria-hidden="true"></canvas><b>${esc(p.name)}</b><small>攻${p.atk} 防${p.def} 持${p.sta} 鎖${p.lock}</small><small>${p.own?(t.eq.includes(p.id)?'使用中':slot==='all'?SLOT.find(x=>x[0]===p.id[0])[1]:''):p.limited?'買陀螺限定':'還沒有'}</small></button>`).join('')}</div>
<p class="note" style="margin-top:8px">上蓋決定怎麼撞，輔助刃補強，固鎖讓零件不容易解體，軸心決定怎麼跑。新零件從刮刮樂和每週挑戰拿。</p>
<h2>本週挑戰</h2><div class="box row"><canvas data-part="${esc(t.part.id)}" style="width:72px" aria-hidden="true"></canvas><div style="flex:1;min-width:180px"><b>${esc(t.part.name)}</b><p class="note">這週打贏 ${t.part.need} 場就送，已經贏 ${num(w.wins)} 場。下週一換新的零件。</p></div>${t.part.own?'<span>已經有了</span>':`<button class="av-btn go" type="button" data-p="weekpart"${w.wins<t.part.need||busy?' disabled':''}>領取</button>`}</div>
${t.limited?`<div class="box row" style="margin-top:10px"><canvas data-part="c.comet" style="width:72px" aria-hidden="true"></canvas><div style="flex:1;min-width:180px"><b>彗星上蓋</b><p class="note">在店裡買陀螺並報會員，過 ${data.hold} 天退貨期就能領。</p></div><button class="av-btn go" type="button" data-p="limited"${t.limited!=='ready'||busy?' disabled':''}>領取</button></div>`:''}
<h2>本週排名</h2>${w.board.length?`<ol class="pl-board" style="padding:0;list-style:none">${w.board.map((x,i)=>`<li class="${x.me?'me':''}"><span>${i+1}</span>${esc(x.name)}${x.me?'（你）':''}<b>${num(x.score)} 分</b></li>`).join('')}</ol>`:'<p>這週還沒有人上榜，打一場就有分數。</p>'}<p class="note">${w.rank?`你目前第 ${w.rank} 名。`:''}週日結算，打滿 5 場就有獎勵。第 1 名：碎片 20 個和月光石 1 個。</p>`;
  return h;
}
const rounds=r=>r.rounds.map((x,i)=>`第 ${i+1} 局${x.me?'你':'對手'}${esc(x.how)} ${x.point} 分`).join('、');
const look=()=>{try{const c=JSON.parse(localStorage.getItem('wanye:avatar')||'null');return c&&c.token===token()&&c.data&&c.data.look||null}catch(e){return null}};
/* 發射 → 後端算勝負 → 演出來。畫面關掉也沒關係，結果已經記好 */
function duel(action,x,foe){
  fight=null;const go=async power=>{const r=await send(action,{...x,power},()=>'');if(r)fight=r;return r};
  if(still||!window.PX_BATTLE)return void go(50).then(r=>{if(r){paint();root.querySelector('.box[role=status]')?.scrollIntoView({block:'center'})}});
  PX_BATTLE.open({me:{name:'你',eq:data.top.eq.slice(),look:look()},foe,fire:go,error:()=>msg,summary:r=>`<b>${r.win?'你贏了！':'這場輸了。'}</b> ${r.point?`積分 +${r.point}。`:''}${r.damage!==undefined?`對 Boss 累積 +${r.damage} 分。`:''}得到 ${esc(r.text)}。<small>${rounds(r)}</small>`});
}

/* ---- 卡片、展示櫃 ---- */
const cd=(c,cls='')=>`<div class="pl-card ${c.rare} ${cls}"><canvas data-i="${esc(c.id)}" aria-hidden="true"></canvas><b>${esc(c.name)}</b><small>${c.fresh?'新的！':c.rare||''}</small></div>`;
function packHtml(){
  const p=data.pack;if(!p)return '<p>卡包目前沒有開放。</p>';const can=p.dup>=p.per;
  return `${opened?`<h2>開出來的卡片</h2><div class="pl-cards" role="status" style="max-width:360px">${opened.map(c=>cd(c)).join('')}</div><button class="av-btn" type="button" data-p="packend" style="margin-top:8px">收進卡冊</button>`:`<h2>今天的卡包</h2>${p.done?'<p>今天開過了，明天再來開 3 張。</p>':`<div class="row"><button class="av-btn go" type="button" data-p="pack"${busy?' disabled':''}>${busy==='pack'?'開啟中…':'免費開 3 張'}</button><span class="note">每張 N 76%、R 20%、SR 4%</span></div>`}`}
<h3>特別卡包 ${num(p.special)} 包</h3><p class="note">在店裡買卡牌滿 100 元送 1 包，保證有 1 張 SR。${p.wait?`還有 ${num(p.wait)} 包在退貨期內。`:''}</p>${p.special&&!opened?`<button class="av-btn go" type="button" data-p="special"${busy?' disabled':''} style="margin-top:8px">開 1 包</button>`:''}
<h2>卡冊</h2><p class="note">集滿一頁送${esc(p.reward.map(r=>r.name).join('和'))}。你有 ${num(p.dup)} 張重複的，${p.per} 張可以換 1 張指定的${can?'，請點一張還沒有的卡片。':'。'}</p>
${p.pages.map((g,i)=>`<div class="row" style="margin:16px 0 8px"><h3 style="margin:0">第 ${i+1} 頁，${g.cards.filter(c=>c.n).length} / 9</h3>${g.state==='ready'?`<button class="av-btn go" type="button" data-p="page" data-i2="${i}"${busy?' disabled':''}>領取整頁獎勵</button>`:g.state==='claimed'?'<span class="note">已領取</span>':''}</div><div class="pl-cards">${g.cards.map(c=>c.n?`<div class="pl-card ${c.rare}"><canvas data-i="${esc(c.id)}" aria-hidden="true"></canvas><b>${esc(c.name)}</b><small>${c.rare}${c.n>1?' ×'+c.n:''}</small></div>`:can?`<button type="button" class="pl-card no" data-p="swap" data-k="${esc(c.id)}" data-n2="${esc(c.name)}"${busy?' disabled':''}><canvas data-i="${esc(c.id)}" aria-hidden="true"></canvas><b>${swap===c.id?'再按一次換':'換這張'}</b><small>${c.rare}</small></button>`:`<div class="pl-card no"><canvas data-i="${esc(c.id)}" aria-hidden="true"></canvas><b>？？？</b><small>${c.rare}</small></div>`).join('')}</div>`).join('')}`;
}
const things=l=>`<ul class="pl-shelf">${l.map(x=>`<li>${img(x.img)?`<img src="${img(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<canvas data-box="${esc(x.cat)}" aria-hidden="true"></canvas>`}<span>${esc(x.name)}${x.qty>1?' ×'+x.qty:''}</span></li>`).join('')}</ul>`;
function shelfHtml(){
  const s=shelf;if(!s)return err?`<p>${esc(err)}</p>`:'<p role="status">讀取中…</p>';
  return `<h2>我的展示櫃，${num(s.items.length)} 款</h2><p class="note">在店裡結帳時報會員，買的公仔、盲盒、一番賞和卡牌會自動擺進來。</p>${s.items.length?`<div style="margin-top:10px">${things(s.items)}</div>`:'<div class="box" style="margin-top:10px"><b>櫃子還是空的</b><p>下次結帳時，記得跟店員說手機號碼。</p></div>'}
<ul class="pl-odds" style="margin-top:10px">${s.tiers.map(t=>`<li>滿 ${t.at} 款：${esc(t.rewards.map(r=>r.name).join('、'))}<b>${t.state==='ready'?`<button class="av-btn go" type="button" data-p="shelf" data-i2="${t.at}"${busy?' disabled':''}>領取</button>`:t.state==='claimed'?'已領取':'還沒達成'}</b></li>`).join('')}</ul>
<h3>讓別人參觀</h3><p class="note">打開後，其他會員看得到櫃子裡的商品名稱和你遮住的姓名，例如「陳＊夜」。看不到價格和日期。可以隨時關掉。</p><button class="av-btn${s.share?'':' go'}" type="button" data-p="share"${busy?' disabled':''} style="margin-top:8px">${s.share?'關閉參觀':'開放參觀'}</button>
<h2>逛逛別人的櫃子</h2>${s.others.length?s.others.map(o=>`<h3>${esc(o.name)}，${num(o.items.length)} 款</h3>${things(o.items)}`).join(''):'<p>還沒有人開放參觀。</p>'}`;
}

/* ---- 實體商品碎片 ---- */
const photo=x=>img(x.img)?`<img src="${img(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<canvas data-box="${esc(x.cat)}" aria-hidden="true"></canvas>`;
function stripHtml(){
  const g=data.goods;if(!g||!g.items.some(x=>x.open))return '';const x=g.items.find(i=>i.id===g.target);
  return `<div class="box row pl-goal">${x?photo(x):''}<div style="flex:1;min-width:180px">${x?`<b>${esc(x.name)}</b><p>${num(x.have)} / ${num(x.need)} 個碎片</p><div class="bar"><i style="width:${Math.min(100,x.have/x.need*100)}%"></i></div>`:'<b>選一件想要的真商品</b><p class="note">集滿碎片，到店裡拿走。</p>'}<p class="note">${g.done?'今天的碎片拿到了，明天再來。':`再玩 ${g.todo} 項，拿今天的 1 個碎片。`}</p></div><button class="av-btn${x?'':' go'}" type="button" data-p="view" data-k="goods">${x?'看商品':'去選'}</button></div>`;
}
function goodsHtml(){
  const g=data.goods;if(!g)return '<p>兌換目前沒有開放。</p>';
  return `<h2>集碎片，換真的商品</h2><p class="note">這些商品店裡都有，已經幫大家保留。集滿就能兌換，到店裡領取。每人每件限換 1 份。</p>
<div class="box" style="margin:10px 0"><b>怎麼拿碎片（固定給，不靠運氣）</b><ul class="pl-odds"><li>玩完當天的刮刮樂、3 場陀螺和卡包<b>${g.done?'今天拿到了':'1 個'}</b></li><li>刮 1 張金卡（店裡消費送）<b>3 個</b></li>${data.top&&data.top.boss&&data.top.boss.goods?`<li>打贏 Boss<b>${data.top.boss.goods[0]} 個</b></li><li>本週對 Boss 累積 ${data.top.boss.tiers[2].at} 分<b>${data.top.boss.goods[1]} 個</b></li>`:''}</ul>${g.wait?`<p><b>你有 ${num(g.wait)} 個碎片還沒放。</b>選一件商品就會放進去。</p>`:''}</div>
${g.items.length?`<ul class="pl-goods">${g.items.map(x=>`<li class="${x.id===g.target?'on':''}">${photo(x)}<div><b>${esc(x.name)}</b><p class="note">市價 NT$ ${num(x.price)}${x.open?`，剩 ${num(x.left)} 份，${esc(x.end.slice(5).replace('-','/'))} 截止`:'，已結束'}</p><p>${num(x.have)} / ${num(x.need)} 個碎片</p><div class="bar"><i style="width:${Math.min(100,x.have/x.need*100)}%"></i></div><div class="row" style="margin-top:8px">${x.open&&!x.got?(x.have>=x.need?`<button class="av-btn go" type="button" data-p="redeem" data-k="${esc(x.id)}"${busy?' disabled':''}>${swap===x.id?'確定兌換 1 份':'兌換'}</button>`:x.id===g.target?'<span>正在收集這件</span>':`<button class="av-btn go" type="button" data-p="target" data-k="${esc(x.id)}"${busy?' disabled':''}>收集這件</button>`):`${x.got?'<span>你換過了</span>':''}${x.have>=2?`<button class="av-btn" type="button" data-p="melt" data-k="${esc(x.id)}"${busy?' disabled':''}>剩下的換成 ${Math.floor(x.have/2)} 個抽獎券碎片</button>`:''}`}</div></div></li>`).join('')}</ul>`:'<p>目前沒有可以兌換的商品，上架後會出現在這裡。先拿到的碎片會幫你留著。</p>'}
<p class="note" style="margin-top:10px">換完或到期後，剩下的碎片可以換成抽獎券碎片，2 個換 1 個。兌換需要累積消費達到門檻，不能換現金。</p>${g.mine.length?`<h2>我的兌換</h2><ul class="pl-odds">${g.mine.map(x=>`<li>${esc(x.name)}<b>${x.status==='待領取'?'到店領取':esc(x.status)}</b></li>`).join('')}</ul>`:''}`;
}

/* ---- 畫面 ---- */
function paint(){
  if(!on)return;const act=document.activeElement,mark=act&&root.contains(act)&&act.dataset.p?`[data-p="${act.dataset.p}"]`+(act.dataset.k?`[data-k="${CSS.escape(act.dataset.k)}"]`:'')+(act.dataset.i2?`[data-i2="${act.dataset.i2}"]`:''):'',det=[...root.querySelectorAll('details[data-k]')].filter(d=>d.open).map(d=>d.dataset.k);
  const tabs=[['day','今天'],['top','陀螺'],['pack','卡片'],['goods','換商品'],['shelf','展示櫃']].filter(([k])=>k==='day'||data&&data.on[k==='shelf'?'shelf':k]);
  if(!tabs.some(x=>x[0]===view))view='day';
  let h=data?`<div class="pl-nav" role="group" aria-label="每日遊玩">${tabs.map(([k,n])=>`<button type="button" data-p="view" data-k="${k}" aria-pressed="${view===k}">${n}</button>`).join('')}</div>`:'';
  if(soon)h+='<p class="box">每日遊玩正在準備中，請晚點再來。</p>'+newsHtml();
  else if(!data)h+=err?`<p class="av-err" role="alert">${esc(err)}</p><button class="av-btn" type="button" data-p="retry">重新讀取</button>`+newsHtml():'<p role="status">讀取中…</p>'+newsHtml();
  else h+=view==='top'?topHtml():view==='pack'?packHtml():view==='shelf'?shelfHtml():view==='goods'?goodsHtml():stripHtml()+scratchHtml()+guessHtml()+newsHtml();
  root.innerHTML=h;
  root.querySelectorAll('[data-i]').forEach(c=>PX_THUMB(c.dataset.i,c));root.querySelectorAll('[data-part]').forEach(c=>PX_PART(c.dataset.part,c));root.querySelectorAll('[data-top]').forEach(c=>PX_TOP(c.dataset.top.split(','),c));root.querySelectorAll('[data-box]').forEach(c=>PX_BOX(c.dataset.box,c));
  det.forEach(k=>{const d=root.querySelector(`details[data-k="${k}"]`);if(d)d.open=true});foil();if(mark){const e=root.querySelector(mark);if(e)e.focus({preventScroll:true})}
}
/* 刮開銀漆：刮掉四成就自動全開 */
function foil(){
  const c=root.querySelector('.foil');if(!c||!reveal)return;const b=c.parentNode.getBoundingClientRect(),W=c.width=Math.max(200,Math.round(b.width)),H=c.height=Math.round(b.height)||100,g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle=reveal.gold?'#d9a520':'#9aa7bf';g.fillRect(0,0,W,H);g.fillStyle=reveal.gold?'#f1cd62':'#b9c4d8';for(let y=0;y<H;y+=16)for(let x=(y/16%2)*16;x<W;x+=32)g.fillRect(x,y,8,8);g.fillStyle='#1d2b4f';g.font='800 20px sans-serif';g.textAlign='center';g.fillText('用手指刮開',W/2,H/2+7);
  if(reveal.dots)reveal.dots.forEach(d=>rub(g,d));reveal.dots=reveal.dots||[];let down=false,last=null;
  const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]},move=e=>{if(!down)return;const p=at(e),d=[...(last||p),...p];last=p;reveal.dots.push(d);rub(g,d)},up=()=>{if(!down)return;down=false;last=null;const a=g.getImageData(0,0,W,H).data;let n=0,t=0;for(let i=3;i<a.length;i+=64){t++;if(!a[i])n++}if(n/t>.4){reveal.open=true;paint()}};
  c.addEventListener('pointerdown',e=>{down=true;c.setPointerCapture(e.pointerId);move(e)});c.addEventListener('pointermove',move);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
}
function rub(g,d){g.save();g.globalCompositeOperation='destination-out';g.lineWidth=38;g.lineCap='round';g.beginPath();g.moveTo(d[0],d[1]);g.lineTo(d[2]+.1,d[3]);g.stroke();g.restore()}

root.addEventListener('click',e=>{
  const b=e.target.closest('[data-p]');if(!b||b.disabled)return;const a=b.dataset.p,k=b.dataset.k,i=+b.dataset.i2;
  if(a!=='swap'&&a!=='redeem')swap='';
  if(a==='view'){view=k;fight=null;opened=null;if(k==='shelf'&&!shelf)loadShelf();return paint()}
  if(a==='retry'){err='';paint();return load()}
  if(a==='scratch'||a==='gold')return void send(a,{},()=>'').then(r=>{if(r){reveal={...r,gold:a==='gold'};paint();root.querySelector('.pl-scratch')?.scrollIntoView({block:'center'})}});
  if(a==='open'){reveal.open=true;return paint()}
  if(a==='hide'){reveal=null;return paint()}
  if(a==='guess')return void send('guess',{day:data.guess.today.day,choice:i},()=>'已經送出，晚上 8 點公布。');
  if(a==='answer')return void send('answer',{day:b.dataset.day});
  if(a==='slot'){slot=k;return paint()}
  if(a==='equip'){const eq=data.top.eq.slice();eq['cart'.indexOf(k[0])]=k;if(eq.join()===data.top.eq.join())return;return void send('equip',{eq},()=>'換好了。')}
  if(a==='battle'){const f=data.top.foes[i];return duel('battle',{foe:i,no:3-data.top.left},{name:f.name,eqs:[f.eq]})}
  if(a==='boss')return duel('boss',{},{name:data.top.boss.name,eqs:data.top.boss.eqs,boss:true});
  if(a==='bosstier')return void send('bosstier',{at:i});
  if(a==='pack'||a==='special')return void send(a,{},()=>'').then(r=>{if(r){opened=r.cards;paint()}});
  if(a==='packend'){opened=null;return paint()}
  if(a==='swap'){if(swap!==k){swap=k;return paint()}swap='';return void send('swap',{card:k},()=>'換到「'+b.dataset.n2+'」。')}
  if(a==='target')return void send('target',{id:k},()=>'開始收集這件商品。');
  if(a==='redeem'){if(swap!==k){swap=k;return paint()}swap='';return void send('redeem',{id:k},r=>'兌換成功：'+r.text+'。')}
  if(a==='melt')return void send('melt',{id:k});
  if(a==='page')return void send('page',{page:i});
  if(a==='share')return void send('share',{on:!shelf.share},()=>shelf.share?'已經開放參觀。':'已經關閉參觀。');
  if(a==='shelf')return void send('shelf',{at:i});
  if(/^(weekpart|limited|rank)$/.test(a))send(a);
});
window.addEventListener('wanye:play',e=>{on=e.detail;if(!on)return;paint();loadNews();const tk=token();if(openBy!==tk){openBy=tk;data=null;shelf=null}if(!data)load()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on&&data&&!busy&&!(reveal&&!reveal.open)&&!(window.PX_BATTLE&&PX_BATTLE.busy())){const d=new Date(Date.now()+288e5),now=d.toISOString().slice(0,10);if(now!==data.day||data.guess&&data.guess.today&&d.getUTCHours()>=data.guess.hour)load()}});
})();
