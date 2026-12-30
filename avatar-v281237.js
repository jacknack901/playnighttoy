/* 頑夜 TOY｜創角、衣櫃、寵物、造型商城 v28.12.61
 * 創角只有一次，選定後綁定帳號。擁有、價格、扣點、能不能改都由後端判斷，這裡只負責顯示。 */
(function(){
'use strict';
const $=i=>document.getElementById(i),N=window.PX,esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),num=v=>Math.round(Number(v||0)).toLocaleString('zh-TW');
const token=()=>localStorage.getItem('wanye:memberToken')||'',device=()=>localStorage.getItem('wanye:deviceId')||'';
const DEAD=/失效|重新登入|停用|裝置|重新輸入/,MISSING=/不支援的公開 API|此 API 不允許|is not defined/,KEY='wanye:avatar',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WEAR=[['outfit','服裝'],['hat','帽飾'],['back','背飾'],['hand','手持'],['hair','髮型'],['race','種族']],MAKE=[['race','種族'],['hair','髮型'],['outfit','服裝'],['color','顏色'],['face','表情']],SHOP=[...WEAR,['kind','寵物'],['acc','寵物配件'],['room','小窩']];
const COLOR=[['cloth','衣服主色',N.CLOTHC],['cloth2','衣服配色',N.CLOTHC],['hairC','髮色',N.HAIRC],['eye','眼睛',N.EYEC],['skin','膚色',N.SKIN]];
const PCOLOR=[['c','主色',N.PETC],['c2','配色',N.PETC],['eye','眼睛',N.EYEC]];
const BY={};Object.entries(N.ITEMS).forEach(([slot,l])=>l.forEach(x=>BY[x[0]]={id:x[0],slot,name:x[1],price:x[2],starter:x.length>3||x[2]===0}));
const START={gender:1,race:'race.human',hair:'hair.bob',outfit:'outfit.dress',hat:'hat.none',back:'back.none',hand:'hand.none',hairC:4,skin:0,eye:1,face:0,cloth:0,cloth2:3};
const STYLE=[{hair:'hair.ahoge',outfit:'outfit.tee',hairC:0},{hair:'hair.bob',outfit:'outfit.dress',hairC:4}];
const icon=window.PX_ICON;
window.AVATAR_PIC=(id,c)=>{if(/^room\./.test(id))return PX_ROOM(id,c);if(/^(mob|fish|top|crop|rcoin|relic)\./.test(id)){if(/^(crop|rcoin|relic)/.test(id)&&!window.VX)return void VX_NEED().then(()=>PX_THUMB(id,c)).catch(()=>{});return PX_THUMB(id,c)}if(/^(shard|g?ticket|coupon|vip|boxkey|coin)$/.test(id)||id.includes(':')){tex(icon(id),c);return}const it=BY[id];if(!it)return;tex(it.slot==='kind'?N.pet(N.petLookDNA({kind:id,acc:'acc.none',c:0,c2:1}),2):it.slot==='acc'?N.pet(N.petLookDNA({...((activePet()||{}).look||{c:0,c2:1}),kind:(activePet()||{}).kind||'pet.cat',acc:id}),2):doll({...look,[it.slot]:id}),c)};
/* 手機：村子是主畫面，每個功能各自開一頁，按 ✕ 回村子 */
const phoneQ=matchMedia('(max-width:1024px),(hover:none) and (pointer:coarse)'),phone=()=>phoneQ.matches;
const hashTab=()=>({card:'card',me:'me',friend:'friend',guild:'guild',pvp:'pvp',rank:'rank',mail:'mail',story:'story',ad:'ad',farm:'farm',coin:'coin',forge:'forge',daily:'daily',perk:'perk',home:'home',store:'store',event:'event',hunt:'hunt',mine:'mine',purse:'purse',box:'box',today:'today',guess:'guess',news:'news',top:'top',fish:'fish',pack:'pack',goods:'goods',shelf:'shelf',temple:'temple',tasks:'task',look:'look',pet:'pet',bag:'bag',craft:'craft',trade:'trade',season:'season',shop:'shop'}[location.hash.slice(1)]||(phone()?'home':'perk')),PLAYTAB=/^(today|guess|news|top|fish|pack|goods|shelf|temple)$/,HASH={card:'card',me:'me',friend:'friend',guild:'guild',pvp:'pvp',rank:'rank',mail:'mail',story:'story',ad:'ad',farm:'farm',coin:'coin',forge:'forge',daily:'daily',perk:'perk',home:'home',store:'store',event:'event',hunt:'hunt',mine:'mine',purse:'purse',box:'box',today:'today',guess:'guess',news:'news',top:'top',fish:'fish',pack:'pack',goods:'goods',shelf:'shelf',temple:'temple',task:'tasks',look:'look',pet:'pet',bag:'bag',craft:'craft',trade:'trade',season:'season',shop:'shop'};
let data=null,picked=false,shop=null,expired='',look={...START},saved='',slot='race',tab=hashTab(),busy='',ready=false,seq=0,buying=null,noServer=false,bagKind='all',craftKind='can',craftPick=false,extra=null,extraBusy=false,extraErr='';
const authed=()=>!!token()&&expired!==token(),member=()=>authed()&&data&&data.member,making=()=>!!member()&&!data.created,shopOn=()=>!!(member()&&data.created&&data.shopOpen);
const own=id=>{const i=BY[id];if(!i)return false;return making()?i.starter&&i.slot!=='kind':!!(member()&&data.owned.includes(id))};
const priceOf=id=>shop?shop.find(x=>x.id===id):null;
const tex=(s,c)=>{c=c||document.createElement('canvas');c.width=s.W;c.height=s.H;c.k=s.k||1;if(s.canvas)c.getContext('2d').drawImage(s.canvas(),0,0);else c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
/* 遊戲世界的圖示：石頭拱門，裡面是發光的漩渦 */
const worldIcon=c=>{c.width=c.height=112;const g=c.getContext('2d'),INK='#241a44',P=d=>new Path2D(d),lin=(y0,y1,...l)=>{const q=g.createLinearGradient(0,y0,0,y1);l.forEach((x,i)=>q.addColorStop(i/(l.length-1),x));return q};c.style.imageRendering='auto';g.lineJoin=g.lineCap='round';
  g.fillStyle='rgba(20,16,50,.28)';g.beginPath();g.ellipse(56,103,46,7,0,0,7);g.fill();
  const arch=P('M10 100V50C10 22 30 6 56 6S102 22 102 50V100H82V52C82 36 71 26 56 26S30 36 30 52V100Z'),hole=P('M30 101V52C30 36 41 26 56 26S82 36 82 52V101Z');
  const q=g.createRadialGradient(56,66,2,56,66,44);q.addColorStop(0,'#ffffff');q.addColorStop(.22,'#a8f6ff');q.addColorStop(.55,'#4a8bff');q.addColorStop(1,'#5a2bd0');g.fillStyle=q;g.fill(hole);g.save();g.clip(hole);
  for(let k=0;k<3;k++){g.strokeStyle=['rgba(255,255,255,.95)','rgba(255,160,240,.9)','rgba(160,250,255,.9)'][k];g.lineWidth=5.5-k;g.beginPath();for(let t=0;t<5.2;t+=.12){const r=3+t*7.4,a=t*1.25+k*2.094;g.lineTo(56+Math.cos(a)*r*.82,66+Math.sin(a)*r)}g.stroke()}g.restore();
  g.fillStyle=lin(6,100,'#ffe59a','#f2b13c','#b8701c');g.fill(arch);g.save();g.clip(arch);g.strokeStyle='rgba(110,58,14,.75)';g.lineWidth=3;for(const l of['M8 78H31M81 78H104M8 58H31M81 58H104','M18 30L35 42M94 30L77 42M38 12L45 29M74 12L67 29'])g.stroke(P(l));g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=4;g.stroke(P('M15 96V50C15 28 30 13 50 11'));g.restore();
  g.strokeStyle=INK;g.lineWidth=5;g.stroke(arch);
  const gem=P('M56 0L67 11L56 23L45 11Z');g.fillStyle=lin(0,23,'#ffd0ef','#ff4fa3');g.fill(gem);g.lineWidth=4;g.stroke(gem);
  for(const[x,y,r]of[[20,40,0],[95,20,9],[14,16,7]])if(r){g.fillStyle='#fff6b8';g.strokeStyle=INK;g.lineWidth=2.5;const s=P(`M${x} ${y-r}L${x+r*.28} ${y-r*.28}L${x+r} ${y}L${x+r*.28} ${y+r*.28}L${x} ${y+r}L${x-r*.28} ${y+r*.28}L${x-r} ${y}L${x-r*.28} ${y-r*.28}Z`);g.stroke(s);g.fill(s)}};
/* 自己的角色：同一身造型同一個動作只畫一次。以前每一格都重畫，手機的繪圖記憶體會用完，角色就消失 */
const heroM=new Map(),heroPic=i=>{const k=i+JSON.stringify(look);let c=heroM.get(k);if(!c){const S=doll(look,i);c=tex(S);c.arms=S.arms;if(heroM.size>=20)heroM.delete(heroM.keys().next().value);heroM.set(k,c)}return c};
const doll=(l,f)=>N.doll(N.lookDNA(l),f),petS=(p,stage,f)=>N.pet(N.petLookDNA({...p.look,kind:p.kind}),stage,f);
const activePet=()=>member()?data.pets.find(p=>p.id===data.petId)||null:null;

/* ---- 場景 ---- */
let lastBuild='';
function build(){
  const p=activePet(),egg=member()&&data.egg,show=!!member();
  const key=JSON.stringify([show,making(),look,p&&[p.id,p.look,p.adult],egg&&egg.now]);if(key===lastBuild)return;lastBuild=key;
  ISLAND.solo(making());if(!show){ISLAND.me(null);return}
  let ps=0,pf;const f=[0,1,2];
  if(p){ps=p.adult?2:1;pf=f.map(i=>tex(petS(p,ps,i)))}
  else if(egg&&egg.now){ps=1;pf=f.map(i=>tex(petS(egg.now,1,i)))}
  else{const e=tex(N.pet(N.petLookDNA({kind:'pet.cat',acc:'acc.none',c:3,c2:0,mark:1}),0,0));pf=[e,e,e]}
  ISLAND.me([0,1,2,3,4].map(i=>tex(doll(look,i))),pf,ps);
}
/* ---- 現在在村裡的人 ----
 * 頁面開著、看得到時才回報；間隔由後端決定。舊版後端沒有這個功能就安靜停用。 */
let liveT=0,liveOff=false,liveBusy=false,liveSay='',liveBad=0;
let pondN=0;const inPond=()=>!!(window.POND&&POND.on()),talkAll=(...a)=>{ISLAND.talk(...a);if(window.POND)POND.talk(...a)},hushAll=id=>{ISLAND.hush(id);if(window.POND)POND.hush(id)};
const liveOn=()=>!liveOff&&!document.hidden&&!!(member()&&data.created);
const lookKey=()=>{const p=activePet(),s=saved+JSON.stringify(p?[p.id,p.look,p.adult]:0);let h=7;for(let i=0;i<s.length;i++)h=h*31+s.charCodeAt(i)|0;return(h>>>0).toString(36)};
/* 兩條線同時跑：live 一直掛著等別人的變化；push 是自己一有動作就馬上送，不用等 live 回來。 */
const liveId=Math.random().toString(36).slice(2,12);let liveW='',liveAt=0,liveQ=0,pushT=0,pushing=false,pushMore=false,sayAt=0,sayWas='';   // 舊版後端會被下一次回報蓋掉表情，所以多送幾秒
function liveSoon(ms){clearTimeout(liveT);liveT=setTimeout(live,ms)}
/* 有即時連線時，位置和表情先走那邊，後端慢一點補記就好；now 是一定要馬上拿後端資料的（聊天） */
function pushSoon(ms=0,now){rtSend();clearTimeout(pushT);pushT=setTimeout(push,RT.ok&&!now?Math.max(ms,1200):ms)}
/* ---- 即時連線（rt-v281264.js）----
 * roster、netsL 是後端給的名單和造型；RT 只負責把每個人搬到最新位置。名單上沒有的人不會顯示，偽造編號沒有用。 */
let roster=[],netsL=[],rtE='',rtK=0,rtC=0,rtF='',askAt=0,askT=0;
function rtSend(){
  if(!member()||!data.created||document.hidden)return;const p=inPond()?POND.pos():ISLAND.pos();if(!p)return;if(liveSay){rtE=liveSay;rtK=Date.now()}
  const f=p.f?p.f[1]:-1;if(rtF!==''&&f!==rtF&&f>0)rtC++;rtF=f;RT.send({x:p.x,y:p.y,s:p.f?p.f[0]*10+p.f[1]:-1,e:rtE,k:rtK,c:rtC});
}
function ask(){clearTimeout(askT);askT=setTimeout(()=>{askAt=Date.now();push()},Math.max(0,1500-(Date.now()-askAt)))}
const placed=p=>{const r=RT.get(p.id);if(!r)return p;const o={...p,x:r.x,y:r.y,e:r.fresh?r.e||'':'',t:r.k||0};if(r.s>=0)o.f=[Math.floor(r.s/10),p.f?p.f[1]:r.s%10];else delete o.f;return o};
function show(){const l=roster.map(placed),at=new Set(l.filter(p=>p.f).map(p=>p.id));ISLAND.live(l);if(window.POND)pondN=POND.people(l.concat(netsL.filter(x=>!at.has(x.id))),meId)}
function rtNews(kind,id,was){
  if(kind==='state'){if(!RT.ok)liveSoon(50);else rtSend();return}
  if(kind==='all')return show();
  if(kind==='gone'){if(roster.some(p=>p.id===id)){roster=roster.filter(p=>p.id!==id);ISLAND.drop(id);show()}return ask()}
  const r=RT.get(id);if(!r)return;if(!roster.some(p=>p.id===id)||was&&was.c!==r.c)ask();show();
}
setInterval(()=>{if(RT.ok&&liveOn())rtSend()},1000);
const liveMe=e=>{const p=inPond()?POND.pos():ISLAND.pos();return p&&{...p,e:e||'',v:lookKey(),chat:chatOpen()||!!(window.WORLD_NOW&&WORLD_NOW.state()),c:chatSeq,...(ax98&&ax98.skins?{s:ax98.skins()}:{}),...(m=>m?{m}:{})(window.WORLD_NOW&&WORLD_NOW.where&&WORLD_NOW.where()),d:liveId,q:++liveQ}};
function liveTake(d){
  meId=d.me||meId;setTimeout(()=>chatTake(d.chat),(d.people||[]).length*35);scTake(d.sc);
  if(d.at&&d.at<liveAt)return;liveAt=d.at||0;liveW=d.w||'';   // 晚到的舊資料不用
  roster=d.people||[];const nets=netsL=d.nets||[];if(!document.hidden)RT.start(d.rt,meId,rtNews);show();rtSend();
  const n=$('gLive'),z=nets.filter(x=>x.z).length;n.hidden=false;n.querySelector('span').textContent=inPond()?`魚池 ${num(pondN+1)} 人${z?`，${num(z)} 人掛機`:''}`:`線上 ${num(d.count||1)} 人`;$('gSay').hidden=false;
}
function liveFail(e){if(DEAD.test(e.message||''))RT.stop();if(!MISSING.test(e.message||'')&&!DEAD.test(e.message||''))return false;liveOff=token();ISLAND.live([]);ISLAND.live([]);$('gLive').hidden=$('gSay').hidden=true;chatShow(false);return true}
async function push(){
  if(!liveOn())return;if(pushing){pushMore=true;return}const e=liveSay,tk=token(),me=liveMe(e);if(!me)return;pushing=true;liveSay='';if(e){sayAt=Date.now();sayWas=e}
  try{const d=await WANYE_RPC.write('getVillageLiveV281254',[tk,device(),me],25000);if(tk===token())liveTake(d)}catch(x){liveFail(x)}
  pushing=false;if(pushMore||liveSay){pushMore=false;push()}
}
async function live(){
  if(!liveOn()||liveBusy)return;const tk=token(),me=liveMe(!liveW&&Date.now()-sayAt<9000?sayWas:'');if(!me)return liveSoon(1000);liveBusy=true;let wait=8;const t0=Date.now();
  try{const d=await WANYE_RPC.write('getVillageLiveV281254',[tk,device(),RT.ok?{...me,rt:1}:liveW?{...me,w:liveW}:me],40000);if(tk===token()){liveBad=0;wait=RT.ok||liveW||!d.w?d.next??8:0;liveTake(d)}}
  catch(e){if(!liveFail(e))wait=Math.min(60,5*++liveBad)}
  liveBusy=false;if(!liveOff)liveSoon(Math.max(wait*1000,300-(Date.now()-t0)));
}
let asked=false;try{asked=false;if(!token()&&sessionStorage.getItem('wanye:expired')){expired='x';sessionStorage.removeItem('wanye:expired')}}catch(e){}
window.addEventListener('wanye:expired',()=>{RT.stop();expired=token()||'x';data=null;extra=null;asked=false;paint()});
$('avLoginLink').addEventListener('click',e=>{e.preventDefault();WANYE_LOGIN.open(expired?'登入已過期，請重新登入。':'')});
/* 切到別的 App、關掉頁面：馬上離開村子；回來再進來 */
function leave(){clearTimeout(liveT);RT.stop();if(liveOff||!member()||!data.created||!navigator.sendBeacon)return;try{navigator.sendBeacon(window.WANWAN_GAS_EXEC_URL,JSON.stringify({action:'getVillageLiveV281254',args:[token(),device(),{off:true,d:liveId,q:liveQ}]}))}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else if(member()&&data.created){RT.resume();pushSoon(0,true);liveSoon(200)}});
addEventListener('pagehide',leave);

/* ---- 聊天 ----
 * 自己說的話先出現，背景送出；後端會檢查字數、電話、網址、禁用字和速度，沒過就標紅並把字還給你。 */
let chatSeq=0,meId='',chatMsgs=[],chatNew=0,chatFirst=true,chatNo=0;const chatHide=new Set(),RULE='wanye:chatRule';
const chatOpen=()=>!$('gChat').hidden;
function chatShow(on){
  if(on===chatOpen())return;$('gChat').hidden=!on;$('gTalk').setAttribute('aria-expanded',on);document.body.classList.toggle('g-chatting',on);
  if(on){chatNew=0;chatBadge();chatPaint(true);if(innerWidth<1025&&!document.body.classList.contains('g-home'))scrollTo({top:0,behavior:still?'auto':'smooth'});if(!$('gRule').hidden)$('gRuleOk').focus({preventScroll:true});else if(matchMedia('(hover:hover)').matches)$('gText').focus({preventScroll:true});pushSoon(0,true)}else $('gTalk').focus({preventScroll:true});
}
function chatBadge(){const b=$('gTalkN');b.hidden=!chatNew;b.textContent=chatNew>9?'9+':chatNew}
function chatTake(c){
  if(!c)return;$('gTalk').hidden=!c.on;if(!c.on){chatShow(false);return}
  if(c.seq<chatSeq)chatMsgs=chatMsgs.filter(m=>m.wait||m.bad);
  const gone=new Set(c.gone||[]);if(gone.size)chatMsgs=chatMsgs.filter(m=>{if(!gone.has(m.n))return true;hushAll(m.id);return false});
  const fresh=(c.list||[]).filter(m=>!chatMsgs.some(x=>x.n===m.n)&&!chatHide.has(m.id));
  fresh.forEach(m=>{chatMsgs.push(m);if(m.id!==meId&&!chatFirst&&Date.now()-m.t<60000){talkAll(m.id,m.m);snd('pop');if(!chatOpen())chatNew++}});
  chatMsgs.sort((a,b)=>(a.n||1e12+a.no)-(b.n||1e12+b.no));chatMsgs=chatMsgs.slice(-60);chatSeq=c.seq;chatFirst=false;if(fresh.length||gone.size)chatPaint();chatBadge();
}
const hm=t=>new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false}).format(t);
function chatPaint(end){
  if(!chatOpen())return;const box=$('gLog'),low=end||box.scrollHeight-box.scrollTop-box.clientHeight<60;
  box.innerHTML=chatMsgs.length?chatMsgs.map(m=>{const mine=m.id===meId||m.wait||m.bad;return `<li class="${mine?'mine':''}${m.h?' horn':''}${m.wait?' wait':''}${m.bad?' bad':''}"><p><b>${m.h?['','📢 ','📣 ','🎆 '][m.h]:''}${mine?'你':esc(m.w)}</b><time>${m.bad?'沒有送出':m.wait?'傳送中':hm(m.t)}</time></p><div><span>${esc(m.m)}</span>${mine?'':`<button type="button" data-chatmenu="${m.n}" aria-label="檢舉或隱藏 ${esc(m.w)}">⋯</button>`}</div></li>`}).join(''):'<li class="none">現在還沒有人說話，打聲招呼吧。</li>';
  if(low)box.scrollTop=box.scrollHeight;
}
async function chatSend(text){
  text=text.replace(/\s+/g,' ').trim();if(!text)return;if([...text].length>40)return chatErr('一次最多 40 個字。');
  if(chatMsgs.some(m=>m.wait))return chatErr('上一句還在送，請稍等。');
  chatErr('');const m={no:++chatNo,id:meId||'me',m:text,t:Date.now(),wait:true};chatMsgs.push(m);$('gText').value='';snd('send');chatPaint(true);talkAll('',text);
  const args=[token(),device(),{text,requestId:rid(),...(ax98&&ax98.skins?{z:ax98.skins().slice(0,2)}:{})}];
  for(let i=0;i<2;i++)try{const d=await WANYE_RPC.write('sendVillageChatV281256',args,25000);meId=d.me;const had=chatMsgs.some(x=>x.n===d.message.n);chatMsgs=chatMsgs.filter(x=>x!==m);if(!had)chatMsgs.push(d.message);chatMsgs.sort((a,b)=>(a.n||1e12+a.no)-(b.n||1e12+b.no));chatPaint(true);rtC++;rtSend();return}
  catch(e){const s=e.message||'';if(!i&&/逾時|中斷|連線/.test(s))continue;chatMsgs=chatMsgs.filter(x=>x!==m);talkAll('','沒有送出',true);chatErr(MISSING.test(s)?'聊天正在更新，請晚點再來。':s||'沒有送出，請再試一次。');if(!$('gText').value)$('gText').value=text;chatPaint();return}
}
function chatErr(s){const e=$('gErr');e.textContent=s;e.hidden=!s}
function chatMenu(n){
  const m=chatMsgs.find(x=>x.n===n);if(!m)return;
  $('avDlgBody').innerHTML=`<h2>${esc(m.w)}說的話</h2><p>「${esc(m.m)}」</p><div class="av-row"><button class="av-btn" type="button" data-chathide="${n}">不看他的訊息</button><button class="av-btn go" type="button" data-chatreport="${n}">檢舉這句</button></div><p>檢舉後店家會看到。有 3 個人檢舉同一句，會先自動隱藏。</p><div class="av-row"><button class="av-btn" type="button" data-close>關閉</button></div>`;
  $('avDlg').setAttribute('aria-label','檢舉或隱藏');$('avDlg').showModal();
}
/* 手機鍵盤打開時，聊天視窗跟著往上移 */
if(window.visualViewport){const f=()=>{const v=visualViewport;document.documentElement.style.setProperty('--kb',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px')};visualViewport.addEventListener('resize',f);visualViewport.addEventListener('scroll',f)}

/* ---- 畫面 ---- */
const tryList=()=>['race','hair','outfit','hat','back','hand'].map(s=>look[s]).filter(id=>!own(id));
const tag=id=>{const p=priceOf(id);return own(id)?'':!p?'':p.left===0?'已兌完':num(p.price)+' 點'};
const cards=(l,on)=>l.map(x=>`<button type="button" class="av-card${on(x)?' on':''}" data-item="${x.id}" aria-pressed="${!!on(x)}"><canvas data-c="${x.id}" aria-hidden="true"></canvas><b>${esc(x.name)}</b><small class="${own(x.id)?'own':''}">${making()?'':on(x)&&own(x.id)?'使用中':tag(x.id)}${priceOf(x.id)&&!own(x.id)&&priceOf(x.id).left>0?`，剩 ${priceOf(x.id).left}`:''}</small></button>`).join('');
const all=s=>N.ITEMS[s].map(x=>BY[x[0]]),mine=s=>all(s).filter(x=>own(x.id)),sold=s=>all(s).filter(x=>priceOf(x.id)&&!own(x.id));
const swatch=(list,k,v,g)=>`<div class="av-sw" role="group" aria-label="${g}">${list.map((c,i)=>`<button type="button" data-${k.startsWith('p:')?'pc':'color'}="${k.replace('p:','')}" data-v="${i}" aria-pressed="${i===v}" aria-label="${esc(c[0])}" title="${esc(c[0])}" style="background:hsl(${c[1]} ${c[2]}% ${c[3]}%)"></button>`).join('')}</div>`;
const slotsOf=()=>making()?MAKE:tab==='shop'?SHOP.filter(([k])=>sold(k).length):WEAR.filter(([k])=>mine(k).filter(x=>!/none$/.test(x.id)).length>1||/^(hat|back|hand)$/.test(k)&&mine(k).length>1);
function paint(){
  const m=member(),inn=authed(),mk=making(),done=!!(m&&data.created);if(tab==='home'&&!phone())tab='perk';
  lobby(done);
  const hasBag=!!(m&&data.bag);
  if(tab==='box'&&m&&done&&!data.box||/^(hunt|mine|purse)$/.test(tab)&&m&&done&&!data.hunt)tab='task';if(tab==='shop'&&ready&&!shopOn()||tab==='bag'&&m&&!hasBag||/^(craft|trade|season)$/.test(tab)&&m&&!data.craft)tab='task';
  $('avPoints').textContent=m?num(data.points):'';$('gCoins').hidden=!done;if(done&&data.bag){$('gShard').textContent=num(have('shard'));$('gTicket').textContent=num(have('ticket'))}$('gName').textContent=done?(activePet()?'和'+activePet().name+'一起逛村子':'歡迎回來'):mk?'先選定你的角色':inn?'讀取中…':'登入就能開始玩';
  {const n=done&&data.nick,b=$('gNick');b.hidden=!n;$('gName').hidden=!!n;if(n){b.children[0].textContent=n.show;b.children[1].textContent=n.nick?'改名':'取名字';b.children[1].className=n.nick?'pen':'';b.children[1].hidden=!!n.nick&&!n.tickets&&!n.sell;b.setAttribute('aria-label',(n.nick?'人物名稱 ':'還沒取名，現在顯示 ')+n.show)}ISLAND.name(n?n.show:'');if(window.POND)POND.name(n?n.show:'')}
  $('avLogin').hidden=$('gIntro').hidden=inn;$('avLoginText').textContent=expired?'登入已過期，請重新登入。':'任務、換裝和寵物都要先登入會員。';$('avLoginLink').href='./member.html?next='+HASH[tab];if(expired&&!inn&&!asked){asked=true;WANYE_LOGIN.open('登入已過期，請重新登入。登入後會回到這一頁。')}
  {const w=$('avWait');w.hidden=!inn||!!m||noServer;if(!w.hidden&&!w.firstElementChild&&window.G_LOAD)w.innerHTML=G_LOAD('正在走進頑夜村')}$('avSoon').hidden=!(inn&&noServer&&tab!=='task'&&!PLAYTAB.test(tab));
  $('avMake').hidden=!mk;const nav=done||inn&&noServer;$('avTabs').hidden=$('gDock').hidden=!nav;$('gShell').classList.toggle('solo',!nav);$('gWin').hidden=!(nav||mk);$('gTitle').textContent=mk?'選定你的角色':TITLE[tab];zone(done);if(window.G_NAV)G_NAV();
  $('avDay').hidden=!/^(daily|task|today|guess|ad)$/.test(tab)||$('avTabs').hidden;document.querySelectorAll('[data-tab]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.tab===tab);if(b.dataset.tab==='shop')b.hidden=!shopOn();if(b.dataset.tab==='bag')b.hidden=!hasBag;if(/^(hunt|mine|purse)$/.test(b.dataset.tab))b.hidden=!(m&&data.hunt);if(b.dataset.tab==='box')b.hidden=!(m&&data.box&&data.box.on);if(/^(craft|trade|season)$/.test(b.dataset.tab))b.hidden=!(m&&data.craft)});
  $('avGender').querySelectorAll('[data-gender]').forEach(b=>b.setAttribute('aria-pressed',picked&&+b.dataset.gender===look.gender));
  const dayOn=(done||inn&&noServer)&&PLAYTAB.test(tab)?tab:'';if(dayOn!==(window.PLAY_ON||'')||$('avPlay').hidden===!!dayOn){$('avPlay').hidden=!dayOn;window.PLAY_ON=dayOn;window.dispatchEvent(new CustomEvent('wanye:play',{detail:dayOn}))}
  if(window.TOP_DEX)TOP_DEX.show($('avDex'),dayOn==='top');
  {const v=VXT.test(tab)&&done;$('avVx').hidden=!v;vxShow(v?tab:'');const pk=tab==='perk'&&nav;$('avPerk').hidden=!pk;const gs=!nav&&!mk;$('gGuest').hidden=!gs;PERK.show(gs?$('gGuest'):$('avPerk'),pk||gs)}
  $('avTasks').hidden=!((done||inn&&noServer)&&tab==='task');$('avLook').hidden=!(mk&&picked||done&&(tab==='look'||tab==='shop'));$('avPet').hidden=!(done&&tab==='pet');$('avBox').hidden=!(done&&tab==='box');$('avHunt').hidden=!(done&&tab==='hunt');$('avMineral').hidden=!(done&&tab==='mine');$('avPurse').hidden=!(done&&tab==='purse');$('avBag').hidden=!(done&&tab==='bag'&&hasBag);$('avCraft').hidden=!(done&&tab==='craft');$('avTrade').hidden=!(done&&tab==='trade');$('avSeason').hidden=!(done&&tab==='season');
  if(!$('avLook').hidden)paintLook();if(!$('avPet').hidden)paintPet();if(!$('avBox').hidden)BX.paintBox($('avBox'));HN.show($('avHunt'),done&&tab==='hunt');MN.show($('avMineral'),done&&tab==='mine');MN.purse($('avPurse'),done&&tab==='purse');$('avStore').hidden=!(done&&(tab==='store'||tab==='event'));ST.show($('avStore'),done&&(tab==='store'||tab==='event')?tab:'');HN.tell();{const f=done&&BX.free();document.querySelectorAll('.bx-n').forEach(e=>{e.hidden=!f;e.textContent=1;e.setAttribute('aria-label','今天有 1 個免費盲盒')});if(window.BOX_FREE!==(done&&data.box&&data.box.on?f:null)){window.BOX_FREE=done&&data.box&&data.box.on?f:null;window.dispatchEvent(new Event('wanye:box'))}}if(!$('avBag').hidden){paintBag();if($('avPrize').open)PRIZE_BAG.mount($('avPrize').lastElementChild)}if(!$('avCraft').hidden)paintCraft();if(!$('avTrade').hidden)paintTrade();if(!$('avSeason').hidden)paintSeason();if(done&&/^(season|trade|bag)$/.test(tab)&&data.craft)loadExtra();
  if(window.POND&&(done&&tab==='fish')!==POND.on()){const on=!POND.on();if(on)POND.me(look);POND.show(on);$('gLive').querySelector('span').textContent=on?`魚池 ${num(pondN+1)} 人`:'線上';pushSoon(60)}else if(inPond())POND.me(look);
  build();bar();icons();fly();head(mk?'look':tab);if(window.BGM)BGM.go(tab);
}
const TITLE={card:'卡牌館',me:'角色資訊',friend:'好友',guild:'公會',pvp:'對戰場',rank:'排行榜',mail:'信箱',story:'冒險手冊',ad:'看廣告領獎',farm:'農場',coin:'逆轉幣對戰',forge:'鐵匠鋪',daily:'每日中心',perk:'商店街',home:'頑夜村',store:'補給站',event:'門市活動',hunt:'野外打怪',mine:'礦坑',purse:'錢包與兌換所',box:'盲盒',today:'刮刮樂',guess:'猜商品',news:'今日賞況',top:'陀螺場',fish:'釣魚',task:'任務',pack:'卡片冊',goods:'換真商品',shelf:'展示櫃',temple:'頑夜廟',season:'季票與回饋',pet:'寵物',look:'衣櫃',bag:'背包',craft:'合成工坊',trade:'雜貨店',shop:'點數造型'};
/* v28.12.98 五大分區：底部按鈕亮哪一個、每一區自己的顏色 */
const ZONE={perk:['perk','news','store','event','goods','season','trade','shop'],adv:['hunt','mine','card','top','coin'],life:['farm','fish','temple','box','pack','shelf'],grow:['pet','look','bag','forge','craft','purse'],soc:['friend','guild','pvp','rank','me'],play:['daily','task','today','guess','story','mail','ad']},zoneOf=t=>Object.keys(ZONE).find(k=>ZONE[k].includes(t))||'home';let fxTab='';
function zone(done){const z=zoneOf(tab);document.body.dataset.zone=z;document.querySelectorAll('#gDock [data-hub]').forEach(b=>b.classList.toggle('on',b.dataset.hub===z));if(done){if(fxTab&&fxTab!==tab&&window.TAB_FX)TAB_FX(tab,TITLE[tab]);fxTab=tab}}
/* 農場、逆轉幣、鐵匠鋪、每日：用到才下載。主畫面閒下來先抓好，點進去就不用等 */
const VXT=/^(card|farm|coin|forge|daily|me|friend|guild|pvp|rank|mail|story|ad)$/,VXP={},VXN={farm:'FARM',coin:'COIN',forge:'FORGE',daily:'DAILY',me:'ME',friend:'FRIEND',guild:'GUILD',pvp:'PVP',rank:'RANK',mail:'MAIL',story:'STORY',ad:'AD',card:'CARD',cgplay:'CGPLAY',world:'WORLD'},SOCT=/^(world|card|cgplay|me|friend|guild|pvp|rank|mail|story|ad)$/,VXF={me:'social',friend:'social',guild:'social',rank:'social',mail:'social',ad:'social'},js=n=>js[n]||(js[n]=new Promise((ok,no)=>{const e=document.createElement('script');e.src={vx:'./vx-v281298.js?v=281429b',farm:'./farm-v281298.js?v=281470a',coin:'./coin-v281300.js?v=281416a',social:'./social-v281300.js?v=281479d',pvp:'./pvp-v281300.js?v=281451a',story:'./story-v281300.js?v=281461a',cgcore:'./cg-core-v281400.js?v=281400b',card:'./cg-v281400.js?v=281405c',cgplay:'./cg-play-v281400.js?v=281416a',wdfx:'./world-fx-v281453.js?v=281461a',wdjob:'./world-job-v281460.js?v=281460a',wdmap:'./world-map-v281460.js?v=281477b',wdquest:'./world-quest-v281470.js?v=281476b',wdmore:'./world-more-v281477.js?v=281479a',wdchat:'./world-chat-v281478.js?v=281480a',wdplay:'./world-play-v281476.js?v=281477b',wdon:'./world-online-v281480.js?v=281486a',wdgacha:'./world-gacha-v281480.js?v=281480a',wdtown:'./world-town-v281470.js?v=281480a',world:'./world-v281451.js?v=281486a',forge:'./forge-v281298.js?v=281298c',daily:'./daily-v281298.js?v=281431a'}[n];e.onload=ok;e.onerror=()=>{delete js[n];e.remove();no(Error('頁面沒有下載完成，請檢查網路再試一次。'))};document.head.append(e)}));
window.VX_NEED=()=>js('vx');
const NAME98={'use.g5':['神話裝備箱','chest:0'],'use.gold':['金幣袋','bag:2'],'use.xp':['經驗藥水','bottle:4'],'use.book3':['自選技能書','tome:2'],'use.reset':['能力重置卷軸','tome:0'],'use.rejob':['轉職卷軸','tome:1'],'use.fert':['高速肥料','bag:3'],'use.seed':['黃金種子','leaf:1'],'use.month':['村長月卡','tome:6'],coin:['幸運幣','coin'],ticket:['普通抽獎券','ticket'],ncoin:['頑夜幣','gcoin'],'use.g4':['傳說裝備箱','chest:2'],'use.cap':['逆轉幣膠囊','gem:0'],'use.cards':['卡牌補充包券','trade'],'mat.moon':['月光石','moon:3'],'mat.ore':['夜礦','ore:7'],'mat.herb':['香草葉','leaf:3'],'mat.yarn':['棉線','yarn:6'],'mat.wood':['軟木','wood:1'],'mat.gear':['齒輪','gear:1'],'mat.potion':['魔法藥水','bottle:5'],'mat.cloth':['彩布','cloth:4'],'mat.star':['星砂','star:2'],'snack.cookie':['小餅乾','cookie:1'],'snack.cake':['草莓蛋糕','cake:6'],'snack.meal':['豪華大餐','dish:4'],'use.energy':['體力飲料','bottle:3'],'use.dust':['鐵屑包','bag:7'],'use.book':['技能書包','tome:4'],'use.g3':['史詩裝備箱','chest:5'],boxkey:['盲盒券','boxkey'],shard:['抽獎券碎片','shard'],chest:['寶箱','chest:2']},it98=id=>(member()&&data.bag&&data.bag.items.find(x=>x.id===id))||(NAME98[id]?{name:NAME98[id][0],icon:NAME98[id][1]}:{name:id,icon:id});
const ext98=()=>{const o={};try{const c=JSON.parse(localStorage.getItem('wanye:play2')||'null'),d=c&&c.token===token()&&c.d.day===new Date(Date.now()+288e5).toISOString().slice(0,10)?c.d:null;if(d){o.scratch=d.scratch&&d.scratch.done?1:0;o.top=d.top?(d.top.max||3)-d.top.left+(d.top.boss&&d.top.boss.done?1:0):0;o.pray=d.temple&&d.temple.asked&&Object.keys(d.temple.asked).length?1:0;o.fish=d.fish&&d.fish.cast&&d.fish.ready-d.fish.minutes*6e4>Date.parse(d.day+'T00:00:00+08:00')?1:0}}catch(e){}if(member())o.feed=data.pets.some(p=>p.fedToday)?1:0;return o};
let ax98=null,soft98=0;const softRefresh=()=>{clearTimeout(soft98);soft98=setTimeout(()=>HN.core.idle().then(refresh),1200)};const AX98=()=>ax98||(ax98={esc,num,still,H:HN.core,say,snd,have,rid:()=>rid(),ws:p=>WANYE_RPC.write('worldShopV281445',[token(),device(),p],30000),liveNow:()=>pushSoon(0,true),chatPut(m){if(m&&!chatMsgs.some(x=>x.n===m.n)){chatMsgs.push(m);chatPaint(true);rtC++;rtSend()}},own:id=>own(id),lname:id=>BY[id]?BY[id].name:id,name:id=>it98(id).name,pic:id=>picOf(it98(id).icon),take:(id,n)=>{if(HN.core.local())return;const x=member()&&data.bag&&data.bag.items.find(y=>y.id===id);if(x)x.qty-=n},refresh:()=>softRefresh(),ext:ext98,hero:heroPic,token,device,look:()=>look,nick:()=>member()&&data.nick?data.nick.show:'',title:()=>lobby(true),page:n=>vxGet(n),ti:tiPic,mine:()=>MN.core,win:winIn,winOut,petPic(){const p=activePet();if(!p||petOut(p.id))return null;const k=JSON.stringify([p.look,p.kind,p.adult]);if(petK!==k){petK=k;petC=[0,1].map(f=>tex(petS(p,p.adult?2:1,f)))}return petC},tabs(){const l=[];document.querySelectorAll('#avTabs>[data-h]').forEach(b=>{if(b.tagName==='P')l.push({h:b.textContent,l:[]});else if(!b.hidden&&!b.dataset.world&&!b.matches('[data-world]')&&l.length){const c=b.querySelector('canvas'),n=b.querySelector('.g-n');l[l.length-1].l.push({t:b.dataset.tab||'',u:b.getAttribute('href')||'',i:c?c.dataset.ti:'',n:[...b.childNodes].filter(x=>x.nodeType===3).map(x=>x.data).join('').trim(),b:n&&!n.hidden?n.textContent:''})}});return l},coupons:()=>(extra&&extra.coupons)||[],me:()=>meId,folk:()=>roster,ask:()=>ask(),moved:()=>pushSoon(RT.ok?1500:200),chat:{list:()=>chatMsgs,send:t=>chatSend(t),on:()=>!$('gTalk').hidden,err:()=>$('gErr').textContent,report(n){const m=chatMsgs.find(x=>x.n===n);if(m)hushAll(m.id);chatMsgs=chatMsgs.filter(x=>x.n!==n);chatPaint();return WANYE_RPC.write('reportVillageChatV281256',[token(),device(),n],25000).catch(()=>{})}},farm:id=>{openTab('farm');vxGet('farm').then(p=>p.visit(id))},pvp:id=>{openTab('pvp');vxGet('pvp').then(p=>p.friend(id))}});
const vxGet=async n=>{await js('vx');if(SOCT.test(n)){await js('social');SOC.init(AX98())}if(n==='card')await js('cgcore');if(n==='cgplay')await vxGet('card');if(n==='world'){await js('wdfx');await Promise.all([js('wdjob'),js('wdmap'),js('wdquest'),js('wdplay'),js('wdchat'),js('wdmore'),js('wdon'),js('wdgacha'),js('wdtown')])}await js(VXF[n]||n);return VXP[n]||(VXP[n]=window['PAGE_'+VXN[n]](AX98()))};let vxOn='';
function vxShow(n){if(vxOn&&vxOn!==n&&VXP[vxOn])VXP[vxOn].show($('avVx'),false);const same=vxOn===n;vxOn=n;if(!n)return;if(VXP[n]){if(!same)VXP[n].show($('avVx'),true);return}if(same)return;$('avVx').innerHTML=window.G_LOAD?G_LOAD('正在打開'+TITLE[n],n):'讀取中…';vxGet(n).then(p=>{if(vxOn===n)p.show($('avVx'),true)},e=>{if(vxOn===n){vxOn='';$('avVx').innerHTML='<p class="av-lead">'+esc(e.message)+'</p><button class="av-btn go" type="button" data-tab="'+n+'">再試一次</button>'}})}
const fmDots=()=>{const d=member()&&HN.core.data(),f=d&&d.farm,t=f?Date.now()+(d.off||0):0,k=f?f.plots.filter(q=>q.c>=0&&t>=q.ripe).length:0;document.querySelectorAll('.fm-n').forEach(e=>{e.hidden=!k;e.textContent=k;e.setAttribute('aria-label',k+' 塊作物成熟了')})};
addEventListener('wanye:hunt',fmDots);addEventListener('wanye:vx',fmDots);setInterval(()=>{if(!document.hidden)fmDots()},20000);
/* v28.12.99 還沒做完的事：小字輪流提醒，點了就過去 */
let todoI=0,todoL=[];
function todo99(){const e=$('gTodo');if(!e)return;const l=[],m=member()&&data.created;if(m){if(data.nick&&!data.nick.nick)l.push(['還沒取人物名稱','nick']);if(VXP.story){const q=VXP.story.now();if(q)l.push([(q.v>=q.need[1]?'主線完成，來領獎：':'主線：')+q.ask+(q.need[1]>1?` ${q.v}/${q.need[1]}`:''),'story'])}if(window.SOC&&SOC.d){const q=SOC.left();if(q.mail)l.push(['信箱有 '+q.mail+' 份禮物','mail']);if(q.friend)l.push(['好友有新消息','friend']);if(q.guild)l.push(['公會首領還沒打','guild']);if(q.ad)l.push(['看廣告領獎，還有 '+q.ad+' 則','ad'])}if(VXP.card)l.push(...VXP.card.left());l.push(['邀請好友，兩邊都有抽獎券','task']);if(!data.followed)l.push(['追蹤、訂閱我們，拿抽獎券','task']);if(data.box&&data.box.on&&data.box.free)l.push(['免費盲盒還沒開','box']);const h=HN.core.data(),c=h&&h.coin,f=h&&h.farm,t=h?Date.now()+(h.off||0):0;if(c&&c.free)l.push(['免費逆轉幣膠囊還沒開','coin']);if(c&&c.day&&!c.day.done)l.push(['今天的逆轉幣挑戰者還沒打','coin']);if(f){const k=f.plots.filter(q=>q.c>=0&&t>=q.ripe).length;if(k)l.push([k+' 塊作物可以收成','farm'])}const s=window.STORE_NOW&&STORE_NOW(),x=s&&s.ex;if(x&&x.flip&&x.flip.ids.length)l.push(['結帳翻牌還有 '+x.flip.ids.length+' 次','event']);if(VXP.daily)VXP.daily.left().forEach(q=>l.push([q[1]==='daily'?q[0]:'還沒做：'+q[0],q[1]]))}todoL=l;e.hidden=!l.length;if(!l.length)return;const hm=tab==='home';e.classList.toggle('hm',hm);e.classList.toggle('min',!hm&&todoI%5>1);const q=l[(hm?todoI:Math.floor(todoI/5))%l.length];if(e.dataset.k!==q[0]+l.length){e.dataset.k=q[0]+l.length;e.dataset.goto=q[1];e.innerHTML=`<i>${l.length}</i><span>${esc(q[0])}</span>`;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}
['wanye:hunt','wanye:vx','wanye:store','wanye:tasks-changed'].forEach(k=>addEventListener(k,()=>requestAnimationFrame(todo99)));setInterval(()=>{if(!document.hidden){todoI++;todo99()}},3600);
let warm98=false;addEventListener('wanye:hunt',()=>{if(warm98||!member()||!data.created||!HN.core.data())return;warm98=true;setTimeout(()=>{vxGet('daily').then(p=>{p.tell();todo99()}).catch(()=>{warm98=false});['farm','coin','forge'].forEach((n,i)=>setTimeout(()=>{js('vx').then(()=>js(n)).catch(()=>{})},900+i*500));setTimeout(()=>vxGet('story').then(p=>{p.tell();SOC.load();first300()}).catch(()=>{}),2600);setTimeout(()=>vxGet('pvp').catch(()=>{}),4200);setTimeout(()=>vxGet('card').then(()=>js('cgplay')).catch(()=>{}),5600)},2200)});

/* v28.13.00 夥伴：紅點、村子連線帶來的新信件和對戰邀請 */
const socTell=()=>{if(!window.SOC)return;const q=SOC.left();[['ml-n',q.mail],['fr-n',q.friend],['gu-n',q.guild],['ad-n',q.ad],['sc-n',q.friend+q.guild]].forEach(([c,k])=>document.querySelectorAll('.'+c).forEach(e=>{e.hidden=!k;e.textContent=k}));requestAnimationFrame(todo99)};addEventListener('wanye:social',socTell);
/* v28.14.05 別人直接敲過來的：對戰邀請、加好友 */
setInterval(()=>{const e=HN&&HN.core.env&&HN.core.env(),h=!(e&&e.wd);document.querySelectorAll('.g-world').forEach(b=>{if(b.hidden!==h)b.hidden=h});if(!h)modeAsk()},1500);
addEventListener('wanye:signal',e=>{const q=e.detail;if(!member()||!data.created)return;if(q.type==='i')return q.tk.startsWith('c0de0b05')?void vxGet('world').then(p=>p.invited({tk:q.tk,by:q.by})).catch(()=>{}):void vxGet('pvp').then(p=>p.invited({tk:q.tk,by:q.by})).catch(()=>{});if(q.type==='f'||q.type==='a')vxGet('friend').then(()=>SOC.load(true)).then(()=>{const l=SOC.d?q.type==='f'?SOC.d.asks:SOC.d.friends:[],c=l.find(x=>x.id===q.by);if(c){snd('bell');say(q.type==='f'?c.name+' 想加你好友，到「好友」答應他。':c.name+' 答應了，你們是好友了！')}}).catch(()=>{})});
let scAll='';function scTake(c){if(!c)return;if(c.inv)vxGet('pvp').then(p=>p.invited(c.inv)).catch(()=>{});let old='';try{old=localStorage.getItem('wanye:scAll')||''}catch(e){}if(c.n||c.all&&c.all!==old&&c.all!==scAll){scAll=c.all;try{localStorage.setItem('wanye:scAll',c.all)}catch(e){}if(window.SOC)SOC.load(true)}}
/* 第一次進來：先取名，再開始主線。老玩家沒取名的，每天提醒一次 */
let asked300=false;function first300(now){if(!member()||!data.created||document.querySelector('dialog[open]')||!now&&!/^(home|perk)$/.test(tab)/* 正在開箱、換裝、打怪時不跳出來打斷 */)return setTimeout(()=>first300(now),4000);if(asked300&&!now)return;asked300=true;const day=new Date(Date.now()+288e5).toISOString().slice(0,10);let last='';try{last=localStorage.getItem('wanye:nkAsk')||''}catch(e){}
  const intro=()=>{let k='';try{k=localStorage.getItem('wanye:syIntro')}catch(e){}if(k||document.querySelector(".wd")||!phone()&&tab!=='perk'||VXT.test(tab))return;try{localStorage.setItem('wanye:syIntro','1')}catch(e){}if(VXP.story)VXP.story.intro()};
  if(data.nick&&!data.nick.nick&&(now||last!==day)){try{localStorage.setItem('wanye:nkAsk',day)}catch(e){}askNick();const d=document.querySelector('dialog.nk');if(d)d.addEventListener('close',()=>setTimeout(intro,500))}else intro()}
const askNick=()=>NICK.open(data.nick,{say,done:r=>{data.nick=r.name;if(r.points!==undefined)data.points=r.points;paint();pushSoon(0,true);refresh()}});

/* 視窗標題的圖示、狀態列的大頭照 */
let faceKey='';
function head(k){
  const src=document.querySelector(`#avTabs [data-ti="${k}"]`),c=$('gIcon');if(k==='top'&&window.PX_TOP)PX_TOP(['c.star','a.round','r.4','t.flat'],c);else if(src&&src.width>1){c.width=src.width;c.height=src.height;c.style.imageRendering=src.style.imageRendering;c.getContext('2d').drawImage(src,0,0)}
  const f=JSON.stringify(look);if(f!==faceKey){faceKey=f;const c=$('gFace'),q=N.portrait(N.lookDNA(look),192);c.width=c.height=192;c.classList.add('pt');c.getContext('2d').drawImage(q,0,0)}
}
/* 換分頁後，畫面太下面就捲回視窗開頭；本來就看得到就不動 */
function toWin(smooth){if(document.body.classList.contains('g-m')&&tab!=='fish'){scrollTo(0,0);const w=$('gWin');w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');return}if(tab==='fish')scrollTo({top:0,behavior:smooth&&!still?'smooth':'auto'});else if($('gShell').getBoundingClientRect().top<60)$('gShell').scrollIntoView({behavior:smooth&&!still?'smooth':'auto',block:'start'});const w=$('gWin');w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop')}
function menu(on,hub=''){document.body.classList.toggle('g-open',on);document.body.dataset.hub=on?hub:'';$('gMore').setAttribute('aria-expanded',on&&!hub);document.querySelectorAll('#gDock [data-hub]').forEach(b=>b.setAttribute('aria-expanded',on&&b.dataset.hub===hub))}
/* 分頁圖示只畫一次；寵物和衣櫃用自己的 */
let drawn='',howTi=null;const tiM=new Map(),tiPic=k=>{let c=tiM.get(k);if(!c){c=document.createElement('canvas');c.width=c.height=1;if(!howTi)icons();try{howTi[k](c)}catch(e){}tiM.set(k,c)}return c};
function icons(){
  const k=JSON.stringify([!!member(),look,activePet()&&activePet().look]);if(k===drawn)return;drawn=k;
  const vxi=f=>c=>js('vx').then(()=>{const s=f();c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)}).catch(()=>{}),how={world:worldIcon,...Object.fromEntries(['card','friend','guild','pvp','rank','mail','story','ad','soc','me'].map(k=>[k,c=>tex(sico(k),c)])),farm:vxi(()=>VX.fruit(2)),coin:vxi(()=>VX.coin('b01',2,false,96)),forge:c=>tex(icon('gem:4'),c),daily:c=>tex(icon('star:2'),c),perk:c=>tex(icon('bag:0'),c),buy:c=>tex(icon('bag:0'),c),kuji:c=>tex(icon('chest:6'),c),chest:c=>tex(icon('chest:2'),c),ticket:c=>tex(icon('ticket'),c),home:c=>{const m=new Image();m.onload=()=>{c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0)};m.src='./assets/village-icon-281297.png'},store:c=>tex(icon('chest:2'),c),event:c=>tex(icon('chest:0'),c),temple:c=>TEMPLE.icon(c),ximen:c=>{c.width=c.height=96;if(window.LIME)LIME.draw(c.getContext('2d'),48,92,84,{pose:'cap'})},guide:c=>tex(icon('tome:3'),c),gold:c=>{const s=HN_ART.coin('gold');c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)},loot:c=>{const s=HN_ART.coin('box');c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)},mine:c=>tex(icon('ore:4'),c),purse:c=>tex(icon('coin'),c),hunt:c=>{const m=HN_ART.mob(8),g=c.getContext('2d');c.width=m.width;c.height=m.height;g.drawImage(m,0,0)},box:c=>BX.boxArt(c),today:c=>tex(icon('ticket'),c),guess:c=>PX_BOX('公仔',c),news:c=>tex(icon('chest:6'),c),top:c=>PX_TOP(['c.star','a.round','r.4','t.flat'],c),fish:c=>{const f=document.createElement('canvas');PX_FISH('f05',f);const z=f.width/46;c.width=30*z;c.height=26*z;c.getContext('2d').drawImage(f,-8*z,-3*z)},task:c=>tex(icon('star:6'),c),pack:c=>PX_BOX('卡牌',c),goods:c=>PX_BOX('公仔',c),season:c=>tex(icon('coupon'),c),pet:c=>{const p=activePet();tex(p?petS(p,2,0):N.pet(N.petLookDNA({kind:'pet.cat',acc:'acc.none',c:3,c2:0}),2,0),c)},look:c=>tex(doll(look),c),bag:c=>tex(icon('bag:1'),c),craft:c=>tex(icon('gear:1'),c),trade:c=>tex(icon('shard'),c),ticket:c=>tex(icon('ticket'),c),shelf:c=>PX_BOX('娃娃',c),shop:c=>tex(icon('vip'),c)};
  howTi=how;tiM.clear();document.querySelectorAll('[data-ti]').forEach(c=>{try{how[c.dataset.ti](c)}catch(e){}});
}
/* 夥伴、信箱、手冊的圖示 */
function sico(k){const S=N.Sprite(32,32),R=(h,q,l)=>N.ramp(h,q,l),o=(x,y,a,b,c,z)=>S.part(N.oval(x,y,a,b),c,z||{sh:1,hi:2}),W=R(215,22,94),G=R(43,88,58),RD=R(354,74,56),B=R(214,74,58),V=R(264,60,62),SK=R(24,78,84);
  if(k==='mail'){S.part([[3,8],[29,8],[29,26],[3,26]],W,{sh:2,hi:2});S.line([[4,9],[16,18]],B,2);S.line([[16,18],[28,9]],B,2);o(16,18,4,4,RD);S.stamp(15,16,['w.w','www','.w.'],{w:[W,5]})}
  else if(k==='rank'){S.part([[8,4],[24,4],[23,15],[18,20],[14,20],[9,15]],G,{sh:2,hi:3});S.line([[8,6],[4,8]],G,3);S.line([[4,8],[9,14]],G,3);S.line([[24,6],[28,8]],G,3);S.line([[28,8],[23,14]],G,3);S.part([[14,20],[18,20],[18,24],[14,24]],G,{sh:0});S.part([[9,24],[23,24],[23,28],[9,28]],R(24,48,42),{sh:1});S.stamp(14,8,['.w..','www.','www.','w.w.'],{w:[W,5]})}
  else if(k==='pvp'){for(const f of[x=>x,x=>32-x]){S.part([[f(5),3],[f(9),4],[f(23),20],[f(20),23],[f(4),8]],f===undefined?W:R(210,30,84),{sh:1,hi:3});S.line([[f(16),25],[f(25),16]],G,3);S.part([[f(22),21],[f(27),26],[f(25),29],[f(20),24]],R(24,50,40),{sh:0})}}
  else if(k==='guild'){S.part(N.spline([[16,2,1],[28,6,1],[27,18],[16,30,1],[5,18],[4,6,1]]),B,{sh:2,hi:2});S.line([[16,4],[16,27]],W,4);S.line([[6,13],[26,13]],W,4);o(16,13,4.4,4.4,G)}
  else if(k==='friend'||k==='soc'){[[10,B],[22,RD]].forEach(([x,c])=>{S.part(N.spline([[x-7,30,1],[x-6,20],[x,17],[x+6,20],[x+7,30,1]]),c,{sh:2});o(x,11,6,6,SK);S.part(N.spline([[x-6,11],[x-5,5],[x,3],[x+5,5],[x+6,11],[x+2,8],[x-3,8]]),x===10?R(24,50,40):G,{sh:1});S.dot(x-3,11,R(250,30,20),0);S.dot(x+2,11,R(250,30,20),0)});if(k==='friend'){S.part(N.spline([[16,29,1],[11,24],[13,21],[16,23],[19,21],[21,24]]),R(345,86,66),{sh:1,hi:3})}}
  else if(k==='story'){S.part([[4,5],[15,7],[15,28],[4,25]],W,{sh:2});S.part([[17,7],[28,5],[28,25],[17,28]],W,{sh:2});S.part([[14.6,6],[17.4,6],[17.4,29],[14.6,29]],V,{sh:0});[[6,11],[6,15],[6,19],[19,12],[19,16]].forEach(q=>S.line([[q[0],q[1]],[q[0]+6,q[1]+(q[0]<9?1:-1)]],V,3));S.part([[22,3],[26,3],[26,14],[24,12],[22,14]],RD,{sh:0})}
  else if(k==='card'){S.part([[3,10],[14,5],[21,24],[10,29]],B,{sh:2,hi:2});S.part([[6,11.5],[13,8.4],[18.4,22.6],[11.4,25.6]],W,{sh:1});S.part([[14,4],[28,7],[25,29],[11,26]],RD,{sh:2,hi:2});S.part([[16.4,7],[25.4,9],[23,26],[14,24]],W,{sh:1});o(19.6,16.5,4,4,G)}
  else if(k==='ad'){S.part(N.spline([[3,8],[8,6],[24,6],[29,8],[29,23],[24,25],[8,25],[3,23]]),R(228,40,34),{sh:2});S.part([[6,9],[26,9],[26,22],[6,22]],R(200,80,70),{sh:0,hi:3});S.part([[13,11],[21,15.5],[13,20]],W,{sh:0});S.line([[11,3],[15,6]],G,3);S.line([[21,3],[17,6]],G,3)}
  else{o(16,12,8,8,SK);S.part(N.spline([[7,13],[8,5],[16,2],[24,5],[25,13],[20,9],[12,9]]),R(24,50,40),{sh:2});S.part(N.spline([[5,31,1],[7,22],[16,19],[25,22],[27,31,1]]),B,{sh:2});S.dot(12,13,R(250,30,20),0);S.dot(19,13,R(250,30,20),0)}
  return S}
/* 正在存檔的按鈕轉圈圈，其他按鈕照常能按 */
function fly(){flying.forEach(sel=>{if(sel[0]==='[')document.querySelectorAll(sel).forEach(b=>b.classList.add('is-fly'))})}
function paintLook(){
  const list=slotsOf(),grid=$('avGrid');
  $('avNone').hidden=!!list.length;if(!list.length)$('avNone').innerHTML=tab==='shop'?'目前沒有可以兌換的商品。':'衣櫃裡還沒有其他造型。做任務拿材料，到工坊就能自己做一件。<br><button class="av-btn go" type="button" data-goto="craft" style="margin-top:10px">去工坊看看</button>';
  if(!list.some(x=>x[0]===slot))slot=list.length?list[0][0]:'';
  $('avSlots').innerHTML=list.map(([k,n])=>`<button type="button" data-slot="${k}" aria-pressed="${k===slot}">${n}</button>`).join('');
  if(!slot){grid.innerHTML='';return}
  if(slot==='color'){grid.className='av-colors';grid.innerHTML=COLOR.map(([k,n,l])=>`<div><h3>${n}</h3>${swatch(l,k,look[k],n)}</div>`).join('');return}
  grid.className='av-grid';
  if(slot==='face'){grid.innerHTML=N.FACE.map((n,i)=>`<button type="button" class="av-card${look.face===i?' on':''}" data-color="face" data-v="${i}" aria-pressed="${look.face===i}"><canvas data-f="${i}" aria-hidden="true"></canvas><b>${n}</b></button>`).join('');grid.querySelectorAll('[data-f]').forEach(c=>tex(doll({...look,face:+c.dataset.f}),c));return}
  const items=tab==='shop'&&!making()?sold(slot):mine(slot);
  grid.innerHTML=cards(items,x=>look[slot]===x.id);
  const cur=activePet()||{kind:'pet.cat',look:{c:0,c2:1,mark:0,eye:0}};
  grid.querySelectorAll('[data-c]').forEach((c,i)=>slot==='room'?PX_ROOM(c.dataset.c,c):tex(slot==='kind'?N.pet(N.petLookDNA({kind:c.dataset.c,acc:'acc.none',c:[4,9,2,10,6,3,5,1,0][i%9],c2:[0,7,5,4][i%4],mark:i%3===1?1:0,eye:i%5}),2):slot==='acc'?N.pet(N.petLookDNA({...cur.look,kind:cur.kind,acc:c.dataset.c}),2):doll({...look,[slot]:c.dataset.c}),c));
}
/* v28.14.28 寵物裝飾：直接點圖片就換上，不用下拉選單 */
const accHtml=p=>{const l=N.ITEMS.acc.map(x=>BY[x[0]]).filter(x=>x&&own(x.id));return `<div class="pt-rooms pt-acc">${l.map(x=>`<button type="button" data-acc="${x.id}" data-id="${esc(p.id)}" aria-pressed="${(p.look.acc||'acc.none')===x.id}"><canvas data-accpic="${x.id}" data-id="${esc(p.id)}" aria-hidden="true"></canvas>${x.id==='acc.none'?'不戴':esc(x.name)}</button>`).join('')}</div>${l.length<2?'<p class="note" style="margin-top:8px">還沒有裝飾，從盲盒和親密度獎勵拿。</p><button class="av-btn" type="button" data-goto="box">去開盲盒</button>':'<p class="note" style="margin-top:8px">點一下就換上，馬上存好。</p>'}`};
const accPics=root=>root.querySelectorAll('[data-accpic]').forEach(c=>{const p=data.pets.find(x=>x.id===c.dataset.id);if(p)tex(petS({...p,look:{...p.look,acc:c.dataset.accpic}},p.adult?2:1,0),c)});
function accOpen(id){const p=data.pets.find(x=>x.id===id);if(!p)return;const d=$('avDlgBody');d.innerHTML=`<h2>${esc(p.name)}的裝飾</h2>${accHtml(p)}<div class="av-row"><button class="av-btn go" type="button" data-close>好了</button></div>`;accPics(d);$('avDlg').setAttribute('aria-label','換裝飾');if(!$('avDlg').open)$('avDlg').showModal();d.dataset.accof=id}
function dress(id,acc){const p=data.pets.find(x=>x.id===id),x=BY[acc];if(!p||!x)return;if((p.look.acc||'acc.none')===acc)return;snd('get');say(acc==='acc.none'?p.name+'的裝飾拿下來了。':p.name+'戴上'+x.name+'了。');put('dress'+id,'petActionV281237',[{petId:id,action:'dress',acc}],()=>{p.look.acc=acc});if($('avDlg').open&&$('avDlgBody').querySelector('[data-acc]'))accOpen(id)}
/* 換裝：全部是自己的就自動存，不用再按儲存 */
let wearT=0,hand98=false;
const saveLook=t=>{clearTimeout(wearT);wearT=0;if(!member()||!data.created||making()||tryList().length)return;const v=JSON.parse(JSON.stringify(look)),k=JSON.stringify(orderLook(v));if(k===saved)return;saved=k;hand98=false;say(t||'換好了。');put('save','saveMyAvatarV281237',[v])};
const wearSoon=()=>{clearTimeout(wearT);wearT=0;if(hand98||!member()||!data.created||making()||tryList().length)return;wearT=setTimeout(()=>{saveLook();bar()},650)};
addEventListener('pagehide',()=>{if(wearT)saveLook()});
function wearNow(id,off){const x=BY[id];if(!x)return;look={...look,[x.slot]:off?x.slot+'.none':id};if(tryList().length){openTab('look');return}snd('get');saveLook(off?x.name+'脫下來了。':'穿上'+x.name+'了。');paint()}
function paintPet(){
  const m=member(),egg=m&&data.egg,box=$('avMine');let h='';
  if(egg)h+=`<div class="av-egg"><canvas id="avEgg" aria-hidden="true"></canvas><div><h3>${egg.now?'孵出來了：'+esc(BY[egg.now.kind].name):'你有一顆免費寵物蛋'}</h3>${egg.now?`<p>${N.PETC[egg.now.look.c][0]}色，${N.MARK[egg.now.look.mark]}，稀有度：${N.RARE[egg.now.look.rare]}。還能重抽 ${egg.left} 次，重抽後這隻就不見了。</p><label for="avEggName">幫牠取名（最多 8 個字，之後不能改）</label><input id="avEggName" maxlength="8" autocomplete="off" placeholder="${esc(BY[egg.now.kind].name)}"><div class="av-row"><button class="av-btn go" type="button" data-hatch="keep"${hold()}>留下牠</button><button class="av-btn" type="button" data-hatch="roll"${!egg.left?' disabled':''}>重抽</button></div>`:`<p>孵化後可以免費重抽 ${egg.left} 次，選一隻留下。</p><button class="av-btn go" type="button" data-hatch="roll"${hold()}>${busy?'孵化中…':'孵化'}</button>`}</div></div>`;
  if(m&&data.pets.length)h+=`<h2>我的寵物</h2><div class="av-pets">${data.pets.map(p=>`<article class="${p.id===data.petId?'on':''}"><canvas data-p="${esc(p.id)}" aria-hidden="true"></canvas><div><h3>${esc(p.name)}</h3><p>${esc(BY[p.kind]?.name||'寵物')}${p.look.rare?'，'+N.RARE[p.look.rare]:''}</p><p>${p.adult?'已經長大了':`幼年，再餵 ${p.need-p.growth} 天長大`}</p><div class="av-row"><button class="av-btn" type="button" data-pet="feed" data-id="${esc(p.id)}"${p.fedToday||petOut(p.id)?' disabled':''}>${petOut(p.id)?'探險中':p.fedToday?'今天餵過了':'餵食'}</button>${p.bathedToday===undefined?'':`<button class="av-btn" type="button" data-pet="bath" data-id="${esc(p.id)}"${p.bathedToday||petOut(p.id)?' disabled':''}>${petOut(p.id)?'探險中':p.bathedToday?'今天洗過了':'洗澡'}</button>`}${p.id===data.petId?'<span class="av-now">跟著你</span>':`<button class="av-btn" type="button" data-pet="use" data-id="${esc(p.id)}"${hold()}>帶牠出門</button>`}</div><div class="av-row"><button class="av-btn" type="button" data-accopen="${esc(p.id)}">裝飾：${esc((BY[p.look.acc]||BY['acc.none']).name)}　更換</button></div></div></article>`).join('')}</div>`;
  h=BX.petHtml()+h.replace('<h2>我的寵物</h2>',data.box?'<h2>全部寵物和配件</h2>':'<h2>我的寵物</h2>');
  box.innerHTML=h;BX.room(box);pics(box);accPics(box);
  const e=$('avEgg');if(e)tex(egg&&egg.now?petS(egg.now,1,0):N.pet(N.petLookDNA({kind:'pet.cat',acc:'acc.none',c:3,c2:0,mark:1}),0,0),e);
  box.querySelectorAll('[data-p]').forEach(c=>{const p=data.pets.find(x=>x.id===c.dataset.p);tex(petS(p,p.adult?2:1,0),c)});
}
/* ---- 背包 ---- */
const WORN=new Set(['race','hair','outfit','hat','back','hand']),SLOT=Object.fromEntries(SHOP);
function bagList(){
  const wear=data.owned.map(id=>BY[id]).filter(x=>x&&!x.starter&&x.slot!=='kind').map(x=>({id:x.id,name:x.name,desc:SLOT[x.slot],icon:x.id,kind:'wear',slot:x.slot,qty:1}));
  const cps=((extra&&extra.coupons)||[]).map(c=>({id:c.id,name:c.name,desc:`${c.desc||`店面消費滿 ${num(c.min)} 元可用。`}${md(c.end)} 到期。結帳時報手機號碼，請店員幫你用。一筆限用一張。`,icon:'coupon',kind:'ticket',qty:1}));
  return [...data.bag.items,...cps,...wear];
}
function paintBag(){
  const list=bagList(),kinds=[['all','全部'],['use','道具'],['mat','材料'],['ticket','票券'],['wear','造型']],show=list.filter(x=>bagKind==='all'||x.kind===bagKind);
  $('avBagKinds').innerHTML=kinds.map(([k,n])=>`<button type="button" data-bagkind="${k}" aria-pressed="${k===bagKind}">${n} ${list.filter(x=>k==='all'||x.kind===k).length}</button>`).join('');
  const box=$('avBagGrid');
  box.innerHTML=show.map(x=>`<button type="button" class="av-slot" data-bagitem="${esc(x.id)}" aria-label="${esc(x.name)}，${num(x.qty)} 個"><canvas data-i="${esc(x.icon)}" aria-hidden="true"></canvas>${x.kind==='wear'?'':`<i>${x.qty>999?'999+':x.qty}</i>`}<b>${esc(x.name)}</b></button>`).join('');
  const cols=getComputedStyle(box).gridTemplateColumns.split(' ').length||4,rows=Math.max(3,Math.ceil(show.length/cols));
  box.insertAdjacentHTML('beforeend','<span class="av-slot" aria-hidden="true"></span>'.repeat(Math.max(0,rows*cols-show.length)));
  PX_SOON(box.querySelectorAll('canvas[data-i]'),'a','i',AVATAR_PIC);
  $('avBagNone').hidden=!!show.length;
  $('avBagLog').innerHTML=data.bag.log.length?data.bag.log.map(l=>`<li><span>${esc(l.at)}</span><b>${esc(l.name)}</b><em class="${l.delta>0?'in':''}">${l.delta>0?'+':''}${num(l.delta)}</em><span>${esc(l.source)}</span></li>`).join(''):'<li>還沒有紀錄。</li>';
}
function openItem(id){
  const x=bagList().find(i=>i.id===id);if(!x)return;
  const B=(d,t,m='',go=1)=>`<button class="av-btn${go?' go':''}" type="button" data-bagdo="${d}" data-id="${esc(x.id)}" data-m="${esc(m)}">${t}</button>`,pn=data.pets.find(p=>p.id===data.petId)||data.pets[0],care=data.box&&data.box.care;
  const act=/^use\./.test(x.id)?(data.hunt?B('use',x.qty>1&&!/^use\.(g\d|book3|re)/.test(x.id)?'全部使用':'使用'):''):x.slot==='acc'?data.pets.map(p=>p.look.acc===x.id?B('acc','從'+esc(p.name)+'拿下','-'+p.id,0):B('acc','給'+esc(p.name)+'戴上',p.id)).join(''):x.slot==='room'?(care?care.room===x.id?'<span class="av-now">正在使用</span>':B('room','換成這個小窩'):''):WORN.has(x.slot)?look[x.slot]===x.id?/^(hat|back|hand)$/.test(x.slot)?B('off','脫下','',0):'<span class="av-now">穿在身上</span>':B('wear','穿上'):/^snack\./.test(x.id)&&care&&pn&&x.qty>0?B('snack','餵'+esc(pn.name)+' 1 個'):'';
  const go=act?null:/^use\./.test(x.id)?['hunt','去打怪使用']:/^mat\./.test(x.id)?['craft','去合成工坊']:x.id==='rename'?['nick','去改名']:x.id==='shard'?['task','去合成抽獎券']:/^(g?ticket|ncoin)$/.test(x.id)?['timed','去選籤']:x.id==='boxkey'||x.id==='coin'?['box','去開盲盒']:/^snack\./.test(x.id)?['pet','去餵寵物']:x.kind==='wear'?(x.slot==='room'?['pet','去佈置小窩']:x.slot==='acc'?['pet','去幫寵物換上']:['look','去衣櫃換上']):null;
  $('avDlgBody').innerHTML=`<h2>${esc(x.name)}</h2><canvas id="avDlgPic" aria-hidden="true"></canvas><p class="av-sum">${x.kind==='wear'?'已擁有':`持有 <b>${num(x.qty)} 個</b>`}</p>${x.desc?`<p>${esc(x.desc)}</p>`:''}<div class="av-row"><button class="av-btn" type="button" data-close>關閉</button>${go?`<button class="av-btn go" type="button" data-goto="${go[0]}" data-slotto="${x.slot||''}">${go[1]}</button>`:''}${act}</div>`;
  AVATAR_PIC(x.icon,$('avDlgPic'));$('avDlg').setAttribute('aria-label',x.name);if(!$('avDlg').open)$('avDlg').showModal();
}
function bagDo(b){
  const a=b.dataset.bagdo,id=b.dataset.id,m=b.dataset.m,shut=()=>{if($('avDlg').open)$('avDlg').close()};
  if(a==='use'){shut();if(/re(set|job)$/.test(id))openTab('hunt');return void HN.use(id)}
  if(a==='acc'){if(m[0]==='-')dress(m.slice(1),'acc.none');else dress(m,id);return openItem(id)}
  if(a==='wear'||a==='off'){wearNow(id,a==='off');if(tab==='bag')openItem(id);return}
  if(a==='room'){BX.click({dataset:{bx:'room',id}});say('小窩換好了。');return openItem(id)}
  if(a==='snack'){BX.click({dataset:{bx:'snack',id}});return have(id)>0?openItem(id):shut()}
}
/* ---- 季票、抽獎、優惠券：打開相關分頁才讀 ---- */
async function loadExtra(force){
  if(extraBusy||(extra||extraErr)&&!force)return;extraBusy=true;const tk=token();
  try{const d=await WANYE_RPC.write('getSeasonV281243',[tk,device()],45000);if(tk===token()){extra=d;extraErr=''}}
  catch(e){extraErr=MISSING.test(e.message||'')?'這個功能正在更新，請晚點再來。':e.message||'讀取失敗。';if(DEAD.test(e.message||'')){expired=tk;data=null}}
  extraBusy=false;paint();
}
const waiting=()=>extraErr?`<p class="av-err" role="alert">${esc(extraErr)}</p><button class="av-btn" type="button" data-extra>重新讀取</button>`:(window.G_LOAD?G_LOAD('正在拿資料',tab):'<p role="status">讀取中…</p>');
const md=d=>String(d||'').slice(5).replace('-','/');
function lane(title,k,l,unit,sub){
  const next=l.tiers.find(t=>l.value<t.at),top=l.tiers[l.tiers.length-1].at;
  return `<section class="av-lane"><h2>${title}</h2><p class="av-lead">${sub}</p><div class="av-prog"><b>${num(l.value)} ${unit}</b><span>${next?`再 ${num(next.at-l.value)} ${unit}，拿${esc(next.rewards.map(r=>r.name).join('、'))}`:'全部達成了'}</span><i><u style="width:${Math.min(100,l.value/top*100)}%"></u></i></div><ol>${l.tiers.map(t=>`<li class="${t.state}"><b>${num(t.at)} ${unit}</b><div>${t.rewards.map(r=>`<span><canvas data-i="${esc(r.icon)}"${r.shiny?' data-shiny="1"':''} aria-hidden="true"></canvas>${esc(r.name)}</span>`).join('')}</div>${t.state==='ready'?`<button class="av-btn go" type="button" data-claim="${k}" data-key="${t.at}"${hold()}>領取</button>`:`<em>${{claimed:'已領取',wait:'退貨期內',closed:'已結束',lock:'還沒達成'}[t.state]}</em>`}</li>`).join('')}</ol></section>`;
}
/* 店裡消費回饋：滿額送券、集章、來店暗號、新手禮。後端沒有這份資料時整塊不顯示 */
let visitText='';
function clubHtml(){
  const c=extra.club;if(!c)return '';const list=l=>l.map(r=>`<span><canvas data-i="${esc(r.icon)}" aria-hidden="true"></canvas>${esc(r.name)}</span>`).join(''),btn=(k,key,t='領取')=>`<button class="av-btn go" type="button" data-claim="${k}" data-key="${esc(key)}"${hold()}>${t}</button>`;let h='';
  if(c.starter)h+=`<section class="av-lane"><h2>新手禮</h2><ol><li class="ready"><b>送你材料</b><div>${list(c.starter)}<small>領完到「工坊」，馬上能做一把木劍。</small></div>${btn('starter','1')}</li></ol></section>`;
  if(c.ticket){const t=c.ticket;h+=`<section class="av-lane"><h2>滿額送抽獎券</h2><p class="av-lead">結帳時報手機號碼，每消費 ${num(t.per)} 元送 1 張，零頭會累積。過了 ${c.hold} 天退貨期就能領。</p><div class="av-prog"><b>再 ${num(t.next)} 元</b><span>多 1 張抽獎券</span><i><u style="width:${Math.min(100,(t.per-t.next)/t.per*100)}%"></u></i></div>${t.ready||t.wait?`<ol><li class="${t.ready?'ready':'wait'}"><b>抽獎券</b><div><span><canvas data-i="ticket" aria-hidden="true"></canvas>${t.ready?num(t.ready)+' 張可領':''}${t.ready&&t.wait?'，':''}${t.wait?num(t.wait)+' 張在退貨期內':''}</span></div>${t.ready?btn('ticket',t.got):'<em>退貨期內</em>'}</li></ol>`:''}</section>`}
  if(c.stamp){const s=c.stamp;h+=`<section class="av-lane"><h2>玩具店集章</h2><p class="av-lead">每種買滿 ${num(s.min)} 元蓋一格，過了 ${c.hold} 天退貨期算數。</p><ul class="av-stamps">${s.cats.map(x=>`<li class="${x.state}"><span>${esc(x.name)}</span><small>${{got:'已蓋章',wait:md(x.day)+' 蓋章',lock:'還沒買'}[x.state]}</small></li>`).join('')}</ul><ol>${s.tiers.map(t=>`<li class="${t.state}"><b>集滿 ${t.at} 格</b><div>${list(t.rewards)}</div>${t.state==='ready'?btn('stamp',t.at):`<em>${t.state==='claimed'?'已領取':'還差 '+(t.at-s.value)+' 格'}</em>`}</li>`).join('')}</ol></section>`}
  if(c.visit)h+=`<section class="av-lane"><h2>來店暗號</h2><p class="av-lead">來店裡看今天的暗號，每天可以領一次。</p><ol><li class="${c.visit.done?'claimed':''}"><b>今天的獎勵</b><div>${list(c.visit.rewards)}</div>${c.visit.done?'<em>今天領過了</em>':''}</li></ol>${c.visit.done?'':`<form class="av-visit" data-visit><input id="avVisit" aria-label="今天的來店暗號" placeholder="6 碼暗號" maxlength="8" autocomplete="off" autocapitalize="characters" value="${esc(visitText)}"><button class="av-btn go"${hold()}>領取</button></form>`}</section>`;
  return h;
}
function paintSeason(){
  const box=$('avSeason');if(!extra){box.innerHTML=waiting();return}
  const s=extra.season;
  const typing=document.activeElement&&document.activeElement.id==='avVisit';
  box.innerHTML=clubHtml()+`<div class="av-pass"><b>${esc(s.name)}</b><span>${md(s.start)} ～ ${md(s.end)}${s.open?'':'，已結束'}</span></div>`+lane('消費獎勵','spend',s.spend,'元',`這一季的累積消費。過了 ${s.hold} 天退貨期就能領，全部送，不用抽。`)+lane('活躍獎勵','active',s.active,'次','簽到、餵寵物、洗澡，每天各算 1 次。不用花錢。')+(extra.gifts.length?`<section class="av-lane"><h2>買就送造型</h2><ol>${extra.gifts.map(g=>`<li class="${g.state}"><b>${esc(g.product)}</b><div><span><canvas data-i="${esc(g.icon)}" aria-hidden="true"></canvas>${esc(g.name)}</span><small>${[g.end?md(g.end)+' 前購買':'',g.left>=0?'剩 '+num(g.left)+' 份':''].filter(Boolean).join('，')}</small></div>${g.state==='ready'?`<button class="av-btn go" type="button" data-claim="gift" data-key="${esc(g.id)}"${hold()}>領取</button>`:`<em>${{claimed:'已領取',wait:md(g.day)+' 可領',lock:'還沒購買',full:'已送完'}[g.state]||''}</em>`}</li>`).join('')}</ol></section>`:'')+lane('收藏獎勵','collect',s.collect,'款','得到過的造型和寵物都算，回收後也不會減少。只有基本款不算。');
  if(typing){const v=$('avVisit');if(v){v.focus();v.setSelectionRange(v.value.length,v.value.length)}}
  pics(box);
}
function luckyHtml(){
  if(!extra)return '<h2 id="avLucky">抽獎機</h2>'+waiting();
  const k=extra.lucky,n=have('ticket');if(!k.odds.length)return `<h2 id="avLucky">抽獎券</h2><div class="av-lucky"><div><canvas data-i="ticket" aria-hidden="true"></canvas><p class="av-sum">你有 <b>${num(n)} 張抽獎券</b></p></div><p>到「頑夜抽」選你要的籤。</p><a class="av-btn go" href="./online.html?mode=timed">去選籤</a></div>`;
  return `<h2 id="avLucky">抽獎機</h2><div class="av-lucky"><div><canvas data-i="ticket" aria-hidden="true"></canvas><p class="av-sum">你有 <b>${num(n)} 張抽獎券</b></p></div><p>再抽 ${k.pity-k.since} 次內，一定會得到 1 件造型。</p><button class="av-btn go" type="button" data-lucky${n<1?' disabled':''}>${busy==='lucky'?'抽獎中…':n?'用 1 張抽一次':'沒有抽獎券'}</button><details><summary>獎項和機率</summary><table><tbody>${k.odds.map(x=>`<tr><th scope="row">${esc(x.name)}</th><td>${x.chance}%</td></tr>`).join('')}</tbody></table><p>造型從這些裡面隨機一件，不會重複：${esc(k.pool.join('、'))}。全部都有了，就改送抽獎券碎片 10 個。</p></details>${k.log.length?`<details><summary>我的抽獎紀錄</summary><ul class="av-log">${k.log.map(l=>`<li><span>${esc(l.at)}</span><b>${esc(l.text)}</b>${l.status==='已發放'?'':`<span>${l.status==='待領取'?'到店給店員看，就能領取':esc(l.status)}</span>`}</li>`).join('')}</ul></details>`:''}</div>`;
}

/* ---- 合成與商店 ---- */
const have=id=>(data.bag.items.find(x=>x.id===id)||{qty:0}).qty,maxOf=r=>Math.min(20,...r.need.map(n=>Math.floor(have(n.id)/n.qty)));
let luckyId='';
function showPrize(d){
  $('avDlgBody').innerHTML=`<h2>抽到了</h2><canvas id="avDlgPic" aria-hidden="true"></canvas><p class="av-sum"><b>${esc(d.drawn)}</b></p>${d.drawnId==='gift'?'<p>實體獎品請到店裡，向店員報手機號碼領取。</p>':''}<div class="av-row"><button class="av-btn go" type="button" data-close>收下</button></div>`;
  AVATAR_PIC(d.drawnIcon||'ticket',$('avDlgPic'));$('avDlg').setAttribute('aria-label','抽獎結果');$('avDlg').showModal();
}
const rid=()=>'IS-'+Date.now()+'-'+Math.random().toString(36).slice(2);
function paintCraft(){
  const all=data.craft.recipes.map(r=>({...r,own:r.type==='item'&&data.owned.includes(r.item),max:maxOf(r)})),can=r=>r.max>0&&!r.own&&r.left!==0;
  const kinds=[['can','現在可以做',can],['all','全部',()=>true],['mat','加工材料',r=>r.type==='bag'],['wear','造型',r=>r.type==='item'&&!/^pet\./.test(r.item)],['pet','寵物',r=>/^pet\./.test(r.item)],['coupon','優惠券',r=>r.type==='coupon']].filter(k=>k[0]!=='coupon'||all.some(k[2])),pick0=kinds.find(k=>k[0]===craftKind),pick=!craftPick&&craftKind==='can'&&!all.some(can)?kinds[1]:pick0;
  $('avCraftKinds').innerHTML=kinds.map(([k,n,f])=>`<button type="button" data-craftkind="${k}" aria-pressed="${k===pick[0]}">${n} ${all.filter(f).length}</button>`).join('');
  const list=all.filter(pick[2]).sort((a,b)=>can(b)-can(a)),box=$('avCraftList');
  box.innerHTML=list.length?list.map(r=>{const lack=r.need.filter(n=>have(n.id)<n.qty);return `<article class="av-rec"><canvas data-i="${esc(r.icon)}" aria-hidden="true"></canvas><div><h3>${esc(r.name)}<small>${esc(r.tier)}</small></h3><ul>${r.need.map(n=>`<li class="${have(n.id)>=n.qty?'ok':''}"><canvas data-i="${esc(n.icon)}" aria-hidden="true"></canvas>${esc(n.name)} ${num(have(n.id))} / ${n.qty}</li>`).join('')}</ul>${r.own?'':lack.length?`<p>${lack.map(n=>`${esc(n.name)}：${esc(n.desc||'完成任務拿得到。')}`).join('<br>')}</p>`:''}${r.note?`<p>${esc(r.note)}</p>`:''}${r.left>=0||r.end?`<p>${[r.left<0?'':r.type==='coupon'?'這個月還能做 '+num(r.left)+' 張':'全店剩 '+num(r.left)+' 份',r.end?r.end.slice(5).replace('-','/')+' 結束':''].filter(Boolean).join('，')}</p>`:''}</div><button class="av-btn go" type="button" data-craft="${esc(r.id)}"${busy||!can(r)?' disabled':''}>${r.own?'已擁有':r.left===0?r.type==='coupon'?'這個月做滿了':'已做完':r.max?'合成':'材料不足'}</button></article>`}).join(''):`<p class="av-lead">現在材料還不夠。點「全部」看每樣東西需要什麼。</p>`;
  pics(box);
}
const pics=box=>PX_SOON(box.querySelectorAll('canvas[data-i]'),'a','i',AVATAR_PIC);
function paintTrade(){
  const c=data.craft,k=c.recycle,s=have('shard'),box=$('avTrade'),mats=k.common.map(id=>data.bag.items.find(x=>x.id===id)).filter(x=>x&&x.qty>=k.per);
  const opened=[...box.querySelectorAll('details')].map(d=>d.open);
  box.innerHTML=`${BX.dealsHtml()}${data.box&&data.box.on?'<div class="av-msg" style="margin-top:18px"><span>幸運幣可以直接換造型、寵物和小窩。</span><button class="av-btn go" type="button" data-goto="box">去幸運幣商店</button></div>':''}<h2>碎片商店</h2><p class="av-sum">你有 <b>${num(s)} 個碎片</b></p><div class="av-goods">${c.shop.map(x=>`<article><canvas data-i="${esc(x.icon)}" aria-hidden="true"></canvas><h3>${esc(x.name)}${x.qty>1?' × '+x.qty:''}</h3><p>${x.left<0?'':x.left?'這個月還能換 '+x.left+' 次':'這個月換滿了'}</p><button class="av-btn go" type="button" data-shard="${esc(x.id)}"${busy||!x.left||s<x.price?' disabled':''}>${x.price} 碎片</button></article>`).join('')}<article><canvas data-i="ticket" aria-hidden="true"></canvas><h3>抽獎券</h3><p>在任務頁合成</p><button class="av-btn" type="button" data-goto="task">10 碎片</button></article></div>
${luckyHtml()}<h2 id="avRecycle">回收站</h2><p class="av-lead">合成的造型和寵物可以換碎片。用到月光石的還能換點數，這個月還能換 ${num(k.pointsLeft)} 點。任務送的、店家送的不能回收。</p>${k.items.length||mats.length?`<div class="av-recy">${k.items.map(x=>`<article><canvas data-i="${esc(x.itemId)}" aria-hidden="true"></canvas><div><h3>${esc(x.name)}</h3>${x.using?`<p>${esc(x.using)}</p>`:''}</div><div class="av-row">${x.shards?`<button class="av-btn" type="button" data-recycle="${esc(x.bagId)}" data-want="shard"${x.using?' disabled':''}>${x.pet?'送養，換':'換'} ${x.shards} 碎片</button>`:''}${x.points?`<button class="av-btn go" type="button" data-recycle="${esc(x.bagId)}" data-want="points"${busy||x.using||x.points>k.pointsLeft?' disabled':''}>${x.pet?'送養，換':'換'} ${x.points} 點</button>`:''}</div></article>`).join('')}${mats.map(x=>{const n=Math.min(100,Math.floor(x.qty/k.per));return `<article><canvas data-i="${esc(x.icon)}" aria-hidden="true"></canvas><div><h3>${esc(x.name)}</h3><p>有 ${num(x.qty)} 個，每 ${k.per} 個換 1 碎片</p></div><div class="av-row"><button class="av-btn" type="button" data-melt="${esc(x.id)}"${hold()}>${n>1?'選數量':'換 1 碎片'}</button></div></article>`}).join('')}</div>`:'<p>目前沒有可以回收的東西。</p>'}`;
  box.querySelectorAll('details').forEach((d,i)=>{d.open=!!opened[i]});pics(box);
}
/* 合成、兌換、回收共用一個確認視窗 */
function openAsk(o){buying={mode:'ask',requestId:rid(),n:1,max:1,...o};paintAsk();$('avDlg').setAttribute('aria-label',o.title);$('avDlg').showModal()}
function paintAsk(){
  const b=buying,old=$('avPetName')?.value;if(old!==undefined)b.name=old;
  $('avDlgBody').innerHTML=`<h2>${esc(b.title)}</h2><canvas id="avDlgPic" aria-hidden="true"></canvas>${b.pet?petForm(b,b.itemName):''}${b.max>1?`<div class="av-step"><button class="av-btn" type="button" data-n="-1" aria-label="減少"${b.n<=1?' disabled':''}>−</button><b aria-live="polite">${b.n} 份</b><button class="av-btn" type="button" data-n="1" aria-label="增加"${b.n>=b.max?' disabled':''}>＋</button><button class="av-btn" type="button" data-n="max">最多</button></div>`:''}<p class="av-sum">${b.text(b.n)}</p><p>${esc(b.warn)}</p>${b.err?`<p class="av-err" role="alert">${esc(b.err)}</p>`:''}<div class="av-row"><button class="av-btn" type="button" data-close>取消</button><button class="av-btn go" type="button" data-ask-ok>${esc(b.ok)}</button></div>`;
  if(b.pet)tex(N.pet(N.petLookDNA({...b.pet,kind:b.icon}),2),$('avDlgPic'));else AVATAR_PIC(b.icon,$('avDlgPic'));
}
/* v28.12.98 結果固定的動作（合成、兌換、回收）：馬上完成，背景存檔。後端不同意就還原並說明原因 */
const bagAdd=(id,n,x)=>{let i=data.bag.items.find(y=>y.id===id);if(i)i.qty=Math.max(0,i.qty+n);else if(n>0){const q=x||it98(id);data.bag.items.push({id,name:q.name,icon:q.icon,desc:q.desc||'',kind:/^use/.test(id)?'use':/^mat/.test(id)?'mat':/^snack/.test(id)?'use':'ticket',qty:n})}};
const petOut=id=>{const t=data&&data.box&&data.box.care&&data.box.care.trip;return !!(t&&t.petId===id)};
function fastDo(o){ // o：key,rpc,args,patch,stage,text
  if(o.patch)o.patch();const sh=o.stage&&window.PX_SHOW?PX_SHOW.open({...o.stage,min:260,pace:500}):null;const job=quick(o.key,o.rpc,o.args,'',null);if(sh)sh.ok(o.stage.end({...data},o.text));else if(o.text)say(o.text+(/[。！]$/.test(o.text)?'':'。'));return job}
async function confirmAsk(){
  const b=buying;if(b.pet)b.name=$('avPetName').value.trim();
  if(b.fast&&!b.pet&&!busy){const n=b.n;$('avDlg').close();buying=null;return void fastDo({key:b.id+b.requestId,rpc:b.rpc,args:[{...b.args(n),requestId:b.requestId}],patch:()=>b.fast(n),stage:b.show&&b.show(b),text:typeof b.done==='function'?b.done({craftedQty:n*(b.per||1),gotText:b.got&&b.got(n)}):b.done})}
  const btn=$('avDlgBody').querySelector('[data-ask-ok]');btn.disabled=true;btn.textContent='處理中…';
  const ok=await send(b.id,b.rpc,[{...b.args(b.n),requestId:b.requestId,pet:b.pet?{...b.pet,name:b.name}:undefined}],b.done,b.show&&b.show(b));
  if(ok||!authed()){$('avDlg').close();buying=null;return}
  b.err=lastErr;paintAsk();refresh();
}
function askCraft(id){
  const r=data.craft.recipes.find(x=>x.id===id);if(!r)return;const pet=/^pet\./.test(r.item);
  openAsk({id:'craft',title:'合成「'+r.name+'」',icon:r.icon,itemName:r.name,pet:pet?{c:4,c2:0,mark:0,eye:1,acc:'acc.none'}:null,name:'',max:r.type==='bag'?maxOf(r):1,per:r.qty||1,fast:pet||r.type==='coupon'?null:n=>{r.need.forEach(x=>bagAdd(x.id,-x.qty*n));if(r.type==='bag')bagAdd(r.item,(r.qty||1)*n,{name:r.name,icon:r.icon});else if(!data.owned.includes(r.item))data.owned.push(r.item)},ok:'合成',rpc:'craftV281242',done:d=>'合成成功：'+r.name+(d.craftedQty>1?' '+d.craftedQty+' 個':''),
    text:n=>'會用掉 '+r.need.map(x=>`<b>${esc(x.name)} ${num(x.qty*n)}</b>`).join('、'),warn:(r.note||'')+'一定會成功。材料用掉後不能拿回來。',args:n=>({recipeId:r.id,sig:r.sig,times:n}),show:b=>({kind:'craft',title:'合成中',icon:stuff(r.type==='item'?r.item:r.icon,b.pet),mats:r.need.map(x=>picOf(x.icon)).filter(Boolean),min:1900,lines:['把材料放上工作台…','敲、敲、敲…','修一下細節…'],end:(d,t)=>({title:'做好了！',text:t+'。'})})});
}
function askShard(id){
  const x=data.craft.shop.find(y=>y.id===id);if(!x)return;
  openAsk({id:'shard',title:'兌換「'+x.name+'」',icon:x.icon,fast:n=>{bagAdd('shard',-x.price);if(x.left>0)x.left--;const id=x.item||x.itemId;if(id)BY[id]?data.owned.includes(id)||data.owned.push(id):bagAdd(id,x.qty||1,x)},ok:'兌換',rpc:'buyShardItemV281242',done:d=>'兌換成功，得到'+(d.gotText||x.name),text:()=>`需要 <b>${x.price} 個碎片</b>，兌換後剩 ${num(have('shard')-x.price)} 個。`,warn:'兌換後不能退換。',args:()=>({shopId:x.id,price:x.price}),show:()=>({kind:'gift',title:'交換中',icon:picOf(x.icon),lines:['老闆正在數碎片…','幫你拿東西…'],end:(d,t)=>({title:'交換完成！',text:t+'。',auto:1900})})});
}
function askRecycle(id,want){
  const x=data.craft.recycle.items.find(y=>y.bagId===id);if(!x)return;const got=want==='points'?x.points+' 點':x.shards+' 個碎片',p=x.pet&&data.pets.find(y=>y.kind===x.itemId);
  openAsk({id:'recycle',title:x.pet?'送養「'+(p?p.name:x.name)+'」':'回收「'+x.name+'」',icon:x.itemId,fast:x.pet||want==='points'?null:()=>{const l=data.craft.recycle.items;l.splice(l.indexOf(x),1);data.owned=data.owned.filter(y=>y!==x.itemId);bagAdd('shard',x.shards)},got:()=>got,ok:x.pet?'送養':'回收',rpc:'recycleV281242',done:d=>'完成，得到'+(/^\d/.test(d.gotText||got)?' ':'')+(d.gotText||got),text:()=>`你會得到 <b>${got}</b>`,warn:x.pet?'送養後牠就不會回來了，成長紀錄也會消失。這個動作不能復原。':'回收後這件會從背包消失，不能復原。之後可以用材料重新合成。',args:()=>({bagId:x.bagId,want}),show:()=>({kind:x.pet?'join':'bin',title:x.pet?'送養中':'回收中',icon:p?tex(petS(p,p.adult?2:1,0)):picOf(x.itemId),lines:[x.pet?'新主人來接牠了…':'放進回收站…',x.pet?'牠跟你揮揮手…':'拆成碎片…'],end:(d,t)=>({title:x.pet?'牠有新家了':'回收完成！',text:t+'。',icon:want==='points'?picOf('vip'):picOf('shard')})})});
}
function askMelt(id){
  const k=data.craft.recycle,x=data.bag.items.find(y=>y.id===id);if(!x)return;
  openAsk({id:'recycle',title:'回收「'+x.name+'」',icon:x.icon,max:Math.min(100,Math.floor(x.qty/k.per)),fast:n=>{bagAdd(x.id,-n*k.per);bagAdd('shard',n)},got:n=>n+' 個碎片',ok:'回收',rpc:'recycleV281242',done:d=>'完成，得到'+(d.gotText||'碎片'),text:n=>`${esc(x.name)} ${n*k.per} 個，換 <b>${n} 個碎片</b>`,warn:'回收後不能復原。',args:n=>({itemId:x.id,qty:n*k.per}),show:()=>({kind:'bin',title:'回收中',icon:picOf(x.icon),lines:['放進回收站…','拆成碎片…'],end:(d,t)=>({title:'回收完成！',text:t+'。',icon:picOf('shard'),auto:1900})})});
}
const petForm=(b,ph)=>PCOLOR.map(([k,n,l])=>`<h3>${n}</h3>${swatch(l,'p:'+k,b.pet[k],n)}`).join('')+`<h3>花紋</h3><div class="av-row">${N.MARK.map((n,i)=>`<button type="button" class="av-btn" data-pc="mark" data-v="${i}" aria-pressed="${b.pet.mark===i}">${n}</button>`).join('')}</div><label for="avPetName">名字（最多 8 個字，之後不能改）</label><input id="avPetName" maxlength="8" autocomplete="off" value="${esc(b.name||'')}" placeholder="${esc(ph)}">`;
function bar(){
  const box=$('avBar');if(!authed()){box.hidden=true;return}
  let h='';
  if(making()){h=picked?`<p><b>選好了嗎？</b><span>選定後就綁定帳號，不能再改</span></p><div class="av-row"><button class="av-btn" type="button" id="avRandom">隨機</button><button class="av-btn go" type="button" data-final${hold()}>選定這個角色</button></div>`:'';box.innerHTML=h;box.hidden=!h;return}
  const wear=tab==='look'||tab==='shop',tr=wear&&member()?tryList():[],dirty=JSON.stringify(look)!==saved;
  if(tr.length){const it=BY[tr[0]],p=priceOf(it.id);h=`<p><b>試穿中：${tr.map(x=>esc(BY[x].name)).join('、')}</b><span>${!p?'這件目前沒有販售':p.left===0?'這件已經兌完':'兌換後才能儲存'}</span></p><div class="av-row"><button class="av-btn" type="button" data-undo>脫掉</button>${p&&p.left!==0?`<button class="av-btn go" type="button" data-buy="${it.id}"${hold()}>${num(p.price)} 點兌換${tr.length>1?esc(it.name):''}</button>`:''}</div>`}
  else if(wear&&ready&&member()&&dirty&&!wearT)h=`<p><b>換裝還沒儲存</b></p><div class="av-row"><button class="av-btn" type="button" data-undo>還原</button><button class="av-btn go" type="button" data-save${hold()}>${busy==='save'?'儲存中…':'儲存'}</button></div>`;
  box.innerHTML=h;box.hidden=!h;
}
let toastT,lastErr='';const snd=(n,v)=>window.SFX&&SFX(n,v);const say=(s,bad)=>{if(bad)lastErr=s;if(window.WORLD_NOW&&WORLD_NOW.state())return WORLD_NOW.say(s,bad);snd(bad?'bad':/得好飽|香香/.test(s)?'':'ok');const e=$('avToast');e.textContent=s;e.className='av-toast'+(bad?' bad':'');e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,bad?6000:3200)};

