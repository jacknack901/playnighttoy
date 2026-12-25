/* 頑夜 TOY｜劇情任務、成就、稱號 v28.13.00。故事和人物都是原創；條件和獎勵由後端 SY_STEP_V281300 決定，這裡依同樣順序放文字 */
(function(){
'use strict';
const L=(g,race,hair,outfit,hat,o={})=>({gender:g,race:'race.'+race,hair:'hair.'+hair,outfit:'outfit.'+outfit,hat:'hat.'+hat,back:'back.none',hand:'hand.none',hairC:3,skin:1,eye:0,face:0,cloth:0,cloth2:1,...o});
const WHO={lamp:['燈爺爺','守燈的老村長',L(0,'human','round','starrobe','wizard',{hairC:3,cloth:7,cloth2:6,beard:1})],he:['阿禾','種菜的女孩',L(1,'human','braid','overall','ribbon',{hairC:0,cloth:2,cloth2:6,face:2})],stone:['石叔','礦坑領班',L(0,'human','short','guard','goggles',{hair:'hair.ahoge',hairC:2,skin:2,cloth:3,cloth2:4})],silver:['銀老闆','收藏逆轉幣的人',L(0,'cat','round','haori','none',{hairC:3,cloth:4,cloth2:6,eye:0})],red:['紅姐','鬥技場主持人',L(1,'dragon','pony','idol','none',{hairC:7,cloth:1,cloth2:6,eye:3,face:1})],shade:['黑傘小姐','來路不明的旅人',L(1,'imp','long','knight','none',{hairC:2,cloth:7,cloth2:4,eye:4,skin:0})]};
/* [章名, 這一章的一句話, 五段：[誰, 段名, 對話, 任務說明, 去哪裡]] */
const CH=[
['熄掉的燈','村口那盞燈，昨晚第一次沒有亮。',[
 ['lamp','沒有亮的燈',['你來得正好。這盞燈亮了一百年，昨晚卻自己熄了。','沒有燈，野外的怪會跑進村子。你拿著武器，去外面看看吧。'],'打過野外第 1 關','hunt'],
 ['he','踩壞的田',['我的田被踩得亂七八糟！不是怪，是人的腳印。','先幫我把菜收起來，我再告訴你我看到什麼。'],'農場收成 6 塊','farm'],
 ['stone','地底的聲音',['阿禾看到的腳印，是往礦坑去的。','昨晚底下有敲石頭的聲音，可是那時候沒有人上工。你下去一層看看。'],'礦坑挖到第 2 層','mine'],
 ['shade','撐傘的人',['別緊張，我也在找同一個人。','他拿走的不是燈，是燈裡的星光。想追上他，你還要再強一點。'],'打過野外第 5 關','hunt'],
 ['lamp','第一片星光',['野外最深的地方有一隻大傢伙，牠身上在發光。','那是燈的碎片。把牠打倒，帶回來。'],'打倒第 10 關的首領','hunt']]],
['會說話的硬幣','銀老闆說，有一枚硬幣在半夜叫他的名字。',[
 ['silver','半夜的聲音',['喂，你就是打倒大傢伙的那個人？','我收藏的硬幣最近會說話。先讓我看看你夠不夠格聽。'],'角色升到 8 級','hunt'],
 ['he','給銀老闆的菜',['銀老闆一整天沒吃東西，都在聽硬幣說話。','我接了幾張訂單，忙不過來。你幫我交貨，順便送一份給他。'],'完成農場訂單 3 張','farm'],
 ['silver','五種圖案',['硬幣說的是一句話，可是分成好幾枚。','你手上的種類越多，聽到的就越完整。先收集 5 種。'],'收集逆轉幣 5 種','coin'],
 ['silver','翻過來的那一面',['有意思。把幣翻到黑面，聲音就變了。','到對戰桌打贏幾關，讓它們多翻幾次。'],'逆轉幣打過第 3 關','coin'],
 ['shade','硬幣說了什麼',['「燈不是熄了，是被關起來了。」這就是那句話。','關燈的人往北邊去了。那裡的怪更強，跟我來。'],'打過野外第 20 關','hunt']]],
['田裡的腳印','腳印每天多一排，全都是同一隻左腳。',[
 ['he','只有左腳',['你看，又多了一排，而且只有左腳。','我想設陷阱。先把農場弄大一點，讓他沒地方躲。'],'農場升到 3 級','farm'],
 ['stone','石頭裡的鞋',['我在礦坑挖到一塊奇怪的石頭，裡面包著一隻右腳的鞋。','旁邊一定還有別的東西。你也來挖，挖到收藏品給我看。'],'挖到礦石收藏 1 種','mine'],
 ['red','來鬥技場','聽說你在找一個只穿一隻鞋的人？|他來過我的場子。想知道更多，先上場贏一場給我看。'.split('|'),'對戰贏 1 場','pvp'],
 ['stone','會發光的礦',['那隻鞋底下黏著寶石的粉。','你自己做一顆 2 級寶石，拿來比對顏色。'],'寶石升到 2 級','forge'],
 ['lamp','找到主人',['這是上一任守燈人的鞋。他三十年前就失蹤了。','第二片星光在更遠的地方。小心，他也在那裡。'],'打過野外第 30 關','hunt']]],
['礦坑裡的歌','每天同一個時間，地底會有人唱歌。',[
 ['lamp','每天都來',['那首歌我聽過，是守燈人點燈時唱的。','你每天過來簽個到，陪我一起聽。聽完整首，就知道他想說什麼。'],'累積簽到 5 天','daily'],
 ['he','歌裡的季節',['歌詞裡有好多種菜的名字耶。','我們把歌裡唱到的都種出來，好不好？'],'種過 6 種作物','farm'],
 ['silver','歌的第二段',['第二段唱的是硬幣。翻一次，亮一盞；翻兩次，暗一盞。','再打贏幾關，我想聽聽看差在哪裡。'],'逆轉幣打過第 8 關','coin'],
 ['stone','唱歌的地方',['聲音是從第 10 層傳上來的。','那一層我們從來沒有挖到過，怎麼會有人？'],'礦坑挖到第 10 層','mine'],
 ['shade','我認得這首歌',['……他是我爺爺。','他沒有偷走燈光，他把光藏起來了。有東西在追他。那東西就在前面。'],'打過野外第 45 關','hunt']]],
['鬥技場的邀請','紅姐收到一封信，署名是「影子」。',[
 ['red','影子的信',['信上寫：「給我最強的人，不然我就把所有的燈都拿走。」','先別慌。大家要吃飽才有力氣，去幫阿禾把訂單交完。'],'完成農場訂單 15 張','farm'],
 ['red','選出代表',['我要辦一場選拔，誰贏得多，誰就代表村子。','你至少要贏 5 場，我才放心讓你去。'],'對戰贏 5 場','pvp'],
 ['silver','十二枚硬幣',['影子最怕反光的東西。','收集 12 種逆轉幣，排成一圈，它就走不進來。'],'收集逆轉幣 12 種','coin'],
 ['stone','最後的準備',['我幫你磨過武器了，但是武器再好，也要有力氣拿。','去練到 25 級再出發。'],'角色升到 25 級','hunt'],
 ['shade','影子來了',['它沒有依約定的時間來。它現在就在村口。','把它引到野外去，不要讓它碰到燈！'],'打過野外第 60 關','hunt']]],
['沒有月亮的晚上','影子退走了，可是月亮也跟著不見。',[
 ['stone','地底的月光',['月亮不見以後，礦石反而亮起來了。','多挖幾種回來，擺在路邊當燈用。'],'礦石收藏 6 種','mine'],
 ['he','半夜的田',['沒有月光，菜都不想長了。','我們把農場顧好，讓大家知道天還是會亮的。'],'農場升到 8 級','farm'],
 ['silver','少掉的一枚',['有一枚幣，兩面都是黑的。我從來沒看過。','它的主人在第 15 關等你。贏了他，問他這是什麼意思。'],'逆轉幣打過第 15 關','coin'],
 ['lamp','守燈人的日子',['守燈沒有祕訣，就是每天都來。','等你簽到滿 14 天，我就把點燈的方法教給你。'],'累積簽到 14 天','daily'],
 ['shade','爺爺在那裡',['看，前面有光！是爺爺，他一個人擋著影子。','快點，我們過去幫他！'],'打過野外第 80 關','hunt']]],
['最長的一夜','全村的人都站在燈下，等你回來。',[
 ['red','全村的力氣',['影子打不死，因為它吃的是害怕。','你在場上贏得越多，大家就越不怕。再去贏幾場！'],'對戰贏 15 場','pvp'],
 ['he','給大家的早餐',['天亮以後，大家一定會很餓。','我要準備 12 種不同的菜。你幫我，好嗎？'],'種過 12 種作物','farm'],
 ['stone','燈心',['燈壞掉的地方，是中間那顆寶石。','做一顆 5 級的寶石，它才撐得住全部的星光。'],'寶石升到 5 級','forge'],
 ['shade','最深的地方',['影子是從地底出來的，我們要把洞補起來。','第 30 層。我撐傘，你挖。'],'礦坑挖到第 30 層','mine'],
 ['lamp','點燈',['星光都到齊了，只差最後一片，在影子的身體裡。','去吧，守燈人。這次，換你把燈點亮。'],'打過野外第 100 關','hunt']]]];
const STEP=CH.flatMap((c,i)=>c[2].map((s,k)=>({ch:i,k,who:s[0],name:s[1],say:s[2],ask:s[3],go:s[4]})));
const RN=['普通','稀有','史詩','傳說'];
window.PAGE_STORY=A=>{
const {esc,num}=A,H=A.H,cv=VX.cv,off=x=>x?' disabled':'',run=(a,p,patch)=>VX.run(A,a,p,patch);let root=null,on=false,tab='story',look=-1,busy=false;const Y=()=>{const d=H.data();return d&&d.sy},dy=()=>(H.data()||{}).dy;
const face=id=>SOC.face(WHO[id][2],'big'),now=y=>y.n<y.total?{...STEP[y.n],need:y.step[y.n],v:Math.min(y.v[y.step[y.n][0]]||0,y.step[y.n][1])}:null,ready=()=>{const y=Y(),q=y&&now(y);return!!q&&q.v>=q.need[1]};
/* 對話視窗：頭像、名牌、一句一句出現 */
function talk(st,lines,end){return new Promise(ok=>{const e=document.createElement('dialog'),w=WHO[st.who];e.className='tk-dlg';e.setAttribute('aria-label',w[0]+'說');e.innerHTML=`<div class="tk-pic"><canvas aria-hidden="true"></canvas></div><div class="tk-box"><b class="tk-n">${esc(w[0])}<small>${esc(w[1])}</small></b><p aria-live="polite"></p><button type="button" class="tk-go">▼</button></div>`;document.body.append(e);VX.put(e.querySelector('canvas'),SOC.doll(w[2]));e.showModal();let i=-1,t=0,full='';const p=e.querySelector('p'),b=e.querySelector('button');
  const next=()=>{if(t){clearInterval(t);t=0;p.textContent=full;return}if(++i>=lines.length){e.close();return}full=lines[i];b.textContent=i===lines.length-1?end||'知道了':'▼';if(A.still){p.textContent=full;return}let k=0;p.textContent='';t=setInterval(()=>{k++;p.textContent=full.slice(0,k);if(k%3===0)A.snd('tick');if(k>=full.length){clearInterval(t);t=0}},26)};e.addEventListener('click',next);e.addEventListener('close',()=>{clearInterval(t);e.remove();ok()});next()})}
function storyHtml(y){const q=now(y),c=CH[look<0?(q?q.ch:CH.length-1):look],ci=CH.indexOf(c),base=ci*5;return `${q?`<section class="sy-now"><div class="sy-pic">${face(q.who)}<b>${esc(WHO[q.who][0])}</b></div><div><small>第 ${q.ch+1} 章　${esc(CH[q.ch][0])}</small><h2>${esc(q.name)}</h2><p>${esc(q.ask)}</p><div class="sy-bar"><i><u style="width:${q.v/q.need[1]*100}%"></u></i><span>${num(q.v)} / ${num(q.need[1])}</span></div>${VX.rwHtml(A,q.need[2])}<div class="vx-act">${q.v>=q.need[1]?`<button class="av-btn go" type="button" data-sy="next"${off(busy)}>完成，領獎勵</button>`:`<button class="av-btn go" type="button" data-goto="${q.go}">前往</button>`}<button class="av-btn" type="button" data-sy="talk">聽他說</button></div></div></section>`:'<section class="g-card"><h2>燈又亮了</h2><p>第一季的故事全部完成。下一季準備好會放在這裡。</p></section>'}
<section class="g-card"><div class="sy-ch"><button type="button" class="av-btn" data-sy="ch" data-k="${ci-1}"${off(!ci)} aria-label="上一章">◀</button><div><h2>第 ${ci+1} 章　${esc(c[0])}</h2><p>${esc(c[1])}</p></div><button type="button" class="av-btn" data-sy="ch" data-k="${ci+1}"${off(ci>=CH.length-1)} aria-label="下一章">▶</button></div><ol class="sy-l">${c[2].map((s,k)=>{const i=base+k,ok=i<y.n,cur=i===y.n;return `<li class="${ok?'ok':cur?'now':'no'}">${ok||cur?SOC.face(WHO[s[0]][2]):'<span class="sc-face none"></span>'}<div><b>${ok||cur?esc(s[1]):'？？？'}</b><small>${ok||cur?esc(s[3]):'完成前一段就會出現'}</small></div>${ok?`<button type="button" class="av-btn" data-sy="re" data-k="${i}">重看</button>`:VX.rwHtml(A,y.step[i][2])}</li>`}).join('')}</ol><div class="sy-pg"><i><u style="width:${y.n/y.total*100}%"></u></i><small>全部 ${y.n} / ${y.total}</small></div></section>`}
function achHtml(){const d=dy();if(!d)return '';const l=d.ach,n=l.reduce((a,x)=>a+x.k,0),all=l.reduce((a,x)=>a+x.n,0),can=l.filter(x=>x.k<x.n&&x.now>=x.at);return `<section class="ac-top"><b>${n}</b><div><h2>成就 ${n} / ${all}</h2><i><u style="width:${n/all*100}%"></u></i>${can.length?`<button class="av-btn go" type="button" data-sy="all"${off(busy)}>領取 ${can.length} 個</button>`:'<small>完成會有星星，點進去就能領。</small>'}</div></section><ul class="ac-l">${l.slice().sort((a,b)=>(b.k<b.n&&b.now>=b.at)-(a.k<a.n&&a.now>=a.at)).map(x=>{const f=x.k>=x.n,ok=!f&&x.now>=x.at;return `<li class="${ok?'ready':f?'got':''}"><div class="ac-s" aria-label="${x.k} 顆星">${'★'.repeat(x.k)}<s>${'★'.repeat(x.n-x.k)}</s></div><b>${esc(x.name)}</b><small>${f?'全部完成':num(Math.min(x.now,x.at))+' / '+num(x.at)+' '+x.unit}</small><i><u style="width:${f?100:Math.min(100,x.now/x.at*100)}%"></u></i>${f?'':VX.rwHtml(A,x.r)}${f?'':ok?`<button class="av-btn go" type="button" data-sy="ach" data-k="${x.id}"${off(busy)}>領取</button>`:`<button class="av-btn" type="button" data-goto="${x.go}">前往</button>`}</li>`}).join('')}</ul>`}
const WHAT={stage:'打過野外第 # 關',farm:'農場 # 級',deep:'礦坑第 # 層',ring:'逆轉幣第 # 關',coins:'逆轉幣 # 種',relics:'礦石收藏 # 種',win:'對戰贏 # 場',signs:'簽到 # 天',hearts:'收到愛心 # 顆',story:'劇情完成 # 段',gems:'寶石 # 級',medal:'成就 # 個'};
function titleHtml(y){const n=y.titles.filter(t=>t[5]).length;return `<section class="g-card"><h2>稱號 ${n} / ${y.titles.length}</h2><p>戴上稱號，會顯示在你的名字、名片和排行榜。</p><ul class="ti-l">${y.titles.map(t=>`<li class="${t[5]?'':'no'}"><i class="ti r${t[4]}">${esc(t[1])}</i><small>${t[5]?RN[t[4]]:esc((WHAT[t[2]]||'').replace('#',t[3]))}</small>${t[5]?`<button class="av-btn${y.t===t[0]?'':' go'}" type="button" data-sy="title" data-k="${y.t===t[0]?'':t[0]}">${y.t===t[0]?'拿下來':'戴上'}</button>`:`<small>現在 ${num(y.v[t[2]]||0)}</small>`}</li>`).join('')}</ul></section>`}
function html(){const y=Y();if(!y)return H.err()?`<p class="av-lead">${esc(H.err())}</p>`:!H.data()?G_LOAD('正在翻開冒險手冊','daily'):'<p class="av-lead">冒險手冊正在印刷，店家更新系統後就會開放。</p>';const d=dy(),a=d?d.ach.filter(x=>x.k<x.n&&x.now>=x.at).length:0;return `<div class="vx sy"><div class="vx-tabs" role="group" aria-label="冒險手冊">${[['story','劇情',ready()?1:0],['ach','成就',a],['title','稱號',0]].map(x=>`<button type="button" data-sy="tab" data-k="${x[0]}" aria-pressed="${tab===x[0]}">${x[1]}${x[2]?`<sup>${x[2]}</sup>`:''}</button>`).join('')}</div>${tab==='story'?storyHtml(y):tab==='ach'?achHtml():titleHtml(y)}</div>`}
function paint(){tell();if(!root||!on)return;const y=scrollY;root.innerHTML=html();SOC.init(A);SOC.pics(root);if(Math.abs(scrollY-y)>2)scrollTo(0,y)}
let npcOk=false;const tell=()=>{if(window.ISLAND&&ISLAND.npc&&Y())try{const w=WHO.lamp;ISLAND.npc(npcOk?null:[0,1,2].map(i=>SOC.doll(w[2],i)),w[0],ready()?2:now(Y())?1:0);npcOk=true}catch(e){}const d=dy(),k=(ready()?1:0)+(d?d.ach.filter(x=>x.k<x.n&&x.now>=x.at).length:0);document.querySelectorAll('.sy-n').forEach(e=>{e.hidden=!k;e.textContent=k;e.setAttribute('aria-label',k+' 個獎勵可以領')})};
async function act(b){const a=b.dataset.sy,k=b.dataset.k,y=Y();if(!y)return;if(a==='tab'){tab=k;return paint()}if(a==='ch'){look=+k;return paint()}
  if(a==='talk'){const q=now(y);return void talk(q,q.say,'好，我去')}if(a==='re'){const q=STEP[+k];return void talk(q,q.say)}
  if(a==='next'){const q=now(y),r=q.need[2];busy=true;look=-1;A.snd('win');const j=run('sy.next',{n:y.n},d=>{d.sy.n++});const x=await j;busy=false;if(!x)return paint();A.say('得到 '+VX.reward(A,r).map(z=>z[2]).join('、')+'。');if(r.bag)A.refresh();paint();const n=now(Y());if(n){if(n.k===0)await chapter(n.ch);await talk(n,n.say,'好，我去')}else await talk(STEP[STEP.length-1],['燈亮了。你聽，村子裡的人都在喊你的名字。','從今天起，你就是頑夜村的守燈人。'],'謝謝大家');return}
  if(a==='ach'||a==='all'){const l=dy().ach.filter(x=>x.k<x.n&&x.now>=x.at&&(a==='all'||x.id===k));busy=true;paint();A.snd('perfect');let bag=false;const got=[];for(const x of l){const r=await run('dy.ach',{id:x.id});if(r)got.push(x.name)}busy=false;paint();if(got.length)A.say('領到 '+got.length+' 個成就的獎勵。');if(bag)A.refresh();return}
  if(a==='title'){A.snd('flip');return void run('sy.title',{id:k},d=>{d.sy.t=k}).then(r=>{if(r){A.say(k?'戴上新稱號了。':'稱號拿下來了。');A.title()}})}}
/* 換章的過場 */
function chapter(i){return new Promise(ok=>{const e=document.createElement('dialog');e.className='sy-cut';e.innerHTML=`<div><small>第 ${i+1} 章</small><h2>${esc(CH[i][0])}</h2><p>${esc(CH[i][1])}</p></div>`;document.body.append(e);e.showModal();A.snd('rare');const end=()=>{if(e.open)e.close()};e.onclick=end;setTimeout(end,A.still?900:2600);e.addEventListener('close',()=>{e.remove();ok()})})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sy]');if(b&&root&&root.contains(b)&&!b.disabled)act(b)});addEventListener('wanye:hunt',paint);addEventListener('wanye:vx',paint);
return{tell,ready,now:()=>{const y=Y();return y&&now(y)},async intro(){const y=Y();if(y&&y.n===0){await chapter(0);await talk(STEP[0],STEP[0].say,'好，我去')}},show(el,v){root=el;const f=v&&!on;on=v;if(v){if(f)look=-1;if(!H.data())H.load();paint()}}}};
})();
