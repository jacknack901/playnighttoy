/* 頑夜 TOY｜甩竿釣魚 v28.12.68
 * 拋竿 → 等浮標下沉 → 按「拉！」→ 按住收線，別讓線斷。第幾竿會來什麼魚由後端先排好，所以整段不用等網路；結果在背景存檔。 */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
.rd{position:absolute;left:12px;bottom:12px;z-index:5;display:grid;gap:8px;width:min(320px,calc(100% - 24px));line-height:1.4}.rd[hidden]{display:none}.rd p{margin:0;padding:6px 10px;background:rgba(16,27,56,.9);color:#fff;font:400 17px/1.4 var(--pix)}
.rd button{min-height:62px;padding:0 18px 6px;border:0;background:var(--gold);color:var(--ink);font:400 22px/1.2 var(--pix);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 0 0 3px var(--ink),inset 0 -6px 0 var(--gold2)}.rd button:active{box-shadow:0 0 0 3px var(--ink),inset 0 4px 0 var(--gold2)}.rd button:disabled{background:#c9d4ea;color:#46557f;box-shadow:0 0 0 3px var(--ink);cursor:default}.rd button.hot{background:#ff5a4a;color:#fff;box-shadow:0 0 0 3px var(--ink),inset 0 -6px 0 #b3281c}
.rd i{display:block;position:relative;height:16px;background:#101b38;box-shadow:0 0 0 3px #101b38}.rd i u{display:block;height:100%;width:0}.rd .ten u{background:#55c27b}.rd .ten.warn u{background:#ffb02e}.rd .ten.bad u{background:#ff4b3a}.rd .far u{background:#5bb8ff}.rd small{display:flex;justify-content:space-between;padding:0 2px;color:#fff;font:400 15px/1.3 var(--pix);text-shadow:0 1px 0 #101b38,1px 0 0 #101b38,-1px 0 0 #101b38,0 -1px 0 #101b38}
body .av .fs-top>h2:first-child{margin:0;padding:14px 18px 0}body .av .rd-c h2{margin:0 0 8px}.rd-c{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center}.rd-c>div{flex:1;min-width:200px}.rd-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:12px 0 0;padding:0;list-style:none}.rd-l li{display:grid;justify-items:center;gap:2px;padding:8px 4px;background:var(--paper);font-size:14px;text-align:center}.rd-l canvas{width:56px;height:auto;image-rendering:auto}.rd-l .r2{background:#e6eeff}.rd-l .r3{background:#fff1c2}
@media(max-width:700px){.rd{left:10px;bottom:10px;width:min(210px,calc(100% - 182px))}.rd button{min-height:58px;font-size:20px;padding:0 8px 6px}.rd p{font-size:15px}}`;
document.head.append(css);
const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])),snd=(n,v)=>window.SFX&&SFX(n,v),RN=['普通','少見','稀有','傳說'];
let tkOn=0,wd=false,o=null,hud=null,box=null,st='idle',at=0,hold=false,ten=0,far=1,used=0,got=[],fish=null,wait=0,win=0,msg='',tmr=0,pend=[],line=Promise.resolve(),bob=null,pullA=0,serverIx=-1,push=0;
const F=()=>o&&o.fish(),R=()=>F()&&F().rod,left=()=>R()?Math.max(0,R().left-used):0,now=()=>performance.now();
/* 送出：釣完停一下才一起送，不打斷下一竿 */
function flush(){clearTimeout(tmr);if(!pend.length||!R())return line;const list=pend.splice(0),ix=R().ix;line=line.then(async()=>{const r=await o.send(R().ix,list);used=Math.max(0,used-list.length);if(!r){msg='剛剛的魚沒有存到，請再試一次。'}card();ui()});void ix;return line}
const later=()=>{clearTimeout(tmr);if(st==='idle')tmr=setTimeout(flush,1600)};
function go(s){st=s;at=now();ui()}
function cast(){
  const r=R();if(st!=='idle'||!r||left()<1)return;if(used>=r.next.length){msg='正在準備魚餌…';ui();return void flush().then(()=>{msg='';if(st==='idle')cast()})}
  clearTimeout(tmr);fish=r.next[used];msg='';hold=false;snd('cast');wait=700+Math.random()*1500;win=[1300,1150,1000,900][fish.rare];go('fly')}
function press(){if(st==='idle')return cast();if(st==='bite'){ten=.32;far=1;hold=true;snd('reel');return go('reel')}if(st==='wait'){msg='太早了，等浮標沉下去再拉。';snd('bad',.5);return end(false)}if(st==='reel')hold=true}
function end(ok){
  used++;pend.push(ok?1:0);const f=fish;fish=null;hold=false;
  if(ok){got.unshift(f);got=got.slice(0,12);msg=`釣到${f.name}，${f.cm} 公分！貝殼 +${f.shell}`;snd('fish'+f.rare);if(window.POND)POND.got({id:f.id,rare:f.rare});if(f.rare>=2&&window.G_BIG)G_BIG(f)}
  go('done');setTimeout(()=>{if(st==='done'){go('idle');if(left()<1||pend.length>=5)flush();else later()}},ok?900:600);card()}
function tick(){
  if(!wd&&(!hud||hud.hidden))return;const t=now()-at;
  if(st==='fly'&&t>420){snd('splash',.5);go('wait')}
  else if(st==='wait'&&t>wait){snd('bell',.7);if(navigator.vibrate)try{navigator.vibrate(80)}catch(e){}go('bite')}
  else if(st==='bite'&&t>win){msg='魚跑掉了，下次快一點。';snd('lose',.6);end(false)}
  else if(st==='reel'){
    const k=fish.rare,tug=Math.sin(now()/(420-k*50))*.5+.5,dt=.05;
    if(hold){ten+=dt*(.34+k*.09+tug*(.26+k*.1));far-=dt*(.62-k*.08);if(Math.random()<.35)snd('reel',.6)}else{ten-=dt*.62;far+=dt*(.05+k*.03)}
    ten=Math.max(0,ten);far=Math.min(1,far);pullA=tug;
    if(ten>=1){msg='線斷了！紅色時要放開。';snd('burst',.6);end(false)}else if(far<=0)end(true);else bars()}
}
function bars(){if(!hud)return;const a=hud.querySelector('.ten'),b=hud.querySelector('.far u');if(!a)return;a.className='ten'+(ten>.8?' bad':ten>.6?' warn':'');a.firstChild.style.width=Math.min(100,ten*100)+'%';b.style.width=(1-far)*100+'%'}
function ui(){
  if(!hud)return;const r=R();if(!r){hud.hidden=true;return}
  const T={idle:left()?'甩竿':'今天釣完了',fly:'拋出去了…',wait:'等浮標沉下去',bite:'拉！',reel:'按住收線',done:'…'}[st],tip=msg||{idle:left()?`魚餌 ${left()} / ${r.max}`:'明天會有新的魚餌',wait:'看浮標，別急著拉',bite:'快！',reel:'紅色時放開'}[st]||'';
  if(!hud.firstChild)hud.innerHTML='<p role="status"></p><div class="bars" hidden><small><span>線的拉力</span><span>紅色會斷</span></small><i class="ten"><u></u></i><small><span>拉近了</span></small><i class="far"><u></u></i></div><button type="button"></button>';
  const p=hud.querySelector('p'),b=hud.querySelector('button');p.textContent=tip;p.hidden=!tip;hud.querySelector('.bars').hidden=st!=='reel';b.textContent=T;b.disabled=st==='fly'||st==='done'||st==='idle'&&!left();b.classList.toggle('hot',st==='bite');if(st==='reel')bars()}
function card(){
  if(!box||!box.isConnected)return;const r=R();if(!r)return;box.innerHTML=`<section class="g-card" style="margin-bottom:20px"><div class="rd-c"><div><h2>甩竿釣魚</h2><p>按「甩竿」，浮標沉下去馬上按「拉！」，再按住收線。拉力變紅就放開，不然線會斷。</p><p class="note">每天 ${r.max} 份魚餌，還有 ${left()} 份。越稀有的魚越會掙扎。</p></div></div>${got.length?`<ul class="rd-l">${got.map(f=>`<li class="r${f.rare}"><canvas data-rf="${esc(f.id)}" aria-hidden="true"></canvas><b>${esc(f.name)}</b><span>${f.cm} 公分</span><span>貝殼 +${f.shell}</span></li>`).join('')}</ul>`:''}</section>`;
  box.querySelectorAll('[data-rf]').forEach(c=>window.PX_FISH&&PX_FISH(c.dataset.rf,c))}
/* 魚池裡畫釣竿、線和浮標 */
function paintRod(g,q,t){
  if(!hud||hud.hidden||!R()||st==='idle'||st==='done')return;/* 沒甩竿就不拿竿子 */const e=now()-at,u=q.d>0?-1:1,hx=q.x+9,hy=q.y-26,bx=q.nx+(q.d>0?0:6),by=q.ny+(q.d>0?-14:10),bend=st==='reel'?6+ten*12:0,swing=st==='fly'?Math.max(0,1-e/260):0,tx=hx+16-swing*30,ty=hy-(q.d>0?26:22)+bend-swing*8;void u;
  const L=(a,b,c,d,w,k)=>{g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2+2,(b+d)/2-4+bend*.4,c,d);g.stroke()};
  L(hx-3,hy+6,tx,ty,4,'#1d2b4f');L(hx-3,hy+6,tx,ty,2,'#c98a45');g.fillStyle='#d9483f';g.fillRect(hx-6,hy+3,6,6);
  let X=bx,Y=by;if(st==='fly'){const k=Math.min(1,e/400);X=tx+(bx-tx)*k;Y=ty+(by-ty)*k-Math.sin(k*Math.PI)*34}else if(st==='wait')Y+=Math.sin(t/260)*1.2;else if(st==='bite')Y+=5+Math.sin(t/45)*2;else if(st==='reel'){X=bx+(q.x-bx)*(1-far)*.75+Math.sin(t/90)*(3+fish.rare*2);Y=by+(q.y-(q.d>0?18:-6)-by)*(1-far)*.75}
  g.strokeStyle=st==='reel'&&ten>.8?'#ff6b5a':'rgba(255,255,255,.9)';g.lineWidth=1;g.beginPath();g.moveTo(tx,ty);const sag=st==='reel'?0:10;g.quadraticCurveTo((tx+X)/2,(ty+Y)/2+sag,X,Y);g.stroke();
  if(st!=='fly'){g.strokeStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(X,Y+2,5+(t/130%6),2+(t/300%3),0,0,7);g.stroke()}
  if(st==='reel'){g.fillStyle='#e8fbff';for(let i=0;i<7;i++)g.fillRect(Math.round(X+Math.cos(i*2.4+t/70)*9),Math.round(Y-Math.abs(Math.sin(t/90+i))*9),2,3)}
  else{g.fillStyle='#1d2b4f';g.fillRect(Math.round(X)-3,Math.round(Y)-5,7,9);g.fillStyle='#ff5a4a';g.fillRect(Math.round(X)-2,Math.round(Y)-4,5,4);g.fillStyle='#fff';g.fillRect(Math.round(X)-2,Math.round(Y),5,3)}
  if(st==='bite'){g.fillStyle='#1d2b4f';g.fillRect(Math.round(X)-5,Math.round(Y)-30,11,20);g.fillStyle='#ffd04a';g.fillRect(Math.round(X)-3,Math.round(Y)-28,7,16);g.fillStyle='#1d2b4f';g.fillRect(Math.round(X)-1,Math.round(Y)-26,3,8);g.fillRect(Math.round(X)-1,Math.round(Y)-16,3,3)}}
function build(){
  const v=document.querySelector('.av-view');if(!v||hud)return;hud=document.createElement('div');hud.className='rd';hud.hidden=true;v.append(hud);
  hud.addEventListener('pointerdown',e=>{if(!e.target.closest('button')||e.target.disabled)return;e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch(x){}press()});
  const up=()=>{hold=false};hud.addEventListener('pointerup',up);hud.addEventListener('pointercancel',up);hud.addEventListener('contextmenu',e=>e.preventDefault());
  hud.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&e.target.closest('button')){e.preventDefault();if(!e.repeat)press()}});hud.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')up()});
  if(!tkOn)setInterval(tick,50);tkOn=1;setInterval(()=>{const on=!!(window.POND&&POND.on())&&!!R();if(hud.hidden===on){hud.hidden=!on;if(on)ui();else{if(/fly|wait|bite|reel/.test(st)){msg='';end(false);st='idle'}flush()}}},300);
  if(window.POND)POND.rod=paintRod;addEventListener('pagehide',flush)}
/* 遊戲世界用自己的畫面釣魚，規則和存檔用這裡同一套 */
window.ROD={world(v,opt){if(v&&opt)o=opt;if(!v&&wd){if(/fly|wait|bite|reel/.test(st)){msg='';end(false);st='idle'}flush()}wd=v;if(v&&!tkOn){tkOn=1;if(!hud)setInterval(tick,50)}},press,release(){hold=false},now:()=>({st,at,left:left(),max:R()?R().max:0,ready:!!R(),ten,far,msg,fish,got}),mount(el,opt){if(!el)return;o=opt;box=el;build();if(R()&&R().ix!==serverIx){serverIx=R().ix}card();if(st==='idle')ui()},state:()=>({st,left:left(),ten,far,used,pend:pend.length})};
})();
