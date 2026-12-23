/* 頑夜 TOY｜陀螺發射與對戰畫面 v28.12.49。勝負由後端先算好，這裡照結果演出來。 */
(function(){
'use strict';
const W=360,H=250,CX=180,CY=158,RX=132,RY=68,N=window.PX,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const NPC={gender:0,race:'race.human',hair:'hair.spiky',outfit:'outfit.overall',hat:'hat.none',back:'back.none',hand:'hand.none',hairC:0,skin:1,eye:0,face:0,cloth:4,cloth2:1};
const BOSS={gender:0,race:'race.imp',hair:'hair.long',outfit:'outfit.starrobe',hat:'hat.crown',back:'back.cape',hand:'hand.none',hairC:3,skin:0,eye:4,face:3,cloth:7,cloth2:4};
const sprite=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;const g=c.getContext('2d'),d=g.createImageData(s.W,s.H);d.data.set(s.data());g.putImageData(d,0,0);return c};
const doll=l=>{try{return sprite(N.doll(N.lookDNA(l)))}catch(e){return null}};
const dlg=document.createElement('dialog');dlg.className='bt-dlg';dlg.setAttribute('aria-label','陀螺對戰');
dlg.innerHTML=`<div class="bt-head"><span data-t="me"></span><b data-t="score" aria-live="polite">0：0</b><span data-t="foe"></span></div><canvas width="${W}" height="${H}" role="img" aria-label="對戰場地"></canvas><p class="bt-call" role="status"></p><div class="bt-foot"></div>`;
document.body.append(dlg);
const cv=dlg.querySelector('canvas'),g=cv.getContext('2d'),call=dlg.querySelector('.bt-call'),foot=dlg.querySelector('.bt-foot'),T=k=>dlg.querySelector(`[data-t="${k}"]`);
let run=0,S=null;

/* 場地：外圈加速軌、兩側出場袋、後方極限洞 */
const field=(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),el=(cx,cy,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,TAU);x.fill()};
  const paint=boss=>{x.fillStyle=boss?'#2a1838':'#223a63';x.fillRect(0,0,W,H);x.fillStyle=boss?'#3b2350':'#2d4b7d';for(let i=0;i<W;i+=24)x.fillRect(i,0,12,70);x.fillStyle=boss?'#1b0f26':'#182a49';x.fillRect(0,70,W,H-70);
    el(CX,CY+7,RX+22,RY+20,'#0f1830');el(CX,CY,RX+20,RY+18,boss?'#6b3f86':'#3f73b5');el(CX,CY,RX+13,RY+12,boss?'#8b55a8':'#5b93d3');
    el(34,CY,19,16,'#0f1830');el(W-34,CY,19,16,'#0f1830');el(CX,CY-RY-7,30,11,'#0f1830');el(CX,CY-RY-7,24,8,boss?'#ff5d5d':'#ffc52e');el(CX,CY-RY-6,20,6,'#140f1f');
    el(CX,CY,RX,RY,boss?'#4b2d63':'#d3deee');el(CX,CY+3,RX-12,RY-8,boss?'#5a3875':'#e6edf7');el(CX,CY+6,RX-44,RY-26,boss?'#694488':'#f3f7fc');
    x.strokeStyle=boss?'#ff5d5d':'#3b9d63';x.lineWidth=5;x.setLineDash([5,3]);x.beginPath();x.ellipse(CX,CY,RX-5,RY-3,0,0,TAU);x.stroke();x.setLineDash([]);return c};
  return{a:paint(false)&&(()=>{const k=document.createElement('canvas');k.width=W;k.height=H;k.getContext('2d').drawImage(c,0,0);return k})(),b:paint(true)}})();

