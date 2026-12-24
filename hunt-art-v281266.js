/* 頑夜 TOY｜打怪的怪物、裝備和場景 v28.12.66。需要先載入 pixel-avatar-v281237.js。全部原創
 * 怪物和裝備都由種子即時畫出來：體型 × 顏色 × 眼睛 × 嘴巴 × 角 × 尾巴 × 花紋，所以不需要圖檔，也不會用完。 */
(function(){
'use strict';
const N=window.PX,{Sprite,ramp,oval,spline}=N;
const rng=a=>()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
const tex=s=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return c};
const INK=ramp(240,30,20),WH=ramp(215,22,94),RED=ramp(355,70,56),GOLD=ramp(43,86,58),STEEL=ramp(215,16,70),WOOD=ramp(26,46,42),BONE=ramp(44,34,84);
const memo=new Map(),keep=(k,f)=>{let v=memo.get(k);if(!v){v=f();if(memo.size>260)memo.delete(memo.keys().next().value);memo.set(k,v)}return v};

/* ---- 名字 ---- */
const ADJ=['貪吃','暴躁','愛睏','迷路','害羞','調皮','傲嬌','發呆','愛哭','囂張','膽小','餓肚子','愛打滾','起床氣','話很多','假裝兇','跑很快','愛撿石頭','怕癢','沒睡飽','愛唱歌','路痴','愛搗蛋','認真'];
const ELE=['草莓','苔蘚','薄荷','岩漿','月光','雷雲','深海','砂糖','鐵鏽','星砂','葡萄','霜雪','墨水','奶油','孢子','沼澤','水晶','煤炭','檸檬','晚霞'],HUE=[350,105,160,14,228,262,205,330,22,48,280,195,245,42,128,78,185,230,56,18];
const BODY=[['果凍怪','軟泥怪','彈跳怪'],['蝠翼怪','夜翅怪','吵吵蝠'],['蕈菇怪','傘帽怪','孢子怪'],['石頭人','積木怪','方塊巨人'],['花苞怪','藤蔓怪','咬咬花'],['幽魂','飄飄怪','床單鬼'],['毛球獸','刺毛獸','捲毛獸'],['夾夾蟹','硬殼怪','橫著走'],['獨眼怪','瞪瞪怪','大眼球'],['小龍怪','火苗龍','鱗片獸'],['骨頭怪','罐頭兵','生鏽騎士'],['觸手怪','章魚怪','軟腳怪']];
const spec=seed=>{const r=rng(Math.imul(seed,2654435761)>>>0),k=n=>Math.floor(r()*n),e=k(ELE.length);return{r,k,adj:k(ADJ.length),ele:e,body:k(BODY.length),hue:(HUE[e]+k(25)-12+360)%360,hue2:(HUE[e]+[150,180,210,40,320][k(5)])%360,nm:k(3)}};
const mobName=(seed,boss)=>{const s=spec(seed);return(boss?'霸主・':'')+ADJ[s.adj]+'的'+ELE[s.ele]+BODY[s.body][s.nm]};

/* ---- 怪物：64×58，面向左 ---- */
function mob(seed,boss){return keep('m'+seed+(boss?'b':''),()=>{
  const q=spec(seed),{k,r}=q,S=Sprite(64,58),A=ramp(q.hue,46+k(34),q.body===5?78:50+k(16)),B=ramp(q.hue2,60,58+k(14)),C=ramp(q.hue,40,82),b=q.body,both=f=>{f(x=>x);f(x=>64-x)},P=(p,c=A,o)=>S.part(spline(p),c,o),O=(x,y,a,z,c=A,o)=>S.part(oval(x,y,a,z),c,o);
  let ey=32,ex=8,mouth=41,top=14,big=1;const horn=k(6),tail=k(4),mark=k(5);
  const wings=c=>both(X=>P([[X(22),30],[X(14),18],[X(3),13,1],[X(6),24],[X(2),31,1],[X(10),32],[X(12),40,1],[X(20),38]],c,{sh:1}));
  if(b===0){P([[32,14],[44,20],[52,36],[54,49],[46,54],[18,54],[10,49],[12,36],[20,20]]);S.tone(oval(24,24,5,3.5,-.5),2);ey=36;mouth=44;top=15}
  else if(b===1){wings(B);O(32,33,14,14);both(X=>P([[X(22),24],[X(20),10,1],[X(29),19]],A,{sh:1}));both(X=>P([[X(27),45],[X(25),53,1],[X(30),47]],B,{sh:0}));ey=31;mouth=39;top=19}
  else if(b===2){P([[22,34],[42,34],[45,50],[40,55],[24,55],[19,50]],C);P([[6,33],[12,17],[32,8],[52,17],[58,33],[46,38],[18,38]],A);[[18,24,4],[34,16,5],[47,26,4]].forEach(p=>S.paint(oval(p[0],p[1],p[2],p[2]*.8),B));ey=43;mouth=50;ex=6;top=8}
  else if(b===3){both(X=>S.part([[X(18),28],[X(7),30],[X(5),46],[X(15),48]],A,{}));both(X=>S.part([[X(20),46],[X(30),46],[X(30),56],[X(18),56]],A,{}));S.part([[15,14],[47,12],[51,40],[46,49],[18,49],[13,40]],A,{sh:3});S.line([[40,14],[36,21],[41,26]],A,1);S.line([[16,38],[23,41],[21,47]],A,1);ey=28;mouth=38;top=13}
  else if(b===4){P([[29,40],[35,40],[37,56],[27,56]],ramp(120,42,44));both(X=>P([[X(31),50],[X(20),43],[X(10),46],[X(18),55]],ramp(120,42,50),{sh:1}));for(let i=0;i<8;i++){const a=i/8*6.283;O(32+Math.cos(a)*14,27+Math.sin(a)*13,7,7,B,{sh:1})}O(32,27,14,13);ey=26;mouth=34;top=9}
  else if(b===5){P([[32,10],[45,17],[49,34],[52,55,1],[45,49],[39,55,1],[32,49],[25,55,1],[19,49],[12,55,1],[15,34],[19,17]]);both(X=>P([[X(16),32],[X(6),34],[X(8),41],[X(17),40]],A,{sh:1}));ey=30;mouth=40;top=12}
  else if(b===6){for(let i=0;i<14;i++){const a=i/14*6.283,x=32+Math.cos(a)*19,y=34+Math.sin(a)*17;S.part([[x-Math.sin(a)*6,y+Math.cos(a)*6],[32+Math.cos(a)*(25+i%2*3),34+Math.sin(a)*(22+i%2*2)],[x+Math.sin(a)*6,y-Math.cos(a)*6]],A,{sh:0})}O(32,34,20,18,A,{line:0});both(X=>O(X(24),54,5,3,B,{sh:1}));ey=32;mouth=41;top=14}
  else if(b===7){both(X=>{[0,1,2].forEach(i=>S.line([[X(18-i*2),44+i*2],[X(8-i),50+i*2]],A,1));P([[X(16),32],[X(8),26],[X(4),17],[X(10),10],[X(13),18,1],[X(18),11],[X(20),22]],B,{sh:1})});P([[12,40],[20,26],[32,23],[44,26],[52,40],[44,51],[20,51]]);both(X=>S.line([[X(26),28],[X(26),19]],A,1));ey=20;mouth=43;ex=6;top=24;big=.9}
  else if(b===8){both(X=>P([[X(26),44],[X(20),54],[X(27),55],[X(31),47]],A,{sh:1}));O(32,31,19,18);O(32,31,12,12,WH,{sh:1});O(30,31,7,7.5,B,{sh:0});O(29,31,3,4.5,INK,{sh:0,hi:0});S.stamp(31,26,['ww','ww'],{w:[WH,5]});ey=0;mouth=46;top=13}
  else if(b===9){P([[44,42],[56,44],[61,34,1],[59,50],[46,53]],A,{sh:1});both(X=>P([[X(24),36],[X(14),22],[X(6),20,1],[X(9),30],[X(5),36,1],[X(18),42]],B,{sh:1}));P([[22,34],[42,34],[46,48],[41,56],[23,56],[18,48]]);S.paint(oval(32,48,8,8),C);O(32,25,16,13);both(X=>O(X(25),55,5,3,A,{sh:1}));ey=24;mouth=32;top=12}
  else if(b===10){const M=k(2)?STEEL:BONE;both(X=>P([[X(20),38],[X(12),42],[X(13),50],[X(20),48]],M,{sh:1}));both(X=>S.part([[X(23),48],[X(30),48],[X(30),56],[X(22),56]],M,{}));P([[20,35],[44,35],[46,46],[41,51],[23,51],[18,46]],A);O(32,23,16,14,M);S.part([[17,18],[47,18],[47,22],[17,22]],A,{sh:1});ey=27;mouth=33;top=9}
  else{for(let i=0;i<6;i++){const x=14+i*7.2,d=(i-2.5)*1.6;P([[x-3,38],[x+3,38],[x+4+d,48],[x+1+d*2,56],[x-4+d*2,54],[x-3+d,47]],A,{sh:1})}P([[32,9],[47,16],[51,31],[45,42],[19,42],[13,31],[17,16]]);both(X=>O(X(19),20,2.6,2.2,B,{sh:0,line:0}));ey=29;mouth=37;top=11}
  /* 花紋 */
  if(mark===1&&b!==8)for(let i=0;i<5;i++)S.paint(oval(16+r()*32,top+6+r()*28,2+r()*2.4,2+r()*2),B);
  else if(mark===2&&b!==8&&b!==2)for(let y=top+6;y<54;y+=9)S.paint([[8,y],[56,y-3],[56,y],[8,y+3]],B);
  else if(mark===3&&b!==8)S.paint(oval(32,50,11,9),C);
  /* 角、耳、草、火焰 */
  if(!/^(4|7|10)$/.test(b)){const t=top+4;
    if(horn===1)both(X=>P([[X(22),t+4],[X(17),t-8,1],[X(27),t]],BONE,{sh:1}));else if(horn===2)P([[29,t],[32,t-13,1],[36,t]],BONE,{sh:1});else if(horn===3)both(X=>O(X(21),t-1,5,6,A,{sh:1}));
    else if(horn===4){S.line([[32,t],[32,t-6]],ramp(120,42,40),2);both(X=>P([[X(32),t-5],[X(24),t-11],[X(27),t-4]],ramp(110,52,54),{sh:0}))}else if(horn===5)P([[26,t+1],[24,t-7],[29,t-4],[33,t-12,1],[36,t-4],[40,t-6],[38,t+1]],ramp(28,96,60),{sh:0})}
  /* 眼睛與嘴巴 */
  if(ey){const e=k(6),w=ex*big;both(X=>{const x=X(32-w)+(X(0)?-1:0);
    if(b===5||b===10){O(x,ey,3.4,4.4,INK,{sh:0,hi:0});S.stamp(Math.round(x)-1,ey-2,['r'],{r:[b===5?WH:RED,5]})}
    else if(e===0){O(x,ey,3.2,4.2,INK,{sh:0,hi:0});S.stamp(Math.round(x)-2,ey-3,['ww','w.'],{w:[WH,5]})}
    else if(e===1){O(x,ey,5,5,WH,{sh:0});O(x-1,ey+.5,2.4,2.8,INK,{sh:0,hi:0})}
    else if(e===2)S.stamp(Math.round(x)-3,ey-1,['.kkk.','k...k'],{k:[INK,0]});
    else if(e===3){O(x,ey+1,4.4,3.8,GOLD,{sh:0});S.stamp(Math.round(x)-1,ey-2,['k','k','k','k','k'],{k:[INK,0]})}
    else if(e===4)S.stamp(Math.round(x)-2,ey-2,['k...k','.k.k.','..k..','.k.k.','k...k'],{k:[INK,0]});
    else{O(x,ey,4.2,4.6,WH,{sh:0});O(x-1,ey,2.6,3,B,{sh:0,hi:0});S.stamp(Math.round(x)-2,ey-1,['kk','kk'],{k:[INK,0]})}});
    if(boss||k(3)===0)both(X=>S.line([[X(18+(8-w)),ey-9],[X(27),ey-5]],INK,0))}
  const m=k(5);
  if(m===0)S.stamp(27,mouth,['k.......k','.kkkkkkk.','.w.....w.'],{k:[INK,0],w:[WH,5]});
  else if(m===1){O(32,mouth+1,6,4,INK,{sh:0,hi:0});S.stamp(28,mouth-1,['w.w.w.w.w'],{w:[WH,5]});S.paint(oval(32,mouth+4,4,2),RED)}
  else if(m===2)S.stamp(28,mouth,['k..k..k','.kk.kk.'],{k:[INK,0]});
  else if(m===3){O(32,mouth+1,3,3,INK,{sh:0,hi:0})}
  else S.stamp(26,mouth,['kkkkkkkkkkk','kwkwkwkwkwk','.kkkkkkkkk.'],{k:[INK,0],w:[WH,5]});
  if(boss){const y=Math.max(1,top-9);S.part([[21,y+10],[19,y],[26,y+5],[32,y-2],[38,y+5],[45,y],[43,y+10]],GOLD,{sh:1});S.dot(32,y+6,RED,3);S.dot(31,y+6,RED,4);S.dot(25,y+7,ramp(205,80,60),4);S.dot(39,y+7,ramp(205,80,60),4)}
  return tex(S)})}

/* ---- 裝備 ---- */
const RC=['#8d9ab8','#3fa877','#4a80ea','#9a58dc','#e8981c','#e0475c'],RB=['#eef1f7','#e4f6ec','#e5edff','#f2e8ff','#fff1cf','#ffe4e6'];
const KIND=[['長劍','戰斧','戰鎚','長槍','法杖','獵弓'],['頭盔','兜帽','羽飾冠'],['鎧甲','長袍','皮衣'],['護手','布手套'],['長靴','輕鞋'],['戒指','手鐲','耳墜'],['披風','斗篷','羽翼'],['護符','聖物','寶珠']];
const PRE=['疾風','晨星','破曉','夜行','赤焰','寒霜','雷鳴','幻影','靜默','荊棘','幸運','流浪','古老','咆哮','月影','翡翠','暮光','怒濤','蒼穹','黑曜','彩虹','迷霧','烈日','銀河'],MAT=['木製','青銅','鐵製','精鋼','白銀','黃金','秘銀','隕鐵','龍骨','星辰'];
const gk=it=>{const r=rng((it.seed^0x5bd1e995)>>>0),k=n=>Math.floor(r()*n);return{kind:k(KIND[it.slot].length),pre:k(PRE.length),hue:k(360),k}};
const gearName=it=>{const q=gk(it),t=Math.floor((it.lv-1)/10),m=MAT[t%MAT.length]+(t>=MAT.length?'改':'');return(it.r?PRE[q.pre]:'')+m+KIND[it.slot][q.kind]};
/* as：指定武器外形，職業用的。0 劍 1 斧 2 鎚 3 槍 4 杖 5 弓 6 短刀 */
function gear(it,as){return keep('g'+it.slot+'.'+it.r+'.'+it.seed+(as===undefined?'':'k'+as),()=>{
  const q=gk(it);if(as!==undefined)q.kind=as;const S=Sprite(30,30),M=it.r<1?ramp(28,30,56):it.r<2?ramp(215,18,72):ramp(q.hue,58,64),D=ramp([215,150,216,272,40,352][it.r],it.r?66:14,52),G=it.r>3?GOLD:STEEL,W=WOOD,P=(p,c,o)=>S.part(p,c,o),s=it.slot,k=q.kind;
  if(s===0){
    if(k===0){P([[24,3],[27,3],[27,6],[13,20],[10,17]],M,{sh:2});S.line([[24,5],[12,17]],M,5);P([[8,14],[16,22],[14,24],[6,16]],D,{sh:1});P([[9,19],[11,21],[6,27],[3,24]],W,{sh:1})}
    else if(k===1){S.line([[6,27],[21,7]],W,2);S.line([[7,27],[22,7]],W,4);P(spline([[15,8],[24,2],[28,9],[25,18],[19,14]]),M,{sh:2});S.line([[17,9],[23,14]],D,3)}
    else if(k===2){P([[4,24],[7,27],[17,15],[14,12]],W,{sh:1});P([[11,8],[17,2],[28,13],[22,19]],M,{sh:3});S.line([[14,8],[22,16]],D,3);S.line([[15,7],[23,15]],D,4)}
    else if(k===3){P([[3,25],[5,27],[20,12],[18,10]],W,{sh:1});P(spline([[17,9],[21,3],[28,1,1],[27,9],[21,13]]),M,{sh:1});P([[14,12],[18,16],[16,18],[12,14]],D,{sh:0})}
    else if(k===4){P([[5,25],[7,27],[19,14],[17,12]],W,{sh:1});P(spline([[14,12],[13,5],[19,2],[17,8],[22,13],[28,11],[25,17],[18,16]]),G,{sh:1});P(oval(22,8,5,5),D,{sh:1,hi:2})}
    else if(k===6){[[0,0],[-9,-3]].forEach(([x,y])=>{P([[24+x,6+y],[26+x,9+y],[16+x,21+y],[13+x,18+y]],M,{sh:2});P([[11+x,16+y],[18+x,23+y],[16+x,25+y],[9+x,18+y]],D,{sh:1});P([[11+x,21+y],[13+x,23+y],[8+x,28+y],[6+x,26+y]],W,{sh:1})})}
    else{P(spline([[6,4],[17,5],[25,13],[26,24],[22,22],[20,14],[14,9],[7,8]]),W,{sh:1});S.line([[7,6],[24,23]],ramp(210,20,88),4);S.line([[4,26],[21,9]],G,3);P([[20,6],[25,5],[24,10]],M,{sh:0});P([[12,7],[16,6],[17,10],[13,11]],D,{sh:0})}}
  else if(s===1){
    if(k===0){P(spline([[15,3],[24,8],[26,19],[25,25,1],[19,25,1],[19,17],[11,17],[11,25,1],[5,25,1],[4,19],[6,8]]),M,{sh:2});P([[13,2],[17,2],[17,14],[13,14]],D,{sh:1});P([[4,14],[26,14],[26,17],[4,17]],G,{sh:0})}
    else if(k===1){P(spline([[15,2],[25,10],[27,26,1],[20,24],[21,14],[15,11],[9,14],[10,24],[3,26,1],[5,10]]),M,{sh:2});P(oval(15,24,3,2.6),D,{sh:0})}
    else{P(spline([[17,14],[20,4],[27,2,1],[24,14]]),D,{sh:1});P(spline([[10,14],[9,5],[14,2],[17,14]]),D,{sh:1});P([[3,13],[27,13],[25,23],[5,23]],M,{sh:2});P(oval(15,18,3,3),G,{sh:0})}}
  else if(s===2){
    if(k===1){P([[10,3],[20,3],[26,9],[23,14],[21,12],[25,27],[5,27],[9,12],[7,14],[4,9]],M,{sh:2});P([[13,3],[17,3],[17,27],[13,27]],D,{sh:1});P([[8,14],[22,14],[22,17],[8,17]],G,{sh:0})}
    else{P([[9,4],[21,4],[28,8],[25,15],[22,13],[22,26],[8,26],[8,13],[5,15],[2,8]],M,{sh:2});P(k?[[13,4],[17,4],[16,26],[14,26]]:[[10,9],[20,9],[18,18],[15,21],[12,18]],D,{sh:1});P([[8,20],[22,20],[22,23],[8,23]],k?W:G,{sh:0});if(!k)[[3,5],[21,5]].forEach(p=>P(oval(p[0]+3,p[1]+3,4,3),G,{sh:1}))}}
  else if(s===3){P(spline([[9,27,1],[8,16],[5,12],[8,9],[11,12],[11,4],[14,3],[15,9],[16,3],[19,3],[19,9],[21,5],[24,6],[24,17],[21,27,1]]),M,{sh:2});P([[7,20],[23,20],[23,24],[7,24]],D,{sh:1});if(!k)[[12,13],[16,12],[20,13]].forEach(p=>P(oval(p[0],p[1],1.8,1.8),G,{sh:0}))}
  else if(s===4){P(spline(k?[[7,10,1],[15,10,1],[17,17],[26,20],[27,26,1],[6,26,1]]:[[7,2,1],[17,2,1],[17,16],[26,20],[27,26,1],[6,26,1]]),M,{sh:2});P(k?[[6,9],[16,9],[16,12],[6,12]]:[[6,2],[18,2],[18,6],[6,6]],D,{sh:1});P([[5,25],[28,25],[28,28],[5,28]],W,{sh:0});if(k)P(spline([[8,14],[2,10,1],[4,17],[8,19]]),WH,{sh:0})}
  else if(s===6){P(spline(k===2?[[15,6,1],[24,3],[29,14],[25,25],[20,20],[15,27,1],[10,20],[5,25],[1,14],[6,3]]:[[9,4,1],[21,4,1],[26,18],[28,27,1],[20,25],[15,28],[10,25],[2,27,1],[4,18]]),M,{sh:3,hi:2});P([[9,3],[21,3],[21,7],[9,7]],D,{sh:1});P(oval(15,6,2.6,2.6),G,{sh:0});if(k===1)[10,15,20].forEach(x=>S.line([[x,9],[x-1,24]],M,2))}
  else if(s===7){S.line([[7,2],[15,10]],G,3);S.line([[23,2],[15,10]],G,3);if(k===0){P([[15,8],[24,15],[20,26],[10,26],[6,15]],G,{sh:1});P(spline([[15,11],[21,17],[15,24],[9,17]]),D,{sh:1,hi:2})}else if(k===1){P([[12,8],[18,8],[18,13],[24,13],[24,19],[18,19],[18,28],[12,28],[12,19],[6,19],[6,13],[12,13]],G,{sh:1});P(oval(15,16,3,3),D,{sh:0,hi:2})}else{P(oval(15,18,9,9),D,{sh:2,hi:3});S.stamp(10,13,['ww','w.'],{w:[WH,5]});P([[10,25],[20,25],[22,29],[8,29]],G,{sh:0})}}
  else if(k===0){P(oval(15,19,9,9),G,{sh:2});P(oval(15,19,5,5),RED,{sh:0});for(let y=13;y<26;y++)for(let x=9;x<22;x++)if((x-14.5)**2+(y-18.5)**2<20)S.dot(x,y,null,0);P([[15,1],[21,6],[15,12],[9,6]],D,{sh:1,hi:2})}
  else if(k===1){S.line([[6,2],[14,12]],G,3);S.line([[24,2],[16,12]],G,3);P(oval(15,19,8.5,8.5),G,{sh:1});P(oval(15,19,5,5),D,{sh:1,hi:2})}
  else{P(oval(15,6,4,4),G,{sh:1});P(spline([[15,9],[22,20],[15,28],[8,20]]),D,{sh:2,hi:2})}
  if(it.r>=4)[[3,4],[26,25],[25,3]].forEach(([x,y])=>S.stamp(x-1,y-1,['.w.','www','.w.'],{w:[GOLD,5]}));
  return tex(S)})}

/* ---- 技能書 ---- */
const SKC={slam:20,combo:200,heal:130,guard:215,fire:12,ice:195,drain:340,pierce:45,bolt:52,roar:0,finish:285,meteor:28,pAtk:4,pHp:345,pDef:220,pCrit:48,pGold:44,pExp:265,wave:200,vine:110,bless:55,shadow:250,nova:190,dragon:8,judge:48,pCd:330,pSkill:275,pLeech:350};
const GLYPH={slam:['..kk..','..kk..','k.kk.k','.kkkk.','..kk..'],combo:['k..k..k','.k..k..','..k..k.','k..k..k'],heal:['..kk..','..kk..','kkkkkk','kkkkkk','..kk..','..kk..'],guard:['kkkkkk','k.kk.k','kkkkkk','.kkkk.','..kk..'],fire:['..k...','..kk..','.kkkk.','kk..kk','.kkkk.'],ice:['k.kk.k','.kkkk.','kk..kk','.kkkk.','k.kk.k'],drain:['kk..kk','kk..kk','.k..k.','.k..k.'],pierce:['....kk','k..kk.','.kkk..','.kk...','k..k..'],bolt:['...kk','..kk.','.kkkk','..kk.','.k...'],roar:['k.k..k','kkk.k.','kkkk.k','kkk.k.','k.k..k'],finish:['.kkkk.','k.kk.k','kkkkkk','.kkkk.','.k..k.'],meteor:['k...k.','.k...k','..kk..','.kkkk.','..kk..'],pAtk:['..kk..','.kkkk.','kk..kk','..kk..'],pHp:['kk.kk','kkkkk','.kkk.','..k..'],pDef:['kkkkk','kk.kk','.kkk.','..k..'],pCrit:['.kkkk.','kk..kk','k.kk.k','kk..kk','.kkkk.'],pGold:['.kkk.','k.k.k','k.k.k','.kkk.'],pExp:['..k..','.kkk.','kkkkk','.k.k.'],wave:['.kk...','k..k.k','....kk','.kk...','k..k.k','....kk'],vine:['k...k.','.k.k..','..k...','.k.k..','k...k.','.k.k..'],bless:['..k..','k.k.k','.kkk.','kkkkk','.kkk.','k.k.k'],shadow:['kk..kk','kk..kk','.k..k.','kkkkkk','.k..k.'],nova:['..k..','k.k.k','.kkk.','kk.kk','.kkk.','k.k.k'],dragon:['kk....','.kkk..','kk.kk.','.kkkkk','..kkk.'],judge:['.kkkk.','..kk..','..kk..','.kkkk.','..kk..','...k..'],pCd:['k..k..','.kk..k','k.kkk.','..k.k.','.k...k'],pSkill:['.kkk.','k.k.k','kkkkk','k.k.k','.kkk.'],pLeech:['..k..','..k..','.kkk.','kkkkk','.kkk.']};
const book=id=>keep('b'+id,()=>{const S=Sprite(30,30),c=ramp(SKC[id]||0,62,/^p/.test(id)?44:54);S.part([[6,3],[25,3],[25,24],[6,24]],WH,{sh:0});S.part([[4,3],[23,3],[23,26],[4,26]],c,{sh:2});S.line([[8,4],[8,25]],c,1);S.line([[5,26],[24,26]],WH,3);const g=GLYPH[id];if(g)S.stamp(16-Math.floor(g[0].length/2),13-Math.floor(g.length/2)+1,g,{k:[ramp(48,80,88),5]});return tex(S)});
const coin=k=>keep('c'+k,()=>{const S=Sprite(18,18);if(k==='gold'){S.part(oval(9,9,7.5,7.5),GOLD,{sh:2,hi:2});S.stamp(7,5,['.k.','kkk','k.k','kkk','k.k','kkk','.k.'],{k:[GOLD,1]})}else if(k==='dust'){S.part([[2,12],[7,5],[12,8],[16,13],[13,16],[4,16]],STEEL,{sh:2});S.dot(8,8,STEEL,5)}else if(k==='xp'){const p=[];for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,z=i%2?3.4:8;p.push([9+Math.cos(q)*z,9.5+Math.sin(q)*z])}S.part(p,ramp(265,70,66),{sh:1})}else{S.part([[3,6],[15,6],[16,15],[2,15]],ramp(28,60,50),{sh:2});S.part([[3,3],[15,3],[16,8],[2,8]],GOLD,{sh:1});S.dot(9,9,GOLD,5)}return tex(S)});

