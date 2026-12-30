/* 頑夜 TOY｜遊戲世界的帶路、自動打怪、新手教學、野外事件 v28.14.76
 * 帶路：點任務，人會自己一張地圖一張地圖走過去（不是傳送），到了就打怪、找人、敲礦。碰一下搖桿或方向鍵就停。
 * 野外事件只在畫面上跑，給的是這張地圖的增益和擊殺數；金幣和獎品一律還是後台結算。 */
(function(){
'use strict';
window.WD_PLAY=K=>{
const {A,D,W:w,say,cl,rnd,esc,MP,panel,shut,label,rr,fx,pop,X,N}=K,$=(s,r)=>r.querySelector(s),el=()=>w()&&w().el,T0=k=>{try{return localStorage.getItem(k)}catch(e){return null}},T1=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let go=null,af=false,man=0,note='',EX=null,tut=null;
/* ======================== 路線：平台、繩子、傳送門 ======================== */
const surf=s=>[{a:16,b:s.w-16,y:0,p:1},...(s.pfs||[]).map(p=>({a:p[0],b:p[0]+p[2],y:p[1],p}))];
const under=(l,x,y)=>l.filter(q=>x>=q.a-6&&x<=q.b+6&&q.y<=y+3).sort((a,b)=>b.y-a.y)[0];
function links(s,l){const e=l.map(()=>[]);for(const q of s.ropes||[]){const i=l.findIndex(o=>Math.abs(o.y-q[1])<3&&q[0]>=o.a-6&&q[0]<=o.b+6),j=l.findIndex(o=>Math.abs(o.y-q[2])<3&&q[0]>=o.a-6&&q[0]<=o.b+6);if(i>=0&&j>=0&&i!==j)e[j].push({to:i,k:'rope',x:q[0]})}
  l.forEach((p,i)=>l.forEach((q,j)=>{if(i===j)return;const d=q.y-p.y,o0=Math.max(p.a,q.a),o1=Math.min(p.b,q.b),gap=o0-o1;if(d>0&&d<=66&&gap<=46)e[i].push(gap<-16?{to:j,k:'up',x0:o0+7,x1:o1-7}:{to:j,k:'hop',x:q.a>p.a?p.b-3:p.a+3});
    /* 缺口大的：跳起來再往前衝一次 */else if(d<=66&&d>-60&&gap>(d>0?46:60)&&gap<=112&&(i>0||d>0))e[i].push({to:j,k:'leap',x:q.a>p.a?p.b-4:p.a+4});
    else if(d<=0&&i>0&&q.p!==1&&gap>0&&gap<=60)e[i].push({to:j,k:'hop',x:q.a>p.a?p.b-3:p.a+3});else if(d<0&&gap<-16){for(const x of[o0+9,(o0+o1)/2,o1-9])if(l.indexOf(under(l.filter(o=>o!==p),x,p.y-4))===j){e[i].push({to:j,k:'drop',x});break}}}));return e}
function path(s,to){const c=s.nv||(s.nv={l:surf(s)});if(!c.e)c.e=links(s,c.l);const h=s.me,from=h.on===1?0:c.l.findIndex(q=>q.p===h.on);if(from<0)return null;if(from===to)return[];const dist={[from]:0},prev={},q=[from];while(q.length){q.sort((a,b)=>dist[a]-dist[b]);const i=q.shift();if(i===to)break;for(const e of c.e[i]){const v=dist[i]+70+Math.abs(c.l[i].y-c.l[e.to].y)*.4+(e.k==='hop'?70:e.k==='leap'?120:0);if(dist[e.to]===undefined||v<dist[e.to]){dist[e.to]=v;prev[e.to]=[i,e];if(!q.includes(e.to))q.push(e.to)}}}if(!prev[to])return null;const r=[];let i=to;while(i!==from){r.unshift(prev[i][1]);i=prev[i][0]}return r}
/* 往 (x,y) 走一步；到了回傳 true，走不到回傳 null。y 是離地高度 */
function walk(s,x,y,near=8){const W=w(),h=s.me;W.ax=W.ay=0;const c=s.nv||(s.nv={l:surf(s)}),ti=c.l.indexOf(under(c.l,x,y+2)),to=c.l[ti];if(!to)return null;const face=d=>{W.ax=d<0?-1:1};
  if(h.rope){W.ay=c.hop&&c.hop.k==='rope'?-1:-1;return false}
  if(!h.on){const q=c.hop&&c.l[c.hop.to]||to,tx=cl(x,q.a+8,q.b-8);if(Math.abs(tx-h.x)>7)face(tx-h.x);if(c.hop&&c.hop.k==='leap'&&h.jn===1&&h.vy>-150&&Math.abs(tx-h.x)>20){h.f=tx<h.x?-1:1;K.press('jump')}return false}
  const r=path(s,ti);if(!r)return null;if(!r.length){c.hop=null;const d=x-h.x;if(Math.abs(d)<=near)return true;face(d);if(s.town&&Math.abs(d)>420&&!(s.cd.dash>0)&&Math.abs(h.vx)>120)K.press('dash');return false}
  const e=c.hop=r[0],cur=c.l[h.on===1?0:c.l.findIndex(q=>q.p===h.on)],tx=e.k==='up'?cl(h.x,e.x0,e.x1):e.x,d=tx-h.x,tol=e.k==='rope'?5:/hop|leap/.test(e.k)?7:6;void cur;
  if(Math.abs(d)>tol){face(d);if(Math.abs(d)<22&&Math.abs(h.vx)>90)W.ax=0;return false}
  if(e.k==='rope'){W.ay=-1;return false}if(e.k==='drop'){W.ay=1;K.press('jump');W.ay=0;return false}
  if(/hop|leap/.test(e.k))face((c.l[e.to].a+c.l[e.to].b)/2-h.x);K.press('jump');return false}
/* ======================== 自動打怪 ======================== */
const alive=m=>m.hp>0&&!m.gone&&!(m.born>.1);
function fight(s){const W=w(),h=s.me,far=N().far(h.s),rg=far?190:66;W.ax=W.ay=0;if(h.down>0)return;if(K.MO.dodge(s,walk))return;
  const z=s.zones.find(z=>z.v&&z.t<.8&&Math.abs(h.x-z.x)<z.w/2+12&&h.y>-z.h);if(z&&!h.rope){const d=h.x<z.x&&z.x-z.w/2>30||z.x+z.w/2>s.w-30?-1:1;W.ax=d;if(z.t<.4&&!(s.cd.dash>0)&&h.on){h.f=d;K.press('dash')}return}
  if(h.hp<h.mx*.45&&!(s.cd.pot>0)&&W.pot+EX.has('red')>0)K.press('pot');else if(h.hp<h.mx*.3&&EX.has('big')>0&&!(s.cd.pot>0))K.press('big');
  if((W.team||0)>=100&&s.mobs.some(m=>alive(m)&&(m.boss||m.big)))K.press('team');
  /* 同一個東西追太久就先放掉，換別的 */const late=(o,n)=>{if(s.ek!==o){s.ek=o;s.et=s.t}return s.t-s.et>n};const st=(s.items||[]).filter(i=>!i.got&&!(i.no>s.t)).sort((a,b)=>Math.abs(a.x-h.x)+Math.abs(a.y-h.y)*1.4-Math.abs(b.x-h.x)-Math.abs(b.y-h.y)*1.4)[0];if(s.m==='collect'&&st){if(late(st,8)){st.no=s.t+6;s.ek=null}const r=walk(s,st.x,Math.max(0,-st.y-20),5);if(r===true&&h.on&&-st.y-22>-h.y+30)K.press('jump');if(r===null)walk(s,st.x,0);const f=s.mobs.find(m=>alive(m)&&Math.abs(m.x-h.x)<60&&Math.abs(m.y-h.y)<46);if(f&&!(s.cd.atk>0))K.press('atk');return}
  if(s.cart&&Math.abs(s.cart.x-h.x)>115)return void walk(s,s.cart.x+20,0);
  if(s.ev&&s.ev.l.length){const c=s.ev.l.filter(b=>!b.got&&!b.no&&b.f<150).sort((a,b)=>Math.abs(a.x-h.x)+Math.abs(a.y+h.y)*1.5-Math.abs(b.x-h.x)-Math.abs(b.y+h.y)*1.5)[0];if(c){if(late(c,5))c.no=1;if(walk(s,c.x,s.ev.k==='hunt'?c.y-24:c.y,4)===null)c.no=1;return}}
  let l=s.mobs.filter(alive);if(s.cart)l=l.filter(m=>Math.abs(m.x-s.cart.x)<330);if(!l.length){if(s.lamp)walk(s,s.lamp.x+40,0,30);else if(s.m==='field'&&s.bl)walk(s,cl(h.x,60,s.w-60),0,40);return}
  const hy=-h.y,sc=m=>Math.abs((s.lamp?s.lamp.x:h.x)-m.x)+Math.abs(-(m.base||0)-hy)*2.6-(m.gold?500:0)-(m.cry?900:0)-(m===s.tg?60:0)+(m.bad||0);l.sort((a,b)=>sc(a)-sc(b));const m=s.tg=l[0],dx=m.x-h.x,dy=Math.abs(m.y-h.y);
  if(dy<48&&Math.abs(dx)<rg&&!h.rope){if(!(h.lock>0))h.f=dx<0?-1:1;const n=l.filter(q=>Math.abs(q.x-h.x)<150&&Math.abs(q.y-h.y)<70).length;if(!(s.cd.s2>0)&&(n>2||m.boss||m.big))K.press('s2');else if(!(s.cd.s1>0)&&(n>1||m.boss||m.big||m.hp>h.atk))K.press('s1');else if(!(s.cd.atk>0))K.press('atk');s.bt=0;s.sk=null;return}
  /* 站的位置一定要在怪那一層平台上，不然會走到平台正下方發呆 */
  const c=s.nv||(s.nv={l:surf(s)}),f=under(c.l,m.x,-(m.base||0)+2)||c.l[0],r=walk(s,cl(m.x-(Math.sign(dx)||1)*rg*.6,f.a+10,f.b-10),f.y,12),skip=()=>{m.bad=(m.bad||0)+900;s.bt=0;s.sk=null;s.tg=null};
  if(r===null)return skip();if(r===true&&h.on&&!(h.lock>0)){if(Math.abs(dx)<rg&&m.y<h.y-40)K.press('jump');else W.ax=dx<0?-1:1}
  /* 0.6 秒沒前進就換一隻；一直打不到也換 */
  const k=s.sk||(s.sk={x:h.x,y:h.y,t:s.t});if(Math.abs(h.x-k.x)>8||Math.abs(h.y-k.y)>8||h.lock>0){k.x=h.x;k.y=h.y;k.t=s.t}s.bt=s.bt||s.t;if(s.t-k.t>.6||s.t-s.bt>10)skip()}
/* ======================== 帶路 ======================== */
const stop=t=>{go=null;const W=w();if(W){W.ax=W.ay=0;W.dest=''}if(t)say(t);ui()};
const spotOf=(s,id)=>(s.spots||[]).find(q=>q.id===id||q.dk===id);
/* 走到另一張地圖；已經在那裡回傳 true */
function travel(s,k){const W=w();if(s.k===k)return true;if(!s.k)return false;if(D().st<K.need(k)){stop('打到第 '+K.need(k)+' 關，那裡才會開放。');return false}W.dest=k;const to=K.nextDoor();if(!to){stop('找不到走過去的路。');return false}
  const p=(s.portals||[]).find(p=>p.to===to),d=p||(s.spots||[]).find(q=>q.to===to);if(!d){stop();return false}const r=walk(s,d.x,p?-p.y:0,9);if(r===null){stop('這裡走不過去，請自己跳過去。');return false}if(r===true&&!W.go){W.ax=0;p?K.through(p):d.go()}return false}
const talkTo=(s,npc,f)=>{const W=w();if(!travel(s,npc[1]))return;const q=spotOf(s,npc[2]),r=q&&walk(s,q.x+(q.x>90?-26:26),0,12);if(!q)return stop();if(r===true){s.me.f=q.x>s.me.x?1:-1;W.ax=0;const z=go;go=null;W.dest='';ui();(f||q.go)(z)}};
function run(s){const W=w(),G=go;if(!G)return;if(G.map){if(travel(s,G.map))stop('到了：'+MP.MAPS[G.map].n+'。');return}
  const q=G.q,_=EX._(),who=EX.who(q[1]),a=q[6];
  if(_.ready(q)){if(EX.daily(q)){go=null;W.dest='';ui();return EX.talk(q)}return s.k||s.over?s.k&&talkTo(s,who,()=>EX.talk(q)):0}
  if(!EX.taken(q)){if(EX.daily(q)){EX.accept(q);return}return s.k?talkTo(s,who,()=>EX.talk(q)):0}
  if(s.m&&s.m!=='field')return s.over?0:fight(s);
  const reg=r=>s.m==='field'&&!s.safe&&(r<0||Math.floor((s.st-1)/10)%8===r);
  switch(q[5]){
   case'k':if(reg(a)){G.at=1;return fight(s)}return void travel(s,_.goal(q));
   case'b':{const k=_.goal(q);if(!travel(s,k))return;const p=s.portals.find(p=>p.to==='boss');G.at=1;const f=s.mobs.find(m=>alive(m)&&Math.abs(m.x-s.me.x)<60&&Math.abs(m.y-s.me.y)<40);if(f&&!(s.cd.atk>0)&&s.me.on)K.press('atk');const r=walk(s,p.x,-p.y,9);if(r===null)return stop('首領門在最上面，要自己跳上去。');if(r===true&&!W.go){W.ax=0;K.through(p)}return}
   case'm':if(!travel(s,'t0'))return;{const g=(s.spots||[]).find(z=>z.dk==='gate');if(!g||walk(s,g.x,0,14)===true){stop();K.gateFor(a)}return}
   case'ore':{if(!travel(s,'o0'))return;const o=_.ores.filter(o=>o.hp>0).sort((x,y)=>Math.abs(x.x-s.me.x)+Math.abs(x.y-s.me.y)*3-Math.abs(y.x-s.me.x)-Math.abs(y.y-s.me.y)*3)[0];G.at=1;const n=_.prog(q);if(G.n!==n){G.n=n;G.t=0}G.t=(G.t||0)+1/60;if(G.t>14)return stop('先休息一下，體力回復再來敲。');if(!o)return;if(walk(s,o.x+(o.x>60?-16:16),-o.y,9)===true&&!(s.cd.atk>0))K.press('atk');return}
   case'fish':if(!travel(s,'p0'))return;if(walk(s,335,0,12)===true)stop('到了。按「釣魚」，浮標沉下去就拉。');return;
   case'reap':if(!travel(s,'n0'))return;if(walk(s,300,0,12)===true)stop('到了。站在土地前面按按鈕，種下去、熟了就收。');return;
   case'buy':return talkTo(s,['','i_item','he'],()=>EX.shop());
   case'see':if(!travel(s,_.goal(q)))return;if(walk(s,250,0,12)===true)stop('牆上都是店裡真的商品，站在前面按「看」。');return;
   case'go':return void travel(s,a);
   case'ev':if(s.m==='field'&&!s.safe){G.at=1;return fight(s)}return void travel(s,best());
   case'egg':{const o=got(),k=Object.keys(EGG).find(k=>!o[k]&&D().st>=K.need(k));if(!k)return stop('能去的地方都找過了。再往前打，會有新的人。');if(!travel(s,k))return;return stop('就在這張地圖，往高的地方找。')}
   default:{const k=best();if(s.k===k){af=true;return stop('在這裡打怪升級。已經幫你開自動。')}return void travel(s,k)}}}
/* 現在能去的最後一區，挑一張野外 */
const best=()=>{let k='a1';for(const r of MP.ROWS)if(D().st>=r.b*10){const f=r.l.find(k=>!MP.MAPS[k].town&&!MP.MAPS[k].safe);if(f)k=f}return k};
function quest(q){if(!w())return;go={q,t0:0};af=false;A.snd('ok');ui()}
function goMap(k){go={map:k};ui()}
/* ======================== 野外事件 ======================== */
const EV={gold:['黃金怪出現了！','追上牠，打倒算 5 隻',20],rain:['天上掉寶箱了！','碰到就打開',22],swarm:['怪群來了！','時間內打倒 10 隻',28],star:['流星雨','閃開紅色的地方',11],hunt:['撿星星比賽','時間內撿 5 顆',30]};
const buff=(k,t)=>{w().bf[k]=Math.max(w().bf[k]||0,t)};
function evStart(s,k){const h=s.me,W=w(),e=s.ev={k,t:EV[k][2],n:0,hit:0,l:[]};W.evL=k;A.snd('rare');
  const l=surf(s),at=()=>{const q=l[Math.floor(Math.random()*l.length)],x=q.p===1?cl(h.x+rnd(-320,320),40,s.w-40):rnd(q.a+10,q.b-10);return[x,q.y]};
  if(k==='gold'){const m=K.add(cl(h.x+(h.x>s.w/2?-190:190),40,s.w-40),{});m.gold=1;m.kd='walk';m.base=0;m.y=0;m.lo=30;m.hi=s.w-30;m.hp=m.mx=Math.max(m.mx*1.6,K.hitv(h.atk,s.b.def)*5);m.k=1.05;m.nm='黃金怪';e.m=m}
  else if(k==='rain')for(let i=0;i<4;i++){const p=at();e.l.push({x:p[0],y:p[1],f:260+i*70,b:['atk','spd','hp','team'][i]})}
  else if(k==='hunt')for(let i=0;i<5;i++){const p=at();e.l.push({x:p[0],y:p[1]+24,f:0})}
  ui()}
function evEnd(s,ok,t){const k0=s.ev.k;if(ok)EX.ev(k0);s.ev=null;s.evT=rnd(50,75);if(ok){A.snd('win');s.kills+=ok.k||0;if(s.kills>=15)K.contract(s)}s.say=[t,2.8];ui()}
function evStep(s,dt){const h=s.me,e=s.ev,W=w();if(s.m!=='field'||s.safe||s.over)return;if(!e){if(tut)return;s.evT=(s.evT===undefined?rnd(22,34):s.evT)-dt;if(s.evT<=0&&!s.busy&&h.down<=0&&s.mobs.length){const l=Object.keys(EV).filter(k=>k!==W.evL);evStart(s,l[Math.floor(Math.random()*l.length)])}return}
  e.t-=dt;if(e.k==='gold'){const m=e.m;if(m.hp<=0||m.gone){for(let i=0;i<16;i++)s.fx.push({k:'coin',x:m.x,y:m.y-20,vx:rnd(-120,120),vy:rnd(-300,-160),a:0,no:i});W.team=100;return evEnd(s,{k:4},'抓到黃金怪！算 5 隻，合體氣集滿')}if(e.t<=0){m.gone=.3;m.hp=0;return evEnd(s,0,'黃金怪跑掉了，下次再抓')}
    const dx=m.x-h.x;if(Math.abs(dx)<230&&!m.stun){m.f=dx<0?-1:1;if(m.x<60)m.turn=1.1;if(m.x>s.w-60)m.turn=-1.1;if(m.turn){m.f=Math.sign(m.turn);m.turn-=Math.sign(m.turn)*dt;if(Math.abs(m.turn)<.05)m.turn=0}m.x=cl(m.x+m.f*118*dt,30,s.w-30)}}
  else if(e.k==='rain'||e.k==='hunt'){e.l.forEach(b=>{b.f=Math.max(0,b.f-230*dt);if(!b.got&&b.f<30&&Math.abs(b.x-h.x)<22&&Math.abs(-b.y-(h.y-(e.k==='hunt'?22:0)))<36){b.got=1;e.n++;A.snd(e.k==='rain'?'chest':'get');const t={atk:'傷害提高 40 秒',spd:'跑更快 40 秒',hp:'生命全滿',team:'合體氣集滿'}[b.b];if(b.b==='atk'||b.b==='spd')buff(b.b,40);if(b.b==='hp')h.hp=h.mx;if(b.b==='team')W.team=100;pop(t||e.n+' / 5',h.x,h.y-66,'#ffe27a',true)}});
    if(e.l.every(b=>b.got)){if(e.k==='hunt'){W.pot++;buff('spd',30);K.btn()}return evEnd(s,{k:e.k==='hunt'?5:2},e.k==='hunt'?'全部撿到！算 5 隻，補血 +1':'寶箱全開了！')}if(e.t<=0)return evEnd(s,0,e.n?'時間到，拿到 '+e.n+' 個':'時間到了，下次快一點')}
  else if(e.k==='swarm'){if(e.k0===undefined)e.k0=s.kt||0;e.n=(s.kt||0)-e.k0;e.w=(e.w||0)-dt;if(e.w<=0&&s.mobs.length<s.cap+5){e.w=.9;const m=K.add(cl(h.x+(Math.random()<.5?-1:1)*rnd(120,230),40,s.w-40),{});m.base=0;m.lo=20;m.hi=s.w-20;m.mad=1;m.born=.3}if(e.n>=10){h.hp=h.mx;buff('atk',45);return evEnd(s,{k:3},'擋下怪群！生命全滿，傷害提高')}if(e.t<=0)return evEnd(s,0,'怪群散了，打倒 '+e.n+' 隻')}
  else if(e.k==='star'){const hp=h.hp;if(e.hp!==undefined&&hp<e.hp-1)e.hit++;e.hp=hp;e.w=(e.w||0)-dt;if(e.w<=0&&e.t>1.2){e.w=.62;const b=h.on&&h.on!==1?h.y:0;s.zones.push({x:cl(h.x+rnd(-26,26)+h.vx*.35,20,s.w-20),w:62,t:.95,t0:.95,v:s.b.atk*1.1,h:60-b,mt:1})}if(e.t<=0){if(!e.hit){W.team=100;buff('def',45)}return evEnd(s,{k:e.hit?1:4},e.hit?'流星雨停了':'一次都沒被打到！合體氣集滿')}}}
function evDraw(g,s,T){eggDraw(g,s,T);const e=s.ev;if(!e)return;if(e.k==='gold'&&!e.m.gone){X().dot(g,'#ffd04a',e.m.x,e.m.y-20,44+Math.sin(T*.4)*4,.6);g.globalAlpha=1;for(let i=0;i<4;i++){const a=T*.12+i*1.57;g.fillStyle='#fff3a0';g.fillRect(e.m.x+Math.cos(a)*24-1.5,e.m.y-22+Math.sin(a)*18-1.5,3,3)}label(g,'黃金怪',e.m.x,e.m.y-62,'#ffe27a',11,'#7a4a00')}
  e.l.forEach(b=>{if(b.got)return;const y=-b.y-b.f+Math.sin(T*.2+b.x)*1.5;if(e.k==='hunt'){X().dot(g,'#ffe27a',b.x,y,22,.5);g.globalAlpha=1;g.fillStyle='#7a4a00';star(g,b.x,y,11);g.fillStyle='#ffe04a';star(g,b.x,y,9);return}g.fillStyle='rgba(20,28,60,.25)';g.beginPath();g.ellipse(b.x,-b.y+1,13,3,0,0,7);g.fill();const c={atk:'#b06bff',spd:'#4ac8ff',hp:'#ff5a6e',team:'#ffb52a'}[b.b];g.fillStyle='#3a1c10';rr(g,b.x-14,y-23,28,23,4);g.fill();g.fillStyle='#c4843f';rr(g,b.x-12,y-21,24,19,3);g.fill();g.fillStyle=c;g.fillRect(b.x-12,y-21,24,8);g.fillStyle='#fff0b0';g.fillRect(b.x-3,y-15,6,7);if(b.f>0){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.4;g.beginPath();g.moveTo(b.x-12,y-23);g.lineTo(b.x-20,y-44);g.moveTo(b.x+12,y-23);g.lineTo(b.x+20,y-44);g.stroke();g.fillStyle=c;g.beginPath();g.arc(b.x,y-42,22,Math.PI,0);g.fill()}});
  s.zones.forEach(z=>{if(!z.mt)return;const q=z.t/z.t0,y=-z.h+60-q*210;X().dot(g,'#ffb04a',z.x+q*50,y,20,.8);g.globalAlpha=1;g.fillStyle='#fff3c0';g.beginPath();g.arc(z.x+q*50,y,6,0,7);g.fill()})}
const star=(g,x,y,r)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
/* ======================== 彩蛋人物：全部原創，躲在高的地方。找到會請你一次（每天一次），名單存在這支手機 ======================== */
const L=(g,r,h,o,t,x)=>K.lk(g,r,h,o,t,x),EGG={
 a1:['快遲到的阿麥',()=>L(1,'human','bob','overall','ribbon',{hairC:2,hand:'hand.donut'}),['我跑了三年，每天都差一分鐘。','轉角會撞到人？沒有，只撞過郵筒。'],'spd'],
 a2:['沒案子的偵探阿霧',()=>L(1,'human','braid','forest','feather',{hairC:5,cloth:5}),['我知道是誰了！……是我自己把鑰匙放在門上。','這裡最可疑的，是你爬這麼高來找我。'],'atk'],
 b2:['修行一百年的仙人',()=>L(0,'human','round','yukata','mushroom',{hairC:6,beard:1,cloth:3}),['我閉關一百年，出來發現手機沒電。','氣要沉，心要靜，錢包要顧好。'],'team'],
 c2:['退休的大魔王',()=>L(0,'imp','ahoge','bear','knit',{hairC:7,cloth:1}),['世界我統治過了，開會太多，不好玩。','我現在的目標是最後賞。'],'atk'],
 d2:['迷路的忍者阿影',()=>L(0,'cat','spiky','ninja','goggles',{hairC:4,cloth:6}),['沒有人看得到我……你怎麼看得到？','我不是迷路，是在繞路。繞了八個月。'],'spd'],
 e2:['找不到隊友的勇者',()=>L(0,'human','cotton','knight','party',{hairC:1}),['我發了招募，只有一隻雪怪來面試。','牠其實補血補得不錯。'],'hp'],
 g2:['變身要三分鐘的泡芙',()=>L(1,'rabbit','buns','magic','sundae',{hairC:6,cloth:2,hand:'hand.wand'}),['等我一下！還有兩分四十秒！','敵人每次都等到睡著，算我贏。'],'team'],
 h2:['睡過頭的駕駛員',()=>L(1,'elf','pony','space','headset',{hairC:0,cloth:5}),['我的機器人先出發了，它很準時。','說明書第一頁寫：請先起床。'],'hp']};
const got=()=>{try{return JSON.parse(T0('wanye:wdEgg')||'{}')}catch(e){return{}}},dayN=()=>Math.floor((Date.now()+288e5)/864e5);
function scene(k,s){s.nv=null;const E=EGG[k];if(!E||!s.pfs.length)return;const l=[...s.pfs].filter(p=>p[2]>=84).sort((a,b)=>b[1]-a[1]),p=l[1]||l[0];const e=s.egg={k,x:p[0]+p[2]-24,y:p[1]};/* 先趁空檔畫好，走近才不會頓 */[0,1,2].forEach(f=>setTimeout(()=>{if(w()&&w().s===s)try{e.d=e.d||E[1]();(e.p=e.p||{})[f]=SOC.doll(e.d,f)}catch(x){}},1200+f*350))}
function eggGo(s){const k=s.egg.k,E=EGG[k],o=got(),n0=!o[k],d=o[k]===dayN();o[k]=dayN();T1('wanye:wdEgg',JSON.stringify(o));EX.ev('',k);const n=Object.keys(o).length,all=Object.keys(EGG),t={atk:'傷害提高 60 秒',spd:'跑更快 60 秒',hp:'生命全滿',team:'合體氣集滿'}[E[3]],h=s.me;if(!d){if(E[3]==='hp')h.hp=h.mx;else if(E[3]==='team')w().team=100;else buff(E[3],60);A.snd('rare')}
  panel(`<h2>${esc(E[0])}</h2><div class="wd-nb"><canvas></canvas><div><div class="tx">${esc(E[2][Math.floor(Math.random()*E[2].length)])}</div><div class="wd-rw">${n0?'<span>第一次找到他</span>':''}<span>${d?'今天請過你了':t}</span><span>隱藏人物 ${n} / ${all.length}</span></div><p style="margin:9px 0 0">${all.map(q=>o[q]?esc(EGG[q][0]):'？？？（'+esc(MP.MAPS[q].n)+'）').join('、')}</p></div></div>`,{no:shut});const c=$('.wd-nb>canvas',el()),p=SOC.doll(E[1](),0);if(p.width>1){c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(p,0,0)}}
const near=s=>{const e=s.egg,h=s.me;return e&&!s.over&&Math.abs(e.x-h.x)<26&&Math.abs(-e.y-h.y)<12?{b:'咦，有人',go:()=>eggGo(s)}:null};
function eggDraw(g,s,T){const e=s.egg;if(!e||e.x<w().cam-60||e.x>w().cam+w().vw+60)return;e.d=e.d||EGG[e.k][1]();const fi=T%30<2?2:T%14<7?0:1,d=(e.p=e.p||{})[fi]||(e.p[fi]=SOC.doll(e.d,fi)),z=d.k||1;K.im(g,d,e.x-d.width/z/2,-e.y-d.height/z+1);if(Math.abs(s.me.x-e.x)<140&&Math.abs(-e.y-s.me.y)<90)label(g,got()[e.k]?EGG[e.k][0]:'？？？',e.x,-e.y+11,'#fff',8.5)}
/* ======================== 新手教學 ======================== */
const ph=(a,b)=>w().pc?b:a,m1=()=>EX._().by.m01,wx=()=>EX._().wx,open=()=>!$('.wd-pan',el()).hidden;
const STEP=[
 {t:()=>ph('左邊的圓盤往右推，走走看。','按 → 往右走。'),hot:'.wd-stick',in:s=>{tut.x=s.me.x},ok:s=>Math.abs(s.me.x-tut.x)>110},
 {t:()=>ph('按「跳」。空中再按一次會往前衝。','按空白鍵跳。空中再按一次會往前衝。'),hot:'.wd-b [data-w=jump]',ok:s=>s.me.jn>0},
 {q:1,t:()=>'走到萊姆店長旁邊，按「接任務」。',hot:'.wd-near',at:s=>spotOf(s,'lime'),map:'t0',ok:()=>open()||EX.taken(m1())},
 {q:1,t:()=>'選「第一份工作」，按「接受任務」。',hot:'.wd-pan [data-q=m01],.wd-pan [data-w=yes]',ok:()=>EX.taken(m1())},
 {q:1,t:()=>'他會自己走過去。停下來的話，點右'+ph('上角','邊')+'的任務，就會繼續帶路。',hot:'.wd-track button',at:s=>(s.portals||[]).find(p=>p.to==='a1'),ok:s=>s.m==='field'&&!s.safe},
 {q:0,t:()=>'走到最右邊的傳送門，按「進入」。',at:s=>(s.portals||[]).find(p=>p.to==='a1'),ok:s=>s.m==='field'&&!s.safe},
 {t:()=>ph('靠近怪，按「攻擊」。','靠近怪，按 Z 攻擊。'),hot:'.wd-b [data-w=atk],.wb-q [data-c=atk]',in:s=>{go=null;ui();tut.k=s.kt||0},ok:s=>(s.kt||0)>tut.k},
 {t:()=>ph('按紫色的技能，可以打很多隻。','按 X 用技能，可以打很多隻。'),hot:'.wd-b [data-w=s1],.wb-q [data-c=s1]',ok:s=>s.cd.s1>0},
 {t:()=>'按「自動」，他會自己打怪、喝藥水。',hot:'.wd-auto',ok:()=>af},
 {t:()=>'打滿 15 隻就有獎勵。看一下，或自己打。',in:s=>{tut.t=0},ok:(s,dt)=>(tut.t+=dt)>7||s.busy}
];
function tutSet(i){const s=w().s,no=p=>p.q===1&&!wx()||p.q===0&&wx(),L=STEP.filter(p=>!no(p));while(STEP[i]&&no(STEP[i]))i++;if(i>=STEP.length)return tutEnd(true);tut={i,t:0,wait:0};const p=STEP[i];if(p.in)p.in(s);const e=$('.wd-tut',el());e.hidden=false;el().classList.add('tut');e.firstChild.innerHTML=`<b>${L.indexOf(p)+1} / ${L.length}</b>${esc(p.t())}`}
function tutEnd(ok){tut=null;T1('wanye:wdTut','1');el()&&el().classList.remove('tut');const e=el()&&$('.wd-tut',el());if(e)e.hidden=true;el()&&el().querySelectorAll('.tut-hot').forEach(x=>x.classList.remove('tut-hot'));if(ok){A.snd('win');help(true)}}
function tutStep(s,dt){if(!tut)return;const p=STEP[tut.i];if(p.map&&s.k!==p.map&&s.k&&!s.over&&!go)goMap(p.map);let ok=false;try{ok=p.ok(s,dt)}catch(e){}if(ok){A.snd('get');return tutSet(tut.i+1)}if((tut.hw=(tut.hw||0)-dt)<=0){tut.hw=.25;const l=p.hot?[...el().querySelectorAll(p.hot)]:[];el().querySelectorAll('.tut-hot').forEach(x=>{if(!l.includes(x))x.classList.remove('tut-hot')});l.forEach(x=>x.classList.add('tut-hot'));$('.wd-tut',el()).classList.toggle('low',open())}}
function tutGo(){shut();tutSet(0)}
function help(first){panel(`<h2>${first?'教學完成，這樣玩就對了':'怎麼玩'}</h2><ol class="wd-how"><li><b>做任務</b>點右上角的任務，他會自己走過去。頭上有 ！ 的人有新任務，有 ？ 的可以領獎。</li><li><b>打怪</b>打滿 15 隻領一次獎，每天前 6 次最多。按「自動」可以放著打。</li><li><b>野外事件</b>黃金怪、寶箱雨、怪群、流星雨、撿星星，隨時會出現，做到就變強一陣子。</li><li><b>變強、打首領</b>「背包」換裝備，「鐵匠鋪」強化。每一區最高的地方有紅色的門，後面就是首領。</li><li><b>累了就生活</b>釣魚、種田、挖礦、陀螺、卡牌，城鎮裡都走得到。</li><li><b>真的商品</b>「商城」和「抽賞」是頑夜店裡真的商品，在這裡就能買。</li></ol><div class="wd-x">${first?'':'<button type="button" class="bt" data-w="tu">再看一次教學</button>'}<button type="button" class="bt go" data-w="no">${first?'開始冒險':'知道了'}</button></div>`,{no:shut,tu:tutGo})}
/* ======================== 每一格 ======================== */
let first=1;
function pre(s,dt){const W=w();W.ax=W.ay=0;const mv=Math.abs(W.jx)>.28||['L','R','U','D'].some(k=>W.keys.has(k));if(mv)man=1.1;else man=Math.max(0,man-dt);
  if(first&&s.k&&(wx()||W.info)){first=0;const q=wx();if(!T0('wanye:wdTut')){if(q?q.q&&q.q.length>1:D().st>25)T1('wanye:wdTut','1');else if(!tut)tutSet(0)}}
  if(W.go||open()||EX.win()||EX.busy())return;
  if(go&&mv&&!s.over&&(s.town||s.m==='field')){if(go.at){go.p=1}else{stop('自己走了。再點任務，會繼續帶你去。')}}
  if(man>0)return;try{if(go&&!(s.over&&!s.win))run(s);else if(af&&!s.town&&!s.safe&&!s.over)fight(s)}catch(e){console.error(e);go=null;af=false}ui()}
function press(k){if(k==='auto'){af=!(af||go&&go.at);go=null;w().dest='';A.snd('ok');say(af?'自動打怪開了。自己操作時會先停一下。':'自動打怪關了。');ui();return true}if(k==='astop'){af=false;stop();return true}return false}
function ui(){const e=el();if(!e)return;const s=w().s,b=$('.wd-auto',e),t=$('.wd-go',e),v=$('.wd-ev',e);if(!b||!s)return;const f=!s.town&&!s.safe&&!s.over;if(b.hidden===f)b.hidden=!f;b.classList.toggle('on',af||!!(go&&go.at));
  const n=go&&!(go.at&&!s.town)?(go.map?'前往'+MP.MAPS[go.map].n:'任務：'+go.q[2]):'';if(t.dataset.n!==n){t.dataset.n=n;t.hidden=!n;t.firstChild.textContent=n}
  const E=s.ev,x=E?EV[E.k][0].replace('！','')+'　'+EV[E.k][1]+(E.k==='swarm'?`　${E.n} / 10`:E.k==='hunt'?`　${E.n} / 5`:E.k==='rain'?`　${E.n} / 4`:'')+`　${Math.max(0,Math.ceil(E.t))} 秒`:'';if(v.dataset.n!==x){v.dataset.n=x;v.hidden=!x;v.textContent=x}}
/* 目標的箭頭：看得到就畫在上面，看不到就畫在畫面邊邊 */
function arrow(g,s,T){const W=w();let p=null;const st=tut&&STEP[tut.i];if(st&&st.at&&!open())p=st.at(s);if(!p&&W.dest&&s.k&&s.k!==W.dest){const to=K.nextDoor();p=(s.portals||[]).find(q=>q.to===to)||(s.spots||[]).find(q=>q.to===to)}if(!p&&go&&go.q&&s.town){const who=EX.who(go.q[1]);if(who[1]===s.k)p=spotOf(s,who[2])}if(!p)return;const l=W.cam+30,r=W.cam+W.vw-30,b=Math.sin(T*.35)*4;g.save();g.lineJoin='round';const dr=(x,y,a)=>{g.translate(x,y);g.rotate(a);for(const[c,z]of[['#3a1c00',1.28],['#ffd23c',1]]){g.fillStyle=c;g.beginPath();g.moveTo(0,12*z);g.lineTo(-12*z,-2*z);g.lineTo(-5*z,-2*z);g.lineTo(-5*z,-14*z);g.lineTo(5*z,-14*z);g.lineTo(5*z,-2*z);g.lineTo(12*z,-2*z);g.closePath();g.fill()}};
  if(p.x>r)dr(r+b,s.me.y-50,-Math.PI/2);else if(p.x<l)dr(l-b,s.me.y-50,Math.PI/2);else dr(p.x,(p.y||0)-(p.kind?86:96)+b,0);g.restore()}
const CSS=`.wd-auto{position:absolute;right:calc(max(8px,var(--sr)) + 236px);bottom:calc(14px + var(--sb));width:50px;height:50px;padding:0;border:0;border-radius:50%;background:radial-gradient(circle at 50% 30%,#52608c,#202a50);color:#fff;font:400 12.5px/1 var(--pix);box-shadow:0 0 0 2px rgba(255,255,255,.8),0 3px 8px rgba(0,0,0,.4);cursor:pointer;z-index:1}.wd-auto.on{background:radial-gradient(circle at 50% 30%,#8ff0a0,#1f9a4a);color:#06301a}.wd-auto.on::after{content:"";position:absolute;inset:-6px;border:3px dashed #a8ffb8;border-radius:50%;animation:wdau 3s linear infinite}@keyframes wdau{to{transform:rotate(1turn)}}.wd.pc .wd-auto{right:auto;left:18px;bottom:118px}
.wd-go{position:absolute;left:50%;bottom:calc(14px + var(--sb));transform:translateX(-58%);display:flex;align-items:center;gap:8px;max-width:46%;margin:0;padding:4px 4px 4px 13px;border-radius:18px;background:rgba(13,20,48,.86);color:#fff;font:400 13px/1.3 var(--pix);white-space:nowrap;box-shadow:0 0 0 1.5px #ffd23c}.wd-go span{overflow:hidden;text-overflow:ellipsis}.wd-go button{min-height:32px;padding:0 12px;border:0;border-radius:15px;background:#ffd23c;color:#4a2700;font:400 13px/1 var(--pix);cursor:pointer}.wd-go[hidden],.wd-auto[hidden],.wd-ev[hidden],.wd-tut[hidden]{display:none}.wd.pc .wd-go{bottom:86px;transform:translateX(-50%)}
.wd-ev{position:absolute;left:50%;top:calc(max(8px,var(--st)) + 102px);transform:translateX(-50%);margin:0;padding:4px 14px 5px;border-radius:14px;background:linear-gradient(#ffb03c,#e0541c);color:#fff;font:400 14px/1.3 var(--pix);white-space:nowrap;box-shadow:0 0 0 2px #fff;text-shadow:0 1px 1px rgba(0,0,0,.5);pointer-events:none}.wd.pc .wd-ev{top:64px}
.wd-tut{position:absolute;left:50%;top:calc(max(8px,var(--st)) + 66px);transform:translateX(-50%);display:flex;align-items:center;gap:10px;width:max-content;max-width:min(560px,52%);padding:9px 10px 10px 15px;border-radius:14px;background:#fff;color:#1d2b4f;box-shadow:0 0 0 3px #ffd23c,0 6px 18px rgba(0,0,0,.4);z-index:7;font:400 15.5px/1.45 var(--pix)}.wd-tut p{margin:0}.wd-tut b{margin-right:8px;color:#c4611a;font-weight:400;font-size:12.5px}.wd-tut button{flex:none;min-height:36px;padding:0 11px;border:0;border-radius:10px;background:#dfe6f6;color:#33457f;font:400 13px/1 var(--pix);cursor:pointer}.wd-tut.low{top:auto;bottom:calc(8px + var(--sb))}
.wd.tut .wd-say{top:calc(max(8px,var(--st)) + 138px)}.wd.tut .wd-map,.wd.tut .wd-goal{display:none}.wd:not(.pc):not(.town) .wd-near{right:calc(max(8px,var(--sr)) + 296px);bottom:calc(76px + var(--sb));min-height:44px;font-size:16px;padding:0 14px 2px}.wd:not(.pc) .wd-bf{right:auto;left:calc(max(8px,var(--sl)) + 184px);top:calc(max(8px,var(--st)) + 66px)}.wd.town:not(.pc) .wd-bf{left:max(8px,var(--sl))}
.tut-hot{animation:wdhot .8s ease-in-out infinite alternate!important}@keyframes wdhot{from{box-shadow:0 0 0 3px #ffd23c,0 0 8px 3px rgba(255,210,60,.5)}to{box-shadow:0 0 0 7px #ffd23c,0 0 26px 14px rgba(255,210,60,.75)}}
.wd-how{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin:0;padding:0;list-style:none;counter-reset:h}.wd-how li{padding:9px 12px 10px;border-radius:11px;background:#fff;font-size:14.5px;line-height:1.55}.wd-how b{display:block;font:400 17px/1.4 var(--pix);color:#c4611a}
@media(prefers-reduced-motion:reduce){.wd-auto.on::after,.tut-hot{animation:none!important}.tut-hot{box-shadow:0 0 0 6px #ffd23c!important}}`;
const dom=()=>`<style>${CSS}</style><button type="button" class="wd-auto" data-w="auto" hidden>自動</button><p class="wd-go" role="status" hidden><span></span><button type="button" data-w="astop">停</button></p><p class="wd-ev" role="status" hidden></p><div class="wd-tut" role="status" hidden><p></p><button type="button" data-w="tskip">跳過</button></div>`;
return{bind(e){EX=e},scene,near,dom,pre,tick:tutStep,step:evStep,draw:evDraw,arrow,press(k){if(k==='tskip'){tutEnd();say('想再看，到「選單」的「怎麼玩」。');return true}return press(k)},quest,goMap,help,stop,killed(m,s){s.kt=(s.kt||0)+1;void m},reset(){go=null;af=false;tut=null;first=1;man=0},on:()=>!!go||af,farm(k){af=true;goMap(k)},_:()=>({go,af,tut,walk,path,fight,evStart,surf,set(a){af=a},quest,tutSet,STEP})}}
})();
