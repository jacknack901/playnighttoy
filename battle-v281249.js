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
dlg.innerHTML=`<div class="bt-head"><span data-t="me"></span><b data-t="score" aria-live="polite">0：0</b><span data-t="foe"></span></div><canvas width="${W*K}" height="${H*K}" role="img" aria-label="對戰場地"></canvas><div class="bt-line" aria-hidden="true"></div><p class="bt-call" role="status"></p><div class="bt-foot"></div>`;
document.body.append(dlg);
const cv=dlg.querySelector('canvas'),g=cv.getContext('2d'),call=dlg.querySelector('.bt-call'),foot=dlg.querySelector('.bt-foot'),T=k=>dlg.querySelector(`[data-t="${k}"]`);
let run=0,S=null;
/* v28.14.32 場地和發射器是自己建 3D 模型再打光算出來的圖（assets/arena）。圖還沒到就先用下面手繪的場地，不會空等 */
const IM={};const art=()=>{for(const k of['base','boss','body','cord'])if(!IM[k]){const i=IM[k]=new Image();i.src=`./assets/arena/${k}.webp?v=281432c`}},got=k=>IM[k]&&IM[k].complete&&IM[k].naturalWidth?IM[k]:null;
/* 兩邊的三顆：亮著的在場上，暗的打完了 */
const lineup=(m,f)=>{const e=dlg.querySelector('.bt-line'),h=l=>l.map(q=>`<canvas data-top="${esc(q.join())}" aria-hidden="true"></canvas>`).join('');e.innerHTML=`<div class="a">${h(m)}</div><i>VS</i><div class="b">${h(f)}</div>`;e.querySelectorAll('canvas').forEach(c=>window.PX_TOP&&PX_TOP(c.dataset.top.split(','),c))},onNow=(i,j)=>dlg.querySelectorAll('.bt-line div').forEach((d,k)=>[...d.children].forEach((c,n)=>c.className=n===(k?j:i)?'on':''));

/* ---- 場地 v28.12.99 ----
 * 結構照實體戰鬥盤的樣子：方形白色塑膠盤、圓形的碗、中間一圈稜線、後半圈一條有齒的加速軌、前面一排三個出場區（中間最寬 3 分，兩角 2 分）。
 * u、v 是盤面座標（碗的半徑＝1，v 往前是正），PR() 換成畫面座標。圖案自己畫，沒有任何商標。 */
