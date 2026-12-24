/* 頑夜 TOY｜打怪的職業動作 v28.12.74：每個職業用自己的武器和攻擊方式。
 * 只負責畫，勝負和數值仍由後端決定。時間單位是「拍」，一拍 85 毫秒，傳進來的 T 可以有小數。全部是自己畫的圖形。 */
window.HN_ANIM=(()=>{
'use strict';
const R=HN_ART,PI=Math.PI,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ez=v=>{v=cl(v);return v*v*(3-2*v)},lp=(a,b,u)=>a+(b-a)*u;
/* m 動作：slash 砍、chop 重劈、thrust 刺、stab 雙刀、blink 瞬移、cast 施法、bow 拉弓、throw 丟、gun 開砲
 * p 飛出去的東西；n 一次幾發；c 顏色；snd 音效 */
const JOB={
  sword:{m:'slash',c:'#cfe6ff'},knight:{m:'thrust',c:'#dfe9ff',shield:1},dragoon:{m:'thrust',c:'#ff9a5a',long:1},berserk:{m:'chop',c:'#ff7a6a'},warlord:{m:'chop',c:'#ff4d4d',big:1},
  mage:{m:'cast',p:'orb',c:'#a98bff'},element:{m:'cast',p:'elem',c:'#ff8b3d'},archmage:{m:'cast',p:'star',c:'#ffb04a'},priest:{m:'cast',p:'holy',c:'#ffe79a'},bishop:{m:'cast',p:'pillar',c:'#fff3b8'},
  archer:{m:'bow',p:'arrow',c:'#e9f6c8'},hunter:{m:'bow',p:'arrow',c:'#7fd07a',trap:1},sniper:{m:'bow',p:'beam',c:'#ff6a6a'},ranger:{m:'bow',p:'arrow',n:2,c:'#8fe6d0'},windwalk:{m:'bow',p:'arrow',n:3,jump:1,c:'#7fe0ff'},
  thief:{m:'stab',c:'#e6ecf7'},assassin:{m:'blink',c:'#8ee060'},shadowlord:{m:'blink',c:'#b06bff',clone:1},rogue:{m:'throw',p:'knife',c:'#dfe9ff'},nightking:{m:'throw',p:'knife',n:3,c:'#c99bff'},
  merchant:{m:'throw',p:'coin',c:'#ffd04a',bag:1},smith:{m:'chop',c:'#ffb04a',spark:1},machinist:{m:'gun',p:'shell',c:'#ffb04a'},alchemist:{m:'throw',p:'flask',c:'#8ee060',flask:1},creator:{m:'cast',p:'homun',c:'#7fe39a',flask:1}
};
const KIND=[{m:'slash',c:'#cfe6ff'},{m:'chop',c:'#ffd9b0'},{m:'chop',c:'#ffd9b0'},{m:'thrust',c:'#dfe9ff'},{m:'cast',p:'orb',c:'#a9c4ff'},{m:'bow',p:'arrow',c:'#e9f6c8'},{m:'stab',c:'#e6ecf7'}];
const SND={slash:'clash',chop:'heavy',thrust:'clash',stab:'clash',blink:'clash',cast:'magic',bow:'bow',throw:'throw',gun:'gun'};
/* 沒有職業就看手上武器的外形 */
const style=(job,kind)=>JOB[job]||KIND[kind]||KIND[0];
const far=s=>/cast|bow|throw|gun/.test(s.m);
const BASE=s=>far(s)?4:2;

const box=(g,c,x,y,w,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const ln=(g,c,x0,y0,x1,y1,w=1)=>{const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n-w/2),Math.round(y0+(y1-y0)*i/n-w/2),w,w)};
const disc=(g,c,x,y,r)=>{g.fillStyle=c;for(let j=-Math.floor(r);j<=r;j++){const q=Math.round(Math.sqrt(r*r-j*j));g.fillRect(Math.round(x)-q,Math.round(y)+j,q*2+1,1)}};
const ring=(g,c,x,y,rx,ry,n,rot=0,s=2)=>{for(let i=0;i<n;i++){const a=i/n*PI*2+rot;box(g,c,x+Math.cos(a)*rx,y+Math.sin(a)*ry,s)}};
/* 刀光：一道彎月，中間最厚 */
const cres=(g,x,y,r,a0,a1,c,w=7)=>{const n=Math.max(8,Math.ceil(Math.abs(a1-a0)*r));for(let i=0;i<=n;i++){const u=i/n,a=lp(a0,a1,u),t=Math.max(1,Math.min(w,Math.abs(a1-a0)*r*.22)*Math.sin(PI*Math.pow(u,.7)));for(let j=0;j<t;j++)box(g,j<t*.45?'#fff':c,x+Math.cos(a)*(r-j),y+Math.sin(a)*(r-j),2)}};
/* 武器圖的握把在左下、尖端朝右上。rot=0 是斜上，.785 是水平向右 */
const gear=(g,p,x,y,rot,k=1,flip)=>{g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);g.rotate(rot);g.scale(k,k);{const z=p.k||1;g.drawImage(p,-7,-25,p.width/z,p.height/z)}g.restore()};
const glove=(g,x,y)=>{box(g,'#3a2436',x-3,y-3,6);box(g,'#c98a5a',x-2,y-2,4)};
const LIMB=['#8a5a34','#3fa877','#4a80ea','#9a58dc','#e8981c','#e0475c'];

