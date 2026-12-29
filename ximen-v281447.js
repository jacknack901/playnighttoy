/* 頑夜 TOY｜西門町抽賞日和 v28.14.47：店家自己的 3D 遊戲（ximen/），從頑夜村打開。
 * 在遊戲裡完成任務就領村子的獎勵，每天 3 次；次數和獎勵由後端決定（so.xm）。後台還沒更新時，遊戲照玩，只是不發獎勵。 */
(function(){
'use strict';
const WAIT=50000,css=document.createElement('style');css.textContent='.xm{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#ffd9d6;overflow:hidden}.xm[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}.xm-b{display:flex;align-items:center;gap:12px;padding:6px 12px;padding-top:max(6px,env(safe-area-inset-top));background:#1d2b4f;color:#fff;font:400 16px/1.4 "PN Pixel","Noto Sans TC",sans-serif}.xm-b button{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#ffd04a;color:#1d2b4f;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}.xm-b button:focus-visible{outline:3px solid #fff;outline-offset:2px}.xm-b p{margin:0;min-width:0}.xm iframe{width:100%;height:100%;border:0;display:block}';document.head.append(css);
let dlg=null,soc=null,ready=null,at=0,q=[],busy=false,done='';
const say=t=>{if(dlg)dlg.querySelector('p').textContent=t},game=t=>{if(dlg)try{dlg.querySelector('iframe').contentWindow.postMessage({pn:'ximen-say',text:t},location.origin)}catch(e){}};
const x=()=>soc&&soc.d&&soc.d.xm||null,left=()=>x()?Math.max(0,x().n-x().used):0;
const bar=()=>say(done||(x()?left()?`完成任務就有村子的獎勵，今天還有 ${left()} 次。`:'今天的獎勵領完了，還是可以繼續玩。':'在街上跑任務、存零錢，去頑夜toy 抽賞。'));
async function next(){if(busy)return;busy=true;try{while(q.length){if(ready)await ready;if(!left()){q=[];break}const w=at+WAIT-Date.now();if(w>0){await new Promise(r=>setTimeout(r,w));continue}
  const id=q.shift(),r=await soc.gain('xm',{q:id},d=>{if(d.xm)d.xm.used++});at=Date.now();if(r&&r.huntDone){const t='村子送你 '+[VX.told({H:{n:v=>Number(v).toLocaleString('zh-TW')}},r.huntDone),...(r.huntDone.bag||[]).map(z=>z.name+' '+z.n+' 個')].filter(Boolean).join('、');game(t);done=t+`。今天還有 ${left()} 次。`;bar()}else{done='這次的獎勵沒有領到，再完成一個任務試試。';bar()}}}catch(e){console.error(e)}busy=false}
function open(){if(dlg)return;document.body.classList.remove('g-open');document.querySelectorAll('dialog[open]').forEach(d=>d.close());done='';const m=window.BGM;
  dlg=document.createElement('dialog');dlg.className='xm';dlg.setAttribute('aria-label','西門町抽賞日和');dlg.innerHTML='<div class="xm-b"><button type="button">回村子</button><p role="status"></p></div><iframe title="西門町抽賞日和" src="./ximen/index.html?v=281447a" allow="autoplay"></iframe>';document.body.append(dlg);
  dlg.querySelector('button').onclick=()=>dlg.close();dlg.addEventListener('cancel',e=>e.preventDefault());dlg.addEventListener('close',()=>{dlg.remove();dlg=null;document.body.classList.remove('g-xm');if(m&&m.hold)m.hold(false)});dlg.showModal();document.body.classList.add('g-xm');if(m&&m.hold)m.hold(true);bar();
  ready=Promise.resolve(window.XM_SOC?XM_SOC():null).then(s=>{soc=s;bar()}).catch(()=>{}).finally(()=>{ready=null})}
addEventListener('message',e=>{if(e.origin!==location.origin||!dlg||e.source!==dlg.querySelector('iframe').contentWindow||!e.data||e.data.pn!=='ximen')return;const id=String(e.data.q||'');if(!/^[a-z]{2,10}$/.test(id)||q.length>2)return;q.push(id);next()});
document.addEventListener('click',e=>{const a=e.target.closest('[data-xm]');if(!a||e.ctrlKey||e.metaKey)return;e.preventDefault();open()});
if(location.hash==='#ximen')addEventListener('load',()=>setTimeout(open,600));
window.XIMEN={open};
})();
