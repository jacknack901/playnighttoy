/* 頑夜 TOY｜礦坑、錢包與兌換所 v28.12.68
 * 接下來會挖到什麼由後端先排好（照第幾下決定，和敲哪一格無關），所以敲下去馬上看得到，背景再一次送出。 */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
.mn{display:grid;gap:18px}.mn [hidden]{display:none!important}.mn canvas{image-rendering:pixelated}
.mn-cave{padding:12px;background:var(--r,#4a3b52);box-shadow:0 0 0 3px var(--ink)}.mn-h{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:10px;color:#fff;font:400 19px/1.3 var(--pix)}.mn-h i{flex:1;max-width:170px;height:12px;background:#101b38}.mn-h u{display:block;height:100%;background:#ffd04a}
.mn-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.mn-g button{position:relative;aspect-ratio:1;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}.mn-g button>canvas{display:block;width:100%;height:100%}.mn-g button:disabled{cursor:default}.mn-g button:not(:disabled):hover{filter:brightness(1.12)}.mn-g em{position:absolute;left:50%;bottom:3px;transform:translateX(-50%);padding:0 5px;background:rgba(16,27,56,.9);color:#fff;font:400 14px/1.35 var(--pix);white-space:nowrap;font-style:normal}.mn-g .big em{background:#ffd04a;color:#1d2b4f}
@media(prefers-reduced-motion:no-preference){.mn-g .hit{animation:mnh .16s steps(4)}@keyframes mnh{25%{transform:translate(3px,-2px)}50%{transform:translate(-3px,2px)}75%{transform:translate(2px,2px)}}.mn-g .out em{animation:mnu .3s steps(5)}@keyframes mnu{from{transform:translate(-50%,14px);opacity:0}}}
.mn-act{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.mn-act .av-btn{min-height:56px;font-size:19px}.mn-e{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;justify-content:space-between}.mn-e b{font:400 24px/1.3 var(--pix)}.mn-row{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:10px 0;border-bottom:3px dotted #cfdaf0}.mn-row:last-child{border:0}.mn-row>canvas{width:38px;height:38px;object-fit:contain}.mn-row>div{flex:1;min-width:150px}.mn-row small{display:block;font-size:14px;color:#46557f}.mn-row .av-btn{min-height:46px;white-space:nowrap}
.pu-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px;margin:0;padding:0;list-style:none}.pu-l li{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:12px;background:var(--paper)}.pu-l canvas{width:40px;height:40px;object-fit:contain}.pu-l b{font:400 20px/1.3 var(--pix)}.pu-l strong{font:400 21px/1.3 var(--pix);text-align:right}.pu-l p{grid-column:1/-1;margin:4px 0 0;font-size:15px;line-height:1.6}.pu-l .y{color:#1c6540;font-weight:700}.pu-l .n{color:#8a4b00;font-weight:700}.pu-l li{position:relative}.pu-b{position:absolute;inset:0;border:0;background:none;cursor:pointer;box-shadow:inset 0 0 0 3px #b4c4e4}.pu-b:hover{box-shadow:inset 0 0 0 3px var(--ink)}.pu-f{margin-top:14px}.pu-f h3{margin:0 0 6px;font-size:18px}.pu-f ol{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin:0;padding:0;list-style:none}.pu-f li{position:relative;display:grid;justify-items:center;gap:2px;padding:8px 2px;background:var(--paper);text-align:center}.pu-f li+li::before{content:"";position:absolute;left:-15px;top:50%;margin-top:-7px;border:7px solid transparent;border-left:10px solid var(--ink);border-right:0}.pu-f canvas{width:36px;height:36px;object-fit:contain}.pu-f b{font:400 16px/1.3 var(--pix)}.pu-f small{font-size:13px;color:#46557f}@media(max-width:480px){.pu-f ol{gap:14px}.pu-f li+li::before{left:-12px}.pu-f b{font-size:15px}}.pu-n{display:inline-flex;gap:6px;align-items:center}.pu-n button{width:44px;min-height:44px;border:0;background:#dbe5f8;font:400 22px/1 var(--pix);cursor:pointer}.pu-n b{min-width:58px;text-align:center}
@media(max-width:480px){.mn-g{gap:4px}.mn-cave{padding:8px}.mn-act .av-btn{font-size:17px;padding:0 6px 4px}}`;
document.head.append(css);
window.MINE_CRYSTAL=()=>null;
window.MINE_UI=(A,H)=>{
const {esc,num}=A,D=()=>H.data(),M=()=>D()&&D().mine,n=H.n;
let root=null,pr=null,on=false,pon=false,done=0,fly=false,tmr=0,tiles=[],lay='',auto=false,busy='',pts=1,err='',found='',bagT=0;
/* 還沒送出去的那幾下，先在這裡算出畫面上的數字 */
function now(){
  const m=M();if(!m)return null;const f=m.e+(m.e<m.max?Math.min(m.max-m.e,Math.floor(Math.max(0,H.srv()-m.t)/m.step)):0),s={e:f,b:m.b,d:m.d,n:m.n,c:m.c,g:0,dust:0};
  for(let i=0;i<done;i++){const x=out(m.next[i],s.e<1),u=x[0];if(s.e>0)s.e--;else s.b--;if(u==='g'||u==='G')s.g+=m.unit.g*x[1];else if(u==='d')s.dust+=m.unit.d;else if(u==='c'||u==='C')s.c+=x[1];s.n++;if(x[2]){s.d++;s.n=0}}
  s.left=s.e+s.b;return s}
const out=(x,paid)=>paid&&/^[cCml]$/.test(x[0])?['G',2,x[2]]:x[0]==='k'&&D().st<10?['d',1,x[2]]:x;
/* 岩石：每 10 層換一種顏色 */
const PAL=[['#8a6a4d','#a98560','#6b4f3a','#4a382c'],['#6f7a8f','#8d99b0','#545d70','#373d4c'],['#7a5a86','#9a78a6','#5c4267','#3f2d48'],['#4f7f7a','#6ba19a','#3a615d','#274441'],['#94504a','#b76a60','#703a36','#4d2725'],['#3f5a9a','#5a78bd','#2e4377','#1f2e54']];
function rock(c,k,seed,open){c.width=c.height=64;const g=c.getContext('2d'),p=PAL[k%PAL.length],r=HN_ART.rng(seed),R=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};g.scale(2,2);R(p[3],0,0,32,32);
  if(open){const q=g.createRadialGradient(16,18,2,16,16,20);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=q;g.fillRect(0,0,32,32);for(let i=0;i<9;i++){const x=3+r()*26,y=22+r()*7,z=1+r()*1.8;R('rgba(0,0,0,.3)',x-z,y+z*.5,z*2,z*.6);g.fillStyle=p[2];g.beginPath();g.ellipse(x,y,z,z*.75,0,0,7);g.fill();R(p[1],x-z*.4,y-z*.5,z*.6,.5)}return g}
  /* 岩塊：不規則外形、由左上打光、裂縫 */
  const n=11,o=[];for(let i=0;i<n;i++){const a=i/n*6.283,z=.9+r()*.12,u=Math.cos(a),v=Math.sin(a),m=Math.max(Math.abs(u),Math.abs(v)),d=14.6/Math.pow(Math.pow(Math.abs(u),5)+Math.pow(Math.abs(v),5),.2)*z;void m;o.push([16+u*d,16+v*d])}const path=()=>{g.beginPath();o.forEach(q=>g.lineTo(...q));g.closePath()};
  g.save();path();g.clip();const q=g.createLinearGradient(4,2,26,31);q.addColorStop(0,p[1]);q.addColorStop(.45,p[0]);q.addColorStop(1,p[2]);g.fillStyle=q;g.fillRect(0,0,32,32);
  for(let i=0;i<4;i++){const x=5+r()*20,y=5+r()*20,w=5+r()*6;g.fillStyle=i%2?'rgba(255,255,255,.12)':'rgba(0,0,0,.1)';g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y-2);g.lineTo(x+w+2,y+w*.7);g.lineTo(x+2,y+w*.8);g.fill()}
  g.lineCap='round';for(let i=0;i<2;i++){let x=8+r()*16,y=5+r()*8;const l=[[x,y]];for(let j=0;j<3;j++)l.push([x+=(r()-.5)*9,y+=3+r()*4]);for(const[c0,d]of[['rgba(255,255,255,.3)',.7],[p[3],0]]){g.strokeStyle=c0;g.lineWidth=.9;g.beginPath();l.forEach(t=>g.lineTo(t[0]+d,t[1]+d));g.stroke()}}
  if(r()<.35){const h=['#ffe27a','#9ff0ff','#ffb0c8'][r()*3|0];[[13,14,2.2],[17.5,17,1.6],[14.5,19.5,1.2]].forEach(([x,y,z])=>{g.fillStyle=h;g.beginPath();g.moveTo(x,y-z*1.4);g.lineTo(x+z,y);g.lineTo(x,y+z*1.4);g.lineTo(x-z,y);g.fill();R('#fff',x-z*.3,y-z*.6,.5,1)})}g.restore();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=.8;g.beginPath();o.slice(5,9).forEach(q=>g.lineTo(q[0]+.7,q[1]+.7));g.stroke();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.6;path();g.stroke();return g}
const IC={g:['c','gold'],G:['c','gold'],d:['c','dust'],c:['x','crystal'],C:['x','crystal'],m:['i','ore:4'],l:['i','coin'],k:['b','slam'],x:['c','box']},NAME={g:'金幣',G:'金幣',d:'鐵屑',c:'夜晶',C:'夜晶',m:'夜礦',l:'幸運幣',k:'技能書',x:'裝備'};
/* 夜晶 */
let cry=null;const crystal=()=>{if(cry)return cry;const s=PX.Sprite(24,24),a=PX.ramp(192,78,64),b=PX.ramp(268,62,66);s.part([[6,10],[10,5],[13,11],[12,21],[6,21]],b,{sh:1});s.part([[12,3],[17,1],[20,7],[18,21],[11,21]],a,{sh:2});s.line([[14,5],[13,18]],a,5);const c=document.createElement('canvas');c.width=s.W;c.height=s.H;c.k=s.k||1;c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0);return cry=c};
window.MINE_CRYSTAL=()=>crystal();
const pic=q=>{if(q[0]==='x')return crystal();if(q[0]==='b')return HN_ART.book(q[1]);if(q[0]==='c')return HN_ART.coin(q[1]);const c=document.createElement('canvas');window.AVATAR_PIC(q[1],c);return c};
const draw=(e)=>e.querySelectorAll('canvas[data-m]').forEach(c=>{const p=pic(c.dataset.m.split('|'));c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(p,0,0)}),cv=(a,b)=>`<canvas data-m="${a}|${b}" aria-hidden="true"></canvas>`;
function layer(s){const k=s.d+'.'+(M()?M().ix-M().n:0);if(lay===String(s.d)&&tiles.length)return;lay=String(s.d);void k;tiles=Array.from({length:15},(_,i)=>({s:s.d*100+i}));/* 這一層已經挖過的，隨便挑幾格當洞 */for(let i=0,j=0;i<s.n;i++){j=(j+7)%15;while(tiles[j].o)j=(j+1)%15;tiles[j].o=['',0]}}
function grid(){
  const g=root&&root.querySelector('.mn-g');if(!g)return;const s=now(),k=Math.floor((+lay-1)/10);g.innerHTML=tiles.map((t,i)=>`<button type="button" data-mn="dig" data-i="${i}" class="${t.o?t.f?'out'+(t.o[0]==='C'||t.o[0]==='x'?' big':''):'':''}"${t.o||!s.left?' disabled':''} aria-label="${t.o?(NAME[t.o[0]]||'已經挖開'):'岩石'}"><canvas></canvas>${t.o&&t.o[0]?`<em>${esc(t.o[1])}</em>`:''}</button>`).join('');
  g.querySelectorAll('button').forEach((b,i)=>{const t=tiles[i],c=b.firstChild,x=rock(c,k,t.s,!!t.o);if(t.o&&t.o[0]){const p=pic(IC[t.o[0]]),z=Math.min(20/p.width,20/p.height);x.imageSmoothingEnabled=false;x.drawImage(p,16-p.width*z/2,12-p.height*z/2,p.width*z,p.height*z)}t.f=false})}
function dig(i){
  const m=M(),s=now();if(!m||busy||!s||s.left<1)return false;const t=tiles[i];if(!t||t.o)return false;if(done>=m.next.length-1){flush();return false}
  const x=out(m.next[done],s.e<1);done++;const u=x[0],val=u==='g'?n(m.unit.g):u==='G'?n(m.unit.g*2):u==='d'?n(m.unit.d):x[1];t.o=[u,'+'+val];t.f=true;
  A.snd(u==='C'||u==='x'?'rare':u==='c'||u==='l'?'coin':'clack',u==='C'?1:.7);
  if(x[2]){setTimeout(()=>{A.snd('get');found=`挖通了！下到第 ${now()?now().d:''} 層。`;tiles=[];const z=now();if(z){layer(z);if(on)paint()}},420)}
  hud();grid();clearTimeout(tmr);tmr=setTimeout(flush,done>=20?0:900);return true}
async function many(){if(auto)return auto=false;auto=true;hud();for(let k=0;k<10&&auto&&on;k++){const f=tiles.map((t,i)=>t.o?-1:i).filter(i=>i>=0),s=now();if(!s||s.left<1)break;if(!f.length||!dig(f[Math.floor(Math.random()*f.length)])){await new Promise(r=>setTimeout(r,500));k--;if(!M())break;if(!fly&&done>=M().next.length-1)await flush();continue}await new Promise(r=>setTimeout(r,A.still?60:tiles.some(t=>t.o)&&out(M().next[done-1]||['g',1,0],false)[2]?620:190))}auto=false;hud()}
async function flush(){
  clearTimeout(tmr);if(fly||!done||!M())return;fly=true;const k=done,r=await H.call('dig',{n:k,ix:M().ix});fly=false;done=r?Math.max(0,done-k):0;if(!r){tiles=[];lay=''}
  if(r&&r.huntDone){const q=r.huntDone,l=[];q.items.filter(x=>x.r>=2).forEach(x=>l.push(`${D().rules.rare[x.r]}裝備「${HN_ART.gearName(x)}」`));q.books.forEach(b=>{const y=D().skills.find(z=>z.id===b.id);l.push('技能書「'+y.name+'」')});if(q.deep)l.push(`第 ${q.deep} 層的寶箱`);if(l.length)A.say('挖到'+l.join('、')+'！');if(q.bag){clearTimeout(bagT);bagT=setTimeout(A.refresh,1500)}}
  if(on){const s=now();if(s&&String(s.d)!==lay){tiles=[];layer(s)}hud();grid();side()}if(done&&!tmr)tmr=setTimeout(flush,600)}
const span=ms=>{const m=Math.ceil(ms/6e4);return m>=60?Math.floor(m/60)+' 小時'+(m%60?' '+m%60+' 分':''):m+' 分鐘'};
function hud(){
  if(!root||!on)return;const m=M(),s=now();if(!m||!s)return;const q=k=>root.querySelector('[data-mh="'+k+'"]');if(!q('d'))return;
  q('d').textContent=`第 ${s.d} 層`;q('p').style.width=Math.min(100,s.n/8*100)+'%';q('e').textContent=`體力 ${s.e} / ${m.max}`+(s.b?`，加購 ${s.b}`:'');q('t').textContent=s.e>=m.max?'體力滿了，快來挖':`再 ${span((m.max-s.e)*m.step-(H.srv()-m.t)%m.step)} 補滿`;q('c').textContent=num(s.c);const a=q('a');a.textContent=auto?'停下來':'連挖 10 下';a.disabled=s.left<1;q('f').textContent=found||'點岩石開挖。挖通就會到下一層，越深金幣和鐵屑越多。'}
function side(){const e=root&&root.querySelector('.mn-side');if(!e)return;const m=M(),d=D(),key=A.have('boxkey'),dis=x=>x||busy?' disabled':'',canUp=d.gold>=m.up[0]&&d.dust>=m.up[1]&&m.k<m.kTop;
  e.innerHTML=`<section class="g-card"><h2>鎬子 ${m.k} 級</h2><p>金幣和鐵屑 +${(m.k-1)*5}%。每升 1 級再 +5%，體力上限 +2（最多 +40）。</p><p class="note">你有 ${n(d.gold)} 金幣、${n(d.dust)} 鐵屑。</p><div class="mn-act" style="grid-template-columns:1fr"><button class="av-btn${canUp?' go':''}" type="button" data-mn="pick"${dis(!canUp)}>${m.k>=m.kTop?'已經滿級':`升級：${n(m.up[0])} 金幣、${n(m.up[1])} 鐵屑`}</button></div></section>
<section class="g-card"><h2>補體力</h2><div class="mn-row">${cv('c','box')}<div><b>店裡消費補給</b><small>每消費滿 ${num(m.supply)} 元：體力 +20，再加 1 小時掛機寶物。過退貨期就能領。</small></div><button class="av-btn go" type="button" data-mn="supply"${dis(false)}>${busy==='supply'?'查詢中…':'領取'}</button></div><div class="mn-row">${cv('i','boxkey')}<div><b>盲盒券換體力</b><small>1 張換 30 點，你有 ${num(key)} 張。這種體力挖不到夜晶、夜礦和幸運幣，金幣改給 2 倍。</small></div><button class="av-btn" type="button" data-mn="fuel"${dis(!key)}>換 30</button></div><p class="note" style="margin-top:8px">想逛商品？<a href="./shop.html">去商城</a>，買到的東西每 ${num(m.supply)} 元都會變成補給。</p></section>
<section class="g-card"><h2>夜晶可以做什麼</h2><p>${num(m.ex.rate)} 個夜晶換 1 點會員點數，1 點折抵 NT$1。也能換抽獎券碎片、盲盒券和掛機加速。</p><div class="mn-act" style="grid-template-columns:1fr"><button class="av-btn go" type="button" data-goto="purse">去兌換所</button></div></section>
<section class="g-card"><details><summary>挖到什麼的機率</summary><ul class="pl-odds">${m.odds.map(x=>`<li>${NAME[x[0]]}${x[0]==='c'?' 1～3 個':x[0]==='C'?' 12 個':''}<b>${x[1]}%</b></li>`).join('')}</ul><p class="note">每 10 層有 1 個寶箱：稀有以上裝備 1 件、幸運幣 2 個。體力每 ${m.step/6e4} 分鐘回 1 點。</p></details></section>`;draw(e)}
function paint(){
  if(!root||!on)return;const m=M();if(!D()){root.innerHTML=H.err()?`<p class="av-lead">${esc(H.err())}</p>`:(window.G_LOAD?G_LOAD('正在走進礦坑'):'讀取中…');return}if(!m){root.innerHTML='<p class="av-lead">礦坑目前沒有開放。</p>';return}
  const s=now();layer(s);const p=PAL[Math.floor((s.d-1)/10)%PAL.length];
  root.innerHTML=`<div class="mn"><div class="g-two"><div class="g-col"><section class="g-card"><div class="mn-e"><div><b data-mh="e"></b><p class="note" data-mh="t"></p></div><div class="hn-got"><span>${cv('x','crystal')}<b data-mh="c"></b> 夜晶</span></div></div></section><div class="mn-cave" style="--r:${p[3]}"><div class="mn-h"><span data-mh="d"></span><i><u data-mh="p"></u></i></div><div class="mn-g"></div><p style="margin:10px 0 0;color:#fff;font-size:15px" data-mh="f" role="status"></p><div class="mn-act"><button class="av-btn go" type="button" data-mn="many" data-mh="a"></button><button class="av-btn" type="button" data-goto="hunt">去打怪</button></div></div></div><div class="g-col mn-side"></div></div></div>`;
  hud();grid();side();draw(root)}
/* ======================== 錢包與兌換所 ======================== */
function purse(){
  if(!pr||!pon)return;const d=D(),m=M();if(!d){pr.innerHTML=H.err()?`<p class="av-lead">${esc(H.err())}</p>`:(window.G_LOAD?G_LOAD('正在打開錢包'):'讀取中…');return}
  const s=now(),b=x=>num(A.have(x)),sh=A.shell(),ex=m&&m.ex,room=ex?Math.min(ex.cap-ex.got,ex.left):0,max=ex?Math.max(0,Math.min(room,Math.floor(s.c/ex.rate))):0;pts=Math.max(1,Math.min(pts,Math.max(1,max)));
  const L=[['i','vip','會員點數',num(A.points()),'結帳時 1 點折 NT$1。也能加速打怪、換造型。','消費、任務、回收造型、夜晶兌換','y','1 點 = NT$1，只有點數能直接折抵結帳金額'],
   ...(m?[['x','crystal','夜晶',num(s.c),'換點數、抽獎券碎片、盲盒券、掛機加速。','挖礦，每天用金幣也能換一次','y',`${num(ex.rate)} 個 = 1 點，每人每月最多 ${ex.cap} 點`]]:[]),
   ['c','gold','夜銀金幣',n(d.gold+(s?s.g:0)),'強化裝備、升級鎬子'+(m?`、每天換 ${m.ore.get} 個夜晶`:'')+'。','掛機、闖關、挖礦','n','不能直接換點數。關卡越高給越多，所以沒有固定價值'],
   ['c','dust','鐵屑',n(d.dust+(s?s.dust:0)),'強化裝備、重洗詞條、升級鎬子。','分解裝備、挖礦','n','不能換點數'],
   ['i','shard','抽獎券碎片',b('shard'),'10 個合成 1 張抽獎券，也能在雜貨店買東西。','任務、Boss、釣魚、兌換所','n','不能換點數，可以變成抽獎券'],
   ['i','ticket','普通抽獎券',b('ticket'),'到「線上抽賞 → 頑夜抽」抽真的獎品。','碎片合成、追蹤和邀請任務','n','不能換點數'],
   ['i','gticket','金色抽獎券',b('gticket'),'抽頑夜抽裡只收金色抽獎券的套組。','店家親自發放，例如比賽和活動','n','不能換點數，也不能用普通抽獎券換'],
   ['i','coin','幸運幣',b('coin'),'在盲盒頁換指定的造型和寵物。','盲盒抽到重複的、挖礦','n','不能換點數'],
   ['i','boxkey','盲盒券',b('boxkey'),'開 1 個盲盒，或換 30 點挖礦體力。','兌換所、活動、購買','n','不能換點數'],
   ['f','shell','貝殼',sh===null?'—':num(sh),'在釣魚頁的貝殼商店換材料、碎片和陀螺零件。','甩竿、收網','n','不能換點數'],
   ['i','gem:4','實體商品碎片','依商品','集滿就能到店裡領真的商品。','刮刮樂、陀螺、卡包、Boss','n','不能換點數，直接換商品']];
  const row=(ic,t,sub,k,cost,left,label)=>`<div class="mn-row">${ic}<div><b>${t}</b><small>${sub}</small></div><button class="av-btn${s.c>=cost&&left>0?' go':''}" type="button" data-mn="${k}"${busy||s.c<cost||left<1?' disabled':''}>${left<1?'換滿了':label||num(cost)+' 夜晶'}</button></div>`;
  const flow=[['bag:1','玩','打怪、挖礦、任務'],['crystal','夜晶','300 個'],['vip','點數','1 點'],['coupon','結帳','折 NT$1']],f2=[['star:6','每日任務','拿碎片'],['shard','碎片','10 個'],['ticket','抽獎券','1 張'],['gem:4','真商品','到店領']],f3=[['bag:2','金幣、鐵屑','掛機拿'],['gear:4','強化裝備','一定成功'],['chest:5','更強','打更後面'],['bag:2','收入更多','一直循環']],line=(t,l)=>`<div class="pu-f"><h3>${t}</h3><ol>${l.map(x=>`<li>${x[0]==='crystal'?cv('x','crystal'):cv('i',x[0])}<b>${x[1]}</b><small>${x[2]}</small></li>`).join('')}</ol></div>`;
  pr.innerHTML=`<div class="mn"><section class="g-card"><h2>30 秒看懂</h2>${line('變成錢：夜晶 → 點數',flow)}${line('變成真商品：碎片 → 抽獎券',f2)}${line('變強：金幣、鐵屑 → 裝備',f3)}<p class="note" style="margin-top:10px">點下面任何一種，會告訴你去哪裡用、去哪裡拿。</p></section>${m?`<div class="g-two"><section class="g-card"><h2>夜晶換點數</h2><p style="font-size:17px"><b>${num(ex.rate)} 個夜晶 = 1 點 = 折抵 NT$1</b></p><p>你有 ${num(s.c)} 個夜晶，這個月換了 ${ex.got} / ${ex.cap} 點。</p><div class="mn-row"><div class="pu-n" style="flex:none"><button type="button" data-mn="less" aria-label="少 1 點"${pts<2?' disabled':''}>−</button><b>${pts} 點</b><button type="button" data-mn="more" aria-label="多 1 點"${pts>=max?' disabled':''}>＋</button></div><div><small>要用 ${num(pts*ex.rate)} 個夜晶</small></div><button class="av-btn${max?' go':''}" type="button" data-mn="point"${!max||busy?' disabled':''}>${busy==='point'?'兌換中…':room<1?'這個月換滿了':max?'換成點數':'夜晶不夠'}</button></div><p class="note">${ex.spend?`在店裡累積消費滿 ${num(ex.spend)} 元、過 ${ex.hold} 天退貨期才能換。`:''}全店每月也有上限，剩 ${num(ex.left)} 點。換了不能換回來。</p></section>
<section class="g-card"><h2>兌換所</h2>${row(cv('i','shard'),'抽獎券碎片 1 個',`每週 ${m.shard.cap} 個，還能換 ${m.shard.left} 個`,'shard',m.shard.cost,m.shard.left)}${row(cv('i','boxkey'),'盲盒券 1 張',`每週 ${m.key.cap} 張，還能換 ${m.key.left} 張`,'key',m.key.cost,m.key.left)}${row(cv('c','box'),`掛機加速 ${m.boost.hours} 小時`,'每天 1 次','boost',m.boost.cost,m.boost.left)}<div class="mn-row">${cv('c','gold')}<div><b>金幣換 ${m.ore.get} 個夜晶</b><small>每天 1 次，價格是你掛機 1 小時的金幣</small></div><button class="av-btn${d.gold>=m.ore.cost&&m.ore.left?' go':''}" type="button" data-mn="ore"${busy||d.gold<m.ore.cost||!m.ore.left?' disabled':''}>${m.ore.left?n(m.ore.cost)+' 金幣':'今天換過了'}</button></div></section></div>`:''}
<section class="g-card"><h2>每種貨幣能做什麼</h2><ul class="pu-l">${L.map(x=>`<li><button type="button" class="pu-b" data-coin="${x[1]==='gem:4'?'goods':x[1]}" aria-label="${x[2]}，看怎麼用"></button>${x[0]==='f'?'<canvas data-sf aria-hidden="true"></canvas>':cv(x[0],x[1])}<b>${x[2]}</b><strong>${x[3]}</strong><p>用途：${x[4]}</p><p>來源：${x[5]}</p><p class="${x[6]}">${x[7]}</p></li>`).join('')}</ul><p class="note" style="margin-top:12px">所有遊戲物品都不能換現金、不能轉給別人。匯率和上限可能調整，以這一頁為準。</p></section></div>`;
  draw(pr);pr.querySelectorAll('[data-sf]').forEach(c=>window.PX_FISH&&PX_FISH('shell',c))}
const re=()=>{paint();purse()};
async function act(k,action,p,title){if(busy)return null;await wrap();busy=k;err='';re();const r=await H.call(action,p);busy='';if(r&&r.points!==undefined)A.setPoints(r.points);re();return r}
const wrap=async()=>{clearTimeout(tmr);while(fly)await new Promise(r=>setTimeout(r,80));if(done)await flush();await H.flush()};
document.addEventListener('click',async e=>{const b=e.target.closest('#avMineral [data-mn],#avPurse [data-mn]');if(!b||b.disabled)return;const k=b.dataset.mn,m=M();if(!m)return;
  if(k==='dig'){if(auto)return;b.classList.add('hit');found='';return void dig(+b.dataset.i)}
  if(k==='many')return void many();
  if(k==='less'||k==='more'){pts+=k==='more'?1:-1;return purse()}
  if(k==='pick'){const r=await act(k,'pick',{});if(r){A.snd('perfect');A.say('鎬子升到 '+M().k+' 級。')}return}
  if(k==='fuel'){const r=await act(k,'fuel',{});if(r){A.say('體力 +30。');A.refresh()}return}
  if(k==='supply'){const r=await act(k,'supply',{});if(r&&r.huntDone)H.resDlg(r,`領到 ${r.huntDone.supply} 份消費補給`,`<p>體力 +${r.huntDone.supply*20}，加上 ${r.huntDone.supply} 小時的掛機寶物。</p>`);return}
  if(k==='boost'){const r=await act(k,'boost',{});if(r&&r.huntDone)H.resDlg(r,'加速 2 小時');return}
  if(k==='ore'){const r=await act(k,'ore',{cost:m.ore.cost});if(r)A.say(`換到 ${m.ore.get} 個夜晶。`);return}
  if(k==='shard'||k==='key'){const r=await act(k,'swap',{k,n:1,cost:m[k].cost});if(r){A.say(k==='key'?'換到 1 張盲盒券。':'換到 1 個抽獎券碎片。');A.refresh()}return}
  if(k==='point'){const q=pts;H.dlg(`<h2>換 ${q} 點會員點數</h2><p>用 <b>${num(q*m.ex.rate)} 個夜晶</b>，換 <b>${q} 點</b>。結帳可以折抵 NT$ ${q}。</p><p class="note">換了不能換回夜晶。</p><div class="hn-act"><button class="av-btn go" type="button" id="puOk">確定兌換</button><button class="av-btn" type="button" data-hnclose>先不要</button></div>`,'兌換點數');document.getElementById('puOk').onclick=async()=>{H.shut();const r=await act('point','swap',{k:'point',n:q,cost:m.ex.rate});if(r&&r.huntDone){pts=1;A.snd('win');A.say(`換到 ${q} 點，現在有 ${num(A.points())} 點。`);purse()}}}
});
addEventListener('wanye:hunt',()=>{if(!fly)re()});setInterval(()=>{if(on&&!document.hidden)hud()},5000);addEventListener('pagehide',()=>{if(done)flush()});
return{show(el,v){root=el;const f=v&&!on;on=v;if(!v){auto=false;if(done)flush();return}H.load();if(f){found='';paint()}},purse(el,v){pr=el;const f=v&&!pon;pon=v;if(!v)return;H.load();if(f)purse();else purse()}}};
})();