/* ---- 弓：弓身、弦、搭上的箭都照拉弓的程度畫 ---- */
function arrow(g,x,y,a,c,len=16){const dx=Math.cos(a),dy=Math.sin(a),bx=x-dx*len,by=y-dy*len;ln(g,'#3a2436',bx,by,x,y,4);ln(g,'#f0cf96',bx,by,x,y,2);
  for(let i=0;i<6;i++)ln(g,i<1?'#fff':'#dfe7f7',x+dx*(5-i)-dy*i*.7,y+dy*(5-i)+dx*i*.7,x+dx*(5-i)+dy*i*.7,y+dy*(5-i)-dx*i*.7,1);[0,3].forEach(k=>{ln(g,c,bx+dx*k-dy*3-dx*2,by+dy*k+dx*3-dy*2,bx+dx*k+dy*3-dx*2,by+dy*k-dx*3-dy*2,1)})}
function bow(g,x,y,pull,a,rare,s,nock){
  const dx=Math.cos(a),dy=Math.sin(a),at=(u,v)=>[x+dx*u-dy*v,y+dy*u+dx*v],c=LIMB[rare]||LIMB[0],big=s.p==='beam'?1.25:1,L=17*big,bend=pull*5;
  let o=null;for(let pass=0;pass<2;pass++)for(let i=-10;i<=10;i++){const v=i/10,p=at(5-v*v*(12+bend),v*(L-bend*.5));if(o&&i>-10)ln(g,pass?(Math.abs(v)<.25?'#f3d9a8':c):'#2a1c34',o[0],o[1],p[0],p[1],pass?2:4);o=p}
  const t0=at(-7-bend,-(L-bend*.5)),t1=at(-7-bend,L-bend*.5),h=at(-7-bend*.6-pull*9,0);ln(g,'#fff',t0[0],t0[1],h[0],h[1],1);ln(g,'#fff',h[0],h[1],t1[0],t1[1],1);
  if(nock){const q=at(11-pull*9,0);arrow(g,q[0],q[1],a,s.c,18)}
  const e=at(4,0);glove(g,e[0],e[1]);glove(g,h[0],h[1])}