/* ---- 場景：每 10 關換一種，之後換顏色繼續 ---- */
const BIO=['青草坡','蘑菇森林','水晶礦坑','紫霧沼澤','雪落平原','火山腳下','糖果荒地','星空遺跡'];
const zone=st=>{const z=Math.floor((Math.max(1,st)-1)/10);return{z,b:z%8,name:BIO[z%8]+(z>=8?' '+(Math.floor(z/8)+1):'')}};
const PAL=[['#9be0f5','#cdf1fb','#8ccf7f','#6fb866','#4f9850'],['#7cc4b0','#b5e2cf','#5a9e78','#6b8f52','#47693c'],['#2b2f5e','#434a86','#3a3f74','#565d9b','#33386a'],['#7f6aa8','#b19bcf','#5f5390','#6f7f62','#48573f'],['#b7d6f3','#e9f4ff','#cfe2f5','#f4f9ff','#c1d5ec'],['#5a2b3b','#a24a3f','#6d3440','#6b4a4c','#43303a'],['#ffd6e6','#fff0f5','#f9b7d0','#ffe3b0','#e7ab78'],['#141a42','#2e2f6e','#26295c','#5b5f94','#373b6b']];
function scene(st,w,h){const Z=zone(st);w=Math.ceil(w/2)*2;return keep('s'+Z.z+'.'+w+'.'+h,()=>{
  const c=document.createElement('canvas'),W=w*2;c.width=W;c.height=h;const g=c.getContext('2d'),p=PAL[Z.b],r=rng(Z.z*977+5),n=a=>Math.floor(r()*a),R=(f,x,y,a,b)=>{g.fillStyle=f;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))},gy=h-26;
  const wrap=(f,x,y,a,b)=>{R(f,x,y,a,b);if(x+a>W)R(f,x-W,y,a,b);if(x<0)R(f,x+W,y,a,b)},disc=(f,x,y,a,b)=>{for(let j=-b;j<=b;j++){const q=Math.round(a*Math.sqrt(1-j*j/(b*b||1)));wrap(f,x-q,y+j,q*2,1)}};
  for(let y=0;y<gy;y++)R(y<gy*.55||(y%3&&y<gy*.7)?p[0]:p[1],0,y,W,1);
  if(Z.b===7||Z.b===2)for(let i=0;i<W/6;i++)R(i%4?'#fff':'#ffe27a',n(W),n(gy-20),1,1);else if(Z.b!==5)for(let i=0;i<W/60;i++){const x=n(W),y=8+n(20);disc('#ffffff',x,y,9,3);disc('#ffffff',x+6,y-2,6,3)}
  for(let i=0;i<W/34;i++){const x=i*34+n(12),a=18+n(12),b=12+n(18);if(Z.b===2||Z.b===5||Z.b===7){for(let j=0;j<b+8;j++)wrap(p[2],x-a*j/(b+8)*.8,gy-b-8+j,a*1.6*j/(b+8)+1,1)}else disc(p[2],x,gy+4,a,b)}
  for(let i=0;i<W/42;i++){const x=i*42+n(20),y=gy+2;
    if(Z.b===0){wrap('#7a5230',x+5,y-10,3,10);disc('#5fae5c',x+6,y-16,9,8);disc('#7cc874',x+4,y-19,5,4)}
    else if(Z.b===1){wrap('#efe3cc',x+4,y-12,5,12);disc(i%2?'#e0605a':'#e8a13c',x+6,y-14,11,6);wrap(i%2?'#e0605a':'#e8a13c',x-5,y-13,23,2);wrap('#fff',x+1,y-18,3,2);wrap('#fff',x+9,y-17,3,2)}
    else if(Z.b===2){for(let j=0;j<16;j++)wrap(['#7fe0f0','#c79bff','#8fb2ff'][i%3],x+6-j*.35,y-16+j,j*.7+1,1);wrap('#fff',x+6,y-10,1,6)}
    else if(Z.b===3){wrap('#3b3350',x+5,y-20,3,20);wrap('#3b3350',x+1,y-15,5,2);wrap('#3b3350',x+7,y-18,6,2);disc('#c5b0e0',x+20,y,10,2)}
    else if(Z.b===4){for(let k=0;k<3;k++)for(let j=0;j<8;j++)wrap(j<3?'#fff':'#5f8f95',x+7-j,y-24+k*6+j,j*2+1,1)}
    else if(Z.b===5){for(let j=0;j<10;j++)wrap('#3a2530',x+6-j*.7,y-10+j,j*1.4+2,1);wrap('#ff8b3d',x+5,y-12,4,2);wrap('#ffd04a',x+6,y-14,2,2)}
    else if(Z.b===6){wrap('#fff',x+6,y-14,2,14);disc(['#ff8fb0','#8fd0ff','#ffd04a'][i%3],x+7,y-17,6,6);disc('#fff',x+7,y-17,3,3)}
    else{wrap('#8d91c4',x,y-18-n(8),6,26);wrap('#b4b8e0',x,y-18,2,18);wrap('#8d91c4',x-2,y-2,10,2)}}
  R(p[3],0,gy+1,W,25);R(p[4],0,gy+1,W,2);R(p[2],0,gy,W,1);for(let i=0;i<W/5;i++)R(i%3?p[4]:p[1],n(W),gy+7+n(17),2+n(4),1);
  return c})}
/* 職業 */
const JOBK={sword:0,knight:3,dragoon:3,berserk:1,warlord:1,mage:4,element:4,archmage:4,priest:4,bishop:4,archer:5,hunter:5,sniper:5,ranger:5,windwalk:5,thief:6,assassin:6,shadowlord:6,rogue:6,nightking:6,merchant:2,smith:2,machinist:2,alchemist:2,creator:2},JOBS=Object.keys(JOBK);
const jobKind=id=>JOBK[id],job=(id,t)=>gear({slot:0,r:Math.min(5,(t||0)+1),lv:1,seed:JOBS.indexOf(id)*7919+101},JOBK[id]);
window.HN_ART={gk,job,jobKind,rng,mob,mobName,gear,gearName,book,coin,scene,zone,RC,RB,KIND};
})();
