/* 頑夜 TOY｜頑夜村場景 v28.12.42
 * 只負責畫村子、讓角色走動。其他角色只有外觀，沒有姓名，也不是即時連線。全部原創像素圖。 */
(function(){
'use strict';
const N=window.PX,W=940,H=140,TOP=84,LOW=132,DOLL=[30,60],PET=[26,44],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tex=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.k=s.k||1;if(s.canvas)c.getContext('2d').drawImage(s.canvas(),0,0);else c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
const rnd=(a,b)=>a+Math.random()*(b-a);
const bg=document.createElement('canvas');bg.width=W;bg.height=H;
const f=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const R=(h,s,l)=>N.ramp(h,s,l);
/* ---- 建築 v28.12.97：畫在 houses-v281297.js ---- */
const house=window.PN_HOUSE,house2=house;
const SPOT=[{id:'trade',x:120,name:'雜貨店',kind:'shop'},{id:'farm',x:210,name:'農場',kind:'farm'},{id:'coin',x:565,name:'逆轉幣',kind:'coin'},{id:'recycle',x:650,name:'回收站',kind:'bin'},{id:'craft',x:830,name:'合成工坊',kind:'craft'},{id:'lucky',x:480,name:'抽獎機',kind:'lucky'},{id:'top',x:300,name:'陀螺場',kind:'top'},{id:'fish',x:390,name:'釣魚',kind:'fish'},{id:'temple',x:740,name:'頑夜廟',kind:'temple'}];
const X=window.SCN,Z=X.K,di=X.di;bg.width=W*Z;bg.height=H*Z;bg.k=Z;
let done=false;
function paintBg(){const g=bg.getContext('2d');g.scale(Z,Z);
 X.sky(g,W,76);for(const[x,y,v,z]of[[10,0,0,.9],[96,10,2,.6],[176,-3,1,1],[268,6,0,.7],[356,-2,1,.8],[432,9,2,.7],[516,0,0,1],[604,7,1,.7],[690,-2,2,.9],[772,8,0,.6],[846,0,1,.9]])di(g,X.cloud(v),x,y,z);
 X.peaks(g,W,64,40,'#9cc3e6','#c4e4ee','#f4fbff',5);X.hills(g,W,62,16,'#a5dcb4','#86cfa0',4,58);X.hills(g,W,70,12,'#8fd58c','#79c77a',9,42);
 [[34,40,8],[60,44,250],[196,41,34],[222,45,205],[566,42,250],[592,45,8],[728,41,205],[904,42,34]].forEach(q=>di(g,X.hut(q[2]),q[0]-8,q[1],.72));
 X.grass(g,0,70,W,H-70,{seed:21,flower:620});g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,70,W,.5);
 X.road(g,0,78,W,44,q=>{q.lineWidth=17;q.beginPath();for(let x=-10;x<=W+10;x+=10)q.lineTo(x,107+Math.sin(x/21)*2);q.stroke();q.lineWidth=20;SPOT.forEach(s=>{q.beginPath();q.moveTo(s.x,90);q.lineTo(s.x,106);q.stroke()})});
 for(let x=6;x<W;x+=30)if(!SPOT.some(q=>Math.abs(q.x-15-x)<62))di(g,X.fence(),x,76);
 for(const[x,v,f]of[[-14,0,1],[28,1,0],[184,0,0],[214,3,0],[552,0,1],[580,2,0],[896,1,1]]){X.shadow(g,x+28,89,18);di(g,X.tree(v,f),x,26)}
 [[70,82,0],[170,84,1],[250,83,2],[346,84,1],[434,84,0],[528,84,2],[602,83,1],[700,84,0],[782,84,2],[878,84,1]].forEach(q=>di(g,X.bush(q[2]),q[0]-20,q[1]-16,.8));
 for(const s of SPOT){X.shadow(g,s.x,93,46,8);di(g,house(s.kind),s.x-46,14)}[[262,60],[610,60],[870,60]].forEach(q=>di(g,X.lamp(),q[0]-11,q[1]-14));
 // 陀螺場的招牌用真正的陀螺圖；畫圖程式晚一點才載入
 const mark=()=>{if(window.PX_TOP_LOAD)PX_TOP_LOAD([['c.star']]).then(()=>{[bg,big].forEach(c=>{if(!c)return;const q=c.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(PX_PART_NOW('c.star'),284,10,32,32)});if(still)draw()})};document.readyState==='loading'?addEventListener('DOMContentLoaded',mark):mark()}

/* ---- 手機的大地圖 v28.12.70 ----
 * 上面是原本的村子，下面多一塊可以走的廣場和第二排建築。座標在連線時換算回原本的範圍，電腦和手機看得到彼此。 */
const MAXH=460,SPOT2=[{id:'store',x:470,y:236,name:'補給站',kind:'store'},{id:'hunt',x:340,y:244,name:'野外',kind:'gate'},{id:'mine',x:610,y:244,name:'礦坑',kind:'cave'},{id:'box',x:210,y:238,name:'盲盒店',kind:'gift'},{id:'pet',x:80,y:246,name:'寵物屋',kind:'pet'},{id:'pack',x:740,y:238,name:'卡片屋',kind:'card'},{id:'task',x:866,y:242,name:'任務板',kind:'board'}];
let big=null,HB=H,LOWB=LOW,FAST=1;const B2=[];
function bigMap(){
  if(big||!done)return big;big=document.createElement('canvas');big.width=W*Z;big.height=MAXH*Z;big.k=Z;const g=big.getContext('2d'),r=N.rng(77);g.scale(Z,Z);
  X.grass(g,0,120,W,MAXH-120,{seed:77,flower:560});g.drawImage(bg,0,0,W*Z,124*Z,0,0,W,124);
  {const q=g.createLinearGradient(0,118,0,134);void q}
  const VX=[145,405,540,675,800],VY=[275,470,720];
  X.road(g,0,96,W,MAXH-96,q=>{const wave=(y,w)=>{q.lineWidth=w;q.beginPath();for(let x=-10;x<=W+10;x+=10)q.lineTo(x,y+Math.sin(x/21)*2);q.stroke()};wave(107,17);wave(262,22);wave(384,20);q.lineWidth=16;q.lineCap='butt';VX.forEach(x=>{q.beginPath();q.moveTo(x,106);q.quadraticCurveTo(x+5,184,x,262);q.stroke()});VY.forEach(x=>{q.beginPath();q.moveTo(x,262);q.lineTo(x,384);q.stroke()});q.beginPath();q.ellipse(470,322,84,38,0,0,7);q.fill();q.lineWidth=20;SPOT.forEach(s=>{q.beginPath();q.moveTo(s.x,92);q.lineTo(s.x,106);q.stroke()})},{seed:31});
  g.drawImage(bg,0,0,W*Z,96*Z,0,0,W,96);
  /* 花圃 */for(const[x,y,a,b]of[[60,150,26,8],[215,146,30,8],[335,150,30,9],[472,146,26,8],[606,150,28,8],[738,146,26,8],[868,150,28,8],[210,374,20,4],[700,360,22,5]]){X.el(g,'rgba(70,140,60,.45)',x,y+1.4,a+3,b+2);X.el(g,'#6fbf58',x,y,a+1,b+1);const c=(x+y)%5|0;for(let i=0;i<a*b/4;i++){const t=r()*6.28,d=Math.sqrt(r());X.bloom(g,x+Math.cos(t)*a*d,y+Math.sin(t)*b*d,(c+(i%4?0:1+i%2))%5)}}
  /* 廣場花紋 */g.strokeStyle='rgba(160,128,72,.55)';g.lineWidth=1.4;for(const k of[1,.72])  {g.beginPath();g.ellipse(470,322,72*k,31*k,0,0,7);g.stroke()}for(let i=0;i<12;i++){const a=i/12*6.283;g.beginPath();g.moveTo(470+Math.cos(a)*52,322+Math.sin(a)*22);g.lineTo(470+Math.cos(a)*72,322+Math.sin(a)*31);g.stroke()}
  SPOT2.forEach(s=>B2.push({y:s.y-6,x:s.x-46,im:house2(s.kind),top:s.y-80,sh:46}));
  /* 噴水池、長椅、大樹 */
  const w1=R(203,62,60),st=R(222,14,70),fn=N.Sprite(60,54);fn.part(N.oval(30,40,27,11),st,{sh:2});fn.part(N.oval(30,38,22,8),w1,{sh:1,hi:2});fn.part([[27,18],[33,18],[34,38],[26,38]],st,{sh:1});fn.part(N.oval(30,18,11,4.5),st,{sh:1});fn.part(N.oval(30,17,8,3),w1,{sh:0});fn.line([[30,5],[30,16]],w1,5);fn.line([[25,8],[22,16]],w1,5);fn.line([[35,8],[38,16]],w1,5);B2.push({y:334,x:440,im:tex(fn),top:286});
  [[16,330],[150,340],[232,352],[352,356],[600,350],[660,338],[800,346],[900,332],[60,430],[190,438],[330,434],[560,440],[700,432],[850,440]].forEach((q,i)=>B2.push({y:q[1],x:q[0]-28,im:X.tree([0,1,3,2,0,4,1][i%7],i%4===0?1:0),top:q[1]-62,sh:17}));
  [[40,206],[182,200],[280,212],[430,196],[500,206],[566,198],[708,208],[838,200],[912,212],[210,312],[330,308],[590,300],[760,306],[866,320],[120,410],[262,410],[420,412],[520,410],[640,412],[790,410]].forEach((q,i)=>B2.push({y:q[1],x:q[0]-20,im:X.bush(i),top:q[1]-22,sh:14}));
  [[389,266],[386,346],[554,346],[250,286],[700,286],[60,286],[880,286],[110,402],[610,402],[770,402]].forEach(q=>B2.push({y:q[1],x:q[0]-11,im:X.lamp(),top:q[1]-47,sh:7}));
  [[24,232],[256,196],[640,204],[930,250],[300,330],[840,410]].forEach((q,i)=>B2.push({y:q[1],x:q[0]-15,im:X.rock(i%2),top:q[1]-20,sh:12}));
  B2.forEach(b=>{if(b.sh)X.shadow(g,b.x+X.W(b.im)/2,b.y-1,b.sh,b.sh>40?8:b.sh*.3)});
  const bn=N.Sprite(34,20);bn.part([[2,2],[32,2],[32,8],[2,8]],R(26,46,52),{sh:1});bn.part([[1,10],[33,10],[33,14],[1,14]],R(26,46,58),{sh:1});for(const x of[5,26])bn.part([[x,14],[x+3,14],[x+3,19],[x,19]],R(222,14,40),{sh:0});const BN=tex(bn);[[392,330],[548,330],[120,372],[760,372]].forEach(q=>B2.push({y:q[1]-2,x:q[0]-17,im:BN,top:q[1]-20}));
  return big;
}
const tall=()=>HB>H,toL=y=>tall()?Math.round(92+(Math.max(92,Math.min(LOW,y))-92)*(LOWB-92)/(LOW-92)):y,toN=y=>tall()?Math.round(92+(y-92)*(LOW-92)/(LOWB-92)):y;

/* ---- 角色 ---- */
const FR=[0,1,2],dolls=l=>{const d=N.lookDNA(l);return [0,1,2,3,4].map(i=>tex(N.doll(d,i)))},petsOf=(p,st)=>{const d=N.petLookDNA({...p.look,kind:p.kind});return FR.map(i=>tex(N.pet(d,st,i)))};
const actor=o=>({x:250,y:112,tx:null,ty:null,wait:rnd(5,40),dir:1,speed:1.6,pet:null,ps:1,px:0,py:0,pdir:1,blink:Math.floor(rnd(0,30)),emo:0,...o});
const bubs=new Set(),tags=new Map();let myName='';
/* 腳下的人物名稱：用網頁文字，跟著人走 */
function nameTags(all,k){const on=new Set(all);tags.forEach((e,a)=>{if(!on.has(a)||solo){e.remove();tags.delete(a)}});if(solo)return;all.forEach(a=>{const n=a===me?myName:a.name;if(!n)return;let e=tags.get(a);if(!e){e=document.createElement('span');e.className='g-tag'+(a===me?' mine':'');cv.parentNode.append(e);tags.set(a,e)}if(e.textContent!==n)e.textContent=n;const x=(a.x-cam)*k;e.hidden=x<-60||x>view*k+60;e.style.transform=`translate(${x}px,${Math.min((a.y+3)*k+cv.offsetTop,cv.parentNode.clientHeight-23)}px) translateX(-50%)`;e.style.zIndex=1})}
/* 村長：守在路燈旁邊。手機在廣場左上角，電腦在農場和陀螺場中間 */
/* 萊姆店長：在廣場慢慢走，走到哪裡都可以點他聊天 */
let lime=null;const limeGo=()=>{const l=tall()?[[506,268],[534,266],[544,274],[514,280]]:[[430,112],[520,108],[600,114]];if(!lime.on||lime.on!==(tall()?2:1)){lime.on=tall()?2:1;lime.x=l[0][0];lime.y=l[0][1];lime.tx=null}step(lime);if(lime.tx===null&&beat&&--lime.wait<-40){const p=l[Math.floor(Math.random()*l.length)];lime.tx=p[0];lime.ty=p[1];lime.wait=rnd(30,90)}};
let npc=null;const npcAt=()=>{if(npc){npc.x=tall()?404:262;npc.y=tall()?268:99}};
let Q=Z,cv,g,view=214,cam=0,t=0,me=null,crew=new Map(),solo=false,bubble=0,signs=[],onGo=()=>{};
const snap=v=>Math.round(v*Q)/Q,camTo=()=>Math.max(0,Math.min(W-view,snap((me?me.x:300)-view/2)));
function size(){
  const w=cv.parentNode.clientWidth||390,box=cv.parentNode.clientHeight,T=document.body.classList.contains('g-home'),old=HB,ys=T?[...crew.values(),...(me?[me]:[])].map(a=>[a,toN(a.y)]):[];let s=Math.max(w>1700?3:2,Math.ceil(w/W));if(T){s=Math.max(2,Math.ceil(box/MAXH*2)/2,w/W);HB=Math.min(MAXH,Math.ceil(box/s));LOWB=HB-14;bigMap()}else if(tall()){const l=[...crew.values(),...(me?[me]:[])].map(a=>[a,toN(a.y)]);HB=H;LOWB=LOW;l.forEach(([a,y])=>{a.y=y;a.py=y+2;a.tx=null})}
  if(T&&HB!==old)ys.forEach(([a,y])=>{a.y=toL(y);a.py=a.y+2;a.tx=null});
  cv.parentNode.style.setProperty('--s',s);view=Math.min(W,Math.ceil(w/s));Q=Math.max(Z,Math.min(6,s*Math.min((navigator.hardwareConcurrency||8)<=4?1.6:2.5,window.devicePixelRatio||1)));cv.width=Math.round(view*Q);cv.height=Math.round(HB*Q);cv.style.width=view*s+'px';cv.style.height=HB*s+'px';cv.dataset.s=s;cam=camTo();draw();
}
function step(a){
  if(a.tx!==null){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy),v=a.speed*FAST;if(d<=v){a.x=a.tx;a.y=a.ty;a.tx=null;a.wait=rnd(12,60);if(a.then){const k=a.then;a.then=null;k()}}else{a.x+=dx/d*v;a.y+=dy/d*v;if(Math.abs(dx)>1)a.dir=dx>0?1:-1}}
  else if(a.roam&&--a.wait<0){a.tx=Math.max(24,Math.min(W-24,a.x+rnd(-110,110)));a.ty=rnd(TOP+8,LOWB);if(Math.random()<.35)a.emo=14}
  if(a.pet){const gx=a.x-a.dir*30,gy=a.y+2,dx=gx-a.px,dy=gy-a.py,d=Math.hypot(dx,dy);a.pm=d>4;if(d>4){const v=Math.min(d,a.speed*FAST*(d>40?1.7:1.05));a.px+=dx/d*v;a.py+=dy/d*v;if(Math.abs(dx)>1)a.pdir=dx>0?1:-1}}
  if(a.emo&&beat)a.emo--;
}
const shadow=(x,y,w)=>X.shadow(g,snap(x)-cam,snap(y)+.5,w,w*.3,.26);
function sprite(img,an,x,y,dir,hop){x=snap(x)-cam;y=snap(y)-hop;if(dir<0){g.save();g.translate(x,0);g.scale(-1,1);di(g,img,-an[0],y-an[1]);g.restore()}else di(g,img,x-an[0],y-an[1])}
/* 打招呼的對話泡泡 */
function balloon(a){PN_EMO.draw(g,Math.round(a.x)-cam+6,Math.round(a.y)-90+(a.say>76?a.say-76:0),a.word)}
function draw(){
  if(!g)return;g.setTransform(Q,0,0,Q,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';if(done)di(g,tall()?big:bg,-cam,0);else{X.sky(g,view,76);g.fillStyle='#86d168';g.fillRect(0,70,view,HB)}
  // 工坊煙囪冒煙
  for(let i=0;i<3;i++){const p=(t/2+i*9)%27,x=830-46+69-cam+Math.round(Math.sin(p/4)*2);g.fillStyle='rgba(255,255,255,'+(.8-p/36)+')';g.fillRect(x-1,Math.round(20-p*.7),3+Math.floor(p/9),3+Math.floor(p/9))}
  const all=(solo?[]:[...crew.values()]).concat(me?[me]:[]),q=[];
  for(const a of all){q.push([a.y,()=>{const mv=a.tx!==null||a.go;shadow(a.x,a.y,11);const n=(t+a.blink)%34===0&&!mv?2:mv?[3,0,4,0][Math.floor(t/2)%4]:Math.floor((t+a.blink)/7)%2;sprite(a.fr[n]||a.fr[0],DOLL,a.x,a.y,a.dir,mv&&t%4<2?1:0);
      if(a===me&&!solo){const x=Math.round(a.x)-cam,y=Math.round(a.y)-62-(Math.floor(t/5)%2);g.fillStyle='#1d2b4f';g.fillRect(x-4,y-1,9,3);g.fillRect(x-3,y+2,7,1);g.fillRect(x-2,y+3,5,1);g.fillRect(x-1,y+4,3,1);g.fillStyle='#ffd768';g.fillRect(x-3,y,7,1);g.fillRect(x-2,y+1,5,1);g.fillRect(x-1,y+2,3,1);g.fillRect(x,y+3,1,1)}
      if(a.live){const x=Math.round(a.x)-cam,y=Math.round(a.y)-63;g.fillStyle='#1d2b4f';g.fillRect(x-3,y,7,7);g.fillStyle='#3ddc6f';g.fillRect(x-2,y+1,5,5);g.fillStyle='#c4ffd6';g.fillRect(x-1,y+2,2,2)}
      if(a.say>0){if(beat)a.say--;balloon(a)}
      if(a.emo&&a!==me){const x=Math.round(a.x)+13-cam,y=Math.round(a.y)-58-Math.floor((14-a.emo)/3);g.fillStyle='#e2456d';g.fillRect(x,y,2,2);g.fillRect(x+3,y,2,2);g.fillRect(x,y+1,5,2);g.fillRect(x+1,y+3,3,1);g.fillRect(x+2,y+4,1,1)}}]);
    if(a.pet)q.push([a.py,()=>{shadow(a.px,a.py,a.ps===2?13:a.ps?11:9);sprite(a.pet[a.pm?Math.floor(t/2)%2:Math.floor((t+a.blink)/8)%2],PET,a.px,a.py,a.pdir,a.pm&&t%4<2?2:0);
      if(a===me&&bubble)for(let i=0;i<13;i++){const x=Math.round(a.px)-18+(i*17+t*2)%38-cam,y=Math.round(a.py)-(i*11+t*3)%40,k=i%3?3:5;g.fillStyle='#bfe9fb';g.fillRect(x+1,y,k-2,k);g.fillRect(x,y+1,k,k-2);g.fillStyle='#fff';g.fillRect(x+1,y+1,1,1)}}])}
  if(npc&&!solo)q.push([npc.y,()=>{npcAt();const x=Math.round(npc.x)-cam;if(x<-30||x>view+30)return;shadow(npc.x,npc.y,11);sprite(npc.fr[(t+9)%40===0?2:Math.floor(t/9)%2]||npc.fr[0],DOLL,npc.x,npc.y,me&&me.x<npc.x-6?-1:1,0);if(npc.mark){const y=Math.round(npc.y)-76-(Math.floor(t/6)%2);g.fillStyle='#1d2b4f';g.fillRect(x-3,y-1,7,13);g.fillStyle=npc.mark>1?'#7dff9a':'#ffd04a';g.fillRect(x-2,y,5,7);g.fillRect(x-2,y+8,5,3)}}]);
  if(lime&&!solo&&lime.x-cam>-30&&lime.x-cam<view+30)q.push([lime.y,()=>{const mv=lime.tx!==null;shadow(lime.x,lime.y,15);sprite(lime.fr[(t+5)%46===0?2:Math.floor(t/(mv?2:8))%2],[26,46],lime.x,lime.y,lime.dir,mv&&t%4<2?1.5:0)}]);
  if(tall())B2.forEach(b=>{if(b.x-cam>view||b.x+X.W(b.im)<cam||b.top>HB)return;q.push([b.y,()=>di(g,b.im,b.x-cam,b.top)])});
  q.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]());
  const k=+cv.dataset.s||2;npcAt();nameTags(all.concat(npc||[],lime||[]),k);bubs.forEach(a=>{const b=a.talk;if(!b||performance.now()>b.until||solo||a!==me&&![...crew.values()].includes(a)){if(b)b.el.remove();a.talk=null;bubs.delete(a)}});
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
  let id='';if(me&&tall()&&!solo){let best=34;SPOT.concat(SPOT2).forEach(s=>{const d=Math.hypot((s.x-me.x)*.8,(s.y||100)-me.y);if(d<best){best=d;id=s.id}});if(npc&&Math.hypot((npc.x-me.x)*.8,npc.y-me.y)<Math.min(best,30))id='story';if(lime&&Math.hypot((lime.x-me.x)*.8,lime.y-me.y)<Math.min(best,24)&&id!=='story')id='lime'}
  if(id!==nearId){nearId=id;onNear(id,id==='lime'?lime.name:id==='story'?npc.name:(SPOT.concat(SPOT2).find(s=>s.id===id)||{}).name||'')}}