/* ---- 連線 ---- */
/* 餵食、洗澡只回傳有變的部分，接在上一份完整資料後面 */
function light(o,d){if(!o)return o;const c=d.pet,b=o.box&&o.box.care;return{...o,bag:d.bag||o.bag,pets:c?o.pets.map(p=>p.id===c.id?{...p,...c.set}:p):o.pets,box:c&&c.care&&b?{...o.box,care:{...b,pets:{...b.pets,[c.id]:c.care}}}:o.box}}
function take(d,keep){
  if(d.light){data=(d._||[d]).reduce(light,data);try{localStorage.setItem(KEY,JSON.stringify({token:token(),data}))}catch(e){}return}
  data=d;try{const o=HN.core.owed();if(Object.keys(o).length)bagMove(o)}catch(e){}BX.sync(d);shop=d.shop||[];
  if(d.member&&d.created){const v=JSON.stringify(orderLook(d.look));if(!keep||!saved)look=JSON.parse(v);saved=v}
  ready=true;try{localStorage.setItem(KEY,JSON.stringify({token:token(),data:d}))}catch(e){}
}
const orderLook=l=>Object.keys(START).reduce((o,k)=>(o[k]=l[k]??START[k],o),{});
async function refresh(){
  if(flying.size)return;
  const mine=++seq;let d=null,mk=-1;const tk=token();try{mk=HN.core.mark()}catch(e){}
  try{
    if(authed())try{d=await WANYE_RPC.write('getMyAvatarV281237',[tk,device()],45000)}catch(e){if(!DEAD.test(e.message||''))throw e;expired=tk;data=null}
    if(!d)d=await WANYE_RPC.read('getAvatarShopV281237',[],30000);
    if(mine!==seq)return;let moved=false;try{moved=mk!==HN.core.mark()&&HN.core.local()}catch(e){}if(moved&&member()&&d.bag&&data.bag){d.bag=data.bag;softRefresh()}take(d,JSON.stringify(look)!==saved&&!!saved);
  }catch(e){if(mine!==seq)return;if(MISSING.test(e.message||''))noServer=true;else say(e.message||'讀取失敗，請重新整理。',1)}
  paint();
}
/* 先改畫面、背景存檔。同一顆按鈕不會重複送；全部存完才用後端的結果校正畫面，失敗就重新讀取 */
const flying=new Set();let line=Promise.resolve(),lastD=null,lastS=null,broke=false;
const want={};let wantN=0;
function put(slot,name,args,patch,done){const n=++wantN;want[slot]=n;return quick(slot+'#'+n,name,args,done||'',patch,()=>want[slot]!==n)}
function quick(key,name,args,done,patch,skip){
  if(flying.has(key))return Promise.resolve(false);
  if(noServer){say('這個功能正在更新，請晚點再來。',1);return Promise.resolve(false)}
  if(!authed()){location.href='./member.html?next='+HASH[tab];return Promise.resolve(false)}
  flying.add(key);++seq;if(patch)patch();paint();const tk=token();
  const job=line.then(async()=>{
    let ok=false;
    if(skip&&skip())ok=true;else try{const d=await WANYE_RPC.write(name,[tk,device(),...args],60000);if(tk!==token())return false;if(d.season){lastS=d.season;delete d.season}lastD=d.light&&lastD&&!lastD.light?light(lastD,d):d.light&&lastD?{...d,_:[...(lastD._||[lastD]),d]}:d;ok=true;const t=typeof done==='function'?done(d):done;if(t&&!d.light)say(t+(d.gained?'，得到'+(d.gainedText||'抽獎券碎片 '+d.gained+' 個')+'。':/[。！]$/.test(t)?'':'。'))}
    catch(e){broke=true;if(DEAD.test(e.message||'')){expired=token()||'x';data=null}say(e.message||'沒有成功，請再試一次。',1)}
    flying.delete(key);
    if(!flying.size){if(broke){broke=false;lastD=lastS=null;extra=null;refresh()}else{if(lastD)take(lastD,JSON.stringify(look)!==saved);if(lastS)extra=lastS;else if(extra&&ok)loadExtra(true);lastD=lastS=null}window.dispatchEvent(new CustomEvent('wanye:avatar-changed'))}
    paint();return ok;
  });line=job.catch(()=>false);return job;
}
/* 演出用的圖 */
const picOf=id=>{const c=document.createElement('canvas');try{AVATAR_PIC(id,c)}catch(e){}return c.width?c:null},three=f=>[0,1].map(i=>tex(f(i)));
const eggPic=()=>tex(N.pet(N.petLookDNA({kind:'pet.cat',acc:'acc.none',c:3,c2:0,mark:1}),0,0));
/* 買到、合成出來的東西：寵物用選好的顏色 */
const stuff=(id,pet)=>pet?tex(N.pet(N.petLookDNA({...pet,kind:id}),2)):picOf(id);
const sendWait=new Set(),hold=()=>$('avDlg').open&&busy?' disabled':'';
async function send(id,name,args,done,stage){
  /* 前一個動作還在存：排隊等它好就自動做，不會按了沒反應。同一個動作連按只算一次 */
  if(busy===id||sendWait.has(id))return false;
  if(busy||flying.size){sendWait.add(id);if(!stage)say('排隊中，前一個動作存好就做。');while(busy||flying.size)await new Promise(r=>setTimeout(r,60));sendWait.delete(id)}
  if(noServer){say('這個功能正在更新，請晚點再來。',1);return false}
  if(!authed()){location.href='./member.html?next='+HASH[tab];return false}
  const show=stage&&window.PX_SHOW?PX_SHOW.open(stage):null;busy=id;++seq;paint();let ok=false;
  try{const d=await WANYE_RPC.write(name,[token(),device(),...args],60000);if(d.season){extra=d.season;delete d.season}else extra=null;take(d,id!=='save');ok=true;if(typeof done==='function'&&!(show&&stage.own))done=done(d);if(show){window.dispatchEvent(new CustomEvent('wanye:avatar-changed'));await show.ok(stage.end(d,done))}else if(done)say(done+(d.gained?'，得到'+(d.gainedText||'抽獎券碎片 '+d.gained+' 個')+'。':/[。！]$/.test(done)||id==='buy'?'':'。'))}
  catch(e){if(show)show.fail();if(DEAD.test(e.message||'')){expired=token()||'x';data=null}say(MISSING.test(e.message||'')?'這個功能正在更新，請晚點再來。':e.message||'沒有成功，請再試一次。',1)}
  busy='';paint();if(ok&&!show)window.dispatchEvent(new CustomEvent('wanye:avatar-changed'));return ok;
}
/* 餵食冒愛心、洗澡冒泡泡，從寵物身上飄出來 */
function puff(b,kind){
  if(still)return;const c=(b.closest('article')||b.closest('.g-card')||b).querySelector('canvas');if(!c)return;const r=c.getBoundingClientRect(),box=document.createElement('div');box.className='g-puff '+kind;box.setAttribute('aria-hidden','true');box.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height*.55}px`;
  for(let i=0;i<12;i++){const e=document.createElement('i');e.style.cssText=`--x:${Math.round((Math.random()-.5)*r.width*1.3)}px;--y:${-Math.round(50+Math.random()*90)}px;--s:${(.6+Math.random()*.8).toFixed(2)};animation-delay:${i*55}ms`;box.append(e)}
  document.body.append(box);setTimeout(()=>box.remove(),2200);
}
const need=()=>{if(noServer){say('這個功能正在更新，請晚點再來。',1);return true}if(!member()){say(authed()?'資料還在讀取，請稍等。':'請先登入會員。',1);return true}return false};

/* ---- 兌換視窗 ---- */
function openBuy(id){
  if(need())return;const p=priceOf(id),it=BY[id];if(!p||p.left===0)return say('這件目前不能兌換。',1);
  buying={id,price:p.price,requestId:'AV-'+Date.now()+'-'+Math.random().toString(36).slice(2),pet:it.slot==='kind'?{c:4,c2:0,mark:0,eye:1,acc:'acc.none'}:null,name:''};
  paintBuy();$('avDlg').setAttribute('aria-label','兌換');$('avDlg').showModal();
}
function paintBuy(){
  if(buying.mode==='ask')return paintAsk();
  const b=buying,it=BY[b.id],left=data.points-b.price,d=$('avDlgBody'),old=$('avPetName')?.value||b.name;b.name=old;
  d.innerHTML=`<h2>兌換「${esc(it.name)}」</h2><canvas id="avDlgPic" aria-hidden="true"></canvas>${b.pet?petForm({...b,name:old},it.name):''}<p class="av-sum">${left>=0?`需要 <b>${num(b.price)} 點</b>，兌換後剩 ${num(left)} 點。`:`需要 <b>${num(b.price)} 點</b>，你還差 ${num(-left)} 點。`}</p><p>兌換後不能退換。</p>${b.err?`<p class="av-err" role="alert">${esc(b.err)}</p>`:''}<div class="av-row"><button class="av-btn" type="button" data-close>取消</button><button class="av-btn go" type="button" data-ok${busy||left<0?' disabled':''}>${busy?'兌換中…':'確認兌換'}</button></div>`;
  if(it.slot==='room')PX_ROOM(b.id,$('avDlgPic'));else tex(b.pet?N.pet(N.petLookDNA({...b.pet,kind:b.id}),2):it.slot==='acc'?N.pet(N.petLookDNA({...((activePet()||{}).look||{c:0,c2:1}),kind:(activePet()||{}).kind||'pet.cat',acc:b.id}),2):doll({...look,[it.slot]:b.id}),$('avDlgPic'));
}
async function confirmBuy(){
  const b=buying,it=BY[b.id];if(b.pet)b.name=$('avPetName').value.trim();
  if(!b.pet){ // 內容和價格都固定：馬上給，背景存；後端不同意會還原並說明原因
    if(data.points<b.price)return;$('avDlg').close();buying=null;
    fastDo({key:'buy'+b.id,rpc:'buyAvatarItemV281237',args:[{itemId:b.id,price:b.price,requestId:b.requestId}],patch:()=>{data.points-=b.price;if(!data.owned.includes(b.id))data.owned.push(b.id);const p=priceOf(b.id);if(p&&p.left>0)p.left--},stage:{kind:'gift',title:'包裝中',icon:stuff(b.id),lines:['正在幫你包起來…'],end:()=>({title:'得到'+it.name+'！',text:WORN.has(it.slot)?'已經穿上，也放進衣櫃。':'到「寵物」就能換上。'})}});
    if(WORN.has(it.slot)){look={...look,[it.slot]:it.id};saveLook('穿上'+it.name+'了。')}paint();return}
  const btn=$('avDlgBody').querySelector('[data-ok]');btn.disabled=true;btn.textContent='兌換中…';
  const ok=await send('buy','buyAvatarItemV281237',[{itemId:b.id,price:b.price,requestId:b.requestId,pet:b.pet?{...b.pet,name:b.name}:undefined}],'兌換成功：'+it.name,{kind:'gift',title:'包裝中',icon:stuff(b.id,b.pet),lines:['正在幫你包起來…','打上蝴蝶結…'],end:()=>({title:'得到'+it.name+'！',text:b.pet?'牠已經在「寵物」等你。':'已經放進衣櫃。'})});
  if(!ok){if(!authed())$('avDlg').close();else{b.err=lastErr;paintBuy();refresh().then(()=>{if($('avDlg').open&&buying){const q=priceOf(buying.id);if(q){buying.price=q.price;paintBuy()}}})}return}
  $('avDlg').close();buying=null;
}

/* ---- 盲盒和寵物養成的畫面在 box-v281261.js ---- */
const BX=BOX_UI({esc,num,still,token,device,data:()=>member()?data:null,own,have,item:id=>data.bag.items.find(x=>x.id===id)||{id,name:{'snack.cookie':'小餅乾','snack.cake':'草莓蛋糕','snack.meal':'豪華大餐'}[id]||id,icon:{'snack.cookie':'cookie:1','snack.cake':'cake:6','snack.meal':'dish:4'}[id]||id},rooms:()=>all('room'),busy:()=>!!busy,tab:()=>tab,paint:()=>paint(),pics,picOf,petPic:(p,i)=>tex(petS(p,p.adult?2:1,i)),send,quick,put,accHtml:p=>accHtml(p),openAsk,bagAdd,fastDo,say,snd,rid,lastErr:()=>lastErr,love:()=>{const c=$('avPet').querySelector('.pt-room');if(c)puff(c,'feed')}});

/* ---- 打怪的畫面在 hunt-v281266.js ---- */
let hnKey='',hnPic=[];
const bagMove=m=>{if(!member()||!data.bag)return;Object.keys(m).forEach(k=>{let x=data.bag.items.find(y=>y.id===k);if(x)x.qty=Math.max(0,x.qty+m[k]);else if(m[k]>0&&NAME98[k])data.bag.items.push(x={id:k,name:NAME98[k][0],icon:NAME98[k][1],desc:'',kind:/^use/.test(k)?'use':/^mat/.test(k)?'mat':'ticket',qty:m[k]})});if($('gShard')){$('gShard').textContent=num(have('shard'));$('gTicket').textContent=num(have('ticket'))}};
let pwT=0,pwA=0;const powFx=(a,b)=>{if(b<=a)return;if(!pwT)pwA=a;clearTimeout(pwT);let e=document.getElementById('pwFx');if(!e){e=document.createElement('div');e.id='pwFx';e.className='pw-fx';e.setAttribute('role','status');document.body.append(e)}e.textContent='戰力 '+HN.core.n(b)+'　▲'+HN.core.n(b-pwA);e.classList.remove('on');void e.offsetWidth;e.classList.add('on');pwT=setTimeout(()=>{pwT=0;e.classList.remove('on')},1300)};
const HN=HUNT_UI({move:m=>bagMove(m),nameOf:id=>it98(id).name,pow:powFx,on:()=>!!(member()&&data.created&&data.hunt),esc,num,still,token,device,rid,say,snd,have:()=>member()?data.points:0,points:v=>{if(member()){data.points=v;$('avPoints').textContent=num(v)}},refresh:()=>softRefresh(),bag:()=>member()&&data.bag?data.bag.items:[],repaint:()=>{if(tab!=='hunt')paint()},pic:id=>picOf(id),
  dead:m=>{if(!DEAD.test(m))return false;window.dispatchEvent(new CustomEvent('wanye:expired'));return true},
  hero:i=>{const k=JSON.stringify(look);if(k!==hnKey){hnKey=k;hnPic=[0,1].map(f=>tex(doll({...look,hand:'hand.none'},f)))}return hnPic[i]}});

const MN=MINE_UI({esc,num,still,name:id=>it98(id).name,token,device,rid,say,snd,on:()=>!!(member()&&data.created&&data.hunt),have,points:()=>member()?data.points:0,setPoints:v=>{if(member()){data.points=v;$('avPoints').textContent=num(v)}},refresh:()=>refresh(),shell:()=>{try{const c=JSON.parse(localStorage.getItem('wanye:play2')||'null');return c&&c.token===token()&&c.d.fish?c.d.fish.shell:null}catch(e){return null}},hero:i=>hnPic[i]||heroPic(i)},HN.core);

const ST=STORE_UI({esc,num,still,token,device,rid,say,snd,on:()=>!!(member()&&data.created),picOf,dead:m=>DEAD.test(m)&&(window.dispatchEvent(new CustomEvent('wanye:expired')),true),missing:m=>MISSING.test(m),
  points:()=>member()?data.points:0,done:d=>{if(!member())return;if(d.points!==undefined){data.points=d.points;$('avPoints').textContent=num(d.points)}if(d.bag){data.bag=d.bag;try{localStorage.setItem(KEY,JSON.stringify({token:token(),data}))}catch(e){}}},
  go:(t,k)=>{if(t==='job'){t='hunt';k='job'}if(t==='timed'){location.href='./online.html?mode=timed';return}openTab(t);if(k)setTimeout(()=>{const e=document.querySelector(`#avHunt [data-hn=tab][data-id="${k}"]`);if(e){e.click();const y=document.querySelector('#avHunt .hn-tabs');if(y)y.scrollIntoView({block:'start'})}},60)}});

