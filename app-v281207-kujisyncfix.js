(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const MOBILE=matchMedia('(max-width:820px)').matches;
const PAGE_SIZE=MOBILE?12:16;
const PREVIEW=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname);
const VERSION='28.10.29';
function readJson(key,fallback){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v==null?fallback:v}catch(e){return fallback}}
const S={products:[],total:0,nextOffset:0,hasMore:false,counts:{},categories:[],ips:[],requestSeq:0,mode:'all',ip:'',cat:'',sort:'new',query:'',focus:'',activities:[],onlineDraws:[],japanDraws:[],shopStatic:null,shopIndex:null,shopStaticDegraded:false,shopRenderToken:0,homeShopAuthoritative:false,onlineStatic:null,drawSelection:null,activitySelection:null,favorites:new Set(readJson('wanye:favs',[])),recent:readJson('wanye:recent',[]),cart:readJson('wanye:cart',[]),cartItems:readJson('wanye:cartItems',{}),viewStats:readJson('wanye:viewStats',{}),member:readJson('wanye:memberCache',null),memberToken:localStorage.getItem('wanye:memberToken')||'',deviceId:localStorage.getItem('wanye:deviceId')||''};if(!S.memberToken)S.member=null;
const HOME_BANNER={items:[],index:0,timer:0,paused:false,sig:'',touchX:0};
const PINNED_HOME_BANNER_V281019={
  sort:1,
  type:'公告',
  title:'2027 頑夜新年福袋',
  subtitle:'2027 頑夜福袋陪你過新年・限量福袋現正開放',
  buttonText:'立即查看',
  buttonUrl:'https://myship.7-11.com.tw/general/detail/GM2611240143431',
  desktopImage:'https://i.ibb.co/BVg6LHNB/TOY-2027.png',
  mobileImage:'https://i.ibb.co/BVg6LHNB/TOY-2027.png'
};
function withPinnedHomeBannerV281019(items){
  const pinned=PINNED_HOME_BANNER_V281019;
  const arr=(Array.isArray(items)?items:[]).filter(x=>{
    if(!x)return false;
    const sameUrl=String(x.buttonUrl||'')===pinned.buttonUrl;
    const sameImage=String(x.desktopImage||'')===pinned.desktopImage;
    return !sameUrl&&!sameImage;
  });
  return [pinned].concat(arr).sort((a,b)=>Number(a.sort||0)-Number(b.sort||0));
}
function parseHomeBannerData(raw){if(!raw)return[];const now=Date.now();return String(raw).split('§§').map(rec=>{const f=rec.split('||');return{sort:Number(f[0]||0),type:f[1]||'活動',title:f[2]||'',subtitle:f[3]||'',buttonText:f[4]||'立即查看',buttonUrl:f[5]||'./shop.html',desktopImage:f[6]||'',mobileImage:f[7]||f[6]||'',startDate:f[8]||'',endDate:f[9]||''}}).filter(x=>{if(!x.title||!x.desktopImage)return false;const st=x.startDate?Date.parse(x.startDate+'T00:00:00+08:00'):0,en=x.endDate?Date.parse(x.endDate+'T23:59:59+08:00'):0;return(!st||now>=st)&&(!en||now<=en)}).sort((a,b)=>a.sort-b.sort)}
function homeBannerMarkup(x,i){const desktop=thumbUrl(x.desktopImage,1200),mobile=thumbUrl(x.mobileImage||x.desktopImage,900),url=x.buttonUrl||'./shop.html',external=/^https?:\/\//i.test(url),attrs=external?' target="_blank" rel="noopener noreferrer"' :'',pinnedLuckyBag=String(url).includes('GM2611240143431')||String(x.desktopImage||'').includes('BVg6LHNB/TOY-2027.png'),specialClass=pinnedLuckyBag?' is-pinned-announcement':'';return `<article class="home-banner-slide${specialClass} ${i===HOME_BANNER.index?'is-active':''}" data-home-banner-slide="${i}" aria-hidden="${i===HOME_BANNER.index?'false':'true'}"><div class="home-banner-backdrop"><img src="${esc(desktop)}" alt="" loading="${i===0?'eager':'lazy'}" decoding="async"></div><div class="home-banner-shade"></div><div class="home-banner-copy"><span class="home-banner-kicker">${esc(x.type||'活動')}</span><h1>${esc(x.title)}</h1>${x.subtitle?`<p>${esc(x.subtitle)}</p>`:''}<a class="home-banner-cta" href="${esc(url)}"${attrs}>${esc(x.buttonText||'立即查看')} <span>→</span></a></div><a class="home-banner-art" href="${esc(url)}"${attrs} aria-label="${esc(x.title)}"><picture><source media="(max-width:620px)" srcset="${esc(mobile)}"><img src="${esc(desktop)}" alt="${esc(x.title)}" loading="${i===0?'eager':'lazy'}" decoding="async"></picture></a></article>`}
function stopHomeBanner(){clearInterval(HOME_BANNER.timer);HOME_BANNER.timer=0}
function startHomeBanner(){stopHomeBanner();if(HOME_BANNER.items.length<2||matchMedia('(prefers-reduced-motion: reduce)').matches||HOME_BANNER.paused)return;HOME_BANNER.timer=setInterval(()=>goHomeBanner(HOME_BANNER.index+1),5500)}
function goHomeBanner(n,user=false){const total=HOME_BANNER.items.length;if(!total)return;HOME_BANNER.index=(n%total+total)%total;$$('[data-home-banner-slide]').forEach((e,i)=>{const on=i===HOME_BANNER.index;e.classList.toggle('is-active',on);e.setAttribute('aria-hidden',on?'false':'true')});$$('[data-home-banner-dot]').forEach((e,i)=>{const on=i===HOME_BANNER.index;e.classList.toggle('on',on);e.setAttribute('aria-current',on?'true':'false')});const prog=$('#homeBannerProgress i');if(prog){prog.style.animation='none';void prog.offsetWidth;prog.style.animation=HOME_BANNER.paused?'none':'homeBannerProgress 5.5s linear forwards'}if(user)startHomeBanner()}
function bindHomeBanner(){const shell=$('#homeBannerShell');if(!shell||shell.dataset.bound==='1')return;shell.dataset.bound='1';shell.addEventListener('click',e=>{const prev=e.target.closest('[data-banner-prev]'),next=e.target.closest('[data-banner-next]'),dot=e.target.closest('[data-home-banner-dot]');if(prev){e.preventDefault();goHomeBanner(HOME_BANNER.index-1,true)}if(next){e.preventDefault();goHomeBanner(HOME_BANNER.index+1,true)}if(dot){e.preventDefault();goHomeBanner(Number(dot.dataset.homeBannerDot),true)}});shell.addEventListener('pointerenter',()=>{HOME_BANNER.paused=true;stopHomeBanner()});shell.addEventListener('pointerleave',()=>{HOME_BANNER.paused=false;startHomeBanner()});shell.addEventListener('touchstart',e=>{HOME_BANNER.touchX=e.touches?.[0]?.clientX||0},{passive:true});shell.addEventListener('touchend',e=>{const dx=(e.changedTouches?.[0]?.clientX||0)-HOME_BANNER.touchX;if(Math.abs(dx)>45)goHomeBanner(HOME_BANNER.index+(dx<0?1:-1),true)},{passive:true});document.addEventListener('visibilitychange',()=>document.hidden?stopHomeBanner():startHomeBanner())}
function renderHomeBanners(items){items=withPinnedHomeBannerV281019(items);items=Array.isArray(items)?items.filter(x=>x&&x.title&&x.desktopImage):[];if(!items.length)return;const sig=JSON.stringify(items.map(x=>[x.sort,x.title,x.subtitle,x.buttonText,x.buttonUrl,x.desktopImage,x.mobileImage]));if(sig===HOME_BANNER.sig)return;HOME_BANNER.sig=sig;HOME_BANNER.items=items;HOME_BANNER.index=0;const track=$('#homeBannerTrack'),dots=$('#homeBannerDots');if(track)track.innerHTML=items.map(homeBannerMarkup).join('');if(dots)dots.innerHTML=items.map((_,i)=>`<button type="button" data-home-banner-dot="${i}" class="${i===0?'on':''}" aria-label="切換到第 ${i+1} 張" aria-current="${i===0?'true':'false'}"></button>`).join('');$('#homeBannerPrev')?.classList.toggle('hidden',items.length<2);$('#homeBannerNext')?.classList.toggle('hidden',items.length<2);$('#homeBannerProgress')?.classList.toggle('hidden',items.length<2);bindHomeBanner();goHomeBanner(0);startHomeBanner()}
function bootHomeBanners(){const boot=inlineJson('homeBannerBoot');const items=Array.isArray(boot?.items)?boot.items:[];if(items.length)renderHomeBanners(items)}
function applyHomeBannerSettings(settings){const items=parseHomeBannerData(settings?.hero_banners_data);if(items.length)renderHomeBanners(items)}
if(!S.deviceId){S.deviceId='web_'+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('wanye:deviceId',S.deviceId)}
const mocks=[{id:'m1',name:'Pokémon Center 原創商品',price:1280,category:'娃娃',tags:'寶可夢 Pokémon',isNew:true,type:'預購'},{id:'m2',name:'航海王 景品公仔',price:880,category:'景品',tags:'航海王',isNew:true,type:'預購'},{id:'m3',name:'人氣 PVC 收藏公仔',price:3980,category:'PVC',tags:'PVC',type:'預購'}];
function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function money(v){return 'NT$ '+Math.round(Number(v||0)).toLocaleString('zh-TW')}
function productId(p){return String(p?.id||p?.productId||p?.row||p?.name||'')}
function rawImg(p){return p&&(p.imageUrl||p.image||p.cover||p.thumbnail)||''}
function thumbUrl(url,size=520){url=String(url||'').trim();if(!url)return'';const target=Math.max(180,Math.min(1200,size));try{const u=new URL(url);if(/drive\.google\.com/i.test(u.hostname)){let id=u.searchParams.get('id')||'';const m=u.pathname.match(/\/file\/d\/([^/]+)/);if(!id&&m)id=m[1];if(id)return 'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w'+target;if(/\/thumbnail/i.test(u.pathname)){u.searchParams.set('sz','w'+target);return u.toString()}}}catch(e){}return url}
function imageMarkup(p,size=520,unused='',eager=false){const u=thumbUrl(rawImg(p),size),alt=esc(p?.name||p?.title||'圖片');const ph='<div class="media-placeholder"><span class="media-placeholder-mark">PN</span><small>PLAY NIGHT TOY</small></div>';if(!u)return ph;return `<img ${eager?'loading="eager" fetchpriority="high"':'loading="lazy" fetchpriority="low"'} decoding="async" width="${size}" height="${size}" src="${esc(u)}" alt="${alt}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="media-placeholder" hidden><span class="media-placeholder-mark">PN</span><small>PLAY NIGHT TOY</small></div>`}
function dateText(v){if(!v)return'';const d=new Date(v);return isNaN(d)?String(v):d.toLocaleDateString('zh-TW',{month:'2-digit',day:'2-digit'})}
function dateTimeText(v){if(!v)return'';const d=new Date(v);return isNaN(d)?String(v):d.toLocaleString('zh-TW',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}
function isNoDeadlineProductV281029(p){const s=[p?.ip,p?.tags,p?.source,p?.platform,p?.name,p?.title,p?.type].filter(Boolean).join(' ').toLowerCase();return /寶可夢|pokemon|pokémon|ポケモン/.test(s)||/淘寶|淘宝|taobao/.test(s)||/問價/.test(p?.tags||'')&&!p?.closeDate}
function isFrontendClosedV281029(p){return !!p?.isClosed&&!isNoDeadlineProductV281029(p)}
function isClosing(p){if(isNoDeadlineProductV281029(p)||isFrontendClosedV281029(p))return false;const raw=p?.closeDate||p?.deadline||p?.orderCloseDate;if(!raw)return false;let d;if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(String(raw)))d=new Date(String(raw)+'T23:59:59');else d=new Date(raw);if(isNaN(d))return false;const diff=d-Date.now();return diff>=0&&diff<=14*864e5}
function productCloseInfo(p){if(isNoDeadlineProductV281029(p))return{kind:'open',label:'開放購買',date:'',days:null};const raw=p?.closeDate||p?.deadline||p?.orderCloseDate||'';if(!raw){if(p?.isLongTerm||/長期/.test(String(p?.type||'')+' '+String(p?.tags||'')))return{kind:'long',label:'長期接單',date:'',days:null};if(/現貨|直購/.test(String(p?.type||'')))return{kind:'stock',label:'現貨商品',date:'',days:null};return{kind:'pending',label:'結單日待公布',date:'',days:null}}let d;if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(String(raw)))d=new Date(String(raw)+'T23:59:59');else d=new Date(raw);if(isNaN(d))return{kind:'pending',label:'結單日待公布',date:String(raw),days:null};const end=new Date(d.getFullYear(),d.getMonth(),d.getDate(),23,59,59,999),now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),target=new Date(end.getFullYear(),end.getMonth(),end.getDate()),days=Math.round((target-today)/864e5),md=String(end.getMonth()+1).padStart(2,'0')+'/'+String(end.getDate()).padStart(2,'0'),wd='日一二三四五六'[end.getDay()];if(isFrontendClosedV281029(p)||days<0)return{kind:'closed',label:'已結單',date:md+'（'+wd+'）',days};if(days===0)return{kind:'today',label:'今日結單',date:md+'（'+wd+'）',days};if(days===1)return{kind:'urgent',label:'明日結單',date:md+'（'+wd+'）',days};if(days<=3)return{kind:'urgent',label:'剩 '+days+' 天',date:md+'（'+wd+'）',days};if(days<=14)return{kind:'soon',label:'剩 '+days+' 天',date:md+'（'+wd+'）',days};return{kind:'normal',label:'結單日',date:md+'（'+wd+'）',days}}
function productCloseMarkup(p,compact=false){const x=productCloseInfo(p);return `<div class="product-close ${x.kind} ${compact?'compact':''}"><span class="product-close-label">${esc(x.label)}</span>${x.date?`<strong>${esc(x.date)}</strong>`:''}</div>`}

function getIp(p){if(p?.ip)return p.ip;const t=((p?.tags||'')+' '+(p?.name||'')).toLowerCase();const pairs=[['寶可夢',['寶可夢','pokemon','pokémon','皮卡丘']],['航海王',['航海王','海賊王','one piece','魯夫','索隆','香吉士']],['七龍珠',['七龍珠','dragon ball','悟空']],['三麗鷗',['三麗鷗','sanrio','大耳狗','酷洛米']],['戰鬥陀螺',['beyblade','戰鬥陀螺']],['Re:ZERO',['re:zero','從零開始']]];for(const [n,ks] of pairs)if(ks.some(k=>t.includes(k.toLowerCase())))return n;return ''}
function normalizeProducts(d){const c=d&&d.commerce?d.commerce:d||{};for(const k of ['items','products','featured','latest'])if(Array.isArray(c[k]))return c[k].filter(x=>x&&x.name);return Array.isArray(d)?d.filter(x=>x&&x.name):[]}
function genericItems(data,keys){if(Array.isArray(data))return data;data=data||{};for(const k of keys)if(Array.isArray(data[k]))return data[k];if(data.overview)return genericItems(data.overview,keys);return[]}
function toast(msg){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=msg;t.classList.remove('hidden');clearTimeout(t._tm);t._tm=setTimeout(()=>t.classList.add('hidden'),2200)}
function syncCounts(){$$('[data-fav-count]').forEach(e=>e.textContent=S.favorites.size);$$('[data-recent-count]').forEach(e=>e.textContent=S.recent.length);$$('[data-cart-count]').forEach(e=>{e.textContent=S.cart.length;e.classList.toggle('hidden',!S.cart.length)})}
function saveFav(){localStorage.setItem('wanye:favs',JSON.stringify([...S.favorites]));syncCounts()}
function saveRecent(){localStorage.setItem('wanye:recent',JSON.stringify(S.recent.slice(0,30)));syncCounts()}
function saveCart(){localStorage.setItem('wanye:cart',JSON.stringify(S.cart));localStorage.setItem('wanye:cartItems',JSON.stringify(S.cartItems||{}));syncCounts()}
function persistentGet(key,maxAge=21600000){try{const x=JSON.parse(localStorage.getItem(key)||'null');return x&&Date.now()-x.t<maxAge?x.v:null}catch(e){return null}}
function persistentSet(key,v){try{localStorage.setItem(key,JSON.stringify({t:Date.now(),v}))}catch(e){}}
async function rpcRead(a,args=[]){if(!window.WANYE_RPC)throw new Error('RPC 未載入');return WANYE_RPC.read(a,args,30000)}
async function rpcWrite(a,args=[]){if(!window.WANYE_RPC)throw new Error('RPC 未載入');return WANYE_RPC.write(a,args,18000)}
async function swr(key,render,loader,maxAge=604800000){const stale=persistentGet(key,maxAge);if(stale){render(stale);hidePageLoader()}try{const v=await loader();persistentSet(key,v);render(v);hidePageLoader();return v}catch(e){hidePageLoader();if(!stale)throw e;return stale}}
function addGlobalUi(){if($('.backdrop'))return;const lineUrl=esc(window.WANWAN_OFFICIAL_LINE_URL||'https://lin.ee/sUCSbJV');document.body.insertAdjacentHTML('beforeend',`<div class="backdrop hidden" data-close-ui></div><div class="global-search hidden"><input id="globalSearchInput" placeholder="搜尋商品、作品、角色…"><div class="search-actions"><button class="btn soft" data-close-ui>取消</button><button class="btn blue" id="globalSearchGo">搜尋商城</button></div></div><aside class="cart-drawer hidden"><div class="drawer-head"><h3>我的購物車</h3><button class="drawer-close" data-close-ui>×</button></div><div class="cart-list" id="cartList"></div><div class="drawer-total"><span>商品總額</span><span id="cartTotal">NT$ 0</span></div><div id="cartCheckout" class="cart-checkout"></div><div class="cart-drawer-actions"><a class="btn soft cart-shop-btn" href="./shop.html">繼續逛商城</a><button class="btn primary cart-checkout-open" type="button" data-cart-checkout>確認結帳</button></div></aside><section id="productModal" class="product-modal hidden" aria-modal="true"></section><a class="customer-service-fab" href="${lineUrl}" target="_blank" rel="noopener"><span class="line-service-mark">LINE</span><span class="line-service-text"><b>聯絡客服</b><small>官方 LINE</small></span></a>`)}
function closeUi(){$('.backdrop')?.classList.add('hidden');$('.global-search')?.classList.add('hidden');$('.cart-drawer')?.classList.add('hidden');$('#productModal')?.classList.add('hidden');document.body.classList.remove('modal-open','cart-open')}
const DAILY_KUJI_UI_VERSION='kuji-281027';
function taipeiDayKey(){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}}
function dailyKujiPrize(){const table=[['A賞',1,'大吉','DAIKICHI','大吉｜今天手氣最強','稀有度最高的一張，今天的收藏運直接拉滿。'],['B賞',1,'吉','KICHI','吉｜好運命中','今天適合把握真正想收藏的東西。'],['C賞',1,'吉','KICHI','吉｜好運靠近','看到喜歡的商品，可以相信第一眼的直覺。'],['D賞',1,'吉','KICHI','吉｜今天會挑','今天的選物眼光不錯，容易挑到對的收藏。'],['E賞',6,'中吉','CHUKICHI','中吉｜收藏運上升','新品、限定與想補的收藏都值得多看幾眼。'],['F賞',8,'中吉','CHUKICHI','中吉｜穩定好手氣','慢慢逛會比急著決定更容易遇到好東西。'],['G賞',10,'小吉','SHOKICHI','小吉｜小驚喜靠近','今天的小確幸可能藏在你平常沒注意的商品裡。'],['H賞',14,'小吉','SHOKICHI','小吉｜尋寶日','多翻幾個分類，容易遇到意外喜歡的角色。'],['I賞',18,'末吉','SUEKICHI','末吉｜先收藏再說','今天看到喜歡的先收藏，晚點再回來看也不遲。'],['J賞',20,'末吉','SUEKICHI','末吉｜享受尋寶','今天先享受逛店的樂趣，好運可能晚一點出現。']];const pool=[];table.forEach(([grade,count,jp,en,title,text])=>{for(let i=0;i<count;i++)pool.push({grade,jp,en,title,text,count})});let n;if(globalThis.crypto?.getRandomValues){const a=new Uint32Array(1),limit=Math.floor(4294967296/pool.length)*pool.length;let v;do{crypto.getRandomValues(a);v=a[0]}while(v>=limit);n=v%pool.length}else n=Math.floor(Math.random()*pool.length);return Object.assign({poolIndex:n+1,total:80},pool[n])}
function dailyKujiAudio(kind,intensity=1){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=window.__wanyeKujiAC||(window.__wanyeKujiAC=new AC());ac.resume();const now=ac.currentTime;if(kind==='tear'){const burst=(delay=0,dur=.055,amp=.11,freq=1450)=>{const len=Math.max(64,Math.floor(ac.sampleRate*dur)),buf=ac.createBuffer(1,len,ac.sampleRate),data=buf.getChannelData(0);let last=0;for(let i=0;i<len;i++){const n=(Math.random()*2-1),crackle=Math.random()>.82?(Math.random()*2-1)*.9:0;last=.72*last+.28*(n+crackle);data[i]=last*(1-i/len)}const src=ac.createBufferSource(),bp=ac.createBiquadFilter(),g=ac.createGain();src.buffer=buf;bp.type='bandpass';bp.frequency.value=freq+Math.random()*700;bp.Q.value=.75;const st=now+delay;g.gain.setValueAtTime(.001,st);g.gain.exponentialRampToValueAtTime(Math.max(.02,amp*intensity),st+.006);g.gain.exponentialRampToValueAtTime(.001,st+dur);src.connect(bp).connect(g).connect(ac.destination);src.start(st)};burst(0,.045,.105,1300);burst(.038,.05,.085,1850);if(intensity>.75)burst(.082,.06,.07,2400)}else if(kind==='peel'){[0,.045,.09,.135].forEach((d,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(115-i*8,now+d);o.frequency.exponentialRampToValueAtTime(72,now+d+.07);g.gain.setValueAtTime(.001,now+d);g.gain.exponentialRampToValueAtTime(.035,now+d+.006);g.gain.exponentialRampToValueAtTime(.001,now+d+.075);o.connect(g).connect(ac.destination);o.start(now+d);o.stop(now+d+.08)})}else{[523.25,659.25,783.99,1046.5].forEach((freq,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=i===3?'triangle':'sine';o.frequency.value=freq;const st=now+i*.075;g.gain.setValueAtTime(.001,st);g.gain.exponentialRampToValueAtTime(.105,st+.018);g.gain.exponentialRampToValueAtTime(.001,st+.46);o.connect(g).connect(ac.destination);o.start(st);o.stop(st+.48)})}}catch(e){}}
function closeDailyKuji(){const e=$('#dailyKujiOverlay');if(e)e.remove();document.body.classList.remove('daily-kuji-open')}
function armDailyKujiResult(box){if(!box)return null;if(box._dailyPrize)return box._dailyPrize;const day=taipeiDayKey();let p=null;try{const saved=JSON.parse(localStorage.getItem('wanye:dailyKujiResult:'+day)||'null');if(saved&&saved.grade&&saved.jp)p=saved}catch(e){}if(!p){p=dailyKujiPrize();try{localStorage.setItem('wanye:dailyKujiResult:'+day,JSON.stringify(p))}catch(e){}}box._dailyPrize=p;const g=box.querySelector('[data-daily-grade]'),j=box.querySelector('[data-daily-jp]'),en=box.querySelector('[data-daily-en]'),t=box.querySelector('[data-daily-title]'),d=box.querySelector('[data-daily-text]'),serial=box.querySelector('[data-daily-serial]');if(g){const gm=String(p.grade||'').match(/^([A-Z])(?:賞)?$/i);if(gm)g.innerHTML='<span>'+esc(gm[1].toUpperCase())+'</span><em>賞</em>';else g.textContent=p.grade}if(j)j.textContent=p.jp;if(en)en.textContent=p.en||'';if(t)t.textContent=p.title;if(d)d.textContent=p.text;if(serial)serial.textContent=String(p.poolIndex).padStart(2,'0')+'/80';box.dataset.prizeLocked='1';box.dataset.grade=String(p.grade||'').replace('賞','');return p}
function setDailyTearProgress(box,p,play=true){p=Math.max(0,Math.min(1,p));box.style.setProperty('--tear-progress',(p*100).toFixed(2)+'%');box.style.setProperty('--kuji-reveal',p.toFixed(4));box.dataset.tearProgress=String(p);box.classList.toggle('peeling',p>.012&&p<.995);box.classList.toggle('reveal-top',p>.01);box.classList.toggle('reveal-grade',p>.08);box.classList.toggle('reveal-fortune',p>.40);box.classList.toggle('reveal-english',p>.72);box.classList.toggle('reveal-detail',p>.84);const w=Number(box._kujiTicketWidth||0);if(w)box.style.setProperty('--tear-x',(w*p).toFixed(1)+'px');const result=box.querySelector('[data-daily-result]');if(result){result.hidden=false;box.classList.toggle('result-visible',p>.01||box.classList.contains('finishing')||box.classList.contains('revealed'))}const mobile=matchMedia('(max-width:620px)').matches,steps=Number(box.dataset.tearSteps||0),stepCount=mobile?4:14,next=Math.floor(p*stepCount);if(play&&next>steps){if(mobile){try{if(navigator.vibrate&&next>=2)navigator.vibrate(2)}catch(e){}}else{for(let i=steps;i<next;i++)setTimeout(()=>dailyKujiAudio('tear',.38+.32*(i/stepCount)),(i-steps)*18);try{if(navigator.vibrate&&next>steps)navigator.vibrate(next>=10?[4,3]:2)}catch(e){}}box.dataset.tearSteps=String(next)}}
function autoPeelDailyKuji(box){if(!box||box.classList.contains('revealed')||box.classList.contains('finishing')||box.classList.contains('auto-peeling'))return;armDailyKujiResult(box);const from=Number(box.dataset.tearProgress||0),started=performance.now(),duration=1650;box.classList.add('auto-peeling');const tick=now=>{const t=Math.min(1,(now-started)/duration),e=1-Math.pow(1-t,2.15),p=from+(1-from)*e;setDailyTearProgress(box,p,true);if(t<1)requestAnimationFrame(tick);else{box.classList.remove('auto-peeling');revealDailyKuji()}};requestAnimationFrame(tick)}
function initDailyKujiTear(box){const handle=box.querySelector('[data-daily-kuji-tear]'),ticket=box.querySelector('.kuji-book');if(!handle||!ticket)return;let dragging=false,moved=false,startX=0,startP=0,pendingP=null,raf=0;const mobile=matchMedia('(max-width:620px)').matches;const measure=()=>{box._kujiTicketWidth=Math.max(1,ticket.getBoundingClientRect().width);return box._kujiTicketWidth};const distance=()=>Math.max(145,Number(box._kujiTicketWidth||measure())*(mobile?.82:.88));const flush=()=>{raf=0;if(pendingP==null)return;const p=pendingP;pendingP=null;setDailyTearProgress(box,p,true);if(p>=.995){dragging=false;box.classList.remove('dragging');revealDailyKuji()}};const down=e=>{if(box.classList.contains('revealed')||box.classList.contains('auto-peeling'))return;armDailyKujiResult(box);measure();dragging=true;moved=false;startX=e.clientX;startP=Number(box.dataset.tearProgress||0);handle.setPointerCapture?.(e.pointerId);box.classList.add('dragging');if(!mobile)dailyKujiAudio('tear',.28);e.preventDefault()};const move=e=>{if(!dragging)return;const dx=Math.max(0,e.clientX-startX);if(dx>3)moved=true;pendingP=Math.max(startP,Math.min(1,startP+dx/distance()));if(!raf)raf=requestAnimationFrame(flush);e.preventDefault()};const up=e=>{if(!dragging)return;if(raf){cancelAnimationFrame(raf);raf=0}if(pendingP!=null){setDailyTearProgress(box,pendingP,false);pendingP=null}dragging=false;box.classList.remove('dragging');const p=Number(box.dataset.tearProgress||0);if(p>=.995)revealDailyKuji();else{box.classList.add('snapback');setDailyTearProgress(box,0,false);box.dataset.tearSteps='0';setTimeout(()=>box.classList.remove('snapback'),220)}try{handle.releasePointerCapture?.(e.pointerId)}catch(_){}};handle.addEventListener('pointerdown',down);handle.addEventListener('pointermove',move,{passive:false});handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);handle.addEventListener('click',e=>{e.preventDefault()});measure();setDailyTearProgress(box,0,false);window.addEventListener('resize',()=>{if(document.body.contains(box)){measure();setDailyTearProgress(box,Number(box.dataset.tearProgress||0),false)}},{passive:true,once:true})}

