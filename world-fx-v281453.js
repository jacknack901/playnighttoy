/* 頑夜 TOY｜遊戲世界的人物動作和技能特效 v28.14.53。全部用畫布即時畫，沒有圖檔，圖形都是原創。
 * WD_FX.hero 畫人（走、跳、爬、出招都有連續動作）；WD_FX.make 產生一個特效，WD_FX.draw 每一格畫它。 */
(function(){
'use strict';
const PI=Math.PI,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lp=(a,b,u)=>a+(b-a)*u,out=u=>1-Math.pow(1-cl(u),3),io=u=>{u=cl(u);return u*u*(3-2*u)};
/* ---- 光點：先畫好一張，之後只貼圖，手機才不會慢 ---- */
const GL=new Map(),glow=c=>{if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];let k=GL.get(c);if(!k){k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.22,c);q.addColorStop(.55,c+'66');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(0,0,64,64);if(GL.size>40)GL.clear();GL.set(c,k)}return k};
const dot=(g,c,x,y,r,a=1)=>{if(r<=0||a<=0)return;g.globalAlpha=Math.min(1,a);g.drawImage(glow(c),x-r,y-r,r*2,r*2)};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#ffd04a';
/* 一道月牙：f 是方向，a0→a1 掃過去，u 0→1 */
function cres(g,x,y,r,a0,a1,u,c,w=.34,sq=.8){const e=out(u*1.35),b=lp(a0,a1,e),a=lp(a0,a1,out(Math.max(0,u*1.5-.5))),al=1-Math.pow(cl(u),2.4);if(Math.abs(b-a)<.02||al<=0)return;g.save();g.translate(x,y);g.scale(1,sq);const n=22,P=(k,z)=>{g.beginPath();for(let i=0;i<=n;i++){const q=lp(a,b,i/n);g.lineTo(Math.cos(q)*r*k,Math.sin(q)*r*k)}for(let i=n;i>=0;i--){const v=i/n,q=lp(a,b,v),t=r*k*(1-w*z*Math.sin(PI*Math.pow(v,.75)));g.lineTo(Math.cos(q)*t,Math.sin(q)*t)}g.closePath()};
  g.globalAlpha=al*.4;g.fillStyle=c;P(1.12,1.5);g.fill();g.globalAlpha=al*.9;P(1,1);g.fill();g.globalAlpha=al;g.fillStyle='#fff';P(.985,.45);g.fill();g.restore()}