/* ---- 手機主畫面 ---- */
/* 遊戲世界：把同一個分頁視窗借過去用，關掉再放回來 */
let winHome=null,petK='',petC=null;
function winIn(t,host){const w=$('gWin');if(!winHome){winHome=document.createComment('gWin');w.before(winHome)}host.append(w);document.body.classList.add('g-wdwin');openTab(t)}
function winOut(){if(!winHome)return;winHome.replaceWith($('gWin'));winHome=null;document.body.classList.remove('g-wdwin');openTab('home')}
/* 進遊戲就藏起網址列。安卓：瀏覽器規定要碰過畫面才准全螢幕，所以第一次碰到時自動切換；自己退出的話，這次就不再切。
 * iPhone 的瀏覽器不准網頁全螢幕，只能從主畫面打開：進遊戲時教一次，沒加的話隔 7 天再提醒，最多 3 次。 */
const alone=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true,isIos=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let fsDone=false;const fsTry=()=>{if(fsDone||alone()||isIos()||!matchMedia('(pointer:coarse)').matches||!document.documentElement.requestFullscreen||document.fullscreenElement||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))return;document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{fsDone=true}).catch(()=>{})};
['touchend','click'].forEach(n=>document.addEventListener(n,fsTry,{capture:true,passive:true}));
function iosTell(){return new Promise(ok=>{let m=[0,0];try{m=JSON.parse(localStorage.getItem('wanye:fsTell')||'[0,0]')}catch(e){}if(!isIos()||alone()||m[0]>=3||Date.now()-m[1]<6048e5)return ok();try{localStorage.setItem('wanye:fsTell',JSON.stringify([m[0]+1,Date.now()]))}catch(e){}
  const ua=navigator.userAgent,inApp=/\bLine\/|FBAN|FBAV|Instagram/i.test(ua),br=/CriOS/.test(ua)?'Chrome':/FxiOS|EdgiOS/.test(ua)?'瀏覽器':'Safari',l=inApp?['按畫面角落的「⋯」，選「用預設瀏覽器開啟」。','在瀏覽器裡再進一次頑夜村。']:[`按 ${br} 的「分享」圖示（方框加向上箭頭）。`,'往下滑，選「加入主畫面」，再按「加入」。','回到手機桌面，從「頑夜村」圖示打開，就沒有網址列了。'];
  const e=document.createElement('dialog');e.className='g-mode g-fs';e.setAttribute('aria-label','用全螢幕玩');e.innerHTML='<h2>用全螢幕玩</h2><ol>'+l.map(x=>'<li>'+x+'</li>').join('')+'</ol><p>'+(inApp?'':'從桌面打開要重新登入一次，角色和金幣都在。')+'</p><button type="button" class="av-btn go">先這樣玩</button>';document.body.append(e);e.addEventListener('close',()=>{e.remove();ok()});e.lastChild.onclick=()=>e.close();e.showModal()})}