function drawTop(fr,x,y,spin,o={}){
  const s=(o.s||1)*1.35,i=((Math.floor(spin)%16)+16)%16,w=44*s,h=44*s*.62;x=Math.round(x);y=Math.round(y);
  if(!o.air){g.fillStyle='rgba(15,20,45,.32)';g.beginPath();g.ellipse(x,y+9*s,17*s,7*s,0,0,TAU);g.fill()}
  g.save();g.translate(x,y);if(o.tilt)g.rotate(o.tilt);if(o.a!==undefined)g.globalAlpha=o.a;
  g.fillStyle='#39425c';g.fillRect(-3*s,2,6*s,9*s);g.filter='brightness(.5)';g.drawImage(fr[i],-w/2,-h/2+4*s,w,h);g.filter='none';g.drawImage(fr[i],-w/2,-h/2,w,h);g.restore();
}
function people(){
  const put=(c,x,flip,hop)=>{if(!c)return;const k=1.15,w=c.width*k,h=c.height*k;g.save();g.translate(x,86-(hop?Math.abs(Math.sin(performance.now()/110))*5:0));if(flip)g.scale(-1,1);g.drawImage(c,-w/2,-h,w,h);g.restore()};
  put(S.meDoll,44,false,S.cheer===1);put(S.foeDoll,W-44,true,S.cheer===2);
}
const sparks=[];function spark(x,y,n,c){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.8,4);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-1.2,t:rnd(9,22),c:c||(Math.random()<.5?'#ffe27a':'#ff9b3d')})}}
function frame(){
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;const k=S.shake>0?S.shake:0;S.shake=Math.max(0,k-.6);g.translate(Math.round(rnd(-k,k)),Math.round(rnd(-k,k)));g.drawImage(S.boss?field.b:field.a,0,0);people();
}
function after(){for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.t--;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.t>10?3:2,p.t>10?3:2);if(p.t<=0)sparks.splice(i,1)}
  if(S.flash>0){g.fillStyle=`rgba(255,255,255,${S.flash})`;g.fillRect(-9,-9,W+18,H+18);S.flash-=.09}
  if(S.big){g.font='900 34px sans-serif';g.textAlign='center';g.lineWidth=7;g.strokeStyle='#1d2b4f';g.fillStyle=S.big[1];g.strokeText(S.big[0],CX,128);g.fillText(S.big[0],CX,128)}}
/* 跑一段動畫；換場或跳過時立刻結束 */
const anim=(ms,f)=>new Promise(done=>{const id=run,t0=performance.now(),go=t=>{if(id!==run)return done(false);const u=clamp((t-t0)/ms*(S.fast?2.2:1),0,1);frame();f(u);after();u<1?requestAnimationFrame(go):done(true)};requestAnimationFrame(go)});
const lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;