const star=(g,x,y,r,n,rot,k=.36)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*PI/n,q=i%2?r*k:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()};
/* 魔法陣：貼在地上，會轉 */
function circle(g,x,y,r,t,c,a){g.save();g.translate(x,y);g.scale(1,.3);g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=3;for(const k of[1,.8]){g.beginPath();g.arc(0,0,r*k,0,7);g.stroke()}g.rotate(t*1.6);g.lineWidth=2.4;for(let j=0;j<2;j++){g.beginPath();for(let i=0;i<4;i++){const q=i*PI*2/3+j*PI/3;g.lineTo(Math.cos(q)*r*.8,Math.sin(q)*r*.8)}g.stroke()}g.fillStyle='#fff';for(let i=0;i<8;i++){const q=i*PI/4;g.fillRect(Math.cos(q)*r*.9-2,Math.sin(q)*r*.9-2,4,4)}g.restore()}
/* 光柱 */
function pillar(g,x,y,w,h,u,c,al=1){const k=out(u*3)*(1-Math.pow(cl(u),4)),W=w*k;if(W<=.5)return;const q=g.createLinearGradient(x-W,0,x+W,0);q.addColorStop(0,c+'00');q.addColorStop(.3,c);q.addColorStop(.5,'#ffffff');q.addColorStop(.7,c);q.addColorStop(1,c+'00');g.globalAlpha=.92*al*(1-Math.pow(cl(u),3));g.fillStyle=q;g.fillRect(x-W,y-h,W*2,h);g.save();g.translate(x,y);g.scale(1,.28);dot(g,c,0,0,w*2.2*k,.9*al);g.restore()}
/* 爆炸：亮光、火球、環、火星 */
function boom(g,f,x,y,r,u,c,c2='#ffd98a'){if(u<0||u>1)return;const e=out(u);dot(g,c2,x,y,r*(.7+e*.9),(1-u)*1.1);dot(g,c,x,y,r*(.5+e*1.3),(1-u)*.9);g.globalAlpha=(1-u);g.strokeStyle='#fff';g.lineWidth=3.2*(1-u)+.4;g.beginPath();g.ellipse(x,y,r*e*1.25,r*e*1.05,0,0,7);g.stroke();for(let i=0;i<10;i++){const a=i*.63+f.sd,d=r*(.4+e*(1.1+(i%3)*.3));dot(g,i%2?c2:c,x+Math.cos(a)*d,y+Math.sin(a)*d*.8+u*u*16,(1-u)*5.4,1)}}
function sword(g,x,y,k,c){g.save();g.translate(x,y);g.scale(k,k);const q=g.createLinearGradient(-6,0,6,0);q.addColorStop(0,'#fff');q.addColorStop(.5,c);q.addColorStop(1,'#fff');g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.lineTo(-6,-12);g.lineTo(-5,-54);g.lineTo(5,-54);g.lineTo(6,-12);g.fill();g.fillStyle='#ffe48a';g.fillRect(-12,-58,24,5);g.fillRect(-2.4,-70,4.8,13);g.fillStyle='#ffffff';g.fillRect(-.7,-52,1.4,46);g.restore()}
function arrow(g,x,y,a,l,c,al=1){g.save();g.translate(x,y);g.rotate(a);const q=g.createLinearGradient(-l,0,0,0);q.addColorStop(0,c+'00');q.addColorStop(1,'#ffffff');g.globalAlpha=al;g.fillStyle=q;g.fillRect(-l,-1.5,l,3);g.fillStyle=c;g.beginPath();g.moveTo(7,0);g.lineTo(-4,-4.4);g.lineTo(-1,0);g.lineTo(-4,4.4);g.fill();g.restore();dot(g,c,x,y,8,al*.8)}
function slash(g,x,y,a,l,u,c){const e=out(u*2),al=1-Math.pow(cl(u),2);g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=al;const w=5.5*(1-u);g.fillStyle=c;g.beginPath();g.moveTo(-l*e,0);g.quadraticCurveTo(0,-w*1.7,l*e,0);g.quadraticCurveTo(0,w*1.7,-l*e,0);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(-l*e*.9,0);g.quadraticCurveTo(0,-w*.8,l*e*.9,0);g.quadraticCurveTo(0,w*.8,-l*e*.9,0);g.fill();g.restore()}
/* 暗影：中間深、邊緣淡掉 */
const dark=(g,x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const q=g.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,'rgba(24,10,56,.85)');q.addColorStop(.6,'rgba(24,10,56,.55)');q.addColorStop(1,'rgba(24,10,56,0)');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.arc(0,0,rx,0,7);g.fill();g.restore()};
/* ---- 特效：每種 [秒數, 畫法(g,f,u)]，f={x,y 中心,f 方向,c 顏色,tx 目標,w 範圍,sd 亂數} ---- */
const K={
  cut:[.26,(g,f,u)=>cres(g,f.x+f.f*8,f.y-26,f.r||50,f.f>0?-1.9:PI+1.9,f.f>0?1.25:PI-1.25,u,f.c)],
  cutup:[.24,(g,f,u)=>cres(g,f.x+f.f*8,f.y-25,f.r||48,f.f>0?1.3:PI-1.3,f.f>0?-1.7:PI+1.7,u,f.c)],
  stab:[.2,(g,f,u)=>{const l=74*out(u*2);g.globalAlpha=1-u;for(let i=-1;i<2;i++){g.fillStyle=i?f.c:'#fff';g.beginPath();g.moveTo(f.x+f.f*14,f.y-24+i*3);g.lineTo(f.x+f.f*(22+l-Math.abs(i)*14),f.y-24+i*6);g.lineTo(f.x+f.f*14,f.y-20+i*3);g.fill()}dot(g,f.c,f.x+f.f*(22+l),f.y-23,16*(1-u))}],
  whirl:[.5,(g,f,u)=>{cres(g,f.x,f.y-26,84,f.f>0?-2.5:PI+2.5,f.f>0?1.7:PI-1.7,u*1.25,f.c,.42,.62);if(u>.18)cres(g,f.x+f.f*6,f.y-24,96,f.f>0?2.2:PI-2.2,f.f>0?-1.3:PI+1.3,(u-.18)*1.3,'#fff2b0',.3,.55);for(let i=0;i<12;i++){const a=i*.52+u*5,r=40+u*70;dot(g,i%2?f.c:'#ffffff',f.x+Math.cos(a)*r,f.y-24+Math.sin(a)*r*.5,5*(1-u),1)}}],
  swords:[1,(g,f,u)=>{circle(g,f.x+f.f*f.w*.5,f.y,f.w*.62,u*4,f.c,Math.min(1,u*8)*(1-Math.pow(u,5)));for(let i=0;i<5;i++){const t=(u-i*.09)/.2,x=f.x+f.f*(24+f.w*(i*37%100)/100),y=f.y+3;if(t<0)continue;if(t<1){const yy=lp(-230,0,t*t);sword(g,x,y+yy,1.05,f.c);dot(g,f.c,x,y+yy-34,28,.5)}else{const v=(t-1)/2.4;if(v<1){g.globalAlpha=1-v*v;sword(g,x,y+4,1.05,f.c);boom(g,f,x,y-6,34,cl(v*1.5),f.c)}}}}],
  orb:[.24,(g,f,u)=>{const x=lp(f.x+f.f*20,f.tx,u),y=f.y-28+(f.ty||0)*u;for(let i=5;i>=0;i--)dot(g,i?f.c:'#ffffff',x-f.f*i*7,y+Math.sin(u*14+i)*2.6,(i?13:11)-i*1.5,1-i*.14)}],
  bolt:[.22,(g,f,u)=>arrow(g,lp(f.x+f.f*20,f.tx,u),f.y-24+(f.ty||0)*u,f.f>0?0:PI,46,f.c)],
  knife:[.24,(g,f,u)=>{for(let i=0;i<3;i++){const v=cl(u*1.25-i*.1);if(v<=0||v>=1)continue;const x=lp(f.x+f.f*18,f.tx,v),y=f.y-26+(i-1)*7*(1-v)+(f.ty||0)*v;g.save();g.translate(x,y);g.rotate(v*22);g.globalAlpha=1;g.fillStyle='#fff';star(g,0,0,7.5,4,0,.3);g.fill();g.fillStyle=f.c;star(g,0,0,4,4,.4,.4);g.fill();g.restore();dot(g,f.c,x-f.f*7,y,8,.6)}}],
  coin:[.28,(g,f,u)=>{for(let i=0;i<3;i++){const v=cl(u*1.2-i*.09);if(v<=0||v>=1)continue;const x=lp(f.x+f.f*18,f.tx,v),y=f.y-28-Math.sin(v*PI)*(14+i*6);dot(g,'#ffcf3a',x,y,13);g.globalAlpha=1;g.fillStyle='#b8730c';g.beginPath();g.ellipse(x,y,6*Math.abs(Math.cos(v*12))+1.4,6.4,0,0,7);g.fill();g.fillStyle='#ffe27a';g.beginPath();g.ellipse(x,y,4.4*Math.abs(Math.cos(v*12))+.8,4.8,0,0,7);g.fill()}}],
  shell:[.26,(g,f,u)=>{const x=lp(f.x+f.f*30,f.tx,u),y=f.y-26+(f.ty||0)*u;for(let i=0;i<7;i++)dot(g,i<2?'#ffd98a':'#ff8b3d',x-f.f*i*8,y,12-i*1.3,1-i*.13);g.globalAlpha=1;g.fillStyle='#2a2440';g.beginPath();g.arc(x,y,5,0,7);g.fill();if(u<.3)boom(g,f,f.x+f.f*30,f.y-26,16,u*3,'#ff8b3d')}],
  fire:[.72,(g,f,u)=>{circle(g,f.tx,f.y,46,u*5,f.c,Math.min(1,u*9)*(1-u));for(let i=0;i<3;i++)boom(g,f,f.tx+(i-1)*26,f.y-18-i%2*20,38,(u-i*.12)*1.7,'#ff5a2a');for(let i=0;i<14;i++){const v=(u*1.5+i*.071)%1;dot(g,i%3?'#ff7a2c':'#ffe27a',f.tx+Math.sin(i*2.4+u*5)*32,f.y-v*92,(1-v)*10*(1-u),1)}}],
  ice:[.72,(g,f,u)=>{circle(g,f.tx,f.y,46,u*4,'#8fe6ff',Math.min(1,u*9)*(1-u));for(let i=0;i<7;i++){const t=cl((u-i*.035)*7),x=f.tx+(i-3)*13,h=(i%2?42:66)*out(t),a=1-Math.pow(cl(u),5),k=(i-3)*3;g.globalAlpha=a;const q=g.createLinearGradient(x-7,0,x+7,0);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#9fe8ff');q.addColorStop(1,'#4aa8e8');g.fillStyle=q;g.beginPath();g.moveTo(x-7.5,f.y+2);g.lineTo(x-3+k,f.y-h*.7);g.lineTo(x+k*1.6,f.y-h);g.lineTo(x+4+k,f.y-h*.66);g.lineTo(x+7.5,f.y+2);g.fill()}for(let i=0;i<10;i++){const a=i*.63+f.sd;dot(g,'#dff6ff',f.tx+Math.cos(a)*u*70,f.y-30+Math.sin(a)*u*44,6*(1-u),1)}}],
  holy:[.8,(g,f,u)=>{circle(g,f.tx,f.y,50,u*3,'#ffe48a',Math.min(1,u*9)*(1-u));for(let i=-1;i<2;i++)pillar(g,f.tx+i*30,f.y+2,i?13:20,240,(u-Math.abs(i)*.12)*1.15,'#ffdf7a');for(let i=0;i<10;i++){const v=(u+i*.1)%1;g.globalAlpha=(1-v)*(1-u*.6);g.fillStyle='#fff';star(g,f.tx+Math.sin(i*2.1)*42,f.y-v*110,5,4,v*3,.24);g.fill()}}],
  meteor:[1.25,(g,f,u)=>{circle(g,f.x+f.f*f.w*.5,f.y,f.w*.7,u*3,f.c,Math.min(1,u*8)*(1-Math.pow(u,6)));for(let i=0;i<7;i++){const t=(u-.06-i*.085)/.2,x=f.x+f.f*(10+f.w*((i*53)%100)/100);if(t<0)continue;if(t<1){const xx=x-f.f*(1-t)*110,yy=f.y-(1-t)*250;for(let q=5;q>=0;q--)dot(g,q>2?'#ff5a2a':q?'#ffb04a':'#fff6d0',xx-f.f*q*7,yy-q*15,20-q*2.2,1-q*.13);g.globalAlpha=1;g.fillStyle='#5a2a24';g.beginPath();g.arc(xx,yy,8,0,7);g.fill();g.fillStyle='#ffb04a';g.beginPath();g.arc(xx-2,yy-2,4,0,7);g.fill()}else boom(g,f,x,f.y-12,48,(t-1)/1.5,'#ff5a2a')}}],
  beam:[.5,(g,f,u)=>{const k=out(u*4)*(1-Math.pow(cl(u),3)),x=f.x+f.f*20,y=f.y-26,l=f.w*1.5;const W=13*k,q=g.createLinearGradient(0,y-W,0,y+W);q.addColorStop(0,f.c+'00');q.addColorStop(.3,f.c);q.addColorStop(.5,'#ffffff');q.addColorStop(.7,f.c);q.addColorStop(1,f.c+'00');g.globalAlpha=1;g.fillStyle=q;g.fillRect(f.f>0?x:x-l,y-W,l,W*2);dot(g,f.c,x,y,34*k);g.strokeStyle='#fff';for(let i=0;i<4;i++){const v=cl(u*1.6-i*.12);g.globalAlpha=(1-v)*.95;g.lineWidth=2.4;g.beginPath();g.ellipse(x+f.f*(24+i*l*.2+v*18),y,5+v*6,14+v*20,0,0,7);g.stroke()}}],
  rain:[1.1,(g,f,u)=>{circle(g,f.x+f.f*f.w*.5,f.y,f.w*.66,u*3,f.c,Math.min(1,u*8)*(1-Math.pow(u,6)));for(let i=0;i<20;i++){const t=(u-i*.032)/.15,x=f.x+f.f*(4+f.w*((i*41)%100)/100);if(t<0||t>2)continue;if(t<1)arrow(g,x-f.f*(1-t)*50,f.y-(1-t)*230,f.f>0?1.36:PI-1.36,42,f.c);else{const v=t-1;dot(g,f.c,x,f.y-6,20*(1-v),1);g.globalAlpha=1-v;g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.ellipse(x,f.y,22*v,6*v,0,0,7);g.stroke()}}}],
  cross:[.55,(g,f,u)=>{dark(g,f.tx,f.y-26,84*out(u*3)+1,52*out(u*3)+1,1-u);slash(g,f.tx,f.y-28,.72,86,u,f.c);if(u>.14)slash(g,f.tx,f.y-28,-.72,86,(u-.14)*1.16,f.c);if(u>.3)slash(g,f.tx,f.y-28,0,96,(u-.3)*1.4,'#ff8ad0')}],
  storm:[1,(g,f,u)=>{const cx=f.x+f.f*f.w*.5;dark(g,cx,f.y-32,f.w*.8,84,Math.min(1,u*8)*(1-Math.pow(u,4)));for(let i=0;i<14;i++){const t=(u-i*.052)*4;if(t<0||t>1)continue;const a=(i*1.9+f.sd)%PI;slash(g,cx+Math.sin(i*2.7+f.sd)*f.w*.42,f.y-32+Math.cos(i*3.9)*30,a,60+(i%3)*22,t,i%3?f.c:'#ff8ad0')}if(u>.76)boom(g,f,cx,f.y-28,72,(u-.76)*4.1,f.c,'#ffffff')}],
  barrage:[1.1,(g,f,u)=>{for(let i=0;i<7;i++){const t=(u-i*.09)*2.7,x=f.x+f.f*(26+f.w*((i*37)%100)/100);if(t<0)continue;boom(g,f,x,f.y-16-(i%3)*18,46,t,'#ff8b3d')}}],
  hit:[.24,(g,f,u)=>{const r=f.r||20,e=out(u);dot(g,f.c,f.x,f.y,r*1.3,1-u);g.globalAlpha=1-u;g.fillStyle='#fff';star(g,f.x,f.y,r*(.5+e*.8),6,f.sd,.3);g.fill();for(let i=0;i<5;i++){const a=f.sd+i*1.26;dot(g,f.c,f.x+Math.cos(a)*r*(.6+e*1.5),f.y+Math.sin(a)*r*(.6+e*1.5),4*(1-u))}}],
  dust:[.36,(g,f,u)=>{g.globalAlpha=(1-u)*.7;g.fillStyle='#fff';for(let i=-2;i<3;i++){if(!i)continue;g.beginPath();g.arc(f.x+i*(5+u*13),f.y-2-u*5*(3-Math.abs(i)),4.4*(1-u)+.4,0,7);g.fill()}}],
  flash:[.34,(g,f,u)=>{for(let i=0;i<5;i++)dot(g,i%2?'#bfe3ff':'#ffffff',f.x-f.f*(8+i*9*out(u)),f.y-16+Math.sin(i*2)*9,12*(1-u)*(1-i*.12),.9);g.globalAlpha=(1-u);g.strokeStyle='#bfe3ff';g.lineWidth=2;g.beginPath();g.ellipse(f.x-f.f*8,f.y-18,5+u*9,16+u*12,0,0,7);g.stroke()}],
  up:[.9,(g,f,u)=>{pillar(g,f.x,f.y+2,24,170,u,'#7fffb0');for(let i=0;i<9;i++){const v=(u*1.3+i*.11)%1;dot(g,'#c8ffd8',f.x+Math.sin(i*2.2)*24,f.y-v*80,6*(1-v),1-u)}}],
  aura:[.4,(g,f,u)=>{circle(g,f.x,f.y,34+u*10,u*6,f.c,Math.sin(u*PI));for(let i=0;i<8;i++){const a=i*.785,r=40*(1-out(u));dot(g,f.c,f.x+Math.cos(a)*r,f.y-26+Math.sin(a)*r,6,Math.sin(u*PI))}}]
};
const make=(k,o)=>({k:'fx',n:k,a:0,d:K[k][0],sd:Math.random()*6,...o,c:hex(o.c||'#ffd04a')});
function draw(g,f){const u=f.a/f.d;if(u>=1)return;g.save();try{K[f.n][1](g,f,u)}finally{g.restore()}}
/* 職業 → 普通攻擊、技能、大招 */
const SET={slash:['cut','whirl','swords'],chop:['cut','whirl','swords'],thrust:['stab','whirl','swords'],stab:['cutup','cross','storm'],blink:['cutup','cross','storm'],throw:['knife','cross','storm'],bow:['bolt','beam','rain'],gun:['shell','fire','barrage'],cast:['orb','fire','meteor']};
function skill(st,slot){const l=SET[st.m]||SET.slash;let n=l[slot];if(st.m==='cast'){if(st.p==='holy'||st.p==='pillar')n=['orb','holy','meteor'][slot];else if(st.p==='orb')n=['orb','ice','meteor'][slot]}if(st.m==='throw'&&st.p==='coin')n=['coin','fire','barrage'][slot];if(st.p==='flask')n=['coin','fire','barrage'][slot];return n}
/* 打幾下、打中的時間、整招多久 */
const TIME={atk:{hit:.13,dur:.34,n:1},s1:{hit:.2,dur:.5,n:3,gap:.075},s2:{hit:.26,dur:.72,n:5,gap:.095}};

/* ======================== 人物 ========================
 * 圖還是衣櫃裡穿的那一身；這裡用旋轉、壓扁、位移讓動作連續，不會一格一格跳。 */
const SK=['#ffe6d6','#ffd9bd','#eab98f','#c98d60','#a56d48'],pic=(u,f)=>u.doll(f);
function hero(g,u,t){
  const at=u.at,p=at?cl((t-at.t)/(at.d*1000)):1,on=at&&p<1,m=on?at.m:'',air=!u.on,rope=u.rope,run=u.walk&&!air&&!rope;let tilt=0,ox=0,oy=0,sx=1,sy=1,fr=0;
  if(rope){fr=Math.abs(u.vyR||0)>1?Math.floor(t/140)%2?3:4:0}else if(run){const c=(t/105+(u.ph||0))%4;fr=[3,0,4,0][Math.floor(c)];oy=-Math.abs(Math.sin(c*PI/2))*1.5;tilt=.045}else if(air){fr=3;tilt=u.vy<0?-.05:.06}else{const b=Math.sin(t/420+(u.ph||0));sy=1+b*.011;sx=1-b*.007}
  if(u.land>0){const k=u.land/.16;sy*=1-.1*k;sx*=1+.08*k}
  /* 武器角度：0 是斜上，.785 是水平 */
  let w=run?-.02+Math.sin(t/105*PI/2)*.13:Math.sin(t/420)*.04-.05,hx=11.5,hy=-18.5,front=true,ws=1;
  if(on){const big=at.s;const wind=m==='cast'?.34:.24,go=cl((p-wind)/.2),back=cl((p-.62)/.38);
    if(m==='slash'||m==='chop'||m==='stab'||m==='blink'){const a0=big?-2.6:-2.05,a1=big?2:1.65,up=m==='stab'||m==='blink';w=p<wind?lp(-.05,up?1.6:a0,out(p/wind)):lp(lp(up?1.6:a0,up?-1.5:a1,out(go)),-.05,io(back));tilt=p<wind?-.12*out(p/wind):lp(.2,0,io(back));ox=p<wind?-2.6*out(p/wind):lp(big?9:6,0,io(back));hx+=p<wind?-5:lp(4.5,0,back);hy+=p<wind?-5:lp(1,0,back);ws=1.06}
    else if(m==='thrust'){w=lp(-.05,.785,out(p/.16))*(1-io(back))-.05*io(back);const q=p<wind?-out(p/wind)*8:lp(15,0,io(back))*out(go);hx+=q;ox=p<wind?-2:lp(8,0,io(back));tilt=p<wind?-.08:lp(.16,0,io(back))}
    else if(m==='cast'){w=p<wind?lp(-.05,-.85,out(p/wind)):lp(lp(-.85,.5,out(go)),-.05,io(back));hy-=p<wind?out(p/wind)*9:lp(3,0,back);hx+=p<wind?-1:lp(4,0,back);oy-=Math.sin(p*PI)*(big?6:1.6);tilt=p<wind?-.07:lp(.09,0,back)}
    else if(m==='bow'){w=.02;hx+=3;tilt=p<wind?-.07:lp(.04,0,back);ox=p<wind?0:-lp(4,0,io(back))}
    else if(m==='gun'){w=.785;hx+=4;ox=p<wind?0:-lp(7,0,io(back));tilt=p<wind?.03:-lp(.12,0,io(back))}
    else{w=p<wind?lp(0,-1.7,out(p/wind)):lp(lp(-1.7,1.2,out(go)),0,io(back));hx+=p<wind?-4:lp(4,0,back);hy+=p<wind?-5:0;tilt=p<wind?-.1:lp(.16,0,io(back))}}
  if(u.hurt>0){tilt=-.16;ox=-2}
  g.save();g.translate(u.x,u.y);g.scale(u.f<0?-1:1,1);
  if(u.down>0){g.translate(-6,-3);g.rotate(-1.45)}else{g.translate(ox,oy);g.rotate(tilt);g.scale(sx,sy)}
  const d=pic(u,fr),z=d.k||1,W=d.width/z,H=d.height/z;
  const wp=()=>{const q=u.wear;if(!q||rope||u.down>0)return;const k=q.k||1,qw=q.width/k,qh=q.height/k;g.save();g.translate(hx,hy);g.rotate(w);g.scale(ws,ws);if(u.rare>=3){dot(g,['','','','#c08bff','#ffc23a','#ff5a6a'][u.rare]||'#ffc23a',qw*.42,-qh*.45,qw*.75,.5+Math.sin(t/260)*.12);g.globalAlpha=1}g.drawImage(q,-7,-(qh-6),qw,qh);g.restore();
    /* 握住武器的手 */g.fillStyle='#7a4a3c';g.beginPath();g.ellipse(hx,hy,3.7,3.4,0,0,7);g.fill();g.fillStyle=SK[(u.skin||0)]||SK[1];g.beginPath();g.ellipse(hx,hy,2.9,2.7,0,0,7);g.fill()};
  if(u.dash>0){for(let i=3;i>0;i--){g.globalAlpha=.13*(4-i);g.drawImage(d,-W/2-i*11,-H+1,W,H)}g.globalAlpha=1}
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(d,-W/2,-H+1,W,H);if(front)wp();g.restore()}
/* 開始一個動作 */
const act=(u,t,slot)=>{const q=TIME[slot]||TIME.atk;u.at={t,d:q.dur,m:u.s.m,s:slot==='s2'||slot==='s1'};return q};
/* 傷害數字：一位一位往上疊，會心比較大 */
function num(g,p){const u=p.a/.9,k=p.a<.09?lp(1.75,1,p.a/.09):1,s=(p.big?15:11.5)*k,y=p.y-out(u)*20,a=u>.65?(1-u)/.35:1;g.save();g.globalAlpha=cl(a);g.font=`400 ${s.toFixed(1)}px "PN Pixel","PN Pixel Full","Noto Sans TC",sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=s*.34;g.strokeStyle=p.dk||'#5a1408';g.strokeText(p.t,p.x,y);g.lineWidth=s*.16;g.strokeStyle='#fff';g.strokeText(p.t,p.x,y);const q=g.createLinearGradient(0,y-s*.8,0,y);q.addColorStop(0,p.c0||'#fff3a0');q.addColorStop(1,p.c1||'#ff8a1e');g.fillStyle=q;g.fillText(p.t,p.x,y);g.restore()}
window.WD_FX={warm:c=>glow(hex(c)),make,draw,skill,hero,act,num,dot,TIME,K,Z:{cl,lp,out,io,glow,dot,cres,star,circle,pillar,boom,sword,arrow,slash,dark}};
})();