/* 進村先選玩法：平面，或直接走進遊戲世界。選過會記住，兩邊的選單都能換 */
let modeSeen=false;const goWorld=()=>iosTell().then(()=>vxGet('world')).then(p=>p.open()).catch(e=>say(e.message||'沒有打開，請再按一次。',1));
function modeAsk(){if(location.hash==='#world'&&!modeSeen&&member()&&data.created&&!(window.WORLD_NOW&&WORLD_NOW.state())&&!document.querySelector('dialog[open]')){modeSeen=true;history.replaceState(null,'',location.pathname);return void goWorld()}if(modeSeen||!member()||!data.created||document.querySelector('dialog[open]')||window.WORLD_NOW&&WORLD_NOW.state())return;if(!/^(home|perk)$/.test(tab)||/^#(?!home)/.test(location.hash)&&!/^#(perk|today)$/.test(location.hash)){modeSeen=true;return}modeSeen=true;let m='';try{m=localStorage.getItem('wanye:mode')||''}catch(e){}if(m==='flat')return void iosTell();if(m==='world')return goWorld();
  const e=document.createElement('dialog');e.className='g-mode';e.setAttribute('aria-label','選擇玩法');e.innerHTML='<h2>今天想怎麼玩？</h2><div><button type="button" data-m="world"><canvas width="1" height="1"></canvas><b>遊戲世界</b><span>自己走、自己打。釣魚、挖礦、商城、抽賞都在裡面</span></button><button type="button" data-m="flat"><canvas width="1" height="1"></canvas><b>平面玩法</b><span>點一點就好，掛機也會變強</span></button></div><label><input type="checkbox" checked>下次直接進去</label><p>角色、金幣、寵物兩邊共用，隨時可以換。</p>';
  document.body.append(e);[...e.querySelectorAll('canvas')].forEach((c,i)=>{const s=tiPic(i?'home':'world');const put=()=>{if(s.width<2)return setTimeout(put,120);c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)};put()});e.addEventListener('close',()=>e.remove());e.addEventListener('click',z=>{const b=z.target.closest('[data-m]');if(!b)return;if(e.querySelector('input').checked)try{localStorage.setItem('wanye:mode',b.dataset.m)}catch(x){}e.close();b.dataset.m==='world'?goWorld():iosTell()});e.showModal()}
