'use strict';
const $=i=>document.getElementById(i), cv=$('stage'), X=cv.getContext('2d'), HOT=window.claude&&window.claude.hot;
const G={W:0,H:0,u:1,cx:0,gy:0,by:0,t:0,speed:1,stage:'title',meter:0,laps:0,kind:null,deity:null,topic:null,item:null,fails:0,last:null,sutra:[0,0],busy:false};
// 舞台上會動的東西
const V={rot:0,om:.12,wy:0,ws:1,wa:1,inc:null,hands:null,ho:1,light:0,lx:1,fl:0,fish:0,mal:0,dark:0,sky:'#5e1512',ent:null,show:false,fan:0,blocks:null,bird:null,shake:0,flash:0,feather:null,dfade:1};

/* ── 時間 ── */
const TW=[];
const tw=(ms,fn,e=io)=>new Promise(r=>TW.push({t:0,ms,fn,e,r}));
const wait=ms=>tw(ms,()=>{});
function layout(){const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,2),side=W>H*1.3&&H<600,sw=side?Math.round(clamp(W*.4,260,340)):0;G.W=W;G.H=H;G.d=d;G.side=side;G.SW=W-sw;G.hw=G.SW/2;G.cx=G.SW/2;document.body.classList.toggle('side',side);document.body.style.setProperty('--sw',sw+'px');
 G.u=side?Math.max(.4,Math.min(G.SW/420,H/630)):Math.max(.42,Math.min(W/420,H/780));G.gy=side?H-196*G.u:Math.min(H*.6,H-165-150*G.u);G.by=G.gy+6*G.u;cv.width=W*d;cv.height=H*d;G.bg=paintBackdrop(W,H,G.u,d,G.cx,G.gy);place();if(FAN.on)fanLayout(false)}
const FAN={on:false,els:[]};
const DS=1.22;// 神明大小
const HY=()=>G.low?G.gy+36*G.u:G.by-84*G.u;// 籤停留的高度
function place(){const u=G.u,w=196*u;const n=$('pn'),b=$('pb');const k=e=>Math.min(w,G.hw-e.offsetWidth/2-6);n.style.left=G.cx+k(n)+'px';n.style.translate='-50% 0';b.style.left=G.cx-k(b)+'px';b.style.translate='-50% 0';n.style.top=b.style.top=Math.max(G.side?62:96,G.by-300*u)+'px';if(V.inc&&V.inc.keep){V.inc.x=G.cx;V.inc.y=G.gy+66*u}if(!$('held').hidden){$('held').style.left=G.cx-(V.hands==='give'?V.sd*58*u:0)+'px';$('held').style.top=HY()+'px'}}

/* ── 繪圖主迴圈 ── */
const incTip=[0,0];let last=0;
function smoke(x,y,kind){const c=({lotus:'#ffd8e4',tibet:'#d8fff0',dragon:'#fff0c0'})[kind]||'#fff6ea';if(kind==='cone'&&Math.random()<.5)emit('smoke',x,y,{vx:rnd(-10,10),vy:rnd(18,34),r:rnd(9,15),m:2.6,c,sw:12,va:0,scr:1});else emit('smoke',x,y,{vx:rnd(-5,5),vy:-rnd(34,62),r:rnd(8,14),m:rnd(2.6,4),c,sw:16,va:0,scr:1})}
function frame(ts){const raw=Math.min(.05,(ts-last)/1000||0);last=ts;const n=Math.max(1,Math.round(G.speed));for(let i=0;i<n;i++)step(raw);draw();requestAnimationFrame(frame)}
function step(dt){G.t+=dt;for(let i=TW.length-1;i>=0;i--){const w=TW[i];w.t+=dt*1000;const k=clamp(w.t/w.ms);w.fn(w.e(k));if(k>=1){TW.splice(i,1);w.r()}}
 stepPX(dt);const pr=V.rot;V.rot+=V.om*TAU*dt;
 V.fish*=1-Math.min(1,dt*9);V.mal*=1-Math.min(1,dt*8);V.shake*=1-Math.min(1,dt*4);V.flash*=1-Math.min(1,dt*3.2);
 if(G.stage==='chant'&&$('modal').hidden){const base=.42;V.om+=(base-V.om)*Math.min(1,dt*.7);G.laps+=(V.rot-pr)/TAU;addM(dt*1.1);G.auto=(G.auto||0)+dt;if(G.auto>1.05){G.auto=0;sutra()}}
 else if(G.stage==='title'||G.stage==='pick')V.om+=(.06-V.om)*Math.min(1,dt*2);
 if(V.inc&&V.inc.lit&&V.inc.a>0&&Math.random()<dt*16){smoke(V.inc.tx,V.inc.ty,V.inc.id);if(V.ent){const q=PX[PX.length-1];if(q&&q.ty==='smoke'){q.m=1.1;q.r*=.6}}}
 if(Math.random()<dt*.8)emit('leaf',rnd(-1,1)*Math.max(G.cx,G.W-G.cx)/G.u,-420,{vy:rnd(24,48),sw:46,va:rnd(-1.4,1.4),m:9,c:pick(['#66ac5e','#d2cf6a','#2f8a5c']),s:.75,back:1});
 if(Math.random()<dt*3)emit('spark',rnd(-1,1)*Math.max(G.cx,G.W-G.cx)/G.u,rnd(-260,60),{vy:-rnd(6,18),sw:14,m:4,r:rnd(3,6),c:'#ffe28a'});
 if(V.ent&&V.ent.p<1){const e=V.ent,E0=ENT[e.id];e.p=Math.min(1,e.p+dt*1000/E0.ms);if((E0.pose(e.p,G.t).a??1)>.02)e.rv=Math.min(1,(e.rv||0)+dt/2.3);if(E0.hit&&!e.hit&&e.p>=E0.hit){e.hit=1;V.flash=LOW?.15:.42;V.shake=LOW?0:(E0.sh||0)}if(e.p>=1){V.show=true;e.r()}}
}
function draw(){const c=X,{W,H,u,cx,gy,by,t,d}=G;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(G.bg,0,0);c.setTransform(d,0,0,d,0,0);c.lineCap=c.lineJoin='round';
 if(V.shake>.3)c.translate(rnd(-1,1)*V.shake,rnd(-1,1)*V.shake);
 const lx=Math.min(G.hw*.8,250*u);[-1,1].forEach((s,i)=>lantern(c,cx+s*lx,gy-186*u+i*14*u,u*.95,Math.sin(t*.9+i)*.05));
 if(V.dark>0){c.globalAlpha=V.dark;c.fillStyle=V.sky;c.fillRect(-20,-20,W+40,H+40);c.globalAlpha=1;const g=V.dark*.8;glow(c,cx,by-140*u,330*u,DEITIES.find(x=>x.id===(G.deity?G.deity.id:'sakya')).g,g)}
 const hw=Math.max(cx,W-cx)/u,wS=fn=>{c.save();c.translate(cx,by);c.scale(u,u);fn();c.restore()};
 wS(()=>drawPX(c,true));
 // 轉經輪
 if(V.wa>0){c.globalAlpha=V.wa;at(c,cx,WY()+V.wy*u,0,u*V.ws,()=>{const f=G.meter/100;if(f>0)rays(c,0,0,18,150+f*110,-t*.2,'#fff0b8',f*.8);glow(c,0,0,140+f*90,'#ffe9a0',.35+f*.55);drawWheelImg(c,V.rot,V.om)});c.globalAlpha=1}
 // 神明與出場
 if(V.ent){const e=V.ent,E0=ENT[e.id],p=e.p,q=E0.pose(p,t),fd=V.dfade,out=p>=1?clamp(1-(t-(e.done??=t))/1.2):1;wS(()=>{const dd=DEITIES.find(x=>x.id===e.id),rb=[lt(dd.g,.35),mix(dd.g,dd.sky,.3)],av=io(seg(p,.16,.62));
   // 曼荼羅光輪:出場後轉為淡淡的背景
   if(av>0){c.save();c.globalAlpha=av*fd*(p<1?.9:.42+.48*out);c.translate(0,-178);c.rotate(t*.07);const z=lerp(.35,.98,eo(av));c.drawImage(aura(dd.g),-360*z,-360*z,720*z,720*z);c.restore()}
   if(out>0){c.globalAlpha=out*fd;c.save();E0.b&&E0.b(c,p,t,hw);c.restore();c.globalAlpha=1;helix(c,p,t,false,rb[0],rb[1])}
   const a=(q.a??1)*fd;if(a>0){c.save();c.translate(q.x||0,(q.y||0)-(1-fd)*160);c.rotate(q.r||0);const s=(q.s??1)*DS;c.scale(s,s);glow(c,0,-150,250,dd.g,.5*a);c.globalAlpha=a;if(e.id!=='michael'&&e.id!=='qianshou')at(c,0,-186+21*(V.give||0),t*.12,1+.35*(V.give||0),()=>spr(c,'halo',26));
    if((e.rv??1)<1)unveil(c,e,dd,q);else if(p>=1)idle(c,e);else drawDeity(c,e.id,t,{fan:V.fan,wing:q.wing||0});c.restore()}
   if(out>0){helix(c,p,t,true,rb[0],rb[1]);c.globalAlpha=out;c.save();E0.f&&p<1&&E0.f(c,p,t,hw);c.restore();c.globalAlpha=1}
   if(p>.3&&p<1&&Math.random()<.35)emit('spark',rnd(-hw,hw),-440,{vy:rnd(30,80),sw:24,m:5,r:rnd(3,7),c:dd.g})})}
 // 香爐與香
 const bx=cx,bY=gy+70*u,vis=clamp(1-(V.give||0)*1.6);c.globalAlpha=vis;at(c,bx,bY+58*u,0,u,()=>{E(c,0,2,64,11,'rgba(90,36,28,.35)');spr(c,'burner',18.5)});c.globalAlpha=1;
 const I=V.inc;if(I&&I.a*vis>0&&!I.held){c.globalAlpha=I.a*vis;at(c,I.x,I.y,0,I.s*u,()=>{const p=drawIncense(c,I.id,I.b,I.lit,t);I.tx=(I.x-cx)/u+p[0]*I.s;I.ty=(I.y-by)/u+p[1]*I.s});c.globalAlpha=1}
 // 筊杯
 if(V.blocks)V.blocks.forEach(b=>{if(b.z===undefined)return;at(c,b.x,gy+b.gy0*u,0,u,()=>E(c,0,6,42*(1-Math.min(.6,b.z/500)),9,'rgba(40,8,14,.35)'));at(c,b.x,gy+(b.gy0-b.z)*u,b.r,u,()=>drawBlock(c,b.flat,b.f))});
 if(V.candle&&V.candle.a>0){const q=V.candle;c.globalAlpha=q.a;at(c,cx,gy+140*u,0,u,()=>{E(c,0,0,40,8,'rgba(60,20,20,.3)');spr(c,'candle',17);at(c,.7,-6.15*17,0,1.1,()=>drawFlame(c,q.fl,t))});c.globalAlpha=1}
 if(V.cat){const k=V.cat;at(c,k.x,k.y,0,[k.s*u*k.dir,k.s*u],()=>{k.mode==='sit'?drawCat(c,k.id,t,{happy:k.happy}):drawCatWalk(c,k.id,k.ph,t);if(k.carry)at(c,-9,-86,1.4,.34,()=>paperMini(c,G.item))})}
 drawHands(c);
 if(V.bird){const b=V.bird;at(c,b.x,b.y,b.r||0,[b.s*u*(b.dir||1),b.s*u],()=>drawBird(c,b.id,{t,fly:b.fly,carry:b.carry?k=>paperMini(k,G.item):null,tilt:b.tilt}))}
 wS(()=>drawPX(c,false));
 if(V.feather){const f=V.feather;glow(c,f.x,f.y,80*u,'#fff3c4',.7);at(c,f.x,f.y,f.r,u*.95,()=>drawFeather(c,f.id,f.v))}
 if(V.flash>.02){c.globalAlpha=Math.min(1,V.flash);c.fillStyle='#fffbe8';c.fillRect(-20,-20,W+40,H+40);c.globalAlpha=1}}
