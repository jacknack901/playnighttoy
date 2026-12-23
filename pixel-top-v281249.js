/* 頑夜 TOY｜陀螺零件像素圖。結構是上蓋、輔助刃、固鎖、軸心；圖案全部原創。 */
(function(){
'use strict';
const N=window.PX,R=(h,s,l)=>N.ramp(h,s,l),C=22,TAU=Math.PI*2;
const pol=(n,f,o=0)=>Array.from({length:n},(_,i)=>{const[a,r]=f(i,n);const q=(a+o)*TAU;return[C+Math.cos(q)*r,C+Math.sin(q)*r]});
/* 每片刀刃：起點、尖端、收回，skew 決定旋向 */
const blades=(k,inn,out,skew,wide=.5)=>pol(k*3,i=>{const b=Math.floor(i/3)/k,s=i%3;return s===0?[b,inn]:s===1?[b+(wide+skew)/k,out]:[b+wide/k*1.6,inn]});
const circle=r=>N.oval(C,C,r,r);
const CAP={
  star:[R(210,78,58),s=>blades(5,11,18.5,0,.3)],fang:[R(356,70,54),s=>blades(3,12,19,.3,.5)],shell:[R(135,42,46),s=>pol(8,i=>[i/8,i%2?16:17.5])],
  wind:[R(178,58,52),s=>blades(6,12.5,18.5,.2,.5)],flame:[R(24,86,56),s=>blades(4,11.5,19,.22,.55)],moon:[R(268,50,60),s=>blades(2,12,19.5,.12,.6)],comet:[R(45,86,58),s=>blades(3,12.5,20,.1,.42)]
};
const AID={round:s=>circle(17),slash:s=>blades(9,15,19,.24,.5),wall:s=>pol(8,i=>[i/8+(i%2?.03:-.03)+.06,18.5]),wheel:s=>circle(19),heavy:s=>pol(6,i=>[i/6,19])};
const STEEL=R(215,14,66),DARK=R(225,20,36),GOLD=R(45,82,60),LIGHT=R(205,40,88);
function cap(s,k){const[c,f]=CAP[k];s.part(f(),c,{sh:2});s.part(circle(7.5),k==='comet'?DARK:STEEL,{sh:1});s.part(pol(6,i=>[i/6,3.6]),k==='comet'?GOLD:c,{sh:1});s.dot(C-1,C-1,LIGHT,5)}
function aid(s,k){s.part(AID[k](),STEEL,{sh:2});s.part(circle(k==='wheel'?14.5:13),DARK,{sh:0})}
function lock(s,n,r=20.5){const hi=/h$/.test(n);n=parseInt(n,10);const c=hi?R(24,52,46):R(222,16,46);if(n===1){s.part(N.oval(C+4,C,r-4,r-7),c,{sh:1});return}s.part(pol(n*4,i=>{const b=Math.floor(i/4)/n,k=i%4;return[b+[0,.12,.38,.5][k]/n*1.2,k===1||k===2?r:r-4]}),c,{sh:1})}
function tip(s,k){   // 軸心側面
  const c={flat:R(210,30,60),rush:R(356,70,56),gear:R(28,60,52),ball:R(135,42,50),needle:R(268,50,62),wide:R(45,70,58),low:R(330,66,58),hex:R(190,56,46)}[k];
  s.part([[11,8],[33,8],[33,14],[11,14]],DARK,{sh:1});s.part([[13,14],[31,14],[28,22],[16,22]],c,{sh:2});
  if(k==='ball')s.part(N.oval(C,28,7,7),LIGHT,{sh:2});else if(k==='needle')s.part([[18,22],[26,22],[22,38]],LIGHT,{sh:1});
  else if(k==='wide')s.part([[16,22],[28,22],[34,32],[10,32]],LIGHT,{sh:2});else if(k==='gear'){s.part([[14,22],[30,22],[30,32],[14,32]],LIGHT,{sh:1});for(let x=15;x<30;x+=4)s.part([[x,30],[x+3,30],[x+3,35],[x,35]],c,{sh:0})}
  else if(k==='hex'){s.part([[14,22],[30,22],[33,28],[30,34],[14,34],[11,28]],LIGHT,{sh:2});s.line([[18,23],[18,33]],c,2);s.line([[26,23],[26,33]],c,2)}else if(k==='low')s.part([[12,22],[32,22],[32,28],[12,28]],LIGHT,{sh:2});
  else s.part(k==='rush'?[[13,22],[31,22],[31,34],[13,34]]:[[16,22],[28,22],[28,33],[16,33]],LIGHT,{sh:2});
}
function put(s,c){c.width=s.W;c.height=s.H;const g=c.getContext('2d'),d=g.createImageData(s.W,s.H);d.data.set(s.data());g.putImageData(d,0,0)}
/* 組好的陀螺（從上往下看） */
window.PX_TOP=(eq,c)=>{const s=N.Sprite(44,44),k=i=>String(eq[i]).slice(2);lock(s,k(2));aid(s,k(1));cap(s,k(0));put(s,c)};
/* 對戰畫面用：預先轉好 16 個角度，放在 canvas 陣列 */
window.PX_TOP_FRAMES=eq=>{const a=document.createElement('canvas');PX_TOP(eq,a);return Array.from({length:16},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=44;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(22,22);g.rotate(i/16*TAU);g.drawImage(a,-22,-22);return c})};
/* 單一零件 */
window.PX_PART=(id,c)=>{const s=N.Sprite(44,44),k=id.slice(2);if(id[0]==='c')cap(s,k);else if(id[0]==='a')aid(s,k);else if(id[0]==='r'){lock(s,k,19);s.part(circle(9),STEEL,{sh:1});s.part(circle(4.5),DARK,{sh:0})}else tip(s,k);put(s,c)};
/* 展示櫃的盒子：依類別換顏色和圖樣 */
const BOX={公仔:[210,58,58],PVC:[210,58,58],景品:[190,50,52],盲盒:[340,66,64],扭蛋:[28,80,58],一番賞:[4,70,56],卡牌:[265,46,60],娃娃:[326,60,74],周邊:[150,40,50]};
window.PX_BOX=(cat,c)=>{const s=N.Sprite(32,34),b=R(...(BOX[cat]||[220,16,60])),w=R(45,40,92),K=R(230,20,34);
  if(cat==='扭蛋'){s.part(N.oval(16,18,12,12),b,{sh:2});s.part([[4,18],[28,18],[25,27],[16,30],[7,27]],w,{sh:2});s.line([[4,18],[27,18]],K,1)}
  else if(cat==='卡牌'){s.part([[9,4],[27,7],[24,30],[6,27]],w,{sh:1});s.part([[5,6],[22,4],[25,27],[8,30]],b,{sh:1});s.part(pol5(15,17,6),w,{sh:0})}
  else{s.part([[4,9],[16,4],[28,9],[28,27],[16,32],[4,27]],b,{sh:1});s.tone([[4,9],[16,4],[28,9],[16,14]],1);s.tone([[16,14],[28,9],[28,27],[16,32]],-1);
    if(cat==='盲盒')s.stamp(7,14,['.ww.','w..w','...w','..w.','....','..w.'],{w:[w,4]});else if(cat==='一番賞')s.stamp(7,15,['w...w','.w.w.','..w..','.w.w.','w...w'],{w:[w,4]});
    else if(cat==='娃娃')s.stamp(7,15,['w...w','wwwww','wkwkw','wwwww','.www.'],{w:[w,4],k:[K,1]});else{s.part([[6,13],[14,16],[14,27],[6,24]],LIGHT,{sh:0});s.stamp(8,17,['.kk.','.kk.','kkkk','.kk.','.kk.'],{k:[K,2]})}}
  put(s,c)};
const pol5=(x,y,r)=>Array.from({length:10},(_,i)=>{const q=i*Math.PI/5-Math.PI/2,k=i%2?r*.45:r;return[x+Math.cos(q)*k,y+Math.sin(q)*k]});
})();