const PR=(u,v,h=0)=>[CX+u*RX,CY+v*RY-h],DEG=Math.PI/180;
const pk=i=>i===2?PR(0,1.17):PR(i?.93:-.93,.93);
/* 前面是出場區，沒有牆也沒有軌道，陀螺會被一道矮坎擋回來 */
const edge=(u,v)=>v>.22*Math.hypot(u,v)?.87:.97;
const field=boss=>field[boss?'b':'a']||(field[boss?'b':'a']=(()=>{
  const c=document.createElement('canvas');c.width=W*Q;c.height=H*Q;const x=c.getContext('2d');x.scale(Q,Q);
  const lin=(y0,y1,...s)=>{const q=x.createLinearGradient(0,y0,0,y1);s.forEach((v,i)=>q.addColorStop(i/(s.length-1),v));return q},el=(u,rx,ry,f,dy=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(CX+u,CY+dy,rx,ry,0,0,TAU);x.fill()};
  const C=boss?{sky:['#12061c','#40174f'],flo:['#2a1038','#0d0514'],lamp:'255,110,150',top:['#4a4458','#2c2838'],side:['#1c1926','#0a0910'],wall:['#5b546c','#2a2636'],bowl:['#1a1722','#3a3548','#575068'],ridge:'255,255,255',rail:['#7a0f1e','#ff3d55','#ff9aa6'],pit:['#08070c','#2a2434'],ink:'#0c0a12'}
    :{sky:['#0a1130','#24489a'],flo:['#1a2f66','#0a1230'],lamp:'150,210,255',top:['#ffffff','#dfe5ee'],side:['#aab4c4','#6c7788'],wall:['#eef2f7','#a9b4c4'],bowl:['#b9c3d1','#dde3eb','#f6f8fb'],ridge:'70,84,110',rail:['#0b6b34','#22c463','#a4f5c0'],pit:['#59647a','#c3ccd9'],ink:'#39445a'};
  /* 會場 */x.fillStyle=lin(0,96,...C.sky);x.fillRect(0,0,W,100);x.fillStyle=lin(92,H,...C.flo);x.fillRect(0,92,W,H);
  for(let r=0;r<4;r++)for(let i=-1;i<34;i++){const px=i*11.4+(r%2)*5.7+Math.sin(i*7+r)*1.6,py=40+r*13+Math.sin(i*3+r*2)*1.4;const v=.16+r*.07;x.fillStyle=`rgba(4,6,20,${.5+r*.12})`;x.beginPath();x.arc(px,py,4.3,0,TAU);x.fill();x.fillRect(px-6,py+3,12,14);if((i*5+r*3)%7===0){x.fillStyle=`rgba(${C.lamp},${v+.35})`;x.fillRect(px-1,py-9,2,7)}}
  x.fillStyle='rgba(8,10,28,.55)';x.fillRect(0,86,W,8);for(let i=0;i<12;i++){x.fillStyle=i%2?`rgba(${C.lamp},.55)`:'rgba(255,208,74,.65)';x.fillRect(i*30+4,88,22,3)}
  for(const p of[38,120,240,322]){const q=x.createLinearGradient(p,0,CX+(p-CX)*.45,150);q.addColorStop(0,`rgba(${C.lamp},.5)`);q.addColorStop(1,`rgba(${C.lamp},0)`);x.fillStyle=q;const e=CX+(p-CX)*.45;x.beginPath();x.moveTo(p-4,0);x.lineTo(p+4,0);x.lineTo(e+36,170);x.lineTo(e-36,170);x.fill()}
  /* 方形盤身：四角切圓，前緣比較厚 */
  const path=(l,rad,h=0,dy=0)=>{const q=l.map(p=>{const a=PR(p[0],p[1],h);return[a[0],a[1]+dy]}),n=q.length;x.beginPath();q.forEach((p,i)=>{const a=q[(i+n-1)%n],b=q[(i+1)%n],k=l[i][2]??rad,m=t=>{const d=Math.hypot(t[0]-p[0],t[1]-p[1]),z=Math.min(.5,k/d);return[p[0]+(t[0]-p[0])*z,p[1]+(t[1]-p[1])*z]},u=m(a),v=m(b);i?x.lineTo(...u):x.moveTo(...u);x.quadraticCurveTo(...p,...v)});x.closePath()};
  const BODY=[[-1.17,-1.16],[1.17,-1.16],[1.21,1.36],[-1.21,1.36]];
  x.fillStyle='rgba(0,0,0,.5)';path(BODY,34,0,20);x.fill();x.fillStyle=lin(CY,CY+RY*1.36+14,...C.side);path(BODY,34,0,13);x.fill();x.fillStyle=lin(CY-RY*1.2,CY+RY*1.36,C.top[1],C.top[0],C.top[1]);path(BODY,34);x.fill();x.lineWidth=1.4;x.strokeStyle='rgba(255,255,255,.8)';path(BODY.map(p=>[p[0]*.985,p[1]*.985]),32);x.stroke();
  /* 四個角的卡扣 */[[-1.06,-1.02],[1.06,-1.02]].forEach(([u,v])=>{const p=PR(u,v);x.fillStyle=C.side[0];x.beginPath();x.ellipse(p[0],p[1],7,4.4,0,0,TAU);x.fill();x.fillStyle=C.top[0];x.beginPath();x.ellipse(p[0],p[1]-1.2,6,3.6,0,0,TAU);x.fill();x.fillStyle=C.side[0];x.beginPath();x.ellipse(p[0],p[1]-1.2,2.4,1.4,0,0,TAU);x.fill()});
  /* 出場區：在盤身上挖出來的凹槽 */
  const arc=(a0,a1,k,h=0)=>{const l=[];for(let i=0;i<=22;i++){const a=(a0+(a1-a0)*i/22)*DEG;l.push(PR(Math.cos(a)*k,Math.sin(a)*k,h))}return l},poly=(l,f)=>{x.fillStyle=f;x.beginPath();l.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill()};
  const pit=(a0,a1,out)=>{const inn=arc(a0,a1,.97),o=out.map(p=>PR(p[0],p[1])),all=inn.concat(o);x.save();x.lineJoin='round';x.lineWidth=5;x.strokeStyle=C.top[0];x.beginPath();all.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.stroke();x.lineWidth=1.2;x.strokeStyle=C.ink;x.stroke();x.clip();x.fillStyle=C.pit[0];x.fillRect(0,0,W,H);/* 槽底往下沉，露出後壁 */x.translate(0,8);poly(all,lin(CY+RY*.3,CY+RY*1.3,C.pit[0],C.pit[1]));x.restore()};
  pit(57,123,[[-.55,1.24],[-.46,1.285],[.46,1.285],[.55,1.24]]);pit(13,49,[[.68,1.24],[.76,1.285],[1.0,1.285],[1.115,1.2],[1.14,1.05],[1.14,.3],[1.09,.22]]);pit(131,167,[[-1.09,.22],[-1.14,.3],[-1.14,1.05],[-1.115,1.2],[-1.0,1.285],[-.76,1.285],[-.68,1.24]]);
  x.textAlign='center';const no=(t,u,v,z)=>{const p=PR(u,v);x.save();x.translate(p[0],p[1]+8);x.scale(1,.62);x.font=`900 ${z}px "Noto Sans TC",sans-serif`;x.fillStyle=boss?'rgba(255,90,110,.85)':'rgba(24,120,66,.8)';x.fillText(t,0,z*.36);x.restore()};no('3',0,1.15,24);no('2',.93,.97,20);no('2',-.93,.97,20);
  /* 碗：外牆 → 斜坡 → 稜線 → 平台 */
  el(0,RX+1.5,RY+1.5,C.ink);{const q=x.createRadialGradient(CX,CY+RY*.25,RY*.2,CX,CY,RX);q.addColorStop(0,C.bowl[2]);q.addColorStop(.55,C.bowl[1]);q.addColorStop(1,C.bowl[0]);x.save();x.translate(CX,CY);x.scale(1,RY/RX);x.translate(-CX,-CY);x.fillStyle=q;x.beginPath();x.arc(CX,CY,RX,0,TAU);x.fill();x.restore()}
  /* 後半圈的牆，有厚度和反光 */const wall=(a0,a1)=>{const A=arc(a0,a1,1.0,0),B=arc(a0,a1,1.035,11).reverse();poly(A.concat(B),lin(CY-RY-12,CY+RY*.4,...C.wall));x.lineWidth=1.6;x.strokeStyle='#fff';x.globalAlpha=boss?.35:.95;x.beginPath();B.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();x.globalAlpha=1;x.lineWidth=.8;x.strokeStyle=C.ink;x.beginPath();A.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()};wall(167,373);
  /* 出場區之間的兩段矮牆 */for(const[a,b]of[[49,57],[123,131]]){const A=arc(a,b,.95,0),B=arc(a,b,1.03,9).reverse();poly(arc(a,b,1.05,-3).concat(arc(a,b,1.03,9).reverse()),C.side[0]);poly(A.concat(B),lin(CY+RY*.6,CY+RY,C.wall[0],C.wall[1]))}
  /* 出場區前面的矮坎 */x.lineCap='round';for(const[a,b]of[[57,123],[13,49],[131,167]]){const l=arc(a,b,.955);x.lineWidth=5;x.strokeStyle=C.wall[1];x.beginPath();l.forEach((p,i)=>i?x.lineTo(p[0],p[1]+1.4):x.moveTo(p[0],p[1]+1.4));x.stroke();x.lineWidth=2.6;x.strokeStyle=C.top[0];x.beginPath();l.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()}
  /* 稜線：直徑約碗的 0.58 */const rg=(k,w,f,dy)=>{x.lineWidth=w;x.strokeStyle=f;x.beginPath();x.ellipse(CX,CY+dy,RX*k,RY*k,0,0,TAU);x.stroke()};rg(.58,4,`rgba(${C.ridge},.16)`,3);rg(.58,1.6,boss?'rgba(255,255,255,.3)':'rgba(255,255,255,.95)',1.4);rg(.56,1,`rgba(${C.ridge},.22)`,3.6);el(0,RX*.55,RY*.55,boss?'rgba(255,255,255,.05)':'rgba(255,255,255,.4)',4);rg(.2,.8,`rgba(${C.ridge},.18)`,4);
  /* 打過的刮痕 */x.save();x.beginPath();x.ellipse(CX,CY+2,RX*.86,RY*.86,0,0,TAU);x.clip();for(let i=0;i<40;i++){const a=i*2.4,k=.16+(i*37%60)/84;x.strokeStyle=`rgba(${C.ridge},${.05+i%4*.03})`;x.lineWidth=.6;x.beginPath();x.ellipse(CX,CY+3,RX*k,RY*k,0,a,a+.4+i%3*.3);x.stroke()}x.restore();
  /* 加速軌：後半圈貼著牆，兩端往內收。先畫影子、軌身，再畫一顆一顆的齒 */
  const R=[];for(let i=0;i<=150;i++){const t=i/150,a=(141+258*t)*DEG,e=Math.max(0,Math.max(.11-t,t-.89)/.11);R.push([Math.cos(a)*(.925-.13*e*e),Math.sin(a)*(.925-.13*e*e)])}
  const rl=(h,w,f)=>{x.lineWidth=w;x.strokeStyle=f;x.beginPath();R.forEach((p,i)=>{const q=PR(p[0],p[1],h);i?x.lineTo(...q):x.moveTo(...q)});x.stroke()};x.lineJoin='round';rl(-3,10,'rgba(10,20,30,.26)');rl(0,9,C.rail[0]);rl(2.4,8,C.rail[1]);
  for(let i=1;i<R.length;i++){const p=R[i],n=Math.hypot(...p),u=[p[0]/n,p[1]/n],a=PR(p[0]-u[0]*.052,p[1]-u[1]*.052,2.4),b=PR(p[0]-u[0]*.012,p[1]-u[1]*.012,2.4);x.lineCap='butt';x.lineWidth=1.9;x.strokeStyle=i%2?C.rail[1]:C.rail[0];x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()}
  x.lineCap='round';x.lineWidth=1.3;x.strokeStyle=C.rail[2];x.beginPath();R.forEach((p,i)=>{const n=Math.hypot(...p),q=PR(p[0]+p[0]/n*.026,p[1]+p[1]/n*.026,4);i?x.lineTo(...q):x.moveTo(...q)});x.stroke();
  return c})());