// 由光剪影自下而上化為彩色真身
let RV=null;function unveil(c,e,dd,q){const k=G.u*G.d*DS,w=440,H=460,x0=220,y0=400;if(!RV||RV.k!==k){RV=mkCanvas(w*k,H*k);RV.k=k}const o=RV.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.globalAlpha=1;o.clearRect(0,0,RV.width,RV.height);o.setTransform(k,0,0,k,x0*k,y0*k);drawDeity(o,e.id,G.t,{fan:0,wing:q.wing||0});o.globalCompositeOperation='source-atop';o.globalAlpha=1;const v=io(e.rv),y=lerp(90,-470,v),n=lt(dd.g,.55);const g=o.createLinearGradient(0,y-150,0,y+60);g.addColorStop(0,hexA(n,1));g.addColorStop(.55,hexA(n,.85));g.addColorStop(.75,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');o.fillStyle=g;o.fillRect(-x0,-y0,w,H);c.drawImage(RV,-x0,-y0,w,H)}
// 神明停留時以約 25fps 重畫貼圖,減輕手機負擔
let ID=null;function idle(c,e){const k=G.u*G.d*DS*((V.give||0)>.3?1.3:1),w=440,H=490,x0=220,y0=400;if(!ID||ID.k!==k){ID=mkCanvas(w*k,H*k);ID.k=k;ID.at=-1}if(G.t-ID.at>.038||ID.id!==e.id||ID.at>G.t){ID.at=G.t;ID.id=e.id;const o=ID.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,ID.width,ID.height);o.setTransform(k,0,0,k,x0*k,y0*k);drawDeity(o,e.id,G.t,{fan:V.fan,give:V.give})}const gv=V.give||0;c.save();c.translate(0,86*gv);c.scale(1+.35*gv,1+.35*gv);c.drawImage(ID,-x0,-y0,w,H);c.restore()}
const STICK='籤';const paperMini=(c,it)=>{if(it&&it.kind==='bless'){S(c,'M-32 0H32V104H-32Z','#fff6ea','#f5bd45',5);at(c,0,44,0,1,()=>S(c,'M0 26C-34 4 -22 -20 0 -6C22 -20 34 4 0 26Z','#ff6a80'))}else if(it&&it.kind==='tarot'){S(c,'M-32 0H32V104H-32Z','#1e4a72','#f5bd45',5);star(c,0,52,20,'#ffe28a')}else{S(c,'M-24 0H24V110H-24Z',LG(c,-24,0,24,0,'#fff6d0','#ffe9a4','#eec468'),'#b8702c',3);S(c,'M-12 18H12M-10 40V92M0 40V92M10 40V92',null,'#c8202c',4)}};
const WY=()=>G.gy-168*G.u;
const lighterAt=(c,tx,ty)=>{const u=G.u,k=22.4,fx=tx+V.lx*300*u,fy=ty+V.lx*240*u;at(c,fx+4*u,fy+12*u,-.62,u,()=>at(c,-.35*k,4.1*k,0,1,()=>spr(c,'lighter',k)));at(c,fx+4*u,fy+12*u,0,u*1.05,()=>drawFlame(c,V.fl,G.t))};
function drawHands(c){const {cx,gy,u,t}=G,W=G.SW,o=V.ho*420*u,b=Math.sin(t*1.5)*2.5*u;if(!V.hands||V.ho>=1)return;const y0=gy+(G.side&&V.hands==='hold'?62:122)*u;
 if(V.hands==='hold'){const I=V.inc,st=({three:[-1.75,1.05,7.6],dragon:[-1.75,1.05,7.8],tibet:[-2.3,1.05,6.75]})[I.id],s=u*1.32;let tx,ty;
  if(st&&I.held){const hx=cx-40*u,hy=y0+22*u+o+b,k=17;at(c,hx,hy,0,s,()=>{spr(c,'hold_'+I.id,k);const y=(st[0]+st[1]*st[2])*k;if(I.lit)(I.id==='three'?[-.86,0,.86]:[-.3,.3]).forEach(x=>{glow(c,x*k*1.05,-y,22,'#ff7a2a',.9);E(c,x*k*1.05,-y,3,2.4,'#ff5a1e');E(c,x*k*1.05,-y-.6,1.6,1.2,'#ffe9a0')});tx=hx+(I.id==='three'?.86*k*1.05*s:0);ty=hy-y*s});I.x=hx;I.y=hy-st[0]*k*s;I.s=1.32}
  else if(I.held){const hx=cx-64*u,hy=y0-4*u+o+b;at(c,hx,hy,0,u*1.1,()=>palmL(c));I.x=hx+6*u;I.y=hy-2*u;I.s=1;at(c,I.x,I.y,0,u,()=>{const p=drawIncense(c,I.id,I.b,I.lit,t);tx=I.x+p[0]*u;ty=I.y+p[1]*u})}
  else if(st){at(c,cx-64*u,y0-4*u+o+b,0,u*1.1,()=>palmL(c))}else at(c,cx-64*u,y0-4*u+o+b,0,u*1.1,()=>palmL(c));
  if(tx!==undefined){I.tx=(tx-cx)/u;I.ty=(ty-G.by)/u}
  if(V.lx<1)lighterAt(c,cx+I.tx*u,G.by+I.ty*u)}
 else if(V.hands==='candle'){if(V.lx<1)lighterAt(c,cx,gy+34*u)}
 else if(V.hands==='pray'){const y1=y0-26*u,dx=Math.min(W/2-62*u,122*u);at(c,cx-dx+4*u,y1+22*u+o+b,0,u,()=>spr(c,'pray',20));at(c,cx+dx*.72,y1+44*u+o,0,u*.98,()=>drawFish(c,V.fish));
  at(c,cx+dx*.72+86*u,y1+30*u+o-V.mal*2*u,.16-V.mal*.34,u,()=>spr(c,'mallet',16))}
 else if(V.hands==='cups'){const lift=(V.lift||0)*60*u;[-1,1].forEach(s=>{const hx=cx+s*68*u,hy=y0-18*u+o+b-lift;at(c,hx,hy,0,u,()=>s<0?palmL(c):palmR(c));if(V.blocks&&V.blocks[0].z===undefined)at(c,hx-s*2*u,hy-13*u,s*.1,u*.86,()=>drawBlock(c,V.blocks[s<0?0:1].flat))})}
 else if(V.hands==='give'){const s=-V.sd;at(c,cx+s*58*u,y0-2*u+o+b,0,u*1.08,()=>s<0?palmL(c):palmR(c))}
 else if(V.hands==='open')[-1,1].forEach(s=>at(c,cx+s*52*u,y0-6*u+o+b,0,u,()=>s<0?palmL(c):palmR(c)))}

/* ── 介面 ── */
const LS={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const sheet=h=>{const s=$('sheet');if(h===null){s.classList.add('off');return}s.innerHTML=h;s.scrollTop=0;s.classList.remove('off')};
const ask=(h,keys)=>new Promise(r=>{fast(false);sheet(h);$('sheet').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(b.disabled)return;AU.init();r(b.dataset.k)});});
const btn=(k,t,c='')=>`<button class="btn ${c}" data-k="${k}">${t}</button>`;
let back0=null;
const modal=(h,o={})=>{const m=$('modal');G.speed=1;back0=back0||document.activeElement;m.innerHTML=`<div class="box ${o.cls||''}" role="dialog" aria-modal="true" tabindex="-1">${o.close?T_('<button class="x" aria-label="關閉">×</button>'):''}${h}</div>`;m.hidden=false;m.scrollTop=0;m.onclick=o.close?e=>{if(e.target===m)closeM()}:null;if(o.close)m.querySelector('.x').onclick=()=>closeM();m.firstChild.focus({preventScroll:true});return m.firstChild};
const closeM=()=>{$('modal').hidden=true;$('modal').innerHTML='';if(back0&&back0.isConnected)back0.focus({preventScroll:true});back0=null};
// 快轉：等待動畫時點一下畫面
const fast=on=>{$('ff').hidden=!on;if(!on)G.speed=1};
const CN='零一二三四五六七八九十',cn=n=>LNG!=='zh'?n:n<11?CN[n]:n<20?'十'+CN[n-10]:CN[n/10|0]+'十'+(n%10?CN[n%10]:'');
const blessOf=d=>d.bless.split(d.bless.includes('/')?'/':' '),SEP=()=>LNG==='zh'||LNG==='ja'?'、':', ';
const fitF=(F,c,s,z,w)=>{F(z);const m=c.measureText(s).width;if(m>w)F(Math.floor(z*w/m))};
// 依語言斷行：中日文逐字，其他語言以詞為單位
const wrapT=(c,s,w)=>{const cjk=LNG==='zh'||LNG==='ja',P=cjk||!window.Intl||!Intl.Segmenter?(cjk||LNG==='th'?[...s]:s.split(/(?<= )/)):LNG==='th'?[...new Intl.Segmenter('th',{granularity:'word'}).segment(s)].map(x=>x.segment):s.split(/(?<= )/),o=[];let q='';for(const p of P){if(q&&c.measureText((q+p).trimEnd()).width>w&&!/^[，。、？！」；”.,!?]/.test(p)){o.push(q.trim());q=p}else q+=p}o.push(q.trim());return o};
const deityOf=id=>DEITIES.find(d=>d.id===id)||RETIRED.find(d=>d.id===id)||DEITIES[0], esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const stampH=(it,nw)=>(it.stamps||[]).map((s,i)=>{const cat=CATS.find(c=>c.id===it.who)||CATS[0];return`<span class="paw${nw===i?' new':''}" style="left:${+s.x}%;top:${+s.y}%;rotate:${+s.r}deg">${pawSVG(cat.paw)}</span>`}).join('');
const slip=(it,nw)=>{if(it.kind==='tarot'){const q=TAROT[it.n];return`<div class="tarot"><div class="art">${tarotArt(it.n)}</div><b>${q[0]}</b><u>${q[1]}</u>${stampH(it,nw)}</div>`}if(it.kind==='bless'){const q=BLESS[it.n];return`<div class="tarot"><div class="art">${blessArt(it.n)}</div><b>${q[0]}</b><u>${q[1]}</u>${stampH(it,nw)}</div>`}const l=LOTS[it.n];return T_`<div class="lot" data-g="${GRADES[l[0]].good}"><b>菩提靈籤・第${cn(it.n+1)}籤</b><i>${gradeN(l[0])}</i><u>${l[1]}</u><div class="v" lang="zh-Hant">${l[2].map(x=>`<span>${x}</span>`).join('')}</div><div class="d">${deityOf(it.deity).name} 賜</div>${stampH(it,nw)}</div>`};
const DECK={lot:()=>LOTS,tarot:()=>TAROT,bless:()=>BLESS},cardW=it=>it.kind==='tarot'?T_('牌'):it.kind==='bless'?T_('祝福卡'):T_('籤');
const isGood=it=>it.kind==='bless'||(it.kind==='tarot'?!TAROT[it.n][10]:!!GRADES[LOTS[it.n][0]].good);
const nameOf=it=>it.kind==='tarot'?TAROT[it.n][0]:it.kind==='bless'?BLESS[it.n][0]+T_('祝福卡'):gradeN(LOTS[it.n][0])+(LNG==='zh'||LNG==='ja'?'・':' · ')+LOTS[it.n][1];
const mini=(el,fn,w,h)=>{MISS.clear();mini0(el,fn,w,h);if(MISS.size){const m=[...MISS];Promise.all(m.map(load)).then(()=>el.isConnected&&mini0(el,fn,w,h)).catch(()=>{})}};
const mini0=(el,fn,w,h)=>{const d=2;el.width=w*d;el.height=h*d;const c=el.getContext('2d');c.scale(d,d);c.lineCap=c.lineJoin='round';fn(c)};
// 捲到才畫，收藏多也不卡
const lazy=(els,fn)=>{const io_=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io_.unobserve(e.target);fn(e.target)}}),{root:$('modal'),rootMargin:'300px'});els.forEach(e=>io_.observe(e))};