/* 進場 */
async function enter(a,b,at){
  let sa=0,sb=0;return await anim(430,u=>{const y=ease(u);sa+=1.6;sb-=1.6;drawTop(a,lerp(70,at[0]-60,y),lerp(-30,at[1],y*y),sa,{s:lerp(1.7,1,y),air:u<.9});drawTop(b,lerp(W-70,at[0]+60,y),lerp(-30,at[1],y*y),sb,{s:lerp(1.7,1,y),air:u<.9})})&&[[at[0]-60,at[1]],[at[0]+60,at[1]]];
}
/* 等後端回覆時先互相試探，畫面不會停住 */
async function warm(a,b,busy){
  let pos=await enter(a,b,[CX,CY]),q=0,sa=0,sb=0;
  while(pos&&busy()){q+=rnd(1,2.2);const [A,B]=pos,m=[CX+Math.cos(q)*RX*.42,CY+Math.sin(q)*RY*.42],hit=Math.random()<.6,gap=hit?18:46;
    if(!await anim(430,u=>{const e=ease(u);pos=[[lerp(A[0],m[0]-gap,e),lerp(A[1],m[1],e)+Math.sin(u*Math.PI)*12],[lerp(B[0],m[0]+gap,e),lerp(B[1],m[1],e)-Math.sin(u*Math.PI)*12]];sa+=1.5;sb-=1.5;drawTop(a,...pos[0],sa);drawTop(b,...pos[1],sb)}))return null;
    if(hit){spark(m[0],m[1]-4,9);S.shake=2}}
  return pos;
}
async function round(r,a,b,start){
  const pts=[0,1,2,3].map(()=>{const q=rnd(0,TAU),d=rnd(.1,.55);return[CX+Math.cos(q)*RX*d,CY+Math.sin(q)*RY*d]}),side=[rnd(38,62),rnd(38,62),rnd(38,62)],sgn=Math.random()<.5?1:-1;let sa=0,sb=0;S.big=null;S.cheer=0;
  const from=start||await enter(a,b,pts[0]);if(!from)return false;
  let pa=from[0],pb=from[1];
  for(let i=0;i<4;i++){
    const m=pts[i],A=pa,B=pb,dash=i===3,w=i?side[i-1]*sgn*(i%2?1:-1):0,trail=[[],[]];
    if(!await anim(i?dash?430:560:260,u=>{const e=dash?u*u:ease(u),bow=Math.sin(Math.PI*u),dx=m[0]-A[0],dy=m[1]-A[1],L=Math.hypot(dx,dy)||1;const cl=p=>{const x=(p[0]-CX)/(RX-20),y=(p[1]-CY)/(RY-14),d=Math.hypot(x,y);return d>1?[CX+x/d*(RX-20),CY+y/d*(RY-14)]:p};
      pa=cl([lerp(A[0],m[0]-18,e)+bow*w,lerp(A[1],m[1],e)+bow*w*.55]);pb=cl([lerp(B[0],m[0]+18,e)-bow*w,lerp(B[1],m[1],e)-bow*w*.55]);sa+=1.5;sb-=1.5;
      if(dash){[[pa,0],[pb,1]].forEach(([p,k])=>{trail[k].push(p);trail[k].slice(-7).forEach((q,z)=>{g.fillStyle=k?`rgba(255,110,90,${z/12})`:`rgba(90,190,255,${z/12})`;g.beginPath();g.ellipse(q[0],q[1],15,8,0,0,TAU);g.fill()})})}
      const o=[[a,pa,sa],[b,pb,sb]].sort((x,y)=>x[1][1]-y[1][1]);o.forEach(x=>drawTop(x[0],x[1][0],x[1][1],x[2]))}))return false;
    spark(m[0],m[1]-4,dash?34:14);S.shake=dash?7:3;if(dash)S.flash=.7;
    if(i<3){const q=rnd(-.5,.5);const A2=pa,B2=pb;if(!await anim(150,u=>{pa=[A2[0]-u*22,A2[1]+q*u*20];pb=[B2[0]+u*22,B2[1]-q*u*20];sa+=1.3;sb-=1.3;drawTop(a,...pa,sa);drawTop(b,...pb,sb)}))return false}
  }
  // 收尾：依贏法演出
  const win=r.me?a:b,lose=r.me?b:a,wp=r.me?pa:pb,lp=(r.me?pb:pa).slice(),dir=r.me?1:-1;let sw=0,sl=0;S.big=[r.how+'！+'+r.point,r.me?'#ffd768':'#ff8f8f'];S.cheer=r.me?1:2;const bits=r.how==='解體'?['c','a','r','t'].map((_,i)=>({x:lp[0],y:lp[1],vx:rnd(-3.4,3.4),vy:rnd(-4.6,-2),i})):null;let burst=false;
  const eqL=r.me?S.foe.eqs[r.foe]:S.me.eq;const pics=bits&&eqL.map(id=>{const c=document.createElement('canvas');PX_PART(id,c);return c});
  return anim(1150,u=>{
    sw+=1.2;const back=Math.min(1,u*1.6),W2=[lerp(wp[0],CX,back),lerp(wp[1],CY,back)];
    const L=()=>{
      if(r.how==='極限'){const e=Math.min(1,u*1.7);sl+=3;drawTop(lose,lerp(lp[0],CX,e),lerp(lp[1],CY-RY-7,e)-Math.sin(Math.PI*e)*46,sl,{s:lerp(1,.42,e),air:true,a:e>=1?clamp(1-(u-.6)*5,0,1):1,tilt:e*dir});if(e>=1&&!burst){burst=true;spark(CX,CY-RY-8,30,'#ffd768');S.shake=6}}
      else if(r.how==='出場'){const e=Math.min(1,u*1.8),tx=dir>0?W-34:34;sl+=2;drawTop(lose,lerp(lp[0],tx,e),lerp(lp[1],CY,e)-Math.sin(Math.PI*e)*34,e<1?sl:3,{s:lerp(1,.72,e),air:e<1,tilt:e*dir*.7})}
      else if(bits){if(!burst){burst=true;spark(lp[0],lp[1],30);S.shake=6}bits.forEach((p,i)=>{if(p.y<CY+RY-6||p.vy<0){p.x+=p.vx*.8;p.y+=p.vy*.8;p.vy+=.32}g.save();g.translate(p.x,p.y);g.rotate(u*7*(i%2?1:-1));g.drawImage(pics[i],-15,-15,30,30);g.restore()})}
      else{const k=Math.max(0,1-u*1.5);sl+=k;drawTop(lose,lp[0]+Math.sin(u*26)*4*k,lp[1],sl,{tilt:u<.66?Math.sin(u*30)*.28*u*1.5:.42*dir})}};
    if(lp[1]<W2[1])L();drawTop(win,W2[0],W2[1],sw);if(lp[1]>=W2[1])L();
  });
}

