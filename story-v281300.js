/* 頑夜 TOY｜劇情任務、成就、稱號 v28.13.00。故事和人物都是原創；條件和獎勵由後端 SY_STEP_V281300 決定，這裡依同樣順序放文字 */
(function(){
'use strict';
const L=(g,race,hair,outfit,hat,o={})=>({gender:g,race:'race.'+race,hair:'hair.'+hair,outfit:'outfit.'+outfit,hat:'hat.'+hat,back:'back.none',hand:'hand.none',hairC:3,skin:1,eye:0,face:0,cloth:0,cloth2:1,...o});
const WHO={lamp:['燈爺爺','守燈的老村長',L(0,'human','round','starrobe','wizard',{hairC:3,cloth:7,cloth2:6,beard:1})],he:['阿禾','種菜的女孩',L(1,'human','braid','overall','ribbon',{hairC:0,cloth:2,cloth2:6,face:2})],stone:['石叔','礦坑領班',L(0,'human','short','guard','goggles',{hair:'hair.ahoge',hairC:2,skin:2,cloth:3,cloth2:4})],silver:['銀老闆','收藏逆轉幣的人',L(0,'cat','round','haori','none',{hairC:3,cloth:4,cloth2:6,eye:0})],red:['紅姐','鬥技場主持人',L(1,'dragon','pony','idol','none',{hairC:7,cloth:1,cloth2:6,eye:3,face:1})],shade:['黑傘小姐','來路不明的旅人',L(1,'imp','long','knight','none',{hairC:2,cloth:7,cloth2:4,eye:4,skin:0})],lime:['萊姆店長','頑夜 TOY 的店長',null]};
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
/* 店長委託：另一條故事，順序和後端 SY_SIDE_V281441 一樣 */
const SIDE=[
['沒有名字的箱子','店門口多了一個紙箱，上面沒有寫是誰寄的。',[
 ['lime','空的紙箱',['嗨。箱子打開是空的，只有一張紙條：「給最會逛的人」。','應該是在說你。去店裡逛一圈，把喜歡的收藏起來，我猜箱子會有反應。'],'到商城收藏 1 件喜歡的商品','shop'],
 ['he','魚嘴裡的信',['剛剛有條魚跳起來，嘴裡好像咬著紙！','牠又游走了。你多釣幾條，說不定會釣到寫信的人。'],'累積釣到 10 條魚','fish'],
 ['lamp','問問神明',['信上只寫了一個「等」字。','等什麼呢？到廟裡求支籤，神明比我們看得遠。'],'到頑夜廟求籤 1 天','temple'],
 ['red','會轉的線索',['箱子底下有一圈一圈的刮痕，是陀螺轉過的痕跡。','來比幾場，讓我看看是哪一種陀螺留下的。'],'陀螺贏 3 場','top'],
 ['shade','往西門町',['刮痕裡有西門町的灰塵，我認得那個味道。','寄件人從那條街來的。過去幫幾個人的忙，他們會告訴你。'],'在西門町完成 1 個任務','xm']]],
['西門町的月亮','有人說，箱子是一個從不說話的客人寄的。',[
 ['silver','卡背上的字',['那位客人留了一張卡，背面有半句話。','卡片越多，越拼得出來。先收集 10 種給我看。'],'收集 10 種卡片','pack'],
 ['he','狗狗聞得到',['我們聞不到，但寵物聞得到啊！','帶一隻在身邊，讓牠走前面。'],'養 1 隻寵物','pet'],
 ['red','擋路的人',['有幾個人不想讓你找到寄件人。','上場打贏他們，他們就會讓開。'],'對戰贏 3 場','pvp'],
 ['stone','路上的腳印',['腳印往野外去了，很深，像是扛著很重的東西。','跟過去看看。'],'打過野外第 25 關','hunt'],
 ['lime','第一位客人',['我想起來了。開店第一天，有個客人站在櫥窗前面很久，什麼都沒說。','他說他還會再來。你也來店裡坐坐吧，我想讓你看看那個櫥窗。'],'到店輸入暗號、買過 1 次商品、收藏 10 件商品，做到一樣就好','shop']]],
['陀螺少年的挑戰書','信裡掉出一張挑戰書，字寫得歪歪的。',[
 ['red','挑戰書',['「贏我 15 場，我就告訴你箱子裡本來有什麼。」','口氣不小。去練吧，我幫你算場次。'],'陀螺贏 15 場','top'],
 ['lamp','每天一支籤',['那孩子我見過，他每天都到廟裡求籤，只問同一件事。','你也去幾天，也許會遇到他。'],'到頑夜廟求籤 5 天','temple'],
 ['silver','他掉的幣',['他掉了一枚逆轉幣，正面磨得看不見了。','把桌上的人都贏過去，會有人認得這枚幣。'],'逆轉幣打過第 6 關','coin'],
 ['he','河邊的約定',['他說他跟一個大人約在河邊，可是那個人一直沒來。','我們去那裡釣魚等，好不好？'],'累積釣到 60 條魚','fish'],
 ['shade','他在等誰',['他等的人，就是寄箱子的人。','那個人被困在野外第 40 關。走，去接他。'],'打過野外第 40 關','hunt']]],
['打烊之後','關燈以後，櫥窗裡還有一盞小燈亮著。',[
 ['silver','拼好的那句話',['卡片快齊了，我看到前半句：「第一次有人陪我」。','再多找一些，後半句就出來了。'],'收集 30 種卡片','pack'],
 ['lime','每個人一份',['後半句是「挑玩具」。原來他寄箱子，是想請我幫大家挑禮物。','村裡六個人，一人一份。你比較會挑，幫我選。'],'到商城收藏 6 件商品','shop'],
 ['shade','還給街上的人',['他在西門町欠了好多人情。','我們替他還，一件一件來。'],'在西門町完成 12 個任務','xm'],
 ['stone','搬箱子的車',['箱子裝滿了，我推不動。','跟阿禾借農場的車。她說農場要再大一點，車才進得去。'],'農場升到 6 級','farm'],
 ['lime','送到了',['最後一段路，在第 55 關後面。他和那個孩子都在那裡等。','箱子你來送。我先回去把燈打開，今天晚一點打烊。'],'打過野外第 55 關','hunt']]]];
const SSTEP=SIDE.flatMap((c,i)=>c[2].map((s,k)=>({ch:i,k,who:s[0],name:s[1],say:s[2],ask:s[3],go:s[4],side:1})));
const RN=['普通','稀有','史詩','傳說'];
window.PAGE_STORY=A=>{
const {esc,num}=A,H=A.H,cv=VX.cv,off=x=>x?' disabled':'',run=(a,p,patch)=>VX.run(A,a,p,patch);let root=null,on=false,tab='story',tr='a',look=-1,busy=false,hint=null,hintAt=0;const Y=()=>{const d=H.data(),y=d&&d.sy,e=H.env&&H.env();if(y&&e&&!e.sy)delete y.side;return y},dy=()=>(H.data()||{}).dy;
const face=(id,c='big')=>id==='lime'?`<span class="sc-face ${c}"><canvas data-limef aria-hidden="true"></canvas></span>`:SOC.face(WHO[id][2],c),at=(l,st,n,y)=>n<l.length&&st[n]?{...st[n],need:l[n],v:Math.min(y.v[l[n][0]]||0,l[n][1])}:null,now=y=>at(y.step,STEP,y.n,y),sNow=y=>y.side?at(y.side,SSTEP,y.b||0,y):null,cur=y=>tr==='b'&&y.side?sNow(y):now(y),okA=q=>!!q&&q.v>=q.need[1],ready=()=>{const y=Y();return!!y&&(okA(now(y))||okA(sNow(y)))};
const LINKS={shop:['./shop.html','去逛商城'],xm:['./ximen/index.html','去西門町']},goBtn=go=>LINKS[go]?`<a class="av-btn go" href="${LINKS[go][0]}"${go==='xm'?' data-xm':''}>${LINKS[go][1]}</a>`:`<button class="av-btn go" type="button" data-goto="${go}">前往</button>`;
/* 看其他遊戲、商城的累積數字，順便看有沒有拿到隱藏稱號。後端沒有新版就不問 */
async function peek(egg){const y=Y();if(!y||!y.side||!egg&&Date.now()-hintAt<20000)return;hintAt=Date.now();const r=await A.H.call('so.sy',egg?{egg}:{},{quiet:true});if(!r)return;try{localStorage.setItem('pn_sy',Date.now())}catch(e){}const h=r.huntDone||{};hint=h.hint||hint;paint();for(const x of h.hide||[])await found(x)}
async function found(x){/* 在遊戲世界裡不跳出來擋畫面，離開後再說 */while(window.WORLD_NOW&&WORLD_NOW.state())await new Promise(f=>setTimeout(f,1200));return new Promise(ok=>{const e=document.createElement('dialog');e.className='sy-cut sy-got';e.innerHTML=`<div><small>發現隱藏稱號</small><h2><i class="ti r${x[3]}">${esc(x[1])}</i></h2><p>${esc(x[2])}</p><div class="vx-act"><button type="button" class="av-btn go" data-k="1">現在戴上</button><button type="button" class="av-btn" data-k="">先收著</button></div></div>`;document.body.append(e);e.addEventListener('click',z=>{const b=z.target.closest('button');if(!b)return;if(b.dataset.k)run('sy.title',{id:x[0]},d=>{d.sy.t=x[0]}).then(()=>{A.title();paint()});e.close()});e.addEventListener('close',()=>{e.remove();ok()});e.showModal();A.snd('rare')})}
/* 這一段適合看的商品：讀商店街同一份靜態檔 */
const pic1=(u)=>/^https:\/\//.test(u||'')?esc(String(u).replace(/sz=w\d+/,'sz=w300')):'';let goods=null,gAsk=0;
function goodsHtml(q){if(!goods){if(!gAsk&&window.PERK){gAsk=1;PERK.load().then(n=>{goods=n;paint()}).catch(()=>{})}return ''}
  const d=Math.floor(Date.now()/864e5)+(q?q.ch*5+q.k:0),L=[],fr=goods.fr.filter(x=>pic1(x.imageUrl)),tp=fr.filter(x=>x.category==='陀螺'),cd=fr.filter(x=>/卡/.test(x.category+x.name)),p=q&&q.go==='top'&&tp.length?tp:q&&q.go==='pack'&&cd.length?cd:fr,c=goods.cl.filter(x=>pic1(x.imageUrl)),k=goods.ku.filter(x=>pic1(x.imageUrl));
  const add=(x,u,t)=>x&&!L.some(z=>z[0]===u)&&L.push([u,x.imageUrl,x.name,t]);for(let i=0;i<2&&i<p.length;i++){const x=p[(d+i*37)%p.length];add(x,'./shop.html?q='+encodeURIComponent(x.name),x.type==='現貨'?'現貨':'新品預購')}if(c.length){const x=c[d%Math.min(c.length,6)];add(x,'./shop.html?q='+encodeURIComponent(x.name),'快結單')}if(k.length){const x=k[d%k.length];add(x,'./kuji.html?id='+encodeURIComponent(x.id),'一番賞 剩 '+num(x.remainingDraws)+' 抽')}
  return L.length?`<section class="g-card sy-shop"><h2>${q&&q.who!=='lime'?esc(WHO[q.who][0])+'也想看的':'萊姆今天推薦'}</h2><div>${L.map(x=>`<a href="${x[0]}"><img src="${pic1(x[1])}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><em>${esc(x[3])}</em><b>${esc(x[2])}</b></a>`).join('')}</div></section>`:''}
/* 對話視窗：頭像、名牌、一句一句出現 */
function talk(st,lines,end){return new Promise(ok=>{const e=document.createElement('dialog'),w=WHO[st.who],lm=st.who==='lime'&&window.LIME;e.className='tk-dlg';e.setAttribute('aria-label',w[0]+'說');e.innerHTML=`<div class="tk-pic"><canvas aria-hidden="true"></canvas></div><div class="tk-box"><b class="tk-n">${esc(w[0])}<small>${esc(w[1])}</small></b><p aria-live="polite" data-i18n-off></p><button type="button" class="tk-go">▼</button></div>`;document.body.append(e);{const c=e.querySelector('canvas');if(lm){c.width=360;c.height=340;LIME.draw(c.getContext('2d'),180,330,300,{pose:'cap'})}else if(w[2])VX.put(c,SOC.doll(w[2]))}e.showModal();let i=-1,t=0,full='';const p=e.querySelector('p'),b=e.querySelector('button');
  const next=()=>{if(t){clearInterval(t);t=0;p.textContent=full;return}if(++i>=lines.length){e.close();return}full=window.I18N?I18N.t(lines[i]):lines[i];b.textContent=i===lines.length-1?end||'知道了':'▼';if(A.still){p.textContent=full;return}let k=0;p.textContent='';t=setInterval(()=>{k++;p.textContent=full.slice(0,k);if(k%3===0)A.snd('tick');if(k>=full.length){clearInterval(t);t=0}},26)};e.addEventListener('click',next);e.addEventListener('close',()=>{clearInterval(t);e.remove();ok()});next()})}
function storyHtml(y){const sd=tr==='b'&&!!y.side,q=cur(y),K=sd?SIDE:CH,N=sd?y.b||0:y.n,LS=sd?y.side:y.step,all=LS.length,c=K[look<0?(q?q.ch:K.length-1):look],ci=K.indexOf(c),base=ci*5;return `${y.side?`<div class="sy-tr" role="group" aria-label="選故事"><button type="button" data-sy="tr" data-k="a" aria-pressed="${!sd}">主線<small>${okA(now(y))?'可以領獎':y.n+' / '+y.total}</small></button><button type="button" data-sy="tr" data-k="b" aria-pressed="${sd}">店長委託<small>${okA(sNow(y))?'可以領獎':(y.b||0)+' / '+y.side.length}</small></button></div>`:''}${q?`<section class="sy-now"><div class="sy-pic">${face(q.who)}<b>${esc(WHO[q.who][0])}</b></div><div><small>第 ${q.ch+1} 章　${esc(K[q.ch][0])}</small><h2>${esc(q.name)}</h2><p>${esc(q.ask)}</p><div class="sy-bar"><i><u style="width:${q.v/q.need[1]*100}%"></u></i><span>${num(q.v)} / ${num(q.need[1])}</span></div>${VX.rwHtml(A,q.need[2])}<div class="vx-act">${q.v>=q.need[1]?`<button class="av-btn go" type="button" data-sy="next"${off(busy)}>完成，領獎勵</button>`:goBtn(q.go)}<button class="av-btn" type="button" data-sy="talk">聽他說</button></div></div></section>`:sd?'<section class="g-card"><h2>箱子送到了</h2><p>店長的委託全部完成。有新的箱子會放在這裡。</p></section>':'<section class="g-card"><h2>燈又亮了</h2><p>第一季的故事全部完成。店長那邊還有箱子要送。</p></section>'}${y.side?goodsHtml(q):''}
<section class="g-card"><div class="sy-ch"><button type="button" class="av-btn" data-sy="ch" data-k="${ci-1}"${off(!ci)} aria-label="上一章">◀</button><div><h2>第 ${ci+1} 章　${esc(c[0])}</h2><p>${esc(c[1])}</p></div><button type="button" class="av-btn" data-sy="ch" data-k="${ci+1}"${off(ci>=K.length-1)} aria-label="下一章">▶</button></div><ol class="sy-l">${c[2].map((s,k)=>{const i=base+k,ok=i<N,cur=i===N;return `<li class="${ok?'ok':cur?'now':'no'}">${ok||cur?face(s[0],''):'<span class="sc-face none"></span>'}<div><b>${ok||cur?esc(s[1]):'？？？'}</b><small>${ok||cur?esc(s[3]):'完成前一段就會出現'}</small></div>${ok?`<button type="button" class="av-btn" data-sy="re" data-k="${i}">重看</button>`:VX.rwHtml(A,LS[i][2])}</li>`}).join('')}</ol><div class="sy-pg"><i><u style="width:${N/all*100}%"></u></i><small>全部 ${N} / ${all}</small></div></section>`}
function achHtml(){const d=dy();if(!d)return '';const l=d.ach,n=l.reduce((a,x)=>a+x.k,0),all=l.reduce((a,x)=>a+x.n,0),can=l.filter(x=>x.k<x.n&&x.now>=x.at);return `<section class="ac-top"><b>${n}</b><div><h2>成就 ${n} / ${all}</h2><i><u style="width:${n/all*100}%"></u></i>${can.length?`<button class="av-btn go" type="button" data-sy="all"${off(busy)}>領取 ${can.length} 個</button>`:'<small>完成會有星星，點進去就能領。</small>'}</div></section><ul class="ac-l">${l.slice().sort((a,b)=>(b.k<b.n&&b.now>=b.at)-(a.k<a.n&&a.now>=a.at)).map(x=>{const f=x.k>=x.n,ok=!f&&x.now>=x.at;return `<li class="${ok?'ready':f?'got':''}"><div class="ac-s" aria-label="${x.k} 顆星">${'★'.repeat(x.k)}<s>${'★'.repeat(x.n-x.k)}</s></div><b>${esc(x.name)}</b><small>${f?'全部完成':num(Math.min(x.now,x.at))+' / '+num(x.at)+' '+x.unit}</small><i><u style="width:${f?100:Math.min(100,x.now/x.at*100)}%"></u></i>${f?'':VX.rwHtml(A,x.r)}${f?'':ok?`<button class="av-btn go" type="button" data-sy="ach" data-k="${x.id}"${off(busy)}>領取</button>`:`<button class="av-btn" type="button" data-goto="${x.go}">前往</button>`}</li>`}).join('')}</ul>`}
const WHAT={stage:'打過野外第 # 關',farm:'農場 # 級',deep:'礦坑第 # 層',ring:'逆轉幣第 # 關',coins:'逆轉幣 # 種',relics:'礦石收藏 # 種',win:'對戰贏 # 場',signs:'簽到 # 天',hearts:'收到愛心 # 顆',story:'劇情完成 # 段',gems:'寶石 # 級',medal:'成就 # 個'};
function titleHtml(y){const li=t=>`<li class="${t[5]?'':'no'}"><i class="ti r${t[4]}">${esc(t[1])}</i><small>${t[2]==='hide'?esc(t[3]):t[5]?RN[t[4]]:esc((WHAT[t[2]]||'').replace('#',t[3]))}</small>${t[5]?`<button class="av-btn${y.t===t[0]?'':' go'}" type="button" data-sy="title" data-k="${y.t===t[0]?'':t[0]}">${y.t===t[0]?'拿下來':'戴上'}</button>`:`<small>現在 ${num(y.v[t[2]]||0)}</small>`}</li>`,nm=y.titles.filter(t=>t[2]!=='hide'),hd=y.titles.filter(t=>t[2]==='hide');
  return `${y.side?`<section class="g-card"><h2>隱藏稱號 ${hd.length}${y.ht?' / '+y.ht:''}</h2><p>沒有寫條件，只有一句提示。做了特別的事就會跳出來。</p>${hint||hd.length?`<ul class="ti-l">${hd.map(li).join('')}${(hint||[]).map(x=>`<li class="hid"><i class="ti r${x[1]}">？？？</i><small>${esc(x[0])}</small></li>`).join('')}</ul>`:G_LOAD('正在翻提示','daily')}</section>`:''}<section class="g-card"><h2>稱號 ${nm.filter(t=>t[5]).length} / ${nm.length}</h2><p>戴上稱號，會顯示在你的名字、名片和排行榜。</p><ul class="ti-l">${nm.map(li).join('')}</ul></section>`}
function html(){const y=Y();if(!y)return H.err()?`<p class="av-lead">${esc(H.err())}</p>`:!H.data()?G_LOAD('正在翻開冒險手冊','daily'):'<p class="av-lead">冒險手冊正在印刷，店家更新系統後就會開放。</p>';const d=dy(),a=d?d.ach.filter(x=>x.k<x.n&&x.now>=x.at).length:0;return `<div class="vx sy"><div class="vx-tabs" role="group" aria-label="冒險手冊">${[['story','劇情',ready()?1:0],['ach','成就',a],['title','稱號',0]].map(x=>`<button type="button" data-sy="tab" data-k="${x[0]}" aria-pressed="${tab===x[0]}">${x[1]}${x[2]?`<sup>${x[2]}</sup>`:''}</button>`).join('')}</div>${tab==='story'?storyHtml(y):tab==='ach'?achHtml():titleHtml(y)}</div>`}
function paint(){tell();if(!root||!on)return;const y=scrollY;root.innerHTML=html();SOC.init(A);SOC.pics(root);if(window.LIME)root.querySelectorAll('canvas[data-limef]').forEach(c=>{c.width=c.height=176;LIME.draw(c.getContext('2d'),88,172,152,{pose:'cap'})});if(Math.abs(scrollY-y)>2)scrollTo(0,y)}
let npcOk=false;const tell=()=>{if(window.ISLAND&&ISLAND.npc&&Y())try{const w=WHO.lamp;ISLAND.npc(npcOk?null:[0,1,2].map(i=>SOC.doll(w[2],i)),w[0],ready()?2:now(Y())?1:0);npcOk=true}catch(e){}const d=dy(),k=(ready()?1:0)+(d?d.ach.filter(x=>x.k<x.n&&x.now>=x.at).length:0);document.querySelectorAll('.sy-n').forEach(e=>{e.hidden=!k;e.textContent=k;e.setAttribute('aria-label',k+' 個獎勵可以領')})};
async function act(b){const a=b.dataset.sy,k=b.dataset.k,y=Y();if(!y)return;if(a==='tab'){tab=k;return paint()}if(a==='tr'){tr=k;look=-1;return paint()}if(a==='ch'){look=+k;return paint()}
  if(a==='talk'){const q=cur(y);return void talk(q,q.say,'好，我去')}if(a==='re'){const q=(tr==='b'?SSTEP:STEP)[+k];return void talk(q,q.say)}
  if(a==='next'){const sd=tr==='b'&&!!y.side,q=cur(y),r=q.need[2],get=()=>sd?sNow(Y()):now(Y());busy=true;look=-1;A.snd('win');const x=await run(sd?'sy.side':'sy.next',{n:sd?y.b||0:y.n},d=>{if(sd)d.sy.b=(d.sy.b||0)+1;else d.sy.n++});busy=false;if(!x)return paint();A.say('得到 '+VX.reward(A,r).map(z=>z[2]).join('、')+'。');if(r.bag)A.refresh();paint();const n=get();if(n){if(n.k===0)await chapter(n.ch,sd);await talk(n,n.say,'好，我去')}else if(sd)await talk({who:'lime'},['箱子打開了。裡面是一張全村的合照，還有一句「謝謝你陪我挑玩具」。','照片我掛在櫥窗旁邊。下次來店裡，記得看一眼。'],'一定去');else await talk(STEP[STEP.length-1],['燈亮了。你聽，村子裡的人都在喊你的名字。','從今天起，你就是頑夜村的守燈人。'],'謝謝大家');return}
  if(a==='ach'||a==='all'){const l=dy().ach.filter(x=>x.k<x.n&&x.now>=x.at&&(a==='all'||x.id===k));busy=true;paint();A.snd('perfect');let bag=false;const got=[];for(const x of l){const r=await run('dy.ach',{id:x.id});if(r)got.push(x.name)}busy=false;paint();if(got.length)A.say('領到 '+got.length+' 個成就的獎勵。');if(bag)A.refresh();return}
  if(a==='title'){A.snd('flip');return void run('sy.title',{id:k},d=>{d.sy.t=k}).then(r=>{if(r){A.say(k?'戴上新稱號了。':'稱號拿下來了。');A.title()}})}}
/* 換章的過場 */
function chapter(i,sd){const K=sd?SIDE:CH;return new Promise(ok=>{const e=document.createElement('dialog');e.className='sy-cut';e.innerHTML=`<div><small>第 ${i+1} 章</small><h2>${esc(K[i][0])}</h2><p>${esc(K[i][1])}</p></div>`;document.body.append(e);e.showModal();A.snd('rare');const end=()=>{if(e.open)e.close()};e.onclick=end;setTimeout(end,A.still?900:2600);e.addEventListener('close',()=>{e.remove();ok()})})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sy]');if(b&&root&&root.contains(b)&&!b.disabled)act(b)});addEventListener('wanye:hunt',paint);addEventListener('wanye:vx',paint);
/* 每天第一次進村、還有半夜清晨，過 25 秒悄悄看一次有沒有隱藏稱號 */
setTimeout(()=>{let t=0;try{t=+localStorage.getItem('pn_sy')||0}catch(e){}const h=new Date().getHours(),gap=h>=2&&h<6?36e5:108e5;if(Date.now()-t>gap&&Y())peek()},25000);
window.PN_EGG=e=>peek(e);
return{tell,ready,now:()=>{const y=Y();return y&&now(y)},async intro(){const y=Y();if(y&&y.n===0){await chapter(0);await talk(STEP[0],STEP[0].say,'好，我去')}},show(el,v){root=el;const f=v&&!on;on=v;if(v){if(f)look=-1;if(!H.data())H.load();paint();if(f)peek()}}}};
})();
