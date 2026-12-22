/* 頑夜 TOY｜像素紙娃娃與寵物引擎 v28.12.37。全部由程式即時畫出，原創造型。 */
/* 頑夜像素紙娃娃引擎：零件＝形狀＋色階，明暗與描邊由程式算。全部原創，不用任何現成圖。 */
const PX=(()=>{
const rng=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const hsl=(h,s,l)=>{h=(h%360+360)%360/360;s/=100;l/=100;const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return Math.round(255*(t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p))};return[f(h+1/3),f(h),f(h-1/3)]};
// 色階：0 描邊、1 深影、2 影、3 主色、4 亮、5 高光；陰影偏藍紫、亮部偏黃
const ramp=(h,s,l)=>{const m=(t,a)=>{let d=((t-h+540)%360)-180;return h+Math.max(-a,Math.min(a,d*.3))};
  return[hsl(m(265,24),Math.min(48,s*.6+10),Math.max(17,l*.36)),hsl(m(265,16),s*.8,l*.6),hsl(m(265,9),s*.88,l*.8),hsl(h,s,l),hsl(m(55,9),Math.min(100,s*1.02),l+(100-l)*.3),hsl(m(55,14),s,l+(100-l)*.62)]};
const spline=p=>{const o=[],n=p.length;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];if(b[2]&&c[2]){o.push(b);continue}
  const c1=b[2]?b:[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],c2=c[2]?c:[c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6];
  for(let k=0;k<8;k++){const t=k/8,u=1-t;o.push([0,1].map(j=>u*u*u*b[j]+3*u*u*t*c1[j]+3*u*t*t*c2[j]+t*t*t*c[j]))}}return o};
const oval=(x,y,rx,ry,rot=0)=>{const o=[];for(let i=0;i<28;i++){const a=i/28*Math.PI*2,u=Math.cos(a)*rx,v=Math.sin(a)*ry;o.push([x+u*Math.cos(rot)-v*Math.sin(rot),y+u*Math.sin(rot)+v*Math.cos(rot)])}return o};
function Sprite(W,H){
  const N=W*H,R=new Array(N).fill(null),T=new Int8Array(N),G=new Array(N).fill(''),X=new Uint8Array(N);let xf=p=>p,mir=false;
  const mask=pts=>{const q=pts.map(p=>xf(p)),m=new Uint8Array(N);for(let y=0;y<H;y++){const cy=y+.5,xs=[];for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if(a[1]>cy!==b[1]>cy)xs.push(a[0]+(cy-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil(xs[i]-.5));x<Math.min(W,xs[i+1]-.5);x++)m[y*W+x]=1}return m};
  const S={W,H,
    xform(f){xf=f||(p=>p);return S},
    part(pts,r,o={}){const m=mask(pts),n=o.sh===undefined?2:o.sh,a=o.hi===undefined?1:o.hi,in_=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&m[y*W+x];
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;if(!m[k])continue;R[k]=r;G[k]=o.tag||'';X[k]=0;
        const e=!in_(x-1,y)||!in_(x+1,y)||!in_(x,y-1)||!in_(x,y+1);
        if(e&&o.line!==0){T[k]=0;X[k]=1;continue}
        T[k]=n&&(!in_(x+n,y+1)||!in_(x+1,y+n+1))?2:a&&(!in_(x-a-1,y-1)||!in_(x-1,y-a-1))?4:3}
      return S},
    // 只換顏色、保留明暗：肚皮、斑紋、滾邊
    paint(pts,r,tag){const m=mask(pts);for(let k=0;k<N;k++)if(m[k]&&T[k]>0&&(!tag||G[k]===tag))R[k]=r;return S},
    tone(pts,d,tag){const m=mask(pts);for(let k=0;k<N;k++)if(m[k]&&T[k]>0&&(!tag||G[k]===tag))T[k]=Math.max(1,Math.min(5,T[k]+d));return S},
    line(a,r,t,tag){for(let i=0;i+1<a.length;i++){const p=xf(a[i]),q=xf(a[i+1]),n=Math.ceil(Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1])))||1;for(let j=0;j<=n;j++)S.dot(Math.floor(p[0]+(q[0]-p[0])*j/n),Math.floor(p[1]+(q[1]-p[1])*j/n),r,t,tag,1)}return S},
    dot(x,y,r,t,tag,raw){if(!raw)[x,y]=xf([x+.5,y+.5]).map(Math.floor);if(x>=0&&y>=0&&x<W&&y<H){const k=y*W+x;if(!tag||(G[k]===tag&&T[k]>0)){R[k]=r;T[k]=t;X[k]=0;if(!tag)G[k]=''}}return S},
    // 小圖樣：字元對應 [色階,明暗]
    stamp(x,y,rows,key){const o=xf([x+.5,y+.5]).map(Math.floor);rows.forEach((w,j)=>[...w].forEach((c,i)=>{if(key[c])S.dot(o[0]+i,o[1]+j,key[c][0],key[c][1],'',1)}));return S},
    data(){const a=new Uint8ClampedArray(N*4);for(let k=0;k<N;k++)if(R[k]){const x=k%W,y=k/W|0,open=x<1||y<1||x>W-2||y>H-2||!R[k-1]||!R[k+1]||!R[k-W]||!R[k+W],c=R[k][X[k]&&!open?1:T[k]];a[k*4]=c[0];a[k*4+1]=c[1];a[k*4+2]=c[2];a[k*4+3]=255}return a}};
  return S}
const INK=[[38,26,48],[38,26,48],[58,42,70],[90,70,104],[255,255,255],[255,255,255]];
const WHITE=ramp(215,22,92),GOLD=ramp(43,82,58),STEEL=ramp(215,16,68),LEATHER=ramp(26,46,42),RED=ramp(355,68,54);

