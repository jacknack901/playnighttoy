/* 頑夜 TOY｜頑夜村背景音樂 v28.12.95：原創曲。村子、野外、魚池、廟、對戰各一首，碰過畫面才載入，切到別的 App 會停。
 * 音檔頭尾各多留 1 秒，循環點落在中間，接起來沒有空隙。 */
(function(){
'use strict';
const KEY='wanye:bgm',VOL=.5,LEN={"town":71.11111,"field":60.95238,"pond":62.6087,"temple":51.89189,"battle":51.89189};let on=true,ctx=null,cur=null,want='',job='';const buf=new Map();
try{on=localStorage.getItem(KEY)!=='0'}catch(e){}
if(on&&navigator.connection&&navigator.connection.saveData&&!localStorage.getItem(KEY))on=false;   // 客人開了省流量就先不放
function fade(){if(!cur)return;const {s,g}=cur,t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.8);try{s.stop(t+.9)}catch(e){}cur=null}
async function apply(){
  if(!on||!want||window.SFX&&!SFX.level()){fade();return}
  const c=window.SFX&&SFX.ctx&&SFX.ctx();if(!c||c.state!=='running'||cur&&cur.k===want||job===want)return;ctx=c;const k=job=want;
  try{let b=buf.get(k);if(!b){const r=await fetch('./assets/bgm-'+k+'-281300.mp3');if(!r.ok)throw 0;const a=await r.arrayBuffer();b=await new Promise((ok,no)=>c.decodeAudioData(a,ok,no));buf.set(k,b);if(buf.size>2)buf.delete(buf.keys().next().value)}
    if(k===want&&on){fade();const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime;s.buffer=b;s.loop=true;s.loopStart=1;s.loopEnd=1+LEN[k];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(SFX.level()===1?VOL*.45:VOL,t+1.2);s.connect(g);g.connect(c.destination);s.start(t,1);cur={k,s,g}}
  }catch(e){}
  job='';if(want!==k)apply();
}
['pointerup','click','keydown'].forEach(n=>addEventListener(n,()=>{if(!cur||cur.k!==want)setTimeout(apply,60)},{passive:true}));
const place=t=>/^(coin|top|pvp|card)$/.test(t)?'battle':/^(hunt|mine)$/.test(t)?'field':t==='fish'?'pond':t==='temple'?'temple':'town',btn=document.getElementById('gBgm');
const show=()=>{if(!btn)return;btn.dataset.lv=on?2:0;btn.querySelector('span').textContent=on?'音樂':'音樂關';btn.setAttribute('aria-pressed',on);btn.setAttribute('aria-label',on?'背景音樂：開，按一下關閉':'背景音樂：關，按一下打開')};
if(btn){if(!(window.AudioContext||window.webkitAudioContext))btn.hidden=true;show();btn.addEventListener('click',()=>{on=!on;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}show();apply()})}
let held=false,back='';
window.BGM={/* 開別的遊戲時先停，回來再接 */hold(v){if(v===held)return;held=v;if(v){back=want;want=''}else want=back;apply()},go(t){const w=place(t);if(held){back=w;return}if(w!==want){want=w;apply()}},sync(){if(cur&&SFX.level())cur.g.gain.linearRampToValueAtTime(SFX.level()===1?VOL*.45:VOL,ctx.currentTime+.2);apply()},now:()=>cur&&cur.k};
})();