/* ── 收藏庫：本機+雲端(僅本人可見) ── */
// 福氣：好籤累積，滿 3 點可換一款高級香
const FU=3,fuOf=it=>it.kind==='lot'?({'大吉':3,'吉':2,'中吉':2,'末吉':1})[LOTS[it.n][0]]||0:2;
const fuRow=(n=BOX.fu,add=0)=>T_`<span class="fus" role="img" aria-label="福氣 ${Math.min(n,FU)} 點，共 ${FU} 點">${Array.from({length:FU},(_,i)=>T_`<i class="${i<n?'on':''} ${i<n&&i>=n-add?'nw':''}">福</i>`).join('')}</span>`;
const BOX={items:[],met:[],inc:[],zoo:[],gone:[],fu:0,ft:0,db:null,
 load(){const j=LS.get('bodhi-box',{})||{};this.items=(j.items||[]).filter(this.ok);this.met=j.met||[];this.inc=(j.inc||[]).filter(i=>PREM.some(p=>p.id===i));this.gone=j.gone||[];this.zoo=j.zoo||[];this.items.forEach(i=>this.see(i.who));this.ft=j.ft||0;this.fu=j.fu===undefined?Math.min(FU,this.items.filter(i=>i.type==='paw').reduce((a,i)=>a+fuOf(i),0)):Math.max(0,+j.fu||0)},
 left:()=>PREM.filter(p=>!BOX.inc.includes(p.id)),
 addFu(n){if(!this.left().length)return 0;this.fu=Math.max(0,this.fu+n);this.ft=Date.now();this.save();this.push('fu',{id:'fu',fu:this.fu,ft:this.ft});return n},
 ok:x=>x&&x.id&&(x.type==='feather'?BIRDS.some(b=>b.id===x.who):CATS.some(c=>c.id===x.who))&&!!(DECK[x.kind]&&DECK[x.kind]()[x.n]),
 see(w){if(!this.zoo.includes(w))this.zoo.push(w)},
 save(){LS.set('bodhi-box',{items:this.items,met:this.met,inc:this.inc,zoo:this.zoo,gone:this.gone,fu:this.fu,ft:this.ft})},
 add(it){this.see(it.who);if(this.items.some(i=>i.id===it.id))return false;this.items.unshift(it);this.save();this.push(it.id,it);return true},
 drop(id){this.items=this.items.filter(i=>i.id!==id);this.gone.push(id);this.save();this.push(id,{id,gone:1})},
 meet(id){if(!this.met.includes(id)){this.met.push(id);this.save();this.push('met-'+id,{id:'met-'+id,met:id})}},
 unlock(id){if(!this.inc.includes(id)){this.inc.push(id);this.save();this.push('inc-'+id,{id:'inc-'+id,inc:id})}},
 push(id,d){if(this.db)this.db.doc(this.path+'/'+id).set(d).catch(()=>{})},
 async cloud(){try{const cl=window.claude;if(!cl||!cl.use)return;const [db,us]=await Promise.all([cl.use('db'),cl.use('user')]);if(!db||!us)return;const id=await us.id();if(!id)return;this.path='data/users/'+id;const s=await db.collection(this.path).get();this.db=db;const have=new Set();s.docs.forEach(x=>{const v=x.data();if(!v)return;have.add(v.id);if(v.id==='fu'){if((+v.ft||0)>this.ft){this.fu=Math.max(0,+v.fu||0);this.ft=+v.ft}}else if(v.gone){this.items=this.items.filter(i=>i.id!==v.id)}else if(v.met){if(!this.met.includes(v.met))this.met.push(v.met)}else if(v.inc){if(!this.inc.includes(v.inc)&&PREM.some(p=>p.id===v.inc))this.inc.push(v.inc)}else if(this.gone.includes(v.id))this.push(v.id,{id:v.id,gone:1});else if(this.ok(v)&&!this.items.some(i=>i.id===v.id)){this.items.push({...v});this.see(v.who)}});this.items.sort((a,b)=>b.at-a.at);this.save();for(const i of this.items)if(!have.has(i.id))this.push(i.id,i);for(const m of this.met)if(!have.has('met-'+m))this.push('met-'+m,{id:'met-'+m,met:m});if(this.ft)this.push('fu',{id:'fu',fu:this.fu,ft:this.ft});for(const m of this.inc)if(!have.has('inc-'+m))this.push('inc-'+m,{id:'inc-'+m,inc:m})}catch(e){}}};
const dt=a=>{const d=new Date(+a);return LNG==='zh'?d.getMonth()+1+'\u6708'+d.getDate()+'\u65e5':d.toLocaleDateString(LOC(),{month:'short',day:'numeric'})},sameDay=(a,b)=>new Date(+a).toDateString()===new Date(+b).toDateString();
function openBox(tab='feather'){const F=BOX.items.filter(i=>i.type==='feather'),C=BOX.items.filter(i=>i.type==='paw'),all=INC_ALL().sort((a,b)=>(!b.prem||BOX.inc.includes(b.id))-(!a.prem||BOX.inc.includes(a.id))),A=[...CATS.map(c=>[c,'貓']),...BIRDS.map(b=>[b,'鳥'])].sort((a,b)=>BOX.zoo.includes(b[0].id)-BOX.zoo.includes(a[0].id)),hint=t=>`<div class="none">${t}</div>`,nz=A.filter(a=>BOX.zoo.includes(a[0].id)).length;
 const body=tab==='feather'?(F.map((i,k)=>T_`<button data-i="${k}"><canvas data-f="${i.who}"></canvas><b>${BIRDS.find(b=>b.id===i.who).feather}</b><small>帶走了「${nameOf(i)}」<br>${dt(i.at)}・${deityOf(i.deity).name}</small></button>`).join('')||hint(T_('還沒有羽毛。<br>抽到凶籤時，會有鳥兒飛來把厄運叼走，留下一根羽毛。')))
 :tab==='paw'?(C.map((i,k)=>T_`<button data-i="${k}">${slip(i)}<b>${CATS.find(b=>b.id===i.who).name}蓋章</b><small>${nameOf(i)}<br>${dt(i.at)}・${deityOf(i.deity).name}</small></button>`).join('')||hint(T_('還沒有好運籤。<br>抽到吉籤時，會有貓咪走來幫你蓋上腳印。')))
 :tab==='inc'?all.map(i=>{const m=!i.prem||BOX.inc.includes(i.id);return`<div class="${m?'':'off'}"><canvas data-n="${i.id}"></canvas><b>${m?i.name:T_('尚未解鎖')}</b><small>${m?i.note:T_('用羽毛或福氣換取')}</small></div>`}).join('')
 :tab==='zoo'?A.map(([a,t])=>{const m=BOX.zoo.includes(a.id);return`<div class="${m?'':'off'}"><canvas data-z="${a.id}"></canvas><b>${m?a.name:'？'}</b><small>${m?a.line:t==='貓'?T_('抽到好籤時會來'):T_('抽到凶籤時會來')}</small></div>`}).join('')
 :[...DEITIES].sort((a,b)=>BOX.met.includes(b.id)-BOX.met.includes(a.id)).map(d=>{const m=BOX.met.includes(d.id);return`<${m?'button':'div'} class="${m?'':'off'}" data-g="${d.id}"><canvas data-d="${d.id}"></canvas><b>${m?d.name:T_('尚未相遇')}</b><small>${m?blessOf(d).join(SEP()):T_('再點一炷香吧')}</small></${m?'button':'div'}>`}).join('');
 const b=modal(T_`<h2>收藏庫</h2><div class="tabs" role="tablist">${[['feather',T_`羽毛 ${F.length}`],['paw',T_`好運籤 ${C.length}`],['met',T_`神明 ${DEITIES.filter(d=>BOX.met.includes(d.id)).length}/${DEITIES.length}`],['inc',T_`香品 ${INCENSE.length+BOX.inc.length}/${all.length}`],['zoo',T_`貓與鳥 ${nz}/${A.length}`]].map(([k,n])=>`<button role="tab" aria-selected="${k===tab}" data-t="${k}">${n}</button>`).join('')}</div>${tab==='inc'&&BOX.left().length?T_`<p class="fur">${fuRow()}<small>大吉 3 點、吉與中吉 2 點、末吉 1 點、祝福卡 2 點，羽毛沒化成香也有 1 點。滿 ${FU} 點換一款香</small></p>`:''}<div class="shelf">${body}</div>`,{close:1});
 b.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>openBox(x.dataset.t));
 lazy(b.querySelectorAll('.shelf canvas'),x=>{const s=x.dataset;mini(x,c=>{if(s.f)at(c,55,66,.22,1,()=>fit(c,'f_'+s.f,0,0,70,118));else if(s.n)incPic(c,s.n,55,66,96,118);else if(s.z)fit(c,'z_'+s.z,55,66,104,120);else at(c,55,118,0,.38,()=>drawDeity(c,s.d,1))},110,130)});
 b.querySelectorAll('button[data-g]').forEach(x=>x.onclick=()=>deityCard(x.dataset.g));
 b.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>detail((tab==='paw'?C:F)[x.dataset.i],tab))}
const incPic=(c,id,x,y,w,h)=>fit(c,id==='coil'?'i_coil0':'i_'+id,x,y,w,h);
function detail(i,tab){const f=tab==='feather',B=f&&BIRDS.find(b=>b.id===i.who);const m=modal(T_`${f?T_`<div class="big"><canvas style="width:110px;height:130px"></canvas><h2>${B.feather}</h2><p>${B.name}帶走了這支籤，留下${B.power}</p></div><div style="height:18px"></div>`:''}${readH(i)}<div class="foot">${btn('b',T_('回收藏庫'))}${btn('s',T_('做成分享圖'),'alt')}</div><p style="text-align:center"><button class="del">從收藏庫移除</button></p>`,{close:1});
 if(f)mini(m.querySelector('canvas'),c=>at(c,55,66,.22,1,()=>fit(c,'f_'+i.who,0,0,70,118)),110,130);
 m.querySelector('[data-k=b]').onclick=()=>openBox(tab);m.querySelector('[data-k=s]').onclick=()=>shareCard(i,()=>detail(i,tab));const d=m.querySelector('.del');let sure=0;d.onclick=()=>{if(!sure){sure=1;d.textContent=T_('再點一次就會永久移除');return}BOX.drop(i.id);openBox(tab)}}
function deityCard(id){const d=deityOf(id),n=BOX.items.filter(i=>i.deity===id).length,m=modal(T_`<div class="big"><canvas style="width:300px;height:330px"></canvas><h2>${d.name}</h2><p class="kw">主要保佑：${blessOf(d).join(SEP())}</p><p>「${d.hi}」</p><p class="kw">出場：${d.ent}${n?T_`・你們之間有 ${n} 件信物`:''}</p></div><div class="foot">${btn('b',T_('回收藏庫'))}</div>`,{close:1});mini(m.querySelector('canvas'),c=>{glow(c,150,170,160,d.g,.8);at(c,150,300,0,.95,()=>drawDeity(c,id,1))},300,330);m.querySelector('[data-k]').onclick=()=>openBox('met')}
const readH=it=>{const tp=TOPICS.find(t=>t[0]===it.topic)||TOPICS.find(t=>t[0]==='today'),ti=TOPIC_COL[tp[0]],L0=LOTS[it.n],bl=it.kind==='bless',q=(bl?BLESS:TAROT)[it.n],cd=it.kind!=='lot';const AD=!cd&&LOT_ADVICE[L0[0]],[a,b,c]=cd?[q[3],ti===undefined?bl?BLESS_TOPIC[it.n][tp[0]]:q[7]:q[4+ti],q[9]]:[L0[3],LOT_TOPIC[L0[0]][tp[0]],AD[(it.v||0)%AD.length]];
 return T_`<div class="read">${slip(it)}<div><h3>${bl?T_('祝福・')+q[2]:cd?T_('牌義・')+q[2]:T_('籤意')}</h3><p>${a}</p><h3>關於${tp[1]}</h3><p>${b}</p><h3>${bl?T_('送給你的話'):esc(deityOf(it.deity).name)+T_('想對你說')}</h3><p class="say">「${c}」</p></div></div>`};