/* ---------------- 人物：48 格高，逐格設計 ---------------- */
const skinRamp=(h,s,l)=>[hsl(h-12,38,Math.max(20,l*.4)),hsl(h-10,s*.62,l*.74),hsl(h-5,s*.85,l*.9),hsl(h,s,l),hsl(h+4,s,l+(100-l)*.4),hsl(h+6,s,97)];
const HAIRC=[['栗棕',22,46,44],['蜂蜜金',44,86,66],['墨黑',250,20,32],['銀白',220,26,84],['櫻粉',345,78,80],['湖藍',198,68,64],['薰紫',270,54,70],['莓紅',352,62,50],['薄荷',160,50,68],['蜜橘',22,88,64]];
const CLOTHC=[['天藍',210,72,62],['草莓紅',354,72,60],['嫩綠',134,44,56],['奶油',42,70,87],['葡萄',270,46,62],['湖水',182,52,56],['鵝黃',46,90,66],['夜藍',228,44,40],['蜜桃',14,86,74],['櫻粉',344,76,82]];
const SKIN=[['白皙',24,90,90],['自然',24,78,82],['小麥',24,56,68],['深膚',20,44,50]];
const EYEC=[['琥珀',30,84,50],['海藍',210,84,54],['翠綠',150,60,42],['莓紅',348,74,54],['紫晶',272,60,60]];
const ITEMS={"race":[["race.human","人類",0],["race.elf","精靈",0],["race.cat","貓耳族",0],["race.rabbit","兔耳族",8],["race.dragon","龍角族",12],["race.imp","小惡魔",12],["race.angel","天使族",12],["race.sea","海精靈",10]],"hair":[["hair.round","圓圓短髮",0],["hair.spiky","翹翹刺蝟",3],["hair.bob","內捲鮑伯",0],["hair.twin","雙馬尾",3],["hair.pony","高馬尾",0],["hair.long","公主長髮",4],["hair.braid","側編辮",4],["hair.cotton","棉花捲",4],["hair.buns","丸子頭",4],["hair.ahoge","呆毛短髮",0]],"outfit":[["outfit.traveler","見習旅人",5],["outfit.guard","小小護衛",10],["outfit.starrobe","星星長袍",10],["outfit.forest","森林斗篷",8],["outfit.baker","甜點圍裙",6],["outfit.sailor","水手服",6],["outfit.haori","小羽織",8],["outfit.dino","恐龍裝",12],["outfit.tee","素色上衣",0],["outfit.overall","吊帶褲",0],["outfit.dress","小洋裝",0],["outfit.bear","熊熊睡衣",12],["outfit.rain","黃色小雨衣",6]],"hat":[["hat.none","無",0],["hat.wizard","巫師帽",6],["hat.feather","羽毛帽",5],["hat.catband","貓耳髮箍",4],["hat.crown","小皇冠",10],["hat.chef","廚師帽",4],["hat.goggles","護目鏡",5],["hat.flowers","花冠",5],["hat.knit","毛球帽",4],["hat.mask","鬼面具",5],["hat.mushroom","蘑菇帽",6],["hat.frog","青蛙帽",6],["hat.ribbon","大蝴蝶結",4]],"back":[["back.none","無",0],["back.cape","小披風",4],["back.butterfly","蝶翼",10],["back.bag","小背包",4],["back.wings","小翅膀",8]],"hand":[["hand.none","無",0],["hand.wand","星星杖",5],["hand.sword","木劍",4],["hand.donut","甜甜圈",3],["hand.ticket","抽賞券",3],["hand.lantern","提燈",4],["hand.balloon","氣球",3]],"kind":[["pet.fox","狐靈",10],["pet.rabbit","垂耳兔",5,1],["pet.dragon","角龍崽",15],["pet.owl","夜梟",10],["pet.mushroom","菇菇獸",10],["pet.jelly","雲水母",12],["pet.turtle","殼龜",10],["pet.cat","圓臉貓",5,1],["pet.bear","麻糬熊",5,1],["pet.penguin","小企鵝",10],["pet.shiba","柴柴",5,1],["pet.hamster","倉鼠球",5,1],["pet.chick","小雞崽",5,1],["pet.pudding","布丁獸",12],["pet.ghost","小幽靈",12],["pet.unicorn","獨角小馬",15],["pet.seal","海豹寶寶",12],["pet.octopus","小章魚",10],["pet.cactus","仙人掌仔",10],["pet.star","星星糖",15]],"acc":[["acc.none","無",0],["acc.bell","鈴鐺項圈",0],["acc.scarf","圍巾",3],["acc.cape","小披風",4],["acc.flower","頭頂小花",3],["acc.eyepatch","單邊眼罩",3],["acc.bow","紅蝴蝶結",3]]};
const names=k=>ITEMS[k].map(x=>x[1]),PARTS={race:names('race'),hair:names('hair'),outfit:names('outfit'),hat:names('hat'),back:names('back'),hand:names('hand')};
function dollDNA(seed){const r=rng(seed*7+11),pick=a=>Math.floor(r()*a.length),P=(a,z)=>r()<z?0:1+Math.floor(r()*(a.length-1));
 return{gender:r()<.5?0:1,race:pick(PARTS.race),hair:pick(PARTS.hair),hairC:pick(HAIRC),skin:r()<.8?pick([0,1]):pick(SKIN),eye:pick(EYEC),face:Math.floor(r()*4),outfit:pick(PARTS.outfit),cloth:pick(CLOTHC),cloth2:pick(CLOTHC),hat:P(PARTS.hat,.3),back:P(PARTS.back,.45),hand:P(PARTS.hand,.3)}}