/* 軌道發光：有陀螺咬住的時候亮起來 */
function glow(a,l,al){g.save();g.lineCap='round';for(const[w,c]of[[13,`rgba(${S.boss?'255,80,100':'90,255,150'},${al*.35})`],[5,`rgba(${S.boss?'255,190,200':'215,255,225'},${al})`]]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();let on=false;for(let i=0;i<=30;i++){const t=a-l*i/30,d=((t/DEG)%360+360)%360;if(d>39&&d<141){on=false;continue}const p=PR(Math.cos(t)*.925,Math.sin(t)*.925,2);on?g.lineTo(...p):g.moveTo(...p);on=true}g.stroke()}g.restore()}
/* 護罩：畫在陀螺後面，只蓋背面 */
const glass=()=>{if(got(S.boss?'boss':'base'))return;g.save();g.lineWidth=1.4;g.strokeStyle='rgba(255,255,255,.6)';g.fillStyle='rgba(200,230,255,.1)';const l=[];for(let i=0;i<=20;i++){const a=(190+160*i/20)*DEG;l.push([Math.cos(a)*1.05,Math.sin(a)*1.05])}g.beginPath();l.forEach((p,i)=>{const q=PR(p[0],p[1],11);i?g.lineTo(...q):g.moveTo(...q)});l.slice().reverse().forEach(p=>g.lineTo(...PR(p[0]*.94,p[1]*.94,44)));g.closePath();g.fill();g.stroke();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=4;for(const u of[-.62,-.5]){g.beginPath();g.moveTo(...PR(u,-.86,36));g.lineTo(...PR(u-.09,-.8,16));g.stroke()}g.restore()};

/* 場上的陀螺直徑約是碗的 13%，跟實體的比例一樣（以前是 19%）。特寫、發射台不受影響 */
const F=.7;
function drawTop(fr,x,y,spin,o={}){
  const s=(o.s||1)*1.3,an=spin*1.5/24*TAU,w=46*s,h=46*s*.62,put=(im,a,dy)=>{g.save();g.translate(0,dy);g.scale(1,.62);g.rotate(a);g.drawImage(im,-w/2,-w/2,w,w);g.restore()};
  if(!o.air){g.fillStyle='rgba(15,20,45,.36)';g.beginPath();g.ellipse(x+2,y+10*s,18*s,7.4*s,0,0,TAU);g.fill()}
  g.save();g.translate(x,y);if(o.tilt)g.rotate(o.tilt);if(o.a!==undefined)g.globalAlpha=o.a;
  g.imageSmoothingEnabled=true;const q=g.createLinearGradient(-5*s,0,5*s,0);q.addColorStop(0,'#1c2233');q.addColorStop(.4,'#aeb7c8');q.addColorStop(1,'#1c2233');g.fillStyle=q;g.beginPath();g.moveTo(-6*s,4*s);g.lineTo(6*s,4*s);g.lineTo(2*s,12.5*s);g.lineTo(-2*s,12.5*s);g.fill();
  for(const k of[4,2.6,1.3])put(fr.dark,an,k*s);put(fr.img,an,0);
  /* 轉得快的時候疊上前兩格，看起來像真的在高速旋轉 */if(o.fast){const a0=g.globalAlpha;g.globalAlpha=a0*.5;put(fr.img,an+.79,0);g.globalAlpha=a0*.34;put(fr.img,an+1.83,0);g.globalAlpha=a0}
  if(o.fast){g.strokeStyle='rgba(255,255,255,.38)';g.lineWidth=1.1*s;for(let k=0;k<3;k++){g.beginPath();g.ellipse(0,0,w*.5,h*.5,0,spin*1.3+k*2.1,spin*1.3+k*2.1+.8);g.stroke()}}g.restore();
}
const snd=(n,v)=>window.SFX&&SFX(n,v),voice=n=>window.SFX&&SFX.voice?SFX.voice(n):false,AUR=['90,190,255','255,96,70'];
function people(){if(got('base'))return;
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
  g.drawImage(got(S.boss?'boss':'base')||field(S.boss),0,0,W,H);g.imageSmoothingEnabled=true;people();g.imageSmoothingEnabled=true;glass();
}
function after(){
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=.07;if(r.t>=1){rings.splice(i,1);continue}const e=1-Math.pow(1-r.t,3);g.strokeStyle=`rgba(${r.c},${1-r.t})`;g.lineWidth=(1-r.t)*9*r.z;g.beginPath();g.ellipse(r.x,r.y,e*74*r.z,e*44*r.z,0,0,TAU);g.stroke()}
  g.lineCap='round';for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.px=p.x;p.py=p.y;p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.t--;g.strokeStyle=p.c;g.lineWidth=p.t>10?2:1.2;g.beginPath();g.moveTo(p.px-p.vx,p.py-p.vy);g.lineTo(p.x,p.y);g.stroke();if(p.t<=0)sparks.splice(i,1)}
  g.setTransform(K,0,0,K,0,0);
  if(S.lines>0){const q=scr(S.lx,S.ly);lines(q[0],q[1],Math.min(.85,S.lines),S.lc||'255,255,255');S.lines-=.05}
  if(S.flash>0){g.fillStyle=`rgba(255,255,255,${S.flash})`;g.fillRect(0,0,W,H);S.flash-=.09}
  if(S.neg>0){S.neg--;const q=scr(S.lx,S.ly),c=S.nc||AUR[0],n=S.neg;g.fillStyle=n>5?'#fff':'#070a1c';g.fillRect(0,0,W,H);lines(q[0],q[1],1,n>5?'7,10,28':'255,255,255',64,46);g.save();g.translate(...q);g.rotate(-.5);for(const k of[0,1]){g.rotate(k*1.15);const L=330*(1-n/14),w=n>5?7:15;for(const[z,f]of[[w,`rgb(${c})`],[w*.42,'#fff']]){g.fillStyle=f;g.beginPath();g.moveTo(-L,0);g.lineTo(0,-z);g.lineTo(L,0);g.lineTo(0,z);g.fill()}}g.restore();if(S.ntops)S.ntops(q)}
  if(S.big)title(...S.big)}