/* 搖桿：dx、dy 是 -1～1 */
/* 第二排建築擋路：撞到就沿著牆滑過去，不會走進房子裡看不見 */
const wall=(x,y)=>tall()&&SPOT2.find(s=>Math.abs(x-s.x)<44&&y>s.y-44&&y<s.y+1);
function walk(dx,dy){const x=Math.max(20,Math.min(W-20,me.x+dx)),y=Math.max(TOP+8,Math.min(LOWB,me.y+dy));if(!wall(x,y)||wall(me.x,me.y)){me.x=x;me.y=y}else if(!wall(x,me.y))me.x=x;else if(!wall(me.x,y))me.y=y}
let joy=null,beat=true,subT=0;
function tick(){
  if(document.hidden||document.body.classList.contains('g-xm')||document.body.classList.contains('g-pond')||document.body.classList.contains('g-panel'))return;
  if(tall()){FAST=.4;beat=++subT%3===0}else{FAST=1;beat=true;if(++subT%3)return}
  if(beat){t++;if(bubble&&bubble<999)bubble--}
  if(joy&&me&&!solo){const k=2.6;me.tx=null;me.then=null;walk(joy[0]*k,joy[1]*k);if(Math.abs(joy[0])>.15)me.dir=joy[0]>0?1:-1;me.go=true}else if(me)me.go=false;
  if(me)step(me);if(!solo){crew.forEach(step);if(lime)limeGo()}
  const c=camTo();cam=Math.abs(c-cam)<.6?c:snap(cam+(c-cam)/5);draw();
}
/* 圖集讀好才畫底圖，之前先放天空和草地 */
X.ready(()=>{paintBg();done=true;if(cv)size()});
window.ISLAND={
  mount(canvas,go){
    cv=canvas;g=cv.getContext('2d');onGo=go;
    signs=SPOT.concat(SPOT2).map(s=>{const b=document.createElement('button');b.type='button';b.className='av-sign';b.textContent=s.name;b.dataset.x=s.x;b.dataset.y=s.y||'';b.dataset.go=s.id;b.hidden=true;b.onclick=()=>{if(me&&!still&&!solo){me.tx=s.x+(me.x<s.x?-12:12);me.ty=tall()?(s.y||98)+8:112;me.speed=9}onGo(s.id)};cv.parentNode.append(b);return b});
    cv.addEventListener('click',e=>{if(!me||solo)return;const r=cv.getBoundingClientRect(),s=+cv.dataset.s,x=(e.clientX-r.left)/s+cam,y=(e.clientY-r.top)/s;if(lime&&Math.abs(x-lime.x)<20&&y<lime.y+4&&y>lime.y-46)return onGo('lime');if(npc&&Math.abs(x-npc.x)<18&&y<npc.y+4&&y>npc.y-78){me.tx=npc.x+26;me.ty=npc.y+4;me.speed=9;return onGo('story')}me.speed=7;me.tx=Math.max(20,Math.min(W-20,x));me.ty=Math.max(TOP+8,Math.min(LOWB,y));{const w=wall(me.tx,me.ty);if(w)me.ty=w.y+8}if(still){me.x=me.tx;me.y=me.ty;me.px=me.x-30;me.py=me.y+2;me.tx=null;cam=camTo();draw()}});
    size();addEventListener('resize',size);if(!still)setInterval(tick,30);
  },
  /* 自己：fr 三張角色圖，pet 三張寵物圖，ps 寵物大小 */
  me(fr,pet,ps){if(!fr){me=null}else{if(!me){me=actor({speed:3,x:Math.round(tall()?rnd(430,510):rnd(200,400)),y:tall()?Math.min(LOWB,300):Math.round(rnd(100,128))});me.px=me.x+48;me.py=me.y;me.pdir=-1}me.fr=fr;me.pet=pet;me.ps=ps}draw()},
  lime(fr,name){lime={fr,name,x:0,y:0,tx:null,ty:null,wait:20,dir:1,speed:.9};limeGo();if(g&&still)draw()},
  npc(fr,name,mark){if(fr)npc={fr,name,x:0,y:0};if(npc)npc.mark=mark;npcAt();if(g&&still)draw()},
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
