/* 頑夜 TOY｜等待時的演出 v28.12.56
 * 後端要幾秒才回覆的動作（孵化、創角、合成、兌換、抽獎…）都用這裡演，不讓人對著不動的畫面等。
 * 用法：const s=PX_SHOW.open({kind,title,lines,icon,mats}); 成功 await s.ok({title,text,icon})；失敗 s.fail()。
 * 演出只是畫面，結果一律以後端回覆為準。圖案全部原創。 */
(function(){
'use strict';
const W=260,H=190,K=2,CX=130,TAU=Math.PI*2,still=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const css=document.createElement('style');css.textContent=`.sg{width:min(560px,calc(100% - 24px));padding:0;border:0;background:#1d2b4f;color:#fff;box-shadow:0 -4px 0 #ffd04a,0 4px 0 #ffd04a,-4px 0 0 #ffd04a,4px 0 0 #ffd04a;overflow:visible}.sg::backdrop{background:rgba(10,18,42,.72)}.sg canvas{display:block;width:100%;height:auto;image-rendering:pixelated}.sg>div{padding:12px 18px 18px;text-align:center}.sg h2{margin:0;font:400 25px/1.35 "PN Pixel","PN Pixel Full","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;-webkit-text-stroke:.6px currentColor;color:#ffd04a;overflow-wrap:anywhere}.sg p{margin:6px 0 0;min-height:1.6em;font:400 17px/1.6 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:#e4ebfc}.sg i{display:block;height:12px;margin:14px auto 0;max-width:320px;background:#0e1833;overflow:hidden}.sg i u{display:block;width:0;height:100%;background:#ffd04a;box-shadow:inset 0 -4px 0 #d8921a}.sg button{min-width:150px;min-height:50px;margin:14px 3px 3px;padding:0 20px 4px;border:0;background:#ffd04a;color:#1d2b4f;font:400 20px/1.1 "PN Pixel","PN Pixel Full","Noto Sans TC","Microsoft JhengHei",sans-serif!important;-webkit-text-stroke:.45px currentColor;cursor:pointer;touch-action:manipulation;box-shadow:0 -3px 0 #0b1226,0 3px 0 #0b1226,-3px 0 0 #0b1226,3px 0 0 #0b1226,inset 0 -5px 0 #d8921a,inset 0 3px 0 #ffeaa6}.sg button:active{transform:translateY(3px)}.sg button:focus-visible{outline:3px solid #fff;outline-offset:4px}.sg [hidden]{display:none!important}
.g-load{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:190px;padding:20px;text-align:center;font:400 19px/1.5 "PN Pixel","PN Pixel Full","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:#1d2b4f}.g-load b{position:relative;width:76px;height:76px}.g-load b::after{content:"";position:absolute;left:10px;right:10px;bottom:-8px;height:10px;border-radius:50%;background:rgba(29,43,79,.22)}.g-load b img,.g-load b s{display:block;width:76px;height:76px;animation:gspin .5s linear infinite}.g-load b s{box-sizing:border-box;border:10px solid #2f62c4;border-right-color:#ffd04a;border-left-color:#ffd04a;border-radius:50%}.g-load small{font-size:15px;color:#51608a;opacity:0;animation:gslow .4s 6s forwards}@keyframes gspin{to{transform:rotate(360deg)}}@keyframes gslow{to{opacity:1}}@media(prefers-reduced-motion:reduce){.g-load b img,.g-load b s{animation-duration:4s}}`;
document.head.append(css);
/* 讀取中：轉動的陀螺 */
window.G_LOAD=t=>{return `<div class="g-load" role="status"><b aria-hidden="true"><img src="./assets/top/c.star.webp?v=281257a" alt=""></b><span>${esc(t||'讀取中')}</span><small>第一次打開會久一點，請稍等。</small></div>`};

const dlg=document.createElement('dialog');dlg.className='sg';dlg.setAttribute('aria-labelledby','sgT');dlg.innerHTML=`<canvas width="${W*K}" height="${H*K}" aria-hidden="true"></canvas><div role="status"><h2 id="sgT"></h2><p></p><i><u></u></i><button type="button" hidden>好</button></div>`;
const cv=dlg.querySelector('canvas'),g=cv.getContext('2d'),$=s=>dlg.querySelector(s);
const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},el=(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),0,0,TAU);g.fill()};
let S=null,no=0;const bits=[];
const pop=(x,y,n,cs,v=4)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.6,v);bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.4,l:rnd(16,40),c:cs[i%cs.length],w:rnd(2,5)})}};
/* 圖片依整數倍放大，放在 x、底部 y */
function put(c,x,y,max,o={}){if(!c||!c.width)return;c=trim(c);const k=o.k||Math.min(max/c.width,max/c.height),s=k>=1?Math.floor(k*4)/4:k,w=c.width*s*(o.sx||1),h=c.height*s*(o.sy||1);g.save();g.translate(x,y);if(o.r)g.rotate(o.r);if(o.a!==undefined)g.globalAlpha=o.a;g.imageSmoothingEnabled=c.width>100||s%1>0;g.drawImage(c,-w/2,-h,w,h);g.restore()}
/* 圖片四周常有空白，先裁掉，角色和蛋才會夠大 */
function trim(c){if(c._t)return c._t;let d;try{d=c.getContext('2d').getImageData(0,0,c.width,c.height).data}catch(e){return c._t=c}let x0=c.width,y0=c.height,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return c._t=c;const n=document.createElement('canvas');n.width=x1-x0+1;n.height=y1-y0+1;n.getContext('2d').drawImage(c,-x0,-y0);n._t=n;return c._t=n}
const dark=c=>{if(!c)return null;if(c._d)return c._d;const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#0f1a3a';x.fillRect(0,0,d.width,d.height);return c._d=d};
const rays=(t,c,y=100)=>{g.save();g.translate(CX,y);g.rotate(t/2600);g.fillStyle=c;for(let i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(0,0);g.lineTo(-18,-230);g.lineTo(18,-230);g.fill()}g.restore()};
const floor=()=>{el('rgba(0,0,0,.35)',CX,158,64,11)};
/* 各種場景。t＝毫秒、p＝進度 0～1、d＝成功後過了幾毫秒（還沒成功是 -1） */
const KIND={
  hatch(t,p,d){el('#6b4a2b',CX,160,54,13);el('#8a6238',CX,156,50,11);for(let i=0;i<13;i++)F(i%2?'#c79a5b':'#a87842',CX-50+i*8,150+(i*7)%9,12,3);
    if(d<0){const f=.6+p*2.4,hit=Math.sin(t/900*TAU)>.35-p*.5,r=hit?Math.sin(t/38)*.05*f:0,e=S.o.icon;put(e,CX+(hit?Math.sin(t/38)*1.6*f:0),158,86,{r});crack(p);if(p>.5&&t%700<18)pop(CX+rnd(-20,20),100,3,['#fff7dc','#d9c4f0'],2)}},
  make(t,p,d){for(let i=0;i<3;i++){g.strokeStyle=['#5bd6ff','#ffd04a','#ff8fb0'][i];g.lineWidth=3;g.setLineDash([10,7]);g.lineDashOffset=(i%2?1:-1)*t/22;g.beginPath();g.ellipse(CX,158,40+i*15,9+i*3.4,0,0,TAU);g.stroke()}g.setLineDash([]);
    const q=g.createLinearGradient(0,0,0,160);q.addColorStop(0,'rgba(120,205,255,.05)');q.addColorStop(1,'rgba(150,220,255,.5)');g.fillStyle=q;g.beginPath();g.moveTo(CX-30,0);g.lineTo(CX+30,0);g.lineTo(CX+46,158);g.lineTo(CX-46,158);g.fill();
    if(d<0){put(dark(S.o.icon),CX,152-Math.abs(Math.sin(t/420))*7,112);const n=p*112;g.save();g.beginPath();g.rect(0,158-n,W,n);g.clip();put(S.o.icon,CX,152-Math.abs(Math.sin(t/420))*7,112);g.restore();F('rgba(255,255,255,.9)',CX-40,157-n,80,2);if(t%120<18)bits.push({x:CX+rnd(-40,40),y:156,vx:0,vy:rnd(-2.6,-1.2),l:44,c:['#5bd6ff','#ffd04a','#fff'][Math.floor(rnd(0,3))],w:3,fl:1})}},
  craft(t,p,d){const b=t/560%1,up=b<.62;floor();F('#7a869f',CX-38,130,76,14);F('#c3ccdd',CX-38,130,76,5);F('#5f6b85',CX-16,144,32,10);F('#7a869f',CX-30,152,60,9);
    if(d<0){(S.o.mats||[]).forEach((m,i,l)=>{const a=t/900+i/l.length*TAU,r=74*(1-p*.72);put(m,CX+Math.cos(a)*r,92+Math.sin(a)*r*.4,30)});const glow=.35+p*.65;el(`rgba(255,150,40,${glow*.5})`,CX,126,26+p*8,11);F('#ff9b3d',CX-15,122,30,9);F('#ffe27a',CX-11,124,22*(.4+p*.6),4);
      const r=up?-1.05+b*.2:-1.05+(b-.62)/.16*1.05;g.save();g.translate(CX+46,128);g.rotate(Math.min(.02,r));F('#8a5a34',-46,-4,46,7);F('#aeb7c8',-60,-13,17,25);F('#e6edf7',-60,-13,17,6);g.restore();if(!S.hit&&b>.78&&b<.95){S.hit=1;S.shake=4;pop(CX-6,122,12,['#ffe27a','#ff9b3d','#fff'],4)}if(b<.5)S.hit=0}},
  box(t,p,d){floor();const f=.4+p*2.2,hit=Math.sin(t/620*TAU)>.1-p*.5,r=hit?Math.sin(t/34)*.045*f:0,j=hit?Math.abs(Math.sin(t/90))*3*f:0;if(p>.45)el(`rgba(255,226,122,${(p-.45)*.8})`,CX,100,76,60);
    if(d<0){g.save();g.translate(CX+(hit?Math.sin(t/34)*1.4*f:0),157-j);g.rotate(r);g.scale(1.35,1.35);F('#1d2b4f',-26,-46,52,46);F('#7fabff',-24,-44,36,42);F('#3f6fd0',12,-44,12,42);F('#1d2b4f',-30,-54,60,14);F('#ffd04a',-28,-52,56,10);F('#ffeaa6',-28,-52,56,3);F('#d8921a',12,-52,16,10);F('#fffaf0',-19,-35,26,28);F('#1d2b4f',-13,-31,13,4);F('#1d2b4f',-4,-27,4,6);F('#1d2b4f',-9,-22,6,5);F('#1d2b4f',-9,-14,6,4);g.restore();if(p>.35&&t%220<18)pop(CX+rnd(-34,34),92,2,['#ffd04a','#fff','#5bd6ff'],2.6)}},
  gift(t,p,d){floor();const j=Math.max(0,Math.sin(t/240))*(8+p*14),q=Math.sin(t/60)*(p*.07),sq=j<1?1+Math.sin(t/60)*.03:1,y=156-j;if(d<0){g.save();g.translate(CX,y);g.rotate(q);g.scale(1/sq,sq);F('#a3262f',-32,-46,64,46);F('#d9363e',-32,-46,64,10);F('#ffd04a',-6,-46,12,46);F('#7d1c25',-36,-60,72,16);F('#d9363e',-36,-60,72,7);F('#ffd04a',-7,-60,14,16);F('#ffd04a',-17,-72,14,12);F('#ffd04a',3,-72,14,12);F('#d8921a',-4,-68,8,9);g.restore();if(p>.3&&t%300<18)pop(CX,y-62,2,['#ffd04a','#fff'],2.4)}},
  bin(t,p,d){floor();F('#1d5a3c',CX-32,112,64,46);F('#2f7d57',CX-32,112,64,9);F('#143f2a',CX-22,126,44,24);F('#bfe9d0',CX-3,130,6,16);F('#bfe9d0',CX-9,135,18,6);const o=Math.sin(t/160)*3;F('#17492f',CX-38,103+Math.min(0,o),76,10);if(d<0){const u=t/1100%1;put(S.o.icon,CX+Math.sin(u*9)*8*(1-u),46+u*62,54*(1-u*.62),{r:u*7,a:1-u*.3});if(t%240<18)pop(CX,104,2,['#8fe39a','#fff'],2)}},
  gacha(t,p,d){F('#7a3fa8',CX-40,104,80,56);F('#9b5fc9',CX-40,104,80,8);F('#2a1838',CX-12,136,24,18);F('#ffd04a',CX+18,120,12,12);g.save();g.translate(CX+24,126);g.rotate(t/170);F('#8a5a00',-7,-2,14,4);g.restore();el('#d8edfb',CX,68,46,44);el('#f3faff',CX-14,54,14,10);
    ['#e2456d','#ffc52e','#2f62c4','#55c27b','#ff8f3d','#9b5fc9','#e2456d','#5bd6ff','#ffc52e'].forEach((c,i)=>{const a=t/(130+i*13)+i*2.1,x=CX+Math.cos(i*1.9)*27+Math.sin(a)*4,y=78+Math.sin(i*2.7)*16-Math.abs(Math.sin(a*1.3))*(6+p*12);el('#1d2b4f',x,y,8,8);el(c,x,y,7,7);g.fillStyle='#fff';g.fillRect(x-7,y-1,14,2)});F('#5b2a86',CX-46,100,92,7)},
  join(t,p,d){floor();const j=Math.abs(Math.sin(t/210))*13;if(d<0)put(S.o.icon,CX,156-j,104);if(t%520<18)heart(CX+rnd(-44,44),70)},
  walk(t,p,d){const x=-(t/26)%W,sc=S.o.scene;F('#8fd6f2',0,0,W,H);for(let i=0;i<4;i++){const c=(i*83+30-t/90)%(W+50);const q=c<-25?c+W+75:c;F('#fff',q-18,22+i%2*14,36,8);F('#fff',q-10,16+i%2*14,20,8)}
    if(sc&&sc.width){const h=150,w=sc.width*h/sc.height,o=-(t/26)%w;g.imageSmoothingEnabled=true;for(let i=0;i*w+o<W;i++)g.drawImage(sc,o+i*w,8,w+1,h)}F('#90d67e',0,146,W,H-146);F('#f0dca6',0,150,W,24);F('#cfb074',0,172,W,2);for(let i=0;i<14;i++){const c=((i*41+x*1)%(W+20)+W+20)%(W+20)-10;F('#7fc96e',c,180+i%2*4,5,2)}
    const f=S.o.frames||[],st=Math.floor(t/170);el('rgba(50,60,30,.28)',CX,168,24,5);if(f.length)put(f[st%2],CX,168-(st%2?3:0),92);if(t%340<18)bits.push({x:CX-22,y:164,vx:-1.2,vy:-.5,l:16,c:'#e3cb90',w:3,fl:1})},
  ticket(t,p,d){floor();if(d<0)for(let i=0;i<5;i++){const a=t/300+i*TAU/5,x=CX+Math.cos(a)*58,z=Math.sin(a),y=104+z*18,s=.8+z*.22;g.save();g.translate(x,y);g.scale(s,s);g.rotate(Math.sin(t/260+i)*.12);g.globalAlpha=.6+(z+1)*.2;F('#1d2b4f',-17,-26,34,52);F(['#ffd04a','#ff9fbd','#8fd6f2','#a4e191','#d9c4f0'][i],-15,-24,30,48);F('#fffaf0',-10,-17,20,26);F('#1d2b4f',-4,-10,8,3);F('#1d2b4f',-1,-10,3,12);g.restore()}}
};
function heart(x,y){bits.push({x,y,vx:0,vy:-1,l:40,h:1,fl:1})}
function crack(p){const y=118,pts=[[-24,2],[-16,-6],[-9,4],[-2,-7],[5,5],[12,-5],[19,4],[25,-3]],n=cl((p-.12)/.75,0,1)*(pts.length-1);g.strokeStyle='#3b2a55';g.lineWidth=2.4;g.beginPath();for(let i=0;i<=Math.ceil(n);i++){const a=pts[i];if(!a)break;const f=i>n?i-n:0,b=pts[i-1]||a,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;g[i?'lineTo':'moveTo'](CX+x*.95,y+z)}g.stroke();if(p>.55){g.beginPath();g.moveTo(CX-2,y-7);g.lineTo(CX-6,y-18);g.lineTo(CX+1,y-26);g.moveTo(CX+5,y+5);g.lineTo(CX+10,y+16);g.stroke();el(`rgba(255,247,200,${(p-.55)*.7})`,CX,y,30,8)}}
function frame(now){
  const s=S;if(!s)return;const t=now-s.t0;s.p=s.done?Math.min(1,s.p+.045):Math.max(s.p,.93*(1-Math.exp(-t/s.pace)));
  if(s.done&&s.p>=1&&t>=s.min&&!s.at){s.at=now;s.flash=1;s.shake=7;const ra=s.res.rare,c=ra===3?['#ffd04a','#fff3b0','#ff9b3d','#fff']:ra===2?['#5b8ff0','#a9c6ff','#fff']:['#ffd04a','#5bd6ff','#ff8fb0','#8fe39a','#fff'];pop(CX,96,ra===3?110:54,c,ra===3?8:6);reveal()}
  const d=s.at?now-s.at:-1;g.setTransform(K,0,0,K,0,0);g.imageSmoothingEnabled=false;const q=g.createRadialGradient(CX,90,10,CX,90,170);q.addColorStop(0,d>=0?'#4f6fc4':'#31447a');q.addColorStop(1,'#131d3b');g.fillStyle=q;g.fillRect(0,0,W,H);
  if(d>=0)rays(t,s.res.rare===3?'rgba(255,208,74,.42)':s.res.rare===2?'rgba(120,170,255,.3)':'rgba(255,230,140,.16)');for(let i=0;i<16;i++){const x=(i*67+t/90*(i%3+1)*.3)%W,y=(i*41)%H;F(`rgba(255,255,255,${.18+.22*Math.abs(Math.sin(t/700+i))})`,x,y,2,2)}
  g.save();const k=s.shake;s.shake=Math.max(0,k-.5);g.translate(Math.round(rnd(-k,k)),Math.round(rnd(-k,k)));if(d<0)KIND[s.o.kind](t,s.p,d);
  else{floor();if(s.o.kind==='hatch'){[[-1,-.5],[1,.5]].forEach(([m,r])=>{const u=Math.min(1,d/600);if(u<1)put(s.o.icon,CX+m*u*70,156-Math.sin(u*Math.PI)*50,60,{r:m*u*2.4,a:1-u,sy:.5})})}
    const im=s.o.kind==='walk'&&s.o.frames&&s.o.frames[0]?s.o.frames[Math.floor(d/260)%2]:s.res.frames?s.res.frames[Math.floor(d/260)%2]:s.res.icon||s.o.icon,u=Math.min(1,d/260),z=u<1?.3+u*.9:1.2-Math.min(.2,(d-260)/900);put(im,CX,154-Math.abs(Math.sin(d/300))*(d<2600?9:4),im&&im.width>100?116:108,{sx:z,sy:z})}
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.x+=b.vx;b.y+=b.vy;if(!b.fl)b.vy+=.16;b.l--;if(b.h){g.fillStyle='#ff6f91';F('#ff6f91',b.x-4,b.y,4,4);F('#ff6f91',b.x+2,b.y,4,4);F('#ff6f91',b.x-4,b.y+3,10,4);F('#ff6f91',b.x-2,b.y+7,6,2);F('#ff6f91',b.x,b.y+9,2,2)}else F(b.c,b.x,b.y,b.w,b.w);if(b.l<=0)bits.splice(i,1)}
  g.restore();if(s.flash>0){F(`rgba(255,255,255,${s.flash})`,0,0,W,H);s.flash-=.07}
  $('u').style.width=Math.round(s.p*100)+'%';
  if(d<0){const l=s.o.lines||[],i=t>11000?-1:Math.min(l.length-1,Math.floor(t/1900)),x=i<0?'網路比較慢，還在處理，請不要關掉。':l[i]||'';if(s.said!==x){s.said=x;$('p').textContent=x}}
  if(still&&d>=0&&d>300)return;s.raf=requestAnimationFrame(frame);
}
function reveal(){const s=S,r=s.res;if(s.hush){s.hush();SFX('win')}$('h2').textContent=r.title||s.o.title;$('p').textContent=r.text||'';$('i').hidden=true;if(r.auto)s.timer=setTimeout(shut,r.auto);else{const b=$('button');b.textContent=r.button||'好';b.hidden=false;b.focus({preventScroll:true})}}
function shut(){const s=S;if(!s)return;S=null;if(s.hush)s.hush();clearTimeout(s.timer);cancelAnimationFrame(s.raf);bits.length=0;if(dlg.open)dlg.close();if(s.end)s.end()}
$('button').addEventListener('click',shut);
dlg.addEventListener('cancel',e=>{e.preventDefault();if(S&&S.at)shut()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&S&&S.at)shut()});
window.PX_SHOW={
  open(o){
    shut();if(!dlg.isConnected)document.body.append(dlg);if(!KIND[o.kind])o.kind='gift';const s=S={o,id:++no,t0:performance.now(),p:0,pace:o.pace||2600,min:o.min===undefined?1100:o.min,shake:0,flash:0,said:null,res:null,done:false,at:0};
    $('h2').textContent=o.title;$('p').textContent='';$('i').hidden=false;$('u').style.width='0';$('button').hidden=true;dlg.showModal();if(window.SFX){SFX('start');const n={hatch:['crack',760],gacha:['crank',190],box:['tick',240]}[o.kind]||['tick',430];s.hush=SFX.loop(n[0],n[1])}s.raf=requestAnimationFrame(frame);
    return{ok:r=>new Promise(f=>{if(S!==s)return f();s.res=r||{};s.done=true;s.end=f}),fail:()=>{if(S===s)shut()}};
  },
  busy:()=>!!S
};
/* 只算演出畫面，給還沒載入圖示程式的頁面用 */
window.PX_SHOW_PIC=(f)=>{const c=document.createElement('canvas');try{f(c)}catch(e){}return c.width?c:null};
})();
