/* 頑夜 TOY｜共用景物庫 v28.12.97：草地、石板路、樹、花叢、雲、山。村子、魚池、野外共用。全部原創。
 * 畫布實際是 2 倍解析度，呼叫端先 g.scale(2,2)，座標照原本的寫。 */
(function(){
'use strict';
const N=window.PX;if(!N)return;const K=N.K||1,R=(h,s,l)=>N.ramp(h,s,l),memo=new Map();
/* 圖集：建築、樹、雲已經先畫好存成一張圖，手機不用現場算。圖讀不到時才改用程式畫 */
const ATLAS=window.SCN_ATLAS||{};let sheet=null,over=!window.SCN_ATLAS;const wait=[],ready=f=>over?f():wait.push(f),fin=()=>{over=true;wait.splice(0).forEach(f=>{try{f()}catch(e){console.error(e)}})};
if(!over){const im=new Image();im.onload=()=>{sheet=im;fin()};im.onerror=fin;im.src='./assets/scenery-281298.webp'}
const cut=k=>{const a=sheet&&ATLAS[k];if(!a)return null;const c=document.createElement('canvas');c.width=a[2];c.height=a[3];c.k=K;c.getContext('2d').drawImage(sheet,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);return c};
const keep=(k,f)=>{let v=memo.get(k);if(!v){v=cut(k)||f();memo.set(k,v)}return v};
const tex=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.k=s.k||1;s.canvas?c.getContext('2d').drawImage(s.canvas(),0,0):c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
const W=im=>im.width/(im.k||1),H=im=>im.height/(im.k||1),di=(g,im,x,y,z=1)=>g.drawImage(im,x,y,W(im)*z,H(im)*z);
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w*K;c.height=h*K;c.k=K;const g=c.getContext('2d',{willReadFrequently:false});g.scale(K,K);return[c,g]};
const el=(g,f,x,y,a,b)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()},grad=(g,y0,y1,l)=>{const q=g.createLinearGradient(0,y0,0,y1);l.forEach(([p,c])=>q.addColorStop(p,c));return q};
const shadow=(g,x,y,a,b=a*.28,o=.2)=>el(g,`rgba(30,60,40,${o})`,x,y,a,b);

/* 天空、雲、遠山 */
function sky(g,w,h,top='#7cc8f2',mid='#bfe8fb',low='#eefaf4'){g.fillStyle=grad(g,0,h,[[0,top],[.6,mid],[1,low]]);g.fillRect(0,0,w,h)}
const cloud=(v=0,c=[205,50,97])=>keep('cl'+v+c,()=>{const s=N.Sprite(64,32),r=R(...c),l=[[[20,20,12,8],[33,14,13,11],[46,19,12,9],[32,23,24,5]],[[16,21,10,7],[28,17,11,9],[40,20,13,8],[52,23,8,5],[30,24,22,5]],[[24,19,14,9],[40,20,12,8],[32,24,20,5]]][v%3];l.forEach(o=>s.part(N.oval(...o),r,{line:0,hi:2,sh:1}));return tex(s)});
function hills(g,w,y,amp,c0,c1,seed=1,step=46){const r=N.rng(seed);g.fillStyle=grad(g,y-amp,y+amp*1.4,[[0,c0],[1,c1]]);g.beginPath();g.moveTo(-10,y+200);g.lineTo(-10,y);for(let x=-10;x<w+step;x+=step){const h=y-amp*(.35+r()*.65);g.quadraticCurveTo(x+step/2,h-amp*.3,x+step,y-amp*.12*r())}g.lineTo(w+step,y+200);g.fill()}
function peaks(g,w,y,amp,c0,c1,snow,seed=3){const r=N.rng(seed);for(let x=-20;x<w+40;x+=52+r()*20){const h=amp*(.6+r()*.5),a=34+r()*16;g.fillStyle=grad(g,y-h,y,[[0,c0],[1,c1]]);g.beginPath();g.moveTo(x-a,y);g.lineTo(x,y-h);g.lineTo(x+a,y);g.fill();g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(x-a,y);g.lineTo(x,y-h);g.lineTo(x-a*.15,y);g.fill();if(snow){g.fillStyle=snow;g.beginPath();g.moveTo(x-a*.28,y-h*.72);g.lineTo(x,y-h);g.lineTo(x+a*.28,y-h*.72);g.lineTo(x+a*.1,y-h*.64);g.lineTo(x,y-h*.74);g.lineTo(x-a*.12,y-h*.62);g.fill()}}}

