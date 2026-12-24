/* 頑夜 TOY｜陀螺發射與對戰畫面 v28.12.49。勝負由後端先算好，這裡照結果演出來。 */
(function(){
'use strict';
const K=2,W=360,H=250,CX=180,CY=158,RX=132,RY=68,N=window.PX,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const NPC={gender:0,race:'race.human',hair:'hair.spiky',outfit:'outfit.overall',hat:'hat.none',back:'back.none',hand:'hand.none',hairC:0,skin:1,eye:0,face:0,cloth:4,cloth2:1};
const BOSS={gender:0,race:'race.imp',hair:'hair.long',outfit:'outfit.starrobe',hat:'hat.crown',back:'back.cape',hand:'hand.none',hairC:3,skin:0,eye:4,face:3,cloth:7,cloth2:4};
const sprite=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.k=s.k||1;const g=c.getContext('2d'),d=g.createImageData(s.W,s.H);d.data.set(s.data());g.putImageData(d,0,0);return c};
const doll=l=>{try{return sprite(N.doll(N.lookDNA(l)))}catch(e){return null}};
const dlg=document.createElement('dialog');dlg.className='bt-dlg';dlg.setAttribute('aria-label','陀螺對戰');
dlg.innerHTML=`<div class="bt-head"><span data-t="me"></span><b data-t="score" aria-live="polite">0：0</b><span data-t="foe"></span></div><canvas width="${W*K}" height="${H*K}" role="img" aria-label="對戰場地"></canvas><p class="bt-call" role="status"></p><div class="bt-foot"></div>`;
document.body.append(dlg);
const cv=dlg.querySelector('canvas'),g=cv.getContext('2d'),call=dlg.querySelector('.bt-call'),foot=dlg.querySelector('.bt-foot'),T=k=>dlg.querySelector(`[data-t="${k}"]`);
let run=0,S=null;

/* 場地：外圈加速軌、兩側出場袋、後方極限洞 */
const field=(()=>{
  const paint=boss=>{const c=document.createElement('canvas');c.width=W*K;c.height=H*K;const x=c.getContext('2d');x.scale(K,K);
    const el=(cx,cy,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,TAU);x.fill()},lin=(y0,y1,...s)=>{const q=x.createLinearGradient(0,y0,0,y1);s.forEach((v,i)=>q.addColorStop(i/(s.length-1),v));return q},rad=(cx,cy,r,...s)=>{const q=x.createRadialGradient(cx,cy,2,cx,cy,r);s.forEach((v,i)=>q.addColorStop(i/(s.length-1),v));return q};
    x.fillStyle=lin(0,74,boss?'#160c22':'#131f3a',boss?'#3a2150':'#2c4a7c');x.fillRect(0,0,W,74);x.fillStyle=lin(70,H,boss?'#241432':'#1c3052',boss?'#0f0818':'#0c1629');x.fillRect(0,70,W,H-70);
    for(const p of[70,W/2,W-70]){const q=x.createRadialGradient(p,0,4,p,0,90);q.addColorStop(0,boss?'rgba(255,120,150,.4)':'rgba(190,225,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(p-90,0,180,90)}
    el(CX,CY+16,RX+27,RY+19,'rgba(0,0,0,.4)');el(CX,CY+9,RX+23,RY+20,lin(CY-RY,CY+RY+30,boss?'#4a2a60':'#2c5a94',boss?'#1b0d28':'#122c50'));
    el(CX,CY,RX+22,RY+19,lin(CY-RY-20,CY+RY+20,boss?'#b07acb':'#a5cdf2',boss?'#6b3f86':'#4a86c8',boss?'#532d6c':'#326cad'));el(CX,CY+1,RX+15,RY+13,lin(CY-RY,CY+RY+14,boss?'#4c2b62':'#2f639f',boss?'#8b55a8':'#6fa8de'));
    [[34,CY],[W-34,CY]].forEach(([a,b])=>{el(a,b,20,17,lin(b-17,b+17,'#0a1020','#5c7ba6'));el(a,b,17,14,rad(a,b-3,18,'#05070e','#121c33'))});
    el(CX,CY-RY-7,31,11.5,lin(CY-RY-18,CY-RY+5,'#fff2c0',boss?'#c22f45':'#e09a12'));el(CX,CY-RY-6.5,23,7.5,rad(CX,CY-RY-9,24,'#05070e','#1a1428'));
    el(CX,CY,RX,RY,lin(CY-RY,CY+RY,boss?'#2c183e':'#8ea2bd',boss?'#5a3875':'#d5dfec',boss?'#7a4f9a':'#f4f8fd'));
    const q=x.createRadialGradient(CX,CY+8,8,CX,CY+8,RX*.8);q.addColorStop(0,boss?'rgba(170,120,205,.8)':'rgba(255,255,255,.95)');q.addColorStop(1,'rgba(255,255,255,0)');x.save();x.beginPath();x.ellipse(CX,CY,RX,RY,0,0,TAU);x.clip();x.translate(0,CY*.45);x.scale(1,.55);x.fillStyle=q;x.fillRect(0,-60,W,H*2);x.restore();
    x.lineWidth=5;x.strokeStyle=boss?'#7c1f33':'#1f6b41';x.beginPath();x.ellipse(CX,CY+1.5,RX-5,RY-3,0,0,TAU);x.stroke();x.strokeStyle=boss?'#ff6a78':'#4fc383';x.setLineDash([4,2.4]);x.beginPath();x.ellipse(CX,CY,RX-5,RY-3,0,0,TAU);x.stroke();x.setLineDash([]);
    x.lineWidth=1.4;x.strokeStyle='rgba(255,255,255,.65)';x.beginPath();x.ellipse(CX,CY,RX+19,RY+16.5,0,Math.PI*1.08,Math.PI*1.42);x.stroke();x.beginPath();x.ellipse(CX,CY,RX+19,RY+16.5,0,Math.PI*1.6,Math.PI*1.9);x.stroke();return c};
  return{a:paint(false),b:paint(true)}})();

function drawTop(fr,x,y,spin,o={}){
  const s=(o.s||1)*1.35,i=((Math.floor(spin*1.5)%24)+24)%24,w=46*s,h=46*s*.62;
  if(!o.air){g.fillStyle='rgba(15,20,45,.32)';g.beginPath();g.ellipse(x,y+9*s,17*s,7*s,0,0,TAU);g.fill()}
  g.save();g.translate(x,y);if(o.tilt)g.rotate(o.tilt);if(o.a!==undefined)g.globalAlpha=o.a;
  g.imageSmoothingEnabled=true;const q=g.createLinearGradient(-5*s,0,5*s,0);q.addColorStop(0,'#1c2233');q.addColorStop(.4,'#aeb7c8');q.addColorStop(1,'#1c2233');g.fillStyle=q;g.beginPath();g.moveTo(-6*s,4*s);g.lineTo(6*s,4*s);g.lineTo(2*s,12.5*s);g.lineTo(-2*s,12.5*s);g.fill();
  const dk=fr.dark[i-i%3];for(let k=4;k>0;k--)g.drawImage(dk,-w/2,-h/2+k*s,w,h);g.drawImage(fr[i],-w/2,-h/2,w,h);g.restore();
}
const snd=(n,v)=>window.SFX&&SFX(n,v);
function people(){
  const put=(c,x,flip,hop)=>{if(!c)return;const k=1.15/(c.k||1),w=c.width*k,h=c.height*k;g.save();g.translate(x,86-(hop?Math.abs(Math.sin(performance.now()/110))*5:0));if(flip)g.scale(-1,1);g.drawImage(c,-w/2,-h,w,h);g.restore()};
  put(S.meDoll,44,false,S.cheer===1);put(S.foeDoll,W-44,true,S.cheer===2);
}
const sparks=[];function spark(x,y,n,c){if(!c)snd(n>=28?'burst':'clash',n>=14?1:.6);for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.8,4);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-1.2,t:rnd(9,22),c:c||(Math.random()<.5?'#ffe27a':'#ff9b3d')})}}
function frame(){
  g.setTransform(K,0,0,K,0,0);g.imageSmoothingEnabled=false;const k=S.shake>0?S.shake:0;S.shake=Math.max(0,k-.6);g.translate(Math.round(rnd(-k,k)),Math.round(rnd(-k,k)));g.drawImage(S.boss?field.b:field.a,0,0,W,H);people();
}
function after(){for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.t--;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.t>10?3:2,p.t>10?3:2);if(p.t<=0)sparks.splice(i,1)}
  if(S.flash>0){g.fillStyle=`rgba(255,255,255,${S.flash})`;g.fillRect(-9,-9,W+18,H+18);S.flash-=.09}
  if(S.big){g.font=`400 ${S.big[2]||38}px "PN Pixel","PN Pixel Full","Noto Sans TC",sans-serif`;g.textAlign='center';g.lineWidth=7;g.strokeStyle='#1d2b4f';g.fillStyle=S.big[1];const y=S.big[3]||128;g.lineJoin='round';g.strokeText(S.big[0],CX,y);g.fillText(S.big[0],CX,y)}}
