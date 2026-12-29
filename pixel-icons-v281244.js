/* 頑夜 TOY｜像素圖示 v28.12.44：頑夜村和定時抽共用。需要先載入 pixel-avatar-v281237.js。全部原創 */
(function(){
'use strict';
const N=window.PX;
/* 背包物品圖：形狀:顏色，例如 gem:3。全部原創 */
const HUE=[[2,72,58],[28,86,58],[47,90,60],[125,45,52],[208,72,58],[272,52,60],[338,72,72],[220,12,66]];
const mat=id=>{const[a,b]=id.split(':'),s=N.Sprite(26,26),c=N.ramp(...(HUE[+b]||HUE[7])),w=N.ramp(28,46,44),g=N.ramp(215,14,72),y=N.ramp(45,80,64),L=N.ramp(200,30,94),S=(p,k=c,o={sh:2})=>s.part(p,k,o);
  if(a==='gem'){S([[8,5],[18,5],[23,11],[13,23],[3,11]]);s.tone([[8,5],[18,5],[16,11],[10,11]],1);s.tone([[16,11],[23,11],[13,23]],-1)}
  else if(a==='ore'){S([[5,11],[11,5],[18,6],[23,13],[21,21],[6,22],[2,17]],g);[[8,12],[15,10],[13,17]].forEach(p=>s.stamp(p[0],p[1],['.h.','hcc','.d.'],{h:[c,5],c:[c,3],d:[c,2]}))}
  else if(a==='wood'){S([[3,12],[17,5],[23,9],[23,15],[9,22],[3,18]],w);S(N.oval(6.5,16,4.5,5),c,{sh:1});s.stamp(5,15,['dd','dd'],{d:[c,1]})}
  else if(a==='leaf'){S(N.spline([[22,3,1],[20,15],[11,21],[5,19],[5,12],[12,5]]));s.line([[19,6],[4,22]],c,1)}
  else if(a==='cloth'){S([[3,8],[19,4],[23,17],[7,22]]);s.line([[6,10],[18,7]],c,5);s.line([[8,19],[20,16]],c,5);S([[3,8],[8,7],[7,13]],c,{sh:0})}
  else if(a==='yarn'){S(N.oval(13,13,9.5,9.5));s.line([[6,9],[17,20]],c,1);s.line([[9,6],[20,16]],c,1);s.line([[6,17],[17,6]],c,5);s.line([[20,20],[24,23]],c,3)}
  else if(a==='feather'){S(N.spline([[22,3,1],[21,12],[13,20],[7,20],[6,14],[13,6]]));s.line([[20,5],[3,23]],L,2);s.dot(17,15,c,0);s.dot(9,10,c,0)}
  else if(a==='star'){const p=[];for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,k=i%2?5:11;p.push([13+Math.cos(q)*k,13.5+Math.sin(q)*k])}S(p);s.stamp(10,11,['e..e','e..e'],{e:[c,0]})}
  else if(a==='bottle'){S(N.oval(13,16,8,7.5),L);S([[10,5],[16,5],[16,11],[10,11]],L);S([[9,2],[17,2],[17,6],[9,6]],w,{sh:1});s.paint([[4,14],[22,14],[22,24],[4,24]],c);s.stamp(9,13,['w.','w.'],{w:[L,5]})}
  else if(a==='gear'){for(let i=0;i<8;i++){const q=i*Math.PI/4,x=13+Math.cos(q)*9,z=13+Math.sin(q)*9;S(N.oval(x,z,3,3),c,{sh:1})}S(N.oval(13,13,8,8));S(N.oval(13,13,3.4,3.4),N.ramp(230,20,34),{sh:0,hi:0})}
  else if(a==='candy'){S([[2,7],[8,11],[8,15],[2,19]],c,{sh:1});S([[24,7],[18,11],[18,15],[24,19]],c,{sh:1});S(N.oval(13,13,7,6.5));s.line([[10,8],[10,18]],L,4);s.line([[15,8],[15,18]],L,4)}
  else if(a==='cookie'){const k=N.ramp(24,50,30);S(N.oval(13,13,9.5,9));[[9,9],[16,8],[13,14],[8,16],[17,17]].forEach(p=>s.stamp(p[0],p[1],['kk','kk'],{k:[k,3]}))}
  else if(a==='cake'){const r=N.ramp(352,70,56);S([[4,12],[22,12],[22,22],[4,22]],c,{sh:1});S([[3,9],[23,9],[23,14],[20,16],[17,14],[13,17],[9,14],[6,16],[3,14]],L,{sh:0});S(N.oval(13,7,3.4,3.4),r,{sh:1});s.line([[5,19],[20,19]],L,4)}
  else if(a==='dish'){S([[4,13],[22,13],[19,21],[7,21]],c,{sh:1});S(N.spline([[4,13],[7,6],[13,3],[19,6],[22,13]]),y,{sh:1});s.stamp(9,7,['w.w','.w.'],{w:[L,5]});s.stamp(11,16,['w.w','www','.w.'],{w:[L,5]})}
  else if(a==='chest'){S([[3,10],[23,10],[23,22],[3,22]],c,{sh:2});S(N.spline([[3,11,1],[4,5],[13,3],[22,5],[23,11,1]]),c,{sh:1,hi:2});S([[2,10],[24,10],[24,13],[2,13]],y,{sh:0});S([[10,9],[16,9],[16,16],[10,16]],y,{sh:1});s.stamp(12,11,['kk','kk','k.'],{k:[c,0]});s.line([[6,5],[6,21]],y,3);s.line([[20,5],[20,21]],y,3)}
  else if(a==='bag'){S(N.spline([[9,8],[17,8],[23,16],[21,23],[5,23],[3,16]]),c,{sh:3,hi:2});S([[8,3],[18,3],[16,8],[10,8]],c,{sh:1});S([[8,7],[18,7],[18,10],[8,10]],w,{sh:0});s.stamp(11,13,['.yy.','y..y','y..y','.yy.'],{y:[y,4]})}
  else if(a==='tome'){S([[6,3],[23,3],[23,21],[6,21]],L,{sh:0});S([[4,3],[21,3],[21,23],[4,23]],c,{sh:2});s.line([[7,4],[7,22]],c,1);s.stamp(11,8,['..y..','.yyy.','yyyyy','.yyy.','..y..'],{y:[y,4]})}
  else{S(N.oval(8,8,6.5,6.5));S([[10,12],[13,9],[23,19],[20,22]],c,{sh:1});S([[17,20],[20,17],[22,19],[17,23]],c,{sh:1});S(N.oval(7.5,7.5,2.2,2.2),y,{sh:0})}
  return s};
/* 給任務中心畫獎勵圖 */
const icon=id=>{if(id.includes(':'))return mat(id);const s=N.Sprite(30,24),y=N.ramp(45,88,62),d=N.ramp(28,70,46),k=N.ramp(350,72,58);
  if(id==='ticket'){const b=N.ramp(208,62,64),w=N.ramp(208,30,96);s.part([[2,4],[28,4],[28,9],[26,12],[28,15],[28,20],[2,20],[2,15],[4,12],[2,9]],b,{sh:1});for(let i=6;i<19;i+=3)s.stamp(20,i,['w'],{w:[w,5]});s.stamp(8,9,['r.r','rrr','.r.'],{r:[w,5]});s.stamp(22,11,['rr','rr'],{r:[w,5]})}
  else if(id==='gticket'){const w=N.ramp(48,90,90);s.part([[2,4],[28,4],[28,9],[26,12],[28,15],[28,20],[2,20],[2,15],[4,12],[2,9]],y,{sh:2,hi:2});for(let i=6;i<19;i+=3)s.stamp(20,i,['d'],{d:[d,2]});s.stamp(7,7,['...d...','..ddd..','ddddddd','.ddddd.','.dd.dd.','dd...dd'],{d:[d,2]});s.stamp(22,8,['.w.','www','.w.'],{w:[w,5]});s.stamp(23,15,['w'],{w:[w,5]})}
  else if(id==='coupon'){const g=N.ramp(158,56,52),w=N.ramp(150,30,95);s.part([[2,5],[28,5],[28,19],[2,19]],g,{sh:1});s.part([[4,7],[19,7],[19,17],[4,17]],w,{sh:0,line:0});s.stamp(8,8,['..r..','.rrrr','r.r..','.rrr.','..r.r','rrrr.','..r..'],{r:[g,1]});for(let i=7;i<18;i+=3)s.stamp(22,i,['w'],{w:[w,5]})}
  else if(id==='boxkey'){const p=N.ramp(334,70,60),w=N.ramp(45,60,94);s.part([[2,4],[28,4],[28,9],[26,12],[28,15],[28,20],[2,20],[2,15],[4,12],[2,9]],p,{sh:1});s.part([[8,8],[19,8],[19,17],[8,17]],w,{sh:0});s.stamp(11,9,['.kkk.','k...k','...k.','..k..','.....','..k..'],{k:[p,1]});for(let i=6;i<19;i+=3)s.stamp(22,i,['w'],{w:[w,5]})}
  else if(id==='gcoin'){const u=N.ramp(265,60,62),v=N.ramp(255,55,34),m=N.ramp(48,90,82);s.part(N.oval(15,12,10.5,10.5),u,{sh:2,hi:2});s.part(N.oval(15,12,7.5,7.5),v,{sh:0,hi:0,line:0});s.stamp(11,7,['..mmm...','.mm.....','mm......','mm....s.','mm......','mm.....m','.mm...mm','..mmmmm.','...mmm..'],{m:[m,2],s:[m,4]})}
  else if(id==='coin'){s.part(N.oval(15,12,10,10),y,{sh:2,hi:2});s.part(N.oval(15,12,7,7),d,{sh:0,hi:0,line:0});s.part(N.oval(15,12,6.4,6.4),y,{sh:1,line:0});s.stamp(12,8,['..k..','..k..','kkkkk','.kkk.','.k.k.','k...k'],{k:[d,2]})}
  else if(id==='vip'){const p=N.ramp(264,54,60);s.part([[2,5],[28,5],[28,19],[2,19]],p,{sh:1});s.stamp(11,7,['...y...','..yyy..','yyyyyyy','.yyyyy.','.yy.yy.','yy...yy'],{y:[y,4]})}
  else{s.part([[9,3],[20,5],[18,10],[23,13],[17,21],[8,19],[10,13],[6,9]],y,{sh:1});s.stamp(12,10,['r.r','rrr','.r.'],{r:[k,3]})}
  return s};
window.PX_ICON=icon;
/* 寵物小窩：96×60 的像素背景，寵物站在底部中間 */
const ROOM={};
window.PX_ROOM=(id,c)=>{if(window.PN_ROOM)return PN_ROOM(id,c);
  let m=ROOM[id];
  if(id==='room.aurora'||id==='room.mint'){if(!m){const b=document.createElement('canvas');PX_ROOM(id==='room.mint'?'room.candy':'room.snow',b);m=ROOM[id]=document.createElement('canvas');m.width=96;m.height=60;const g=m.getContext('2d');g.drawImage(b,0,0);const im=g.getImageData(0,0,96,60),d=im.data,mint=id==='room.mint';for(let i=0;i<d.length;i+=4){const x=d[i],y=d[i+1],z=d[i+2];if(mint){d[i]=y;d[i+1]=x;d[i+2]=(x+z)/2}else if(z>x+30){const row=i/4/96|0,q=Math.max(0,1-Math.abs(row-14-Math.sin((i/4%96)/9)*6)/12);d[i]=x*.45+60*q;d[i+1]=y*.6+130*q;d[i+2]=z*.7}}g.putImageData(im,0,0)}c.width=96;c.height=60;c.getContext('2d').drawImage(m,0,0);return}
  if(!m){m=ROOM[id]=document.createElement('canvas');m.width=96;m.height=60;const g=m.getContext('2d'),r=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h)},dot=(f,l)=>l.forEach(p=>r(f,p[0],p[1],p[2]||1,p[3]||p[2]||1)),disc=(f,x,y,a,b=a)=>{g.fillStyle=f;for(let j=-b;j<=b;j++){const w=Math.round(a*Math.sqrt(Math.max(0,1-j*j/(b*b||1))));g.fillRect(x-w,y+j,w*2+1,1)}},R=N.rng(id.length*97+id.charCodeAt(5)),n=k=>Math.floor(R()*k),k=id.slice(5);
    if(k==='garden'){r('#a9dff5',0,0,96,60);[[14,9],[60,6],[80,13]].forEach(p=>{disc('#fff',p[0],p[1],7,3);disc('#fff',p[0]+5,p[1]-2,4,3)});disc('#8ed08a',18,40,30,12);disc('#7cc47c',74,41,34,13);r('#7ac46e',0,40,96,20);for(let x=2;x<96;x+=9){r('#fff',x,30,5,12);r('#dfe8ee',x+4,30,1,12);r('#fff',x+1,28,3,2)}r('#fff',0,33,96,2);r('#69b35f',0,42,96,2);for(let i=0;i<22;i++){const x=n(94),y=45+n(14);if(x>30&&x<64)continue;r('#4e9a48',x,y+1,1,2);dot(['#ff8fb0','#ffd04a','#fff','#c79bf0'][i%4],[[x-1,y,3,1],[x,y-1,1,3]])}}
    else if(k==='sea'){r('#8fdcf5',0,0,96,26);disc('#fff3b8',78,9,6);r('#3aa7d8',0,24,96,14);for(let i=0;i<14;i++)r('#bdeafb',n(90),25+n(12),4+n(5),1);r('#fff',0,37,96,2);r('#f5dfa6',0,39,96,21);for(let i=0;i<30;i++)r('#e2c585',n(96),41+n(18),2,1);r('#8a5a34',11,16,3,28);[[4,14,9],[14,14,-8],[7,10,5],[14,10,-4]].forEach(p=>{for(let i=0;i<9;i++)r('#3f9a52',12+(p[2]>0?-i:i),13+Math.round(i*i/ (12+Math.abs(p[2]))),2,3)});disc('#ff8f6b',80,50,3);r('#ff8f6b',76,50,9,1);r('#ff8f6b',80,46,1,9)}
    else if(k==='snow'){r('#5f86c9',0,0,96,60);r('#7fa3dc',0,14,96,24);disc('#dbe8fb',20,42,34,14);disc('#cbdcf6',76,42,36,12);r('#f4f8ff',0,42,96,18);[[14,20],[82,17],[70,25]].forEach(p=>{for(let i=0;i<4;i++){const w=4+i*4;r('#2f6b5a',p[0]-w/2,p[1]+i*5,w,5);r('#f4f8ff',p[0]-w/2,p[1]+i*5,w,2)}r('#6b4a2b',p[0]-1,p[1]+20,3,4)});for(let i=0;i<34;i++)r('#fff',n(96),n(42),1+n(2),1);for(let i=0;i<12;i++)r('#d5e3f8',n(90),46+n(12),5,1)}
    else if(k==='tatami'){r('#f3ead2',0,0,96,40);[[8,4],[54,4]].forEach(p=>{r('#7a5230',p[0]-2,p[1]-2,36,36);r('#fffaf0',p[0],p[1],32,32);for(let i=1;i<4;i++){r('#a97c50',p[0]+i*8-1,p[1],1,32);r('#a97c50',p[0],p[1]+i*8-1,32,1)}});r('#7a5230',0,38,96,3);r('#cbd48e',0,41,96,19);for(let y=43;y<60;y+=2)r('#bcc67c',0,y,96,1);r('#4d6b3c',0,41,96,1);r('#4d6b3c',47,41,2,19);r('#c0392b',42,14,8,14);r('#ffe7a8',44,16,4,10)}
    else if(k==='candy'){r('#ffd9e8',0,0,96,60);for(let x=-10;x<96;x+=16)r('#ffc8de',x,0,8,40);disc('#fff',16,40,16,8);disc('#ffeef6',46,42,18,8);disc('#fff',78,40,20,9);r('#f7a8c8',0,43,96,17);r('#fff',0,43,96,3);for(let x=3;x<96;x+=10)r('#fff',x,46,5,2+x%3);[[12,24,'#ff6f91'],[84,20,'#7bc8f6'],[72,30,'#ffd04a']].forEach(p=>{r('#fff',p[0]-1,p[1],2,20);disc(p[2],p[0],p[1],7);disc('#fff',p[0],p[1],4);disc(p[2],p[0],p[1],2)});for(let i=0;i<20;i++)r(['#ff6f91','#7bc8f6','#ffd04a','#9be39b'][i%4],n(94),50+n(9),2,1)}
    else if(k==='night'){for(let y=0;y<44;y++)r(['#141b46','#1b2357','#242d6a','#33377c','#4a4390'][Math.min(4,y/9|0)],0,y,96,1);for(let i=0;i<40;i++)r(i%5?'#fff':'#ffe27a',n(96),n(38),1,1);disc('#ffe9a8',76,12,8);disc('#1b2357',80,9,7);r('#ffe27a',20,9,5,1);r('#ffe27a',22,7,1,5);disc('#2c3a6e',22,46,34,9);r('#24305f',0,44,96,16);r('#3a4a86',0,44,96,1);for(let i=0;i<10;i++){const x=n(94),y=47+n(11);r('#ffe27a',x,y,1,1)}}
    else if(k==='space'){r('#0e1230',0,0,96,60);for(let i=0;i<50;i++)r(['#fff','#9fb4ff','#ffd8a8'][i%3],n(96),n(44),1,1);disc('#e07a5f',18,15,9);r('#f0a184',11,12,12,2);r('#f0a184',12,18,10,1);r('#f7d9a0',4,15,29,1);r('#c9a86a',6,16,25,1);disc('#7fd1d8',78,24,5);r('#a9e6ea',75,22,5,1);disc('#8f97b5',48,66,64,22);disc('#a8b0cc',48,68,60,22);[[14,54,5],[80,55,6],[64,50,3],[30,50,3]].forEach(p=>{disc('#8790ae',p[0],p[1],p[2],2);r('#c7cde2',p[0]-p[2],p[1]+2,p[2]*2,1)})}
    else{r('#e8c796',0,0,96,40);for(let x=0;x<96;x+=12)r('#d6b27d',x,0,1,40);r('#8a5a34',31,5,34,25);r('#a8e0f5',34,8,28,19);r('#fff',38,12,8,2);r('#7cc47c',34,22,28,5);r('#8a5a34',47,8,2,19);r('#8a5a34',34,17,28,2);r('#d9576b',28,3,6,28);r('#d9576b',62,3,6,28);r('#b8415a',33,3,1,28);r('#b8415a',62,3,1,28);r('#6b4326',0,39,96,2);r('#b98350',0,41,96,19);for(let y=46;y<60;y+=6)r('#a06f40',0,y,96,1);disc('#7fb5e8',48,55,30,5);disc('#a8cff2',48,55,25,3);r('#8a5a34',6,28,14,13);r('#a97047',7,29,12,4);disc('#5aa35a',13,23,5);r('#e07a5f',10,26,7,3)}}
  c.width=96;c.height=60;c.getContext('2d').drawImage(m,0,0)};