const scr=(x,y)=>{const z=cam.z,hw=W/2/z,hh=H/2/z;return[(x-clamp(cam.x,hw,W-hw))*z+W/2,(y-clamp(cam.y,hh,H-hh))*z+H/2]};
/* 斜體大字，後面墊一條斜切色帶 */
function title(t,c,s=40,y=140,band){g.save();g.translate(CX,y);g.transform(1,-.09,-.16,1,0,0);if(band){g.fillStyle='rgba(12,16,40,.82)';g.fillRect(-W,-s*.92,W*2,s*1.34);g.fillStyle=band;g.fillRect(-W,-s*.92,W*2,3);g.fillRect(-W,s*.42-3,W*2,3)}g.font=`400 ${s}px "PN Pixel","PN Pixel Full","Noto Sans TC",sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=s*.3;g.strokeStyle='#101b38';g.strokeText(t,0,0);g.lineWidth=s*.13;g.strokeStyle='#fff';g.strokeText(t,0,0);g.fillStyle=c;g.fillText(t,0,0);g.restore()}
/* 跑一段動畫；換場或跳過時立刻結束。S.freeze：定格幾毫秒，S.slow：慢動作倍率 */
const anim=(ms,f)=>new Promise(done=>{const id=run;let u=0,l=performance.now();const go=t=>{if(id!==run)return done(false);let dt=Math.min(60,t-l);l=t;if(S.freeze>0){S.freeze-=dt*(S.fast?2.2:1);if(S.neg>0||S.shake>0||S.lines>0){}dt=0}u=Math.min(1,u+dt/ms*(S.fast?2.2:1)*(S.slow||1));try{frame();f(u,dt/16.7*(S.fast?2.2:1)*(S.slow||1));after()}catch(e){if(!anim.err){anim.err=1;console.error('陀螺畫面',e)}}u<1?requestAnimationFrame(go):done(true)};requestAnimationFrame(go)});
const lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,out=u=>1-Math.pow(1-u,3);

/* ---- 物理：u、v 是碗裡的位置（-1～1） ---- */
const XY=p=>[CX+p.u*RX*.9,CY+3+p.v*RY*.9];
const top0=(fr,k,u,v)=>({fr,k,u,v,x:0,y:0,s:0,cool:0,rail:0,jump:0,sp:k?-1.7:1.7});
function step(a,b,dt){
  for(const[p,o]of[[a,b],[b,a]]){const r=Math.hypot(p.u,p.v)||.01,w=p.k?-1:1,dx=o.u-p.u,dy=o.v-p.v,D=Math.hypot(dx,dy)||1;
    p.x+=(-p.u*.0011-p.v/r*.0011*w)*dt;p.y+=(-p.v*.0011+p.u/r*.0011*w)*dt;if(a.cool<=0){p.x+=dx/D*.0036*dt;p.y+=dy/D*.0036*dt}
    const V=Math.hypot(p.x,p.y),mx=p.rail>0?.062:.036;if(V>mx){p.x*=mx/V;p.y*=mx/V}p.x*=1-.006*dt;p.y*=1-.006*dt;p.u+=p.x*dt;p.v+=p.y*dt;
    const R=Math.hypot(p.u,p.v),E=edge(p.u,p.v);if(R>E&&E<.9){const c=p.u/R,s=p.v/R,vn=p.x*c+p.y*s;p.u=c*E;p.v=s*E;if(vn>0){p.x-=c*vn*1.8;p.y-=s*vn*1.8}}else if(R>E){const c=p.u/R,s=p.v/R,vt=-p.x*s+p.y*c,q=vt||w*.01;p.u=c*.97;p.v=s*.97;const sp=Math.min(.058,Math.abs(q)*1.35+.012)*Math.sign(q);p.x=-s*sp-c*.006;p.y=c*sp-s*.006;if(p.rail<=0)snd('spin',.6);p.rail=16;const z=XY(p);if(Math.random()<.7)sparks.push({x:z[0],y:z[1]+8,px:z[0],py:z[1],vx:-p.x*46+rnd(-1,1),vy:rnd(-2.4,-.4),t:rnd(6,13),c:S.boss?'#ff9db0':'#a8fff4'})}
    if(p.rail>0)p.rail-=dt;p.s+=p.sp*dt;if(p.jump>0)p.jump=Math.max(0,p.jump-.06*dt)}
  if(a.cool>0){a.cool-=dt;return false}
  const A=XY(a),B=XY(b),dx=(B[0]-A[0]),dy=(B[1]-A[1])*1.6,d=Math.hypot(dx,dy);if(d>44*F)return false;
  const v=Math.hypot(a.x-b.x,a.y-b.y),n=[dx/(d||1),dy/(d||1)],q=rnd(.026,.036)+v*.25,t=rnd(-.014,.014);a.x=-n[0]*q-n[1]*t;a.y=-n[1]*q+n[0]*t;b.x=n[0]*q-n[1]*t;b.y=n[1]*q+n[0]*t;a.cool=rnd(9,17);
  const m=[(A[0]+B[0])/2,(A[1]+B[1])/2-4],big=v>.05||Math.random()<.22;spark(m[0],m[1],big?20:10);boom(m[0],m[1],big?.8:.45);S.shake=big?5:2.4;S.freeze=big?70:26;if(big){S.lines=.5;S.lx=m[0];S.ly=m[1];a.jump=b.jump=.8;cam.z*=1.04}return true}
function show(a,b,o={}){
  for(const p of[a,b]){const q=XY(p),t=trail[p.k];t.push([q[0],q[1]]);if(t.length>13)t.shift();const hot=o.hot===p.k||o.hot===2||p.rail>0;g.lineCap='round';for(const[w,c]of hot?[[19,`rgba(${AUR[p.k]},.42)`],[12,`rgba(${AUR[p.k]},.8)`],[5,'rgba(255,255,255,.95)']]:[[9,`rgba(${AUR[p.k]},.3)`]])for(let i=1;i<t.length;i++){const k=i/t.length;g.strokeStyle=c;g.lineWidth=w*k;g.beginPath();g.moveTo(t[i-1][0],t[i-1][1]+4);g.lineTo(t[i][0],t[i][1]+4);g.stroke()}}
  [a,b].sort((p,q)=>p.v-q.v).forEach(p=>{const q=XY(p),V=Math.hypot(p.x,p.y);drawTop(p.fr,q[0],q[1]-Math.sin(p.jump*Math.PI)*9,p.s,{fast:true,air:p.jump>.1,tilt:clamp(p.x*4,-.22,.22),s:(.92+p.v*.1)*F});void V})}
const follow=(a,b,z)=>{const A=XY(a),B=XY(b),d=Math.hypot(A[0]-B[0],A[1]-B[1]);aim((A[0]+B[0])/2,(A[1]+B[1])/2-8,z||clamp(1.3-d/420,1,1.22),.075)};

/* 倒數：3、2、1、GO SHOOT！兩邊的發射器一起拉緊。這段時間後端已經在算，玩家不用另外等 */
async function countdown(a,b){
  still0();
  const two=(u,go)=>{g.setTransform(K,0,0,K,0,0);g.fillStyle='rgba(8,12,34,.62)';g.fillRect(0,0,W,H);
    [[a,1,S.meDoll,AUR[0]],[b,-1,S.foeDoll,AUR[1]]].forEach(([fr,m,dl,c])=>{const x=m>0?90:W-90;g.save();g.beginPath();if(m>0){g.moveTo(0,0);g.lineTo(CX+22,0);g.lineTo(CX-22,H);g.lineTo(0,H)}else{g.moveTo(W,0);g.lineTo(CX+26,0);g.lineTo(CX-18,H);g.lineTo(W,H)}g.clip();const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,`rgba(${c},.75)`);q.addColorStop(1,`rgba(${c},.12)`);g.fillStyle=q;g.fillRect(0,0,W,H);streak(0,H,go?.6:.22,m,go?34:14);
      if(dl){const k=2.5/(dl.k||1),w=dl.width*k,h=dl.height*k;g.save();g.imageSmoothingEnabled=true;g.translate(x-m*18,182);if(m<0)g.scale(-1,1);g.drawImage(dl,-w/2,-h,w,h);g.restore();g.imageSmoothingEnabled=true}
      const y=go?212+u*u*60:212+Math.sin(u*Math.PI)*2;drawTop(fr,x+m*(got('body')?6:26),y+28,performance.now()/(go?14:120)*m,{s:1.55,air:true,fast:go});
      if(got('body')&&got('cord')){rig(x+m*6,y+28,190,go?Math.min(1,u*3)*110:S.pull*7,-m);g.restore();return}
      g.fillStyle='#101b38';g.fillRect(x+m*26-38,y-26,76,30);g.fillStyle=`rgb(${c})`;g.fillRect(x+m*26-35,y-23,70,24);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(x+m*26-35,y-23,70,6);g.fillStyle='#ffc52e';g.fillRect(x+m*26-8,y-17,16,12);
      const Lg=go?Math.min(1,u*3)*90:8+S.pull*7,hx=x+m*26-m*38;g.fillStyle='#e6edf7';g.fillRect(m>0?hx-Lg:hx,y-13,Lg,4);g.fillStyle='#ffd04a';g.fillRect(m>0?hx-Lg-10:hx+Lg,y-22,10,20);g.restore()});
    g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(CX+24,-4);g.lineTo(CX-20,H+4);g.stroke()};
  S.pull=0;
  for(const n of ['3','2','1']){S.pull++;S.shake=2;snd('beep',.7);voice('v'+n);call.textContent=n+'…';if(!await anim(430,u=>{two(u);const p=Math.min(1,u*5);S.big=[n,'#ffd04a',Math.round(150-out(p)*46),176];if(u<.2)lines(CX,H/2,.5)}))return false}
  S.big=null;call.textContent='GO SHOOT！';snd('go');voice('vgo');S.flash=.5;S.shake=6;return await anim(520,u=>{two(u,true);lines(CX,H/2,.55,'255,208,74');S.big=['GO SHOOT！','#ffd04a',Math.round(74-out(Math.min(1,u*5))*22),150,'#ffd04a']})&&(S.big=null,true);
}
/* 進場：從上方射進碗裡，落地就有速度 */
async function enter(a,b){
  const A=top0(a,0,-.55,.1),B=top0(b,1,.55,-.1);trail[0].length=trail[1].length=0;still0();cam.z=1.15;
  if(!await anim(330,(u,dt)=>{aim(CX,CY,1,.12);const e=u*u;for(const[p,m]of[[A,-1],[B,1]]){p.s+=p.sp*1.5*dt;const q=XY(p);drawTop(p.fr,lerp(CX+m*200,q[0],u),lerp(-40,q[1],e),p.s,{s:lerp(1.7,.95*F,u),air:u<.9,fast:true,tilt:-m*.4*(1-u)})}}))return null;
  A.x=.02;A.y=.03;B.x=-.02;B.y=-.03;for(const p of[A,B]){const q=XY(p);boom(q[0],q[1]+6,.6,AUR[p.k]);spark(q[0],q[1]+6,8)}S.shake=5;return[A,B];
}
/* 等後端回覆時就是真的在打 */
async function warm(a,b,busy){const p=await enter(a,b);if(!p)return null;while(busy())if(!await anim(220,(u,dt)=>{step(p[0],p[1],dt);follow(p[0],p[1]);show(p[0],p[1])}))return null;return p}
/* 分割畫面特寫 */
async function cutin(fr,dl,m,name){
  snd('launch');const c=AUR[m>0?0:1];return anim(560,u=>{g.setTransform(K,0,0,K,0,0);const i=out(Math.min(1,u*5)),o=u>.86?(u-.86)/.14:0,x0=(m>0?-W:W)*(1-i)+(m>0?W:-W)*o;g.fillStyle='rgba(6,8,24,.7)';g.fillRect(0,0,W,H);g.save();g.translate(x0,0);g.beginPath();g.moveTo(-60,96);g.lineTo(W+60,52);g.lineTo(W+60,206);g.lineTo(-60,250);g.closePath();g.fillStyle='#fff';g.fill();g.save();g.beginPath();g.moveTo(-60,102);g.lineTo(W+60,58);g.lineTo(W+60,200);g.lineTo(-60,244);g.closePath();g.clip();const q=g.createLinearGradient(0,60,0,240);q.addColorStop(0,`rgb(${c})`);q.addColorStop(1,'#101b38');g.fillStyle=q;g.fillRect(-60,0,W+120,H);streak(50,250,.75,m,44);
    const d=u*16*m;if(dl){const k=3.6/(dl.k||1),w=dl.width*k,h=dl.height*k;g.save();g.imageSmoothingEnabled=true;g.translate((m>0?92:W-92)+d,m>0?278:268);if(m<0)g.scale(-1,1);g.drawImage(dl,-w/2,-h,w,h);g.restore();g.imageSmoothingEnabled=true}
    drawTop(fr,(m>0?246:114)+d*1.8,146,performance.now()/13*m,{s:2.5,air:true,fast:true,tilt:-m*.16});g.restore();if(name){g.font='400 20px "PN Pixel","PN Pixel Full","Noto Sans TC",sans-serif';g.textAlign=m>0?'right':'left';g.lineWidth=6;g.lineJoin='round';g.strokeStyle='#101b38';const X=m>0?W-14:14;g.strokeText(name,X,m>0?84:226);g.fillStyle='#ffd04a';g.fillText(name,X,m>0?84:226)}g.restore()});
}
async function round(r,a,b,start,full,name){
  S.big=start?null:['GO SHOOT！','#ffd04a',46,150,'#ffd04a'];S.cheer=0;S.slow=1;if(!start){voice('vgo');snd('launch')}
  const P=start||await enter(a,b);S.big=null;if(!P)return false;const[A,B]=P,win=r.me?A:B,lose=r.me?B:A,m=r.me?1:-1;
  /* 纏鬥：撞滿次數就進決勝 */
  let hits=0;const need=full?4:2;if(!await anim(full?1900:1000,(u,dt)=>{if(step(A,B,dt))hits++;follow(A,B);show(A,B)}))return false;if(hits<need&&!await anim(300,(u,dt)=>{step(A,B,dt);follow(A,B);show(A,B)}))return false;
  /* 齒軌加速：贏的那顆繞齒軌衝刺，另一顆被逼在中間 */
  call.textContent=(r.me?'你的陀螺':'對手')+'咬住齒軌，加速！';snd('spin');const f0=Math.atan2(win.v,win.u),L0=[lose.u,lose.v],R0=Math.hypot(win.u,win.v),turn=full?1.55:1;S.lines=0;
  if(!await anim(full?620:420,(u,dt)=>{const f=f0+m*turn*TAU*u*(.45+.55*u),sf=Math.sin(f),R=lerp(R0,sf>.1?lerp(1.02,.84,clamp((sf-.1)/.45,0,1)):1.02,Math.min(1,u*4));win.u=Math.cos(f)*R;win.v=sf*R;glow(f,m*(.5+1.6*u),1);win.s+=win.sp*2*dt;lose.u=lerp(L0[0],.06*Math.sin(u*22),Math.min(1,u*2));lose.v=lerp(L0[1],.05,Math.min(1,u*2));lose.s+=lose.sp*dt;const q=XY(win);for(let i=0;i<2;i++)sparks.push({x:q[0],y:q[1]+9,px:q[0],py:q[1],vx:rnd(-3,3),vy:rnd(-3.4,-.6),t:rnd(8,16),c:i?'#fff':`rgb(${AUR[win.k]})`});aim(lerp(q[0],CX,.45),lerp(q[1],CY,.5),1.14,.12);show(A,B,{hot:win.k});if(u>.3)S.lines=.3,S.lx=CX,S.ly=CY}))return false;
  if(full&&!await cutin(win.fr,r.me?S.meDoll:S.foeDoll,m,name))return false;
  /* 極限衝擊 */
  if(full)voice('vhit');call.textContent='極限衝擊！';const s0=[win.u,win.v],z=XY(lose);trail[win.k].length=0;
  if(!await anim(full?170:200,(u,dt)=>{const e=u*u;win.u=lerp(s0[0],lose.u,e*.86);win.v=lerp(s0[1],lose.v,e*.86);win.s+=win.sp*3*dt;lose.s+=lose.sp*dt;aim(z[0],z[1],full?1.5:1.3,.3);show(A,B,{hot:win.k});S.lines=.7;S.lx=z[0];S.ly=z[1];S.lc=AUR[win.k]}))return false;
  S.lc='';spark(z[0],z[1]-6,full?70:40);boom(z[0],z[1],full?2.6:1.6);boom(z[0],z[1],full?1.6:1,AUR[win.k]);S.shake=full?13:8;S.lines=1;S.lx=z[0];S.ly=z[1];if(full){S.neg=11;S.nc=AUR[win.k];S.ntops=q=>{for(const[p,d]of[[lose,34],[win,-26]])drawTop(p.fr,q[0]+d*m,q[1]-d*.3,p.s,{s:1.9,air:true,tilt:d>0?.5*m:-.2*m})};S.freeze=230;snd('burst')}else S.freeze=80;S.flash=full?0:.6;
  if(full){S.big=['極限衝擊','#ffd04a',58,150,`rgb(${AUR[win.k]})`]}
  return finish(r,win,lose,m,full)}
/* 收尾：依贏法演出，開頭是慢動作 */
async function finish(r,win,lose,m,full){
  const wp=XY(win),lp=XY(lose).slice(),nm=({停轉:'旋轉',出場:'擊飛',解體:'爆裂'}[r.how]||r.how)+'終結　+'+r.point,bits=r.how==='解體'?['c','a','r','t'].map((_,i)=>({x:lp[0],y:lp[1],vx:rnd(1.2,3.6)*(i%2?1:-1),vy:rnd(-6.4,-3.4),i})):null,eqL=r.me?S.foe.eqs[r.foe]:S.me.eqs[r.mine||0],pics=bits&&eqL.map(id=>PX_PART_NOW(id));let sw=win.s,sl=lose.s,hit=false,tt=false;S.cheer=r.me?1:2;S.slow=full?.38:.8;
  const goal=r.how==='極限'?pk(2):pk(m>0?1:0);
  const ok=await anim(full?1250:950,(u,dt)=>{
    if(u>.16&&!tt){tt=true;S.slow=1;S.big=[nm+' 分',r.me?'#ffd768':'#ff8f8f',34,64,r.me?'#ffd768':'#ff8f8f'];if(r.how==='極限')snd('perfect');else if(r.how!=='解體')snd(r.how==='停轉'?'stop':'out')}
    sw+=win.sp*1.2*dt;const back=out(Math.min(1,u*1.4)),W2=[lerp(wp[0],CX,back),lerp(wp[1],CY+4,back)];
    const L=()=>{
      if(r.how==='極限'||r.how==='出場'){const e=Math.min(1,u*1.55),far=r.how==='極限',px=lerp(lp[0],goal[0],e),py=lerp(lp[1],goal[1],e)-Math.sin(Math.PI*e)*(far?92:56);aim(px,py,1.16,.12);sl+=lose.sp*2*dt;if(e<1&&u>.03)for(let i=0;i<2;i++)sparks.push({x:px,y:py,px,py,vx:rnd(-1,1),vy:rnd(-1,1),t:rnd(6,14),c:`rgb(${AUR[lose.k]})`});drawTop(lose.fr,px,py,sl,{s:lerp(1,far?.62:.74,e)*F,air:e<1,a:e>=1?clamp(1-(u-.68)*5,0,1):1,tilt:e*m*(far?6.3:4)});if(e>=1&&!hit){hit=true;spark(goal[0],goal[1],34,far?'#ffd768':undefined);boom(goal[0],goal[1],far?1.7:1.1,far?'255,208,74':'255,255,255');S.shake=8}}
      else if(bits){aim(lp[0],lp[1]-10,1.25,.1);if(!hit){hit=true;spark(lp[0],lp[1],50);boom(lp[0],lp[1],2,'255,155,61');S.shake=9}bits.forEach((p,i)=>{p.x+=p.vx*.8*dt;p.y+=p.vy*.8*dt;p.vy+=.2*dt;if(p.y>CY+40+i*5&&p.vy>0){p.vy*=-.42;p.vx*=.7;if(Math.abs(p.vy)<.7)p.vy=0}g.save();g.translate(p.x,p.y);g.rotate(u*9*(i%2?1:-1));g.drawImage(pics[i],-17,-17,34,34);g.restore()})}
      else{aim(lp[0],lp[1],1.3,.1);const k=Math.max(0,1-u*1.5);sl+=k*lose.sp*dt;drawTop(lose.fr,lp[0]+Math.sin(u*30)*5*k,lp[1],sl,{s:F,tilt:u<.66?Math.sin(u*36)*.34*u*1.5:.46*m});if(u>.66&&!hit){hit=true;boom(lp[0],lp[1]+6,.6);S.shake=3}}};
    if(lp[1]<W2[1])L();drawTop(win.fr,W2[0],W2[1],sw,{s:F,fast:true});if(lp[1]>=W2[1])L();
  });S.slow=1;S.big=null;return ok}

/* 發射台：力道條來回跑，按下去的位置就是力道 */
/* 發射器：x,y 是陀螺中心，w 是整張圖的寬度，pull 是拉條拉出多少 */
function rig(x,y,w,pull,m){const k=w/1020,h=w/2,b=got('body'),c=got('cord');g.save();g.translate(x,y);if(m<0)g.scale(-1,1);g.drawImage(c,-w/2+(pull-250*k),-352*k,w,h);g.drawImage(b,-w/2,-352*k,w,h);g.restore()}
function launcher(fr,p,u,fired){
  g.setTransform(K,0,0,K,0,0);g.fillStyle='rgba(8,12,34,.62)';g.fillRect(0,0,W,H);if(fired)lines(CX,150,.5);const y=fired?140-u*u*210:140;
  if(S.meDoll){const k=2.7/(S.meDoll.k||1),w=S.meDoll.width*k,h=S.meDoll.height*k;g.save();g.imageSmoothingEnabled=true;g.drawImage(S.meDoll,58-w/2,232-h,w,h);g.restore();g.imageSmoothingEnabled=true}
  const X=got('body')?CX:CX+34;drawTop(fr,X,y+36,performance.now()/(fired?18:190),{s:2,air:true,fast:fired});
  const lb=got('body'),lc=got('cord');if(lb&&lc){rig(X,y+36,300,fired?Math.min(1,u*3)*170:p*16,1)}else{g.fillStyle='#101b38';g.fillRect(X-52,y-40,104,38);g.fillStyle='#4a8ee0';g.fillRect(X-48,y-36,96,30);g.fillStyle='#a9d2ff';g.fillRect(X-48,y-36,96,7);g.fillStyle='#ffc52e';g.fillRect(X-12,y-29,24,16);
  const hx=X+52+(fired?Math.min(1,u*3)*120:0);g.fillStyle='#e6edf7';g.fillRect(X+52,y-23,Math.max(0,hx-X-52),5);g.fillStyle='#e0475c';g.fillRect(hx,y-32,13,24)}
  if(!fired){const bx=34,bw=W-68,by=258;g.fillStyle='#fff';g.fillRect(bx-5,by-5,bw+10,28);g.fillStyle='#101b38';g.fillRect(bx-3,by-3,bw+6,24);g.fillStyle='#3a4b80';g.fillRect(bx,by,bw,18);g.fillStyle='#ffc52e';g.fillRect(bx+bw*.62,by,bw*.3,18);g.fillStyle='#3fd08a';g.fillRect(bx+bw*.72,by,bw*.1,18);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(bx,by,bw,5);g.fillStyle='#fff';g.fillRect(Math.round(bx+bw*p)-3,by-9,6,36);g.fillStyle='#e0475c';g.fillRect(Math.round(bx+bw*p)-1,by-7,2,32)}
}
/* 指針落點換成力道：綠色 100，離綠色越遠越低 */
const power=p=>Math.round(clamp(100-Math.max(0,Math.abs(p-.77)-.05)*190,0,100));

window.PX_BATTLE={
  /* o：me{name,eqs,names,look}、foe{name,eqs,boss}、fire(力道)→結果或 null */
  async open(o){
    const id=++run;art();const mq=o.me.eqs||[o.me.eq];o.me.eqs=mq;S={me:o.me,foe:o.foe,boss:!!o.foe.boss,shake:0,flash:0,big:null,cheer:0,fast:false,slow:1,freeze:0,neg:0,lines:0};sparks.length=rings.length=0;still0();if(window.SFX&&SFX.voices)SFX.voices(['v3','v2','v1','vgo','vhit','vwin']);T('me').textContent=o.me.name;T('foe').textContent=o.foe.name;call.textContent='';foot.innerHTML='';dlg.classList.toggle('boss',S.boss);if(!dlg.open)dlg.showModal();frame();after();
    /* 圖沒抓到也先開始，最多等 0.35 秒 */await Promise.race([Promise.all([PX_TOP_LOAD([...mq,...o.foe.eqs]),...Object.values(IM).map(i=>i.decode().catch(()=>{}))]),new Promise(q=>setTimeout(q,350))]);if(id!==run)return;const as=mq.map(PX_TOP_FRAMES),a=as[0],bs=o.foe.eqs.map(PX_TOP_FRAMES);const real=!!got('base');S.meDoll=!real&&o.me.look?doll(o.me.look):null;S.foeDoll=real?null:doll(S.boss?BOSS:NPC);lineup(mq,o.foe.eqs);onNow(0,0);
    T('me').textContent=o.me.name;T('foe').textContent=o.foe.name;T('score').textContent='0：0';dlg.classList.toggle('boss',S.boss);if(!dlg.open)dlg.showModal();
    const btn=(t,k,go)=>`<button type="button" class="av-btn${go?' go':''}" data-b="${k}">${t}</button>`;
    const ask=()=>new Promise(ok=>{let p=0;const t0=performance.now();call.textContent=S.boss?`${o.foe.name}：「讓我看看你組的陀螺。」`:'指針到綠色時按下去，力道最強。';foot.innerHTML=btn('先不打','quit')+btn('發射！','fire',1);foot.querySelector('[data-b=fire]').focus();
      const go=t=>{if(id!==run||!dlg.open)return ok(null);p=.5+.5*Math.sin((t-t0)/420-1.57);frame();launcher(a,p,0,false);after();S.raf=requestAnimationFrame(go)};S.raf=requestAnimationFrame(go);
      foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;cancelAnimationFrame(S.raf);foot.onclick=null;ok(b.dataset.b==='fire'?power(p):null)}});
    let r=null,first=null;
    for(let pw=null;!r;){
      if(pw===null)pw=await ask();if(id!==run)return;if(pw===null){run++;dlg.close();return}
      foot.innerHTML='';const word=pw>=95?'力道完美！':pw>=70?'力道很好！':'力道普通。';call.textContent=word+'準備…';snd(pw>=95?'perfect':'clack');const job=o.fire(pw);
      let wait=true;job.then(()=>wait=false,()=>wait=false);foot.innerHTML='';
      /* 網路慢：給離開的按鈕，不會困在這裡。結果後端照樣會記 */const slow=setTimeout(()=>{if(!wait||id!==run)return;call.textContent='網路比較慢，還在等結果。離開也沒關係，這一場會照樣記錄。';foot.innerHTML=btn('先離開','quit');foot.onclick=e=>{if(e.target.closest('[data-b=quit]')){run++;dlg.close()}}},6500);job.then(()=>clearTimeout(slow),()=>clearTimeout(slow));if(!await countdown(a,bs[0])||id!==run)return;S.big=null;snd('launch');foot.innerHTML='';call.textContent=S.boss&&mq.length<2?`${o.foe.name}第 1 顆上場`:mq.length>1?'兩邊的第 1 顆進場':'兩顆陀螺進場';first=await warm(a,bs[0],()=>wait);
      r=await job;if(id!==run)return;foot.onclick=null;foot.innerHTML='';
      if(!r){call.textContent=o.error()||'沒有成功，請再試一次。';foot.innerHTML=btn('關閉','quit')+btn('再試一次','again',1);const k=await new Promise(ok=>{foot.onclick=e=>{const b=e.target.closest('[data-b]');if(b){foot.onclick=null;ok(b.dataset.b)}}});if(k==='quit'){run++;dlg.close();return}}
    }
    foot.innerHTML=btn('兩倍速','fast')+btn('看結果','skip');foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;if(b.dataset.b==='fast'){S.fast=!S.fast;b.textContent=S.fast?'一倍速':'兩倍速'}else{run++;foot.onclick=null}};
    const s=[0,0];const id2=run;for(let i=0;i<r.rounds.length&&run===id2;i++){const x=r.rounds[i];const mi=x.mine||0;onNow(mi,x.foe||0);call.textContent=`第 ${i+1} 局`+(mq.length>1?`，你的第 ${mi+1} 顆${o.me.names&&o.me.names[mi]?'「'+o.me.names[mi]+'」':''}對第 ${x.foe+1} 顆`:S.boss?`，${o.foe.name}第 ${x.foe+1} 顆`:'');const last=i===r.rounds.length-1,nm=x.me?(o.me.names&&o.me.names[mi])||o.me.name:o.foe.name;if(!await round(x,as[mi],bs[x.foe],i?null:first,!i||last,nm))break;s[x.me?0:1]+=x.point;T('score').textContent=s.join('：')}
    if(!dlg.open)return;run++;still0();rings.length=0;S.slow=1;S.freeze=S.neg=S.lines=0;S.big=[r.win?'勝利！':'落敗',r.win?'#ffd768':'#c9d6f3',62,96,r.win?'#ffd768':'#7f92c4'];voice('vwin');S.cheer=r.win?1:2;S.shake=0;snd(r.win?'win':'lose');if(r.win)for(let i=0;i<4;i++)spark(rnd(60,300),rnd(60,130),16,['#ffd768','#5bd6ff','#ff8fb0','#8fe39a'][i]);
    T('score').textContent=r.score.join('：');call.innerHTML=o.summary(r);if(r.late){const k0=run;r.late.then(v=>{if(dlg.open&&run===k0)call.innerHTML=v?o.summary(v):`<b>這一場沒有存到。</b> ${esc(o.error()||'請檢查網路後再打一次。')}`})}foot.innerHTML=btn('完成','done',1);foot.querySelector('button').focus();foot.onclick=()=>dlg.close();const id3=run;(async()=>{while(dlg.open&&run===id3)await anim(1000,()=>{drawTop(r.win?as[(r.rounds[r.rounds.length-1]||{}).mine||0]:bs[(r.rounds[r.rounds.length-1]||{}).foe||0],CX,CY+14,performance.now()/22,{s:1.5,fast:true})})})();
  },
  busy:()=>dlg.open,art,
  /* v28.14.05 對戰場用：照正規賽一局一局打。排順序 → 倒數發射 → 對撞 → 計分，先拿 4 分。勝負由外面算好再演 */
  async duel(o){
    const id=++run;art();S={me:o.me,foe:o.foe,boss:false,shake:0,flash:0,big:null,cheer:0,fast:false,slow:1,freeze:0,neg:0,lines:0};sparks.length=rings.length=0;still0();if(window.SFX&&SFX.voices)SFX.voices(['v3','v2','v1','vgo','vhit','vwin']);
    T('me').textContent=o.me.name;T('foe').textContent=o.foe.name;T('score').textContent='0：0';call.textContent='陀螺進場中…';foot.innerHTML='';dlg.classList.remove('boss');if(!dlg.open)dlg.showModal();frame();after();
    await Promise.race([Promise.all([PX_TOP_LOAD([...o.me.eqs,...o.foe.eqs]),...Object.values(IM).map(i=>i.decode().catch(()=>{}))]),new Promise(q=>setTimeout(q,900))]);const as=o.me.eqs.map(PX_TOP_FRAMES),bs=o.foe.eqs.map(PX_TOP_FRAMES);const real=!!got('base');S.meDoll=real?null:doll(o.me.look);S.foeDoll=real?null:doll(o.foe.look||NPC);lineup(o.me.eqs,o.foe.eqs);
    let dead=false,fine=false,sc=[0,0];const ok=()=>!dead&&dlg.open&&id===run,quit=()=>{if(dead)return;dead=true;if(o.quit)o.quit()};
    const btn=(t,k,go)=>`<button type="button" class="av-btn${go?' go':''}" data-b="${k}">${t}</button>`,bye='<button type="button" class="av-btn" data-b="quit">認輸</button>';
    dlg.addEventListener('close',()=>{if(!dead&&!fine)quit()},{once:true});dlg.oncancel=e=>{e.preventDefault();const b=foot.querySelector('[data-b=quit],[data-b=done]');if(b)b.click()};const byeOn=()=>{foot.innerHTML=bye;foot.onclick=e=>{const b=e.target.closest('[data-b=quit]');if(b)giveup(b)}};
    const giveup=b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='確定認輸？';return false}quit();return true};
    /* 兩邊的三顆都亮出來，和現場排隊時一樣 */
    const line=(pick,u)=>{g.setTransform(K,0,0,K,0,0);g.fillStyle='rgba(8,12,34,.72)';g.fillRect(0,0,W,H);g.font='400 17px "PN Pixel","Noto Sans TC",sans-serif';g.textAlign='center';[[bs,64,AUR[1],o.foe.names],[as,196,AUR[0],o.me.names]].forEach(([l,y,c,nm],r)=>{g.fillStyle=`rgba(${c},.22)`;g.fillRect(0,y-44,W,104);l.forEach((fr,i)=>{const x=64+i*116;drawTop(fr,x,y-2,performance.now()/(120+i*14)*(r?1:-1),{s:1.5,air:true});g.lineWidth=4;g.strokeStyle='#101b38';const t=(nm&&nm[i]||'').slice(0,7);g.strokeText(t,x,y+48);g.fillStyle='#fff';g.fillText(t,x,y+48);if(r&&pick.includes(i)){const n=pick.indexOf(i)+1;g.fillStyle='#ffd04a';g.beginPath();g.arc(x+30,y-28,13,0,TAU);g.fill();g.fillStyle='#1d2b4f';g.fillText(n,x+30,y-22)}})});void u};
    return{ok,call:t=>{call.innerHTML=t},score:s=>{sc=s;T('score').textContent=s.join('：')},
      /* 排出場順序，回傳 0～5 */
      order:ms=>new Promise(done=>{const P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];let pick=[];const t0=performance.now();const draw=()=>{foot.innerHTML=o.me.eqs.map((_,i)=>`<button type="button" class="av-btn" data-b="p${i}" aria-pressed="${pick.includes(i)}"${pick.includes(i)?' disabled':''}>${pick.includes(i)?'第 '+(pick.indexOf(i)+1)+' 顆 ':''}${esc(o.me.names[i])}</button>`).join('')+(pick.length?btn('重排','re'):'')+bye};draw();
        const end=l=>{cancelAnimationFrame(S.raf);foot.onclick=null;foot.innerHTML='';done(P.findIndex(p=>p.join()===l.join()))};const go=()=>{if(!ok())return done(0);const s=Math.ceil((ms-(performance.now()-t0))/1000);frame();line(pick);after();call.textContent=`排出場順序：先點第 ${Math.min(3,pick.length+1)} 顆。剩 ${Math.max(0,s)} 秒`;if(s<=0){const r=[0,1,2].filter(i=>!pick.includes(i));return end(pick.concat(r))}S.raf=requestAnimationFrame(go)};S.raf=requestAnimationFrame(go);
        foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b||b.disabled)return;const k=b.dataset.b;if(k==='quit'){if(giveup(b))done(0);return}if(k==='re')pick=[];else{pick.push(+k[1]);snd('clack')}if(pick.length===2)pick.push([0,1,2].find(i=>!pick.includes(i)));if(pick.length===3){snd('perfect');return end(pick)}draw()}}),
      /* 等對方的時候 */
      idle(t,mode){call.textContent=t;byeOn();const go=()=>{if(!ok()||S.idle!==go)return;frame();if(mode==='line')line([]);after();S.raf=requestAnimationFrame(go)};S.idle=go;S.raf=requestAnimationFrame(go);return()=>{S.idle=null;cancelAnimationFrame(S.raf);foot.onclick=null;foot.innerHTML=''}},
      /* 力道條：綠色最強；時間到自動發射 */
      launch:(i,n,ms)=>new Promise(done=>{let p=0;const t0=performance.now();S.big=null;foot.innerHTML=btn('發射！','fire',1)+bye;foot.querySelector('[data-b=fire]').focus();const end=v=>{cancelAnimationFrame(S.raf);foot.onclick=null;foot.innerHTML='';if(v!==null){snd(v>=95?'perfect':'clack');call.textContent=(v>=95?'力道完美！':v>=70?'力道很好！':'力道普通。')+'準備…'}done(v)};
        const go=t=>{if(!ok())return done(null);p=.5+.5*Math.sin((t-t0)/400-1.57);const s=Math.ceil((ms-(t-t0))/1000);call.textContent=`第 ${n} 局：你派「${o.me.names[i]}」。綠色時按下去，剩 ${Math.max(0,s)} 秒`;frame();launcher(as[i],p,0,false);after();if(s<=0)return end(power(p));S.raf=requestAnimationFrame(go)};S.raf=requestAnimationFrame(go);
        foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;if(b.dataset.b==='quit'){if(giveup(b))done(null);return}end(power(p))}}),
      /* 倒數、進場；busy() 還是 true 就繼續纏鬥 */
      async fight(i,j,n,busy){S.cheer=0;onNow(i,j);byeOn();if(!await countdown(as[i],bs[j])||!ok())return null;S.big=null;snd('launch');call.textContent=`第 ${n} 局：「${o.me.names[i]}」對「${o.foe.names[j]}」`;const p=await warm(as[i],bs[j],busy);foot.onclick=null;foot.innerHTML='';return p},
      async round(r,first,full){const w=await round(r,as[r.mine],bs[r.foe],first,full,r.me?o.me.names[r.mine]:o.foe.names[r.foe]);S.big=null;S.slow=1;still0();return w},
      finish(win,text){fine=true;if(!dlg.open)return Promise.resolve();run++;still0();rings.length=0;S.slow=1;S.freeze=S.neg=S.lines=0;S.big=[win?'勝利！':'落敗',win?'#ffd768':'#c9d6f3',62,96,win?'#ffd768':'#7f92c4'];S.cheer=win?1:2;snd(win?'win':'lose');if(win)voice('vwin');T('score').textContent=sc.join('：');call.textContent=text;foot.innerHTML=btn('離開','done',1);foot.querySelector('button').focus();foot.onclick=()=>dlg.close();const k=run;(async()=>{while(dlg.open&&run===k)await anim(1000,()=>{drawTop((win?as:bs)[0],CX,CY+14,performance.now()/22,{s:1.5,fast:true})})})();return new Promise(q=>dlg.addEventListener('close',q,{once:true}))},
      close(){dead=true;run++;if(dlg.open)dlg.close()}};
  }
};
dlg.addEventListener('close',()=>{run++;foot.onclick=null;dlg.oncancel=null;window.dispatchEvent(new Event('wanye:battle-closed'))});
})();
