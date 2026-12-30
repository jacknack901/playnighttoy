/* 頑夜 TOY｜陀螺比賽：猜勝負和加油 v28.14.88
 * 純好玩。想押多少自己打數字，沒有餘額，不收錢，也不能換獎品或錢。排行先比猜中幾場。
 * 算法和後台 cuGsSum_V281449_、cuGsOdd_V281449_ 一樣，要改就兩邊一起改。
 * 按了馬上有反應，背景再存；加油走即時線，不經過後台。 */
(function(){
'use strict';
window.CUPG=X=>{
const {esc,num,get,put,say,TV,root}=X,KEY='wanye:cup:gs',AMT=[100,500,1000,10000],MAX=99999999,EM=['🔥','👏','💪','😱'];
let BT=0,G=null,B=null,cid='',open='',pick=null,amt=100,sc=-1,err='',saving=0,q=Promise.resolve(),at=0,loading=false;
const C=()=>X.C(),nick=k=>X.nick(k),goal=m=>m.st==='t'?1:m.st==='k'?C().goalK:C().goal;
const can=m=>C().status==='進行中'&&m.a&&m.b&&!m.done&&!m.bye&&!m.log&&!(m.t&&goal(m)===1)&&!(X.hot(m).s||[]).some(Boolean);
const odd=(a,b)=>Math.max(12,Math.min(50,Math.round((a+b+4)/(a+2)*10)));
const re=()=>{X.paint();dlg()};
/* 下注是自己決定要不要開。開了，每一場上場前都會跳出來要你下注；不想押就關掉 */
const on=()=>G&&(G.en===1||G.en===undefined&&Object.keys(G.b).length>0);
function choose(){if(!use()||TV)return'';return `<section class="cg-o"><h2>要不要開下注？</h2><p>${on()?'已開啟。每一場上場前都要下注。':G.en===0?'已關閉，只看比賽。':'開了，每一場上場前都要下注。'}</p><div><button type="button" data-g="en" data-v="1" aria-pressed="${!!on()}">開啟下注</button><button type="button" data-g="en" data-v="0" aria-pressed="${G.en===0}">不要下注</button></div></section>`}
function use(){const c=C();if(!c)return false;if(cid!==c.id){cid=c.id;const o=get(KEY);G=o&&o.id===cid?o:{id:cid,gk:X.newK(),nick:'',b:{},c:'',seen:{},on:0};B=null;open='';pick=null;at=0}return !!BT}
const keep=()=>put(KEY,G);
function sum(){
  const d=C(),by={},o={bal:0,hit:0,num:0};(d.matches||[]).forEach(m=>{by[m.id]=m});
  for(const k in G.b){const v=G.b[k],m=by[k],r=res(m,v);if(r==='x'||r==='w')continue;o.bal-=v[1];o.num++;if(r){o.hit++;o.bal+=r}}
  if(G.c&&d.status==='已結束'&&d.final&&d.final[0]){o.num++;if(d.final[0].id===G.c)o.hit++}return o}
/* x 退回、w 還沒打完、0 沒中、其他是拿回多少 */
function res(m,v){if(!m||!(m.a===v[0]&&m.b===v[4]||m.b===v[0]&&m.a===v[4])||m.done&&m.ff)return'x';if(!m.done)return'w';const w=m.w||0;if((w?m.b:m.a)!==v[0])return 0;return Math.round(v[1]*v[3]/10)+(v[2]>=0&&m.s[w?0:1]===v[2]?v[1]:0)}
const pool=(m,p)=>{const z=B&&B.pool&&B.pool[m.id]&&B.pool[m.id][p]||[0,0];return z};
/* 別人有幾個人押：先拿掉自己已經存進去的，倍率才跟後台算的一樣 */
const rest=(m,p)=>{const v=G.s&&G.s[m.id];return Math.max(0,pool(m,p)[1]-(v&&v[0]===p?1:0))};
function rate(m,p){const v=G.b[m.id];if(v&&v[0]===p)return v[3];const o=p===m.a?m.b:m.a;return odd(rest(m,p),rest(m,o))}

/* ---- 讀取：看猜勝負的時候才問，6 秒一次 ---- */
async function load(){
  if(!use()||loading||document.hidden)return;loading=true;at=Date.now();
  try{const id=cid;let r;if(G.on&&!G.got){r=await WANYE_RPC.write('topCupV281279',['',X.device()||'g',{action:'guess',id,gk:G.gk}],30000);if(cid===id&&r.me&&!saving){take(r.me)}G.got=1;r=r.board}else r=await WANYE_RPC.raw('getTopCupV281279',[id,'board'],20000);if(cid===id&&r&&r.pool){B=r;re()}}catch(e){}
  loading=false}
function take(m){G.nick=m.nick;G.b={...m.b};G.s={...m.b};G.c=m.c;G.on=1;keep()}
function send(p,undo){
  saving++;G.on=1;keep();re();const id=cid,gk=G.gk,nk=G.nick;
  q=q.then(async()=>{try{const r=await WANYE_RPC.write('topCupV281279',['',X.device()||'g',{action:'guess',id,gk,nick:nk,...p,requestId:'CG-'+gk.slice(0,12)+Date.now()}],30000);saving--;if(cid!==id)return;G.s={...r.me.b};if(!saving)take(r.me);B=r.board;err=''}
    catch(e){saving--;if(cid!==id)return;undo();const m=e.message||'';if(/已經有人用|暱稱|參賽名/.test(m)){G.nick='';if(!Object.keys(G.b).length&&!G.c)G.on=0}err=m||'沒有存成功，請再按一次。';keep();say(err,1)}re()})}

/* ---- 畫面 ---- */
const bar=m=>{const a=pool(m,m.a),b=pool(m,m.b),t=a[1]+b[1];return t?`<div class="cg-bar"><i style="width:${Math.round(a[1]/t*100)}%"></i></div><p class="cg-pp"><span>${Math.round(a[1]/t*100)}%</span><span>${t} 人押</span><span>${100-Math.round(a[1]/t*100)}%</span></p>`:''};
const mineLine=m=>{const v=G.b[m.id];return v?`<p class="cg-me">你押 <b data-i18n-off>${esc(nick(v[0]))}</b> <b>${num(v[1])}</b>${v[2]>=0?`<span>，猜 ${goal(m)} : ${v[2]}</span>`:''}<span>，猜中贏</span> <b>${num(Math.round(v[1]*v[3]/10)-v[1])}</b>${saving?'<small>儲存中</small>':''}</p>`:''};
const cta=m=>{const r=rate(m,pick);return amt>0?`<span>押 ${num(amt)}</span><small>猜中贏 ${num(Math.round(amt*r/10)-amt)}${sc>=0?`，比分也中再加 ${num(amt)}`:''}</small>`:'<span>先填要押多少</span>'};
function card(m,inD){
  const op=open===m.id&&(inD||!dl),g=goal(m),own=X.ids().some(k=>k===m.a||k===m.b),side=p=>{const r=rate(m,p);return `<button type="button" class="cg-s${(op?pick===p:G.b[m.id]&&G.b[m.id][0]===p)?' on':''}" data-g="side" data-m="${esc(m.id)}" data-v="${esc(p)}" aria-pressed="${op?pick===p:!!(G.b[m.id]&&G.b[m.id][0]===p)}"${own?' disabled':''}><b class="nm" data-i18n-off>${esc(nick(p))}</b><span>${(r/10).toFixed(1)} 倍</span></button>`};
  let form='';if(op&&pick&&!own){const v=G.b[m.id];
    form=`<div class="cg-f"><form id="cgBet"><label>押多少？自己填數字<input name="n" type="text" inputmode="numeric" maxlength="8" autocomplete="off" value="${amt||''}" placeholder="例如 500"></label></form><div class="cg-c">${AMT.map(x=>`<button type="button" data-g="amt" data-v="${x}" aria-pressed="${amt===x}">${num(x)}</button>`).join('')}</div>${g>1?`<p>比分也猜（選填），猜中再多贏一份</p><div class="cg-c">${Array.from({length:g},(_,i)=>`<button type="button" data-g="sc" data-v="${i}" aria-pressed="${sc===i}">${g} : ${i}</button>`).join('')}</div>`:''}${G.nick?'':`<form id="cgNick"><label>暱稱（排行榜會顯示）<input name="nick" maxlength="12" autocomplete="off" value="${esc(get('wanye:cup:nick')||'')}"></label></form>`}<button type="button" class="jp-btn go wide cg-go" data-g="bet" data-m="${esc(m.id)}"${amt>0?'':' disabled'}>${cta(m)}</button></div>`}
  return `<article class="cg-m${op?' op':''}" id="cg-${esc(m.id)}"><header>${m.t?'<b>現在上場</b>':''}<span>${X.stage(m)}</span></header><div class="cg-vs">${side(m.a)}<em>VS</em>${side(m.b)}</div>${bar(m)}${op?'':mineLine(m)}${own?'<p class="cg-me">這是你自己的比賽，不能押。</p>':''}${form}</article>`}
const sg=n=>(n>0?'+':'')+num(n);
function board(){const l=B&&B.top||[];return l.length?`<h3>神預測榜</h3><ol class="cg-top">${l.map((x,i)=>`<li class="${G.nick&&x.nick===G.nick?'me':''}"><b>${i+1}</b><span class="nm" data-i18n-off>${esc(x.nick)}</span><em>${x.num?`猜中 ${x.hit}／${x.num}`:''}</em><strong>${sg(x.bal)}</strong></li>`).join('')}</ol>`:''}
function champ(){const c=C();if((c.matches||[]).some(m=>!m.bye&&(m.done||m.log)))return G.c?`<p class="cg-ch">你猜的冠軍：<b data-i18n-off>${esc(nick(G.c))}</b></p>`:'';
  const l=c.players.filter(p=>!p.wait&&!p.house&&!p.out);if(l.length<2)return'<p>報名滿 2 個人，就能猜冠軍。</p>';const n=B&&B.ch||{};
  return `<h3>猜冠軍，猜中多算 1 場</h3>${G.nick||c.status==='進行中'?'':''}<div class="cg-p">${l.map(p=>`<button type="button" data-g="ch" data-v="${esc(p.id)}" aria-pressed="${G.c===p.id}"><b class="nm" data-i18n-off>${esc(p.nick)}</b>${n[p.id]?`<small>${n[p.id]} 人選</small>`:''}</button>`).join('')}</div>${G.nick?'':`<form id="cgNick"><label>暱稱（排行榜會顯示）<input name="nick" maxlength="12" autocomplete="off" value="${esc(get('wanye:cup:nick')||'')}"></label></form>`}<p class="cu-hint">第一場開打前都可以改。</p>`}
function past(){const c=C(),l=(c.matches||[]).filter(m=>G.b[m.id]&&(m.done||res(m,G.b[m.id])==='x')).reverse();return l.length?`<h3>我的紀錄</h3><ul class="cg-h">${l.map(m=>{const v=G.b[m.id],r=res(m,v);return `<li class="${r==='x'?'':r?'w':'l'}"><span class="nm" data-i18n-off>${esc(nick(v[0]))}</span><em>${r==='x'?'退回':r?'猜中':'沒中'}</em><strong>${r==='x'?'0':r?'+'+num(r-v[1]):'-'+num(v[1])}</strong></li>`}).join('')}</ul>`:''}
function page(){
  use();if(Date.now()-at>6000)setTimeout(load,0);
  const c=C(),s=sum(),l=(c.matches||[]).map((m,i)=>[m,i]).filter(([m])=>can(m)).sort((a,b)=>(a[0].t?0:1)-(b[0].t?0:1)||(a[0].o||0)-(b[0].o||0)||a[1]-b[1]).map(x=>x[0]);
  if(!on())return `<div class="cg">${choose()}${past()}${board()}</div>`;
  return `<div class="cg"><div class="cg-b"><span>我的輸贏</span><b>${sg(s.bal)}</b><em>${s.num?`猜中 ${s.hit}／${s.num} 場`:'想押多少自己決定'}</em></div>${c.status==='進行中'?l.length?l.slice(0,8).map(m=>card(m)).join(''):'<p class="cu-wait">現在沒有可以押的比賽，下一場排好就會出現。</p>':''}${champ()}${past()}${board()}${c.status==='已結束'?'':choose()}<p class="cu-hint">排行先比猜中幾場，同場數再比輸贏。開始計分後就不能再押。</p></div>`}
/* 放在「現在誰打誰」裡，每一場下面 */
function under(m){if(!use())return'';const v=G.b[m.id];
  return `<div class="cg-u"><div class="cg-y">${[m.a,m.b].map(p=>`<button type="button" data-g="yell" data-v="${esc(p)}"><span aria-hidden="true">🔥</span> 幫 <b data-i18n-off>${esc(nick(p))}</b> 加油</button>`).join('')}</div>${TV?'':v?mineLine(m):!on()?G.en===undefined?choose():'':can(m)&&!X.ids().some(k=>k===m.a||k===m.b)?`<button type="button" class="jp-btn go wide" data-g="to" data-m="${esc(m.id)}">猜這場誰贏</button>`:''}${bar(m)}</div>`}
const tab=()=>use()?[['guess',C().status==='已結束'?'神預測榜':C().status==='報名中'?'猜冠軍':'猜勝負']]:[];

/* ---- 特效：只用 transform，做完就移除 ---- */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let lay=null,nf=0;
function float(t,x,y){if(document.hidden||nf>40)return;if(!lay){lay=document.createElement('div');lay.className='cg-fx';lay.setAttribute('aria-hidden','true');document.body.append(lay)}const e=document.createElement('i');e.textContent=t;e.style.left=x+'px';e.style.top=y+'px';lay.append(e);nf++;const dx=(Math.random()-.5)*(TV?160:70),h=TV?320:150;const a=e.animate(calm?[{opacity:1},{opacity:0}]:[{transform:'translate(-50%,0) scale(.5)',opacity:0},{transform:`translate(calc(-50% + ${dx*.4}px),${-h*.3}px) scale(1.25)`,opacity:1,offset:.25},{transform:`translate(calc(-50% + ${dx}px),${-h}px) scale(1)`,opacity:0}],{duration:1100+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)'});a.onfinish=()=>{e.remove();nf--}}
function party(){const n=calm?6:26,w=innerWidth;for(let i=0;i<n;i++)setTimeout(()=>float(['🎉','✨','⭐','🎊'][i%4],w*(.15+Math.random()*.7),innerHeight*(.45+Math.random()*.25)),i*28);try{navigator.vibrate&&navigator.vibrate([60,40,120])}catch(e){}}
const spot=p=>{const e=[...root.querySelectorAll('.cu-side')].find(z=>z.dataset.side===p),r=e&&e.getBoundingClientRect();return r&&r.bottom>0&&r.top<innerHeight?[r.left+r.width*(.25+Math.random()*.5),r.top+r.height*.5]:null};
function cheer(p,k,n){for(let i=0;i<Math.min(8,n);i++)setTimeout(()=>{const s=spot(p);if(s)float(EM[k%EM.length],s[0],s[1])},i*90);const e=[...root.querySelectorAll('.cu-side')].find(z=>z.dataset.side===p);if(e&&!calm&&e.animate)e.animate([{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:260})}
const yl={p:'',n:0,t:0,k:0};
function yell(p){const k=yl.k=(yl.k+1)%EM.length;cheer(p,k,2);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}if(yl.p&&yl.p!==p)flush();yl.p=p;yl.n++;if(!yl.t)yl.t=setTimeout(flush,600)}
function flush(){clearTimeout(yl.t);yl.t=0;if(yl.n&&window.CUPRT&&CUPRT.cheer)CUPRT.cheer(yl.p,yl.k,yl.n);yl.n=0;yl.p=''}

/* 有結果了：第一次看到才慶祝 */
/* 輪到要下注的那一場：場上還沒計分的；一發決勝負的，要在上場前押，所以看下一場 */
let dl=null;
function due(){if(TV||!use()||!on()||C().status!=='進行中')return null;const own=m=>X.ids().some(k=>k===m.a||k===m.b),l=(C().matches||[]).filter(m=>can(m)&&!G.b[m.id]&&!own(m));return l.find(m=>m.t)||l.filter(m=>goal(m)===1).sort((a,b)=>(a.o||0)-(b.o||0))[0]||null}
function dlg(){
  if(TV||!G)return;const m=due();if(!m){if(dl){const d=dl;dl=null;d.close();d.remove();open='';pick=null}return}
  if(!dl){dl=document.createElement('dialog');dl.className='cg-d';dl.setAttribute('aria-label','下注');bind(dl);dl.addEventListener('cancel',e=>e.preventDefault());document.body.append(dl);dl.showModal();try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
  if(open!==m.id){open=m.id;pick=null;sc=-1;amt=amt||100}
  const h=`<h2>這場要下注</h2>${card(m,1)}<button type="button" class="cg-off" data-g="en" data-v="0">關閉下注功能</button>`;if(dl.h===h)return;const f=document.activeElement,at=f&&dl.contains(f)&&f.name?[f.name,f.selectionStart,f.value]:null;dl.h=h;dl.innerHTML=h;
  if(at){const i=dl.querySelector(`[name="${at[0]}"]`);if(i){if(at[0]==='nick')i.value=at[2];i.focus();try{i.setSelectionRange(at[1],at[1])}catch(e){}}}}
function check(){if(TV||!use())return;dlg();const by={};(C().matches||[]).forEach(m=>{by[m.id]=m});let win=0,lose=0;G.seen=G.seen||{};
  for(const k in G.b){const m=by[k],v=G.b[k];if(!m||!m.done)continue;const s=v[0]+m.s.join('')+(m.w||0);if(G.seen[k]===s)continue;const first=G.seen[k]===undefined;G.seen[k]=s;const r=res(m,v);if(!first||r==='x')continue;if(r)win+=r-v[1];else lose++}
  if(win){keep();setTimeout(()=>{say(`猜中了！贏 ${num(win)}`);party()},60)}else if(lose){keep();setTimeout(()=>say('這場沒猜中，下一場再來。'),60)}
  if(G.c&&C().status==='已結束'&&!G.seen.c&&C().final){G.seen.c=1;keep();if(C().final[0]&&C().final[0].id===G.c)setTimeout(()=>{say('你猜中冠軍！');party()},400)}}

/* ---- 按鈕 ---- */
function name(){const f=(dl||root).querySelector('#cgNick');if(G.nick)return true;const n=(f&&f.nick.value||'').trim();if(!n){say('請先填暱稱。',1);f&&f.nick.focus();return false}G.nick=n;put('wanye:cup:nick',n);return true}
function click(b){
  const d=b.dataset,g=d.g;if(!C())return;use();const m=d.m&&(C().matches||[]).find(x=>x.id===d.m);
  if(g==='yell')return yell(d.v);
  if(g==='en'){G.en=+d.v;keep();say(G.en?'下注開了。輪到要押的時候會跳出來。':'下注關了，只看比賽。');return re()}
  if(g==='to'){open=d.m;pick=null;sc=-1;X.tab('guess');re();const e=document.getElementById('cg-'+d.m);e&&e.scrollIntoView({block:'center'});return}
  if(g==='side'){if(open===d.m&&pick===d.v){open='';pick=null}else{const v=G.b[d.m];if(open!==d.m){amt=v?v[1]:amt||100;sc=v&&v[0]===d.v?v[2]:-1}open=d.m;pick=d.v}return re()}
  if(g==='amt'){amt=+d.v;return re()}
  if(g==='sc'){sc=sc===+d.v?-1:+d.v;return re()}
  if(g==='bet'){
    if(!m||!can(m)){say('這場已經開始了，不能再押。',1);open='';return re()}
    if(!(amt>0&&amt<=MAX))return say('請填 1 到 99,999,999 的數字。',1);if(!name())return;const id=m.id,old=G.b[id],n=amt,r=n?rate(m,pick):0,back=()=>{if(old)G.b[id]=old;else delete G.b[id]};
    if(n)G.b[id]=[pick,n,sc,r,pick===m.a?m.b:m.a];else delete G.b[id];const p={m:id,p:pick||m.a,n,s:sc};open='';pick=null;
    send(p,back);if(n){say('押好了，等著看結果。');const e=document.getElementById('cg-'+id),q=e&&e.getBoundingClientRect();if(q)for(let i=0;i<7;i++)setTimeout(()=>float('⭐',q.left+q.width*(.2+Math.random()*.6),q.top+q.height*.5),i*45)}return}
  if(g==='ch'){if(!name())return;const old=G.c;if(old===d.v)return;G.c=d.v;send({c:d.v},()=>{G.c=old});say('選好了。');const q=b.getBoundingClientRect();for(let i=0;i<6;i++)setTimeout(()=>float('👑',q.left+q.width*Math.random(),q.top),i*50)}
}
function bind(root){
root.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b&&!b.disabled)click(b)});
/* 邊打數字邊算，不重畫整頁，鍵盤不會跳掉 */
root.addEventListener('input',e=>{const i=e.target;if(!i.form||i.form.id!=='cgBet')return;const v=i.value.replace(/[^\d]/g,'').replace(/^0+/,'').slice(0,8);if(v!==i.value)i.value=v;i.defaultValue=v;amt=+v||0;const m=(C().matches||[]).find(x=>x.id===open),b=root.querySelector('[data-g=bet]');if(b&&m&&pick){b.innerHTML=cta(m);b.disabled=!amt}root.querySelectorAll('[data-g=amt]').forEach(z=>z.setAttribute('aria-pressed',+z.dataset.v===amt))});
root.addEventListener('submit',e=>{if(e.target.id==='cgNick'||e.target.id==='cgBet'){e.preventDefault();e.stopImmediatePropagation();const b=root.querySelector('[data-g=bet]');b?b.click():name()&&re()}},true)}
bind(root);
setInterval(()=>{if(C()&&BT&&(TV||X.tab()==='guess'||X.tab()==='live')&&C().status!=='已結束'&&Date.now()-at>(X.tab()==='guess'?6000:12000))load()},1500);
return{choose,party,on(v){if(v&&!BT){BT=1;return true}},page,under,tab,check,cheer,load,_:()=>({G,B,sum:sum()})}};
})();