/* 發射台：力道條來回跑，按下去的位置就是力道 */
function launcher(fr,p,u,fired){
  const y=fired?120-u*u*170:120,pull=fired?1:0;g.fillStyle='rgba(12,18,40,.62)';g.fillRect(-9,-9,W+18,H+18);
  drawTop(fr,CX,y+34,performance.now()/(fired?18:190),{s:1.7,air:true});
  g.fillStyle='#1d2b4f';g.fillRect(CX-46,y-34,92,34);g.fillStyle='#5b93d3';g.fillRect(CX-42,y-30,84,26);g.fillStyle='#8fc0f0';g.fillRect(CX-42,y-30,84,6);g.fillStyle='#ffc52e';g.fillRect(CX-10,y-24,20,14);g.fillStyle='#39425c';g.fillRect(CX-8,y,16,12);
  const hx=CX+46+pull*Math.min(1,u*3)*120;g.fillStyle='#e6edf7';g.fillRect(CX+46,y-20,Math.max(0,hx-CX-46),4);g.fillStyle='#d9483f';g.fillRect(hx,y-28,12,20);
  if(!fired){const bx=50,bw=W-100,by=218;g.fillStyle='#1d2b4f';g.fillRect(bx-3,by-3,bw+6,20);g.fillStyle='#5b6b93';g.fillRect(bx,by,bw,14);g.fillStyle='#ffc52e';g.fillRect(bx+bw*.62,by,bw*.3,14);g.fillStyle='#55c27b';g.fillRect(bx+bw*.72,by,bw*.1,14);g.fillStyle='#fff';g.fillRect(Math.round(bx+bw*p)-2,by-6,5,26)}
}
/* 指針落點換成力道：綠色 100，離綠色越遠越低 */
const power=p=>Math.round(clamp(100-Math.max(0,Math.abs(p-.77)-.05)*190,0,100));