/* ---- 飛出去的東西。u 從 0 飛到 1 ---- */
function shot(g,o,T){
  const u=(T-o.t0)/Math.max(.01,o.t1-o.t0);if(u<0||u>1)return;const x=lp(o.x0,o.x1,u),arc=o.arc||0,y=lp(o.y0,o.y1,u)-Math.sin(PI*u)*arc,a=Math.atan2(o.y1-o.y0-Math.cos(PI*u)*PI*arc,o.x1-o.x0),c=o.c,k=o.k;
  if(k==='arrow'){for(let i=1;i<5;i++)box(g,i%2?'#fff':c,x-Math.cos(a)*(14+i*6),y-Math.sin(a)*(14+i*6),5-(i>>1),1);arrow(g,x,y,a,c)}
  else if(k==='beam'){ln(g,'rgba(255,255,255,.55)',o.x0,o.y0,x,y,5);ln(g,c,o.x0,o.y0,x,y,3);ln(g,'#fff',lp(o.x0,x,.5),lp(o.y0,y,.5),x,y,1);arrow(g,x,y,a,c,20)}
  else if(k==='orb'||k==='fire'){for(let i=5;i>0;i--)disc(g,i>3?c:k==='fire'?'#ff5a2a':'#7a5be0',x-Math.cos(a)*i*5,y-Math.sin(a)*i*5+Math.sin(i*2+T*3)*2,Math.max(1,6-i));disc(g,'#2a1c34',x,y,8);disc(g,k==='fire'?'#ff8b3d':c,x,y,7);disc(g,k==='fire'?'#ffe27a':'#e6dcff',x-1,y-1,4);box(g,'#fff',x-3,y-4,3)}
  else if(k==='ice'){[[0,0,6],[-12,-7,4],[-13,7,4]].forEach(([dx,dy,r])=>{for(let j=-r;j<=r;j++)box(g,j?'#8fe6ff':'#fff',x+dx-(r-Math.abs(j))*2,y+dy+j,(r-Math.abs(j))*4+2,1)});ring(g,'#dff8ff',x-14,y,8,8,5,T)}
  else if(k==='holy'){disc(g,'rgba(255,240,168,.45)',x,y,12);box(g,'#d9a520',x-3,y-10,6,20);box(g,'#d9a520',x-10,y-4,20,6);box(g,'#fffbe0',x-2,y-9,4,18);box(g,'#fffbe0',x-9,y-3,18,4);for(let i=1;i<4;i++)box(g,'#fff0a8',x-10-i*7,y+Math.sin(i+T*2)*5,3)}
  else if(k==='star'){for(let i=9;i>0;i--)disc(g,i>5?'#ff5a2a':i>2?'#ff8b3d':'#ffd04a',x-Math.cos(a)*i*6,y-Math.sin(a)*i*6,Math.max(1,(o.big?14:10)-i));disc(g,'#4a2a2a',x,y,o.big?15:10);disc(g,'#a0522d',x-1,y-1,o.big?12:7);box(g,'#ffd04a',x-4,y-4,3);box(g,'#ff8b3d',x+2,y+1,3)}
  else if(k==='knife'){const r=u*PI*5+o.i,dx=Math.cos(r)*8,dy=Math.sin(r)*8;ln(g,'#2a1c34',x-dx,y-dy,x+dx,y+dy,4);ln(g,'#eef3ff',x,y,x+dx,y+dy,2);ln(g,c,x-dx,y-dy,x,y,2);box(g,'rgba(255,255,255,.6)',x-16,y,8,1);box(g,'rgba(255,255,255,.4)',x-26,y+1,6,1)}
  else if(k==='coin')g.drawImage(R.coin('gold'),Math.round(x-6*Math.abs(Math.cos(u*9+o.i))-1),Math.round(y-7),Math.max(3,Math.round(12*Math.abs(Math.cos(u*9+o.i)))),13);
  else if(k==='flask'){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(u*9);bottle(g,0,0,c);g.restore();box(g,c,x-9,y+3,2);box(g,'#fff',x-14,y+1,2)}
  else if(k==='shell'){for(let i=1;i<6;i++)disc(g,i>3?'rgba(210,214,226,.5)':'rgba(255,200,120,.8)',x-i*7,y+Math.sin(i*3+T)*2,Math.max(1,6-i));disc(g,'#1c2233',x,y,7);disc(g,'#5b6480',x-1,y-1,4);box(g,'#fff',x-3,y-4,2)}
  else if(k==='homun'){const h=Math.abs(Math.sin(u*PI*2))*20,Y=o.y1-h;disc(g,'#1f5a3a',x,Y,11);disc(g,c,x,Y-1,9);disc(g,'#d6ffe0',x-3,Y-5,2);box(g,'#1f3a2a',x+1,Y-3,3,4);box(g,'#1f3a2a',x+6,Y-3,2,4);box(g,'#ff9ab0',x+3,Y+2,3,2);ln(g,'#3f8f4f',x,Y-10,x-2,Y-15,2);disc(g,'#8ee060',x-4,Y-16,2);disc(g,'#8ee060',x+2,Y-16,2)}
  else if(k==='bolt'){let X=o.x1;for(let i=0;i<10;i++){const n=X+((i*7+o.i)%3-1)*7;ln(g,'#fff27a',X,i*8,n,i*8+8,5);ln(g,'#fff',X,i*8,n,i*8+8,2);X=n}}
  else if(k==='pillar'){const w=Math.sin(PI*Math.min(1,u*.9+.1))*19;g.fillStyle='rgba(255,243,184,.55)';g.fillRect(Math.round(o.x1-w),0,Math.round(w*2),o.y1+26);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(Math.round(o.x1-w*.45),0,Math.round(w*.9),o.y1+26);for(let i=0;i<7;i++)box(g,'#fff7cf',o.x1+(i-3)*8,o.y1+20-((T*14+i*23)%70),2,5);ring(g,'#ffd768',o.x1,o.y1+24,24,5,16,T*.4,3)}
  else if(k==='rain'){arrow(g,x,y,a,c,14);box(g,'#fff',x-Math.cos(a)*22,y-Math.sin(a)*22,2)}
  else if(k==='trap'){const w=u<.6?16:lp(16,3,(u-.6)/.4),Y=o.y1+24;[-1,1].forEach(q=>{ln(g,'#3b4358',o.x1,Y,o.x1+q*w,Y-14+w*.4,4);ln(g,'#aab4c8',o.x1,Y,o.x1+q*w,Y-14+w*.4,2);for(let i=1;i<4;i++)box(g,'#fff',o.x1+q*w*i/3-1,Y-(14-w*.4)*i/3-3,2,4)})}
}
function bottle(g,x,y,c){box(g,'#2a1c34',x-5,y-5,10,12);box(g,'#2a1c34',x-3,y-9,6,5);box(g,'#e6f6ff',x-2,y-8,4,3);box(g,c,x-4,y-2,8,8);box(g,'#e6f6ff',x-4,y-4,8,2);box(g,'#fff',x-3,y-1,2,4);box(g,'#a0703c',x-2,y-10,4,2)}
function sack(g,x,y){disc(g,'#4a2f1e',x,y,8);disc(g,'#a8743f',x,y,7);box(g,'#4a2f1e',x-3,y-11,7,4);box(g,'#ffd04a',x-2,y-3,5,6);box(g,'#fff',x-1,y-2,1,3)}