/* 草地：大片深淺、草叢、小花 */
function grass(g,x0,y0,w,h,o={}){
  const r=N.rng(o.seed||7),c=o.c||['#9be07a','#86d168','#74c25a','#5fae4c','#b9ee97'];g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.fillStyle=c[1];g.fillRect(x0,y0,w,h);
  for(let i=0;i<w*h/1500;i++){g.globalAlpha=.32;el(g,i%2?c[0]:c[2],x0+r()*w,y0+r()*h,14+r()*26,6+r()*9)}g.globalAlpha=1;
  for(let i=0;i<w*h/95;i++){const x=x0+r()*w,y=y0+r()*h,d=r();g.fillStyle=d<.4?c[3]:d<.72?c[2]:c[4];if(d<.3){g.fillRect(x,y,.5,2);g.fillRect(x+1,y-1,.5,3);g.fillRect(x+2,y,.5,2)}else if(d<.8){g.fillRect(x,y,.5,1.5);g.fillRect(x+1,y-.5,.5,2)}else g.fillRect(x,y,1.5,.5)}
  if(o.flower!==0)for(let i=0;i<w*h/(o.flower||900);i++){const x=x0+r()*w,y=y0+r()*h;bloom(g,x,y,i%5)}
  g.restore()}
const FC=['#ffffff','#ffd95e','#ff9fc0','#b8a2ff','#8fd6ff'];
function bloom(g,x,y,k){x=Math.round(x*2)/2;y=Math.round(y*2)/2;g.fillStyle='rgba(50,110,50,.5)';g.fillRect(x-.5,y+1.5,2,1);g.fillStyle=FC[k%5];g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3);g.fillStyle=k%5===1?'#f08a3c':'#ffc93c';g.fillRect(x,y,1,1)}

/* 石板路：draw(g) 用粗線畫出路的形狀，這裡鋪邊和石頭 */
function road(g,x0,y0,w,h,draw,o={}){
  const [m,q]=canvas(w,h),r=N.rng(o.seed||11),c=o.c||['#ecd9a8','#d9c08a','#f7ebc8','#b99f6c','#c9ae7a'];q.translate(-x0,-y0);q.strokeStyle=q.fillStyle='#000';q.lineCap=q.lineJoin='round';draw(q);q.globalCompositeOperation='source-atop';
  const tile=keep('st'+c.join(),()=>{const[t,u]=canvas(120,66);u.fillStyle=c[0];u.fillRect(0,0,120,66);for(let n=0;n<12;n++)for(let i=0;i<12;i++){const a=4.4+r()*.7,b=2.4+r()*.4,X0=i*10+(n%2)*5+r()*1.4,Y0=n*5.5+r(),d=r()<.3;for(const ox of[0,-120])for(const oy of[0,-66]){const X=X0+ox,Y=Y0+oy;if(X<-6||Y<-4)continue;u.globalAlpha=.75;el(u,c[4],X,Y+.6,a,b);el(u,d?c[1]:c[0],X,Y,a,b);u.globalAlpha=.6;el(u,c[2],X-1,Y-.8,a*.5,b*.4)}u.globalAlpha=1}return t});
  for(let y=y0;y<y0+h;y+=66)for(let x=x0;x<x0+w;x+=120)q.drawImage(tile,x,y,120,66);
  const [e,p]=canvas(w,h);p.drawImage(m,0,0,w,h);p.globalCompositeOperation='source-in';p.fillStyle=c[3];p.fillRect(0,0,w,h);
  g.globalAlpha=.55;g.drawImage(e,x0,y0+2,w,h);g.globalAlpha=.9;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>g.drawImage(e,x0+a,y0+b,w,h));g.globalAlpha=1;g.drawImage(m,x0,y0,w,h)}