function revealDailyKuji(){const box=$('#dailyKujiOverlay');if(!box||box.classList.contains('revealed')||box.classList.contains('finishing'))return;const p=armDailyKujiResult(box),day=taipeiDayKey(),result=box.querySelector('[data-daily-result]');if(result)result.hidden=false;box.classList.add('result-visible','finishing');setDailyTearProgress(box,1,true);dailyKujiAudio('peel');setTimeout(()=>{box.classList.remove('finishing','tearing','dragging');box.classList.add('revealed');try{localStorage.setItem('wanye:dailyKujiResult:'+day,JSON.stringify(p))}catch(e){}dailyKujiAudio('win');try{navigator.vibrate?.([18,35,28])}catch(e){}},420)}
function showDailyKujiIfNeeded(force=false){const day=taipeiDayKey(),shownStamp=day+'|'+DAILY_KUJI_UI_VERSION;try{if(!force&&localStorage.getItem('wanye:dailyKujiShown')===shownStamp)return;localStorage.setItem('wanye:dailyKujiShown',shownStamp)}catch(e){}if($('#dailyKujiOverlay'))return;document.body.insertAdjacentHTML('beforeend',`<div id="dailyKujiOverlay" class="daily-kuji-overlay lucky-kuji-v6" role="dialog" aria-modal="true" aria-label="頑夜手氣賞" style="--tear-progress:0%;--tear-x:0px"><div class="daily-kuji-stage"><button class="daily-kuji-close" type="button" data-daily-kuji-close aria-label="關閉">×</button><div class="daily-kuji-heading"><span>PLAY NIGHT TOY</span><b>LUCKY KUJI</b><small>頑夜手氣賞</small></div><div class="kuji-book"><section class="kuji-left-panel"><div class="kuji-side-strip"><span>ここから<br>ゆっくり<br>めくる</span></div><div class="kuji-white-card"><div class="kuji-member-bubble">頑夜<br>會員專用</div><div class="kuji-card-copy"><b>頑夜手氣賞</b><strong>PLAY NIGHT LUCKY KUJI</strong><p>每日一次・按住最左側 OPEN，把籤紙一路往右撕開</p><div class="kuji-campaign"><span>DAILY LUCK CAMPAIGN</span><b>${day.replace(/-/g,'.')}</b></div></div><div class="kuji-qr-look" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="kuji-number-box"><span>LUCKY TICKET NUMBER</span><b>PN-${day.replace(/-/g,'').slice(2)}-001</b></div></div></section><section class="kuji-right-panel"><div class="daily-kuji-result kuji-result-ticket-v27" data-daily-result hidden aria-live="polite"><div class="kuji-v27-head"><span>頑夜手氣賞</span><b>結果確認票</b></div><div class="kuji-v27-main"><div class="kuji-v27-grade"><strong data-daily-grade><span>?</span><em>賞</em></strong></div><div class="kuji-v27-copy"><small>今日運勢</small><span data-daily-jp>—</span><b data-daily-en>FORTUNE</b><h3 data-daily-title>等待揭曉</h3></div></div><div class="kuji-v27-foot"><span data-daily-text></span><b>PLAY NIGHT TOY · <i data-daily-serial>--/80</i></b></div></div><div class="kuji-inner-cover"><div class="kuji-inner-cover-top"><span>頑夜手氣賞</span><b>MEMBER USE</b></div><div class="kuji-inner-cover-center"><strong>賞</strong><span>撕開後確認今日結果</span></div><div class="kuji-inner-cover-foot"><b>PLAY NIGHT TOY</b><span>NOT FOR SALE</span></div></div></section><div class="daily-kuji-peel-edge" aria-hidden="true"><span></span><i></i></div><button class="daily-kuji-tear" type="button" data-daily-kuji-tear aria-label="按住籤紙最左側往右慢慢撕開"><span class="daily-kuji-tear-arrow">›</span><b>OPEN</b><small>往右撕</small></button></div><div class="daily-kuji-foot"><span>80 抽制・A～J 賞</span><b>按住最左側 OPEN，往右拖到最右側再放開</b></div></div></div>`);document.body.classList.add('daily-kuji-open');const o=$('#dailyKujiOverlay');o.addEventListener('click',e=>{if(e.target.closest('[data-daily-kuji-close]'))closeDailyKuji()});armDailyKujiResult(o);const r=o.querySelector('[data-daily-result]');if(r)r.hidden=false;initDailyKujiTear(o)}

function ensurePageLoader(){if($('#pageLoader'))return;document.body.insertAdjacentHTML('beforeend','<div id="pageLoader" class="page-loader hidden"><div class="page-loader-card"><img src="./assets/logo.png?v=281240a" alt="頑夜 TOY" width="72" height="72"><div class="page-loader-spinner"></div><strong id="pageLoaderTitle">正在載入</strong><span id="pageLoaderText">正在同步最新資料</span></div></div>')}
function showPageLoader(page){ensurePageLoader();const e=$('#pageLoader'),title=$('#pageLoaderTitle'),text=$('#pageLoaderText');const map={home:'正在準備首頁',shop:'正在載入商城',online:'正在同步線上抽',activities:'正在整理活動',kuji:'正在讀取配率',member:'正在開啟會員中心'};title.textContent=map[page]||'正在載入';text.textContent='正在同步最新資料';e.classList.remove('hidden');clearTimeout(showPageLoader._t1);clearTimeout(showPageLoader._t2);showPageLoader._t1=setTimeout(()=>{if(!e.classList.contains('hidden'))text.textContent='資料較多，正在整理商品與圖片'},1800);showPageLoader._t2=setTimeout(()=>{if(!e.classList.contains('hidden'))text.textContent='快完成了，正在確認最新狀態'},5200)}
function hidePageLoader(){const e=$('#pageLoader');if(!e)return;clearTimeout(showPageLoader._t1);clearTimeout(showPageLoader._t2);e.classList.add('hidden')}
async function loadStaticJson(url){try{const r=await fetch(url,{cache:'default'});return r.ok?await r.json():null}catch(e){return null}}
async function loadActivityBootstrap(){const inline=inlineJson('activitiesBootData');if(inline&&Array.isArray(inline.items)){S.activities=inline.items;return inline}const d=await loadStaticJson('./activities-snapshot-v287.json?v=281013');const out=d&&Array.isArray(d.items)?d:{items:[],counts:{}};S.activities=out.items;return out}
function normalizeActivityAnnouncement(a){a=a||{};const rawLink=String(a.linkUrl||a.url||'').trim(),fallback=String(a.extra||'').trim(),validLink=/^(https?:\/\/|\.\/|\/)/i.test(rawLink)?rawLink:((/^(https?:\/\/|\.\/|\/)/i.test(fallback))?fallback:''),countKnown=['signupQty','signupCount','registeredCount'].some(k=>a[k]!==undefined&&a[k]!==null&&a[k]!==''),count=countKnown?Math.max(0,Number(a.signupQty??a.signupCount??a.registeredCount??0)):null,limitKnown=a.signupLimit!==undefined&&a.signupLimit!==null&&a.signupLimit!=='',limit=limitKnown?Math.max(0,Number(a.signupLimit||0)):0,remainingKnown=(a.signupRemaining!==undefined&&a.signupRemaining!==null&&a.signupRemaining!=='')||(a.remainingSlots!==undefined&&a.remainingSlots!==null&&a.remainingSlots!==''),remaining=remainingKnown?Math.max(0,Number(a.signupRemaining??a.remainingSlots??0)):(countKnown&&limit?Math.max(0,limit-count):null);return{id:a.id||a.activityId||'',activityId:a.id||a.activityId||'',name:a.title||a.name||'頑夜活動',title:a.title||a.name||'頑夜活動',description:a.description||a.note||'',note:a.signupNote||a.note||'',imageUrl:a.imageUrl||a.image||'',type:a.raffleEnabled?'抽獎活動':'門市活動',location:a.location||a.venue||'頑夜 TOY',status:a.signupClosed?'報名截止':'開放中',closed:!!a.closed,startAt:a.startDate||a.startAt||'',endAt:a.endDate||a.endAt||'',url:validLink,link:validLink,signupEnabled:a.signupEnabled!==undefined?!!a.signupEnabled:false,signupLimit:limit,signupCount:count,registeredCount:count,remainingSlots:remaining,signupFee:Number(a.signupFee||0),fee:Number(a.signupFee||0),paymentMode:a.paymentMode||'free',signupDeadline:a.signupDeadline||'',signupClosed:!!a.signupClosed,raffleEnabled:!!a.raffleEnabled,raffleSignupPeople:Number(a.raffleSignupPeople||0),buttonText:a.buttonText||'查看詳情',_signupCountKnown:countKnown,_signupLimitKnown:limitKnown,_signupRemainingKnown:remainingKnown}}
function mergeActivityLiveItemsV281015(items){const previous=new Map((S.activities||[]).map(x=>[String(x.id||x.activityId||''),x]));return (Array.isArray(items)?items:[]).map(x=>{const id=String(x.id||x.activityId||''),old=previous.get(id);if(!old)return x;const out=Object.assign({},old,x);if(!x._signupCountKnown){const oldCount=Math.max(0,Number(old.signupCount??old.registeredCount??0));out.signupCount=oldCount;out.registeredCount=oldCount}if(!x._signupLimitKnown&&old.signupLimit!==undefined)out.signupLimit=Math.max(0,Number(old.signupLimit||0));if(!x._signupRemainingKnown){const lim=Math.max(0,Number(out.signupLimit||0)),cnt=Math.max(0,Number(out.signupCount??out.registeredCount??0));out.remainingSlots=lim?Math.max(0,lim-cnt):(old.remainingSlots??0)}if(x.signupEnabled===false&&old.signupEnabled===true&&!x._signupLimitKnown)out.signupEnabled=true;if(!x.signupFee&&old.signupFee)out.signupFee=old.signupFee;if(!x.fee&&old.fee)out.fee=old.fee;if((!x.paymentMode||x.paymentMode==='free')&&old.paymentMode)out.paymentMode=old.paymentMode;return out})}
function activityItemsFromPublic(raw){const a=Array.isArray(raw?.announcements)?raw.announcements:[];return mergeActivityLiveItemsV281015(a.filter(x=>x&&x.enabled!==false).map(normalizeActivityAnnouncement))}

async function loadClosingBootstrap(offset=0){const d=await loadStaticJson('./closing-products-v2851.json?v=2874');const all=Array.isArray(d?.items)?d.items.filter(isClosing):[];const items=all.slice(offset,offset+PAGE_SIZE);const cats=[...new Set(all.map(x=>x.category).filter(Boolean))].sort();const ips=[...new Set(all.map(getIp).filter(Boolean))].sort();return {ok:true,items,total:all.length,nextOffset:offset+items.length,hasMore:offset+items.length<all.length,categories:cats,ips,counts:{all:Number(d?.publicCount||all.length),closing:all.length,new:all.filter(x=>x.isNew).length}}}
function inlineJson(id){try{const e=document.getElementById(id);return e?JSON.parse(e.textContent||'null'):null}catch(e){return null}}
function buildShopIndex(items){const all=Array.isArray(items)?items:[],byCat=new Map(),byIp=new Map(),modes={new:[],closing:[],direct:[],long:[]},cats=new Set(),ips=new Set();all.forEach(p=>{p._hay=[p.name,p.tags,p.category,p.type,p.ip].filter(Boolean).join(' ').toLowerCase();if(p.category){cats.add(p.category);if(!byCat.has(p.category))byCat.set(p.category,[]);byCat.get(p.category).push(p)}const ip=getIp(p);if(ip){p.ip=ip;ips.add(ip);if(!byIp.has(ip))byIp.set(ip,[]);byIp.get(ip).push(p)}if(p.isNew)modes.new.push(p);if(isClosing(p))modes.closing.push(p);if(/現貨|直購/.test(String(p.type||'')))modes.direct.push(p);if(p.isLongTerm)modes.long.push(p)});return{all,byCat,byIp,modes,categories:[...cats].sort(),ips:[...ips].sort(),counts:{all:all.length,new:modes.new.length,closing:modes.closing.length,direct:modes.direct.length,long:modes.long.length}}}
async function loadShopStatic(){if(S.shopIndex&&!S.shopStaticDegraded)return S.shopIndex;let d=S.shopStatic;if(!d||S.shopStaticDegraded){d=await loadStaticJson('./shop-fast-v287.json?v=281022');if(d&&Array.isArray(d.items)&&d.items.length){S.shopStatic=d;S.shopStaticDegraded=false}else{const boot=inlineJson('shopBootData'),items=normalizeProducts(boot);S.shopStatic={items};S.shopStaticDegraded=true}}S.shopIndex=buildShopIndex(S.shopStatic.items||[]);return S.shopIndex}
async function fetchLiveShopV281015(q){try{return await rpcRead('getPublicV283ShopLite',[q])}catch(e){return await rpcRead('getPublicV28ShopLite',[q])}}
async function loadOnlineStatic(){if(S.onlineStatic)return S.onlineStatic;const d=await loadStaticJson('./online-snapshot-v286.json?v=2874');S.onlineStatic=d&&Array.isArray(d.regular)?d:{regular:[],japan:[],counts:{regular:0,japan:0}};return S.onlineStatic}
function productCreatedMsV281022(x){const raw=String(x?.createdAt||'').trim();if(raw){let t=Date.parse(raw);if(!Number.isNaN(t))return t;if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(raw)){t=Date.parse(raw+'T00:00:00+08:00');if(!Number.isNaN(t))return t}}const fallback=Date.parse(String(x?.updatedAt||''));return Number.isNaN(fallback)?0:fallback}
function localProductSort(items,sort){items=items.slice();const row=x=>Number(x?.rowOrder||x?.row||0);if(sort==='priceAsc')items.sort((a,b)=>Number(a.price||0)-Number(b.price||0));else if(sort==='priceDesc')items.sort((a,b)=>Number(b.price||0)-Number(a.price||0));else if(sort==='closing')items.sort((a,b)=>(Date.parse(a.closeDate||'')||8640000000000000)-(Date.parse(b.closeDate||'')||8640000000000000));else items.sort((a,b)=>(productCreatedMsV281022(b)-productCreatedMsV281022(a))||(row(b)-row(a)));return items}
function mergeProductListsV281022(...lists){const map=new Map();lists.flat().forEach(p=>{if(!p)return;const id=productId(p);if(!id)return;map.set(id,Object.assign({},map.get(id)||{},p))});return [...map.values()]}
async function fetchNewestShopWindowV281022(q){q=Object.assign({},q||{});if((q.sort||'new')!=='new'||Number(q.offset||0)>0)return fetchLiveShopV281015(q);const requested=Math.max(PAGE_SIZE,Number(q.limit||PAGE_SIZE)),probeLimit=Math.max(64,requested),first=await fetchLiveShopV281015(Object.assign({},q,{offset:0,limit:probeLimit})),firstItems=normalizeProducts(first),total=Math.max(Number(first?.total||0),firstItems.length);let tail=null,tailItems=[];if(total>firstItems.length){const tailOffset=Math.max(0,total-Math.max(80,probeLimit));if(tailOffset>0){try{tail=await fetchLiveShopV281015(Object.assign({},q,{offset:tailOffset,limit:Math.max(80,probeLimit)}));tailItems=normalizeProducts(tail)}catch(e){}}}const merged=localProductSort(mergeProductListsV281022(firstItems,tailItems),'new'),page=merged.slice(0,requested);return Object.assign({},first||{},tail||{},{items:page,total:total||page.length,nextOffset:page.length,hasMore:(total||page.length)>page.length,categories:first?.categories||tail?.categories||[],ips:first?.ips||tail?.ips||[],counts:first?.counts||tail?.counts||{}})}
function staticShopData(q){q=q||{};const idx=S.shopIndex||buildShopIndex(S.shopStatic?.items||[]),mode=q.mode||'all',pools=[];if(q.category)pools.push(idx.byCat.get(q.category)||[]);if(q.ip)pools.push(idx.byIp.get(q.ip)||[]);if(mode!=='all'&&idx.modes[mode])pools.push(idx.modes[mode]);let base=pools.length?pools.reduce((a,b)=>a.length<=b.length?a:b):idx.all,ids=Array.isArray(q.ids)?new Set(q.ids.map(String)):null,needle=String(q.q||'').trim().toLowerCase();let list=base.filter(p=>{if(ids&&!ids.has(productId(p)))return false;if(q.category&&p.category!==q.category)return false;if(q.ip&&getIp(p)!==q.ip)return false;if(mode==='new'&&!p.isNew)return false;if(mode==='closing'&&!isClosing(p))return false;if(mode==='direct'&&!/現貨|直購/.test(String(p.type||'')))return false;if(mode==='long'&&!p.isLongTerm)return false;if(needle&&!(p._hay||'').includes(needle))return false;return true});list=localProductSort(list,q.sort||'new');const off=Math.max(0,Number(q.offset||0)),page=list.slice(off,off+PAGE_SIZE);return{ok:true,items:page,total:list.length,nextOffset:off+page.length,hasMore:off+page.length<list.length,categories:idx.categories,ips:idx.ips,counts:idx.counts}}
function applyOnlineState(d){d=d||{};if(Array.isArray(d.regular)&&d.regular.length)S.onlineDraws=d.regular;if(Array.isArray(d.japan))S.japanDraws=d.japan}

