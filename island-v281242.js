/* 頑夜 TOY｜頑夜村場景 v28.12.42
 * 只負責畫村子、讓角色走動。其他角色只有外觀，沒有姓名，也不是即時連線。全部原創像素圖。 */
(function(){
'use strict';
const N=window.PX,W=940,H=140,TOP=84,LOW=132,DOLL=[30,60],PET=[26,44],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tex=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
const rnd=(a,b)=>a+Math.random()*(b-a);
const bg=document.createElement('canvas');bg.width=W;bg.height=H;
const f=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const R=(h,s,l)=>N.ramp(h,s,l);
/* ---- 建築 ---- */
function house(kind){
  const s=N.Sprite(92,80),wood=R(26,44,50),dark=R(24,40,36),wall=R(40,52,84),glass=R(198,60,78),P=(p,c,o={sh:2})=>s.part(p,c,o);
  if(kind==='craft'){const roof=R(262,42,50),stone=R(222,14,62);
    P([[64,8],[74,8],[74,34],[64,34]],stone);P([[16,38],[78,38],[78,74],[16,74]],wall);P([[8,42],[24,18],[70,18],[86,42]],roof,{sh:3,hi:2});for(let y=25;y<41;y+=6)s.line([[20-(y-25)*.6,y],[74+(y-25)*.6,y]],roof,2);
    P([[40,50],[56,50],[56,74],[40,74]],dark);s.dot(53,62,R(45,90,62),4);P([[22,48],[34,48],[34,60],[22,60]],glass,{sh:1});P([[62,48],[74,48],[74,60],[62,60]],glass,{sh:1});s.line([[28,48],[28,60]],wood,0);s.line([[68,48],[68,60]],wood,0)}
  else if(kind==='shop'){const a=R(350,68,60),b=R(40,40,96);
    P([[14,30],[78,30],[78,74],[14,74]],wood);P([[20,36],[72,36],[72,54],[20,54]],R(28,38,30),{sh:0});P([[8,52],[84,52],[84,60],[8,60]],wall,{sh:1});
    for(let i=0;i<8;i++)P([[10+i*9,14],[19+i*9,14],[20+i*9,32],[14.5+i*9,37],[9+i*9,32]],i%2?b:a,{sh:1});
    s.stamp(26,45,['.rr.','rrrr','rrrr','.rr.'],{r:[R(2,72,58),3]});s.stamp(36,44,['.b.','bbb','bbb','bbb'],{b:[R(205,70,60),3]});s.stamp(46,45,['yyyy','yyyy','yyyy'],{y:[R(46,90,62),3]});s.stamp(57,44,['.g.','ggg','ggg','.g.'],{g:[R(130,48,52),3]})}
  else if(kind==='top'){const a=R(268,46,46),b=R(4,72,56),y=R(46,90,62);
    P([[12,34],[80,34],[80,74],[12,74]],a);P([[6,26],[86,26],[82,38],[10,38]],b,{sh:2});for(let i=0;i<4;i++)P([[10+i*20,26],[20+i*20,26],[19+i*20,38],[11+i*20,38]],R(40,40,96),{sh:0});
    P([[34,50],[58,50],[58,74],[34,74]],dark);P([[18,46],[28,46],[28,58],[18,58]],y,{sh:0});P([[64,46],[74,46],[74,58],[64,58]],y,{sh:0})}
  else if(kind==='temple'){const r=R(4,68,50),y=R(42,86,60),w=R(36,50,86),k=R(4,50,24);
    P([[14,36],[78,36],[78,74],[14,74]],w);for(const x of[16,30,57,71])P([[x,38],[x+5,38],[x+5,74],[x,74]],r,{sh:1});P([[37,46],[55,46],[55,74],[37,74]],k,{sh:0});P(N.oval(46,58,5,6),y,{sh:1,hi:3});
    P([[2,26],[10,30],[24,22],[68,22],[82,30],[90,26],[84,38],[8,38]],y,{sh:3,hi:2});for(let x=16;x<78;x+=6)s.line([[x,26],[x-(46-x)*.06,37]],y,2);P([[22,14],[28,17],[36,11],[56,11],[64,17],[70,14],[66,23],[26,23]],y,{sh:2,hi:2});
    s.line([[36,11],[33,5]],r,4);s.line([[56,11],[59,5]],r,4);P(N.oval(46,8,3.5,3.5),r,{sh:1,hi:3});for(const x of[26,64])P(N.oval(x+1,44,4,4.5),R(8,82,58),{sh:1,hi:3});
    P([[38,74],[54,74],[57,79],[35,79]],R(222,14,62),{sh:1});P([[41,66],[51,66],[50,73],[42,73]],y,{sh:2});s.line([[44,66],[44,61]],R(12,80,58),3);s.line([[48,66],[48,61]],R(12,80,58),3)}
  else if(kind==='lucky'){const a=R(46,88,62),b=R(330,70,68),c=R(262,46,60);
    P([[20,34],[72,34],[72,74],[20,74]],c);P([[46,2],[86,30],[80,38],[12,38],[6,30]],b,{sh:2,hi:2});P([[46,2],[56,34],[36,34]],a,{sh:1});s.stamp(44,0,['.y.','yyy','.y.'],{y:[a,5]});P(N.oval(46,53,12,12),glass,{sh:1});[[41,57,2],[49,58,350],[45,52,130],[52,52,208],[39,51,46]].forEach(o=>P(N.oval(o[0],o[1],3,3),R(o[2],76,62),{sh:0}));P([[38,66],[54,66],[54,74],[38,74]],a,{sh:1})}
  else if(kind==='fish'){const w1=R(203,62,58),w=R(28,46,52),sand=R(42,56,78);
    P(N.oval(46,58,42,17),sand,{sh:1});P(N.oval(46,58,37,13.5),w1,{sh:2,hi:2});[[22,54],[58,64],[66,55],[34,66]].forEach(p=>s.line([p,[p[0]+7,p[1]]],w1,5));
    for(const x of[37,51])P([[x,60],[x+4,60],[x+4,72],[x,72]],w,{sh:1});P([[34,48],[58,48],[60,76],[32,76]],w,{sh:1});for(let y=53;y<76;y+=5)s.line([[34,y],[58,y]],w,1);
    for(const x of[14,18,76,80])s.line([[x,60],[x+(x<40?-2:2),43]],R(120,44,42),2);for(const x of[12,78])P(N.oval(x+1,43,1.8,4),R(24,50,36),{sh:0,line:0});
    s.stamp(66,50,['rr.','www'],{r:[R(4,76,58),3],w:[R(40,40,96),4]});s.stamp(20,58,['.bb.b','bbbbb','.bb.b'],{b:[R(212,48,34),2]})}
  else{const g=R(150,40,46),m=R(215,16,64);
    P([[18,34],[74,34],[74,74],[18,74]],g);P([[12,24],[80,24],[80,37],[12,37]],R(150,42,36),{sh:1});P([[30,44],[62,44],[62,56],[30,56]],R(150,40,20),{sh:0});
    s.stamp(41,60,['..ww..','.w..w.','w.....','w....w','.w..w.','..ww..'],{w:[R(50,40,96),4]});P(N.oval(26,74,5,5),m,{sh:1});P(N.oval(66,74,5,5),m,{sh:1});P([[66,12],[78,12],[78,26],[66,26]],m,{sh:1})}
  return tex(s);
}
const SPOT=[{id:'trade',x:120,name:'雜貨店',kind:'shop'},{id:'recycle',x:650,name:'回收站',kind:'bin'},{id:'craft',x:830,name:'合成工坊',kind:'craft'},{id:'lucky',x:480,name:'抽獎機',kind:'lucky'},{id:'top',x:300,name:'陀螺場',kind:'top'},{id:'fish',x:390,name:'釣魚',kind:'fish'},{id:'temple',x:740,name:'頑夜廟',kind:'temple'}];
{const g=bg.getContext('2d'),r=N.rng(21);
 f(g,'#8fd6f2',0,0,W,H);f(g,'#aee3f6',0,16,W,30);f(g,'#cbeefa',0,28,W,18);
 const cl=R(205,60,97),cloud=k=>{const s=N.Sprite(44,20);[[11,13,8,5],[21,9,9,8],[32,13,8,5],[21,15,17,4]].forEach(o=>s.part(N.oval(o[0],o[1],o[2]*k,o[3]*k),cl,{line:0,hi:0,sh:1}));return tex(s)};
 for(const[x,y,k]of[[20,4,1],[170,0,.7],[250,8,.9],[400,1,1],[470,9,.7],[590,3,.9],[690,8,.7],[790,2,1],[880,9,.8]])g.drawImage(cloud(k),x,y);
 for(let x=0;x<W;x++){f(g,'#a9dcc4',x,Math.round(40-Math.sin(x/31)*7-Math.sin(x/12+1)*2),1,60);}for(let x=0;x<W;x++)f(g,'#8ccfa6',x,Math.round(52-Math.sin(x/23+2)*5-Math.sin(x/9)*1.5),1,50);
 const hut=(x,y,c)=>{f(g,'#f3e6cf',x,y,15,10);f(g,c,x-2,y-3,19,3);f(g,c,x,y-6,15,3);f(g,c,x+3,y-8,9,2);f(g,'#7a5540',x+6,y+4,4,6);f(g,'#8fd0ea',x+1,y+3,3,3)};
 [[38,46,'#d9776b'],[196,43,'#7f79c9'],[222,49,'#e0a04e'],[392,45,'#d9776b'],[418,50,'#5fa7c9'],[566,44,'#e0a04e'],[592,49,'#7f79c9'],[724,46,'#5fa7c9'],[750,50,'#d9776b'],[904,45,'#7f79c9']].forEach(h=>hut(...h));
 for(let x=0;x<W;x++)f(g,'#90d67e',x,Math.round(71+Math.sin(x/19+1)*1.8),1,H);for(let x=0;x<W;x++)f(g,'#74c066',x,Math.round(71+Math.sin(x/19+1)*1.8),1,1);
 for(let i=0;i<420;i++)f(g,['#7fc96e','#a4e191'][i%2],Math.floor(r()*W),75+Math.floor(r()*64),2,1);
 const path=(x,y)=>{f(g,'#f0dca6',x,y,1,16);f(g,'#dcc284',x,y,1,1);f(g,'#cfb074',x,y+15,1,1)};for(let x=0;x<W;x++)path(x,99+Math.round(Math.sin(x/21)*2));
 for(const s of SPOT)f(g,'#f0dca6',s.x-10,84,20,18);
 for(let i=0;i<120;i++)f(g,['#e3cb90','#f9ecc4'][i%2],Math.floor(r()*W),103+Math.floor(r()*9),2,1);
 for(let i=0;i<54;i++){const x=Math.floor(r()*W),y=i%3?122+Math.floor(r()*15):90+Math.floor(r()*5),c=['#fff','#ffd768','#ff9fbd'][i%3];f(g,c,x-1,y,3,1);f(g,c,x,y-1,1,3);f(g,'#e8963e',x,y,1,1)}
 const lf=R(136,46,56),bk=R(24,40,46),tree=n=>{const s=N.Sprite(40,52);s.part([[17,34],[22,34],[23,49],[16,49]],bk,{sh:1});s.part(N.spline([[20,3],[30,8],[35,19],[33,30],[26,36],[13,36],[6,30],[4,19],[9,8]]),lf,{sh:3,hi:2});if(n)[[13,14],[26,20],[16,27],[24,10]].forEach(p=>s.stamp(p[0],p[1],['rr','rr'],{r:[R(354,74,62),3]}));return tex(s)};
 for(const[x,n]of[[-8,1],[34,0],[190,0],[222,1],[556,1],[582,0],[900,1]])g.drawImage(tree(n),x,36);for(let x=4;x<W;x+=9)if(![120,300,390,480,650,740,830].some(c=>Math.abs(c-x)<54)){f(g,'#fff6e2',x,84,3,8);f(g,'#d9c39a',x+2,84,1,8);f(g,'#fff6e2',x-3,87,9,2)}
 for(const s of SPOT)g.drawImage(house(s.kind),s.x-46,14)
 // 陀螺場的招牌用真正的陀螺圖；畫圖程式晚一點才載入
 addEventListener('DOMContentLoaded',()=>{if(window.PX_TOP_LOAD)PX_TOP_LOAD([['c.star']]).then(()=>{g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(PX_PART_NOW('c.star'),284,10,32,32);if(still)draw()})})}

/* ---- 手機的大地圖 v28.12.70 ----
 * 上面是原本的村子，下面多一塊可以走的廣場和第二排建築。座標在連線時換算回原本的範圍，電腦和手機看得到彼此。 */
const MAXH=460,SPOT2=[{id:'store',x:470,y:236,name:'補給站',kind:'store'},{id:'hunt',x:340,y:244,name:'野外',kind:'gate'},{id:'mine',x:610,y:244,name:'礦坑',kind:'cave'},{id:'box',x:210,y:238,name:'盲盒店',kind:'gift'},{id:'pet',x:80,y:246,name:'寵物屋',kind:'pet'},{id:'pack',x:740,y:238,name:'卡片屋',kind:'card'},{id:'task',x:866,y:242,name:'任務板',kind:'board'}];
function house2(kind){
  const s=N.Sprite(92,80),wood=R(26,44,50),dark=R(24,40,36),wall=R(40,52,84),glass=R(198,60,78),stone=R(222,14,62),y=R(46,90,62),P=(p,c,o={sh:2})=>s.part(p,c,o);
  if(kind==='store'){const a=R(222,52,38);P([[8,30],[84,30],[84,76],[8,76]],wall);P([[4,16],[88,16],[88,34],[4,34]],a,{sh:2,hi:2});P([[12,20],[80,20],[80,30],[12,30]],y,{sh:0});s.stamp(36,21,['..k..','.kkk.','kkkkk','.kkk.','..k..','.....'],{k:[a,1]});s.stamp(52,21,['..k..','.kkk.','kkkkk','.kkk.','..k..'],{k:[a,1]});P([[36,48],[56,48],[56,76],[36,76]],glass,{sh:1});s.line([[46,48],[46,76]],a,1);P([[13,42],[31,42],[31,64],[13,64]],glass,{sh:1});P([[61,42],[79,42],[79,64],[61,64]],glass,{sh:1});s.stamp(16,52,['.rr..bb','rrrr.bb','rrrr.bb','.rr..bb'],{r:[R(2,72,58),3],b:[R(130,48,52),3]});s.stamp(64,51,['yy..ppp','yyy.ppp','yyy.ppp','yy..ppp'],{y:[y,3],p:[R(280,50,60),3]});for(let i=0;i<9;i++)P([[8+i*8.4,34],[16.4+i*8.4,34],[16.4+i*8.4,40],[12.2+i*8.4,43],[8+i*8.4,40]],i%2?R(40,40,96):R(4,72,56),{sh:0})}
  else if(kind==='gate'){for(const x of[14,68])P([[x,14],[x+10,14],[x+10,76],[x,76]],stone,{sh:2});P([[8,10],[84,10],[84,22],[8,22]],wood,{sh:2});P([[24,22],[68,22],[68,76],[24,76]],R(120,34,34),{sh:0});P([[28,40],[46,28],[64,40],[64,76],[28,76]],R(150,30,24),{sh:0});s.stamp(40,12,['s....s','.s..s.','..ss..','..ss..','.s..s.'],{s:[stone,5]});for(const x of[34,54]){s.dot(x,54,R(4,80,60),4);s.dot(x+3,54,R(4,80,60),4)}P([[6,2],[12,6],[6,10]],R(4,72,56),{sh:0});P([[86,2],[80,6],[86,10]],R(4,72,56),{sh:0})}
  else if(kind==='cave'){P(N.spline([[4,76,1],[8,44],[22,20],[46,10],[70,20],[84,44],[88,76,1]]),stone,{sh:3,hi:2});P(N.spline([[26,76,1],[28,52],[46,40],[64,52],[66,76,1]]),R(240,30,14),{sh:0});P([[24,46],[30,42],[30,76],[24,76]],wood,{sh:1});P([[62,42],[68,46],[68,76],[62,76]],wood,{sh:1});P([[22,40],[70,40],[70,47],[22,47]],wood,{sh:1});[[16,40,192],[74,34,268],[56,20,192]].forEach(q=>P([[q[0],q[1]-8],[q[0]+5,q[1]],[q[0],q[1]+5],[q[0]-5,q[1]]],R(q[2],78,64),{sh:1,hi:2}));P([[38,66],[54,66],[51,76],[41,76]],R(28,30,40),{sh:1})}
  else if(kind==='gift'){const b=R(212,72,60);P([[14,32],[78,32],[78,76],[14,76]],b);P([[8,20],[84,20],[84,34],[8,34]],y,{sh:2,hi:2});P([[42,20],[50,20],[50,76],[42,76]],y,{sh:0});P(N.oval(36,14,9,6),R(4,72,58),{sh:1});P(N.oval(56,14,9,6),R(4,72,58),{sh:1});P([[36,54],[56,54],[56,76],[36,76]],dark,{sh:1});s.stamp(22,44,['.www.','w...w','...w.','..w..','.....','..w..'],{w:[R(40,40,96),5]});s.stamp(65,44,['.www.','w...w','...w.','..w..','.....','..w..'],{w:[R(40,40,96),5]})}
  else if(kind==='pet'){const a=R(24,70,58);P([[14,38],[78,38],[78,76],[14,76]],wall);P([[4,42],[46,8],[88,42],[80,46],[12,46]],a,{sh:3,hi:2});P(N.spline([[32,76,1],[33,56],[46,48],[59,56],[60,76,1]]),dark,{sh:1});s.stamp(41,24,['.p..p.','pp..pp','......','.pppp.','pppppp','.pp.pp'],{p:[R(40,50,94),5]})}
  else if(kind==='card'){const a=R(286,44,46);P([[14,34],[78,34],[78,76],[14,76]],wall);P([[8,20],[84,20],[84,36],[8,36]],a,{sh:2,hi:2});P([[36,50],[56,50],[56,76],[36,76]],dark,{sh:1});[[20,44,4],[62,44,212]].forEach(q=>{P([[q[0],q[1]],[q[0]+12,q[1]],[q[0]+12,q[1]+18],[q[0],q[1]+18]],R(40,40,96),{sh:0});P([[q[0]+2,q[1]+2],[q[0]+10,q[1]+2],[q[0]+10,q[1]+16],[q[0]+2,q[1]+16]],R(q[2],70,60),{sh:1})});s.stamp(41,24,['..y..','.yyy.','yyyyy','.yyy.','..y..'],{y:[y,4]})}
  else{for(const x of[16,70])P([[x,34],[x+6,34],[x+6,76],[x,76]],wood,{sh:1});P([[8,28],[84,28],[84,62],[8,62]],R(30,44,58),{sh:2});P([[4,20],[46,8],[88,20],[88,28],[4,28]],R(150,42,40),{sh:2});[[14,34],[34,36],[54,33],[70,40]].forEach((q,i)=>{P([[q[0],q[1]],[q[0]+12,q[1]],[q[0]+12,q[1]+15],[q[0],q[1]+15]],R(48,50,92),{sh:0});s.line([[q[0]+2,q[1]+5],[q[0]+9,q[1]+5]],dark,3);s.line([[q[0]+2,q[1]+9],[q[0]+7,q[1]+9]],dark,3);s.dot(q[0]+6,q[1],R(i%2?4:210,76,56),3)})}
  return tex(s);
}
let big=null,HB=H,LOWB=LOW,FAST=1;const B2=[];
function bigMap(){
  if(big)return big;big=document.createElement('canvas');big.width=W;big.height=MAXH;const g=big.getContext('2d'),r=N.rng(77);f(g,'#90d67e',0,0,W,MAXH);
  for(let i=0;i<1500;i++)f(g,['#7fc96e','#a4e191'][i%2],Math.floor(r()*W),134+Math.floor(r()*(MAXH-134)),2,1);
  const cell=(x,y)=>{f(g,'#f0dca6',x,y,1,1)},road=(x0,y0,x1,y1,w)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n+(y0===y1?Math.sin(x/21)*2:0));if(y0===y1){f(g,'#dcc284',x,y-w-1,1,1);f(g,'#f0dca6',x,y-w,1,w*2);f(g,'#cfb074',x,y+w,1,1)}else{f(g,'#dcc284',x-w-1,y,1,1);f(g,'#f0dca6',x-w,y,w*2,1);f(g,'#cfb074',x+w,y,1,1)}}};void cell;
  for(const x of[145,405,540,675,800])road(x,108,x,262,8);road(0,262,W-1,262,11);for(const x of[275,470,720])road(x,270,x,380,8);road(0,384,W-1,384,10);
  /* 廣場 */g.fillStyle='#e6d3a0';g.beginPath();g.ellipse(470,322,86,40,0,0,7);g.fill();g.fillStyle='#f7e8bd';g.beginPath();g.ellipse(470,321,80,36,0,0,7);g.fill();for(let i=0;i<60;i++)f(g,'#e6d3a0',396+Math.floor(r()*148),294+Math.floor(r()*54),4,1);
  for(let i=0;i<240;i++)f(g,['#e3cb90','#f9ecc4'][i%2],Math.floor(r()*W),(i%2?254:376)+Math.floor(r()*16),2,1);
  for(let i=0;i<150;i++){const x=Math.floor(r()*W),y=150+Math.floor(r()*(MAXH-160)),d=g.getImageData(x,y,1,1).data;if(d[1]<200||d[0]>200)continue;const c=['#fff','#ffd768','#ff9fbd','#b9a4ff'][i%4];f(g,c,x-1,y,3,1);f(g,c,x,y-1,1,3);f(g,'#e8963e',x,y,1,1)}
  SPOT2.forEach(s=>B2.push({y:s.y-6,x:s.x-46,im:house2(s.kind),top:s.y-80}));
  /* 噴水池、長椅、大樹 */
  const w1=R(203,62,60),st=R(222,14,70),fn=N.Sprite(60,54);fn.part(N.oval(30,40,27,11),st,{sh:2});fn.part(N.oval(30,38,22,8),w1,{sh:1,hi:2});fn.part([[27,18],[33,18],[34,38],[26,38]],st,{sh:1});fn.part(N.oval(30,18,11,4.5),st,{sh:1});fn.part(N.oval(30,17,8,3),w1,{sh:0});fn.line([[30,5],[30,16]],w1,5);fn.line([[25,8],[22,16]],w1,5);fn.line([[35,8],[38,16]],w1,5);B2.push({y:334,x:440,im:tex(fn),top:286});
  const lf=R(136,46,52),bk=R(24,40,46),tr=N.Sprite(46,58);tr.part([[19,38],[26,38],[28,56],[17,56]],bk,{sh:1});tr.part(N.spline([[23,2],[35,8],[42,20],[39,34],[30,41],[15,41],[6,34],[4,20],[11,8]]),lf,{sh:3,hi:2});const T=tex(tr);
  [[16,330],[150,340],[232,352],[352,356],[600,350],[660,338],[800,346],[900,332],[60,430],[190,438],[330,434],[560,440],[700,432],[850,440]].forEach(q=>B2.push({y:q[1],x:q[0]-23,im:T,top:q[1]-57}));
  const bn=N.Sprite(34,20);bn.part([[2,2],[32,2],[32,8],[2,8]],R(26,46,52),{sh:1});bn.part([[1,10],[33,10],[33,14],[1,14]],R(26,46,58),{sh:1});for(const x of[5,26])bn.part([[x,14],[x+3,14],[x+3,19],[x,19]],R(222,14,40),{sh:0});const BN=tex(bn);[[392,330],[548,330],[120,372],[760,372]].forEach(q=>B2.push({y:q[1]-2,x:q[0]-17,im:BN,top:q[1]-20}));
  g.drawImage(bg,0,0,W,134,0,0,W,134);
  return big;
}
const tall=()=>HB>H,toL=y=>tall()?Math.round(92+(Math.max(92,Math.min(LOW,y))-92)*(LOWB-92)/(LOW-92)):y,toN=y=>tall()?Math.round(92+(y-92)*(LOW-92)/(LOWB-92)):y;