/* ── 分享圖 ── */
async function shareCard(it,back){const m=modal(T_`<div class="share"><h2>分享圖</h2><p class="sub" id="sm" aria-live="polite">正在畫…</p><div id="si"></div></div><div class="foot">${btn('b',T_('返回'))}</div>`,{close:!!back});m.querySelector('[data-k=b]').onclick=()=>back();
 try{const D=deityOf(it.deity),cd=it.kind!=='lot',sh=it.kind==='bless'?'bless':'tarot';await need('d_'+D.id,'props',...(cd?[sh]:[]));if(document.fonts){await document.fonts.load('700 40px '+FONT()+'"LXGW WenKai TC"',D.name+readH(it)).catch(()=>{});await document.fonts.ready}
  const W=1080,H=1440,k=mkCanvas(W,H),c=k.getContext('2d'),F=(s,b=700)=>c.font=`${b} ${s}px ${FONT()}"LXGW WenKai TC","Kaiti TC","BiauKai","DFKai-SB","Noto Serif TC","PingFang TC",serif`;c.lineCap=c.lineJoin='round';c.textAlign='center';
  c.fillStyle=LG(c,0,0,0,H,'#f59a64','#ffcf86','#fff0c4','#f0b080');c.fillRect(0,0,W,H);glow(c,790,560,520,D.g,1);rays(c,790,560,20,700,.1,'#fff6d8',.5);
  for(let i=0;i<9;i++)at(c,i*140-20,60+(i%2)*26,0,[i%2?-2.6:2.6,2.6],()=>spr(c,'leaf'+i%3,21));
  F(LNG==='zh'?76:66);c.fillStyle='#7a3a18';c.strokeStyle='#fff6dc';c.lineWidth=14;c.strokeText(T_('菩提樹下問事'),W/2,232);c.fillText(T_('菩提樹下問事'),W/2,232);
  at(c,790,900,0,2.05,()=>drawDeity(c,D.id,1));fitF(F,c,D.name,40,470);const nm=D.name;c.lineWidth=10;c.strokeText(nm,790,1000);c.fillStyle='#7a3a18';c.fillText(nm,790,1000);
  // 籤紙或牌
  const x=80,y=290,w=420,h=720,rr=(a,b,e,g,r)=>{c.beginPath();c.roundRect(a,b,e,g,r)};c.save();c.shadowColor='#5a1c1466';c.shadowBlur=36;c.shadowOffsetY=14;rr(x,y,w,h,28);c.fillStyle=cd?'#fff4dc':LG(c,x,y,x+w,y+h,'#fffbe8','#fff0bc','#f3d48a');c.fill();c.restore();
  if(cd){const q=(it.kind==='bless'?BLESS:TAROT)[it.n],cols=(it.kind==='bless'?BBG:TBG)[it.n].split(','),n=6;rr(x+16,y+16,w-32,548,20);c.fillStyle=LG(c,0,y,0,y+560,...cols);c.fill();c.strokeStyle='#d89a42';c.lineWidth=5;c.stroke();const im=SH[sh];c.drawImage(im,it.n%n*260,(it.n/n|0)*351,260,351,x+30,y+48,w-60,(w-60)*351/260);c.fillStyle='#4a1418';fitF(F,c,q[0],64,w-40);c.fillText(q[0],x+w/2,y+636);F(28);c.fillStyle='#8a4a20';c.fillText(q[1],x+w/2,y+682)}
  else{const l=LOTS[it.n];rr(x+14,y+14,w-28,h-28,18);c.strokeStyle='#c8202c';c.lineWidth=4;c.stroke();c.fillStyle='#c8202c';fitF(F,c,T_`菩提靈籤・第${cn(it.n+1)}籤`,34,w-60);c.fillText(T_`菩提靈籤・第${cn(it.n+1)}籤`,x+w/2,y+66);c.fillRect(x+44,y+84,w-88,3);fitF(F,c,gradeN(l[0]),88,w-70);c.fillText(gradeN(l[0]),x+w/2,y+(LNG==='zh'?180:166));fitF(F,c,l[1],32,w-60);c.fillText(l[1],x+w/2,y+226);c.fillStyle='#4a1418';F(46);l[2].forEach((s,i)=>[...s].forEach((ch,j)=>c.fillText(ch,x+w/2+(1.5-i)*82,y+298+j*54)))}
  (it.stamps||[]).forEach(s=>at(c,x+w*s.x/100,y+h*s.y/100,s.r*Math.PI/180,2,()=>{c.globalAlpha=.86;pads(c,0,0,1,(CATS.find(q=>q.id===it.who)||CATS[0]).paw)}));
  // 建議
  rr(50,1060,W-100,300,40);c.fillStyle='#4c3032';c.fill();c.lineWidth=8;c.strokeStyle=LG(c,50,0,W-50,0,'#fff3b8','#f2b440','#b8741e','#ffe48c');c.stroke();const say=new DOMParser().parseFromString(readH(it),'text/html').querySelector('.say').textContent;F(46);c.fillStyle='#fff6e4';const lines=wrapT(c,say,W-220);if(lines.length>3){F(38);lines.splice(0,99,...wrapT(c,say,W-200))}const lh=lines.length>3?50:66;const y0=1212-(lines.length-1)*lh/2;lines.forEach((s,i)=>c.fillText(s,W/2,y0+i*lh));F(28,400);c.fillStyle='#e8bfa0';c.fillText(new Date(+it.at).toLocaleDateString(LOC(),{year:'numeric',month:'long',day:'numeric'})+T_('・僅供娛樂參考'),W/2,1330);
  if(!m.isConnected)return;const url=k.toDataURL('image/jpeg',.9),im=new Image();im.alt=T_`${nameOf(it)}分享圖`;im.src=url;m.querySelector('#si').replaceChildren(im);m.querySelector('#sm').textContent=T_('長按圖片（電腦按右鍵）就能儲存或分享');
  try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):{save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4)}};if(dl&&m.isConnected){const b=document.createElement('button');b.className='btn';b.textContent=T_('下載圖片');m.querySelector('.foot').prepend(b);b.onclick=async()=>{b.disabled=true;try{const blob=await new Promise(r=>k.toBlob(r,'image/jpeg',.92));await dl.save({filename:T_('菩提樹下問事.jpg'),data:blob})}catch(e){m.querySelector('#sm').textContent=T_('沒有下載成功，請長按圖片儲存')}b.disabled=false}}}catch(e){}
 }catch(e){const s=m.querySelector('#sm');if(s)s.textContent=T_('圖片沒有畫成功，請再試一次')}}