function idleTask(fn){if('requestIdleCallback'in window)requestIdleCallback(()=>fn(),{timeout:1800});else setTimeout(fn,420)}
function defaultShopCacheKey(){return 'wanye:v283:shop:'+JSON.stringify({q:'',ip:'',cat:'',mode:'all',sort:'new'})}
async function warmShopCache(){if(document.body.dataset.page==='shop'||persistentGet(defaultShopCacheKey(),604800000))return;try{const q={offset:0,limit:PAGE_SIZE,sort:'new',q:'',category:'',ip:'',mode:'all'};let d;try{d=await rpcRead('getPublicV283ShopLite',[q])}catch(e){d=await rpcRead('getPublicV28ShopLite',[q])}if(d)persistentSet(defaultShopCacheKey(),d)}catch(e){}}
function openSearch(){addGlobalUi();$('.backdrop').classList.remove('hidden');$('.global-search').classList.remove('hidden');setTimeout(()=>$('#globalSearchInput')?.focus(),30)}
function cartProducts(){return S.cart.map(id=>S.products.find(p=>productId(p)===String(id))||(S.cartItems||{})[id]).filter(Boolean)}
function cartProductEligible(p){return !!p&&!isFrontendClosedV281029(p)&&String(p.category||'').toUpperCase()!=='GK'&&(isNoDeadlineProductV281029(p)||/預購/.test(String(p.type||'')))}
function cartEligibility(items){items=Array.isArray(items)?items:cartProducts();const problems=[];if(!items.length)problems.push('購物車目前是空的');if(items.length>20)problems.push('一次最多只能結帳 20 個品項');items.forEach(p=>{if(isFrontendClosedV281029(p))problems.push('「'+(p.name||'商品')+'」已結單');else if(String(p?.category||'').toUpperCase()==='GK')problems.push('「'+(p.name||'商品')+'」為 GK，不能使用購物車結帳');else if(!isNoDeadlineProductV281029(p)&&!/預購/.test(String(p?.type||'')))problems.push('「'+(p.name||'商品')+'」不是一般預購商品')});return{ok:problems.length===0,problems}}
function cartDeposit(total){total=Math.max(0,Number(total||0));return Math.floor((Math.round(total*100)*7+500)/1000)}
function cartPlan(){return document.querySelector('input[name="cartPaymentPlan"]:checked')?.value==='full'?'full':'deposit'}
function cartExpected(items,plan=cartPlan()){return Math.round(items.reduce((sum,p)=>sum+(plan==='full'?Number(p.price||0):cartDeposit(Number(p.price||0))),0)*100)/100}
function memberContactProfile(){const local=readJson('wanye:memberContact',{})||{},d=S.member?.data||{},c=d.profile||d.customer||d.member||{};return{name:c.name||local.name||'',phone:local.phone||c.phone||'',lineId:local.lineId||c.lineId||localStorage.getItem('wanye:rememberLineId')||''}}
function saveMemberContact(p){const old=readJson('wanye:memberContact',{})||{},next=Object.assign({},old,p||{});try{localStorage.setItem('wanye:memberContact',JSON.stringify(next))}catch(e){}return next}
function cartProfile(){const saved=readJson('wanye:shopCheckoutProfile',{})||{};if(!S.memberToken)return saved;const m=memberContactProfile();return{name:m.name||saved.name||'',phone:m.phone||saved.phone||'',lineId:m.lineId||saved.lineId||''}}
function saveCartProfile(p){try{localStorage.setItem('wanye:shopCheckoutProfile',JSON.stringify(p||{}))}catch(e){}}
function renderCart(){const el=$('#cartList');if(!el)return;const items=cartProducts(),elig=cartEligibility(items);el.innerHTML=items.length?items.map(p=>`<div class="cart-item ${cartProductEligible(p)?'':'cart-item-invalid'}"><button class="cart-thumb cart-open" type="button" data-product-open="${esc(productId(p))}">${imageMarkup(p,220)}</button><div class="cart-item-info"><b>${esc(p.name)}</b><small>${money(p.price)}</small>${cartProductEligible(p)?'':`<em>${isFrontendClosedV281029(p)?'已結單':(String(p.category||'').toUpperCase()==='GK'?'GK 不適用購物車':'僅一般預購可結帳')}</em>`}</div><button class="cart-remove" data-cart-remove="${esc(productId(p))}">×</button></div>`).join(''):'<div class="empty-box">購物車目前是空的</div>';$('#cartTotal').textContent=money(items.reduce((a,p)=>a+Number(p.price||0),0));const b=$('[data-cart-checkout]');if(b){b.disabled=!elig.ok;b.textContent=elig.ok?'確認結帳':'目前無法結帳'}const box=$('#cartCheckout');if(box&&!items.length)box.innerHTML=''}
function openCart(){addGlobalUi();renderCart();document.body.classList.add('cart-open');$('.backdrop').classList.remove('hidden');$('.cart-drawer').classList.remove('hidden')}
function openCartCheckout(){const items=cartProducts(),elig=cartEligibility(items),box=$('#cartCheckout');if(!box)return;if(!elig.ok){box.innerHTML=`<div class="cart-checkout-error"><b>請先處理以下商品</b><span>${elig.problems.map(esc).join('<br>')}</span></div>`;toast('購物車內有不能結帳的商品');return}const p=cartProfile(),total=cartExpected(items,'deposit');box.innerHTML=`<div class="cart-checkout-shell"><div class="cart-checkout-head"><div><small>CHECKOUT</small><b>確認結帳資料</b></div><button type="button" data-cart-checkout-close>收起</button></div><div class="cart-plan"><label><input type="radio" name="cartPaymentPlan" value="deposit" checked><span><b>支付訂金</b><small>本次先付 70%，尾款後續支付</small></span></label><label><input type="radio" name="cartPaymentPlan" value="full"><span><b>一次付清</b><small>本次直接支付商品全額</small></span></label></div><div class="cart-pay-summary"><span id="cartPayLabel">本次應付訂金</span><strong id="cartPayAmount">${money(total)}</strong></div><div class="cart-checkout-note">請依頑夜 TOY 提供的付款資訊完成匯款後，再填寫帳號後五碼送出訂單。</div><div class="cart-checkout-form"><label><span>姓名 *</span><input id="cartCustomerName" maxlength="40" value="${esc(p.name||'')}" autocomplete="name"></label><label><span>手機 *</span><input id="cartCustomerPhone" inputmode="tel" maxlength="20" value="${esc(p.phone||'')}" autocomplete="tel"></label><label><span>LINE ID *</span><input id="cartCustomerLine" maxlength="80" value="${esc(p.lineId||'')}"></label><label><span>匯款帳號後五碼 *</span><input id="cartBankLast5" inputmode="numeric" maxlength="5" autocomplete="off"></label><label class="full"><span>實際匯款總額 *</span><input id="cartPaidTotal" type="number" min="1" step="1" inputmode="numeric" value="${Math.round(total)}"></label><label class="full"><span>備註</span><textarea id="cartOrderNote" maxlength="250" placeholder="整筆購物車備註（選填）"></textarea></label></div><div id="cartCheckoutMsg" class="cart-checkout-msg"></div><button class="cart-submit-order" type="button" data-cart-submit>我已匯款，確認送出訂單</button></div>`;box.scrollIntoView({behavior:'smooth',block:'nearest'});updateCartCheckoutTotal()}
function updateCartCheckoutTotal(){const items=cartProducts(),plan=cartPlan(),total=cartExpected(items,plan),amount=$('#cartPayAmount'),label=$('#cartPayLabel'),paid=$('#cartPaidTotal');if(amount)amount.textContent=money(total);if(label)label.textContent=plan==='full'?'本次應付全額':'本次應付訂金';if(paid&&!paid.dataset.touched)paid.value=Math.round(total)}
async function submitCartCheckout(){const items=cartProducts(),elig=cartEligibility(items),msg=$('#cartCheckoutMsg'),btn=$('[data-cart-submit]');if(!elig.ok){if(msg){msg.className='cart-checkout-msg error';msg.textContent=elig.problems.join('；')}return}const plan=cartPlan(),name=$('#cartCustomerName')?.value.trim()||'',phone=$('#cartCustomerPhone')?.value.trim()||'',lineId=$('#cartCustomerLine')?.value.trim()||'',bankLast5=($('#cartBankLast5')?.value||'').replace(/\D/g,''),note=$('#cartOrderNote')?.value.trim()||'',expected=cartExpected(items,plan),totalPaid=Number($('#cartPaidTotal')?.value||0);const fail=t=>{if(msg){msg.className='cart-checkout-msg error';msg.textContent=t}toast(t)};if(!name)return fail('請填寫姓名');if(!/^09\d{8}$/.test(phone.replace(/[\s-]/g,'')))return fail('請填寫正確的手機號碼');if(!lineId)return fail('請填寫 LINE ID');if(!/^\d{5}$/.test(bankLast5))return fail('請填寫匯款帳號後五碼');if(Math.abs(totalPaid-expected)>.009)return fail('實際匯款總額需等於 '+money(expected));const cid='CART-'+Date.now()+'-'+Math.random().toString(36).slice(2,9),payload={cartRequestId:cid,name,phone:phone.replace(/[\s-]/g,''),lineId,bankLast5,note,paymentPlan:plan,totalPaid,items:items.map(p=>({productId:productId(p),qty:1,variantName:'',paidAmount:plan==='full'?Number(p.price||0):cartDeposit(Number(p.price||0))}))};saveCartProfile({name,phone:payload.phone,lineId});if(btn){btn.disabled=true;btn.textContent='送出中…'}if(msg){msg.className='cart-checkout-msg';msg.textContent='正在建立訂單…'}try{const r=await rpcWrite('submitShopCartV27136',[payload])||{};const successIdx={};(r.successes||[]).forEach(x=>successIdx[Number(x.index)]=true);if(Number(r.successCount||0)>0){S.cart=S.cart.filter((_,i)=>!successIdx[i]);Object.keys(successIdx).forEach(i=>{const p=items[Number(i)];if(p&&S.cartItems)delete S.cartItems[productId(p)]});saveCart()}if(Number(r.failureCount||0)>0){if(msg){msg.className='cart-checkout-msg error';msg.textContent=(r.message||'部分商品送出失敗')+'\n'+(r.failures||[]).map(x=>'・'+(x.error||'送出失敗')).join('\n')}renderCart()}else{S.cart=[];S.cartItems={};saveCart();if(msg){msg.className='cart-checkout-msg success';msg.textContent=(r.message||'訂單已送出')+'\n購物車編號：'+esc(r.cartId||cid)}toast('訂單已送出');renderCart();setTimeout(()=>{if($('#cartCheckout'))$('#cartCheckout').innerHTML=''},1800)}}catch(e){if(msg){msg.className='cart-checkout-msg error';msg.textContent=e.message||'送出失敗'}toast(e.message||'送出失敗')}finally{if(btn){btn.disabled=false;btn.textContent='我已匯款，確認送出訂單'}}}
function toggleFav(id){id=String(id);S.favorites.has(id)?S.favorites.delete(id):S.favorites.add(id);saveFav();$$(`[data-fav="${CSS.escape(id)}"]`).forEach(b=>{const on=S.favorites.has(id);b.classList.toggle('on',on);b.textContent=b.classList.contains('modal-fav-btn')?(on?'♥ 已收藏':'♡ 收藏商品'):(on?'♥':'♡')});if(S.memberToken)rpcWrite('savePublicV28MemberPreference',[S.memberToken,S.deviceId,{type:'favorite',targetId:id,targetName:(S.products.find(p=>productId(p)===id)||{}).name||id,enabled:S.favorites.has(id)}]).catch(()=>{})}
function addRecent(id){id=String(id);S.recent=[id,...S.recent.filter(x=>String(x)!==id)].slice(0,30);S.viewStats[id]=Number(S.viewStats[id]||0)+1;localStorage.setItem('wanye:viewStats',JSON.stringify(S.viewStats));saveRecent()}
function galleryUrls(p){let a=[];if(Array.isArray(p?.galleryUrls))a=p.galleryUrls.slice();else if(typeof p?.galleryUrls==='string'){try{const j=JSON.parse(p.galleryUrls);if(Array.isArray(j))a=j}catch(e){}}const main=rawImg(p);if(main&&!a.includes(main))a.unshift(main);return [...new Set(a.filter(Boolean))]}
function openProduct(id){id=String(id);const p=S.products.find(x=>productId(x)===id)||(S.cartItems||{})[id];if(!p)return toast('商品資料尚未載入');addRecent(id);const closed=isFrontendClosedV281029(p),modal=$('#productModal'),gs=galleryUrls(p),first=gs[0]||rawImg(p);modal.innerHTML=`<div class="product-modal-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="product-modal-gallery"><div class="product-modal-main">${first?`<img src="${esc(thumbUrl(first,1600))}" alt="${esc(p.name)}" decoding="async">`:'<div class="media-placeholder"><span class="media-placeholder-mark">PN</span><small>PLAY NIGHT TOY</small></div>'}</div><div class="product-thumbs">${gs.map((u,i)=>`<button type="button" class="${i===0?'on':''}" data-gallery-src="${esc(thumbUrl(u,1600))}"><img src="${esc(thumbUrl(u,180))}" alt=""></button>`).join('')}</div></div><div class="product-modal-info"><span class="product-modal-type">${esc([getIp(p),p.category,p.type].filter(Boolean).join(' · '))}</span><h2>${esc(p.name||'未命名商品')}</h2>${productCloseMarkup(p)}<div class="product-modal-price">${money(p.price)}</div><div class="product-modal-actions">${closed?'<button class="modal-cart-btn disabled" disabled>已結單</button>':`<button class="modal-cart-btn" type="button" data-cart="${esc(id)}">加入購物車</button>`}<button class="modal-fav-btn ${S.favorites.has(id)?'on':''}" type="button" data-fav="${esc(id)}">${S.favorites.has(id)?'♥ 已收藏':'♡ 收藏商品'}</button></div></div></div>`;modal.classList.remove('hidden');$('.backdrop').classList.remove('hidden');document.body.classList.add('modal-open')}
function setModalImage(src,btn){const im=$('.product-modal-main img');if(im)im.src=src;$$('[data-gallery-src]').forEach(x=>x.classList.remove('on'));btn?.classList.add('on')}
function findDraw(id){return S.onlineDraws.find(x=>String(x.id||x.settingId)===String(id))||null}
function drawPrizeHtml(p){return `<div class="online-prize ${p.lastPrize?'last':''}"><div class="online-prize-img">${imageMarkup(p,260)}</div><div><b>${esc(p.grade||'賞')}</b><span>${esc(p.name||'')}</span><small>剩餘 ${Number(p.remainingQty||0)} / ${Number(p.originalQty||0)}</small></div></div>`}
function drawTicketHtml(x){const board=Array.isArray(x.board)?x.board:[];if(!board.length)return'';return `<div class="online-ticket-wrap"><div class="online-modal-subhead"><b>選擇籤號</b><span id="ticketPickCount">已選 0</span></div><div class="online-ticket-grid">${board.map(t=>{const unavailable=t.status!=='未開';return `<button type="button" class="online-ticket ${unavailable?'used':''}" data-ticket="${Number(t.number)}" ${unavailable?'disabled':''}>${Number(t.number)}</button>`}).join('')}</div></div>`}
function openDraw(id){const x=findDraw(id);if(!x)return toast('抽賞資料尚未載入');const modal=$('#productModal'),opts=Array.isArray(x.drawOptions)&&x.drawOptions.length?x.drawOptions:[1],count=1;S.drawSelection={id:String(x.id||x.settingId),count,nums:[]};const remembered=localStorage.getItem('wanye:rememberLineId')||'';modal.innerHTML=`<div class="online-modal-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="online-modal-head"><div class="online-modal-cover">${imageMarkup(x,900,'',true)}</div><div class="online-modal-summary"><div class="draw-kicker">PLAY NIGHT ONLINE KUJI</div><h2>${esc(x.name||'店內線上抽')}</h2><div class="online-modal-price">${money(x.price)} <small>/ 抽</small></div><div class="online-modal-stats"><span><b>${Number(x.remaining||0)}</b> 剩餘</span><span><b>${Number(x.totalDraws||0)}</b> 總抽數</span><span><b>${Number(x.prizes?.filter(p=>p.major&&!p.lastPrize).reduce((a,p)=>a+Number(p.remainingQty||0),0)||0)}</b> 大賞剩餘</span></div>${x.description?`<p>${esc(x.description)}</p>`:''}${x.pauseReason?`<div class="online-notice">${esc(x.pauseReason)}</div>`:''}</div></div><div class="online-modal-prizes"><div class="online-modal-subhead"><b>目前獎項</b><span>即時賞況送單時會再次確認</span></div><div class="online-prize-grid">${(x.prizes||[]).map(drawPrizeHtml).join('')||'<div class="empty-box">獎項資料讀取中</div>'}</div></div>${x.canOrder?`<div class="online-order-box"><div class="online-modal-subhead"><b>直接在這裡抽</b><span>不用跳回舊版頁面</span></div><div class="online-order-top"><label>張數<span class="pn-step"><button type="button" data-step="-1" aria-label="少 1 張">−</button><input type="number" inputmode="numeric" min="1" max="${Math.max(1,Number(x.remaining||0))}" value="1" aria-label="張數" id="drawCountSelect"><button type="button" data-step="1" aria-label="多 1 張">＋</button></span></label><div class="online-order-total">合計 <strong id="drawOrderTotal">${money(Number(x.price||0)*count)}</strong></div></div>${drawTicketHtml(x)}<div class="online-order-fields"><input id="drawName" placeholder="姓名"><input id="drawPhone" inputmode="tel" placeholder="手機號碼"><input id="drawLineId" value="${esc(remembered)}" placeholder="LINE ID"><input id="drawNote" placeholder="備註（可不填）"></div><button class="online-submit-btn" type="button" data-online-submit>送出 ${count} 抽</button><div id="onlineOrderResult"></div></div>`:`<div class="online-order-box blocked"><b>目前暫停接單</b><span>${esc(x.hardBlockReason||x.pauseReason||'請稍後再試')}</span></div>`}</div>`;modal.classList.remove('hidden');$('.backdrop').classList.remove('hidden');document.body.classList.add('modal-open')}
function updateDrawCount(v){const x=findDraw(S.drawSelection?.id);if(!x)return;S.drawSelection.count=Math.max(1,Number(v||1));S.drawSelection.nums=[];$$('.online-ticket.selected').forEach(b=>b.classList.remove('selected'));$('#ticketPickCount')&&($('#ticketPickCount').textContent='已選 0');$('#drawOrderTotal')&&($('#drawOrderTotal').textContent=money(Number(x.price||0)*S.drawSelection.count));const b=$('[data-online-submit]');if(b)b.textContent='送出 '+S.drawSelection.count+' 抽'}
function toggleTicket(n,btn){if(!S.drawSelection)return;const max=Number(S.drawSelection.count||1),i=S.drawSelection.nums.indexOf(n);if(i>=0){S.drawSelection.nums.splice(i,1);btn.classList.remove('selected')}else{if(S.drawSelection.nums.length>=max)return toast('最多選 '+max+' 個籤號');S.drawSelection.nums.push(n);btn.classList.add('selected')}$('#ticketPickCount')&&($('#ticketPickCount').textContent='已選 '+S.drawSelection.nums.length+' / '+max)}
async function submitOnlineOrder(){const x=findDraw(S.drawSelection?.id);if(!x)return;const payload={settingId:String(x.id||x.settingId),drawCount:Number(S.drawSelection.count||0),selectedNumbers:(S.drawSelection.nums||[]).slice(),name:$('#drawName')?.value.trim()||'',phone:$('#drawPhone')?.value.trim()||'',lineId:$('#drawLineId')?.value.trim()||'',note:$('#drawNote')?.value.trim()||''};if(payload.selectedNumbers.length!==payload.drawCount)return toast('請先選滿 '+payload.drawCount+' 個籤號');if(!payload.name||!payload.phone||!payload.lineId)return toast('請填寫姓名、手機號碼、LINE ID');const b=$('[data-online-submit]');b.disabled=true;b.textContent='送出中…';try{const r=await rpcWrite('submitOnlineKujiRequestV27180',[payload]);const box=$('#onlineOrderResult');if(box)box.innerHTML=`<div class="online-order-success"><b>抽賞申請已送出</b><span>訂單編號 ${esc(r.orderId||'')}</span><span>查詢碼 ${esc(r.token||'')}</span><strong>${money(r.total||0)}</strong><small>後台確認後即可依流程付款與代抽。</small></div>`;toast('抽賞申請已送出')}catch(e){toast(e.message||'送出失敗');b.disabled=false;b.textContent='重新送出'} }

