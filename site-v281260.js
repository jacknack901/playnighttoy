/* 頑夜 TOY｜前台設定 v28.12.60
 * 後台「前台內容」改的數字、文字、開關、公告、門市資料，都由這支套到每一頁。
 * 順序：上次記住的設定 → 每小時的靜態檔 → 後端即時設定。讀不到就維持頁面原本的內容。 */
(function(){
'use strict';
/* 在遊戲世界的視窗裡打開：只留內容，頁首、頁尾、浮動按鈕都收起來；付款一定用整個頁面 */
const INW=window.name==='wdwin'&&window.top!==window;if(INW){document.documentElement.classList.add('in-wd');const s=document.createElement('style');s.textContent='.in-wd :is(.site-header,.bottom-nav,footer,.footer,.pn-japan,.pn-new,.pn-lang-n,.pn-lang,.floating-line,.line-float,.line-fab,.daily-kuji-overlay,.pn-scenery){display:none!important}.in-wd body{padding-top:0!important;padding-bottom:24px!important}';const l=document.createElement('link');l.rel='stylesheet';l.href='./world-page-v281474.css?v=281474a';document.head.append(s,l)}
const W=window,D=document,KEY='wanye:site',$$=(s,r=D)=>[...r.querySelectorAll(s)],$=(s,r=D)=>r.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const LINKS={link_line:'https://lin.ee/sUCSbJV',link_group:'https://line.me/ti/g2/AcLKEZlvjMfXEL_43jlYJ_G9ky8VpanhSR4q8g',link_ig:'https://www.instagram.com/playnighttoy',link_ig2:'https://www.instagram.com/jacknack901',link_yt:'https://www.youtube.com/@NightStore901'};
const OFF={home_new:'new',home_closing:'closing',home_online:'online',home_group:'group',show_kuji_rate:'rate',home_community:'community',fukubukuro_enabled:'fuku',redpacket_enabled:'red'};
let set={},at=0,sig='';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
const has=k=>Object.prototype.hasOwnProperty.call(set,k),on=k=>!has(k)||set[k]===true||set[k]==='true';
const int=(k,d)=>{const n=Number(set[k]);return has(k)&&set[k]!==''&&Number.isInteger(n)&&n>=0?n:d};
const text=k=>has(k)?String(set[k]??''):null;
const rows=k=>{if(!has(k))return null;if(Array.isArray(set[k]))return set[k];try{const a=JSON.parse(set[k]);return Array.isArray(a)?a:null}catch(e){return null}};
const url=v=>/^(https:\/\/[^\/]|\.\/[\w-]+\.html)/i.test(String(v||''))?String(v):'';
const day=k=>{const m=/^\d{4}-\d{2}-\d{2}$/.exec(String(set[k]||''));return m?m[0]:''};
const say=(e,t)=>{if(e&&t!=null&&e.textContent!==t)e.textContent=t};

W.WANYE_SITE={int,on,text,rows,managed:()=>set.banner_managed===true||set.banner_managed==='true',get settings(){return set}};
D.head.insertAdjacentHTML('beforeend',`<style>
[data-off~=new] .home-new-section,[data-off~=closing] .home-closing-preview,[data-off~=online] #homeOnlineSection,[data-off~=group] #homeGroupKuji,[data-off~=rate] #homeRateSection,[data-off~=community] .home-community-section,[data-off~=fuku] #fukubukuro2027,[data-off~=red] .kuji-overview-block.redpacket{display:none!important}
.pn-notice{display:flex;align-items:center;justify-content:center;gap:8px;padding:6px 8px 6px 16px;background:#1f4fb8;color:#fff;font-size:15px;font-weight:700;line-height:1.5}
.pn-notice.red{background:#b3261e}.pn-notice.gold{background:#ffd968;color:#4a2500}
.pn-notice :is(a,span){min-width:0;overflow-wrap:anywhere;color:inherit}.pn-notice a{padding:10px 0;text-decoration:underline;text-underline-offset:3px}.pn-notice span{padding:10px 0}
.pn-notice button{flex:none;width:44px;height:44px;border:0;background:none;color:inherit;font-size:22px;line-height:1;cursor:pointer}
.pn-notice :is(a,button):focus-visible{outline:3px solid currentColor;outline-offset:-3px}
.pn-japan a{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 14px;padding:10px 16px;background:#b3261e;color:#fff;font-size:16px;line-height:1.5;text-decoration:none}.pn-cup a{background:#1f4fb0}.pn-cm a{background:#16244a}.pn-top{position:relative;display:grid;place-items:center;flex:none;width:44px;height:44px;margin:0 6px 0 0;background:#16244a;text-decoration:none}.pn-top svg{display:block;width:32px;height:32px}.pn-top b{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);padding:2px 5px;background:#d9363e;color:#fff;font:700 12px/1.300 "Noto Sans TC",sans-serif;white-space:nowrap;box-shadow:0 0 0 2px #101b38}.pn-top b[hidden]{display:none}.pn-top.on{background:#2a4182}.pn-top:focus-visible{outline:3px solid #ffd04a;outline-offset:2px}@media(prefers-reduced-motion:no-preference){.pn-top .sp{transform-origin:16px 16px}.pn-top.on .sp{animation:pntop 1.200s cubic-bezier(.2,.7,.2,1) 3}.pn-top:hover .sp{animation:pntop .9s linear infinite}@keyframes pntop{to{transform:rotate(360deg)}}}@media(max-width:374px){.pn-top{width:38px;height:42px;margin-right:4px}.pn-top svg{width:28px;height:28px}}
@media(max-width:374px){.pn-top{}.site-header .brand:has(~ .head-actions .pn-top) .name{display:none!important}}@media(min-width:1025px) and (max-width:1500px){.pn-top~[data-open-cart]~.store-btn{display:none!important}}
/* 頑夜幣和陀螺圖示都在時，頂部要塞進 1360，右邊才會和內容對齊 */@media(min-width:1025px){.ph:not(#_#_) .site-header:has(.pn-coin,.pn-top) .nav{gap:0!important;min-width:0}.ph:not(#_#_) .site-header:has(.pn-coin,.pn-top) .nav a{padding:0 8px!important}html:is([lang=en],[lang=ja]):not(#_#_#_) .site-header:has(.pn-coin,.pn-top) .nav a{padding:0 6px!important;font-size:14px!important}.ph:not(#_#_) .site-header:has(.pn-coin,.pn-top) .head-actions{gap:6px!important}.site-header .head-actions :is(.pn-coin,.pn-top){margin-right:0}html:is([lang=en],[lang=ja]):not(#_#_#_) .site-header:has(.pn-coin):has(.pn-top) .nav a:not(.tc-open)>:is(svg,.ui-icon){display:none!important}}
.pn-japan a :is(b,span){color:#fff!important}@media(max-width:700px){.pn-japan a{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 12px;text-align:left}.pn-japan a b{font-size:16px}.pn-japan a span{grid-row:2;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:15px;line-height:1.4}.pn-japan a i{grid-area:1/2/3/3;white-space:nowrap}}
.pn-new{position:relative}.pn-new a{background:#5b2a9d;padding-right:60px}.pn-new button{position:absolute;right:6px;top:50%;width:44px;height:44px;transform:translateY(-50%);border:0;background:none;color:#fff;font-size:24px;line-height:1;cursor:pointer}.pn-new button:focus-visible{outline:3px solid #ffd04a;outline-offset:-3px}
.pn-push{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;margin:0 0 16px;padding:14px 16px;border-radius:12px;background:#fff;color:#1d2b4f;box-shadow:inset 0 0 0 1px #c9d4ea}.pn-push div{flex:1 1 220px;min-width:0}.pn-push b{font-size:17px}.pn-push p{margin:2px 0 0;font-size:15px;line-height:1.6}.pn-push .bad{color:#b3261e;font-weight:700}.pn-push :is(button,a){min-height:48px;display:inline-flex;align-items:center;padding:0 18px;border:1.5px solid #9fb0d0;border-radius:12px;background:#fff;color:#1d2b4f;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}.pn-push .go{border-color:#5b2a9d;background:#5b2a9d;color:#fff}.pn-push button:disabled{opacity:.6}
.pn-japan b{font-size:18px}.pn-japan i{padding:6px 14px;background:#ffd04a;color:#1d2b4f;font-style:normal;font-weight:700}.pn-japan a:focus-visible{outline:3px solid #1d2b4f;outline-offset:-3px}
#fukubukuro2027 .fuku-buy-btn.is-off,#fukubukuro2027 .fuku-guarantee>a.is-off{opacity:.6;pointer-events:none}
</style>`);

function notice(){
  const t=text('notice_text'),a=day('notice_start'),b=day('notice_end'),now=today(),show=has('notice_enabled')&&on('notice_enabled')&&t&&(!a||now>=a)&&(!b||now<=b);
  let box=$('.pn-notice'),closed='';try{closed=sessionStorage.getItem('wanye:noticeOff')||''}catch(e){}
  if(!show||closed===t){box?.remove();return}
  const link=url(set.notice_url),color=['red','gold'].includes(set.notice_color)?set.notice_color:'',html=(link?`<a href="${esc(link)}"${/^https/.test(link)?' target="_blank" rel="noopener noreferrer"':''}>${esc(t)}</a>`:`<span>${esc(t)}</span>`)+'<button type="button" aria-label="關閉公告">×</button>';
  if(!box){box=D.createElement('div');box.setAttribute('role','region');box.setAttribute('aria-label','店家公告');D.body.prepend(box);box.addEventListener('click',e=>{if(!e.target.closest('button'))return;try{sessionStorage.setItem('wanye:noticeOff',text('notice_text'))}catch(_){}box.remove()})}
  box.className='pn-notice'+(color?' '+color:'');if(box.__h!==html){box.innerHTML=html;box.__h=html}
}
/* 上方的陀螺圖示：每一頁都有。開放報名、比賽中、有新公告時亮標籤 */
const TOPSVG='<svg viewBox="0 0 32 32" aria-hidden="true"><g class="sp"><path d="M16 2l5 5 7 .5-1.500 6.500L30 20l-6.500 2.500L20 29l-5.500-3L8 28l-1.500-6.500L2 16l4.500-5L8 4.500l6 .5z" fill="#cfd9ee" stroke="#101b38" stroke-width="2" stroke-linejoin="round"/><path d="M16 6.500l3 4.500 5.500.5-3 4.500 1.500 5-5.500-.5L13 25l-1.500-5.500L6.500 17l4.500-3 .5-5.500z" fill="#2f6be0"/><circle cx="16" cy="16" r="5" fill="#ffd04a" stroke="#101b38" stroke-width="2"/><circle cx="16" cy="16" r="1.600" fill="#101b38"/></g></svg>';
const news=()=>{let n=null;try{n=JSON.parse(set.cup_news||'null')}catch(e){}return n&&n.t&&(!n.end||today()<=n.end)?n:null},seenNews=()=>{try{return Number(localStorage.getItem('wanye:cupNews'))||0}catch(e){return 0}};
function topIcon(j){
  const bar=$('.site-header .head-actions'),n=news();if(!bar||D.body.dataset.page==='cup')return;let a=$('.pn-top',bar);
  if(!(j&&j.id)&&!n){a?.remove();return}   // 沒有開放報名、比賽或公告，就不放圖示
  if(!a){a=D.createElement('a');a.className='pn-top';a.innerHTML=TOPSVG+'<b hidden></b>';const c=$('[data-open-cart]',bar)||$('.store-btn',bar);bar.insertBefore(a,c)}
  const fresh=n&&n.at>seenNews(),tag=j&&j.live?'比賽中':fresh?'公告':j&&j.id?'報名中':'',b=$('b',a),href='./cup.html'+(j&&j.id&&!(fresh&&!j.live)?'?id='+encodeURIComponent(j.id):'');
  if(a.getAttribute('href')!==href)a.setAttribute('href',href);b.hidden=!tag;if(b.textContent!==tag)b.textContent=tag;a.classList.toggle('on',!!tag);const l='陀螺比賽'+(tag?'，'+tag:'');a.setAttribute('aria-label',l);a.title=l;
}
/* 陀螺比賽：進行中看誰打誰，報名中去報名 */
/* 首頁：有開賽才跳出來。比賽中，或開打前一天內；同一場同一個狀態只跳一次 */
function cupPop(j){
  if(D.body.dataset.page!=='home'||!j||!j.id||$('.pn-cpop'))return;const left=(j.start||0)-Date.now();if(!j.live&&!(left>0&&left<864e5))return;const k=j.id+(j.live?':live':':soon');try{if(localStorage.getItem('wanye:cupPop')===k)return}catch(e){}
  const go=()=>{if(D.querySelector('dialog[open],.daily-kuji-overlay')){setTimeout(go,1500);return}if($('.pn-cpop'))return;const d=new Date((j.start||0)+288e5),e=D.createElement('dialog');e.className='pn-cpop';e.setAttribute('aria-label','陀螺比賽');
    e.innerHTML=`<div class="art">${TOPSVG}<b>${j.live?'比賽中':'快開打了'}</b></div><h3>${esc(j.name)}</h3><p>${j.live?'現在正在比，馬上看誰打誰。':`${d.getUTCMonth()+1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')} 開始，還可以報名。`}</p><div class="go"><a href="./cup.html?id=${encodeURIComponent(j.id)}">${j.live?'看現場比分':'我要報名'}</a><button type="button">先不要</button></div>`;
    D.body.append(e);e.addEventListener('click',x=>{if(x.target===e||x.target.closest('button'))e.close()});e.addEventListener('close',()=>e.remove());try{localStorage.setItem('wanye:cupPop',k)}catch(x){}e.showModal()};setTimeout(go,1200)}
function cup(){
  let j=null;try{j=JSON.parse(set.cup_live||'null')}catch(e){}topIcon(j);cupPop(j);const n=news();
  if(!(j&&j.live)&&n&&n.at>seenNews()&&D.body.dataset.page!=='cup')j={news:n,id:1};
  const old=$('.pn-cup');if(!j||!j.id||D.body.dataset.page==='cup'){old?.remove();return}
  const d=new Date((j.start||0)+288e5),html=j.news?`<a href="./cup.html"><b>陀螺比賽公告</b><span>${esc(j.news.t)}</span><i>看比賽</i></a>`:`<a href="./cup.html?id=${encodeURIComponent(j.id)}"><b>${j.live?'陀螺比賽進行中':(esc(j.lv||'')||'陀螺比賽')+'報名中'}</b><span>${esc(j.name)}${j.live?'':`，${d.getUTCMonth()+1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`}</span><i>${j.live?'看誰打誰':'我要報名'}</i></a>`,head=$('.pn-japan:not(.pn-new)')||$('.pn-new')||$('.site-header');
  if(old){if(old.__h!==html){old.innerHTML=html;old.__h=html}return}
  if(!head)return;const box=D.createElement('div');box.className='pn-japan pn-cup';box.innerHTML=html;box.__h=html;head.after(box);
}
/* 日本代購進行中，每一頁上方都放入口 */
function japan(){
  let j=null;try{j=JSON.parse(set.japan_live||'null')}catch(e){}
  const old=$('.pn-japan:not(.pn-cup):not(.pn-cs):not(.pn-cm):not(.pn-new)'),end=j&&j.end?new Date(j.end+':00+08:00').getTime():0;
  if(!j||!j.open||(end&&Date.now()>=end)||D.body.dataset.page==='japan'){old?.remove();return}
  const html=`<a href="./japan.html"><b>日本代購進行中</b><span>${esc(j.name)}，現在可以喊單</span><i>去選購</i></a>`,head=$('.site-header');
  if(old){if(old.__h!==html){old.innerHTML=html;old.__h=html}return}
  if(!head)return;const box=D.createElement('div');box.className='pn-japan';box.innerHTML=html;box.__h=html;head.after(box);
}
/* 會員寄賣：首頁有商品才放入口；會員中心讓想寄賣的人找得到；商城改成排進商品列表裡 */
function consign(){
  const old=$('.pn-cs'),bars=$$('.pn-japan:not(.pn-cs):not(.pn-cm)'),head=bars[bars.length-1]||$('.site-header');
  const pg=D.body.dataset.page||'',mb=pg==='member';if(pg==='shop')shelf();let u=0;try{u=+localStorage.getItem('wanye:cs:until')||0}catch(e){}const dy=Math.ceil((u-Date.now())/864e5),due=u&&dy<=7&&dy>-30&&set.consign==='1'&&(mb||/^(home|index)$/.test(pg));
  if(due&&head){old?.remove();const x=D.createElement('div');x.className='pn-japan pn-cs';x.innerHTML='<a href="./consign.html#sell"><b>寄賣月費'+(dy>0?'剩 '+dy+' 天':'到期了')+'</b><span>'+(dy>0?'到期後商品會先隱藏':'續費後商品會自動恢復')+'</span><i>去續費</i></a>';head.after(x);return}
  if(set.consign!=='1'||!(mb||/^(home|index)$/.test(pg)&&set.consign_has==='1')||!head){old?.remove();return}
  if(old)return;const box=D.createElement('div');box.className='pn-japan pn-cs';box.innerHTML='<a href="./consign.html"><b>會員寄賣</b><span>'+(mb?'把收藏寄到店裡，我們幫你賣':'逛會員的收藏，也能拿來賣')+'</span><i>'+(mb?'去申請':'去看看')+'</i></a>';if(mb)box.firstChild.href='./consign.html#sell';head.after(box);
}
/* v28.15.01 頑造製研所：後台正式開放才出現。首頁、商城、會員中心放入口；設計到一半去登入的，登入後帶回來 */
function custom(){
  const old=$('.pn-cm'),bars=$$('.pn-japan:not(.pn-cm)'),head=bars[bars.length-1]||$('.site-header'),pg=D.body.dataset.page||'',mb=pg==='member';
  let back='',in_=false;try{back=sessionStorage.getItem('wanye:cmBack')||'';in_=!!localStorage.getItem('wanye:memberToken')}catch(e){}const ret=mb&&in_&&/^[a-z]{2,12}$/.test(back);
  if(!(ret||set.custom==='1'&&/^(home|index|shop|member)$/.test(pg))||!head){old?.remove();return}
  const html=ret?'<a href="./custom.html#'+back+'"><b>回去完成客製設計</b><span>圖片和規格都還在</span><i>繼續</i></a>':'<a href="./custom.html"><b>客製化商品</b><span>手機殼、卡磚、立牌、抱枕，用你的圖來做</span><i>去設計</i></a>';
  if(old){if(old.__h!==html){old.innerHTML=html;old.__h=html}return}const box=D.createElement('div');box.className='pn-japan pn-cm';box.innerHTML=html;box.__h=html;head.after(box);
}
/* v28.14.27 新套組上線：每一頁上方放一條，按過或關掉就不再出現，最多放 7 天 */
const NK='wanye:newSets',seenSets=()=>{try{return Number(localStorage.getItem(NK))||0}catch(e){return 0}},seeSets=a=>{try{localStorage.setItem(NK,String(Math.max(a,seenSets())))}catch(e){}};
function newSets(){
  const old=$('.pn-new');let l=[];try{l=JSON.parse(set.new_sets||'[]')}catch(e){}l=l.filter(x=>x&&x.t&&x.a<=Date.now()&&x.a>Date.now()-6048e5&&x.a>seenSets()).sort((a,b)=>b.a-a.a);
  if(!l.length){old?.remove();return}
  const x=l[0],to=l.length>1?'./online.html'+(l.every(y=>y.k==='ld')?'?mode=timed':''):x.k==='ld'?'./online.html?mode=timed&set='+encodeURIComponent(x.i):'./online.html?mode=regular',html=`<a href="${esc(to)}"><b>新套組上線</b><span>${esc(x.t)}${l.length>1?`，共 ${l.length} 套`:''}</span><i>去看看</i></a><button type="button" aria-label="關閉新套組通知">×</button>`,head=$('.site-header');
  if(old){old.__a=x.a;if(old.__h!==html){old.innerHTML=html;old.__h=html}return}
  if(!head)return;const box=D.createElement('div');box.className='pn-japan pn-new';box.innerHTML=html;box.__h=html;box.__a=x.a;head.after(box);
  box.addEventListener('click',e=>{const b=e.target.closest('a,button');if(!b)return;seeSets(box.__a);if(b.tagName==='BUTTON')box.remove()});
}
/* 手機通知：由客人自己按才會開，不會一進來就跳詢問 */
const PU={st:'',msg:'',bad:false},PKEY='wanye:push',ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,inApp=()=>/\bLine\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent),alone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const can=()=>'serviceWorker' in navigator&&'PushManager' in W&&'Notification' in W,isOn=()=>{try{return can()&&Notification.permission==='granted'&&localStorage.getItem(PKEY)==='1'}catch(e){return false}};
const keyOf=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),limit=(p,ms,t)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error(t)),ms))]);
W.PN_PUSH={html(){
  if(!text('push_key'))return '';const m=PU.msg?`<p class="${PU.bad?'bad':''}" role="${PU.bad?'alert':'status'}">${esc(PU.msg)}</p>`:'';
  if(isOn())return `<div class="pn-push on"><div><b>新套組通知已開啟</b>${m||'<p>有新套組上線，手機會跳通知。</p>'}</div><button type="button" data-push="off"${PU.st?' disabled':''}>${PU.st?'關閉中…':'關閉'}</button></div>`;
  if(can())return `<div class="pn-push"><div><b>新套組上線通知你</b>${m||(Notification.permission==='denied'?'<p>通知被關掉了。請到手機或瀏覽器的設定，把這個網站的通知打開。</p>':'<p>不用一直回來看，上架就跳通知。</p>')}</div>${Notification.permission==='denied'?'':`<button type="button" class="go" data-push="on"${PU.st?' disabled':''}>${PU.st?'開啟中…':'開啟通知'}</button>`}</div>`;
  const line=esc(W.WANWAN_OFFICIAL_LINE_URL||LINKS.link_line),how=inApp()?'你現在是在 App 裡面看，收不到通知。請用 '+(ios()?'Safari':'Chrome')+' 開這個網站'+(ios()?'，再加到主畫面':'')+'，或加官方 LINE。':ios()&&!alone()?'iPhone 要先按 Safari 的分享，選「加入主畫面」，再從主畫面打開，就能開啟通知。':'這個瀏覽器不支援通知，可以加官方 LINE。';
  return `<div class="pn-push"><div><b>新套組上線通知你</b><p>${how}</p></div><a href="${line}" target="_blank" rel="noopener">加官方 LINE</a></div>`},
 async go(a){
  if(PU.st)return;PU.st=a;PU.msg='';PU.bad=false;paintPush();
  try{
    const ask=a==='on'?await Notification.requestPermission():'';if(a==='on'&&ask!=='granted')throw new Error(ask==='denied'?'你選了不允許。要收通知，請到瀏覽器設定打開。':'還沒有允許通知，請再按一次並選「允許」。');
    await navigator.serviceWorker.register('./sw-v281217.js?v=281485a');const reg=await limit(navigator.serviceWorker.ready,15000,'通知沒有準備好，請重新整理再試。');let sub=await reg.pushManager.getSubscription();
    if(a==='on'){const k=keyOf(text('push_key'));if(sub&&sub.options.applicationServerKey&&btoa(String.fromCharCode(...new Uint8Array(sub.options.applicationServerKey)))!==btoa(String.fromCharCode(...k))){await sub.unsubscribe();sub=null}
      sub=sub||await limit(reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k}),20000,'瀏覽器沒有回應，請再試一次。');
      const g=n=>localStorage.getItem(n)||'',r=await WANYE_RPC.write('newsPushV281427',[{action:'on',url:sub.endpoint},g('wanye:memberToken'),g('wanye:deviceId')],45000);localStorage.setItem(PKEY,'1');PU.msg=r.code>=200&&r.code<300?'開好了。等一下會收到一則測試通知。':'開好了，但是測試通知沒有送成功（代碼 '+(r.code||'無回應')+'）。沒收到通知的話，請加官方 LINE。'}
    else{localStorage.removeItem(PKEY);if(sub){const u=sub.endpoint;await sub.unsubscribe();WANYE_RPC.write('newsPushV281427',[{action:'off',url:u},'',''],45000).catch(()=>{})}PU.msg='已經關閉。'}
  }catch(e){PU.bad=true;PU.msg=/不支援的公開 API|不允許|不支援的操作/.test(e.message||'')?'通知功能正在準備中，請晚點再來。':e.name==='AbortError'?'這個瀏覽器連不到通知服務，請換 Chrome 或加官方 LINE。':e.message||'沒有開成功，請再試一次。'}
  PU.st='';paintPush();
 }};