/* ── 選單 ── */
const cupHelp=(first)=>new Promise(r=>{const m=modal(T_`<h2>怎麼看筊杯？</h2><p class="sub">兩片筊，一面平、一面凸。擲出去看落地的樣子</p><div class="cupx">${[[T_('聖杯'),T_('一平一凸<br>神明同意了')],[T_('笑杯'),T_('兩個平面<br>再說清楚一點')],[T_('陰杯'),T_('兩個凸面<br>時機還沒到')]].map(x=>`<div><canvas></canvas><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div><p class="sub" style="margin-top:14px">每一次都是隨機的，聖杯的機會是一半。連續 ${CUPS} 次都沒有聖杯，神明就會先回去，改天再來</p><div class="foot">${btn('k',T_('我知道了'))}</div>`);m.querySelectorAll('canvas').forEach((k,i)=>mini(k,c=>[-1,1].forEach((s,j)=>at(c,80+s*36,50,s*.16,.8,()=>drawBlock(c,[[true,false],[true,true],[false,false]][i][j]))),160,96));m.querySelector('[data-k]').onclick=()=>{closeM();r()};LS.set('bodhi-cup',1)});
$('bLang').onclick=()=>{AU.init();if($('modal').hidden)langMenu()};
$('bMenu').onclick=()=>{AU.init();if(!$('modal').hidden)return;const p=R&&R.ph,mid=p&&!['pick','bye'].includes(p),tp=['topic','draw'].includes(p);const m=modal(T_`<h2>選單</h2><div class="menu">${tp?btn('topic',T_('換一個題目')):''}${mid?btn('inc',T_('換一款香，重新開始')):''}${btn('cup',T_('擲筊怎麼看？'),'alt')}${btn('box',T_('打開收藏庫'),'alt')}${btn('lang',GLOBE+LANGS[LNG][0],'alt')}${btn('snd',AU.on?T_('關閉聲音'):T_('開啟聲音'),'alt')}${btn('x',T_('繼續遊戲'),'alt')}</div><p class="note">進度會自動保存在這台裝置。<br>籤詩與祝福皆為原創，僅供娛樂參考。</p>`,{close:1});
 m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='box')return openBox();if(k==='lang')return langMenu();if(k==='snd'){$('bSnd').click();return closeM()}closeM();if(k==='cup')cupHelp();if(k==='inc')restart({ph:'pick'});if(k==='topic')restart({...R,ph:'topic',topic:null,item:null})})};

/* ── 語言 ── */
function langMenu(){const m=modal(`<h2>${GLOBE}Language</h2><div class="langs">${Object.entries(LANGS).map(([k,v])=>`<button class="btn ${k===LNG?'':'alt'}" data-l="${k}" lang="${v[1]}" aria-pressed="${k===LNG}">${v[0]}</button>`).join('')}</div><p class="note" id="ls" aria-live="polite"></p>`,{close:1});
 m.querySelectorAll('[data-l]').forEach(b=>b.onclick=async()=>{const k=b.dataset.l;if(k===LNG)return closeM();m.querySelector('#ls').textContent='…';try{await setLang(k)}catch(e){m.querySelector('#ls').textContent=(T_('這個語言沒有載入成功，請再試一次'));return}LS.set('bodhi-lang',k);closeM();setMute(!AU.on);relang()})}
// 換好語言後，從目前這一步重新顯示；進度不變
function relang(){if(AT0){RID++;start({})}else if(R){const r=snap();restart(PH.indexOf(r.ph)>0&&r.ph!=='bye'&&(r.ph!=='full'||!r.deity)?r:r.ph==='full'?{...r,ph:'talk'}:{ph:'pick'})}}

/* ── 念經集氣 ── */
function sutra(){const s=G.sutra;s[1]++;if(s[1]>SUTRA[s[0]].length){s[0]=(s[0]+1)%SUTRA.length;s[1]=1}const l=SUTRA[s[0]],e=$('sutra');if(e)e.innerHTML=`<b>${l.slice(0,s[1])}</b>${l.slice(s[1])}`;AU.chant(s[0]+s[1]);emit('glyph',rnd(-80,80),70,{vy:-rnd(50,80),sw:18,va:0,m:2.6,r:9,t:l[s[1]-1],c:'#fff0b8'})}
function addM(v){if(G.meter>=100)return;G.meter=Math.min(100,G.meter+v);hud();if(V.inc)V.inc.b=G.meter/100*.95;if(G.meter>=100&&G.full)G.full()}
function hud(){const m=G.meter|0;$('fill').style.width=G.meter+'%';$('pct').textContent=m+' / 100';$('laps').textContent=T_`法輪 ${G.laps|0} 圈`;$('bar').setAttribute('aria-valuenow',m);$('meter').classList.toggle('full',m>=100)}
let TAPS=10;
function knock(){if(G.stage!=='chant'||!$('modal').hidden)return;AU.fish();V.fish=1;V.mal=1;V.om=Math.min(2.4,V.om+.24);G.auto=-.4;G.taps=(G.taps||0)+1;const s=G.sutra;s[0]=G.fresh?s[0]:(s[0]+1)%SUTRA.length;G.fresh=false;const l=SUTRA[s[0]];s[1]=l.length;const e=$('sutra');if(e)e.innerHTML=`<b>${l}</b>`;AU.chant(s[0]);[...l].forEach((ch,k)=>emit('glyph',(k-(l.length-1)/2)*24,78-Math.abs(k-(l.length-1)/2)*3,{vy:-rnd(120,132),sw:4,va:0,m:1.15,r:10,t:ch,c:'#fff0b8'}));const n=TAPS-G.taps;addM(n<=0?100:(100-G.meter)/(n+1));const h=$('left');if(h)h.textContent=n>0?T_`再敲 ${n} 下就能顯靈`:T_('功德圓滿');burst('spark',6,120,{x:Math.min(G.hw/G.u-62,118)*.72,y:112,c:'#ffd65c',m:.6,r:7});saveR()}
let drag=null;
cv.addEventListener('pointerdown',e=>{AU.init();const r=Math.hypot(e.clientX-G.cx,e.clientY-WY());if(G.stage==='chant'){if(r<104*G.u){drag={a:Math.atan2(e.clientY-WY(),e.clientX-G.cx)};cv.setPointerCapture(e.pointerId);V.om=Math.min(2.4,V.om+.16);AU.bell(700,.05)}else knock()}else if(V.tap)V.tap();else if(!$('ff').hidden)G.speed=5});
cv.addEventListener('pointermove',e=>{if(!drag)return;const a=Math.atan2(e.clientY-WY(),e.clientX-G.cx);let d=a-drag.a;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;drag.a=a;V.om=clamp(V.om+Math.abs(d)*.22,0,2.4);addM(Math.abs(d)/TAU*7)});
['pointerup','pointercancel'].forEach(k=>cv.addEventListener(k,()=>drag=null));
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').hidden&&$('modal').onclick)closeM();else if(e.code==='Space'&&G.stage==='chant'&&$('modal').hidden){e.preventDefault();if(!e.repeat)knock()}});
$('bCol').onclick=()=>{AU.init();if($('modal').hidden)openBox(BOX.items[0]?BOX.items[0].type:'feather')};
const setMute=m=>{AU.mute(m);LS.set('bodhi-mute',m?1:0);$('bSnd').setAttribute('aria-pressed',m);$('bSnd').setAttribute('aria-label',m?T_('開啟聲音'):T_('關閉聲音'));$('sw').setAttribute('d',m?'M16.5 9.5l5 5M21.5 9.5l-5 5':'M16.5 9a4.5 4.5 0 010 6M19 6.5a8 8 0 010 11')};
$('bSnd').onclick=()=>{const m=AU.on;AU.init();setMute(m)};

/* ── 流程：每一段都記錄進度，重新整理也能接著玩 ── */
const PH=['pick','chant','full','talk','topic','draw','read','give','bye'];let R=null,RID=0,AT0=0;
const snap=()=>R&&{...R,meter:G.meter,laps:G.laps,taps:G.taps||0,t:Date.now()};
const saveR=()=>{if(R&&R.ph!=='pick'&&R.ph!=='bye')LS.set('bodhi-run',snap());else LS.del('bodhi-run')};
const setPh=p=>{R.ph=p;R.fails=0;saveR()};
const CUPS=5;// 連續幾次沒有聖杯，神明就先回去
const okR=r=>r&&PH.indexOf(r.ph)>0&&r.ph!=='bye'&&Date.now()-r.t<864e5&&INC_ALL().some(i=>i.id===r.kind)&&(PH.indexOf(r.ph)<3||DEITIES.some(d=>d.id===r.deity))&&(PH.indexOf(r.ph)<5||TOPICS.some(t=>t[0]===r.topic))&&(PH.indexOf(r.ph)<6||(r.item&&DECK[r.item.kind]&&DECK[r.item.kind]()[r.item.n]))?r:null;
// 等待網路時若玩家已重新開始，舊流程就此停住
const live=p=>{const id=RID;return p.then(v=>id===RID?v:new Promise(()=>{}))};
const sheets=(...n)=>live((async()=>{for(let i=0;i<4;i++)try{await need(...n);return}catch(e){await new Promise(r=>setTimeout(r,700))}})());
function restart(r){RID++;TW.length=0;G.full=null;V.tap=null;drag=null;FAN.on=false;FAN.els=[];$('fan').innerHTML='';$('fan').className='';const h=$('held');h.hidden=true;h.style.cssText='';if(!$('modal').hidden)closeM();fast(false);['pn','pb'].forEach(i=>$(i).classList.remove('on'));$('meter').style.opacity=0;V.om=.1;loop(r)}
async function loop(r){for(;;){R=r;r=null;const again=await round();r=again||{ph:'pick'}}}
async function start(d){const hot=okR(d&&d.run);if(hot)return loop(hot);const old=okR(LS.get('bodhi-run',null));let r={ph:'pick'};
 if(old){const D=PH.indexOf(old.ph)>=3&&deityOf(old.deity);AT0=1;const k=await ask(T_`<p>${D?T_`<span class="who">${D.name}</span>還在等你。`:T_('上次的香還點著呢。')}要接著問嗎？</p><div class="acts">${btn('c',T_('繼續上次'))}${btn('n',T_('重新開始'),'alt')}</div>`);if(k==='c')r=old;else LS.del('bodhi-run')}
 else AT0=1,await ask(T_`<p>心靜下來了嗎？香爐已經備好。</p><div class="acts">${btn('go',T_('開始上香'))}</div><small style="margin-top:8px">以各地信仰為靈感的溫馨小遊戲，籤詩與占卜僅供娛樂參考</small>`);
 AT0=0;loop(r)}
const plates=(D0,on=true)=>{$('pn').textContent=D0.name;$('pb').innerHTML=T_('<span style="font-size:.78em;opacity:.9">主要保佑</span>')+blessOf(D0).map(x=>`<br>${x}`).join('');place();if(on){$('pn').classList.add('on');$('pb').classList.add('on')}};
async function round(){const at0=PH.indexOf(R.ph),is=p=>R.ph===p;
 G.low=0;G.fuAdd=0;Object.assign(V,{wa:1,wy:0,ws:1,stand:1,ent:null,show:false,fan:0,give:0,blocks:null,bird:null,cat:null,candle:null,feather:null,dark:0,inc:null,hands:null,ho:1,dfade:1,lx:1,fl:0,tap:null});G.deity=null;G.item=null;G.stage='pick';
 G.meter=at0?+R.meter||0:0;G.laps=at0?+R.laps||0:0;G.taps=at0?+R.taps||0:0;hud();$('title').style.opacity=at0?0:1;
 if(is('pick')){const list=[...INCENSE,...PREM.filter(p=>BOX.inc.includes(p.id)).reverse()],used=LS.get('bodhi-used',[]);if(BOX.inc.length)load('inc').catch(()=>{});
  const p=ask(T_`<h2>選一款香</h2><div id="inc" class="${list.length>6?'many':''}">${list.map(i=>`<button data-k="${i.id}" class="${i.prem?'p':''} ${i.prem&&!used.includes(i.id)?'nw':''}"><canvas></canvas><b>${i.name}</b><small>${i.note}</small></button>`).join('')}</div><small style="margin-top:8px">${BOX.inc.length?T_`高級香 ${BOX.inc.length}/${PREM.length}・點高級香只要敲 8 下就能顯靈`:T_('好籤累積福氣、鳥兒留下羽毛，都能得到高級香')}</small>`);
  document.querySelectorAll('#inc canvas').forEach((k,i)=>{k.style.objectFit='contain';mini(k,c=>incPic(c,list[i].id,50,39,92,74),100,78)});R.kind=await p;if(!used.includes(R.kind))LS.set('bodhi-used',[...used,R.kind])}
 $('title').style.opacity=0;const id=R.kind,pr=id[0]==='x'&&id!=='x';TAPS=pr?8:10;const I=V.inc={id,b:G.meter/100*.95,lit:at0>0,a:1,held:!at0,x:G.cx,y:G.gy,s:1.12,tx:0,ty:-60},S1=pr?.92:['three','dragon','tibet'].includes(id)?.86:.9;
 if(is('pick')){sheet(null);if(pr)await sheets('inc');G.stage='light';fast(true);V.hands='hold';AU.paper();await tw(700,k=>V.ho=1-k,eo);await wait(200);await tw(650,k=>V.lx=1-k,eo);
  for(let i=0;i<2;i++){AU.click();V.fl=.35;burst('spark',7,170,{x:I.tx,y:I.ty+12,c:'#ffd65c',m:.35,r:5});await tw(130,k=>V.fl=.35*(1-k));await wait(300)}
  AU.click();AU.noise(1.6,700,{v:.12,atk:.1});await tw(220,k=>V.fl=k);await wait(800);I.lit=true;burst('spark',16,130,{x:I.tx,y:I.ty,c:'#ffb45c',m:.9,r:8});AU.bell(784,.1);await wait(600);V.fl=0;await tw(550,k=>V.lx=Math.max(.001,k),ei);V.lx=1;await wait(250);
  const x0=I.x,y0=I.y;I.held=false;const y1=()=>G.gy+66*G.u;tw(600,k=>V.ho=k,ei);await tw(750,k=>{I.x=lerp(x0,G.cx,k);I.y=lerp(y0,y1(),k)-Math.sin(k*Math.PI)*50*G.u;I.s=lerp(1.12,S1,k)});AU.bell(523,.2);fast(false);R.t0=Date.now();setPh('chant')}
 else if(pr)sheets('inc');
 I.held=false;I.s=S1;I.keep=1;place();
 let D0;
 if(is('chant')||is('full')){
  V.hands='pray';$('meter').style.opacity=1;hud();sheet(T_`<div class="chant"><p id="sutra" lang="zh-Hant">${SUTRA[G.sutra[0]]}</p><button class="btn" id="kn">敲木魚</button></div><small id="left">再敲 ${Math.max(1,TAPS-G.taps)} 下木魚就能顯靈，也可以撥動法輪</small>${LNG==='zh'?'':T_`<small class="src">誦念《心經》漢字原文</small>`}`);$('kn').onclick=()=>{AU.init();knock()};
  G.fresh=true;const pre=live((async()=>{let D=G.next&&deityOf(G.next);G.next=null;if(!D){const west=G.lastW!=='w'&&Math.random()<.13,po=DEITIES.filter(x=>x.id!==G.last&&(x.w==='w')===west),fresh=po.filter(x=>!BOX.met.includes(x.id));D=pick(fresh.length&&Math.random()<.6?fresh:po)}for(let n=0;n<3;n++)try{await need(...deitySheets(D.id),'fx2');load(deitySheets(D.id).at(-1)).catch(()=>{});break}catch(e){await new Promise(r=>setTimeout(r,600))}return D})());
  G.stage='chant';tw(600,k=>V.ho=1-k,eo);if(G.meter<100)await new Promise(r=>G.full=r);G.full=null;
  G.stage='full';setPh('full');hud();AU.good();AU.bell(660,.2,.4);V.om=1.2;V.flash=.4;burst('spark',40,420,{y:-134,c:['#ffe28a','#ffb45c','#fff6d0'],m:1.4,r:12});tw(500,k=>V.ho=k,ei);
  await ask(T_`<h2>法輪圓滿，香火通天</h2><p>按下顯靈，迎接與你有緣的那一位</p><div class="acts">${btn('go',T_('顯靈'))}</div>`);
  sheet(null);G.stage='summon';D0=await pre;G.last=D0.id;G.lastW=D0.w;G.deity=D0;R.deity=D0.id;V.sky=D0.sky;fast(true);
  AU.whoosh(.3);AU.tone(80,1.8,{ty:'sawtooth',v:.1,to:320,atk:.8});tw(1500,k=>{V.dark=k*.62;V.stand=1-k});await tw(1700,k=>{V.om=1.2+k*3;V.wy=-34*k;V.ws=1+k*.16;if(Math.random()<.9){const a=rnd(TAU),r=rnd(260,420);emit('spark',Math.cos(a)*r,-150+Math.sin(a)*r,{vx:-Math.cos(a)*r*1.4,vy:-Math.sin(a)*r*1.4,m:.7,r:rnd(8,16),c:D0.g})}},ei);
  V.flash=LOW?.3:1;V.shake=LOW?0:9;AU.enter(D0.snd);tw(500,k=>{V.ws=1.16+k*1.5;V.wa=1-k},eo).then(()=>V.om=0);
  await new Promise(r=>V.ent={id:D0.id,p:0,r});fast(false);BOX.meet(D0.id);$('meter').style.opacity=0;plates(D0);tw(1200,k=>V.dark=.62-k*.3);AU.bell(587,.14);setPh('talk')}
 else{D0=deityOf(R.deity);G.deity=D0;G.last=D0.id;G.lastW=D0.w;V.sky=D0.sky;V.wa=0;V.om=0;V.dark=.32;sheet(T_`<p>${D0.name}正在過來…</p>`);await sheets(...deitySheets(D0.id));V.ent={id:D0.id,p:1,rv:1,done:G.t-9,r(){}};V.show=true;plates(D0)}
 const faith=FAITH.includes(D0.id),W0=D0.w==='w',kind=faith?'bless':W0?'tarot':'lot';if(kind!=='lot')load(kind).catch(()=>{});
 if(is('talk')){G.stage='talk';await ask(`<p><span class="who">${D0.name}</span><br>${D0.hi}</p><div class="acts">${btn('q',faith?T_('請聽我說說心裡的事'):T_`「${D0.name}，請問我可以問問題嗎？」`)}</div>`);
  if(faith)await candle(D0);else{if(!LS.get('bodhi-cup',0)){sheet(null);await cupHelp(1)}G.fails=R.fails||0;while(!await cups(T_`默念你的名字，誠心請示${D0.name}`,T_`${D0.name}點頭答應了。`,'1'))if(G.fails>=CUPS)return leave(D0)}setPh('topic')}
 if(is('topic')){G.stage='topic';for(;;){R.topic=await ask(T_`<h2>你想問什麼事？</h2><div class="acts tp">${TOPICS.map(t=>btn(t[0],t[1])).join('')}</div>`);
   const old=BOX.items.find(i=>i.topic===R.topic&&sameDay(i.at,Date.now()));if(!old)break;const tn=TOPICS.find(t=>t[0]===R.topic)[1],k=await ask(T_`<p>今天已經問過「${tn}」了，答案是<span class="who">${nameOf(old)}</span>。<br>同一件事一天問一次，心會更定。</p><div class="acts">${btn('o',T_('換一個題目'))}${btn('y',T_('還是想再問'),'alt')}</div>`);if(k==='y')break}
  setPh('draw')}
 G.topic=R.topic;
 if(is('draw')){let it;G.fails=R.fails||0;for(;;){it=await drawOne(kind,D0);if(faith)break;if(await cups(W0?T_('這張牌是要給我的嗎？請擲筊確認'):T_('是這支籤嗎？請擲筊確認'),W0?T_('就是這張牌，為你翻開。'):T_('就是這支籤，為你解籤。'),''))break;if(G.fails>=CUPS)return leave(D0);
   sheet(null);AU.paper();const h=$('held');h.style.transform='translate(-50%,-50%) scale(.1)';h.style.opacity=0;await wait(600);h.hidden=true}
  R.item=it;setPh('read')}
 const it=G.item=R.item;load((isGood(it)?'c_':'b_')+it.who).catch(()=>{});
 /* 告訴頑夜村：今天參拜過了，領參拜獎勵 */
 if(is('read'))try{if(parent!==window)parent.postMessage({pn:'bodhi',topic:it.topic,name:nameOf(it),good:!!isGood(it)},location.origin)}catch(e){}
 if(is('read')){sheet(null);await reveal();setPh('give')}
 if(is('give')){showHeld(it);sheet(null);if(isGood(it))await cats(it);else await birds(it);setPh('bye');$('held').hidden=true;await exchange()}
 // 送神
 AU.bell(523,.16);['pn','pb'].forEach(i=>$(i).classList.remove('on'));$('held').hidden=true;V.hands=null;V.cat=null;
 const nx=await ask(T_`<p><span class="who">${D0.name}</span><br>${pick([T_('記得，你不是一個人。願你今天被溫柔以待。'),T_('好好吃飯，好好睡覺。有空再來找我聊聊。'),T_('把這份安心帶回去，也分一點給身邊的人。')])}</p>${BOX.left().length?T_`<p class="fur">${fuRow(BOX.fu,G.fuAdd||0)}<small>${G.fuAdd?T_`福氣 +${G.fuAdd}，`:''}再 ${FU-BOX.fu} 點換一款高級香</small></p>`:''}<div class="acts">${btn('again',T_('再上一炷香'))}${btn('more',T_('再問一件事'),'alt')}<button class="btn alt" onclick="openBox(G.item&&isGood(G.item)?'paw':'feather')">看收藏庫</button></div>`);
 if(nx==='more')return{ph:'topic',kind:R.kind,deity:R.deity,meter:100};
 G.stage='bye';sheet(null);burst('spark',30,300,{c:[D0.g,'#fff6d0'],m:1.8,r:12});await tw(1300,k=>{V.dfade=1-k;V.dark=.32*(1-k);I.a=1-k})}

/* 五次都沒有聖杯：神明說掰掰，先回去了 */
async function leave(D0){setPh('bye');G.stage='leave';const h=$('held');V.hands=null;V.blocks=null;h.style.opacity=0;AU.soft();
 sheet(T_`<p><span class="who">${D0.name}</span><br>「${pick([T_('今天的緣分還沒到，我先回去囉。改天再聊，掰掰！'),T_('擲了五次都不點頭，就是要你先休息。掰掰，下次見！'),T_('不是不理你，是時候還沒到。好好吃飯，掰掰！')])}」</p>`);AU.bell(523,.16);await wait(2600);
 ['pn','pb'].forEach(i=>$(i).classList.remove('on'));h.hidden=true;AU.whoosh(.25);burst('spark',30,300,{c:[D0.g,'#fff6d0'],m:1.8,r:12});await tw(1700,k=>{V.dfade=1-k;V.dark=.32*(1-k)},io);V.show=false;V.ent=null;
 await ask(T_`<p>${D0.name}回去了。<br>歇一會兒，再點一炷香，看看下一位是誰。</p><div class="acts">${btn('again',T_('再上一炷香'))}<button class="btn alt" onclick="openBox()">看收藏庫</button></div>`);sheet(null);await tw(500,k=>{if(V.inc)V.inc.a=1-k})}

/* 點祈禱蠟燭 */
async function candle(D0){G.stage='candle';V.candle={a:0,fl:0};V.hands=null;tw(600,k=>V.candle.a=k);await ask(T_`<p>點一盞蠟燭，把想說的話放在光裡</p><div class="acts">${btn('t',T_('點亮蠟燭'))}</div>`);sheet(null);fast(true);V.hands='candle';V.ho=0;V.lx=1;V.fl=0;await tw(650,k=>V.lx=1-k,eo);AU.click();await tw(220,k=>V.fl=k);await wait(500);tw(500,k=>V.candle.fl=k);AU.bell(784,.12);burst('spark',14,120,{y:20,c:'#ffd98a',m:1,r:8});await wait(500);V.fl=0;await tw(500,k=>V.lx=Math.max(.001,k),ei);V.hands=null;AU.good();fast(false);await ask(T_`<h2>燭光亮起來了</h2><p>${D0.name}安靜地聽著，祝福卡已經為你備好。</p><div class="acts">${btn('n',T_('繼續'))}</div>`);tw(500,k=>V.candle.a=1-k).then(()=>V.candle=null)}

/* 擲筊：聖杯=一平一凸。完全隨機；連續五次沒有聖杯，神明先回去 */
async function cups(q,ok,why){G.stage='cups';V.blocks=[{flat:true},{flat:false}];V.hands='cups';V.lift=0;V.ho=1;tw(500,k=>V.ho=1-k,eo);
 await ask(T_`<p>${q}</p><small>一平一凸是聖杯，表示同意${G.fails?T_`・還有 ${CUPS-G.fails} 次機會`:''}</small><div class="acts">${btn('t',T_('擲筊'))}</div>`);sheet(null);
 // 兩片各自隨機落平或凸，跟真的一樣：聖杯一半、笑杯與陰杯各四分之一，每次互不影響
 const c1=Math.random()<.5,c2=G.force?(G.force==='n'?c1:!c1):Math.random()<.5,res=c1!==c2?'s':c1?'l':'y';if(G.force!=='n')G.force=0;
 const fl=[c1,c2];
 await tw(260,k=>V.lift=-k*.35);AU.whoosh(.14);tw(200,k=>V.lift=-.35+k*1.35).then(()=>tw(600,k=>{V.ho=k;V.lift=1-k},ei));
 const u=G.u,B=V.blocks;B.forEach((b,i)=>{const s=i?1:-1,n=3+(i?1:0);b.flat=fl[i];b.sx=G.cx+s*70*u;b.ex=G.cx+s*rnd(46,66)*u;b.er=rnd(-.6,.6);b.gy0=rnd(118,140);b.n=n;b.z=0;b.f=0;b.r=0});
 let hit=[0,0];await tw(1250,k=>B.forEach((b,i)=>{const d=clamp(k*1.06-i*.05);let z;if(d<.68){const q0=d/.68;z=Math.sin(q0*Math.PI)*290+(1-q0)*50}else{if(!hit[i]){hit[i]=1;AU.clack();burst('spark',5,90,{x:(b.ex-G.cx)/u,y:b.gy0-6,c:'#ffd8a0',m:.4,r:5})}const q1=(d-.68)/.32;z=Math.abs(Math.sin(q1*Math.PI*2))*38*(1-q1)}b.z=z;b.x=lerp(b.sx,b.ex,Math.min(1,d/.68));const g=Math.min(1,d/.86);b.f=(1-eo(g))*Math.PI*2*b.n;b.r=lerp(0,b.er+Math.PI*2*(i?1:-1),eo(g))}),x=>x);
 await wait(450);const D0=G.deity;
 if(res==='s'){AU.good();burst('star',14,260,{y:110,c:'#ffe28a',m:1.1,r:9});await ask(T_`<h2>聖杯！</h2><p>${ok}</p><div class="acts">${btn('n',T_('繼續'))}</div>`);V.blocks=null;V.hands=null;return true}
 G.fails++;R.fails=G.fails;saveR();AU.soft();if(G.fails>=CUPS){sheet(`<h2>${res==='l'?T_('笑杯'):T_('陰杯')}</h2>`);await wait(1100);V.blocks=null;V.hands=null;return false}
 await ask(`<h2>${res==='l'?T_('笑杯'):T_('陰杯')}</h2><p>${res==='l'?T_`${D0.name}笑了笑，想請你把心裡的話說得更清楚一點。`:T_`${D0.name}說不急，先深呼吸一次，再試試看。`}${CUPS-G.fails===1?T_('<br>最後一次機會囉。'):''}</p><div class="acts">${btn('n',why?T_('再擲一次'):T_('重新抽一次'))}</div>`);V.blocks=null;return false}

/* 神明手上攤開的籤：整個扇面都能滑，放開就選中 */
const FS={lot:{w:31,h:116,rows:[[24,112,62],[20,62,65],[16,12,69]]},card:{w:46,h:75,rows:[[15,152,57],[12,92,60],[9,34,64]]}};
function fanLayout(anim){const S0=FAN.spec=FS[FAN.kind==='lot'?'lot':'card'],u=G.u,py=G.by+fanPivot()*u,s=Math.min((G.hw-8)/208,u*(G.side?1.3:1.16),(py-64)/252),w=S0.w*s,h=S0.h*s;FAN.py=py;FAN.s=s;let k=0;$('fan').style.transformOrigin=`${G.cx}px ${py}px`;
 S0.rows.forEach(([n,r0,sp],row)=>{for(let i=0;i<n;i++){const e=FAN.els[k++],a=-sp+i/(n-1)*sp*2;Object.assign(e.style,{width:w+'px',height:h+'px',left:G.cx-w/2+'px',top:py-h-r0*s+'px',transformOrigin:`50% ${h+r0*s}px`,fontSize:(FAN.kind==='lot'?17:20)*s+'px',transitionDelay:anim?i*(n>12?14:28)+row*110+'ms':'0ms'});e.dataset.a=a;e.style.transform=`rotate(${anim?0:a}deg)`}})}
const newItem=(kind,D0)=>{let ix;if(G.pickN!==undefined){ix=G.pickN;G.pickN=undefined}else if(kind!=='lot'){const N=DECK[kind]().length,sn=BOX.items.filter(i=>i.kind===kind).slice(0,12).map(i=>i.n);do ix=Math.random()*N|0;while(sn.includes(ix))}else{let r=Math.random()*100,g='吉';for(const k in GRADES){r-=GRADES[k].w;if(r<0){g=k;break}}const po=LOTS.map((l,i)=>l[0]===g?i:-1).filter(i=>i>=0),seen=BOX.items.slice(0,12).map(i=>i.kind==='lot'?i.n:-1),fr=po.filter(i=>!seen.includes(i));ix=pick(fr.length?fr:po)}
 const it={id:Date.now().toString(36)+(Math.random()*1e4|0).toString(36),kind,n:ix,deity:D0.id,topic:R.topic,v:Math.random()*8|0,at:Date.now()};
 // 貓與鳥都隨機登場，沒見過的機會高一點
 const pool=isGood(it)?CATS:BIRDS,last=BOX.items[0]&&BOX.items[0].who,nw=pool.filter(x=>!BOX.zoo.includes(x.id));it.who=G.who||pick(nw.length&&Math.random()<.65?nw:pool.filter(x=>x.id!==last)).id;G.who=null;return it};
async function drawOne(kind,D0){const cd=kind!=='lot',T0=kind==='bless'?T_('祝福卡'):cd?T_('塔羅牌'):T_('籤');G.stage='draw';V.hands=null;V.fan=0;V.give=0;sheet(T_`<p><span class="who">${D0.name}</span>正在為你準備${T0}……</p>`);const AR=DARM[D0.id]||STILL[D0.id];await sheets(STILL[D0.id]?'d_'+D0.id:'d_'+D0.id+'_g');await tw(AR?800:400,k=>V.fan=k);
 const f=$('fan'),n=FS[cd?'card':'lot'].rows.reduce((a,r)=>a+r[0],0);FAN.kind=kind;f.className='on';f.style.transition='none';f.innerHTML=Array.from({length:n},(_,i)=>T_`<button class="${kind==='bless'?'bb':cd?'tb':'lb'}" aria-label="第 ${i+1} ${cd?T_('張'):T_('支')}">${cd?'':STICK}</button>`).join('');FAN.els=[...f.children];FAN.on=true;fanLayout(true);
 // 先是一小束捧在胸前，雙手往前一遞，再在你面前攤開
 if(AR){// 籤先出現在神明的掌心,停一下,再飄到玩家手上攤開
  const [px,py]=palmAt(D0.id,1,G.t),ks=DS*G.u,x=px*ks,y=G.by+(py-7)*ks-FAN.py,mini=k=>`translate(${x}px,${y-k}px) scale(${.36+k*.001})`;f.style.transform=`translate(${x}px,${y}px) scale(.02)`;f.getBoundingClientRect();f.style.transition='transform .45s cubic-bezier(.2,1.5,.4,1)';f.style.transform=mini(0);AU.paper();AU.bell(784,.1);burst('spark',16,150,{x:px*DS,y:(py-30)*DS,c:D0.g,m:.9,r:8});await wait(1000);
  V.hands='open';V.ho=1;tw(700,k=>V.ho=1-k,eo);f.style.transition='';f.style.transform='none';AU.whoosh(.2)}
 else{f.style.transform=`translateY(${-206*G.u}px) scale(.3)`;f.getBoundingClientRect();AU.paper();burst('spark',12,160,{y:-90,c:D0.g,m:.9,r:8});await wait(250);f.style.transition='';f.style.transform='none';AU.whoosh(.2)}
 await tw(800,k=>V.give=k,io);V.give=1;AU.paper();FAN.els.forEach(e=>e.style.transform=`rotate(${e.dataset.a}deg)`);
 sheet(T_`<h2>${cd?T_('選一張'):T_('抽一支')}${T0}</h2><p>${D0.name}把${n}${cd?T_('張'):T_('支')}${T0}遞到你面前了<br>按住滑動看看，在有感覺的那${cd?T_('張'):T_('支')}放開</p>`);await wait(500);
 const e=await new Promise(r=>{let cur=null,down=false;const wd=(b,k)=>{const w=FAN.spec.w*FAN.s*k;b.style.width=w+'px';b.style.left=G.cx-w/2+'px'},hi=b=>{if(b===cur)return;if(cur){cur.classList.remove('hi');wd(cur,1);cur.style.transform=`rotate(${cur.dataset.a}deg)`}cur=b;if(b){AU.tone(900,.04,{v:.05});b.classList.add('hi');wd(b,FAN.kind==='lot'?1.5:1.1);b.style.transitionDelay='0ms';b.style.transform=`rotate(${b.dataset.a}deg) translateY(-${30*FAN.s}px)`}};
  // 依離扇心的遠近判斷在哪一圈，再依角度找最近的那支
  const near=ev=>{const s=FAN.s,{h,rows}=FAN.spec,dx=ev.clientX-G.cx,dy=FAN.py-ev.clientY,a=Math.atan2(dx,dy)*180/Math.PI,q=Math.hypot(dx,dy)/s;if(q<14||q>rows[0][1]+h+55)return null;let b=0,k=0;while(k<rows.length-1&&q<=rows[k+1][1]+h){b+=rows[k][0];k++}const[n,,sp]=rows[k];return Math.abs(a)>sp+14?null:FAN.els[b+Math.round(clamp((a+sp)/(2*sp))*(n-1))]};
  f.onpointerdown=ev=>{AU.init();down=true;hi(near(ev));try{f.setPointerCapture(ev.pointerId)}catch(_){}};f.onpointermove=ev=>{if(down||ev.pointerType==='mouse')hi(near(ev))};f.onpointercancel=()=>{down=false;hi(null)};f.onpointerup=ev=>{down=false;const b=near(ev);if(b){hi(b);r(b)}else hi(null)};FAN.els.forEach(b=>{b.onfocus=()=>b.matches(':focus-visible')&&hi(b);b.onclick=ev=>{if(ev.detail===0){hi(b);r(b)}}})});
 f.onpointerdown=f.onpointermove=f.onpointerup=f.onpointercancel=null;f.style.pointerEvents='none';FAN.els.forEach(b=>{b.onclick=b.onfocus=null;b.style.transitionDelay='0ms'});AU.paper();AU.pluck(784,.16);e.style.zIndex=9;e.style.transform=`rotate(${e.dataset.a}deg) translateY(-${58*FAN.s}px)`;await wait(420);if(AR)tw(500,k=>V.ho=k,ei).then(()=>V.hands=null);tw(600,k=>{V.give=1-k;if(AR)V.fan=1-k},io);
 const q=e.getBoundingClientRect();G.item=newItem(kind,D0);const h=showHeld(G.item,1);h.style.transition='none';h.style.left=q.x+q.width/2+'px';h.style.top=q.y+q.height/2+'px';h.style.transform=`translate(-50%,-50%) rotate(${e.dataset.a}deg)`;h.getBoundingClientRect();h.style.transition='';e.style.opacity=0;place();h.style.transform='translate(-50%,-50%)';
 FAN.els.forEach(b=>{if(b!==e){b.style.transform='rotate(0deg)';b.style.opacity=0}});await wait(850);f.innerHTML='';f.className='';f.style.pointerEvents='';FAN.els=[];FAN.on=false;return G.item}
function showHeld(it,back){const h=$('held'),u=G.u,cd=it.kind!=='lot';h.style.cssText='';h.innerHTML=back?`<div class="${it.kind==='bless'?'bb':cd?'tb':'lb'}" style="width:${(cd?66:36)*u}px;height:${(cd?106:126)*u}px;font-size:${20*u}px">${cd?'':STICK}</div>`:slip(it);if(!back)h.firstChild.style.fontSize=6.4*u+'px';h.hidden=false;place();return h}
async function reveal(){const it=G.item,g=isGood(it);V.flash=.5;AU.bell(g?784:523,.2);if(g)AU.good();
 await new Promise(r=>{const go=()=>{const b=modal(`${readH(it)}<div class="foot">${btn('n',g?T_('收下好運'):T_`收下這${it.kind==='lot'?T_('支籤'):T_('張牌')}`)}${btn('s',T_('做成分享圖'),'alt')}</div>`);b.querySelector('[data-k=n]').onclick=()=>{closeM();r()};b.querySelector('[data-k=s]').onclick=()=>shareCard(it,go)};go()})}

/* ── 換香 ── */
async function showInc(win,title,from){await sheets('inc','fea');AU.good();AU.bell(880,.16,.3);await new Promise(r=>{const m=modal(T_`<div class="big inc2"><h2>${title}</h2><canvas></canvas><h2 style="font-size:28px">${win.name}</h2><p>${win.note}</p><p class="kw">下次點香時就能選用・已收集 ${BOX.inc.length}/${PREM.length}</p></div><div class="foot">${btn('k',T_('收下這款香'))}</div>`),k=m.querySelector('canvas');const d=2;k.width=k.height=260*d;const c=k.getContext('2d'),t0=G.t;const lp=()=>{if(!k.isConnected)return;const q=clamp((G.t-t0)/1.5);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,260,260);rays(c,130,130,18,128,G.t*.3,'#fff0b8',q*.9);glow(c,130,130,125,win.glow,.4+.5*q);const f=clamp(1-q*1.7);if(f>0){c.globalAlpha=f;from?at(c,130,130,.2+q*5,1-q*.4,()=>fit(c,from,0,0,120,210)):[0,1,2].forEach(i=>{const a=i*TAU/3+q*7,r=62*(1-q*1.4);at(c,130+Math.cos(a)*r,130+Math.sin(a)*r,0,1,()=>fit(c,'p_coin0',0,0,62,62))});c.globalAlpha=1}const a=back(clamp(q*1.8-.7));if(a>0){c.globalAlpha=Math.min(1,a);at(c,130,132,0,a,()=>fit(c,'i_'+win.id,0,0,190,200));c.globalAlpha=1}requestAnimationFrame(lp)};lp();m.querySelector('[data-k]').onclick=()=>{closeM();r()}})}
// 福氣滿了：三款裡挑一款
async function exchange(){while(BOX.fu>=FU&&BOX.left().length){await sheets('inc');const po=BOX.left(),op=[];while(op.length<3&&po.length)op.push(po.splice(Math.random()*po.length|0,1)[0]);AU.good();
 const id=await new Promise(r=>{const m=modal(T_`<h2>福氣滿了！</h2><p class="sub">${fuRow(FU,FU)}</p><p class="sub">累積的福氣可以換一款高級香，選你喜歡的</p><div class="picks c x3">${op.map(p=>`<button data-k="${p.id}"><canvas></canvas><b>${p.name}</b><span>${p.note}</span></button>`).join('')}</div>`);m.querySelectorAll('canvas').forEach((k,i)=>{k.style.objectFit='contain';mini(k,c=>{glow(c,70,65,62,op[i].glow,.6);incPic(c,op[i].id,70,65,120,120)},140,130)});m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{AU.pluck(784,.16);closeM();r(b.dataset.k)})});
 BOX.unlock(id);BOX.addFu(-FU);G.fuAdd=0;await showInc(PREM.find(p=>p.id===id),T_('福氣換來了高級香'))}}

/* ── 凶：鳥兒突襲，叼走壞籤，留下羽毛 ── */
async function birds(it){const id=it.who,B=BIRDS.find(x=>x.id===id),T0=cardW(it),u=G.u;await sheets('b_'+id,'fea');G.stage='bird';G.low=1;place();V.hands='open';tw(500,k=>V.ho=1-k,eo);
 sheet(T_`<p>你把${T0}握在手心，心裡有點沉……</p>`);await wait(1700);
 const s=.98,R1=Math.random()<.5?1:-1,h=BH[id],bx=(h[0]+h[2])*BK*s,by=-(h[1]-BY[id]-.42)*BK*s,tx=()=>G.cx-R1*bx*u,ty=()=>HY()-by*u,b=V.bird={id,x:-999,y:0,s:1.2,fly:1,dir:R1,r:0};
 const x0=R1>0?-190*u:G.SW+190*u,y0=G.gy-330*u;sheet(T_`<h2>咦？有什麼飛過來了……</h2>`);AU.flap();AU.bird(id);
 await tw(1050,k=>{const q=k*k*(1.6-.6*k);b.x=lerp(x0,tx(),q);b.y=lerp(y0,ty(),Math.sin(q*Math.PI/2))+Math.sin(k*Math.PI)*46*u;b.r=R1*.34*(1-q);b.s=lerp(1.25,s,q)},x=>x);
 // 一口叼走
 $('held').hidden=true;b.carry=1;V.flash=LOW?.1:.32;V.shake=LOW?0:7;AU.paper();AU.noise(.16,1500,{v:.35});AU.bird(id);burst('spark',16,260,{y:(HY()-G.by)/u,c:'#fff3c4',m:.8,r:9});
 const F=V.feather={id,x:tx(),y:ty()-20*u,r:0},fx=F.x,fy=F.y;sheet(T_`<p><span class="who">${B.name}</span>把${T0}叼走了！<br>「${B.take}」</p>`);
 const bx0=b.x,by0_=b.y,x1=G.cx+R1*Math.min(G.hw*.7,240*u);
 tw(2500,k=>{F.x=lerp(fx,G.cx,k)+Math.sin(k*9)*36*u*(1-k);F.y=lerp(fy,HY()+34*u,k)-Math.sin(k*Math.PI)*96*u;F.r=Math.sin(k*8)*.7*(1-k)+.18*k},x=>x);
 await tw(900,k=>{b.x=lerp(bx0,bx0+R1*120*u,k);b.y=by0_-k*130*u;b.r=-R1*.3*k},eo);fast(true);AU.flap();const xa=b.x,ya=b.y;
 await tw(2300,k=>{b.x=lerp(xa,x1,k)+Math.sin(k*Math.PI)*R1*30*u;b.y=lerp(ya,64,k);b.s=lerp(s,.14,k);b.r=-R1*.3;if(Math.random()<.5)emit('spark',(b.x-G.cx)/u,(b.y-G.by)/u+20*b.s,{vy:20,m:1.2,r:9*b.s+3,c:'#ffe9a0'})},io);V.bird=null;V.flash=.3;burst('star',18,200,{x:(x1-G.cx)/u,y:(64-G.by)/u,c:'#fff6d0',m:1.3,r:7});AU.bell(988,.16);
 const nw=BOX.add({...it,type:'feather'}),left=BOX.left(),win=nw&&left.length&&(!BOX.inc.length||(G.win??Math.random()<.7))?pick(left):null;if(nw&&!win)G.fuAdd=BOX.addFu(1);if(win){BOX.unlock(win.id);load('inc').catch(()=>{})}await wait(500);fast(false);sheet(null);
 await new Promise(r=>{const m=modal(T_`<div class="big"><h2>逢凶化吉</h2><canvas></canvas><h2 style="font-size:26px">${B.feather}</h2><p>${B.name}留給你的信物，帶著${B.power}</p></div><div class="foot">${btn('k',win?T_('咦，羽毛在發光？'):T_('收進收藏庫'))}</div>`);mini(m.querySelector('canvas'),c=>{glow(c,110,130,108,'#ffd98a',.7);at(c,110,130,.2,1,()=>fit(c,'f_'+id,0,0,130,232))},220,260);m.querySelector('[data-k]').onclick=()=>{closeM();r()}});
 if(win)await showInc(win,T_('羽毛化成了高級香'),'f_'+id);
 V.feather=null;G.low=0;tw(400,k=>V.ho=k);AU.good()}

/* ── 吉：貓咪默默走來，把籤給牠，再蓋章 ── */
async function cats(it){const T0=cardW(it),id=it.who,C=CATS.find(x=>x.id===id),big=!!C.big,u=G.u;await sheets('c_'+id);it.stamps=[];
 G.stage='cat';const sd=Math.random()<.5?1:-1;V.sd=sd;V.hands='give';G.low=1;V.ho=1;tw(700,k=>V.ho=1-k,eo);place();const s=big?1.02:.9,K0=V.cat={id,x:0,y:0,s,dir:-sd,ph:0,mode:'walk'},x0=G.cx+sd*(G.hw+90*u),xe=()=>G.cx+sd*Math.min(110*u,G.hw-56*u),yy=()=>G.gy+138*u;sheet(`<p>${pick([T_('有輕輕的腳步聲靠近……'),T_('咦，是誰默默走過來了？'),T_('草叢動了一下……')])}</p>`);
 fast(true);await wait(700);let st=0;await tw(2600,k=>{K0.x=lerp(x0,xe(),k);K0.y=yy();K0.ph=Math.abs(K0.x-x0)/u/(15*s);const n=K0.ph/Math.PI|0;if(n!==st){st=n;AU.noise(.04,big?260:520,{v:big?.12:.05})}},k=>1-(1-k)**1.6);K0.mode='sit';fast(false);AU.meow(big);
 await Promise.race([ask(T_`<p><span class="who">${C.name}</span>坐下來，看著你手上的${T0}<br>「${C.line}」</p><div class="acts">${btn('g',T_`把${T0}給牠`)}</div>`),new Promise(r=>V.tap=r)]);V.tap=null;
 const h=$('held');AU.paper();h.style.left=K0.x-sd*14*u+'px';h.style.top=K0.y-70*s*u+'px';h.style.transform='translate(-50%,-50%) scale(.42) rotate(8deg)';await wait(820);h.hidden=true;K0.carry=1;K0.happy=1;tw(600,k=>V.ho=k,ei).then(()=>{V.hands=null;G.low=0});AU.meow(big);burst('flower',10,170,{x:(K0.x-G.cx)/u,y:60,c:['#ffb8c8','#ffe28a'],m:1.2,g:120});sheet(T_`<p><span class="who">${C.name}</span>叼住${T0}，瞇起眼睛笑了</p>`);await wait(1200);sheet(null);
 await new Promise(r=>{const b=modal(T_`<h2>${C.name}來蓋章了</h2><p class="sub" id="hint" aria-live="polite">牠帶著${T0}走過來，要幫你蓋上好運</p><div id="mat"><div id="slip">${slip(it)}</div><canvas id="walk"></canvas></div><div class="foot"><button class="btn" id="done" disabled>收進收藏庫</button></div>`);
  const mat=b.querySelector('#mat'),sl=b.querySelector('#slip'),cvs=b.querySelector('#walk'),hint=b.querySelector('#hint'),dn=b.querySelector('#done'),W=mat.clientWidth,H=mat.clientHeight,d=Math.min(devicePixelRatio||1,2),c=cvs.getContext('2d'),FX=[];cvs.width=W*d;cvs.height=H*d;
  const s0=(big?1.06:.92)*Math.min(1,W/330,H/300),K={x:-90,y:H*.8,dir:1,mode:'walk',ph:0,press:0,lift:0,happy:0,look:0,rs:1,t0:0,pose:'sit'};let on=true;
  const sc=y=>s0*(.8+.24*y/H);
  const loop=()=>{if(!on||!cvs.isConnected)return;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';K.happy=Math.max(0,K.happy-.008);
   FX.forEach(f=>{f.l+=.03;const k=f.l;if(k>=1)return;E(c,f.x,f.y,10+k*42,(10+k*42)*.62,null,hexA('#ffd65c',(1-k)*.9),3*(1-k)+.5);for(let i=0;i<8;i++){const a=i/8*TAU+.3,q=16+eo(k)*48;c.globalAlpha=1-k;at(c,f.x+Math.cos(a)*q,f.y+Math.sin(a)*q*.7-k*14,k*2+i,.55,()=>i%2?spark4(c,0,0,9,'#fff2b0'):pads(c,0,0,.36,C.paw));c.globalAlpha=1}});
   const s=sc(K.y);if(K.mode==='out');else if(K.mode==='sit')at(c,K.x,K.y,0,[K.rs*K.dir,K.rs],()=>drawCat(c,id,G.t-K.t0,{pose:K.pose,happy:K.happy>.05,tilt:Math.sin(G.t*1.6)*.03}));else at(c,K.x,K.y,0,[s*K.dir,s],()=>drawCatWalk(c,id,K.ph,G.t,{press:K.press,lift:K.lift,still:K.mode==='press',happy:K.happy>.05,look:K.look}));requestAnimationFrame(loop)};loop();
  const go=(x,y)=>{const x0=K.x,y0=K.y,ds=Math.hypot(x-x0,(y-y0)*1.3);if(ds<3)return Promise.resolve();K.mode='walk';if(Math.abs(x-x0)>6)K.dir=x>x0?1:-1;const p0=K.ph;let st=0;return tw(Math.max(260,ds/(big?.2:.175)),k=>{K.x=lerp(x0,x,k);K.y=lerp(y0,y,k);K.ph=p0+ds*k/(15*s0);const n=Math.floor(K.ph/Math.PI);if(n!==st){st=n;AU.noise(.04,big?260:520,{v:big?.12:.05})}},k=>k<.5?2*k*k:1-((-2*k+2)**2)/2)};
  // 以籤面百分比換算出透視後的畫面位置
  const proj=(px,py)=>{const i=document.createElement('i');i.style.cssText=`position:absolute;left:${px}%;top:${py}%;width:1px;height:1px`;sl.firstElementChild.append(i);const e=i.getBoundingClientRect(),a=mat.getBoundingClientRect();i.remove();return[e.left-a.left,e.top-a.top]};
  const hit=async(px,py)=>{if(!on)return;const[tx,ty]=proj(px,py);K.happy=0;const s=sc(ty),dir=tx>=W/2?1:-1;await go(tx-dir*51*s,ty);if(!on)return;K.dir=dir;K.mode='press';K.look=1;await tw(300,k=>{K.press=k;K.lift=k},eo);await wait(120);await tw(130,k=>K.lift=1-k,ei);if(!on)return;
   AU.tone(big?95:150,.2,{v:.5,to:big?48:70});AU.noise(.07,900,{v:.22});FX.push({x:tx,y:ty,l:0});if(big)cvs.animate&&!LOW&&mat.animate([{transform:'translateY(3px)'},{transform:'none'}],{duration:160});mark(px,py,dir);sl.innerHTML=slip(it,it.stamps.length-1);await wait(420);await tw(260,k=>K.lift=Math.sin(k*Math.PI)*.7);K.press=0;K.look=0;K.happy=1;
   AU.meow(big);dn.disabled=false;return dir};
  // 腳印數跟著福氣走：末吉一個、吉與中吉兩個、大吉三個。貓咪收到就直接走上去蓋，不用玩家點
  const N=clamp(fuOf(it)||1,1,3),J=()=>Math.round(rnd(-6,6)),spots=[[27+J(),32+J()],[73+J(),54+J()],[31+J(),80+J()]].slice(N===1?1:0).slice(0,N);
  function mark(x,y,dir){it.stamps.push({x,y,r:Math.round(rnd(-20,20)+dir*14)})}
  (async()=>{await wait(250);AU.meow(big);let dir=1;for(const p of spots){dir=await hit(...p);if(!on)return;await wait(180)}
   hint.textContent=N===3?T_('三掌齊下，好運滿滿！'):N===2?T_('兩個腳印，好運成雙！'):T_('蓋好了，好運收下囉！');
   // 蓋完後隨機擺一個姿勢；依實際寬度算好位置，整隻都留在畫面內
   const last=LS.get('bodhi-pose',''),pose=G.pose||pick(['sit','raise','back','loaf','side','roll','leave'].filter(p=>p!==last));G.pose=null;LS.set('bodhi-pose',pose);
   hint.textContent+='\n'+({sit:T_('牠端端正正地坐好'),raise:T_('牠舉起手跟你打招呼'),back:T_('牠轉過身去，假裝不在意'),loaf:T_('牠趴下來打瞌睡了'),side:T_('牠躺下來撒嬌'),roll:T_('牠開心得打起滾來'),leave:T_('牠揮揮尾巴，先走一步')})[pose];
   if(pose==='leave'){const r=K.x<W/2?-1:1;await go(r<0?-120*s0:W+120*s0,Math.min(H-14,K.y+30));if(on)K.mode='out';G.speed=1;return}
   const [l,r,bt]=catSpan(id,pose),wide=l+r>170,rs=Math.min(s0*(wide?.88:1.04),(W-14)/(l+r)),side=K.x<W/2?-1:1,fl=side<0?1:-1,L0=fl>0?l:r,R0=fl>0?r:l,sw=sl.getBoundingClientRect().width,x=clamp(W/2+side*(sw/2+(side<0?R0:L0)*rs*.45),L0*rs+7,W-R0*rs-7),y=H-5-bt*rs;
   await go(x,y);if(!on)return;K.rs=rs;K.dir=fl;K.pose=pose;K.t0=G.t;K.mode='sit';K.happy=1.2;AU.meow(big);G.speed=1})();
  mat.onclick=()=>{G.speed=3};
  dn.onclick=()=>{on=false;G.speed=1;while(it.stamps.length<N)mark(...spots[it.stamps.length],1);closeM();r()}});
 V.cat=null;if(BOX.add({...it,type:'paw'}))G.fuAdd=BOX.addFu(fuOf(it));AU.good();burst('flower',20,300,{y:-60,c:['#ffb8c8','#fff','#ffe28a'],m:2,g:160})}

/* ── 啟動 ── */
BOX.load();let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>G.bg&&layout(),120)});setInterval(()=>{if(['pick','chant','draw','talk','topic','title'].includes(G.stage)&&!document.hidden)AU.pluck(pick([196,220,262,294,330,392,440]),.045)},2600);
if(LS.get('bodhi-mute',0))setMute(true);
// 切到背景：存檔並安靜下來
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveR();if(AU.ctx)AU.ctx.suspend()}else if(AU.ctx)AU.ctx.resume()});addEventListener('pagehide',()=>saveR());
BOX.cloud();
if(HOT&&HOT.snapshot)HOT.snapshot(()=>({run:snap()}));
// 先載入場景圖集並顯示進度,再開始
(async()=>{const el=$('boot'),L0=['env','props','fx','wheel'];let n=0;const up=()=>{el.querySelector('i').style.width=n/L0.length*100+'%'};
 try{await Promise.all(L0.map(k=>load(k).catch(()=>new Promise(r=>setTimeout(r,900)).then(()=>load(k))).then(()=>{n++;up()})));if(document.fonts)await Promise.race([document.fonts.load('700 24px "LXGW WenKai TC"','菩提籤'),new Promise(r=>setTimeout(r,1500))]).catch(()=>{})}
 catch(e){el.querySelector('p').textContent=T_('圖片載入失敗，請重新整理頁面再試一次');return}
 await langInit();layout();requestAnimationFrame(frame);el.classList.add('off');setTimeout(()=>el.remove(),700);
 if(HOT&&HOT.ready)HOT.ready(start);else start((HOT&&HOT.data)||{})})();
