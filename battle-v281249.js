/* 頑夜 TOY｜陀螺發射與對戰畫面 v28.12.98。勝負由後端先算好，這裡照結果演出來。
 * 兩顆陀螺用簡單的物理在碗形場地裡跑（往中間滑、貼到齒軌會加速、撞到會彈開），所以等後端的時候也是真的在打，不會停住。
 * 決勝用動畫手法：齒軌加速 → 分割畫面特寫 → 極限衝擊（定格、反白、集中線）→ 慢動作收尾。場地和特效全部原創。 */
(function(){
'use strict';
const K=2,Q=3,W=360,H=300,CX=180,CY=176,RX=148,RY=88,N=window.PX,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const NPC={gender:0,race:'race.human',hair:'hair.spiky',outfit:'outfit.overall',hat:'hat.none',back:'back.none',hand:'hand.none',hairC:0,skin:1,eye:0,face:0,cloth:4,cloth2:1};
const BOSS={gender:0,race:'race.imp',hair:'hair.long',outfit:'outfit.starrobe',hat:'hat.crown',back:'back.cape',hand:'hand.none',hairC:3,skin:0,eye:4,face:3,cloth:7,cloth2:4};
const sprite=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.k=s.k||1;const g=c.getContext('2d'),d=g.createImageData(s.W,s.H);d.data.set(s.data());g.putImageData(d,0,0);return c};
const doll=l=>{try{return sprite(N.doll(N.lookDNA(l)))}catch(e){return null}};
const dlg=document.createElement('dialog');dlg.className='bt-dlg';dlg.setAttribute('aria-label','陀螺對戰');
dlg.innerHTML=`<div class="bt-head"><span data-t="me"></span><b data-t="score" aria-live="polite">0：0</b><span data-t="foe"></span></div><canvas width="${W*K}" height="${H*K}" role="img" aria-label="對戰場地"></canvas><p class="bt-call" role="status"></p><div class="bt-foot"></div>`;
document.body.append(dlg);
const cv=dlg.querySelector('canvas'),g=cv.getContext('2d'),call=dlg.querySelector('.bt-call'),foot=dlg.querySelector('.bt-foot'),T=k=>dlg.querySelector(`[data-t="${k}"]`);
let run=0,S=null;

/* ---- 場地：塑膠外殼、下凹的碗、一圈齒軌、三個出場袋、背面透明護罩 ---- */
const POCK=[[-1,.52],[1,.52],[0,1.02]];const pk=i=>i===2?[CX,CY+RY+9]:[CX+(i?1:-1)*(RX-6),CY+RY*.72];
const field=boss=>field[boss?'b':'a']||(field[boss?'b':'a']=(()=>{
  const c=document.createElement('canvas');c.width=W*Q;c.height=H*Q;const x=c.getContext('2d');x.scale(Q,Q);
  const el=(cx,cy,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,TAU);x.fill()},lin=(y0,y1,...s)=>{const q=x.createLinearGradient(0,y0,0,y1);s.forEach((v,i)=>q.addColorStop(i/(s.length-1),v));return q},ring=(rx,ry,w,f,dy=0)=>{x.lineWidth=w;x.strokeStyle=f;x.beginPath();x.ellipse(CX,CY+dy,rx,ry,0,0,TAU);x.stroke()};
  const C=boss?{sky:['#12061c','#40174f'],flo:['#2a1038','#0d0514'],sh:['#f0d9ff','#8d5bb0','#4d2a6b'],bowl:['#271239','#5d3480','#8a57ad','#c9a0e0'],rail:['#7a1230','#ff4f6d','#ffd0d8'],lamp:'255,110,150',ink:'#3a1d52'}:{sky:['#0a1130','#24489a'],flo:['#1a2f66','#0a1230'],sh:['#ffffff','#b9cbe6','#6c86b4'],bowl:['#54688c','#93a8c8','#c9d8ec','#f7fbff'],rail:['#0c5d63','#27d0c4','#d6fffa'],lamp:'150,210,255',ink:'#223a72'};
  /* 會場 */x.fillStyle=lin(0,96,...C.sky);x.fillRect(0,0,W,100);x.fillStyle=lin(92,H,...C.flo);x.fillRect(0,92,W,H);
  for(let r=0;r<4;r++)for(let i=-1;i<34;i++){const px=i*11.4+(r%2)*5.7+Math.sin(i*7+r)*1.6,py=40+r*13+Math.sin(i*3+r*2)*1.4;const v=.16+r*.07;x.fillStyle=`rgba(4,6,20,${.5+r*.12})`;x.beginPath();x.arc(px,py,4.3,0,TAU);x.fill();x.fillRect(px-6,py+3,12,14);if((i*5+r*3)%7===0){x.fillStyle=`rgba(${C.lamp},${v+.35})`;x.fillRect(px-1,py-9,2,7)}}
  x.fillStyle='rgba(8,10,28,.55)';x.fillRect(0,86,W,8);for(let i=0;i<12;i++){x.fillStyle=i%2?`rgba(${C.lamp},.55)`:'rgba(255,208,74,.65)';x.fillRect(i*30+4,88,22,3)}
  for(const p of[38,120,240,322]){const q=x.createLinearGradient(p,0,CX+(p-CX)*.45,150);q.addColorStop(0,`rgba(${C.lamp},.5)`);q.addColorStop(1,`rgba(${C.lamp},0)`);x.fillStyle=q;const e=CX+(p-CX)*.45;x.beginPath();x.moveTo(p-4,0);x.lineTo(p+4,0);x.lineTo(e+36,170);x.lineTo(e-36,170);x.fill()}
  /* 外殼：前寬後窄的厚塑膠盤 */
  const shell=(k,dy)=>{x.beginPath();const l=[[-.80,-1.22],[.80,-1.22],[1.14,-.62],[1.2,.6],[.82,1.24],[-.82,1.24],[-1.2,.6],[-1.14,-.62]].map(p=>[CX+p[0]*RX*k,CY+dy+p[1]*RY*k]);l.forEach((p,i)=>{const q=l[(i+1)%l.length],o=l[(i+7)%8],m=t=>[p[0]+(t[0]-p[0])*.24,p[1]+(t[1]-p[1])*.24],a=m(o),b=m(q);i?x.lineTo(...a):x.moveTo(...a);x.quadraticCurveTo(...p,...b)});x.closePath()};
  x.fillStyle='rgba(0,0,0,.45)';shell(1.03,18);x.fill();x.fillStyle=lin(CY,CY+RY+34,C.sh[2],boss?'#1c0b2c':'#2c3f6c');shell(1,13);x.fill();x.fillStyle=lin(CY-RY-20,CY+RY+20,...C.sh);shell(1,0);x.fill();x.lineWidth=1.6;x.strokeStyle='rgba(255,255,255,.75)';shell(.985,1);x.stroke();
  for(const p of[[-.86,-1.02],[.86,-1.02],[-1.06,.1],[1.06,.1]]){el(CX+p[0]*RX,CY+p[1]*RY,4,2.8,C.sh[2]);el(CX+p[0]*RX,CY+p[1]*RY-.6,3,2,C.sh[1]);x.fillStyle=C.ink;x.fillRect(CX+p[0]*RX-2,CY+p[1]*RY-.9,4,.8)}
  /* 碗：外緣 → 斜坡 → 平台 */
  el(CX,CY+1,RX+5,RY+5,C.ink);el(CX,CY,RX+2,RY+2.4,lin(CY-RY,CY+RY,C.bowl[0],C.bowl[1]));
  for(let i=0;i<26;i++){const k=1-i*.024,t=i/25,mix=(a,b)=>{const h=v=>[1,3,5].map(n=>parseInt(v.slice(n,n+2),16)),A=h(a),B=h(b);return`rgb(${A.map((v,j)=>Math.round(v+(B[j]-v)*t)).join()})`};el(CX,CY+i*.34,(RX-10)*k,(RY-7)*k,lin(CY-RY*k,CY+RY*k,mix(C.bowl[0],C.bowl[2]),mix(C.bowl[1],C.bowl[2]),mix(C.bowl[2],C.bowl[3])))}
  el(CX,CY+9,RX*.4,RY*.4,lin(CY-20,CY+44,C.bowl[2],C.bowl[3]));ring(RX*.4,RY*.4,1,'rgba(20,30,70,.28)',9);ring(RX*.64,RY*.64,.9,'rgba(20,30,70,.18)',6);
  /* 使用痕跡和場徽（彎月） */x.save();x.beginPath();x.ellipse(CX,CY+4,RX-14,RY-10,0,0,TAU);x.clip();for(let i=0;i<34;i++){const a=i*2.4,k=.2+(i*37%60)/80;x.strokeStyle=`rgba(${boss?'255,220,255':'30,50,100'},${.05+i%4*.025})`;x.lineWidth=.7;x.beginPath();x.ellipse(CX,CY+6,RX*k,RY*k,0,a,a+.5+i%3*.3);x.stroke()}x.restore();
  x.save();x.translate(CX,CY+9);x.scale(1,.58);x.fillStyle=boss?'rgba(255,79,109,.55)':'rgba(47,98,196,.4)';x.beginPath();x.arc(0,0,24,0,TAU);x.arc(9,-4,19,0,TAU,true);x.fill('evenodd');x.restore();
  /* 齒軌：貼到這圈會加速 */ring(RX-7,RY-5,9,C.rail[0],2);ring(RX-7,RY-5.4,6,C.rail[1]);for(let i=0;i<112;i++){const a=i/112*TAU,c=Math.cos(a),s=Math.sin(a);x.strokeStyle=C.rail[0];x.lineWidth=1.5;x.beginPath();x.moveTo(CX+c*(RX-10),CY+s*(RY-8));x.lineTo(CX+c*(RX-4),CY+s*(RY-3));x.stroke()}ring(RX-4,RY-3.6,1,C.rail[2],-.6);
  /* 出場袋 */[0,1,2].forEach(i=>{const[a,b]=pk(i),z=i===2?1.35:1;el(a,b,29*z,14*z,C.ink);el(a,b+.8,27*z,12.6*z,i===2?lin(b-12,b+12,'#fff0b0','#e09a12'):lin(b-12,b+12,C.sh[1],C.sh[0]));el(a,b+2,22*z,9.6*z,lin(b-8,b+12,'#04060f','#25325c'))});
  x.font='400 9px "PN Pixel","PN Pixel Full","Noto Sans TC",sans-serif';x.textAlign='center';x.fillStyle='#ffd04a';x.fillText('極限',CX,CY+RY+15);
  return c})());
