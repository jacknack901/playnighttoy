/* 頑夜 TOY｜頑夜村背景音樂 v28.12.95
 * 這支只在製作時用：算出 assets/bgm-*.mp3，網站播放用 music-v281295.js。
 * 原創曲，瀏覽器即時合成，沒有音檔。不同地方放不同的曲子：村子、野外、魚池、廟。
 * 和音效共用同一個聲音裝置；切到別的 App 會自動停。 */
(function(){
'use strict';
const KEY='wanye:bgm',VOL=.34,N={c:0,d:2,e:4,f:5,g:7,a:9,b:11};let on=true,ctx=null,bus=null,wet=null,noise=null,cur=null,want='',timer=0;
try{on=localStorage.getItem(KEY)!=='0'}catch(e){}
const hz=n=>{const m=/^([a-g])([#b]?)(\d)$/.exec(n);return 440*Math.pow(2,(N[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(+m[3]-4)*12-9)/12)};
/* 每小節用 | 分開；「音高 長度」長度以八分音符為單位，- 是休息 */
const SONG={
 town:{bpm:112,bar:8,lead:'flute',swing:.06,beat:1,
  ch:'C G Am Em F C Dm G C G Am Em F G C C F G Em Am Dm G C C F G E7 Am Dm G C C',
  me:'g5 2 e5 1 g5 1 c6 2 b5 1 a5 1|g5 3 a5 1 g5 2 d5 2|e5 2 c5 1 e5 1 a5 2 g5 1 e5 1|g5 3 e5 1 b4 4|a4 1 c5 1 f5 2 a5 2 g5 1 f5 1|e5 2 g5 2 c5 4|d5 1 e5 1 f5 2 e5 1 d5 1 a4 2|b4 2 d5 2 g5 2 f5 2|g5 2 e5 1 g5 1 c6 2 b5 1 a5 1|g5 3 a5 1 b5 2 g5 2|e5 2 c5 1 e5 1 a5 2 g5 1 e5 1|g5 2 e5 2 b5 4|a5 2 a5 1 b5 1 c6 2 a5 2|b5 2 g5 1 a5 1 b5 2 d6 2|c6 3 g5 1 e5 2 g5 2|c6 6 - 2|a5 2 f5 2 c5 2 f5 2|b5 2 g5 2 d5 2 g5 2|g5 2 b5 2 e6 2 d6 1 b5 1|c6 4 a5 4|d6 2 a5 2 f5 2 a5 2|g5 1 a5 1 b5 2 d6 2 b5 2|c6 2 e6 2 d6 1 c6 1 g5 2|c6 4 - 4|a5 1 b5 1 c6 2 a5 2 f5 2|g5 1 a5 1 b5 2 g5 2 d5 2|e5 2 g#5 2 b5 2 d6 2|c6 3 b5 1 a5 4|f5 2 a5 2 d6 2 c6 2|b5 2 a5 2 g5 2 d5 2|e5 2 g5 2 c6 2 e6 2|c6 6 - 2'},
 field:{bpm:134,bar:8,lead:'reed',swing:0,beat:2,
  ch:'Em C D Bm C D Em Em Em C D Bm C D G G Am D G C Am B7 Em Em Am D G C Am B7 Em Em',
  me:'e5 3 g5 1 b5 2 a5 1 g5 1|e5 2 g5 2 c6 2 b5 1 g5 1|a5 3 f#5 1 d5 2 f#5 2|b5 4 f#5 2 a5 2|g5 3 e5 1 c5 2 e5 2|f#5 2 a5 2 d6 2 c6 2|b5 3 g5 1 e5 2 g5 2|e5 6 - 2|e5 3 g5 1 b5 2 a5 1 g5 1|e5 2 g5 2 c6 2 e6 2|d6 3 a5 1 f#5 2 a5 2|b5 4 d6 2 b5 2|c6 3 b5 1 a5 2 g5 2|a5 2 b5 2 c6 2 a5 2|b5 3 a5 1 g5 2 d5 2|g5 6 - 2|c6 2 a5 1 c6 1 e6 2 d6 1 c6 1|d6 2 a5 2 f#5 2 a5 2|b5 2 g5 1 b5 1 d6 2 c6 1 b5 1|e6 4 c6 2 g5 2|a5 2 c6 2 e6 2 c6 2|d#6 2 b5 2 f#5 2 a5 2|g5 2 b5 2 e6 4|b5 4 - 4|c6 2 a5 1 c6 1 e6 2 d6 1 c6 1|d6 2 f#5 2 a5 2 d6 2|b5 2 d6 1 b5 1 g5 2 b5 2|c6 3 b5 1 g5 2 e5 2|a5 2 b5 2 c6 2 e6 2|d#6 3 b5 1 a5 2 f#5 2|e5 2 g5 2 b5 2 g5 2|e5 6 - 2'},
 pond:{bpm:96,bar:6,lead:'box',swing:0,beat:0,
  ch:'F C Dm Bb F C Bb C F C Dm Bb F C F F Bb C Am Dm Gm C F F',
  me:'a5 2 c6 1 a5 1 g5 1 f5 1|g5 3 e5 3|f5 2 a5 1 d6 2 c6 1|bb5 3 a5 1 g5 1 f5 1|a5 2 f5 1 c5 2 f5 1|e5 2 g5 1 c6 3|bb5 2 a5 1 g5 2 f5 1|g5 4 - 2|a5 2 c6 1 f6 2 e6 1|e6 2 c6 1 g5 3|d6 2 c6 1 a5 2 f5 1|bb5 3 d6 3|c6 2 a5 1 f5 2 a5 1|g5 2 bb5 1 a5 1 g5 1 e5 1|f5 6|- 6|d6 2 bb5 1 f5 2 bb5 1|e6 2 c6 1 g5 2 c6 1|c6 3 a5 3|f5 2 a5 1 d6 3|bb5 2 g5 1 d5 2 g5 1|g5 2 a5 1 bb5 2 e5 1|f5 2 a5 1 c6 3|f5 4 - 2'},
 temple:{bpm:72,bar:8,lead:'zither',swing:0,beat:0,
  ch:'Am Am F G Am Em F G Am F C G F Em Am Am',
  me:'a4 2 c5 2 e5 4|d5 2 c5 1 a4 1 g4 4|a4 2 c5 2 d5 2 e5 2|g5 4 d5 4|a5 3 g5 1 e5 2 d5 2|e5 4 b4 4|c5 2 a4 2 c5 2 d5 2|d5 6 - 2|e5 2 g5 2 a5 4|c6 2 a5 2 g5 2 e5 2|g5 3 e5 1 c5 4|d5 2 e5 2 g5 4|a5 2 g5 2 e5 2 c5 2|d5 2 e5 1 d5 1 b4 4|a4 6 - 2|- 8'}
};
const Q={'':[0,4,7],m:[0,3,7],7:[0,4,7,10]},chord=s=>{const m=/^([A-G])([#b]?)(m|7)?$/.exec(s),r=N[m[1].toLowerCase()]+(m[2]==='#'?1:m[2]==='b'?-1:0);return Q[m[3]||''].map(x=>r+x)},mid=(semi,oct)=>440*Math.pow(2,(semi+(oct-4)*12-9)/12);
for(const k in SONG){const s=SONG[k];s.bars=s.me.split('|').map(b=>{const l=b.trim().split(/\s+/),o=[];let p=0;for(let i=0;i<l.length;i+=2){if(l[i]!=='-')o.push([p,hz(l[i]),+l[i+1]]);p+=+l[i+1]}return o});s.cs=s.ch.split(' ').map(chord)}

/* ---- 樂器 ---- */
let dst=null;
function osc(type,f,t,d,v,o={}){const s=ctx.createOscillator(),g=ctx.createGain();s.type=type;s.frequency.value=f;if(o.det)s.detune.value=o.det;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.006));if(o.hold)g.gain.setValueAtTime(v*.8,t+Math.max(o.a||.006,d-.05));g.gain.exponentialRampToValueAtTime(.0001,t+d+(o.r||0));s.connect(g);g.connect(dst);s.start(t);s.stop(t+d+(o.r||0)+.03);return s}
const vib=(s,t,d,dep)=>{const l=ctx.createOscillator(),g=ctx.createGain();l.frequency.value=5.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(dep,t+Math.min(.35,d*.6));l.connect(g);g.connect(s.detune);l.start(t);l.stop(t+d+.2)};
const INS={
 flute(f,t,d){const s=osc('triangle',f,t,d*.95,.17,{a:.035,hold:1,r:.09});if(d>.3)vib(s,t,d,16);osc('sine',f*2,t,d*.8,.03,{a:.04,r:.05});hiss(t,.05,.012,5200)},
 reed(f,t,d){const s=osc('square',f,t,d*.92,.052,{a:.02,hold:1,r:.07});if(d>.3)vib(s,t,d,13);osc('triangle',f,t,d*.95,.12,{a:.015,hold:1,r:.08})},
 box(f,t){osc('sine',f*2,t,1.5,.09);osc('sine',f*6.01,t,.35,.018);osc('triangle',f,t,.9,.05)},
 zither(f,t,d){osc('sawtooth',f,t,.09,.03);osc('triangle',f,t,Math.max(1.3,d*1.4),.17,{a:.003});osc('sine',f*2,t,.7,.05);osc('sine',f*3,t,.3,.02)}
};
const harp=(f,t,v=.07)=>{osc('triangle',f,t,.55,v,{a:.004});osc('sine',f*2,t,.22,v*.35)},bass=(f,t,d)=>{osc('triangle',f,t,d,.2,{a:.008});osc('sine',f,t,d,.1,{a:.008})},pad=(f,t,d)=>{osc('sine',f,t,d,.026,{a:d*.3,r:.3});osc('triangle',f,t,d,.014,{a:d*.35,det:7,r:.3})};
function hiss(t,d,v,f){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;b.type='highpass';b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(dst);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const kick=t=>{const s=osc('sine',130,t,.16,.22);s.frequency.exponentialRampToValueAtTime(46,t+.13)},wood=t=>{osc('triangle',860,t,.05,.05)};

/* 排一小節 */
function bar(s,i,t,st){
  const c=s.cs[i],half=s.bar===6?3:4,E=(p)=>t+p*st+(s.swing&&p%2?s.swing*st:0),lap=s.lap||0;
  s.bars[i].forEach(([p,f,d])=>{INS[s.lead](f,E(p),d*st);if(s.lead!=='zither'&&d>=2)osc('triangle',f/2,E(p)+.01,d*st*.9,.035,{a:.03,r:.1})});
  const root=mid(c[0],c[0]>7?2:3),fifth=mid(c[2],c[2]>11?2:3)*(c[0]>7?1:1);
  if(s.lead==='zither'){bass(root,t,st*7);[0,2,1,3].forEach((k,n)=>{if(n)harp(mid(c[k%c.length]+(k>=c.length?12:0),4),t+(n*2-1)*st,.04)});c.slice(0,3).forEach(n=>pad(mid(n,3),t,st*s.bar));if(i%4===0){osc('sine',196,t,3.2,.07);osc('sine',523.2,t,2.4,.03);osc('sine',831,t,1.6,.014)}return}
  bass(root,E(0),st*(half-.6));bass(half===3?mid(c[1],3):fifth,E(half),st*(half-.7));
  const ar=half===3?[0,1,2,3,2,1]:[0,2,1,2,3,2,1,2];ar.forEach((k,p)=>{if(s.beat===2&&p%2&&i%2)return;harp(mid(c[k%c.length]+(k>=c.length?12:0),4),E(p),p?.045:.06)});
  c.slice(0,3).forEach(n=>pad(mid(n,4),t,st*s.bar));
  if(s.beat){for(let p=0;p<8;p++)hiss(E(p),.045,p%2?.02:.032,7000);kick(E(0));if(s.beat===2){kick(E(3));kick(E(4));[2,6].forEach(p=>hiss(E(p),.13,.075,2600))}else{kick(E(4));wood(E(2));wood(E(6));if(i%4===3)wood(E(7))}}
}
function graph(c){
  const cp=c.createDynamicsCompressor();cp.threshold.value=-18;cp.ratio.value=4;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000;const b=c.createGain();b.gain.value=VOL;b.connect(lp);lp.connect(cp);cp.connect(c.destination);
  const d=c.createDelay(1),fb=c.createGain(),wg=c.createGain(),dl=c.createBiquadFilter();d.delayTime.value=.27;fb.gain.value=.3;wg.gain.value=.24;dl.type='lowpass';dl.frequency.value=2600;b.connect(d);d.connect(dl);dl.connect(fb);fb.connect(d);dl.connect(wg);wg.connect(cp);
  const n=c.createBuffer(1,c.sampleRate,c.sampleRate),x=n.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;return{b,n}}
/* 播放：每 200 毫秒往前排 0.8 秒，網頁忙的時候也不會斷 */
function tick(){
  if(!cur)return;if(!ctx||ctx.state!=='running')return;const s=SONG[cur.k];if(cur.next<ctx.currentTime-.05)cur.next=ctx.currentTime+.08;
  while(cur.next<ctx.currentTime+.8){dst=cur.g;const st=30/s.bpm;s.lap=cur.lap;bar(s,cur.i,cur.next,st);cur.next+=st*s.bar;if(++cur.i>=s.bars.length){cur.i=0;cur.lap++}}
}
function fade(){if(!cur)return;const g=cur.g,t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.7);setTimeout(()=>g.disconnect(),1200);cur=null}
function apply(){
  const ok=on&&want&&(!window.SFX||SFX.level()>0);if(!ok){if(cur)fade();clearInterval(timer);timer=0;return}
  const c=window.SFX&&SFX.ctx&&SFX.ctx();if(!c||c.state!=='running')return;if(!ctx){ctx=c;const g=graph(c);bus=g.b;noise=g.n}
  if(cur&&cur.k===want)return;if(cur)fade();const g=ctx.createGain();g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(1,ctx.currentTime+1.2);g.connect(bus);cur={k:want,g,i:0,lap:0,next:ctx.currentTime+.25};if(!timer)timer=setInterval(tick,200);tick();
}
/* 第一次碰畫面後才能出聲；之後定時確認一次就好 */
['pointerup','click','keydown'].forEach(n=>addEventListener(n,()=>setTimeout(apply,60),{passive:true}));document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(apply,400)});
const place=t=>/^(hunt|mine)$/.test(t)?'field':t==='fish'?'pond':t==='temple'?'temple':'town',btn=document.getElementById('gBgm');
const show=()=>{if(!btn)return;btn.dataset.lv=on?2:0;btn.querySelector('span').textContent=on?'音樂':'音樂關';btn.setAttribute('aria-pressed',on);btn.setAttribute('aria-label',on?'背景音樂：開，按一下關閉':'背景音樂：關，按一下打開')};
if(btn){show();btn.addEventListener('click',()=>{on=!on;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}show();setTimeout(apply,80)})}
window.BGM={go(t){const w=place(t);if(w===want)return;want=w;apply()},sync:apply,on:()=>on,now:()=>cur&&cur.k,
  /* 測試用：不出聲，算出整首的波形 */
  async render(k,sec){const o=new OfflineAudioContext(1,Math.ceil(44100*sec),44100),keep=[ctx,noise,dst];ctx=o;const g=graph(o);noise=g.n;dst=g.b;const s=SONG[k],st=30/s.bpm;let t=.1,i=0;while(t<sec){bar(s,i%s.bars.length,t,st);t+=st*s.bar;i++}[ctx,noise,dst]=keep;return o.startRendering()},songs:SONG};
})();
