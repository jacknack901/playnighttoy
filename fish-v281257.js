/* 頑夜 TOY｜釣魚的圖和港邊動畫 v28.12.57
 * PX_FISH(編號, canvas, 剪影)：畫一條魚或寶箱。PX_SEA：港邊場景，等待、滿網、拉網三種狀態。
 * 這裡只負責畫，釣到什麼由後端決定。圖案全部原創。 */
(function(){
'use strict';
const N=window.PX;if(!N)return;
const R=(h,s,l)=>N.ramp(h,s,l),W=R(205,20,94),K=R(230,24,20),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tex=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
/* 一般魚：身體長、身體高、尾巴、主色、肚子色、花紋 */
const BODY={
  f01:[14,5,6,[190,36,62],[200,24,92],'line'],f02:[13,8,7,[44,34,54],[48,40,84],'scale'],f03:[14,9,7,[215,16,48],[212,14,78],'bar'],f04:[13,4.5,6,[212,58,56],[205,24,94],'dots'],f05:[11,7,6,[20,92,58],[24,94,66],'clown'],f06:[14,6,7,[168,34,48],[196,22,92],'line'],
  f09:[15,6.5,8,[202,56,42],[200,20,93],'wave'],f10:[15,6.5,9,[205,24,68],[205,20,96],'scale'],f12:[14,9.5,7,[225,14,36],[220,12,64],'bar'],f15:[16,7.5,9,[14,56,56],[40,48,90],'gold'],f18:[16.5,8,9,[222,54,34],[210,18,88],'fin'],f19:[16,7.5,7,[42,88,56],[48,92,74],'dragon']
};
function fish(b){
  const s=N.Sprite(46,32),[L,H,T,m,u,p]=b,c=R(...m),d=R(m[0],m[1],m[2]*.72),w=R(...u),x=25,y=16,o=N.oval(x,y,L,H),bx=x-L;
  s.part([[bx+4,y-1],[bx-T+2,y-T],[bx-T+4,y],[bx-T+2,y+T],[bx+4,y+1]].map(q=>[Math.max(1,q[0]),q[1]]),p==='clown'?c:d,{sh:1});
  s.part([[x-L*.45,y-H*.8],[x-L*.1,y-H-4],[x+L*.45,y-H-(p==='fin'?1:3)],[x+L*.5,y-H*.7]],p==='clown'?c:d,{sh:1});
  s.part([[x-L*.2,y+H*.8],[x-L*.35,y+H+3.5],[x+L*.2,y+H*.85]],p==='clown'?c:d,{sh:1});
  s.part(o,c,{sh:2,hi:1,tag:'b'});s.paint([[0,y+H*.28],[46,y+H*.28],[46,32],[0,32]],w,'b');
  if(p==='line')s.line([[bx+3,y],[x+L*.45,y]],d,2,'b');
  if(p==='gold'){s.line([[bx+3,y],[x+L*.45,y-1]],R(46,90,62),4,'b');s.line([[bx+3,y+1],[x+L*.45,y]],R(46,90,62),3,'b')}
  if(p==='bar')for(let i=-2;i<3;i++)s.tone([[x+i*5-1,0],[x+i*5+1.5,0],[x+i*5+1.5,y+H*.5],[x+i*5-1,y+H*.5]],-1,'b');
  if(p==='dots')for(let i=0;i<5;i++)s.dot(x-8+i*4,y,K,2,'b');
  if(p==='wave')for(let i=0;i<6;i++)s.line([[x-11+i*4,y-H],[x-9+i*4,y-3],[x-11+i*4,y-1]],d,1,'b');
  if(p==='scale'||p==='dragon')for(let j=-1;j<2;j++)for(let i=0;i<6;i++)s.dot(x-10+i*3+(j&1?1:0),y+j*3,c,p==='dragon'?5:2,'b');
  if(p==='clown')for(const q of[-6,3])s.part([[x+q-1.5,y-H+1],[x+q+1.5,y-H+1],[x+q+2,y],[x+q+1.5,y+H-1],[x+q-1.5,y+H-1],[x+q-2,y]],W,{sh:1,line:0});
  if(p==='dragon'){s.line([[x+L-1,y+3],[x+L+3,y+7]],c,2);s.line([[x+L-3,y+4],[x+L-1,y+9]],c,2)}
  if(p==='fin')for(let i=0;i<4;i++){s.dot(bx+3+i*2,y-3,R(48,90,60),4);s.dot(bx+3+i*2,y+3,R(48,90,60),4)}
  s.line([[x+L*.42,y-H*.45],[x+L*.36,y],[x+L*.42,y+H*.45]],d,1,'b');s.part([[x-1,y+1],[x+4,y+1],[x,y+5]],d,{sh:0,hi:0});
  s.stamp(Math.round(x+L*.62),Math.round(y-H*.3)-1,['wk','kk'],{w:[W,5],k:[K,0]});return s;
}
const ODD={
  f07(){const s=N.Sprite(46,32),c=R(32,42,42),w=R(40,44,76);s.part(N.spline([[42,15,1],[36,10],[25,12],[14,18],[4,13,1],[6,20],[14,25],[26,20],[37,20]]),c,{tag:'b'});s.paint([[14,22],[26,17],[40,17],[40,32],[14,32]],w,'b');for(let i=0;i<6;i++)s.dot(12+i*4,19-i,c,1);s.line([[40,17],[44,21]],c,1);s.line([[39,18],[41,23]],c,1);s.stamp(36,13,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f08(){const s=N.Sprite(46,32),c=R(345,50,78);s.part([[2,10],[14,6],[14,26],[2,22],[6,16]],c,{sh:1});s.part(N.oval(19,16,13,6.5),c);s.part(N.oval(32,16,5,5),c);for(let i=0;i<4;i++)s.line([[35,12+i*2.6],[40,10+i*4],[44,12+i*3]],c,2);[[12,13],[17,18],[22,13],[25,18]].forEach(p=>s.stamp(p[0],p[1],['rr'],{r:[R(345,58,52),3]}));s.stamp(32,13,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f11(){const s=N.Sprite(46,32),c=R(46,64,60),w=R(48,30,96);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;s.line([[24+Math.cos(a)*10,16+Math.sin(a)*10],[24+Math.cos(a)*14.5,16+Math.sin(a)*14.5]],c,1)}s.part([[14,16],[5,10],[7,16],[5,22]],c,{sh:1});s.part(N.oval(24,16,11.5,11.5),c,{tag:'b'});s.paint([[0,18],[46,18],[46,32],[0,32]],w,'b');[[18,9],[24,7],[21,13],[28,11]].forEach(p=>s.stamp(p[0],p[1],['dd','dd'],{d:[R(28,50,34),3]}));s.stamp(29,12,['wwk','wkk','.k.'],{w:[W,5],k:[K,0]});s.stamp(33,18,['rr','rr'],{r:[R(350,60,66),3]});s.part([[19,18],[14,21],[20,23]],c,{sh:0});return s},
  f13(){const s=N.Sprite(46,32),c=R(212,20,84);s.part(N.spline([[44,11,1],[38,7],[28,9],[17,17],[8,21],[1,27,1],[9,25],[19,22],[30,14],[39,14]]),c);s.line([[36,8],[27,10],[16,18],[8,22]],R(212,30,60),2);s.line([[38,13],[43,12]],K,1);s.stamp(36,9,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f14(){const s=N.Sprite(46,32),c=R(2,64,58);[[-13,27],[-8,30],[-2,29],[3,29],[9,30],[14,27]].forEach((p,i)=>s.part(N.spline([[20+i*1.4,16],[23+p[0],p[1]-6],[23+p[0]+(i<3?-3:3),p[1],1],[25+p[0]*.8,p[1]-3],[25+i,17]]),c,{sh:1}));s.part(N.oval(23,11,10,9.5),c,{hi:2});s.stamp(18,11,['wk','kk'],{w:[W,5],k:[K,0]});s.stamp(26,11,['wk','kk'],{w:[W,5],k:[K,0]});s.stamp(22,15,['dd'],{d:[c,1]});s.stamp(15,14,['rr'],{r:[R(350,80,76),4]});s.stamp(29,14,['rr'],{r:[R(350,80,76),4]});return s},
  f16(){const s=N.Sprite(46,32),c=R(208,24,58),d=R(210,26,42);s.part([[20,9],[17,0],[24,1],[27,8]],d,{sh:1});s.part([[20,23],[17,31],[24,31],[27,24]],d,{sh:1});s.part([[14,7],[9,10],[8,16],[9,22],[14,25]],d,{sh:1});s.part(N.oval(25,16,13,11),c,{tag:'b',sh:3});s.paint([[0,19],[46,19],[46,32],[0,32]],R(205,18,86),'b');[[19,12],[23,9],[27,15],[17,17]].forEach(p=>s.stamp(p[0],p[1],['ll'],{l:[R(205,18,86),4]}));s.stamp(32,12,['wk','kk'],{w:[W,5],k:[K,0]});s.stamp(36,17,['dd'],{d:[d,0]});s.part([[26,15],[22,17],[26,20]],d,{sh:0});return s},
  f17(){const s=N.Sprite(46,32),c=R(262,36,34),y=R(52,96,66);s.part([[11,17],[3,11],[5,17],[3,24]],c,{sh:1});s.part([[17,9],[22,4],[27,8]],c,{sh:1});s.part(N.oval(23,18,12.5,10),c);s.line([[27,8],[31,3],[37,3],[40,7]],R(262,24,60),3);s.part(N.oval(40,9,3.5,3.5),y,{sh:0,hi:2});s.part([[27,19],[36,17],[35,24],[28,25]],R(340,50,24),{sh:0,hi:0});s.stamp(28,19,['w.w.w'],{w:[W,5]});s.stamp(28,23,['.w.w'],{w:[W,5]});s.stamp(27,12,['yyk','ykk'],{y:[y,5],k:[K,0]});return s},
  f20(){const s=N.Sprite(46,32),c=R(236,48,38),g=R(178,86,66);s.part([[9,14],[1,5],[6,7],[9,3],[13,12]],c,{sh:1});s.part([[8,14],[14,8],[26,6],[38,9],[44,17],[40,25],[27,28],[14,24]],c,{tag:'b',sh:3});s.paint([[12,21],[46,20],[46,32],[12,32]],R(205,34,80),'b');s.part([[24,22],[19,30],[29,26]],c,{sh:1});for(let i=0;i<4;i++)s.line([[27+i*4,23],[26+i*4,26]],R(215,30,60),2,'b');[[14,13],[18,10],[23,13],[28,9],[32,13],[20,16]].forEach((p,i)=>i%2?s.dot(p[0],p[1],g,5):s.stamp(p[0]-1,p[1]-1,['.g.','ggg','.g.'],{g:[g,4]}));s.stamp(37,15,['wk','kk'],{w:[W,5],k:[K,0]});s.line([[34,1],[36,5]],g,4);s.line([[40,1],[37,5]],g,4);return s},
  shell(){const s=N.Sprite(26,26),c=R(22,74,74);s.part([[10,20],[16,20],[18,24],[8,24]],c,{sh:1});s.part([[13,21],[3,14],[3,8],[7,4],[13,2],[19,4],[23,8],[23,14]],c);[[13,3],[8,5],[18,5],[4,10],[22,10]].forEach(p=>s.line([[13,20],p],c,2));return s},
  chest(){const s=N.Sprite(46,32),w=R(26,52,44),y=R(45,88,60);s.part([[9,14],[37,14],[37,28],[9,28]],w);s.part([[9,14],[10,8],[15,4],[31,4],[36,8],[37,14]],w,{hi:2});for(const x of[13,31])s.part([[x-1.5,5],[x+1.5,5],[x+1.5,28],[x-1.5,28]],y,{sh:0});s.line([[9,14],[36,14]],y,3);s.part([[20,12],[26,12],[26,19],[20,19]],y,{sh:1});s.stamp(22,14,['kk','.k'],{k:[K,0]});return s}
};
const memo={};
const get=(id,dark)=>{const k=id+(dark?'d':'');if(memo[k])return memo[k];let c=tex(BODY[id]?fish(BODY[id]):(ODD[id]||(()=>fish(BODY.f01)))());if(dark){const g=c.getContext('2d');g.globalCompositeOperation='source-in';g.fillStyle='#a8b7d4';g.fillRect(0,0,c.width,c.height)}return memo[k]=c};
window.PX_FISH=(id,c,dark)=>{const s=get(id,dark);c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)};

/* ---- 港邊 ---- */
const SW=320,SH=150,SEA=78,NX=226,rnd=N.rng(9),wave=Array.from({length:46},()=>[rnd()*SW,SEA+6+rnd()*66,3+rnd()*8,rnd()*6]),star=Array.from({length:34},()=>[rnd()*SW,rnd()*50,rnd()*9]),deep=['f01','f04','f09','f12','f14','f05','f16'].map((id,i)=>({id,x:rnd()*SW,y:SEA+26+i*6,v:(i%2?1:-1)*(.16+rnd()*.24)}));
let el=null,o=null,raf=0,last=0,doll=null,dollKey='';
/* o：{mode:'idle'|'wait'|'full'|'pull', from, to, now(), night, look, n} */
function draw(t){
  const g=el.getContext('2d'),F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},night=o.night,p=o.mode==='full'||o.mode==='pull'?1:o.mode==='wait'?Math.max(0,Math.min(1,(o.now()-o.from)/(o.to-o.from))):0;
  const sky=night?['#141c46','#1c2a5e','#2b3c78','#42558f']:['#8fd6f2','#a9e1f6','#c6edfa','#e2f7fb'];sky.forEach((c,i)=>F(c,0,i*20,SW,30));
  if(night){star.forEach(q=>F((t/500+q[2])%9<1.4?'#fff':'#b9c6ee',q[0],q[1],1,1));F('#fff2b8',262,12,16,16);F('#fff2b8',260,15,20,10);F(sky[0],258,10,12,12)}else{F('#ffe28a',264,12,18,18);F('#ffe28a',261,15,24,12);[[20,16],[120,9],[196,24]].forEach(([x,y],i)=>{const q=(x+t/(160+i*50))%(SW+50)-50;F('#fff',q,y+4,38,6);F('#fff',q+7,y,20,6)})}
  F(night?'#22345f':'#a9dcc4',0,SEA-12,120,12);F(night?'#22345f':'#a9dcc4',16,SEA-19,70,8);F(night?'#1b2a52':'#8ccfa6',240,SEA-9,80,9);
  // 燈塔
  F('#f4f0e6',282,SEA-38,12,31);F('#d9534f',282,SEA-30,12,6);F('#d9534f',282,SEA-17,12,6);F('#39476e',280,SEA-41,16,4);F(night?'#fff2a8':'#fffbe0',284,SEA-48,8,7);F('#39476e',283,SEA-51,10,3);if(night&&(t/900|0)%3===0){g.fillStyle='rgba(255,242,168,.22)';g.beginPath();g.moveTo(284,SEA-45);g.lineTo(120,SEA-62);g.lineTo(120,SEA-24);g.fill()}
  const se=night?['#1f4a86','#1a3f77','#163567','#122b56']:['#4fb6e0','#3ea4d4','#3092c4','#2580b2'];se.forEach((c,i)=>F(c,0,SEA+i*18,SW,20));F(night?'#5b8cc4':'#d8f4fc',0,SEA,SW,1);
  wave.forEach(w=>F(night?'#3a6aa8':'#8ad4ee',(w[0]+Math.sin(t/900+w[3])*5+SW)%SW,w[1],w[2],1));
  // 水底魚影：快滿時往網子聚集
  const cnt=o.mode==='idle'?3:2+Math.round(p*5);g.globalAlpha=night?.75:.5;deep.slice(0,cnt).forEach((d,i)=>{const near=p>.15&&i<cnt-2,cx=near?NX+Math.sin(t/(900+i*130)+i*2)*22:((d.x+d.v*t/16)%(SW+60)+SW+60)%(SW+60)-30,cy=near?SEA+30+((i*9)%22)+Math.sin(t/700+i)*2:d.y,dir=near?Math.cos(t/(900+i*130)+i*2):d.v,s=dark(d.id);g.save();g.translate(Math.round(cx),Math.round(cy));g.scale(dir>0?.55:-.55,.55);g.drawImage(s,-23,-16);g.restore()});g.globalAlpha=1;
  // 網子：滿的時候晃動，拉網時往上提
  if(o.mode!=='idle'){const lift=o.mode==='pull'?10+Math.abs(Math.sin(t/260))*9:0,sh=o.mode==='full'?Math.round(Math.sin(t/110)*1.5):0,y=SEA+4-lift+Math.sin(t/600)*1.5,x=NX+sh,hgt=40;
    g.strokeStyle=night?'rgba(220,230,255,.75)':'rgba(255,255,255,.85)';g.lineWidth=1;g.beginPath();for(let i=0;i<=6;i++){const a=x-30+i*10;g.moveTo(a+.5,y);g.quadraticCurveTo(x+(a-x)*.9,y+hgt*.7,x+(a-x)*.35+.5,y+hgt)}for(let j=1;j<5;j++){const w=30-j*j*1.1;g.moveTo(x-w,y+j*8.5);g.quadraticCurveTo(x,y+j*8.5+5,x+w,y+j*8.5)}g.stroke();
    for(let i=0;i<7;i++){const a=x-32+i*10.6,b=y-3+Math.sin(t/420+i)*1.4;F('#7a2a22',a-1,b-1,7,6);F(i%2?'#fff4dc':'#ef5a4a',a,b,5,4)}
    if(o.mode==='full'||o.mode==='pull')for(let i=0;i<7;i++){const q=(t/(o.mode==='pull'?380:700)+i/7)%1;F('#e8fbff',x-32+i*10+Math.sin(i*7)*4,SEA+2-q*(o.mode==='pull'?26:12),2,3)}
    // 纜繩
    g.strokeStyle='#e9d6a6';g.lineWidth=2;g.beginPath();g.moveTo(108,SEA-14);g.quadraticCurveTo(160,SEA+(o.mode==='pull'?-16:4),x-32,y);g.stroke();
    if(o.mode==='full'&&(t/420|0)%2){F('#1d2b4f',NX-7,SEA-34,14,22);F('#ffd04a',NX-5,SEA-32,10,18);F('#1d2b4f',NX-1,SEA-30,3,8);F('#1d2b4f',NX-1,SEA-19,3,3)}}
  // 碼頭
  for(const x of[18,58,98]){F('#5a3b22',x,SEA+2,8,48);F('#7a5231',x+1,SEA+2,3,48);F(night?'#5b8cc4':'#d8f4fc',x-2,SEA+34,12,1)}
  F('#4a3019',0,SEA-2,118,10);for(let i=0;i<10;i++){F(i%2?'#b9834a':'#c9935a',i*12-2,SEA-4,11,8);F('#8a5c31',i*12-2,SEA+2,11,2)}
  F('#6b4a2b',104,SEA-18,7,16);F('#8a6238',104,SEA-18,3,16);F('#c9935a',14,SEA-18,20,14);F('#8a5c31',14,SEA-12,20,2);F('#5a3b22',14,SEA-18,1,14);F('#5a3b22',33,SEA-18,1,14);
  if(o.look){const k=JSON.stringify(o.look);if(k!==dollKey){dollKey=k;try{const d=N.lookDNA(o.look);doll=[0,1].map(i=>tex(N.doll(d,i)))}catch(e){doll=null}}if(doll){const m=o.mode==='pull'?Math.round(Math.sin(t/260)*3):0;g.drawImage(doll[(t/(o.mode==='pull'?260:620)|0)%2],44+m,SEA-60)}}
}
const dark=id=>{const k=id+'s';if(memo[k])return memo[k];const c=tex(BODY[id]?fish(BODY[id]):ODD[id]()),g=c.getContext('2d');g.globalCompositeOperation='source-in';g.fillStyle='#0b1c42';g.fillRect(0,0,c.width,c.height);return memo[k]=c};
function loop(t){raf=0;if(!el||!el.isConnected)return;if(!document.hidden&&t-last>70){last=t;draw(t)}raf=requestAnimationFrame(loop)}
window.PX_SEA=(c,opt)=>{el=c;o=opt;c.width=SW;c.height=SH;draw(performance.now());if(!still&&!raf)raf=requestAnimationFrame(loop)};
})();