const FLOWER=['.p.','pyp','.p.'];
function doll(d,fr=0){
 const S=Sprite(60,62),b=fr===1?1:0,skin=skinRamp(...SKIN[d.skin].slice(1)),hr=ramp(...HAIRC[d.hairC].slice(1)),A=ramp(...CLOTHC[d.cloth].slice(1)),c2=d.cloth2===d.cloth?(d.cloth2+3)%CLOTHC.length:d.cloth2,B=ramp(...CLOTHC[c2].slice(1)),ey=ramp(...EYEC[d.eye].slice(1)),bl=skinRamp(4,88,80);
 const part=(p,r,o)=>S.part(spline(p),r,o),ov=(x,y,a,c,r,o)=>S.part(oval(x,y,a,c),r,o),both=f=>{f(x=>x);f(x=>48-x)};
 const body=p=>[p[0]+6,p[1]+8+b],foot=p=>[p[0]+6,p[1]+8],head=p=>[p[0]+6,p[1]+8+b];
 const W=WHITE,O=d.outfit,Q=d.race||0,girl=d.gender!==0,TEAL=ramp(176,56,62),IMP=ramp(330,46,46);
 S.xform(body);
 if(Q===2)part([[29,44],[37,45],[40,39],[38,33],[42,30],[45,36],[44,45],[38,50],[29,48]],hr,{sh:1});
 if(Q===3)ov(33,46,4,3.8,W,{sh:1});
 if(Q===4)part([[29,43],[37,45],[43,43],[47,37,1],[47,46],[40,51],[29,49]],TEAL,{sh:1});
 if(Q===5){part([[29,44],[37,46],[41,42],[43,43.6],[39,49],[29,47]],IMP,{sh:0,hi:0});S.part([[40,42],[42,36],[46,42]],IMP,{sh:0})}
 if(Q===7)part([[29,44],[37,44],[45,38,1],[43,45],[46,51,1],[37,48],[29,48]],TEAL,{sh:1});
 if(d.back===1)part([[18,34],[30,34],[36,42],[38,49],[30,50],[18,50],[10,49],[12,42]],B,{sh:2});
 if(d.back===2)both(X=>{part([[X(28),38],[X(34),31],[X(42),29],[X(44),35],[X(38),40]],B,{});part([[X(29),40],[X(37),40],[X(40),45],[X(35),48],[X(30),44]],A,{})});
 if(d.back===3){part([[16,33],[32,33],[36,38],[35,46],[13,46],[12,38]],ramp(28,50,52),{});part([[17,31],[31,31],[34,35],[31,37],[17,37],[14,35]],B,{})}
 if(d.back===4)both(X=>part([[X(28),39],[X(34),33],[X(42),32],[X(41),36],[X(43),39],[X(38),41],[X(36),44],[X(30),43]],W,{}));
 // 後髮
 S.xform(head);const H=d.hair;
 const bk={2:[[10,18],[24,9],[38,18],[41,28],[38,35],[24,36],[10,35],[7,28]],5:[[10,18],[24,8],[38,18],[41,30],[41,43],[37,47],[24,45],[11,47],[7,43],[7,30]],7:[[7,20],[10,11],[24,6],[38,11],[41,20],[44,28],[41,36],[33,38],[24,36],[15,38],[7,36],[4,28]]}[H];
 if(bk)part(bk,hr,{hi:0,sh:3});
 if(H===3)both(X=>part([[X(36),14],[X(42),13],[X(48),19],[X(48),30],[X(43),37],[X(40),30],[X(38),22]],hr,{}));
 if(H===4)part([[29,10],[36,3],[45,7],[49,17],[47,28],[42,33],[40,26],[39,18],[34,14]],hr,{});
 // 腳
 S.xform(foot);const shoe=O===1?STEEL:O===5?W:O===7||O===11?A:O===12?ramp(48,94,60):ramp(24,48,46),leg=O===1?STEEL:O===0||O===3||O===9?B:O===7||O===11?A:skin;
 if(O!==2)for(const x of[20,28])S.part([[x-2.6,43],[x+2.6,43],[x+2.6,50],[x-2.6,50]],leg,{sh:1,hi:0});
 for(const x of[19.6,28])ov(x,O===7?50:50.4,O===7?4:3.7,2.7,shoe,{sh:1});
 if(O===5)for(const x of[20,28])S.line([[x-2,46],[x+1,46]],A,3);
 S.xform(body);
 // 軀幹
 if(O===0){part([[19,33],[29,33],[32,40],[33,46],[15,46],[16,40]],A,{});S.line([[16,42],[31,42]],LEATHER,2);S.stamp(23,41,['gg','gg'],{g:[GOLD,4]});part([[17,33],[24,35],[31,33],[32,36],[24,39],[16,36]],B,{sh:1});part([[26,36],[30,36],[31,42],[27,42]],B,{sh:1,hi:0})}
 if(O===1){part([[19,33],[29,33],[32,40],[31,45],[17,45],[16,40]],STEEL,{});part([[17,42],[31,42],[33,48],[24,49],[15,48]],A,{sh:1});S.line([[17,42],[30,42]],GOLD,4);S.stamp(22,36,['g.g','ggg','.g.'],{g:[GOLD,4]})}
 if(O===2){part([[19,33],[29,33],[33,42],[36,51],[24,52.5],[12,51],[15,42]],A,{sh:3,tag:'r'});S.paint([[0,48.4],[60,48.4],[60,56],[0,56]],W,'r');S.stamp(17,43,['.g.','ggg','.g.'],{g:[GOLD,4]});S.stamp(28,41,['g'],{g:[GOLD,5]});S.stamp(26,46,['g'],{g:[GOLD,5]});part([[18,33],[24,34],[30,33],[31,37],[24,40],[17,37]],B,{sh:1});S.stamp(23,37,['gg','gg'],{g:[GOLD,4]})}
 if(O===3){part([[19,34],[29,34],[31,45],[17,45]],W,{hi:0});S.line([[18,42],[30,42]],LEATHER,2);part([[17,33],[24,32],[31,33],[36,43],[31,46],[27,43],[24,38],[21,43],[17,46],[12,43]],A,{});S.stamp(23,35,['gg','gg'],{g:[GOLD,4]})}
 if(O===4){part([[18,38],[30,38],[35,47],[24,49],[13,47]],B,{});part([[19,33],[29,33],[31,40],[17,40]],W,{hi:0});part([[20,37],[28,37],[30,45],[24,47.5],[18,45]],A,{sh:1});S.stamp(22,40,['r.r','rrr','.r.'],{r:[RED,4]});S.stamp(20,33,['rr..rr','rrrrrr','rr..rr'],{r:[RED,3]})}
 if(O===5){part([[19,33],[29,33],[31,41],[17,41]],W,{hi:0});if(girl){part([[17,40],[31,40],[35,46.5],[24,48],[13,46.5]],A,{sh:0,tag:'k'});[17,21,25,29].forEach(x=>S.line([[x,42],[x+(x-24)*.2,46]],A,2,'k'))}else part([[17,40],[31,40],[31.6,47.6],[25,47.6],[24,45.6,1],[23,47.6],[16.4,47.6]],A,{sh:1,hi:0});part([[16,33],[32,33],[32,38],[27,38],[24,40],[21,38],[16,38]],A,{sh:0});S.line([[17,36],[21,36]],W,4);S.line([[27,36],[31,36]],W,4);S.stamp(21,38,['rr.rr','.rrr.','r...r'],{r:[RED,3]})}
 if(O===6){part([[18,33],[30,33],[32,42],[34,49],[24,50],[14,49],[16,42]],A,{sh:3,tag:'r'});S.line([[20,33],[24,38]],W,5);S.line([[28,33],[24,38]],W,5);part([[16,39],[32,39],[32,44],[16,44]],B,{sh:1,hi:0});S.line([[17,41],[30,41]],GOLD,4);S.stamp(27,45,FLOWER,{p:[W,5],y:[GOLD,4]})}
 if(O===7){part([[34,45],[41,43],[44,47],[34,50]],A,{sh:1});part([[19,33],[29,33],[33,40],[33,47],[24,49.5],[15,47],[15,40]],A,{});ov(24,42,5.4,6,ramp(CLOTHC[d.cloth][1],50,92),{sh:0,line:0});S.line([[21,41],[26,41]],A,2);S.line([[21,44],[26,44]],A,2)}
 if(O===8){part([[19,33],[29,33],[31,40],[31,44],[17,44],[17,40]],A,{sh:1});part([[17,42],[31,42],[31.6,47.6],[25,47.6],[24,45.6,1],[23,47.6],[16.4,47.6]],B,{sh:1,hi:0});S.stamp(23,36,['w.w','www','.w.'],{w:[W,5]})}
 if(O===9){part([[19,33],[29,33],[31,40],[17,40]],W,{hi:0,sh:1});part([[19,38],[29,38],[32,44],[31.6,48],[25,48],[24,46,1],[23,48],[16.4,48],[16,44]],B,{sh:1});S.line([[19,34],[20,39]],B,3);S.line([[28,34],[27,39]],B,3);S.stamp(19,39,['g......g'],{g:[GOLD,4]});S.stamp(22,41,['bbbb','bbbb'],{b:[B,2]})}
 if(O===10){part([[19,33],[29,33],[31,38],[36,48],[24,49.4],[12,48],[17,38]],A,{sh:2,tag:'r'});S.paint([[0,46],[60,46],[60,52],[0,52]],W,'r');part([[17,33],[24,35],[31,33],[31,36],[24,38.4],[17,36]],W,{sh:0});S.stamp(23,36,['rr','rr'],{r:[RED,3]});S.line([[17,40],[30,40]],B,3)}
 if(O===11){part([[19,33],[29,33],[33,40],[33,47],[24,49.5],[15,47],[15,40]],A,{});ov(24,42.4,5.4,5.6,W,{sh:0,line:0,hi:0});S.stamp(22,38,['k..k','.kk.'],{k:[LEATHER,2]});S.stamp(20,33,['bbb.bbb','.bbbbb.'],{b:[B,3]})}
 if(O===12){const y=ramp(48,94,64);part([[19,33],[29,33],[33,41],[35,48],[24,49.6],[13,48],[15,41]],y,{});S.line([[24,37],[24,48]],y,1);S.stamp(25,38,['b','.','.','b','.','.','b'],{b:[A,3]});part([[17,32],[31,32],[32,36],[24,38],[16,36]],y,{sh:1})}
 // 手臂
 const sl=O===5||O===4||O===9?W:O===1?STEEL:O===12?ramp(48,94,64):A;
 if(O!==3)both(X=>part(O===6||O===2?[[X(29),34],[X(34),37],[X(37),43],[X(32),45],[X(29),40]]:[[X(29),34],[X(33),36],[X(35),41],[X(32),43],[X(29),40]],sl,{sh:1}));
 both(X=>ov(X(O===3?35.4:34.2),O===6||O===2?45:43.6,2.2,2.2,O===7||O===11?A:skin,{sh:0,hi:0}));
 if(O===1)both(X=>ov(X(32),36,3.4,3,STEEL,{sh:1}));
 // 頭
 S.xform(head);
 both(X=>ov(X(37),26,2.6,3,skin,{sh:0,hi:0}));
 part([[24,11],[34,14],[37.4,22],[36.4,29],[31,33.6],[24,34.4],[17,33.6],[11.6,29],[10.6,22],[14,14]],skin,{sh:0,hi:0,tag:'f'});
 S.line([[17,33],[30,33]],skin,2,'f');
 // 五官：眼距寬、位置低
 const E={k:[INK,0],K:[INK,1],w:[W,5],i:[ey,3],l:[ey,4],d:[ey,1]},L=14,Rr=28,y=23;
 const open=girl?['.KKK.','KkkkK','kwwdk','kwddk','kdiik','kiilk','.lll.']:['.....','.KKK.','KkkkK','kwwdk','kwdik','kiilk','.lll.'],happy=['.kkk.','k...k'];
 if(fr===2){S.stamp(L,y+4,['kkkkk'],E);S.stamp(Rr,y+4,['kkkkk'],E)}
 else if(d.face===2){S.stamp(L,y+3,happy,E);S.stamp(Rr,y+3,happy,E)}
 else if(d.face===3){S.stamp(L,y,open,E);S.stamp(Rr,y+3,happy,E)}
 else{S.stamp(L,y,open,E);S.stamp(Rr,y,open,E)}
 if(girl){if(fr===2||d.face===2){S.dot(L-1,y+4,INK,1);S.dot(Rr+5,y+4,INK,1)}else{S.dot(L-1,y+1,INK,0);S.dot(L-1,y+3,INK,1);if(d.face!==3){S.dot(Rr+5,y+1,INK,0);S.dot(Rr+5,y+3,INK,1)}else S.dot(Rr+5,y+4,INK,1)}}
 else{S.line([[L+.5,y-1.2],[L+4,y-.6]],hr,1);S.line([[Rr+.5,y-.6],[Rr+4,y-1.2]],hr,1)}
 S.stamp(L-2,y+6,['bbb','bbb'],{b:[bl,3]});S.stamp(Rr+4,y+6,['bbb','bbb'],{b:[bl,3]});S.dot(L-2,y+6,W,5);S.dot(Rr+4,y+6,W,5);
 const mc=skinRamp(4,60,42);
 S.stamp(d.face===1||d.face===2?22:21,y+7,d.face===1?['kkkk','krrk','.kk.']:d.face===2?['kkkk','krrk','.kk.']:d.face===3?['k..k','.kk.']:['k.k.k','.k.k.'],{k:[mc,3],r:[ramp(350,80,70),3]});
 // 前髮：先在額頭留一條影，再蓋髮
 const F={
 0:[[10,27],[8.6,20],[12,11],[19,7],[29,7],[36,11],[39.4,20],[38,27],[36,24],[34,20],[30,22,1],[27,18],[22,22,1],[19,18],[14,22,1],[12,23]],
 1:[[9,28,1],[6,23,1],[9,20],[4,14,1],[11,12],[10,4,1],[18,8],[23,1,1],[27,7],[36,3,1],[36,11],[44,12,1],[39,18],[42,23,1],[39,28,1],[36,22],[31,23,1],[28,18],[23,23,1],[19,18],[14,23,1],[12,22]],
 2:[[8,31],[8,19],[12,11],[19,7],[29,7],[36,11],[40,19],[40,31],[37,34],[35.6,28],[35,21],[24,22],[13,21],[12.4,28],[11,34]],
 3:[[10,28],[8.6,20],[12,11],[19,7],[29,7],[36,11],[39.4,20],[38,28],[36,21],[30,20],[24,14,1],[18,20],[12,21]],
 4:[[10,28],[8.6,20],[12,11],[19,7],[29,7],[36,11],[39.4,20],[38,28],[36,20],[31,15],[27,22,1],[21,19],[17,22,1],[12,22]],
 5:[[9,34],[8,19],[12,11],[19,7],[29,7],[36,11],[40,19],[39,34],[35.6,33],[35,21],[13,21],[12.4,33]],
 6:[[10,27],[8.6,20],[12,11],[19,7],[29,7],[36,11],[39.4,20],[38,28],[36,20],[31,14],[24,21],[13,22]],
 7:[[9,28],[6,23],[8,17],[7,11],[13,9],[17,4],[24,6],[31,4],[35,9],[41,11],[40,17],[42,23],[39,28],[36,22],[31,23],[28,19],[24,22],[20,19],[16,23],[12,22]]};
 F[8]=F[3];F[9]=F[0];
 if(H===8)both(X=>ov(X(36.6),8,5.4,5.2,hr,{}));
 if(H===9)part([[23,8],[20,3],[24,-1],[31,0],[26,3],[27,8]],hr,{sh:1});
 const fp=spline(F[H]);S.paint(fp.map(p=>[p[0],p[1]+1.4]),skin,'f').tone(fp.map(p=>[p[0],p[1]+1.6]),-1,'f');
 S.part(fp,hr,{sh:2,hi:0,tag:'h'});
 // 一圈亮光
 [[14,15],[15,14],[16,13],[17,13],[18,12],[19,12],[22,12],[23,12],[30,13],[31,13],[32,14]].forEach(p=>S.dot(p[0],p[1],hr,4,'h'));[[14,16],[16,14],[18,13],[22,13]].forEach(p=>S.dot(p[0],p[1],hr,4,'h'));[[16,13],[18,12]].forEach(p=>S.dot(p[0],p[1],hr,5,'h'));
 if(H===3)both(X=>S.stamp(Math.min(X(35),X(38)),13,['rrr','rrr','rrr'],{r:[RED,3]}));
 if(H===4)S.stamp(32,9,['.rrr','rrrr','rrr.'],{r:[RED,3]});
 if(H===6){ov(10,31,3.6,3.2,hr,{sh:1});ov(9.4,35.6,3.2,3,hr,{sh:1});ov(10,40,2.8,2.8,hr,{sh:1});S.stamp(8,42,['rrr','rrr'],{r:[RED,3]});ov(9.6,45,2,2.2,hr,{sh:0})}
 // 手持（左手）
 S.xform(body);
 const Y=O===6||O===2?1:0;
 if(d.hand===1){S.part([[8.4,34],[10.4,34],[10.4,51],[8.4,51]],LEATHER,{sh:0});S.part([0,1,2,3,4,5,6,7,8,9].map(i=>{const a=i*.6283-1.5708,q=i%2?2.4:5.2;return[9.4+Math.cos(a)*q,31+Math.sin(a)*q]}),GOLD,{sh:1,line:1})}
 if(d.hand===2){S.part([[1,29],[4,28],[13,41],[10.4,43]],ramp(32,56,66),{sh:1});part([[8,43],[14,38.6],[15.4,40.6],[9.4,45]],ramp(24,48,42),{sh:0,hi:0})}
 if(d.hand===3){ov(12.4,42+Y,4.6,4.4,ramp(34,76,72),{sh:1,tag:'o'});S.paint([[5,36],[20,36],[20,43+Y],[16,44+Y],[12,43+Y],[8,45+Y],[5,43+Y]],ramp(340,82,82),'o');S.stamp(11,41+Y,['kk','kk'],{k:[LEATHER,1]});[[9,40],[14,39],[10,38]].forEach(p=>S.stamp(p[0],p[1]+Y,['y'],{y:[GOLD,5]}))}
 if(d.hand===4){S.part([[7,38+Y],[17,38+Y],[17,45+Y],[7,45+Y]],GOLD,{sh:0});S.stamp(9,40+Y,['r.r','rrr','.r.'],{r:[RED,3]});S.stamp(14,40+Y,['r','.','r'],{r:[GOLD,2]})}
 if(d.hand===5){S.line([[13.6,44],[13.6,46]],INK,2);part([[10.4,45],[17,45],[18,49],[17,52],[10.4,52],[9.4,49]],GOLD,{sh:0});S.stamp(12,47,['ww','ww'],{w:[GOLD,5]})}
 if(d.hand===6){S.line([[13.6,43],[10,30],[10,24]],W,2);ov(9,17,6.4,7.2,B,{});S.stamp(6,13,['w.','ww'],{w:[W,5]});S.stamp(8,24,['b'],{b:[B,2]})}
 if(d.hand===1||d.hand===2)S.part(oval(12,43.6+(O===6||O===2?1:0),2.2,2.2),O===7?A:skin,{sh:0,hi:0});
 S.xform(head);
 // 種族特徵
 if(Q===1)both(X=>part([[X(35.6),24],[X(45),19.6,1],[X(40),28],[X(36),29]],skin,{sh:0,hi:0}));
 if(Q===2)both(X=>{part([[X(27),9],[X(36),-1,1],[X(38.6),13]],hr,{sh:1});part([[X(30.6),8],[X(35),3,1],[X(36.4),10]],skinRamp(346,86,82),{sh:0,line:0})});
 if(Q===3)both(X=>{part([[X(26),9],[X(26.6),-2],[X(31),-7],[X(34),-1],[X(33),10]],W,{sh:1});part([[X(28.6),7],[X(29),-1],[X(31),-4],[X(32),0],[X(31),8]],skinRamp(346,86,84),{sh:0,line:0})});
 if(Q===4)both(X=>{part([[X(30),9],[X(35),2],[X(42),-2,1],[X(41),6],[X(36),12]],TEAL,{sh:1});S.dot(X(37)|0,3,TEAL,5)});
 if(Q===5)both(X=>{part([[X(29),8],[X(33),1],[X(31),-3,1],[X(38),1],[X(36),10]],IMP,{sh:1});part([[X(36),25],[X(43),21.6,1],[X(38.6),29]],skin,{sh:0,hi:0})});
 if(Q===6){part([[14,0],[18,-3],[30,-3],[34,0],[30,3],[18,3]],GOLD,{sh:0});S.paint(oval(24,0,6.6,1.2),W);S.part(oval(24,0,6,1),ramp(48,60,95),{sh:0,hi:0,line:0});both(X=>part([[X(36),25],[X(44),17,1],[X(43),23],[X(45),26,1],[X(38),30]],W,{sh:0}))}
 if(Q===7)both(X=>part([[X(36),22],[X(45),16,1],[X(43),22],[X(46),26,1],[X(42),28],[X(43),33,1],[X(36),30]],TEAL,{sh:0}));
 // 帽飾
 const h=d.hat;
 if(h===1){part([[12,13],[17,3],[27,-5],[38,-3],[42,3],[35,3],[36,13]],A,{});part([[3,15],[14,11],[34,11],[45,15],[36,19],[12,19]],A,{sh:1});S.line([[14,11],[33,11]],B,3);S.line([[14,12],[33,12]],B,3);S.stamp(22,9,['.g.','ggg','ggg','.g.'],{g:[GOLD,4]})}
 if(h===2){part([[13,13],[16,3],[31,2],[36,12]],B,{});part([[4,15],[15,11],[34,11],[44,14],[35,18],[13,18]],B,{sh:1});S.line([[14,11],[33,11]],W,4);part([[32,11],[36,1],[43,-3],[43,5],[37,12]],RED,{sh:1})}
 if(h===3)both(X=>{part([[X(28),9],[X(37),0,1],[X(39),13]],hr,{sh:1});part([[X(31.6),8],[X(36),4,1],[X(37),10]],skinRamp(346,86,82),{sh:0,line:0})});
 if(h===4){S.part([[16,9],[15,0],[20,4],[24,-2],[28,4],[33,0],[32,9]],GOLD,{sh:1});S.stamp(23,4,['rr','rr'],{r:[RED,4]});S.stamp(18,6,['b'],{b:[ey,4]});S.stamp(29,6,['b'],{b:[ey,4]})}
 if(h===5){part([[14,6],[11,1],[17,-5],[24,-4],[31,-5],[37,1],[34,6]],W,{});S.part([[13,5],[35,5],[36,12],[12,12]],W,{sh:1})}
 if(h===6){S.line([[10,14],[37,14]],LEATHER,2);S.line([[10,15],[37,15]],LEATHER,2);for(const x of[18,30]){ov(x,14,5.6,4.6,GOLD,{sh:1});ov(x,14,3.4,2.8,ramp(195,76,76),{sh:0,line:0});S.stamp(x-2,12,['w','w'],{w:[W,5]})}}
 if(h===7)[[10,16],[15,11],[21,8],[27,8],[33,11],[37,16]].forEach((p,i)=>{ov(p[0],p[1]+1,3,2.4,ramp(134,46,52),{sh:0,hi:0});S.stamp(p[0]-1,p[1]-1,FLOWER,{p:[i%2?ramp(342,86,84):W,3+(i%2)],y:[GOLD,4]})});
 if(h===8){part([[10,15],[13,4],[24,0],[35,4],[38,15]],A,{});[15,20,25,30].forEach(x=>S.line([[x,5],[x-1,12]],A,2));part([[8,12],[24,11],[40,12],[40,18],[24,17],[8,18]],W,{sh:1});ov(24,-1.6,4.4,4,W,{sh:1})}
 if(h===9){ov(35,11,6,6.6,W,{sh:1});S.stamp(31,3,['rr','.r'],{r:[RED,3]});S.stamp(37,3,['.rr','.r.'],{r:[RED,3]});S.stamp(32,10,['k..k','....','.rr.'],{k:[INK,0],r:[RED,3]})}
 if(h===10){part([[5,16],[8,5],[24,-3],[40,5],[43,16],[24,18]],RED,{tag:'m'});[[15,5,4,3],[29,2,4,3],[36,11,3.4,3],[22,12,3,2.4],[9,13,2.4,2]].forEach(o=>S.paint(oval(...o),W,'m'))}
 if(h===11){const g=ramp(118,50,60);both(X=>{ov(X(33),4,5.4,5.2,g,{sh:1});ov(X(33),4,3,3,W,{sh:0,line:0});S.stamp(X(33)-1,3,['kk','kk'],{k:[INK,0]})});part([[8,16],[11,6],[24,3],[37,6],[40,16],[24,14]],g,{});S.stamp(20,10,['k......k','.kkkkkk.'],{k:[g,1]})}
 if(h===12){both(X=>part([[X(24),7],[X(35),0],[X(38),6],[X(34),13]],RED,{sh:1}));ov(24,7,3.2,3.2,RED,{sh:0})}
 return S}

