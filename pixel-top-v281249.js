/* 頑夜 TOY｜陀螺零件圖。金屬和塑膠質感用打光算出來，造型全部原創；後台有放實品照的零件改用照片。 */
(function(){
'use strict';
const N=window.PX,R=(h,s,l)=>N.ramp(h,s,l),C=22,TAU=Math.PI*2,Z=240,M=Z/2;
const pol=(n,f,o=0)=>Array.from({length:n},(_,i)=>{const[a,r]=f(i,n);const q=(a+o)*TAU;return[C+Math.cos(q)*r,C+Math.sin(q)*r]});
const mk=(w=Z,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const sm=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)},mod=x=>x-Math.floor(x);
const hsl=(h,s,l)=>{s/=100;l/=100;const f=n=>{const k=(n+h/30)%12;return 255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))};return[f(0),f(8),f(4)]};
function blur(a,r){const n=Z,t=new Float32Array(n*n),k=1/(2*r+1);
  for(let y=0;y<n;y++){let s=0;const o=y*n;for(let x=-r;x<=r;x++)s+=x>=0?a[o+x]:0;for(let x=0;x<n;x++){t[o+x]=s*k;s+=(x+r+1<n?a[o+x+r+1]:0)-(x-r>=0?a[o+x-r]:0)}}
  for(let x=0;x<n;x++){let s=0;for(let y=0;y<=r;y++)s+=t[y*n+x];for(let y=0;y<n;y++){a[y*n+x]=s*k;s+=(y+r+1<n?t[(y+r+1)*n+x]:0)-(y-r>=0?t[(y-r)*n+x]:0)}}}