/* ---- 角色 ---- */
const FR=[0,1,2],dolls=l=>{const d=N.lookDNA(l);return FR.map(i=>tex(N.doll(d,i)))},petsOf=(p,st)=>{const d=N.petLookDNA({...p.look,kind:p.kind});return FR.map(i=>tex(N.pet(d,st,i)))};
const actor=o=>({x:250,y:112,tx:null,ty:null,wait:rnd(5,40),dir:1,speed:1.6,pet:null,ps:1,px:0,py:0,pdir:1,blink:Math.floor(rnd(0,30)),emo:0,...o});
const bubs=new Set(),tags=new Map();let myName='';
/* 腳下的人物名稱：用網頁文字，跟著人走 */
function nameTags(all,k){const on=new Set(all);tags.forEach((e,a)=>{if(!on.has(a)||solo){e.remove();tags.delete(a)}});if(solo)return;all.forEach(a=>{const n=a===me?myName:a.name;if(!n)return;let e=tags.get(a);if(!e){e=document.createElement('span');e.className='g-tag'+(a===me?' mine':'');cv.parentNode.append(e);tags.set(a,e)}if(e.textContent!==n)e.textContent=n;const x=(Math.round(a.x)-cam)*k;e.hidden=x<-60||x>view*k+60;e.style.transform=`translate(${x}px,${Math.min((Math.round(a.y)+3)*k+cv.offsetTop,cv.parentNode.clientHeight-23)}px) translateX(-50%)`;e.style.zIndex=1})}
let cv,g,view=214,cam=0,t=0,me=null,crew=new Map(),solo=false,bubble=0,signs=[],onGo=()=>{};
const camTo=()=>Math.max(0,Math.min(W-view,Math.round((me?me.x:300)-view/2)));
function size(){
  const w=cv.parentNode.clientWidth||390,box=cv.parentNode.clientHeight,T=document.body.classList.contains('g-home'),old=HB,ys=T?[...crew.values(),...(me?[me]:[])].map(a=>[a,toN(a.y)]):[];let s=Math.max(w>1700?3:2,Math.ceil(w/W));if(T){s=Math.max(2,Math.ceil(box/MAXH*2)/2,w/W);HB=Math.min(MAXH,Math.ceil(box/s));LOWB=HB-14;bigMap()}else if(tall()){const l=[...crew.values(),...(me?[me]:[])].map(a=>[a,toN(a.y)]);HB=H;LOWB=LOW;l.forEach(([a,y])=>{a.y=y;a.py=y+2;a.tx=null})}
  if(T&&HB!==old)ys.forEach(([a,y])=>{a.y=toL(y);a.py=a.y+2;a.tx=null});
  cv.parentNode.style.setProperty('--s',s);view=Math.min(W,Math.ceil(w/s));cv.width=view;cv.height=HB;cv.style.width=view*s+'px';cv.style.height=HB*s+'px';cv.dataset.s=s;cam=camTo();draw();
}
function step(a){
  if(a.tx!==null){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy),v=a.speed*FAST;if(d<=v){a.x=a.tx;a.y=a.ty;a.tx=null;a.wait=rnd(12,60);if(a.then){const k=a.then;a.then=null;k()}}else{a.x+=dx/d*v;a.y+=dy/d*v;if(Math.abs(dx)>1)a.dir=dx>0?1:-1}}
  else if(a.roam&&--a.wait<0){a.tx=Math.max(24,Math.min(W-24,a.x+rnd(-110,110)));a.ty=rnd(TOP+8,LOWB);if(Math.random()<.35)a.emo=14}
  if(a.pet){const gx=a.x-a.dir*30,gy=a.y+2,dx=gx-a.px,dy=gy-a.py,d=Math.hypot(dx,dy);a.pm=d>4;if(d>4){const v=Math.min(d,a.speed*FAST*(d>40?1.7:1.05));a.px+=dx/d*v;a.py+=dy/d*v;if(Math.abs(dx)>1)a.pdir=dx>0?1:-1}}
  if(a.emo&&beat)a.emo--;
}
const shadow=(x,y,w)=>{g.fillStyle='rgba(50,60,30,.24)';for(let i=-2;i<=2;i++){const h=Math.round(w*Math.sqrt(1-i*i/7));g.fillRect(Math.round(x)-h-cam,Math.round(y)+i,h*2,1)}};
function sprite(img,an,x,y,dir,hop){x=Math.round(x)-cam;y=Math.round(y)-hop;if(dir<0){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(img,-an[0],y-an[1]);g.restore()}else g.drawImage(img,x-an[0],y-an[1])}
/* 打招呼的對話泡泡 */
const SAY={heart:['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],star:['...y...','..yyy..','yyyyyyy','.yyyyy.','.yy.yy.','yy...yy'],hi:['b.bbb.b','b.....b','.......','b.....b','.b...b.','..bbb..'],wow:['..oo...','..oo...','..oo...','..oo...','.......','..oo...']},INK={r:'#e2456d',y:'#f0a91b',b:'#2f62c4',o:'#e0562b'};
function balloon(a){const x=Math.round(a.x)-cam+8,y=Math.round(a.y)-82+(a.say>76?a.say-76:0);g.fillStyle='#1d2b4f';g.fillRect(x-1,y,15,13);g.fillRect(x,y-1,13,15);g.fillRect(x-1,y+13,4,4);g.fillStyle='#fff';g.fillRect(x,y,13,13);g.fillRect(x,y+13,2,3);(SAY[a.word]||SAY.heart).forEach((r,j)=>[...r].forEach((c,i)=>{if(INK[c]){g.fillStyle=INK[c];g.fillRect(x+3+i,y+4+j,1,1)}}))}
function draw(){
  if(!g)return;g.drawImage(tall()?big:bg,-cam,0);
  // 工坊煙囪冒煙
  for(let i=0;i<3;i++){const p=(t/2+i*9)%27,x=830-46+69-cam+Math.round(Math.sin(p/4)*2);g.fillStyle='rgba(255,255,255,'+(.8-p/36)+')';g.fillRect(x-1,Math.round(20-p*.7),3+Math.floor(p/9),3+Math.floor(p/9))}
  const all=(solo?[]:[...crew.values()]).concat(me?[me]:[]),q=[];
  for(const a of all){q.push([a.y,()=>{const mv=a.tx!==null||a.go;shadow(a.x,a.y,11);const n=(t+a.blink)%34===0&&!mv?2:mv?Math.floor(t/2)%2:Math.floor((t+a.blink)/7)%2;sprite(a.fr[n],DOLL,a.x,a.y,a.dir,mv&&t%4<2?2:0);
      if(a===me&&!solo){const x=Math.round(a.x)-cam,y=Math.round(a.y)-62-(Math.floor(t/5)%2);g.fillStyle='#1d2b4f';g.fillRect(x-4,y-1,9,3);g.fillRect(x-3,y+2,7,1);g.fillRect(x-2,y+3,5,1);g.fillRect(x-1,y+4,3,1);g.fillStyle='#ffd768';g.fillRect(x-3,y,7,1);g.fillRect(x-2,y+1,5,1);g.fillRect(x-1,y+2,3,1);g.fillRect(x,y+3,1,1)}
      if(a.live){const x=Math.round(a.x)-cam,y=Math.round(a.y)-63;g.fillStyle='#1d2b4f';g.fillRect(x-3,y,7,7);g.fillStyle='#3ddc6f';g.fillRect(x-2,y+1,5,5);g.fillStyle='#c4ffd6';g.fillRect(x-1,y+2,2,2)}
      if(a.say>0){if(beat)a.say--;balloon(a)}
      if(a.emo&&a!==me){const x=Math.round(a.x)+13-cam,y=Math.round(a.y)-58-Math.floor((14-a.emo)/3);g.fillStyle='#e2456d';g.fillRect(x,y,2,2);g.fillRect(x+3,y,2,2);g.fillRect(x,y+1,5,2);g.fillRect(x+1,y+3,3,1);g.fillRect(x+2,y+4,1,1)}}]);
    if(a.pet)q.push([a.py,()=>{shadow(a.px,a.py,a.ps===2?13:a.ps?11:9);sprite(a.pet[a.pm?Math.floor(t/2)%2:Math.floor((t+a.blink)/8)%2],PET,a.px,a.py,a.pdir,a.pm&&t%4<2?2:0);
      if(a===me&&bubble)for(let i=0;i<13;i++){const x=Math.round(a.px)-18+(i*17+t*2)%38-cam,y=Math.round(a.py)-(i*11+t*3)%40,k=i%3?3:5;g.fillStyle='#bfe9fb';g.fillRect(x+1,y,k-2,k);g.fillRect(x,y+1,k,k-2);g.fillStyle='#fff';g.fillRect(x+1,y+1,1,1)}}])}
  if(tall())B2.forEach(b=>{if(b.x-cam>view||b.x+b.im.width<cam||b.top>HB)return;q.push([b.y,()=>g.drawImage(b.im,b.x-cam,b.top)])});
  q.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]());
  const k=+cv.dataset.s||2;nameTags(all,k);bubs.forEach(a=>{const b=a.talk;if(!b||performance.now()>b.until||solo||a!==me&&![...crew.values()].includes(a)){if(b)b.el.remove();a.talk=null;bubs.delete(a)}});
  PX_BUBS([...bubs].reverse().map(a=>({el:a.talk.el,x:(a.x-cam)*k,y:(Math.round(a.y)-66)*k+cv.offsetTop})),view*k);
  const s=+cv.dataset.s||2;signs.forEach(b=>{const x=(+b.dataset.x-cam)*s,y=+b.dataset.y;b.hidden=solo||x<20||x>view*s-20||!!y&&!tall();b.style.left=x+'px';b.style.top=tall()?((y?y-88:12)*s)+'px':''});near();
}
/* 泡泡排版：l＝{el, x, y（頭頂）}，w＝畫面寬。互相讓開：先往上疊，上面沒位置就往旁邊移 */
window.PX_BUBS=(l,w)=>{const put=[];l.forEach(({el,x,y})=>{el.hidden=x<0||x>w;if(el.hidden)return;const h=el.offsetWidth/2,H=el.offsetHeight,lo=h+4,hi=w-h-4;let X=Math.max(lo,Math.min(hi,x)),Y=Math.max(4,y-H);
  const hit=(px,py)=>put.find(p=>Math.abs(p.x-px)<p.h+h+8&&py<p.y+p.H+12&&py+H+12>p.y),o=hit(X,Y);
  if(o){const ups=[o.y-H-12].filter(v=>v>=4&&!hit(X,v)),sides=[o.x-o.h-h-9,o.x+o.h+h+9].filter(v=>v>=lo&&v<=hi&&!hit(v,Y)).sort((p,q)=>Math.abs(p-x)-Math.abs(q-x)),down=o.y+o.H+13;
    if(ups.length)Y=ups[0];else if(sides.length&&Math.abs(sides[0]-x)<h+30)X=sides[0];else if(!hit(X,down))Y=down}
  put.push({x:X,y:Y,h,H});el.style.left=X+'px';el.style.top=Y+'px';el.style.setProperty('--tip',Math.max(8,Math.min(2*h-16,x-X+h-5))+'px')})};
