/* 頑夜 TOY｜海報共用的畫法 v28.14.45：LOGO 風格的字、星星、帽子、萊姆、月亮，和頑夜村背景。
 * 冠軍海報和比賽海報都用這一份。需要先載入 assets/scenery-281298.js */
(function(){
'use strict';
const INK='#0d0d12',MOON='#f7d21a',BLUE='#1746b0',LAN='#4aa3e6';
const TH={night:{n:'夜晚',sky:['#101d4a','#23408f','#3f6cc4'],hill:['#28499a','#1d3677'],grass:['#23654f','#184a42'],mul:[.45,.53,.88],lit:1,star:1,sub:'#cfe0ff'},gold:{n:'黃昏',sky:['#40307e','#c8587f','#ffb067'],hill:['#a9507c','#7a3f78'],grass:['#7c7a45','#54603f'],mul:[.96,.7,.68],lit:1,star:.5,sub:'#fff0d2'},blue:{n:'白天',sky:['#2f9be0','#7cc8f2','#d3f1fb'],hill:['#a5dcb4','#86cfa0'],grass:['#8fd58c','#6fbf73'],mul:[1,1,1],lit:0,star:0,sub:'#ffffff'}};
/* 字型 v28.14.90：粗圓體和粗黑體本身就夠粗，不用描邊硬加粗；大字用 900，小字用 700 才不會糊 */
const FONTS={fat:{n:'粗圓體',f:'"PN Fat"',k:0},black:{n:'粗黑體',f:'"PN Black"',k:0},soft:{n:'細圓體',f:'"PN Round"',k:1}};let FT=FONTS.fat;
const F=(w,s)=>`${FT.k?400:s>=54?900:700} ${s}px ${FT.f},"PN Round","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`,font=k=>{FT=FONTS[k]||FONTS.fat;return document.fonts?Promise.all([20,90].map(s=>document.fonts.load(F(0,s),'頑夜陀螺賽'))).catch(()=>{}):Promise.resolve()};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const fit=(g,t,w,max,min)=>{let s=max;g.font=F(400,s);while(s>min&&g.measureText(t).width>w){s-=2;g.font=F(400,s)}return s},rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
/* 粗圓字：字身用描邊加粗；edge 是外面那圈貼紙白邊 */
function txt(g,t,x,y,s,col,{bold=.05,edge=0,ec='#fff',al='left',drop=0}={}){if(!FT.k)bold*=.12;g.save();g.font=F(400,s);g.textAlign=al;g.textBaseline='middle';g.lineJoin=g.lineCap='round';if(drop){g.strokeStyle=g.fillStyle='rgba(6,12,40,.45)';g.lineWidth=s*bold+edge*2;g.strokeText(t,x+drop*.5,y+drop)}if(edge){g.strokeStyle=ec;g.lineWidth=s*bold+edge*2;g.strokeText(t,x,y)}g.strokeStyle=g.fillStyle=col;if(bold){g.lineWidth=s*bold;g.strokeText(t,x,y)}g.fillText(t,x,y);g.restore()}
/* LOGO 的圓角星星 */
function star(g,x,y,r,col,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,k=i%2?r*.56:r*.86;g.lineTo(Math.cos(a)*k,Math.sin(a)*k)}g.closePath();g.fillStyle=g.strokeStyle=col;g.lineJoin='round';g.lineWidth=r*.34;g.stroke();g.fill();g.restore()}
/* 萊姆的圓頂帽 */
function hat(g,x,y,s,rot,edge,sq=1){g.save();g.translate(x,y);g.rotate(rot);g.scale(s/100,s/100*sq);g.lineJoin='round';const p=new Path2D('M-50 20C-58 8-44 2-34 4C-32-30-14-42 8-42C32-42 42-22 42 6C44 16 36 18 24 17L-30 20Q-44 24-50 20Z');if(edge){g.strokeStyle='#fff';g.lineWidth=edge*200/s;g.stroke(p)}g.fillStyle=INK;g.fill(p);g.restore()}
/* 萊姆（店家 LOGO 上的角色）；沒有放照片時坐在月亮裡 */
function lan(g,x,y,s,edge){g.save();g.translate(x,y);g.scale(s/100,s/100);const p=new Path2D('M-44-14C-46-36-28-46 4-46C36-46 50-34 48-14C46 6 26 8 14 22C8 30 10 40 8 50Q2 58-6 50C-8 38-8 32-18 24C-34 14-43 4-44-14Z');g.lineJoin='round';if(edge){g.strokeStyle='#fff';g.lineWidth=edge*200/s;g.stroke(p)}const q=g.createLinearGradient(0,-46,0,54);q.addColorStop(0,'#4a97dc');q.addColorStop(1,'#33b4f2');g.fillStyle=q;g.fill(p);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-33,-20,4,13,.25,0,7);g.fill();g.beginPath();g.arc(-20,4,4,0,7);g.fill();g.fillStyle=INK;[[8,-20],[36,-21]].forEach(e=>{g.beginPath();g.ellipse(e[0],e[1],3.8,3.2,0,0,7);g.fill()});g.strokeStyle=INK;g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(17,-12);g.lineTo(30,-13);g.stroke();g.restore();hat(g,x-s*.05,y-s*.42,s*.8,-.05,edge,.82)}
/* 月牙：外圓減內圓，開口朝右上，和 LOGO 一樣 */
const crescent=(x,y,R)=>{const p=new Path2D(),ix=x+R*.37,iy=y-R*.38,r=R*.86,d=Math.hypot(ix-x,iy-y),a=Math.atan2(iy-y,ix-x),h=Math.acos((R*R+d*d-r*r)/(2*R*d)),j=Math.acos((r*r+d*d-R*R)/(2*r*d));p.arc(x,y,R,a+h,a-h+Math.PI*2);p.arc(ix,iy,r,a+Math.PI+j,a+Math.PI-j,true);p.closePath();return p};
/* ---- 頑夜村：建築圖和村子共用一張圖集 ---- */
let ATL=null;const cbs=[],im0=new Image();im0.onload=()=>{ATL=im0;BG.clear();cbs.forEach(f=>f())};im0.src='./assets/scenery-281298.webp';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
const spr=new Map(),sp=(k,S)=>{const id=k+S.n;if(spr.has(id))return spr.get(id);const a=ATL&&window.SCN_ATLAS&&SCN_ATLAS[k];if(!a)return null;const c=mk(a[2],a[3]),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(ATL,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);if(S.lit){const D=g.getImageData(0,0,c.width,c.height),d=D.data,m=S.mul;for(let i=0;i<d.length;i+=4){const r=d[i],q=d[i+1],b=d[i+2];if(/^(ho|lp|hu)/.test(k)&&r>225&&q>180&&r-b>62){d[i]=255;d[i+1]=226;d[i+2]=128}else{d[i]=r*m[0];d[i+1]=q*m[1];d[i+2]=b*m[2]}}g.putImageData(D,0,0)}spr.set(id,c);return c};
const put1=(g,k,x,base,z,S)=>{const c=sp(k,S);if(c)g.drawImage(c,Math.round(x-c.width*z/2),Math.round(base-c.height*z),c.width*z,c.height*z)};
/* 背景上的房子和樹：[圖, x, 離地面 y, 倍率] */
const CHAMP={id:'c',put:[['tr210',30,18],['tr300',960,8],['hotop',1175,20],['lp',1010,34],['tr010',1500,20],['hocoin',1400,44],['bs0',890,46],['bs1',1290,46],['bs2',150,46]],glow:[[1010,-124,120],[1175,-60,210],[1400,-40,190]]};
const BG=new Map();
function back(t,W,H,gy,L=CHAMP){const S=TH[t],k=t+H+'_'+gy+L.id;if(BG.has(k))return BG.get(k);const c=mk(W,H),g=c.getContext('2d'),R=rng(29);g.imageSmoothingEnabled=false;let q=g.createLinearGradient(0,0,0,gy);S.sky.forEach((x,i)=>q.addColorStop(i/2,x));g.fillStyle=q;g.fillRect(0,0,W,gy);
  if(S.star){g.globalAlpha=S.star;for(let i=0;i<70;i++){const x=R()*W,y=R()*gy*.72,r=2+R()*3;g.fillStyle=R()>.7?MOON:'#fff';g.fillRect(Math.round(x/4)*4,Math.round(y/4)*4,r>4?8:4,r>4?8:4)}g.globalAlpha=1}
  [[1010,330,0],[1440,560,1],[120,330,2],[1330,250,2]].forEach(v=>{g.globalAlpha=S.lit?.55:1;put1(g,'cl'+v[2]+'205,50,97',v[0],v[1],2,S)});g.globalAlpha=1;
  const hill=(y,col,a,f)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,y-Math.sin(x/210+f)*a-Math.sin(x/97+f*2)*a*.35);g.lineTo(W,H);g.fill()};hill(gy-150,S.hill[0],52,.6);hill(gy-70,S.hill[1],34,2.4);
  [['hu8',930],['hu205',1420],['hu34',60]].forEach(v=>put1(g,v[0],v[1],gy-60,1.5,S));
  q=g.createLinearGradient(0,gy-30,0,H);q.addColorStop(0,S.grass[0]);q.addColorStop(1,S.grass[1]);g.fillStyle=q;g.fillRect(0,gy-26,W,H);
  L.put.forEach(v=>put1(g,v[0],v[1],gy+v[2],v[3]||2,S));
  if(S.lit){g.save();g.globalCompositeOperation='lighter';L.glow.forEach(v=>{const o=[v[0],gy+v[1],v[2]];const z=g.createRadialGradient(o[0],o[1],0,o[0],o[1],o[2]);z.addColorStop(0,'rgba(255,205,96,.36)');z.addColorStop(1,'rgba(255,205,96,0)');g.fillStyle=z;g.fillRect(o[0]-o[2],o[1]-o[2],o[2]*2,o[2]*2)});g.restore()}
  g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<150;i++){const x=Math.round(R()*W/4)*4,y=Math.round((gy+50+R()*(H-gy-50))/4)*4;g.fillRect(x,y,4,12);g.fillRect(x+8,y+4,4,8)}BG.set(k,c);return c}
window.PN_ART={FONTS,font,INK,MOON,BLUE,TH,F,rng,fit,rr,txt,star,hat,lan,crescent,back,ready:f=>{cbs.push(f);if(ATL)f()}};
})();