/* ---- 機甲：玩家坐在上面，右手是大砲 ---- */
function mech(g,x,fy,T,back,walk,rec){const s=walk?Math.sin(T*1.4)*3:0;x-=rec;
  if(!back){[[-10,s],[6,-s]].forEach(([q,o])=>{box(g,'#1c2233',x+q-1,fy-14,8,14);box(g,'#7c88a6',x+q,fy-13+Math.max(0,o),6,9);box(g,'#1c2233',x+q-3,fy-5,12,6);box(g,'#a9b4cc',x+q-2,fy-4,10,3)});
    box(g,'#1c2233',x-17,fy-31,34,20);box(g,'#c8553d',x-16,fy-30,32,18);box(g,'#ef8157',x-16,fy-30,32,4);box(g,'#8f3626',x-16,fy-15,32,3);box(g,'#1c2233',x-7,fy-25,14,8);box(g,'#7fe0ff',x-6,fy-24,12,6);box(g,'#fff',x-5,fy-23,3,2);box(g,'#ffd04a',x-14,fy-24,4);box(g,'#ffd04a',x+10,fy-24,4)}
}
function cannon(g,x,y,rec,fire,T){x-=rec;box(g,'#1c2233',x-6,y-7,26,14);box(g,'#7c88a6',x-5,y-6,24,12);box(g,'#aab6d0',x-5,y-6,24,4);box(g,'#1c2233',x+18,y-9,7,18);box(g,'#5b6480',x+19,y-8,5,16);box(g,'#ffd04a',x,y-1,3);box(g,'#ffd04a',x+7,y-1,3);
  if(fire>0){const r=14*fire;disc(g,'#ff8b3d',x+30,y,r);disc(g,'#ffe27a',x+28,y,r*.65);disc(g,'#fff',x+27,y,r*.3);[-1,0,1].forEach(q=>ln(g,'#ffd04a',x+30,y+q*4,x+30+r*1.5,y+q*r,2))}}

