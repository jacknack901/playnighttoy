'use strict';
// 繪圖：所有造型皆以 Canvas 向量繪製
const TAU=Math.PI*2, OL='#4a1d1a';
const _p=new Map(), P=d=>{let p=_p.get(d);if(!p)_p.set(d,p=new Path2D(d));return p};
const S=(c,d,f,s,w=2.2)=>{const p=typeof d==='string'?P(d):d;if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}};
const E=(c,x,y,rx,ry,f,s,w=2.2,r=0)=>{c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),r,0,TAU);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
const L=(c,pts,s,w)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);if(pts.length===2)c.lineTo(pts[1][0],pts[1][1]);else{for(let i=1;i<pts.length-1;i++){const m=i===pts.length-2?pts[i+1]:[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];c.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1])}}c.strokeStyle=s;c.lineWidth=w;c.stroke()};
const at=(c,x,y,r,s,fn)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(Array.isArray(s))c.scale(s[0],s[1]);else if(s!==1)c.scale(s,s);fn(c);c.restore()};
const LG=(c,x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((k,i)=>g.addColorStop(i/(st.length-1),k));return g};
const RG=(c,x,y,r,...st)=>{const g=c.createRadialGradient(x,y,0,x,y,r);st.forEach((k,i)=>g.addColorStop(i/(st.length-1),k));return g};
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mkCanvas=(w,h)=>{const k=document.createElement('canvas');k.width=Math.max(1,Math.round(w));k.height=Math.max(1,Math.round(h));return k};
// 預先畫好的柔光貼圖，避免每幀做模糊
const _g={};
const glow=(c,x,y,r,col,a=1)=>{if(a<=0||r<=0)return;let k=_g[col];if(!k){k=_g[col]=mkCanvas(128,128);const q=k.getContext('2d');q.fillStyle=(()=>{const g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,hexA(col,1));g.addColorStop(.25,hexA(col,.55));g.addColorStop(.6,hexA(col,.14));g.addColorStop(1,hexA(col,0));return g})();q.fillRect(0,0,128,128)}const o=c.globalAlpha;c.globalAlpha=o*Math.min(1,a);c.drawImage(k,x-r,y-r,r*2,r*2);c.globalAlpha=o};
const rays=(c,x,y,n,r,rot,col,a,w=.35)=>{if(a<=0)return;c.save();c.globalAlpha*=Math.min(1,a);c.fillStyle=RG(c,x,y,r,hexA(col,.85),hexA(col,.3),hexA(col,0));c.beginPath();for(let i=0;i<n;i++){const t=rot+i/n*TAU,h=TAU/n*w*(i%2?.6:1);c.moveTo(x,y);c.lineTo(x+Math.cos(t-h/2)*r,y+Math.sin(t-h/2)*r);c.lineTo(x+Math.cos(t+h/2)*r,y+Math.sin(t+h/2)*r)}c.fill();c.restore()};

