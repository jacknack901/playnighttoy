/* 頑夜 TOY｜釣魚的圖和大魚池 v28.12.62
 * PX_FISH(編號, canvas, 剪影)：畫一條魚或寶箱。POND：大家一起釣魚的池塘。
 * 這裡只負責畫，釣到什麼由後端決定。圖案全部原創。 */
(function(){
'use strict';
const N=window.PX;if(!N)return;
const R=(h,s,l)=>N.ramp(h,s,l),W=R(205,20,94),K=R(230,24,20),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tex=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.k=s.k||1;s.canvas?c.getContext('2d').drawImage(s.canvas(),0,0):c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
/* 一般魚：身體長、身體高、尾巴、主色、肚子色、花紋 */
const BODY={
  f01:[14,5,6,[190,36,62],[200,24,92],'line'],f02:[13,8,7,[44,34,54],[48,40,84],'scale'],f03:[14,9,7,[215,16,48],[212,14,78],'bar'],f04:[13,4.5,6,[212,58,56],[205,24,94],'dots'],f05:[11,7,6,[20,92,58],[24,94,66],'clown'],f06:[14,6,7,[168,34,48],[196,22,92],'line'],
  f09:[15,6.5,8,[202,56,42],[200,20,93],'wave'],f10:[15,6.5,9,[205,24,68],[205,20,96],'scale'],f12:[14,9.5,7,[225,14,36],[220,12,64],'bar'],f15:[16,7.5,9,[14,56,56],[40,48,90],'gold'],f18:[16.5,8,9,[222,54,34],[210,18,88],'fin'],f19:[16,7.5,7,[42,88,56],[48,92,74],'dragon'],
  /* v28.12.95 */
  f21:[14,5,7,[82,24,40],[58,34,86],'line'],f22:[15.5,6,5,[30,22,30],[40,24,66],'dots'],f23:[13.5,6.5,7,[2,66,56],[8,60,86],'line'],f24:[17,3.8,6,[214,52,40],[205,16,94],'line'],f25:[10.5,8,6,[222,78,54],[50,90,60],'bar'],f26:[14,5.5,7,[96,26,52],[56,60,84],'spot'],
  f29:[16,6.5,8,[205,14,60],[205,14,95],'spot'],f30:[16,7.5,8,[72,28,44],[60,36,80],'scale'],f31:[11,10,5,[46,88,60],[48,40,94],'bar'],f33:[13.5,8,6,[10,60,50],[24,50,82],'bar'],f37:[15.5,7.5,9,[18,20,95],[20,20,98],'koi'],f38:[16,9.5,7,[70,30,36],[56,36,72],'spot'],f39:[16.5,7,10,[168,68,42],[54,90,62],'dots'],f49:[13,10,6,[44,90,56],[50,90,86],'scale'],f47:[16,7.5,9,[340,72,62],[190,70,76],'rain'],
  /* v28.12.99 */
  f51:[9,3.6,5,[80,30,46],[70,30,84],'line'],f52:[8,4.4,5,[60,34,56],[50,30,88],'scale'],f53:[14.5,6.5,8,[44,82,56],[46,70,84],'scale'],f54:[14,5.6,8,[206,34,58],[48,60,86],'line'],f59:[13,6,7,[4,56,60],[40,70,84],'line'],f60:[16.5,5.4,10,[224,50,34],[208,20,88],'fin'],f64:[14,12,6,[212,26,40],[206,20,72],'spot'],f65:[11.5,10,6,[222,40,24],[44,90,66],'bar'],f69:[15.5,8,10,[188,60,76],[200,40,96],'rain']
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
  if(p==='spot')for(let j=-1;j<2;j++)for(let i=0;i<5;i++)s.stamp(Math.round(x-11+i*4.4+(j&1?2:0)),Math.round(y+j*3.4-1),['dd','dd'],{d:[d,1]});
  if(p==='koi')[[-9,-4,7,6],[1,-6,8,6],[-3,1,5,4]].forEach(q=>s.paint([[x+q[0],y+q[1]],[x+q[0]+q[2],y+q[1]-1],[x+q[0]+q[2]+1,y+q[1]+q[3]],[x+q[0]-1,y+q[1]+q[3]+1]],R(8,82,56),'b'));
  if(p==='rain')[[-13,2],[-8,44],[-3,130],[2,196],[7,268]].forEach(q=>s.paint([[x+q[0],0],[x+q[0]+5,0],[x+q[0]+5,32],[x+q[0],32]],R(q[1],78,64),'b'));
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
  f27(){const s=N.Sprite(46,32),c=R(16,60,70);s.part(N.spline([[36,12,1],[28,8],[18,10],[10,16],[6,24,1],[12,24],[18,19],[28,18],[36,16]]),c,{tag:'b'});for(let i=0;i<4;i++)s.line([[14+i*5,18-i*1.6],[16+i*5,11]],c,2,'b');s.part([[8,22],[2,20],[1,27],[7,28]],c,{sh:1});for(let i=0;i<4;i++)s.line([[18+i*4,18],[16+i*4,24]],c,1);s.line([[36,12],[45,5]],c,1);s.line([[36,14],[45,10]],c,1);s.stamp(32,11,['kk','kk'],{k:[K,0]});return s},
  f28(){const s=N.Sprite(46,32),c=R(10,76,54);for(const q of[-1,1]){for(let i=0;i<3;i++)s.line([[23+q*9,19+i*2],[23+q*(16+i),20+i*4]],c,1);s.line([[23+q*8,15],[23+q*15,9]],c,2);s.part([[23+q*12,9],[23+q*14,3],[23+q*17,6],[23+q*20,3],[23+q*20,10],[23+q*16,12]],c,{sh:1})}s.part(N.oval(23,19,11.5,7.5),c,{hi:2,sh:3});s.line([[20,12],[19,8]],c,1);s.line([[26,12],[27,8]],c,1);s.stamp(18,6,['wk','kk'],{w:[W,5],k:[K,0]});s.stamp(26,6,['wk','kk'],{w:[W,5],k:[K,0]});s.stamp(21,20,['d..d','.dd.'],{d:[c,0]});return s},
  f32(){const s=N.Sprite(46,32),c=R(214,56,50),w=R(196,40,80);s.part([[10,16],[2,8],[5,16],[2,26]],c,{sh:1});s.part(N.oval(25,17,16,5),c,{tag:'b'});s.paint([[0,19],[46,19],[46,32],[0,32]],R(205,24,94),'b');s.part([[28,15],[18,2],[10,3],[20,16]],w,{sh:1});s.part([[27,19],[18,29],[12,29],[20,19]],w,{sh:1});for(let i=0;i<3;i++)s.line([[25-i*2,14],[16-i*2,4+i]],w,1);s.stamp(35,14,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f34(){const s=N.Sprite(46,32),c=R(46,22,34);s.part(N.spline([[44,12,1],[38,7],[29,9],[24,16],[17,20],[9,17],[2,20,1],[8,24],[18,27],[28,22],[33,15],[40,16]]),c,{tag:'b'});s.paint([[8,22],[20,23],[32,17],[44,14],[44,32],[8,32]],R(48,54,76),'b');s.stamp(38,10,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f35(){const s=N.Sprite(46,32),c=R(202,66,78);for(let i=0;i<6;i++)s.line([[14+i*3.6,16],[13+i*3.6+(i%2?2:-1),23],[14+i*3.6,30]],c,3);s.part(N.spline([[10,17,1],[11,8],[23,2],[35,8],[36,17,1],[30,15],[23,18],[16,15]]),c,{hi:3});s.stamp(18,10,['kk','kk'],{k:[K,0]});s.stamp(26,10,['kk','kk'],{k:[K,0]});s.stamp(21,13,['r..r','.rr.'],{r:[R(330,56,56),2]});return s},
  f36(){const s=N.Sprite(46,32),c=R(36,82,58);s.part(N.spline([[20,9],[27,8],[31,14],[29,21],[24,25],[24,29],[20,30],[18,27],[21,27],[19,21],[22,15]]),c,{tag:'b'});s.part([[30,13],[35,15],[30,20]],c,{sh:1});s.part([[17,4],[24,2],[28,6],[25,12],[18,11],[9,10],[9,7],[16,7]],c,{sh:1});for(let i=0;i<4;i++)s.line([[21,14+i*3],[28,13+i*3]],c,1,'b');s.stamp(20,5,['wk','kk'],{w:[W,5],k:[K,0]});s.line([[24,2],[26,0]],c,4);return s},
  f40(){const s=N.Sprite(46,32),c=R(222,30,44);s.line([[12,17],[1,25]],c,1);s.part([[42,16],[30,5],[22,1],[17,10],[9,16],[17,22],[22,31],[30,27]],c,{hi:2,sh:3});[[24,10],[29,16],[23,21],[18,16]].forEach(p=>s.stamp(p[0],p[1],['ll'],{l:[R(200,40,80),4]}));s.stamp(35,12,['wk','kk'],{w:[W,5],k:[K,0]});s.stamp(35,18,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f41(){const s=N.Sprite(46,32),g=R(120,38,52),b=R(34,50,44);s.part([[30,20],[36,29],[29,30],[24,22]],g,{sh:1});s.part([[13,20],[7,28],[13,28],[19,22]],g,{sh:1});s.part(N.oval(38,13,5.5,5),g);s.part([[7,17],[2,20],[8,21]],g,{sh:0});s.part(N.spline([[7,20,1],[10,9],[21,4],[31,9],[35,20,1],[21,23]]),b,{hi:2,sh:3});[[15,12],[22,9],[28,13],[20,16]].forEach(p=>s.stamp(p[0],p[1],['.dd.','dddd','.dd.'],{d:[b,1]}));s.stamp(39,11,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f42(){const s=N.Sprite(46,32),c=R(220,58,40);s.part([[7,18],[1,10],[4,18],[1,27]],c,{sh:1});s.part([[12,15],[11,3],[18,1],[27,4],[31,14]],R(232,60,52),{sh:2});for(let i=0;i<4;i++)s.dot(15+i*4,7+(i%2)*2,c,1);s.part(N.oval(20,18,14.5,5),c,{tag:'b'});s.paint([[0,20],[46,20],[46,32],[0,32]],R(205,18,88),'b');s.part([[33,16],[46,14],[33,19]],c,{sh:0});s.part([[20,21],[17,29],[24,22]],c,{sh:0});s.stamp(29,15,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f43(){const s=N.Sprite(46,32),c=R(24,60,46);for(let i=0;i<5;i++)s.line([[34,10+i*3],[40,8+i*4],[45,9+i*3.6]],c,2);s.part([[8,16],[3,6],[18,6]],c,{sh:1});s.part([[8,16],[3,27],[18,26]],c,{sh:1});s.part(N.oval(19,16,15,8),c,{hi:2,sh:3});for(let i=0;i<5;i++)s.line([[9+i*5,11],[11+i*5,20]],R(40,60,80),3);s.stamp(31,13,['wwk','wkk'],{w:[W,5],k:[K,0]});return s},
  f44(){const s=N.Sprite(46,32),c=R(208,18,48);s.part([[8,16],[1,6],[5,16],[2,24]],c,{sh:1});s.part([[17,12],[19,2],[26,11]],c,{sh:1});s.part([[22,20],[16,30],[28,22]],c,{sh:1});s.part(N.oval(21,16,15,6),c,{tag:'b'});s.paint([[0,18],[46,18],[46,32],[0,32]],R(205,14,92),'b');s.part([[35,12],[39,3],[43,4],[42,16],[43,27],[39,28],[35,20]],c,{sh:1});s.stamp(39,4,['kk','kk'],{k:[K,0]});s.stamp(39,25,['kk','kk'],{k:[K,0]});for(let i=0;i<3;i++)s.line([[29+i*2,13],[29+i*2,18]],c,0,'b');return s},
  f45(){const s=N.Sprite(46,32),c=R(354,66,46);for(let i=0;i<6;i++)s.line([[30,9+i*2.6],[37,5+i*4.4],[45,3+i*5+(i%2?2:-1)]],c,2);s.part([[2,16],[10,4],[17,10],[17,22],[10,29]],c,{sh:1});s.part(N.oval(22,16,12,7.5),c,{hi:2});s.stamp(26,12,['.yy.','yykk','yykk','.yy.'],{y:[R(50,96,72),5],k:[K,0]});[[12,13],[16,18],[20,12]].forEach(p=>s.stamp(p[0],p[1],['ll'],{l:[c,5]}));return s},
  f46(){const s=N.Sprite(46,32),c=R(218,30,34);s.part([[8,13],[1,3],[7,6],[10,2],[13,11]],c,{sh:1});s.part(N.spline([[7,14,1],[16,8],[30,6],[42,10],[45,17],[40,25],[26,28],[13,22]]),c,{tag:'b',sh:3,hi:2});s.paint([[14,22],[46,18],[46,32],[14,32]],R(205,18,90),'b');for(let i=0;i<5;i++)s.line([[26+i*4,22],[24+i*4,27]],R(210,20,66),1,'b');s.part([[26,20],[16,31],[23,30],[31,23]],R(205,18,86),{sh:2});s.stamp(37,15,['wk','kk'],{w:[W,5],k:[K,0]});s.line([[34,5],[32,1]],R(196,60,84),5);s.line([[36,5],[39,1]],R(196,60,84),5);return s},
  f48(){const s=N.Sprite(46,32),c=R(268,60,72),y=R(50,96,76);for(let i=0;i<7;i++)s.line([[12+i*3.6,17],[10+i*3.8+(i%2?2:-2),24],[12+i*3.6,31]],i%2?y:c,4);s.part(N.spline([[7,18,1],[8,9],[23,3],[38,9],[39,18,1],[31,15],[23,19],[15,15]]),c,{hi:3});s.part([[16,4],[18,0],[21,3],[23,0],[25,3],[28,0],[30,4]],y,{sh:1});s.stamp(17,10,['kk','kk'],{k:[K,0]});s.stamp(27,10,['kk','kk'],{k:[K,0]});s.stamp(21,13,['r..r','.rr.'],{r:[R(330,60,60),2]});[[12,12],[33,12]].forEach(p=>s.dot(p[0],p[1],y,5));return s},
  f50(){const s=N.Sprite(46,32),c=R(176,56,40),y=R(46,92,60);s.part(N.spline([[38,15,1],[31,12],[25,17],[20,25],[11,26],[5,20],[8,12],[2,8,1],[1,16],[2,26],[10,31],[22,31],[29,24],[33,20],[38,21]]),c,{tag:'b'});for(let i=0;i<5;i++)s.stamp(6+i*5,[24,27,28,26,20][i],['.g','gg'],{g:[y,4]});s.part([[31,10],[37,6],[44,10],[45,16],[40,20],[33,18]],c,{hi:2});s.line([[35,8],[32,1]],y,4);s.line([[38,7],[38,0]],y,4);s.line([[43,17],[46,22]],y,4);s.line([[41,18],[42,25]],y,4);s.stamp(38,10,['yyk','ykk'],{y:[y,5],k:[K,0]});return s},
  f55(){const s=N.Sprite(46,32),c=R(14,82,60),p=[];for(let i=0;i<10;i++){const a=i*.628-1.57,q=i%2?6.4:14.6;p.push([23+Math.cos(a)*q,17+Math.sin(a)*q])}s.part(N.spline(p),c,{hi:2,sh:2});for(let i=0;i<5;i++){const a=i*1.257-1.57;for(let j=4;j<12;j+=3)s.dot(23+Math.cos(a)*j-.5,17+Math.sin(a)*j-.5,W,5)}s.stamp(20,15,['k..k','....','.kk.'],{k:[K,0]});return s},
  f56(){const s=N.Sprite(46,32),c=R(34,44,72);s.part(N.spline([[5,15],[13,7],[23,4],[33,7],[41,15],[34,17],[12,17]]),c,{hi:2,sh:2});s.part(N.spline([[5,17],[12,19],[34,19],[41,17],[33,26],[23,28],[13,26]]),c,{sh:2});for(let i=0;i<5;i++)s.line([[23,5],[11+i*6,16]],c,2);s.stamp(18,16,['kk....kk'],{k:[K,0]});s.stamp(22,20,['rr'],{r:[R(350,60,66),4]});return s},
  f57(){const s=N.Sprite(46,32),c=R(28,52,62),h=R(10,74,58);for(let i=0;i<3;i++)s.line([[28+i*3,22],[32+i*4,30]],h,2);s.part([[30,20],[38,17],[43,21],[38,25],[31,25]],h,{sh:1});s.part(N.spline([[32,24],[29,10],[20,4],[9,7],[4,16],[8,25],[20,28]]),c,{sh:3,hi:2});for(let i=0;i<34;i++){const a=i*.34,q=i*.26;s.dot(17+Math.cos(a)*q-.5,16+Math.sin(a)*q-.5,c,1)}s.line([[34,17],[35,11]],h,2);s.line([[38,17],[40,11]],h,2);s.stamp(34,9,['wk'],{w:[W,5],k:[K,0]});s.stamp(39,9,['wk'],{w:[W,5],k:[K,0]});return s},
  f58(){const s=N.Sprite(46,32),c=R(36,34,56),d=R(36,34,42);s.part([[9,16],[2,9],[4,16],[2,24]],c,{sh:1});s.part(N.oval(25,16,17,13),d,{sh:1});s.part(N.oval(25,16,15,9.6),c,{hi:1,sh:2});[[17,12],[25,20],[30,11],[20,19],[13,16]].forEach(p=>s.stamp(p[0],p[1],['ll','ll'],{l:[R(30,40,74),4]}));s.stamp(34,9,['wk','kk'],{w:[W,5],k:[K,0]});s.stamp(37,14,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f61(){const s=N.Sprite(46,32),c=R(20,46,74);for(let i=0;i<5;i++)s.line([[33,11+i*2.6],[39,8+i*4],[45,8+i*4.2]],c,2);s.part([[5,16],[9,4],[30,8],[30,24],[9,28]],R(12,40,86),{sh:1});s.part(N.oval(19,16,14,7),c,{hi:2,sh:2});for(let i=0;i<4;i++)s.stamp(9+i*5,12+(i%2)*4,['dd'],{d:[R(8,50,46),2]});s.part(N.oval(32,16,4.6,5),c);s.stamp(31,13,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f62(){const s=N.Sprite(46,32),c=R(6,78,48);for(let i=0;i<4;i++)s.line([[18+i*4,20],[15+i*4,28]],c,2);s.part([[4,12],[1,6],[3,18],[2,24],[9,19]],c,{sh:1});s.part(N.spline([[8,16],[13,11],[24,9],[33,11],[37,16],[32,21],[22,22],[13,20]]),c,{hi:2,sh:3,tag:'b'});for(let i=0;i<4;i++)s.line([[13+i*5,11],[12+i*5,20]],c,1,'b');s.line([[36,14],[45,3]],c,3);s.line([[36,15],[45,8]],c,3);s.part([[34,20],[41,20],[45,25],[39,27],[35,24]],c,{sh:1});s.stamp(33,11,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f63(){const s=N.Sprite(46,32),c=R(14,62,58);for(let i=0;i<8;i++)s.line([[12+i*3,12],[6+i*4,1+Math.abs(i-4)]],i%2?W:c,2);for(let i=0;i<5;i++)s.line([[18+i*3,20],[13+i*5,31]],i%2?W:c,2);s.part([[9,16],[2,9],[4,16],[2,23]],c,{sh:1});s.part(N.oval(23,16,13,7.4),c,{tag:'b',hi:2});for(let i=0;i<5;i++)s.paint([[13+i*5,6],[15+i*5,6],[15+i*5,26],[13+i*5,26]],W,'b');s.stamp(31,12,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f66(){const s=N.Sprite(46,32),c=R(208,16,84),r=R(354,76,58);s.part(N.spline([[43,10],[37,6],[29,8],[22,14],[14,17],[8,13],[3,16,1],[8,21],[15,23],[25,20],[32,14],[41,14]]),c,{tag:'b',hi:3});for(let i=0;i<9;i++)s.line([[6+i*4,[13,14,17,16,12,9,6,5,5][i]],[4+i*4,[9,9,12,11,7,4,1,0,0][i]]],r,4);s.line([[39,7],[44,1]],r,4);s.stamp(38,8,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f67(){const s=N.Sprite(46,32),c=R(196,40,86),d=R(196,30,70);s.part([[9,16],[2,10],[4,16],[2,22]],c,{sh:0});s.part(N.oval(24,16,16,6.6),c,{hi:3,sh:1});s.line([[9,16],[36,16]],d,2);for(let i=0;i<9;i++)s.line([[12+i*2.6,12],[11+i*2.6,20]],d,2);s.part(N.oval(32,17,3.4,2.8),R(350,56,70),{sh:0,line:0});s.stamp(35,12,['wk','kk'],{w:[W,5],k:[K,0]});s.line([[39,17],[45,20]],d,2);s.line([[39,15],[45,11]],d,2);return s},
  f68(){const s=N.Sprite(46,32),c=R(226,26,20);s.part([[8,14],[1,5],[7,8],[10,3],[13,12]],c,{sh:1});s.part([[22,9],[24,0,1],[29,9]],c,{sh:1});s.part(N.spline([[7,15,1],[16,9],[29,7],[41,11],[45,17],[39,23],[26,25],[13,21]]),c,{tag:'b',hi:3,sh:2});s.paint([[16,21],[30,17],[46,18],[46,32],[16,32]],W,'b');s.paint(N.oval(35,12,4,2),W,'b');s.part([[25,21],[18,30],[29,27]],c,{sh:1});s.stamp(38,14,['wk','kk'],{w:[W,5],k:[K,0]});return s},
  f70(){const s=N.Sprite(46,32),c=R(28,56,70),d=R(12,64,44);for(let i=0;i<5;i++)s.line([[31,19+i*1.4],[38,20+i*2],[44,18+i*3]],R(330,46,70),3);s.part(N.spline([[33,24],[36,12],[29,4],[18,3],[8,10],[7,21],[15,29],[27,29]]),c,{tag:'b',hi:3,sh:3});for(let i=0;i<6;i++){const a=3.5+i*.5;s.line([[21,16],[21+Math.cos(a)*16,16+Math.sin(a)*14]],d,3,'b')}for(let i=0;i<20;i++){const a=i*.4,q=i*.24;s.dot(21+Math.cos(a)*q-.5,17+Math.sin(a)*q-.5,d,2)}s.stamp(30,18,['wwk','wkk','.k.'],{w:[W,5],k:[K,0]});return s},
  shell(){const s=N.Sprite(26,26),c=R(22,74,74);s.part([[10,20],[16,20],[18,24],[8,24]],c,{sh:1});s.part([[13,21],[3,14],[3,8],[7,4],[13,2],[19,4],[23,8],[23,14]],c);[[13,3],[8,5],[18,5],[4,10],[22,10]].forEach(p=>s.line([[13,20],p],c,2));return s},
  chest(){const s=N.Sprite(46,32),w=R(26,52,44),y=R(45,88,60);s.part([[9,14],[37,14],[37,28],[9,28]],w);s.part([[9,14],[10,8],[15,4],[31,4],[36,8],[37,14]],w,{hi:2});for(const x of[13,31])s.part([[x-1.5,5],[x+1.5,5],[x+1.5,28],[x-1.5,28]],y,{sh:0});s.line([[9,14],[36,14]],y,3);s.part([[20,12],[26,12],[26,19],[20,19]],y,{sh:1});s.stamp(22,14,['kk','.k'],{k:[K,0]});return s}
};
const memo={};
const get=(id,dark)=>{const k=id+(dark?'d':'');if(memo[k])return memo[k];let c=tex(BODY[id]?fish(BODY[id]):(ODD[id]||(()=>fish(BODY.f01)))());if(dark){const g=c.getContext('2d');g.globalCompositeOperation='source-in';g.fillStyle='#a8b7d4';g.fillRect(0,0,c.width,c.height)}return memo[k]=c};
window.PX_FISH=(id,c,dark)=>{const s=get(id,dark);c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)};

/* ---- 大魚池 ----
 * 大家圍著同一座池塘。位置只有 26 個，兩個人選到同一個時，編號小的留下，另一個往旁邊移；每台裝置算法一樣，看到的位置就一樣。 */
const PW=960,PH=226,CX=480,CY=138,RX=330,RY=70,TAU=Math.PI*2,rnd=N.rng(9),SPOTS=[];
for(let i=0;i<12;i++)SPOTS.push([-297+i*54,-1]);for(let i=0;i<12;i++)SPOTS.push([-297+i*54,1]);SPOTS.push([-342,0],[342,0]);
const spot=i=>{const[x,d]=SPOTS[i],k=RY*Math.sqrt(Math.max(0,1-(x/RX)**2));return{x:CX+x,y:Math.round(CY+(d<0?-k:d>0?k+13:6)),nx:Math.round(CX+x*(d?.9:.8)),ny:Math.round(CY+(d<0?-k*.52:d>0?k*.2:0)),d}};
const inPond=(x,y,r=1)=>((x-CX)/RX)**2+((y-CY)/RY)**2<r;
const dark=id=>{const k=id+'s';if(memo[k])return memo[k];const c=tex(BODY[id]?fish(BODY[id]):ODD[id]()),g=c.getContext('2d');g.globalCompositeOperation='source-in';g.fillStyle='#0b2a55';g.fillRect(0,0,c.width,c.height);return memo[k]=c};
const swim=['f01','f04','f02','f09','f12','f04','f15','f01','f10','f11','f05','f16','f13','f18'].map((id,i)=>({id,a:rnd()*TAU,r:.22+rnd()*.62,v:(i%2?1:-1)*(.00005+rnd()*.00009),k:id==='f18'||id==='f16'?1:.45+rnd()*.25}));
let bgs={},cv=null,g=null,view=260,cam=null,drag=null,shown=false,me=null,net=null,mine=-1,folk=new Map(),myId='',raf=0,last=0,rings=[],talks=[],onMove=()=>{};
const X=window.SCN,Z=X.K,di=X.di;
function ground(night){
  if(bgs[night])return bgs[night];const [c,g]=X.canvas(PW,PH),r=N.rng(5),ring=(q,rx,ry,dy=0)=>{g.fillStyle=q;g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU,w=1+Math.sin(a*5)*.012+Math.sin(a*9+1)*.008;g.lineTo(CX+Math.cos(a)*rx*w,CY+dy+Math.sin(a)*ry*w)}g.fill()};
  X.grass(g,0,0,PW,PH,{seed:5,flower:520,c:night?['#3f8a68','#2f6a52','#275a46','#1f4a3a','#58a57e']:undefined});
  ring('rgba(40,90,50,.28)',RX+27,RY+20,4);ring(night?'#8a7650':'#d9bd84',RX+23,RY+16.5,2.5);ring(night?'#a18b60':'#f3e1b2',RX+20,RY+14,1);
  for(let i=0;i<620;i++){const a=r()*TAU,k=r(),x=CX+Math.cos(a)*(RX+4+k*15),y=CY+1+Math.sin(a)*(RY+3+k*10);g.fillStyle=i%3?'rgba(170,130,70,.35)':'rgba(255,255,255,.5)';g.fillRect(x,y,1,.5)}
  ring(night?'#4a3b2c':'#b08a55',RX+4,RY+4,1);ring(night?'#3b6ea6':'#d9f6ff',RX+1.5,RY+1.5,.5);
  g.save();g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU,w=1+Math.sin(a*5)*.012+Math.sin(a*9+1)*.008;g.lineTo(CX+Math.cos(a)*RX*w,CY+Math.sin(a)*RY*w)}g.clip();
  const q=g.createRadialGradient(CX,CY+10,10,CX,CY,RX);(night?[[0,'#122a58'],[.6,'#1b3f78'],[1,'#2a5a94']]:[[0,'#2a86bd'],[.55,'#43aedb'],[.85,'#6fcfee'],[1,'#a4e8f6']]).forEach(([p,k])=>q.addColorStop(p,k));g.fillStyle=q;g.save();g.translate(0,CY);g.scale(1,RY/RX*1.15);g.translate(0,-CY);g.fillRect(CX-RX-20,CY-RX-20,RX*2+40,RX*2+40);g.restore();
  g.lineWidth=.8;for(let i=0;i<170;i++){const a=r()*TAU,k=Math.sqrt(r()),x=CX+Math.cos(a)*RX*k,y=CY+Math.sin(a)*RY*k,w=4+r()*9;g.strokeStyle=night?'rgba(140,190,240,.13)':'rgba(255,255,255,.26)';g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w/2,y-1.6,x,y);g.quadraticCurveTo(x+w/2,y+1.6,x+w,y);g.stroke()}
  X.el(g,night?'rgba(8,20,50,.3)':'rgba(20,80,120,.16)',CX,CY-RY-2,RX*.92,9);g.restore();
  /* 石頭、荷葉、蘆葦 */
  for(let i=0;i<34;i++){const a=i/34*TAU+r()*.12,x=CX+Math.cos(a)*(RX+5),y=CY+1+Math.sin(a)*(RY+4);if(r()<.45)continue;const z=.28+r()*.22;di(g,X.rock(i%2,night?[225,16,44]:[222,12,66]),x-15*z,y-14*z,z)}
  const pad=(x,y,z,fl)=>{X.el(g,'rgba(10,60,90,.25)',x+.6,y+1.6,8*z,3.4*z);X.el(g,night?'#23604a':'#3f9a4e',x,y+.6,8*z,3.4*z);X.el(g,night?'#2f7a5a':'#64c265',x,y,7.6*z,3*z);g.strokeStyle=night?'#23604a':'#4aab55';g.lineWidth=.6;for(const a of[.4,1.5,2.7,3.7,5]){g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*7*z,y+Math.sin(a)*2.8*z);g.stroke()}if(fl){for(const[o,h]of[[-2.6,1],[2.6,1],[0,0]])X.el(g,h?'#ff8fb6':'#ffd3e2',x+o,y-2.4+h*.6,2.2,3);X.el(g,'#ffd95e',x,y-1.6,1.1,.9)}};
  [[-250,-18,1,1],[-236,-9,.8],[-262,-6,.7],[232,22,1],[250,14,.8,1],[214,30,.7],[-60,-2,.9],[72,30,1],[88,22,.8,1],[-140,34,.9,1],[-122,40,.7],[150,-34,.8]].forEach(([x,y,z,f])=>pad(CX+x,CY+y,z,f));
  const reed=(x,y,n)=>{for(let i=0;i<n;i++){const a=x+(i-n/2)*4+r()*2,h=14+r()*14,b=(r()-.5)*8;g.strokeStyle=night?'#2c6b52':i%2?'#5fae4c':'#478f42';g.lineWidth=1.2;g.beginPath();g.moveTo(a,y);g.quadraticCurveTo(a+b*.2,y-h*.6,a+b,y-h);g.stroke();if(i%2){X.el(g,night?'#4a3528':'#8a5a34',a+b*.9,y-h+1,1.5,4.2);X.el(g,'rgba(255,255,255,.25)',a+b*.9-.5,y-h,.5,2.4)}}};
  [[-292,8,7],[-282,24,5],[286,-10,6],[294,12,7],[272,34,5]].forEach(([x,y,n])=>{if(Math.abs(x)<RX+40)reed(CX+x,CY+y,n)});
  const T=(x,y,v)=>{X.shadow(g,x+20,y+50,17,5,night?.35:.2);di(g,X.tree(v),x-8,y-12)};
  [[8,8],[52,30],[14,70],[60,96],[6,132],[48,160],[98,6],[858,8],[906,34],[868,84],[916,104],[862,150],[908,166],[820,0]].sort((a,b)=>a[1]-b[1]).forEach((p,i)=>T(p[0],p[1],[0,1,5,0,2,1][i%6]));
  if(night){X.el(g,'rgba(255,240,190,.16)',CX+60,CY-30,26,8);for(let i=0;i<9;i++){g.fillStyle='rgba(255,244,200,'+(.55-i*.05)+')';g.fillRect(CX+60-9+i%3*2-i*.4,CY-38+i*3,14-i%4*3,1)}g.globalCompositeOperation='multiply';g.fillStyle='rgba(150,165,230,.4)';g.fillRect(0,0,PW,PH);g.globalCompositeOperation='source-over'}
  c.k=Z;return bgs[night]=c;
}
/* 每個人站哪裡：先排好順序再分位置 */
function seats(){
  const l=[...folk.values()].map(p=>({k:p.id,p,s:p.s,z:p.z||0})).concat(me?[{k:myId||'~',p:me,s:mine,z:0}]:[]).sort((a,b)=>a.z-b.z||(a.k<b.k?-1:1)),used=new Set();
  l.forEach(x=>{let s=x.s;for(let n=0;n<26&&used.has(s);n++)s=(s+1)%26;used.add(s);x.p.at=s});return l.map(x=>x.p);
}
function paintNet(t,p,big){
  const q=spot(p.at),n=p.n,pull=big&&net&&net.mode==='pull';if(!n&&!pull)return;const rx=big?21:17,ry=big?9:7,x=q.nx+(n===2?Math.round(Math.sin(t/110)):0),y=q.ny-(pull?6+Math.abs(Math.sin(t/240))*8:0)+Math.sin(t/600+q.x)*1;
  g.strokeStyle='rgba(240,224,180,.95)';g.lineWidth=1;g.beginPath();g.moveTo(q.x+(q.d>0?7:4),q.y-(q.d>0?38:22));g.quadraticCurveTo((q.x+x)/2+3,Math.max(q.y-20,y)-(q.d>0?20:4),x,y);g.stroke();
  g.fillStyle='rgba(12,34,76,.34)';g.beginPath();g.ellipse(x,y+2,rx,ry,0,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.beginPath();for(let i=-3;i<4;i++){const w=ry*Math.sqrt(Math.max(0,1-(i/3.6)**2));g.moveTo(x+i*rx/3.6,y-w);g.lineTo(x+i*rx/3.6,y+w)}for(let j=-1;j<2;j++){const w=rx*Math.sqrt(1-(j/2.2)**2);g.moveTo(x-w,y+j*ry/2.2);g.lineTo(x+w,y+j*ry/2.2)}g.stroke();
  if(n===2||pull)for(let i=0;i<2;i++){g.save();g.translate(Math.round(x+Math.sin(t/300+i*3)*6),Math.round(y+Math.cos(t/260+i*2)*2));g.scale((i?-1:1)*.42,.42);di(g,dark(i?'f04':'f09'),-23,-16);g.restore()}
  for(let i=0;i<10;i++){const a=i/10*TAU,fx=Math.round(x+Math.cos(a)*rx),fy=Math.round(y+Math.sin(a)*ry);g.fillStyle='#7a2a22';g.fillRect(fx-2,fy-2,4,4);g.fillStyle=i%2?'#fff4dc':big?'#ffc52e':'#ef5a4a';g.fillRect(fx-1,fy-1,3,2)}
  if(pull)for(let i=0;i<8;i++){const k=(t/420+i/8)%1;g.fillStyle='#e8fbff';g.fillRect(Math.round(x+Math.cos(i*2.4)*rx),Math.round(y-k*22),2,3)}
}
function person(t,p,self){
  const q=spot(p.at),pull=self&&net&&net.mode==='pull',x=q.x+(pull?Math.round(Math.sin(t/200)*2):0),b=p.b||0;
  g.fillStyle='rgba(30,40,30,.28)';g.beginPath();g.ellipse(x,q.y,13,3.5,0,0,TAU);g.fill();const f=p.fr[Math.floor((t+b*90)/(pull?240:620))%2];di(g,f,x-30,q.y-60);
  const y=q.y-64-(self?Math.floor(t/450)%2:0);if(self){g.fillStyle='#1d2b4f';g.fillRect(x-5,y-1,11,3);g.fillRect(x-4,y+2,9,1);g.fillRect(x-3,y+3,7,1);g.fillRect(x-2,y+4,5,1);g.fillRect(x-1,y+5,3,1);g.fillStyle='#ffd04a';g.fillRect(x-4,y,9,1);g.fillRect(x-3,y+1,7,1);g.fillRect(x-2,y+2,5,1);g.fillRect(x-1,y+3,3,1)}
  // 剛釣到的魚舉在頭上；網子滿了是驚嘆號；打招呼
  const now=Date.now(),c=p.c&&now-p.c.at<9000?p.c:null;
  if(c){const h=Math.min(1,(now-c.at)/300),fy=q.y-72-Math.round(h*8);if(c.r===3){g.fillStyle='rgba(255,214,90,.5)';for(let i=0;i<8;i++){const a=t/700+i/8*TAU;g.fillRect(Math.round(x+Math.cos(a)*24)-2,Math.round(fy+Math.sin(a)*15)-2,4,4)}}g.drawImage(get(c.id),Math.round(x-23*h),Math.max(-2,Math.round(fy-16*h)),46*h,32*h)}
  else if(p.w&&now-p.wa<7000)PN_EMO.draw(g,x+8,q.y-90,p.w);
  else if(p.z)doze(x+15,q.y-38,t+b*300);
  else if(p.n===2&&!pull&&Math.floor(t/500)%2){g.fillStyle='#1d2b4f';g.fillRect(x+9,q.y-68,9,15);g.fillStyle='#ffd04a';g.fillRect(x+10,q.y-67,7,13);g.fillStyle='#1d2b4f';g.fillRect(x+12,q.y-65,3,6);g.fillRect(x+12,q.y-57,3,2)}
}
/* 掛機：頭上飄 Z */
function doze(x,y,t){for(let i=0;i<2;i++){const k=(t/2600+i/2)%1,X=Math.round(x+k*9+Math.sin(k*7)*2),Y=Math.round(y-k*17),w=i?5:7;g.globalAlpha=k<.15?k/.15:k>.8?(1-k)/.2:1;for(const[o,c]of[[1,'#1d2b4f'],[0,'#fff']]){g.fillStyle=c;g.fillRect(X+o,Y+o,w,2);g.fillRect(X+o,Y+o+w-1,w,2);for(let j=0;j<w-2;j++)g.fillRect(X+o+w-2-j,Y+o+1+j,2,2)}g.globalAlpha=1}}
const nightNow=()=>{const h=new Date((net&&net.now?net.now():Date.now())+288e5).getUTCHours();return h>=18||h<6};
const limit=v=>Math.max(0,Math.min(PW-view,v));
function size(){if(!shown||!cv)return;const w=cv.parentNode.clientWidth||390,s=Math.max(1.3,w/PW,Math.min(2.4,w/(w<700?262:720),(innerHeight-330)/PH));view=Math.min(PW,Math.ceil(w/s));cv.width=view*Z;cv.height=PH*Z;cv.style.width=view*s+'px';cv.style.height=PH*s+'px';cv.dataset.s=s;cv.parentNode.style.height=Math.floor(PH*s)+'px';if(cam!==null)cam=limit(cam);draw(performance.now())}
function draw(t){
  if(!g||!shown)return;const night=nightNow(),all=me||folk.size?seats():[];if(me){const to=limit(spot(me.at).x-view/2);if(cam===null)cam=to;else if(!drag&&me.go){cam+=(to-cam)*.16;if(Math.abs(to-cam)<1){cam=to;me.go=false}}}else if(cam===null)cam=limit(CX-view/2);
  g.setTransform(Z,0,0,Z,0,0);di(g,ground(night?1:0),-Math.round(cam),0);g.setTransform(Z,0,0,Z,-Math.round(cam)*Z,0);
  for(let i=0;i<34;i++){const a=i*2.4,r=.25+(i*37%60)/88,x=CX+Math.cos(a)*RX*r+Math.sin(t/900+i)*4,y=CY+Math.sin(a)*RY*r;g.fillStyle=night?'#3a6aa8':'#a4e2f4';g.fillRect(Math.round(x),Math.round(y),4+i%7,1)}
  g.globalAlpha=night?.62:.42;swim.forEach((d,i)=>{const a=d.a+d.v*t,x=CX+Math.cos(a)*RX*d.r*.92,y=CY+Math.sin(a)*RY*d.r*.86+Math.sin(t/800+i)*2;g.save();g.translate(Math.round(x),Math.round(y));g.scale((-Math.sin(a)*d.v>0?1:-1)*d.k,d.k*.8);di(g,dark(d.id),-23,-16);g.restore()});
  if(night){const k=(t/46000)%1;if(k<.45){g.globalAlpha=.75*Math.sin(k/.45*Math.PI);g.drawImage(get('f20'),Math.round(CX-220+k*980),CY-14+Math.round(Math.sin(t/900)*3),62,43)}}g.globalAlpha=1;
  if(Math.random()<.012){rings.push({x:CX+(Math.random()*2-1)*RX*.6,y:CY+(Math.random()*2-1)*RY*.5,t});if(window.SFX)SFX('drop',.45)}rings=rings.filter(r=>t-r.t<1500);rings.forEach(r=>{const k=(t-r.t)/1500;g.strokeStyle=`rgba(255,255,255,${.7*(1-k)})`;g.lineWidth=1;g.beginPath();g.ellipse(r.x,r.y,3+k*16,1.5+k*6,0,0,TAU);g.stroke();if(k<.22){g.fillStyle='#e8fbff';g.fillRect(Math.round(r.x)-3,Math.round(r.y-9*k/.22),2,3);g.fillRect(Math.round(r.x)+3,Math.round(r.y-7*k/.22),2,3)}});
  if(me)me.n=!net||net.mode==='idle'?0:net.mode==='full'||net.mode==='pull'?2:1;
  // 先畫後面的人，再畫網子，最後畫前面的人
  const back=all.filter(p=>SPOTS[p.at][1]<=0).sort((a,b)=>spot(a.at).y-spot(b.at).y),front=all.filter(p=>SPOTS[p.at][1]>0).sort((a,b)=>spot(a.at).y-spot(b.at).y);
  back.forEach(p=>person(t,p,p===me));all.forEach(p=>p!==me&&paintNet(t,p));if(me)paintNet(t,me,true);front.forEach(p=>person(t,p,p===me));
  if(me&&window.POND.rod)window.POND.rod(g,spot(me.at),t);
  if(night){g.fillStyle='rgba(16,24,66,.2)';g.fillRect(Math.round(cam),0,view,PH)}
  const s=+cv.dataset.s||2;nameTags(all,s);talks=talks.filter(b=>{const p=b.id?folk.get(b.id):me;if(performance.now()<b.until&&p)return true;b.el.remove();return false});
  if(window.PX_BUBS)PX_BUBS([...talks].reverse().map(b=>{const q=spot((b.id?folk.get(b.id):me).at);return{el:b.el,x:(q.x-cam)*s,y:(q.y-66)*s}}),view*s);
}
function loop(t){raf=0;if(!shown)return;if(!document.hidden&&t-last>70){last=t;draw(t)}raf=requestAnimationFrame(loop)}
const folks=look=>{const d=N.lookDNA(look);return[0,1].map(i=>tex(N.doll(d,i)))};
/* 自動站到其他人旁邊，手機一打開就看得到人；沒人就站中間。自己點過位置後就不再自動換 */
let auto=true;
function near(){const o=[...folk.values()].map(p=>spot(p.at??p.s)),used=new Set([...folk.values()].map(p=>p.at??p.s)),l=SPOTS.map((_,i)=>i).filter(i=>!used.has(i)),d=i=>{const q=spot(i);return(o.length?Math.min(...o.map(p=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y)*.25)):0)+Math.abs(q.x-CX)*(o.length?.1:1)+(SPOTS[i][1]>0?20:0)+Math.random()*8};mine=l.map(i=>[d(i),i]).sort((a,b)=>a[0]-b[0])[0][1]}
const tags=new Map();let myName='';
function nameTags(all,s){const on=new Set(all);tags.forEach((e,a)=>{if(!on.has(a)){e.remove();tags.delete(a)}});all.forEach(a=>{const n=a===me?myName:a.name;if(!n)return;let e=tags.get(a);if(!e){e=document.createElement('span');e.className='g-tag pd'+(a===me?' mine':'');cv.parentNode.append(e);tags.set(a,e)}if(e.textContent!==n)e.textContent=n;const q=spot(a.at);e.style.transform=`translate(${(q.x-cam)*s}px,${(q.y+3)*s}px) translateX(-50%)`})}
window.POND={
  name(n){myName=n},
  /* 放進村莊的舞台裡。move：自己換位置時呼叫 */
  mount(box,move){onMove=move;cv=document.createElement('canvas');cv.id='gPond';cv.hidden=true;cv.setAttribute('role','img');cv.setAttribute('aria-label','大魚池。大家圍著池塘撒網，點岸邊可以換位置。');box.append(cv);g=cv.getContext('2d');addEventListener('resize',size);
    cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,c:cam,m:0};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));if(drag.m>6){cam=limit(drag.c-d/(+cv.dataset.s));if(still)draw(performance.now())}});
    const end=e=>{const d=drag;drag=null;if(!d||d.m>6||e.type==='pointercancel'||!me)return;const r=cv.getBoundingClientRect(),s=+cv.dataset.s,x=(e.clientX-r.left)/s+cam,y=(e.clientY-r.top)/s,l=SPOTS.map((_,i)=>{const q=spot(i);return[Math.hypot(q.x-x,(q.y-22-y)*.8),i]}).sort((a,b)=>a[0]-b[0]);if(l[0][0]>70||l[0][1]===me.at)return;if([...folk.values()].some(p=>p.at===l[0][1]))return onMove(false);mine=l[0][1];auto=false;me.go=true;draw(performance.now());onMove(true)};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)},
  show(on){if(on===shown||!cv)return;shown=on;cv.hidden=!on;document.body.classList.toggle('g-pond',on);if(on){if(auto)near();cam=null;size();if(!still&&!raf)raf=requestAnimationFrame(loop)}else{cv.parentNode.style.height='';talks.forEach(b=>b.el.remove());talks=[];tags.forEach(e=>e.remove());tags.clear()}dispatchEvent(new Event('resize'))},
  on:()=>shown,
  me(look){const k=JSON.stringify(look);if(me&&me.k===k)return;me=Object.assign(me||{b:0,n:0},{k,fr:folks(look)});draw(performance.now())},
  /* {mode:'idle'|'wait'|'full'|'pull', now()} */
  net(o){net=o;if(still)draw(performance.now())},
  got(c){if(me&&c){me.c={id:c.id,r:c.rare,at:Date.now()};if(still)draw(performance.now())}},
  say(w){if(me){me.w=w;me.wa=Date.now()}},
  /* 給後端的位置：村裡其他人會看到你站在池塘旁邊 */
  pos(){return{x:352+(me&&me.at>=0?me.at:Math.max(0,mine))*3,y:96+(mine%5)*8,f:[Math.max(0,me&&me.at>=0?me.at:mine),me?me.n:0]}},
  people(list,id){myId=id||myId;const now=new Set();list.filter(p=>p.f).forEach(p=>{now.add(p.id);const k=JSON.stringify(p.look);let a=folk.get(p.id);if(!a){a={id:p.id,b:Math.floor(Math.random()*9)};folk.set(p.id,a)}if(a.k!==k){a.k=k;a.fr=folks(p.look)}a.name=p.w||'';a.s=p.f[0];a.n=p.f[1];a.z=p.z?1:0;a.miss=0;if(p.e&&a.et!==p.t){a.w=p.e;a.wa=Date.now()}a.et=p.t;if(p.c&&a.ct!==p.c.t){a.ct=p.c.t;a.c={id:p.c.id,r:p.c.r,at:Date.now()};if(shown&&window.SFX)SFX(p.c.r===3?'fish3':'splash',.4)}});folk.forEach((a,k)=>{if(!now.has(k))folk.delete(k)});if(auto&&shown){const o=mine;if(folk.size)near();auto=false;if(me&&o!==mine){cam=null;onMove(true)}}draw(performance.now());return folk.size},
  talk(id,text,bad){if(!shown||id&&!folk.has(id))return;talks=talks.filter(b=>{if(b.id!==id)return true;b.el.remove();return false});const el=document.createElement('div');el.className='g-bub pd'+(id?'':' mine')+(bad?' bad':'');el.textContent=text;cv.parentNode.append(el);talks.push({id,el,until:performance.now()+4500+Math.min(5000,text.length*180)});draw(performance.now())},
  hush(id){talks=talks.filter(b=>{if(b.id!==id)return true;b.el.remove();return false})},
  folk:()=>[...folk.values()].map(p=>({s:p.at,n:p.n,z:p.z,c:p.c&&p.c.id,w:p.w})),at:()=>me&&me.at,cam:()=>cam
};
/* 有空的時候先把水裡的魚影畫好，第一次打開魚池才不會頓 */
addEventListener('load',()=>setTimeout(()=>{const l=[...new Set(swim.map(d=>d.id))],idle=window.requestIdleCallback||(f=>setTimeout(f,60)),go=()=>{const k=l.shift();if(k){dark(k);idle(go)}};idle(go)},3500));
})();