/* 護罩：畫在陀螺後面，只蓋背面 */
const glass=()=>{g.save();g.lineWidth=1.4;g.strokeStyle='rgba(255,255,255,.55)';g.fillStyle='rgba(190,225,255,.1)';g.beginPath();g.ellipse(CX,CY-2,RX+3,RY+4,0,Math.PI*1.06,Math.PI*1.94);g.ellipse(CX,CY-34,RX-6,RY-2,0,Math.PI*1.94,Math.PI*1.06,true);g.closePath();g.fill();g.stroke();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=4;g.beginPath();g.moveTo(CX-92,CY-86);g.lineTo(CX-104,CY-62);g.stroke();g.beginPath();g.moveTo(CX-78,CY-94);g.lineTo(CX-92,CY-66);g.stroke();g.restore()};

function drawTop(fr,x,y,spin,o={}){
  const s=(o.s||1)*1.3,i=((Math.floor(spin*1.5)%24)+24)%24,w=46*s,h=46*s*.62;
  if(!o.air){g.fillStyle='rgba(15,20,45,.36)';g.beginPath();g.ellipse(x+2,y+10*s,18*s,7.4*s,0,0,TAU);g.fill()}
  g.save();g.translate(x,y);if(o.tilt)g.rotate(o.tilt);if(o.a!==undefined)g.globalAlpha=o.a;
  g.imageSmoothingEnabled=true;const q=g.createLinearGradient(-5*s,0,5*s,0);q.addColorStop(0,'#1c2233');q.addColorStop(.4,'#aeb7c8');q.addColorStop(1,'#1c2233');g.fillStyle=q;g.beginPath();g.moveTo(-6*s,4*s);g.lineTo(6*s,4*s);g.lineTo(2*s,12.5*s);g.lineTo(-2*s,12.5*s);g.fill();
  const dk=fr.dark[i-i%3];for(let k=4;k>0;k--)g.drawImage(dk,-w/2,-h/2+k*s,w,h);g.drawImage(fr[i],-w/2,-h/2,w,h);
  if(o.fast){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.3*s;for(let k=0;k<3;k++){g.beginPath();g.ellipse(0,0,w*.5,h*.5,0,spin*1.3+k*2.1,spin*1.3+k*2.1+.8);g.stroke()}}g.restore();
}
const snd=(n,v)=>window.SFX&&SFX(n,v),voice=n=>window.SFX&&SFX.voice?SFX.voice(n):false,AUR=['90,190,255','255,96,70'];
function people(){
  const put=(c,x,flip,hop)=>{if(!c)return;const k=1.1/(c.k||1),w=c.width*k,h=c.height*k;g.save();g.translate(x,100-(hop?Math.abs(Math.sin(performance.now()/110))*6:0));if(flip)g.scale(-1,1);g.drawImage(c,-w/2,-h,w,h);g.restore()};
  put(S.meDoll,34,false,S.cheer===1);put(S.foeDoll,W-34,true,S.cheer===2);
}
/* ---- 特效 ---- */
const sparks=[],rings=[],trail=[[],[]];
function spark(x,y,n,c){if(!c)snd(n>=28?'burst':'clash',n>=14?1:.6);for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(1.2,5.4);sparks.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-1.4,t:rnd(9,24),c:c||(Math.random()<.5?'#ffe27a':Math.random()<.5?'#fff':'#ff9b3d')})}if(sparks.length>260)sparks.splice(0,sparks.length-260)}
const boom=(x,y,z,c='255,255,255')=>rings.push({x,y,z,c,t:0});
/* 集中線：從畫面邊緣往中心收 */
function lines(x,y,a,c='255,255,255',n=46,R0=70){g.fillStyle=`rgba(${c},${a})`;g.beginPath();for(let i=0;i<n;i++){const t=(i+Math.random())/n*TAU,r=R0*rnd(.8,1.7),w=rnd(.006,.026);g.moveTo(x+Math.cos(t)*r,y+Math.sin(t)*r);g.lineTo(x+Math.cos(t-w)*420,y+Math.sin(t-w)*420);g.lineTo(x+Math.cos(t+w)*420,y+Math.sin(t+w)*420)}g.fill()}
/* 橫向速度線：特寫和齒軌加速用 */
function streak(y0,y1,a,m,n=26){for(let i=0;i<n;i++){const y=rnd(y0,y1),l=rnd(60,260),x=rnd(-80,W);g.fillStyle=`rgba(255,255,255,${a*rnd(.3,1)})`;g.fillRect(m>0?x-l:x,y,l,rnd(.6,2.4))}}
const cam={x:CX,y:H/2,z:1},aim=(x,y,z,k=.14)=>{cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k;cam.z+=(z-cam.z)*k},still0=()=>{cam.x=CX;cam.y=H/2;cam.z=1};
function frame(){
  g.setTransform(K,0,0,K,0,0);g.imageSmoothingEnabled=true;const k=S.shake>0?S.shake:0;S.shake=Math.max(0,k-.6);
  const z=cam.z,hw=W/2/z,hh=H/2/z,x=clamp(cam.x,hw,W-hw),y=clamp(cam.y,hh,H-hh);g.setTransform(K*z,0,0,K*z,K*(W/2-x*z+rnd(-k,k)),K*(H/2-y*z+rnd(-k,k)));
  g.drawImage(field(S.boss),0,0,W,H);g.imageSmoothingEnabled=false;people();g.imageSmoothingEnabled=true;glass();
}
function after(){
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=.07;if(r.t>=1){rings.splice(i,1);continue}const e=1-Math.pow(1-r.t,3);g.strokeStyle=`rgba(${r.c},${1-r.t})`;g.lineWidth=(1-r.t)*9*r.z;g.beginPath();g.ellipse(r.x,r.y,e*74*r.z,e*44*r.z,0,0,TAU);g.stroke()}
  g.lineCap='round';for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.px=p.x;p.py=p.y;p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.t--;g.strokeStyle=p.c;g.lineWidth=p.t>10?2:1.2;g.beginPath();g.moveTo(p.px-p.vx,p.py-p.vy);g.lineTo(p.x,p.y);g.stroke();if(p.t<=0)sparks.splice(i,1)}
  g.setTransform(K,0,0,K,0,0);
  if(S.lines>0){const q=scr(S.lx,S.ly);lines(q[0],q[1],Math.min(.85,S.lines),S.lc||'255,255,255');S.lines-=.05}
  if(S.flash>0){g.fillStyle=`rgba(255,255,255,${S.flash})`;g.fillRect(0,0,W,H);S.flash-=.09}
  if(S.neg>0){S.neg--;g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  if(S.big)title(...S.big)}