function openTab(t){tab=t;history.replaceState(null,'','#'+HASH[tab]);menu(false);paint();toWin();requestAnimationFrame(todo99)}
let wasHome=null;
new ResizeObserver(e=>{const h=e[0].target.offsetHeight;if(h){document.documentElement.style.setProperty('--hud',h+'px');if(document.body.classList.contains('g-home'))ISLAND.fit()}}).observe(document.querySelector('.g-hud'));
function lobby(done){
  const B=document.body.classList,m=done&&phone(),home=m&&tab==='home',pond=m&&tab==='fish',key=m+'|'+home+'|'+pond;
  B.toggle('g-m',m);B.toggle('g-home',home);B.toggle('g-panel',m&&!home&&!pond);$('gLob').hidden=!home;
  if(key!==wasHome){wasHome=key;if(home)scrollTo(0,0);if(!m||home)ISLAND.fit()}
  const p=HN.power(),e=$('gPow');e.hidden=!p;if(p){const j=(HN.core.data()||{}).job;$('gJob').textContent=j?j.name:'';$('gJob').hidden=!j;e.querySelector('b').textContent=HN.core.n(p)}const h=HN.core.data(),g=document.querySelector('.g-gd');g.hidden=!(h&&h.on);if(h&&h.on)$('gGold').textContent=HN.core.n(h.gold);lootTick();
  {const L=$('gLv'),X=$('gXp'),T=$('gTi'),on=!!(done&&h&&h.on);L.hidden=X.hidden=!on;if(on){L.textContent=h.lv;L.setAttribute('aria-label','等級 '+h.lv);{const q=Math.min(100,Math.floor(h.xp/h.need*100));X.firstElementChild.style.width=q+'%';$('gXpN').textContent='經驗 '+q+'%'}const y=h.sy,t=y&&y.titles.find(q=>q[0]===y.t);T.hidden=!t;if(t){T.textContent=t[1];T.className='ti r'+t[4]}}else T.hidden=true}
  if(done&&data.hunt)HN.core.load();if(done)ST.load();
}
/* 掛機寶物：主畫面就看得到、直接收 */
function moreSum(){const l=$('gLob');if(l.hidden)return;let n=0;l.querySelectorAll('.g-more .g-n:not([hidden])').forEach(e=>{n+=parseInt(e.textContent)||1});const b=$('gMoreN');b.hidden=!n;b.textContent=n>99?'99+':n}
const moreHud=on=>{document.body.classList.toggle('g-more-on',on);$('gMoreBtn').setAttribute('aria-expanded',on);if(on)$('gMoreBox').parentNode.parentNode.style.setProperty('--gmh',$('gMoreBox').offsetHeight+'px')};
function lootTick(){moreSum();const h=HN.core.data(),b=$('gLoot');if($('gLob').hidden)return;b.hidden=!(h&&h.on);if(b.hidden)return;const m=HN.core.mins();b.classList.toggle('full',m>=h.capMin);b.querySelector('small').textContent=m>=h.capMin?'滿了，快來收':m<1?'剛收過':HN.core.span(m)+'，+'+HN.core.n(h.rate.gold*m)+' 金幣'}
setInterval(()=>{if(!document.hidden)lootTick()},1000);
addEventListener('wanye:hunt',()=>lobby(!!(member()&&data.created)));
addEventListener('wanye:store',()=>{const g=$('gGuide');g.hidden=!ST.guide()});
phoneQ.addEventListener('change',()=>{if(!phone()&&tab==='home')tab='today';paint()});
/* 搖桿：在搖桿上拖曳；放開就停，停下來才回報位置 */
{const J=$('gJoy'),k=J.firstElementChild;let id=null,sent=0;const at=e=>{const r=J.getBoundingClientRect(),R=r.width/2,x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R,l=Math.max(1,Math.hypot(x,y));ISLAND.joy([x/l,y/l]);k.style.transform=`translate(${x/l*R*.55}px,${y/l*R*.55}px)`;if(RT.ok&&Date.now()-sent>350){sent=Date.now();rtSend()}},up=()=>{if(id===null)return;id=null;ISLAND.joy(null);k.style.transform='';J.classList.remove('on');pushSoon(120)};
 J.addEventListener('pointerdown',e=>{id=e.pointerId;try{J.setPointerCapture(id)}catch(x){}J.classList.add('on');e.preventDefault();at(e)});J.addEventListener('pointermove',e=>{if(e.pointerId===id)at(e)});J.addEventListener('pointerup',up);J.addEventListener('pointercancel',up);J.addEventListener('contextmenu',e=>e.preventDefault());
 const K={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},dn=new Set(),mv=()=>{let x=0,y=0;dn.forEach(q=>{x+=K[q][0];y+=K[q][1]});ISLAND.joy(dn.size?[x,y]:null)};addEventListener('keydown',e=>{if(!K[e.key]||!document.body.classList.contains('g-home')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;e.preventDefault();dn.add(e.key);mv()});addEventListener('keyup',e=>{if(dn.delete(e.key)){mv();if(!dn.size)pushSoon(120)}})}
$('avPrize').addEventListener('toggle',e=>{if(e.target.open)PRIZE_BAG.mount(e.target.lastElementChild)});
let nearNow='';window.XM_SOC=()=>member()&&data.created?vxGet('ad').then(()=>SOC.load()).then(()=>SOC):Promise.resolve(null);if(window.LIME)ISLAND.lime(LIME.frames(),'萊姆店長');ISLAND.onNear((id,name)=>{nearNow=id;const b=$('gEnter');b.hidden=!id;b.querySelector('small').textContent=id==='story'||id==='lime'?'找他聊聊':'進入';b.querySelector('b').textContent=name});
const enter=id=>{if(id==='lime'){snd('ok');return void(window.LIME&&LIME.talk(openTab))}const T={story:'story',farm:'farm',coin:'coin',forge:'forge',perk:'perk',trade:'trade',recycle:'trade',craft:'craft',lucky:'timed',top:'top',fish:'fish',hunt:'hunt',mine:'mine',box:'box',store:'store',pet:'pet',pack:'pack',task:'task',temple:'temple'}[id];if(!T)return;snd('ok');if(T==='timed'){location.href='./online.html?mode=timed';return}openTab(T)};

/* ---- 操作 ---- */
/* v28.14.05 只有看資料的小視窗可以點外面關掉；遊戲、對戰、邀請按到外面或按 Esc 都不會不見 */
const LOOK_ONLY='#avDlg,#hnDlg,#stDlg,.cg-see,.sc-card,.pv-pick,.pl-ask';
document.addEventListener('cancel',e=>{if(e.target.matches&&e.target.matches('.rc-dlg,.bt-dlg,.cg-bt,.pv-dlg'))e.preventDefault()},true);
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let b;
  if(q('[data-home]'))return openTab('home');
  if(q('#gMoreBtn')){moreHud(!document.body.classList.contains('g-more-on'));return}
  if(document.body.classList.contains('g-more-on')&&!q('#gSfx,#gBgm')&&(q('.g-more button')||!q('.g-more')))moreHud(false);
  if(q('#gEnter'))return enter(nearNow);
  if(q('#gLoot')){const h=HN.core.data();if(!h||HN.core.mins()<1)return openTab('hunt');HN.core.collect();return}
  if(q('[data-guide]'))return ST.openGuide();
  if(b=q('[data-coin]'))return ST.coin(b.dataset.coin);
  if(b=q('[data-tab]')){tab=b.dataset.tab;history.replaceState(null,'','#'+HASH[tab]);document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x.dataset.tab===tab));menu(false);paint();toWin();return}
  if(b=q('[data-say]')){liveSay=b.dataset.say;snd('hi');ISLAND.say(liveSay);if(window.POND)POND.say(liveSay);$('gSay').classList.remove('on');$('gHi').setAttribute('aria-expanded',false);pushSoon();return}
  if(q('#gNick'))return askNick();if(q('.g-face')&&member()&&data.created)return openTab('me');
  if(q('#gTalk'))return chatShow(!chatOpen());
  if(q('#gChatX'))return chatShow(false);
  if(q('#gRuleOk')){try{localStorage.setItem(RULE,'1')}catch(x){}$('gRule').hidden=true;$('gForm').hidden=false;$('gText').focus();return}
  if(b=q('[data-quick]'))return void chatSend(b.textContent);
  if(b=q('[data-chatmenu]'))return chatMenu(+b.dataset.chatmenu);
  if(b=q('[data-chathide]')){const m=chatMsgs.find(x=>x.n===+b.dataset.chathide);if(m){chatHide.add(m.id);hushAll(m.id);chatMsgs=chatMsgs.filter(x=>x.id!==m.id)}$('avDlg').close();chatPaint();return say('之後不會看到他的訊息。重新整理會恢復。')}
  if(b=q('[data-chatreport]')){const n=+b.dataset.chatreport,m=chatMsgs.find(x=>x.n===n);if(m)hushAll(m.id);chatMsgs=chatMsgs.filter(x=>x.n!==n);$('avDlg').close();chatPaint();WANYE_RPC.write('reportVillageChatV281256',[token(),device(),n],25000).then(()=>say('已經檢舉，店家會處理。'),x=>say(x.message||'沒有送出，請再試一次。',1));return}
  if(q('#gHi')){const on=$('gSay').classList.toggle('on');$('gHi').setAttribute('aria-expanded',on);return}
  if(b=q('#gDock [data-hub]'))return menu(!(document.body.classList.contains('g-open')&&document.body.dataset.hub===b.dataset.hub),b.dataset.hub);
  if(q('#gMore'))return menu(!document.body.classList.contains('g-open'));
  if(q('[data-shade]'))return menu(false);
  if(b=q('[data-gender]')){const g=+b.dataset.gender,first=!picked,o=STYLE[1-g],w=STYLE[g];if(g===look.gender&&!first)return;
    // 還穿著另一邊的預設造型才一起換；自己搭好的衣服和髮型不動
    const n={...look,gender:g};['hair','outfit','hairC'].forEach(k=>{if(look[k]===o[k])n[k]=w[k]});look=orderLook(n);picked=true;wearSoon();paint();return}
  if(b=q('[data-claim]')){const l=b.dataset.claim,k=b.dataset.key;quick(`[data-claim="${l}"][data-key="${k}"]`,'claimSeasonV281243',[{line:l,key:k}],d=>d.replayed?'這個獎勵已經領過了':'領到'+(d.gotText||'獎勵'),()=>{if(!extra)return;const c=extra.club||{},t=(l==='stamp'?c.stamp&&c.stamp.tiers:extra.season[l]&&extra.season[l].tiers||[]).find(x=>String(x.at)===k),g=l==='gift'&&extra.gifts.find(x=>x.id===k);if(t)t.state='claimed';if(g)g.state='claimed';if(l==='starter')c.starter=null;if(l==='ticket'&&c.ticket)c.ticket.ready=0});return}
  if(q('[data-extra]')){extraErr='';loadExtra(true);paint();return}
  if(q('[data-lucky]')){luckyId=luckyId||rid();send('lucky','drawLuckyV281243',[luckyId],d=>{showPrize(d);return ''},{kind:'gacha',title:'抽獎機轉動中',own:true,min:1900,lines:['放進 1 張抽獎券…','轉、轉、轉…','扭蛋掉下來了…'],end:d=>({title:'抽到了：'+d.drawn,text:d.drawnId==='gift'?'實體獎品請到店裡，向店員報手機號碼領取。':'已經放進背包。',icon:picOf(d.drawnIcon||'ticket'),button:'收下'})}).then(ok=>{if(ok||!/逾時|連線|network|timeout/i.test(lastErr))luckyId=''});return}
  if(b=q('[data-craftkind]')){craftPick=true;craftKind=b.dataset.craftkind;paintCraft();$('avCraftKinds').querySelector('[aria-pressed=true]').focus();return}
  if(b=q('[data-craft]'))return askCraft(b.dataset.craft);
  if(b=q('[data-shard]'))return askShard(b.dataset.shard);
  if(b=q('[data-recycle]'))return askRecycle(b.dataset.recycle,b.dataset.want);
  if(b=q('[data-melt]'))return askMelt(b.dataset.melt);
  if((b=q('[data-n]'))&&buying&&b.closest('#avDlg')){const v=b.dataset.n;buying.n=v==='max'?buying.max:Math.max(1,Math.min(buying.max,buying.n+ +v));paintAsk();$('avDlgBody').querySelector(`[data-n="${v}"]:not(:disabled)`)?.focus();return}
  if(q('[data-ask-ok]'))return confirmAsk();
  if(b=q('[data-bagkind]')){bagKind=b.dataset.bagkind;paintBag();$('avBagKinds').querySelector('[aria-pressed=true]').focus();return}
  if(b=q('[data-bagitem]'))return openItem(b.dataset.bagitem);
  if(b=q('[data-bagdo]'))return need()?undefined:bagDo(b);
  if(b=q('[data-acc]'))return need()?undefined:dress(b.dataset.id,b.dataset.acc);
  if(b=q('[data-accopen]'))return accOpen(b.dataset.accopen);
  if(b=q('[data-goto]')){if(b.dataset.goto==='nick')return askNick();if(b.dataset.goto==='timed'){location.href='./online.html?mode=timed';return}tab=b.dataset.goto;if(b.dataset.slotto)slot=b.dataset.slotto;if($('avDlg').open)$('avDlg').close();history.replaceState(null,'','#'+HASH[tab]);menu(false);paint();toWin();return}
  if(b=q('[data-world]')){e.preventDefault();if(need())return;b.disabled=true;say('正在走進遊戲世界…');vxGet('world').then(p=>p.open()).catch(e=>say(e.message||'沒有打開，請再按一次。',1)).finally(()=>{b.disabled=false});return}
  if(b=q('[data-bx]')){if(!b.disabled&&!need())BX.click(b);return}
  if(b=q('[data-slot]')){slot=b.dataset.slot;paint();$('avSlots').querySelector('[aria-pressed=true]').focus();return}
  if(b=q('[data-pc]')){buying.pet[b.dataset.pc]=+b.dataset.v;const k=b.dataset.pc,v=b.dataset.v;paintBuy();$('avDlgBody').querySelector(`[data-pc="${k}"][data-v="${v}"]`)?.focus();return}
  if(b=q('[data-color]')){const k=b.dataset.color,v=b.dataset.v;look={...look,[k]:+v};wearSoon();paint();$('avGrid').querySelector(`[data-color="${k}"][data-v="${v}"]`)?.focus();return}
  if(b=q('[data-item]')){const it=BY[b.dataset.item];if(/^(kind|acc|room)$/.test(it.slot)){if(own(it.id))return say(it.slot!=='kind'?'已經有了，可以在「我的寵物」換上。':'你已經有這種寵物了。');return openBuy(it.id)}look={...look,[it.slot]:it.id};wearSoon();paint();$('avGrid').querySelector(`[data-item="${it.id}"]`)?.focus();return}
  if(q('#avRandom')){const rd=n=>Math.floor(Math.random()*n),n={gender:look.gender,hat:'hat.none',back:'back.none',hand:'hand.none'};['race','hair','outfit'].forEach(k=>{const l=mine(k);n[k]=l[rd(l.length)].id});look=orderLook({...n,hairC:rd(10),skin:rd(10)<8?rd(2):rd(4),eye:rd(5),face:rd(4),cloth:rd(10),cloth2:rd(10)});hand98=true;clearTimeout(wearT);wearT=0;paint();return}
  if(q('[data-final]')){const d=$('avFinalPic');tex(doll(look),d);$('avFinalText').textContent=[N.GENDER[look.gender],BY[look.race].name,BY[look.hair].name,BY[look.outfit].name].join('、');$('avFinalErr').hidden=true;$('avFinal').showModal();return}
  if(q('[data-final-ok]')){const b=q('[data-final-ok]');b.disabled=true;$('avFinal').close();const day=new Date(Date.now()+288e5).toISOString().slice(0,10);try{localStorage.setItem('wanye:nkAsk',day)}catch(e){}
    /* 角色在背景存，馬上接著取名字，不用等 */const L={...look},go=send('make','createMyAvatarV281239',[L],'角色選定了，歡迎加入。').then(ok=>{b.disabled=false;if(ok){try{localStorage.removeItem('wanye:newbie')}catch(e){}}return ok});
    NICK.open({created:true,nick:'',tickets:0,sell:false},{pic:tex(doll(L)),before:()=>go,say,done:r=>{if(data){data.nick=r.name;if(r.points!==undefined)data.points=r.points}paint();pushSoon(0,true)}});
    const nk=document.querySelector('dialog.nk'),shut=new Promise(f=>nk?nk.addEventListener('close',f,{once:true}):f());
    Promise.all([go,shut]).then(([ok])=>{if(ok){tab='pet';history.replaceState(null,'','#pet');paint();scrollTo(0,0);setTimeout(()=>ST.openGuide(true),500);softRefresh()}else if(authed()){if(nk&&nk.open)nk.close();$('avFinalErr').textContent=lastErr;$('avFinalErr').hidden=false;$('avFinal').showModal()}});go.then(ok=>{if(!ok&&nk&&nk.open)nk.close()});return}
  if(q('[data-undo]')){if(tryList().length){const v=JSON.parse(saved);look={...look};['race','hair','outfit','hat','back','hand'].forEach(k=>{if(!own(look[k]))look[k]=v[k]})}else look=JSON.parse(saved);hand98=false;clearTimeout(wearT);wearT=0;paint();return}
  if(q('[data-save]')){if(!authed()){location.href='./member.html?next=look';return}saveLook();bar();return}
  if(b=q('[data-buy]'))return openBuy(b.dataset.buy);
  if(b=q('[data-hatch]')){const keep=b.dataset.hatch==='keep',now=data.egg&&data.egg.now,name=$('avEggName')?.value.trim()||'';
    send('hatch','hatchPetV281237',[b.dataset.hatch,name],keep?'牠以後就跟著你了。':'',keep&&now?{kind:'join',title:'牠正在跑向你',icon:tex(petS(now,1,0)),lines:['正在幫牠登記名字…','牠很開心…'],end:d=>{const p=d.pets[d.pets.length-1];return{title:(p?p.name:name||BY[now.kind].name)+'加入了！',text:'牠以後就跟著你。每天餵牠、幫牠洗澡，5 天就會長大。',frames:three(i=>petS(now,1,i))}}}
      :{kind:'hatch',title:now?'換一顆新的蛋':'孵化中',icon:eggPic(),pace:3000,min:2300,lines:['蛋在動了…','聽到裡面有聲音…','蛋殼裂開了…','快出來了！'],end:d=>{const e=d.egg&&d.egg.now;return e?{title:'孵出'+BY[e.kind].name+'了！',text:`${N.PETC[e.look.c][0]}色，${N.MARK[e.look.mark]}，稀有度：${N.RARE[e.look.rare]}`,frames:three(i=>petS(e,1,i)),button:'看看牠'}:{title:'孵化完成'}}});return}
  if(b=q('[data-pet]')){const a=b.dataset.pet;const pid=b.dataset.id;if(a!=='use'&&petOut(pid)){say('牠去探險了，回來才能餵食和洗澡。',1);return}if(a==='bath'&&pid===data.petId)ISLAND.bubble(60);if(a==='feed'&&pid===data.petId)ISLAND.say('heart');if(a!=='use'){puff(b,a);snd(a==='feed'?'munch':'bubble');const first=!data.pets.some(x=>a==='feed'?x.fedToday:x.bathedToday);say((a==='feed'?'吃得好飽！':'洗得香香的！')+(first?'今天的獎勵放進背包了。':'親密度增加了。'))}(a==='use'?(k,n,g,d,f)=>put('petuse',n,g,f):quick)(`[data-pet="${a}"][data-id="${pid}"]`,'petActionV281237',[{petId:pid,action:a}],()=>'',()=>{const p=data.pets.find(x=>x.id===pid);if(!p)return;if(a!=='use')window.dispatchEvent(new CustomEvent('wanye:pet-done',{detail:a}));if(a==='feed'){p.fedToday=true;p.growth=Math.min(p.need,p.growth+1)}else if(a==='bath')p.bathedToday=true;else if(a==='use')data.petId=pid});return}
  if(q('[data-close]')||e.target.tagName==='DIALOG'&&e.target.matches(LOOK_ONLY)){const d=e.target.closest('dialog');if(d)d.close();return}
  if(q('[data-ok]'))confirmBuy();
});
$('avDlg').addEventListener('close',()=>{if(!busy)buying=null});