/* 把物品、造型或寵物畫到 canvas */
/* v28.12.94 一次要畫很多小圖時：看得到的先畫，最多佔 8 毫秒，剩下的分到後面幾格；畫過的記起來，下次直接貼上 */
window.PX_SOON=(()=>{
  const mem=new Map(),todo=new Map(),later=new WeakMap();let on=false;
  const copy=(s,c)=>{c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)};
  const draw=(c,key,f)=>{const m=mem.get(key);if(m)return copy(m,c);try{f(key.slice(key.indexOf('|')+1),c)}catch(e){return}if(c.width&&c.height&&c.width<=200&&c.height<=200){const k=document.createElement('canvas');copy(c,k);if(mem.size>700)mem.delete(mem.keys().next().value);mem.set(key,k)}};
  const run=()=>{const t=performance.now();for(const [c,[k,f]] of todo){todo.delete(c);if(c.isConnected)draw(c,k,f);if(performance.now()-t>6)break}on=todo.size>0;if(on)next()},next=()=>document.hidden?setTimeout(run,0):requestAnimationFrame(run);
  const eye=window.IntersectionObserver?new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;eye.unobserve(e.target);const j=later.get(e.target);if(!j)return;later.delete(e.target);todo.set(e.target,j);if(!on){on=true;next()}}),{rootMargin:'250px'}):null;
  return(list,type,attr,f)=>{
    const l=[...list],box=l.map(c=>{if(!eye||!c.isConnected)return true;const r=c.getBoundingClientRect();return r.width>0&&r.bottom>-250&&r.top<innerHeight+250}),t=performance.now();
    l.forEach((c,i)=>{const k=type+'|'+c.dataset[attr];if(mem.has(k))return draw(c,k,f);if(box[i]&&performance.now()-t<8)return draw(c,k,f);if(c.width===300&&c.height===150)c.width=c.height=30;if(box[i]){todo.set(c,[k,f]);if(!on){on=true;next()}}else{later.set(c,[k,f]);eye.observe(c)}})}
})();
window.PX_THUMB=(id,c)=>{
  let s;
  if(/^room\./.test(id))return window.PX_ROOM(id,c);
  if(/^mob\./.test(id)){if(window.HN_ART){const m=HN_ART.mob(parseInt(id.slice(4),10),/b$/.test(id));c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0)}return}
  if(/^fish\./.test(id))return window.PX_FISH&&PX_FISH(id.slice(5),c);
  if(/^(crop|rcoin|relic)\./.test(id)){if(!window.VX){if(window.VX_NEED)VX_NEED();throw 0}const k=id.split('.'),z=k[0]==='crop'?VX.fruit(+k[1]):k[0]==='relic'?VX.relic(+k[1]):VX.coin(k[1],{c:0,r:1,b:2,a:3}[k[1][0]]??2);c.width=z.width;c.height=z.height;c.getContext('2d').drawImage(z,0,0);return}
  if(/^top\./.test(id))return window.PX_PART&&PX_PART(id.slice(4),c);
  if(/^(shard|g?ticket|coupon|vip|boxkey|coin)$/.test(id)||id.includes(':'))s=icon(id);
  else{
    const slot=Object.keys(N.ITEMS).find(k=>N.ITEMS[k].some(x=>x[0]===id));if(!slot)return;
    if(slot==='kind')s=N.pet(N.petLookDNA({kind:id,acc:'acc.none',c:0,c2:1,mark:0,eye:0,rare:0}),2);
    else if(slot==='acc')s=N.pet(N.petLookDNA({kind:'pet.cat',acc:id,c:0,c2:1,mark:0,eye:0,rare:0}),2);
    else s=N.doll(N.lookDNA({gender:0,race:'race.human',hair:'hair.ahoge',outfit:'outfit.tee',hat:'hat.none',back:'back.none',hand:'hand.none',hairC:3,skin:0,eye:1,face:0,cloth:2,cloth2:3,[slot]:id}),0);
  }
  c.width=s.W;c.height=s.H;s.canvas?c.getContext('2d').drawImage(s.canvas(),0,0):c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);
};
})();
