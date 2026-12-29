/* 頑夜 TOY｜遊戲世界的地圖 v28.14.60：4 個城鎮、16 張野外、8 個首領房間、1 座雲上跳台，用傳送門連起來。
 * 這支只有地圖資料、地形、傳送門和擺設的畫法；走路、打怪在 world-v281451.js。
 * b 是地區（0–7，和關卡場景相同），打到第 b×10 關就開放。平台 [x,離地高度,寬]，繩子 [x,上面高度,下面高度]。 */
(function(){
'use strict';
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v;
const T=(n,b,o)=>({n,b,town:1,...o}),M=(n,b,lay,d,o)=>({n,b,lay,d,...o});
/* p：[去哪裡, 位置]。位置 l 左邊、r 右邊、u 最高的平台、數字是城鎮裡的 x；boss 是首領房間 */
const MAPS={
  t0:T('頑夜街',0,{w:1240,p:[['a1',1190],['sky',1085]]}),
  a1:M('草坡小徑',0,'hill',3,{p:[['t0','l'],['a2','r']]}),
  a2:M('大樹之間',0,'tower',7,{p:[['a1','l'],['t1','r'],['boss','u']]}),
  t1:T('蘑菇村',1,{w:1000,p:[['a2',50],['b1',950]]}),
  b1:M('蘑菇林道',1,'islands',3,{p:[['t1','l'],['b2','r']]}),
  b2:M('孢子高台',1,'stairs',7,{p:[['b1','l'],['c1','r'],['boss','u']]}),
  c1:M('礦坑一層',2,'shelves',3,{p:[['b2','l'],['c2','r']]}),
  c2:M('水晶深井',2,'tower',7,{p:[['c1','l'],['d1','r'],['boss','u']]}),
  d1:M('沼澤木棧道',3,'bridge',3,{p:[['c2','l'],['d2','r']]}),
  d2:M('紫霧樹梢',3,'islands',7,{p:[['d1','l'],['t4','r'],['boss','u']]}),
  t4:T('雪落小鎮',4,{w:1040,p:[['d2',50],['e1',990]]}),
  e1:M('無聲雪原',4,'hill',3,{p:[['t4','l'],['e2','r']]}),
  e2:M('冰瀑之頂',4,'tower',7,{p:[['e1','l'],['f1','r'],['boss','u']]}),
  f1:M('熔岩棧道',5,'bridge',3,{p:[['e2','l'],['f2','r']]}),
  f2:M('火山口',5,'shelves',7,{p:[['f1','l'],['g1','r'],['boss','u']]}),
  g1:M('糖果街道',6,'hill',3,{p:[['f2','l'],['g2','r']]}),
  g2:M('布丁階梯',6,'stairs',7,{p:[['g1','l'],['t7','r'],['boss','u']]}),
  t7:T('星港',7,{w:1080,p:[['g2',50],['sky',915],['h1',1030]]}),
  h1:M('遺跡大廳',7,'shelves',3,{p:[['t7','l'],['h2','r']]}),
  h2:M('星空階梯',7,'tower',7,{p:[['h1','l'],['boss','u']]})
};
const REG=['青草坡','蘑菇森林','水晶礦坑','紫霧沼澤','雪落平原','火山腳下','糖果荒地','星空遺跡'];
/* ---- 地形 ---- */
const LAY={
  hill(r){const w=1560,p=[],q=[];for(let x=190;x<w-240;x+=150+r()*70){const h=54+Math.floor(r()*2)*6,a=96+r()*60;p.push([x,h,a]);if(r()<.62){const x2=x+24+r()*50,a2=70+r()*40;p.push([x2,h+54,a2]);if(r()<.5){p.push([x2+20,h+108,64]);q.push([x2+52,h+108,h+54])}else q.push([x2+a2*.7,h+54,h])}}return{w,p,q}},
  tower(r){const w=760,p=[],q=[],X=[80,300,520];let c=1;for(let i=0;i<10;i++){const h=56*(i+1),x=X[c]+r()*26-13,a=i===9?180:146+r()*30;p.push([i===9?w/2-85:x,h,a]);if(i%3===1&&i<9)p.push([X[(c+2)%3]+30,h+4,86]);c=c===1?(r()<.5?0:2):1}for(let i=2;i<9;i+=3){const t=p.filter(o=>o[1]===56*(i+1))[0],b=p.filter(o=>o[1]<=56*(i-1)+4&&t[0]+t[2]-16>o[0]&&t[0]+t[2]-16<o[0]+o[2]).sort((a,b)=>b[1]-a[1])[0];q.push([t[0]+t[2]-16,t[1],b?b[1]:0])}return{w,p,q}},
  shelves(r){const w=1340,p=[[70,112,520],[720,112,550],[210,224,430],[780,224,420]],q=[[130,112,0],[540,112,0],[770,112,0],[1210,112,0],[290,224,112],[560,224,112],[840,224,112],[1140,224,112]];for(const x of[610,640])if(p.length<6)p.push([x-(x===610?4:0),x===610?58:168,96]);p.push([390,56,100],[950,56,100],[330,168,90],[985,168,90]);void r;return{w,p,q}},
  islands(r){const w=1480,p=[],q=[];for(let i=0,x=120;x<w-220;i++,x+=128){const k=i%4,h=[56,112,166,110][k]+Math.floor(r()*3)*2;p.push([x+r()*16,h,96+r()*26]);if(k===2){p.push([x-6,58,84]);q.push([x+54,h,58])}if(k===1&&r()<.6)p.push([x+20,h+56,90])}return{w,p,q}},
  bridge(r){const w=1700,p=[],q=[];for(let i=0,x=130;x<w-280;i++,x+=286){p.push([x,58,226]);if(i%2)q.push([x+30,58,0]);p.push([x+46+r()*50,114,92]);if(r()<.6){p.push([x+70,170,84]);q.push([x+108,170,114])}}return{w,p,q}},
  stairs(r){const w=1500,p=[],q=[],n=11;for(let i=0;i<n;i++){const k=5-Math.abs(i-5),h=54*(k+1);p.push([110+i*116,h,k===5?130:98]);if(k>=2&&k<5&&i%2)q.push([110+i*116+76,h,0]);if(k===3)p.push([110+i*116+(i<5?20:-6),h-108,84])}void r;return{w,p,q}},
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
const TOWN={
  t1:{h:[['craft',250,1.3],['farm',470,1.35],['store',700,1.3]],s:[[170,'菇婆婆','lamp2','聽故事','tale'],[340,'站牌','sign','看地圖','map'],[560,'布告欄','board','看新品','board'],[760,'石叔','stone','今天的任務','quests'],[870,'採集隊','he','出發遠征','gate']],say:['蘑菇晚上會發光，別踩到。','前面的孢子高台，往上爬才有路。']},
  t4:{h:[['temple',260,1.3],['gift',500,1.3],['shop',740,1.35]],s:[[190,'溫泉','spa','泡一下','rest'],[360,'站牌','sign','看地圖','map'],[590,'布告欄','board','看新品','board'],[760,'紅姐','red','找夥伴','team'],[890,'登山口','he','出發遠征','gate']],say:['泡完溫泉，合體氣會集滿。','冰瀑很高，記得用繩子。']},
  t7:{h:[['lucky',250,1.3],['top',480,1.25],['coin',690,1.3]],s:[[170,'船長','lamp2','看地圖','map'],[370,'布告欄','board','看新品','board'],[580,'萊姆分店','limeb','今天的任務','quests'],[790,'星港碼頭','he','出發遠征','gate']],say:['星星落下來的地方，就是遺跡。','今天的新品，布告欄上都有。']}
};
/* 世界地圖面板用的排列 */
const ROWS=REG.map((n,b)=>({n,b,l:Object.keys(MAPS).filter(k=>MAPS[k].b===b)}));
window.WD_MAP={MAPS,REG,ROWS,TOWN,layout,place,portal,deco,drawDeco,COL};
})();