function toggleCart(id){id=String(id);const p=S.products.find(x=>productId(x)===id)||(S.cartItems||{})[id];if(isFrontendClosedV281029(p))return toast('此商品已結單');if(p&&String(p.category||'').toUpperCase()==='GK')return toast('GK 商品不使用購物車結帳');if(p&&/直購|現貨/.test(String(p.type||''))){location.href='./shop.html?add='+encodeURIComponent(id);return}if(p&&!isNoDeadlineProductV281029(p)&&!/預購/.test(String(p.type||'')))return toast('只有一般預購商品可以加入購物車');if(S.cart.includes(id)){openCart();return toast('商品已在購物車')}if(S.cart.length>=20){openCart();return toast('一次最多加入 20 個品項')}S.cart.push(id);if(p){S.cartItems[id]={id:id,productId:id,name:p.name,price:p.price,imageUrl:p.imageUrl,galleryUrls:p.galleryUrls||[],category:p.category,type:p.type,isClosed:p.isClosed,closeDate:p.closeDate,ip:p.ip,tags:p.tags}}saveCart();toast('已加入購物車')}
function bindGlobal(){addGlobalUi();document.addEventListener('click',e=>{const f=e.target.closest('[data-fav]');if(f){e.preventDefault();return toggleFav(f.dataset.fav)}const c=e.target.closest('[data-cart]');if(c){e.preventDefault();e.stopPropagation();return toggleCart(c.dataset.cart)}const po=e.target.closest('[data-product-open]');if(po){e.preventDefault();return openProduct(po.dataset.productOpen)}const g=e.target.closest('[data-gallery-src]');if(g){e.preventDefault();return setModalImage(g.dataset.gallerySrc,g)}const iz=e.target.closest('[data-image-zoom]');if(iz){e.preventDefault();return openImageLightbox(iz.dataset.imageZoom,iz.dataset.imageTitle||'活動圖片')}const as=e.target.closest('[data-activity-signup]');if(as){e.preventDefault();return openActivitySignup(as.dataset.activitySignup)}if(e.target.closest('[data-activity-submit]')){e.preventDefault();return submitActivitySignup()}const dr=e.target.closest('[data-draw-open]');if(dr){e.preventDefault();return openDraw(dr.dataset.drawOpen)}const tk=e.target.closest('[data-ticket]');if(tk){e.preventDefault();return toggleTicket(Number(tk.dataset.ticket),tk)}if(e.target.closest('[data-online-submit]')){e.preventDefault();return submitOnlineOrder()}if(e.target.closest('[data-open-wish]')){e.preventDefault();return openWish()}if(e.target.closest('[data-wish-submit]')){e.preventDefault();return submitWish()}if(e.target.closest('[data-cart-checkout]')){e.preventDefault();return openCartCheckout()}if(e.target.closest('[data-cart-checkout-close]')){e.preventDefault();const box=$('#cartCheckout');if(box)box.innerHTML='';return}if(e.target.closest('[data-cart-submit]')){e.preventDefault();return submitCartCheckout()}const r=e.target.closest('[data-cart-remove]');if(r){const id=String(r.dataset.cartRemove);S.cart=S.cart.filter(x=>String(x)!==id);if(S.cartItems)delete S.cartItems[id];saveCart();renderCart();return}if(e.target.closest('[data-close-ui]'))closeUi();if(e.target.closest('[data-open-search]'))openSearch();if(e.target.closest('[data-open-cart]'))openCart();if(e.target.closest('[data-replay-kuji]')){e.preventDefault();closeDailyKuji();setTimeout(()=>showDailyKujiIfNeeded(true),40)}});$('#globalSearchGo')?.addEventListener('click',()=>{const q=$('#globalSearchInput').value.trim();if(q)location.href='./shop.html?q='+encodeURIComponent(q)});$('#globalSearchInput')?.addEventListener('keydown',e=>{if(e.key==='Enter')$('#globalSearchGo')?.click()});syncCounts();document.addEventListener('change',e=>{if(e.target.matches('#drawCountSelect'))updateDrawCount(e.target.value);if(e.target.matches('#activityQty,#activityPaymentMethod'))updateActivitySignupTotal();if(e.target.matches('input[name="cartPaymentPlan"]'))updateCartCheckoutTotal()});document.addEventListener('input',e=>{if(e.target.matches('#cartPaidTotal'))e.target.dataset.touched='1'})}
function productCard(p){const id=productId(p),fav=S.favorites.has(id),closed=isFrontendClosedV281029(p),pill=closed?'已結單':(p.isNew?'新品預購':(p.type||p.category||'商品'));return `<article class="product-card ${closed?'is-closed':''}" data-product-id="${esc(id)}"><button class="fav-btn ${fav?'on':''}" data-fav="${esc(id)}" aria-label="收藏">${fav?'♥':'♡'}</button><button class="product-open" type="button" data-product-open="${esc(id)}"><div class="product-media">${imageMarkup(p,620)}<span class="pill ${closed?'closed':(p.isNew?'pink':'')}">${esc(pill)}</span></div><div class="product-body"><div class="product-name">${esc(p.name||'未命名商品')}</div><div class="product-meta">${esc([getIp(p),p.category,p.type].filter(Boolean).join(' · '))}</div>${productCloseMarkup(p)}<div class="price">${money(p.price)}</div></div></button><div class="product-card-actions">${closed?'<span class="closed-note">已截止</span>':`<button class="card-cart-btn" type="button" data-cart="${esc(id)}">加入購物車</button>`}</div></article>`}
function drawCard(x){const remain=Number(x.remaining??x.remainingCount??x.left??x.totalRemaining??0),total=Number(x.totalDraws??x.total??x.totalCount??x.initialCount??remain??0),major=x.majorRemaining??x.topPrizeRemaining??x.major??x.aRemaining??'',pct=total?Math.max(0,Math.min(100,(total-remain)/total*100)):0,status=x.hardBlocked?'暫停':(x.canOrder?(x.needsConfirm?'可送單':'開放中'):(x.status||'暫停'));return `<article class="draw-card" data-draw-id="${esc(x.id||x.settingId||'')}"><div class="draw-card-media">${imageMarkup(x,520)}<span class="draw-status ${x.hardBlocked||x.closed?'closed':''}">${esc(x.closed?'已結束':status)}</span></div><div class="draw-card-body"><div class="draw-kicker">ONLINE KUJI</div><h3>${esc(x.name||x.title||'店內線上抽')}</h3>${x.price?`<div class="draw-price">${money(x.price)} <small>/ 抽</small></div>`:''}<div class="draw-metrics"><div><small>剩餘</small><strong>${remain||'—'}</strong><span>抽</span></div><div><small>總抽數</small><strong>${total||'—'}</strong><span>抽</span></div><div><small>可選抽數</small><strong>${Array.isArray(x.drawOptions)&&x.drawOptions.length?esc(x.drawOptions.join('/')):'—'}</strong><span>抽</span></div></div><div class="draw-progress"><i style="width:${pct}%"></i></div><button class="draw-cta" type="button" data-draw-open="${esc(x.id||x.settingId||'')}">查看獎項與抽賞 →</button></div></article>`}
function activityCard(x,i=0){const id=String(x.id||x.activityId||''),title=x.name||x.title||'頑夜活動',desc=x.description||x.note||'',when=x.startAt||x.startTime||x.eventAt||x.date||'',where=x.location||x.venue||'頑夜 TOY',kind=x.type||x.category||(/抽獎/.test(title)?'抽獎活動':'門市活動'),limit=Math.max(0,Number(x.signupLimit||0)),count=Math.max(0,Number(x.signupCount??x.registeredCount??0)),remaining=x.remainingSlots!=null?Math.max(0,Number(x.remainingSlots)):Math.max(0,limit-count),fee=Math.max(0,Number(x.signupFee??x.fee??0)),canSignup=!!x.signupEnabled&&!x.closed&&(!limit||remaining>0),pct=limit?Math.min(100,count/limit*100):0,img=rawImg(x),href=String(x.url||x.link||'').trim(),hasExternal=/^(https?:\/\/|\.\/|\/)/i.test(href),externalText=String(x.buttonText||'查看詳情').trim()||'查看詳情',externalAttrs=/^https?:\/\//i.test(href)?' target="_blank" rel="noopener noreferrer"':'';return `<article class="activity-card ${i===0?'featured':''}" data-activity-id="${esc(id)}"><button class="activity-media activity-media-btn" type="button" ${img?`data-image-zoom="${esc(img)}" data-image-title="${esc(title)}"`:''}>${imageMarkup(x,i===0?760:620,'',i===0)}<span class="activity-status ${x.closed?'closed':''}">${x.closed?'已結束':(canSignup?'報名中':'開放中')}</span></button><div class="activity-body"><div class="activity-kicker">${esc(kind)}</div><h3>${esc(title)}</h3>${desc?`<p>${esc(desc)}</p>`:''}<div class="activity-info">${when?`<span>${esc(dateTimeText(when))}</span>`:''}<span>${esc(where)}</span>${fee?`<span>報名費 ${money(fee)}</span>`:''}</div>${x.signupEnabled?`<div class="activity-signup-stat"><div><span>目前報名</span><strong>${count}${limit?' / '+limit:''}</strong></div>${limit?`<div><span>剩餘名額</span><strong>${remaining}</strong></div>`:''}</div>${limit?`<div class="activity-signup-progress"><i style="width:${pct}%"></i></div>`:''}`:''}<div class="activity-actions">${canSignup?`<button class="activity-signup-btn" type="button" data-activity-signup="${esc(id)}">我要報名</button>`:(x.signupEnabled?`<button class="activity-signup-btn disabled" type="button" disabled>${x.closed?'活動已結束':'名額已滿'}</button>`:'')}${hasExternal?`<a class="activity-external-btn" href="${esc(href)}"${externalAttrs}>${esc(externalText)} <span>→</span></a>`:''}</div></div></article>`}
function proxyCard(x){const max=Number(x.maxDraws||20),reserved=Number(x.reservedCount||0),pct=Math.max(0,Math.min(100,max?reserved/max*100:0)),closed=!!x.reservationClosed;return `<article class="proxy-card"><div class="proxy-media">${imageMarkup(x,560)}<span class="proxy-badge">JAPAN OFFICIAL</span></div><div class="proxy-body"><div class="proxy-top"><span class="activity-status ${closed?'closed':''}">${closed?'預約截止':'預約開放'}</span><span class="proxy-date">日本 ${esc(x.expectedDrawAt?dateTimeText(x.expectedDrawAt):'時間待公布')}</span></div><h3>${esc(x.name||x.title||'日本官方線上代抽')}</h3><div class="proxy-stats"><span><b>${reserved}</b> / ${max} 抽已預約</span>${x.priceTwd?`<strong>${money(x.priceTwd)} / 抽</strong>`:''}</div><div class="draw-progress"><i style="width:${pct}%"></i></div><a class="activity-cta" href="./member.html">${closed?'查看我的預約':'登入查看／預約'} →</a></div></article>`}
function findActivity(id){return S.activities.find(x=>String(x.id||x.activityId)===String(id))||null}
function openImageLightbox(src,title='圖片'){if(!src)return;const modal=$('#productModal');modal.innerHTML=`<div class="image-lightbox-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><img src="${esc(thumbUrl(src,1200))}" alt="${esc(title)}"><div class="image-lightbox-title">${esc(title)}</div></div>`;modal.classList.remove('hidden');$('.backdrop').classList.remove('hidden');document.body.classList.add('modal-open')}
function activityPayMode(x){const fee=Math.max(0,Number(x?.signupFee??x?.fee??0)),m=String(x?.paymentMode||'').toLowerCase();if(!fee)return'free';return['transfer','onsite','either'].includes(m)?m:'onsite'}
function openActivitySignup(id){const x=findActivity(id);if(!x)return toast('活動資料尚未載入');const limit=Math.max(0,Number(x.signupLimit||0)),count=Math.max(0,Number(x.signupCount??x.registeredCount??0)),remaining=x.remainingSlots!=null?Math.max(0,Number(x.remainingSlots)):Math.max(0,limit-count),fee=Math.max(0,Number(x.signupFee??x.fee??0)),mode=activityPayMode(x);if(limit&&remaining<=0)return toast('活動名額已滿');S.activitySelection={id:String(x.id||x.activityId),mode};const remembered=localStorage.getItem('wanye:rememberLineId')||'',modal=$('#productModal');modal.innerHTML=`<div class="activity-signup-modal"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="activity-signup-head"><small>PLAY NIGHT EVENT</small><h2>${esc(x.name||x.title||'活動報名')}</h2><div class="activity-signup-meta">${limit?`剩餘 ${remaining} / ${limit} 名`:'不限名額'}${fee?' · '+money(fee)+' / 人':' · 免費'}</div></div><div class="activity-form-grid"><label>姓名<input id="activityName" autocomplete="name"></label><label>手機號碼<input id="activityPhone" inputmode="tel" autocomplete="tel"></label><label>LINE ID<input id="activityLineId" value="${esc(remembered)}" autocomplete="username"></label><label>參加人數<input id="activityQty" type="number" min="1" max="${limit?Math.max(1,remaining):20}" value="1"></label></div>${mode==='either'?`<label class="activity-payment-choice">付款方式<select id="activityPaymentMethod"><option value="onsite">現場付款</option><option value="transfer">轉帳付款</option></select></label>`:''}<div id="activityTransferFields" class="activity-form-grid ${mode==='transfer'?'':'hidden'}"><label>匯款後五碼<input id="activityBankLast5" inputmode="numeric" maxlength="5"></label><label>匯款金額<input id="activityPaidAmount" inputmode="numeric"></label></div>${mode==='onsite'?'<div class="activity-onsite-note">本活動採現場付款，送出報名後保留名額。</div>':''}<label class="activity-note-field">備註<input id="activityNote" placeholder="可不填"></label><div class="activity-submit-row"><div>應付金額 <strong id="activityExpectedAmount">${money(fee)}</strong></div><button class="activity-signup-submit" type="button" data-activity-submit>送出報名</button></div><div id="activitySignupResult"></div></div>`;modal.classList.remove('hidden');$('.backdrop').classList.remove('hidden');document.body.classList.add('modal-open');updateActivitySignupTotal()}
function updateActivitySignupTotal(){const x=findActivity(S.activitySelection?.id);if(!x)return;const qty=Math.max(1,Number($('#activityQty')?.value||1)),fee=Math.max(0,Number(x.signupFee??x.fee??0)),configured=activityPayMode(x),selected=configured==='either'?($('#activityPaymentMethod')?.value||'onsite'):configured,transfer=selected==='transfer'&&fee>0;$('#activityExpectedAmount')&&($('#activityExpectedAmount').textContent=money(qty*fee));$('#activityTransferFields')?.classList.toggle('hidden',!transfer)}
async function submitActivitySignup(){const x=findActivity(S.activitySelection?.id);if(!x)return;const qty=Math.max(1,Number($('#activityQty')?.value||1)),name=$('#activityName')?.value.trim()||'',phone=$('#activityPhone')?.value.trim()||'',lineId=$('#activityLineId')?.value.trim()||'',note=$('#activityNote')?.value.trim()||'',configured=activityPayMode(x),paymentMethod=configured==='either'?($('#activityPaymentMethod')?.value||'onsite'):configured,fee=Math.max(0,Number(x.signupFee??x.fee??0)),bankLast5=$('#activityBankLast5')?.value.trim()||'',paidAmount=Number($('#activityPaidAmount')?.value||0);if(!name||!phone||!lineId)return toast('請填寫姓名、手機號碼、LINE ID');if(paymentMethod==='transfer'&&fee>0&&(!/^\d{5}$/.test(bankLast5)||paidAmount<=0))return toast('請填寫匯款後五碼與匯款金額');const b=$('[data-activity-submit]');b.disabled=true;b.textContent='報名中…';const requestId='EVENT-'+Date.now()+'-'+Math.random().toString(36).slice(2,9);try{await rpcWrite('submitKujiActivitySignupV2544',[String(x.id||x.activityId),{name,phone,lineId,qty,note,requestId,paymentMethod,bankLast5:paymentMethod==='transfer'?bankLast5:'',paidAmount:paymentMethod==='transfer'?paidAmount:0}]);localStorage.setItem('wanye:rememberLineId',lineId);x.signupCount=Math.max(0,Number(x.signupCount??x.registeredCount??0))+qty;x.registeredCount=x.signupCount;if(Number(x.signupLimit||0))x.remainingSlots=Math.max(0,Number(x.signupLimit)-x.signupCount);closeUi();renderActivities({items:S.activities});toast('活動報名成功')}catch(e){b.disabled=false;b.textContent='重新送出';const box=$('#activitySignupResult');if(box)box.innerHTML=`<div class="form-error">${esc(e.message||'報名失敗')}</div>`}}
function renderHeroProducts(products){const e=$('#heroCollage');if(!e)return;const list=(products.length?products:mocks).slice(0,3);e.innerHTML=list.map((p,i)=>`<div class="hero-figure">${imageMarkup(p,420,'',i===0)}</div>`).join('')}
function renderHomeShopProducts(){const idx=S.shopIndex;if(!idx||!idx.all?.length)return[];const products=localProductSort(idx.all,'new').slice(0,Math.max(PAGE_SIZE,16));S.products=products;$('#homeProducts')&&($('#homeProducts').innerHTML=products.slice(0,5).map(productCard).join('')||'<div class="empty-box">目前沒有商品</div>');$('#homePicks')&&($('#homePicks').innerHTML=products.slice(0,3).map((p,i)=>`<button class="pick-card pick-open" type="button" data-product-open="${esc(productId(p))}"><div class="thumb">${imageMarkup(p,300)}</div><div><span class="pill ${i===1?'pink':'yellow'}" style="position:static;display:inline-block">${['收藏推薦','人氣熱銷','療癒新品'][i]}</span><b>${esc(p.name)}</b><strong>${money(p.price)}</strong></div></button>`).join(''));$('#homeNew')&&($('#homeNew').textContent=Number(idx.counts?.new??products.filter(p=>p.isNew).length).toLocaleString());return products}
function renderHome(d){const liveProducts=normalizeProducts(d);let products=[];if(S.homeShopAuthoritative&&S.products.length){products=localProductSort(S.products,'new')}else if(liveProducts.length){products=localProductSort(liveProducts,'new');S.products=products;$('#homeProducts')&&($('#homeProducts').innerHTML=products.slice(0,5).map(productCard).join('')||'<div class="empty-box">目前沒有商品</div>');$('#homePicks')&&($('#homePicks').innerHTML=products.slice(0,3).map((p,i)=>`<button class="pick-card pick-open" type="button" data-product-open="${esc(productId(p))}"><div class="thumb">${imageMarkup(p,300)}</div><div><span class="pill ${i===1?'pink':'yellow'}" style="position:static;display:inline-block">${['收藏推薦','人氣熱銷','療癒新品'][i]}</span><b>${esc(p.name)}</b><strong>${money(p.price)}</strong></div></button>`).join(''))}else if(S.shopIndex?.all?.length)products=renderHomeShopProducts();else{products=PREVIEW?mocks:[];S.products=products;$('#homeProducts')&&($('#homeProducts').innerHTML=products.slice(0,5).map(productCard).join('')||'<div class="empty-box">目前沒有商品</div>')}const c=d?.counts?.shop||{};$('#homeNew')&&($('#homeNew').textContent=Number((S.homeShopAuthoritative?S.counts?.new:c.new)??S.shopIndex?.counts?.new??products.filter(p=>p.isNew).length).toLocaleString());$('#homeClosing')&&($('#homeClosing').textContent=Number((S.homeShopAuthoritative?S.counts?.closing:c.closing)??S.shopIndex?.counts?.closing??products.filter(isClosing).length).toLocaleString());const kuji=S.onlineDraws.length?S.onlineDraws:(Array.isArray(d?.online)?d.online:[]);$('#homeKuji')&&($('#homeKuji').textContent=kuji.length);$('#homeJapan')&&($('#homeJapan').textContent=d?.counts?.japan??(d?.japanProxy||[]).length);$('#homeKujiGrid')&&($('#homeKujiGrid').innerHTML=kuji.slice(0,3).map(drawCard).join('')||'<div class="empty-box">目前沒有抽賞</div>');const ev=Array.isArray(d?.events)?mergeActivityLiveItemsV281015(d.events):genericItems(d,['activities','events','raffles']);if(ev.length){S.activities=ev;$('#homeEvents')&&($('#homeEvents').innerHTML=ev.slice(0,3).map(activityCard).join(''))}const set=d?.settings||{};applyHomeBannerSettings(set);if(set.hero_title&&$('#heroTitle'))$('#heroTitle').textContent=set.hero_title;if(set.hero_subtitle&&$('#heroSubtitle'))$('#heroSubtitle').textContent=set.hero_subtitle;if(set.hero_cta&&$('#heroCta'))$('#heroCta').textContent=set.hero_cta;hidePageLoader()}
async function initHome(){bootHomeBanners();const onlineBoot=inlineJson('onlineBootData');if(onlineBoot){applyOnlineState(onlineBoot);$('#homeKujiGrid')&&($('#homeKujiGrid').innerHTML=S.onlineDraws.slice(0,3).map(drawCard).join(''));$('#homeKuji')&&($('#homeKuji').textContent=S.onlineDraws.length)}const [boot,closing,online]=await Promise.all([loadActivityBootstrap(),loadClosingBootstrap(0),loadOnlineStatic()]);if(boot.items.length){S.activities=boot.items;$('#homeEvents')&&($('#homeEvents').innerHTML=boot.items.slice(0,3).map(activityCard).join(''))}applyOnlineState(online);$('#homeKujiGrid')&&($('#homeKujiGrid').innerHTML=S.onlineDraws.slice(0,3).map(drawCard).join('')||'<div class="empty-box">目前沒有線上抽賞</div>');$('#homeKuji')&&($('#homeKuji').textContent=S.onlineDraws.length);try{await loadShopStatic();renderHomeShopProducts()}catch(e){console.warn('[home] shop snapshot',e)}try{const liveShop=await fetchNewestShopWindowV281022({offset:0,limit:16,sort:'new',q:'',category:'',ip:'',mode:'all'});const liveItems=localProductSort(normalizeProducts(liveShop),'new');if(liveItems.length){S.products=liveItems;S.homeShopAuthoritative=true;S.counts=liveShop?.counts||S.counts||{};$('#homeProducts')&&($('#homeProducts').innerHTML=liveItems.slice(0,5).map(productCard).join(''));$('#homePicks')&&($('#homePicks').innerHTML=liveItems.slice(0,3).map((p,i)=>`<button class="pick-card pick-open" type="button" data-product-open="${esc(productId(p))}"><div class="thumb">${imageMarkup(p,300)}</div><div><span class="pill ${i===1?'pink':'yellow'}" style="position:static;display:inline-block">${['收藏推薦','人氣熱銷','療癒新品'][i]}</span><b>${esc(p.name)}</b><strong>${money(p.price)}</strong></div></button>`).join(''));$('#homeNew')&&($('#homeNew').textContent=Number(liveShop?.counts?.new??liveItems.filter(p=>p.isNew).length).toLocaleString());$('#homeClosing')&&($('#homeClosing').textContent=Number(liveShop?.counts?.closing??liveItems.filter(isClosing).length).toLocaleString())}}catch(e){console.warn('[home] live shop unavailable; keep snapshot',e)}try{await swr('wanye:v281022:home',renderHome,async()=>{let d=null;try{d=await rpcRead('getPublicV283HomeLite',[])}catch(e){d=await rpcRead('getPublicV28HomeLite',[])}d=d||{};const ev=Array.isArray(d.events)?d.events:genericItems(d,['activities','events','raffles']);if(!ev.length&&boot.items.length)d.events=boot.items;return d},300000)}catch(e){console.warn('[home] live Home Lite unavailable; keep static homepage',e);if(S.shopIndex?.all?.length)renderHomeShopProducts();hidePageLoader()};if($('#homeClosing'))$('#homeClosing').textContent=Number(S.counts?.closing??S.shopIndex?.counts?.closing??closing.total??0).toLocaleString();idleTask(async()=>{try{const live=await rpcRead('getPublicOnlineKujiListV27180',[]),items=genericItems(live,['items','kuji','list','sets']);if(items.length){S.onlineDraws=items;$('#homeKujiGrid')&&($('#homeKujiGrid').innerHTML=items.slice(0,3).map(drawCard).join(''));$('#homeKuji')&&($('#homeKuji').textContent=items.length)}}catch(e){}try{const pub=await rpcRead('getPublicKujiList',[]),events=activityItemsFromPublic(pub);if(events.length){S.activities=events;$('#homeEvents')&&($('#homeEvents').innerHTML=events.slice(0,3).map(activityCard).join(''))}}catch(e){}})}
function renderShopContext(){const hero=$('#shopHero');if(!hero)return;const eyebrow=$('#shopHeroEyebrow'),title=$('#shopHeroTitle'),desc=$('#shopHeroDesc'),badges=$('#shopHeroBadges'),notice=$('#shopHeroNotice'),catalogKicker=$('#shopCatalogKicker'),catalogTitle=$('#shopCatalogTitle');let kind='default',e='ONLINE SHOP',t='找到你真正想收藏的',d='預購、現貨、限定與長期代購都集中在這裡，依你的收藏方式快速找到商品。',b=['全站商品','新品預購','現貨直購'],k='SMART CATALOG',ct='線上商城',n=`<div class="shop-notice-card primary"><small>完整商品</small><strong id="shopTotal">${Number(S.counts.all||S.total||0).toLocaleString()}</strong><span>商城公開商品</span></div><div class="shop-notice-card"><small>新品</small><strong id="shopNew">${Number(S.counts.new||0).toLocaleString()}</strong><span>近期上架</span></div><div class="shop-notice-card"><small>快結單</small><strong id="shopClosing">${Number(S.counts.closing||0).toLocaleString()}</strong><span>14 天內截止</span></div><a class="shop-notice-card link" href="./member.html"><small>我的收藏</small><strong data-fav-count>${S.favorites.size}</strong><span>查看收藏商品 →</span></a>`;if(S.mode==='closing'){kind='closing';e='CLOSING SOON';t='快結單商品｜最後倒數';d='這裡只顯示近期即將截止的預購商品。喜歡就別拖到最後一刻，結單後需等待到貨或後續現貨。';b=['結單倒數','錯過需等現貨','日期以商品頁為準'];k='CLOSING SOON';ct='快結單商品';n=`<div class="shop-special-notice urgent"><span class="shop-special-icon">⌛</span><div><small>PRE-ORDER DEADLINE</small><strong>預購即將截止</strong><p>請先確認商品卡上的結單日期；已結單商品將無法加入購物車。</p></div></div><div class="shop-special-points"><div><b>01</b><span>商品結單時間<br><small>依各商品頁標示為準</small></span></div><div><b>02</b><span>錯過結單<br><small>後續需等上市現貨</small></span></div><div><b>03</b><span>想買就先確認<br><small>避免最後一天才下單</small></span></div></div>`}else if(S.ip==='寶可夢'){kind='pokemon';e='POKÉMON COLLECTION';t='Pokémon 專區｜寶可夢收藏基地';d='Pokémon Center、限定周邊、娃娃、景品與各式寶可夢商品集中整理，最新上架直接在這裡找。';b=['Pokémon Center','限定商品','新品持續更新'];k='POKÉMON COLLECTION';ct='Pokémon 專區';n=`<div class="shop-special-notice pokemon"><span class="shop-special-icon pokeball-mark"><i></i></span><div><small>POKÉMON GOODS</small><strong>寶可夢商品集中整理</strong><p>寶可夢商品採開放購買，不設定固定結單日；預計發售月份與實際到貨時間依官方資訊為準。</p></div></div><div class="shop-special-points"><div><b>PC</b><span>Pokémon Center<br><small>日本官方中心商品</small></span></div><div><b>NEW</b><span>新品與限定<br><small>持續更新上架</small></span></div><div><b>INFO</b><span>購買資訊<br><small>無固定結單日／發售時間依官方</small></span></div></div>`}else if(S.mode==='direct'){kind='direct';e='IN STOCK NOW';t='現貨專區｜現在就能帶走';d='不用等預購、不用等上市，這裡都是目前可直接購買的現貨商品；喜歡就直接下單。';b=['現貨直購','不用等預購','售完為止'];k='IN STOCK';ct='現貨專區';n=`<div class="shop-special-notice stock"><span class="shop-special-icon">✓</span><div><small>READY TO GO</small><strong>現貨可直接購買</strong><p>現貨數量會隨門市與線上訂單變動，熱門商品售完即止。</p></div></div><div class="shop-special-points"><div><b>NOW</b><span>現在有貨<br><small>可直接加入購物車</small></span></div><div><b>FAST</b><span>不用等預購<br><small>省去上市等待時間</small></span></div><div><b>LAST</b><span>售完為止<br><small>庫存依實際狀況為準</small></span></div></div>`}hero.className='shop-context-hero is-'+kind;if(eyebrow)eyebrow.textContent=e;if(title)title.textContent=t;if(desc)desc.textContent=d;if(badges)badges.innerHTML=b.map(x=>`<span>${esc(x)}</span>`).join('');if(notice)notice.innerHTML=n;if(catalogKicker)catalogKicker.textContent=k;if(catalogTitle)catalogTitle.textContent=ct;syncCounts()}
function readQuery(){const q=new URLSearchParams(location.search);S.query=q.get('q')||'';S.ip=q.get('ip')||'';S.mode=q.get('filter')||'all';S.focus=q.get('focus')||'';return q}
function shopQuery(offset=0){const q={offset,limit:PAGE_SIZE,sort:S.sort,q:S.query,category:S.cat,ip:S.ip,mode:['fav','recent'].includes(S.mode)?'all':S.mode};if(S.mode==='fav')q.ids=[...S.favorites];if(S.mode==='recent')q.ids=S.recent.slice();return q}
function shopKey(){return 'wanye:v283:shop:'+JSON.stringify({q:S.query,ip:S.ip,cat:S.cat,mode:S.mode,sort:S.sort})}
function applyShopData(d,reset){const items=normalizeProducts(d),seen=new Set(S.products.map(productId));if(reset)S.products=items;else items.forEach(p=>{if(!seen.has(productId(p)))S.products.push(p)});S.total=Number(d?.total??S.products.length);S.nextOffset=Number(d?.nextOffset??S.products.length);S.hasMore=!!d?.hasMore;S.counts=d?.counts||S.counts||{};if(Array.isArray(d?.categories)&&d.categories.length)S.categories=d.categories;if(Array.isArray(d?.ips)&&d.ips.length)S.ips=d.ips;renderChips();renderShop(reset,reset?S.products:items);hidePageLoader()}
function renderChips(force=false){const ipBox=$('#shopIps'),catBox=$('#shopCats'),ipSig=S.ips.join('|'),catSig=S.categories.join('|');if(ipBox){if(force||ipBox.dataset.sig!==ipSig){ipBox.innerHTML=S.ips.slice(0,16).map(x=>`<button class="chip" data-ip="${esc(x)}">${esc(x)}</button>`).join('');ipBox.dataset.sig=ipSig}$$('[data-ip]',ipBox).forEach(b=>b.classList.toggle('on',b.dataset.ip===S.ip))}if(catBox){if(force||catBox.dataset.sig!==catSig){catBox.innerHTML=S.categories.slice(0,24).map(x=>`<button class="chip" data-cat="${esc(x)}">${esc(x)}</button>`).join('');catBox.dataset.sig=catSig}$$('[data-cat]',catBox).forEach(b=>b.classList.toggle('on',b.dataset.cat===S.cat))}$$('[data-shop-mode]').forEach(b=>b.classList.toggle('on',b.dataset.shopMode===S.mode))}
function renderShop(reset,list){const grid=$('#shopGrid');if(!grid)return;const html=(list||S.products).map(productCard).join('');if(reset)grid.innerHTML=html||'<div class="empty-box">找不到符合條件的商品</div>';else if(html)grid.insertAdjacentHTML('beforeend',html);$('#shopResult')&&($('#shopResult').textContent=`共 ${Number(S.total||S.products.length).toLocaleString()} 件商品`);$('#shopTotal')&&($('#shopTotal').textContent=Number(S.counts.all??S.total??S.products.length).toLocaleString());$('#shopNew')&&($('#shopNew').textContent=Number(S.counts.new??0).toLocaleString());$('#shopClosing')&&($('#shopClosing').textContent=Number(S.counts.closing??0).toLocaleString());$$('[data-shop-mode]').forEach(b=>b.classList.toggle('on',b.dataset.shopMode===S.mode));if($('#shopMore')){$('#shopMore').style.display=S.hasMore?'inline-flex':'none';$('#shopMore').disabled=false;$('#shopMore').textContent='載入更多商品'}}
async function fetchShop(reset=true){const token=++S.shopRenderToken,q=shopQuery(reset?0:S.nextOffset),grid=$('#shopGrid');document.body.classList.add('shop-filtering');if(grid)grid.setAttribute('aria-busy','true');let snapshotApplied=false;try{if(reset){try{await loadShopStatic();if(token!==S.shopRenderToken)return;const snap=staticShopData(q);if(snap&&Array.isArray(snap.items)){applyShopData(snap,true);snapshotApplied=true}}catch(e){}}const live=await fetchNewestShopWindowV281022(q);if(token!==S.shopRenderToken)return;if(live)applyShopData(live,reset)}catch(e){console.warn('[shop] live API unavailable; keep snapshot',e);if(!snapshotApplied){try{await loadShopStatic();if(token!==S.shopRenderToken)return;applyShopData(staticShopData(q),reset)}catch(_){}}}finally{if(token===S.shopRenderToken){document.body.classList.remove('shop-filtering');if(grid)grid.setAttribute('aria-busy','false')}}}
function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}}
async function initShop(){readQuery();renderShopContext();$('#shopSearch')&&($('#shopSearch').value=S.query);const boot=inlineJson('shopBootData'),defaultView=!S.query&&!S.ip&&!S.cat&&S.mode==='all'&&S.sort==='new';if(boot){S.products=normalizeProducts(boot);S.total=Number(boot.total||S.products.length);S.nextOffset=Number(boot.nextOffset||S.products.length);S.hasMore=!!boot.hasMore;S.counts=boot.counts||{};S.categories=boot.categories||[];S.ips=boot.ips||[];renderChips(true);$('#shopMore')&&($('#shopMore').style.display=S.hasMore?'inline-flex':'none');hidePageLoader()}const schedule=(reset=true)=>{renderChips();const grid=$('#shopGrid');if(grid)grid.setAttribute('aria-busy','true');requestAnimationFrame(()=>fetchShop(reset))};$('#shopSearch')?.addEventListener('input',debounce(e=>{S.query=e.target.value;S.nextOffset=0;schedule(true)},120));$('#shopSort')?.addEventListener('change',e=>{S.sort=e.target.value;S.nextOffset=0;schedule(true)});document.addEventListener('click',e=>{const m=e.target.closest('[data-shop-mode]');if(m){S.mode=m.dataset.shopMode;S.nextOffset=0;renderShopContext();renderChips();schedule(true);return}const ip=e.target.closest('[data-ip]');if(ip){S.ip=S.ip===ip.dataset.ip?'':ip.dataset.ip;S.nextOffset=0;renderShopContext();renderChips();schedule(true);return}const c=e.target.closest('[data-cat]');if(c){S.cat=S.cat===c.dataset.cat?'':c.dataset.cat;S.nextOffset=0;renderShopContext();renderChips();schedule(true)}});loadShopStatic().then(()=>{const idx=S.shopIndex;S.categories=idx.categories;S.ips=idx.ips;S.counts=idx.counts;renderShopContext();renderChips(true);requestAnimationFrame(()=>applyShopData(staticShopData(shopQuery(0)),true))}).catch(()=>{});if(S.focus)addRecent(S.focus);setTimeout(()=>{fetchShop(true).catch(()=>{})},180)}
let KUJI_PUBLIC_ITEMS_V281127=[];
const KUJI_SITE_SETTINGS_V281207={"KUJI-155C81C63796":{"publicMode":"group","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":80,"groupDescription":"","siteCategory":"official"},"KUJI-A46ED74DB0AA":{"publicMode":"coming","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-38CA54CF3E80":{"publicMode":"coming","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-2FEA8D937CF9":{"publicMode":"coming","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-4D953255D949":{"publicMode":"coming","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-55E56CAACBB6":{"publicMode":"coming","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-A04B94D979D6":{"publicMode":"coming","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":80,"groupDescription":"獎賞參考 https://1kuji.com/products/bleach8","siteCategory":"official"},"KUJI-C2F9209169BF":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-3DCB10601F24":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-0E3B2C6C360F":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-A000AA123010":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-323DFFACCBD5":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-DE381B738A43":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-52FB0E5577A5":{"publicMode":"sold","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-4B782FBC8284":{"publicMode":"coming","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":70,"groupDescription":"到貨後依照下單順序抽取","siteCategory":"official"},"KUJI-E670D045C32F":{"publicMode":"coming","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-3EEA272D6188":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-618429C99F79":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-620787EC80A1":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-AD87BE95C73E":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-E618B22F918F":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-47D6B3F596FB":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-5F1E61345703":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-2C3B236B2FB3":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-6050B61FA3D2":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-AB7699DD25EC":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-B0BAB4318DD0":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-89B144F27F39":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-1B1F6606BC47":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-759027FEFABE":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-97C99F9C5815":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-CAE543B3E7B1":{"publicMode":"group","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":22,"groupDescription":"","siteCategory":"custom"},"KUJI-4DE19835B546":{"publicMode":"group","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":71,"groupDescription":"","siteCategory":"official"},"KUJI-AE5579F7B51A":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"},"KUJI-4F7A43099795":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-50EDD39024EA":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"custom"},"KUJI-1FC085B9BAAE":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"[[PNMETA:{\"campaignType\":\"redpacket\",\"edition\":\"\",\"promoText\":\"\"}]]","siteCategory":"official"},"KUJI-3E8999473584":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"[[PNMETA:{\"campaignType\":\"redpacket\",\"edition\":\"\",\"promoText\":\"\"}]]","siteCategory":"official"},"KUJI-B09DF6EFB0D4":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"[[PNMETA:{\"campaignType\":\"redpacket\",\"edition\":\"\",\"promoText\":\"\"}]]","siteCategory":"official"},"KUJI-2CEFB571362E":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"[[PNMETA:{\"campaignType\":\"redpacket\",\"edition\":\"\",\"promoText\":\"\"}]]","siteCategory":"official"},"KUJI-D4E9367D6C64":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"[[PNMETA:{\"campaignType\":\"redpacket\",\"edition\":\"\",\"promoText\":\"\"}]]","siteCategory":"official"},"KUJI-4A201980040D":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"[[PNMETA:{\"campaignType\":\"redpacket\",\"edition\":\"\",\"promoText\":\"\"}]]","siteCategory":"official"},"KUJI-515AEE8BC33A":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"[[PNMETA:{\"campaignType\":\"redpacket\",\"edition\":\"\",\"promoText\":\"\"}]]","siteCategory":"official"},"KUJI-378C0D921BDF":{"publicMode":"normal","plannedLaunchDate":"","groupCloseDate":"","groupTargetQty":0,"groupDescription":"","siteCategory":"official"}};
const KUJI_DISPLAY_META_V281207={
  "KUJI-1FC085B9BAAE":{campaignType:"redpacket"},
  "KUJI-3E8999473584":{campaignType:"redpacket",lastPrizeGone:true},
  "KUJI-B09DF6EFB0D4":{campaignType:"redpacket",lastPrizeGone:true},
  "KUJI-2CEFB571362E":{campaignType:"redpacket"},
  "KUJI-D4E9367D6C64":{campaignType:"redpacket"},
  "KUJI-4A201980040D":{campaignType:"redpacket"},
  "KUJI-515AEE8BC33A":{campaignType:"redpacket"}
};
function kujiParseFrontMetaV281207(raw){
  raw=String(raw||'');
  const m=raw.match(/^\s*\[\[PNMETA:(\{.*?\})\]\]\s*/);
  let meta={},description=raw;
  if(m){try{meta=JSON.parse(m[1])||{}}catch(e){}description=raw.slice(m[0].length);}
  return {found:!!m,edition:String(meta.edition||''),campaignType:String(meta.campaignType||meta.campaign||''),promoText:String(meta.promoText||meta.promo||''),description};
}
function kujiEditionV281207(x){
  const raw=String(x?.edition||'').trim().toLowerCase();
  if(raw==='jp'||raw==='japan'||raw==='日版')return '日版';
  if(raw==='agent'||raw==='tw'||raw==='代理版')return '代理版';
  const name=String(x?.name||'').trim();
  if(/^日版(?:\s|$)/.test(name))return '日版';
  if(/^代理版(?:\s|$)/.test(name))return '代理版';
  return '';
}
function kujiIsRedPacketV281207(x){
  const v=String(x?.campaignType||'').trim().toLowerCase();
  return v==='redpacket'||v==='紅包'||v==='red-envelope';
}
function kujiFrontBadgesV281207(x){
  const tags=[],edition=kujiEditionV281207(x);
  if(edition)tags.push(`<span class="kuji-front-badge edition">${esc(edition)}</span>`);
  if(kujiIsRedPacketV281207(x))tags.push('<span class="kuji-front-badge redpacket">🧧 紅包一番賞</span>');
  return tags.length?`<div class="kuji-front-badges">${tags.join('')}</div>`:'';
}
function kujiPromoNoteV281207(x){
  const t=String(x?.promoText||'').trim();
  return t?`<div class="kuji-front-promo-note">${esc(t)}</div>`:'';
}
function kujiSettingV281207(x){return KUJI_SITE_SETTINGS_V281207[String(x?.id||x?.kujiId||'')]||{}}
function kujiSiteCategoryV281207(x){
  const s=kujiSettingV281207(x);
  const raw=String(x?.siteCategory||x?.rateCategory||x?.kujiCategory||x?.setCategory||s.siteCategory||'').trim().toLowerCase();
  if(/custom|自製|自制|house|original/.test(raw))return 'custom';
  if(/official|官方/.test(raw))return 'official';
  const name=String(x?.name||x?.title||'');
  if(/自製|自制|GK|工作室|Studio|studio|頑皮|YOYO|yoyo|LAMB|lamb|MAX|max/.test(name))return 'custom';
  return 'official';
}
function kujiIsGroupV281207(x){
  const s=kujiSettingV281207(x);
  return String(x?.publicMode||s.publicMode||'normal').toLowerCase()==='group'
}
function kujiApplySettingV281207(x){
  x=Object.assign({},x||{});const s=kujiSettingV281207(x);
  if(!x.publicMode&&s.publicMode)x.publicMode=s.publicMode;
  if(!x.siteCategory&&s.siteCategory)x.siteCategory=s.siteCategory;
  if(!x.groupCloseDate&&s.groupCloseDate)x.groupCloseDate=s.groupCloseDate;
  if(!x.groupTargetQty&&s.groupTargetQty)x.groupTargetQty=s.groupTargetQty;
  if(!x.groupDescription&&s.groupDescription)x.groupDescription=s.groupDescription;
  if(!x.plannedLaunchDate&&s.plannedLaunchDate)x.plannedLaunchDate=s.plannedLaunchDate;
  const id=String(x.id||x.kujiId||''),direct=KUJI_DISPLAY_META_V281207[id]||{},meta=kujiParseFrontMetaV281207(x.groupDescription||'');
  if(!x.edition)x.edition=String(meta.edition||direct.edition||'');
  if(!x.campaignType)x.campaignType=String(meta.campaignType||(meta.found?'':direct.campaignType)||'');
  if(!x.promoText)x.promoText=String(meta.promoText||direct.promoText||'');
  if(redLastGoneV281260(id)){
    x.lastPrizeGone=true;
    x.lastPrizeExists=true;
    x.lastPrizeGiven=true;
  }
  x.groupDescription=meta.description;
  return x;
}
function kujiCountsV281207(items){
  items=Array.isArray(items)?items.map(kujiApplySettingV281207):[];
  const redpacket=items.filter(kujiIsRedPacketV281207);
  const rest=items.filter(x=>!kujiIsRedPacketV281207(x));
  const group=rest.filter(kujiIsGroupV281207);
  const store=rest.filter(x=>!kujiIsGroupV281207(x));
  const official=store.filter(x=>kujiSiteCategoryV281207(x)==='official');
  const custom=store.filter(x=>kujiSiteCategoryV281207(x)==='custom');
  return {redpacket:redpacket.length,group:group.length,store:store.length,official:official.length,custom:custom.length};
}
function kujiRedPacketPoolSummaryV281208(items){
  items=Array.isArray(items)?items:[];
  let remaining=0,total=0,major=0;
  items.forEach(raw=>{
    const x=kujiApplySettingV281207(raw);
    remaining+=kujiCorrectRemainingV281207(x);
    total+=Math.max(0,Number(x.totalDraws??x.total??x.totalCount??x.initialCount??0));
    major+=kujiCorrectMajorRemainingV281207(x);
  });
  const sold=Math.max(0,total-remaining),pct=total>0?Math.max(0,Math.min(100,sold/total*100)):0;
  return {remaining,total,sold,major,pct};
}
// v28.12.60：紅包數量與文字由後台「前台內容」設定
function redSiteV281260(k,d){const v=window.WANYE_SITE?.text(k);return v?v:d}
function redCountV281260(){const w=window.WANYE_SITE,n=w?w.int('redpacket_count',94):94,t=w?w.int('redpacket_total',0):0;return n.toLocaleString()+(t?' / '+t.toLocaleString():'')+' 包'}
function redLastGoneV281260(id){const a=window.WANYE_SITE?.rows('redpacket_last_gone');return a?a.includes(id):KUJI_DISPLAY_META_V281207[id]?.lastPrizeGone===true}
window.addEventListener('wanye:site',()=>{if(KUJI_PUBLIC_ITEMS_V281127.length)kujiRenderFilteredV281207()});
function kujiOverviewSectionV281207(key,title,kicker,desc,items,empty){
  const icon=key==='redpacket'?'draw':(key==='group'?'kuji-group':(key==='official'?'kuji-official':'kuji-custom'));
  const pool=key==='redpacket'?kujiRedPacketPoolSummaryV281208(items):null;
  const poolHtml=pool?`<div class="kuji-redpacket-pool">
    <div class="kuji-redpacket-pool-title"><span>🧧 ${esc(redSiteV281260('redpacket_title','共用紅包池'))}</span><small>活動紅包數量</small></div>
    <div class="kuji-redpacket-pool-pending-text"><strong>${redCountV281260()}</strong><span>${esc(redSiteV281260('redpacket_note','目前紅包數量'))}</span></div>
    <button class="draw-cta kf-live red-live" type="button" data-live-draw="RED">線上抽紅包　NT$ 1,500／抽</button>
  </div>`:'';
  return `<section id="kuji-section-${key}" class="kuji-overview-block ${key}">
    <div class="kuji-overview-head"><div class="kuji-section-title"><span class="kuji-section-icon"><svg class="ui-icon" aria-hidden="true"><use href="./assets/ui-icons.svg#${icon}"></use></svg></span><h3>${esc(title)}</h3></div><span class="kuji-section-count">${items.length}</span></div>
    ${poolHtml}
    <div class="kuji-overview-grid">${items.map(kujiPublicCardV281127).join('')||`<div class="empty-box">${esc(empty)}</div>`}</div>
  </section>`;
}
function kujiPrizeRemainingTotalV281207(x){
  const prizes=Array.isArray(x?.prizes)?x.prizes:[];
  if(!prizes.length)return null;
  let seen=false,total=0;
  for(const p of prizes){
    if(!p||p.lastPrize)continue;
    const n=Number(p.remainingQty);
    if(Number.isFinite(n)){seen=true;total+=Math.max(0,n)}
  }
  return seen?total:null;
}
function kujiPrizeMajorRemainingV281207(x){
  const prizes=Array.isArray(x?.prizes)?x.prizes:[];
  if(!prizes.length)return null;
  let seen=false,total=0;
  for(const p of prizes){
    if(!p||p.lastPrize||!p.major)continue;
    const n=Number(p.remainingQty);
    if(Number.isFinite(n)){seen=true;total+=Math.max(0,n)}
  }
  return seen?total:null;
}
function kujiCorrectRemainingV281207(x){
  const prizeTotal=kujiPrizeRemainingTotalV281207(x);
  if(prizeTotal!==null)return prizeTotal;
  return Math.max(0,Number(x?.remainingDraws??x?.remaining??x?.remainingCount??x?.left??x?.totalRemaining??0));
}
function kujiCorrectMajorRemainingV281207(x){
  const prizeTotal=kujiPrizeMajorRemainingV281207(x);
  if(prizeTotal!==null)return prizeTotal;
  return Math.max(0,Number(x?.majorRemaining??x?.topPrizeRemaining??x?.major??x?.aRemaining??0));
}
function kujiPublicCardV281127(raw){
  const x=kujiApplySettingV281207(raw),mode=String(x.publicMode||'normal'),id=String(x.id||''),name=x.name||x.title||'一番賞',img=imageMarkup(x,520),badges=(kujiNewV281430(x)?'<span class="ki-new">新上架</span>':'')+kujiFrontBadgesV281207(x),promoNote=kujiPromoNoteV281207(x);
  const prizeRemain=kujiPrizeRemainingTotalV281207(x),prizeMajor=kujiPrizeMajorRemainingV281207(x),remainRaw=prizeRemain!==null?prizeRemain:(x.remainingDraws??x.remaining??x.remainingCount??x.left??x.totalRemaining),totalRaw=x.totalDraws??x.total??x.totalCount??x.initialCount,majorRaw=prizeMajor!==null?prizeMajor:(x.majorRemaining??x.topPrizeRemaining??x.major??x.aRemaining);
  const remain=Number(remainRaw),total=Number(totalRaw),major=Number(majorRaw),hasRemain=remainRaw!==undefined&&remainRaw!==null&&Number.isFinite(remain),hasTotal=totalRaw!==undefined&&totalRaw!==null&&Number.isFinite(total),hasMajor=majorRaw!==undefined&&majorRaw!==null&&Number.isFinite(major);
  const soldRaw=hasTotal&&hasRemain?Math.max(0,total-remain):(x.soldDraws??null),sold=Number(soldRaw),hasSold=soldRaw!==undefined&&soldRaw!==null&&Number.isFinite(sold),pct=hasTotal&&total>0&&hasSold?Math.max(0,Math.min(100,sold/total*100)):0;
  const majorRate=Number(x.majorRate||0),lastText=kujiIsRedPacketV281207(x)?(x.lastPrizeGone?'最後賞已無':(x.lastPrizeGiven?'最後賞已送出':'最後賞仍在')):(x.lastPrizeExists?(x.lastPrizeGiven?'最後賞已送出':'最後賞仍在'):'');
  /* v28.12.78 三種卡片共用同一個格式：每一列固定放同一種資料，沒有資料就留空，由樣式讓整排對齊 */
  const cell=(l,v,u)=>`<div class="kuji-info-cell"><small>${l}</small><strong>${v}</strong><span>${u}</span></div>`,pill=(t,c='')=>t?`<span class="kuji-detail-pill ${c}">${esc(t)}</span>`:'';
  const card=o=>`<article class="draw-card kuji-fix${o.cls||''}" data-kuji-category="${o.cat}">
    <div class="draw-card-media">${img}<span class="draw-status ${o.tagCls||''}">${o.tag}</span></div>
    <div class="kf-badge">${badges}</div>
    <h3 title="${esc(name)}">${esc(name)}</h3>
    <div class="kf-promo">${promoNote}</div>
    <div class="kf-price">${o.price||''}</div>
    <div class="kuji-info-grid" data-n="${o.cells.length}">${o.cells.join('')}</div>
    <div class="kf-bar">${o.pct===undefined?'':`<div class="draw-progress"><i style="width:${o.pct}%"></i></div>`}</div>
    <div class="kf-note">${o.notes.join('')}</div>
    ${o.live?`<div class="kf-act"><button class="draw-cta" type="button" ${o.btn}</button><button class="draw-cta kf-live" type="button" data-live-draw="${esc(id)}" hidden>線上抽</button></div>`:o.red?`<div class="kf-act"><button class="draw-cta ${o.btnCls||''}" type="button" ${o.btn}</button><button class="draw-cta kf-live" type="button" data-live-draw="RED">線上抽紅包</button></div>`:`<button class="draw-cta ${o.btnCls||''}" type="button" ${o.btn}</button>`}
  </article>`;
  /* v28.14.46 今日優惠：店內抽才有，集單和紅包沒有 */const dl=mode==='normal'&&!x.closed&&!kujiIsRedPacketV281207(x)&&window.PN_DEAL&&PN_DEAL.has('k',id)?PN_DEAL.price('k',id,Number(x.price)):0,price=x.price?`<div class="draw-price">${dl?`<span class="dl-k"><del>${money(x.price)}</del> ${money(dl)} <small>/ 抽</small> <em>今日 ${PN_DEAL.rate()}</em></span>`:`${money(x.price)} <small>/ 抽</small>`}</div>`:'';
  if(kujiIsRedPacketV281207(x)){
    const liveMajorRate=hasRemain&&remain>0&&hasMajor?(major/remain*100):majorRate;
    return card({red:!x.closed,cls:' kuji-redpacket-card',cat:'redpacket',tag:x.closed?'活動已結束':'紅包活動',tagCls:'redpacket '+(x.closed?'closed':''),
      cells:[cell('大賞剩餘',hasMajor?major:'—','個'),cell('目前大賞率',Number(liveMajorRate||0).toFixed(2)+'%','')],
      notes:[pill(lastText,x.lastPrizeExists&&!x.lastPrizeGiven?'last':'')],btnCls:'redpacket',btn:`data-kuji-rate-open="${esc(id)}">查看獎項配率`});
  }
  if(mode==='group'){
    const target=Math.max(0,Number(x.groupTargetQty||x.totalDraws||x.total||0)),reserved=Math.max(0,Number(x.groupReservedQty||0)),confirmed=Math.max(0,Number(x.groupConfirmedQty||0)),remainGroup=Math.max(0,target-reserved),pctGroup=target?Math.min(100,reserved/target*100):0,closed=!!x.closed||remainGroup<=0;
    return card({cat:kujiSiteCategoryV281207(x),tag:closed?'集單截止':'集單中',tagCls:closed?'closed':'',price,pct:pctGroup,
      cells:[cell('已登記',reserved,'抽'),cell('剩餘名額',remainGroup,'抽'),cell('已收款',confirmed,'抽'),cell('目標',target||'—','抽')],
      notes:[pill(x.groupCloseDate?'截止 '+x.groupCloseDate:'')],btn:`data-kuji-group-open="${esc(id)}" ${closed?'disabled':''}>${closed?'集單已截止':'查看集單，我要跟單'}`});
  }
  const cat=kujiSiteCategoryV281207(x),promos=Array.isArray(x.promotions)?x.promotions:[],normalLastText=x.lastPrizeExists?(x.lastPrizeGiven?'最後賞已送出':'最後賞仍在'):'';
  return card({live:!x.closed&&Number(x.price)>0&&(!hasRemain||remain>0),cat,tag:x.closed?'已結束':(cat==='custom'?'自製套':'官方套'),tagCls:x.closed?'closed':'',price,pct,
    cells:[cell('剩餘',hasRemain?remain:'—','抽'),cell('總抽數',hasTotal?total:'—','抽'),cell('已抽',hasSold?sold:'—','抽'),cell('大賞剩餘',hasMajor?major:'—','個')],
    notes:[pill(normalLastText)].concat(promos.map(p=>pill(Number(p.qty||0)+' 抽 '+money(p.totalPrice)))),btn:`data-kuji-rate-open="${esc(id)}">查看獎項配率`});
}
window.WANYE_KUJI_FIND=id=>findPublicKujiV281127(id);window.WANYE_KUJI_RED=()=>KUJI_PUBLIC_ITEMS_V281127.filter(x=>!x.closed&&kujiIsRedPacketV281207(x));
{let k='';window.addEventListener('wanye:deals',()=>{const n=JSON.stringify([PN_DEAL.data&&PN_DEAL.data.on,PN_DEAL.data&&PN_DEAL.data.k]);if(n===k)return;k=n;document.querySelectorAll('.kuji-fix').forEach(c=>{const b=c.querySelector('[data-kuji-rate-open]'),x=b&&findPublicKujiV281127(b.dataset.kujiRateOpen),e=c.querySelector('.kf-price');if(!x||!e)return;const t=document.createElement('div');t.innerHTML=kujiPublicCardV281127(x);const q=t.querySelector('.kf-price');if(q&&q.innerHTML!==e.innerHTML)e.innerHTML=q.innerHTML})})}
function findPublicKujiV281127(id){return KUJI_PUBLIC_ITEMS_V281127.find(x=>String(x.id||'')===String(id||''))||null}
function openKujiGroupV281127(id){
  const x=findPublicKujiV281127(id);if(!x)return toast('集單資料尚未載入');kujiSeenV281446(id);addGlobalUi();const modal=$('#productModal'),contact=readJson('wanye:memberContact',{})||{},target=Number(x.groupTargetQty||x.total||0),reserved=Number(x.groupReservedQty||0),remain=Math.max(0,target-reserved),price=Number(x.price||0);
  modal.innerHTML=`<div class="online-modal-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="online-modal-head"><div class="online-modal-cover">${imageMarkup(x,900,'',true)}</div><div class="online-modal-summary"><div class="draw-kicker">GROUP KUJI</div><h2>${esc(x.name||'一番賞集單')}</h2><div class="online-modal-price">${money(price)} <small>/ 抽</small></div><div class="online-modal-stats"><span><b>${reserved}</b> 已登記</span><span><b>${remain}</b> 剩餘名額</span><span><b>${target||'—'}</b> 目標抽數</span></div>${x.groupDescription?`<p>${esc(x.groupDescription)}</p>`:''}${x.groupCloseDate?`<div class="online-notice">集單截止：${esc(x.groupCloseDate)}</div>`:''}</div></div><div class="online-order-box"><div class="online-modal-subhead"><b>跟單登記</b><span>送出後由頑夜確認款項；不會立即抽獎</span></div><div class="online-order-fields"><input id="kujiGroupNameV281127" value="${esc(contact.name||'')}" placeholder="姓名"><input id="kujiGroupPhoneV281127" inputmode="tel" value="${esc(contact.phone||'')}" placeholder="手機號碼"><input id="kujiGroupLineV281127" value="${esc(contact.lineId||localStorage.getItem('wanye:rememberLineId')||'')}" placeholder="LINE ID"><input id="kujiGroupQtyV281127" type="number" min="1" max="${remain}" step="1" value="1" placeholder="抽數"><input id="kujiGroupBankV281127" inputmode="numeric" maxlength="5" placeholder="匯款後五碼（尚未匯款可留空）"><input id="kujiGroupNoteV281127" placeholder="備註（可不填）"></div><div class="online-order-total">本次 ${money(price)} × <span id="kujiGroupQtyTextV281127">1</span> ＝ <strong id="kujiGroupTotalV281127">${money(price)}</strong></div><button class="online-submit-btn" type="button" data-kuji-group-submit>送出跟單</button><div id="kujiGroupResultV281127"></div></div></div>`;
  modal.classList.remove('hidden');$('.backdrop')?.classList.remove('hidden');document.body.classList.add('modal-open');
  const q=$('#kujiGroupQtyV281127');q?.addEventListener('input',()=>{let n=Math.max(1,Math.min(remain,Math.trunc(Number(q.value||1))));$('#kujiGroupQtyTextV281127').textContent=n;$('#kujiGroupTotalV281127').textContent=money(price*n)});
}
async function submitKujiGroupV281127(){
  const modal=$('#productModal'),id=modal?.querySelector('[data-kuji-group-submit]')?.dataset.kujiGroupSubmit||'',x=findPublicKujiV281127(id)||findPublicKujiV281127(modal?.dataset.kujiId||'');
  const current=x||KUJI_PUBLIC_ITEMS_V281127.find(v=>String(v.id||'')===String(modal?.getAttribute('data-kuji-id')||''));if(!current)return toast('找不到集單資料');
  const name=$('#kujiGroupNameV281127')?.value.trim()||'',phone=$('#kujiGroupPhoneV281127')?.value.replace(/[\s-]/g,'')||'',lineId=$('#kujiGroupLineV281127')?.value.trim()||'',qty=Math.trunc(Number($('#kujiGroupQtyV281127')?.value||0)),bankLast5=$('#kujiGroupBankV281127')?.value.trim()||'',note=$('#kujiGroupNoteV281127')?.value.trim()||'';
  if(!name)return toast('請輸入姓名');if(!/^09\d{8}$/.test(phone))return toast('手機號碼格式不正確');if(!lineId)return toast('請輸入 LINE ID');if(!(qty>0))return toast('請輸入抽數');if(bankLast5&&!/^\d{5}$/.test(bankLast5))return toast('匯款後五碼請輸入 5 位數字');
  const b=modal.querySelector('[data-kuji-group-submit]');if(b){b.disabled=true;b.textContent='送出中…'}
  try{
    const total=Number(current.price||0)*qty,r=await rpcWrite('submitKujiGroupOrderV28124',[current.id,{name,phone,lineId,qty,bankLast5,paidAmount:bankLast5?total:0,deliveryMethod:'抽完在賞櫃選',note,requestId:'KG-'+Date.now()+'-'+Math.random().toString(36).slice(2)}]);
    const out=$('#kujiGroupResultV281127');if(out)out.innerHTML=`<div class="online-notice"><b>✅ 跟單已送出</b><br>登記 ${qty} 抽，應付 ${money(total)}。${bankLast5?' 已送出匯款後五碼，等待後台核帳。':' 尚未填匯款後五碼，後台會先保留為待確認。'}<br>抽完後，用同一支手機和 LINE ID 登入會員，到「我的賞櫃」選自取、超取或宅配。</div>`;if(out&&!bankLast5&&window.PN_WALLET)PN_WALLET.after(out,'KG',r.id,total,'kuji.html');
    if(r?.summary){current.groupReservedQty=Number(r.summary.reservedQty||current.groupReservedQty||0);current.groupConfirmedQty=Number(r.summary.qty||current.groupConfirmedQty||0)}toast('集單登記成功');
  }catch(e){toast(e.message||'送出失敗');if(b){b.disabled=false;b.textContent='重新送出'}}
}
async function kujiResolveDetailCodeV281207(x){
  if(x?.publicCode)return String(x.publicCode);
  try{
    const full=await rpcRead('getPublicKujiList',[]),items=Array.isArray(full?.items)?full.items:genericItems(full,['items','kuji','list','sets']);
    const hit=items.find(v=>String(v.id||v.kujiId||'')===String(x?.id||'')||String(v.name||v.title||'')===String(x?.name||x?.title||''));
    if(hit?.publicCode){
      x.publicCode=String(hit.publicCode);
      Object.assign(x,hit);
      return x.publicCode;
    }
  }catch(e){console.warn('[kuji] resolve publicCode failed',e)}
  return '';
}
function kujiPrizeAvailableV281207(p,lastPrizeGiven){
  if(p?.lastPrize)return !lastPrizeGiven;
  return Number(p?.remainingQty||0)>0;
}
function kujiPrizeCardV281207(p,lastPrizeGiven){
  p=p||{};const grade=String(p.grade||'獎項'),name=String(p.name||grade),isLast=!!p.lastPrize,isMajor=!!p.major;
  const original=Math.max(0,Number(p.originalQty||0)),remain=isLast?(lastPrizeGiven?0:1):Math.max(0,Number(p.remainingQty||0));
  const available=kujiPrizeAvailableV281207(p,lastPrizeGiven),prob=Number(p.probability||0),img=String(p.imageUrl||'').trim();
  const badge=isLast?(available?'最後賞還在':'最後賞已送出'):(available?('剩 '+remain+' 個'):'已抽完');
  const tone=isLast?'last':(isMajor?'major':'normal');
  return `<article class="kuji-prize-visual-card ${available?'available':'soldout'} ${tone}">
    <button class="kuji-prize-visual-media" type="button" ${img?`data-image-zoom="${esc(img)}" data-image-title="${esc(grade+' '+name)}"`:''} ${img?'':'disabled'}>
      ${img?`<img src="${esc(thumbUrl(img,520))}" alt="${esc(grade+' '+name)}" loading="lazy" decoding="async">`:`<div class="kuji-prize-noimage"><strong>${esc(grade)}</strong><span>尚未設定獎項圖片</span></div>`}
      <span class="kuji-prize-grade">${esc(grade)}</span>
      <span class="kuji-prize-stock-badge">${esc(badge)}</span>
    </button>
    <div class="kuji-prize-visual-body">
      <h4>${esc(name)}</h4>
      <div class="kuji-prize-meta">
        ${isLast?`<span><b>${available?'還在':'已送出'}</b> 最後賞</span>`:`<span><b>${remain}</b> / ${original} 個</span>`}
        ${!isLast&&available&&prob>0?`<span>目前機率 <b>${prob.toFixed(2)}%</b></span>`:''}
      </div>
      <div class="kuji-prize-tags">
        ${isMajor?'<span class="major">大賞</span>':''}
        ${isLast?'<span class="last">最後賞</span>':''}
        ${!available?'<span class="gone">已抽完</span>':''}
      </div>
    </div>
  </article>`;
}
function kujiPrizeOrderV281207(p){
  p=p||{};
  const grade=String(p.grade||'').trim(),upper=grade.toUpperCase().replace(/\s+/g,'');
  if(p.lastPrize||/最後賞|LAST(?:ONE)?(?:賞)?|ラストワン/.test(upper))return [90,0,upper];
  const letter=upper.match(/^([A-Z])(?:賞|PRIZE)?(?:[-_ ]?\d+)?$/);
  if(letter)return [10,letter[1].charCodeAt(0)-65,upper];
  const num=upper.match(/^(\d+)(?:賞|PRIZE)?/);
  if(num)return [20,Number(num[1]),upper];
  if(/^(?:小賞|一般賞|普通賞|普賞|末賞)$/.test(grade))return [80,0,upper];
  return [60,0,upper];
}
function kujiPrizeSortV281207(a,b){
  const ak=kujiPrizeOrderV281207(a),bk=kujiPrizeOrderV281207(b);
  if(ak[0]!==bk[0])return ak[0]-bk[0];
  if(ak[1]!==bk[1])return ak[1]-bk[1];
  return String(ak[2]||'').localeCompare(String(bk[2]||''),'zh-Hant',{numeric:true,sensitivity:'base'});
}
function kujiPrizeGalleryV281207(prizes,lastPrizeGiven){
  prizes=Array.isArray(prizes)?prizes:[];
  const available=prizes.filter(p=>kujiPrizeAvailableV281207(p,lastPrizeGiven)).slice().sort(kujiPrizeSortV281207);
  const gone=prizes.filter(p=>!kujiPrizeAvailableV281207(p,lastPrizeGiven)).slice().sort(kujiPrizeSortV281207);
  return `<div class="kuji-prize-gallery">
    <div class="kuji-prize-section-head">
      <div><h3>現在還抽得到</h3></div>
      <span>${available.length} 種還有獎</span>
    </div>
    <div class="kuji-prize-visual-grid">${available.map(p=>kujiPrizeCardV281207(p,lastPrizeGiven)).join('')||'<div class="empty-box">目前沒有剩餘獎項</div>'}</div>
    ${gone.length?`<details class="kuji-prize-gone-wrap"><summary>查看已抽完獎項（${gone.length}）</summary><div class="kuji-prize-visual-grid gone">${gone.map(p=>kujiPrizeCardV281207(p,lastPrizeGiven)).join('')}</div></details>`:''}
  </div>`;
}
function renderKujiRateDetailV281207(modal,x,d){
  const merged=kujiApplySettingV281207(Object.assign({},x||{},d||{})),prizes=Array.isArray(d?.prizes)?d.prizes:(Array.isArray(x?.prizes)?x.prizes:[]);
  const prizeSource={prizes},prizeRemain=kujiPrizeRemainingTotalV281207(prizeSource),prizeMajor=kujiPrizeMajorRemainingV281207(prizeSource),remaining=prizeRemain!==null?prizeRemain:Number(d?.remainingDraws??x?.remainingDraws??0),total=Number(d?.totalDraws??x?.totalDraws??0),sold=total>0?Math.max(0,total-remaining):Number(d?.soldDraws??x?.soldDraws??0),major=prizeMajor!==null?prizeMajor:Number(d?.majorRemaining??x?.majorRemaining??0),majorRate=remaining>0?(major/remaining*100):0;
  const pct=total>0?Math.max(0,Math.min(100,sold/total*100)):0,promo=Array.isArray(d?.promotions)?d.promotions:(Array.isArray(x?.promotions)?x.promotions:[]),redpacket=kujiIsRedPacketV281207(merged);
  const lastGone=!!merged.lastPrizeGone,lastExists=!!(d?.lastPrizeExists??x?.lastPrizeExists??merged.lastPrizeExists),lastGiven=lastGone||!!(d?.lastPrizeGiven??x?.lastPrizeGiven??merged.lastPrizeGiven),lastText=redpacket?(lastGone?'最後賞已無':(lastGiven?'最後賞已送出':'最後賞還在')):(lastExists?(lastGiven?'最後賞已送出':'最後賞還在'):'');
  const badges=kujiFrontBadgesV281207(merged),promoNote=kujiPromoNoteV281207(merged);
  modal.innerHTML=`<div class="online-modal-shell kuji-rate-modal-v281207 ${redpacket?'kuji-redpacket-modal':''}">
    <button class="product-modal-close" type="button" data-close-ui>×</button>
    <div class="kuji-rate-hero">
      <button class="kuji-rate-cover" type="button" ${merged.imageUrl?`data-image-zoom="${esc(merged.imageUrl)}" data-image-title="${esc(merged.name||'一番賞')}"`:''}>
        ${imageMarkup(merged,1000,'',true)}
      </button>
      <div class="kuji-rate-summary">
        ${badges}<h2>${esc(merged.name||'一番賞')}</h2>${promoNote}
        ${!redpacket&&merged.price?`<div class="kuji-rate-price">${money(merged.price)} <small>/ 抽</small></div>`:''}
        <div class="kuji-rate-main-stats">
          <div><small>剩餘抽數</small><strong>${remaining}</strong><span>抽</span></div>
          <div><small>已抽</small><strong>${sold}</strong><span>抽</span></div>
          <div><small>總抽數</small><strong>${total}</strong><span>抽</span></div>
          <div><small>大賞剩餘</small><strong>${major}</strong><span>個</span></div>
        </div>
        <div class="draw-progress ${redpacket?'redpacket':''}"><i style="width:${pct}%"></i></div>
        <div class="kuji-rate-pills">
          ${majorRate>0?`<span class="hot">${redpacket?'目前大賞率':'大賞率'} ${majorRate.toFixed(2)}%</span>`:''}
          ${lastText?`<span class="${!lastGiven&&(redpacket||lastExists)?'last':''}">${esc(lastText)}</span>`:''}
        </div>
        ${!redpacket&&promo.length?`<div class="kuji-rate-promo"><b>多抽優惠</b><span>${promo.map(p=>Number(p.qty||0)+'抽 '+money(p.totalPrice)).join('　')}</span></div>`:''}
        <button class="draw-cta kf-live" type="button" data-live-draw="${esc(redpacket?merged.closed?'':'RED':!merged.closed&&merged.price&&remaining>0?merged.id||'':'')}"${redpacket&&!merged.closed?'':' hidden'}>${redpacket?'線上抽紅包':'線上抽'}</button>
      </div>
    </div>
    ${kujiPrizeGalleryV281207(prizes,lastGiven)}
  </div>`;
}
function kujiDetailCacheGetV281208(code,maxAge=300000){
  if(!code)return null;
  try{
    const cached=persistentGet('wanye:kuji:detail:'+code,maxAge);
    if(!cached)return null;
    return cached.data&&typeof cached.data==='object'?cached.data:cached;
  }catch(e){return null}
}
function kujiApplyDetailV281208(x,d,code){
  if(!x||!d)return x;
  const prizes=Array.isArray(d.prizes)?d.prizes:(Array.isArray(x.prizes)?x.prizes:[]);
  Object.assign(x,d,{publicCode:code||x.publicCode||'',prizes});
  const remain=kujiPrizeRemainingTotalV281207(x),major=kujiPrizeMajorRemainingV281207(x);
  if(remain!==null)x.remainingDraws=remain;
  if(major!==null)x.majorRemaining=major;
  if(Number(x.totalDraws||0)>0&&remain!==null)x.soldDraws=Math.max(0,Number(x.totalDraws)-remain);
  return x;
}
const KUJI_DETAIL_PREFETCHING_V281208=new Map();
async function prefetchKujiDetailV281208(x,force=false){
  if(!x||String(x.publicMode||'normal')==='group')return null;
  let code=String(x.publicCode||'');
  if(!code)code=await kujiResolveDetailCodeV281207(x);
  if(!code)return null;
  if(!force){
    const cached=kujiDetailCacheGetV281208(code,45000);
    if(cached){kujiApplyDetailV281208(x,cached,code);return cached}
  }
  if(KUJI_DETAIL_PREFETCHING_V281208.has(code))return KUJI_DETAIL_PREFETCHING_V281208.get(code);
  const task=(async()=>{
    const d=await rpcRead('getPublicKuji',[code]);
    kujiApplyDetailV281208(x,d,code);
    try{persistentSet('wanye:kuji:detail:'+code,{fetchedAt:Date.now(),data:d})}catch(_){}
    return d;
  })().finally(()=>KUJI_DETAIL_PREFETCHING_V281208.delete(code));
  KUJI_DETAIL_PREFETCHING_V281208.set(code,task);
  return task;
}
let KUJI_PREFETCH_OBSERVER_V281208=null;
function bindKujiDetailPrefetchV281208(){
  const buttons=$$('[data-kuji-rate-open]');
  if(!buttons.length)return;
  const warm=btn=>{
    const id=btn?.dataset?.kujiRateOpen,x=findPublicKujiV281127(id);
    if(x)prefetchKujiDetailV281208(x,false).catch(()=>{});
  };
  // 不再用 viewport 自動預抓全部卡片，避免一進頁就同時打多支 getPublicKuji。
  buttons.forEach(b=>{
    if(b.dataset.prefetch281208==='1')return;
    b.dataset.prefetch281208='1';
    b.addEventListener('pointerenter',()=>warm(b),{passive:true});
    b.addEventListener('focus',()=>warm(b),{passive:true});
    b.addEventListener('touchstart',()=>warm(b),{passive:true,once:true});
  });
}
// v28.12.38: the list carries no prizes, so every 查看配率 used to wait for one 4-7s backend
// read behind an empty window. The hourly file now holds every set's prizes: the window
// opens with them, says from when they are, and is corrected when the live answer is in.
let KUJI_DETAIL_FILE_V281238=null;
function loadKujiDetailFileV281238(){
  if(!KUJI_DETAIL_FILE_V281238)KUJI_DETAIL_FILE_V281238=fetch('./snapshot/kuji-details.json').then(r=>r.ok?r.json():null).then(d=>{if(!d||!d.data||!d.data.items)throw 0;return d.data.items}).catch(()=>{KUJI_DETAIL_FILE_V281238=null;return {}});
  return KUJI_DETAIL_FILE_V281238;
}
function kujiClockV281238(ms){const d=new Date(ms),t=d.toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false});return d.toDateString()===new Date().toDateString()?t:(d.getMonth()+1)+'/'+d.getDate()+' '+t}
function kujiRateStatusV281238(modal,kind,text){
  const e=$('.kuji-rate-status',modal);if(!e)return;e.className='kuji-rate-status is-'+kind;$('span',e).textContent=text;
}
// Redraw without losing the visitor's place: scroll, the opened 已抽完 list, loaded pictures.
function paintKujiRateV281238(modal,x,d){
  const top=modal.scrollTop,shell=$('.online-modal-shell',modal),inner=shell?shell.scrollTop:0,open=!!$('.kuji-prize-gone-wrap',modal)?.open,old=new Map();
  $$('img',modal).forEach(i=>{if(i.complete&&i.naturalWidth)old.set(i.getAttribute('src'),i)});
  renderKujiRateDetailV281207(modal,x,d);
  $$('img',modal).forEach(i=>{const k=i.getAttribute('src'),o=old.get(k);if(o){old.delete(k);i.replaceWith(o)}});
  const gone=$('.kuji-prize-gone-wrap',modal);if(gone&&open)gone.open=true;
  modal.scrollTop=top;const now=$('.online-modal-shell',modal);if(now)now.scrollTop=inner;
  $('.kuji-rate-summary',modal)?.insertAdjacentHTML('beforeend','<div class="kuji-rate-status" role="status"><i aria-hidden="true"></i><span></span></div>');
}
/* v28.14.46 每一套的瀏覽次數：同一台裝置 30 分鐘內重複看同一套只送一次。只送套組編號，不送是誰 */
function kujiSeenV281446(id){try{const day=new Date(Date.now()+288e5).toISOString().slice(0,10),b=JSON.parse(localStorage.getItem('wanye:kujiSeen')||'{}'),m=b.d===day?b:{d:day,l:{}},was=m.l[id]||0;if(Date.now()-was<18e5)return;m.l[id]=Date.now();localStorage.setItem('wanye:kujiSeen',JSON.stringify(m));const u=window.WANWAN_GAS_EXEC_URL,t=JSON.stringify({action:'trackKujiViewV281446',args:[{id,first:was?0:1}]});if(u&&!(navigator.sendBeacon&&navigator.sendBeacon(u,t)))fetch(u,{method:'POST',mode:'no-cors',keepalive:true,body:t}).catch(()=>{})}catch(e){}}
async function openKujiRateV281127(id){
  const x=findPublicKujiV281127(id);if(!x)return toast('配率資料尚未載入');kujiSeenV281446(id);
  addGlobalUi();const modal=$('#productModal');modal.dataset.kujiDetailId=String(id);
  const mine=()=>String(modal.dataset.kujiDetailId||'')===String(id)&&!modal.classList.contains('hidden');
  let code=String(x.publicCode||''),shownAt=0,live=false;
  const cached=()=>{try{const v=code?persistentGet('wanye:kuji:detail:'+code,864e5):null;return v&&v.data&&Array.isArray(v.data.prizes)&&v.data.prizes.length?{at:Number(v.fetchedAt||0),data:v.data}:null}catch(e){return null}};
  const show=b=>{if(!b||live||!mine()||b.at<=shownAt)return;shownAt=b.at;paintKujiRateV281238(modal,Object.assign({},x),b.data);kujiRateStatusV281238(modal,'wait','先顯示 '+kujiClockV281238(b.at)+' 的配率，正在更新最新數字…')};
  modal.classList.remove('hidden');$('.backdrop')?.classList.remove('hidden');document.body.classList.add('modal-open');
  // Name, picture, remaining draws are in the list already; only the prizes may be missing.
  paintKujiRateV281238(modal,Object.assign({},x,{prizes:[]}),null);modal.scrollTop=0;
  const box=$('.kuji-prize-gallery',modal);if(box)box.innerHTML='<div class="empty-box">獎項讀取中…</div>';
  kujiRateStatusV281238(modal,'wait','正在讀取最新配率…');
  show(cached());
  loadKujiDetailFileV281238().then(f=>{const v=f[code];if(v&&v.data&&Array.isArray(v.data.prizes)&&v.data.prizes.length)show({at:Number(v.at||0)*1000,data:v.data})});
  try{
    if(!code)code=await kujiResolveDetailCodeV281207(x);
    if(!code)throw new Error('找不到公開配率');
    const d=await prefetchKujiDetailV281208(x,true);
    if(!mine())return;
    live=true;paintKujiRateV281238(modal,x,d||x);kujiRateStatusV281238(modal,'live','已是最新配率（'+kujiClockV281238(Date.now())+'）');
  }catch(e){
    console.warn('[kuji] live detail unavailable',e);if(!mine())return;
    if(shownAt)kujiRateStatusV281238(modal,'warn','後端忙線，目前顯示 '+kujiClockV281238(shownAt)+' 的配率');
    else{kujiRateStatusV281238(modal,'warn','暫時讀不到配率');const b=$('.kuji-prize-gallery',modal);if(b)b.innerHTML=`<div class="empty-box">暫時讀不到獎項<br><button class="btn soft" type="button" data-kuji-rate-open="${esc(id)}">再試一次</button></div>`}
  }
}
/* 線上抽賞在賣的套組只放在「線上抽賞」頁，不放進一番賞配率 */
let ONLINE_ONLY_V281270=null,ONLINE_ONLY_ASK_V281270=false;
function onlineOnlyIdsV281270(){
  if(!ONLINE_ONLY_V281270)ONLINE_ONLY_V281270=new Set(persistentGet('wanye:v281270:online-ids',2592000000)||[]);
  if(!ONLINE_ONLY_ASK_V281270){ONLINE_ONLY_ASK_V281270=true;
    const use=l=>{if(!Array.isArray(l))return;const ids=l.map(x=>String(x&&x.kujiId||'')).filter(Boolean);if(ids.length===ONLINE_ONLY_V281270.size&&ids.every(x=>ONLINE_ONLY_V281270.has(x)))return;ONLINE_ONLY_V281270=new Set(ids);try{persistentSet('wanye:v281270:online-ids',ids)}catch(_){}if(KUJI_PUBLIC_ITEMS_V281127.length)kujiRenderFilteredV281207()};
    fetch('./snapshot/online-realtime.json').then(r=>r.ok?r.json():null).then(d=>use(d&&d.data&&d.data.regular)).catch(()=>{});
    setTimeout(()=>rpcRead('getPublicOnlineKujiListV27180',[]).then(d=>use(d&&d.items)).catch(()=>{}),3500);
  }
  return ONLINE_ONLY_V281270;
}
/* v28.14.30 作品分類：照品名自動認，後台有指定就用後台的。新套排最前面，順序由後台決定 */
let KI_V281430={ip:'',q:''};
function kujiIpV281430(x){if(x.ip)return [String(x.ip)];const w=window.WLS_FACETS;if(!w)return [];return w.works(String(x.name||x.title||''),'').slice(0,2)}
function kujiNewV281430(x){const t=Date.parse(String(x.createdAt||'').replace(/\//g,'-').slice(0,10)+'T00:00:00+08:00');return t>0&&Date.now()-t<8*864e5}
function kujiIpBarV281430(all){
  const bar=$('#kujiIpBar');if(!bar)return all;
  const n={};let other=0;all.forEach(x=>{const w=kujiIpV281430(x);w.forEach(k=>n[k]=(n[k]||0)+1);if(!w.length)other++});
  const ks=Object.keys(n);if(!ks.length){bar.hidden=true;return all}
  if(KI_V281430.ip&&KI_V281430.ip!=='*'&&!n[KI_V281430.ip])KI_V281430.ip='';
  const order=ks.map((k,i)=>[k,n[k],i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]),fresh=all.filter(kujiNewV281430).length;
  const b=(k,t,c)=>`<button type="button" data-ki="${esc(k)}" aria-pressed="${KI_V281430.ip===k}">${esc(t)}<span>${c}</span></button>`,html=b('','全部',all.length)+(fresh?b('+new','新上架',fresh):'')+order.map(o=>b(o[0],o[0],o[1])).join('')+(other?b('*','其他',other):'');
  if(!bar.firstChild){bar.innerHTML='<input type="search" id="kujiFind" placeholder="搜尋作品或套組名稱" aria-label="搜尋作品或套組名稱"><div id="kujiIpRow"></div>';
    bar.addEventListener('click',e=>{const t=e.target.closest('[data-ki]');if(!t)return;KI_V281430.ip=t.dataset.ki;kujiRenderFilteredV281207()});
    bar.firstChild.addEventListener('input',e=>{KI_V281430.q=e.target.value.trim().toLowerCase().replace(/^海賊$/,'海賊王');kujiRenderFilteredV281207()})}
  const l=bar.lastChild;if(l.__html!==html){const o=l.querySelector('.ki-list'),at=l.querySelector('.open')?0:o?.scrollLeft||0;l.__html=html;l.innerHTML=window.WLS_FACETS.bar('kuji',html,'照作品看');l.querySelector('.ki-list').scrollLeft=at}bar.hidden=false;
  const {ip,q}=KI_V281430,qw=q&&window.WLS_FACETS?window.WLS_FACETS.works(q,''):[];return all.filter(x=>(!ip||(ip==='+new'?kujiNewV281430(x):ip==='*'?!kujiIpV281430(x).length:kujiIpV281430(x).includes(ip)))&&(!q||(String(x.name||x.title||'')+' '+kujiIpV281430(x).join(' ')).toLowerCase().includes(q)||kujiIpV281430(x).some(w=>qw.includes(w))));
}
function kujiRenderFilteredV281207(){
  const online=onlineOnlyIdsV281270();
  let all=KUJI_PUBLIC_ITEMS_V281127.map(kujiApplySettingV281207).filter(x=>kujiIsGroupV281207(x)||!online.has(String(x.id||x.kujiId||'')));const grid=$('#kujiRateGrid');
  if(all.some(x=>x.rank!=null))all=all.map((x,i)=>[x,x.rank==null?-1:Number(x.rank),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);
  all=kujiIpBarV281430(all);const cut=!!(KI_V281430.ip||KI_V281430.q);
  const redpacket=all.filter(kujiIsRedPacketV281207);
  const rest=all.filter(x=>!kujiIsRedPacketV281207(x));
  const group=rest.filter(kujiIsGroupV281207);
  const store=rest.filter(x=>!kujiIsGroupV281207(x));
  let official=store.filter(x=>kujiSiteCategoryV281207(x)==='official');
  let custom=store.filter(x=>kujiSiteCategoryV281207(x)==='custom');
  $('#kujiGroupCount')&&($('#kujiGroupCount').textContent=group.length);
  $('#kujiOfficialCount')&&($('#kujiOfficialCount').textContent=official.length);
  $('#kujiCustomCount')&&($('#kujiCustomCount').textContent=custom.length);
  // 新開的套（8 天內、還有抽數）獨立放在最上面，不管是官方還是自製
  const fresh=cut?[]:store.filter(x=>kujiNewV281430(x)&&!x.closed&&kujiCorrectRemainingV281207(x)>0).slice(0,12);
  if(fresh.length){official=official.filter(x=>!fresh.includes(x));custom=custom.filter(x=>!fresh.includes(x))}
  if(grid)grid.innerHTML=
    (fresh.length?kujiOverviewSectionV281207('fresh','新上架','NEW','最近開的套組。',fresh,''):'')+
    (redpacket.length?kujiOverviewSectionV281207('redpacket','紅包一番賞','RED ENVELOPE KUJI','所有紅包套組共用一個紅包池，抽到哪一套當場揭曉。',redpacket,''):'')+
    (cut&&!group.length?'':kujiOverviewSectionV281207('group','集單抽','GROUP KUJI','目前開放跟單的套組，直接查看價格、名額與集單進度。',group,'目前沒有公開中的集單抽'))+
    ((cut||fresh.length)&&!official.length?'':kujiOverviewSectionV281207('official','官方套','OFFICIAL ICHIBAN KUJI','官方一番賞配率，直接查看剩餘抽數、已抽數與大賞狀況。',official,'目前沒有公開中的官方套'))+
    ((cut||fresh.length)&&!custom.length?'':kujiOverviewSectionV281207('custom','自製套','PLAY NIGHT CUSTOM KUJI','自製套／工作室套配率，與官方套分開顯示。',custom,'目前沒有公開中的自製套'));
  if(grid&&cut&&!all.length)grid.innerHTML='<div class="empty-box">沒有符合的套組。</div>';
}
function bindKujiPublicV281127(){
  if(document.body.dataset.kujiBind281127==='1')return;document.body.dataset.kujiBind281127='1';
  document.addEventListener('click',e=>{
    const jump=e.target.closest('[data-kuji-jump]'),g=e.target.closest('[data-kuji-group-open]'),r=e.target.closest('[data-kuji-rate-open]'),s=e.target.closest('[data-kuji-group-submit]');
    if(jump){
      e.preventDefault();const key=jump.dataset.kujiJump,target=$('#kuji-section-'+key);
      if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    if(g){e.preventDefault();openKujiGroupV281127(g.dataset.kujiGroupOpen);setTimeout(()=>{$('#productModal')?.setAttribute('data-kuji-id',g.dataset.kujiGroupOpen)},0);return}
    if(r){e.preventDefault();openKujiRateV281127(r.dataset.kujiRateOpen);return}
    if(s){e.preventDefault();submitKujiGroupV281127()}
  });
}
function kujiIntroProgressV281207(p){
  p=Math.max(0,Math.min(100,Math.round(Number(p||0))));
  const bar=$('#kujiLoaderBar'),pct=$('#kujiLoaderPercent');if(bar)bar.style.width=p+'%';if(pct)pct.textContent=p+'%';
}
function kujiIntroDoneV281207(){
  kujiIntroProgressV281207(100);const loader=$('#kujiIntroLoader');document.body.classList.remove('kuji-intro-loading');
  if(loader){loader.classList.add('is-leaving');setTimeout(()=>loader.remove(),280)}
}
function renderKujiPage(d){
  const items=Array.isArray(d?.items)?d.items:genericItems(d,['items','kuji','list','sets']),c=d?.counts||{};
  const previous=new Map((KUJI_PUBLIC_ITEMS_V281127||[]).map(x=>[String(x.id||''),x]));
  KUJI_PUBLIC_ITEMS_V281127=items.map(x=>{
    const old=previous.get(String(x?.id||''))||{};
    if((!Array.isArray(x.prizes)||!x.prizes.length)&&Array.isArray(old.prizes)&&old.prizes.length)x.prizes=old.prizes;
    return x;
  });
  const shown=KUJI_PUBLIC_ITEMS_V281127;$('#rateCount')&&($('#rateCount').textContent=c.all??shown.length);$('#rateActive')&&($('#rateActive').textContent=c.active??shown.filter(x=>!x.closed).length);$('#rateMajor')&&($('#rateMajor').textContent=(c.major??shown.reduce((a,x)=>a+Number(x.majorRemaining||0),0))||'—');
  kujiRenderFilteredV281207();kujiNewsV281498();bindKujiDetailPrefetchV281208();hidePageLoader()
}
function kujiMergePublicDataV281207(full,lite){
  const fullItems=Array.isArray(full?.items)?full.items:genericItems(full,['items','kuji','list','sets']);
  const liteItems=Array.isArray(lite?.items)?lite.items:genericItems(lite,['items','kuji','list','sets']);
  const byId=new Map();
  fullItems.forEach(v=>{
    v=kujiApplySettingV281207(v);
    const id=String(v?.id||v?.kujiId||'');if(!id)return;
    byId.set(id,Object.assign({},v,{
      remainingDraws:kujiCorrectRemainingV281207(v),
      totalDraws:Number(v.totalDraws??v.total??v.totalCount??v.initialCount??0),
      majorRemaining:kujiCorrectMajorRemainingV281207(v),
      publicMode:String(v.publicMode||'normal'),
      siteCategory:String(v.siteCategory||v.rateCategory||'official')
    }));
  });
  liteItems.forEach(v=>{
    v=kujiApplySettingV281207(v);
    const id=String(v?.id||v?.kujiId||'');if(!id)return;
    if(String(v.publicMode||'').toLowerCase()==='group'){
      byId.set(id,Object.assign({},byId.get(id)||{},v,{publicMode:'group',siteCategory:String(v.siteCategory||'official')}));
    }else if(byId.has(id)){
      const base=byId.get(id);
      if(v.publicCode&&!base.publicCode)base.publicCode=v.publicCode;
      if(v.publicMode)base.publicMode=v.publicMode;
      if(v.siteCategory)base.siteCategory=v.siteCategory;
      if(v.rank!=null)base.rank=v.rank;if(v.createdAt)base.createdAt=v.createdAt;if(v.ip)base.ip=v.ip;
      if(v.price!=null&&!base.price)base.price=v.price;
      byId.set(id,base);
    }else{
      byId.set(id,Object.assign({},v,{
        remainingDraws:kujiCorrectRemainingV281207(v),
        totalDraws:Number(v.totalDraws??v.total??v.totalCount??v.initialCount??0),
        majorRemaining:kujiCorrectMajorRemainingV281207(v),
        publicMode:String(v.publicMode||'normal'),
        siteCategory:String(v.siteCategory||'official')
      }));
    }
  });
  const items=Array.from(byId.values());
  return {ok:true,items,counts:{all:items.length,active:items.filter(x=>!x.closed).length,major:items.reduce((a,x)=>a+Number(x.majorRemaining||0),0)}};
}
let KUJI_LITE_META_V281208=null,KUJI_LITE_META_AT_V281208=0,KUJI_PRIORITY_HYDRATE_AT_V281208=0;
async function kujiHydratePriorityRemainingV281207(d){
  if(Date.now()-KUJI_PRIORITY_HYDRATE_AT_V281208<60000)return d;
  KUJI_PRIORITY_HYDRATE_AT_V281208=Date.now();
  const priorityIds=new Set(['KUJI-85BDB1320496']);
  const items=Array.isArray(d?.items)?d.items:[];
  for(const item of items){
    if(!priorityIds.has(String(item?.id||item?.kujiId||'')))continue;
    try{
      let code=String(item.publicCode||'');
      if(!code)code=await kujiResolveDetailCodeV281207(item);
      if(!code)continue;
      const detail=await rpcRead('getPublicKuji',[code]);
      if(!detail)continue;
      const prizes=Array.isArray(detail.prizes)?detail.prizes:(Array.isArray(item.prizes)?item.prizes:[]);
      Object.assign(item,detail,{publicCode:code,prizes});
      const remain=kujiPrizeRemainingTotalV281207(item);
      const major=kujiPrizeMajorRemainingV281207(item);
      if(remain!==null)item.remainingDraws=remain;
      if(major!==null)item.majorRemaining=major;
      if(Number(item.totalDraws||0)>0&&remain!==null)item.soldDraws=Math.max(0,Number(item.totalDraws)-remain);
    }catch(e){
      console.warn('[kuji] priority remaining refresh failed',item?.id,e);
    }
  }
  return d;
}
/* v28.14.98 名單上方那一條：客人一打開就知道現在是幾點的名單、還在不在查、剛上架哪幾套 */
const KN_V281498={base:null,fresh:[],at:0,live:false,state:'load'};
function kujiLiveMemoV281498(){try{const m=JSON.parse(sessionStorage.getItem('wanye:rpc:v281222:getPublicKujiList|[]')||'null');return m&&Date.now()-m.at<60000?Number(m.at):0}catch(e){return 0}}
function kujiNewsV281498(state){
  const box=$('#kujiNews');if(!box)return;const N=KN_V281498;if(state)N.state=state;
  const shown=new Map(KUJI_PUBLIC_ITEMS_V281127.map(x=>[String(x.id||''),x])),online=onlineOnlyIdsV281270(),list=N.fresh.map(id=>shown.get(id)).filter(x=>x&&!x.closed&&(kujiIsGroupV281207(x)||!online.has(String(x.id))));
  N.count=list.length;
  const s=N.state==='live'?(list.length?'new':'ok'):N.state,time=N.at?` <time>${kujiClockV281238(N.at)}</time>`:'';
  const head=s==='load'?'<i aria-hidden="true"></i><b>正在查有沒有新套組</b><span>'+(N.at?'先顯示這個時間的名單：':'有新的會馬上出現在這裡')+'</span>'+time
    :s==='new'?`<b>剛上架 ${list.length} 套新的一番賞</b><span>名單更新時間：</span>${time}`
    :s==='bad'?`<b>還沒更新到最新</b><span>目前是這個時間的名單：</span>${time}<button type="button" data-kuji-retry>再試一次</button>`
    :`<b>已是最新名單</b><span>名單更新時間：</span>${time}`;
  const html=`<div class="kj-news-h">${head}</div>`+(list.length?`<div class="kj-news-l">${list.slice(0,6).map(x=>{const src=(/src="([^"]+)"/.exec(imageMarkup(x,160))||[])[1]||'';return `<button type="button" ${kujiIsGroupV281207(x)?'data-kuji-group-open':'data-kuji-rate-open'}="${esc(x.id)}">${src?`<img src="${src}" alt="" width="48" height="48" onerror="this.remove()">`:''}<em>${esc(x.name||x.title||'一番賞')}</em></button>`}).join('')}</div>`:'');
  if(box.dataset.s!==s)box.dataset.s=s;if(box.__html!==html){box.__html=html;box.innerHTML=html}
}
/* 每次拿到完整名單都來比：第一次看到的當底，之後多出來的就是剛上架 */
function kujiNewsSeenV281498(items){
  const ids=(items||[]).map(x=>String(x&&x.id||'')).filter(Boolean),N=KN_V281498;if(!ids.length)return;
  if(!N.base){N.base=new Set(ids);return}
  ids.forEach(id=>{if(!N.base.has(id)){N.base.add(id);N.fresh.unshift(id)}});
}
async function kujiFetchLiveV281207(hasCache){
  // 只讓完整即時清單負責第一階段，避免 full + lite 同時在 GAS 冷快取時各跑一次重查詢。
  let full=null,fullError=null;
  try{full=await rpcRead('getPublicKujiList',[])}catch(e){fullError=e}
  if(full){
    const N=KN_V281498,memo=kujiLiveMemoV281498(),snapAt=Date.parse(window.WANYE_SNAP&&window.WANYE_SNAP.getPublicKujiList||'')||0,live=N.live||!!memo||!snapAt,at=live?(memo||Date.now()):snapAt;
    // 存檔比畫面上的名單舊，就不要蓋回去，不然剛看過的新套組會先消失再出現
    if(!live&&N.at>at&&KUJI_PUBLIC_ITEMS_V281127.length)return {items:KUJI_PUBLIC_ITEMS_V281127,older:true};
    if(live)N.live=true;N.at=at;kujiNewsSeenV281498(full.items);
    let d=kujiMergePublicDataV281207(full,KUJI_LITE_META_V281208);
    if(d?.items?.length){
      d.fetchedAt=at;
      persistentSet('wanye:v281207:kuji-full-fix3',d);
      renderKujiPage(d);
      document.body.classList.add('kuji-fresh-ready');
      kujiHydratePriorityRemainingV281207(d).then(updated=>{
        if(updated?.items?.length){
          if(N.at>at)return;updated.fetchedAt=at;
          persistentSet('wanye:v281207:kuji-full-fix3',updated);
          renderKujiPage(updated);
        }
      }).catch(()=>{});
    }
    if(!KUJI_LITE_META_V281208||Date.now()-KUJI_LITE_META_AT_V281208>120000){
      setTimeout(async()=>{
        try{
          const lite=await rpcRead('getPublicV283KujiLite',[]);
          if(!lite)return;
          KUJI_LITE_META_V281208=lite;KUJI_LITE_META_AT_V281208=Date.now();
          try{persistentSet('wanye:v281208:kuji-lite-meta',{fetchedAt:KUJI_LITE_META_AT_V281208,data:lite})}catch(_){}
          if(N.at>at)return;   // 這段時間已經有更新的名單
          const merged=kujiMergePublicDataV281207(full,lite);
          if(merged?.items?.length){
            merged.fetchedAt=at;
            persistentSet('wanye:v281207:kuji-full-fix3',merged);
            renderKujiPage(merged);
          }
        }catch(e){console.warn('[kuji] supplemental lite metadata skipped',e)}
      },1800);
    }
    return d;
  }
  if(KUJI_LITE_META_V281208){
    const d=kujiMergePublicDataV281207(null,KUJI_LITE_META_V281208);
    if(d?.items?.length){
      d.fetchedAt=Date.now();
      renderKujiPage(d);
      document.body.classList.add('kuji-fresh-ready');
      return d;
    }
  }
  if(fullError)throw fullError;
  throw new Error('一番賞最新資料沒有回傳');
}
async function initKuji(){
  bindKujiPublicV281127();
  const key='wanye:v281207:kuji-full-fix3',boot=inlineJson('kujiBootData'),cached=persistentGet(key,1800000);
  const liteCached=persistentGet('wanye:v281208:kuji-lite-meta',300000);
  if(liteCached?.data){KUJI_LITE_META_V281208=liteCached.data;KUJI_LITE_META_AT_V281208=Number(liteCached.fetchedAt||0)}
  const grid=$('#kujiRateGrid');
  const cacheAge=cached?.fetchedAt?Date.now()-Number(cached.fetchedAt):Infinity;
  const instantCache=!!(cached?.items?.length&&cacheAge>=0);   // 存進來 30 分鐘內才拿得到；名單是幾點的，上面那一條會寫
  if(instantCache){KN_V281498.at=Number(cached.fetchedAt)||0;kujiNewsSeenV281498(cached.items)}
  document.body.classList.remove('kuji-fresh-ready');
  if(instantCache){
    renderKujiPage(cached);
    document.body.classList.add('kuji-fresh-ready');
    if(grid)grid.setAttribute('aria-busy','true');
    kujiIntroDoneV281207();
  }else{
    if(grid){grid.setAttribute('aria-busy','true');grid.innerHTML='<div class="loading-box">正在同步最新抽數與配率…</div>'}
    $('#rateCount')&&($('#rateCount').textContent='—');
    $('#rateActive')&&($('#rateActive').textContent='—');
    $('#rateMajor')&&($('#rateMajor').textContent='—');
  }

  let liveOk=instantCache,busy=false,again=[],lastSync=instantCache?Number(cached.fetchedAt||0):0;
  const refresh=async(force=false)=>{
    if(document.hidden)return null;
    if(busy)return force?new Promise(r=>again.push(r)):null;   // 正在畫的時候又有新資料，畫完馬上再來一次
    if(!force&&Date.now()-lastSync<5000)return null;
    busy=true;
    try{
      const d=await kujiFetchLiveV281207(false);
      if(KN_V281498.live)kujiNewsV281498('live');
      liveOk=!!(d?.items?.length);lastSync=Date.now();
      return d;
    }catch(e){
      console.warn('[kuji] live refresh unavailable',e);
      if(!liveOk){
        const fallback=(cached?.items?.length?cached:(boot?.items?.length?boot:null));
        if(fallback){renderKujiPage(fallback);document.body.classList.add('kuji-fresh-ready')}
        else if(grid)grid.innerHTML='<div class="empty-box">目前無法取得最新一番賞資料，請稍後重新整理。</div>';
      }
      return null;
    }finally{
      busy=false;
      if(grid)grid.setAttribute('aria-busy','false');
      kujiIntroDoneV281207();
      if(again.length){const w=again;again=[];setTimeout(()=>refresh(true).then(d=>w.forEach(r=>r(d))),0)}
    }
  };
  window.WANYE_REFRESH_KUJI_V281207=()=>refresh(true);
  window.addEventListener('wanye:live-fail',e=>{if(e.detail.action!=='getPublicKujiList')return;if(!KN_V281498.live)kujiNewsV281498('bad');if(window.PN_FRESH)PN_FRESH.fail()});
  setTimeout(()=>{if(!KN_V281498.live)kujiNewsV281498('bad')},25000);
  document.addEventListener('click',e=>{if(e.target.closest('[data-kuji-retry]'))location.reload()});
  const nb=$('#kujiNews'),fp=$('#pnFresh');if(nb&&fp&&window.IntersectionObserver)new IntersectionObserver(l=>fp.classList.toggle('kj-seen',l[l.length-1].isIntersecting),{rootMargin:'-90px 0px -60px 0px'}).observe(nb);
  const firstRefresh=refresh(true);
  // 第一次拿到的若是每小時的存檔，後面還有一次即時的，等它回來才算更新完。
  firstRefresh.then(d=>{if(!d&&!KN_V281498.live)kujiNewsV281498('bad');if(!window.PN_FRESH)return;if(!d)PN_FRESH.fail();else if(KN_V281498.live)PN_FRESH.done(KN_V281498.count||0)});
  if(!instantCache)await firstRefresh;else firstRefresh.catch(()=>{});

  const timer=setInterval(()=>{if(!document.hidden)refresh(false)},60000);
  window.addEventListener('wanye:live-data',e=>{
    // The snapshot's per-set details must not outlive the live ones.
    if(e.detail.action==='getPublicV283KujiLite'){KUJI_LITE_META_V281208=e.detail.data;KUJI_LITE_META_AT_V281208=Date.now();try{persistentSet('wanye:v281208:kuji-lite-meta',{fetchedAt:Date.now(),data:e.detail.data})}catch(_){}refresh(true)}
    if(e.detail.action==='getPublicKujiList'){
      const first=!KN_V281498.live;KN_V281498.live=true;kujiNewsSeenV281498(e.detail.data?.items);
      refresh(true).then(()=>{kujiNewsV281498('live');const n=KN_V281498.count||0;if(window.PN_FRESH&&(first||n))PN_FRESH.done(n)});
    }
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastSync>1500)refresh(true)});
  window.addEventListener('pageshow',()=>{if(Date.now()-lastSync>1500)refresh(true)});
  window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});

  idleTask(()=>{bindKujiDetailPrefetchV281208();loadKujiDetailFileV281238()});
  // 首頁的「查看完整配率」帶著 ?id= 進來，直接打開那一套。
  const want=new URLSearchParams(location.search).get('id');
  if(want&&findPublicKujiV281127(want)){
    if(String(findPublicKujiV281127(want).publicMode||'')==='group')openKujiGroupV281127(want);else openKujiRateV281127(want);
    history.replaceState(history.state,'',location.pathname);
  }
}
function renderOnline(d){let regular=Array.isArray(d?.regular)?d.regular:[],japan=Array.isArray(d?.japan)?d.japan:[];if(!regular.length&&d?.fallbackRegular)regular=d.fallbackRegular;if(!japan.length&&d?.fallbackJapan)japan=d.fallbackJapan;if(regular.length)S.onlineDraws=regular;if(japan.length||Array.isArray(d?.japan))S.japanDraws=japan;$('#onlineCount')&&($('#onlineCount').textContent=regular.length);$('#japanCount')&&($('#japanCount').textContent=japan.length);$('#onlineGrid')&&($('#onlineGrid').innerHTML=regular.map(drawCard).join('')||'<div class="empty-box">目前沒有線上抽賞</div>');$('#japanGrid')&&($('#japanGrid').innerHTML=japan.map(proxyCard).join('')||'<div class="empty-box">目前沒有開放中的日本官方代抽</div>');hidePageLoader()}
async function initOnline(){const boot=inlineJson('onlineBootData');if(boot){applyOnlineState(boot);renderOnline(boot)}const snap=await loadOnlineStatic();applyOnlineState(snap);renderOnline(snap);const q=new URLSearchParams(location.search),focus=q.get('draw');if(focus)setTimeout(()=>openDraw(focus),30);idleTask(async()=>{try{const full=await rpcRead('getPublicOnlineKujiListV27180',[]),items=genericItems(full,['items','kuji','list','sets']);if(items.length){const d={regular:items,japan:S.japanDraws};applyOnlineState(d);renderOnline(d)}}catch(e){}})}
let ACTIVITY_MODE='all';
function renderActivities(d){const all=Array.isArray(d?.items)?d.items:genericItems(d,['activities','events','raffles']);S.activities=all;const c=d?.counts||{};$('#eventCount')&&($('#eventCount').textContent=c.all??all.length);$('#signupCount')&&($('#signupCount').textContent=c.open??all.filter(x=>!x.closed).length);$('#raffleCount')&&($('#raffleCount').textContent=c.raffle??all.filter(x=>/抽獎/.test((x.name||'')+(x.title||''))).length);const items=all.filter(x=>ACTIVITY_MODE==='all'||(ACTIVITY_MODE==='open'&&!x.closed)||(ACTIVITY_MODE==='raffle'&&/抽獎/.test((x.name||'')+(x.title||'')+(x.type||'')))||(ACTIVITY_MODE==='store'&&!/抽獎/.test((x.name||'')+(x.title||'')+(x.type||''))));$('#eventGrid')&&($('#eventGrid').innerHTML=items.map(activityCard).join('')||'<div class="empty-box">目前沒有符合條件的活動</div>');$$('[data-event-filter]').forEach(b=>b.classList.toggle('on',b.dataset.eventFilter===ACTIVITY_MODE));hidePageLoader()}
async function initActivities(){document.addEventListener('click',e=>{const b=e.target.closest('[data-event-filter]');if(b){ACTIVITY_MODE=b.dataset.eventFilter;renderActivities({items:S.activities})}});const boot=await loadActivityBootstrap();if(boot.items.length)renderActivities(boot);idleTask(async()=>{try{const full=await rpcRead('getPublicKujiList',[]),items=activityItemsFromPublic(full);if(items.length){renderActivities({items,counts:{all:items.length,open:items.filter(x=>!x.signupClosed&&!x.closed).length,raffle:items.filter(x=>x.raffleEnabled).length}})}}catch(e){}})}
let MEMBER_VIEW='preorders';
function memberRecords(type){const d=S.member?.data||{},map={preorders:d.preorders,shop:d.shopOrders||d.orders,purchases:d.purchases||d.sales,points:d.pointHistory||d.pointLedger||d.points,kuji:d.onlineKujiOrders||d.onlineKuji||d.kujiOrders,japan:d.japanProxyReservations||d.japanProxy||d.japanReservations,activities:d.activityRegistrations||d.activities||d.activitySignups};return Array.isArray(map[type])?map[type]:[]}
function memberRecordHtml(type,x){x=x||{};if(type==='preorders')return `<div class="record member-record"><div class="member-record-main"><b>${esc(x.productName||x.name||'預購商品')}</b><small>${esc(x.createdAt||'')}${x.expectedDate?' · 預計 '+esc(x.expectedDate):''}</small><div class="member-record-meta"><span>總額 ${money(x.total)}</span><span>已付 ${money(x.paid)}</span><span>尾款 ${money(x.balance)}</span></div></div><span class="tag">${esc(x.status||'預購中')}</span></div>`;
if(type==='shop')return `<div class="record member-record"><div class="member-record-main"><b>${esc(x.productName||x.name||'商城訂單')}</b><small>${esc(x.createdAt||'')}${x.spec?' · '+esc(x.spec):''}</small><div class="member-record-meta"><span>數量 ${Number(x.qty||1)}</span><span>${money(x.total)}</span>${x.pickupMethod?'<span>'+esc(x.pickupMethod)+'</span>':''}</div><div class="member-record-status"><span>付款：${esc(x.paymentStatus||'待確認')}</span><span>訂單：${esc(x.orderStatus||'待確認')}</span>${x.productStatus?'<span>商品：'+esc(x.productStatus)+'</span>':''}</div></div></div>`;
if(type==='purchases')return `<div class="record member-record"><div class="member-record-main"><b>門市消費 ${esc(x.orderId||'')}</b><small>${esc(x.dateTime||x.dateKey||'')}</small><div class="member-record-meta"><span>${Number(x.effectiveQty||x.originalQty||0)} 件</span><span>${money(x.effectiveAmount||x.originalAmount||0)}</span></div></div><span class="tag">${esc(x.status||'完成')}</span></div>`;
if(type==='points'){const delta=Number(x.pointDelta||0);return `<div class="record member-record"><div class="member-record-main"><b>${esc(x.label||x.type||'點數異動')}</b><small>${esc(x.dateTime||'')}${x.reason?' · '+esc(x.reason):''}</small><div class="member-record-meta"><span>消費異動 ${money(x.spendDelta||0)}</span><span>異動後 ${Number(x.afterPoints||0).toLocaleString()} 點</span></div></div><strong class="member-point-delta ${delta>=0?'plus':'minus'}">${delta>=0?'+':''}${delta}</strong></div>`}
if(type==='kuji')return `<div class="record member-record"><div class="member-record-main"><b>${esc(x.name||'店內線上抽')}</b><small>${esc(x.createdAt||'')}${x.drawAt?' · 開抽 '+esc(x.drawAt):''}</small><div class="member-record-meta"><span>${Number(x.draws||0)} 抽</span><span>${money(x.total||0)}</span>${x.selectedNumbers?'<span>籤號 '+esc(x.selectedNumbers)+'</span>':''}</div></div><span class="tag">${esc(x.status||'待確認')}</span></div>`;
if(type==='japan')return `<div class="record member-record"><div class="member-record-main"><b>${esc(x.name||'日本官方線上代抽')}</b><small>${esc(x.createdAt||'')}${x.queryCode?' · '+esc(x.queryCode):''}</small><div class="member-record-meta"><span>${Number(x.draws||0)} 抽</span><span>${money(x.estimatedAmount||0)}</span>${x.grades?'<span>'+esc(x.grades)+'</span>':''}</div></div><span class="tag">${esc(x.status||'預約中')}</span></div>`;
if(type==='activities')return `<div class="record member-record"><div class="member-record-main"><b>${esc(x.title||'活動報名')}</b><small>${esc(x.createdAt||'')}</small><div class="member-record-meta"><span>${Number(x.qty||1)} 位</span>${Number(x.amount||0)>0?'<span>'+money(x.amount)+'</span>':''}${x.paymentMethod?'<span>'+esc(x.paymentMethod)+'</span>':''}</div></div><span class="tag">${esc(x.status||x.paymentStatus||'已報名')}</span></div>`;return `<div class="record member-record"><div><b>${esc(x.name||x.productName||x.title||x.orderId||x.id||'紀錄')}</b><small>${esc(x.createdAt||x.date||x.updatedAt||'')}</small></div><span class="tag">${esc(x.status||x.type||'紀錄')}</span></div>`}
function persistMember(member,contact){S.member=member||null;if(S.member){try{localStorage.setItem('wanye:memberCache',JSON.stringify(S.member))}catch(e){}const d=S.member.data||{},c=d.profile||d.customer||d.member||{};saveMemberContact(Object.assign({name:c.name||''},contact||{}))}else{localStorage.removeItem('wanye:memberCache')}}
function unsupportedMemberRpc(e){return /不支援的公開 API|不支援.*API|API.*不支援/.test(String(e?.message||e||''))}
async function memberLoginRpc(lineId,phone){try{return await rpcWrite('memberPortalLoginV284',[lineId,phone,S.deviceId])}catch(e){if(!unsupportedMemberRpc(e))throw e;return rpcWrite('memberPortalLoginV280',[phone,S.deviceId])}}
async function memberRefreshRpc(){try{return await rpcWrite('memberPortalRefreshV284',[S.memberToken,S.deviceId])}catch(e){if(!unsupportedMemberRpc(e))throw e;return rpcWrite('memberPortalRefreshV280',[S.memberToken,S.deviceId])}}
function renderMember(type=MEMBER_VIEW){MEMBER_VIEW=type||'preorders';$('#memberLogin')?.classList.toggle('hidden',!!S.member);$('#memberPortal')?.classList.toggle('hidden',!S.member);if(!S.member)return;const d=S.member.data||{},c=d.profile||d.customer||d.member||{},contact=memberContactProfile();$('#memberName').textContent=c.name||contact.name||S.member.name||'頑夜會員';$('#memberPhoneMasked').textContent=[contact.lineId?('LINE '+contact.lineId):'',c.phoneMasked||contact.phone||''].filter(Boolean).join(' · ');$('#memberPoints').textContent=Number(c.points??d.pointsBalance??d.points??0).toLocaleString();$('#memberSpend').textContent=money(c.totalSpend??d.totalSpend??0);$('#memberPreorderCount').textContent=Number(d.preorderOpenCount??memberRecords('preorders').filter(x=>!['已取貨','取消'].includes(x.status)).length);$('#memberShopCount').textContent=memberRecords('shop').length;$('#memberKujiCount').textContent=memberRecords('kuji').length;$('#memberActivityCount').textContent=memberRecords('activities').length;$$('[data-member-tab]').forEach(b=>b.classList.toggle('on',b.dataset.memberType===MEMBER_VIEW));const list=memberRecords(MEMBER_VIEW),box=$('#memberContent');if(box)box.innerHTML=`<div class="member-content-head"><div><small>MEMBER RECORDS</small><b>${({preorders:'我的預購',shop:'商城訂單',purchases:'實體消費',points:'點數紀錄',kuji:'店內線上抽',japan:'日本代抽',activities:'活動報名'})[MEMBER_VIEW]||'會員紀錄'}</b></div><span>${list.length} 筆</span></div><div class="record-list">${list.length?list.map(x=>memberRecordHtml(MEMBER_VIEW,x)).join(''):'<div class="empty-box">目前沒有這一類紀錄</div>'}</div>`}
async function memberLogin(){const lineId=$('#memberLineId')?.value.trim()||'',phone=$('#memberPhone')?.value.replace(/[\s-]/g,'')||'';if(!lineId||!phone)return toast('請輸入 LINE ID 與手機號碼');const b=$('#memberLoginBtn');if(b){b.disabled=true;b.textContent='登入中…'}$('#memberLoginError')?.classList.add('hidden');try{const r=await memberLoginRpc(lineId,phone);S.memberToken=r.memberToken||r.token||'';if(S.memberToken)localStorage.setItem('wanye:memberToken',S.memberToken);if($('#rememberLineId')?.checked)localStorage.setItem('wanye:rememberLineId',lineId);else localStorage.removeItem('wanye:rememberLineId');persistMember(r,{phone,lineId});(r.preferences?.favorites||r.data?.preferences?.favorites||[]).forEach(x=>S.favorites.add(String(x.id||x.targetId)));saveFav();renderMember();toast('登入成功')}catch(e){if($('#memberLoginError')){$('#memberLoginError').textContent=e.message||'登入失敗';$('#memberLoginError').classList.remove('hidden')}toast(e.message||'登入失敗')}finally{if(b){b.disabled=false;b.textContent='登入會員中心'}}}
function showAuth(tab){const isLogin=tab!=='register';$('#memberLoginPanel')?.classList.toggle('hidden',!isLogin);$('#memberRegisterPanel')?.classList.toggle('hidden',isLogin);$$('[data-auth-tab]').forEach(b=>b.classList.toggle('on',b.dataset.authTab===(isLogin?'login':'register')))}
async function memberRegister(){const lineUrl=window.WANWAN_OFFICIAL_LINE_URL||'https://lin.ee/sUCSbJV';toast('目前加入會員請由官方 LINE 或門市協助');window.open(lineUrl,'_blank','noopener')}
async function refreshMember(){if(!S.memberToken)return null;try{const r=await memberRefreshRpc();persistMember(r);(r.preferences?.favorites||r.data?.preferences?.favorites||[]).forEach(x=>S.favorites.add(String(x.id||x.targetId)));saveFav();renderMember(MEMBER_VIEW);return r}catch(e){S.member=null;S.memberToken='';localStorage.removeItem('wanye:memberToken');localStorage.removeItem('wanye:memberCache');renderMember();throw e}}
async function memberLogout(){try{if(S.memberToken)await rpcWrite('memberPortalLogoutV280',[S.memberToken])}catch(e){}S.member=null;S.memberToken='';localStorage.removeItem('wanye:memberToken');localStorage.removeItem('wanye:memberCache');localStorage.removeItem('wanye:memberContact');localStorage.removeItem('wanye:shopCheckoutProfile');renderMember();toast('已登出')}
function memberTab(type,btn){MEMBER_VIEW=type||'preorders';$$('[data-member-tab]').forEach(x=>x.classList.remove('on'));btn?.classList.add('on');renderMember(MEMBER_VIEW)}
async function initMember(){const remembered=localStorage.getItem('wanye:rememberLineId')||'',contact=readJson('wanye:memberContact',{})||{};if($('#memberLineId'))$('#memberLineId').value=remembered||contact.lineId||'';if($('#memberPhone'))$('#memberPhone').value=contact.phone||'';if($('#rememberLineId'))$('#rememberLineId').checked=!!(remembered||contact.lineId);renderMember();syncCounts();if(S.memberToken){refreshMember().catch(e=>{console.warn('member refresh failed',e?.message||e);toast('會員登入已失效，請重新登入')})}}
function openWish(){addGlobalUi();const modal=$('#productModal');if(!modal)return;modal.innerHTML=`<div class="wish-modal-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="wish-modal-head"><span class="wish-modal-kicker">WISH LIST</span><h2>我要許願</h2><p>商城找不到想要的商品？留下商品名稱、參考網址或預算，我們會依需求協助尋找。</p></div><div class="wish-modal-form"><label><span>想找的商品 <b>*</b></span><input id="wishName" placeholder="例如：寶可夢中心限定娃娃"></label><label><span>參考網址</span><input id="wishUrl" placeholder="商品網址、貼文網址（可不填）"></label><label><span>預算</span><input id="wishBudget" placeholder="預算金額（可不填）" inputmode="numeric"></label><label><span>其他需求</span><textarea id="wishNote" placeholder="版本、尺寸、角色、希望到貨時間等"></textarea></label><div class="wish-modal-note">${S.memberToken?'已登入會員，可直接送出。':'送出許願需要先登入會員。'}</div><button class="wish-submit-btn" type="button" data-wish-submit>送出許願</button></div></div>`;modal.classList.remove('hidden');$('.backdrop')?.classList.remove('hidden');document.body.classList.add('modal-open');setTimeout(()=>$('#wishName')?.focus(),30)}
async function submitWish(){if(!S.memberToken){toast('請先登入會員後再送出許願');setTimeout(()=>{location.href='./member.html'},450);return}const p={productName:$('#wishName')?.value.trim(),url:$('#wishUrl')?.value.trim(),budget:Number($('#wishBudget')?.value||0),note:$('#wishNote')?.value.trim()};if(!p.productName)return toast('請輸入想找的商品');const b=$('[data-wish-submit]');if(b){b.disabled=true;b.textContent='送出中…'}try{const r=await rpcWrite('submitPublicV28Wish',[S.memberToken,S.deviceId,p]);toast(r?.message||'許願已送出');closeUi()}catch(e){toast(e.message||'送出失敗');if(b){b.disabled=false;b.textContent='重新送出'}}}

async function shopMore(){if(!S.hasMore)return;$('#shopMore').disabled=true;$('#shopMore').textContent='載入中…';await fetchShop(false)}
function initFollow(){const e=$('#homeFollow');if(e)e.innerHTML=['寶可夢','航海王','戰鬥陀螺','三麗鷗'].map(x=>`<a class="chip" href="./shop.html?ip=${encodeURIComponent(x)}">＋ ${x}</a>`).join('')}
async function registerSW(){return true}
window.WANYE={memberLogin,memberRegister,showAuth,memberLogout,memberTab,openWish,submitWish,shopMore,openSearch,openCart,openProduct,openDraw,submitOnlineOrder,openActivitySignup,submitActivitySignup};
document.addEventListener('DOMContentLoaded',()=>{bindGlobal();initFollow();registerSW();const p=document.body.dataset.page,immediate=(p==='shop'&&$('#shopGrid .product-card'))||(p==='online'&&$('#onlineGrid .draw-card'))||(p==='home'&&($('#homeKujiGrid .draw-card')||$('#homeEvents .activity-card')))||(p==='member'&&!!S.member)||(p==='kuji'&&!!$('#kujiIntroLoader'));if(!immediate)showPageLoader(p);else hidePageLoader();const run=p==='home'?initHome:p==='shop'?initShop:p==='kuji'?initKuji:p==='online'?initOnline:p==='activities'?initActivities:p==='member'?initMember:null;const done=()=>{hidePageLoader();idleTask(warmShopCache);if(p==='home')setTimeout(()=>showDailyKujiIfNeeded(false),420)};if(run)Promise.resolve(run()).catch(e=>{console.error(e);if(!(p==='shop'&&$('#shopGrid .product-card')))toast('部分資料載入失敗')}).finally(done);else done();syncCounts()});
})();