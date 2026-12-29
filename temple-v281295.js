/* 頑夜 TOY｜頑夜廟 v28.14.36：打開店家提供的原版（bodhi/）：點香、敲木魚、轉法輪、擲筊、在籤扇上滑著選、再擲筊確認、解籤。
 * 這裡只管入口、今天參拜幾次、參拜獎勵。純粹好玩：和抽賞機率、獎品完全沒有關係。 */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
.bd-hero{position:relative;overflow:hidden;border-radius:20px;background:#5a3a38;color:#fff6e4;box-shadow:0 0 0 3px #d8a04a,0 6px 0 #7a4214}.bd-hero img{display:block;width:100%!important;height:auto!important;max-height:none!important;aspect-ratio:16/10;object-fit:cover;object-position:50% 30%}.bd-hero>div{padding:14px 16px 18px;background:linear-gradient(#7d534d,#442b2b)}.bd-hero h2{margin:0 0 4px!important;color:#ffe9b8!important}.bd-hero p{margin:0 0 12px;color:#fff6e4}body .av .bd-hero .av-btn{width:100%;min-height:56px;font-size:20px}
.bd-days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:10px 0}.bd-days i{display:grid;place-items:center;aspect-ratio:1;border-radius:12px;background:#eef4fc;color:#8a97b8;font:700 15px/1 system-ui;font-style:normal}.bd-days .on{background:#ffd45a;color:#5a3200}.bd-days .big{box-shadow:0 0 0 2.5px #e0344a}
.bd{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#35211f;overflow:hidden}.bd::backdrop{background:#35211f}.bd iframe{display:block;width:100%;height:100%;border:0}.bd>button{position:absolute;z-index:2;left:max(8px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));min-height:44px;padding:0 14px;border:2px solid #f3b843;border-radius:22px;background:#4c3032;color:#ffe9b8;font:700 16px/1 inherit;font-family:inherit;cursor:pointer}`;document.head.append(css);
const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])),box=document.createElement('div');box.className='g-stack';
const MAP={career:'career',wealth:'wealth',study:'study',wisdom:'study',love:'love',health:'health',future:'today',today:'today'},ALL=['today','career','wealth','study','love','health','draw'];
let A=null,dlg=null,last='',got='',sig='';
function paint(){
  const s=A.t,n=Object.keys(s.asked||{}).length,k=s.days%7,on=n&&!k?7:k;
  box.innerHTML=`<section class="bd-hero"><img src="./bodhi/cover.webp?v=281436a" alt="菩提樹下的香爐與法輪" width="1000" height="625"><div><h2>頑夜廟</h2><p>點香、敲木魚、轉法輪，請神明現身。擲到聖杯，再從籤扇裡滑出你的那一支。</p><button class="av-btn go" type="button" data-bd="go">${n?'再進廟問一件事':'進廟參拜'}</button></div></section>
${last?`<section class="g-card" role="status"><h2>剛剛求到</h2><p><b>${esc(last)}</b></p>${got?`<p>參拜完成，得到${esc(got)}。</p>`:''}</section>`:''}
<section class="g-card"><h2>參拜 ${s.days} 天${s.streak>1?`，連續 ${s.streak} 天`:''}</h2><div class="bd-days" role="img" aria-label="這一輪參拜了 ${on} 天，滿 7 天加送">${[1,2,3,4,5,6,7].map(i=>`<i class="${i<=on?'on':''}${i===7?' big':''}">${i}</i>`).join('')}</div><p class="note">每天第一次參拜送${esc(s.daily.map(r=>r.name).join('、'))}，每滿 7 天再送${esc(s.weekly.map(r=>r.name).join('、'))}。不用連續。${n?'今天的獎勵領到了。':''}</p></section>
<section class="g-card"><h2>想試試手氣</h2><p class="note">籤詩純粹好玩，不會改變任何抽賞的機率。先訂好預算再抽。</p><div class="row" style="margin-top:10px"><a class="av-btn go" href="./online.html?mode=timed">去頑夜抽</a><a class="av-btn" href="./shop.html">逛商城</a></div><p class="note" style="margin-top:10px">籤詩不能當作投資、醫療或人生決定的依據。</p></section>`;
}
/* 原版整頁打開。第一次才載入，關掉再開會從剛才的地方繼續 */
function open(){
  if(!dlg){dlg=document.createElement('dialog');dlg.className='bd';dlg.setAttribute('aria-label','頑夜廟');dlg.innerHTML='<button type="button">回村子</button><iframe title="頑夜廟" src="./bodhi/index.html?v=281436a" allow="autoplay"></iframe>';document.body.append(dlg);
    dlg.firstChild.onclick=()=>dlg.close();dlg.addEventListener('close',()=>{const m=window.BGM;if(m&&m.on)try{m.on()}catch(e){}dlg.remove();dlg=null;if(A)paint()})}
  dlg.showModal();dlg.querySelector('iframe').focus()}
addEventListener('message',e=>{
  if(e.origin!==location.origin||!dlg||e.source!==dlg.querySelector('iframe').contentWindow||!e.data||e.data.pn!=='bodhi'||!A)return;
  last=String(e.data.name||'').slice(0,40);const s=A.t,used=s.asked||{},k=[MAP[e.data.topic]||'today',...ALL].find(x=>!used[x]);if(!k||s.left<1)return paint();
  const first=!Object.keys(used).length;A.send('pray',{topic:k},()=>'',null,k).then(r=>{if(!r||!r.lot)return;A.t.asked={...A.t.asked,[k]:r.lot};if(first&&r.text)got=r.text;if(!dlg)paint()})});
box.addEventListener('click',e=>{if(e.target.closest('[data-bd=go]'))open()});
window.TEMPLE={
  mount(el,api){if(!el||!api.t)return;A=api;const s=JSON.stringify([api.t.left,api.t.asked,api.t.days]);el.replaceWith(box);if(!box.firstChild||s!==sig)paint();sig=s},
  icon(c){const N=window.PX,s=N.Sprite(30,28),r=N.ramp(6,70,52),y=N.ramp(40,82,58),w=N.ramp(36,50,88);s.part([[6,12],[24,12],[24,26],[6,26]],w,{sh:1});s.part([[7,12],[10,12],[10,26],[7,26]],r,{sh:0});s.part([[20,12],[23,12],[23,26],[20,26]],r,{sh:0});s.part([[12,16],[18,16],[18,26],[12,26]],N.ramp(6,50,24),{sh:0});s.part([[1,8],[5,10],[15,3],[25,10],[29,8],[26,14],[4,14]],y,{sh:2,hi:2});c.width=s.W;c.height=s.H;c.getContext('2d').putImageData(new ImageData(s.data(),s.W,s.H),0,0)}
};
})();