window.PX_BATTLE={
  /* o：me{name,eq,look}、foe{name,eqs,boss}、fire(力道)→結果或 null */
  async open(o){
    const id=++run;S={me:o.me,foe:o.foe,boss:!!o.foe.boss,shake:0,flash:0,big:null,cheer:0,fast:false};sparks.length=0;const a=PX_TOP_FRAMES(o.me.eq),bs=o.foe.eqs.map(PX_TOP_FRAMES);S.meDoll=o.me.look?doll(o.me.look):null;S.foeDoll=doll(S.boss?BOSS:NPC);
    T('me').textContent=o.me.name;T('foe').textContent=o.foe.name;T('score').textContent='0：0';dlg.classList.toggle('boss',S.boss);if(!dlg.open)dlg.showModal();
    const btn=(t,k,go)=>`<button type="button" class="av-btn${go?' go':''}" data-b="${k}">${t}</button>`;
    const ask=()=>new Promise(ok=>{let p=0;const t0=performance.now();call.textContent=S.boss?`${o.foe.name}：「讓我看看你組的陀螺。」`:'指針到綠色時按發射。';foot.innerHTML=btn('先不打','quit')+btn('發射！','fire',1);foot.querySelector('[data-b=fire]').focus();
      const go=t=>{if(id!==run||!dlg.open)return ok(null);p=.5+.5*Math.sin((t-t0)/420-1.57);frame();launcher(a,p,0,false);after();S.raf=requestAnimationFrame(go)};S.raf=requestAnimationFrame(go);
      foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;cancelAnimationFrame(S.raf);foot.onclick=null;ok(b.dataset.b==='fire'?power(p):null)}});
    let r=null,first=null;
    for(let pw=null;!r;){
      if(pw===null)pw=await ask();if(id!==run)return;if(pw===null){run++;dlg.close();return}
      foot.innerHTML='';call.textContent=pw>=95?'完美發射！':pw>=70?'漂亮的發射！':'發射！';const job=o.fire(pw);
      let wait=true;job.then(()=>wait=false,()=>wait=false);await anim(520,u=>launcher(a,0,u,true));if(id!==run)return;foot.innerHTML='';call.textContent=S.boss?`${o.foe.name}第 1 顆上場`:'兩顆陀螺進場';first=await warm(a,bs[0],()=>wait);
      r=await job;if(id!==run)return;
      if(!r){call.textContent=o.error()||'沒有成功，請再試一次。';foot.innerHTML=btn('關閉','quit')+btn('再試一次','again',1);const k=await new Promise(ok=>{foot.onclick=e=>{const b=e.target.closest('[data-b]');if(b){foot.onclick=null;ok(b.dataset.b)}}});if(k==='quit'){run++;dlg.close();return}}
    }
    foot.innerHTML=btn('兩倍速','fast')+btn('看結果','skip');foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;if(b.dataset.b==='fast'){S.fast=!S.fast;b.textContent=S.fast?'一倍速':'兩倍速'}else{run++;foot.onclick=null}};
    const s=[0,0];const id2=run;for(let i=0;i<r.rounds.length&&run===id2;i++){const x=r.rounds[i];call.textContent=`第 ${i+1} 局`+(S.boss?`，${o.foe.name}第 ${x.foe+1} 顆`:'');if(!await round(x,a,bs[x.foe],i?null:first))break;s[x.me?0:1]+=x.point;T('score').textContent=s.join('：')}
    if(!dlg.open)return;run++;S.big=[r.win?'勝利！':'落敗',r.win?'#ffd768':'#c9d6f3'];S.cheer=r.win?1:2;S.shake=0;if(r.win)for(let i=0;i<4;i++)spark(rnd(60,300),rnd(60,130),16,['#ffd768','#5bd6ff','#ff8fb0','#8fe39a'][i]);
    T('score').textContent=r.score.join('：');call.innerHTML=o.summary(r);foot.innerHTML=btn('完成','done',1);foot.querySelector('button').focus();foot.onclick=()=>dlg.close();const id3=run;(async()=>{while(dlg.open&&run===id3)await anim(1000,()=>{drawTop(r.win?a:bs[0],CX,CY+22,performance.now()/22)})})();
  },
  busy:()=>dlg.open
};
dlg.addEventListener('close',()=>{run++;foot.onclick=null;window.dispatchEvent(new Event('wanye:battle-closed'))});
})();
