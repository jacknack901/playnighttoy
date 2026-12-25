/* 頑夜 TOY｜頑夜村音效 v28.12.59
 * 全部用瀏覽器即時合成，沒有音檔，不用下載、沒有版權問題。
 * SFX(名稱, 音量倍率)：播一次。SFX.loop(名稱, 間隔毫秒)：重複播，回傳停止用的函式。
 * 手機規定要先碰過畫面才能出聲，所以第一次點擊時才啟動。切到別的 App 會自動停止。 */
(function(){
'use strict';
const KEY='wanye:sfx',LV=[0,.7,2],AC=window.AudioContext||window.webkitAudioContext;let lv=2,c=null,out=null,noise=null;const last={};
try{const v=localStorage.getItem(KEY);if(v!==null&&LV[+v]!==undefined)lv=+v}catch(e){}
function boot(){
  if(!AC)return;try{if(!c){c=new AC();const k=c.createDynamicsCompressor();k.threshold.value=-16;k.ratio.value=6;out=c.createGain();out.gain.value=LV[lv];out.connect(k);k.connect(c.destination);const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b}if(c.state!=='running'&&!document.hidden)c.resume().catch(()=>{})}catch(e){c=null}
}
['pointerdown','pointerup','touchend','keydown','click'].forEach(n=>addEventListener(n,boot,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden)c.suspend().catch(()=>{});else c.resume().catch(()=>{})});
let k=1;
const env=(g,t,v,a,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*k),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
/* 一個音：頻率 f 滑到 to，延後 at 秒，長 d 秒 */
const T=(f,d,v=.2,o={})=>{const t=c.currentTime+(o.at||0),s=c.createOscillator(),g=c.createGain();s.type=o.w||'square';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);env(g,t,v,o.a||.005,d);s.connect(g);g.connect(out);s.start(t);s.stop(t+d+.06)};
/* 一段沙沙聲：濾波頻率 f 滑到 to */
const S=(f,d,v=.2,o={})=>{const t=c.currentTime+(o.at||0),s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;s.loop=true;b.type=o.w||'bandpass';b.Q.value=o.q||1;b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);env(g,t,v,o.a||.005,d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.7);s.stop(t+d+.06)};
const seq=(l,gap,d,v,o={})=>l.forEach((f,i)=>f&&T(f,d,v,{...o,at:(o.at||0)+i*gap})),R=(a,b)=>a+Math.random()*(b-a);
const LIB={
  tap(){T(660,.035,.06,{w:'triangle',to:880})},
  ok(){seq([784,1047],.07,.1,.09,{w:'triangle'})},
  coin(){seq([988,1319],.075,.16,.09)},
  bad(){seq([220,165],.11,.13,.1)},
  bell(){[0,.32].forEach(at=>{T(1319,.5,.13,{w:'sine',at});T(2637,.3,.05,{w:'sine',at})})},
  // 釣魚
  cast(){S(500,.26,.16,{to:2600,a:.09});S(900,.4,.3,{at:.3,to:260});T(300,.14,.12,{w:'sine',at:.3,to:110});[.42,.52,.63].forEach(at=>T(R(700,1100),.07,.05,{w:'sine',at,to:1500}))},
  reel(){S(R(500,800),.16,.13,{to:1300});T(R(150,175),.06,.05,{w:'sawtooth',to:120});T(R(500,800),.07,.04,{w:'sine',at:.09,to:1200})},
  splash(){S(1100,.32,.2,{to:280});T(420,.1,.09,{w:'sine',to:170})},
  drop(){T(R(620,900),.09,.05,{w:'sine',to:R(1300,1700)})},
  fish0(){T(520,.09,.1,{w:'triangle',to:760});S(1300,.12,.07,{to:500})},
  fish1(){seq([659,880],.07,.12,.1,{w:'triangle'});S(1300,.12,.06,{to:500})},
  fish2(){seq([659,880,1175],.07,.16,.1)},
  fish3(){seq([523,659,784,1047,1319],.09,.26,.11);seq([262,392,523],.18,.3,.1,{w:'triangle'});seq([2093,2637,3136],.07,.2,.04,{w:'sine',at:.5})},
  chest(){S(300,.12,.18,{to:140});seq([587,784,988],.08,.14,.1,{at:.12})},
  // 獎勵
  get(){seq([523,659,784],.07,.13,.1)},
  rare(){seq([784,988,1175,1568],.065,.2,.1);seq([2349,3136],.09,.2,.04,{w:'sine',at:.28})},
  win(){seq([523,523,523,659,784,1047],.1,.18,.12);seq([262,0,330,0,392,523],.1,.22,.1,{w:'triangle'})},
  lose(){seq([392,349,311,262],.15,.2,.1,{w:'triangle'})},
  scratch(){S(R(2600,3800),.06,.1,{q:.8})},
  flip(){S(1500,.07,.13,{to:3200});T(880,.05,.05,{w:'triangle',at:.05})},
  pack(){S(900,.26,.17,{to:4200,a:.03});T(392,.1,.07,{at:.22,to:587})},
  clack(){S(2400,.035,.2,{q:3});T(1250,.05,.07,{to:700})},
  // 對戰
  beep(){T(523,.14,.13)},
  go(){T(1047,.42,.14);T(1568,.42,.06,{w:'triangle'})},
  launch(){S(700,.36,.24,{to:4600,a:.02});T(180,.34,.12,{w:'sawtooth',to:900})},
  perfect(){seq([1047,1568],.06,.16,.1)},
  spin(){S(R(1500,1900),.24,.16,{q:5,a:.08})},
  bow(){S(1800,.05,.12,{q:4});T(320,.1,.09,{w:'triangle',to:150});S(3200,.16,.08,{to:900,at:.05})},
  magic(){seq([880,1175,1568],.05,.12,.06,{w:'sine'});S(2600,.22,.06,{to:4200})},
  heavy(){S(260,.16,.26,{to:90});T(120,.14,.12,{w:'triangle',to:60})},
  throw(){S(900,.12,.12,{to:2600})},
  spray(){[0,.13,.26].forEach(at=>S(5200,.1,.12,{at,to:3000,q:.7}))},
  gun(){S(700,.24,.3,{to:110});T(150,.18,.14,{w:'sawtooth',to:50})},
  clash(){S(R(3200,4600),.09,.26,{q:2});T(R(1700,2500),.13,.09,{to:R(900,1300)});T(R(2900,3700),.2,.04,{w:'sine'})},
  out(){T(900,.42,.12,{w:'triangle',to:150});S(420,.22,.26,{at:.42,to:120})},
  burst(){S(1700,.32,.32,{to:200});[0,.05,.11,.18].forEach(at=>T(R(700,1900),.09,.08,{at}))},
  stop(){T(420,.6,.1,{w:'triangle',to:90})},
  // 等待、合成、孵蛋
  start(){seq([392,523],.09,.12,.08,{w:'triangle'})},
  tick(){T(R(500,560),.05,.05,{w:'triangle'})},
  crank(){S(1300,.045,.13,{q:4});T(230,.05,.06)},
  crack(){S(R(1500,2200),.05,.16,{q:3});T(150,.05,.09,{w:'triangle'})},
  // 寵物、聊天
  munch(){[0,.16,.32].forEach(at=>S(R(700,1000),.08,.2,{at,to:380}));seq([784,988],.08,.13,.08,{w:'triangle',at:.5})},
  bubble(){for(let i=0;i<7;i++)T(R(420,900),.08,.07,{w:'sine',at:i*.085,to:R(1000,1900)})},
  send(){T(700,.07,.08,{w:'triangle',to:1100})},
  pop(){T(480,.07,.1,{w:'sine',to:960})},
  hi(){seq([784,988,1175],.06,.1,.08,{w:'triangle'})},
  step(){S(420,.06,.12,{to:240});S(420,.06,.1,{at:.12,to:240})}
};
const GAP={bow:70,magic:110,heavy:90,throw:70,gun:110,scratch:75,clash:60,tap:30,pop:250,drop:900};
window.SFX=(n,v=1)=>{const f=LIB[n],t=performance.now();if(!lv||!c||c.state!=='running'||document.hidden||!f||t-(last[n]||-1e9)<(GAP[n]||25))return false;last[n]=t;k=v;try{f()}catch(e){}k=1;return true};
/* 語音：assets/voice 裡的短音檔。聲音用 Open JTalk 合成（HTS voice Mei，名古屋工業大學 MMDAgent，CC BY 3.0），再加和聲與場館迴音 */
const VO={};SFX.voices=l=>{if(!lv||!c)return;l.forEach(n=>{if(VO[n])return;VO[n]={};fetch('./assets/voice/'+n+'-281298.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).then(b=>VO[n].b=b).catch(()=>{delete VO[n]})})};
SFX.voice=(n,v=.62)=>{if(!lv||!c||c.state!=='running'||document.hidden||!VO[n]||!VO[n].b)return false;const s=c.createBufferSource(),g=c.createGain();s.buffer=VO[n].b;g.gain.value=v;s.connect(g);g.connect(out);s.start();return true};
SFX.loop=(n,ms,v=1)=>{SFX(n,v);const i=setInterval(()=>SFX(n,v),ms),t=setTimeout(()=>clearInterval(i),60000);return()=>{clearInterval(i);clearTimeout(t)}};
SFX.ctx=()=>c;SFX.level=()=>lv;SFX.names=()=>Object.keys(LIB);SFX.state=()=>c&&c.state;
/* 按鈕輕聲；標了 data-mute 的不出聲 */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,[role=tab],a.av-btn,summary');if(b&&!b.disabled&&!b.closest('#gSfx,#gBgm,.site-header')&&!/^(scratch|flip|flipall|equip|net|pack|special)$/.test(b.dataset.p||''))SFX('tap')},true);
const btn=document.getElementById('gSfx');
if(btn){const NAME=['靜音','小聲','大聲'],show=()=>{btn.dataset.lv=lv;btn.querySelector('span').textContent=NAME[lv];btn.setAttribute('aria-label',`音效：${NAME[lv]}，按一下切換`)};if(!AC)btn.hidden=true;show();
  btn.addEventListener('click',()=>{lv=lv===2?1:lv===1?0:2;try{localStorage.setItem(KEY,lv)}catch(e){}boot();if(out)out.gain.value=LV[lv];show();SFX('coin');if(window.BGM)BGM.sync()})}
})();