/* ---------------- 寵物：圓滾滾正面坐姿 ---------------- */
const KIND=names('kind');
const PETC=[['奶油',42,86,88],['焦糖',28,72,64],['霧藍',206,66,74],['葡萄紫',266,52,70],['櫻花',346,86,86],['抹茶',104,42,68],['蜜桃',14,90,78],['雪白',214,40,95],['芝麻',240,12,40],['檸檬',50,92,74],['薄荷',164,56,76]];
const MARK=['素色','斑點','條紋','襪子','雙色'];const ACC=names('acc');
function petDNA(seed){const r=rng(seed*13+5),k=a=>Math.floor(r()*a.length);const c=k(PETC);let c2=k(PETC);if(c2===c)c2=(c+4)%PETC.length;const q=r();return{kind:k(KIND),c,c2,mark:k(MARK),eye:k(EYEC),acc:r()<.35?0:1+Math.floor(r()*(ACC.length-1)),rare:q<.02?3:q<.1?2:q<.35?1:0}}
const RARE=['普通','少見','稀有','閃光'];
function pet(d,stage=2,fr=0){
 const S=Sprite(52,46),pc=PETC[d.c],A=d.rare===3?ramp(pc[1]+150,90,82):ramp(...pc.slice(1)),B=ramp(...PETC[d.c2].slice(1)),ey=ramp(...EYEC[d.eye].slice(1)),b=fr===1?1:0,W=WHITE;
 const belly=d.c===7?ramp(26,70,93):ramp(pc[1],Math.min(70,pc[2]+10),Math.min(96,pc[3]+(d.c===8?48:16))),pink=skinRamp(348,86,82);
 const part=(p,r,o)=>S.part(spline(p),r,o),ov=(x,y,a,c,r,o)=>S.part(oval(x,y,a,c),r,o),both=f=>{f(x=>x);f(x=>40-x)};
 if(stage===0){S.xform(p=>[p[0]+6,p[1]+6+(fr===1?0:0)]);part([[20,11],[28,18],[31,27],[28,35],[20,38],[12,35],[9,27],[12,18]],belly,{sh:3,hi:2,tag:'e'});
  if(d.mark===2||d.mark===3){S.paint([[0,24],[10,27],[15,23],[20,27],[25,23],[30,27],[40,24],[40,29],[30,32],[25,28],[20,32],[15,28],[10,32],[0,29]],A,'e')}else if(d.mark===4)S.paint([[0,27],[40,27],[40,40],[0,40]],A,'e');else[[14,20,3],[24,24,3.4],[15,31,3],[27,33,2.6],[21,14,2]].forEach(o=>S.paint(oval(o[0],o[1],o[2],o[2]),A,'e'));
  if(d.rare>1)S.stamp(19,28,['.g.','ggg','.g.'],{g:[GOLD,5]});return S}
 const baby=stage===1,z=baby?.82:1,xf=p=>[26+(p[0]-20)*z,43+(p[1]-37)*z+(p[1]<34?b:0)];S.xform(xf);
 const K=d.kind,E={k:[INK,0],K:[INK,1],w:[W,5],i:[ey,3],l:[ey,4]};
 // 眼睛不隨縮放變形，幼年一樣大才可愛
 const face=(y,m,gap=6.4)=>{const e=['.kk.','kwkk','kwkk','kiik','.ll.'],hp=['.kk.','k..k'],c=[xf([20-gap,y]),xf([20+gap,y])];c.forEach((q,i)=>{const x=Math.round(q[0]-2),yy=Math.round(q[1]-2);
   if(d.acc===5&&i){S.xform();S.part(oval(x+2,yy+2.5,3.6,3.4),INK,{sh:0,hi:0});S.xform(xf);return}
   (fr===2?['kkkk']:e).forEach((w,j)=>[...w].forEach((ch,n)=>{if(E[ch])S.dot(x+n,yy+j+(fr===2?3:0),E[ch][0],E[ch][1],'',1)}));
   const bx=i?x+4:x-3;for(let n=0;n<3;n++)S.dot(bx+n,yy+5,pink,3,'',1)});
  const q=xf([20,y+3]),mx=Math.round(q[0]),my=Math.round(q[1]);(m||['k.k.k','.k.k.']).forEach((w,j)=>[...w].forEach((ch,n)=>{const t={k:[INK,2],n:[INK,0],p:[pink,2],r:[ramp(350,80,68),3],g:[GOLD,3],G:[GOLD,2]}[ch];if(t)S.dot(mx-(w.length>>1)+n,my+j,t[0],t[1],'',1)}))};
 const cat=['..n..','k.k.k','.k.k.'],mark=(t,cy)=>{if(d.mark===1)[[12,cy-5,2.6],[27,cy-6,2.2],[30,cy+1,1.8]].forEach(o=>S.paint(oval(o[0],o[1],o[2],o[2]),B,t));if(d.mark===2)[16,20,24].forEach(x=>S.paint([[x-1,cy-14],[x+1,cy-14],[x+1,cy-5],[x-1,cy-5]],B,t));if(d.mark===4)S.paint([[20,0],[44,0],[44,44],[20,44]],B,t)};
 const star=y=>{if(d.rare>0&&d.rare<3){const q=xf([20,y]);(d.rare===2?['.g.','ggg','.g.']:['g']).forEach((w,j)=>[...w].forEach((c,n)=>{if(c==='g')S.dot(Math.round(q[0])-(w.length>>1)+n,Math.round(q[1])+j,GOLD,4,'',1)}))}};
 const neck=(y,w=8)=>{if(d.acc===1){S.part([[20-w,y-1],[20+w,y-1],[20+w-1,y+2],[21-w,y+2]],RED,{sh:0,hi:0});ov(20,y+2.6,2.5,2.5,GOLD,{sh:0})}if(d.acc===2){part([[19-w,y-2],[20,y-1],[21+w,y-2],[21+w,y+2],[20,y+3],[19-w,y+2]],B,{sh:1});part([[24,y+1],[29,y+1],[30,y+8],[25,y+8]],B,{sh:1})}if(d.acc===6){both(X=>part([[X(20),y+.6],[X(27),y-3],[X(27),y+4]],RED,{sh:0}));ov(20,y+.6,1.9,1.9,RED,{sh:0,hi:0})}};
 const cape=()=>{if(d.acc===3)part([[12,25],[28,25],[34,36],[20,37],[6,36]],B,{sh:1})},flower=(x,y)=>{if(d.acc===4){const q=xf([x,y]);['.pp.','pyyp','pyyp','.pp.'].forEach((w,j)=>[...w].forEach((c,n)=>{const t={p:[skinRamp(342,90,84),3],y:[GOLD,4]}[c];if(t)S.dot(Math.round(q[0])+n-2,Math.round(q[1])+j-2,t[0],t[1],'',1)}))}};
 // 四足類共用：大圓頭＋小身體坐姿
 const sit=(ears,tail,face2,o={})=>{tail&&tail();cape();part([[20,24],[27,27],[30,34],[27,37.4],[13,37.4],[10,34],[13,27]],A,{sh:2,tag:'b'});ov(20,33,5,4.6,belly,{sh:0,line:0});
  both(X=>ov(X(26.6),36,3.8,2.5,d.mark===3?B:A,{sh:0,hi:0}));both(X=>ov(X(24),32,2.2,3,d.mark===3?B:A,{sh:0,hi:0}));if(d.mark===4)S.paint([[20,24],[40,24],[40,40],[20,40]],B,'b');
  o.back||ears();part(o.head||[[20,6],[29,8],[34,15],[33,22],[27,27],[20,28],[13,27],[7,22],[6,15],[11,8]],A,{sh:2,tag:'h'});mark('h',16);face2&&face2();o.back&&ears();star(8.6);neck(27.4)};
 const bub=()=>S.paint(oval(20,23,5.6,4),belly,'h');
 if(K===0){sit(()=>both(X=>{part([[X(24),9],[X(33),-4,1],[X(35),13]],A,{sh:1});part([[X(27.6),8],[X(32),1,1],[X(33),10]],d.c===8?pink:belly,{sh:0,line:0})}),()=>{part([[26,34],[32,32],[34,24],[39,19],[43,26],[41,34],[34,38]],A,{tag:'t'});S.paint([[32,14],[46,14],[46,25],[41,27],[37,24],[32,26]],belly,'t')},()=>{S.paint([[4,20],[12,19],[20,23],[28,19],[36,20],[36,30],[4,30]],belly,'h')});face(18,cat);flower(30,8)}
 if(K===1){sit(()=>both(X=>part([[X(27),8],[X(34),8],[X(39),16],[X(38),27],[X(34),30],[X(31),24],[X(31),14]],d.mark===3||d.mark===1?B:A,{sh:1})),()=>ov(31,33,3.6,3.6,belly,{sh:0}),bub,{back:1});part([[15,8],[16,3],[20,5],[24,3],[25,8],[20,10]],belly,{sh:0});face(18,['.p.','k.k','.k.'],5.6);flower(27,6)}
 if(K===7){sit(()=>both(X=>{part([[X(24),8],[X(32),-1,1],[X(34),13]],A,{sh:1});part([[X(27.4),7.6],[X(31),3,1],[X(32),10]],pink,{sh:0,line:0})}),()=>part([[27,35],[34,33],[35,25],[39,24],[39,34],[33,38]],d.mark===3?B:A,{sh:1}),bub);if(!baby)both(X=>{S.line([[X(33),20],[X(36.4),19]],INK,2);S.line([[X(33),22],[X(36.4),23]],INK,2)});face(18,cat);flower(30,7)}
 if(K===8){sit(()=>both(X=>{ov(X(29.6),7.6,4.8,4.8,A,{sh:1});ov(X(29.6),8,2.4,2.4,pink,{sh:0,line:0})}),null,()=>ov(20,21.6,5.2,3.8,belly,{sh:0,line:0}));face(17.4,['.nn.','.kk.']);flower(20,6)}
 if(K===2){sit(()=>{both(X=>part([[X(25),8],[X(31),0,1],[X(31),10]],GOLD,{sh:1}));if(!baby)[[20,6]].forEach(p=>part([[p[0]-3,p[1]+2],[p[0],p[1]-4,1],[p[0]+3,p[1]+2]],B,{sh:0}))},()=>{both(X=>part(baby?[[X(27),30],[X(35),25],[X(35),31]]:[[X(26),31],[X(33),21],[X(42),20,1],[X(40),25],[X(42),29,1],[X(37),30],[X(35),34]],B,{sh:1}));part([[26,36],[33,35],[39,31,1],[37,38],[28,39]],A,{sh:1})},()=>ov(20,22.6,7.4,4.2,belly,{sh:0,line:0}));face(16.6,['n..n','....','k..k','.kk.']);flower(29,8)}
 if(K===3){cape();both(X=>ov(X(24.6),37,3,1.8,GOLD,{sh:0}));both(X=>part([[X(23),8],[X(32),1,1],[X(32),12]],A,{sh:1}));part([[20,6],[30,9],[34,18],[33,30],[27,36.6],[20,37.4],[13,36.6],[7,30],[6,18],[10,9]],A,{sh:3,tag:'h'});mark('h',13);part([[20,26],[27,27],[28,33],[20,36],[12,33],[13,27]],belly,{sh:0,line:0});[[16,29],[22,29],[19,32],[25,32]].forEach(p=>S.stamp(p[0],p[1],['s.s','.s.'],{s:[belly,2]}));
  both(X=>part([[X(31),18],[X(37),24+b*0],[X(37),32],[X(32),33],[X(30),26]],d.mark===3?B:A,{sh:1}));both(X=>ov(X(26),17,7,7,belly,{sh:0,line:0}));star(8);if(d.acc!==3)neck(26);face(17,['ggg','.g.']);flower(30,6)}
 if(K===4){cape();both(X=>ov(X(24),37,3,1.8,belly,{sh:0,hi:0}));part([[13,20],[27,20],[30,30],[27,37],[20,38],[13,37],[10,30]],belly,{sh:2});both(X=>ov(X(30.6),30,2.4,2,belly,{sh:0,hi:0}));part([[20,2],[31,5],[38,14],[37,21],[28,23],[20,22],[12,23],[3,21],[2,14],[9,5]],A,{sh:3,tag:'h',hi:2});
  if(d.mark===2)[10,20,30].forEach(x=>S.paint([[20+(x-20)*.4-1,0],[20+(x-20)*.4+1,0],[x+3,24],[x-3,24]],W,'h'));else[[12,10,3.6],[26,8,4],[34,16,3],[19,17,3],[7,18,2.4]].forEach(o=>S.paint(oval(o[0],o[1],o[2],o[2]*.85),d.mark===0||d.mark===3?W:B,'h'));star(4);face(28,0,5);if([1,2,6].includes(d.acc))neck(35.4,6);flower(30,5)}
 if(K===5){const f=fr===1?-1:0;S.xform(p=>{const q=xf(p);return[q[0],q[1]-1+f]});
  [[8,31],[14,35],[20,33],[26,35],[32,31]].forEach(([x,e],i)=>{const w=i%2?1.2:-1.2;part([[x-1.8,22],[x+1.8,22],[x+1.8+w,26],[x+1.6-w,e-2],[x+w*.6,e+1],[x-1.6-w,e-2],[x-1.8+w,26]],i%2?B:belly,{sh:0,hi:0})});
  part([[20,1],[31,4],[38,13],[38,20],[33,24.6],[20,26],[7,24.6],[2,20],[2,13],[9,4]],A,{sh:2,hi:2,tag:'h'});mark('h',12);S.paint([0,1,2,3,4,5].flatMap(i=>[[i*7-1,26],[i*7+1,21.6],[i*7+4,21.6]]).concat([[44,30],[-4,30]]),belly,'h');S.stamp(8,6,['.ww','w..','w..'],{w:[W,5]});star(3.6);face(14.6);if([1,2,6].includes(d.acc))neck(25,7);flower(29,4);S.xform(xf)}
 if(K===6){const sc=PETC[d.c2],C=ramp(sc[1],sc[2]*.85,Math.min(64,sc[3]*.78));both(X=>ov(X(31),35,4,3,A,{sh:0}));part([[20,3],[31,6],[38,15],[38,27],[33,33],[7,33],[2,27],[2,15],[9,6]],C,{sh:2,hi:2,tag:'s'});[[20,7],[11.4,10],[28.6,10],[6,18],[34,18]].forEach(p=>S.paint([0,1,2,3,4,5].map(i=>[p[0]+Math.cos(i*1.047)*3.4,p[1]+Math.sin(i*1.047)*3]),d.mark===4?W:ramp(sc[1]+12,sc[2]*.8,Math.min(82,sc[3]*.98)),'s'));part([[3,28],[12,30],[28,30],[37,28],[36,33],[20,36],[4,33]],belly,{sh:0,hi:0});if(!baby&&d.rare>0)part([[17,4],[20,-3,1],[23,4]],GOLD,{sh:0});part([[20,13],[27.6,14.6],[31,21],[30,29],[25,33],[20,34],[15,33],[10,29],[9,21],[12.4,14.6]],A,{sh:2,tag:'h'});if(d.mark===1)S.paint(oval(26,18,2.4,2.2),B,'h');star(15);neck(33.4,6);face(23,['k.k','.k.'],5.4);flower(27,14)}
 if(K===9){cape();both(X=>ov(X(25),37,3.6,2,GOLD,{sh:0}));part([[20,5],[30,8],[34,17],[33,30],[27,36.6],[20,37.4],[13,36.6],[7,30],[6,17],[10,8]],A,{sh:3,tag:'h'});mark('h',11);S.paint([[20,14],[25,10],[31,14],[31,24],[29,33],[20,35.4],[11,33],[9,24],[9,14],[15,10]],belly,'h');both(X=>part([[X(32),20],[X(38),26],[X(37),31],[X(32),29]],d.mark===3?B:A,{sh:1}));part([[17,6],[16,0],[20,3],[24,-1],[23,6]],A,{sh:0});star(8);neck(26.6);face(18,['ggg','.G.']);flower(29,8)}
 if(K===10){sit(()=>both(X=>{part([[X(25),8],[X(31),1],[X(34.6),6],[X(34),13]],A,{sh:1});part([[X(28),8],[X(31),4],[X(32.6),9]],pink,{sh:0,line:0})}),()=>{part([[28,30],[33,22],[39,24],[40,31],[35,35],[29,35]],A,{sh:1,tag:'t'});S.paint(oval(35,30,3,3),belly,'t')},()=>{S.paint([[4,19],[12,20],[17,18.6],[20,21],[23,18.6],[28,20],[36,19],[35,30],[5,30]],belly,'h');[14,25].forEach(x=>S.stamp(x,10,['bb'],{b:[belly,3]}))});face(17.4,['.nn.','k.kk','.kk.']);flower(29,8)}
 if(K===11){cape();both(X=>ov(X(24),37,2.8,1.6,pink,{sh:0,hi:0}));both(X=>{ov(X(28.6),7.4,3.6,3.6,A,{sh:0});ov(X(28.6),8,1.8,1.8,pink,{sh:0,line:0})});part([[20,6],[29,8],[34,15],[37,24],[34,33],[27,37],[20,37.6],[13,37],[6,33],[3,24],[6,15],[11,8]],A,{sh:3,tag:'h'});mark('h',13);S.paint([[8,21],[16,19],[20,22],[24,19],[32,21],[34,29],[28,37],[12,37],[6,29]],belly,'h');both(X=>ov(X(24),29.6,2.6,2,A,{sh:0,hi:0}));S.stamp(19,29,['ss','ss','ss'],{s:[LEATHER,3]});star(8.6);if(d.acc!==3)neck(33,8);face(18,['.pp.','k.kk','.kk.'],7);flower(29,7)}
 if(K===12){cape();both(X=>ov(X(24.4),37.4,2.8,1.6,GOLD,{sh:0}));part([[20,7],[29,9.6],[34,17],[35,27],[30,34.6],[20,37],[10,34.6],[5,27],[6,17],[11,9.6]],A,{sh:3,tag:'h'});mark('h',13);S.paint(oval(20,32,8,5),belly,'h');both(X=>part([[X(33),21],[X(38.4),24],[X(37),30],[X(32),29]],d.mark===3?B:A,{sh:1}));part([[18,8],[14,2,1],[19,4],[21,0,1],[22,4],[26,2,1],[23,8]],A,{sh:0});star(10);if(d.acc!==3)neck(28.6);face(18.6,['ggg','GGG','.G.']);flower(30,9)}
 if(K===13){const ca=ramp(26,74,40);cape();part([[11,12],[29,12],[35,33],[32,37],[8,37],[5,33]],A,{sh:3,tag:'h'});part([[12,9],[28,9],[30.6,16],[28,19],[24.6,16.6],[21,20],[17,16.6],[13,19],[9.4,16]],d.mark===0?ca:B,{sh:1,hi:1});if(d.mark===1||d.mark===4)[[10,30],[29,24],[27,33]].forEach(p=>S.paint(oval(p[0],p[1],2,2),B,'h'));ov(20,6,3,3,RED,{sh:1});S.line([[20,3],[23,-1]],LEATHER,2);if(d.acc!==3)neck(33.4,9);face(24);flower(29,9)}
 if(K===14){const f=fr===1?-1:0;S.xform(p=>{const q=xf(p);return[q[0],q[1]-2+f]});const g=ramp(pc[1],Math.min(60,pc[2]),Math.max(88,pc[3]));part([[20,3],[30,6],[34,15],[35,28],[38,35,1],[31,32],[27,37,1],[22,33],[17,37,1],[12,33],[5,36,1],[6,26],[6,15],[10,6]],g,{sh:3,hi:2,tag:'h'});mark('h',12);both(X=>ov(X(34.6),23,3,2.2,g,{sh:0}));star(6);if(d.acc!==3)neck(27,7);else part([[9,24],[31,24],[34,30],[20,32],[6,30]],B,{sh:1});face(15.6,['kkk','krk','.k.']);flower(28,6);S.xform(xf)}
 if(K===15){sit(()=>both(X=>part([[X(26),9],[X(31),1,1],[X(33),12]],A,{sh:1})),()=>part([[27,31],[34,25],[40,27],[41,35],[36,38],[29,36]],B,{sh:1}),()=>{S.paint(oval(20,24,8,4.4),belly,'h')},{});part([[20,10],[26,7],[24,2],[14,3],[8,9],[5,19],[8,25],[11,18],[14,12]],B,{sh:1});part([[17.4,7],[20,-3.4,1],[22.6,7]],GOLD,{sh:1});S.line([[19,3],[21,2]],GOLD,2);S.line([[18.6,5.4],[21.6,4.4]],GOLD,2);face(17,['n..n','k..k','.kk.']);flower(30,9)}
 if(K===16){part([[31,31],[38,26],[42,30],[40,34],[42,38],[35,37]],A,{sh:1});part([[20,11],[30,14],[34,23],[36,33],[30,37],[10,37],[4,33],[6,23],[10,14]],A,{sh:3,hi:2,tag:'h'});mark('h',18);if(d.acc===3)part([[8,28],[32,28],[37,36],[20,38],[3,36]],B,{sh:1});both(X=>part([[X(31),30],[X(39),36],[X(33),38.4],[X(28),34]],A,{sh:0}));S.paint([[12,25],[20,23.6],[28,25],[26,31],[14,31]],belly,'h');[[13,27],[26,27]].forEach(p=>S.stamp(p[0],p[1],['s'],{s:[INK,2]}));star(14);if(d.acc!==3)neck(32.6,8);face(22,['.nn.','k.kk','.kk.'],6.6);flower(28,13)}
 if(K===17){[[7,33],[15,36],[25,36],[33,33]].forEach((p,i)=>{const o=i<2?-1:1;part([[p[0]-3,27],[p[0]+3,27],[p[0]+3+o,33],[p[0]+2+o*3,37],[p[0]-2+o*3,37],[p[0]-3+o,33]],i%3?A:d.mark===3?B:A,{sh:1})});part([[20,3],[31,6],[37,15],[36,25],[30,31],[10,31],[4,25],[3,15],[9,6]],A,{sh:3,hi:2,tag:'h'});mark('h',12);S.stamp(9,8,['.w','w.'],{w:[W,5]});if(d.acc===3)part([[8,26],[32,26],[37,34],[20,35],[3,34]],B,{sh:1});else neck(29.6,8);star(6);face(17.6,['.rr.','r..r','.rr.'],7);flower(29,6)}
 if(K===18){const gr=d.mark===0?A:A;if(d.acc===3)part([[12,20],[28,20],[36,34],[4,34]],B,{sh:1});both(X=>part([[X(28),25],[X(32),24],[X(33),17],[X(38),17],[X(38),26],[X(34),30],[X(28),30]],gr,{sh:1}));part([[20,4],[28,7],[31,16],[31,32],[9,32],[9,16],[12,7]],gr,{sh:3,hi:1,tag:'h'});mark('h',12);[[13,11],[25,10],[19,7],[12,26],[26,26],[20,28]].forEach(p=>S.stamp(p[0],p[1],['s'],{s:[belly,5]}));S.part([[8,30],[32,30],[31,33],[29,38],[11,38],[9,33]],ramp(16,62,58),{sh:1});if(d.acc!==4)S.stamp(18,1,['.pp.','pyyp','.pp.'],{p:[ramp(340,86,72),3],y:[GOLD,4]});star(7);if(d.acc!==3)neck(28,7);face(17.6,0,5.4);flower(20,3)}
 if(K===19){const f=fr===1?-1:0;S.xform(p=>{const q=xf(p);return[q[0],q[1]-2+f]});if(d.acc===3)part([[12,20],[28,20],[38,38],[2,38]],B,{sh:1});const pt=[];for(let i=0;i<10;i++){const a=i*.62832-1.5708,q=i%2?11.6:20.4;pt.push([20+Math.cos(a)*q,20+Math.sin(a)*q])}const rd=[];pt.forEach((p,i)=>{if(i%2)rd.push(p);else{const c=[20,20],v=[p[0]-c[0],p[1]-c[1]],n=Math.hypot(...v),u=[-v[1]/n*3,v[0]/n*3];rd.push([p[0]-u[0]-v[0]*.08,p[1]-u[1]-v[1]*.08],[p[0]+u[0]-v[0]*.08,p[1]+u[1]-v[1]*.08])}});part(rd,A,{sh:3,hi:2,tag:'h'});mark('h',12);S.stamp(16,8,['w.','.w'],{w:[W,5]});if(d.acc!==3)neck(29,7);face(18.4,0,5.6);flower(26,6);S.xform(xf)}
 // 幼年頂著蛋殼
 if(baby&&d.acc!==4){const t=[[-8,1],[-6,-5],[0,-8],[6,-5],[8,1],[5,-1.6],[2.6,1.4],[0,-1.4],[-2.6,1.4],[-5,-1.6]],y=({4:5,5:5,6:16,13:8,14:6,16:13,17:5,18:7,19:3})[K]||9;S.xform(p=>{const q=xf([20,y]);return[q[0]+p[0],q[1]+p[1]-(K===5?3:0)]});S.part(t,belly===A?W:ramp(42,60,94),{sh:1});S.dot(-3,-5,A,3);S.dot(2,-4,A,3);S.xform(xf)}
 if(d.rare===3)[[3,8],[47,11],[45,36],[4,34]].forEach((p,i)=>{if((i+(fr===1?1:0))%2)S.xform().stamp(p[0]-1,p[1]-1,['.w.','www','.w.'],{w:[GOLD,5]})});
 return S}
const at=(k,id)=>Math.max(0,ITEMS[k].findIndex(x=>x[0]===id));
// 存檔用固定編號，不存順序；之後加新品不會讓舊造型跑掉
const lookDNA=l=>Object.assign({gender:1,hairC:0,skin:0,eye:0,face:0,cloth:0,cloth2:3},l,...['race','hair','outfit','hat','back','hand'].map(k=>({[k]:at(k,l[k])}))),petLookDNA=l=>Object.assign({c:0,c2:1,mark:0,eye:0,rare:0},l,{kind:at('kind',l.kind),acc:at('acc',l.acc)});
return{GENDER:['男生','女生'],ITEMS,lookDNA,petLookDNA,Sprite,oval,ramp,spline,doll,pet,dollDNA,petDNA,PARTS,HAIRC,CLOTHC,SKIN,EYEC,KIND,PETC,MARK,ACC,RARE,FACE:['微笑','開口笑','瞇眼笑','眨眼'],rng}})();
if(typeof window!=='undefined')window.PX=PX;
