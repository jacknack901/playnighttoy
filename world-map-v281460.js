/* 頑夜 TOY｜遊戲世界的地圖 v28.14.60：4 個城鎮、16 張野外、8 個首領房間、1 座雲上跳台，用傳送門連起來。
 * 這支只有地圖資料、地形、傳送門和擺設的畫法；走路、打怪在 world-v281451.js。
 * b 是地區（0–7，和關卡場景相同），打到第 b×10 關就開放。平台 [x,離地高度,寬]，繩子 [x,上面高度,下面高度]。 */
(function(){
'use strict';
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v;
const T=(n,b,o)=>({n,b,town:1,...o}),M=(n,b,lay,d,o)=>({n,b,lay,d,...o});
/* p：[去哪裡, 位置]。位置 l 左邊、r 右邊、u 最高的平台、數字是城鎮裡的 x；boss 是首領房間 */
const MAPS={
  t0:T('頑夜街',0,{w:3040,x:760,p:[['n0',60],['p0',165],['o0',2760],['sky',2870],['a1',2980]]}),
  p0:T('月光碼頭',0,{w:900,x:120,safe:1,p:[['t0',50]]}),
  n0:T('頑夜農場',0,{w:1500,x:160,safe:1,p:[['t0',1450]]}),
  o0:M('後山採礦場',0,'quarry',1,{safe:1,p:[['t0','l']]}),
  a1:M('草坡小徑',0,'hill',3,{p:[['t0','l'],['a2','r']]}),
  a2:M('大樹之間',0,'tower',7,{p:[['a1','l'],['t1','r'],['boss','u']]}),
  t1:T('蘑菇村',1,{w:1460,p:[['a2',50],['b1',1410]]}),
  b1:M('蘑菇林道',1,'islands',3,{p:[['t1','l'],['b2','r']]}),
  b2:M('孢子高台',1,'stairs',7,{p:[['b1','l'],['c1','r'],['boss','u']]}),
  c1:M('礦坑一層',2,'shelves',3,{p:[['b2','l'],['c2','r']]}),
  c2:M('水晶深井',2,'tower',7,{p:[['c1','l'],['d1','r'],['boss','u']]}),
  d1:M('沼澤木棧道',3,'bridge',3,{p:[['c2','l'],['d2','r']]}),
  d2:M('紫霧樹梢',3,'islands',7,{p:[['d1','l'],['t4','r'],['boss','u']]}),
  t4:T('雪落小鎮',4,{w:1560,p:[['d2',50],['e1',1510]]}),
  e1:M('無聲雪原',4,'hill',3,{p:[['t4','l'],['e2','r']]}),
  e2:M('冰瀑之頂',4,'tower',7,{p:[['e1','l'],['f1','r'],['boss','u']]}),
  f1:M('熔岩棧道',5,'bridge',3,{p:[['e2','l'],['f2','r']]}),
  f2:M('火山口',5,'shelves',7,{p:[['f1','l'],['g1','r'],['boss','u']]}),
  g1:M('糖果街道',6,'hill',3,{p:[['f2','l'],['g2','r']]}),
  g2:M('布丁階梯',6,'stairs',7,{p:[['g1','l'],['t7','r'],['boss','u']]}),
  t7:T('星港',7,{w:1500,p:[['g2',50],['sky',1330],['h1',1450]]}),
  h1:M('遺跡大廳',7,'shelves',3,{p:[['t7','l'],['h2','r']]}),
  h2:M('星空階梯',7,'tower',7,{p:[['h1','l'],['boss','u']]}),
  /* 房子裡面。出去會回到剛才進來的城鎮 */
  i_shop:T('頑夜百貨',0,{in:'shop',w:1180}),i_kuji:T('抽賞屋',0,{in:'kuji',w:1180}),i_item:T('道具屋',0,{in:'item',w:640}),i_quest:T('任務屋',0,{in:'quest',w:980}),i_smith:T('鐵匠鋪',0,{in:'smith',w:700}),i_game:T('遊樂館',0,{in:'game',w:940}),i_home:T('我的小屋',0,{in:'home',w:960})
};
for(const k in MAPS)if(MAPS[k].in){MAPS[k].p=[['out',50]]}
const REG=['青草坡','蘑菇森林','水晶礦坑','紫霧沼澤','雪落平原','火山腳下','糖果荒地','星空遺跡'];
/* ---- 地形 ---- */
const LAY={
  hill(r){const w=1560,p=[],q=[];for(let x=190;x<w-240;x+=150+r()*70){const h=54+Math.floor(r()*2)*6,a=96+r()*60;p.push([x,h,a]);if(r()<.62){const x2=x+24+r()*50,a2=70+r()*40;p.push([x2,h+54,a2]);if(r()<.5){p.push([x2+20,h+108,64]);q.push([x2+52,h+108,h+54])}else q.push([x2+a2*.7,h+54,h])}}return{w,p,q}},
  tower(r){const w=760,p=[],q=[],X=[80,300,520];let c=1;for(let i=0;i<10;i++){const h=56*(i+1),x=X[c]+r()*26-13,a=i===9?180:146+r()*30;p.push([i===9?w/2-85:x,h,a]);if(i%3===1&&i<9)p.push([X[(c+2)%3]+30,h+4,86]);c=c===1?(r()<.5?0:2):1}for(let i=2;i<9;i+=3){const t=p.filter(o=>o[1]===56*(i+1))[0],b=p.filter(o=>o[1]<=56*(i-1)+4&&t[0]+t[2]-16>o[0]&&t[0]+t[2]-16<o[0]+o[2]).sort((a,b)=>b[1]-a[1])[0];q.push([t[0]+t[2]-16,t[1],b?b[1]:0])}return{w,p,q}},
  shelves(r){const w=1340,p=[[70,112,520],[720,112,550],[210,224,430],[780,224,420]],q=[[130,112,0],[540,112,0],[770,112,0],[1210,112,0],[290,224,112],[560,224,112],[840,224,112],[1140,224,112]];for(const x of[610,640])if(p.length<6)p.push([x-(x===610?4:0),x===610?58:168,96]);p.push([390,56,100],[950,56,100],[330,168,90],[985,168,90]);void r;return{w,p,q}},
  islands(r){const w=1480,p=[],q=[];for(let i=0,x=120;x<w-220;i++,x+=128){const k=i%4,h=[56,112,166,110][k]+Math.floor(r()*3)*2;p.push([x+r()*16,h,96+r()*26]);if(k===2){p.push([x-6,58,84]);q.push([x+54,h,58])}if(k===1&&r()<.6)p.push([x+20,h+56,90])}return{w,p,q}},
  bridge(r){const w=1700,p=[],q=[];for(let i=0,x=130;x<w-280;i++,x+=286){p.push([x,58,226]);if(i%2)q.push([x+30,58,0]);p.push([x+46+r()*50,114,92]);if(r()<.6){p.push([x+70,170,84]);q.push([x+108,170,114])}}return{w,p,q}},
  stairs(r){const w=1500,p=[],q=[],n=11;for(let i=0;i<n;i++){const k=5-Math.abs(i-5),h=54*(k+1);p.push([110+i*116,h,k===5?130:98]);if(k>=2&&k<5&&i%2)q.push([110+i*116+76,h,0]);if(k===3)p.push([110+i*116+(i<5?20:-6),h-108,84])}void r;return{w,p,q}},
  quarry(){return{w:1180,p:[[210,56,150],[470,112,190],[430,56,90],[760,56,170],[900,112,150]],q:[[500,112,0],[1010,112,0]]}},
  sky(){const w=520,p=[],q=[];for(let i=0;i<13;i++){const h=55*(i+1);p.push([[90,210,330,210][i%4]+(i*37%18),h,i===12?150:86-(i%3)*6]);}q.push([250,55*8,55*6]);return{w,p,q}}
};
const layout=(k,r)=>{const l=LAY[k](r);l.top=Math.max(0,...l.p.map(x=>x[1]));return l};
/* 傳送門放哪裡 */
const place=(m,l)=>m.p.map(([to,at])=>{if(typeof at==='number')return{to,x:at,y:0};if(at==='l')return{to,x:44,y:0};if(at==='r')return{to,x:l.w-44,y:0};const t=l.p.reduce((a,b)=>b[1]>a[1]?b:a);return{to,x:t[0]+t[2]/2,y:-t[1]}});

/* ---- 傳送門：兩圈轉動的光，外面一個石框 ---- */
const COL={town:['#ffd04a','#ff8a3c'],field:['#7fe0ff','#4a7cff'],boss:['#ff7a8a','#b0205a'],sky:['#ffffff','#8fd0ff'],lock:['#b6bdd2','#6d7694']};
function portal(g,p,t,F){const[c0,c1]=COL[p.kind]||COL.field,{x,y}=p,lk=p.kind==='lock';g.save();g.translate(x,y);
  g.fillStyle='rgba(16,20,50,.28)';g.beginPath();g.ellipse(0,1,27,4.6,0,0,7);g.fill();
  if(F&&!lk){F.dot(g,c0,0,-32,50+Math.sin(t/300)*4,.55);g.globalAlpha=1}
  g.fillStyle='#2a2150';g.beginPath();g.ellipse(0,-32,24,35,0,0,7);g.fill();const q=g.createLinearGradient(-20,-64,20,0);q.addColorStop(0,'#f4ecff');q.addColorStop(.5,'#a993d8');q.addColorStop(1,'#6a5498');g.fillStyle=q;g.beginPath();g.ellipse(0,-32,22,33,0,0,7);g.fill();
  g.beginPath();g.ellipse(0,-32,17,28,0,0,7);g.fillStyle=c1;g.fill();g.save();g.clip();const G=g.createRadialGradient(0,-32,1,0,-32,27);G.addColorStop(0,'#fff');G.addColorStop(.35,c0);G.addColorStop(1,c1);g.fillStyle=G;g.fillRect(-20,-64,40,64);
  if(!lk){g.translate(0,-32);g.scale(.62,1);g.lineCap='round';for(let k=0;k<3;k++){g.rotate(k*2.094+t/520);g.strokeStyle=k%2?'rgba(255,255,255,.9)':'rgba(255,255,255,.55)';g.lineWidth=2.6;g.beginPath();for(let i=0;i<20;i++){const a=i*.24,r=3+i*1.3;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}}g.restore();
  g.fillStyle='#ffd04a';g.strokeStyle='#6b3a08';g.lineWidth=1.2;for(const[a,b]of[[0,-66],[-22.5,-32],[22.5,-32]]){g.beginPath();g.moveTo(a,b-5);g.lineTo(a+4,b);g.lineTo(a,b+5);g.lineTo(a-4,b);g.closePath();g.fill();g.stroke()}
  g.fillStyle='#8f7cc0';g.fillRect(-25,-5,50,6);g.fillStyle='#5a4688';g.fillRect(-25,-1,50,2.4);
  if(!lk)for(let i=0;i<7;i++){const v=(t/1500+i*.143)%1;g.globalAlpha=(1-v)*.9;g.fillStyle=i%2?'#fff':c0;const s=2.6*(1-v)+.6;g.fillRect(Math.sin(i*2.6+v*3)*21-s/2,-6-v*66-s/2,s,s)}
  g.restore()}
/* ---- 擺設：每一區自己的樹、石頭。離走路的地方近一點，讓每張圖不一樣 ---- */
const DE=[(X,i)=>i%3===2?[X.bush(i),.9,17]:[X.tree(i%4,0),1.02,62],(X,i)=>i%3===1?[X.pine(0),1,60]:[X.mush([4,34,280][i%3]),1.25,37],(X,i)=>i%2?[X.crystal([190,262,322][i%3]),1.05,42]:[X.rock(i%2,[236,24,46]),1.2,19],(X,i)=>i%2?[X.mush(286),.9,37]:[X.rock(0,[270,14,40]),1.2,19],(X,i)=>i%3===1?[X.rock(1,[212,30,86]),1.2,19]:[X.pine(1),1.05,61],(X,i)=>[X.rock(i%2,[350,22,32]),1.5,19],(X,i)=>i%2?[X.bush(i),.9,17]:[X.mush([338,20,200][i%3]),1,37],(X,i)=>i%2?[X.crystal(262),.95,42]:[X.rock(1,[240,24,62]),1.3,19]];
function deco(b,w,r){const l=[];for(let x=70,i=0;x<w-40;x+=88+r()*120,i++)l.push([x,i,.85+r()*.3]);return l.map(q=>[...q,b])}
function drawDeco(g,l,cam,vw){const X=window.SCN;for(const[x,i,k,b]of l){if(x<cam-80||x>cam+vw+60)continue;const[im,s,h]=DE[b](X,i),z=im.k||1,q=s*k;g.drawImage(im,x,-h*q+3,im.width/z*q,im.height/z*q)}}
/* ---- 城鎮的房子和攤位 ---- */
/* h 房子：[外形, x, 大小, 名稱, 去哪裡]　s 人和攤位：[x, 名稱, 外形, 按鈕, 做什麼, 任務用的代號] */
const TOWN={
  t0:{h:[['shop',430,1.5,'頑夜百貨','i_shop'],['lucky',820,1.45,'抽賞屋','i_kuji'],['store',1190,1.4,'道具屋','i_item'],['card',1390,1.4,'任務屋','i_quest'],['craft',1720,1.35,'鐵匠鋪','i_smith'],['top',1900,1.35,'遊樂館','i_game'],['temple',2090,1.35,'頑夜廟','win:temple'],['store',2270,1.35,'打烊後的頑夜店','night'],['pet',2450,1.35,'我的小屋','i_home']],
    s:[[300,'燈爺爺','lamp','對話','','lamp'],[640,'萊姆店長','lime','對話','','lime'],[1010,'布告欄','board','看新品','board'],[1560,'紅姐','red','找夥伴','team','red'],[2600,'遠征隊','he2','出發遠征','gate'],[2685,'無盡塔','ti:rank','挑戰','tower']],lp:[230,560,930,1290,1640,2180,2540],say:['布告欄貼了新的海報。','道具屋有賣藥水，出門記得帶。','任務屋每天有 6 個新委託。']},
  t1:{h:[['store',330,1.3,'道具屋','i_item'],['card',560,1.3,'任務屋','i_quest'],['lucky',960,1.35,'抽賞屋','i_kuji']],s:[[190,'菇婆婆','lamp2','對話','','gran'],[450,'站牌','sign','看地圖','map'],[760,'布告欄','board','看新品','board'],[1130,'採集隊','he','對話','','gath'],[1270,'遠征隊','stone','出發遠征','gate']],lp:[130,660,1050],say:['蘑菇晚上會發光，別踩到。','前面的孢子高台，往上爬才有路。']},
  t4:{h:[['temple',420,1.3,'頑夜廟','win:temple'],['store',640,1.3,'道具屋','i_item'],['card',850,1.3,'任務屋','i_quest'],['shop',1180,1.35,'頑夜百貨','i_shop']],s:[[210,'溫泉','spa','泡一下','rest','spa'],[320,'站牌','sign','看地圖','map'],[1010,'布告欄','board','看新品','board'],[1330,'登山嚮導','stone','對話','','snow'],[1430,'遠征隊','he','出發遠征','gate']],lp:[130,530,740,1280],say:['泡完溫泉，合體氣會集滿。','冰瀑很高，記得用繩子。']},
  t7:{h:[['store',330,1.3,'道具屋','i_item'],['card',540,1.3,'任務屋','i_quest'],['lucky',900,1.35,'抽賞屋','i_kuji'],['top',1100,1.3,'遊樂館','i_game']],s:[[190,'船長','lamp2','對話','','cap'],[440,'站牌','sign','看地圖','map'],[720,'布告欄','board','看新品','board'],[1230,'星港碼頭','he','出發遠征','gate']],lp:[130,640,1000],say:['星星落下來的地方，就是遺跡。','今天的新品，布告欄上都有。']},
  p0:{h:[],s:[[210,'漁夫阿海','lamp2','對話','','fisher'],[310,'漁具店','ti:fish','貝殼商店和圖鑑','win:fish']],lp:[120,260],say:['浮標沉下去，馬上拉。','今天的水色不錯。']},
  n0:{h:[['farm',1290,1.35,'農舍','win:farm']],s:[[1130,'農夫阿土','stone','對話','','farmer'],[1030,'種子攤','ti:farm','種子、訂單、倉庫','win:farm']],lp:[1200],say:['土乾了就澆水，會熟得比較快。','成熟的菜會發亮。']},
  i_shop:{h:[],s:[[150,'櫃台小米','red','結帳和服務','clerk'],[985,'活動專櫃','ti:event','門市活動','win:event'],[1060,'換商品','ti:goods','碎片換真商品','win:goods'],[1130,'季票','ti:season','季票回饋','win:season']],say:['新到的預購都在牆上。','喜歡的先預購，不用急著付清。']},
  i_kuji:{h:[],s:[[150,'抽賞員阿柚','he','我要抽','kuji'],[1010,'盲盒','ti:box','開盲盒','win:box'],[1090,'今日賞況','ti:news','看賞況','win:news']],say:['牆上都是真的一番賞，剩幾抽寫在下面。','手氣是養出來的。']},
  i_item:{h:[],s:[[240,'阿禾','he','買道具','item','he'],[400,'補給站','ti:store','禮包和儲值','win:store'],[480,'雜貨店','ti:trade','碎片換東西','win:trade'],[560,'點數造型','ti:shop','用點數換造型','win:shop']],say:['紅藥水賣得最好。','守護娃娃倒下時會自己用。']},
  i_quest:{h:[],s:[[210,'小櫃','red','對話','','desk'],[340,'今天的委託','ti:task','看委託','daily'],[470,'冒險手冊','ti:story','主線和稱號','win:story'],[550,'店裡的任務','ti:season','追蹤、打卡、消費','win:task'],[630,'公會','ti:guild','公會','win:guild'],[710,'好友','ti:friend','好友','win:friend'],[790,'排行榜','ti:rank','排行榜','win:rank'],[880,'公會首領','ti:pvp','上場','gboss']],say:['委託每天換，做不完沒關係。','完成的任務，在這裡都能交。']},
  i_smith:{h:[],s:[[190,'石叔','stone','對話','','stone'],[300,'鍛造台','ti:forge','寶石和鑲嵌','win:forge'],[390,'裝備架','ti:hunt','強化、技能、職業','win:hunt'],[480,'合成工坊','ti:craft','合成','win:craft'],[570,'兌換所','ti:purse','錢包和兌換','win:purse']],say:['強化一定成功，放心敲。','礦石到後山去挖。']},
  i_game:{h:[],s:[[170,'陀螺場','ti:top','打陀螺','win:top'],[270,'逆轉幣','ti:coin','玩逆轉幣','win:coin'],[370,'卡牌館','ti:card','玩卡牌','win:card'],[470,'刮刮樂','ti:today','免費刮一張','win:today'],[570,'猜商品','ti:guess','猜今天的商品','win:guess'],[670,'對戰場','ti:pvp','找人對戰','win:pvp'],[780,'西門町','ti:ximen','去西門町','page:./ximen/index.html']],say:[]},
  i_home:{h:[],s:[[170,'衣櫃','ti:look','換裝','win:look'],[260,'寵物','ti:pet','照顧寵物','win:pet'],[350,'背包','ti:bag','看背包','win:bag'],[440,'信箱','ti:mail','收信','win:mail'],[530,'每日簽到','ti:daily','簽到','win:daily'],[620,'卡片冊','ti:pack','看卡片','win:pack'],[710,'展示櫃','ti:shelf','看收藏','win:shelf'],[800,'角色','ti:me','角色資訊','win:me']],say:[]}
};
/* 世界地圖面板用的排列 */
const ROWS=REG.map((n,b)=>({n,b,l:Object.keys(MAPS).filter(k=>MAPS[k].b===b&&!MAPS[k].in)}));
window.WD_MAP={MAPS,REG,ROWS,TOWN,layout,place,portal,deco,drawDeco,COL};
})();