const scr=(x,y)=>{const z=cam.z,hw=W/2/z,hh=H/2/z;return[(x-clamp(cam.x,hw,W-hw))*z+W/2,(y-clamp(cam.y,hh,H-hh))*z+H/2]};
/* 斜體大字，後面墊一條斜切色帶 */
function title(t,c,s=40,y=140,band){g.save();g.translate(CX,y);g.transform(1,-.09,-.16,1,0,0);if(band){g.fillStyle='rgba(12,16,40,.82)';g.fillRect(-W,-s*.92,W*2,s*1.34);g.fillStyle=band;g.fillRect(-W,-s*.92,W*2,3);g.fillRect(-W,s*.42-3,W*2,3)}g.font=`400 ${s}px "PN Pixel","PN Pixel Full","Noto Sans TC",sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=s*.3;g.strokeStyle='#101b38';g.strokeText(t,0,0);g.lineWidth=s*.13;g.strokeStyle='#fff';g.strokeText(t,0,0);g.fillStyle=c;g.fillText(t,0,0);g.restore()}
/* 跑一段動畫；換場或跳過時立刻結束。S.freeze：定格幾毫秒，S.slow：慢動作倍率 */
const anim=(ms,f)=>new Promise(done=>{const id=run;let u=0,l=performance.now();const go=t=>{if(id!==run)return done(false);let dt=Math.min(60,t-l);l=t;if(S.freeze>0){S.freeze-=dt*(S.fast?2.2:1);if(S.neg>0||S.shake>0||S.lines>0){}dt=0}u=Math.min(1,u+dt/ms*(S.fast?2.2:1)*(S.slow||1));frame();f(u,dt/16.7*(S.fast?2.2:1)*(S.slow||1));after();u<1?requestAnimationFrame(go):done(true)};requestAnimationFrame(go)});
const lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,out=u=>1-Math.pow(1-u,3);

/* ---- 物理：u、v 是碗裡的位置（-1～1） ---- */
const XY=p=>[CX+p.u*(RX-20),CY+5+p.v*(RY-14)];
const top0=(fr,k,u,v)=>({fr,k,u,v,x:0,y:0,s:0,cool:0,rail:0,jump:0,sp:k?-1.7:1.7});
function step(a,b,dt){
  for(const[p,o]of[[a,b],[b,a]]){const r=Math.hypot(p.u,p.v)||.01,w=p.k?-1:1,dx=o.u-p.u,dy=o.v-p.v,D=Math.hypot(dx,dy)||1;
    p.x+=(-p.u*.0011-p.v/r*.0011*w)*dt;p.y+=(-p.v*.0011+p.u/r*.0011*w)*dt;if(a.cool<=0){p.x+=dx/D*.0036*dt;p.y+=dy/D*.0036*dt}
    const V=Math.hypot(p.x,p.y),mx=p.rail>0?.062:.036;if(V>mx){p.x*=mx/V;p.y*=mx/V}p.x*=1-.006*dt;p.y*=1-.006*dt;p.u+=p.x*dt;p.v+=p.y*dt;
    const R=Math.hypot(p.u,p.v);if(R>.97){const c=p.u/R,s=p.v/R,vt=-p.x*s+p.y*c,q=vt||w*.01;p.u=c*.97;p.v=s*.97;const sp=Math.min(.058,Math.abs(q)*1.35+.012)*Math.sign(q);p.x=-s*sp-c*.006;p.y=c*sp-s*.006;if(p.rail<=0)snd('spin',.6);p.rail=16;const z=XY(p);if(Math.random()<.7)sparks.push({x:z[0],y:z[1]+8,px:z[0],py:z[1],vx:-p.x*46+rnd(-1,1),vy:rnd(-2.4,-.4),t:rnd(6,13),c:S.boss?'#ff9db0':'#a8fff4'})}
    if(p.rail>0)p.rail-=dt;p.s+=p.sp*dt;if(p.jump>0)p.jump=Math.max(0,p.jump-.06*dt)}
  if(a.cool>0){a.cool-=dt;return false}
  const A=XY(a),B=XY(b),dx=(B[0]-A[0]),dy=(B[1]-A[1])*1.6,d=Math.hypot(dx,dy);if(d>44)return false;
  const v=Math.hypot(a.x-b.x,a.y-b.y),n=[dx/(d||1),dy/(d||1)],q=rnd(.026,.036)+v*.25,t=rnd(-.014,.014);a.x=-n[0]*q-n[1]*t;a.y=-n[1]*q+n[0]*t;b.x=n[0]*q-n[1]*t;b.y=n[1]*q+n[0]*t;a.cool=rnd(9,17);
  const m=[(A[0]+B[0])/2,(A[1]+B[1])/2-4],big=v>.05||Math.random()<.22;spark(m[0],m[1],big?20:10);boom(m[0],m[1],big?.8:.45);S.shake=big?5:2.4;S.freeze=big?70:26;if(big){S.lines=.5;S.lx=m[0];S.ly=m[1];a.jump=b.jump=.8;cam.z*=1.07}return true}
function show(a,b,o={}){
  for(const p of[a,b]){const q=XY(p),t=trail[p.k];t.push([q[0],q[1]]);if(t.length>13)t.shift();const hot=o.hot===p.k||o.hot===2||p.rail>0;g.lineCap='round';for(const[w,c]of hot?[[27,`rgba(${AUR[p.k]},.42)`],[17,`rgba(${AUR[p.k]},.8)`],[7,'rgba(255,255,255,.95)']]:[[13,`rgba(${AUR[p.k]},.3)`]])for(let i=1;i<t.length;i++){const k=i/t.length;g.strokeStyle=c;g.lineWidth=w*k;g.beginPath();g.moveTo(t[i-1][0],t[i-1][1]+4);g.lineTo(t[i][0],t[i][1]+4);g.stroke()}}
  [a,b].sort((p,q)=>p.v-q.v).forEach(p=>{const q=XY(p),V=Math.hypot(p.x,p.y);drawTop(p.fr,q[0],q[1]-Math.sin(p.jump*Math.PI)*9,p.s,{fast:true,air:p.jump>.1,tilt:clamp(p.x*4,-.22,.22),s:.92+p.v*.1});void V})}
const follow=(a,b,z)=>{const A=XY(a),B=XY(b),d=Math.hypot(A[0]-B[0],A[1]-B[1]);aim((A[0]+B[0])/2,(A[1]+B[1])/2-8,z||clamp(1.72-d/260,1.12,1.6),.075)};

/* 倒數：3、2、1、GO SHOOT！兩邊的發射器一起拉緊。這段時間後端已經在算，玩家不用另外等 */
async function countdown(a,b){
  still0();
  const two=(u,go)=>{g.setTransform(K,0,0,K,0,0);g.fillStyle='rgba(8,12,34,.62)';g.fillRect(0,0,W,H);
    [[a,1,S.meDoll,AUR[0]],[b,-1,S.foeDoll,AUR[1]]].forEach(([fr,m,dl,c])=>{const x=m>0?90:W-90;g.save();g.beginPath();if(m>0){g.moveTo(0,0);g.lineTo(CX+22,0);g.lineTo(CX-22,H);g.lineTo(0,H)}else{g.moveTo(W,0);g.lineTo(CX+26,0);g.lineTo(CX-18,H);g.lineTo(W,H)}g.clip();const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,`rgba(${c},.75)`);q.addColorStop(1,`rgba(${c},.12)`);g.fillStyle=q;g.fillRect(0,0,W,H);streak(0,H,go?.6:.22,m,go?34:14);
      if(dl){const k=2.5/(dl.k||1),w=dl.width*k,h=dl.height*k;g.save();g.imageSmoothingEnabled=false;g.translate(x-m*18,182);if(m<0)g.scale(-1,1);g.drawImage(dl,-w/2,-h,w,h);g.restore();g.imageSmoothingEnabled=true}
      const y=go?212+u*u*60:212+Math.sin(u*Math.PI)*2;drawTop(fr,x+m*26,y+28,performance.now()/(go?14:120)*m,{s:1.55,air:true,fast:go});
      g.fillStyle='#101b38';g.fillRect(x+m*26-38,y-26,76,30);g.fillStyle=`rgb(${c})`;g.fillRect(x+m*26-35,y-23,70,24);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(x+m*26-35,y-23,70,6);g.fillStyle='#ffc52e';g.fillRect(x+m*26-8,y-17,16,12);
      const Lg=go?Math.min(1,u*3)*90:8+S.pull*7,hx=x+m*26-m*38;g.fillStyle='#e6edf7';g.fillRect(m>0?hx-Lg:hx,y-13,Lg,4);g.fillStyle='#ffd04a';g.fillRect(m>0?hx-Lg-10:hx+Lg,y-22,10,20);g.restore()});
    g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(CX+24,-4);g.lineTo(CX-20,H+4);g.stroke()};
  S.pull=0;
  for(const n of ['3','2','1']){S.pull++;S.shake=2;snd('beep',.7);voice('v'+n);call.textContent=n+'…';if(!await anim(430,u=>{two(u);const p=Math.min(1,u*5);S.big=[n,'#ffd04a',Math.round(150-out(p)*46),176];if(u<.2)lines(CX,H/2,.5)}))return false}
  S.big=null;call.textContent='GO SHOOT！';snd('go');voice('vgo');S.flash=.5;S.shake=6;return await anim(520,u=>{two(u,true);lines(CX,H/2,.55,'255,208,74');S.big=['GO SHOOT！','#ffd04a',Math.round(74-out(Math.min(1,u*5))*22),150,'#ffd04a']})&&(S.big=null,true);
}
/* 進場：從上方射進碗裡，落地就有速度 */
async function enter(a,b){
  const A=top0(a,0,-.55,.1),B=top0(b,1,.55,-.1);trail[0].length=trail[1].length=0;still0();cam.z=1.35;
  if(!await anim(330,(u,dt)=>{aim(CX,CY,1.05,.12);const e=u*u;for(const[p,m]of[[A,-1],[B,1]]){p.s+=p.sp*1.5*dt;const q=XY(p);drawTop(p.fr,lerp(CX+m*200,q[0],u),lerp(-40,q[1],e),p.s,{s:lerp(2.2,.95,u),air:u<.9,fast:true,tilt:-m*.4*(1-u)})}}))return null;
  A.x=.02;A.y=.03;B.x=-.02;B.y=-.03;for(const p of[A,B]){const q=XY(p);boom(q[0],q[1]+6,.6,AUR[p.k]);spark(q[0],q[1]+6,8)}S.shake=5;return[A,B];
}
/* 等後端回覆時就是真的在打 */
async function warm(a,b,busy){const p=await enter(a,b);if(!p)return null;while(busy())if(!await anim(220,(u,dt)=>{step(p[0],p[1],dt);follow(p[0],p[1]);show(p[0],p[1])}))return null;return p}
/* 分割畫面特寫 */
async function cutin(fr,dl,m,name){
  snd('launch');const c=AUR[m>0?0:1];return anim(560,u=>{g.setTransform(K,0,0,K,0,0);const i=out(Math.min(1,u*5)),o=u>.86?(u-.86)/.14:0,x0=(m>0?-W:W)*(1-i)+(m>0?W:-W)*o;g.fillStyle='rgba(6,8,24,.7)';g.fillRect(0,0,W,H);g.save();g.translate(x0,0);g.beginPath();g.moveTo(-60,96);g.lineTo(W+60,52);g.lineTo(W+60,206);g.lineTo(-60,250);g.closePath();g.fillStyle='#fff';g.fill();g.save();g.beginPath();g.moveTo(-60,102);g.lineTo(W+60,58);g.lineTo(W+60,200);g.lineTo(-60,244);g.closePath();g.clip();const q=g.createLinearGradient(0,60,0,240);q.addColorStop(0,`rgb(${c})`);q.addColorStop(1,'#101b38');g.fillStyle=q;g.fillRect(-60,0,W+120,H);streak(50,250,.75,m,44);
    const d=u*16*m;if(dl){const k=3.6/(dl.k||1),w=dl.width*k,h=dl.height*k;g.save();g.imageSmoothingEnabled=false;g.translate((m>0?92:W-92)+d,m>0?278:268);if(m<0)g.scale(-1,1);g.drawImage(dl,-w/2,-h,w,h);g.restore();g.imageSmoothingEnabled=true}
    drawTop(fr,(m>0?246:114)+d*1.8,146,performance.now()/13*m,{s:2.5,air:true,fast:true,tilt:-m*.16});g.restore();if(name){g.font='400 20px "PN Pixel","PN Pixel Full","Noto Sans TC",sans-serif';g.textAlign=m>0?'right':'left';g.lineWidth=6;g.lineJoin='round';g.strokeStyle='#101b38';const X=m>0?W-14:14;g.strokeText(name,X,m>0?84:226);g.fillStyle='#ffd04a';g.fillText(name,X,m>0?84:226)}g.restore()});
}
async function round(r,a,b,start,full,name){
  S.big=start?null:['GO SHOOT！','#ffd04a',46,150,'#ffd04a'];S.cheer=0;S.slow=1;if(!start){voice('vgo');snd('launch')}
  const P=start||await enter(a,b);S.big=null;if(!P)return false;const[A,B]=P,win=r.me?A:B,lose=r.me?B:A,m=r.me?1:-1;
  /* 纏鬥：撞滿次數就進決勝 */
  let hits=0;const need=full?4:2;if(!await anim(full?1900:1000,(u,dt)=>{if(step(A,B,dt))hits++;follow(A,B);show(A,B)}))return false;if(hits<need&&!await anim(300,(u,dt)=>{step(A,B,dt);follow(A,B);show(A,B)}))return false;
  /* 齒軌加速：贏的那顆繞齒軌衝刺，另一顆被逼在中間 */
  call.textContent=(r.me?'你的陀螺':'對手')+'咬住齒軌，加速！';snd('spin');const f0=Math.atan2(win.v,win.u),L0=[lose.u,lose.v],R0=Math.hypot(win.u,win.v),turn=full?1.55:1;S.lines=0;
  if(!await anim(full?620:420,(u,dt)=>{const f=f0+m*turn*TAU*u*(.45+.55*u),R=lerp(R0,.99,Math.min(1,u*4));win.u=Math.cos(f)*R;win.v=Math.sin(f)*R;win.s+=win.sp*2*dt;lose.u=lerp(L0[0],.06*Math.sin(u*22),Math.min(1,u*2));lose.v=lerp(L0[1],.05,Math.min(1,u*2));lose.s+=lose.sp*dt;const q=XY(win);for(let i=0;i<2;i++)sparks.push({x:q[0],y:q[1]+9,px:q[0],py:q[1],vx:rnd(-3,3),vy:rnd(-3.4,-.6),t:rnd(8,16),c:i?'#fff':`rgb(${AUR[win.k]})`});aim(lerp(q[0],CX,.45),lerp(q[1],CY,.5),1.3,.12);show(A,B,{hot:win.k});if(u>.3)S.lines=.3,S.lx=CX,S.ly=CY}))return false;
  if(full&&!await cutin(win.fr,r.me?S.meDoll:S.foeDoll,m,name))return false;
  /* 極限衝擊 */
  if(full)voice('vhit');call.textContent='極限衝擊！';const s0=[win.u,win.v],z=XY(lose);trail[win.k].length=0;
  if(!await anim(full?170:200,(u,dt)=>{const e=u*u;win.u=lerp(s0[0],lose.u,e*.86);win.v=lerp(s0[1],lose.v,e*.86);win.s+=win.sp*3*dt;lose.s+=lose.sp*dt;aim(z[0],z[1],full?1.95:1.55,.3);show(A,B,{hot:win.k});S.lines=.7;S.lx=z[0];S.ly=z[1];S.lc=AUR[win.k]}))return false;
  S.lc='';spark(z[0],z[1]-6,full?70:40);boom(z[0],z[1],full?2.6:1.6);boom(z[0],z[1],full?1.6:1,AUR[win.k]);S.shake=full?13:8;S.lines=1;S.lx=z[0];S.ly=z[1];if(full){S.neg=5;S.freeze=170;snd('burst')}else S.freeze=80;S.flash=full?0:.6;
  if(full){S.big=['極限衝擊','#ffd04a',54,150,`rgb(${AUR[win.k]})`]}
  return finish(r,win,lose,m,full)}
/* 收尾：依贏法演出，開頭是慢動作 */
async function finish(r,win,lose,m,full){
  const wp=XY(win),lp=XY(lose).slice(),nm=({停轉:'旋轉',出場:'擊飛',解體:'爆裂'}[r.how]||r.how)+'終結　+'+r.point,bits=r.how==='解體'?['c','a','r','t'].map((_,i)=>({x:lp[0],y:lp[1],vx:rnd(1.2,3.6)*(i%2?1:-1),vy:rnd(-6.4,-3.4),i})):null,eqL=r.me?S.foe.eqs[r.foe]:S.me.eqs[r.mine||0],pics=bits&&eqL.map(id=>PX_PART_NOW(id));let sw=win.s,sl=lose.s,hit=false,tt=false;S.cheer=r.me?1:2;S.slow=full?.38:.8;
  const goal=r.how==='極限'?pk(2):pk(m>0?1:0);
  const ok=await anim(full?1250:950,(u,dt)=>{
    if(u>.16&&!tt){tt=true;S.slow=1;S.big=[nm+' 分',r.me?'#ffd768':'#ff8f8f',34,64,r.me?'#ffd768':'#ff8f8f'];if(r.how==='極限')snd('perfect');else if(r.how!=='解體')snd(r.how==='停轉'?'stop':'out')}
    sw+=win.sp*1.2*dt;const back=out(Math.min(1,u*1.4)),W2=[lerp(wp[0],CX,back),lerp(wp[1],CY+4,back)];
    const L=()=>{
      if(r.how==='極限'||r.how==='出場'){const e=Math.min(1,u*1.55),far=r.how==='極限',px=lerp(lp[0],goal[0],e),py=lerp(lp[1],goal[1],e)-Math.sin(Math.PI*e)*(far?92:56);aim(px,py,1.35,.12);sl+=lose.sp*2*dt;if(e<1&&u>.03)for(let i=0;i<2;i++)sparks.push({x:px,y:py,px,py,vx:rnd(-1,1),vy:rnd(-1,1),t:rnd(6,14),c:`rgb(${AUR[lose.k]})`});drawTop(lose.fr,px,py,sl,{s:lerp(1,far?.5:.62,e),air:e<1,a:e>=1?clamp(1-(u-.68)*5,0,1):1,tilt:e*m*(far?6.3:4)});if(e>=1&&!hit){hit=true;spark(goal[0],goal[1],34,far?'#ffd768':undefined);boom(goal[0],goal[1],far?1.7:1.1,far?'255,208,74':'255,255,255');S.shake=8}}
      else if(bits){aim(lp[0],lp[1]-10,1.4,.1);if(!hit){hit=true;spark(lp[0],lp[1],50);boom(lp[0],lp[1],2,'255,155,61');S.shake=9}bits.forEach((p,i)=>{p.x+=p.vx*.8*dt;p.y+=p.vy*.8*dt;p.vy+=.2*dt;if(p.y>CY+40+i*5&&p.vy>0){p.vy*=-.42;p.vx*=.7;if(Math.abs(p.vy)<.7)p.vy=0}g.save();g.translate(p.x,p.y);g.rotate(u*9*(i%2?1:-1));g.drawImage(pics[i],-23,-23,46,46);g.restore()})}
      else{aim(lp[0],lp[1],1.55,.1);const k=Math.max(0,1-u*1.5);sl+=k*lose.sp*dt;drawTop(lose.fr,lp[0]+Math.sin(u*30)*5*k,lp[1],sl,{tilt:u<.66?Math.sin(u*36)*.34*u*1.5:.46*m});if(u>.66&&!hit){hit=true;boom(lp[0],lp[1]+6,.6);S.shake=3}}};
    if(lp[1]<W2[1])L();drawTop(win.fr,W2[0],W2[1],sw,{fast:true});if(lp[1]>=W2[1])L();
  });S.slow=1;S.big=null;return ok}

/* 發射台：力道條來回跑，按下去的位置就是力道 */
function launcher(fr,p,u,fired){
  g.setTransform(K,0,0,K,0,0);g.fillStyle='rgba(8,12,34,.62)';g.fillRect(0,0,W,H);if(fired)lines(CX,150,.5);const y=fired?140-u*u*210:140;
  if(S.meDoll){const k=2.7/(S.meDoll.k||1),w=S.meDoll.width*k,h=S.meDoll.height*k;g.save();g.imageSmoothingEnabled=false;g.drawImage(S.meDoll,58-w/2,232-h,w,h);g.restore();g.imageSmoothingEnabled=true}
  const X=CX+34;drawTop(fr,X,y+36,performance.now()/(fired?18:190),{s:2,air:true,fast:fired});
  g.fillStyle='#101b38';g.fillRect(X-52,y-40,104,38);g.fillStyle='#4a8ee0';g.fillRect(X-48,y-36,96,30);g.fillStyle='#a9d2ff';g.fillRect(X-48,y-36,96,7);g.fillStyle='#ffc52e';g.fillRect(X-12,y-29,24,16);
  const hx=X+52+(fired?Math.min(1,u*3)*120:0);g.fillStyle='#e6edf7';g.fillRect(X+52,y-23,Math.max(0,hx-X-52),5);g.fillStyle='#e0475c';g.fillRect(hx,y-32,13,24);
  if(!fired){const bx=34,bw=W-68,by=258;g.fillStyle='#fff';g.fillRect(bx-5,by-5,bw+10,28);g.fillStyle='#101b38';g.fillRect(bx-3,by-3,bw+6,24);g.fillStyle='#3a4b80';g.fillRect(bx,by,bw,18);g.fillStyle='#ffc52e';g.fillRect(bx+bw*.62,by,bw*.3,18);g.fillStyle='#3fd08a';g.fillRect(bx+bw*.72,by,bw*.1,18);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(bx,by,bw,5);g.fillStyle='#fff';g.fillRect(Math.round(bx+bw*p)-3,by-9,6,36);g.fillStyle='#e0475c';g.fillRect(Math.round(bx+bw*p)-1,by-7,2,32)}
}
/* 指針落點換成力道：綠色 100，離綠色越遠越低 */
const power=p=>Math.round(clamp(100-Math.max(0,Math.abs(p-.77)-.05)*190,0,100));

window.PX_BATTLE={
  /* o：me{name,eqs,names,look}、foe{name,eqs,boss}、fire(力道)→結果或 null */
  async open(o){
    const id=++run;const mq=o.me.eqs||[o.me.eq];o.me.eqs=mq;S={me:o.me,foe:o.foe,boss:!!o.foe.boss,shake:0,flash:0,big:null,cheer:0,fast:false,slow:1,freeze:0,neg:0,lines:0};sparks.length=rings.length=0;still0();if(window.SFX&&SFX.voices)SFX.voices(['v3','v2','v1','vgo','vhit','vwin']);T('me').textContent=o.me.name;T('foe').textContent=o.foe.name;call.textContent='';foot.innerHTML='';dlg.classList.toggle('boss',S.boss);if(!dlg.open)dlg.showModal();frame();after();
    /* 圖沒抓到也先開始，最多等 0.4 秒 */await Promise.race([PX_TOP_LOAD([...mq,...o.foe.eqs]),new Promise(q=>setTimeout(q,400))]);if(id!==run)return;const as=mq.map(PX_TOP_FRAMES),a=as[0],bs=o.foe.eqs.map(PX_TOP_FRAMES);S.meDoll=o.me.look?doll(o.me.look):null;S.foeDoll=doll(S.boss?BOSS:NPC);
    T('me').textContent=o.me.name;T('foe').textContent=o.foe.name;T('score').textContent='0：0';dlg.classList.toggle('boss',S.boss);if(!dlg.open)dlg.showModal();
    const btn=(t,k,go)=>`<button type="button" class="av-btn${go?' go':''}" data-b="${k}">${t}</button>`;
    const ask=()=>new Promise(ok=>{let p=0;const t0=performance.now();call.textContent=S.boss?`${o.foe.name}：「讓我看看你組的陀螺。」`:'指針到綠色時按下去，力道最強。';foot.innerHTML=btn('先不打','quit')+btn('發射！','fire',1);foot.querySelector('[data-b=fire]').focus();
      const go=t=>{if(id!==run||!dlg.open)return ok(null);p=.5+.5*Math.sin((t-t0)/420-1.57);frame();launcher(a,p,0,false);after();S.raf=requestAnimationFrame(go)};S.raf=requestAnimationFrame(go);
      foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;cancelAnimationFrame(S.raf);foot.onclick=null;ok(b.dataset.b==='fire'?power(p):null)}});
    let r=null,first=null;
    for(let pw=null;!r;){
      if(pw===null)pw=await ask();if(id!==run)return;if(pw===null){run++;dlg.close();return}
      foot.innerHTML='';const word=pw>=95?'力道完美！':pw>=70?'力道很好！':'力道普通。';call.textContent=word+'準備…';snd(pw>=95?'perfect':'clack');const job=o.fire(pw);
      let wait=true;job.then(()=>wait=false,()=>wait=false);foot.innerHTML='';if(!await countdown(a,bs[0])||id!==run)return;S.big=null;snd('launch');foot.innerHTML='';call.textContent=S.boss&&mq.length<2?`${o.foe.name}第 1 顆上場`:mq.length>1?'兩邊的第 1 顆進場':'兩顆陀螺進場';first=await warm(a,bs[0],()=>wait);
      r=await job;if(id!==run)return;
      if(!r){call.textContent=o.error()||'沒有成功，請再試一次。';foot.innerHTML=btn('關閉','quit')+btn('再試一次','again',1);const k=await new Promise(ok=>{foot.onclick=e=>{const b=e.target.closest('[data-b]');if(b){foot.onclick=null;ok(b.dataset.b)}}});if(k==='quit'){run++;dlg.close();return}}
    }
    foot.innerHTML=btn('兩倍速','fast')+btn('看結果','skip');foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;if(b.dataset.b==='fast'){S.fast=!S.fast;b.textContent=S.fast?'一倍速':'兩倍速'}else{run++;foot.onclick=null}};
    const s=[0,0];const id2=run;for(let i=0;i<r.rounds.length&&run===id2;i++){const x=r.rounds[i];const mi=x.mine||0;call.textContent=`第 ${i+1} 局`+(mq.length>1?`，你的第 ${mi+1} 顆${o.me.names&&o.me.names[mi]?'「'+o.me.names[mi]+'」':''}對第 ${x.foe+1} 顆`:S.boss?`，${o.foe.name}第 ${x.foe+1} 顆`:'');const last=i===r.rounds.length-1,nm=x.me?(o.me.names&&o.me.names[mi])||o.me.name:o.foe.name;if(!await round(x,as[mi],bs[x.foe],i?null:first,!i||last,nm))break;s[x.me?0:1]+=x.point;T('score').textContent=s.join('：')}
    if(!dlg.open)return;run++;still0();rings.length=0;S.slow=1;S.freeze=S.neg=S.lines=0;S.big=[r.win?'勝利！':'落敗',r.win?'#ffd768':'#c9d6f3',62,96,r.win?'#ffd768':'#7f92c4'];voice('vwin');S.cheer=r.win?1:2;S.shake=0;snd(r.win?'win':'lose');if(r.win)for(let i=0;i<4;i++)spark(rnd(60,300),rnd(60,130),16,['#ffd768','#5bd6ff','#ff8fb0','#8fe39a'][i]);
    T('score').textContent=r.score.join('：');call.innerHTML=o.summary(r);foot.innerHTML=btn('完成','done',1);foot.querySelector('button').focus();foot.onclick=()=>dlg.close();const id3=run;(async()=>{while(dlg.open&&run===id3)await anim(1000,()=>{drawTop(r.win?as[(r.rounds[r.rounds.length-1]||{}).mine||0]:bs[(r.rounds[r.rounds.length-1]||{}).foe||0],CX,CY+14,performance.now()/22,{s:1.5,fast:true})})})();
  },
  busy:()=>dlg.open
};
dlg.addEventListener('close',()=>{run++;foot.onclick=null;window.dispatchEvent(new Event('wanye:battle-closed'))});
})();