$('gForm').addEventListener('submit',e=>{e.preventDefault();chatSend($('gText').value)});
{let ok=false;try{ok=localStorage.getItem(RULE)==='1'}catch(e){}$('gRule').hidden=ok;$('gForm').hidden=!ok}
window.addEventListener('hashchange',()=>{tab=hashTab();menu(false);paint();toWin()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&chatOpen()&&!$('avDlg').open)return chatShow(false);if(e.key==='Escape'&&document.body.classList.contains('g-open')){menu(false);$('gMore').focus()}});
addEventListener('wanye:top-photo',()=>{tiM.delete('top');document.querySelectorAll('[data-ti=top]').forEach(c=>PX_TOP(['c.star','a.round','r.4','t.flat'],c));setTimeout(()=>head(tab),60)});
$('avSeason').addEventListener('input',e=>{if(e.target.id==='avVisit')visitText=e.target.value});
$('avSeason').addEventListener('submit',e=>{if(!e.target.matches('[data-visit]'))return;e.preventDefault();if(busy)return;if(visitText.replace(/[\s-]/g,'').length!==6){say('請輸入 6 碼暗號。',true);return}send('claim','claimSeasonV281243',[{line:'visit',code:visitText}],d=>{visitText='';return d.replayed?'今天已經領過了':'領到'+(d.gotText||'獎勵')},{kind:'gift',title:'對暗號中',icon:picOf('mat.gear')||picOf('shard'),lines:['店員正在看你的暗號…'],end:(d,t)=>({title:'暗號正確！',text:t+'。'})})});
let later=0;window.addEventListener('wanye:tasks-changed',()=>{clearTimeout(later);later=setTimeout(()=>{if(busy||flying.size)return;extra=null;refresh()},900)});

