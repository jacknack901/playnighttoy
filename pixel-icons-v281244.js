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
  else{S(N.oval(8,8,6.5,6.5));S([[10,12],[13,9],[23,19],[20,22]],c,{sh:1});S([[17,20],[20,17],[22,19],[17,23]],c,{sh:1});S(N.oval(7.5,7.5,2.2,2.2),y,{sh:0})}
  return s};
/* 給任務中心畫獎勵圖 */
const icon=id=>{if(id.includes(':'))return mat(id);const s=N.Sprite(30,24),y=N.ramp(45,88,62),d=N.ramp(28,70,46),k=N.ramp(350,72,58);
  if(id==='ticket'){s.part([[2,4],[28,4],[28,9],[26,12],[28,15],[28,20],[2,20],[2,15],[4,12],[2,9]],y,{sh:1});for(let i=6;i<19;i+=3)s.stamp(20,i,['d'],{d:[d,3]});s.stamp(8,9,['r.r','rrr','.r.'],{r:[k,3]});s.stamp(22,11,['rr','rr'],{r:[k,3]})}
  else if(id==='coupon'){const g=N.ramp(158,56,52),w=N.ramp(150,30,95);s.part([[2,5],[28,5],[28,19],[2,19]],g,{sh:1});s.part([[4,7],[19,7],[19,17],[4,17]],w,{sh:0,line:0});s.stamp(8,8,['..r..','.rrrr','r.r..','.rrr.','..r.r','rrrr.','..r..'],{r:[g,1]});for(let i=7;i<18;i+=3)s.stamp(22,i,['w'],{w:[w,5]})}
  else if(id==='vip'){const p=N.ramp(264,54,60);s.part([[2,5],[28,5],[28,19],[2,19]],p,{sh:1});s.stamp(11,7,['...y...','..yyy..','yyyyyyy','.yyyyy.','.yy.yy.','yy...yy'],{y:[y,4]})}
  else{s.part([[9,3],[20,5],[18,10],[23,13],[17,21],[8,19],[10,13],[6,9]],y,{sh:1});s.stamp(12,10,['r.r','rrr','.r.'],{r:[k,3]})}
  return s};
window.PX_ICON=icon;
/* 把物品、造型或寵物畫到 canvas */
window.PX_THUMB=(id,c)=>{
  let s;
  if(/^(shard|ticket|coupon|vip)$/.test(id)||id.includes(':'))s=icon(id);
  else{
    const slot=Object.keys(N.ITEMS).find(k=>N.ITEMS[k].some(x=>x[0]===id));if(!slot)return;
    if(slot==='kind')s=N.pet(N.petLookDNA({kind:id,acc:'acc.none',c:0,c2:1,mark:0,eye:0,rare:0}),2);
    else if(slot==='acc')s=N.pet(N.petLookDNA({kind:'pet.cat',acc:id,c:0,c2:1,mark:0,eye:0,rare:0}),2);
    else s=N.doll(N.lookDNA({gender:0,race:'race.human',hair:'hair.ahoge',outfit:'outfit.tee',hat:'hat.none',back:'back.none',hand:'hand.none',hairC:3,skin:0,eye:1,face:0,cloth:2,cloth2:3,[slot]:id}),0);
  }
  c.width=s.W;c.height=s.H;c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);
};
})();
