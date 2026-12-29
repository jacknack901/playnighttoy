/* 頑夜 TOY｜打怪的畫面 v28.12.66
 * 勝負、掉落、數值全部由後端決定，這裡只播放過程和顯示。掛機畫面裡的打怪是動畫，實際收益以後端的時間計算為準。 */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
.hn-world{display:grid;grid-template-columns:1fr 1fr;gap:10px}.hn-world button{display:grid;gap:3px;min-height:86px;padding:12px;border:0;border-radius:18px;background:#e4ebfa;color:#1d2b4f;text-align:left;font:400 20px/1.25 var(--pix);cursor:pointer}.hn-world small{font:400 14px/1.45 "Noto Sans TC",sans-serif}.hn-world .w{background:linear-gradient(120deg,#26367a,#7a3f9e);color:#fff}
.hn{display:grid;gap:18px;--r0:#8d9ab8;--r1:#3fa877;--r2:#4a80ea;--r3:#9a58dc;--r4:#e8981c;--r5:#e0475c}.hn [hidden]{display:none!important}.hn canvas{image-rendering:auto}
.hn-view{position:relative;height:236px;overflow:hidden;background:#cdf1fb;box-shadow:0 0 0 3px var(--ink)}.hn-view>canvas{display:block;position:absolute;left:0;top:0}
.hn-top{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;gap:8px;padding:8px;pointer-events:none}.hn-top>span{padding:4px 10px;background:rgba(16,27,56,.88);color:#fff;font:400 16px/1.35 var(--pix)}.hn-top>span:last-child{text-align:right;max-width:64%}
.hn-bars{position:absolute;left:10px;right:10px;top:44px;display:grid;grid-template-columns:1fr 1fr;gap:14px}.hn-bars p{margin:0;color:#fff;font:400 14px/1.4 var(--pix);text-shadow:0 1px 0 #101b38,1px 0 0 #101b38,-1px 0 0 #101b38,0 -1px 0 #101b38}.hn-bars div:last-child{text-align:right}.hn-bars i{display:block;height:12px;background:#101b38;box-shadow:0 0 0 2px #101b38}.hn-bars u{display:block;height:100%;background:#4fc06f;box-shadow:inset 0 -4px 0 #2f8f50}.hn-bars div:last-child u{margin-left:auto;background:#e8576b;box-shadow:inset 0 -4px 0 #b33346}
.hn-skip{display:flex;justify-content:center;gap:10px;margin-top:-6px}.hn-skip button{min-height:46px;min-width:96px;padding:0 14px 4px;border:0;background:var(--gold);color:var(--ink);font:400 16px/1 var(--pix);cursor:pointer;box-shadow:inset 0 -4px 0 var(--gold2)}
.hn-loot{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 16px;align-items:center}.hn-loot h2{margin:0!important}.hn-got{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:4px}.hn-got span{display:inline-flex;gap:5px;align-items:center;font:400 17px/1.5 var(--pix);color:var(--ink)}.hn-got canvas{width:24px;height:24px}
.hn-bar{grid-column:1/-1;height:14px;background:#d5dff2;box-shadow:inset 0 3px 0 rgba(29,43,79,.16)}.hn-bar u{display:block;height:100%;background:var(--gold);box-shadow:inset 0 -4px 0 var(--gold2)}
.hn-go{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:10px}.hn-go .av-btn{min-height:60px;font-size:18px;white-space:nowrap;min-width:0}.hn-go small{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:400}.hn-go .av-btn{flex-direction:column;line-height:1.25;padding:4px 4px 8px}.hn-auto{grid-column:1/-1;display:flex;gap:10px;align-items:center;min-height:44px;font-size:16px}.hn .hn-auto input{width:24px!important;height:24px!important;min-height:0!important;padding:0!important;margin:0;flex:none;accent-color:#1d2b4f;box-shadow:none!important;appearance:auto}
.hn-me{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline}.hn-me b{font:400 24px/1.2 var(--pix);color:var(--ink)}.hn-me span{font-size:15px;color:#46557f}.hn-xp{flex-basis:100%;height:10px;background:#d5dff2}.hn-xp u{display:block;height:100%;background:#8a63e0}
.hn-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 12px;margin:10px 0 0;padding:0;list-style:none;font-size:15px}.hn-st li{display:flex;justify-content:space-between;gap:6px;border-bottom:2px dotted #cfdaf0}.hn-st b{font:400 17px/1.5 var(--pix)}
.hn-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.hn-tabs button{flex:1 1 52px;padding:0 4px;min-height:48px;border:0;background:#dbe5f8;color:var(--ink);font:400 18px/1 var(--pix);cursor:pointer;box-shadow:inset 0 -4px 0 #b4c4e4}.hn-tabs button[aria-pressed=true]{background:var(--ink);color:var(--gold);box-shadow:inset 0 -4px 0 #101b38}
.hn-wear{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:10px 0 0;padding:0;list-style:none}.hn-wear li{display:grid;grid-template-columns:58px minmax(0,1fr);gap:4px 10px;align-items:center;padding:8px;background:var(--paper)}.hn-wear b{display:block;font-size:15px;line-height:1.35;overflow-wrap:anywhere}.hn-wear small{display:block;font-size:14px;color:#46557f}.hn-wear .av-btn{grid-column:1/-1;min-height:46px;padding:0 6px 4px;font-size:16px;white-space:nowrap}
.hn-it{position:relative;display:grid;place-items:center;width:100%;aspect-ratio:1;padding:0;border:0;background:var(--b,#eef1f7);box-shadow:inset 0 0 0 3px var(--c,#b4c4e4);cursor:pointer}.hn-it canvas{width:78%;height:auto}.hn-it em{position:absolute;right:4px;bottom:3px;font:400 14px/1 var(--pix);color:var(--ink);text-shadow:0 0 0 #fff,1px 1px 0 #fff,-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff}.hn-it i{position:absolute;left:4px;top:3px;font:400 14px/1.2 var(--pix);color:#1c6540;font-style:normal;text-shadow:1px 1px 0 #fff,-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff}.hn-it .lk{left:auto;right:4px;color:#8a4b00}.hn-it.no{cursor:default;text-align:center;color:#5b6783;font:400 15px/1.2 var(--pix)}
.hn-bag{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:8px;margin-top:10px}.hn-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.hn-act .av-btn{flex:1 1 130px;padding:0 8px 4px;font-size:17px;white-space:nowrap}
.hn-eq{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:8px 0 14px}.hn-eq div{display:grid;min-width:0;align-content:start;justify-items:center;gap:2px;text-align:center;font-size:14px;line-height:1.35}
.hn-sk{display:grid;gap:10px;margin:0;padding:0;list-style:none}.hn-sk li{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:8px;background:var(--paper);box-shadow:inset 4px 0 0 var(--c)}.hn-sk canvas{width:48px;height:48px}.hn-sk .no canvas{filter:grayscale(1);opacity:.5}.hn-sk b{font-size:16px}.hn-sk small{display:block;font-size:14px;line-height:1.5;color:#46557f}.hn-sk>li>div:last-child{display:grid;gap:6px}.hn-sk .av-btn{min-height:44px;padding:0 12px 4px;font-size:16px}
.hn-day{display:grid;gap:4px;margin:6px 0 10px;padding:0;list-style:none}.hn-day li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:3px dotted #cfdaf0}.hn-day .ok{color:#1c6540}
.hn-rk{width:100%;border-collapse:collapse;font-size:16px}.hn-rk :is(td,th){padding:9px 6px;border-bottom:3px dotted #cfdaf0;text-align:left}.hn-rk :is(td,th):nth-child(n+3){text-align:right}.hn-rk .me td{background:#fff1c2;font-weight:700}
.hn-sum{display:grid;gap:12px;padding:18px}.hn-sum .hn-bag{grid-template-columns:repeat(4,minmax(0,1fr));margin:0}.hn-sum ul{margin:0;padding:0;list-style:none}.hn-sum .af{display:grid;grid-template-columns:1fr 1fr;gap:2px 14px}.hn-sum .af li{display:flex;justify-content:space-between;border-bottom:2px dotted #cfdaf0}.hn-one{display:grid;grid-template-columns:96px minmax(0,1fr);gap:14px;align-items:center}.up{color:#1c6540}.dn{color:#a3262f}
@media(max-width:480px){.hn-wear{gap:8px}.hn-wear li{grid-template-columns:46px minmax(0,1fr);padding:6px}.hn-st{grid-template-columns:repeat(2,minmax(0,1fr))}.hn-loot{grid-template-columns:1fr}.hn-loot .av-btn{width:100%}.hn-view{height:214px}}`;
css.textContent+=`
.hn-vs{margin:12px 0 8px}.hn-vs p{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;align-items:center;margin:0 0 5px;font-size:15px}.hn-vs b{font:400 19px/1.2 var(--pix)}.hn-vs em{padding:3px 10px;color:#fff;font:400 16px/1.3 var(--pix);font-style:normal;background:#8a5a00}.hn-vs>i{position:relative;display:block;height:14px;background:#d5dff2}.hn-vs u{display:block;height:100%;background:#e8981c}.hn-vs s{position:absolute;left:70%;top:-3px;width:4px;height:20px;background:var(--ink)}
.hn-vs.ok em{background:#1c6b45}.hn-vs.ok u{background:#3fa877}.hn-vs.low em,.hn-vs.no em{background:#b02439}.hn-vs.low u,.hn-vs.no u{background:#e0475c}
.hn-tabs sup{display:inline-block;width:20px;margin-left:4px;background:#d9363e;color:#fff;font:400 15px/20px var(--pix);vertical-align:6px}.hn-now h2{margin:0 0 4px!important}.hn-job h3{margin:18px 0 0}.hn-act .av-btn small{display:block;font-size:13px;line-height:1.2}.hn-now{display:flex;gap:14px;align-items:center}.hn-now canvas{width:72px;height:72px;flex:none;padding:6px;background:#eef3fc}.hn-now .hn-it{width:72px;flex:none}.hn-path{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:14px 0 0;padding:0;list-style:none}.hn-path li{display:grid;justify-items:center;padding:8px 2px;background:#d5dff2;color:#46557f;text-align:center}.hn-path b{font:400 17px/1.3 var(--pix)}.hn-path small{font-size:13px}.hn-path .on{background:var(--ink);color:#fff}.hn-path .can{background:var(--gold);color:var(--ink)}.hn-jobs{display:grid;gap:10px;margin:10px 0 0;padding:0;list-style:none}.hn-jobs li{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:10px;background:var(--paper)}.hn-jobs canvas{width:52px;height:52px}.hn-jobs b{font:400 20px/1.3 var(--pix)}.hn-jobs p{margin:0;font-size:15px;line-height:1.45}.hn-jobs small{display:block;font-size:13.5px;line-height:1.45;color:#46557f}.hn-jobs .tg{text-align:center;color:var(--ink);font-weight:700}@media(max-width:480px){.hn-jobs li:has(>.av-btn){grid-template-columns:52px minmax(0,1fr)}.hn-jobs li>.av-btn{grid-column:1/-1}}.hn-ap{display:grid;gap:8px;margin:12px 0;padding:0;list-style:none}.hn-ap li{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between;padding:8px 10px;background:var(--paper)}.hn-ap li>div:first-child{flex:1 1 150px;min-width:0}.hn-ap b{font:400 20px/1.3 var(--pix)}.hn-ap em{color:#1c6b45;font-style:normal}.hn-ap small{display:block;font-size:13.5px;line-height:1.4;color:#46557f}.hn-ap li>div:last-child{display:flex;gap:6px}.hn-ap button{min-width:48px;height:46px;border:0;background:var(--ink);color:#fff;font:400 20px/1 var(--pix);cursor:pointer}.hn-ap button:disabled{background:#c6d0e4;color:#66749a}.hn-tree{margin-top:10px}.hn-tree summary{display:grid;grid-template-columns:40px auto minmax(0,1fr);gap:4px 10px;align-items:center;padding:8px 10px;background:#dbe5f8;cursor:pointer;list-style:none}.hn-tree summary::-webkit-details-marker{display:none}.hn-tree summary canvas{width:40px;height:40px}.hn-tree summary b{font:400 19px/1.3 var(--pix)}.hn-tree summary small{font-size:13.5px;color:#46557f}.hn-how{display:grid;gap:14px;margin:16px 0 0;padding:0;list-style:none}.hn-how li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px 14px;align-items:center;padding-top:12px;border-top:3px dotted #cfdaf0}.hn-how li>div{display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline}.hn-how b{font:400 19px/1.3 var(--pix)}.hn-how span{font-size:15px;color:#46557f}.hn-how li>i{grid-column:1;height:12px;background:#d5dff2}.hn-how u{display:block;height:100%;background:var(--gold);box-shadow:inset 0 -4px 0 var(--gold2)}.hn-how p{grid-column:1;margin:0;font-size:14px;line-height:1.5}.hn-how .av-btn{grid-column:2;grid-row:1/4;min-width:104px;padding:0 10px 4px;font-size:16px;white-space:nowrap}.hn-how a.av-btn{display:grid;place-items:center;text-decoration:none}
.hn-need{background:#fff7dc!important}.hn-use{display:grid;gap:10px;margin:10px 0 0;padding:0;list-style:none}.hn-use li{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:8px;background:var(--paper)}.hn-use canvas{width:48px;height:48px;object-fit:contain}.hn-use b{font:400 18px/1.3 var(--pix)}.hn-use small{display:block;font-size:14px;line-height:1.45;color:#46557f}
.hn-pick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none;max-height:52vh;overflow:auto}.hn-pick button{display:grid;justify-items:center;gap:3px;width:100%;padding:6px 2px;border:0;background:#eef3fc;color:var(--ink,#1d2b4f);cursor:pointer}.hn-pick button:hover{background:#fff1c2}.hn-pick .hn-it{width:52px}.hn-pick b{font:400 16px/1.3 "PN Pixel",sans-serif}.hn-pick small{font-size:13px}.hn-dex{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,236px),1fr));gap:9px;margin:12px 0;padding:0;list-style:none}.hn-dex li{display:grid;grid-template-columns:84px minmax(0,1fr);gap:8px;align-items:center;padding:8px;border-radius:14px;background:#eef6ea}.hn-dex .boss{background:#fff0cf;box-shadow:inset 0 0 0 2px #f0a92c}.hn-dex canvas{width:84px;height:auto}.hn-dex .no{background:#e6eaf2}.hn-dex .no canvas{filter:brightness(0) opacity(.35)}.hn-dex b{font:400 17px/1.3 var(--pix)}.hn-dex small{display:block;font-size:13px;line-height:1.4;color:#46557f}
.hn-set{margin:4px 0 0!important;padding:4px 8px;background:#f2e8ff;color:#5b2390;font-size:14px;line-height:1.5}`;
document.head.append(css);

window.HUNT_UI=A=>{
const {esc}=A,R=HN_ART,N=HN_ANIM,KEY='wanye:hunt',$=id=>document.getElementById(id),still=A.still;
let d=null,tok='',loading=false,err='',busy='',tab='power',root=null,shown=false,rank=null,auto=false,speed=1,fight=null,ids={},sel=0;
const UNIT=['','萬','億','兆','京','垓','秭','穰','溝','澗','正','載'];
const n=v=>{v=Math.floor(Number(v)||0);if(v<1e4)return v.toLocaleString('zh-TW');const u=Math.floor((String(v.toExponential()).split('e+')[1]|0)/4);if(u>=UNIT.length)return v.toExponential(2).replace('e+','×10^');const x=v/Math.pow(1e4,u);return(x>=100?Math.floor(x):Math.floor(x*10)/10)+UNIT[u]};
const off=x=>x?' disabled':'',srv=()=>Date.now()+(d?d.off:0),rcol=r=>`--c:${R.RC[r]};--b:${R.RB[r]}`;
const mins=()=>d?Math.max(0,Math.min(d.capMin,(srv()-d.at)/6e4)):0,span=m=>m>=60?Math.floor(m/60)+' 小時'+(Math.floor(m%60)?' '+Math.floor(m%60)+' 分':''):Math.floor(m)+' 分鐘';
const cv=(k,v,x='')=>`<canvas data-h="${k}" data-v="${esc(v)}" ${x}aria-hidden="true"></canvas>`,blit=(c,s)=>{c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)};
const pool=new Map(),reg=it=>{pool.set(it.slot+'.'+it.r+'.'+it.seed,it);return it.slot+'.'+it.r+'.'+it.seed};
const pics=e=>{if(A.pic)e.querySelectorAll('canvas[data-us]').forEach(c=>{const p=A.pic(c.dataset.us);if(p)blit(c,p)});return pics0(e)},pics0=e=>e.querySelectorAll('canvas[data-h]').forEach(c=>{const v=c.dataset.v;try{blit(c,c.dataset.h==='g'?R.gear(pool.get(v)):c.dataset.h==='b'?R.book(v):c.dataset.h==='j'?R.job(v.split('.')[0],+v.split('.')[1]):c.dataset.h==='m'?R.mob(+v,+v%10===0):R.coin(v))}catch(x){}});
const remember=()=>{try{localStorage.setItem(KEY,JSON.stringify({t:A.token().slice(-20),at:d.at-d.off,cap:d.capMin,day:d.daily.now[0]>0||d.daily.got?new Date(Date.now()+288e5).toISOString().slice(0,10):''}))}catch(e){}tell()};
/* 給「今天」頁和選單紅點用：null 沒玩過或關閉 */
function ready(){try{const m=JSON.parse(localStorage.getItem(KEY)||'null');if(!m||m.t!==A.token().slice(-20))return{done:false,full:false};return{done:m.day===new Date(Date.now()+288e5).toISOString().slice(0,10),full:(Date.now()-m.at)/6e4>=Math.min(m.cap,120)}}catch(e){return{done:false,full:false}}}
const tell=()=>{if(!A.on()){if(window.HUNT_DONE!==undefined){window.HUNT_DONE=window.HUNT_READY=undefined;window.dispatchEvent(new Event('wanye:box'))}return}const r=ready(),k=JSON.stringify(r);document.querySelectorAll('.hn-n').forEach(e=>{e.hidden=!r.full;e.textContent=1;e.setAttribute('aria-label','掛機的寶物可以收了')});if(window.HUNT_READY!==k){window.HUNT_READY=k;window.HUNT_DONE=r.done;window.dispatchEvent(new Event('wanye:box'))}};
let stale=false;
const take=h=>{d=h;R.use(d.job&&d.job.id);stale=false;if(d.on){d.off=d.now-Date.now();remember()}dispatchEvent(new Event('wanye:hunt'))};
/* ---- v28.12.98 本機先算、背景批次存檔 ----
 * 後端給原始存檔（raw），這裡用同一套算式（HN_CORE）馬上算出結果和畫面；動作排進 Q，一次把累積的全部送出、只存一次。
 * 沒送出的動作也記在手機裡，斷線、關掉網頁都不會掉，下次打開會補送；同一批有編號，不會重複。 */
const E=window.HN_CORE,SAVE='wanye:hunt2';let raw=null,env=null,off0=0,Q=[],sent=null,sendT=0,tries=0,quiet=[];const TAB=(()=>{try{return sessionStorage.PN_TAB||(sessionStorage.PN_TAB=Math.random().toString(36).slice(2))}catch(e){return 'x'}})();/* 同一個分頁重新整理就直接接手沒存完的；別的分頁要停 12 秒以上才接手，避免兩邊各送一次 */
/* 重算還沒存到的動作時，背包要用「那個動作之前」的數量，不然會以為東西不夠 */let fix={};
const hook={qty:id=>{const x=A.bag().find(y=>y.id===id);return Math.max(0,(x?x.qty:0)-(fix[id]||0))},name:id=>{const x=A.bag().find(y=>y.id===id);return x?x.name:A.nameOf?A.nameOf(id):id}};
/* v28.14.16：認的是「哪位會員」，不是登入憑證。憑證會自動換新，換了不能把沒存完的進度丟掉 */
const who=t=>{const m=/^M2\.([\w-]+)\./.exec(t||'');if(m)try{return 'c:'+JSON.parse(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')))[0]}catch(e){}return(t||'').slice(-20)},me=()=>who(A.token());
let srvAn=-1,bid=A.rid(),bn=0,mark=0,lastErr='',lastQ='';
const clock=()=>Date.now()+off0,see=()=>{const v=E.view(JSON.parse(JSON.stringify(raw)),clock());v.raw=1;if(!env.cgv)v.cg=null;take(v)};
const store=()=>{try{localStorage.setItem(SAVE,JSON.stringify({t:me(),at:Date.now(),raw,env,off:off0,Q,sent:sent&&{id:sent.id,list:sent.list},tab:TAB}))}catch(e){}};let stT=0;const storeSoon=()=>{clearTimeout(stT);stT=setTimeout(store,120)};
/* 收到後端資料：還沒存到的動作接著重算一次，畫面不會倒退。比已經確認過的還舊的資料，直接不用 */
function adopt(h){
  if(!h.raw||!E){raw=null;return take(h)}
  const an=h.raw.an||0;if(raw&&an<srvAn)return false;srvAn=Math.max(srvAn,an);
  raw=h.raw;env=h.env;off0=h.now-Date.now();E.env(env,hook);const in1=sent&&(raw.rq||[]).indexOf(sent.id)>=0;const l=(sent&&!in1?sent.list:[]).concat(Q),add=(q,n)=>Object.keys(q._m||{}).forEach(k=>{fix[k]=(fix[k]||0)+n*q._m[k]});fix={};l.forEach(q=>add(q,1));l.forEach(q=>{try{E.act(raw,q.action,q,q.clk)}catch(e){}add(q,-1)});fix={};see();storeSoon();return true}
const free=()=>!Q.length&&!sent;window.HN_IDLE=()=>idle();
/* 每一批從第一個動作起就有固定編號：同一批不管送幾次、從哪個分頁送，後端只算一次 */
const pack=()=>{const id=Q[0]._b||A.rid(),list=[];while(Q.length&&list.length<60&&(Q[0]._b||id)===id)list.push(Q.shift());if(id===bid){bid=A.rid();bn=0}sent={id,list};store()};
const clean=l=>l.map(({_b,_m,...q})=>q);
const done1=(res,bag)=>{const no=(res||[]).filter(x=>!x.ok);sent=null;tries=0;lastQ='';mark++;return{no,bag}};
async function push(){
  clearTimeout(sendT);if(sent&&sent.on||!raw)return;if(!sent){if(!Q.length)return;pack()}
  const k=sent,t=A.token(),w=me();k.on=true;let r=null,m='';
  try{r=await WANYE_RPC.write('huntV281266',[t,A.device(),{action:'batch',requestId:k.id,lite:true,list:clean(k.list)}],22000)}catch(e){m=e.message||'沒有成功，請再試一次。'}
  k.on=false;if(sent!==k)return;if(w!==me())return;
  if(r){const old=JSON.stringify([d.gold,d.st,d.stat.power,d.bag.length]),{no}=done1(r.results);adopt(r.hunt);if(no.length)A.say(no[0].message,1);if(no.length||old!==JSON.stringify([d.gold,d.st,d.stat.power,d.bag.length])&&!fight)paint();store();if(Q.length)push();else quiet.splice(0).forEach(f=>f());if(r.bag)A.refresh();return}
  if(A.dead(m)){store();quiet.splice(0).forEach(f=>f());return}
  tries++;const net=/逾時|連線|中斷|network|fetch|timeout|人數較多|忙碌/i.test(m),stop=/沒有開放|不能使用|請先選定|不支援的公開 API|此 API 不允許/.test(m);
  if(!net&&(stop||tries>=3)){   // 不是網路問題，試了三次都不行：整批拆成一個一個送，只有不成立的那一個會被拿掉
    if(!stop&&k.list.length>1){Q=k.list.map(q=>({...q,_b:A.rid()})).concat(Q);sent=null;tries=0;store();return void(sendT=setTimeout(push,300))}
    if(stop){Q=[]}sent=null;tries=0;mark++;store();A.say(m,1);await reload(true);if(Q.length)push();else quiet.splice(0).forEach(f=>f());return}
  if(tries===3)A.say('網路不穩，進度先記在這支手機，可以繼續玩，連上就會補存。');dispatchEvent(new CustomEvent('wanye:save',{detail:tries}));sendT=setTimeout(push,Math.min(12000,800*tries*tries))}
const idle=()=>free()||!raw?Promise.resolve():new Promise(f=>{quiet.push(f);push()});
addEventListener('visibilitychange',()=>{if(!raw)return;if(document.hidden)store();if(!free())push()});addEventListener('pagehide',()=>{if(raw)store()});addEventListener('online',()=>{if(raw){tries=0;push()}});
let mine=0;const getHunt=()=>WANYE_RPC.write('getHuntV281266',[A.token(),A.device(),{lite:1}],45000);
async function load(){
  if(loading||!A.token())return;loading=true;err='';const t=me(),k=++mine;
  if(!raw&&E)try{const c=JSON.parse(localStorage.getItem(SAVE)||'null');if(c&&c.raw&&(c.t===t||c.t===A.token().slice(-20))&&Date.now()-c.at<3*864e5){Q=c.Q||[];sent=c.sent?{id:c.sent.id,list:c.sent.list}:null;raw=c.raw;env=c.env;off0=c.off||0;E.env(env,hook);tok=t;see();if(!free())push()}}catch(e){raw=null;Q=[];sent=null}
  paint();
  try{const r=await getHunt();if(t!==me()||k!==mine)return;tok=t;if(!raw)srvAn=-1;adopt(r.hunt)}
  catch(e){if(k!==mine)return;setTimeout(()=>dispatchEvent(new Event('wanye:hunt')),0);if(!A.dead(e.message||'')&&!d)err=/不支援的公開 API|此 API 不允許|is not defined/.test(e.message||'')?'打怪正在準備中，請晚點再來。':(e.message||'讀取失敗，請再試一次。')}
  finally{loading=false;paint()}
}
/* 一次只送一個；網路斷掉後再按，用同一個編號，後端才認得是重送 */
let line=Promise.resolve();
function call(action,p={},o={}){
  if(raw&&!E.alone(action,p)){   // 本機就能算：馬上有結果
    let r;try{r=E.act(raw,action,p,clock())}catch(e){see();A.say(e.message||'沒有成功，請再試一次。',1);return Promise.resolve(null)}
    const mv=r.extra==='shard'?{shard:r.res.shard}:r.extra&&r.extra.moves;if(mv){A.move(mv);r.res.bag=Object.keys(mv).filter(k=>mv[k]).map(k=>({id:k,name:hook.name(k),n:mv[k]}))}
    if(bn>=60){bid=A.rid();bn=0}bn++;mark++;Q.push({...p,action,clk:r.t,_b:bid,...(mv?{_m:mv}:{})});see();storeSoon();if(!tries){clearTimeout(sendT);sendT=setTimeout(push,Q.length>30?0:350)}return Promise.resolve({ok:true,hunt:d,huntDone:r.res,apply(){}})}
  const job=line.then(async()=>{
    if(raw&&!(env&&env.pre))await idle();else if(raw){if(sent&&sent.on)await new Promise(f=>{const z=setInterval(()=>{if(!sent||!sent.on){clearInterval(z);f()}},60)});clearTimeout(sendT)}else if(action!=='fight')stale=true;const key=action+JSON.stringify(p),id=ids[key]=ids[key]||A.rid(),t=A.token(),w=me();let k=null;if(raw&&env&&env.pre&&!free()){if(!sent)pack();k=sent;k.on=true}   // 還沒存的動作跟這次一起送，少等一趟
    try{const r=await WANYE_RPC.write('huntV281266',[t,A.device(),{...p,action,requestId:id,...(raw?{lite:true}:{}),...(k?{pre:{id:k.id,list:clean(k.list)}}:{})}],22000);delete ids[key];if(k){k.on=false;if(sent===k)done1(r.pre)}if(w!==me())return null;mark++;++mine;if(!o.hold||raw)adopt(r.hunt);if(r.points!==undefined)A.points(r.points);r.apply=()=>{if(!raw)take(r.hunt)};return r}
    catch(e){if(k)k.on=false;const m=e.message||'沒有成功，請再試一次。';if(!/逾時|連線|中斷|network|fetch|timeout/i.test(m))delete ids[key];if(!A.dead(m)){A.say(m,1);if(!o.quiet)await reload()}return null}
    finally{if(raw){if(!free()){if(!(sent&&sent.on)){clearTimeout(sendT);sendT=setTimeout(push,50)}}else quiet.splice(0).forEach(f=>f())}}
  });line=job.catch(()=>null);return job}
async function reload(force){try{if(raw&&!free()&&!force)return;const r=await getHunt();adopt(r.hunt)}catch(e){}paint()}
/* 還沒存到後端的動作，動了背包多少：換新資料時補回去，數量才不會跳回舊的 */
const owed=()=>{const o={};(sent?sent.list:[]).concat(Q).forEach(q=>Object.keys(q._m||{}).forEach(k=>{o[k]=(o[k]||0)+q._m[k]}));return o};
async function act(key,action,p,o){if(busy||fight)return null;busy=key;paint();const r=await call(action,p,o);busy='';paint();return r}

/* ======================== 畫面 ======================== */
const it=(x,o='')=>`<button type="button" class="hn-it" style="${rcol(x.r)}" data-hn="item" data-id="${x.id}" aria-label="${esc(d.rules.rare[x.r]+' '+R.gearName(x)+' '+x.lv+' 級')}"${o}>${cv('g',reg(x))}<em>${x.lv}</em>${x.lock?'<i class="lk">鎖</i>':''}${better(x)?'<i>▲</i>':''}</button>`;
const better=x=>{const w=d.wear[x.slot];return x.id&&(!w||x.score>w.score)&&w!==x};
const pile=(k,v)=>`<span>${cv('c',k)}${v}</span>`;
function lootText(){const m=mins(),q=d.rate;return pile('gold',n(q.gold*m))+pile('xp',n(q.xp*m))+pile('box',Math.floor(d.carry[0]+q.gear*m)+' 件裝備')+(q.book?`<span>${cv('b','slam')}${Math.floor(d.carry[1]+q.book*m)} 本技能書</span>`:'')}
function html(){
  if(!d)return err?`<div class="av-msg"><span>${esc(err)}</span><button class="av-btn go" type="button" data-hn="retry">重新讀取</button></div>`:(window.G_LOAD?G_LOAD('正在走到野外'):'讀取中…');
  if(!d.on)return '<p class="av-lead">打怪目前沒有開放。</p>';
  const m=mins(),nx=d.next,tr=d.rules.trait[nx.trait],q=d.quick,z=R.zone(nx.st),bs=!!busy||!!fight;
  return `${env&&env.wd?`<div class="hn-world"><button type="button" class="w" data-world>進入遊戲世界<small>自己走、跳、閃，和好友組隊打首領</small></button><button type="button" data-hn="easy">普通玩法<small>在這一頁掛機收成、一鍵闖關</small></button></div>`:''}<div class="g-two"><div class="g-col">
<div class="hn-view" id="hnView"><canvas id="hnCv" role="img" aria-label="你的角色正在打怪"></canvas><div class="hn-top"><span id="hnZone">${esc(z.name)}</span><span id="hnMob"></span></div><div class="hn-bars" id="hnBars" hidden><div><p>你</p><i><u id="hnHp"></u></i></div><div><p id="hnFoe"></p><i><u id="hnMhp"></u></i></div></div></div><div class="hn-skip" id="hnSkip" hidden><button type="button" data-hn="speed">${speed} 倍</button><button type="button" data-hn="skip">跳過</button></div>
<section class="g-card"><div class="hn-go"><button class="av-btn go" type="button" data-hn="fight"${off(bs)}>${busy==='fight'?'走過去…':`闖第 ${nx.st} 關`}<small>${nx.boss?'Boss，首勝有大獎':esc(R.mobName(nx.st))}</small></button><button class="av-btn" type="button" data-hn="quick"${off(bs||!q.free&&(!q.pay||!q.left))}>加速 ${q.hours} 小時<small>${q.free?'免費 1 次':q.pay&&q.left?`${q.cost} 點，剩 ${q.left} 次`:'明天再來'}</small></button><label class="hn-auto"><input type="checkbox" id="hnAuto"${auto?' checked':''}>打贏就自動往下打，直到輸為止</label><label class="hn-auto"><input type="checkbox" id="hnSkipOn"${skipOn?' checked':''}>跳過戰鬥動畫，直接看結果</label></div>
${d.rec?vsHtml():''}<p class="note">${esc(tr[0])}怪：${esc(tr[1])}。輸了不會損失東西。</p></section>
<section class="g-card hn-loot"><div><h2>掛機寶物</h2><p id="hnTime">${m>=d.capMin?`滿 ${span(d.capMin)} 了，先收成才會繼續累積`:`已經掛機 ${span(m)}，最多累積 ${span(d.capMin)}`}</p><div class="hn-got" id="hnGot">${lootText()}</div></div><button class="av-btn go" type="button" data-hn="collect"${off(bs||m<1)}>${busy==='collect'?'收成中…':'收成'}</button><div class="hn-bar"><u id="hnFill" style="width:${m/d.capMin*100}%"></u></div></section>
<section class="g-card"><div class="hn-me"><b>戰力 ${n(d.stat.power)}</b><span>${d.job?esc(d.job.name)+' ':''}${d.lv} 級</span><span>經驗 ${n(d.xp)} / ${n(d.need)}</span><div class="hn-xp"><u style="width:${Math.min(100,d.xp/d.need*100)}%"></u></div></div>
<ul class="hn-st">${[['攻擊',n(d.stat.atk)],['生命',n(d.stat.hp)],['防禦',n(d.stat.def)],['暴擊率',d.stat.crit+'%'],['暴擊傷害',d.stat.cd+'%'],['吸血',d.stat.leech+'%'],...(d.stat.ev?[['閃避率',d.stat.ev+'%'],['技能傷害','+'+d.stat.skill+'%']]:[])].map(x=>`<li>${x[0]}<b>${x[1]}</b></li>`).join('')}</ul>
<p class="note" style="margin-top:8px">${d.pet?`寵物陪你打，攻擊和生命 +${d.pet}%。`:'養一隻寵物，攻擊和生命 +5%，長大後 +10%。'}${d.vip?`會員等級讓掛機金幣和經驗 +${d.vip}%。`:'會員等級越高，掛機金幣和經驗越多。'}</p></section>
</div><div class="g-col"><div class="hn-tabs" role="group" aria-label="打怪選單">${[['power','變強'],...(d.job?[['job','職業']]:[]),['gear','裝備'],['skill','技能'],['item','道具'],['day','每日'],['dex','圖鑑'],['rank','排行'],['rule','規則']].map(x=>`<button type="button" data-hn="tab" data-id="${x[0]}" aria-pressed="${tab===x[0]}">${x[1]}${x[0]==='job'&&jobNew()?'<sup>!</sup>':''}</button>`).join('')}</div>${({job:jobTab,power:powerTab,item:itemTab,gear:gearTab,skill:skillTab,day:dayTab,dex:dexTab,rank:rankTab,rule:ruleTab})[tab]()}</div></div>`;
}
/* 戰力對比：你的戰力和這一關的建議戰力 */
const vs=()=>{const r=d.stat.power/Math.max(1,d.rec);return r>=1.25?['穩贏','ok']:r>=.95?['有機會','mid']:r>=.7?['很危險','low']:['打不贏','no']};
const vsHtml=()=>{const v=vs(),w=Math.min(100,d.stat.power/d.rec*70);return `<div class="hn-vs ${v[1]}"><p><span>你的戰力 <b>${n(d.stat.power)}</b></span><span>建議 <b>${n(d.rec)}</b></span><em>${v[0]}</em></p><i><u style="width:${w}%"></u><s></s></i></div>`};
const slotName=k=>k===7&&d.job&&d.job.id?'副手':d.rules.slot[k];
const items=()=>A.bag?A.bag().filter(x=>/^use\./.test(x.id)&&x.qty>0):[];
/* 變強：把每個來源做到哪裡、下一步去哪，一次列清楚 */
function powerTab(){
  const w=d.wear.filter(Boolean),avg=w.length?w.reduce((a,x)=>a+x.r,0)/d.wear.length:0,sl=d.slotLv.reduce((a,x)=>a+x,0)/d.slotLv.length,top=d.upTop,sk=d.skills.filter(k=>k.lv).length,canUp=d.wear.some((x,k)=>d.gold>=d.cost[k][0]&&d.dust>=d.cost[k][1]&&d.slotLv[k]<d.upTop),swap=d.bag.some(better),learn=d.skills.some(k=>k.lv&&k.lv<d.skTop&&k.have>=k.need),us=items(),sets=setNow();
  const R0=d.rules.rare,row=(name,now,pct,tip,btn)=>`<li><div><b>${name}</b><span>${now}</span></div><i><u style="width:${Math.min(100,Math.round(pct*100))}%"></u></i><p>${tip}</p>${btn||''}</li>`,go=(t,id,txt)=>`<button class="av-btn${t?' go':''}" type="button" data-hn="tab" data-id="${id}">${txt}</button>`;
  return `<section class="g-card"><h2>戰力 ${n(d.stat.power)}</h2><p>戰力由攻擊、生命、防禦、暴擊和技能算出來。越高，能打的關卡越後面，掛機的金幣和裝備也越好。</p>${d.rec?vsHtml():''}
<ul class="hn-how">${d.job?row('職業',`${esc(d.job.name)}，能力點剩 ${d.job.free}`,d.job.tier/3,jobTip(),go(jobNew(),'job',canJob()?'去轉職':d.job.free?'去配點':'看職業')):''}${row('裝備',`${w.length} / ${d.wear.length} 件，平均${R0[Math.round(avg)]}`,avg/(R0.length-1),swap?'背包裡有更強的，換上就變強。':'稀有度越高、等級越高，數值越大。',swap?'<button class="av-btn go" type="button" data-hn="best">一鍵換上最強</button>':go(0,'gear','看裝備'))}
${row('強化',`平均 +${Math.floor(sl)}，上限 +${top}`,sl/top,'花金幣和鐵屑，每 +1 讓那個部位多 5%。換裝備不會消失。',go(canUp,'gear',canUp?'可以強化':'去強化'))}
${row('套裝',sets.length?sets.map(x=>x.name+' '+x.n+' 件').join('、'):'還沒有湊成',Math.min(1,Math.max(0,...sets.map(x=>x.n))/4),'史詩以上的裝備才有套裝。穿 2 件和 4 件同套，各多一個效果。',go(0,'rule','看套裝效果'))}
${row('技能',`學會 ${sk} / ${d.skills.length} 個`,sk/d.skills.length,'第 10 關以後掉技能書。重複的書拿來升級，每級效果 +12%。',go(learn,'skill',learn?'可以升級':'看技能'))}
${row('寵物',d.pet?`攻擊、生命 +${d.pet}%`:'還沒有寵物',d.pet/10,'有寵物 +5%，養大 +10%。每天餵食 5 天就會長大。','<button class="av-btn" type="button" data-goto="pet">看寵物</button>')}
${row('會員等級',`掛機收入 +${d.vip}%`,d.vip/25,'在店裡消費越多，會員等級越高，掛機的金幣和經驗越多。','<a class="av-btn" href="./shop.html">逛商城</a>')}</ul></section>
<section class="g-card hn-need"><h2>想快一點變強？</h2><p>${us.length?`你有 ${us.reduce((a,x)=>a+x.qty,0)} 個道具還沒用。`:'店裡消費就送裝備箱，補給站也有固定內容的禮包，看得到買到什麼。'}</p><div class="hn-act">${us.length?go(1,'item','去用道具'):''}<button class="av-btn${us.length?'':' go'}" type="button" data-goto="store">去補給站</button></div></section>`}
/* ---- 職業與能力點 ---- */
const canJob=()=>!!d.job&&d.job.next.length>0&&d.lv>=d.job.need,jobNew=()=>!!d.job&&(canJob()||d.job.free>0&&!draft.some(Boolean)),jb=id=>d.job.all.find(x=>x.id===id),jcv=(id,t,x='')=>cv('j',id+'.'+t,x);
const jobTip=()=>canJob()?`等級到了，可以${['一','二','三'][d.job.tier]}轉。`:d.job.need?`${d.job.need} 級可以${['一','二','三'][d.job.tier]}轉，還差 ${d.job.need-d.lv} 級。`:'已經三轉，繼續升級可以拿能力點。';
let draft=[0,0,0,0,0,0];
function jobTab(){
  const J=d.job,me=J.path.length?jb(J.id):null,left=J.free-draft.reduce((a,b)=>a+b,0),T=['','一轉','二轉','三轉'],bs=!!busy||!!fight,us=id=>(items().find(x=>x.id===id)||{}).qty||0,line=id=>{const l=[];let j=jb(id);while(j){l.unshift(j);j=jb(j.up)}return l};
  const card=(j,btn)=>`<li>${jcv(j.id,j.t)}<div><b>${j.name}</b><p>${j.desc}</p><small>${j.pct.join('、')}</small><small>專用武器：${R.weapons(j.id).join('、')}</small><small>職業技能「${j.skill.name}」：${j.skill.desc}。冷卻 ${j.skill.cd} 回合。</small></div>${btn}</li>`;
  return `<section class="g-card hn-job"><div class="hn-now">${me?jcv(me.id,me.t):'<span class="hn-it no">無</span>'}<div><h2>${esc(J.name)}</h2><p>${me?me.desc+'。':'還沒有職業。'}${jobTip()}</p></div></div>
<ol class="hn-path">${[0,1,2,3].map(t=>{const j=t?J.path[t-1]&&jb(J.path[t-1]):0;return `<li class="${t<=J.tier?'on':d.lv>=J.lvs[t]&&t===J.tier+1?'can':''}"><b>${t?j?j.name:T[t]:'初心者'}</b><small>${t?J.lvs[t]+' 級':'開始'}</small></li>`}).join('')}</ol>
${J.next.length?`<h3>${T[J.tier+1]}選一個${J.tier?'，可以先看好路線':'職業'}</h3><ul class="hn-jobs">${J.next.map(id=>{const j=jb(id);return card(j,`<button class="av-btn${canJob()?' go':''}" type="button" data-hn="job" data-id="${id}"${off(!canJob()||bs)}>${canJob()?'轉職':J.need+' 級開放'}</button>`)}).join('')}</ul>`:''}</section>
<section class="g-card"><h2>能力點　剩 ${left} 點</h2><p>每升 1 級拿 ${J.per} 點，每次轉職再多送。不知道怎麼配，就按「推薦配點」。</p><ul class="hn-ap">${J.attr.map((a,i)=>`<li><div><b>${a.name}　${J.pts[i]}${draft[i]?`<em> +${draft[i]}</em>`:''}</b><small>每 1 點：${a.desc}</small></div><div><button type="button" data-hn="apm" data-id="${i}" aria-label="${a.name}減 1 點"${off(!draft[i])}>−</button><button type="button" data-hn="apa" data-id="${i}" aria-label="${a.name}加 1 點"${off(left<1)}>＋</button><button type="button" data-hn="ap10" data-id="${i}" aria-label="${a.name}加 10 點"${off(left<1)}>+10</button></div></li>`).join('')}</ul>
<div class="hn-act"><button class="av-btn${draft.some(Boolean)?' go':''}" type="button" data-hn="apok"${off(!draft.some(Boolean)||bs)}>確定加點</button><button class="av-btn${J.free&&!draft.some(Boolean)?' go':''}" type="button" data-hn="applan"${off(!J.free||bs)}>推薦配點</button><button class="av-btn" type="button" data-hn="reset"${off(bs||!J.pts.some(Boolean))}>重置能力點<small>${J.freeReset?'這個月免費 1 次':`卷軸 ${us('use.reset')} 張`}</small></button></div>
<label class="hn-auto"><input type="checkbox" id="hnApAuto"${J.auto?' checked':''}>升級時自動照推薦配點</label></section>
<section class="g-card"><h2>全部職業</h2><p class="note">5 條路線、25 個職業。每一轉的加成會累加，之前的職業技能也會留著。職業技能不佔技能欄，會自動施放，現在是 ${J.skLv} 級，每 12 級升 1 級。</p>${J.all.filter(x=>x.t===1).map(a=>`<details class="hn-tree"><summary>${jcv(a.id,1)}<b>${a.name}路線</b><small>${a.desc}</small></summary><ul class="hn-jobs">${J.all.filter(x=>x.t>1&&line(x.id)[0].id===a.id||x.id===a.id).sort((x,y)=>line(x.id).map(z=>z.id).join().localeCompare(line(y.id).map(z=>z.id).join())).map(x=>card(x,`<small class="tg">${T[x.t]}${J.path.includes(x.id)?'<br>已轉':''}</small>`)).join('')}</ul></details>`).join('')}
${J.id?`<div class="hn-act"><button class="av-btn" type="button" data-hn="rejob"${off(bs)}>重新選職業<small>${J.freeJob?'第 1 次免費':`轉職卷軸 ${us('use.rejob')} 張`}</small></button></div>`:''}</section>`}
async function doJob(id){
  const j=jb(id);if(!j||busy||fight)return;A.snd('open');
  const show=window.PX_SHOW?PX_SHOW.open({kind:'gift',title:'轉職中',icon:R.job(id,j.t),min:900,lines:['長老正在幫你舉行儀式…','力量湧上來了…']}):null,p0=d.stat.power,r=await act('job','job',{id});
  if(!r){if(show)show.fail();return}draft=[0,0,0,0,0,0];
  if(show)await show.ok({title:'你成為'+j.name+'了！',text:`學會「${j.skill.name}」，得到 ${r.huntDone.job.points} 點能力點。戰力 ${n(p0)} → ${n(d.stat.power)}。`,icon:R.job(id,j.t)});else A.say('你成為'+j.name+'了！');
  A.snd('win');paint();jobTop()}
const jobTop=()=>{const e=root.querySelector('.hn-tabs');if(e)e.scrollIntoView({block:'start'})};
async function apSend(add,msg){const s=add.reduce((a,b)=>a+b,0);if(!s||busy||fight)return;const p0=d.stat.power;d.job.pts=d.job.pts.map((x,i)=>x+add[i]);d.job.free-=s;draft=[0,0,0,0,0,0];A.snd('perfect');paint();const r=await call('stat',{add});if(r){paint();A.say(`${msg||'加點完成'}，戰力 ${n(p0)} → ${n(d.stat.power)}`)}}
async function redo(kind){
  const J=d.job,job=kind==='rejob',id=job?'use.rejob':'use.reset',nm=job?'轉職卷軸':'能力重置卷軸',free=job?J.freeJob:J.freeReset,have=(items().find(x=>x.id===id)||{}).qty||0;
  if(!free&&!have)return void dlg(`<h2>需要${nm}</h2><p>${job?'第 1 次免費已經用過了。':'這個月的免費次數用過了，下個月會再有 1 次。'}補給站的「換職業包」有這張卷軸，內容固定。</p><div class="hn-act"><button class="av-btn go" type="button" data-hnclose data-goto="store">去補給站</button><button class="av-btn" type="button" data-hnclose>先不要</button></div>`,nm);
  dlg(`<h2>${job?'重新選職業':'重置能力點'}</h2><p>${job?'會回到初心者，等級、裝備和技能書都不變。職業技能會消失，能力點全部拿回來重配。等級夠的話，可以馬上一路轉上去。':'配過的能力點會全部拿回來，可以重新配。'}</p><p><b>${free?'這次免費。':`會用掉 1 張${nm}，你有 ${have} 張。`}</b></p><div class="hn-act"><button class="av-btn go" type="button" data-hn="${kind}-go">確定</button><button class="av-btn" type="button" data-hnclose>先不要</button></div>`,'確認')}
function setNow(){const c={};d.wear.forEach(x=>{if(x&&x.set>=0)c[x.set]=(c[x.set]||0)+1});return Object.keys(c).map(k=>({k:+k,n:c[k],name:(d.rules.set||[])[k]?d.rules.set[k][0]:''})).filter(x=>x.name).sort((a,b)=>b.n-a.n)}
/* 道具 */
function itemTab(){const l=items();return `<section class="g-card"><h2>道具</h2>${l.length?`<ul class="hn-use">${l.map(x=>`<li><canvas data-us="${esc(x.icon)}" aria-hidden="true"></canvas><div><b>${esc(x.name)}　${x.qty} 個</b><small>${esc(x.desc)}</small></div><button class="av-btn go" type="button" data-hn="item-use" data-id="${esc(x.id)}"${off(!!busy||!!fight)}>${x.qty>1&&!/^use\.(g\d|book3|re)/.test(x.id)?'全部使用':'使用'}</button></li>`).join('')}</ul>`:'<p>還沒有道具。店裡消費、來店打卡、門市活動和禮包都會拿到。</p>'}<div class="hn-act"><button class="av-btn" type="button" data-goto="store">去補給站拿</button></div></section>`}
function pickUse(id){
  if(id==='use.reset'||id==='use.rejob'){if(!d.job)return A.say('職業還沒開放。',1);tab='job';paint();jobTop();if(id==='use.reset'?d.job.pts.some(Boolean):d.job.id)redo(id==='use.reset'?'reset':'rejob');else A.say(id==='use.reset'?'還沒有配過能力點，先不用重置。':'你還沒有轉職，先選一個職業。');return}
  const x=items().find(y=>y.id===id);if(!x)return;
  if(/^use\.g\d/.test(id))return void dlg(`<h2>${esc(x.name)}</h2><p>選一個部位，一定開出這個稀有度。▼ 是目前最弱的部位。</p><ul class="hn-pick">${d.wear.map((w,k)=>{const low=d.wear.every(y=>(w?w.score:0)<=(y?y.score:0));return `<li><button type="button" data-hn="use-go" data-id="${id}" data-s="${k}">${w?`<span class="hn-it" style="${rcol(w.r)}">${cv('g',reg(w))}</span>`:'<span class="hn-it no">空</span>'}<b>${d.rules.slot[k]}${low?' ▼':''}</b><small>${w?d.rules.rare[w.r]+' '+w.lv+' 級':'沒有裝備'}</small></button></li>`}).join('')}</ul><button class="av-btn" type="button" data-hnclose>先不要</button>`,x.name);
  if(id==='use.book3')return void dlg(`<h2>自選技能書</h2><p>選 1 本。沒學過會直接學會，學過的拿來升級。</p><ul class="hn-pick">${d.skills.slice().sort((a,b)=>b.r-a.r).map(k=>`<li><button type="button" data-hn="use-go" data-id="${id}" data-k="${k.id}" title="${esc(k.desc)}"><span class="hn-it" style="${rcol(k.r+1)}">${cv('b',k.id)}</span><b>${k.name}</b><small>${k.lv?k.lv+' 級':'沒學過'}</small></button></li>`).join('')}</ul><button class="av-btn" type="button" data-hnclose>先不要</button>`,'自選技能書');
  useGo(id,{});
}
async function useGo(id,p){
  const x=items().find(y=>y.id===id);if(!x)return A.say('這個道具已經用完了。',1);if(busy||fight)return A.say('等這一場打完就能用。',1);const all=!/^use\.(g\d|book3)$/.test(id)?Math.min(50,x.qty):1,own=!raw;/* 本機引擎自己會扣數量。這裡先扣，引擎會以為是 0 個 */if(own)x.qty-=all;shut();A.snd('chest');
  const show=window.PX_SHOW?PX_SHOW.open({kind:'gift',title:'打開'+x.name,icon:A.pic(x.icon),min:200,pace:300,lines:['打開中…']}):null,r=await act('use','use',{id,n:all,...p});
  if(!r||!r.huntDone){if(own)x.qty+=all;if(show)show.fail();A.refresh();return paint()}
  const q=r.huntDone;if(show)await show.ok({title:q.items[0]?d.rules.rare[q.items[0].r]+'：'+R.gearName(q.items[0]):q.books[0]?'拿到 '+q.books.reduce((a,b)=>a+b.n,0)+' 本技能書':q.fuel?'挖礦體力 +'+q.fuel:q.dust?'鐵屑 +'+n(q.dust):q.gold?'金幣 +'+n(q.gold):q.xp?'經驗 +'+n(q.xp):({cap:'逆轉幣膠囊 +'+all,cards:'補充包券 +'+(q.tk||3*all),fert:'肥料 +'+(q.fert||5*all),seed:'黃金種子 +'+all,month:'月卡 +'+30*all+' 天'})[id.slice(4)]||'用好了',text:(q.items[0]?'已經放進打怪背包。':({cap:'到「逆轉幣對戰」開膠囊。',cards:'到「卡牌館」開包。',fert:'到「農場」使用。',seed:'到「農場」種下去。',month:'每天到「每日中心」領獎。'})[id.slice(4)]||'')+(all>1?all+' 個一起用掉了。':''),icon:q.items[0]?R.gear(q.items[0]):q.books[0]?R.book(q.books[0].id):A.pic(x.icon)});
  A.refresh();paint();A.repaint&&A.repaint();if(q.items[0]&&better(q.items[0]))itemDlg(q.items[0].id);
}
const wealth=()=>`<div class="hn-got">${pile('gold',n(d.gold)+' 金幣')}${pile('dust',n(d.dust)+' 鐵屑')}</div>`;
function gearTab(){
  const up=d.bag.some(better),low=d.bag.filter(x=>x.r<=sel&&!x.lock&&!better(x)).length;
  return `<section class="g-card"><h2>身上的裝備</h2>${d.job?`<p class="note">${d.job.id?`${esc(d.job.name)}專用。武器只會是${R.weapons(d.job.id).join('、')}。轉職後，身上和背包的裝備會一起變成新職業用的，數值不變。`:'還沒有職業，先用新手裝備。10 級轉職後，全部會變成那個職業專用的。'}</p>`:''}${wealth()}<ul class="hn-wear">${d.wear.map((w,k)=>{const c=d.cost[k],top=d.slotLv[k]>=d.upTop,can=d.gold>=c[0]&&d.dust>=c[1]&&!top;return `<li>${w?it(w):`<div class="hn-it no">空</div>`}<div><b>${w?esc(R.gearName(w)):slotName(k)}</b><small>強化 +${d.slotLv[k]}</small><small>${top?'':`${n(c[0])} 金、${n(c[1])} 屑`}</small></div><button class="av-btn${can?' go':''}" type="button" data-hn="up" data-id="${k}"${off(!!fight||!can)}>${top?'先升級角色':'強化'}</button></li>`}).join('')}</ul><p class="note">強化跟著部位走，換裝備不會消失。一定成功，不會失敗或爆裝。</p></section>
<section class="g-card"><h2>打怪背包 ${d.bag.length} / ${d.bagMax}</h2><div class="hn-act" style="margin-top:4px"><button class="av-btn${up?' go':''}" type="button" data-hn="best"${off(!up||!!busy||!!fight)}>一鍵換上最強</button><button class="av-btn" type="button" data-hn="sweep"${off(!low||!!busy||!!fight)}>分解 ${low} 件${d.rules.rare[sel]}${sel?'以下':''}</button><button class="av-btn" type="button" data-hn="lvl" aria-label="改變要分解的稀有度">改選${d.rules.rare[(sel+1)%4]}</button></div>${d.bag.length?`<div class="hn-bag">${d.bag.map(x=>it(x)).join('')}</div>`:'<p class="av-lead" style="margin-top:10px!important">收成或打 Boss 就會掉裝備。</p>'}<p class="note" style="margin-top:10px">▲ 比身上的強。右下角是裝備等級。滿了會自動分解最弱的，上鎖的不會。</p></section>`}
function skillTab(){
  const by=id=>d.skills.find(k=>k.id===id);
  return `${d.job&&d.job.path.length?`<section class="g-card"><h2>職業技能　${d.job.skLv} 級</h2><p class="note">自動施放，不佔下面的欄位。角色每 12 級升 1 級。</p><ul class="hn-sk">${d.job.path.map(id=>{const j=jb(id);return `<li>${jcv(id,j.t)}<div><b>${j.skill.name}</b><small>${j.skill.desc}。冷卻 ${j.skill.cd} 回合</small></div><div><small>${j.name}</small></div></li>`}).join('')}</ul></section>`:''}<section class="g-card"><h2>出招順序</h2><p class="note">左邊的先放。放招要等冷卻，沒招可放時用普通攻擊。</p><div class="hn-eq">${[0,1,2,3,4].map(i=>{const k=d.eq[i]&&by(d.eq[i]);return i>=d.slots?`<div><span class="hn-it no">${d.slotLvs[i]} 級<br>開放</span></div>`:k?`<div><button type="button" class="hn-it" style="${rcol(k.r+1)}" data-hn="unuse" data-id="${k.id}" aria-label="拿下${k.name}">${cv('b',k.id)}<em>${k.lv}</em></button>${k.name}</div>`:'<div><span class="hn-it no">空</span></div>'}).join('')}</div><p class="note">點一下可以拿下來。</p></section>
<section class="g-card"><h2>技能書 ${d.skills.filter(k=>k.lv).length} / ${d.skills.length}</h2><p class="note">打到第 10 關以後，掛機和 Boss 都會掉技能書。沒學過的直接學會，重複的用來升級，每級效果 +12%。心法裝不裝都有效，每級效果固定增加。</p><ul class="hn-sk">${d.skills.slice().sort((a,b)=>(b.lv>0)-(a.lv>0)||b.r-a.r).map(k=>{const top=k.lv>=d.skTop,on=d.eq.includes(k.id);return `<li class="${k.lv?'':'no'}" style="${rcol(k.r+1)}">${cv('b',k.id)}<div><b>${k.name}${k.lv?`　${k.lv} 級`:''}</b><small>${esc(k.desc)}${k.cd?`。冷卻 ${k.cd} 回合`:k.passive?'，每級都加':''}</small><small>${k.lv?top?'已經滿級':`技能書 ${k.have} / ${k.need}`:'還沒打到'}</small></div><div>${k.lv?`${top?'':`<button class="av-btn${k.have>=k.need?' go':''}" type="button" data-hn="learn" data-id="${k.id}"${off(k.have<k.need||!!fight)}>升級</button>`}${k.passive?'':on?'<small>使用中</small>':`<button class="av-btn" type="button" data-hn="use" data-id="${k.id}"${off(!!fight)}>裝上</button>`}`:''}</div></li>`}).join('')}</ul></section>`}
function dayTab(){const D=d.daily,T=['收成掛機寶物 1 次','闖關 3 次，輸贏都算','強化裝備 1 次'],ok=D.now.every((x,i)=>x>=D.need[i]);
  return `<section class="g-card"><h2>每日三件事</h2><ul class="hn-day">${T.map((x,i)=>`<li class="${D.now[i]>=D.need[i]?'ok':''}"><span>${x}</span><b>${Math.min(D.now[i],D.need[i])} / ${D.need[i]}</b></li>`).join('')}</ul><p>獎勵：1 小時的掛機收入、3 件精良以上的裝備、2 本技能書。</p><div class="hn-act"><button class="av-btn go" type="button" data-hn="daily"${off(!ok||D.got||!!busy||!!fight)}>${D.got?'今天領過了':ok?'領取獎勵':'還沒完成'}</button></div></section>
<section class="g-card"><h2>抽獎券碎片</h2><p>${d.shard.per?`每隻 Boss 第一次打贏，送抽獎券碎片 ${d.shard.per} 個。這個月拿了 ${d.shard.got} / ${d.shard.cap} 個。`:'目前 Boss 沒有送抽獎券碎片。'}</p><p class="note">碎片放在村裡的背包，滿 10 個可以合成 1 張抽獎券。每月有上限，全店送完也會提早結束。</p></section>`}
function rankTab(){if(!rank){getRank();return '<section class="g-card"><p role="status">正在讀取排行…</p></section>'}
  return `<section class="g-card"><h2>最高關卡</h2><p class="note">${rank.me?`你是第 ${rank.me} 名，共 ${rank.total} 人。`:'打贏第 1 關就會上榜。'}大約 5 分鐘更新一次。</p>${rank.list.length?`<table class="hn-rk"><thead><tr><th>名次</th><th>玩家</th><th>關卡</th><th>戰力</th></tr></thead><tbody>${rank.list.map((x,i)=>`<tr class="${x.me?'me':''}"><td>${i+1}</td><td>${esc(x.name)}</td><td>${n(x.st)}</td><td>${n(x.power)}</td></tr>`).join('')}</tbody></table>`:'<p>還沒有人上榜。</p>'}</section>`}
async function getRank(){if(getRank.on)return;getRank.on=true;try{rank=await WANYE_RPC.write('getHuntRankV281266',[A.token(),A.device()],40000)}catch(e){rank={me:0,total:0,list:[]};A.dead(e.message||'')||A.say('排行沒有讀到，請再點一次。',1);setTimeout(()=>rank=null,50)}getRank.on=false;if(tab==='rank')paint()}
/* v28.12.98 怪物圖鑑：每一區 10 關，數值和後端 hnMob 同一條算式 */
let dz=-1;const mobAt=st=>{const t=Math.floor(R.rng(st*7919+13)()*7),k=st<4?0:t,T=[[1,1,1],[1,1,2.4],[1,.95,1],[1.28,.85,1],[1,.95,1],[.9,1.35,1],[1,.95,1]][k],boss=st%10===0,g=Math.pow(1.085,st-1)*(1+st/400),e=Math.min(1,.55+st*.03);return{st,boss,trait:k,atk:13*g*T[0]*(boss?1.2:1)*e,hp:78*g*T[1]*(boss?2.4:1)*e,def:5*g*T[2]}};
function dexTab(){const top=Math.floor(d.st/10),z=dz<0?top:Math.min(dz,top),l=Array.from({length:10},(_,i)=>mobAt(z*10+i+1)),done=l.filter(m=>m.st<=d.st).length;return `<section class="g-card"><h2>${esc(R.zone(z*10+1).name)}　${done} / 10</h2><div class="hn-act" style="margin-top:4px"><button class="av-btn" type="button" data-hn="dex" data-id="${z-1}"${off(z<1)}>上一區</button><button class="av-btn" type="button" data-hn="dex" data-id="${z+1}"${off(z>=top)}>${z>=top?'打過 Boss 開放':'下一區'}</button></div><ul class="hn-dex">${l.map(m=>{const ok=m.st<=d.st+1;return `<li class="${m.boss?'boss':''}${m.st<=d.st?' ok':ok?'':' no'}"><canvas data-h="m" data-v="${m.st}" aria-hidden="true"></canvas><div><b>${ok?esc(R.mobName(m.st,m.boss)):'還沒遇到'}</b><small>第 ${m.st} 關，${esc(d.rules.trait[m.trait][0])}</small>${ok?`<small>生命 ${n(m.hp)}　攻擊 ${n(m.atk)}　防禦 ${n(m.def)}</small><small>${esc(d.rules.trait[m.trait][1])}</small>`:''}</div></li>`}).join('')}</ul><p class="note">每一隻都會掉金幣、經驗和裝備，第 10 關以後還有技能書。Boss 首勝另外送寶箱和抽獎券碎片。</p></section>`}
function ruleTab(){const r=d.rules;return `<section class="g-card"><h2>規則和機率</h2><ul class="pl-odds">${r.rare.map((x,i)=>`<li style="color:${['#51608a','#1c6b45','#2457c5','#7432b8','#8a5200','#b02439'][i]}">${x}裝備<b>${r.rate[i]}%</b></li>`).join('')}</ul><p style="margin-top:10px">再 ${d.pity[0]} 件內一定有史詩以上，再 ${d.pity[1]} 件內一定有傳說以上。</p><h3>技能書</h3><ul class="pl-odds">${['普通','稀有','史詩','傳說'].map((x,i)=>`<li>${x}<b>${r.book[i]}%</b></li>`).join('')}</ul><p style="margin-top:10px">再 ${d.pity[2]} 本內一定有傳說。</p>${r.set?`<h3>套裝</h3><p class="note">史詩以上的裝備各屬一套，看裝備內容就知道是哪一套。</p><table class="hn-rk"><thead><tr><th>套裝</th><th>2 件</th><th>4 件</th></tr></thead><tbody>${r.set.map(x=>`<tr><td>${x[0]}</td><td style="text-align:left">${x[1]}</td><td style="text-align:left">再${x[2]}</td></tr>`).join('')}</tbody></table>`:''}
<h3>怎麼玩</h3><ul style="padding-left:20px;line-height:1.8"><li>關掉網頁也會繼續掛機，最多累積 ${span(d.capMin)}。</li><li>打到越後面，掛機的金幣、經驗和裝備等級越高。</li><li>每 10 關一隻 Boss，每 4 回合會放重擊。40 回合內沒打倒就算輸。</li><li>稀有以上的裝備有詞條，可以用鐵屑重洗。</li></ul><h3>花點數</h3><p>${d.quick.pay?`只有「加速」可以用會員點數，每次 ${d.quick.cost} 點，每天最多 ${d.quick.max} 次。不花點數也能玩到所有內容。`:'目前打怪不能花點數。'}裝備、金幣和技能書不能換成點數或現金。</p></section>`}
function paint(){
  if(!root||root.hidden)return;const ae=document.activeElement,fk=ae&&root.contains(ae)&&ae.dataset.hn?[ae.dataset.hn,ae.dataset.id]:null,old=$('hnCv');
  root.innerHTML=`<div class="hn">${html()}</div>`;pics(root);
  if(old&&$('hnCv')){old.setAttribute('role','img');$('hnCv').replaceWith(old)}
  if(fk){const e=root.querySelector(`[data-hn="${fk[0]}"]${fk[1]?`[data-id="${fk[1]}"]`:''}`);if(e)e.focus({preventScroll:true})}
  stage()
}

/* ======================== 場景動畫 ======================== */
const S=2,H=118;let W=0,ctx=null,ax={x:0,t:0,kill:0,mob:null,phase:'walk',hit:0,mx:0,pops:[],fx:[],shake:0,hero:0,flash:0,q:[],shots:[],sw:null};
function stage(){
  const v=$('hnView'),c=$('hnCv');if(!v||!c)return;const w=v.clientWidth,h=v.clientHeight,dpr=Math.min(3,window.devicePixelRatio||1),k=Math.round(w*dpr);
  if(c.width!==k||c.dataset.h!==String(h)){c.width=k;c.height=Math.round(h*dpr);c.dataset.h=h;c.style.width=w+'px';c.style.height=h+'px'}
  W=w/S;ctx=c.getContext('2d');ctx.setTransform(S*dpr,0,0,S*dpr,0,0);ctx.imageSmoothingEnabled=true;const lb=$('hnBars'),sk=$('hnSkip');if(lb)lb.hidden=!fight;if(sk)sk.hidden=!fight||!fight.now;label();draw()}
const label=()=>{const e=$('hnMob');if(!e||!d)return;const f=fight&&fight.now;e.textContent=f?`第 ${f.st} 關${f.boss?' Boss':''}`:`${R.mobName(ax.seed||1)}`;const z=$('hnZone');if(z)z.textContent=R.zone(f?f.st:Math.max(1,d.st)).name;const o=$('hnFoe');if(o&&f)o.textContent=R.mobName(f.st,f.boss)};
const spawn=()=>{ax.seed=R.far(Math.max(1,d.st))+ax.kill%37;ax.mob=R.mob(ax.seed);ax.mx=W+30;ax.phase='walk';ax.hit=0;ax.need=2+ax.kill%2;label()};
const pop=(t,x,y,c,big)=>{ax.pops.push({t,x,y,c,big,a:0});if(ax.pops.length>12)ax.pops.shift()};
const COL={slam:'#ff9a4d',combo:'#8fd0ff',fire:'#ff6a3d',ice:'#8fe6ff',drain:'#ff6f9c',pierce:'#ffd04a',bolt:'#fff27a',finish:'#c88bff',meteor:'#ff8b3d',burn:'#ff8b3d',heal:'#7fe39a',guard:'#9cc4ff',roar:'#ff5a5a',hit:'#ffffff'};
/* 職業技能用哪一種特效 */
const FX={'J.sword':'slam','J.knight':'pierce','J.dragoon':'bolt','J.warlord':'finish','J.mage':'magic','J.element':'fire','J.archmage':'meteor','J.bishop':'holy','J.archer':'arrow','J.hunter':'arrow','J.sniper':'arrow','J.ranger':'arrow','J.windwalk':'arrow','J.thief':'finish','J.assassin':'poison','J.shadowlord':'finish','J.rogue':'drain','J.nightking':'finish','J.merchant':'gold','J.smith':'slam','J.machinist':'fire','J.alchemist':'poison','J.creator':'holy'};Object.assign(COL,{magic:'#a98bff',holy:'#fff0a8',arrow:'#c8f0a0',poison:'#8ee060',gold:'#ffd04a'});
const TX=()=>Math.min(W-34,W*.7),HX=()=>Math.max(30,W*.26);
/* 出招：先做動作，打中的那一刻才跳數字。多段攻擊接著上一下，不用從頭再來 */
const sty=()=>N.style(d.job&&d.job.id,d.wear[0]?R.gk(d.wear[0]).kind:0),later=(n,f)=>ax.q.push({t:ax.t+n,f}),now=()=>ax.t+(still?0:Math.min(.99,(performance.now()-(ax.at||0))/85));
function attack(skill,rate,hit){const s=sty(),fast=!!ax.sw&&!ax.sw.raise&&ax.t-ax.sw.t<4,n=N.start(ax,s,{T:ax.t,hx:HX(),fy:H-10,tx:TX(),skill,rate,fast});if(!still)smooth();const q=N.snd(s);if(q!=='clash'&&fight)A.snd(q,.5);later(n,hit);return n}
/* 動作進行中用螢幕的更新率畫，平常維持省電的速度 */
let raf=0;function smooth(){if(raf)return;const go=()=>{raf=0;if(!shown||document.hidden||!root||root.hidden||!d||!ctx||!N.live(ax))return;draw();raf=requestAnimationFrame(go)};raf=requestAnimationFrame(go)}
function idleTick(){
  if(!ax.mob)spawn();const tx=TX();
  if(ax.phase==='walk'){ax.x+=2;ax.mx-=6;if(ax.mx<=tx){ax.mx=tx;ax.phase='hit';ax.wait=2}}
  else if(ax.phase==='hit'){if(--ax.wait<=0){ax.wait=9;attack(ax.kill%4===3&&!ax.hit&&d.job&&d.job.id?'J.'+d.job.id:'',1,()=>{if(ax.phase!=='hit')return;ax.flash=2;ax.hit++;const crit=(ax.kill*7+ax.hit)%6===0;pop(n(d.stat.atk*(crit?d.stat.cd/100:1)*(.9+.2*((ax.kill*13+ax.hit*5)%10)/10)),tx,H-62,crit?'#ffd04a':'#fff',crit);ax.fx.push({k:'blow',c:sty().c,x:tx,y:H-40,a:0});if(ax.hit>=ax.need){ax.phase='die';ax.wait=5;ax.fx.push({k:'coins',x:tx,y:H-40,a:0})}})}}
  else if(--ax.wait<=0){ax.kill++;spawn()}
}
function step(){ax.t++;ax.at=performance.now();if(ax.q.length){const l=ax.q.filter(x=>x.t<=ax.t);ax.q=ax.q.filter(x=>x.t>ax.t);l.forEach(x=>x.f())}if(ax.flash)ax.flash--;if(ax.shake)ax.shake--;if(ax.hurt)ax.hurt--;ax.pops.forEach(p=>p.a++);ax.pops=ax.pops.filter(p=>p.a<11);ax.fx.forEach(p=>p.a++);ax.fx=ax.fx.filter(p=>p.a<7)}
function draw(){
  if(!ctx||!d||!W)return;const g=ctx,f=fight&&fight.now,st=f?f.st:Math.max(1,d.st),bg=R.scene(st,W,H),bw=bg.width/(bg.k||1),bh=bg.height/(bg.k||1),sx=Math.floor(ax.x)%bw,q=ax.shake?(ax.shake%2?2:-2):0;
  g.clearRect(0,0,W,H);g.save();g.translate(q,0);g.drawImage(bg,-sx,0,bw,bh);if(sx+W>bw)g.drawImage(bg,bw-sx,0,bw,bh);
  const hero=A.hero(ax.t%14<7?0:1),w=d.wear[0],hx=HX(),fy=H-10,T=now(),jid=d.job&&d.job.id,sh=(x,a)=>{g.fillStyle='rgba(20,28,60,.24)';g.fillRect(Math.round(x-a),fy-2,a*2,3);g.fillRect(Math.round(x-a+3),fy-3,a*2-6,5)};
  const mob=f?R.mob(f.st,f.boss):ax.mob,mx=f?fight.mx:ax.mx;
  if(mob&&!(f&&fight.dead>5)&&!(!f&&ax.phase==='die'&&ax.wait<2)){const dead=f?fight.dead:ax.phase==='die'?6-ax.wait:0,k=f&&f.boss?1.35:1,sq=ax.t%10<5?0:1,mz=mob.k||1,mw=mob.width/mz*k,mh=mob.height/mz*k*(1-dead*.13);sh(mx,18*k);g.save();if(dead)g.globalAlpha=Math.max(0,1-dead*.17);if(ax.flash&&!dead)g.filter='brightness(1.9)';g.drawImage(mob,Math.round(mx-mw/2+(f&&fight.mlunge?-fight.mlunge*3:0)+(ax.flash?2:0)),Math.round(fy-mh+2+sq),Math.round(mw),Math.round(mh-sq));g.restore()}
  if(hero)N.hero(ax,sty(),{g,T,hx,fy,tx:TX(),hero,wear:w?R.held(w):jid?R.job(jid,d.job.t||1):null,rare:w?w.r:0,walk:f?fight.go:ax.phase==='walk',hurt:ax.hurt});N.shots(ax,g,T);
  if(f&&f.sh){g.strokeStyle='rgba(156,196,255,.9)';g.lineWidth=2;g.beginPath();g.ellipse(hx,fy-24,24,29,0,0,7);g.stroke()}
  ax.fx.forEach(p=>{const a=p.a,x=p.x,y=p.y,c=COL[p.k]||'#fff',P=(X,Y,s,cc)=>{g.fillStyle=cc||c;g.fillRect(Math.round(x+X),Math.round(y+Y),s,s)};
    if(p.k==='coins')for(let i=0;i<6;i++)g.drawImage(R.coin(i%3?'gold':'xp'),Math.round(x-6+(i-2.5)*a*3),Math.round(y-Math.sin(Math.min(1,a/6)*3.1)*24+a*3),10,10);
    else if(p.k==='bolt'){g.fillStyle=a%2?'#fff':c;let X=x;for(let i=0;i<9;i++){g.fillRect(Math.round(X),i*8,4,9);X+=(i*7%3-1)*5}}
    else if(p.k==='arrow'||p.k==='blow')for(let i=0;i<8;i++){const t=i*.785+.3,s=5+a*4,z=p.c||c;for(let q=0;q<3;q++)P(Math.cos(t)*(s-q*3),Math.sin(t)*(s-q*3),a<4?3:2,q?z:'#fff')}
    else if(p.k==='magic'||p.k==='holy')for(let i=0;i<10;i++){const t=i*.628+a*.5,s=24-a*3;P(Math.cos(t)*s,Math.sin(t)*s,a<4?5:3,i%2?'#fff':c)}
    else if(p.k==='poison'||p.k==='gold')for(let i=0;i<9;i++)P((i-4)*5+Math.sin(i*2+a)*4,10-a*5-(i%3)*7,5-(a>>2),i%3?c:'#fff')
    else if(p.k==='meteor')for(let i=0;i<3;i++){P(-40+a*7+i*13,-60+a*10-i*8,8,'#ffd04a');P(-44+a*7+i*13,-66+a*10-i*8,6)}
    else if(p.k==='fire'||p.k==='burn')for(let i=0;i<9;i++)P(Math.sin(i*2.4)*14,14-a*5-(i%4)*5,5-(a>>1),i%2?'#ffd04a':c);
    else if(p.k==='ice')for(let i=0;i<8;i++){const t=i*.785;P(Math.cos(t)*a*4,Math.sin(t)*a*4,4,i%2?'#fff':c)}
    else if(p.k==='heal'||p.k==='guard'||p.k==='roar')for(let i=0;i<7;i++)P((i-3)*7,12-a*6-(i*5%9),4);
    else{for(let i=0;i<14;i++){const t=-2.2+i*.16;P(Math.cos(t+a*.25)*20-4,Math.sin(t+a*.25)*20,a<4?4:2,i%3?c:'#fff')}}});
  g.textAlign='center';g.lineJoin='round';ax.pops.forEach(p=>{const s=p.big?12:8.5;g.font=`400 ${s}px "PN Pixel","PN Pixel Full","Noto Sans TC",sans-serif`;g.globalAlpha=p.a>8?.5:1;g.lineWidth=2.6;g.strokeStyle='#101b38';const X=Math.max(16,Math.min(W-16,p.x)),y=Math.max(f?(p.big?56:52):18,p.y-Math.min(14,p.a*2.6));g.strokeText(p.t,X,y);g.fillStyle=p.c;g.fillText(p.t,X,y);g.globalAlpha=1});
  g.restore()}
setInterval(()=>{if(document.hidden||!shown||!root||root.hidden||!d||!d.on||!ctx||still)return;const r=$('hnView');if(!r)return;const b=r.getBoundingClientRect();if(!fight&&(b.bottom<0||b.top>innerHeight))return;step();if(fight)fightTick();else if(!busy||busy!=='fight')idleTick();else{ax.x+=2;if(ax.mx<W+40)ax.mx+=8}draw()},85);
setInterval(()=>{tell();if(document.hidden||!shown||!root||root.hidden||!d||!d.on)return;const m=mins(),g=$('hnGot');if(!g)return;const c=root.querySelector('[data-hn=collect]');if(c&&!busy&&!fight)c.disabled=m<1;$('hnFill').style.width=m/d.capMin*100+'%';$('hnTime').textContent=m>=d.capMin?`滿 ${span(d.capMin)} 了，先收成才會繼續累積`:`已經掛機 ${span(m)}，最多累積 ${span(d.capMin)}`;const t=lootText();if(g.dataset.t!==t){g.dataset.t=t;g.innerHTML=t;pics(g)}},1000);
let rz=0;addEventListener('resize',()=>{if(!shown)return;stage();clearTimeout(rz);rz=setTimeout(()=>{if(shown)stage()},350)});/* 轉向時版面要等一下才定位，再量一次 */

/* ---- 播放戰鬥 ---- */
const NAME={};
function bars(){const f=fight.now;$('hnHp')&&($('hnHp').style.width=fight.hp/10+'%',$('hnMhp').style.width=fight.mh/10+'%');void f}
function startFight(r){return new Promise(done=>{fight={r,i:0,done,now:null};d.skills.forEach(k=>NAME[k.id]=k.name);if(d.job)d.job.all.forEach(j=>NAME[j.skill.id]=j.skill.name);nextFight()})}
function nextFight(){const l=fight.r.huntDone.fights;fight.now=l[fight.i];fight.e=0;fight.wait=0;fight.dead=0;fight.hp=1000;fight.mh=1000;fight.mx=still?TX():W+40;fight.go=!still;fight.mlunge=0;ax.pops=[];ax.fx=[];ax.q=[];ax.shots=[];ax.sw=null;paint();bars();if(still)fightAll()}
function fightAll(){fight.i=fight.r.huntDone.fights.length-1;const o=fight.done;fight=null;ax.mob=null;ax.q=[];ax.shots=[];ax.sw=null;o()}
function play(e){
  const [who,what,v,fl,hp,mh]=e,tx=TX(),hx=HX(),set=()=>{if(fight){fight.hp=hp;fight.mh=mh;bars()}};
  if(who===0&&fl!==3&&fl!==4&&fl!==5&&fl!==6){strike(e,set);return}
  set();if(who===0&&fl!==6&&what!=='drain'&&!still){N.raise(ax,sty(),ax.t);smooth()}
  if(who===0){
    if(fl===3){pop('+'+n(v),hx,H-66,'#7fe39a');ax.fx.push({k:'heal',x:hx,y:H-34,a:0});A.snd('drop',.6)}
    else if(fl===4){pop('護盾',hx,H-66,'#9cc4ff');fight.now.sh=true;ax.fx.push({k:'guard',x:hx,y:H-34,a:0})}
    else if(fl===5){pop('戰吼！',hx,H-66,'#ff9a9a',true);ax.fx.push({k:'roar',x:hx,y:H-34,a:0})}
    else if(fl===6){pop(n(v),tx+10,H-52,'#ffae6b');ax.fx.push({k:'burn',x:tx,y:H-40,a:0})}
  }else if(what==='miss'){fight.mlunge=4;pop('閃避！',hx,H-62,'#dfe7ff',true);A.snd('drop',.5)
  }else if(fl===7)pop('凍住',tx,H-62,'#8fe6ff');
  else{fight.mlunge=4;if(v){ax.hurt=2;if(what==='big'){ax.shake=4;pop('重擊',tx,H-74,'#ff9a9a',true)}pop('-'+n(v),hx,H-62,'#ff9a9a');}else{pop('擋下',hx,H-62,'#9cc4ff')}if(v)fight.now.sh=false}
}
function strike(e,set){
  const [,what,v,fl]=e,tx=TX(),i=fight.e,me=fight.now,fk=FX[what]||what,skill=what!=='hit';
  if(skill&&(i<2||me.log[i-2][1]!==what))pop(NAME[what]||'',HX(),H-70,COL[fk]||'#fff');
  const hit=()=>{if(!fight||fight.now!==me)return;set();if(fl===2)return pop('閃開',tx,H-62,'#dfe7ff');ax.flash=2;pop(n(v),tx+(i%3-1)*9,H-62,fl===1?'#ffd04a':'#fff',fl===1);
    ax.fx.push({k:'blow',c:sty().c,x:tx,y:H-40,a:0});if(skill&&COL[fk]&&fk!=='arrow')ax.fx.push({k:fk,x:tx,y:H-44,a:0});if(fl===1||skill)ax.shake=2;A.snd(fl===1?'clash':'clack',fl===1?.6:.5)};
  fight.hold=attack(skill?what:'',speed,hit)}
function fightTick(){
  const f=fight.now;if(!f)return;if(fight.mlunge)fight.mlunge--;
  if(fight.go){ax.x+=2;fight.mx-=7*speed;if(fight.mx<=TX()){fight.mx=TX();fight.go=false;fight.wait=1}return}
  if(fight.end){if(fight.dead&&fight.dead<8)fight.dead++;if(--fight.wait<=0){fight.end=false;if(f.win&&fight.i+1<fight.r.huntDone.fights.length){fight.i++;nextFight()}else fightAll()}return}
  if(--fight.wait>0)return;
  if(fight.e>=f.log.length&&ax.q.length)return;   // 最後一擊還在飛，打中才算結束
  const go=()=>{const e=f.log[fight.e++];if(e)play(e);return e};const e=go();if(speed>2)go();
  if(e&&fight.e>=f.log.length&&ax.q.length){fight.wait=1;return}
  if(!e||fight.e>=f.log.length){fight.end=true;fight.wait=Math.max(3,Math.round(9/speed));if(f.win){fight.dead=1;ax.fx.push({k:'coins',x:TX(),y:H-40,a:0});A.snd(f.boss?'win':'coin')}else A.snd('lose')}
  else{const nx=f.log[fight.e],more=nx[0]===e[0]&&nx[1]===e[1]&&nx[1]!=='hit';fight.wait=Math.max(1,Math.round((more?2:4)/speed),more?0:(fight.hold||0)+1);fight.hold=0}}

/* ======================== 視窗 ======================== */
function dlg(h,label){let e=$('hnDlg');if(!e){e=document.createElement('dialog');e.id='hnDlg';e.className='av-dlg';document.body.append(e);e.addEventListener('click',x=>{if(x.target===e||x.target.closest('[data-hnclose]'))e.close();else{const b=x.target.closest('[data-hn]');if(b)click(b)}})}
  e.innerHTML=`<div class="hn hn-sum">${h}</div>`;e.setAttribute('aria-label',label);pics(e);if(!e.open)e.showModal();return e}
const shut=()=>{const e=$('hnDlg');if(e&&e.open)e.close()};
const affs=x=>x.aff.length?`<ul class="af">${x.aff.map(a=>`<li><span>${d.rules.affix[a[0]]}</span><b>+${a[1]}%</b></li>`).join('')}</ul>`:'<p class="note">普通裝備沒有詞條。</p>';
const melt=x=>Math.round([2,5,14,40,130,420][x.r]*(1+x.lv/25));
function itemDlg(id){
  const w=d.wear.find(x=>x&&x.id===id),x=w||d.bag.find(y=>y.id===id);if(!x)return shut();const o=!w&&d.wear[x.slot],df=(k)=>{if(w)return '';const q=x[k]-(o?o[k]:0);return q?` <span class="${q>0?'up':'dn'}">${q>0?'▲':'▼'}${n(Math.abs(q))}</span>`:''},cost=Math.round(melt(x)*.8);
  dlg(`<div class="hn-one"><div class="hn-it" style="${rcol(x.r)}">${cv('g',reg(x))}</div><div><h2>${esc(R.gearName(x))}</h2><p>${d.rules.rare[x.r]}${slotName(x.slot)}，${d.job&&d.job.id?esc(d.job.name)+'專用，':''}${x.lv} 級${w?'，穿在身上':''}</p>${x.set>=0&&d.rules.set?`<p class="hn-set">${d.rules.set[x.set][0]}套裝：2 件 ${d.rules.set[x.set][1]}，4 件 ${d.rules.set[x.set][2]}</p>`:''}</div></div><ul>${[['攻擊','atk'],['生命','hp'],['防禦','def']].filter(q=>x[q[1]]||o&&o[q[1]]).map(q=>`<li>${q[0]} <b>${n(x[q[1]])}</b>${df(q[1])}</li>`).join('')}<li>評分 <b>${n(x.score)}</b>${df('score')}</li></ul>${affs(x)}
<div class="hn-act">${w?'':`<button class="av-btn go" type="button" data-hn="wear" data-id="${x.id}">換上</button><button class="av-btn" type="button" data-hn="lock" data-id="${x.id}">${x.lock?'解鎖':'上鎖'}</button><button class="av-btn" type="button" data-hn="melt" data-id="${x.id}"${off(x.lock)}>分解，+${n(melt(x))} 鐵屑</button>`}${x.r?`<button class="av-btn" type="button" data-hn="roll" data-id="${x.id}" data-c="${cost}"${off(d.dust<cost)}>重洗，${n(cost)} 鐵屑</button>`:''}<button class="av-btn" type="button" data-hnclose>關閉</button></div>${x.r?'<p class="note">重洗會換掉全部詞條，基本數值也會有小幅變動，不能還原。</p>':''}`,R.gearName(x))}
function resDlg(r,title,more){
  const q=r.huntDone,cnt=q.n.map((c,i)=>c?`${d.rules.rare[i]} ${c}`:'').filter(Boolean).reverse().join('、');
  const g=[q.gold?pile('gold','+'+n(q.gold)):'',q.xp?pile('xp','+'+n(q.xp)):'',q.dust?pile('dust','+'+n(q.dust)):''].join('');
  dlg(`<h2>${title}</h2>${more||''}${q.up?`<p><b class="up">升了 ${q.up} 級，現在 ${d.lv} 級！</b></p>`:''}<div class="hn-got">${g}</div>${q.items.length?`<p>裝備：${cnt}</p><div class="hn-bag">${q.items.slice(0,8).map(x=>`<div class="hn-it" style="${rcol(x.r)}">${cv('g',reg(x))}<em>${x.lv}</em></div>`).join('')}</div>`:''}${q.books.length?`<p>技能書</p><div class="hn-bag">${q.books.map(b=>{const k=d.skills.find(y=>y.id===b.id);return `<div><div class="hn-it" style="${rcol(k.r+1)}">${cv('b',b.id)}<em>×${b.n}</em></div><small>${b.isNew?'<b class="up">新學會 </b>':''}${k.name}</small></div>`}).join('')}</div>`:''}${q.auto?`<p class="note">背包滿了，自動分解最弱的 ${q.auto} 件。</p>`:''}${q.shard?`<p><b>另外得到抽獎券碎片 ${q.shard} 個，放進村裡的背包了。</b></p>`:q.full?'<p class="note">這個月全店的碎片送完了，下個月再來。</p>':q.late?'<p class="note">碎片沒有發成功，請聯絡店家補發。</p>':''}<div class="hn-act">${d.bag.some(better)?'<button class="av-btn go" type="button" data-hn="best2">換上最強的</button>':''}<button class="av-btn${d.bag.some(better)?'':' go'}" type="button" data-hnclose>收下</button></div>`,title);
  if(q.shard)A.refresh();const best=Math.max(-1,...q.items.map(x=>x.r));A.snd(best>=4?'fish3':best>=3?'rare':'chest')}
/* ======================== 操作 ======================== */
/* v28.12.98：後端一次先給接下來幾場的過程（d.pres）。這裡馬上播、馬上顯示結果，存檔在背景排隊做，不用等網路。
 * pend 是還沒存完的場數；全部存完而且沒有在播的時候，才換成後端的最新資料，畫面不會倒退。 */
let pend=0,late=null,skipOn=(()=>{try{return localStorage.getItem('wanye:hnskip')==='1'}catch(e){return false}})(),fightAt=0;
const settle=()=>{if(late&&!pend&&!fight){late.apply();late=null;paint()}};
async function doFight(){
  if(busy||fight||!d)return;
  if(d.pres===undefined){/* 後台還沒更新：照舊等後端算完再播 */busy='fight';paint();const r=await call('fight',{st:d.next.st,n:1},{hold:true});busy='';if(!r||!r.huntDone)return paint();if(!skipOn)await startFight(r);r.apply();paint();const f=r.huntDone.fights[r.huntDone.fights.length-1];if(f.win&&!f.boss&&auto&&shown)setTimeout(()=>{if(auto&&shown)doFight()},skipOn?60:450);else if(f.win&&f.boss)resDlg(r,`打倒第 ${f.st} 關 Boss！`,`<p>${esc(R.mobName(f.st,true))}</p>`);return}
  if(!d.pres||!d.pres.length||stale){busy='fight';paint();if(pend||stale)await line;busy='';settle();if(!d||!d.on)return;if(!d.pres||!d.pres.length){await reload();if(!d||!d.pres||!d.pres.length)return paint()}}
  const f=d.pres.shift(),gap=280-(Date.now()-fightAt);if(gap>0&&skipOn)await new Promise(q=>setTimeout(q,gap));fightAt=Date.now();
  pend++;const save=call('fight',{st:f.st,n:1},{hold:true}).then(r=>{pend--;if(!r){d.pres=[]}else late=r;return r});
  if(!skipOn)await startFight({huntDone:{fights:[f]}});
  const last=f,l=[f];d.daily.now[1]++;
  if(f.win){d.st=f.st;d.gold+=f.gold||0;const nx=d.pres[0];d.next=nx?{...d.next,st:nx.st,boss:nx.boss,trait:nx.trait||0}:{...d.next,st:f.st+1,boss:(f.st+1)%10===0};if(nx&&nx.rec)d.rec=nx.rec}
  settle();paint();save.then(settle);
  let r={huntDone:{gold:f.gold||0,fights:l}};
  if(f.win&&f.boss){dlg(`<h2>打倒第 ${f.st} 關 Boss！</h2><p class="pl-dots">正在打開寶箱</p>`,'打倒 Boss');r=await save;settle();if(!r||!r.huntDone){shut();return}}
  if(last.win&&last.boss)return void resDlg(r,`打倒第 ${last.st} 關 Boss！`,`<p>${esc(R.mobName(last.st,true))}</p>`);
  if(last.win){if(auto&&shown&&!root.hidden&&!document.hidden){setTimeout(()=>{if(auto&&shown)doFight()},skipOn?60:450);return}return A.say(`過了第 ${last.st} 關，得到 ${n(r.huntDone.gold)} 金幣。`)}
  auto=false;paint();const tips=[];if(d.bag.some(better))tips.push('背包裡有更強的裝備');if(d.wear.some((w,k)=>d.gold>=d.cost[k][0]&&d.dust>=d.cost[k][1]&&d.slotLv[k]<d.upTop))tips.push('可以強化裝備');if(d.skills.some(k=>k.lv&&k.lv<d.skTop&&k.have>=k.need))tips.push('有技能可以升級');
  dlg(`<h2>第 ${last.st} 關沒過</h2><p>${last.late?'40 回合內沒有打倒，需要更高的攻擊。':`怪物還剩 ${Math.ceil(last.log[last.log.length-1][5]/10)}% 血。`}${l.length>1?`這次過了 ${l.length-1} 關。`:''}</p><p>${tips.length?'變強的方法：'+tips.join('、')+'。':'先掛機一陣子，收成後再來挑戰。'}</p><div class="hn-act">${tips.length?'<button class="av-btn go" type="button" data-hn="stronger">去變強</button>':''}<button class="av-btn" type="button" data-hnclose>關閉</button></div>`,'闖關結果')}
/* 強化連按：先改畫面，停手後一次送出 */
let ups={},upT=0;const upCost=v=>[Math.round(45*Math.pow(1.072,v)+25*v),Math.round(3*Math.pow(1.035,v)+v*.6)];
function flushUp(){clearTimeout(upT);const l=ups;ups={};return Promise.all(Object.keys(l).map(k=>call('up',{slot:+k,n:l[k]}))).then(()=>{if(!Object.keys(ups).length)paint()})}
const swapEq=list=>{d.eq=list;paint();call('skills',{list}).then(r=>r&&paint())};
async function click(b){
  const a=b.dataset.hn,id=b.dataset.id;
  if(a==='retry')return void load();if(a==='easy'){const e=$('hnView');if(e)e.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});return}
  if(a==='tab'){tab=id;if(id==='rank')rank=null;return paint()}
  if(a==='dex'){dz=+id;return paint()}
  if(a==='speed'){speed=speed===1?2:speed===2?4:1;b.textContent=speed+' 倍';return}
  if(a==='skip'){if(fight&&fight.now)fightAll();return}
  if(a==='item'){if(fight)return;return itemDlg(+id)}
  if(a==='lvl'){sel=(sel+1)%4;return paint()}
  if(a==='up'&&raw){const k=+id;if(fight||d.gold<d.cost[k][0]||d.dust<d.cost[k][1])return;A.snd('perfect',.5);const p0=d.stat.power;call('up',{slot:k,n:1});paint();A.pow&&A.pow(p0,d.stat.power);return}
  if(a==='up'){const k=+id,c=d.cost[k];if(fight||d.gold<c[0]||d.dust<c[1]||(ups[k]||0)>=50)return;d.gold-=c[0];d.dust-=c[1];d.slotLv[k]++;d.cost[k]=upCost(d.slotLv[k]);ups[k]=(ups[k]||0)+1;A.snd('perfect',.5);paint();clearTimeout(upT);upT=setTimeout(flushUp,700);return}
  if(Object.keys(ups).length)await flushUp();
  if(a==='fight')return void doFight();
  if(a==='collect'){const m=mins();if(busy||fight||m<1)return;const g=Math.round(d.rate.gold*m),x=Math.round(d.rate.xp*m),k=Math.floor(d.carry[0]+d.rate.gear*m);d.gold+=g;d.at=srv();d.carry=[0,0];d.daily.now[0]++;A.snd('chest');
    dlg(`<h2>收成了 ${span(m)}的寶物</h2><div class="hn-got">${pile('gold','+'+n(g))}${pile('xp','+'+n(x))}</div>${k?`<p class="pl-dots">正在打開 ${k} 件裝備</p>`:''}`,'收成');paint();const r=await act('collect','collect');if(r&&r.huntDone&&$('hnDlg').open)resDlg(r,'收成了 '+span(r.huntDone.min||0)+'的寶物');return}
  if(a==='item-use')return pickUse(id);
  if(a==='job')return void doJob(id);
  if(a==='apa'||a==='ap10'||a==='apm'){const left=d.job.free-draft.reduce((x,y)=>x+y,0),k=+id,v=a==='apm'?-1:a==='apa'?1:Math.min(10,left);if(v>0&&left<1||v<0&&!draft[k])return;draft[k]+=v;A.snd('flip',.4);return paint()}
  if(a==='apok')return void apSend(draft.slice());
  if(a==='applan')return void apSend(d.job.plan&&d.job.plan.reduce((x,y)=>x+y,0)===d.job.free?d.job.plan:[0,0,0,0,0,0],'照推薦配好了');
  if(a==='reset'||a==='rejob')return void redo(a);
  if(a==='reset-go'||a==='rejob-go'){shut();const k=a.slice(0,-3),r=await act(k,k);if(r){draft=[0,0,0,0,0,0];A.snd('get');A.say(k==='reset'?`能力點拿回來了，共 ${d.job.free} 點。`:'回到初心者了，重新選一個職業吧。');A.refresh();paint();jobTop()}return}
  if(a==='use-go')return void useGo(id,b.dataset.k?{skill:b.dataset.k}:{slot:+b.dataset.s});
  if(a==='daily'){A.snd('chest');dlg('<h2>每日獎勵</h2><p class="pl-dots">正在打開寶箱</p>','每日獎勵');const r=await act('daily','daily');if(!r)shut();if(r&&r.huntDone)resDlg(r,'每日獎勵');return}
  if(a==='quick'){const q=d.quick;if(q.free){const r=await act('quick','quick');if(r&&r.huntDone)resDlg(r,`加速 ${q.hours} 小時`);return}
    return void dlg(`<h2>用點數加速</h2><p>馬上得到 ${q.hours} 小時的掛機寶物，需要 <b>${q.cost} 點</b>。你有 ${A.num(A.have())} 點，今天還能加速 ${q.left} 次。</p><p class="note">掉什麼裝備看機率，機率寫在「規則」。扣掉的點數不能退回。</p><div class="hn-act"><button class="av-btn go" type="button" data-hn="quickpay"${off(A.have()<q.cost)}>${A.have()<q.cost?'點數不夠':`用 ${q.cost} 點加速`}</button><button class="av-btn" type="button" data-hnclose>先不要</button></div>`,'用點數加速')}
  if(a==='quickpay'){shut();const q=d.quick,r=await act('quick','quick',{paid:true,cost:q.cost});if(r&&r.huntDone)resDlg(r,`加速 ${q.hours} 小時`);return}
  if(a==='best'||a==='best2'){if(busy||fight)return;shut();const p0=d.stat.power;d.rules.slot.forEach((_,k)=>{const l=d.bag.filter(x=>x.slot===k).sort((x,y)=>y.score-x.score)[0],w=d.wear[k];if(l&&(!w||l.score>w.score)){d.bag.splice(d.bag.indexOf(l),1);d.wear[k]=l;if(w)d.bag.push(w)}});A.snd('get');paint();const r=await call('best');if(r&&r.huntDone){paint();A.say(`戰力 ${n(p0)} → ${n(d.stat.power)}`)}return}
  if(a==='sweep'){if(busy||fight)return;const l=d.bag.filter(x=>x.r<=sel&&!x.lock&&!better(x)),q=l.reduce((t,x)=>t+melt(x),0);if(!l.length)return;d.bag=d.bag.filter(x=>!l.includes(x));d.dust+=q;A.snd('burst',.5);paint();A.say(`分解 ${l.length} 件，得到 ${n(q)} 鐵屑。`);const r=await call('sweep',{r:sel});if(r)paint();return}
  if(a==='stronger'){shut();tab=d.bag.some(better)||d.wear.some((w,k)=>d.gold>=d.cost[k][0]&&d.dust>=d.cost[k][1])?'gear':'skill';paint();const e=root.querySelector('.hn-tabs');if(e)e.scrollIntoView({block:'start'});return}
  if(a==='wear'){const i=d.bag.findIndex(x=>x.id===+id);if(i<0)return;const x=d.bag[i],o=d.wear[x.slot];d.bag.splice(i,1);d.wear[x.slot]=x;if(o)d.bag.push(o);shut();A.snd('get');paint();const p=d.stat.power;return void call('wear',{id:+id}).then(r=>{if(r){paint();A.say(`戰力 ${n(p)} → ${n(d.stat.power)}`)}})}
  if(a==='lock'){const x=d.bag.find(y=>y.id===+id);if(!x)return;x.lock=x.lock?0:1;itemDlg(+id);paint();return void call('lock',{id:+id})}
  if(a==='melt'){const i=d.bag.findIndex(y=>y.id===+id);if(i<0)return;d.dust+=melt(d.bag[i]);d.bag.splice(i,1);shut();A.snd('burst',.5);paint();return void call('melt',{id:+id}).then(()=>paint())}
  if(a==='roll'){b.disabled=true;b.textContent='重洗中…';const r=await call('roll',{id:+id,cost:+b.dataset.c});paint();if(r&&r.huntDone&&r.huntDone.to){itemDlg(+id);A.snd(r.huntDone.to.score>r.huntDone.from.score?'rare':'flip')}else shut();return}
  if(a==='learn'){const k=d.skills.find(y=>y.id===id);if(!k||k.have<k.need)return;k.have-=k.need;k.lv++;k.need++;A.snd('perfect');paint();return void call('learn',{id}).then(()=>paint())}
  if(a==='use'){if(d.eq.length>=d.slots)return A.say('欄位滿了，先點上面的技能拿下來。',1);return swapEq(d.eq.concat(id))}
  if(a==='unuse'){if(fight)return;return swapEq(d.eq.filter(x=>x!==id))}
}
document.addEventListener('change',e=>{if(e.target.id==='hnAuto')auto=e.target.checked;else if(e.target.id==='hnSkipOn'){skipOn=e.target.checked;try{localStorage.setItem('wanye:hnskip',skipOn?'1':'0')}catch(x){}if(skipOn&&fight)fightAll()}else if(e.target.id==='hnApAuto'&&d&&d.job){const on=e.target.checked;d.job.auto=on;call('auto',{on}).then(r=>{if(r){paint();A.say(on?'之後升級會自動配點。':'已經關掉自動配點。')}})}});
document.addEventListener('click',e=>{const b=e.target.closest('#avHunt [data-hn]');if(b&&!b.disabled)click(b)});
addEventListener('pagehide',()=>{if(Object.keys(ups).length)flushUp()});
/* 從背包直接用：資料還沒到就等一下再開，不用先跑到打怪頁 */
async function use(id){
  if(busy||fight)return A.say('等這一場打完就能用。',1);
  if(!d||me()!==tok){A.say('正在拿你的道具…');if(me()!==tok){d=null;raw=null;Q=[];sent=null}if(!loading)load();for(let i=0;i<200&&(!d||loading&&!raw);i++)await new Promise(f=>setTimeout(f,100))}
  if(!d||!d.on)return A.say(err||'打怪資料還沒讀到，請再按一次。',1);pickUse(id)}
return{use,power:()=>me()===tok&&d&&d.on?d.stat.power:0,core:{env:()=>raw?env:null,idle,reload,free,owed,mark:()=>mark,local:()=>!!raw,lootText,mins,span,collect:()=>click({dataset:{hn:'collect'}}),data:()=>me()===tok?d:null,err:()=>err,load(){if(me()!==tok){d=null;raw=null;Q=[];sent=null}if(!d&&!loading)load()},call,srv,n,cv,pics,reg,rcol,dlg,shut,resDlg,busy:()=>!!busy||!!fight,flush:()=>Object.keys(ups).length?flushUp():Promise.resolve()},ready,tell,show(el,on){root=el;const first=on&&!shown;shown=on;if(!on){auto=false;shut();if(fight)fightAll();return}if(me()!==tok){d=null;raw=null;Q=[];sent=null;rank=null}if(first)err='';if(!d&&!loading&&!err)load();else if(first&&d){paint();if(!busy&&!fight&&Date.now()-(d?d.now-d.off:0)>3e5&&(!raw||free()))reload()}}}
};
})();