try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.token===token()&&c.data&&c.data.look)take(c.data)}catch(e){}
/* v28.14.79 剛註冊、還沒有角色的人：不等後台，馬上出現選角畫面。後台回來如果其實有角色，會自動換成村子 */
if(!data&&authed())try{const m=JSON.parse(localStorage.getItem('wanye:memberCache')||'null'),v=m&&m.data&&m.data.memberCenter&&m.data.memberCenter.village;if(localStorage.getItem('wanye:newbie')===token()||v&&v.created===false&&m.memberToken===token()){data={ok:true,member:true,name:'',points:0,nick:null,created:false,look:{...START},owned:[],pets:[],petId:'',egg:null,bag:null,box:null,craft:null,hunt:false,shopOpen:false,shop:[],guess:1};shop=[];ready=true}}catch(e){}
if(window.POND)POND.mount(document.querySelector('.av-view'),ok=>{if(!ok)return say('這個位置有人了，選旁邊的。',1);snd('step');pushSoon(60)});
ISLAND.mount($('avScene'),id=>{
  pushSoon(120);
  if(id==='story'||id==='lime'||document.body.classList.contains('g-home')||/^(hunt|mine|box|store|pet|pack|task)$/.test(id))return enter(id);
  if(id==='top'||id==='fish'){tab=id;history.replaceState(null,'','#'+id);paint();$('gShell').scrollIntoView({behavior:still?'auto':'smooth',block:'start'});return}
  if(id==='lucky'&&!(extra&&extra.lucky.odds.length)){location.href='./online.html?mode=timed';return}
  const T=id==='craft'?'craft':'trade';if(!authed()){location.href='./member.html?next='+T;return}
  if(!member()||!data.created)return;if(!data.craft)return say('這個功能正在更新，請晚點再來。',1);
  tab=T;history.replaceState(null,'','#'+HASH[tab]);paint();(id==='recycle'?$('avRecycle'):$('gShell')).scrollIntoView({behavior:still?'auto':'smooth',block:'start'});
});
/* 背景存檔超過一下才顯示「儲存中」 */
{let n=0,s=0,t=0;const e=$('avSync');/* 打怪、農場這些先在手機算好，背景存就好，不用提醒；只有真的要等的才顯示 */const bg=a=>/^(get|hunt|villageSocial|playDaily|sendVillage|checkIn)/.test(a);
window.addEventListener('wanye:rpc-write-start',x=>{const a=x.detail.action;if(/^get/.test(a))return;n++;if(bg(a))return;s++;clearTimeout(t);t=setTimeout(()=>{e.hidden=!s},1500)});window.addEventListener('wanye:rpc-write-end',x=>{const a=x.detail.action;if(/^get/.test(a))return;n=Math.max(0,n-1);if(bg(a))return;s=Math.max(0,s-1);if(!s){clearTimeout(t);e.hidden=true}});
/* 頁面開著過了半夜 12 點：每日任務、免費次數都換新的一天。正在玩、存檔或打字時先等。 */
const today=()=>Math.floor((Date.now()+288e5)/864e5),day0=today();let gone=false;const turn=()=>{if(gone||document.hidden||today()===day0||n||!HN.core.free()||document.body.classList.contains('g-play')||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))return;gone=true;clearInterval(tm);say('新的一天，每日任務和免費次數更新了。');setTimeout(()=>location.reload(),900)},tm=setInterval(turn,20000);
document.addEventListener('visibilitychange',()=>setTimeout(turn,300))}
paint();liveSoon(50);refresh().then(()=>{if(liveBusy||liveW)pushSoon(50);else liveSoon(50)});
$('avScene').addEventListener('click',()=>pushSoon(120));
})();