/* 一層零件：畫出外形，算高度與法線，再打光。o：c 顏色、metal 金屬、bevel 倒角、drop 影子、brush 髮絲紋 */
function layer(g,path,o){
  const m=mk(),x=m.getContext('2d',{willReadFrequently:true});x.translate(M,M);x.beginPath();path(x);x.fill('evenodd');
  const id=x.getImageData(0,0,Z,Z),d=id.data,h=new Float32Array(Z*Z);for(let i=0;i<h.length;i++)h[i]=d[i*4+3]/255;
  const b=o.bevel||4;blur(h,b);blur(h,Math.max(1,b>>1));const [r0,g0,b0]=o.c,K=b*(o.metal?1.7:1.3);
  for(let y=1;y<Z-1;y++)for(let q=1;q<Z-1;q++){const i=y*Z+q;if(!d[i*4+3])continue;
    const nx=(h[i-1]-h[i+1])*K,ny=(h[i-Z]-h[i+Z])*K,l=1/Math.hypot(nx,ny,1),X=nx*l,Y=ny*l,W=l,dx=q-M,dy=y-M,a=Math.atan2(dy,dx),rr=Math.hypot(dx,dy);
    let v,sp;const lit=-X*.5-Y*.66+W*.56;
    if(o.metal){const ring=o.brush===0?0:Math.pow(Math.abs(Math.cos(a+.95)),7)*.52+Math.pow(Math.abs(Math.cos(a-.5)),18)*.26+(((rr*7.3|0)*37%11)/11-.5)*.055;v=.34+lit*.72+ring*W;sp=Math.pow(Math.max(0,lit),9)*1.5+Math.max(0,-(X*.8+Y*.3)-.55)*.5}
    else{v=.42+lit*.86;sp=Math.pow(Math.max(0,-X*.42-Y*.6+W*.68),26)*.75+(dx*.5+dy<-8&&rr<(o.gloss||0)?.2*sm(1-rr/o.gloss)+.08:0)}
    v*=1-.16*(rr/M);d[i*4]=r0*v+255*sp;d[i*4+1]=g0*v+255*sp;d[i*4+2]=b0*v+255*sp}
  x.putImageData(id,0,0);g.save();g.shadowColor='rgba(4,8,20,.62)';g.shadowBlur=o.drop===undefined?7:o.drop;g.shadowOffsetY=o.drop===0?0:3;g.drawImage(m,0,0);g.restore();
}
/* 外形工具：半徑 0～118，角度以圈為單位 */
const polar=(f,n=720)=>x=>{for(let i=0;i<=n;i++){const a=i/n*TAU,r=f(i/n);x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath()};
const disc=r=>x=>{x.moveTo(r,0);x.arc(0,0,r,0,TAU);x.closePath()};
const arcs=(k,r1,r2,a,w)=>x=>{for(let i=0;i<k;i++){const p=(i/k+a)*TAU,q=p+w/k*TAU;x.moveTo(Math.cos(p)*r2,Math.sin(p)*r2);x.arc(0,0,r2,p,q);x.arc(0,0,r1,q,p,true);x.closePath()}};
const holes=(k,r,s,a=0)=>x=>{for(let i=0;i<k;i++){const p=(i/k+a)*TAU,u=Math.cos(p)*r,v=Math.sin(p)*r;x.moveTo(u+s,v);x.arc(u,v,s,0,TAU);x.closePath()}};
const poly=(k,r,r2,a=0)=>x=>{const n=r2?k*2:k;for(let i=0;i<n;i++){const p=(i/n+a)*TAU,q=r2&&i%2?r2:r;x[i?'lineTo':'moveTo'](Math.cos(p)*q,Math.sin(p)*q)}x.closePath()};
const all=(...f)=>x=>f.forEach(k=>k(x));
/* 刀刃輪廓：k 片，從 inn 升到 out，up 起升、keep 停留、down 收回（合計不超過 1） */
const edge=(k,inn,out,up,keep,down,o=0,bow=0)=>polar(t=>{const p=mod(t*k+o);const v=p<up?sm(p/up):p<up+keep?1-bow*Math.pow((p-up)/keep-.25,2):p<up+keep+down?(1-bow*.56)*(1-sm((p-up-keep)/down)):0;return inn+(out-inn)*v});
const STEEL=[196,204,216],DARK=[74,80,94],BLACK=[42,46,58],GOLD=[222,178,84],CHROME=[214,220,230];
/* 後台自己加的零件（編號 u1、u2…）還沒放照片時，用編號決定造型和顏色 */
const own=k=>{const m=/^u(\d+)$/.exec(k);return m?+m[1]:0},hue=(n,s,l)=>hsl(n*137%360,s,l);
const CAP={ // 主色、副色、刀刃、上層、開孔、中央圖樣
  star:{c:hsl(214,82,46),e:edge(5,82,113,.16,.42,.2,0,.5),u:edge(5,58,92,.3,.2,.3,.1),n:5,m:poly(5,25,11,-.05)},
  fang:{c:hsl(356,78,43),e:edge(3,78,116,.08,.5,.3,0,.9),u:edge(3,56,98,.12,.3,.45,.06),n:3,m:x=>{for(let i=0;i<3;i++){const p=i/3*TAU;x.moveTo(Math.cos(p)*26,Math.sin(p)*26);x.quadraticCurveTo(Math.cos(p+.9)*20,Math.sin(p+.9)*20,Math.cos(p+1.5)*8,Math.sin(p+1.5)*8);x.lineTo(Math.cos(p+.2)*7,Math.sin(p+.2)*7);x.closePath()}}},
  shell:{c:hsl(146,62,30),e:edge(8,100,111,.12,.62,.12),u:edge(4,72,90,.14,.5,.14,.2),n:8,m:all(poly(6,25,0),poly(6,14,0))},
  wind:{c:hsl(182,78,36),e:edge(6,88,112,.5,.12,.2),u:edge(6,60,88,.6,.05,.2,.35),n:6,m:x=>{for(let i=0;i<4;i++){const p=i/4*TAU;x.moveTo(Math.cos(p)*7,Math.sin(p)*7);x.quadraticCurveTo(Math.cos(p+.2)*20,Math.sin(p+.2)*20,Math.cos(p+1.1)*26,Math.sin(p+1.1)*26);x.quadraticCurveTo(Math.cos(p+.95)*16,Math.sin(p+.95)*16,Math.cos(p+1.2)*7,Math.sin(p+1.2)*7);x.closePath()}}},
  flame:{c:hsl(22,92,48),e:edge(4,80,116,.1,.34,.3,0,.7),u:edge(8,60,88,.4,.08,.3,.15),n:4,m:poly(8,26,12)},
  moon:{c:hsl(268,56,46),e:edge(2,86,115,.14,.62,.16,0,.35),u:edge(2,62,96,.2,.4,.25,.35),n:6,m:x=>{x.arc(-1,0,24,.6,TAU-.6);x.arc(9,0,18,TAU-.9,.9,true);x.closePath()}},
  comet:{c:hsl(225,40,18),gold:1,e:edge(3,84,117,.3,.3,.14,0,.4),u:edge(6,60,94,.35,.1,.3,.1),n:9,m:poly(4,27,9)}
};
function cap(g,k){const n=own(k),c=n?{...CAP[KEYS.c[(n*3-1)%7]],c:hue(n,70,40)}:CAP[k]||CAP.star,metal=c.gold?GOLD:STEEL,ring=x=>{x.moveTo(50,0);x.arc(0,0,50,0,TAU)};
  layer(g,all(c.e,ring),{c:metal,metal:1,bevel:5,drop:9});
  layer(g,arcs(c.n,74,80,.04,.5),{c:BLACK,bevel:1,drop:0});                    // 刻溝
  layer(g,all(c.u,ring),{c:c.c,bevel:4,gloss:112,drop:6});                     // 彩色護片
  layer(g,holes(c.n,64,c.n>6?3.2:4.2,.5/c.n),{c:DARK,metal:1,bevel:1,drop:0});
  layer(g,all(disc(54),disc(43)),{c:c.gold?GOLD:CHROME,metal:1,bevel:3,drop:5});
  layer(g,disc(43),{c:BLACK,bevel:4,gloss:44,drop:0});
  layer(g,all(disc(39),disc(33)),{c:c.c,bevel:2,drop:2});
  layer(g,c.m,{c:c.gold?GOLD:CHROME,metal:1,brush:0,bevel:3,drop:4});
  layer(g,disc(5),{c:c.c,bevel:2,drop:2})}
CAP.thunder={...CAP.fang,c:hsl(48,92,46)};CAP.frost={...CAP.star,c:hsl(198,70,58)};CAP.sakura={...CAP.star,c:hsl(338,72,66)};CAP.tide={...CAP.wind,c:hsl(212,82,38)};CAP.mecha={...CAP.shell,c:hsl(214,12,42)};CAP.wing={...CAP.flame,c:hsl(8,84,48)};CAP.jade={...CAP.shell,c:hsl(160,60,38)};
const AID={round:disc(101),slash:edge(9,90,109,.12,.3,.3),wall:edge(4,94,108,.12,.6,.12,.3),wheel:disc(110),heavy:edge(6,96,110,.1,.55,.1,.2)};
AID.saw=AID.slash;AID.gust=AID.slash;AID.magnet=AID.wheel;
function aid(g,k,solo){if(own(k))k=KEYS.a[(own(k)-1)%5];const p=AID[k]||AID.round,heavy=k==='heavy'||k==='wheel'||k==='magnet';layer(g,all(p,disc(solo?46:40)),{c:heavy?[150,156,168]:DARK,metal:heavy?1:0,bevel:5,gloss:0});
  if(k==='wheel'||k==='magnet'){layer(g,arcs(10,72,92,.03,.62),{c:BLACK,bevel:2,drop:0})}else layer(g,arcs(k==='slash'?9:k==='wall'?4:6,74,82,.1,.55),{c:heavy?BLACK:[104,112,130],bevel:2,drop:0});
  if(solo){layer(g,all(disc(66),disc(46)),{c:CHROME,metal:1,bevel:4});layer(g,arcs(3,38,48,.05,.35),{c:DARK,metal:1,bevel:2})}}
const RAT={1:200,3:8,4:205,5:45,7:285,9:152,2:330,6:100,8:255};
function lock(g,n,solo){const w=own(n),hi=/h$/.test(n);n=w?[3,4,5,6,7,9][w%6]:parseInt(n,10)||4;const c=w?hue(w,58,42):hi?hsl(26,86,46):hsl(RAT[n]||215,n===4?16:64,n===4?44:40),out=solo?106:111;
  layer(g,all(n===1?polar(t=>76+(out-76)*Math.pow(.5+.5*Math.cos(t*TAU),3)):edge(n,solo?72:80,out,.16,n>6?.34:.24,.16),disc(solo?38:30)),{c,bevel:6,gloss:solo?104:0});
  if(solo){layer(g,all(disc(62),disc(38)),{c:CHROME,metal:1,bevel:5});layer(g,arcs(3,34,44,.08,.4),{c:DARK,metal:1,bevel:3});if(n>1)layer(g,holes(n,86,4.5,.28/n),{c:BLACK,bevel:2,drop:0});if(hi)layer(g,all(disc(70),disc(65)),{c:GOLD,metal:1,bevel:2,drop:2})}}
/* 軸心側面：一圈一圈車出來的形狀。[上緣 y, 下緣 y, 上半徑, 下半徑, 顏色, 金屬, 直紋數] */
const TIP={flat:[212,50,44],rush:[356,76,44],gear:[26,82,46],ball:[146,60,34],needle:[268,56,48],wide:[45,88,48],low:[328,70,46],hex:[190,74,38]};
TIP.dome=[200,70,42];TIP.spike=[0,70,46];TIP.cup=[120,45,38];
function tip(g,k){const n=own(k);if(n)k=KEYS.t[(n-1)%8];const [h,s,l]=n?[n*137%360,66,44]:TIP[k]||TIP.flat,c=hsl(h,s,l),w=[232,236,242],b=[[34,58,62,62,DARK,1,0],[58,64,66,66,CHROME,1,0],[64,96,66,60,c,0,18],[96,104,48,48,DARK,1,0],[104,136,50,40,c,0,0]];
  if(k==='flat')b.push([136,186,27,25,w,0,0]);else if(k==='rush')b.push([136,180,34,34,w,0,0],[180,188,34,30,c,0,0]);else if(k==='low')b.push([136,164,42,42,w,0,0],[164,172,42,38,c,0,0]);else if(k==='wide')b.push([136,150,26,26,w,0,0],[150,182,34,56,w,0,0],[182,190,56,52,c,0,0]);
  else if(k==='gear')b.push([136,186,36,36,w,0,9]);else if(k==='hex')b.push([136,150,32,40,w,0,0],[150,176,40,40,w,0,3],[176,188,40,28,w,0,3]);else if(k==='needle')b.push([136,152,24,20,w,0,0],[152,206,16,2,CHROME,1,0]);else for(let i=0;i<14;i++){const a=i/14*Math.PI,z=(i+1)/14*Math.PI;b.push([164-Math.cos(a)*30,164-Math.cos(z)*30,Math.sin(a)*30,Math.sin(z)*30,w,2,0])}
  const im=g.getImageData(0,0,Z,Z),d=im.data;for(const[y0,y1,r0,r1,q,mt,rib]of b)for(let y=Math.floor(y0);y<y1;y++){if(y<0||y>=Z)continue;const u=(y+.5-y0)/(y1-y0),r=r0+(r1-r0)*Math.min(1,Math.max(0,u));for(let x=Math.ceil(M-r);x<=M+r;x++){let nx=(x-M)/(r+.01),a=Math.asin(Math.max(-1,Math.min(1,nx)));if(rib){const n=rib*2,f=Math.round(a/Math.PI*n)/n*Math.PI;nx=rib===3?Math.sin(f):nx+Math.sin(a*n)*.28}
    const W=Math.sqrt(Math.max(0,1-Math.min(1,nx*nx))),ny=mt===2?(y-164)/30:0;let v=.3+W*.62-nx*.24-ny*.24,sp=Math.pow(Math.max(0,1-Math.abs(nx+.42)*2.6),3)*(mt?.55:.34)*(1-Math.max(0,ny));if(mt===1)v+=Math.max(0,1-Math.abs(nx-.55)*4)*.3;if(u<.12&&mt!==2)v*=1.18;if(u>.88&&mt!==2)v*=.72;
    const i=(y*Z+x)*4,e=Math.min(1,(r-Math.abs(x-M))+.5);if(e<=0)continue;d[i]=q[0]*v+255*sp;d[i+1]=q[1]*v+255*sp;d[i+2]=q[2]*v+255*sp;d[i+3]=Math.max(d[i+3],255*e)}}
  g.putImageData(im,0,0)}
/* 實品照：後台上傳後由 PX_TOP_PHOTOS 帶進來 */
const PHOTO={},MEM=new Map();
const ready=id=>{const p=PHOTO[id];return p&&p.ok?p.img:null};
/* 內建的產品圖：自己做的 3D 模型算出來的，造型原創。用到才下載；還沒到之前先不畫，抓不到才用程式畫的版本 */
const Q=400,keep=(k,f)=>{let c=MEM.get(k);if(!c)MEM.set(k,c=f());return c};
const PIC={},KEYS={c:Object.keys(CAP).slice(0,7),a:Object.keys(AID).slice(0,5),r:['4','1','1h','3','5','7','9'],t:Object.keys(TIP).slice(0,8)}; // 只留最早那幾款，自訂零件的樣子才不會變
/* 後台自己加的零件借用內建造型，再換顏色 */
/* 真實名稱的上蓋（c.d1 起）：借用自己畫的 14 款造型，換色 */
const LOOK=['star','fang','shell','wind','flame','moon','comet','thunder','frost','sakura','tide','mecha','wing','jade'],OFFS={d:0,n:57,x:80,y:100,l:110},dno=k=>{const m=/^([dnxyl])(\d+)$/.exec(k);return m?OFFS[m[1]]+ +m[2]:0};
/* 圖鑑的其他輔助刃（a.A、a.B…）借用原本 8 款造型 */
const AIDS=['round','slash','wall','wheel','heavy','saw','gust','magnet'],ano=id=>/^a\.[A-Z]$/.test(id)?id.charCodeAt(2)-64:0,flat=id=>id[0]==='k'||id[0]==='o';
const base=id=>{const n=own(id.slice(2)),k=KEYS[id[0]],q=id[0]==='c'&&dno(id.slice(2));if(q)return 'c.'+LOOK[(q*5)%14];if(ano(id))return 'a.'+AIDS[ano(id)%8];return n?id[0]+'.'+k[(n*(id[0]==='c'?3:1)-1)%k.length]:id};
const NOPIC={ok:false,bad:true};
const pic=id=>{if(flat(id))return NOPIC;const b=base(id);let p=PIC[b];if(!p){p=PIC[b]={img:new Image(),ok:false,bad:false};p.img.decoding='async';p.img.onload=()=>{p.ok=true;soon()};p.img.onerror=()=>{p.bad=true;soon()};p.img.src='./assets/top/'+b+'.webp?v=281257a'}return p};
let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>dispatchEvent(new Event('wanye:top-photo')),30)};
const wait=ids=>ids.map(id=>ready(id)?{ok:true}:pic(id)).some(p=>!p.ok&&!p.bad);
/* 轉色相；不用 ctx.filter，舊的 iPhone 不支援 */
function tint(img,deg){const c=mk(Q),g=c.getContext('2d',{willReadFrequently:!!deg});g.imageSmoothingQuality='high';g.drawImage(img,0,0,Q,Q);if(!deg)return c;const im=g.getImageData(0,0,Q,Q),d=im.data,a=deg*Math.PI/180,q=Math.cos(a),w=Math.sin(a),m=[.213+q*.787-w*.213,.715-q*.715-w*.715,.072-q*.072+w*.928,.213-q*.213+w*.143,.715+q*.285+w*.14,.072-q*.072-w*.283,.213-q*.213-w*.787,.715-q*.715+w*.715,.072+q*.928+w*.072];
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const x=d[i],y=d[i+1],z=d[i+2];d[i]=x*m[0]+y*m[1]+z*m[2];d[i+1]=x*m[3]+y*m[4]+z*m[5];d[i+2]=x*m[6]+y*m[7]+z*m[8]}g.putImageData(im,0,0);return c}
const render=id=>{const p=pic(id);return p.ok?keep('3d:'+id,()=>tint(p.img,(own(id.slice(2))*67+dno(id.slice(2))*47+ano(id)*41)%360)):null};
const kPart=id=>!ready(id)&&pic(id).ok?'3d:'+id:id,kTop=eq=>ready(eq[0])?eq[0]:(eq.slice(0,3).every(id=>pic(id).ok)?'3dt:':'top:')+topKey(eq);
window.PX_TOP_PHOTOS=map=>{let gone=false;for(const id in PHOTO)if(!map[id]){delete PHOTO[id];gone=true}for(const id in map){if(!/^https:\/\//.test(map[id])||PHOTO[id]&&PHOTO[id].url===map[id])continue;const p=PHOTO[id]={url:map[id],ok:false,img:new Image()};p.img.referrerPolicy='no-referrer';p.img.onload=()=>{if(PHOTO[id]!==p)return;p.ok=true;MEM.clear();dispatchEvent(new Event('wanye:top-photo'))};p.img.src=map[id]}if(gone){MEM.clear();dispatchEvent(new Event('wanye:top-photo'))}};
const memo=(k,f)=>{let c=MEM.get(k);if(!c){c=mk();f(c.getContext('2d',{willReadFrequently:/^t\./.test(k)}));MEM.set(k,c)}return c};
/* 縮圖照實際顯示的大小畫，不用每張都畫 400 點 */
const small=new WeakMap(),fit=(src,c)=>{const w=c.isConnected?c.clientWidth:0,n=w?Math.min(src.width,Math.ceil(w*Math.min(3,devicePixelRatio||1)/40)*40):src.width;if(n>=src.width)return src;let m=small.get(src);if(!m)small.set(src,m={});if(!m[n]){const t=m[n]=mk(n),g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,n,n)}return m[n]};
const show=(src,c)=>{src=fit(src,c);c.width=c.height=src.width;c.style.imageRendering='auto';c.getContext('2d').drawImage(src,0,0)};
/* 還沒算過的圖排隊畫，每一格畫面最多佔 6 毫秒；看不到的先不畫，捲到附近才畫 */
const line=[],WANT=new WeakMap();let busy=false;
const next=f=>document.hidden?setTimeout(f,0):requestAnimationFrame(()=>setTimeout(f,0));
const pump=()=>{const t=performance.now();while(line.length&&performance.now()-t<6){const[k,f,c]=line.shift();if(WANT.get(c)===k)show(f(),c)}busy=!!line.length;if(busy)next(pump)};
const LATER=new WeakMap(),eye=window.IntersectionObserver?new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;eye.unobserve(e.target);const f=LATER.get(e.target);LATER.delete(e.target);if(f)f()}),{rootMargin:'250px'}):null;
const near=c=>{if(!eye||!c.isConnected)return true;const r=c.getBoundingClientRect();return r.width>0&&r.bottom>-250&&r.top<innerHeight+250};
const paint=(k,f,c,ids)=>{if(!near(c)){WANT.set(c,'');LATER.set(c,()=>paint(k,f,c,ids));eye.observe(c);return}if(wait(ids)){WANT.set(c,'');if(c.width<Z)c.width=c.height=Z;c.style.imageRendering='auto';return}WANT.set(c,k);if(MEM.has(k))return show(MEM.get(k),c);c.width=c.height=Z;c.style.imageRendering='auto';line.push([k,f,c]);if(!busy){busy=true;setTimeout(pump,0)}};
const keyOf=eq=>ready(eq[0])?eq[0]:'top:'+eq.slice(0,3).join();
/* 紋章是中間的小圓牌，超越刃是一圈薄環。圖樣用編號決定，都是自己畫的幾何圖形 */
const topKey=eq=>eq.slice(0,3).concat(eq.slice(4)).join();
const num2=id=>{const m=/(\d+)$/.exec(id);return m?+m[1]+(id[2]==='l'?30:id[2]==='u'?40:0):id.charCodeAt(2)-60};
function chip(g,id){const n=num2(id),c=hue(n,72,44),k=3+n%5;layer(g,poly(6,104,0,1/12),{c:n%3?CHROME:GOLD,metal:1,bevel:6,drop:9});layer(g,disc(80),{c,bevel:5,gloss:80,drop:3});layer(g,all(disc(70),disc(63)),{c:BLACK,bevel:2,drop:0});layer(g,n%2?poly(k,50,20+n%4*4,-.25/k*2):all(poly(k+1,50,0,-.25),disc(18)),{c:n%3?CHROME:GOLD,metal:1,brush:0,bevel:4,drop:5})}
function over(g,id){const n=num2(id),c=hue(n*3+1,70,44),k=2+n%4;layer(g,all(edge(k,84,112,.14,.42,.22,0,.4),disc(58)),{c,bevel:5,gloss:100,drop:8});layer(g,arcs(k*2,66,76,.05,.6),{c:CHROME,metal:1,bevel:2,drop:0})}
/* 裝了紋章或超越刃，就疊在組好的陀螺上面 */
const extra=(eq,c)=>{const l=eq.slice(4);if(!l.length)return c;const n=c.width,t=mk(n),g=t.getContext('2d');g.drawImage(c,0,0);g.imageSmoothingQuality='high';[['o',.74],['k',.36]].forEach(([s,z])=>{const id=l.find(x=>x[0]===s);if(id){const w=n*z;g.drawImage(part(id),(n-w)/2,(n-w)/2,w,w)}});return t};
const id2=(eq,i)=>String(eq[i]).slice(2);
const whole=eq=>{if(ready(eq[0]))return part(eq[0]);const l=[eq[2],eq[1],eq[0]].map(render);if(l.every(Boolean))return keep('3dt:'+topKey(eq),()=>{const t=mk(Q),g=t.getContext('2d');l.forEach((c,i)=>{g.save();g.shadowColor='rgba(4,8,20,.6)';g.shadowBlur=i?14:9;g.shadowOffsetY=i?6:3;g.drawImage(c,5,3,Q-10,Q-10);g.restore()});return extra(eq,t)});return keep('top:'+topKey(eq),()=>{const c=mk(),g=c.getContext('2d');lock(g,id2(eq,2));aid(g,id2(eq,1));cap(g,id2(eq,0));return extra(eq,c)})};
const part=id=>!ready(id)&&render(id)||memo(id,g=>{const p=ready(id),k=id.slice(2);if(p){g.imageSmoothingQuality='high';g.save();g.shadowColor='rgba(4,8,20,.55)';g.shadowBlur=8;g.shadowOffsetY=3;g.fillStyle='#1c2233';g.beginPath();id[0]==='t'?g.roundRect?g.roundRect(8,8,Z-16,Z-16,26):g.rect(8,8,Z-16,Z-16):g.arc(M,M,M-7,0,TAU);g.fill();g.restore();g.save();g.clip();g.drawImage(p,6,6,Z-12,Z-12);g.restore()}else if(id[0]==='k')chip(g,id);else if(id[0]==='o')over(g,id);else if(id[0]==='c')cap(g,k);else if(id[0]==='a')aid(g,k,1);else if(id[0]==='r')lock(g,k,1);else tip(g,k)});
addEventListener('wanye:top-photo',()=>{document.querySelectorAll('canvas[data-part]').forEach(c=>PX_PART(c.dataset.part,c));document.querySelectorAll('canvas[data-top]').forEach(c=>PX_TOP(c.dataset.top.split(','),c))});
/* 組好的陀螺（從上往下看） */
window.PX_TOP=(eq,c)=>paint(kTop(eq),()=>whole(eq),c,ready(eq[0])?[eq[0]]:eq.slice(0,3));
window.PX_PART=(id,c)=>paint(kPart(id),()=>part(id),c,[id]);
/* 對戰前先把圖抓好 */
window.PX_TOP_LOAD=eqs=>new Promise(ok=>{const ids=[...new Set(eqs.flatMap(e=>[...e]))],t=Date.now(),go=()=>!wait(ids)||Date.now()-t>1500?ok():setTimeout(go,60);go()});
window.PX_PART_NOW=id=>part(id);
/* 對戰畫面用：預先轉好 24 個角度。dark 是側面厚度用的暗色版 */
window.PX_TOP_FRAMES=eq=>{const a=whole(eq),S=150,turn=(src,i,k)=>{const c=mk(S),g=c.getContext('2d');g.imageSmoothingQuality='high';g.translate(S/2,S/2);g.rotate(i/24*TAU);g.drawImage(src,-S/2,-S/2,S,S);if(k){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(14,18,32,.78)';g.fillRect(0,0,S,S)}return c};
  const l=Array.from({length:24},(_,i)=>turn(a,i));l.dark=l.map((_,i)=>i%3?null:turn(a,i,1));return l};
function put(s,c){c.width=s.W;c.height=s.H;const g=c.getContext('2d'),d=g.createImageData(s.W,s.H);d.data.set(s.data());g.putImageData(d,0,0)}
/* 展示櫃的盒子：依類別換顏色和圖樣 */
const LIGHT8=R(205,40,88);
const BOX={公仔:[210,58,58],PVC:[210,58,58],景品:[190,50,52],盲盒:[340,66,64],扭蛋:[28,80,58],一番賞:[4,70,56],卡牌:[265,46,60],娃娃:[326,60,74],周邊:[150,40,50]};
window.PX_BOX=(cat,c)=>{const s=N.Sprite(32,34),b=R(...(BOX[cat]||[220,16,60])),w=R(45,40,92),K=R(230,20,34);
  if(cat==='扭蛋'){s.part(N.oval(16,18,12,12),b,{sh:2});s.part([[4,18],[28,18],[25,27],[16,30],[7,27]],w,{sh:2});s.line([[4,18],[27,18]],K,1)}
  else if(cat==='卡牌'){s.part([[9,4],[27,7],[24,30],[6,27]],w,{sh:1});s.part([[5,6],[22,4],[25,27],[8,30]],b,{sh:1});s.part(pol5(15,17,6),w,{sh:0})}
  else{s.part([[4,9],[16,4],[28,9],[28,27],[16,32],[4,27]],b,{sh:1});s.tone([[4,9],[16,4],[28,9],[16,14]],1);s.tone([[16,14],[28,9],[28,27],[16,32]],-1);
    if(cat==='盲盒')s.stamp(7,14,['.ww.','w..w','...w','..w.','....','..w.'],{w:[w,4]});else if(cat==='一番賞')s.stamp(7,15,['w...w','.w.w.','..w..','.w.w.','w...w'],{w:[w,4]});
    else if(cat==='娃娃')s.stamp(7,15,['w...w','wwwww','wkwkw','wwwww','.www.'],{w:[w,4],k:[K,1]});else{s.part([[6,13],[14,16],[14,27],[6,24]],LIGHT8,{sh:0});s.stamp(8,17,['.kk.','.kk.','kkkk','.kk.','.kk.'],{k:[K,2]})}}
  put(s,c)};
const pol5=(x,y,r)=>Array.from({length:10},(_,i)=>{const q=i*Math.PI/5-Math.PI/2,k=i%2?r*.45:r;return[x+Math.cos(q)*k,y+Math.sin(q)*k]});
})();