const paintPush=()=>$$('.pn-push').forEach(x=>{x.outerHTML=W.PN_PUSH.html()});
D.addEventListener('click',e=>{const b=e.target.closest('[data-push]');if(b&&!b.disabled)W.PN_PUSH.go(b.dataset.push)});
/* 沒有人寄賣時，商城完全不載入這支 */
function shelf(){const go=set.consign==='1'&&set.consign_has==='1';if(W.CSSHELF)return W.CSSHELF.on(go);if(!go||shelf.t)return;shelf.t=1;const s=D.createElement('script');s.src='./consign-shelf-v281422.js?v=281431a';s.onerror=()=>{shelf.t=0;s.remove()};D.head.append(s)}
function links(){
  for(const k in LINKS){
    const to=url(set[k]);if(!to)continue;
    if(k==='link_line')W.WANWAN_OFFICIAL_LINE_URL=to;
    $$('a[href]').forEach(a=>{if(a.dataset.siteLink===k||a.getAttribute('href').startsWith(LINKS[k])){a.dataset.siteLink=k;if(a.getAttribute('href')!==to)a.setAttribute('href',to)}});
  }
}
const handle=(k,d)=>{const m=/(?:instagram\.com\/|youtube\.com\/)(@?[\w.-]+)/.exec(url(set[k]));return m?(m[1][0]==='@'?m[1]:'@'+m[1]):d};
function store(){
  $$('footer .footer-block').forEach(b=>{
    const h=(b.querySelector('h4')?.textContent||'').trim(),p=b.querySelector('p');if(!p)return;
    if(h==='實體門市'&&(has('store_address')||has('store_area'))){const x=[text('store_address')??'台北市萬華區漢口街二段88號1樓',text('store_area')??'西門町商圈'].filter(Boolean).map(esc).join('<br>');if(p.innerHTML!==x)p.innerHTML=x}
    if(h==='營業時間')say(p,text('store_hours'));
    if(h==='社群'&&has('link_ig')){const x='Instagram '+esc(handle('link_ig','@playnighttoy'))+'<br>YouTube 小夜NIGHT';if(p.innerHTML!==x)p.innerHTML=x}
  });
  if(has('link_ig'))say($('.community-card[data-site-link=link_ig] small'),handle('link_ig','@playnighttoy'));
  if(has('link_ig2'))say($('.community-card[data-site-link=link_ig2] small'),handle('link_ig2','@jacknack901'));
}
function fuku(){
  const s=$('#fukubukuro2027');if(!s)return;
  const total=Math.max(1,int('fukubukuro_total',Number(s.dataset.total)||150)),sold=Math.min(total,int('fukubukuro_sold',Number(s.dataset.sold)||0)),end=day('fukubukuro_end')||s.dataset.end,buy=url(set.fukubukuro_url);
  say($('.fuku-eyebrow',s),text('fukubukuro_eyebrow'));say($('#fukuTitle'),text('fukubukuro_title'));
  if(has('fukubukuro_text')){const p=$('.fuku-head-copy>p',s);if(p&&p.__t!==set.fukubukuro_text){p.innerHTML='全部限量 <b data-fuku-total></b> 包・'+esc(set.fukubukuro_text);p.__t=set.fukubukuro_text}}
  const tiers=rows('fukubukuro_tiers'),grid=$('.fuku-tier-grid',s);
  if(tiers&&grid){const h=tiers.map((x,i)=>`<article class="fuku-tier ${['blue','purple','red'][i%3]}"><span>LUCKY BAG</span><strong>$${Number(x.price)||0}</strong><b>抽獎機會 ${Number(x.chances)||0} 次</b>${Number(x.limit)?`<small>限量 ${Number(x.limit)} 組</small>`:''}</article>`).join('');if(grid.__h!==h){grid.innerHTML=h;grid.__h=h}grid.hidden=!tiers.length}
  const pz=rows('fukubukuro_prizes'),box=$('.fuku-milestones',s);
  if(pz&&box){
    const list=pz.filter(x=>x&&x.name&&Number(x.need)>0).sort((a,b)=>a.need-b.need),h=list.map((x,i)=>`<article class="fuku-prize-card is-locked${i===list.length-1&&i?' grand':''}" data-fuku-milestone="${Number(x.need)}"><div class="fuku-prize-stage"><div class="fuku-art" data-site-art="${esc(url(x.image))}" data-name="${esc(x.name)}"></div><i class="fuku-door left"></i><i class="fuku-door right"></i><span class="fuku-door-label" data-fuku-door-label>LOCKED</span></div><div class="fuku-prize-copy"><small>銷售滿 ${Number(x.need)} 包</small><b>${esc(x.name)}</b><span data-fuku-state></span></div></article>`).join('');
    if(box.__h!==h){box.innerHTML=h;box.__h=h}
    box.hidden=!list.length;const head=$('.fuku-unlock-head',s);if(head)head.hidden=!list.length;
  }
  const g=$('.fuku-guarantee',s);
  if(g&&has('fukubukuro_safe')){g.hidden=!set.fukubukuro_safe;say($('b',g),'保底商品｜'+set.fukubukuro_safe)}
  if(g&&has('fukubukuro_safe_image')){const a=$('.fuku-guarantee-art',g);if(a&&a.dataset.siteArt!==url(set.fukubukuro_safe_image)){a.removeAttribute('data-fuku-art');a.dataset.siteArt=url(set.fukubukuro_safe_image);a.dataset.name=set.fukubukuro_safe||'';a.__d=0}}
  $$('[data-site-art]',s).forEach(a=>{if(a.__d)return;a.__d=1;const src=a.dataset.siteArt,name=()=>{const t=D.createElement('span');t.textContent=a.dataset.name;t.style.cssText='display:grid;place-items:center;height:100%;padding:8px;font-size:13px;font-weight:700;text-align:center;color:#5a2500';a.replaceChildren(t)};if(!src)return name();const m=new Image();m.loading='lazy';m.decoding='async';m.referrerPolicy='no-referrer';m.alt=a.dataset.name;m.onerror=name;m.src=src;a.replaceChildren(m)});
  // 進度
  s.dataset.total=total;s.dataset.sold=sold;s.dataset.end=end;
  const put=(k,v)=>$$('[data-fuku-'+k+']',s).forEach(e=>say(e,v));
  put('sold',sold.toLocaleString());put('total',total.toLocaleString());put('left',(total-sold).toLocaleString());put('end',end.replace(/-/g,'/'));
  const bar=$('[data-fuku-progress]',s);if(bar){bar.style.setProperty('--fuku-progress',sold/total*100+'%');bar.setAttribute('aria-valuenow',sold);bar.setAttribute('aria-valuemax',total)}
  const cards=$$('[data-fuku-milestone]',s);cards.forEach(c=>{const need=Number(c.dataset.fukuMilestone),ok=sold>=need;c.classList.toggle('is-unlocked',ok);c.classList.toggle('is-locked',!ok);say($('[data-fuku-state]',c),ok?'已解鎖':'還差 '+(need-sold)+' 包');say($('[data-fuku-door-label]',c),ok?'UNLOCKED':'LOCKED')});
  const next=cards.map(c=>Number(c.dataset.fukuMilestone)).filter(n=>n>sold).sort((a,b)=>a-b)[0];
  put('next',sold>=total?'已經全部賣完':next?'再售 '+(next-sold)+' 包解鎖下一個獎品':cards.length?'全部里程碑獎品已解鎖':'');
  const over=sold>=total?'已售完':end&&today()>end?'販售已截止':'';
  $$('[data-fuku-buy]',s).forEach(a=>{if(buy)a.href=buy;a.classList.toggle('is-off',!!over);a.toggleAttribute('aria-disabled',!!over);a.tabIndex=over?-1:0;if(!a.__t)a.__t=a.innerHTML;const h=over||a.__t;if(a.innerHTML!==h)a.innerHTML=h});
}
/* v28.12.99 LINE Pay 線上付款：店家在後台開啟才會出現。按下後離開網站去 LINE Pay，付完回到 pay.html */
/* v28.14.29 現貨：店家可以開關官網直接結帳，也可以放一個共用的賣貨便連結 */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-open-cart]');if(!b||document.body.dataset.page==='shop')return;e.preventDefault();e.stopImmediatePropagation();location.href='./shop.html?cart=1'},true);
W.PN_DIRECT={on:()=>set.direct_cart===true,url:()=>/^https:\/\//.test(set.direct_myship_url||'')?set.direct_myship_url:''};
W.LPAY={
  on:()=>set.linepay===true,
  go(d,back){if(!d||!d.url||!/^https:\/\/[\w.-]+\.line\.me\//.test(d.url))return false;try{sessionStorage.setItem('wanye:payBack',back||'')}catch(e){}(INW?window.top:window).location.href=d.url;return true},
  async start(kind,ref,token,device,back){const d=await WANYE_RPC.write('linePayV281299',[{action:'start',kind,ref},token,device],80000);if(!W.LPAY.go(d,back))location.href='./pay.html?o='+encodeURIComponent(d.id);return d}
};
function popup(){
  if(on('daily_popup'))return;
  try{localStorage.setItem('wanye:dailyKujiShown',today()+'|kuji-281027')}catch(e){}
  const o=$('#dailyKujiOverlay');if(o&&!o.contains(D.activeElement))$('[data-daily-kuji-close]',o)?.click();
}
function paint(){
  const off=Object.keys(OFF).filter(k=>!on(k)).map(k=>OFF[k]).join(' ');D.documentElement.dataset.off=off;
  links();store();notice();japan();cup();consign();custom();newSets();fuku();popup();if($('.pn-push'))paintPush();
  say($('.home-new-section h2'),text('home_new_title')||null);say($('.home-closing-preview h2'),text('home_closing_title')||null);
  W.dispatchEvent(new CustomEvent('wanye:site',{detail:set}));
}
function take(s,when,live){
  if(!s||typeof s!=='object'||when<at)return;
  at=when;const n=JSON.stringify(s);
  if(live)try{localStorage.setItem(KEY,JSON.stringify({at:when,set:s,off:Object.keys(OFF).filter(k=>k in s&&s[k]!==true&&s[k]!=='true').map(k=>OFF[k]).join(' ')}))}catch(e){}
  if(n===sig)return;sig=n;set=s;paint();
}
let old=null;try{old=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
if(old&&old.set&&Date.now()-old.at<7*864e5)take(old.set,old.at,false);
if(!at||Date.now()-at>36e5)fetch('./snapshot/home-lite.json').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.data)take(j.data.settings,Date.parse(j.generatedAt)||1,false)}).catch(()=>{});
let asking=false;
async function ask(){
  if(asking||!W.WANYE_RPC||D.hidden||Date.now()-(old?.live||0)<60000)return;asking=true;
  try{const r=await WANYE_RPC.raw('getPublicSiteV281260',[],25000);old={live:Date.now()};take(r.settings,Date.now(),true)}
  catch(e){old={live:Date.now()}}   // 後端還沒更新或忙線：維持目前的內容
  asking=false;
}
if(old)old.live=old.at;
ask();
/* 錢包、付款欄位：每一頁都有 */
/* 全站手感：回彈、飛進購物車、愛心。閒下來才載，不影響開頁速度 */
{const go=()=>{const s=D.createElement('script');s.src='./feel-v281486.js?v=281486a';s.async=true;D.head.append(s)};W.requestIdleCallback?requestIdleCallback(go,{timeout:2500}):setTimeout(go,900)}
if(!/^(cup-poster|cup-champ)$/.test(D.body.dataset.page||'')){const w=D.createElement('script');w.src='./wallet-v281431.js?v=281495a';w.async=true;D.head.append(w)}
D.addEventListener('visibilitychange',()=>{if(!D.hidden)ask()});setInterval(ask,180000);
// 後來才長出來的連結（彈窗、購物車）也要用新網址
D.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)for(const k in LINKS){const to=url(set[k]);if(to&&a.getAttribute('href').startsWith(LINKS[k])&&a.getAttribute('href')!==to){a.setAttribute('href',to);a.dataset.siteLink=k}}},true);
/* 一番賞的圖：比例和框不合時，空的地方用同一張圖放大虛化填滿。框的大小不變，圖也不裁切 */
{const BX='.ok-cover .ok-media,.ok-coverbox .ok-media,.ok-side .ok-media,.td-head>.ok-media,.draw-card-media,.home-group-media,.online-modal-cover,.kuji-rate-cover,.proxy-media';
D.head.insertAdjacentHTML('beforeend',`<style>.pn-fit:not(#_){position:relative;overflow:hidden!important;isolation:isolate}.pn-fit:not(#_)>.pn-blur{position:absolute!important;inset:0;z-index:-1;display:block;overflow:hidden;pointer-events:none}.pn-blur:not(#_):not(#_)>img{position:absolute!important;inset:-14%!important;display:block!important;width:128%!important;height:128%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;object-fit:cover!important;filter:blur(14px) saturate(1.15)!important;transform:none!important;opacity:1!important}.pn-fit:not(#_)>img{background:none!important}</style>`);
const fit=i=>{const b=i.parentElement;if(!b||!i.naturalWidth||i.hidden||!b.matches(BX))return;b.querySelector(':scope>.pn-blur')?.remove();const w=i.clientWidth,h=i.clientHeight;if(!w||!h||Math.abs(i.naturalWidth/i.naturalHeight/(b.clientWidth/b.clientHeight)-1)<.04){b.classList.remove('pn-fit');return}
  const u=D.createElement('i'),c=new Image();u.className='pn-blur';u.setAttribute('aria-hidden','true');c.alt='';c.decoding='async';c.referrerPolicy=i.referrerPolicy;c.src=(i.currentSrc||i.src).replace(/([?&]sz=w)\d+/,'$180').replace(/=w\d+[^/?]*$/,'=w80');c.onerror=()=>{u.remove();b.classList.remove('pn-fit')};u.append(c);b.prepend(u);b.classList.add('pn-fit')};
D.addEventListener('load',e=>{if(e.target.tagName==='IMG')fit(e.target)},true);const all=()=>D.querySelectorAll('img').forEach(i=>{if(i.complete)fit(i)});D.readyState==='loading'?D.addEventListener('DOMContentLoaded',all):all()}
})();
