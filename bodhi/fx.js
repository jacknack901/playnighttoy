'use strict';
// 粒子與 22 位神明各自的出場特效。座標：原點=神明座位中央，單位=u(隨螢幕縮放)
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, seg=(p,a,b)=>clamp((p-a)/(b-a)), lerp=(a,b,t)=>a+(b-a)*t;
const eo=t=>1-(1-t)**3, ei=t=>t*t*t, io=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2, back=t=>1+2.7*((t-1)**3)+1.7*((t-1)**2);
const bounce=t=>t<1/2.75?7.56*t*t:t<2/2.75?7.56*(t-=1.5/2.75)*t+.75:t<2.5/2.75?7.56*(t-=2.25/2.75)*t+.9375:7.56*(t-=2.625/2.75)*t+.984;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const PX=[];let LOW=matchMedia('(prefers-reduced-motion:reduce)').matches;
const emit=(ty,x,y,o={})=>{if(PX.length>(LOW?90:420))return;PX.push(Object.assign({ty,x,y,vx:0,vy:0,g:0,l:0,m:2,r:8,a:rnd(TAU),va:rnd(-2,2),c:'#ffe28a',sw:0},o))};
function stepPX(dt){for(let i=PX.length-1;i>=0;i--){const p=PX[i];p.l+=dt;if(p.l>p.m){PX[i]=PX[PX.length-1];PX.pop();continue}p.vy+=p.g*dt;p.x+=(p.vx+Math.sin(p.l*3+p.a)*p.sw)*dt;p.y+=p.vy*dt;p.a+=p.va*dt;if(p.dr){p.vx*=1-p.dr*dt;p.vy*=1-p.dr*dt}}}
const PD={
 spark:(c,p)=>{glow(c,0,0,p.r*2.2,p.c,1);E(c,0,0,p.r*.28,p.r*.28,'#fffdf0')},
 smoke:(c,p,k)=>{c.globalAlpha*=.34;glow(c,0,0,p.r*(1+k*2.4),p.c,.8)},
 puff:(c,p,k)=>{E(c,0,0,p.r*(.5+k),p.r*(.5+k),p.c)},
 petal:(c,p)=>{if(/^#(d8e|8ab|c8f)/.test(p.c))S(c,'M0 -10C9 -5 8 6 0 10C-8 6 -9 -5 0 -10Z',LG(c,0,-10,0,10,'#ffffff',p.c));else spr(c,'p_petal',11)},
 leaf:(c,p)=>{c.rotate(Math.PI);spr(c,LF[p.c]||'lf_y',10.5)},
 coin:(c,p)=>{c.rotate(-p.a);spr(c,'p_coin'+((Math.floor(p.a*3)%6)+6)%6,11.5)},
 ingot:c=>drawIngot(c),
 feather:(c,p)=>spr(c,'p_feather',6),
 drop:(c,p)=>{c.rotate(-p.a);S(c,'M0 -8C6 2 5 8 0 8C-5 8 -6 2 0 -8Z',p.c)},
 rose:(c,p)=>spr(c,'p_rose',10),
 glyph:(c,p)=>{c.rotate(-p.a+Math.sin(p.l*2)*.2);c.font=`700 ${p.r*2.4}px "LXGW WenKai TC",serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=p.c;c.fillText(p.t,0,0)},
 star:(c,p)=>{glow(c,0,0,p.r*2.4,'#ffe28a',.6);spr(c,'p_star',p.r*1.05)},
 powder:(c,p,k)=>{c.globalAlpha*=.75;glow(c,0,0,p.r*(1+k*1.6),p.c,1)},
 flower:(c,p)=>spr(c,/^#f(ff)/.test(p.c)&&p.c!=='#ffc0c8'?'p_flower':'p_flowerp',9.5),
 sand:(c,p)=>E(c,0,0,p.r*.3,p.r*.3,p.c)};
function drawPX(c,filter){for(const p of PX){if(!!p.back!==filter)continue;const k=p.l/p.m;c.save();c.translate(p.x,p.y);c.rotate(p.a);const s=p.s||1;if(s!==1)c.scale(s,s);c.globalAlpha=Math.min(1,k*8,(1-k)*2.6);PD[p.ty](c,p,k);c.restore()}}
const burst=(ty,n,sp,o)=>{if(LOW)n=n*.3|0;for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(sp*.3,sp);emit(ty,o.x||0,o.y===undefined?-120:o.y,{...o,x:undefined,y:undefined,vx:Math.cos(a)*v,vy:Math.sin(a)*v,...(o.c instanceof Array?{c:pick(o.c)}:{})});const q=PX[PX.length-1];if(q){q.x=o.x||0;q.y=o.y===undefined?-120:o.y}}};
const rain=(ty,p,rate,hw,o={})=>{if(Math.random()<rate*(LOW?.3:1))emit(ty,rnd(-hw,hw),-620,{vy:rnd(120,260),vx:rnd(-20,20),sw:40,m:4.5,...o,...(o.c instanceof Array?{c:pick(o.c)}:{})})};
const zig=(c,x0,y0,x1,y1,seed,w,col)=>{const r=rngOf(seed),q=[[x0,y0]];for(let i=1;i<9;i++){const k=i/9;q.push([lerp(x0,x1,k)+(r()-.5)*70,lerp(y0,y1,k)+(r()-.5)*24])}q.push([x1,y1]);const go=(W,s)=>{c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=s;c.lineWidth=W;c.stroke()};go(w*5,hexA(col,.3));go(w*2.2,hexA(col,.8));go(w,'#fff')};
const flame=(c,x,y,h,t,k=0)=>{if(h<4)return;for(let j=0;j<3;j++){const H=h*[1,.74,.46][j],w=h*[.3,.2,.12][j],s=Math.sin(t*4.2+k+j*.7)*w*.55,s2=Math.sin(t*3.1+k*1.7+j)*w*.4;S(c,new Path2D(`M${x} ${y+4}C${x-w*1.7} ${y-H*.12} ${x-w*1.2+s2} ${y-H*.42} ${x-w*.4+s2} ${y-H*.6}C${x-w*.1} ${y-H*.74} ${x-w*.2+s} ${y-H*.88} ${x+s} ${y-H}C${x+w*.5+s} ${y-H*.8} ${x+w*.5} ${y-H*.66} ${x+w*.8-s2} ${y-H*.5}C${x+w*1.7} ${y-H*.3} ${x+w*1.4} ${y-H*.08} ${x} ${y+4}Z`),LG(c,0,y-H,0,y+4,...[['rgba(255,150,60,0)','rgba(248,110,40,.6)','rgba(214,50,34,.75)'],['rgba(255,220,120,.1)','rgba(255,170,60,.8)','rgba(250,110,40,.75)'],['rgba(255,255,230,.5)','rgba(255,240,160,.95)','rgba(255,200,90,.7)']][j]))}};
// 每位:ms 時長;pose(p) 神明姿態;b 背後特效;f 前景特效;hit 撞擊時刻(閃光+震動)
const ENT={
 guanyin:{ms:4600,hit:.5,pose:p=>({y:lerp(90,0,eo(seg(p,.35,.8))),s:lerp(.4,1,eo(seg(p,.35,.75))),a:seg(p,.38,.55)}),
  b:(c,p,t,w)=>{rays(c,0,-150,18,420,t*.12,'#ffe1ea',seg(p,.4,.7)*.8);for(let i=0;i<4;i++){const k=(p*2+i/4)%1;E(c,0,14,k*300,k*44,null,hexA('#ffe1ea',(1-k)*.8),3)}},
  f:(c,p,t,w)=>{const o=eo(seg(p,.2,.75)),r=eo(seg(p,0,.25)),a=1-seg(p,.85,1);c.globalAlpha=a;for(let i=-4;i<=4;i++){const k=Math.abs(i);at(c,i*10*o,30,i*lerp(.03,.36,o),[r*1.5,r*lerp(2.2,1.05,o)],()=>{c.scale(2.15,2.15);lotusPetal(c,'#fff8f9',k%2?'#e87896':'#f49cb2','#c05a7c')})}c.globalAlpha=1;rain('petal',p,.5,w,{c:['#ffc2d2','#ff9ab8','#fff0f4']})}},
 sakya:{ms:4600,hit:.62,pose:p=>({s:lerp(1.5,1,eo(seg(p,.5,.8))),a:seg(p,.52,.7)}),
  b:(c,p,t)=>{const k=eo(seg(p,.1,.6));rays(c,0,-140,24,560*k,t*.15,'#ffd86a',.95);for(let j=0;j<3;j++)at(c,0,-140,t*(j%2?-.4:.4),k,()=>{E(c,0,0,110+j*42,110+j*42,null,hexA('#ffe9a0',.8),2.6);for(let i=0;i<8;i++)at(c,0,0,i*TAU/8,1,()=>at(c,0,-(110+j*42),Math.PI,1,()=>spr(c,'lf_y',8)))})},
  f:(c,p,t)=>{if(p<.62&&Math.random()<.9){const a=rnd(TAU),r=rnd(260,380);emit('leaf',Math.cos(a)*r,-140+Math.sin(a)*r,{vx:-Math.cos(a)*r*1.1-Math.sin(a)*180,vy:-Math.sin(a)*r*1.1+Math.cos(a)*180,m:.95,c:pick(['#ffe28a','#d2cf6a','#7ab862']),s:1.3})}}},
 yaoshi:{ms:4600,hit:.72,pose:p=>({y:lerp(-420,0,eo(seg(p,.3,.75))),a:seg(p,.3,.42)}),
  b:(c,p,t)=>{const w=110*eo(seg(p,0,.25))*(1-seg(p,.9,1)*.6);c.fillStyle=LG(c,-w,0,w,0,'rgba(60,130,230,0)','rgba(110,190,255,.75)','rgba(235,250,255,.95)','rgba(110,190,255,.75)','rgba(60,130,230,0)');c.fillRect(-w,-700,w*2,730);E(c,0,20,w*1.5,20,'rgba(160,215,255,.6)')},
  f:(c,p,t)=>{const k=eo(seg(p,.35,.7));for(let i=0;i<7;i++){const a=i/7*TAU+t*1.5,x=Math.cos(a)*150*k,y=-110+Math.sin(a)*44*k;glow(c,x,y,34,'#6ab8ff',k);E(c,x,y,8,8,'#e8f6ff','#3a7ac8',2)}if(Math.random()<.5)emit('spark',rnd(-90,90),20,{vy:-rnd(120,320),m:1.6,c:'#8fd0ff'})}},
 mile:{ms:4300,hit:.4,pose:p=>{const k=seg(p,.12,.75),b=bounce(k),sq=Math.max(0,1-Math.abs(k-.364)*14)*.22;return{y:lerp(-640,0,b),sx:1+sq,sy:1-sq,a:1}},
  b:(c,p,t)=>{rays(c,0,-130,14,420,t*.3,'#ffd890',seg(p,.4,.6)*.9);for(let i=0;i<5;i++){const k=eo(seg(p,0,.35));at(c,(i-2)*120,-330+Math.sin(t+i)*10,0,k*(1-seg(p,.8,1)),()=>puff(c,'#fff6e0','#ffd8a0','#e0a860'))}},
  f:(c,p,t)=>{if(p>.4&&p<.8&&Math.random()<.6)emit('coin',rnd(-60,60),-40,{vx:rnd(-240,240),vy:rnd(-420,-220),g:760,m:1.8})}},
 mazu:{ms:4800,hit:.5,pose:(p,t)=>({x:Math.sin(p*9)*70*(1-seg(p,.4,.85)),y:lerp(240,0,eo(seg(p,.15,.6)))-Math.sin(p*13)*26*(1-seg(p,.6,1)),r:Math.sin(p*9)*.12*(1-seg(p,.4,.85)),a:seg(p,.18,.3)}),
  b:(c,p,t,w)=>wave(c,p,t,w,0),f:(c,p,t,w)=>{wave(c,p,t,w,1);if(p<.8&&Math.random()<.8)emit('drop',rnd(-w,w),20,{vy:rnd(-420,-180),g:700,m:1.3,c:pick(['#e8fbff','#9fe6ee'])})}},
 guan:{ms:4200,hit:.55,pose:p=>({s:lerp(3.2,1,ei(seg(p,.38,.55))),a:seg(p,.38,.46),y:lerp(-80,0,seg(p,.38,.55))}),
  b:(c,p,t,w)=>{const k=eo(seg(p,.5,.75))*(1-seg(p,.88,1)*.7);for(let i=-6;i<=6;i++)if(i)flame(c,i*44,34,(260-Math.abs(i)*18)*k*(1+.15*Math.sin(t*9+i)),t,i*2)},
  f:(c,p,t)=>{[[.08,.24,-.6],[.2,.36,.7]].forEach(([a,b,r])=>{const k=seg(p,a,b);if(k>0&&k<1||p<b+.12&&p>b){const al=p>b?1-seg(p,b,b+.12):1;c.globalAlpha=al;at(c,0,-150,r,1,()=>{const L0=lerp(-480,480,io(k));S(c,new Path2D(`M-480 0Q0 -46 ${L0} 0Q0 -14 -480 0Z`),'#eafff4');S(c,new Path2D(`M-480 0Q0 -80 ${L0} 0Q0 -30 -480 0Z`),hexA('#5affb0',.45))});c.globalAlpha=1}});if(p>.5&&Math.random()<.8)emit('spark',rnd(-220,220),30,{vy:-rnd(160,420),m:1.4,c:'#ff8a2a',r:10})}},
 tudi:{ms:4000,hit:.3,pose:p=>{const k=back(seg(p,.3,.55));return{s:Math.max(.01,k),y:-Math.abs(Math.sin(seg(p,.55,.9)*Math.PI*2))*26,a:p>.3?1:0}},
  b:(c,p,t)=>{rays(c,0,20,16,460,t*.1,'#ffe07a',seg(p,.3,.45)*.8);const k=seg(p,0,.3);if(k<1)for(let i=0;i<9;i++)L(c,[[0,20],[Math.cos(i*.7)*160*k,20+Math.sin(i*.7)*22*k]],'#ffe07a',4*(1-k)+2)},
  f:(c,p,t)=>{if(p>.28&&p<.42)for(let i=0;i<3;i++)emit('puff',rnd(-60,60),rnd(-60,20),{vx:rnd(-200,200),vy:rnd(-160,20),r:rnd(20,46),m:1.1,dr:2,c:pick(['#fff1c4','#ffe08a','#ffd05a'])});if(p>.35&&p<.75&&Math.random()<.35)emit('ingot',rnd(-120,120),20,{vx:rnd(-90,90),vy:rnd(-460,-260),g:700,m:1.6,s:.7})}},
 caishen:{ms:4600,hit:.68,pose:p=>{const k=seg(p,.25,.68);return{y:lerp(-560,0,eo(k)),sx:Math.cos((1-eo(k))*TAU*3)||.01,a:seg(p,.25,.32)}},
  b:(c,p,t)=>{rays(c,0,-130,20,560,-t*.25,'#ffd23e',seg(p,.1,.4));at(c,0,-140,0,eo(seg(p,.3,.7))*4.4,()=>{c.globalAlpha=.9*(1-seg(p,.85,1)*.4);drawIngot(c);c.globalAlpha=1})},
  f:(c,p,t,w)=>{for(let i=0;i<2;i++)rain(pick(['coin','coin','ingot']),p,.6,w,{vy:rnd(320,560),sw:0,m:2.4,s:rnd(.7,1.2)})}},
 yuelao:{ms:4800,hit:.6,pose:p=>({y:lerp(-150,0,io(seg(p,.4,.8))),s:lerp(.12,1,io(seg(p,.4,.8))),a:seg(p,.4,.5)}),
  b:(c,p,t)=>{const k=eo(seg(p,0,.45)),y=lerp(120,-170,k);glow(c,0,y,330,'#fff0c8',k);at(c,0,y,0,k,()=>spr(c,'fx_moon',70))},
  f:(c,p,t,w)=>{const N=40,al=1-seg(p,.88,1);c.globalAlpha=al;[-1,1].forEach(s=>{for(let j=0;j<3;j++){const k=eo(seg(p,.05+j*.08,.55+j*.08)),q=[];for(let i=0;i<=N*k;i++){const u=i/N;q.push([s*lerp(w+40,0,u),-300+j*120+Math.sin(u*9+j*2+t)*50*(1-u)+(u*u)*(190-j*120)])}if(q.length>2)L(c,q,'#ff2a3a',4)}});const h=back(seg(p,.55,.72));if(h>0)at(c,0,-110,0,h*2.4*(1+.7*seg(p,.72,1)),()=>{c.globalAlpha=(1-seg(p,.72,.9));glow(c,0,-6,50,'#ff9aa8',.8);at(c,0,-6,0,1,()=>spr(c,'p_heart',19))});c.globalAlpha=1;if(p>.6)rain('petal',p,.35,w,{c:['#ff9aa8','#ff5a6a']})}},
 wenchang:{ms:4800,hit:.62,pose:p=>({s:lerp(.7,1,eo(seg(p,.55,.8))),a:seg(p,.55,.75)}),
  b:(c,p,t)=>{const k=seg(p,.05,.5);E(c,0,-140,178,178,hexA('#fffaf0',.9*eo(seg(p,.4,.6))));if(k>0){c.lineCap='round';for(let j=0;j<5;j++){c.beginPath();c.arc(0,-140,172+j*5-10,-1.3+j*.03,-1.3+k*(TAU*.95-j*.12));c.strokeStyle=hexA('#1c2440',.9-j*.12);c.lineWidth=16-j*3;c.stroke()}const a=-1.3+k*TAU*.95;if(k<1)at(c,Math.cos(a)*172,-140+Math.sin(a)*172,.5,2,()=>{S(c,'M-4 -8H4V-80H-4Z','#c47a1c',OL,1.6);S(c,'M-6 -10Q-8 6 0 18Q8 6 6 -10Z','#1c2440')})}},
  f:(c,p,t,w)=>{if(Math.random()<.4)emit('glyph',rnd(-w,w),-600,{vy:rnd(130,240),va:0,m:4,r:rnd(9,17),t:pick([...'文章智慧學思筆墨書金榜題名登科']),c:pick(['#fffbe0','#d8f0c0','#ffe28a'])});if(p>.6&&Math.random()<.4)emit('star',rnd(-180,180),rnd(-320,0),{m:1.2,r:rnd(5,11)})}},
 jigong:{ms:4600,hit:.7,pose:p=>{const k=seg(p,.15,.72);return{x:Math.sin(k*11)*170*(1-k),y:lerp(-260,0,eo(k))-Math.abs(Math.sin(k*14))*40*(1-k),r:(1-k)*k*4*Math.sin(k*20)+Math.sin(seg(p,.72,1)*9)*.12*(1-seg(p,.72,1)),a:seg(p,.15,.25)}},
  b:(c,p,t)=>{const k=eo(seg(p,0,.25))*(1-seg(p,.72,.95));for(let i=0;i<13;i++){const y=30-i*40,r=(36+i*17)*k;c.beginPath();c.ellipse(Math.sin(t*6+i*.6)*18,y,r,r*.2,0,t*9+i,t*9+i+4.4);c.strokeStyle=`rgba(255,246,214,${.75*k})`;c.lineWidth=7-i*.28;c.stroke()}},
  f:(c,p,t)=>{if(p<.75&&Math.random()<.7)emit('leaf',rnd(-120,120),rnd(-420,30),{vx:rnd(-420,420),vy:rnd(-160,40),va:8,m:1.2,c:pick(['#d2cf6a','#66ac5e','#e8d8a0'])})}},
 nezha:{ms:4200,hit:.74,pose:p=>{const q=[[-420,-420],[330,-330],[-260,-200],[220,-90],[-60,-200],[0,0]],k=seg(p,.08,.74)*5,i=Math.min(4,k|0),f=io(k-i);return{x:lerp(q[i][0],q[i+1][0],f),y:lerp(q[i][1],q[i+1][1],f),s:lerp(.35,1,seg(p,.1,.74)),r:(i<5&&p<.74?(q[i+1][0]>q[i][0]?.35:-.35):0),a:p>.08?1:0}},
  b:(c,p,t)=>{const s=seg(p,.72,.8);rays(c,0,-130,16,460,t*.8,'#ffab4a',s*.9)},
  f:(c,p,t)=>{if(p>.08&&p<.8){const o=ENT.nezha.pose(p);for(let i=0;i<4;i++)emit('spark',o.x+rnd(-20,20),o.y+rnd(-10,10),{vx:rnd(-60,60),vy:rnd(-30,60),m:.9,r:rnd(12,26),c:pick(['#ff6a1e','#ffb03a','#ffe07a'])})}}},
 xuantian:{ms:4800,hit:.6,pose:p=>({y:lerp(-480,0,eo(seg(p,.6,.85))),a:seg(p,.6,.68)}),
  b:(c,p,t)=>{const q=[[-190,-400],[-130,-430],[-60,-410],[0,-370],[20,-310],[120,-300],[140,-370]],k=seg(p,.02,.45)*7;c.globalAlpha=1-seg(p,.9,1)*.5;for(let i=0;i<7;i++){if(i<k-1)L(c,[q[i],q[i+1]],'rgba(200,220,255,.8)',2.4);if(i<k){glow(c,...q[i],44,'#a8c4ff',1);star(c,...q[i],12,'#fff')}}if(k>6.9)L(c,[q[6],q[3]],'rgba(200,220,255,.8)',2.4);c.globalAlpha=1},
  f:(c,p,t)=>{const k=ei(seg(p,.46,.6)),a=1-seg(p,.78,.92);if(p>.46&&a>0){c.globalAlpha=a;at(c,0,lerp(-1100,-372,k),Math.PI,[2.7,3.1],()=>{swordUp(c)});c.globalAlpha=1}if(p>.6){const r=eo(seg(p,.6,.85));E(c,0,20,r*360,r*56,null,hexA('#a8c4ff',1-r),8*(1-r)+1)}}},
 ganesha:{ms:4500,hit:.5,pose:(p,t)=>{const k=seg(p,.5,.95);return{s:back(seg(p,.4,.6))||.01,a:p>.4?1:0,y:-Math.abs(Math.sin(k*TAU*1.5))*44*(1-k*.5),r:Math.sin(k*TAU*1.5)*.16}},
  b:(c,p,t,w)=>{const C=['#ff4a8a','#ffb02a','#4ac8a0','#4a9af0','#c86af0'];for(let i=0;i<7;i++){const k=eo(seg(p,.04+i*.06,.4+i*.06)),a=i*2.4;glow(c,Math.cos(a)*170,-150+Math.sin(a)*130,190*k,C[i%5],1-seg(p,.8,1)*.7)}},
  f:(c,p,t,w)=>{const k=bounce(seg(p,.1,.5));for(let s=-1;s<=1;s+=2)for(let j=0;j<2;j++)for(let i=0;i<16;i++){const u=i/15,x=s*lerp(w,30+j*50,u),y=lerp(-900,-480,k)+Math.sin(u*Math.PI)*(90+j*50);E(c,x,y,11,11,RG(c,x-4,y-4,16,'#fff2b0',(i+j)%2?'#ff9a1e':'#ffd23a',(i+j)%2?'#d8641a':'#e89a20'))}if(Math.random()<.8)emit('powder',rnd(-w,w),rnd(-300,30),{vx:rnd(-60,60),vy:rnd(-140,-30),r:rnd(16,40),m:1.6,c:pick(['#ff4a8a','#ffb02a','#4ac8a0','#4a9af0'])})}},
 jesus:{ms:5200,hit:0,pose:p=>({y:lerp(-420,0,io(seg(p,.25,.9))),a:seg(p,.25,.45)}),
  b:(c,p,t,w)=>{const k=eo(seg(p,.05,.4));c.globalAlpha=k;c.fillStyle=LG(c,0,-700,0,40,'rgba(255,252,230,.95)','rgba(255,240,190,.55)','rgba(255,236,170,.15)');c.beginPath();c.moveTo(-50*k,-700);c.lineTo(50*k,-700);c.lineTo(190*k,34);c.lineTo(-190*k,34);c.fill();rays(c,0,-560,22,620,t*.04,'#fff6d2',.7);c.globalAlpha=1;[-1,1].forEach(s=>{for(let i=0;i<4;i++)at(c,s*(lerp(20,190,k)+i*74),-430-i%2*46+Math.sin(t+i)*4,0,1.25,()=>puff(c,'#fffaf0','#ffe4b0','rgba(220,170,110,.6)'))})},
  f:(c,p,t)=>{[-1,1].forEach((s,i)=>{const k=seg(p,.35+i*.08,.95);if(k<=0||k>=1)return;at(c,s*lerp(330,-330,k),-300-Math.sin(k*Math.PI)*90+i*34,0,[-s*.55,.55],()=>drawBird(c,'pigeonW',{fly:1,t}))});if(Math.random()<.3)emit('feather',rnd(-160,160),-460,{vy:rnd(40,90),sw:50,m:5,c:'#fff'})}},
 mary:{ms:5000,hit:0,pose:p=>({y:lerp(-300,0,io(seg(p,.3,.85))),s:lerp(.8,1,seg(p,.3,.85)),a:io(seg(p,.3,.65))}),
  b:(c,p,t)=>{glow(c,0,-150,420,'#bcd8ff',seg(p,0,.4));rays(c,0,-150,20,440,t*.06,'#e8f2ff',seg(p,.3,.6)*.7);for(let i=0;i<12;i++){const k=eo(seg(p,i*.03,.3+i*.03)),a=i/12*TAU-Math.PI/2+t*.2,r=lerp(520,150,k);glow(c,Math.cos(a)*r,-150+Math.sin(a)*r,34,'#fff0b0',k);star(c,Math.cos(a)*r,-150+Math.sin(a)*r,13*k,'#fff6d0')}},
  f:(c,p,t,w)=>rain('rose',p,.5,w,{c:['#ff8aa8','#fff0f4','#ffb8c8'],vy:rnd(90,190),m:5.5})},
 michael:{ms:4200,hit:.5,pose:p=>{const k=ei(seg(p,.12,.5));return{x:lerp(-460,0,k),y:lerp(-560,0,k),r:lerp(.7,0,seg(p,.4,.55)),s:lerp(.5,1,k),a:p>.12?1:0,wing:1.4*(1-seg(p,.6,1))}},
  b:(c,p,t)=>{rays(c,0,-130,12,560,.2,'#d8e8ff',seg(p,.5,.56)*(1-seg(p,.8,1)*.5));const k=seg(p,.12,.5);if(p<.55){const e=ei(k);L(c,[[-560,-680],[lerp(-460,0,e),lerp(-690,-130,e)]],'rgba(255,255,255,.7)',26*(1-e)+4)}},
  f:(c,p,t)=>{if(p>.5){const r=eo(seg(p,.5,.8));E(c,0,16,r*420,r*66,null,hexA('#ffffff',1-r),14*(1-r)+1);if(p<.56)burst('feather',6,520,{y:-60,m:2.6,dr:1.6,g:60,c:['#fff','#e8f2ff'],s:1.3})}}},
 athena:{ms:4700,hit:.62,pose:p=>({s:lerp(.05,1,back(seg(p,.55,.75))),a:p>.55?1:0,y:0}),
  b:(c,p,t)=>{const k=io(seg(p,.04,.46));rays(c,0,-150,18,460,t*.06,'#ffeeb8',seg(p,.3,.6)*.8);at(c,0,-160,t*.18+(1-k)*4,.15+k*.98,()=>{c.globalAlpha=Math.min(1,k*2)*(1-seg(p,.8,1)*.35);spr(c,'fx_shield',58);c.globalAlpha=1});for(let i=0;i<8;i++){const a=i/8*TAU-t*.3;at(c,Math.cos(a)*232*k,-160+Math.sin(a)*232*k,0,k+.01,()=>spr(c,'p_star',12))}},
  f:(c,p,t,w)=>{const k=seg(p,.1,.9);if(k>0&&k<1)at(c,lerp(-w-60,w+60,k),-330-Math.sin(k*Math.PI)*80,0,.6,()=>drawBird(c,'nightjar',{fly:1,t:t*.7}));if(p>.62&&Math.random()<.4)emit('star',rnd(-200,200),rnd(-330,0),{m:1.1,r:rnd(5,10),c:'#ffe28a'})}},
 zeus:{ms:4400,hit:.56,pose:p=>({s:1+.25*(1-seg(p,.56,.7)),a:p>.56?1:0}),
  b:(c,p,t,w)=>{const k=eo(seg(p,0,.3));for(let i=-4;i<=4;i++)at(c,i*110,lerp(-760,-440,k)+Math.sin(t*2+i)*8+(i&1)*34,0,1.5,()=>puff(c,'#5a5e8e','#3e4070','#2e2a58'))},
  f:(c,p,t,w)=>{[[.16,-240],[.27,220],[.38,-130],[.46,150],[.55,0],[.6,-30],[.72,270],[.8,-280]].forEach(([a,x],i)=>{const d=p-a;if(d>0&&d<.055){zig(c,x*.5,-460,x,24,i*77+(p*60|0),i===4||i===5?9:4.5,'#ffe86a');glow(c,x,20,130,'#fff29a',1)}});if(p>.56&&p<.75)emit('spark',rnd(-80,80),rnd(-200,20),{vx:rnd(-260,260),vy:rnd(-260,80),m:.7,c:'#fff29a'})}},
 apollo:{ms:4800,hit:0,pose:p=>({y:lerp(330,0,io(seg(p,.08,.7))),a:seg(p,.12,.3)}),
  b:(c,p,t)=>{const y=lerp(240,-140,io(seg(p,0,.66)));rays(c,0,y,26,720,t*.18,'#ffcf5a',.95);glow(c,0,y,330,'#ffd36a',1);at(c,0,y,t*.25,1,()=>spr(c,'fx_sun',66))},
  f:(c,p,t)=>{if(Math.random()<.5)emit('spark',rnd(-240,240),rnd(-60,40),{vy:-rnd(80,220),m:2,c:'#ffd36a'});if(p>.5&&Math.random()<.25)emit('glyph',rnd(-60,60),-100,{vx:rnd(-90,90),vy:rnd(-160,-90),va:0,m:2.4,r:11,t:pick(['♪','♫','♩']),c:'#fff6d0'})}},
 freya:{ms:4900,hit:0,pose:p=>({x:lerp(330,0,eo(seg(p,.25,.82))),y:-Math.abs(Math.sin(seg(p,.25,.82)*Math.PI*4))*16,a:seg(p,.25,.4)}),
  b:(c,p,t,w)=>{const k=eo(seg(p,0,.4));[['#5affc0',-430,0],['#6ab8ff',-370,2],['#e88af0',-470,4]].forEach(([f,y,o])=>{const n=26;for(let i=0;i<n;i++){const x=lerp(-w-40,w+40,i/(n-1)),yy=y+Math.sin(i*.5+t*.9+o)*44,h=(230+Math.sin(i*1.3+t*1.6)*70)*k;c.fillStyle=LG(c,0,yy-h*.4,0,yy+h*.7,hexA(f,0),hexA(f,.42),hexA(f,0));c.fillRect(x-2,yy-h*.4,(w*2+80)/n+3,h*1.1)}})},
  f:(c,p,t)=>{if(p>.25&&p<.85&&Math.random()<.8){const o=ENT.freya.pose(p);emit('flower',o.x+rnd(-70,70),rnd(4,34),{va:0,a:0,m:3,s:1.2,c:pick(['#fff','#ffb8d0','#ffe28a','#b8e8ff'])})}}},
 isis:{ms:4800,hit:.66,pose:p=>({y:lerp(180,0,eo(seg(p,.45,.8))),a:seg(p,.45,.6),wing:1.6*Math.sin(seg(p,.6,1)*Math.PI)}),
  b:(c,p,t)=>{const k=eo(seg(p,.05,.5)),N=9;rays(c,0,-250,18,560,t*.1,'#ffdc8a',seg(p,.45,.7)*.9);for(let i=0;i<N;i++){const q=eo(seg(p,.03+i*.04,.22+i*.04)),w=230-i*25.5,y=30-i*30;c.globalAlpha=q;const o=(1-q)*(i%2?260:-260);S(c,new Path2D(`M${-w+o} ${y}L${-w+22+o} ${y-30}H${w-22+o}L${w+o} ${y}Z`),i%2?'#e8b45a':'#f2c878','#a86a2a',1.6);S(c,new Path2D(`M${w*.25+o} ${y}L${(w-22)*.25+o} ${y-30}H${w-22+o}L${w+o} ${y}Z`),'rgba(150,80,30,.28)')}c.globalAlpha=1},
  f:(c,p,t,w)=>{for(let i=0;i<3;i++)if(p<.8)emit('sand',rnd(-w,w),rnd(-300,40),{vx:rnd(140,360),vy:rnd(-60,20),r:rnd(6,14),m:1.2,c:pick(['#ffdc8a','#f2b45a','#fff0c0'])})}}};
function wave(c,p,t,w,fr){const k=Math.sin(clamp(p/.94)**.8*Math.PI),A=fr?[['#7fd8dc','#1f8aa4',34,1.1,.82],['#d6f6f2','#4fb8c8',72,1.5,.86]]:[['#2a7f98','#0c4560',-96,.7,.9],['#4aa9bc','#14607c',-34,.9,.9]];A.forEach(([f1,f2,y,s,al],n)=>{const Y=x=>y+140-k*158+Math.sin(x*.013*s+t*1.7*s+n)*24+Math.sin(x*.031+t*1.2+n*2)*8;c.save();c.globalAlpha*=al*Math.min(1,k*5);c.beginPath();c.moveTo(-w-20,420);for(let x=-w-20;x<=w+20;x+=10)c.lineTo(x,Y(x));c.lineTo(w+20,420);c.closePath();c.fillStyle=LG(c,0,y-50,0,y+230,f1,f2);c.fill();[[0,3.2,.95],[9,1.3,.6],[18,.9,.4]].forEach(([d,lw,a])=>{c.beginPath();for(let x=-w-20;x<=w+20;x+=10)c.lineTo(x,Y(x)+d+Math.sin(x*.05+t)*d*.2);c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=lw;c.stroke()});for(let x=-w+((n*37)%50);x<w;x+=50){const yy=Y(x)-7-Math.abs(Math.sin(t*2+x))*7;E(c,x,yy,1.8,1.8,'rgba(255,255,255,.9)');E(c,x+9,yy+4,1.1,1.1,'rgba(255,255,255,.8)')}c.restore()})}

/* ── 優雅化:共同的光綢、曼荼羅與節奏 ── */
const _au={};
function aura(col){let k=_au[col];if(k)return k;k=_au[col]=mkCanvas(720,720);const c=k.getContext('2d');c.translate(360,360);c.lineCap='round';const a=(x,y=col)=>hexA(y,x),n=mix(col,'#fffdf0',.55);
 c.fillStyle=RG(c,0,0,350,a(.5,n),a(.28),a(.08),a(0));c.fillRect(-360,-360,720,720);
 const rep=(N,fn)=>{for(let i=0;i<N;i++)at(c,0,0,i*TAU/N,1,()=>fn(i))};
 [118,124,176,182,236,240,296].forEach((r,i)=>E(c,0,0,r,r,null,a(.85-.07*i,n),i%2?.9:1.8));
 rep(24,()=>S(c,'M0 -126C16 -138 13 -160 0 -174C-13 -160 -16 -138 0 -126Z',a(.2,n),a(.85,n),1.3));rep(24,()=>at(c,0,0,TAU/48,1,()=>{S(c,'M0 -134C7 -142 6 -152 0 -160C-6 -152 -7 -142 0 -134Z',a(.4,n));E(c,0,-168,2,2,n)}));
 rep(36,i=>{S(c,'M-9 -186Q0 -204 9 -186',null,a(.75,n),1.2);E(c,0,-206,1.7,1.7,a(.9,n))});
 rep(12,()=>S(c,'M0 -194C24 -204 22 -222 0 -234C-22 -222 -24 -204 0 -194ZM0 -202C10 -208 10 -218 0 -226C-10 -218 -10 -208 0 -202Z',a(.14,n),a(.8,n),1.3));
 rep(48,i=>S(c,i%2?'M-3 -244L0 -288L3 -244Z':'M-2 -244L0 -268L2 -244Z',a(.5,n)));rep(24,()=>E(c,0,-296,2.4,2.4,a(.8,n)));return k}
// 兩股光綢自地面盤旋而上;front 決定畫在神明前或後
function helix(c,p,t,front,f1,f2){const hd=io(seg(p,.02,.56)),tl=io(seg(p,.46,.97)),N=64;if(hd-tl<.02)return;
 for(let j=0;j<2;j++){let L0=null;for(let i=0;i<=N;i++){const u=lerp(tl,hd,i/N),a=u*TAU*1.55+j*Math.PI+t*.55,R=70+118*Math.sin(Math.min(1,u*1.12)*Math.PI*.92),x=Math.cos(a)*R,y=34-u*440+Math.sin(a)*20,z=Math.sin(a),w=Math.sin(i/N*Math.PI)**.6*(9+4*Math.sin(u*14+j)),tw=Math.cos(u*17+j*2+t*.8),cur=[x,y-w*(.35+.65*Math.abs(tw)),y+w*(.35+.65*Math.abs(tw)),z,tw];
  if(L0&&(z>0)===front){c.beginPath();c.moveTo(L0[0],L0[1]);c.lineTo(cur[0],cur[1]);c.lineTo(cur[0],cur[2]);c.lineTo(L0[0],L0[2]);c.closePath();const f=tw>0?mix(f1,'#ffffff',.55-.4*Math.abs(tw)):mix(f2,f1,.35);c.fillStyle=hexA(f,front?.92:.66);c.fill();c.strokeStyle=hexA(f,front?.92:.66);c.lineWidth=.6;c.stroke()}L0=cur}
  const u=hd,a=u*TAU*1.55+j*Math.PI+t*.55,R=70+118*Math.sin(Math.min(1,u*1.12)*Math.PI*.92);if(hd<.995&&(Math.sin(a)>0)===front){glow(c,Math.cos(a)*R,34-u*440+Math.sin(a)*20,34,f1,1);if(!LOW&&Math.random()<.6)emit('spark',Math.cos(a)*R,34-u*440,{vx:rnd(-18,18),vy:rnd(-6,26),m:1.4,r:rnd(3,8),c:f1})}}}
const drift=(k,amp,n)=>Math.sin(k*n)*amp*(1-k)*Math.min(1,k*3);
Object.entries({
 guanyin:{ms:6600,hit:0,pose:p=>({y:lerp(70,0,io(seg(p,.32,.82))),s:lerp(.82,1,io(seg(p,.32,.82))),a:io(seg(p,.32,.56))})},
 sakya:{ms:6400,hit:0,pose:p=>({y:lerp(-26,0,io(seg(p,.42,.9))),s:lerp(1.08,1,io(seg(p,.42,.9))),a:io(seg(p,.42,.66))})},
 yaoshi:{ms:6400,hit:0,pose:p=>({y:lerp(-300,0,io(seg(p,.22,.84))),a:io(seg(p,.22,.46))})},
 mile:{ms:6200,hit:0,pose:p=>{const k=seg(p,.16,.84),e=eo(k);return{x:drift(e,70,8),y:lerp(-420,0,e)-Math.abs(Math.sin(seg(p,.7,1)*Math.PI))*12,r:drift(e,.1,8),a:io(seg(p,.16,.34))}}},
 mazu:{ms:6800,hit:0,pose:p=>{const k=seg(p,.16,.86);return{x:Math.sin(k*7)*52*(1-k)**1.3,y:lerp(190,0,eo(k))-Math.sin(k*10)*14*(1-k),r:Math.sin(k*7)*.055*(1-k),a:io(seg(p,.16,.34))}}},
 guan:{ms:5800,hit:.5,sh:6,pose:p=>({y:lerp(-90,0,eo(seg(p,.4,.72))),s:lerp(1.32,1,eo(seg(p,.4,.72))),a:io(seg(p,.4,.55))})},
 tudi:{ms:5800,hit:0,pose:p=>({y:lerp(80,0,eo(seg(p,.24,.76))),s:lerp(.72,1,eo(seg(p,.24,.76))),a:io(seg(p,.24,.44))})},
 caishen:{ms:6400,hit:0,pose:p=>{const e=eo(seg(p,.2,.84));return{x:drift(e,46,7),y:lerp(-400,0,e),r:drift(e,.06,7),a:io(seg(p,.2,.38))}}},
 yuelao:{ms:6800},wenchang:{ms:6600,hit:0},
 jigong:{ms:6400,hit:0,pose:p=>{const e=eo(seg(p,.14,.84));return{x:drift(e,170,11),y:lerp(-420,0,e),r:drift(e,.3,11),a:io(seg(p,.14,.32))}}},
 nezha:{ms:6000,hit:0,pose:p=>{const k=io(seg(p,.06,.8)),a=k*TAU*1.75+Math.PI*.5+TAU*.25,R=250*(1-k)**.9;return{x:Math.cos(a)*R,y:lerp(-430,0,k)+Math.sin(a)*R*.28,s:lerp(.42,1,k),r:-Math.sin(a)*.22*(1-k),a:io(seg(p,.06,.16))}}},
 xuantian:{ms:6800,sh:5,pose:p=>({y:lerp(-260,0,eo(seg(p,.58,.92))),a:io(seg(p,.58,.74))})},
 ganesha:{ms:6200,hit:0,pose:p=>{const e=seg(p,.3,.95);return{s:lerp(.7,1,eo(seg(p,.3,.7))),a:io(seg(p,.3,.48)),y:lerp(50,0,eo(e))-Math.abs(Math.sin(e*TAU))*16*(1-e),r:Math.sin(e*TAU*1.5)*.07*(1-e)}}},
 jesus:{ms:7000},mary:{ms:6800},
 michael:{ms:6200,hit:0,pose:p=>{const e=eo(seg(p,.1,.76));return{x:-420*(1-e)**1.2,y:-440*(1-e)-60*Math.sin(e*Math.PI),r:lerp(.42,0,e),s:lerp(.55,1,e),a:io(seg(p,.1,.24)),wing:1.1*Math.sin(seg(p,.3,1)*Math.PI)}}},
 athena:{ms:6400,hit:0,pose:p=>({s:lerp(.8,1,eo(seg(p,.46,.84))),a:io(seg(p,.46,.68))})},
 zeus:{ms:5800,hit:.55,sh:6,pose:p=>({y:lerp(-40,0,eo(seg(p,.54,.85))),s:lerp(1.12,1,eo(seg(p,.54,.85))),a:io(seg(p,.54,.68))})},
 apollo:{ms:6600},freya:{ms:6800,pose:p=>{const e=eo(seg(p,.22,.86));return{x:lerp(230,0,e),y:-Math.sin(e*Math.PI)*46,r:-.09*(1-e),a:io(seg(p,.22,.46))}}},
 isis:{ms:6600,hit:0,pose:p=>({y:lerp(120,0,eo(seg(p,.42,.86))),a:io(seg(p,.42,.64)),wing:1.2*Math.sin(seg(p,.5,1)*Math.PI)})}
}).forEach(([id,o])=>Object.assign(ENT[id],o));
// 衝擊波改為隨抵達擴散的光環,羽毛緩緩飄落
ENT.michael.b=(c,p,t)=>{const o=ENT.michael.pose(p);if(p<.8)for(let i=1;i<14;i++){const q=ENT.michael.pose(Math.max(0,p-i*.012));glow(c,q.x,q.y-110*q.s,(60-i*3)*q.s,'#e4eeff',.5*(1-i/14)*o.a)}rays(c,0,-150,20,460,t*.05,'#d8e8ff',seg(p,.55,.8)*.6)};
ENT.michael.f=(c,p,t,w)=>{const r=eo(seg(p,.6,1));if(p>.6)for(let i=0;i<3;i++)E(c,0,18,r*(300-i*60),r*(46-i*9),null,hexA('#ffffff',(1-r)*.8),2.4-i*.5);if(p>.3&&Math.random()<.5)emit('feather',rnd(-w,w),-520,{vy:rnd(50,100),vx:rnd(-12,12),sw:60,va:rnd(-1,1),m:6,c:pick(['#fff','#e8f0ff']),s:rnd(.8,1.3)})};
ENT.nezha.f=(c,p)=>{if(p<.84)for(let i=0;i<22;i++){const q=ENT.nezha.pose(Math.max(0,p-i*.009));glow(c,q.x,q.y+10*q.s,(40-i*1.5)*q.s+4,i<6?'#fff0a0':i<13?'#ffa63a':'#f0502a',.55*(1-i/22)*q.a)}if(p<.84&&Math.random()<.7){const o=ENT.nezha.pose(p);emit('spark',o.x,o.y,{vx:rnd(-40,40),vy:rnd(-10,60),m:1.4,r:rnd(5,12),c:pick(['#ffb03a','#ffe07a'])})}};
ENT.tudi.f=(c,p,t,w)=>{if(p>.18&&p<.85&&Math.random()<.45)emit('spark',rnd(-130,130),26,{vy:-rnd(60,190),sw:26,m:2,r:rnd(5,12),c:'#ffe07a'});if(p>.4)rain('flower',p,.18,w,{c:['#fff','#ffe28a','#ffc0c8'],s:.8});if(p>.45&&p<.8&&Math.random()<.12)emit('ingot',rnd(-150,150),20,{vx:rnd(-50,50),vy:rnd(-380,-260),g:420,va:rnd(-1,1),m:1.9,s:.6})};
ENT.mile.f=(c,p,t,w)=>{if(p>.3)rain(pick(['flower','flower','coin']),p,.3,w,{c:['#fff6e0','#ffd86a','#ffb0a0'],vy:rnd(70,140),s:.85,m:6})};
ENT.jigong.f=(c,p,t)=>{if(p<.85&&Math.random()<.55){const a=rnd(TAU);emit('leaf',Math.cos(a)*170,rnd(-380,20),{vx:-Math.sin(a)*150,vy:rnd(10,60),sw:40,va:2,m:2.2,c:pick(['#d2cf6a','#f0dc8a','#8aba6a'])})}};
{const f0=ENT.ganesha.b;ENT.ganesha.b=(c,p,t,w)=>{c.save();c.globalAlpha*=.75;f0(c,p,t,w);c.restore()}}

/* ── 新增東方神明的出場 ── */
Object.assign(ENT,{
 yuhuang:{ms:6800,hit:0,pose:p=>({y:lerp(-190,0,io(seg(p,.38,.9))),s:lerp(.7,1,io(seg(p,.38,.9))),a:io(seg(p,.38,.58))}),
  b:(c,p,t)=>{const k=io(seg(p,.14,.62)),a=io(seg(p,0,.16));c.globalAlpha=a;c.fillStyle=LG(c,0,-430,0,20,'#fffbe4','#ffe9a8','rgba(255,220,130,.25)');c.fillRect(-168,-400,336,430);rays(c,0,-190,24,460,t*.05,'#fff2b8',k);
   [-1,1].forEach(s=>{c.save();c.translate(s*170,0);c.scale(lerp(1,.16,k),1);c.globalAlpha=a;at(c,-s*85,-185,0,[s*1.02,1],()=>spr(c,'fx_door',41.5));c.restore()});
   [-1,1].forEach(s=>{S(c,`M${s*168} -412H${s*196}V34H${s*168}Z`,LG(c,s*168,0,s*196,0,'#ffe9a0','#d8982c','#8a4e14'),AUL,1.4)});S(c,'M-232 -396Q-200 -404 -186 -432Q0 -470 186 -432Q200 -404 232 -396L222 -384Q0 -418 -222 -384Z',LG(c,0,-460,0,-384,'#3fa088','#17564c'),AU2,3);c.globalAlpha=1;[-1,1].forEach(s=>[0,1,2].forEach(i=>at(c,s*(150+i*66),26-i*9+Math.sin(t+i)*4,0,1,()=>puff(c,'#fff8ea','#f4cf9a','rgba(210,150,90,.7)'))))},
  f:(c,p,t,w)=>{if(p>.3)rain('spark',p,.4,w,{c:'#ffe28a',r:8,vy:rnd(60,130),m:6})}},
 dizang:{ms:6600,hit:0,pose:p=>({y:lerp(60,0,io(seg(p,.38,.86))),a:io(seg(p,.38,.62))}),
  b:(c,p,t,w)=>{c.fillStyle=`rgba(10,6,26,${.62*seg(p,0,.14)*(1-io(seg(p,.24,.66)))})`;c.fillRect(-w-30,-700,w*2+60,1200);const k=io(seg(p,.1,.6)),y=lerp(20,-160,k);rays(c,0,y,30,560*k,t*.06,'#fff0c0',.85);glow(c,0,y,60+230*k,'#fff4d4',1);E(c,0,y,20*(1-seg(p,.55,.7))+.1,20*(1-seg(p,.55,.7))+.1,RG(c,-5,y-6,26,'#fff','#fff2c8','#f0c878'));for(let i=0;i<4;i++){const q=(p*1.7+i/4)%1;E(c,0,22,q*320,q*46,null,hexA('#ffe9b0',(1-q)*.8*seg(p,.2,.4)),2.4)}},
  f:(c,p,t,w)=>{if(p>.25&&Math.random()<.4)emit('spark',rnd(-w,w),30,{vy:-rnd(40,130),sw:20,m:3.4,r:rnd(5,11),c:'#ffe9b0'})}},
 wenshu:{ms:6400,hit:0,pose:p=>({y:lerp(54,0,io(seg(p,.4,.86))),s:lerp(.84,1,io(seg(p,.4,.86))),a:io(seg(p,.4,.62))}),
  b:(c,p,t)=>{const k=io(seg(p,.04,.42)),a=1-seg(p,.72,.94)*.75;rays(c,0,-170,16,460,-t*.08,'#cfe6ff',seg(p,.34,.6)*.8);c.globalAlpha=a*k;for(let i=0;i<8;i++){const an=i/8*TAU+t*.3+(1-k)*3;at(c,Math.sin(an)*205*k,-170-Math.cos(an)*205*k,an,[.95,1.05],()=>swordUp(c))}c.globalAlpha=1},
  f:(c,p,t,w)=>rain('petal',p,.4,w,{c:['#d8ecff','#8abcf0','#ffffff'],vy:rnd(70,140),m:6})},
 laojun:{ms:6800,hit:0,pose:p=>{const e=io(seg(p,.28,.86));return{x:lerp(210,0,e),y:-Math.sin(e*Math.PI)*70,r:-.06*Math.sin(e*Math.PI),a:io(seg(p,.28,.48))}},
  b:(c,p,t,w)=>{const k=io(seg(p,0,.4));for(let i=0;i<11;i++)glow(c,lerp(w+260,-w*.9+i*w*.19,k)+Math.sin(t*.6+i)*22,-60-(i*67%330)+Math.sin(t*.5+i*2)*16,150,i%2?'#c49af4':'#e8d0ff',.42*k*(1-seg(p,.85,1)*.5));const a=io(seg(p,.16,.44));c.globalAlpha=a*.9;at(c,0,-175,t*.35,lerp(.3,1,a),()=>{E(c,0,0,128,128,'#fffaf4','#caa85a',3);S(c,'M0 -126A126 126 0 0 1 0 126A63 63 0 0 1 0 0A63 63 0 0 0 0 -126Z','#4a3468');E(c,0,-63,17,17,'#4a3468');E(c,0,63,17,17,'#fffaf4');for(let i=0;i<8;i++)at(c,0,0,i*TAU/8,1,()=>[0,1,2].forEach(j=>{const br=(i>>j)&1;br?S(c,`M-20 ${-146-j*9}H-4M4 ${-146-j*9}H20`,null,'#ffe9b0',4):S(c,`M-20 ${-146-j*9}H20`,null,'#ffe9b0',4)}))});c.globalAlpha=1},
  f:(c,p,t,w)=>{if(Math.random()<.35)emit('spark',rnd(-w,w),rnd(-380,20),{vx:-rnd(20,70),vy:rnd(-20,10),m:3,r:rnd(6,13),c:'#e4ccff'})}},
 xuannv:{ms:6800,hit:0,pose:p=>{const k=io(seg(p,.12,.86)),a=k*TAU*1.15,R=190*(1-k);return{x:Math.sin(a)*R,y:lerp(-420,0,k)+Math.cos(a)*R*.2,r:-Math.cos(a)*.16*(1-k)*Math.min(1,k*5),s:lerp(.6,1,k),a:io(seg(p,.12,.3))}},
  b:(c,p,t,w)=>{rays(c,0,-160,18,430,t*.06,'#ffd8c4',seg(p,.5,.8)*.7);const k=seg(p,.02,.8);for(let j=0;j<5;j++)silk(c,u=>{const q=clamp(k*1.5-u*.55),a=q*TAU*1.3+j*.22;return[Math.sin(a)*(260-90*q)+(j-2)*9*u,lerp(-470,-190,q)+Math.cos(a)*62+j*9*u]},30,6-j*.5,['#ffe28a','#ff9a6a','#ffd0a0','#ff7a7a','#ffe9c0'][j],['#f0983a','#e0503a','#f0a06a','#c43a5a','#f0c070'][j],t*.4+j,2.6,Math.min(1,k*6)*(1-seg(p,.74,.9)));if(p<.86){const q=clamp(k*1.5),a=q*TAU*1.3,x=Math.sin(a)*(260-90*q),y=lerp(-470,-190,q)+Math.cos(a)*62;c.save();c.globalAlpha*=Math.min(1,k*6)*(1-seg(p,.74,.88));glow(c,x,y,60,'#ffc88a',.9);at(c,x,y,0,[Math.cos(a)>0?1:-1,1],()=>{const s=1+Math.sin(t*5)*.05;c.scale(1,s);spr(c,'fx_phoenix',21)});c.restore()}},
  f:(c,p,t,w)=>rain('petal',p,.45,w,{c:['#ffd8c8','#ff9a8a','#fff2d0'],vy:rnd(70,140),m:6})},
 zhusheng:{ms:6600,hit:0,pose:p=>({y:lerp(50,0,io(seg(p,.36,.84))),a:io(seg(p,.36,.6))}),
  b:(c,p,t)=>{glow(c,0,-160,320,'#ffe0ea',seg(p,.1,.5)*.8);for(let i=0;i<26;i++){const k=back(seg(p,.02+i*.014,.24+i*.014));if(k<=0)continue;const a=Math.PI*(1.06-i/25*1.12),r=205+(i%3)*17;at(c,Math.cos(a)*r*.98,-110-Math.sin(a)*r*1.02,Math.sin(t+i)*.12,k*(1.25+(i%4)*.22),()=>{[-1,1].forEach(s=>at(c,s*9,7,s*1.2,1,()=>S(c,'M0 0Q8 -7 18 0Q8 6 0 0Z','#7cbf8a','#3f7a5a',.6)));flower(c,['#ffc0d4','#fff6ea','#ff96b4','#ffe2a0'][i%4])})}},
  f:(c,p,t,w)=>{for(let i=0;i<6;i++){const k=seg(p,.22+i*.05,.95);if(k<=0||k>=1)continue;const x=(i-2.5)*62+Math.sin(t*1.2+i)*16,y=lerp(60,-420,k),r=17+(i%3)*4;c.save();c.globalAlpha*=Math.sin(k*Math.PI);E(c,x,y,r,r,RG(c,x-r*.3,y-r*.4,r*1.5,'rgba(255,255,255,.85)','rgba(255,214,228,.3)','rgba(255,240,200,.75)'),'rgba(255,255,255,.9)',1.2);at(c,x,y+2,0,.8,()=>flower(c,'#ff9ab8'));c.restore()}rain('petal',p,.3,w,{c:['#ffd0dc','#fff'],m:6,vy:rnd(60,120)})}},
 lvdumu:{ms:6600,hit:0,pose:p=>({y:lerp(-210,0,io(seg(p,.26,.86))),a:io(seg(p,.26,.5))}),
  b:(c,p,t)=>{rays(c,0,-170,20,460,t*.07,'#c8ffd8',seg(p,.3,.6)*.7);for(let j=0;j<3;j++)for(let i=0;i<12;i++){const k=io(seg(p,.04+j*.08,.42+j*.08)),a=i/12*TAU+(j%2?-t:t)*.14+j*.26,r=(100+j*50)*k;at(c,Math.cos(a)*r,-170+Math.sin(a)*r,a+Math.PI/2,(.62+j*.14)*k+.01,()=>{c.globalAlpha=.85*k*(1-seg(p,.8,1)*.45);lotusPetal(c,'#f0fff2',['#5abf86','#8adca8','#bdf0c8'][j],'#2f8a5c');c.globalAlpha=1})}},
  f:(c,p,t,w)=>{if(Math.random()<.5)emit('drop',rnd(-w,w),-460,{vy:rnd(110,190),m:4,c:pick(['#e8fff0','#a8f0c4']),s:.8});rain('petal',p,.2,w,{c:['#c8f8d4','#fff'],m:6,vy:rnd(60,120)})}},
 amaterasu:{ms:6800,hit:0,pose:p=>({y:lerp(34,0,io(seg(p,.42,.86))),s:lerp(.88,1,io(seg(p,.42,.86))),a:io(seg(p,.42,.66))}),
  b:(c,p,t)=>{const k=io(seg(p,.16,.66)),a=1-io(seg(p,.7,.94));rays(c,0,-170,28,640,t*.07,'#fff0b0',k);glow(c,0,-170,120+230*k,'#fff4c8',k);if(a>0){c.globalAlpha=a*seg(p,0,.12);[-1,1].forEach(s=>at(c,s*150*k,0,s*.05*k,[s,1],()=>{at(c,86,-150,0,1,()=>spr(c,'fx_rock',38))}));c.globalAlpha=1}},
  f:(c,p,t,w)=>{if(p>.3)rain('petal',p,.45,w,{c:['#ffd0dc','#fff0f4','#ffb8cc'],vy:rnd(70,140),m:6})}}});


/* ── 再加六位東方神明 ── */
Object.assign(ENT,{
 // 白象踏蓮：一步一朵金蓮，從側邊緩緩走來
 puxian:{ms:6800,hit:0,pose:p=>{const e=io(seg(p,.1,.84));return{x:lerp(-330,0,e),y:-Math.abs(Math.sin(e*Math.PI*4))*13,r:Math.sin(e*Math.PI*8)*.028*(1-e*.6),a:io(seg(p,.1,.26))}},
  b:(c,p,t)=>{rays(c,0,-160,18,450,t*.06,'#d4fff4',seg(p,.5,.85)*.75);for(let i=0;i<5;i++){const k=back(seg(p,.14+i*.13,.3+i*.13));if(k<=0)continue;const x=-300+i*75;glow(c,x,30,60*k,'#ffe28a',.7);for(let j=-2;j<=2;j++)at(c,x,34,j*.62,.62*k,()=>lotusPetal(c,'#fffbe8',j%2?'#f2b84a':'#ffd98a','#c8862a'))}},
  f:(c,p,t,w)=>rain('petal',p,.4,w,{c:['#d4fff0','#fff6d8','#a8ecd8'],vy:rnd(70,130),m:6})},
 // 明燈開堂：燈籠由遠而近兩兩點亮
 chenghuang:{ms:6400,hit:.6,sh:5,pose:p=>({y:lerp(-46,0,eo(seg(p,.52,.84))),s:lerp(1.14,1,eo(seg(p,.52,.84))),a:io(seg(p,.52,.68))}),
  b:(c,p,t,w)=>{c.fillStyle=`rgba(12,8,34,${.6*seg(p,0,.12)*(1-io(seg(p,.5,.72)))})`;c.fillRect(-w-30,-700,w*2+60,1200);for(let i=0;i<5;i++)[-1,1].forEach(s=>{const k=back(seg(p,.07+i*.085,.17+i*.085));if(k<=0)return;const x=s*(210-i*13),y=-20-i*78+Math.sin(t*1.4+i+s)*5;glow(c,x,y,92*k,'#ff9a3a',.85);at(c,x,y-34,Math.sin(t*1.2+i)*.07,k,()=>spr(c,'lantern',9.5))});rays(c,0,-160,16,440,-t*.05,'#ffd08a',seg(p,.55,.75)*.8)},
  f:(c,p,t)=>{if(p>.55){const r=eo(seg(p,.58,.9));for(let i=0;i<3;i++)E(c,0,20,r*(330-i*60),r*(50-i*9),null,hexA('#ffd08a',(1-r)*.9),4-i)}if(Math.random()<.3)emit('spark',rnd(-220,220),30,{vy:-rnd(50,150),sw:20,m:2.6,r:rnd(5,11),c:'#ffb45c'})}},
 // 蟠桃盛會：仙桃環繞、彩光落下
 wangmu:{ms:6800,hit:0,pose:p=>({y:lerp(-230,0,io(seg(p,.28,.88))),a:io(seg(p,.28,.5))}),
  b:(c,p,t)=>{rays(c,0,-170,22,480,t*.06,'#ffe0c0',seg(p,.2,.55)*.8);glow(c,0,-160,300,'#ffc8b8',seg(p,.1,.4)*.7);for(let i=0;i<9;i++){const k=back(seg(p,.04+i*.035,.3+i*.035)),a=i/9*TAU+t*.28,r=205*k;if(k>0)at(c,Math.cos(a)*r,-165+Math.sin(a)*r,Math.sin(t+i)*.16,k*1.45,()=>{glow(c,0,0,46,'#ffd8c0',.7);spr(c,'p_peach',15)})}},
  f:(c,p,t,w)=>{rain('petal',p,.45,w,{c:['#ffc8d4','#fff0e4','#ff9ab4'],vy:rnd(70,140),m:6});if(Math.random()<.2)emit('spark',rnd(-180,180),rnd(-380,0),{m:1.8,r:rnd(5,10),c:'#ffe28a'})}},
 // 御劍乘風：踩著飛劍劃一道弧線降下
 lvzu:{ms:6400,hit:0,pose:p=>{const e=io(seg(p,.06,.8));return{x:Math.cos(e*Math.PI*1.5)*300*(1-e),y:lerp(-430,0,e)-Math.sin(e*Math.PI)*36,r:Math.sin(e*Math.PI*1.5)*-.16*(1-e),s:lerp(.5,1,e),a:io(seg(p,.06,.18))}},
  b:(c,p,t)=>{rays(c,0,-150,16,430,t*.05,'#dcefff',seg(p,.62,.9)*.65);const A=1-seg(p,.86,1);if(A>0)for(let i=1;i<20;i++){const q=ENT.lvzu.pose(Math.max(0,p-i*.011));glow(c,q.x,q.y+22*q.s,(38-i*1.6)*q.s+3,i<7?'#ffffff':'#8ac8ff',.55*(1-i/20)*q.a*A)}},
  f:(c,p,t)=>{const q=ENT.lvzu.pose(p),A=q.a*(1-seg(p,.82,.94));if(A>0){c.globalAlpha=A;at(c,q.x-92*q.s,q.y+34*q.s,Math.PI/2+q.r,[2.1*q.s,2.5*q.s],()=>swordUp(c));c.globalAlpha=1}if(p<.85&&Math.random()<.6)emit('spark',q.x+rnd(-60,60),q.y+30,{vx:rnd(-30,30),vy:rnd(0,50),m:1.5,r:rnd(5,11),c:'#c4e4ff'})}},
 // 杏林回春：葫蘆傾出丹丸，藥草盤旋而上
 baosheng:{ms:6600,hit:0,pose:p=>({y:lerp(46,0,io(seg(p,.42,.88))),s:lerp(.86,1,io(seg(p,.42,.88))),a:io(seg(p,.42,.64))}),
  b:(c,p,t)=>{const k=back(seg(p,.03,.24)),A=1-io(seg(p,.6,.82));rays(c,0,-170,18,450,t*.06,'#d8ffd8',seg(p,.3,.6)*.7);if(A>0){c.globalAlpha=A;glow(c,0,-190,190*k,'#ffe9a0',.8);at(c,0,-190,io(seg(p,.24,.44))*2.3,2.6*k+.01,()=>spr(c,'p_gourd',24));c.globalAlpha=1}for(let i=0;i<18;i++){const q=seg(p,.1+i*.012,.72+i*.012),a=i/18*TAU+q*7,r=70+130*Math.sin(q*Math.PI);if(q>0&&q<1){c.globalAlpha=Math.sin(q*Math.PI);at(c,Math.cos(a)*r,40-q*430+Math.sin(a)*22,a,1.25,()=>spr(c,'lf_g',9));c.globalAlpha=1}}},
  f:(c,p,t)=>{if(p>.38&&p<.66&&Math.random()<.7)emit('spark',rnd(-20,40),-160,{vx:rnd(-110,130),vy:rnd(-90,40),g:320,m:1.9,r:rnd(9,15),c:pick(['#ffe28a','#ffb45c'])});if(Math.random()<.25)emit('leaf',rnd(-200,200),-420,{vy:rnd(60,120),sw:40,m:5,c:'#66ac5e'})}},
 // 甘霖普降：細雨落下，雨後彩虹
 qingshui:{ms:6800,hit:0,pose:p=>({y:lerp(-150,0,io(seg(p,.36,.88))),a:io(seg(p,.36,.6))}),
  b:(c,p,t)=>{const k=io(seg(p,.36,.78));glow(c,0,-150,330,'#d8f2ff',seg(p,.1,.5)*.7);c.save();c.lineCap='butt';['#ff8a8a','#ffb870','#ffe58a','#9ae0a0','#8ac8ff','#b8a4f4'].forEach((h,i)=>{c.beginPath();c.arc(0,20,266-i*11,Math.PI,Math.PI*(1+k));c.strokeStyle=hexA(h,.72);c.lineWidth=11.5;c.stroke()});c.restore();for(let i=0;i<5;i++)at(c,(i-2)*112+Math.sin(t*.7+i)*8,-430+(i%2)*26,0,io(seg(p,0,.2))*1.35+.01,()=>puff(c,'#f4faff','#c8dcec','#90aac4'));for(let i=0;i<4;i++){const q=(p*2.2+i/4)%1;E(c,(i-1.5)*70,26,q*90,q*14,null,hexA('#e4f6ff',(1-q)*.85),2)}},
  f:(c,p,t,w)=>{if(p<.72)for(let i=0;i<3;i++)emit('drop',rnd(-w,w),-420,{vy:rnd(420,620),a:0,va:0,m:.95,s:.75,c:pick(['#e8f8ff','#a8dcff'])});else if(Math.random()<.3)emit('spark',rnd(-240,240),rnd(-300,20),{m:1.6,r:rnd(5,10),c:'#e8f8ff'})}}});

// 千手千眼：一圈圈手掌如扇展開，再收進菩薩身後
ENT.qianshou={ms:7000,hit:0,pose:p=>({y:lerp(-60,0,io(seg(p,.5,.9))),s:lerp(1.12,1,io(seg(p,.5,.9))),a:io(seg(p,.5,.72))}),
 b:(c,p,t)=>{rays(c,0,-165,26,500,t*.06,'#ffe9b0',seg(p,.15,.5)*.85);glow(c,0,-165,330,'#ffd8a0',seg(p,.05,.4)*.8);const O=1-io(seg(p,.62,.84));if(O<=0)return;
  [[18,232,.0],[14,172,.12],[10,112,.24]].forEach(([n,r,d],k)=>{for(let i=0;i<n;i++){const q=back(seg(p,.06+d+i/n*.16,.26+d+i/n*.16));if(q<=0)continue;const a=(i/n)*TAU+(k%2?-1:1)*(t*.1+(1-Math.min(1,q))*.9),R=r*q*(.72+.28*O);c.globalAlpha=Math.min(1,q)*O;at(c,Math.sin(a)*R,-165-Math.cos(a)*R,a,.95-.08*k,()=>spr(c,'p_palm',22))}});c.globalAlpha=1},
 f:(c,p,t,w)=>{rain('petal',p,.4,w,{c:['#ffe28a','#fff6d8','#ffc8b0'],vy:rnd(70,130),m:6});if(Math.random()<.3)emit('spark',rnd(-220,220),rnd(-380,20),{m:1.7,r:rnd(5,11),c:'#ffe9a0'})}};