/* 樹、灌木、花叢、圍籬、路燈、石頭 */
const LEAF=[[112,48,50],[96,52,54],[140,40,46],[334,66,76],[36,84,58],[165,36,40]];
const tree=(v=0,fruit=0,z=0)=>keep('tr'+v+fruit+z,()=>{const s=N.Sprite(56,66),q=LEAF[v],bk=R(24,42,38),lo=R(q[0]+10,q[1],q[2]-11),a=R(...q),hi=R(q[0]-12,q[1]+6,q[2]+9),r=N.rng(v*9+fruit+3);
  s.part(N.spline([[24,38],[32,38],[33,54],[38,62,1],[28,60],[19,62,1],[23,54]]),bk,{sh:2});s.line([[28,46],[27,56]],bk,1);
  [[14,34,11,9],[42,34,11,9],[28,38,14,8],[28,20,18,16]].forEach(o=>s.part(N.oval(...o),lo,{sh:2}));[[17,27,11,10],[39,27,11,10],[28,32,12,9]].forEach(o=>s.part(N.oval(...o),a,{sh:2,line:0,hi:1}));[[22,16,11,10],[35,17,10,9],[28,24,11,8]].forEach(o=>s.part(N.oval(...o),hi,{sh:1,line:0,hi:2}));
  for(let i=0;i<46;i++){const t=r()*6.3,d=r()*.88,x=28+Math.cos(t)*20*d,y=23+Math.sin(t)*16*d;s.stamp(Math.round(x),Math.round(y),['l'],{l:[i%3?lo:hi,i%3?2.4:4.6]})}
  if(fruit)[[15,24],[25,14],[38,20],[32,31],[20,34],[43,32]].forEach(p=>{s.part(N.oval(p[0],p[1],2.6,2.6),R(356,76,56),{sh:1,hi:2})});return tex(s)});