/* 走到建築門口會出現「進入」 */
let nearId='',onNear=()=>{};
function near(){
  let id='';if(me&&tall()&&!solo){let best=34;SPOT.concat(SPOT2).forEach(s=>{const d=Math.hypot((s.x-me.x)*.8,(s.y||100)-me.y);if(d<best){best=d;id=s.id}})}
  if(id!==nearId){nearId=id;onNear(id,(SPOT.concat(SPOT2).find(s=>s.id===id)||{}).name||'')}}
/* 搖桿：dx、dy 是 -1～1 */
/* 第二排建築擋路：撞到就沿著牆滑過去，不會走進房子裡看不見 */
const wall=(x,y)=>tall()&&SPOT2.find(s=>Math.abs(x-s.x)<44&&y>s.y-44&&y<s.y+1);
function walk(dx,dy){const x=Math.max(20,Math.min(W-20,me.x+dx)),y=Math.max(TOP+8,Math.min(LOWB,me.y+dy));if(!wall(x,y)||wall(me.x,me.y)){me.x=x;me.y=y}else if(!wall(x,me.y))me.x=x;else if(!wall(me.x,y))me.y=y}
let joy=null,beat=true,subT=0;
function tick(){
  if(document.hidden||document.body.classList.contains('g-pond')||document.body.classList.contains('g-panel'))return;
  if(tall()){FAST=.4;beat=++subT%3===0}else{FAST=1;beat=true;if(++subT%3)return}
  if(beat){t++;if(bubble&&bubble<999)bubble--}
  if(joy&&me&&!solo){const k=2.6;me.tx=null;me.then=null;walk(joy[0]*k,joy[1]*k);if(Math.abs(joy[0])>.15)me.dir=joy[0]>0?1:-1;me.go=true}else if(me)me.go=false;
  if(me)step(me);if(!solo)crew.forEach(step)
  const c=camTo();cam=Math.abs(c-cam)<2?c:cam+Math.round((c-cam)/6)||c;draw();
}
window.ISLAND={
  mount(canvas,go){
    cv=canvas;g=cv.getContext('2d');onGo=go;
    signs=SPOT.concat(SPOT2).map(s=>{const b=document.createElement('button');b.type='button';b.className='av-sign';b.textContent=s.name;b.dataset.x=s.x;b.dataset.y=s.y||'';b.dataset.go=s.id;b.hidden=true;b.onclick=()=>{if(me&&!still&&!solo){me.tx=s.x+(me.x<s.x?-12:12);me.ty=tall()?(s.y||98)+8:112;me.speed=9}onGo(s.id)};cv.parentNode.append(b);return b});
    cv.addEventListener('click',e=>{if(!me||solo)return;const r=cv.getBoundingClientRect(),s=+cv.dataset.s,x=(e.clientX-r.left)/s+cam,y=(e.clientY-r.top)/s;me.speed=7;me.tx=Math.max(20,Math.min(W-20,x));me.ty=Math.max(TOP+8,Math.min(LOWB,y));{const w=wall(me.tx,me.ty);if(w)me.ty=w.y+8}if(still){me.x=me.tx;me.y=me.ty;me.px=me.x-30;me.py=me.y+2;me.tx=null;cam=camTo();draw()}});
    size();addEventListener('resize',size);if(!still)setInterval(tick,30);
  },
  /* 自己：fr 三張角色圖，pet 三張寵物圖，ps 寵物大小 */
  me(fr,pet,ps){if(!fr){me=null}else{if(!me){me=actor({speed:3,x:Math.round(tall()?rnd(430,510):rnd(200,400)),y:tall()?Math.min(LOWB,300):Math.round(rnd(100,128))});me.px=me.x+48;me.py=me.y;me.pdir=-1}me.fr=fr;me.pet=pet;me.ps=ps}draw()},
  solo(v){if(solo===v)return;solo=v;if(v&&me){me.x=250;me.y=toL(118);me.tx=null;me.px=me.x+48;me.py=me.y}cam=camTo();draw()},
  name(n){if(myName===n)return;myName=n;if(g)draw()},
  bubble(n){bubble=n},
  pos:()=>me?{x:Math.round(me.tx??me.x),y:toN(Math.round(me.tx===null?me.y:me.ty??me.y))}:null,
  joy(v){joy=v&&Math.hypot(v[0],v[1])>.12?v:null;if(joy&&still&&me){walk(joy[0]*14,joy[1]*14);cam=camTo();draw()}},
  onNear(f){onNear=f},fit:()=>size(),
  here(id){const s=SPOT.concat(SPOT2).find(q=>q.id===id);if(s&&me){me.x=s.x;me.y=(tall()?(s.y||98)+10:112);me.tx=null;me.px=me.x-30;me.py=me.y;cam=camTo();draw()}},
  say(w){if(me){me.word=w;me.say=80;if(still)draw()}},
  /* 真的在線的人。編號一樣就走到新位置，連兩次沒出現才離開 */
  live(list){
    if(tall())list=list.map(p=>({...p,y:toL(p.y)}));
    const now=new Set(list.map(p=>p.id));crew.forEach((a,k)=>{if(now.has(k))a.miss=0;else if(++a.miss>1)crew.delete(k)});
    const max=innerWidth<700?12:24,fresh=[];
    list.forEach(p=>{const o=crew.get(p.id);if(o)o.name=p.w||''});
    list.forEach(p=>{const a=crew.get(p.id),key=JSON.stringify([p.look,p.pet]);
      if(a&&a.key===key){if(Math.abs(p.x-a.x)+Math.abs(p.y-a.y)>3){a.tx=p.x;a.ty=p.y;a.speed=Math.max(3,Math.min(8,Math.abs(p.x-a.x)/40));if(still){a.x=p.x;a.y=p.y;a.tx=null}}if(p.e&&p.t!==a.said){a.said=p.t;a.word=p.e;a.say=80}}
      else if(a||crew.size+fresh.length<max)fresh.push([p,key,a])});
    const next=()=>{const f=fresh.shift();if(!f){if(still)draw();return}
      const [p,key,o]=f;try{const a=actor({fr:dolls(p.look),x:o?o.x:p.x,y:o?o.y:p.y,live:true,name:p.w||'',miss:0,key,speed:3,said:p.t,dir:p.x<470?1:-1});if(p.e){a.word=p.e;a.say=80}if(p.pet){a.ps=p.pet.adult?2:1;a.pet=petsOf(p.pet,a.ps);a.px=a.x-a.dir*30;a.py=a.y+2;a.pdir=a.dir}crew.set(p.id,a);if(o)a.talk=o.talk}catch(e){}setTimeout(next,30)};next();
  },
  /* 說話：id 是空的就是自己。泡泡用網頁文字，跟著人走 */
  talk(id,text,bad){const a=id?crew.get(id):me;if(!a)return;if(a.talk)a.talk.el.remove();const el=document.createElement('div');el.className='g-bub'+(id?'':' mine')+(bad?' bad':'');el.textContent=text;cv.parentNode.append(el);a.talk={el,until:performance.now()+4500+Math.min(5000,text.length*180)};bubs.delete(a);bubs.add(a);draw()},
  hush(id){const a=crew.get(id);if(a&&a.talk){a.talk.el.remove();a.talk=null}},
  drop(id){const a=crew.get(id);if(a){if(a.talk){a.talk.el.remove();a.talk=null}crew.delete(id);if(still)draw()}},
  crew:()=>[...crew.values()].map(a=>({x:Math.round(a.x),y:Math.round(a.y),say:a.say||0,word:a.word}))
};
})();