const rgbOf=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>{const p=rgbOf(a),q=rgbOf(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lt=(h,t)=>mix(h,'#fffaf0',t), dk=(h,t)=>mix(h,'#2a0c1c',t);
const AU1='#fff3b8',AU2='#f3c04e',AU3='#b8731c',AUL='#8a4e14';
const gold=(c,x0,y0,x1,y1)=>LG(c,x0,y0,x1,y1,AU1,AU2,'#e09a2c',AU1,AU3);
const gem=(c,x,y,r,f)=>{E(c,x,y,r*1.45,r*1.45,gold(c,x-r,y-r,x+r,y+r),AUL,.7);E(c,x,y,r,r,RG(c,x-r*.3,y-r*.4,r*1.4,lt(f,.6),f,dk(f,.35)));E(c,x-r*.35,y-r*.4,r*.28,r*.22,'#fff')};
const pearl=(c,x,y,r=1.7)=>{E(c,x,y,r,r,'#fff6e2','rgba(150,100,60,.6)',.45);E(c,x-r*.3,y-r*.3,r*.35,r*.35,'#fff')};
const spark4=(c,x,y,r,f,o)=>{c.beginPath();for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,k=i%2?r*.3:r;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}c.closePath();if(f){c.fillStyle=f;c.fill()}if(o){c.strokeStyle=o;c.lineWidth=.6;c.stroke()}};
function silk(c,fn,n,w,f1,f2,t,tw=3.2,a=1){let p=fn(0),L0=null;c.save();c.globalAlpha*=a;const q=[];for(let i=0;i<=n;i++)q.push(fn(i/n));
 for(let i=0;i<=n;i++){const u=i/n,A=q[Math.max(0,i-1)],B=q[Math.min(n,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,ph=Math.cos(u*tw*Math.PI+t*.9),hw=w*(.18+.82*Math.abs(ph))*Math.min(1,u*7+.15,(1-u)*5+.05),nx=-dy/l*hw,ny=dx/l*hw,cur=[q[i][0]+nx,q[i][1]+ny,q[i][0]-nx,q[i][1]-ny,ph];
  if(L0){c.beginPath();c.moveTo(L0[0],L0[1]);c.lineTo(cur[0],cur[1]);c.lineTo(cur[2],cur[3]);c.lineTo(L0[2],L0[3]);c.closePath();const f=ph>0?mix(f1,'#ffffff',Math.max(0,.45-Math.abs(ph)*.6)):mix(f2,f1,.25*(1-Math.abs(ph)));c.fillStyle=f;c.fill();c.strokeStyle=f;c.lineWidth=.7;c.stroke()}L0=cur}
 for(const s of[0,2]){c.beginPath();for(let i=0;i<=n;i++){const u=i/n,A=q[Math.max(0,i-1)],B=q[Math.min(n,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,ph=Math.cos(u*tw*Math.PI+t*.9),hw=w*(.18+.82*Math.abs(ph))*Math.min(1,u*7+.15,(1-u)*5+.05)*(s?-1:1);const x=q[i][0]-dy/l*hw,y=q[i][1]+dx/l*hw;i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=hexA(dk(f2,.25),.55);c.lineWidth=.8;c.stroke()}c.restore()}

function pads(c,x,y,s,f){at(c,x,y,0,s,()=>{S(c,'M0 -2C14 -2 24 10 20 20C16 28 8 23 0 23C-8 23 -16 28 -20 20C-24 10 -14 -2 0 -2Z',f);[[-24,-7,-.4],[-9,-20,-.12],[9,-20,.12],[24,-7,.4]].forEach(([a,b,r])=>E(c,a,b,7,9.5,f,null,0,r))})}
const pawSVG=(f,o='')=>`<svg viewBox="-34 -34 68 68" ${o} aria-hidden="true"><g fill="${f}"><path d="M0-2C14-2 24 10 20 20C16 28 8 23 0 23C-8 23-16 28-20 20C-24 10-14-2 0-2Z"/><ellipse cx="-24" cy="-7" rx="7" ry="9.5" transform="rotate(-20 -24 -7)"/><ellipse cx="-9" cy="-20" rx="7" ry="9.5"/><ellipse cx="9" cy="-20" rx="7" ry="9.5"/><ellipse cx="24" cy="-7" rx="7" ry="9.5" transform="rotate(20 24 -7)"/></g></svg>`;


/* ── 3D 圖像:分頁圖集與延遲載入 ── */
const SH={},PEND={},MISS=new Set();
const load=n=>PEND[n]||(PEND[n]=new Promise((r,x)=>{const i=new Image();i.onload=()=>{SH[n]=i;r(i)};i.onerror=()=>{delete PEND[n];x(new Error('圖片載入失敗：'+n))};i.src='a/'+n+'.webp?v=2'}));
const need=(...n)=>Promise.all(n.map(k=>load(k)));
// k=每單位模型的大小。原點對應模型 (0,0);clip=[y0,y1] 只畫模型高度範圍
function spr(c,n,k=1,o){const s=SPR[n];if(!s)return false;const im=SH[s.s];if(!im){MISS.add(s.s);load(s.s).catch(()=>{});return false}const q=k/s.p;let y=s.y,h=s.h,oy=s.oy;if(o&&o.top!==undefined){const cut=Math.max(0,Math.min(h-2,s.oy-o.top*s.p));y+=cut;h-=cut;oy-=cut}c.drawImage(im,s.x,y,s.w,h,-s.ox*q,-oy*q,s.w*q,h*q);return true}
const LF={'#66ac5e':'lf_g','#2f8a5c':'lf_d','#7ab862':'lf_g','#8aba6a':'lf_g'};
/* 沿用舊介面名稱,內容改為 3D 圖像 */
const drawIngot=c=>spr(c,'p_ingot',15);
const star=(c,x,y,r)=>at(c,x,y,0,1,()=>spr(c,'p_star',r*1.05));
const flower=(c,f)=>spr(c,/^#ff[c-f]|^#fff/i.test(f)&&f!=='#ffc0d4'&&f!=='#ffc6d8'?'p_flower':'p_flowerp',16);
const puff=(c,f)=>at(c,0,16,0,1,()=>spr(c,f==='#5a5e8e'?'cloudd':'cloud',25));
const lotusPetal=(c,a,b)=>at(c,0,-25,0,1,()=>spr(c,/^#(5a|8a|bd)/.test(b)?'p_petalg':'p_petalb',13.4));
const swordUp=c=>spr(c,'fx_sword',17);
const lantern=(c,x,y,s,sw)=>at(c,x,y-52*s,sw,s,()=>at(c,0,52,0,1,()=>{glow(c,0,0,70,'#ff9a3c',.5);spr(c,'lantern',17)}));
const drawFish=(c,sq)=>at(c,0,42,0,[1+sq*.05,1-sq*.07],()=>{E(c,0,2,70,11,'rgba(60,20,20,.3)');spr(c,'fish',18.5)});
const drawFlame=(c,fl,t)=>{if(fl<=0)return;const h=36*fl*(1+.12*Math.sin(t*23)+.06*Math.sin(t*41)),x=Math.sin(t*13)*2.4;glow(c,0,-h*.5,84*fl,'#ff9a3c',.9);S(c,new Path2D(`M-8 0C-14 ${-h*.3} ${-4+x} ${-h*.6} ${x} ${-h}C${6+x} ${-h*.6} 13 ${-h*.3} 8 0Z`),LG(c,0,-h,0,0,'#ffd24a','#ff8a1e','#ff6a1e'));S(c,new Path2D(`M-5 0C-8 ${-h*.2} ${-2+x} ${-h*.4} ${x} ${-h*.65}C${3+x} ${-h*.4} 8 ${-h*.2} 5 0Z`),'#fff2a8');E(c,0,-2,4,4.6,'#7ac4ff')};
const drawBlock=(c,flat,f=0)=>spr(c,'jiao'+((Math.round(f/TAU*16)+(flat?0:8))%16+16)%16,24);
const INCK=17;
// 把一張圖等比放進方框
const fit=(c,n,x,y,w,h)=>{const s=SPR[n];if(!s)return;const k=Math.min(w/s.w,h/s.h);at(c,x-(s.w/2-s.ox)*k,y-(s.h/2-s.oy)*k,0,1,()=>spr(c,n,k*s.p))};
function drawIncense(c,id,b,lit,t){let tip,k=INCK;const em=(x,y,r=3.4)=>{if(!lit)return;glow(c,x,y,r*6.5,'#ff7a2a',.8+.2*Math.sin(t*9));E(c,x,y,r,r*.8,'#ff5a1e');E(c,x,y-.6,r*.55,r*.42,'#ffe9a0')};
 if(id==='three'){const h=7.6-b*4.4;spr(c,'i_three',k,{top:h+.12});[[-.28,-5],[0,0],[.28,5]].forEach(([x,a])=>em((x+Math.sin(a/57.3)*h)*k,-h*k,2.8));tip=[0,-h*k]}
 else if(id==='tibet'){const h=6.75-b*3.4;spr(c,'i_tibet',k,{top:h+.1});[-.45,.05,.45].forEach(x=>em(x*k,-h*k,5));tip=[0,-h*k]}
 else if(id==='cone'){k=23;const h=3.15-b*1.9;spr(c,'i_cone',k,{top:h});em(0,-h*k,3.4+b*5);tip=[0,-h*k]}
 else if(id==='dragon'){spr(c,'i_dragon',k);em(-4,-7.72*k,4.4);em(4,-7.72*k,3.8);tip=[0,-7.8*k]}
 else if(id==='lotus'){k=23;spr(c,'i_lotus',k);em(0,-3.02*k,3.6);tip=[0,-3.1*k]}
 else if(TIPS[id.slice(1)]){k=17.5;const T=TIPS[id.slice(1)];spr(c,'i_'+id,k);em(T[0]*k,-T[1]*k,4);tip=[T[0]*k,-(T[1]+.1)*k]}
 else{k=20;const j=Math.min(5,Math.round(b*5)),bu=j*.15,N=Math.floor(92*(1-bu)+1e-6)-1,u=N/92,a=u*TAU*4.2,r=.35+u*2.35,y=2.1+(1-u)*1.75*(1-bu*.6),x=Math.cos(a)*r*k,yy=-(y*.94-Math.sin(a)*r*.342)*k;spr(c,'i_coil'+j,k);em(x,yy,4);tip=[x,yy]}
 return tip}
/* 手 */
const mir=(c,fn)=>{c.save();c.scale(-1,1);fn(c);c.restore()};
const palmL=c=>spr(c,'uhL',1),palmR=c=>spr(c,'uhR',1);
/* 神明 */
const DK=23.5;
// 新版神明(使用者繪製):平時用原圖;遞籤時換成移開一隻手的身體,再疊上掌心朝上的手臂,繞肩膀伸出
const armAt=(id,k,t)=>{const A=DARM[id],g=A[0]<0?-1:1,e=1-(1-k)*(1-k);return{x:A[0],y:A[1],r:g*(1-e)*.55+Math.sin((t||0)*1.7)*.018*k,s:.7+.3*e}};
const palmAt=(id,k,t)=>{if(STILL[id])return[0,-38];const A=DARM[id],q=armAt(id,k,t),dx=(A[2]-A[0])*q.s,dy=(A[3]-A[1])*q.s,c=Math.cos(q.r),n=Math.sin(q.r);return[A[0]+dx*c-dy*n,A[1]+dx*n+dy*c+28]};
// 耶穌與聖母維持原姿勢,不伸手;卡片從胸前的光裡出現
const STILL={jesus:1,mary:1};
const drawDeity=(c,id,t,o={})=>{const br=Math.sin((t||0)*1.5),N=DARM[id],k=clamp(o.fan||0);at(c,0,28,0,[1-br*.004,1+br*.007],()=>{
 if(STILL[id])return spr(c,'d_'+id,DK);
 if(!N)return spr(c,(o.give||0)>.3?`d_${id}_g`:(o.fan||0)>.5?`d_${id}_f`:'d_'+id,DK);
 if(k<=0||!SH['d_'+id+'_g'])return spr(c,'d_'+id,DK);
 spr(c,`d_${id}_b`,DK);const a0=c.globalAlpha;if(k<.45){c.globalAlpha=a0*(1-k/.45);spr(c,'d_'+id,DK)}
 const q=armAt(id,k,t);c.globalAlpha=a0*clamp((k-.12)/.3);c.save();c.translate(q.x,q.y);c.rotate(q.r);c.scale(q.s,q.s);c.translate(-q.x,-q.y);spr(c,`d_${id}_a`,DK);c.restore();c.globalAlpha=a0})};
// 神明需要的圖檔
const deitySheets=id=>STILL[id]?id==='jesus'?['d_jesus','b_dove']:['d_'+id]:DARM[id]?['d_'+id,'d_'+id+'_g']:['d_'+id,'d_'+id+'_f'];
const fanPivot=()=>108;
/* 鳥:原點=身體中心 */
const BK=27,BY={goose:2.14,pigeon:1.89,egret:2.9,nightjar:1.64,shoebill:2.99,eagle:1.89},BH={goose:[1.7,6.15,1.5],pigeon:[1.7,4.25,1.1],egret:[1.7,6.45,1.9],nightjar:[1.7,3.65,1.2],shoebill:[1.45,5.55,1.9],eagle:[1.6,4.65,1.2]},BD={};
Object.assign(BY,META.by);Object.assign(BH,META.bh);const TIPS=META.tips;
for(const k in BY)BD[k]={ll:0,body:[40,BY[k]*BK],neck:[[(BH[k][0]+BH[k][2]-1)*BK,-(BH[k][1]-BY[k])*BK]]};
function drawBird(c,id,o={}){const t=o.t||0,k=id==='pigeonW'?'pigeon':id,i=o.fly?1+((Math.floor(t*1.55*8)%8)+8)%8:0;at(c,0,BY[k]*BK,0,1,()=>{if(!o.fly)E(c,4,2,46,7,'rgba(50,16,16,.28)');spr(c,(id==='pigeonW'?'w_':'b_'+k+'_')+i,BK);if(o.carry){const h=BH[k],x=(h[0]+h[2])*BK,y=-(h[1]-(o.fly?.42:.1))*BK;at(c,x-11,y,.2+Math.sin(t*4)*.12,.42,()=>o.carry(c))}})}
const drawFeather=(c,id)=>at(c,0,6,0,1,()=>spr(c,'f_'+id,22));
/* 貓:原點=腳底 */
const CK=27;
// 姿勢對應的圖：正坐、舉手、背對、趴著、側躺、打滾
const POSE={sit:[0,1,2],raise:[14,15],back:[16,17],loaf:[18,19],side:[20],roll:[20,21,22]};
const drawCat=(c,id,t=0,o={})=>{const p=o.pose||'sit',P0=POSE[p],w=p==='sit'||p==='raise'?56:p==='roll'||p==='side'?92:66;let n=P0[0],r=(o.tilt||0)*.6,x=0,y=0,sq=1+Math.sin(t*2)*.008;
 if(p==='sit')n=o.happy?1:(t%4.2)>4.02?2:0;else if(p==='raise'){n=P0[(t*2.6|0)%2];r=Math.sin(t*2.6)*.02}else if(p==='back'){n=P0[(t*.8|0)%2]}else if(p==='loaf'){n=(t%5)<1.6?18:19;sq=1+Math.sin(t*1.5)*.018}else if(p==='side')sq=1+Math.sin(t*1.6)*.016;
 else{const k=t%5.2;if(k<.9||k>4.6)n=20;else{const a=Math.sin((k-.9)*4.2);n=a>0?22:21;r=a*.1;x=a*9;y=-Math.abs(Math.cos((k-.9)*4.2))*3}}
 E(c,x+(p==='sit'||p==='raise'?0:4),2,w,p==='roll'||p==='side'?10:8,'rgba(40,14,12,.26)');at(c,x,y,r,[1,sq],()=>spr(c,`c_${id}_${n}`,CK))};
// 某姿勢左右各佔多寬，用來保證不超出畫面
const catSpan=(id,p='sit')=>{let l=60,r=60,b=4;(POSE[p]||[]).forEach(n=>{const s=SPR[`c_${id}_${n}`];if(s){l=Math.max(l,s.ox/s.p*CK);r=Math.max(r,(s.w-s.ox)/s.p*CK);b=Math.max(b,(s.h-s.oy)/s.p*CK)}});const m=p==='roll'?12:2;return[l+m,r+m,b+(p==='roll'?9:1)]};
const drawCatWalk=(c,id,ph,t,o={})=>{E(c,0,2,60,8,'rgba(40,14,12,.28)');const n=o.still?11+(o.lift>.75?2:o.lift>.25?1:0):3+((Math.round(ph/TAU*8)%8)+8)%8;spr(c,`c_${id}_${n}`,CK)};
/* 塔羅牌面 */
const TBG=['#8fd0e8,#d8f0e4','#f6a04a,#d8483a','#5a6cc0,#2c3a7c','#ffc4d0,#f08aa4','#f4a860,#c85a38','#c4a4e8,#7e5cb0','#ffd8d0,#f59aa0','#8cc4f0,#4a7cc0','#ffe08a,#f2a83a','#7c8cc0,#3a4470','#9ad4f4,#5a92d0','#f0b0b8,#b04a60','#a8e0d0,#58a898','#9a8ab0,#54466c','#c4ecf4,#78bcd8','#7a4450,#38202c','#7a78b0,#38365c','#6c94dc,#2c4a94','#5470b0,#22335e','#ffe89a,#ffb04a','#c4e4fc,#78aee0','#9ce0d8,#4a9c98'];
const BBG=['#cfe6fb,#f7efdc','#ffd9a0,#ff9f7a','#ffe3e6,#ff9fb0','#bcd8f6,#5f8ac8','#fff0b0,#ffb84e','#f0e0c8,#c8a078','#d8f2c8,#8cc88a','#e8f6cc,#a4d488','#e4ecff,#a8b8ee','#ffe4b8,#e8a066','#8f9ce0,#3f4888','#ffe0d0,#9ab4e8','#ffe8ec,#f8b8c8','#d8e8ff,#90b4ec','#fff0c0,#f0b060','#e6f0ff,#b4c8f0','#e4e0ff,#a8a0e8','#e0f8ff,#98d4ec','#fff0d8,#ffc8a0','#e8f4e0,#a8d0b0','#d8f0ff,#8cc4f0','#fff4d8,#ffc0d8','#fff0c8,#f0c070','#e4f6d8,#a8d890','#ffecd8,#f0b8a0','#e8fae8,#b0dcc0','#eef4ff,#b0c0e8','#f0e4ff,#c8a8ec','#dcf4f4,#90ccd8','#d8f2ff,#7cc0e8','#fff0d0,#ffcf90','#eaf6ff,#a8d0f4','#fff0e0,#f0b890','#f0ecff,#b8b0f0','#d8f4ff,#a0d0ff','#dcdcff,#8c8ce0'];
const blessArt=i=>`<div class="ta" style="background:linear-gradient(${BBG[i]})"><i class="bi" style="background-position:${(i%6)*20}% ${(i/6|0)*20}%"></i></div>`;
const tarotArt=i=>`<div class="ta" style="background:linear-gradient(${TBG[i]})"><i style="background-position:${(i%6)*20}% ${(i/6|0)*33.3333}%"></i></div>`;

/* ── 背景:黃昏寺院與菩提樹 ── */
function paintBackdrop(W,H,u,dpr,cx=W/2,gy=H*.6){const k=mkCanvas(W*dpr,H*dpr),c=k.getContext('2d');c.scale(dpr,dpr);c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';const R=rngOf(8);
 c.fillStyle=LG(c,0,0,0,gy,'#f08a5a','#f9ab68','#ffcf86','#ffe9b4','#fff6da');c.fillRect(0,0,W,H);c.fillStyle=RG(c,cx,gy-170*u,380*u,'#fffdf0','rgba(255,246,206,.85)','rgba(255,232,170,0)');c.fillRect(0,0,W,H);
 E(c,cx,gy-175*u,128*u,128*u,RG(c,cx-30*u,gy-215*u,190*u,'#fffef6','#fff3c4','#ffe08c'));
 for(let i=0;i<9;i++)at(c,(i+.5)/9*W+(R()-.5)*70*u,gy-(150+R()*230)*u,0,u*(.5+R()*.6),()=>{c.globalAlpha=.62+R()*.3;spr(c,i%2?'cloud':'cloudp',20)});c.globalAlpha=1;
 // 圓潤山丘
 [['#f9bf94','#f2a27c',96,190],['#ee9a7a','#dc7c66',66,150],['#a9c98a','#6fa36c',34,120]].forEach(([a,b,h,w],j)=>{for(let x=-w*u;x<W+w*u;x+=w*1.15*u){const xx=x+(R()-.5)*60*u,r=w*(.8+R()*.4)*u,hh=h*(.8+R()*.45)*u;E(c,xx,gy+6*u,r,hh,LG(c,0,gy-hh,0,gy,li2(a),a,b))}});
 const off=Math.min(W*.4,285*u),b=(x,n,s,a)=>at(c,x,gy+6*u,0,u*s,()=>{c.globalAlpha=a;spr(c,n,19);c.globalAlpha=1});if(W>900*u){b(cx+off*1.75,'pagoda',.72,.85);b(cx-off*1.75,'stupa',.78,.85)}b(cx-off,'pagoda',.92,1);b(cx+off,'stupa',.95,1);
 // 廣場
 c.fillStyle=LG(c,0,gy,0,H,'#f3bd8c','#dc9468','#a9604a');c.fillRect(0,gy,W,H-gy);c.fillStyle=RG(c,cx,gy+40*u,360*u,'rgba(255,248,220,.85)','rgba(255,226,170,.4)','rgba(255,210,150,0)');c.save();c.beginPath();c.rect(0,gy,W,H);c.clip();c.fillRect(0,gy,W,H-gy);
 for(let i=1,y=gy;i<10;i++){const y0=y;y+=i*8*u;for(const[d,s,w]of[[0,'rgba(150,80,52,.32)',2],[2,'rgba(255,244,220,.38)',1.6]]){c.strokeStyle=s;c.lineWidth=w*u;c.beginPath();c.moveTo(0,y+d*u);c.lineTo(W,y+d*u);c.stroke()}}
 for(let i=-14;i<=14;i++)for(const[d,s,w]of[[0,'rgba(150,80,52,.28)',2],[2.4,'rgba(255,244,220,.34)',1.5]]){c.strokeStyle=s;c.lineWidth=w*u;c.beginPath();c.moveTo(cx+(i*36+d*.4)*u,gy);c.lineTo(cx+(i*158+d)*u,H);c.stroke()}c.restore();
 for(let i=0,x=18*u;x<W;x+=(78+R()*30)*u,i++)if(Math.abs(x-cx)>150*u)at(c,x,gy+(12+R()*8)*u,0,u*(.8+R()*.4),()=>{E(c,0,0,50,7,'rgba(90,40,30,.25)');spr(c,'bush',21)});
 E(c,cx,gy+26*u,190*u,22*u,'rgba(100,44,34,.3)');at(c,cx,gy+18*u,0,u,()=>spr(c,'trunk',22.5));
 // 樹冠
 const span=Math.max(Math.max(cx,W-cx)*1.2,250*u),cl=[];const dk1=(x,y,r)=>cl.push([x,y,r]);const top=gy-430*u;if(top>0){c.fillStyle=LG(c,0,0,0,top,'#1f6a48','#2c8055');c.fillRect(0,0,W,Math.max(0,top-30*u))}
 for(let r=0;r<Math.ceil(gy/(74*u));r++){const y=r*74*u-20*u;if(y>gy-352*u)break;for(let x=-40*u+(r%2)*52*u;x<W+60*u;x+=104*u)dk1(x+(R()-.5)*26*u,y+(R()-.5)*18*u,.95+R()*.25)}
 const nE=Math.ceil(span*2/(62*u));for(let i=0;i<=nE;i++){const t=i/nE*2-1,x=cx+t*span;dk1(x+(R()-.5)*24*u,gy-(318+72*Math.cos(t*1.45)+(R()-.5)*46)*u,.92+R()*.3)}for(let i=0;i<=nE;i++){const t=(i+.5)/nE*2-1;dk1(cx+t*span*1.03,gy-(282+92*Math.cos(t*1.5)+(R()-.5)*40)*u,.62+R()*.28)}
 cl.forEach(([x,y,r],i)=>at(c,x,y,(R()-.5)*.24,[(R()<.5?-1:1)*u*r,u*r],()=>spr(c,'leaf'+i%3,21)));
 for(let i=0;i<13;i++){const x=cx+(R()*2-1)*span*.96;if(Math.abs(x-cx)<118*u)continue;const y=gy-(236+R()*36)*u,n=3+R()*4|0;L(c,[[x,y-56*u],[x+5*u,y+n*13*u]],'#4c8a50',2*u);for(let j=0;j<n+2;j++)at(c,x+(j%2?8:-7)*u,y+j*14*u-26*u,j%2?-.55:.55,u*.78,()=>{c.rotate(Math.PI);spr(c,j%3?'lf_g':'lf_y',9)})}
 const flags=(x0,y0,x1,y1,sag)=>{const N=Math.round(Math.hypot(x1-x0,y1-y0)/(27*u)),q=[];for(let i=0;i<=N;i++){const t=i/N;q.push([x0+(x1-x0)*t,y0+(y1-y0)*t+Math.sin(t*Math.PI)*sag])}L(c,q,'#a5623e',2.2*u);L(c,q.map(p=>[p[0],p[1]-.6*u]),'#f2c078',.9*u);for(let i=0;i<N;i++){const[a,b]=q[i],[d,e]=q[i+1];at(c,(a+d)/2,(b+e)/2+12*u,Math.atan2(e-b,d-a)*.8,u,()=>spr(c,'flag'+i%5,9.4))}};flags(cx-58*u,gy-214*u,Math.min(0,cx-300*u),gy-128*u,28*u);flags(cx+58*u,gy-214*u,Math.max(W,cx+300*u),gy-128*u,28*u);
 at(c,cx,gy+116*u,0,u,()=>{E(c,0,14,196,42,'rgba(100,44,34,.28)');spr(c,'dais',26)});
 return k}
const li2=h=>mix(h,'#fff6e0',.45);

/* ── 轉經輪(使用者原圖):輪身貼圖沿圓柱轉動,墜球繞行 ── */
let WTX=null;
function drawWheelImg(c,rot,om){const im=SH.wheel;if(!im){MISS.add('wheel');return}const M=WHEEL,k=300/M.H;c.save();c.scale(k,k);c.translate(-M.cx,-M.dy);
 // 墜球:先畫後方
 const ph=rot,sw=Math.min(1.15,Math.abs(om)*.62),front=Math.sin(ph)>=0;const ball=()=>{const x=M.cx+Math.cos(ph)*M.R*1.09,sc=.86+.16*Math.sin(ph);c.save();c.translate(x,M.ry+Math.sin(ph)*16);c.rotate(-Math.cos(ph)*sw);c.scale(sc,sc);c.drawImage(im,M.b[0],M.b[1],M.b[2],M.b[3],-M.b[4],-M.b[5],M.b[2],M.b[3]);c.restore()};
 if(!front)ball();c.drawImage(im,0,0,M.W,M.H,0,0,M.W,M.H);
 // 輪身:一欄一欄取樣
 const n=Math.max(48,Math.min(130,Math.round(M.R*2*k*c.getTransform().a/k/2.2)))|0,P2=M.t[2]*2;for(let i=0;i<n;i++){const a=(i/n)*2-1,b=((i+1)/n)*2-1,th=Math.asin((a+b)/2);let v=((th+rot)/M.span*M.t[2]+M.u0)%P2;if(v<0)v+=P2;if(v>=M.t[2])v=P2-v;const sw2=Math.max(1,(Math.asin(b)-Math.asin(a))/M.span*M.t[2]),x=M.cx+a*M.R,w=(b-a)*M.R+.8;c.drawImage(im,M.t[0]+Math.max(0,Math.min(M.t[2]-sw2,v-sw2/2)),M.t[1],Math.min(sw2,M.t[2]),M.t[3],x,M.by-M.sag*(1-Math.cos(th)),w,M.t[3]);const d=Math.abs((a+b)/2);if(d>.55){c.fillStyle=`rgba(110,50,10,${(d-.55)*(a<0?.75:1.05)})`;c.fillRect(x,M.by-M.sag*(1-Math.cos(th)),w,M.t[3])}}
 // 上緣蓋回漆木圈的陰影
 if(front)ball();c.restore()}