const pine=(snow=0)=>keep('pn'+snow,()=>{const s=N.Sprite(44,64),g=R(158,38,40),w=R(210,40,95);s.part([[19,50],[25,50],[26,62],[18,62]],R(24,42,36));[[44,56,18],[32,44,15],[20,32,12],[8,20,8]].forEach(([t,b,a],i)=>{s.part(N.spline([[22,t-6,1],[22+a*.6,b-7],[22+a,b,1],[22+a*.4,b-2],[22,b+2],[22-a*.4,b-2],[22-a,b,1],[22-a*.6,b-7]]),g,{sh:3});if(snow)s.part(N.spline([[22,t-6,1],[22+a*.5,b-9],[22+a*.4,b-6],[22,b-9],[22-a*.4,b-6],[22-a*.5,b-9]]),w,{sh:1,line:0})});return tex(s)});
const bush=(n=0)=>{const v=n%12;return keep('bs'+v,()=>{const s=N.Sprite(40,24),a=R(...LEAF[v%3]),h=R(LEAF[v%3][0]-10,54,60);[[10,15,8,7],[30,15,8,7],[20,12,11,10]].forEach(o=>s.part(N.oval(...o),a,{sh:2}));[[17,9,6,5],[27,12,5,4],[10,13,4,3.4]].forEach(o=>s.part(N.oval(...o),h,{sh:1,line:0,hi:2}));[[8,12],[15,15],[24,7],[31,13],[20,17]].forEach((p,i)=>s.stamp(p[0],p[1],['.p.','pyp','.p.'],{p:[R([340,48,0,268][(i+v)%4],(i+v)%4===2?0:80,(i+v)%4===2?98:80),4],y:[R(44,90,62),4]}));return tex(s)})};
const fence=()=>keep('fn',()=>{const s=N.Sprite(30,20),w=R(36,30,92);s.part([[0,7],[30,7],[30,10],[0,10]],w,{sh:1});s.part([[0,13],[30,13],[30,16],[0,16]],w,{sh:1});[3,13,23].forEach(x=>s.part([[x,4],[x+2.5,1],[x+5,4],[x+5,19],[x,19]],w,{sh:1}));return tex(s)});
const lamp=()=>keep('lp',()=>{const s=N.Sprite(22,48),m=R(228,18,34),y=R(46,96,70);s.part([[9.6,16],[12.4,16],[12.8,44],[9.2,44]],m,{sh:1});s.part([[6,43],[16,43],[18,47],[4,47]],m,{sh:1});s.part([[6,6],[16,6],[14.6,16],[7.4,16]],y,{sh:0,hi:3});s.part([[4,6],[11,1],[18,6]],m,{sh:1});s.line([[11,6],[11,15]],m,2);return tex(s)});
const rock=(v=0,c=[222,12,64])=>keep('rk'+v+c,()=>{const s=N.Sprite(30,22);s.part(N.spline(v?[[4,18],[6,9],[13,5],[22,7],[27,15],[24,20],[8,20]]:[[3,18],[8,8],[17,4],[25,11],[27,19],[14,21]]),R(...c),{sh:3,hi:2});s.line([[13,8],[11,14],[14,17]],R(...c),1.6);return tex(s)});
const mush=(h=4)=>keep('ms'+h,()=>{const s=N.Sprite(40,40),c=R(h,72,56);s.part(N.spline([[15,20],[25,20],[27,34],[20,37],[13,34]]),R(40,40,90),{sh:2});s.part(N.spline([[2,22],[8,9],[20,3],[32,9],[38,22],[29,25],[20,22],[11,25]]),c,{sh:3,hi:2,tag:'c'});[[12,14,3.4],[23,9,3.8],[31,18,2.8],[20,18,2.2]].forEach(o=>s.paint(N.oval(o[0],o[1],o[2],o[2]*.8),R(40,30,96),'c'));return tex(s)});
const crystal=(h=192)=>keep('cr'+h,()=>{const s=N.Sprite(36,44),a=R(h,72,66),b=R(h+36,60,60);s.part([[6,20],[11,13],[15,20],[14,42],[7,42]],b,{sh:2});s.part([[22,18],[27,10],[32,19],[30,42],[22,42]],b,{sh:2});s.part([[11,14],[18,2],[25,14],[24,42],[12,42]],a,{sh:3,hi:3});s.line([[18,4],[18,40]],a,4.8);s.line([[13,15],[14,38]],a,4.4);return tex(s)});
const hut=(h=8)=>keep('hu'+h,()=>{const s=N.Sprite(30,28),w=R(40,46,88),r=R(h,56,58);s.part([[6,13],[24,13],[24,26],[6,26]],w,{sh:1});s.part(N.spline([[1,15,1],[8,3,1],[22,3,1],[29,15,1]]),r,{sh:2});s.part([[12.6,18],[17.4,18],[17.4,26],[12.6,26]],R(24,44,40),{sh:0});[[8,17],[19.6,17]].forEach(p=>s.part([[p[0],p[1]],[p[0]+3,p[1]],[p[0]+3,p[1]+3.4],[p[0],p[1]+3.4]],R(198,60,80),{sh:0}));return tex(s)});
window.SCN={memo,ready,K,tex,di,W,H,canvas,el,grad,shadow,sky,cloud,hills,peaks,grass,bloom,road,tree,pine,bush,fence,lamp,rock,mush,crystal,hut,keep};
})();