/* 跑一段動畫；換場或跳過時立刻結束 */
const anim=(ms,f)=>new Promise(done=>{const id=run,t0=performance.now(),go=t=>{if(id!==run)return done(false);const u=clamp((t-t0)/ms*(S.fast?2.2:1),0,1);frame();f(u);after();u<1?requestAnimationFrame(go):done(true)};requestAnimationFrame(go)});
const lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;

/* 倒數：3、2、1、GO SHOOT！兩邊的發射器一起拉緊。這段時間後端已經在算，玩家不用另外等 */
async function countdown(a,b){
  const two=(u,go)=>{g.fillStyle='rgba(12,18,40,.5)';g.fillRect(-9,-9,W+18,H+18);[[a,92,1],[b,W-92,-1]].forEach(([fr,x,m])=>{const q=go?0:Math.sin(u*Math.PI)*2,y=150+q;drawTop(fr,x,y+30,performance.now()/(go?20:120)*m,{s:1.35,air:true});
      g.fillStyle='#1d2b4f';g.fillRect(x-34,y-24,68,27);g.fillStyle=m>0?'#5b93d3':S.boss?'#8b2f56':'#d9605a';g.fillRect(x-31,y-21,62,21);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-31,y-21,62,5);g.fillStyle='#ffc52e';g.fillRect(x-7,y-16,14,11);g.fillStyle='#39425c';g.fillRect(x-6,y+3,12,10);
      const L=go?Math.min(1,u*3)*70:6+S.pull*5,hx=x-m*34;g.fillStyle='#e6edf7';g.fillRect(m>0?hx-L:hx,y-13,L,4);g.fillStyle='#ffd04a';g.fillRect(m>0?hx-L-9:hx+L,y-20,9,17)})};
  S.pull=0;
  for(const n of ['3','2','1']){S.pull++;S.shake=2;snd('beep');call.textContent=n+'…';if(!await anim(360,u=>{two(u);S.big=[n,'#fff',Math.round(104-Math.min(1,u*5)*24),118]}))return false}
  call.textContent='GO SHOOT！';snd('go');S.flash=.5;S.shake=5;return await anim(380,u=>{two(u,true);S.big=['GO SHOOT！','#ffd04a',Math.round(30+Math.min(1,u*6)*16),112]})&&(S.big=null,true);
}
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
  const pts=[0,1,2,3].map(()=>{const q=rnd(0,TAU),d=rnd(.1,.55);return[CX+Math.cos(q)*RX*d,CY+Math.sin(q)*RY*d]}),side=[rnd(38,62),rnd(38,62),rnd(38,62)],sgn=Math.random()<.5?1:-1;let sa=0,sb=0;S.big=start?null:['GO SHOOT！','#ffd04a',40];S.cheer=0;
  const from=start||await enter(a,b,pts[0]);S.big=null;if(!from)return false;
  let pa=from[0],pb=from[1];
  for(let i=0;i<4;i++){
    const m=pts[i],A=pa,B=pb,dash=i===3,w=i?side[i-1]*sgn*(i%2?1:-1):0,trail=[[],[]];
    snd('spin');if(!await anim(i?dash?430:560:260,u=>{const e=dash?u*u:ease(u),bow=Math.sin(Math.PI*u),dx=m[0]-A[0],dy=m[1]-A[1],L=Math.hypot(dx,dy)||1;const cl=p=>{const x=(p[0]-CX)/(RX-20),y=(p[1]-CY)/(RY-14),d=Math.hypot(x,y);return d>1?[CX+x/d*(RX-20),CY+y/d*(RY-14)]:p};
      pa=cl([lerp(A[0],m[0]-18,e)+bow*w,lerp(A[1],m[1],e)+bow*w*.55]);pb=cl([lerp(B[0],m[0]+18,e)-bow*w,lerp(B[1],m[1],e)-bow*w*.55]);sa+=1.5;sb-=1.5;
      if(dash){[[pa,0],[pb,1]].forEach(([p,k])=>{trail[k].push(p);trail[k].slice(-7).forEach((q,z)=>{g.fillStyle=k?`rgba(255,110,90,${z/12})`:`rgba(90,190,255,${z/12})`;g.beginPath();g.ellipse(q[0],q[1],15,8,0,0,TAU);g.fill()})})}
      const o=[[a,pa,sa],[b,pb,sb]].sort((x,y)=>x[1][1]-y[1][1]);o.forEach(x=>drawTop(x[0],x[1][0],x[1][1],x[2]))}))return false;
    spark(m[0],m[1]-4,dash?34:14);S.shake=dash?7:3;if(dash)S.flash=.7;
    if(i<3){const q=rnd(-.5,.5);const A2=pa,B2=pb;if(!await anim(150,u=>{pa=[A2[0]-u*22,A2[1]+q*u*20];pb=[B2[0]+u*22,B2[1]-q*u*20];sa+=1.3;sb-=1.3;drawTop(a,...pa,sa);drawTop(b,...pb,sb)}))return false}
  }
  // 收尾：依贏法演出
  const win=r.me?a:b,lose=r.me?b:a,wp=r.me?pa:pb,lp=(r.me?pb:pa).slice(),dir=r.me?1:-1;let sw=0,sl=0;S.big=[({停轉:'旋轉',出場:'擊飛',解體:'爆裂'}[r.how]||r.how)+'！+'+r.point,r.me?'#ffd768':'#ff8f8f'];S.cheer=r.me?1:2;if(r.how==='極限')snd('perfect');if(r.how!=='解體')snd(r.how==='停轉'?'stop':'out');const bits=r.how==='解體'?['c','a','r','t'].map((_,i)=>({x:lp[0],y:lp[1],vx:rnd(-3.4,3.4),vy:rnd(-4.6,-2),i})):null;let burst=false;
  const eqL=r.me?S.foe.eqs[r.foe]:S.me.eqs[r.mine||0];const pics=bits&&eqL.map(id=>PX_PART_NOW(id));
  return anim(1150,u=>{
    sw+=1.2;const back=Math.min(1,u*1.6),W2=[lerp(wp[0],CX,back),lerp(wp[1],CY,back)];
    const L=()=>{
      if(r.how==='極限'){const e=Math.min(1,u*1.7);sl+=3;drawTop(lose,lerp(lp[0],CX,e),lerp(lp[1],CY-RY-7,e)-Math.sin(Math.PI*e)*46,sl,{s:lerp(1,.42,e),air:true,a:e>=1?clamp(1-(u-.6)*5,0,1):1,tilt:e*dir});if(e>=1&&!burst){burst=true;spark(CX,CY-RY-8,30,'#ffd768');S.shake=6}}
      else if(r.how==='出場'){const e=Math.min(1,u*1.8),tx=dir>0?W-34:34;sl+=2;drawTop(lose,lerp(lp[0],tx,e),lerp(lp[1],CY,e)-Math.sin(Math.PI*e)*34,e<1?sl:3,{s:lerp(1,.72,e),air:e<1,tilt:e*dir*.7})}
      else if(bits){if(!burst){burst=true;spark(lp[0],lp[1],30);S.shake=6}bits.forEach((p,i)=>{if(p.y<CY+RY-6||p.vy<0){p.x+=p.vx*.8;p.y+=p.vy*.8;p.vy+=.32}g.save();g.imageSmoothingEnabled=true;g.translate(p.x,p.y);g.rotate(u*7*(i%2?1:-1));g.drawImage(pics[i],-19,-19,38,38);g.restore()})}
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
  /* o：me{name,eqs,names,look}、foe{name,eqs,boss}、fire(力道)→結果或 null */
  async open(o){
    const id=++run;const mq=o.me.eqs||[o.me.eq];o.me.eqs=mq;await PX_TOP_LOAD([...mq,...o.foe.eqs]);if(id!==run)return;S={me:o.me,foe:o.foe,boss:!!o.foe.boss,shake:0,flash:0,big:null,cheer:0,fast:false};sparks.length=0;const as=mq.map(PX_TOP_FRAMES),a=as[0],bs=o.foe.eqs.map(PX_TOP_FRAMES);S.meDoll=o.me.look?doll(o.me.look):null;S.foeDoll=doll(S.boss?BOSS:NPC);
    T('me').textContent=o.me.name;T('foe').textContent=o.foe.name;T('score').textContent='0：0';dlg.classList.toggle('boss',S.boss);if(!dlg.open)dlg.showModal();
    const btn=(t,k,go)=>`<button type="button" class="av-btn${go?' go':''}" data-b="${k}">${t}</button>`;
    const ask=()=>new Promise(ok=>{let p=0;const t0=performance.now();call.textContent=S.boss?`${o.foe.name}：「讓我看看你組的陀螺。」`:'指針到綠色時按下去，力道最強。';foot.innerHTML=btn('先不打','quit')+btn('發射！','fire',1);foot.querySelector('[data-b=fire]').focus();
      const go=t=>{if(id!==run||!dlg.open)return ok(null);p=.5+.5*Math.sin((t-t0)/420-1.57);frame();launcher(a,p,0,false);after();S.raf=requestAnimationFrame(go)};S.raf=requestAnimationFrame(go);
      foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;cancelAnimationFrame(S.raf);foot.onclick=null;ok(b.dataset.b==='fire'?power(p):null)}});
    let r=null,first=null;
    for(let pw=null;!r;){
      if(pw===null)pw=await ask();if(id!==run)return;if(pw===null){run++;dlg.close();return}
      foot.innerHTML='';const word=pw>=95?'力道完美！':pw>=70?'力道很好！':'力道普通。';call.textContent=word+'準備…';snd(pw>=95?'perfect':'clack');const job=o.fire(pw);
      let wait=true;job.then(()=>wait=false,()=>wait=false);foot.innerHTML='';if(!await countdown(a,bs[0])||id!==run)return;S.big=null;snd('launch');await anim(180,u=>launcher(a,0,u,true));if(id!==run)return;foot.innerHTML='';call.textContent=S.boss&&mq.length<2?`${o.foe.name}第 1 顆上場`:mq.length>1?'兩邊的第 1 顆進場':'兩顆陀螺進場';first=await warm(a,bs[0],()=>wait);
      r=await job;if(id!==run)return;
      if(!r){call.textContent=o.error()||'沒有成功，請再試一次。';foot.innerHTML=btn('關閉','quit')+btn('再試一次','again',1);const k=await new Promise(ok=>{foot.onclick=e=>{const b=e.target.closest('[data-b]');if(b){foot.onclick=null;ok(b.dataset.b)}}});if(k==='quit'){run++;dlg.close();return}}
    }
    foot.innerHTML=btn('兩倍速','fast')+btn('看結果','skip');foot.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;if(b.dataset.b==='fast'){S.fast=!S.fast;b.textContent=S.fast?'一倍速':'兩倍速'}else{run++;foot.onclick=null}};
    const s=[0,0];const id2=run;for(let i=0;i<r.rounds.length&&run===id2;i++){const x=r.rounds[i];const mi=x.mine||0;call.textContent=`第 ${i+1} 局`+(mq.length>1?`，你的第 ${mi+1} 顆${o.me.names&&o.me.names[mi]?'「'+o.me.names[mi]+'」':''}對第 ${x.foe+1} 顆`:S.boss?`，${o.foe.name}第 ${x.foe+1} 顆`:'');if(!await round(x,as[mi],bs[x.foe],i?null:first))break;s[x.me?0:1]+=x.point;T('score').textContent=s.join('：')}
    if(!dlg.open)return;run++;S.big=[r.win?'勝利！':'落敗',r.win?'#ffd768':'#c9d6f3'];S.cheer=r.win?1:2;S.shake=0;snd(r.win?'win':'lose');if(r.win)for(let i=0;i<4;i++)spark(rnd(60,300),rnd(60,130),16,['#ffd768','#5bd6ff','#ff8fb0','#8fe39a'][i]);
    T('score').textContent=r.score.join('：');call.innerHTML=o.summary(r);foot.innerHTML=btn('完成','done',1);foot.querySelector('button').focus();foot.onclick=()=>dlg.close();const id3=run;(async()=>{while(dlg.open&&run===id3)await anim(1000,()=>{drawTop(r.win?as[(r.rounds[r.rounds.length-1]||{}).mine||0]:bs[(r.rounds[r.rounds.length-1]||{}).foe||0],CX,CY+22,performance.now()/22)})})();
  },
  busy:()=>dlg.open
};
dlg.addEventListener('close',()=>{run++;foot.onclick=null;window.dispatchEvent(new Event('wanye:battle-closed'))});
})();