/* 影子分身：把人物塗成同一個顏色 */
const DARK=new WeakMap(),shade=(h,c)=>{let m=DARK.get(h);if(!m)DARK.set(h,m={});if(!m[c]){const k=m[c]=document.createElement('canvas');k.width=h.width;k.height=h.height;k.k=h.k;const g=k.getContext('2d');g.drawImage(h,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=c;g.fillRect(0,0,k.width,k.height)}return m[c]};
const smoke=(g,x,y,u,c)=>{for(let i=0;i<9;i++){const a=i*.7;disc(g,i%3?c:'#e6dcff',x+Math.cos(a)*(6+u*16),y+Math.sin(a)*(5+u*12)-u*8,Math.max(0,5*(1-u)))}};

/* 開始一次攻擊。回傳幾拍後打中。e：{T,hx,fy,tx,skill,rate,fast} */
function start(ax,s,e){
  const base=BASE(s),D=Math.max(1,Math.round((base-(e.fast?1:0))/(e.rate||1))),k=(base-(e.fast?1:0))/D,p0=e.fast?1:0,Y=e.fy-26,at=p=>e.T+(p-p0)/k,n=(ax.an=(ax.an||0)+1);
  ax.sw={t:e.T,p0,k,s,skill:e.skill,n,tx:e.tx,rage:e.kind==='raise'};
  if(!ax.shots)ax.shots=[];if(!far(s))return D;
  const put=(o)=>ax.shots.push({x0:e.hx+22,y0:Y,x1:e.tx-4,y1:Y,t0:at(2),t1:at(4),c:s.c,i:n,...o}),J=e.skill&&e.skill.slice(0,2)==='J.'?e.skill:'';
  if(s.p==='orb')put({k:'orb',x0:e.hx+26,y0:Y-10});
  else if(s.p==='elem'){const q=J?'fire':['fire','ice','bolt'][n%3];put(q==='bolt'?{k:q,x1:e.tx,t0:at(2.6)}:{k:q,x0:e.hx+26,y0:Y-10})}
  else if(s.p==='holy')put({k:'holy',x0:e.hx+26,y0:Y-10});
  else if(s.p==='pillar')put({k:'pillar',x1:e.tx,t0:at(1.6),t1:at(5)});
  else if(s.p==='star')put({k:'star',x0:e.tx-90,y0:-24,x1:e.tx,y1:Y+4,t0:at(1.6),big:!!J});
  else if(s.p==='homun')put({k:'homun',x0:e.hx+20,x1:e.tx-14,y1:e.fy-10,t0:at(1.2)});
  else if(s.p==='beam')put({k:'beam',t0:at(3),x0:e.hx+26});
  else if(s.p==='arrow'){
    if(J==='J.windwalk')for(let i=0;i<3;i++)put({k:'rain',x0:e.tx-46+i*20,y0:-14-i*6,x1:e.tx-14+i*13,y1:Y+12,t0:at(2+i*.3),t1:at(4+i*.3)});
    else{if(J==='J.hunter')put({k:'trap',x1:e.tx,t0:at(2),t1:at(5)});const m=e.fast?1:s.n||1;for(let i=0;i<m;i++)put({k:'arrow',y0:Y-(s.jump?18:0)+(i-(m-1)/2)*5,y1:Y+(i-(m-1)/2)*11,x1:e.tx+2,arc:s.jump?0:5,t0:at(2+i*.35),t1:at(4+i*.35)})}}
  else if(s.p==='knife'){const m=e.fast?1:s.n||1;for(let i=0;i<m;i++)put({k:'knife',y1:Y+(i-(m-1)/2)*13,arc:3,t0:at(1.6+i*.3),t1:at(4+i*.2),i:i*2})}
  else if(s.p==='coin'){const m=J?5:2;for(let i=0;i<m;i++)put({k:'coin',y1:Y+(i-(m-1)/2)*9,arc:16+i*3,t0:at(1.6+i*.2),t1:at(4+i*.2),i})}
  else if(s.p==='flask')put({k:'flask',arc:26,t0:at(1.5),y1:Y+6});
  else if(s.p==='shell')put({k:'shell',x0:e.hx+36,y0:e.fy-34});
  return D}
/* 補血、護盾、戰吼：舉起武器 */
const raise=(ax,s,T)=>{ax.sw={t:T,p0:0,k:1,s,raise:1,n:0}};

/* 畫人物和武器。e：{g,T,hx,fy,tx,hero,wear,rare,walk,hurt} */
function hero(ax,s,e){
  const {g,T,fy,wear:w}=e;let sw=ax.sw,p=sw?(T-sw.t)*sw.k+sw.p0:9;if(sw&&p>(sw.raise?5:6)){ax.sw=sw=null;p=9}
  const on=!!sw&&!sw.raise,big=on&&!!sw.skill;let x=e.hx-(e.hurt?4:0),y=0,al=1,flip=false;const tx=on?sw.tx:e.tx;
  const near=tx-44-e.hx,dash=ez(p)*(p<3?1:1-ez((p-3)/1.6));
  if(on&&!far(s)&&s.m!=='blink'){x+=near*dash;if(s.m==='chop')y=-Math.sin(PI*cl(p/1.8))*20}
  if(on&&s.m==='blink'){if(p<.9)al=1-p/.9;else if(p<3.2){x=tx+38;flip=true;al=cl((p-.9)*3)}else al=cl((p-3.2)/.9)}
  if(on&&s.jump)y=-Math.sin(PI*cl(p/4))*20;
  const rec=on&&s.m==='gun'&&p>2?(1-cl((p-2)/2))*6:on&&s.m==='bow'&&p>2?(1-cl((p-2)/1.5))*3:0,ride=s.m==='gun'?22:0,Y=fy+y;
  if(s.m!=='gun')x-=rec;
  const body=(X,YY,a,c)=>{const h=c?shade(e.hero,c):e.hero;g.save();g.globalAlpha=a;{const z=h.k||1,w=h.width/z,v=h.height/z;g.drawImage(h,Math.round(X-w/2),Math.round(YY-v+1-ride+(e.walk&&T%4<2?-1:0)),w,v)};g.restore()};
  // 影子
  g.fillStyle='rgba(20,28,60,.24)';if(al>.3){const r=ride?22:16;g.fillRect(Math.round(x-r),fy-2,r*2,3);g.fillRect(Math.round(x-r+3),fy-3,r*2-6,5)}
  // 施法的魔法陣
  if(on&&s.m==='cast'&&p<4){const r=ez(p/1.5)*22;ring(g,s.c,x,fy-1,r,r*.26,20,T*.35,2);ring(g,'#fff',x,fy-1,r*.65,r*.17,10,-T*.5,1)}
  if(on&&s.m==='blink'){if(p<1.6)smoke(g,e.hx,fy-24,cl(p/1.6),s.clone?'#5a2f9a':'#5b6783');if(p>2.8)smoke(g,tx+38,fy-24,cl((p-2.8)/1.6),s.clone?'#5a2f9a':'#5b6783')}
  if(s.m==='slash'&&on&&p<1.2)[1,2].forEach(i=>body(x-i*11,Y,.22,s.c));   // 衝過去的殘影
  if(e.hero)body(x,Y,al);
  if(on&&s.clone&&p>.6&&p<3.6)[[tx-42,.75],[tx-8,.5]].forEach(([X,a],i)=>{body(X,fy-(i?26:0),a*cl(3.6-p),'#4a2488')});
  const hx=x+(flip?-13:13),hy=Y-20-ride;
  /* ---- 各種動作 ---- */
  if(sw&&sw.raise&&s.m!=='bow'&&s.m!=='gun'&&!s.bag&&!s.flask){if(w)gear(g,w,x+12,Y-30,-.75);glove(g,x+12,Y-31)}
  else if(s.m==='slash'){const r=!on?-.15:p<1?lp(-.15,-1.7,p):p<2.2?lp(-1.7,1.9,ez((p-1)/1)):lp(1.9,-.15,cl((p-2.2)/2));if(w)gear(g,w,hx,hy,r,big?1.25:1);glove(g,hx,hy);if(on&&p>1.1&&p<3)cres(g,hx+2,hy-4,big?40:32,-2.2,lp(-1.4,1.1,ez((p-1.1)/.9)),s.c,big?12:8)}
  else if(s.m==='chop'){const r=!on?-.15:p<1.2?lp(-.15,-1.9,ez(p/1)):p<2?lp(-1.9,1.75,ez((p-1.2)/.8)):lp(1.75,-.15,cl((p-3)/2)),k=s.big?1.45:s.spark?1.35:1.15;if(w)gear(g,w,hx,hy,r,k);glove(g,hx,hy);
    if(on&&p>1.3&&p<2.8)cres(g,hx-2,hy,s.big?46:36,-2,lp(-1.6,1,ez((p-1.3)/.7)),s.c,s.big?15:10);
    if(on&&p>=1.9&&p<4.6){const u=(p-1.9)/2.7,X=tx-6;[-1,1].forEach(q=>{let a=X,b=fy;for(let i=1;i<5;i++){const c=X+q*i*(4+u*6),d=fy+(i%2?3:-1);ln(g,'#2a1c34',a,b,c,d,2);a=c;b=d}});for(let i=0;i<9;i++)box(g,s.spark?(i%2?'#fff27a':'#ff8b3d'):i%2?'#d9c9a8':'#a89878',X+(i-4)*(3+u*8),fy-4-Math.sin(PI*cl(u*1.2))*(8+(i*7%11)),s.spark?2:3)}}
  else if(s.m==='thrust'){const L=!on?0:p<1?-8*ez(p):p<1.8?lp(-8,18,ez((p-1)/.6)):lp(18,0,cl((p-2.4)/1.6)),r=!on?-.35:.785,k=s.long?1.5:1.2;if(w)gear(g,w,hx+L-4,hy+2,r,k);glove(g,hx+L-2,hy+2);
    if(on&&p>1.1&&p<2.9){const a=1-cl((p-1.6)/1.3);for(let i=-2;i<=2;i++)ln(g,i?s.c:'#fff',hx+L+10-Math.abs(i)*5,hy+i*4,hx+L+10+(s.long?46:34)*a-Math.abs(i)*8,hy+i*1.2,i?1:3);if(s.long&&big)[0,1,2].forEach(i=>ring(g,i%2?'#ffd04a':'#ff6a3d',hx+L+20+i*12,hy,3+i*2,9+i*4,14,T,2))}
    if(s.shield){const q=on&&sw.skill==='J.knight'&&p>.8&&p<3?14:-4;shield(g,x+q+(q>0?14:-6),Y-20)}}
  else if(s.m==='stab'){const f=on?p%1.1/1.1:0,A=on&&p>1&&p<3;if(w){gear(g,w,hx+(A?6*Math.sin(PI*f):0),hy+(A?-4:0),on?lp(.2,1.2,A?Math.sin(PI*f):0):-.1,.9)}glove(g,hx,hy);if(A){cres(g,hx+8,hy-2,24,-1.4,1.2,s.c,6);if(p>1.7)cres(g,hx+8,hy-2,24,1.6,-1,'#ffd9e6',5)}}
  else if(s.m==='blink'){if(al>.3&&w)gear(g,w,hx,hy,on&&p>1?lp(-1.2,1.4,ez((p-1.1)/.8)):-.1,1,flip);if(al>.3)glove(g,hx,hy);
    if(on&&p>1.2&&p<3.4){const u=cl((p-1.2)/.7),X=tx,YY=fy-28,r=30;[[1,1],[-1,1]].forEach(([a,b],i)=>{if(p<1.2+i*.4)return;const v=cl((p-1.2-i*.4)/.5);ln(g,s.c,X-a*r,YY-b*r*.8,X-a*r+a*r*2*v,YY-b*r*.8+b*r*1.6*v,5);ln(g,'#fff',X-a*r,YY-b*r*.8,X-a*r+a*r*2*v,YY-b*r*.8+b*r*1.6*v,2)});if(s.clone)cres(g,X,YY,34,2.4,2.4+4*u,'#b06bff',7)}}
  else if(s.m==='cast'){const lift=on&&p<2,r=on?(p<2?-.75:p<4?lp(-.75,.35,ez((p-2)/.7)):lp(.35,-.6,cl(p-4))):-.6,X=x+13,YY=hy-(lift?ez(p)*8:0);
    if(s.flask){bottle(g,X+2,YY-6,s.c);glove(g,X,YY)}else{if(w)gear(g,w,X,YY,r,1.1);glove(g,X,YY)}
    const a=-.82+r,ox=s.flask?X+2:X+Math.cos(a)*24,oy=s.flask?YY-10:YY+Math.sin(a)*24;
    if(on&&p<2.2){const u=cl(p/2);for(let i=0;i<8;i++){const q=i*.785+T,d=(1-u)*22+4;box(g,i%2?'#fff':s.c,ox+Math.cos(q)*d,oy+Math.sin(q)*d,2)}disc(g,s.c,ox,oy,2+u*5);disc(g,'#fff',ox,oy,1+u*2.5)}
    else if(on&&p<3.2)ring(g,s.c,ox,oy,(p-2)*18,(p-2)*18,14,0,2)}
  else if(s.m==='bow'){const pull=!on?0:p<2?ez(p/1.7):0,a=on?(s.jump?.28:0):.22;if(on&&s.p==='beam'&&p<3){const f=p<3?ez(p/2.4):0;ln(g,'rgba(255,90,90,.75)',x+32,Y-24,tx-6,Y-24,1);ring(g,'#ff6a6a',tx,fy-24,16-f*7,16-f*7,12,T*.3,2);bow(g,x+22,Y-24,f,0,e.rare,s,1)}
    else bow(g,x+(on?22:16),Y-(on?24:21),pull,a,e.rare,s,on&&p<2);
    if(on&&p>=2&&p<3&&s.p!=='beam')for(let i=-1;i<2;i++)box(g,'#fff',x+32+(p-2)*8,Y-24+i*5,5,1);
    if(s.jump&&on&&p<4)for(let i=0;i<6;i++)box(g,i%2?'#fff':s.c,x-14+i*5,fy-2-((T*5+i*7)%18),2,4)}
  else if(s.m==='throw'){const r=!on?0:p<1.4?ez(p/1.2):p<2.4?1-ez((p-1.4)/.6)*2:lp(-1,0,cl((p-2.4)/1.5)),X=x+12+(r>0?-r*16:-r*5),YY=hy-(r>0?r*16:r*2);
    if(s.bag)sack(g,x-15,Y-14);if(s.flask){if(!on||p<1.5)bottle(g,X,YY-5,s.c)}else if(s.bag){if(!on||p<1.6)g.drawImage(R.coin('gold'),Math.round(X-6),Math.round(YY-11),12,12)}else if(w&&(!on||p<1.6||p>4))gear(g,w,X,YY,on?-.9*Math.max(0,r):-.1,.85);glove(g,X,YY);
    if(on&&p>1.4&&p<2.4)cres(g,x+4,hy,24,-2,0,'rgba(255,255,255,.7)',4)}
  else if(s.m==='gun'){mech(g,x,fy,T,0,e.walk,rec);cannon(g,x+15,fy-34,rec,on&&p>=2&&p<3.2?1-(p-2)/1.2:0,T);if(on&&p<2){const u=p/2;ring(g,'#ffd04a',x+42,fy-34,14*(1-u)+2,14*(1-u)+2,8,T,2)}}
  return{x,y:Y-ride,al}}
function shield(g,x,y){box(g,'#1c2233',x-8,y-10,16,14);for(let i=0;i<7;i++)box(g,'#1c2233',x-8+i,y+4+i,16-i*2,1);box(g,'#5b86d8',x-7,y-9,14,12);for(let i=0;i<5;i++)box(g,'#5b86d8',x-6+i,y+3+i,12-i*2,1);box(g,'#ffd04a',x-1,y-8,3,14);box(g,'#ffd04a',x-6,y-4,12,3);box(g,'#fff',x-6,y-8,2,3)}
const shots=(ax,g,T)=>{if(!ax.shots||!ax.shots.length)return;ax.shots=ax.shots.filter(o=>T<=o.t1);ax.shots.forEach(o=>shot(g,o,T))};
const live=ax=>!!(ax.sw||ax.shots&&ax.shots.length);
/* 鍊金術士、商人、機械大師的職業圖示換成自己的武器 */
const job0=R.job,ic={};R.job=(id,t)=>{const s=JOB[id];if(!s||!(s.flask||s.bag||s.m==='gun'))return job0(id,t);if(ic[id])return ic[id];const c=ic[id]=document.createElement('canvas');c.width=c.height=60;c.k=2;const g=c.getContext('2d');g.scale(2,2);g.imageSmoothingEnabled=false;if(s.m==='gun')cannon(g,6,15,0,0,0);else{g.translate(15,s.bag?17:16);g.scale(1.5,1.5);if(s.bag)sack(g,0,0);else bottle(g,0,0,s.c)}return c};
return{style,start,raise,hero,shots,live,far,snd:s=>SND[s.m],JOB}})();
