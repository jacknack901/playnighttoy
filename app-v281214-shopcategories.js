(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const MOBILE=matchMedia('(max-width:820px)').matches;
const PAGE_SIZE=MOBILE?12:16;
const PREVIEW=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname);
const SHOP_CLOSED_LAST_VERSION='28.12.14.16-local-snapshot-fast';
const VERSION='28.11.5';
function readJson(key,fallback){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v==null?fallback:v}catch(e){return fallback}}
const S={products:[],fastPool:[],total:0,nextOffset:0,hasMore:false,counts:{},categories:[],ips:[],requestSeq:0,mode:'all',ip:'',cat:'',smart:'',sort:'new',query:'',focus:'',activities:[],onlineDraws:[],japanDraws:[],shopStatic:null,shopIndex:null,shopStaticDegraded:false,shopRenderToken:0,homeShopAuthoritative:false,onlineStatic:null,drawSelection:null,activitySelection:null,favorites:new Set(readJson('wanye:favs',[])),recent:readJson('wanye:recent',[]),cart:readJson('wanye:cart',[]),cartItems:readJson('wanye:cartItems',{}),viewStats:readJson('wanye:viewStats',{}),member:readJson('wanye:memberCache',null),memberToken:localStorage.getItem('wanye:memberToken')||'',deviceId:localStorage.getItem('wanye:deviceId')||''};if(!S.memberToken)S.member=null;
const SHOP_SPECIAL_FILTERS_V2812148=[
  {key:'pokemoncenter',label:'Pokémon Center',value:'Pokémon Center'}
];
const SHOP_EXTRA_IP_FILTERS_V2812148=[
  {key:'mha',label:'我的英雄學院',value:'我的英雄學院'},
  {key:'naruto',label:'火影忍者',value:'火影忍者'},
  {key:'demon',label:'鬼滅之刃',value:'鬼滅之刃'},
  {key:'jjk',label:'咒術迴戰',value:'咒術迴戰'},
  {key:'chiikawa',label:'吉伊卡哇',value:'吉伊卡哇'},
  {key:'haikyu',label:'排球少年',value:'排球少年'},
  {key:'chainsaw',label:'鏈鋸人',value:'鏈鋸人'},
  {key:'aot',label:'進擊的巨人',value:'進擊的巨人'},
  {key:'miku',label:'初音未來',value:'初音未來'}
];
const SHOP_SUBTYPE_FILTERS_V2812148=[
  {key:'doll',label:'娃娃',value:'娃娃'},
  {key:'strap',label:'吊飾',value:'吊飾'},
  {key:'keychain',label:'鑰匙圈',value:'鑰匙圈'},
  {key:'acrylic',label:'壓克力',value:'壓克力'},
  {key:'badge',label:'徽章',value:'徽章'},
  {key:'sleeve',label:'牌套',value:'牌套'},
  {key:'deckbox',label:'牌盒',value:'牌盒'},
  {key:'stationery',label:'文具',value:'文具'},
  {key:'bag',label:'包包',value:'包包'},
  {key:'cup',label:'杯具',value:'杯'}
];
const SHOP_CATEGORY_ORDER_V2812148=['寶可夢','一番賞','娃娃','景品','PVC','GK','模型','盲盒','扭蛋','卡牌','周邊'];
const SHOP_CATEGORY_LABEL_V2812148={'寶可夢':'⚡ 寶可夢','一番賞':'🎟 一番賞','景品':'🏆 景品','PVC':'🗿 PVC','GK':'🔥 GK','盲盒':'🎁 盲盒','扭蛋':'⚪ 扭蛋','卡牌':'🃏 卡牌','周邊':'✨ 周邊','娃娃':'🧸 娃娃','模型':'🛠 模型'};
function shopSmartAllV2812148(){return SHOP_SPECIAL_FILTERS_V2812148.concat(SHOP_EXTRA_IP_FILTERS_V2812148,SHOP_SUBTYPE_FILTERS_V2812148)}
function shopSmartDefV2812148(key){return shopSmartAllV2812148().find(x=>x.key===String(key||''))||null}
function shopSmartNeedleV2812148(){const x=shopSmartDefV2812148(S.smart);return x?String(x.value||''):''}
function shopOrderedCategoriesV2812148(list){
  const a=[...new Set((Array.isArray(list)?list:[]).filter(Boolean))];
  return a.sort((x,y)=>{
    const ix=SHOP_CATEGORY_ORDER_V2812148.indexOf(x),iy=SHOP_CATEGORY_ORDER_V2812148.indexOf(y);
    if(ix>=0||iy>=0)return (ix<0?999:ix)-(iy<0?999:iy);
    return String(x).localeCompare(String(y),'zh-Hant');
  });
}
function shopFastTextV28121413(p){
  return [p?.id,p?.productId,p?.name,p?.category,p?.type,p?.tags,p?.tag,p?.note,p?.source,p?.importKey,getIp(p)].filter(Boolean).join(' ').toLowerCase();
}
function shopInstantMatchesV28121413(p){
  if(!p)return false;
  const text=shopFastTextV28121413(p);
  if(S.cat&&String(p.category||'')!==String(S.cat))return false;
  if(S.ip&&String(getIp(p)||'')!==String(S.ip))return false;
  if(S.smart){
    const def=shopSmartDefV2812148(S.smart),needle=String(def?.value||'').toLowerCase();
    if(S.smart==='pokemoncenter'){
      if(!(/pokemon\s*center|pokémon\s*center|寶可夢中心/.test(text)||/^shop-pc-/i.test(String(productId(p)||''))))return false;
    }else if(needle&&!text.includes(needle))return false;
  }
  if(S.mode==='new'&&!p.isNew)return false;
  if(S.mode==='direct'&&!(/現貨|直購|in stock/.test(text)||String(p.type||'')==='現貨'))return false;
  if(S.mode==='long'&&!(/長期代購|長期/.test(text)||p.isLongTerm))return false;
  if(S.mode==='fav'&&!S.favorites.has(productId(p)))return false;
  if(S.mode==='recent'&&!S.recent.map(String).includes(String(productId(p))))return false;
  if(S.mode==='closing')return false;
  if(S.query){
    const q=String(S.query||'').trim().toLowerCase();
    if(q&&!text.includes(q))return false;
  }
  return true;
}
function prepareFreshCategoryV28121415(){
  clearShopMorePrefetchV281202();
  S.products=[];
  S.total=0;
  S.nextOffset=0;
  S.hasMore=false;
  const grid=$('#shopGrid');
  if(grid){
    grid.innerHTML=shopFreshLoadingMarkup().replace('正在同步最新商品','正在讀取最新分類商品').replace('確認最新上架與庫存狀態','');
    grid.setAttribute('aria-busy','true');
    requestAnimationFrame(()=>grid.scrollIntoView({behavior:'auto',block:'start'}));
  }
  const result=$('#shopResult');
  if(result)result.textContent='正在讀取最新商品…';
  const more=$('#shopMore');
  if(more)more.style.display='none';
}

const SHOP_MORE_PREFETCH_V281202={key:'',offset:-1,data:null,promise:null,seq:0};
function shopMoreContextKeyV281202(){
  return JSON.stringify({q:String(S.query||''),smart:String(S.smart||''),ip:String(S.ip||''),cat:String(S.cat||''),facets:shopFacetSigV281223(),mode:String(S.mode||'all'),sort:String(S.sort||'new')});
}
function clearShopMorePrefetchV281202(){
  SHOP_MORE_PREFETCH_V281202.seq++;
  SHOP_MORE_PREFETCH_V281202.key='';
  SHOP_MORE_PREFETCH_V281202.offset=-1;
  SHOP_MORE_PREFETCH_V281202.data=null;
  SHOP_MORE_PREFETCH_V281202.promise=null;
}
function storeShopMorePrefetchV281202(offset,data){
  const items=normalizeProducts(data);
  if(!items.length)return false;
  SHOP_MORE_PREFETCH_V281202.key=shopMoreContextKeyV281202();
  SHOP_MORE_PREFETCH_V281202.offset=Number(offset||0);
  SHOP_MORE_PREFETCH_V281202.data=Object.assign({},data,{
    items,
    offset:Number(offset||0),
    nextOffset:Number(data?.nextOffset??(Number(offset||0)+items.length)),
    hasMore:!!data?.hasMore
  });
  SHOP_MORE_PREFETCH_V281202.promise=null;
  return true;
}
async function prefetchNextShopPageV281202(){
  if(!S.hasMore||S.mode==='closing')return null;
  const key=shopMoreContextKeyV281202(),offset=Number(S.nextOffset||0);
  if(SHOP_MORE_PREFETCH_V281202.key===key&&SHOP_MORE_PREFETCH_V281202.offset===offset&&SHOP_MORE_PREFETCH_V281202.data)return SHOP_MORE_PREFETCH_V281202.data;
  if(SHOP_MORE_PREFETCH_V281202.key===key&&SHOP_MORE_PREFETCH_V281202.offset===offset&&SHOP_MORE_PREFETCH_V281202.promise)return SHOP_MORE_PREFETCH_V281202.promise;
  const seq=++SHOP_MORE_PREFETCH_V281202.seq;
  SHOP_MORE_PREFETCH_V281202.key=key;SHOP_MORE_PREFETCH_V281202.offset=offset;SHOP_MORE_PREFETCH_V281202.data=null;
  const q=shopQuery(offset);
  const p=fetchNewestShopFirstV281037(q).then(raw=>{
    if(seq!==SHOP_MORE_PREFETCH_V281202.seq||key!==shopMoreContextKeyV281202())return null;
    const items=markLiveOnlyNewestV281038(normalizeProducts(raw));
    if(!items.length)return null;
    const d=Object.assign({},raw,{items,offset,nextOffset:Number(raw?.nextOffset??(offset+items.length)),hasMore:!!raw?.hasMore});
    storeShopMorePrefetchV281202(offset,d);
    return d;
  }).catch(e=>{console.warn('[shop] next-page prefetch skipped',e);return null}).finally(()=>{
    if(seq===SHOP_MORE_PREFETCH_V281202.seq)SHOP_MORE_PREFETCH_V281202.promise=null;
  });
  SHOP_MORE_PREFETCH_V281202.promise=p;
  return p;
}
const HOME_BANNER={items:[],index:0,timer:0,paused:false,sig:'',touchX:0};
const PINNED_HOME_BANNER_V281019={
  sort:1,
  type:'公告',
  title:'2027 頑夜新年福袋',
  subtitle:'2027 頑夜福袋陪你過新年・限量福袋現正開放',
  buttonText:'立即查看',
  buttonUrl:'https://myship.7-11.com.tw/general/detail/GM2611240143431',
  desktopImage:'https://i.ibb.co/qFXmrw2b/2027.png',
  mobileImage:'https://i.ibb.co/qFXmrw2b/2027.png'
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
function homeBannerMarkup(x,i){const desktop=thumbUrl(x.desktopImage,1200),mobile=thumbUrl(x.mobileImage||x.desktopImage,900),url=x.buttonUrl||'./shop.html',external=/^https?:\/\//i.test(url),attrs=external?' target="_blank" rel="noopener noreferrer"' :'',pinnedLuckyBag=String(url).includes('GM2611240143431')||String(x.desktopImage||'').includes('qFXmrw2b/2027.png'),specialClass=pinnedLuckyBag?' is-pinned-announcement':'';return `<article class="home-banner-slide${specialClass} ${i===HOME_BANNER.index?'is-active':''}" data-home-banner-slide="${i}" aria-hidden="${i===HOME_BANNER.index?'false':'true'}"><div class="home-banner-backdrop"><img src="${esc(desktop)}" alt="" loading="${i===0?'eager':'lazy'}" decoding="async"></div><div class="home-banner-shade"></div><div class="home-banner-copy"><span class="home-banner-kicker">${esc(x.type||'活動')}</span><h1>${esc(x.title)}</h1>${x.subtitle?`<p>${esc(x.subtitle)}</p>`:''}<a class="home-banner-cta" href="${esc(url)}"${attrs}>${esc(x.buttonText||'立即查看')} <span>→</span></a></div><a class="home-banner-art" href="${esc(url)}"${attrs} aria-label="${esc(x.title)}"><picture><source media="(max-width:620px)" srcset="${esc(mobile)}"><img src="${esc(desktop)}" alt="${esc(x.title)}" loading="${i===0?'eager':'lazy'}" decoding="async"></picture></a></article>`}
function stopHomeBanner(){clearInterval(HOME_BANNER.timer);HOME_BANNER.timer=0}
function startHomeBanner(){stopHomeBanner();if(HOME_BANNER.items.length<2||matchMedia('(prefers-reduced-motion: reduce)').matches||HOME_BANNER.paused)return;HOME_BANNER.timer=setInterval(()=>goHomeBanner(HOME_BANNER.index+1),5500)}
function goHomeBanner(n,user=false){const total=HOME_BANNER.items.length;if(!total)return;HOME_BANNER.index=(n%total+total)%total;$$('[data-home-banner-slide]').forEach((e,i)=>{const on=i===HOME_BANNER.index;e.classList.toggle('is-active',on);e.setAttribute('aria-hidden',on?'false':'true')});$$('[data-home-banner-dot]').forEach((e,i)=>{const on=i===HOME_BANNER.index;e.classList.toggle('on',on);e.setAttribute('aria-current',on?'true':'false')});const prog=$('#homeBannerProgress i');if(prog){prog.style.animation='none';void prog.offsetWidth;prog.style.animation=HOME_BANNER.paused?'none':'homeBannerProgress 5.5s linear forwards'}if(user)startHomeBanner()}
function bindHomeBanner(){const shell=$('#homeBannerShell');if(!shell||shell.dataset.bound==='1')return;shell.dataset.bound='1';shell.addEventListener('click',e=>{const prev=e.target.closest('[data-banner-prev]'),next=e.target.closest('[data-banner-next]'),dot=e.target.closest('[data-home-banner-dot]');if(prev){e.preventDefault();goHomeBanner(HOME_BANNER.index-1,true);return}if(next){e.preventDefault();goHomeBanner(HOME_BANNER.index+1,true);return}if(dot){e.preventDefault();goHomeBanner(Number(dot.dataset.homeBannerDot),true)}});shell.addEventListener('pointerenter',()=>{HOME_BANNER.paused=true;stopHomeBanner()});shell.addEventListener('pointerleave',()=>{HOME_BANNER.paused=false;startHomeBanner()});const viewport=shell.querySelector('.home-banner-viewport');if(viewport){viewport.addEventListener('touchstart',e=>{HOME_BANNER.touchX=e.touches?.[0]?.clientX||0},{passive:true});viewport.addEventListener('touchend',e=>{const dx=(e.changedTouches?.[0]?.clientX||0)-HOME_BANNER.touchX;if(Math.abs(dx)>38)goHomeBanner(HOME_BANNER.index+(dx<0?1:-1),true)},{passive:true})}document.addEventListener('visibilitychange',()=>document.hidden?stopHomeBanner():startHomeBanner())}
function renderHomeBanners(items){items=withPinnedHomeBannerV281019(items);items=Array.isArray(items)?items.filter(x=>x&&x.title&&x.desktopImage).slice(0,1):[];if(!items.length)return;const sig=JSON.stringify(items.map(x=>[x.sort,x.title,x.subtitle,x.buttonText,x.buttonUrl,x.desktopImage,x.mobileImage]));if(sig===HOME_BANNER.sig)return;HOME_BANNER.sig=sig;HOME_BANNER.items=items;HOME_BANNER.index=0;const shell=$('#homeBannerShell'),track=$('#homeBannerTrack'),dots=$('#homeBannerDots');if(track)track.innerHTML=items.map(homeBannerMarkup).join('');if(dots)dots.innerHTML=items.map((_,i)=>`<button type="button" data-home-banner-dot="${i}" class="${i===0?'on':''}" aria-label="切換到第 ${i+1} 張" aria-current="${i===0?'true':'false'}"></button>`).join('');const oldThumbs=$('#homeBannerThumbs');if(oldThumbs)oldThumbs.remove();$('#homeBannerPrev')?.classList.toggle('hidden',items.length<2);$('#homeBannerNext')?.classList.toggle('hidden',items.length<2);$('#homeBannerProgress')?.classList.toggle('hidden',items.length<2);if(dots)dots.classList.toggle('hidden',items.length<2);bindHomeBanner();goHomeBanner(0);startHomeBanner()}
function bootHomeBanners(){const boot=inlineJson('homeBannerBoot');const items=Array.isArray(boot?.items)?boot.items:[];if(items.length)renderHomeBanners(items)}
function applyHomeBannerSettings(settings){const items=parseHomeBannerData(settings?.hero_banners_data);if(items.length)renderHomeBanners(items)}
if(!S.deviceId){S.deviceId='web_'+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('wanye:deviceId',S.deviceId)}
const mocks=[{id:'m1',name:'Pokémon Center 原創商品',price:1280,category:'娃娃',tags:'寶可夢 Pokémon',isNew:true,type:'預購'},{id:'m2',name:'航海王 景品公仔',price:880,category:'景品',tags:'航海王',isNew:true,type:'預購'},{id:'m3',name:'人氣 PVC 收藏公仔',price:3980,category:'PVC',tags:'PVC',type:'預購'}];
function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
const isAskV281299=p=>!!(window.WANYE_ASK&&WANYE_ASK.is(p));
/* v28.14.46 今日優惠（deals-v281479.js）：只有現貨會打折，結帳金額由後台再算一次 */
const unitV281446=p=>window.PN_DEAL&&/直購|現貨/.test(String(p?.type||''))?PN_DEAL.price('p',productId(p),Number(p.price||0)):Number(p?.price||0);
function priceV281299(p){if(isAskV281299(p))return WANYE_ASK.label;const n=unitV281446(p);return n<Number(p.price||0)?`<span class="dl-p"><del>${money(p.price)}</del> <b>${money(n)}</b> <i>今日 ${PN_DEAL.rate()}</i></span>`:money(p.price)}
function money(v){return 'NT$ '+Math.round(Number(v||0)).toLocaleString('zh-TW')}
function productId(p){return String(p?.id||p?.productId||p?.row||p?.name||'')}
function rawImg(p){return p&&(p.imageUrl||p.image||p.cover||p.thumbnail)||''}
function thumbUrl(url,size=520){url=String(url||'').trim();if(!url)return'';const target=Math.max(180,Math.min(1200,size));try{const u=new URL(url);if(/drive\.google\.com/i.test(u.hostname)){let id=u.searchParams.get('id')||'';const m=u.pathname.match(/\/file\/d\/([^/]+)/);if(!id&&m)id=m[1];if(id)return 'https://lh3.googleusercontent.com/d/'+encodeURIComponent(id)+'=w'+target;if(/\/thumbnail/i.test(u.pathname)){u.searchParams.set('sz','w'+target);return u.toString()}}}catch(e){}return url}
function imageMarkup(p,size=520,unused='',eager=false){const u=thumbUrl(rawImg(p),size),alt=esc(p?.name||p?.title||'圖片');const ph='<div class="media-placeholder"><span class="media-placeholder-mark">PN</span><small>PLAY NIGHT TOY</small></div>';if(!u)return ph;return `<img ${eager?'loading="eager" fetchpriority="high"':'loading="lazy" fetchpriority="low"'} decoding="async" width="${size}" height="${size}" src="${esc(u)}" alt="${alt}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="media-placeholder" hidden><span class="media-placeholder-mark">PN</span><small>PLAY NIGHT TOY</small></div>`}
function dateText(v){if(!v)return'';const d=new Date(v);return isNaN(d)?String(v):d.toLocaleDateString('zh-TW',{month:'2-digit',day:'2-digit'})}
function dateTimeText(v){if(!v)return'';const d=new Date(v);return isNaN(d)?String(v):d.toLocaleString('zh-TW',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}
function isNoDeadlineProductV281029(p){const s=[p?.ip,p?.tags,p?.source,p?.platform,p?.name,p?.title,p?.type].filter(Boolean).join(' ').toLowerCase();return /寶可夢|pokemon|pokémon|ポケモン/.test(s)||/淘寶|淘宝|taobao/.test(s)||/問價/.test(p?.tags||'')&&!p?.closeDate}
function isFrontendClosedV281029(p){
  if(!p)return false;
  const state=String(p?.status||'');
  if(p?.enabled===false||/已結單|下架|關閉|停售|售完/.test(state))return true;
  if(!!p?.isClosed)return true;
  if(isNoDeadlineProductV281029(p))return false;
  if(p?.isLongTerm||/現貨|直購|長期/.test(String(p?.type||'')+' '+String(p?.tags||'')))return false;
  const raw=p?.closeDate||p?.deadline||p?.orderCloseDate||'';
  if(!raw)return false;
  const str=String(raw).trim();
  const end=/^\d{4}-\d{1,2}-\d{1,2}$/.test(str)?Date.parse(str+'T23:59:59+08:00'):Date.parse(str);
  return Number.isFinite(end)&&Date.now()>end;
}
function closingEndMsV281129(p){const raw=p?.closeDate||p?.deadline||p?.orderCloseDate||'';if(!raw)return NaN;const s=String(raw).trim();const d=/^\d{4}-\d{1,2}-\d{1,2}$/.test(s)?new Date(s+'T23:59:59+08:00'):new Date(s);return d.getTime()}
let TODAY_END_V281223={at:0,ms:0};
function taipeiTodayEndMsV281129(){const n=Date.now();if(n-TODAY_END_V281223.at>30000||n<TODAY_END_V281223.at)TODAY_END_V281223={at:n,ms:taipeiTodayEndRawV281223()};return TODAY_END_V281223.ms}
function taipeiTodayEndRawV281223(){try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),m=Object.fromEntries(parts.map(x=>[x.type,x.value]));return Date.parse(m.year+'-'+m.month+'-'+m.day+'T23:59:59+08:00')}catch(e){const now=Date.now()+8*36e5,d=new Date(now);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),15,59,59,999)}}function isClosing(p){if(!p||isNoDeadlineProductV281029(p)||isFrontendClosedV281029(p))return false;if(p?.enabled===false||/下架|關閉|停售|售完|已結單/.test(String(p?.status||'')))return false;if(!/預購/.test(String(p?.type||''))&&/現貨|直購|長期/.test(String(p?.type||'')+' '+String(p?.tags||'')))return false;const t=closingEndMsV281129(p);if(!Number.isFinite(t))return false;const diff=t-taipeiTodayEndMsV281129();return diff>=-1&&diff<=3*864e5}
function strictClosingListV281129(items){return (Array.isArray(items)?items:[]).filter(isClosing).sort((a,b)=>closingEndMsV281129(a)-closingEndMsV281129(b))}
function filterClosingPoolV281129(items){const needle=String(S.query||'').trim().toLowerCase();return strictClosingListV281129(items).filter(p=>{if(S.cat&&String(p.category||'')!==String(S.cat))return false;if(S.ip&&getIp(p)!==S.ip)return false;if(needle){const hay=[p.name,p.title,p.tags,p.category,p.type,p.ip].filter(Boolean).join(' ').toLowerCase();if(!hay.includes(needle))return false}return shopExtraMatchV281223(p,shopQuery(0),true)})}
async function fetchStrictClosingPoolV281129(){let source=[],fromStatic=false;try{await ensureShopLocalReadyV28121418();if(!S.shopStaticDegraded)source=(S.shopIndex?.all||[]).filter(isClosing)}catch(e){}if(!source.length)try{const d=await loadStaticJson('./closing-products-v281129.json?v=281240a');const gen=Date.parse(d&&d.generatedAt||'');const stale=Number.isFinite(gen)&&Date.now()-gen>3*864e5;source=!stale&&Array.isArray(d?.items)?d.items:[];fromStatic=source.length>0}catch(e){}if(!source.length){try{const q={offset:0,limit:240,sort:'closing',q:String(S.query||''),category:String(S.cat||''),ip:String(S.ip||''),mode:'closing'},live=await fetchLiveShopV281015(q);source=normalizeProducts(live)}catch(e){}}if(!source.length){const boot=inlineJson('shopBootData');if(boot&&Array.isArray(boot.items))source=boot.items}if(!source.length){try{await loadShopStatic();source=S.shopIndex?.all||[]}catch(e){}}let all=filterClosingPoolV281129(source);if(fromStatic&&!all.length){try{const q={offset:0,limit:240,sort:'closing',q:String(S.query||''),category:String(S.cat||''),ip:String(S.ip||''),mode:'closing'},live=await fetchLiveShopV281015(q);source=normalizeProducts(live);all=filterClosingPoolV281129(source)}catch(e){}}try{persistentSet('wanye:v2811294:closing-fast',{items:all,categories:[...new Set(all.map(p=>p.category).filter(Boolean))].sort(),ips:[...new Set(all.map(getIp).filter(Boolean))].sort(),counts:{closing:all.length}})}catch(e){}return{items:all,categories:[...new Set(all.map(p=>p.category).filter(Boolean))].sort(),ips:[...new Set(all.map(getIp).filter(Boolean))].sort(),counts:{closing:all.length}}}

function productCloseInfo(p){if(isNoDeadlineProductV281029(p))return{kind:'open',label:'開放購買',date:'',days:null};const raw=p?.closeDate||p?.deadline||p?.orderCloseDate||'';if(!raw){if(p?.isLongTerm||/長期/.test(String(p?.type||'')+' '+String(p?.tags||'')))return{kind:'long',label:'長期接單',date:'',days:null};if(/現貨|直購/.test(String(p?.type||'')))return{kind:'stock',label:'現貨商品',date:'',days:null};return{kind:'pending',label:'結單日待公布',date:'',days:null}}let d;if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(String(raw)))d=new Date(String(raw)+'T23:59:59');else d=new Date(raw);if(isNaN(d))return{kind:'pending',label:'結單日待公布',date:String(raw),days:null};const end=new Date(d.getFullYear(),d.getMonth(),d.getDate(),23,59,59,999),now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),target=new Date(end.getFullYear(),end.getMonth(),end.getDate()),days=Math.round((target-today)/864e5),md=String(end.getMonth()+1).padStart(2,'0')+'/'+String(end.getDate()).padStart(2,'0'),wd='日一二三四五六'[end.getDay()];if(isFrontendClosedV281029(p)||days<0)return{kind:'closed',label:'已結單',date:md+'（'+wd+'）',days};if(days===0)return{kind:'today',label:'今日結單',date:md+'（'+wd+'）',days};if(days===1)return{kind:'urgent',label:'明日結單',date:md+'（'+wd+'）',days};if(days<=3)return{kind:'urgent',label:'剩 '+days+' 天',date:md+'（'+wd+'）',days};if(days<=14)return{kind:'soon',label:'剩 '+days+' 天',date:md+'（'+wd+'）',days};return{kind:'normal',label:'結單日',date:md+'（'+wd+'）',days}}
function productCloseMarkup(p,compact=false){const x=productCloseInfo(p);return `<div class="product-close ${x.kind} ${compact?'compact':''}"><span class="product-close-label">${esc(x.label)}</span>${x.date?`<strong>${esc(x.date)}</strong>`:''}</div>`}
function productReleaseInfoV28121418(p){
  const raw=String(p?.estimatedRelease||p?.releaseMonth||p?.expectedRelease||'').trim();
  if(!raw){if(/現貨|直購/.test(String(p?.type||'')+' '+String(p?.tags||'')))return{raw:'',short:'現貨',long:'現貨，不用等',pending:false};return{raw:'',short:'待公布',long:'待公布',pending:true}}
  const m=raw.match(/^(\d{4})\s*(?:年|[-\/.])\s*(\d{1,2})(?:\s*月|[-\/.]\d{1,2}.*)?$/);
  if(m&&+m[2]>=1&&+m[2]<=12){const y=m[1],mo=String(m[2]).padStart(2,'0');return{raw:y+'-'+mo,short:y+'/'+mo,long:y+' 年 '+(+mo)+' 月',pending:false}}
  return{raw:raw,short:raw,long:raw,pending:false}}
function productReleaseMarkupV28121418(p,detail=false){const x=productReleaseInfoV28121418(p);const pending=!!x.pending;return detail?'<div class="product-release-detail'+(pending?' pending':'')+'" style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 0 2px;padding:12px 14px;border-radius:12px;background:'+(pending?'#faf8f3':'#f4f7fb')+';border:1px solid '+(pending?'#eadfca':'#dde5ef')+'"><span style="font-size:13px;color:#65758b">預計上市日期</span><strong style="font-size:15px;color:'+(pending?'#9a7b42':'#172033')+'">'+esc(x.long)+'</strong></div>':'<div class="product-release'+(pending?' pending':'')+'" style="display:flex;align-items:center;gap:6px;margin-top:7px;font-size:12px;color:#53657d"><span aria-hidden="true">📅</span><span>預計上市</span><strong style="color:'+(pending?'#9a7b42':'#24364f')+'">'+esc(x.short)+'</strong></div>'}

function getIp(p){if(p?.ip)return p.ip;const t=((p?.tags||'')+' '+(p?.name||'')).toLowerCase();const pairs=[['寶可夢',['寶可夢','pokemon','pokémon','皮卡丘']],['航海王',['航海王','海賊王','one piece','魯夫','索隆','香吉士']],['七龍珠',['七龍珠','dragon ball','悟空']],['三麗鷗',['三麗鷗','sanrio','大耳狗','酷洛米']],['戰鬥陀螺',['beyblade','戰鬥陀螺']],['Re:ZERO',['re:zero','從零開始']]];for(const [n,ks] of pairs)if(ks.some(k=>t.includes(k.toLowerCase())))return n;return ''}
function isPokemonSourceV281217(p){
  if(!p)return false;
  const id=String(p.id||p.productId||p.sku||'');
  if(/^SHOP-PC-/i.test(id))return true;
  const text=[
    p.sourceUrl,p.sourceURL,p.url,p.productUrl,p.originalUrl,p.importUrl,
    p.source,p.sourceName,p.marketplaceSource,p.importKey,p.tags,p.tag,p.note
  ].filter(Boolean).join(' ').toLowerCase();
  return /pokemoncenter-online\.com|pokemon\s*center|pokémon\s*center|寶可夢中心/.test(text);
}
function normalizePokemonCategoryV281217(p){
  if(!p)return p;
  // v28.12.70: catv marks data that already went through the category rules.
  if(!isPokemonSourceV281217(p)){const F=window.WLS_FACETS;if(p.catv||!F||!F.sort)return p;const c=F.sort(p.name,p.category,p.tags);return Object.assign({},p,{category:c,catv:1})}
  if(p.category==='寶可夢'&&p.ip==='寶可夢')return p;
  return Object.assign({},p,{
    category:'寶可夢',
    ip:p.ip||'寶可夢',
    originalCategory:p.originalCategory||p.category||''
  });
}
function normalizeProducts(d){
  const c=d&&d.commerce?d.commerce:d||{};
  if(c.catv)for(const k of ['items','products'])if(Array.isArray(c[k]))c[k].forEach(x=>{if(x)x.catv=1});
  for(const k of ['items','products','featured','latest']){
    if(Array.isArray(c[k]))return c[k].filter(x=>x&&x.name).map(normalizePokemonCategoryV281217);
  }
  return Array.isArray(d)?d.filter(x=>x&&x.name).map(normalizePokemonCategoryV281217):[];
}
function genericItems(data,keys){if(Array.isArray(data))return data;data=data||{};for(const k of keys)if(Array.isArray(data[k]))return data[k];if(data.overview)return genericItems(data.overview,keys);return[]}
function toast(msg){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=msg;t.classList.remove('hidden');clearTimeout(t._tm);t._tm=setTimeout(()=>t.classList.add('hidden'),2200)}
function syncCounts(){$$('[data-fav-count]').forEach(e=>e.textContent=S.favorites.size);$$('[data-recent-count]').forEach(e=>e.textContent=S.recent.length);$$('[data-cart-count]').forEach(e=>{e.textContent=S.cart.length;e.classList.toggle('hidden',!S.cart.length)})}
function saveFav(){localStorage.setItem('wanye:favs',JSON.stringify([...S.favorites]));syncCounts()}
function saveRecent(){localStorage.setItem('wanye:recent',JSON.stringify(S.recent.slice(0,30)));syncCounts()}
function saveCart(){localStorage.setItem('wanye:cart',JSON.stringify(S.cart));localStorage.setItem('wanye:cartItems',JSON.stringify(S.cartItems||{}));syncCounts()}
function persistentGet(key,maxAge=21600000){try{const x=JSON.parse(localStorage.getItem(key)||'null');return x&&Date.now()-x.t<maxAge?x.v:null}catch(e){return null}}
function persistentSet(key,v){try{localStorage.setItem(key,JSON.stringify({t:Date.now(),v}))}catch(e){}}

function firstPaintDeadlineV281223(ms=1800){return new Promise(resolve=>setTimeout(()=>resolve({timeout:true}),ms))}
async function firstPaintRaceV281223(promise,ms=1800){
  try{return await Promise.race([Promise.resolve(promise).then(value=>({timeout:false,value})),firstPaintDeadlineV281223(ms)])}
  catch(error){return {timeout:false,error}}
}
async function rpcRead(a,args=[]){if(!window.WANYE_RPC)throw new Error('RPC 未載入');return WANYE_RPC.read(a,args,30000)}
async function rpcWrite(a,args=[],timeout=18000){if(!window.WANYE_RPC)throw new Error('RPC 未載入');return WANYE_RPC.write(a,args,timeout)}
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
function buildShopIndex(items){const all=Array.isArray(items)?items:[],byCat=new Map(),byIp=new Map(),modes={new:[],closing:[],direct:[],long:[]},cats=new Set(),ips=new Set();all.forEach(p=>{p._hay=[p.name,p.tags,p.category,p.type,p.ip].filter(Boolean).join(' ').toLowerCase();p._f=null;if(p.category){cats.add(p.category);if(!byCat.has(p.category))byCat.set(p.category,[]);byCat.get(p.category).push(p)}const ip=getIp(p);if(ip){p.ip=ip;ips.add(ip);if(!byIp.has(ip))byIp.set(ip,[]);byIp.get(ip).push(p)}if(shopIsNewV281223(p))modes.new.push(p);if(isClosing(p))modes.closing.push(p);if(/現貨|直購/.test(String(p.type||'')))modes.direct.push(p);if(p.isLongTerm)modes.long.push(p)});return{all,byCat,byIp,modes,categories:[...cats].sort(),ips:[...ips].sort(),counts:{all:all.length,new:modes.new.length,closing:modes.closing.length,direct:modes.direct.length,long:modes.long.length}}}
async function loadShopHeadV281105(){if(S.shopHead&&Array.isArray(S.shopHead.items)&&S.shopHead.items.length)return S.shopHead;let d=await loadStaticJson('./shop-head-v281105.json?v=281240a');if(!d||!Array.isArray(d.items)||!d.items.length){const boot=inlineJson(document.body.dataset.page==='home'?'homeShopBootData':'shopBootData');d=boot&&Array.isArray(boot.items)?boot:{items:[],counts:{}}}S.shopHead=d;return d}
async function loadShopStatic(){if(S.shopStatic&&S.shopStatic.tier==='full'&&S.shopIndex)return S.shopIndex;let d=await loadStaticJson('./shop-full-v281105.json?v=281240a');if(!d||!Array.isArray(d.items)||!d.items.length){d=await loadShopHeadV281105()}const head=S.shopHead,newerHead=head&&Date.parse(head.generatedAt||'')>Date.parse(d.generatedAt||'')?normalizeProducts(head):[],merged=withShopLiveV281222(newerHead.length?mergeProductListsV281022(normalizeProducts(d),newerHead):normalizeProducts(d),d.generatedAt);S.shopStatic=Object.assign({},d,{items:merged,total:merged.length});S.shopStaticDegraded=d?.tier!=='full';if(S.shopStaticDegraded){SHOP_LOCAL_READY_V28121418=null;SHOP_FULL_KICK_V281217=null}setShopIndexV281222(merged,S.shopStaticDegraded?Number(d.counts&&d.counts.open||d.total||0):0);return S.shopIndex}
let SHOP_LOCAL_READY_V28121418=null;
let SHOP_HEAD_REFRESH_V281217=null;
// v28.12.22: a single Apps Script read takes 3-5s on the live site, and a filtered one up
// to 17s, so nothing the visitor does waits for one any more. The local catalogue answers
// at once; this asks the backend for the newest products behind it, at most once a minute,
// and remembers them so the next page view starts with them already in place.
const SHOP_LIVE_KEY_V281222='wanye:v281222:shopLiveHead';
let SHOP_LIVE_FRESH_V281222=false,SHOP_LIVE_AT_V281222=0,SHOP_LIVE_ITEMS_V281222=null;
function shopLiveItemsV281222(){
  if(!SHOP_LIVE_ITEMS_V281222)SHOP_LIVE_ITEMS_V281222=normalizeProducts(persistentGet(SHOP_LIVE_KEY_V281222,864e5)||{items:[]});
  return SHOP_LIVE_ITEMS_V281222;
}
// Remembered live rows only top up what the published file does not know yet or predates.
function withShopLiveV281222(items,generatedAt){
  const live=shopLiveItemsV281222();if(!live.length)return items;
  const saved=readJson(SHOP_LIVE_KEY_V281222,null),newer=SHOP_LIVE_FRESH_V281222||!(Date.parse(generatedAt||'')>Number(saved&&saved.t||0));
  if(newer)return mergeProductListsV281022(items,live);
  const known=new Set(items.map(productId));return items.concat(live.filter(p=>!known.has(productId(p))));
}
function shopLocalSnapV281222(count){
  const q=shopQuery(0),first=staticShopData(q);if(count<=PAGE_SIZE)return first;
  const items=first.items.slice();let last=first;
  while(items.length<count&&last.hasMore){last=staticShopData(Object.assign({},q,{offset:last.nextOffset}));items.push(...last.items)}
  return Object.assign({},last,{items});
}
function hideShopNewPillV281222(){const e=$('#shopNewPill');if(e)e.remove()}
function showShopNewPillV281222(n){
  let e=$('#shopNewPill');
  if(!e){
    e=document.createElement('button');e.id='shopNewPill';e.type='button';e.className='shop-new-pill';
    e.addEventListener('click',()=>{hideShopNewPillV281222();applyShopData(shopLocalSnapV281222(PAGE_SIZE),true);const g=$('#shopGrid');if(g)g.scrollIntoView({behavior:'auto',block:'start'})});
    document.body.appendChild(e);
  }
  e.textContent='有 '+n+' 件新商品，點此查看';
}
// Bring what is on screen up to date without moving anything under the visitor's finger:
// existing cards are corrected in place, and new arrivals are only inserted while the top
// of the list has not been scrolled past. Otherwise a button offers them.
function refreshShopViewV281222(){
  if(document.body.dataset.page!=='shop'||!S.products.length||['closing','fav','recent'].includes(S.mode))return;
  const byId=new Map(S.shopIndex.all.map(p=>[productId(p),p])),shown=new Set(S.products.map(productId));
  const snap=shopLocalSnapV281222(Math.max(PAGE_SIZE,S.products.length)),fresh=snap.items.filter(p=>!shown.has(productId(p))).length;
  const grid=$('#shopGrid'),atTop=!grid||grid.getBoundingClientRect().top>-80,busy=document.body.classList.contains('modal-open');
  if(!fresh||(atTop&&!busy)){hideShopNewPillV281222();applyShopData(snap,true);return}
  S.products=S.products.map(p=>byId.get(productId(p))).filter(Boolean);
  renderShop(true,S.products);
  if((S.sort||'new')==='new')showShopNewPillV281222(fresh);
}
async function refreshShopHeadBackgroundV281217(){
  if(SHOP_HEAD_REFRESH_V281217)return SHOP_HEAD_REFRESH_V281217;
  if(Date.now()-SHOP_LIVE_AT_V281222<60000)return S.shopIndex;
  SHOP_LIVE_AT_V281222=Date.now();
  SHOP_HEAD_REFRESH_V281217=(async()=>{
    try{
      const head=await rpcRead('getPublicV281105ShopHead',[{offset:0,limit:48,sort:'new'}]);
      let live=normalizeProducts(head),from=Number(head&&head.nextOffset||48);
      // Usually the published file already knows most of these. When it knows none, it has
      // fallen behind: read on until the two meet, so nothing in between is missing.
      if(S.shopIndex&&live.length){
        const known=new Set(S.shopIndex.all.map(productId));
        for(let i=0,last=live;i<5&&last.length&&!last.some(p=>known.has(productId(p)));i++){
          const more=await rpcRead('getPublicV281105ShopHead',[{offset:from,limit:48,sort:'new'}]).catch(()=>null);
          last=more?normalizeProducts(more):[];live=live.concat(last);from=Number(more&&more.nextOffset||from+48);if(!more||!more.hasMore)break;
        }
      }
      if(live.length){
        SHOP_LIVE_ITEMS_V281222=live;SHOP_LIVE_FRESH_V281222=true;SHOP_LIVE_FETCHED_V281232=Date.now();persistentSet(SHOP_LIVE_KEY_V281222,{items:live});
        if(S.shopIndex){
          const merged=mergeProductListsV281022([...SHOP_RAW_V281232.values()],live);
          if(S.shopStatic)S.shopStatic=Object.assign({},S.shopStatic,{items:merged,total:merged.length});
          setShopIndexV281222(merged,S.shopIndex.partialTotal);
          refreshShopViewV281222();
        }
      }
    }catch(e){
      SHOP_LIVE_AT_V281222=Date.now()-45000;
      console.warn('[shop] background head refresh skipped',e);
    }finally{
      SHOP_HEAD_REFRESH_V281217=null;
    }
    return S.shopIndex;
  })();
  return SHOP_HEAD_REFRESH_V281217;
}
// partialTotal/partialCounts: the head file holds only the newest 240 products but knows
// how many exist, so the page can state the real number before the full file arrives.
// v28.12.32｜核對碼：後台刪除、下架、改價之後，GitHub 的商品檔不會馬上重做。
// 每次開商城都向後端要一份「目前公開商品的指紋」，不在裡面的立刻移除，內容不同的重抓。
const SHOP_SIGN_KEY_V281232='wanye:v281232:shopSign',SHOP_RAW_V281232=new Map();
let SHOP_SIGN_V281232=null,SHOP_SIGN_RUN_V281232=null,SHOP_LIVE_FETCHED_V281232=0,SHOP_GONE_V281232=0;
function shopHashV281232(text,len){let h=2166136261;text=String(text);for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}return('0000000'+(h>>>0).toString(36)).slice(-len)}
// 必須和後端 shopContentKeyV281232_ 完全相同。
function shopContentKeyV281232(p){return[p.name,Number(p.price||0),p.closeDate||'',p.status||'',p.type||'',p.imageUrl||'',p.tags||'',p.sort||0].join('|')}
function readShopSignV281232(d,at){
  const sign=String(d&&d.sign||'');if(!sign||sign.length%12)return null;
  const map=new Map();for(let i=0;i<sign.length;i+=12)map.set(sign.slice(i,i+7),sign.slice(i+7,i+12));
  return{at,map,rev:d.rev||''};
}
function shopSignV281232(){
  if(SHOP_SIGN_V281232===null){const box=readJson(SHOP_SIGN_KEY_V281232,null);SHOP_SIGN_V281232=box&&Date.now()-box.t<864e5&&readShopSignV281232(box.v,box.t)||false}
  return SHOP_SIGN_V281232;
}
// 商品檔比核對碼新，或核對碼少得不合理時，都不拿來刪商品，避免整個商城被清空。
function dropGoneShopItemsV281232(items){
  items.forEach(p=>SHOP_RAW_V281232.set(productId(p),p));SHOP_GONE_V281232=0;
  const sign=shopSignV281232(),made=Date.parse((S.shopStatic||S.shopHead||{}).generatedAt||'')||0;
  if(!sign||sign.at<made)return items;
  const live=SHOP_LIVE_FETCHED_V281232>sign.at?new Set(shopLiveItemsV281222().map(productId)):null;
  const kept=items.filter(p=>sign.map.has(shopHashV281232(productId(p),7))||(live&&live.has(productId(p))));
  if(kept.length<items.length*.5)return items;
  SHOP_GONE_V281232=items.length-kept.length;return kept;
}
/* v28.14.46｜剛上架馬上看得到。商城開著時每 15 秒問後台「版號有沒有變」，沒變只回版號；變了只送最近改過的商品，
 * 不用等 GitHub 的商品檔重做，也不用等 8,000 多件的核對碼。沒人在看、或 5 分鐘沒有操作，就放慢。舊後台沒有這支，照原本的方式。 */
/* 把一批「最近改過的商品」套到畫面上，回傳剛上架幾件。後台的即時答案和上架檔用同一支 */
function applyShopNewsV281452(d){
  let added=0;
  const live=normalizeProducts(d),gone=new Set(d.gone||[]);SHOP_LIVE_FRESH_V281222=true;SHOP_LIVE_FETCHED_V281232=Date.now();
  const keep=p=>!gone.has(shopHashV281232(productId(p),7));
  SHOP_LIVE_ITEMS_V281222=mergeProductListsV281022(shopLiveItemsV281222(),live).filter(keep).slice(0,400);persistentSet(SHOP_LIVE_KEY_V281222,{items:SHOP_LIVE_ITEMS_V281222});
  if(S.shopIndex){
    for(const[id,p]of[...SHOP_RAW_V281232])if(!keep(p))SHOP_RAW_V281232.delete(id);
    const was=new Map(S.shopIndex.all.map(p=>[productId(p),shopContentKeyV281232(p)+'|'+(p.availableStock??'')])),items=mergeProductListsV281022([...SHOP_RAW_V281232.values()],live);
    /* 只有真的剛上架的才算新的；很久以前上架、最近改過的不算 */
    const made=(Date.parse((S.shopStatic||S.shopHead||{}).generatedAt||'')||Date.now())-1296e5;added=live.filter(p=>!was.has(productId(p))&&productCreatedMsV281022(p)>=made).length;
    if(items.length!==was.size||live.some(p=>was.get(productId(p))!==shopContentKeyV281232(p)+'|'+(p.availableStock??''))){
      if(S.shopStatic)S.shopStatic=Object.assign({},S.shopStatic,{items,total:items.length});
      setShopIndexV281222(items,S.shopIndex.partialTotal);
      if(S.mode==='closing')S.products=S.products.filter(keep);else refreshShopViewV281222();
      if(document.getElementById('cartList'))renderCart();
    }
  }
  return added;
}
let SHOP_NEWS_REV=null,SHOP_NEWS_TOTAL=0,SHOP_NEWS_T=0,SHOP_NEWS_RUN=null,SHOP_NEWS_OFF=false,SHOP_NEWS_USE=Date.now(),SHOP_NEWS_AT=0;
async function shopNewsV281446(){
  if(SHOP_NEWS_RUN||SHOP_NEWS_OFF||document.hidden)return SHOP_NEWS_RUN;SHOP_NEWS_AT=Date.now();
  SHOP_NEWS_RUN=(async()=>{
    let added=0,ok=false;
    try{
      const d=await WANYE_RPC.raw('getPublicShopNewsV281446',[SHOP_NEWS_REV||''],20000);if(!d||!d.ok)return;
      const first=SHOP_NEWS_REV===null;SHOP_NEWS_REV=d.rev;ok=true;if(d.same)return;
      added=applyShopNewsV281452(d);
      /* 一次刪很多件、或一次改超過 60 件，名單會對不上，才去要整份核對碼 */
      if(!first&&(d.total<SHOP_NEWS_TOTAL||(d.items||[]).length>=60&&d.total-SHOP_NEWS_TOTAL>50)){if(SHOP_SIGN_V281232)SHOP_SIGN_V281232.live=false;syncShopSignV281232()}
      SHOP_NEWS_TOTAL=d.total;
    }catch(e){if(unsupportedMemberRpc(e)||/不支援|未開放|不允許|not allowed/i.test(String(e&&e.message)))SHOP_NEWS_OFF=true}
    finally{SHOP_NEWS_RUN=null;const F=window.PN_FRESH;if(F)SHOP_NEWS_OFF?F.hide():ok?F.done(added):F.fail()}
  })();
  return SHOP_NEWS_RUN;
}
function startShopNewsV281446(){
  if(SHOP_NEWS_T)return;const use=()=>{const idle=Date.now()-SHOP_NEWS_USE>3e5;SHOP_NEWS_USE=Date.now();if(idle)shopNewsV281446()};
  ['pointerdown','keydown','scroll'].forEach(n=>addEventListener(n,use,{passive:true,capture:true}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){SHOP_NEWS_USE=Date.now();shopNewsV281446()}});
  SHOP_NEWS_T=setInterval(()=>{if(Date.now()-SHOP_NEWS_AT>(z=>z>3e5?60000:z>6e4?25000:14000)(Date.now()-SHOP_NEWS_USE))shopNewsV281446()},1500);
  /* 後台回一句話就要 4 秒，上架檔只要 0.1 秒：先用上架檔，再在背景問後台。檔案比商品檔舊就不用，免得蓋掉新的 */
  Promise.resolve(window.PN_NEWS_FILE).then(f=>{if(!f||!f.ok||!f.data)return;const at=Date.parse(f.generatedAt||'')||0,base=Date.parse((S.shopStatic||S.shopHead||{}).generatedAt||'')||0;let n=0;if(at>=base&&!SHOP_LIVE_FETCHED_V281232)n=applyShopNewsV281452(f.data);if(window.PN_FRESH&&Date.now()-Math.max(at,base)<54e5)PN_FRESH.quick(n)}).catch(()=>{});
  shopNewsV281446();
}
async function syncShopSignV281232(){
  if(SHOP_SIGN_RUN_V281232)return SHOP_SIGN_RUN_V281232;
  const now=shopSignV281232();if(now&&now.live&&Date.now()-now.at<60000)return;
  SHOP_SIGN_RUN_V281232=(async()=>{
    try{
      const at=Date.now(),d=await rpcRead('getPublicShopSignatureV281232',[]),sign=readShopSignV281232(d,at);
      if(!sign||!S.shopIndex)return;
      sign.live=true;SHOP_SIGN_V281232=sign;persistentSet(SHOP_SIGN_KEY_V281232,{sign:d.sign,rev:d.rev});
      const stale=[...SHOP_RAW_V281232.values()].filter(p=>{const k=sign.map.get(shopHashV281232(productId(p),7));return k&&k!==shopHashV281232(shopContentKeyV281232(p),5)}).map(productId).slice(0,240);
      let fresh=[];
      for(let i=0;i<stale.length;i+=48){const more=await rpcRead('getPublicV283ShopLite',[{ids:stale.slice(i,i+48),offset:0,limit:48,sort:'new',mode:'all'}]).catch(()=>null);if(!more)break;fresh=fresh.concat(normalizeProducts(more))}
      if(fresh.length)persistentSet(SHOP_LIVE_KEY_V281222,{items:mergeProductListsV281022(shopLiveItemsV281222(),fresh)});
      const idx=S.shopIndex,before=idx.all.length,items=mergeProductListsV281022([...SHOP_RAW_V281232.values()],fresh);
      if(S.shopStatic)S.shopStatic=Object.assign({},S.shopStatic,{items,total:items.length});
      const partial=idx.partialTotal||0,oldGone=SHOP_GONE_V281232;
      setShopIndexV281222(items,partial);
      if(partial&&S.shopIndex.partialTotal)S.shopIndex.partialTotal=Math.max(S.shopIndex.all.length,partial-(SHOP_GONE_V281232-oldGone));
      if(S.shopIndex.all.length!==before||fresh.length){
        const alive=new Set(S.shopIndex.all.map(productId));
        if(Array.isArray(S.closingPool))S.closingPool=S.closingPool.filter(p=>alive.has(productId(p)));
        if(S.mode==='closing'){S.products=S.products.filter(p=>alive.has(productId(p)));S.total=S.closingPool?S.closingPool.length:S.products.length;renderShop(true,S.products)}
        else refreshShopViewV281222();
      }
    }catch(e){if(!unsupportedMemberRpc(e))console.warn('[shop] product check skipped',e?.message||e)}
    finally{SHOP_SIGN_RUN_V281232=null}
  })();
  return SHOP_SIGN_RUN_V281232;
}
function setShopIndexV281222(items,partialTotal){
  const prev=S.shopIndex,idx=buildShopIndex(dropGoneShopItemsV281232(items));
  if(partialTotal){idx.partialTotal=Math.max(partialTotal,items.length);idx.partialCounts=prev&&prev.partialCounts||null}
  S.shopIndex=idx;return idx;
}
async function ensureShopHeadIndexV281222(){
  if(S.shopIndex)return S.shopIndex;
  const h=await loadShopHeadV281105();
  if(S.shopIndex)return S.shopIndex;
  if(!h||!Array.isArray(h.items)||h.items.length<PAGE_SIZE)return null;
  const idx=setShopIndexV281222(withShopLiveV281222(normalizeProducts(h),h.generatedAt),Number(h.counts&&h.counts.open||h.total||h.items.length));
  idx.partialCounts=h.counts||null;
  if(Array.isArray(h.categories)&&h.categories.length)idx.categories=h.categories.slice();
  return idx;
}
async function ensureShopLocalReadyV28121418(){
  if(!SHOP_LOCAL_READY_V28121418)SHOP_LOCAL_READY_V28121418=loadShopStatic();
  await SHOP_LOCAL_READY_V28121418;
  idleTask(()=>refreshShopHeadBackgroundV281217());
  return S.shopIndex;
}
let SHOP_FULL_KICK_V281217=null;
// v28.12.17: the full catalogue is a 3MB download. shop-head already carries 240 products,
// which is 20 pages, so a visitor who just looks at the shop never needs it. Fetch it only
// when something actually requires the whole catalogue - searching, picking a category, or
// paging past what the head file holds - and warm it as soon as the visitor reaches for
// one of those controls, so the wait is hidden rather than paid by everyone.
function scheduleShopFullV281217(){
  if(SHOP_FULL_KICK_V281217)return SHOP_FULL_KICK_V281217;
  SHOP_FULL_KICK_V281217=ensureShopLocalReadyV28121418();
  return SHOP_FULL_KICK_V281217;
}
function warmShopFullOnIntentV281217(){
  if(SHOP_FULL_KICK_V281217)return;
  const warm=()=>{scheduleShopFullV281217().catch(()=>{})};
  const hook=el=>{if(!el)return;['pointerenter','touchstart','focus'].forEach(ev=>el.addEventListener(ev,warm,{once:true,passive:true,capture:true}))};
  hook($('#shopSearch'));
  hook($('.shop-category-board-v28121412'))||hook(document.querySelector('[data-shop-category-tile]')?.parentElement);
  const more=$('#shopMore');if(more)more.addEventListener('pointerenter',warm,{once:true,passive:true});
}
// v28.12.22: draw from whatever is already in memory first. The head file covers the
// default view outright; for a category or a search it usually holds a full first page of
// the newest matches, which is exactly what the full catalogue will show, so that page
// appears on the click and only the totals settle when the full file is in.
async function renderLocalShopV28121418(reset=true){
  const sig=()=>JSON.stringify([shopQuery(0),S.mode]),mine=sig();
  const done=()=>{document.body.classList.add('shop-fresh-ready');document.body.classList.remove('shop-filtering');const g=$('#shopGrid');if(g)g.setAttribute('aria-busy','false')};
  if(reset){
    hideShopNewPillV281222();
    const idx=await ensureShopHeadIndexV281222().catch(()=>null);
    if(sig()!==mine)return;
    if(idx&&idx.partialTotal){
      const q0=shopQuery(0),snap=staticShopData(q0);
      const plain=shopPlainV281223(q0)&&q0.sort==='new';
      if(plain){applyShopData(snap,true);done();return snap}
      if(q0.sort==='new'&&!q0.ids&&snap.items.length>=PAGE_SIZE){applyShopData(snap,true);done();const r=$('#shopResult');if(r)r.textContent='正在計算商品數量…'}
      else if(!S.products.length||S.shownSigV281222!==mine)prepareFreshCategoryV28121415();
    }
  }
  await ensureShopLocalReadyV28121418();
  if(sig()!==mine)return;
  if(S.shopStaticDegraded&&!staticShopData(shopQuery(0)).items.length)throw new Error('full catalogue unavailable');
  const snap=reset?shopLocalSnapV281222(Math.max(PAGE_SIZE,S.restoreShown||0,S.shownSigV281222===mine?S.products.length:0)):staticShopData(shopQuery(S.nextOffset));
  applyShopData(snap,reset);done();
  return snap;
}
// The next pages load by themselves as the visitor nears the end of the list. After four in
// a row the button takes over, so the footer stays reachable.
let SHOP_AUTO_PAGES_V281222=0;
function initShopAutoPagingV281222(){
  const b=$('#shopMore');if(!b||!('IntersectionObserver' in window))return;
  let busy=false;
  new IntersectionObserver(async es=>{
    if(!es.some(x=>x.isIntersecting)||busy||!S.hasMore||SHOP_AUTO_PAGES_V281222>=4||window.scrollY<80)return;
    busy=true;SHOP_AUTO_PAGES_V281222++;try{await shopMore()}finally{busy=false}
  },{rootMargin:'700px 0px'}).observe(b);
  b.addEventListener('click',()=>{SHOP_AUTO_PAGES_V281222=0});
}
async function applyLocalShopSelectionV28121418(){
  SHOP_AUTO_PAGES_V281222=0;
  S.nextOffset=0;
  ++S.shopRenderToken;
  renderShopContext();
  renderChips();
  if(S.mode==='closing'){await fetchShop(true);return}
  try{
    await renderLocalShopV28121418(true);
  }catch(e){
    console.warn('[shop] local snapshot unavailable; live fallback',e);
    prepareFreshCategoryV28121415();
    await fetchShop(true);
  }
}

function headShopPageV281105(d,q){d=d||{};q=q||{};let list=localProductSort(normalizeProducts(d),q.sort||'new');const off=Math.max(0,Number(q.offset||0)),limit=Math.max(PAGE_SIZE,Number(q.limit||PAGE_SIZE));list=list.slice(off,off+limit);return{ok:true,items:list,total:Number(d.total||d.counts?.all||list.length),nextOffset:off+list.length,hasMore:Number(d.total||0)>off+list.length,categories:d.categories||[],ips:d.ips||[],counts:d.counts||{}}}
function productCardFastV281105(p,eager){const h=productCard(p);return eager?h.replace('loading="lazy" fetchpriority="low"','loading="eager" fetchpriority="high"'):h}
async function fetchLiveShopV281015(q){q=q||{};const headEligible=Number(q.offset||0)===0&&(q.sort||'new')==='new'&&!String(q.q||'').trim()&&!String(q.category||'').trim()&&!String(q.ip||'').trim()&&(!q.mode||q.mode==='all');if(headEligible){try{return await rpcRead('getPublicV281105ShopHead',[q])}catch(e){if(!unsupportedMemberRpc(e))console.warn('[shop] fast head API fallback',e?.message||e)}}try{return await rpcRead('getPublicV283ShopLite',[q])}catch(e){return await rpcRead('getPublicV28ShopLite',[q])}}
async function loadOnlineStatic(){if(S.onlineStatic)return S.onlineStatic;const d=await loadStaticJson('./online-snapshot-v286.json?v=2874');S.onlineStatic=d&&Array.isArray(d.regular)?d:{regular:[],japan:[],counts:{regular:0,japan:0}};return S.onlineStatic}
function productCreatedMsV281022(x){const raw=String(x?.createdAt||'').trim();if(raw){let t=Date.parse(raw);if(!Number.isNaN(t))return t;if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(raw)){t=Date.parse(raw+'T00:00:00+08:00');if(!Number.isNaN(t))return t}}const fallback=Date.parse(String(x?.updatedAt||''));return Number.isNaN(fallback)?0:fallback}
function localProductSort(items,sort){
  const far=8640000000000000;
  return items.map(p=>({p,c:isFrontendClosedV281029(p)?1:0,k:isAskV281299(p)?(sort==='priceDesc'?-1:Infinity):Number(p?.price||0),d:sort==='closing'?(isNoDeadlineProductV281029(p)?far:Date.parse(p.closeDate||'')||far):0,s:Number(p?.sort||0),t:productCreatedMsV281022(p),r:Number(p?.rowOrder||p?._serverOrder||p?.row||0)}))
    .sort((a,b)=>(a.c-b.c)||(sort==='priceAsc'?a.k-b.k:sort==='priceDesc'?b.k-a.k:sort==='closing'?a.d-b.d:0)||(b.s-a.s)||(b.t-a.t)||(b.r-a.r))
    .map(x=>x.p);
}
function mergeProductListsV281022(...lists){const map=new Map();lists.flat().forEach(p=>{if(!p)return;const id=productId(p);if(!id)return;map.set(id,Object.assign({},map.get(id)||{},p))});return [...map.values()]}
function withServerOrderV281038(d,q){d=d||{};q=q||{};const off=Number(d.offset??q.offset??0),items=normalizeProducts(d).map((p,i)=>Object.assign({},p,{_serverOrder:off+i+2}));return Object.assign({},d,{items})}
async function fetchNewestShopFirstV281037(q){q=Object.assign({},q||{});const qq=Object.assign({},q,{offset:Number(q.offset||0),limit:Math.max(PAGE_SIZE,Number(q.limit||PAGE_SIZE))});return withServerOrderV281038(await fetchLiveShopV281015(qq),qq)}
function shopFastLiveCacheKeyV281037(q){q=q||{};return 'wanye:v281037:shop-live:'+JSON.stringify({q:String(q.q||''),ip:String(q.ip||''),category:String(q.category||''),mode:String(q.mode||'all'),sort:String(q.sort||'new'),offset:Number(q.offset||0)})}
async function reconcileNewestShopWindowV281037(q,first,token){q=Object.assign({},q||{});if((q.sort||'new')!=='new'||Number(q.offset||0)>0)return;const firstItems=normalizeProducts(first),total=Math.max(Number(first?.total||0),firstItems.length);if(total<=firstItems.length)return;const tailLimit=Math.max(64,PAGE_SIZE*3),tailOffset=Math.max(0,total-tailLimit);if(tailOffset<=0)return;try{const tailQ=Object.assign({},q,{offset:tailOffset,limit:tailLimit}),tail=withServerOrderV281038(await fetchLiveShopV281015(tailQ),tailQ);if(token!==S.shopRenderToken)return;const tailItems=normalizeProducts(tail),merged=localProductSort(mergeProductListsV281022(firstItems,tailItems),'new').slice(0,Math.max(PAGE_SIZE,Number(q.limit||PAGE_SIZE)));if(!merged.length)return;const current=(S.products||[]).slice(0,merged.length).map(productId).join('|'),next=merged.map(productId).join('|');if(current!==next){applyShopData(Object.assign({},first||{},tail||{},{items:merged,total:total,nextOffset:merged.length,hasMore:total>merged.length,categories:first?.categories||tail?.categories||[],ips:first?.ips||tail?.ips||[],counts:first?.counts||tail?.counts||{}}),true)}}catch(e){console.warn('[shop] background newest reconcile skipped',e)}}
async function fetchNewestShopWindowV281038(q){q=Object.assign({},q||{});const first=await fetchNewestShopFirstV281037(q),firstItems=normalizeProducts(first),total=Math.max(Number(first?.total||0),firstItems.length);if((q.sort||'new')!=='new'||Number(q.offset||0)>0||total<=firstItems.length)return first;const tailLimit=Math.max(64,PAGE_SIZE*3),tailOffset=Math.max(0,total-tailLimit);if(tailOffset<=0)return first;try{const tq=Object.assign({},q,{offset:tailOffset,limit:tailLimit}),tail=withServerOrderV281038(await fetchLiveShopV281015(tq),tq),tailItems=normalizeProducts(tail),merged=localProductSort(mergeProductListsV281022(firstItems,tailItems),'new').slice(0,Math.max(PAGE_SIZE,Number(q.limit||PAGE_SIZE)));return Object.assign({},first,tail,{items:merged,total:total,nextOffset:merged.length,hasMore:total>merged.length,categories:first?.categories||tail?.categories||[],ips:first?.ips||tail?.ips||[],counts:first?.counts||tail?.counts||{}})}catch(e){console.warn('[shop] newest tail sync skipped',e);return first}}
function markLiveOnlyNewestV281038(items){const known=new Set((S.shopIndex?.all||[]).map(productId));return (items||[]).map(p=>known.has(productId(p))?p:Object.assign({},p,{rowOrder:1000000+Number(p?._serverOrder||0)}))}
function staticShopData(q){q=q||{};const idx=S.shopIndex||buildShopIndex(S.shopStatic?.items||[]),mode=q.mode||'all',pools=[];if(q.category)pools.push(idx.byCat.get(q.category)||[]);if(q.ip)pools.push(idx.byIp.get(q.ip)||[]);if(mode!=='all'&&idx.modes[mode])pools.push(idx.modes[mode]);let base=pools.length?pools.reduce((a,b)=>a.length<=b.length?a:b):idx.all,ids=Array.isArray(q.ids)?new Set(q.ids.map(String)):null,needle=String(q.q||'').trim().toLowerCase();let list=base.filter(p=>{if(ids&&!ids.has(productId(p)))return false;if(q.category&&p.category!==q.category)return false;if(q.ip&&getIp(p)!==q.ip)return false;if(mode==='new'&&!shopIsNewV281223(p))return false;if(mode==='closing'&&!isClosing(p))return false;if(mode==='direct'&&!/現貨|直購/.test(String(p.type||'')))return false;if(mode==='long'&&!p.isLongTerm)return false;if(needle&&!(p._hay||'').includes(needle))return false;return shopExtraMatchV281223(p,q,!!ids)});list=localProductSort(list,q.sort||'new');const off=Math.max(0,Number(q.offset||0)),page=list.slice(off,off+PAGE_SIZE);const plain=shopPlainV281223(q),total=plain?Math.max(list.length,idx.partialTotal||0):list.length;return{ok:true,items:page,total,nextOffset:off+page.length,hasMore:off+page.length<total||(!!idx.partialTotal&&!plain&&page.length>=PAGE_SIZE),categories:idx.categories,ips:idx.ips,counts:idx.partialCounts||idx.counts}}
function applyOnlineState(d){d=d||{};if(Array.isArray(d.regular)&&d.regular.length)S.onlineDraws=d.regular;if(Array.isArray(d.japan))S.japanDraws=d.japan}

function idleTask(fn){if('requestIdleCallback'in window)requestIdleCallback(()=>fn(),{timeout:1800});else setTimeout(fn,420)}
function defaultShopCacheKey(){return 'wanye:v283:shop:'+JSON.stringify({q:'',ip:'',cat:'',mode:'all',sort:'new'})}
async function warmShopCache(){if(document.body.dataset.page==='shop'||persistentGet(defaultShopCacheKey(),604800000))return;try{const q={offset:0,limit:PAGE_SIZE,sort:'new',q:'',category:'',ip:'',mode:'all'};let d;try{d=await rpcRead('getPublicV283ShopLite',[q])}catch(e){d=await rpcRead('getPublicV28ShopLite',[q])}if(d)persistentSet(defaultShopCacheKey(),d)}catch(e){}}
function openSearch(){addGlobalUi();$('.backdrop').classList.remove('hidden');$('.global-search').classList.remove('hidden');setTimeout(()=>$('#globalSearchInput')?.focus(),30)}
function cartProducts(){return S.cart.map(shopProductByIdV281222).filter(Boolean)}
/* v28.14.29 現貨（直購）：可以加入購物車在官網結帳，也可以走賣貨便。能不能官網結帳由後台開關決定 */
const isDirectV281429=p=>/直購|現貨/.test(String(p?.type||'')),directOnV281429=()=>!!window.PN_DIRECT?.on();
const directBuyUrlV281429=p=>{if(!isDirectV281429(p))return'';const u=String(p.buyUrl||'').trim()||window.PN_DIRECT?.url()||'';return/^https:\/\//.test(u)?u:''};
const directStockV281429=p=>p?.availableStock==null||p.availableStock===''?99:Math.max(0,Math.floor(Number(p.availableStock)||0));
const cartQtyV281429=p=>isDirectV281429(p)?Math.max(1,Math.min(99,directStockV281429(p)||1,Math.floor(Number(S.cartItems?.[productId(p)]?.qty)||1))):1;
const cartLineTotalV281429=p=>unitV281446(p)*cartQtyV281429(p),cartLineDueV281429=(p,plan)=>plan==='full'||isDirectV281429(p)?cartLineTotalV281429(p):cartDeposit(cartLineTotalV281429(p));
const cartHasDirectV281429=()=>cartProducts().some(isDirectV281429);window.CART_HAS_DIRECT=cartHasDirectV281429;
const cartWayV281429=()=>document.querySelector('input[name="cartWay"]:checked')?.value||'';
function buyButtonsV281429(p,cls){const id=esc(productId(p)),u=directBuyUrlV281429(p),ship=u?`<a class="${cls} buy-ship" href="${esc(u)}" target="_blank" rel="noopener noreferrer">賣貨便下單</a>`:'';
  if(!isDirectV281429(p))return `<button class="${cls}" type="button" data-cart="${id}">加入購物車</button>`;
  if(directStockV281429(p)<1)return `<button class="${cls} disabled" type="button" disabled>已售完</button>`;
  if(!directOnV281429())return ship||(window.WANYE_ASK?WANYE_ASK.btn(p,cls).replace('LINE 問價','LINE 購買'):'');
  return `<button class="${cls}" type="button" data-cart="${id}">加入購物車</button>${ship}`}
function setCartQtyV281429(id,n){const p=shopProductByIdV281222(id);if(!p||!isDirectV281429(p))return;const max=Math.min(99,directStockV281429(p));if(n>max)toast('庫存只剩 '+max+' 件');S.cartItems[id]={...(S.cartItems[id]||p),qty:Math.max(1,Math.min(max||1,n))};saveCart();renderCart();if($('#cartPayAmount')){const e=$('#cartPaidTotal');if(e)delete e.dataset.touched;updateCartCheckoutTotal()}}
/* 開關是晚一點才讀到的：讀到後把畫面上的現貨按鈕換成對的 */
let directSeenV281429='';window.addEventListener('wanye:site',()=>{const k=[directOnV281429(),window.PN_DIRECT?.url()].join();if(k===directSeenV281429)return;directSeenV281429=k;document.querySelectorAll('.product-card[data-product-id] .product-card-actions').forEach(e=>{const p=shopProductByIdV281222(e.closest('.product-card').dataset.productId);if(p&&isDirectV281429(p)&&!isAskV281299(p)&&!isFrontendClosedV281029(p)&&String(p.category||'').toUpperCase()!=='GK')e.innerHTML=buyButtonsV281429(p,'card-cart-btn')});if($('#cartList'))renderCart()});
document.head.insertAdjacentHTML('beforeend','<style>body a.buy-ship.buy-ship.buy-ship{display:inline-flex!important;align-items:center;justify-content:center;text-decoration:none!important;background:#fff!important;border:2px solid #0a7a45!important;color:#0a6a3c!important;font-weight:800;font-size:16px!important}.product-card-actions:has(.buy-ship){display:grid!important;grid-template-columns:1fr!important;gap:8px}.cart-qty{display:inline-flex;align-items:center;gap:4px;margin-top:6px}.cart-qty button{width:44px;height:44px;border:1px solid #c4d0e6;border-radius:10px;background:#fff;color:#1d2b4f;font-size:20px;font-weight:800;cursor:pointer}.cart-qty button:disabled{opacity:.4}.cart-qty b{min-width:32px;text-align:center;font-size:16px!important}.cart-item-info .cart-tag{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:6px;background:#e4f5ea;color:#0a6a3c;font-size:13px;font-weight:800}.cart-item-info a.cart-ship{display:block;padding:8px 0;color:#0a6a3c;font-size:15px;font-weight:700;text-decoration:underline}</style>');
function cartProductEligible(p){return !!p&&!isAskV281299(p)&&!isFrontendClosedV281029(p)&&String(p.category||'').toUpperCase()!=='GK'&&(isDirectV281429(p)?directOnV281429()&&directStockV281429(p)>0:isNoDeadlineProductV281029(p)||/預購/.test(String(p.type||'')))}
function cartEligibility(items){items=Array.isArray(items)?items:cartProducts();const problems=[];if(!items.length)problems.push('購物車目前是空的');if(items.length>20)problems.push('一次最多只能結帳 20 個品項');items.forEach(p=>{if(isFrontendClosedV281029(p))problems.push('「'+(p.name||'商品')+'」已結單');else if(String(p?.category||'').toUpperCase()==='GK')problems.push('「'+(p.name||'商品')+'」為 GK，不能使用購物車結帳');else if(isDirectV281429(p)){if(directStockV281429(p)<1)problems.push('「'+(p.name||'商品')+'」已售完');else if(!directOnV281429())problems.push('「'+(p.name||'商品')+'」目前不能在官網結帳，請用賣貨便或洽詢官方 LINE')}else if(!isNoDeadlineProductV281029(p)&&!/預購/.test(String(p?.type||'')))problems.push('「'+(p.name||'商品')+'」不能使用購物車結帳')});return{ok:problems.length===0,problems}}
function cartDeposit(total){total=Math.max(0,Number(total||0));return Math.floor((Math.round(total*100)*7+500)/1000)}
function cartPlan(){return document.querySelector('input[name="cartPaymentPlan"]:checked')?.value==='full'?'full':'deposit'}
/* v28.14.46 取貨方式：到店自取免運費，超商取貨和宅配照後台設定（預設 60、120）。舊後台沒有回傳運費時，照原本的流程 */
const SHIP_V281446=()=>window.PN_DEAL&&PN_DEAL.ship()||null,shipWayV281446=()=>document.querySelector('input[name="cartShip"]:checked')?.value||'';
function shipFeeV281446(){const c=SHIP_V281446(),w=shipWayV281446();return !c||!w||w==='到店自取'?0:w==='宅配'?c.home:c.cvs}
function shipHtmlV281446(){const c=SHIP_V281446();if(!c)return'';const l=read0('wanye:ship')||{};return `<fieldset class="ck-box"><legend>取貨方式</legend><div class="ck-ways">${[['到店自取','免運費','頑夜 TOY 西門店，通知後來拿'],['超商取貨',money(c.cvs),'寄到你指定的門市'],['宅配',money(c.home),'寄到你家或公司']].map(x=>`<label><input type="radio" name="cartShip" value="${x[0]}"${(l.way||'到店自取')===x[0]?' checked':''}><span><b>${x[0]}</b><em>${x[1]}</em><small>${x[2]}</small></span></label>`).join('')}</div><label class="ck-to" hidden><span></span><input id="cartShipTo" maxlength="120" autocomplete="off" value="${esc(l.to||'')}"></label><p class="ck-tip" hidden>一張訂單收一次運費。預購和現貨一起買，會等商品到齊再一起寄。</p></fieldset>`}
const read0=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
function shipSyncV281446(){const w=shipWayV281446(),l=$('.ck-to');if(!l)return;l.hidden=w==='到店自取';l.firstElementChild.textContent=w==='宅配'?'收件地址 *':'取貨門市 *';const i=$('#cartShipTo');i.placeholder=w==='宅配'?'縣市、路名、門牌、樓層':'例如：7-11 西門門市';i.autocomplete=w==='宅配'?'street-address':'off';const t=$('.ck-tip');if(t)t.hidden=l.hidden;const o=read0('wanye:ship')||{};if(o.way&&o.way!==w&&i.dataset.w!==w){i.value=o['to'+w]||''}i.dataset.w=w;updateCartCheckoutTotal();try{localStorage.setItem('wanye:ship',JSON.stringify({...o,way:w,to:i.value,['to'+w]:i.value}))}catch(e){}}
document.addEventListener('change',e=>{if(e.target.name==='cartShip')shipSyncV281446()});document.addEventListener('input',e=>{if(e.target.id==='cartShipTo'){const w=shipWayV281446(),o=read0('wanye:ship')||{};try{localStorage.setItem('wanye:ship',JSON.stringify({...o,way:w,to:e.target.value,['to'+w]:e.target.value}))}catch(x){}}});
/* 給「先不付款」（cart-credit）用 */window.CART_SHIP=()=>{if(!SHIP_V281446()||!$('[name=cartShip]'))return null;const way=shipWayV281446(),to=($('#cartShipTo')?.value||'').trim();return{way,to:way==='到店自取'?'':to,fee:shipFeeV281446(),err:way==='超商取貨'&&to.length<2?'請填取貨的超商門市':way==='宅配'&&to.length<8?'請填完整的收件地址':''}};
function cartExpected(items,plan=cartPlan()){return Math.round((items.reduce((sum,p)=>sum+cartLineDueV281429(p,plan),0)+shipFeeV281446())*100)/100}
function memberAvailablePointsV281129(){const d=S.member?.data||{},p=d.profile||d.customer||d.member||{},st=d.pointStatus||{};return Math.max(0,Math.floor(Number(st.availablePoints??p.points??d.pointsBalance??d.points??0)||0))}
function cartPointsUseV281129(){const el=$('#cartPointsUse');if(!el)return 0;const gross=cartExpected(cartProducts(),cartPlan()),max=Math.max(0,Math.min(memberAvailablePointsV281129(),Math.floor(gross))),v=Math.max(0,Math.min(max,Math.floor(Number(el.value||0)||0)));if(Number(el.value||0)!==v)el.value=String(v);return v}
function cartNetExpectedV281129(items,plan=cartPlan()){return Math.max(0,Math.round((cartExpected(items,plan)-cartPointsUseV281129())*100)/100)}
async function refreshCartMemberPointsV281129(){if(!S.memberToken)return;try{const r=await rpcWrite('getPublicV281129MemberPoints',[S.memberToken,S.deviceId]);const pts=Math.max(0,Math.floor(Number(r?.points||0)));if(S.member?.data){S.member.data.profile=S.member.data.profile||{};S.member.data.profile.points=pts;S.member.data.pointStatus=Object.assign({},S.member.data.pointStatus||{},{availablePoints:pts});try{localStorage.setItem('wanye:memberCache',JSON.stringify(S.member))}catch(e){}}const a=$('#cartPointsAvailable');if(a)a.textContent=pts.toLocaleString();const input=$('#cartPointsUse');if(input)input.max=String(Math.min(pts,Math.floor(cartExpected(cartProducts(),cartPlan()))));updateCartCheckoutTotal()}catch(e){const note=$('#cartPointsStatus');if(note&&/不支援的公開 API/.test(String(e?.message||e)))note.textContent='點數折抵後端尚未更新，暫時無法使用點數。'}}
function memberContactProfile(){const local=readJson('wanye:memberContact',{})||{},d=S.member?.data||{},c=d.profile||d.customer||d.member||{};return{name:c.name||local.name||'',phone:local.phone||c.phone||'',lineId:local.lineId||c.lineId||localStorage.getItem('wanye:rememberLineId')||''}}
function saveMemberContact(p){const old=readJson('wanye:memberContact',{})||{},next=Object.assign({},old,p||{});try{localStorage.setItem('wanye:memberContact',JSON.stringify(next))}catch(e){}return next}
function cartProfile(){const saved=readJson('wanye:shopCheckoutProfile',{})||{};if(!S.memberToken)return saved;const m=memberContactProfile();return{name:m.name||saved.name||'',phone:m.phone||saved.phone||'',lineId:m.lineId||saved.lineId||''}}
function saveCartProfile(p){try{localStorage.setItem('wanye:shopCheckoutProfile',JSON.stringify(p||{}))}catch(e){}}
function renderCart(){const el=$('#cartList');if(!el)return;const items=cartProducts(),elig=cartEligibility(items);el.innerHTML=items.length?items.map(p=>`<div class="cart-item ${cartProductEligible(p)?'':'cart-item-invalid'}"><button class="cart-thumb cart-open" type="button" data-product-open="${esc(productId(p))}">${imageMarkup(p,220)}</button><div class="cart-item-info"><b>${esc(p.name)}</b><small>${priceV281299(p)}${isDirectV281429(p)?'<i class="cart-tag" style="font-style:normal">現貨</i>':''}</small>${cartProductEligible(p)?'':`<em>${isFrontendClosedV281029(p)?'已結單':String(p.category||'').toUpperCase()==='GK'?'GK 不適用購物車':isDirectV281429(p)&&directStockV281429(p)<1?'已售完':'不能在官網結帳'}</em>`}${isDirectV281429(p)&&cartProductEligible(p)?`<span class="cart-qty" role="group" aria-label="數量"><button type="button" data-cart-qty="-1" data-id="${esc(productId(p))}" aria-label="減少"${cartQtyV281429(p)<2?' disabled':''}>−</button><b>${cartQtyV281429(p)}</b><button type="button" data-cart-qty="1" data-id="${esc(productId(p))}" aria-label="增加">＋</button></span>`:''}${directBuyUrlV281429(p)?`<a class="cart-ship" href="${esc(directBuyUrlV281429(p))}" target="_blank" rel="noopener noreferrer">這件改用賣貨便下單</a>`:''}</div><button class="cart-remove" data-cart-remove="${esc(productId(p))}">×</button></div>`).join(''):'<div class="empty-box">購物車目前是空的</div>';$('#cartTotal').textContent=money(items.reduce((a,p)=>a+cartLineTotalV281429(p),0));const b=$('[data-cart-checkout]');if(b){b.disabled=!elig.ok;b.textContent=elig.ok?'確認結帳':'目前無法結帳'}const box=$('#cartCheckout');if(box&&!items.length)box.innerHTML=''}
let dealSeenV281446='';window.addEventListener('wanye:deals',()=>{const k=JSON.stringify(PN_DEAL.sig());if(k===dealSeenV281446)return;dealSeenV281446=k;document.querySelectorAll('.product-card[data-product-id] .price').forEach(e=>{const p=shopProductByIdV281222(e.closest('.product-card').dataset.productId);if(p&&isDirectV281429(p)){const h=priceV281299(p);if(e.innerHTML!==h)e.innerHTML=h}});if($('#cartList')){renderCart();if($('#cartPayAmount'))openCartCheckout()}});
document.head.insertAdjacentHTML('beforeend',`<style>
.dl-p del{color:#6a7690;font-size:.72em;font-weight:500;text-decoration-thickness:1.5px}.dl-p b{color:#c8242f}.dl-p i{display:inline-block;padding:2px 8px 3px;border-radius:7px;background:#c8242f;color:#fff;font:700 13px/1.35 "Noto Sans TC",sans-serif;font-style:normal;vertical-align:.18em;white-space:nowrap}
.pn:not(#_#_#_) .cart-checkout-shell{padding:14px!important}.pn:not(#_#_#_) .cart-checkout-head{display:flex!important;align-items:center;justify-content:space-between;gap:12px}.pn:not(#_#_#_) .cart-checkout-head b{font-size:19px!important;color:#1d2b4f!important}.pn:not(#_#_#_) .cart-checkout-head button{min-height:44px;padding:0 14px;font-size:15px!important}
.pn:not(#_#_#_) .ck-box{min-width:0;margin:12px 0;padding:0;border:0}.pn:not(#_#_#_) .ck-box legend{padding:0;margin-bottom:8px;color:#1d2b4f;font-size:16px;font-weight:800}.ck-ways{display:grid;gap:8px}.pn:not(#_#_#_) .ck-ways label{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;align-items:start;margin:0;padding:11px 12px;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 2px #b4c4e4;cursor:pointer}.pn:not(#_#_#_) .ck-ways label:has(:checked){background:#fff8dc;box-shadow:inset 0 0 0 3px #1d2b4f}.pn:not(#_#_#_) .ck-ways input{width:20px!important;height:20px!important;min-height:0!important;margin:2px 0 0!important;accent-color:#1d2b4f}.pn:not(#_#_#_) .ck-ways label>span{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;color:#1d2b4f}.pn:not(#_#_#_) .ck-ways b{font-size:16px!important}.pn:not(#_#_#_) .ck-ways em{font-size:16px;font-style:normal;font-weight:800}.pn:not(#_#_#_) .ck-ways small{grid-column:1/-1;color:#46557f!important;font-size:14px!important;line-height:1.45}
.pn:not(#_#_#_) .ck-to{display:grid;gap:5px;margin:10px 0 0;color:#1d2b4f;font-size:15px;font-weight:700}.pn:not(#_#_#_) .ck-to[hidden]{display:none}.pn:not(#_#_#_) .ck-to input{box-sizing:border-box;width:100%;min-height:48px;padding:0 12px;border:2px solid #b4c4e4;border-radius:10px;background:#fff;color:#1d2b4f;font:500 16px/1.4 "Noto Sans TC",sans-serif}.pn:not(#_#_#_) .ck-tip{margin:8px 0 0;color:#46557f;font-size:14px;line-height:1.5}
.pn:not(#_#_#_) .cart-points-box{display:grid!important;gap:10px;margin:12px 0!important;padding:12px 14px!important;border-radius:12px!important;box-shadow:inset 0 0 0 2px #b4c4e4!important}.pn:not(#_#_#_) .cart-points-head{display:flex!important;align-items:baseline;justify-content:space-between;gap:12px;color:#1d2b4f;font-size:15px!important}.pn:not(#_#_#_) .cart-points-head>b{font-size:16px!important}.pn:not(#_#_#_) .cart-points-row{display:grid!important;grid-template-columns:96px minmax(0,1fr) auto;gap:10px;align-items:center;color:#46557f;font-size:14px!important}.pn:not(#_#_#_) .cart-points-row input{box-sizing:border-box;width:100%!important;min-height:46px;padding:0 10px!important;border:2px solid #b4c4e4!important;border-radius:10px!important;background:#fff;color:#1d2b4f;font:700 17px/1 "Noto Sans TC",sans-serif!important;text-align:center}.pn:not(#_#_#_) .cart-points-row button{min-height:46px;padding:0 14px;border:2px solid #1d2b4f;border-radius:10px;background:#ffd04a;color:#1d2b4f;font:700 15px/1.2 "Noto Sans TC",sans-serif;white-space:nowrap;cursor:pointer}.pn:not(#_#_#_) .cart-points-status{display:none;color:#46557f;font-size:14px;line-height:1.5}.pn:not(#_#_#_) .cart-points-box.zero .cart-points-row{display:none!important}.pn:not(#_#_#_) .cart-points-box.zero .cart-points-status{display:block}
.pn:not(#_#_#_) .cart-pay-breakdown>div[hidden]{display:none!important}.pn:not(#_#_#_) .cart-pay-breakdown>div{color:#1d2b4f}.pn:not(#_#_#_) .cart-pay-summary{display:flex!important;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px!important;border-radius:12px!important}.pn:not(#_#_#_) .cart-pay-summary #cartPayLabel{color:#4a2f00!important;font-size:16px!important;font-weight:800}.pn:not(#_#_#_) .cart-checkout-note{padding:0!important;margin:10px 0!important;border:0!important;background:none!important;color:#46557f!important;font-size:14px!important;line-height:1.55}
.pn:not(#_#_#_) .cart-checkout-form{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px}.pn:not(#_#_#_) .cart-checkout-form label{grid-column:auto!important;min-width:0}.pn:not(#_#_#_) .cart-checkout-form label>span{color:#1d2b4f!important;font-size:15px!important}.pn:not(#_#_#_) .cart-checkout-form :is(input,textarea){min-height:48px;color:#1d2b4f!important}
</style>`);
function openCart(){addGlobalUi();renderCart();document.body.classList.add('cart-open');$('.backdrop').classList.remove('hidden');$('.cart-drawer').classList.remove('hidden')}
function openCartCheckout(){const items=cartProducts(),elig=cartEligibility(items),box=$('#cartCheckout');if(!box)return;if(!elig.ok){box.innerHTML=`<div class="cart-checkout-error"><b>請先處理以下商品</b><span>${elig.problems.map(esc).join('<br>')}</span></div>`;toast('購物車內有不能結帳的商品');return}const p=cartProfile(),total=cartExpected(items,'deposit'),points=memberAvailablePointsV281129(),maxPoints=Math.min(points,Math.floor(total));box.innerHTML=`<div class="cart-checkout-shell"><div class="cart-checkout-head"><b>確認結帳資料</b><button type="button" data-cart-checkout-close>收起</button></div>${SHIP_V281446()?shipHtmlV281446():items.some(isDirectV281429)?`<div class="cart-plan cart-way" role="radiogroup" aria-label="現貨怎麼拿"><label><input type="radio" name="cartWay" value="到店自取" checked><span><b>現貨到店自取</b><small>免運費，店家通知後來拿</small></span></label><label><input type="radio" name="cartWay" value="賣貨便"><span><b>現貨寄賣貨便</b><small>先付商品錢，店家用 LINE 傳連結，運費在賣貨便付</small></span></label></div>`:''}<div class="cart-plan"${items.every(isDirectV281429)?' hidden style="display:none"':''}><label><input type="radio" name="cartPaymentPlan" value="deposit" checked><span><b>支付訂金</b><small>${items.some(isDirectV281429)?'預購先付 70%，現貨付全額':'本次先付 70%，尾款後續支付'}</small></span></label><label><input type="radio" name="cartPaymentPlan" value="full"><span><b>一次付清</b><small>本次直接支付商品全額</small></span></label></div><div class="cart-plan cart-pay-how" id="cartPayHow" hidden><label><input type="radio" name="cartPayHow" value="line"><span><b>LINE Pay</b><small>線上付款，馬上完成</small></span></label><label><input type="radio" name="cartPayHow" value="bank" checked><span><b>匯款</b><small>匯款後填後五碼</small></span></label></div>${S.memberToken?`<div class="cart-points-box"><div class="cart-points-head"><b>會員點數折抵</b><span>可用 <strong id="cartPointsAvailable">${points.toLocaleString()}</strong> 點</span></div><div class="cart-points-row"><input id="cartPointsUse" type="number" min="0" max="${maxPoints}" step="1" inputmode="numeric" value="0" aria-label="使用點數"><span>點，1 點折 1 元</span><button type="button" data-cart-points-max>全部折抵</button></div><div id="cartPointsStatus" class="cart-points-status">消費滿 NT$1,000 得 1 點，下次就能折抵。</div></div>`:`<div class="cart-points-login"><b>會員可用點數折抵</b><span>登入會員後即可使用，1 點折 NT$1。</span><a href="./member.html">登入會員 →</a></div>`}<div class="cart-pay-breakdown"><div><span id="cartGrossLabel">商品訂金</span><b id="cartGrossPayAmount">${money(total)}</b></div><div id="cartShipLine" hidden><span>運費</span><b id="cartShipFee"></b></div><div id="cartPointLine" hidden><span>點數折抵</span><b id="cartPointDiscount">- NT$ 0</b></div></div><div class="cart-pay-summary"><span id="cartPayLabel">這次應付</span><strong id="cartPayAmount">${money(total)}</strong></div><div class="cart-checkout-note" id="cartPayNote">請照上面的金額匯款，再填帳號後五碼送出訂單。</div><div class="cart-checkout-form"><label><span>姓名 *</span><input id="cartCustomerName" maxlength="40" value="${esc(p.name||'')}" autocomplete="name"></label><label><span>手機 *</span><input id="cartCustomerPhone" inputmode="tel" maxlength="20" value="${esc(p.phone||'')}" autocomplete="tel"></label><label><span>LINE ID *</span><input id="cartCustomerLine" maxlength="80" value="${esc(p.lineId||'')}"></label><label><span>匯款帳號後五碼 *</span><input id="cartBankLast5" inputmode="numeric" maxlength="5" autocomplete="off"></label><label class="full"><span>實際匯款總額 *</span><input id="cartPaidTotal" type="number" min="0" step="1" inputmode="numeric" value="${Math.round(total)}"></label><label class="full"><span>備註</span><textarea id="cartOrderNote" maxlength="250" placeholder="整筆購物車備註（選填）"></textarea></label></div><div id="cartCheckoutMsg" class="cart-checkout-msg"></div><button class="cart-submit-order" type="button" data-cart-submit>我已匯款，確認送出訂單</button></div>`;box.scrollIntoView({behavior:'smooth',block:'nearest'});if(SHIP_V281446())shipSyncV281446();updateCartCheckoutTotal();cartHowV281299(true);if(S.memberToken)refreshCartMemberPointsV281129()}
/* v28.12.99 LINE Pay：後台開啟才會出現。選 LINE Pay 時不用填後五碼和匯款金額 */
const cartLineV281299=()=>!!(window.LPAY&&LPAY.on())&&document.querySelector('input[name="cartPayHow"]:checked')?.value==='line',cartCoinV281431=()=>document.querySelector('input[name="cartPayHow"]:checked')?.value==='coin';
function cartHowV281299(first){
  const box=$('#cartPayHow');if(!box)return;const lineOn=!!(window.LPAY&&LPAY.on());if(window.PN_WALLET)PN_WALLET.cart();const on=lineOn||!!box.querySelector('[value=coin]');{const r=box.querySelector('[value=line]');if(r)r.closest('label').hidden=!lineOn}
  if(lineOn&&(first||box.hidden)){const r=box.querySelector('[value=line]');if(r&&!($('#cartBankLast5')?.value))r.checked=true}
  box.hidden=!on;const line=cartLineV281299(),coin=cartCoinV281431(),btn=$('[data-cart-submit]'),note=$('#cartPayNote');
  ['cartBankLast5','cartPaidTotal'].forEach(id=>{const l=document.getElementById(id)?.closest('label');if(l)l.hidden=line||coin});
  if(note)note.textContent=coin?'按下後直接扣頑夜幣，訂單馬上成立並標記已付款。幣不夠會先帶你去儲值。':line?'按下後會前往 LINE Pay。付款完成後，自動回到這裡並成立訂單。':'請照上面的金額匯款，再填帳號後五碼送出訂單。';
  if(btn&&!CART_CHECKOUT_SUBMITTING_V281214){btn.classList.toggle('is-line',line);btn.textContent=coin?'用頑夜幣付 '+($('#cartPayAmount')?.textContent||'').replace('NT$','').trim()+' 幣':line?'用 LINE Pay 付 '+($('#cartPayAmount')?.textContent||''):'我已匯款，確認送出訂單'}
}
window.CART_HOW=cartHowV281299;window.addEventListener('wanye:site',()=>cartHowV281299());window.addEventListener('wanye:coin',()=>cartHowV281299());
/* v28.14.29 其他頁按購物車或加現貨，都到商城這裡結帳：只有一套結帳，LINE Pay 每一頁都能用 */
if(document.body.dataset.page==='shop')window.addEventListener('DOMContentLoaded',()=>{const q=new URLSearchParams(location.search),add=q.get('add'),cart=q.get('cart'),one=q.get('p');if(!add&&!cart&&!one)return;history.replaceState(null,'',location.pathname+location.hash);let n=0;const go=()=>{if(one){const x=shopProductByIdV281222(one);if(x)return openProduct(one);if(n++<60)return setTimeout(go,150);return toast('這件商品已經下架')}const ready=add?shopProductByIdV281222(add):S.shopIndex||!S.cart.length;if(!ready&&n++<60)return setTimeout(go,150);if(add){if(ready){if(!S.cart.includes(add))toggleCart(add)}else toast('這件商品已經下架')}openCart();if(cart==='pay')openCartCheckout()};setTimeout(go,200)});
document.addEventListener('change',e=>{if(e.target.name==='cartPayHow')cartHowV281299()});
function updateCartCheckoutTotal(){const items=cartProducts(),plan=cartPlan(),gross=cartExpected(items,plan),points=cartPointsUseV281129(),total=Math.max(0,Math.round((gross-points)*100)/100),amount=$('#cartPayAmount'),grossEl=$('#cartGrossPayAmount'),disc=$('#cartPointDiscount'),label=$('#cartPayLabel'),paid=$('#cartPaidTotal'),input=$('#cartPointsUse');if(input)input.max=String(Math.min(memberAvailablePointsV281129(),Math.floor(gross)));const ship=shipFeeV281446(),all=plan==='full'||items.every(isDirectV281429);if(grossEl)grossEl.textContent=money(gross-ship);{const g=$('#cartGrossLabel');if(g)g.textContent=all?'商品金額':items.some(isDirectV281429)?'現貨全額＋預購訂金':'商品訂金（70%）';const l=$('#cartShipLine');if(l){l.hidden=!SHIP_V281446();$('#cartShipFee').textContent=ship?money(ship):'免運費'}const q=$('#cartPointLine');if(q)q.hidden=!points;const b=$('.cart-points-box');if(b)b.classList.toggle('zero',memberAvailablePointsV281129()<1)}if(disc)disc.textContent='- '+money(points);if(amount)amount.textContent=money(total);if(label)label.textContent=plan==='full'||items.every(isDirectV281429)?'這次應付':'這次應付';if(paid&&!paid.dataset.touched)paid.value=Math.round(total);cartHowV281299()}
const CART_PENDING_KEY_V281214='wanye:cartCheckoutPendingV281214';
let CART_CHECKOUT_SUBMITTING_V281214=false;
function cartCheckoutHashV281214(text){
  text=String(text||'');let h=2166136261;
  for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}
  return (h>>>0).toString(36);
}
function cartCheckoutFingerprintV281214(payload){
  const sig={
    items:(payload.items||[]).map(x=>[String(x.productId||''),Number(x.qty||1),String(x.variantName||''),Number(x.paidAmount||0)]),
    paymentPlan:String(payload.paymentPlan||''),name:String(payload.name||'').trim(),
    phone:String(payload.phone||'').replace(/\D/g,''),lineId:String(payload.lineId||'').trim().toLowerCase(),
    bankLast5:String(payload.bankLast5||''),totalPaid:Number(payload.totalPaid||0),
    pointsToUse:Number(payload.pointsToUse||0),note:String(payload.note||'').trim(),...(payload.deliveryMethod?{way:payload.deliveryMethod+(payload.shipTo||'')}:{})
  };
  return cartCheckoutHashV281214(JSON.stringify(sig));
}
function cartStableRequestIdV281214(payload){
  const fingerprint=cartCheckoutFingerprintV281214(payload),now=Date.now();
  let old=null;try{old=JSON.parse(localStorage.getItem(CART_PENDING_KEY_V281214)||'null')}catch(e){}
  if(old&&old.fingerprint===fingerprint&&old.cartRequestId&&now-Number(old.createdAt||0)<30*60*1000){
    return String(old.cartRequestId);
  }
  const id='CART-'+now+'-'+fingerprint.slice(0,10);
  try{localStorage.setItem(CART_PENDING_KEY_V281214,JSON.stringify({fingerprint,cartRequestId:id,createdAt:now}))}catch(e){}
  return id;
}
function clearCartPendingV281214(cartRequestId){
  try{
    const old=JSON.parse(localStorage.getItem(CART_PENDING_KEY_V281214)||'null');
    if(!cartRequestId||!old||String(old.cartRequestId||'')===String(cartRequestId))localStorage.removeItem(CART_PENDING_KEY_V281214);
  }catch(e){try{localStorage.removeItem(CART_PENDING_KEY_V281214)}catch(_){}}
}
async function submitCartCheckout(){
  const items=cartProducts(),elig=cartEligibility(items),msg=$('#cartCheckoutMsg'),btn=$('[data-cart-submit]');
  const fail=t=>{if(msg){msg.className='cart-checkout-msg error';msg.textContent=t}toast(t)};
  if(CART_CHECKOUT_SUBMITTING_V281214)return fail('訂單正在處理中，請勿重複點擊。');
  if(!elig.ok){if(msg){msg.className='cart-checkout-msg error';msg.textContent=elig.problems.join('；')}return}
  const plan=cartPlan(),name=$('#cartCustomerName')?.value.trim()||'',phone=$('#cartCustomerPhone')?.value.trim()||'',lineId=$('#cartCustomerLine')?.value.trim()||'',bankLast5=($('#cartBankLast5')?.value||'').replace(/\D/g,''),note=$('#cartOrderNote')?.value.trim()||'',grossExpected=cartExpected(items,plan),pointsToUse=cartPointsUseV281129(),expected=Math.max(0,Math.round((grossExpected-pointsToUse)*100)/100),totalPaid=Number($('#cartPaidTotal')?.value||0);
  if(!name)return fail('請填寫姓名');
  if(!/^09\d{8}$/.test(phone.replace(/[\s-]/g,'')))return fail('請填寫正確的手機號碼');
  if(!lineId)return fail('請填寫 LINE ID');
  const ship=window.CART_SHIP(),way=cartWayV281429(),hasDirect=items.some(isDirectV281429);if(ship&&ship.err){$('#cartShipTo')?.focus();return fail(ship.err)}if(!ship&&hasDirect&&!way)return fail('請選擇現貨怎麼拿');
  const useLine=cartLineV281299(),useCoin=cartCoinV281431(),online=useLine||useCoin;let leaving=false;
  if(useCoin&&expected<1)return fail('折抵後不用付款，請改選「匯款」送出。');
  if(useCoin&&expected!==Math.round(expected))return fail('這筆金額有小數，不能用頑夜幣付款。');
  if(useCoin&&PN_WALLET.coin()<expected)return PN_WALLET.open(expected,'shop.html?cart=pay');
  if(useLine&&expected<1)return fail('折抵後不用付款，請改選「匯款」送出。');
  if(!online&&!/^\d{5}$/.test(bankLast5))return fail('請填寫匯款帳號後五碼');
  if(!online&&Math.abs(totalPaid-expected)>.009)return fail('實際匯款總額需等於 '+money(expected));
  if(pointsToUse>0&&!S.memberToken)return fail('請先登入會員後才能使用點數折抵');
  const payload={name,phone:phone.replace(/[\s-]/g,''),lineId,bankLast5,note,paymentPlan:plan,totalPaid:online?expected:totalPaid,pointsToUse,items:items.map(p=>({productId:productId(p),qty:cartQtyV281429(p),variantName:'',paidAmount:cartLineDueV281429(p,plan)}))};
  if(ship)Object.assign(payload,{ship46:1,deliveryMethod:ship.way,shipTo:ship.to,shipFee:ship.fee});else if(hasDirect)payload.deliveryMethod=way;
  if(useLine)payload.bankLast5='LINE';if(useCoin)payload.bankLast5='COIN';
  payload.cartRequestId=cartStableRequestIdV281214(payload);
  let cid=payload.cartRequestId;
  saveCartProfile({name,phone:payload.phone,lineId});
  CART_CHECKOUT_SUBMITTING_V281214=true;
  if(btn){btn.disabled=true;btn.textContent='訂單處理中，請勿重複點擊…'}
  if(msg){msg.className='cart-checkout-msg';msg.textContent='正在建立訂單…\n若網路較慢請保持此頁，系統會自動防止重複下單。'}
  try{
    let r,pay=null,payErr='';
    if(useLine){
      const send=()=>rpcWrite('linePayV281299',[{action:'cart',cart:payload},S.memberToken||'',S.deviceId||''],90000);let x;
      try{x=await send()}catch(e){
        if(!/已經取消，請關掉/.test(String(e?.message||e)))throw e;   // 上一次的付款取消了：換新編號重來
        clearCartPendingV281214();payload.cartRequestId=cartStableRequestIdV281214(payload);cid=payload.cartRequestId;x=await send();
      }
      r=x.order||{};pay=x.pay||null;payErr=x.error||'';
      if(pay)try{localStorage.setItem('wanye:payCart',JSON.stringify({id:String(pay.id).replace(/-\d+$/,''),cart:S.cart,items:S.cartItems||{}}))}catch(e){}
    }else if(useCoin){
      const x=await rpcWrite('linePayV281299',[{action:'coincart',cart:payload},S.memberToken||'',S.deviceId||''],90000);r=x.order||{successCount:items.length,failureCount:0};if(x.paid){PN_WALLET.set(x.coin);r.message='付款完成，用了 '+Number(x.amount).toLocaleString()+' 頑夜幣'}
    }else try{
      r=await rpcWrite(pointsToUse>0?'submitShopCartWithPointsV281129':'submitShopCartSafeV281214',pointsToUse>0?[payload,S.memberToken,S.deviceId]:[payload],35000);
    }catch(apiErr){
      if(pointsToUse===0&&/不支援的公開 API/.test(String(apiErr?.message||apiErr))){
        r=await rpcWrite('submitShopCartV27136',[payload],35000);
      }else throw apiErr;
    }
    r=r||{};
    if(pointsToUse>0&&r?.remainingPoints!=null&&S.member?.data){
      S.member.data.profile=S.member.data.profile||{};
      S.member.data.profile.points=Math.max(0,Math.floor(Number(r.remainingPoints)||0));
      S.member.data.pointStatus=Object.assign({},S.member.data.pointStatus||{},{availablePoints:S.member.data.profile.points});
      try{localStorage.setItem('wanye:memberCache',JSON.stringify(S.member))}catch(e){}
    }
    const successIdx={};(r.successes||[]).forEach(x=>successIdx[Number(x.index)]=true);
    if(Number(r.successCount||0)>0){
      S.cart=S.cart.filter((_,i)=>!successIdx[i]);
      Object.keys(successIdx).forEach(i=>{const p=items[Number(i)];if(p&&S.cartItems)delete S.cartItems[productId(p)]});
      saveCart();
    }
    if(useLine&&pay&&!Number(r.failureCount||0)){
      leaving=true;clearCartPendingV281214(cid);S.cart=[];S.cartItems={};saveCart();
      if(msg){msg.className='cart-checkout-msg';msg.textContent='訂單已建立，正在前往 LINE Pay…'}
      if(!LPAY.go(pay,'./shop.html'))location.href='./pay.html?x=1&o='+encodeURIComponent(pay.id);
      return;
    }
    if(useLine&&pay){   // 有商品沒成立：先讓客人看清楚，再決定要不要付成立的部分
      if(msg){msg.className='cart-checkout-msg error';msg.textContent='部分商品沒有成立：\n'+(r.failures||[]).map(x=>'・'+(x.error||'送出失敗')).join('\n')+'\n已成立的 '+r.successCount+' 件，應付 '+money(pay.amount)+'。'}
      const f=$('#cartCheckout');if(f)f.insertAdjacentHTML('beforeend','<a class="cart-submit-order is-line" style="display:grid;place-items:center;text-decoration:none" href="./pay.html?x=1&o='+encodeURIComponent(pay.id)+'">付已成立的 '+money(pay.amount)+'</a>');
      const b0=$('[data-cart-submit]');if(b0)b0.hidden=true;return;
    }
    if(Number(r.failureCount||0)>0){
      if(msg){msg.className='cart-checkout-msg error';msg.textContent=(r.message||'部分商品送出失敗')+'\n'+(r.failures||[]).map(x=>'・'+(x.error||'送出失敗')).join('\n')}
      renderCart();
    }else{
      clearCartPendingV281214(cid);
      S.cart=[];S.cartItems={};saveCart();
      if(msg){msg.className='cart-checkout-msg success';msg.textContent=(r.replayed?'訂單已確認存在，未重複建立。':(r.message||'訂單已送出'))+'\n購物車編號：'+esc(r.cartId||cid)+(Number(r.pointsUsed||0)>0?'\n已使用 '+Number(r.pointsUsed).toLocaleString()+' 點，折抵 '+money(r.pointDiscount||r.pointsUsed):'')}
      toast(r.replayed?'已確認原訂單，沒有重複下單':(Number(r.pointsUsed||0)>0?'訂單已送出，點數折抵完成':'訂單已送出'));
      renderCart();
      // v28.12.17: this used to wipe the whole checkout panel 1.8s later, taking the order
      // number with it before the customer could write it down. Keep it on screen instead.
      const box=$('#cartCheckout');
      if(box){
        const oid=esc(r.cartId||cid);
        box.innerHTML='<div class="cart-checkout-done" style="padding:16px;border-radius:14px;background:#f1f7f2;border:1px solid #cfe6d4">'
          +'<div style="font-size:15px;font-weight:800;color:#1c6b3a">'+(r.replayed?'已確認原訂單，沒有重複建立':'訂單已送出')+'</div>'
          +'<div style="margin-top:10px;font-size:13px;color:#2f4a38;line-height:1.8">購物車編號<br><strong style="font-size:16px;letter-spacing:.02em;word-break:break-all">'+oid+'</strong></div>'
          +(Number(r.pointsUsed||0)>0?'<div style="margin-top:8px;font-size:12.5px;color:#2f4a38">已使用 '+Number(r.pointsUsed).toLocaleString()+' 點，折抵 '+money(r.pointDiscount||r.pointsUsed)+'</div>':'')
          +'<div style="margin-top:10px;font-size:12.5px;color:#4a6b55;line-height:1.7">請截圖保存此編號，核對匯款時會用到。</div>'
          +'<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">'
          +'<button class="btn soft" type="button" data-copy-order="'+oid+'">複製編號</button>'
          +'<a class="btn soft" href="./member.html">查看我的訂單</a></div></div>';
      }
    }
  }catch(e){
    if(msg){msg.className='cart-checkout-msg error';msg.textContent=(e.message||'送出失敗')+'\n本次購物車編號已保留；重新按送出會沿用同一編號，不會建立第二筆訂單。'}
    toast(e.message||'送出失敗');
  }finally{
    CART_CHECKOUT_SUBMITTING_V281214=false;
    if(btn&&document.body.contains(btn)&&!leaving){btn.disabled=false;btn.textContent=useLine?'再試一次 LINE Pay':'重新確認送出（防重複）'}
  }
}
function toggleFav(id){id=String(id);S.favorites.has(id)?S.favorites.delete(id):S.favorites.add(id);saveFav();$$(`[data-fav="${CSS.escape(id)}"]`).forEach(b=>{const on=S.favorites.has(id);b.classList.toggle('on',on);b.textContent=b.classList.contains('modal-fav-btn')?(on?'♥ 已收藏':'♡ 收藏商品'):(on?'♥':'♡')});if(S.memberToken)rpcWrite('savePublicV28MemberPreference',[S.memberToken,S.deviceId,{type:'favorite',targetId:id,targetName:(S.products.find(p=>productId(p)===id)||{}).name||id,enabled:S.favorites.has(id)}]).catch(()=>{})}
function addRecent(id){id=String(id);S.recent=[id,...S.recent.filter(x=>String(x)!==id)].slice(0,30);S.viewStats[id]=Number(S.viewStats[id]||0)+1;localStorage.setItem('wanye:viewStats',JSON.stringify(S.viewStats));saveRecent()}
function galleryUrls(p){let a=[];if(Array.isArray(p?.galleryUrls))a=p.galleryUrls.slice();else if(typeof p?.galleryUrls==='string'){try{const j=JSON.parse(p.galleryUrls);if(Array.isArray(j))a=j}catch(e){}}const main=rawImg(p);if(main&&!a.includes(main))a.unshift(main);return [...new Set(a.filter(Boolean))]}
function shopModalLinksV281223(p){if(!window.WLS_FACETS)return'';const f=shopFacetV281223(p),l=f.works.map(w=>['work',w]).concat(f.maker?[['maker',f.maker]]:[],f.kind&&f.kind!=='其他品項'?[['kind',f.kind]]:[]);return l.length?`<div class="product-modal-links"><span>看更多</span>${l.map(x=>`<button type="button" data-g="${x[0]}" data-v="${esc(x[1])}">${esc(x[1])}</button>`).join('')}</div>`:''}
function shopProductByIdV281222(id){id=String(id);return S.products.find(x=>productId(x)===id)||(S.shopIndex&&S.shopIndex.all.find(x=>productId(x)===id))||(S.cartItems||{})[id]}
function openProduct(id){id=String(id);const p=shopProductByIdV281222(id);if(!p)return toast('商品資料尚未載入');const cardImg=document.querySelector(`.product-card[data-product-id="${CSS.escape(id)}"] .product-media img`),ready=cardImg&&!cardImg.hidden&&cardImg.complete&&(cardImg.currentSrc||cardImg.src)||'',ph=ready?` style="background:url('${esc(ready)}') center/contain no-repeat"`:'';addRecent(id);const closed=isFrontendClosedV281029(p),modal=$('#productModal'),gs=galleryUrls(p),first=gs[0]||rawImg(p);modal.innerHTML=`<div class="product-modal-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="product-modal-gallery"><div class="product-modal-main">${first?`<img src="${esc(thumbUrl(first,1000))}" alt="${esc(p.name)}" fetchpriority="high" decoding="async"${ph} onload="this.style.background=''">`:'<div class="media-placeholder"><span class="media-placeholder-mark">PN</span><small>PLAY NIGHT TOY</small></div>'}</div><div class="product-thumbs">${gs.map((u,i)=>`<button type="button" class="${i===0?'on':''}" data-gallery-src="${esc(thumbUrl(u,1600))}"><img src="${esc(thumbUrl(u,180))}" alt=""></button>`).join('')}</div></div><div class="product-modal-info"><span class="product-modal-type">${esc([getIp(p),p.category,p.type].filter(Boolean).join(' · '))}</span><h2>${esc(p.name||'未命名商品')}</h2>${productCloseMarkup(p)}${productReleaseMarkupV28121418(p,true)}<div class="product-modal-price">${priceV281299(p)}</div>${shopModalLinksV281223(p)}<div class="product-modal-actions">${closed?'<button class="modal-cart-btn disabled" disabled>已結單</button>':isAskV281299(p)?WANYE_ASK.btn(p,'modal-cart-btn'):buyButtonsV281429(p,'modal-cart-btn')}<button class="modal-fav-btn ${S.favorites.has(id)?'on':''}" type="button" data-fav="${esc(id)}">${S.favorites.has(id)?'♥ 已收藏':'♡ 收藏商品'}</button></div></div></div>`;modal.classList.remove('hidden');$('.backdrop').classList.remove('hidden');document.body.classList.add('modal-open')}
function setModalImage(src,btn){const im=$('.product-modal-main img');if(im)im.src=src;$$('[data-gallery-src]').forEach(x=>x.classList.remove('on'));btn?.classList.add('on')}
function findDraw(id){return S.onlineDraws.find(x=>String(x.id||x.settingId)===String(id))||null}
function drawPrizeHtml(p){return `<div class="online-prize ${p.lastPrize?'last':''}"><div class="online-prize-img">${imageMarkup(p,260)}</div><div><b>${esc(p.grade||'賞')}</b><span>${esc(p.name||'')}</span><small>剩餘 ${Number(p.remainingQty||0)} / ${Number(p.originalQty||0)}</small></div></div>`}
function drawTicketHtml(x){const board=Array.isArray(x.board)?x.board:[];if(!board.length)return'';return `<div class="online-ticket-wrap"><div class="online-modal-subhead"><b>選擇籤號</b><span id="ticketPickCount">已選 0</span></div><div class="online-ticket-grid">${board.map(t=>{const unavailable=t.status!=='未開';return `<button type="button" class="online-ticket ${unavailable?'used':''}" data-ticket="${Number(t.number)}" ${unavailable?'disabled':''}>${Number(t.number)}</button>`}).join('')}</div></div>`}
function openDraw(id){const x=findDraw(id);if(!x)return toast('抽賞資料尚未載入');const modal=$('#productModal'),opts=Array.isArray(x.drawOptions)&&x.drawOptions.length?x.drawOptions:[1],count=Number(opts[0]||1);S.drawSelection={id:String(x.id||x.settingId),count,nums:[]};const remembered=localStorage.getItem('wanye:rememberLineId')||'';modal.innerHTML=`<div class="online-modal-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="online-modal-head"><div class="online-modal-cover">${imageMarkup(x,900,'',true)}</div><div class="online-modal-summary"><div class="draw-kicker">PLAY NIGHT ONLINE KUJI</div><h2>${esc(x.name||'店內線上抽')}</h2><div class="online-modal-price">${money(x.price)} <small>/ 抽</small></div><div class="online-modal-stats"><span><b>${Number(x.remaining||0)}</b> 剩餘</span><span><b>${Number(x.totalDraws||0)}</b> 總抽數</span><span><b>${Number(x.prizes?.filter(p=>p.major&&!p.lastPrize).reduce((a,p)=>a+Number(p.remainingQty||0),0)||0)}</b> 大賞剩餘</span></div>${x.description?`<p>${esc(x.description)}</p>`:''}${x.pauseReason?`<div class="online-notice">${esc(x.pauseReason)}</div>`:''}</div></div><div class="online-modal-prizes"><div class="online-modal-subhead"><b>目前獎項</b><span>即時賞況送單時會再次確認</span></div><div class="online-prize-grid">${(x.prizes||[]).map(drawPrizeHtml).join('')||'<div class="empty-box">獎項資料讀取中</div>'}</div></div>${x.canOrder?`<div class="online-order-box"><div class="online-modal-subhead"><b>直接在這裡抽</b><span>不用跳回舊版頁面</span></div><div class="online-order-top"><label>抽數<select id="drawCountSelect">${opts.map(n=>`<option value="${n}">${n} 抽</option>`).join('')}</select></label><div class="online-order-total">合計 <strong id="drawOrderTotal">${money(Number(x.price||0)*count)}</strong></div></div>${drawTicketHtml(x)}<div class="online-order-fields"><input id="drawName" placeholder="姓名"><input id="drawPhone" inputmode="tel" placeholder="手機號碼"><input id="drawLineId" value="${esc(remembered)}" placeholder="LINE ID"><input id="drawNote" placeholder="備註（可不填）"></div><button class="online-submit-btn" type="button" data-online-submit>送出 ${count} 抽</button><div id="onlineOrderResult"></div></div>`:`<div class="online-order-box blocked"><b>目前暫停接單</b><span>${esc(x.hardBlockReason||x.pauseReason||'請稍後再試')}</span></div>`}</div>`;modal.classList.remove('hidden');$('.backdrop').classList.remove('hidden');document.body.classList.add('modal-open')}
function updateDrawCount(v){const x=findDraw(S.drawSelection?.id);if(!x)return;S.drawSelection.count=Math.max(1,Number(v||1));S.drawSelection.nums=[];$$('.online-ticket.selected').forEach(b=>b.classList.remove('selected'));$('#ticketPickCount')&&($('#ticketPickCount').textContent='已選 0');$('#drawOrderTotal')&&($('#drawOrderTotal').textContent=money(Number(x.price||0)*S.drawSelection.count));const b=$('[data-online-submit]');if(b)b.textContent='送出 '+S.drawSelection.count+' 抽'}
function toggleTicket(n,btn){if(!S.drawSelection)return;const max=Number(S.drawSelection.count||1),i=S.drawSelection.nums.indexOf(n);if(i>=0){S.drawSelection.nums.splice(i,1);btn.classList.remove('selected')}else{if(S.drawSelection.nums.length>=max)return toast('最多選 '+max+' 個籤號');S.drawSelection.nums.push(n);btn.classList.add('selected')}$('#ticketPickCount')&&($('#ticketPickCount').textContent='已選 '+S.drawSelection.nums.length+' / '+max)}
async function submitOnlineOrder(){const x=findDraw(S.drawSelection?.id);if(!x)return;const payload={settingId:String(x.id||x.settingId),drawCount:Number(S.drawSelection.count||0),selectedNumbers:(S.drawSelection.nums||[]).slice(),name:$('#drawName')?.value.trim()||'',phone:$('#drawPhone')?.value.trim()||'',lineId:$('#drawLineId')?.value.trim()||'',note:$('#drawNote')?.value.trim()||''};if(payload.selectedNumbers.length!==payload.drawCount)return toast('請先選滿 '+payload.drawCount+' 個籤號');if(!payload.name||!payload.phone||!payload.lineId)return toast('請填寫姓名、手機號碼、LINE ID');const b=$('[data-online-submit]');b.disabled=true;b.textContent='送出中…';try{const r=await rpcWrite('submitOnlineKujiRequestV27180',[payload]);const box=$('#onlineOrderResult');if(box)box.innerHTML=`<div class="online-order-success"><b>抽賞申請已送出</b><span>訂單編號 ${esc(r.orderId||'')}</span><span>查詢碼 ${esc(r.token||'')}</span><strong>${money(r.total||0)}</strong><small>後台確認後即可依流程付款與代抽。</small></div>`;toast('抽賞申請已送出')}catch(e){toast(e.message||'送出失敗');b.disabled=false;b.textContent='重新送出'} }

function toggleCart(id){id=String(id);const p=shopProductByIdV281222(id);if(p&&isAskV281299(p))return window.open(WANYE_ASK.url(p),'_blank','noopener');if(isFrontendClosedV281029(p))return toast('此商品已結單');if(p&&String(p.category||'').toUpperCase()==='GK')return toast('GK 商品不使用購物車結帳');if(p&&isDirectV281429(p)){if(directStockV281429(p)<1)return toast('這件已經售完');if(!directOnV281429())return toast('這件請用賣貨便下單，或洽詢官方 LINE')}else if(p&&!isNoDeadlineProductV281029(p)&&!/預購/.test(String(p.type||'')))return toast('這件不能加入購物車');if(S.cart.includes(id)){openCart();return toast('商品已在購物車')}if(S.cart.length>=20){openCart();return toast('一次最多加入 20 個品項')}S.cart.push(id);if(p){S.cartItems[id]={id:id,productId:id,name:p.name,price:p.price,imageUrl:p.imageUrl,galleryUrls:p.galleryUrls||[],category:p.category,type:p.type,isClosed:p.isClosed,closeDate:p.closeDate,estimatedRelease:p.estimatedRelease||'',ip:p.ip,tags:p.tags,...(isDirectV281429(p)?{buyUrl:p.buyUrl||'',availableStock:p.availableStock??null,qty:1}:{})}}saveCart();toast('已加入購物車')}
function bindGlobal(){addGlobalUi();document.addEventListener('click',e=>{const cp=e.target.closest('[data-copy-order]');if(cp){e.preventDefault();const v=cp.dataset.copyOrder||'';const ok=()=>{cp.textContent='已複製';setTimeout(()=>{cp.textContent='複製編號'},1600)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(ok).catch(()=>toast(v))}else{try{const ta=document.createElement('textarea');ta.value=v;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();ok()}catch(_){toast(v)}}return}const f=e.target.closest('[data-fav]');if(f){e.preventDefault();return toggleFav(f.dataset.fav)}const c=e.target.closest('[data-cart]');if(c){e.preventDefault();e.stopPropagation();return toggleCart(c.dataset.cart)}const po=e.target.closest('[data-product-open]');if(po){e.preventDefault();return openProduct(po.dataset.productOpen)}const g=e.target.closest('[data-gallery-src]');if(g){e.preventDefault();return setModalImage(g.dataset.gallerySrc,g)}const iz=e.target.closest('[data-image-zoom]');if(iz){e.preventDefault();return openImageLightbox(iz.dataset.imageZoom,iz.dataset.imageTitle||'活動圖片')}const as=e.target.closest('[data-activity-signup]');if(as){e.preventDefault();return openActivitySignup(as.dataset.activitySignup)}if(e.target.closest('[data-activity-submit]')){e.preventDefault();return submitActivitySignup()}const dr=e.target.closest('[data-draw-open]');if(dr){e.preventDefault();return openDraw(dr.dataset.drawOpen)}const tk=e.target.closest('[data-ticket]');if(tk){e.preventDefault();return toggleTicket(Number(tk.dataset.ticket),tk)}if(e.target.closest('[data-online-submit]')){e.preventDefault();return submitOnlineOrder()}if(e.target.closest('[data-open-wish]')){e.preventDefault();return openWish()}if(e.target.closest('[data-wish-submit]')){e.preventDefault();return submitWish()}if(e.target.closest('[data-cart-checkout]')){e.preventDefault();return openCartCheckout()}if(e.target.closest('[data-cart-checkout-close]')){e.preventDefault();const box=$('#cartCheckout');if(box)box.innerHTML='';return}if(e.target.closest('[data-cart-submit]')){e.preventDefault();return submitCartCheckout()}const qb=e.target.closest('[data-cart-qty]');if(qb){e.preventDefault();const p=shopProductByIdV281222(qb.dataset.id);if(p)setCartQtyV281429(qb.dataset.id,cartQtyV281429(p)+Number(qb.dataset.cartQty));return}const r=e.target.closest('[data-cart-remove]');if(r){const id=String(r.dataset.cartRemove);S.cart=S.cart.filter(x=>String(x)!==id);if(S.cartItems)delete S.cartItems[id];saveCart();renderCart();return}if(e.target.closest('[data-close-ui]'))closeUi();if(e.target.closest('[data-open-search]'))openSearch();if(e.target.closest('[data-open-cart]'))openCart();if(e.target.closest('[data-replay-kuji]')){e.preventDefault();closeDailyKuji();setTimeout(()=>showDailyKujiIfNeeded(true),40)}});$('#globalSearchGo')?.addEventListener('click',()=>{const q=$('#globalSearchInput').value.trim();if(q)location.href='./shop.html?q='+encodeURIComponent(q)});$('#globalSearchInput')?.addEventListener('keydown',e=>{if(e.key==='Enter')$('#globalSearchGo')?.click()});syncCounts();document.addEventListener('change',e=>{if(e.target.matches('#drawCountSelect'))updateDrawCount(e.target.value);if(e.target.matches('#activityQty,#activityPaymentMethod'))updateActivitySignupTotal();if(e.target.matches('input[name="cartPaymentPlan"]')){const paid=$('#cartPaidTotal');if(paid)delete paid.dataset.touched;updateCartCheckoutTotal()}});document.addEventListener('input',e=>{if(e.target.matches('#cartPaidTotal'))e.target.dataset.touched='1';if(e.target.matches('#cartPointsUse')){const paid=$('#cartPaidTotal');if(paid)delete paid.dataset.touched;updateCartCheckoutTotal()}});document.addEventListener('click',e=>{const b=e.target.closest('[data-cart-points-max]');if(b){e.preventDefault();const input=$('#cartPointsUse');if(input){input.value=String(Math.min(memberAvailablePointsV281129(),Math.floor(cartExpected(cartProducts(),cartPlan()))));const paid=$('#cartPaidTotal');if(paid)delete paid.dataset.touched;updateCartCheckoutTotal()}}})}
// v28.12.17: cards used to request 620px-wide thumbnails on every device. A card is about
// 175 CSS px wide on a phone, so that was roughly four times the pixels actually shown and
// images are the bulk of the page weight. Ask for what the device can actually display.
let CARD_IMG_W_V281217=0;
function cardImgWidthV281217(){
  if(CARD_IMG_W_V281217)return CARD_IMG_W_V281217;
  const vw=Math.max(280,window.innerWidth||390);
  const cols=vw>=1100?5:(vw>=860?4:(vw>=620?3:2));
  const cardW=vw/cols;
  const dpr=Math.min(Math.max(window.devicePixelRatio||1,1),2);
  CARD_IMG_W_V281217=Math.max(240,Math.min(620,Math.round(cardW*dpr/20)*20));
  return CARD_IMG_W_V281217;
}
function productCard(p){const id=productId(p),fav=S.favorites.has(id),closed=isFrontendClosedV281029(p),pill=closed?'已結單':isDirectV281429(p)?'現貨':(p.isNew?'新品預購':(p.type||p.category||'商品'));return `<article class="product-card ${closed?'is-closed':''}" data-product-id="${esc(id)}"><button class="fav-btn ${fav?'on':''}" data-fav="${esc(id)}" aria-label="收藏">${fav?'♥':'♡'}</button><button class="product-open" type="button" data-product-open="${esc(id)}"><div class="product-media">${imageMarkup(p,cardImgWidthV281217())}<span class="pill ${closed?'closed':(p.isNew?'pink':'')}">${esc(pill)}</span></div><div class="product-body"><div class="product-name">${esc(p.name||'未命名商品')}</div><div class="product-meta">${esc([getIp(p),p.category,p.type].filter(Boolean).join(' · '))}</div>${productCloseMarkup(p)}${productReleaseMarkupV28121418(p)}<div class="price">${priceV281299(p)}</div></div></button><div class="product-card-actions">${closed?'<span class="closed-note">已截止</span>':isAskV281299(p)?WANYE_ASK.btn(p,'card-cart-btn'):buyButtonsV281429(p,'card-cart-btn')}</div></article>`}
function drawCard(x){const remain=Number(x.remaining??x.remainingCount??x.left??x.totalRemaining??0),total=Number(x.totalDraws??x.total??x.totalCount??x.initialCount??remain??0),major=x.majorRemaining??x.topPrizeRemaining??x.major??x.aRemaining??'',pct=total?Math.max(0,Math.min(100,(total-remain)/total*100)):0,status=x.hardBlocked?'暫停':(x.canOrder?(x.needsConfirm?'可送單':'開放中'):(x.status||'暫停'));return `<article class="draw-card" data-draw-id="${esc(x.id||x.settingId||'')}"><div class="draw-card-media">${imageMarkup(x,520)}<span class="draw-status ${x.hardBlocked||x.closed?'closed':''}">${esc(x.closed?'已結束':status)}</span></div><div class="draw-card-body"><div class="draw-kicker">ONLINE KUJI</div><h3>${esc(x.name||x.title||'店內線上抽')}</h3>${x.price?`<div class="draw-price">${money(x.price)} <small>/ 抽</small></div>`:''}<div class="draw-metrics"><div><small>剩餘</small><strong>${remain||'—'}</strong><span>抽</span></div><div><small>總抽數</small><strong>${total||'—'}</strong><span>抽</span></div><div><small>可選抽數</small><strong>${Array.isArray(x.drawOptions)&&x.drawOptions.length?esc(x.drawOptions.join('/')):'—'}</strong><span>抽</span></div></div><div class="draw-progress"><i style="width:${pct}%"></i></div><button class="draw-cta" type="button" data-draw-open="${esc(x.id||x.settingId||'')}">查看獎項與抽賞 →</button></div></article>`}
function activityCard(x,i=0){const id=String(x.id||x.activityId||''),title=x.name||x.title||'頑夜活動',desc=x.description||x.note||'',when=x.startAt||x.startTime||x.eventAt||x.date||'',where=x.location||x.venue||'頑夜 TOY',kind=x.type||x.category||(/抽獎/.test(title)?'抽獎活動':'門市活動'),limit=Math.max(0,Number(x.signupLimit||0)),count=Math.max(0,Number(x.signupCount??x.registeredCount??0)),remaining=x.remainingSlots!=null?Math.max(0,Number(x.remainingSlots)):Math.max(0,limit-count),fee=Math.max(0,Number(x.signupFee??x.fee??0)),canSignup=!!x.signupEnabled&&!x.closed&&(!limit||remaining>0),pct=limit?Math.min(100,count/limit*100):0,img=rawImg(x),href=String(x.url||x.link||'').trim(),hasExternal=/^(https?:\/\/|\.\/|\/)/i.test(href),externalText=String(x.buttonText||'查看詳情').trim()||'查看詳情',externalAttrs=/^https?:\/\//i.test(href)?' target="_blank" rel="noopener noreferrer"':'';return `<article class="activity-card ${i===0?'featured':''}" data-activity-id="${esc(id)}"><button class="activity-media activity-media-btn" type="button" ${img?`data-image-zoom="${esc(img)}" data-image-title="${esc(title)}"`:''}>${imageMarkup(x,i===0?760:620,'',i===0)}<span class="activity-status ${x.closed?'closed':''}">${x.closed?'已結束':(canSignup?'報名中':'開放中')}</span></button><div class="activity-body"><div class="activity-kicker">${esc(kind)}</div><h3>${esc(title)}</h3>${desc?`<p>${esc(desc)}</p>`:''}<div class="activity-info">${when?`<span>${esc(dateTimeText(when))}</span>`:''}<span>${esc(where)}</span>${fee?`<span>報名費 ${money(fee)}</span>`:''}</div>${x.signupEnabled?`<div class="activity-signup-stat"><div><span>目前報名</span><strong>${count}${limit?' / '+limit:''}</strong></div>${limit?`<div><span>剩餘名額</span><strong>${remaining}</strong></div>`:''}</div>${limit?`<div class="activity-signup-progress"><i style="width:${pct}%"></i></div>`:''}`:''}<div class="activity-actions">${canSignup?`<button class="activity-signup-btn" type="button" data-activity-signup="${esc(id)}">我要報名</button>`:(x.signupEnabled?`<button class="activity-signup-btn disabled" type="button" disabled>${x.closed?'活動已結束':'名額已滿'}</button>`:'')}${hasExternal?`<a class="activity-external-btn" href="${esc(href)}"${externalAttrs}>${esc(externalText)} <span>→</span></a>`:''}</div></div></article>`}
function japanProxyIdV281039(x){return String(x?.id||x?.settingId||'')}
function japanProxyPriceV281039(x){return Number(x?.price??x?.priceTwd??0)}
function japanProxyLimitV281039(x){return Math.max(1,Number(x?.limit??x?.maxDraws??20)||20)}
function japanProxyReservedV281039(x){return Math.max(0,Number(x?.reserved??x?.reservedCount??0)||0)}
function japanProxyRemainingV281039(x){const max=japanProxyLimitV281039(x),reserved=japanProxyReservedV281039(x);return x?.remaining!=null?Math.max(0,Number(x.remaining)||0):Math.max(0,max-reserved)}
function japanProxyClosedV281039(x){const remain=japanProxyRemainingV281039(x),s=String(x?.reservationStatus||x?.status||'');return !!x?.reservationClosed||!!x?.full||remain<=0||/截止|關閉|已滿|下架|結束/.test(s)}
function japanProxyCanReserveV281039(x){if(!x)return false;if(japanProxyClosedV281039(x))return false;if(x.reservationOpen===false)return false;return true}
function proxyCard(x){const id=japanProxyIdV281039(x),max=japanProxyLimitV281039(x),reserved=japanProxyReservedV281039(x),remaining=japanProxyRemainingV281039(x),price=japanProxyPriceV281039(x),pct=Math.max(0,Math.min(100,max?reserved/max*100:0)),closed=japanProxyClosedV281039(x),status=String(x.reservationStatus||x.status||(closed?'預約截止':'查看預約')),time=x.displayTime||x.expectedDrawAt||'';return `<article class="proxy-card" data-japan-proxy-id="${esc(id)}"><div class="proxy-media">${imageMarkup(x,560)}<span class="proxy-badge">JAPAN OFFICIAL</span></div><div class="proxy-body"><div class="proxy-top"><span class="activity-status ${closed?'closed':''}">${esc(status)}</span><span class="proxy-date">台灣 ${esc(time?dateTimeText(time):'時間待公布')}</span></div><h3>${esc(x.name||x.title||'日本官方線上代抽')}</h3><div class="proxy-stats"><span><b>${reserved}</b> / ${max} 抽已預約 · 剩 ${remaining} 抽</span>${price?`<strong>${money(price)} / 抽</strong>`:''}</div><div class="draw-progress"><i style="width:${pct}%"></i></div><button class="activity-cta japan-proxy-reserve-btn" type="button" onclick="WANYE.openJapanProxyReservation('${esc(id)}')">${closed?'查看預約狀態':'查看／預約'} →</button></div></article>`}
function findJapanProxyV281039(id){return (S.japanDraws||[]).find(x=>japanProxyIdV281039(x)===String(id))||null}
async function refreshJapanProxyLiveV281039(targetId){try{const live=await rpcRead('getPublicJapanOnlineProxyListV27276',[]),items=genericItems(live,['items','japan','list']);if(Array.isArray(items)){S.japanDraws=items;renderOnline({regular:S.onlineDraws,japan:items});return targetId?findJapanProxyV281039(targetId):items}}catch(e){console.warn('[japan proxy] live refresh failed',e)}return targetId?findJapanProxyV281039(targetId):(S.japanDraws||[])}
function japanProxyEstimatedV281039(x,count){return Math.round(japanProxyPriceV281039(x)*Math.max(1,Number(count||1))+Math.max(0,Number(x?.firstDrawFeeTwd||0)))}
function updateJapanProxyEstimateV281039(){const x=findJapanProxyV281039(S.japanProxySelection?.id);if(!x)return;const n=Math.max(1,Number($('#japanProxyDrawCount')?.value||1)),e=$('#japanProxyEstimated');if(e)e.textContent=money(japanProxyEstimatedV281039(x,n))}
async function openJapanProxyReservation(id){id=String(id||'');let x=findJapanProxyV281039(id);const modal=$('#productModal');if(!modal)return;modal.innerHTML=`<div class="japan-proxy-modal japan-proxy-loading"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="japan-proxy-loading-inner"><span class="shop-fresh-spinner"></span><strong>正在確認最新預約狀態</strong><small>日本官方線上代抽</small></div></div>`;modal.classList.remove('hidden');$('.backdrop')?.classList.remove('hidden');document.body.classList.add('modal-open');x=await refreshJapanProxyLiveV281039(id)||x;if(!x){modal.innerHTML=`<div class="japan-proxy-modal"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="form-error">目前找不到這套日本代抽資料，請稍後重新整理。</div></div>`;return}S.japanProxySelection={id};const max=japanProxyLimitV281039(x),remain=japanProxyRemainingV281039(x),price=japanProxyPriceV281039(x),fee=Math.max(0,Number(x.firstDrawFeeTwd||0)),grades=(Array.isArray(x.allowedGrades)&&x.allowedGrades.length?x.allowedGrades:['A','B','C','D','E','F','G']).map(g=>String(g).replace(/賞/g,'').toUpperCase()),can=japanProxyCanReserveV281039(x),remembered=localStorage.getItem('wanye:rememberLineId')||'',contact=readJson('wanye:memberContact',{})||{},status=String(x.reservationStatus||x.status||(can?'預約開放':'目前未開放')),time=x.displayTime||x.expectedDrawAt||'';const options=Array.from({length:Math.min(20,Math.max(0,remain))},(_,i)=>i+1).map(n=>`<option value="${n}">${n} 抽</option>`).join('');modal.innerHTML=`<div class="japan-proxy-modal"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="japan-proxy-modal-head"><span>JAPAN OFFICIAL PROXY</span><h2>${esc(x.name||'日本官方線上代抽預約')}</h2><p>${time?'台灣預計開抽 '+esc(dateTimeText(time))+' · ':''}${esc(status)}</p></div><div class="japan-proxy-summary"><div><small>單抽</small><strong>${money(price)}</strong></div><div><small>剩餘名額</small><strong>${remain} / ${max} 抽</strong></div><div><small>首抽日本手續費</small><strong>${fee?money(fee):'—'}</strong></div></div>${can?`<div class="japan-proxy-form"><div class="activity-form-grid"><label>姓名 *<input id="japanProxyName" autocomplete="name" value="${esc(contact.name||'')}"></label><label>手機號碼 *<input id="japanProxyPhone" inputmode="tel" autocomplete="tel" value="${esc(contact.phone||'')}"></label><label>LINE ID *<input id="japanProxyLineId" autocomplete="username" value="${esc(remembered||contact.lineId||'')}"></label><label>預約抽數 *<select id="japanProxyDrawCount" onchange="WANYE.updateJapanProxyEstimate()">${options}</select></label></div><div class="japan-proxy-grade-title"><b>什麼賞還在就抽 *</b><small>至少選 1 個條件，可複選</small></div><div class="japan-proxy-grades">${grades.map(g=>`<label><input type="checkbox" name="japanProxyGrade" value="${esc(g)}"><span>${esc(g)}賞</span></label>`).join('')}</div><label class="activity-note-field">備註<input id="japanProxyNote" placeholder="可不填"></label><div class="japan-proxy-notice">預約階段不付款；實際抽賞前由頑夜確認。日本到台灣運費另計。</div><div class="activity-submit-row"><div>預估金額 <strong id="japanProxyEstimated">${money(japanProxyEstimatedV281039(x,1))}</strong></div><button class="activity-signup-submit" type="button" onclick="WANYE.submitJapanProxyReservation()" data-japan-proxy-submit>送出預約</button></div><div id="japanProxyResult"></div></div>`:`<div class="japan-proxy-unavailable"><strong>${esc(status)}</strong><p>${x.reservationCloseDisplay?'預約截止：'+esc(x.reservationCloseDisplay):'目前不在可預約時間內。'}</p><small>預約開放與截止時間依日本官方上架時間自動判斷。</small></div>`}</div>`;updateJapanProxyEstimateV281039()}
async function submitJapanProxyReservation(){const x=findJapanProxyV281039(S.japanProxySelection?.id);if(!x)return toast('日本代抽資料尚未載入');const name=$('#japanProxyName')?.value.trim()||'',phone=$('#japanProxyPhone')?.value.trim()||'',lineId=$('#japanProxyLineId')?.value.trim()||'',drawCount=Math.max(1,Number($('#japanProxyDrawCount')?.value||1)),note=$('#japanProxyNote')?.value.trim()||'',grades=$$('input[name="japanProxyGrade"]:checked').map(e=>e.value);if(!name||!phone||!lineId)return toast('請填寫姓名、手機號碼、LINE ID');if(!/^0?9\d{8}$/.test(phone.replace(/\D/g,''))&&!/^\d{8,15}$/.test(phone.replace(/\D/g,'')))return toast('請填寫正確手機號碼');if(!grades.length)return toast('請至少勾選一個賞別條件');const b=$('[data-japan-proxy-submit]');if(b){b.disabled=true;b.textContent='預約送出中…'}try{const r=await rpcWrite('submitJapanOnlineProxyReservationV27276',[{settingId:japanProxyIdV281039(x),name,phone,lineId,drawCount,grades,note}]);localStorage.setItem('wanye:rememberLineId',lineId);try{localStorage.setItem('wanye:memberContact',JSON.stringify(Object.assign({},readJson('wanye:memberContact',{})||{},{name,phone,lineId})))}catch(_){}x.reserved=Number(r?.reserved??(japanProxyReservedV281039(x)+drawCount));x.remaining=Number(r?.remaining??Math.max(0,japanProxyRemainingV281039(x)-drawCount));x.full=!!r?.full;const box=$('#japanProxyResult');if(box)box.innerHTML=`<div class="japan-proxy-success"><b>預約完成</b><span>查詢碼：<strong>${esc(r?.token||'')}</strong></span><span>預約 ${Number(r?.drawCount||drawCount)} 抽 · ${esc((r?.grades||grades).map(g=>g+'賞').join('、'))}</span><span>預估金額 ${money(r?.estimatedTotal||japanProxyEstimatedV281039(x,drawCount))}</span><small>請保留查詢碼；也可使用手機號碼查詢預約。</small></div>`;if(b)b.remove();renderOnline({regular:S.onlineDraws,japan:S.japanDraws});toast('日本代抽預約完成')}catch(e){if(b){b.disabled=false;b.textContent='重新送出預約'}const box=$('#japanProxyResult');if(box)box.innerHTML=`<div class="form-error">${esc(e?.message||'預約失敗')}</div>`}}
function findActivity(id){return S.activities.find(x=>String(x.id||x.activityId)===String(id))||null}
function openImageLightbox(src,title='圖片'){if(!src)return;const modal=$('#productModal');modal.innerHTML=`<div class="image-lightbox-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><img src="${esc(thumbUrl(src,1200))}" alt="${esc(title)}"><div class="image-lightbox-title">${esc(title)}</div></div>`;modal.classList.remove('hidden');$('.backdrop').classList.remove('hidden');document.body.classList.add('modal-open')}
function activityPayMode(x){const fee=Math.max(0,Number(x?.signupFee??x?.fee??0)),m=String(x?.paymentMode||'').toLowerCase();if(!fee)return'free';return['transfer','onsite','either'].includes(m)?m:'onsite'}
function openActivitySignup(id){const x=findActivity(id);if(!x)return toast('活動資料尚未載入');const limit=Math.max(0,Number(x.signupLimit||0)),count=Math.max(0,Number(x.signupCount??x.registeredCount??0)),remaining=x.remainingSlots!=null?Math.max(0,Number(x.remainingSlots)):Math.max(0,limit-count),fee=Math.max(0,Number(x.signupFee??x.fee??0)),mode=activityPayMode(x);if(limit&&remaining<=0)return toast('活動名額已滿');S.activitySelection={id:String(x.id||x.activityId),mode};const remembered=localStorage.getItem('wanye:rememberLineId')||'',modal=$('#productModal');modal.innerHTML=`<div class="activity-signup-modal"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="activity-signup-head"><small>PLAY NIGHT EVENT</small><h2>${esc(x.name||x.title||'活動報名')}</h2><div class="activity-signup-meta">${limit?`剩餘 ${remaining} / ${limit} 名`:'不限名額'}${fee?' · '+money(fee)+' / 人':' · 免費'}</div></div><div class="activity-form-grid"><label>姓名<input id="activityName" autocomplete="name"></label><label>手機號碼<input id="activityPhone" inputmode="tel" autocomplete="tel"></label><label>LINE ID<input id="activityLineId" value="${esc(remembered)}" autocomplete="username"></label><label>參加人數<input id="activityQty" type="number" min="1" max="${limit?Math.max(1,remaining):20}" value="1"></label></div>${mode==='either'?`<label class="activity-payment-choice">付款方式<select id="activityPaymentMethod"><option value="onsite">現場付款</option><option value="transfer">轉帳付款</option></select></label>`:''}<div id="activityTransferFields" class="activity-form-grid ${mode==='transfer'?'':'hidden'}"><label>匯款後五碼<input id="activityBankLast5" inputmode="numeric" maxlength="5"></label><label>匯款金額<input id="activityPaidAmount" inputmode="numeric"></label></div>${mode==='onsite'?'<div class="activity-onsite-note">本活動採現場付款，送出報名後保留名額。</div>':''}<label class="activity-note-field">備註<input id="activityNote" placeholder="可不填"></label><div class="activity-submit-row"><div>應付金額 <strong id="activityExpectedAmount">${money(fee)}</strong></div><button class="activity-signup-submit" type="button" data-activity-submit>送出報名</button></div><div id="activitySignupResult"></div></div>`;modal.classList.remove('hidden');$('.backdrop').classList.remove('hidden');document.body.classList.add('modal-open');updateActivitySignupTotal()}
function updateActivitySignupTotal(){const x=findActivity(S.activitySelection?.id);if(!x)return;const qty=Math.max(1,Number($('#activityQty')?.value||1)),fee=Math.max(0,Number(x.signupFee??x.fee??0)),configured=activityPayMode(x),selected=configured==='either'?($('#activityPaymentMethod')?.value||'onsite'):configured,transfer=selected==='transfer'&&fee>0;$('#activityExpectedAmount')&&($('#activityExpectedAmount').textContent=money(qty*fee));$('#activityTransferFields')?.classList.toggle('hidden',!transfer)}
async function submitActivitySignup(){const x=findActivity(S.activitySelection?.id);if(!x)return;const qty=Math.max(1,Number($('#activityQty')?.value||1)),name=$('#activityName')?.value.trim()||'',phone=$('#activityPhone')?.value.trim()||'',lineId=$('#activityLineId')?.value.trim()||'',note=$('#activityNote')?.value.trim()||'',configured=activityPayMode(x),paymentMethod=configured==='either'?($('#activityPaymentMethod')?.value||'onsite'):configured,fee=Math.max(0,Number(x.signupFee??x.fee??0)),bankLast5=$('#activityBankLast5')?.value.trim()||'',paidAmount=Number($('#activityPaidAmount')?.value||0);if(!name||!phone||!lineId)return toast('請填寫姓名、手機號碼、LINE ID');if(paymentMethod==='transfer'&&fee>0&&(!/^\d{5}$/.test(bankLast5)||paidAmount<=0))return toast('請填寫匯款後五碼與匯款金額');const b=$('[data-activity-submit]');b.disabled=true;b.textContent='報名中…';const requestId='EVENT-'+Date.now()+'-'+Math.random().toString(36).slice(2,9);try{await rpcWrite('submitKujiActivitySignupV2544',[String(x.id||x.activityId),{name,phone,lineId,qty,note,requestId,paymentMethod,bankLast5:paymentMethod==='transfer'?bankLast5:'',paidAmount:paymentMethod==='transfer'?paidAmount:0}]);localStorage.setItem('wanye:rememberLineId',lineId);x.signupCount=Math.max(0,Number(x.signupCount??x.registeredCount??0))+qty;x.registeredCount=x.signupCount;if(Number(x.signupLimit||0))x.remainingSlots=Math.max(0,Number(x.signupLimit)-x.signupCount);closeUi();renderActivities({items:S.activities});toast('活動報名成功')}catch(e){b.disabled=false;b.textContent='重新送出';const box=$('#activitySignupResult');if(box)box.innerHTML=`<div class="form-error">${esc(e.message||'報名失敗')}</div>`}}
function renderHeroProducts(products){const e=$('#heroCollage');if(!e)return;const list=(products.length?products:mocks).slice(0,3);e.innerHTML=list.map((p,i)=>`<div class="hero-figure">${imageMarkup(p,420,'',i===0)}</div>`).join('')}
function renderHomeShopProducts(){const idx=S.shopIndex;if(!idx||!idx.all?.length)return[];const products=localProductSort(idx.all,'new').slice(0,Math.max(PAGE_SIZE,16));S.products=products;$('#homeProducts')&&($('#homeProducts').innerHTML=products.slice(0,5).map(productCard).join('')||'<div class="empty-box">目前沒有商品</div>');$('#homePicks')&&($('#homePicks').innerHTML=products.slice(0,3).map((p,i)=>`<button class="pick-card pick-open" type="button" data-product-open="${esc(productId(p))}"><div class="thumb">${imageMarkup(p,300)}</div><div><span class="pill ${i===1?'pink':'yellow'}" style="position:static;display:inline-block">${['收藏推薦','人氣熱銷','療癒新品'][i]}</span><b>${esc(p.name)}</b><strong>${priceV281299(p)}</strong></div></button>`).join(''));$('#homeNew')&&($('#homeNew').textContent=Number(idx.counts?.new??products.filter(p=>p.isNew).length).toLocaleString());return products}
function renderHome(d){const liveProducts=normalizeProducts(d);let products=[];if(S.homeShopAuthoritative&&S.products.length){products=localProductSort(S.products,'new')}else if(liveProducts.length){products=localProductSort(liveProducts,'new');S.products=products;$('#homeProducts')&&($('#homeProducts').innerHTML=products.slice(0,5).map(productCard).join('')||'<div class="empty-box">目前沒有商品</div>');$('#homePicks')&&($('#homePicks').innerHTML=products.slice(0,3).map((p,i)=>`<button class="pick-card pick-open" type="button" data-product-open="${esc(productId(p))}"><div class="thumb">${imageMarkup(p,300)}</div><div><span class="pill ${i===1?'pink':'yellow'}" style="position:static;display:inline-block">${['收藏推薦','人氣熱銷','療癒新品'][i]}</span><b>${esc(p.name)}</b><strong>${priceV281299(p)}</strong></div></button>`).join(''))}else if(S.shopIndex?.all?.length)products=renderHomeShopProducts();else{products=PREVIEW?mocks:[];S.products=products;$('#homeProducts')&&($('#homeProducts').innerHTML=products.slice(0,5).map(productCard).join('')||'<div class="empty-box">目前沒有商品</div>')}const c=d?.counts?.shop||{};$('#homeNew')&&($('#homeNew').textContent=Number((S.homeShopAuthoritative?S.counts?.new:c.new)??S.shopIndex?.counts?.new??products.filter(p=>p.isNew).length).toLocaleString());$('#homeClosing')&&($('#homeClosing').textContent=Number((S.homeShopAuthoritative?S.counts?.closing:c.closing)??S.shopIndex?.counts?.closing??products.filter(isClosing).length).toLocaleString());const kuji=S.onlineDraws.length?S.onlineDraws:(Array.isArray(d?.online)?d.online:[]);$('#homeKuji')&&($('#homeKuji').textContent=kuji.length);$('#homeJapan')&&($('#homeJapan').textContent=d?.counts?.japan??(d?.japanProxy||[]).length);$('#homeKujiGrid')&&($('#homeKujiGrid').innerHTML=kuji.slice(0,3).map(drawCard).join('')||'<div class="empty-box">目前沒有抽賞</div>');const ev=Array.isArray(d?.events)?mergeActivityLiveItemsV281015(d.events):genericItems(d,['activities','events','raffles']);if(ev.length){S.activities=ev;$('#homeEvents')&&($('#homeEvents').innerHTML=ev.slice(0,3).map(activityCard).join(''))}const set=d?.settings||{};applyHomeBannerSettings(set);if(set.hero_title&&$('#heroTitle'))$('#heroTitle').textContent=set.hero_title;if(set.hero_subtitle&&$('#heroSubtitle'))$('#heroSubtitle').textContent=set.hero_subtitle;if(set.hero_cta&&$('#heroCta'))$('#heroCta').textContent=set.hero_cta;hidePageLoader()}
async function initHome(){bootHomeBanners();const homeBoot=inlineJson('homeShopBootData');if(homeBoot&&normalizeProducts(homeBoot).length){S.products=localProductSort(normalizeProducts(homeBoot),'new');S.counts=homeBoot.counts||{};S.homeShopAuthoritative=true;$('#homeProducts')&&($('#homeProducts').innerHTML=S.products.slice(0,5).map((p,i)=>productCardFastV281105(p,i<3)).join(''));$('#homeNew')&&($('#homeNew').textContent=Number(S.counts?.new??S.products.filter(p=>p.isNew).length).toLocaleString())}const onlineBoot=inlineJson('onlineBootData');if(onlineBoot){applyOnlineState(onlineBoot);$('#homeKujiGrid')&&($('#homeKujiGrid').innerHTML=S.onlineDraws.slice(0,3).map(drawCard).join(''));$('#homeKuji')&&($('#homeKuji').textContent=S.onlineDraws.length)}
loadShopHeadV281105().then(head=>{const products=localProductSort(normalizeProducts(head),'new').slice(0,16);if(products.length){S.shopHead=head;S.products=products;S.counts=head.counts||S.counts||{};S.homeShopAuthoritative=true;$('#homeProducts')&&($('#homeProducts').innerHTML=products.slice(0,5).map((p,i)=>productCardFastV281105(p,i<3)).join(''));$('#homePicks')&&($('#homePicks').innerHTML=products.slice(0,3).map((p,i)=>`<button class="pick-card pick-open" type="button" data-product-open="${esc(productId(p))}"><div class="thumb">${imageMarkup(p,300,'',i===0)}</div><div><span class="pill ${i===1?'pink':'yellow'}" style="position:static;display:inline-block">${['收藏推薦','人氣熱銷','療癒新品'][i]}</span><b>${esc(p.name)}</b><strong>${priceV281299(p)}</strong></div></button>`).join(''));$('#homeNew')&&($('#homeNew').textContent=Number(head.counts?.new??0).toLocaleString());$('#homeClosing')&&($('#homeClosing').textContent=Number(head.counts?.closing??0).toLocaleString())}}).catch(e=>console.warn('[home] head snapshot',e));
Promise.all([loadActivityBootstrap(),loadClosingBootstrap(0),loadOnlineStatic()]).then(([boot,closing,online])=>{if(boot.items.length){S.activities=boot.items;$('#homeEvents')&&($('#homeEvents').innerHTML=boot.items.slice(0,3).map(activityCard).join(''))}applyOnlineState(online);$('#homeKujiGrid')&&($('#homeKujiGrid').innerHTML=S.onlineDraws.slice(0,3).map(drawCard).join('')||'<div class="empty-box">目前沒有線上抽賞</div>');$('#homeKuji')&&($('#homeKuji').textContent=S.onlineDraws.length);if($('#homeClosing')&&!S.counts?.closing)$('#homeClosing').textContent=Number(closing.total||0).toLocaleString()}).catch(()=>{});
fetchNewestShopWindowV281038({offset:0,limit:16,sort:'new',q:'',category:'',ip:'',mode:'all'}).then(liveShop=>{const liveItems=localProductSort(markLiveOnlyNewestV281038(normalizeProducts(liveShop)),'new');if(liveItems.length){const headItems=normalizeProducts(S.shopHead),merged=localProductSort(mergeProductListsV281022(headItems,liveItems),'new').slice(0,16);S.products=merged;S.homeShopAuthoritative=true;S.counts=Object.assign({},S.shopHead?.counts||{},liveShop?.counts||{});$('#homeProducts')&&($('#homeProducts').innerHTML=merged.slice(0,5).map((p,i)=>productCardFastV281105(p,i<3)).join(''));$('#homePicks')&&($('#homePicks').innerHTML=merged.slice(0,3).map((p,i)=>`<button class="pick-card pick-open" type="button" data-product-open="${esc(productId(p))}"><div class="thumb">${imageMarkup(p,300,'',i===0)}</div><div><span class="pill ${i===1?'pink':'yellow'}" style="position:static;display:inline-block">${['收藏推薦','人氣熱銷','療癒新品'][i]}</span><b>${esc(p.name)}</b><strong>${priceV281299(p)}</strong></div></button>`).join(''));$('#homeNew')&&($('#homeNew').textContent=Number(S.counts?.new??0).toLocaleString());$('#homeClosing')&&($('#homeClosing').textContent=Number(S.counts?.closing??0).toLocaleString())}}).catch(e=>console.warn('[home] live shop background sync skipped',e));
idleTask(async()=>{try{let d;try{d=await rpcRead('getPublicV283HomeLite',[])}catch(e){d=await rpcRead('getPublicV28HomeLite',[])}if(d)renderHome(d)}catch(e){}try{const live=await rpcRead('getPublicOnlineKujiListV27180',[]),items=genericItems(live,['items','kuji','list','sets']);if(items.length){S.onlineDraws=items;$('#homeKujiGrid')&&($('#homeKujiGrid').innerHTML=items.slice(0,3).map(drawCard).join(''));$('#homeKuji')&&($('#homeKuji').textContent=items.length)}}catch(e){}})}
function renderShopContext(){const hero=$('#shopHero');if(!hero)return;const eyebrow=$('#shopHeroEyebrow'),title=$('#shopHeroTitle'),desc=$('#shopHeroDesc'),badges=$('#shopHeroBadges'),notice=$('#shopHeroNotice'),catalogKicker=$('#shopCatalogKicker'),catalogTitle=$('#shopCatalogTitle');let kind='default',e='ONLINE SHOP',t='找到你真正想收藏的',d='預購、現貨、限定與長期代購都集中在這裡，依你的收藏方式快速找到商品。',b=['全站商品','新品預購','現貨直購'],k='SMART CATALOG',ct='線上商城',n=`<div class="shop-notice-card primary"><small>完整商品</small><strong id="shopTotal">${Number(S.counts.all||S.total||0).toLocaleString()}</strong><span>商城公開商品</span></div><div class="shop-notice-card"><small>新品</small><strong id="shopNew">${Number(S.counts.new||0).toLocaleString()}</strong><span>近期上架</span></div><div class="shop-notice-card"><small>快結單</small><strong id="shopClosing">${Number(S.counts.closing||0).toLocaleString()}</strong><span>3 天內截止</span></div><a class="shop-notice-card link" href="./member.html"><small>我的收藏</small><strong data-fav-count>${S.favorites.size}</strong><span>查看收藏商品 →</span></a>`;if(S.mode==='closing'){kind='closing';e='CLOSING SOON';t='快結單商品｜最後倒數';d='這裡只顯示近期即將截止的預購商品。喜歡就別拖到最後一刻，結單後需等待到貨或後續現貨。';b=['結單倒數','錯過需等現貨','日期以商品頁為準'];k='CLOSING SOON';ct='快結單商品';n=`<div class="shop-special-notice urgent"><span class="shop-special-icon">⌛</span><div><small>PRE-ORDER DEADLINE</small><strong>預購即將截止</strong><p>請先確認商品卡上的結單日期；已結單商品將無法加入購物車。</p></div></div><div class="shop-special-points"><div><b>01</b><span>商品結單時間<br><small>依各商品頁標示為準</small></span></div><div><b>02</b><span>錯過結單<br><small>後續需等上市現貨</small></span></div><div><b>03</b><span>想買就先確認<br><small>避免最後一天才下單</small></span></div></div>`}else if(S.smart==='pokemoncenter'){kind='pokemon';e='POKÉMON CENTER JAPAN';t='Pokémon Center｜日本官方中心專區';d='日本 Pokémon Center 官方商品集中整理，包含限定周邊、卡牌用品、模型與收藏商品。';b=['Pokémon Center','日本官方商品','無固定結單日'];k='POKÉMON CENTER';ct='Pokémon Center 專區';n=`<div class="shop-special-notice pokemon"><span class="shop-special-icon pokeball-mark"><i></i></span><div><small>POKÉMON CENTER JAPAN</small><strong>日本官方中心商品</strong><p>這裡只整理 Pokémon Center 來源商品；維持原本商城快速載入，不另外重新抓資料。</p></div></div>`}else if(S.ip==='寶可夢'){kind='pokemon';e='POKÉMON COLLECTION';t='Pokémon 專區｜寶可夢收藏基地';d='Pokémon Center、限定周邊、娃娃、景品與各式寶可夢商品集中整理，最新上架直接在這裡找。';b=['Pokémon Center','限定商品','新品持續更新'];k='POKÉMON COLLECTION';ct='Pokémon 專區';n=`<div class="shop-special-notice pokemon"><span class="shop-special-icon pokeball-mark"><i></i></span><div><small>POKÉMON GOODS</small><strong>寶可夢商品集中整理</strong><p>寶可夢商品採開放購買，不設定固定結單日；預計發售月份與實際到貨時間依官方資訊為準。</p></div></div><div class="shop-special-points"><div><b>PC</b><span>Pokémon Center<br><small>日本官方中心商品</small></span></div><div><b>NEW</b><span>新品與限定<br><small>持續更新上架</small></span></div><div><b>INFO</b><span>購買資訊<br><small>無固定結單日／發售時間依官方</small></span></div></div>`}else if(S.mode==='direct'){kind='direct';e='IN STOCK NOW';t='現貨專區｜現在就能帶走';d='不用等預購、不用等上市，這裡都是目前可直接購買的現貨商品；喜歡就直接下單。';b=['現貨直購','不用等預購','售完為止'];k='IN STOCK';ct='現貨專區';n=`<div class="shop-special-notice stock"><span class="shop-special-icon">✓</span><div><small>READY TO GO</small><strong>現貨可直接購買</strong><p>現貨數量會隨門市與線上訂單變動，熱門商品售完即止。</p></div></div><div class="shop-special-points"><div><b>NOW</b><span>現在有貨<br><small>可直接加入購物車</small></span></div><div><b>FAST</b><span>不用等預購<br><small>省去上市等待時間</small></span></div><div><b>LAST</b><span>售完為止<br><small>庫存依實際狀況為準</small></span></div></div>`}hero.className='shop-context-hero is-'+kind;if(eyebrow)eyebrow.textContent=e;if(title)title.textContent=t;if(desc)desc.textContent=d;if(badges)badges.innerHTML=b.map(x=>`<span>${esc(x)}</span>`).join('');if(notice)notice.innerHTML=n;if(catalogKicker)catalogKicker.textContent=k;if(catalogTitle)catalogTitle.textContent=ct;syncCounts()}
// v28.12.23: the filters of the white-label shops (vendor/), on the main shop. Works, kinds
// and makers are recognised from the product name by the one shared rule list in
// vendor/facets.js; add a work there and both shops know it.
const SHOP_FACETS_V281223=['work','kind','maker','close','show'];
const SHOP_CATS_V281223=['','new','direct','closing','陀螺','逆轉金幣','寶可夢中心','娃娃','景品','PVC','GK','模型','周邊','盲盒','卡牌','扭蛋'];
const SHOP_CAT_NAME_V281223={'':'全部商品',new:'新品',direct:'現貨',closing:'快結單'};
const SHOP_KEEP_V281299=['陀螺','逆轉金幣'];   // 還沒有商品也要看得到的分類
const SHOP_SHOW_V281223={'':'可訂購',closed:'已結單',all:'全部'};
const SHOP_FACET_CACHE_V281223=new Map();
let SHOP_FACET_OPEN_V281223={},SHOP_FACET_LAST_V281223=null;
// The sheet flags every pre-order as new, which made 新品 the same list as 全部. New means
// put on the shelf within the last seven days, as on the white-label shops.
function shopIsNewV281223(p){const t=productCreatedMsV281022(p);return t>0&&Date.now()-t<8*864e5}
function shopFacetSigV281223(){return SHOP_FACETS_V281223.map(k=>S[k]||'').join('|')}
function shopPlainV281223(q){return !q.q&&!q.category&&!q.ip&&!q.ids&&(!q.mode||q.mode==='all')&&!SHOP_FACETS_V281223.some(k=>q[k])}
function shopFacetV281223(p){
  if(p._f)return p._f;
  const R=window.WLS_FACETS,key=productId(p)+'|'+p.name;let t=SHOP_FACET_CACHE_V281223.get(key);
  if(!t){const n=String(p.name||''),g=String(p.tags||'');t=R?{works:R.works(n,g),kind:R.kind(n),maker:R.maker(n)}:{works:[],kind:'',maker:''};if(R)SHOP_FACET_CACHE_V281223.set(key,t)}
  const closed=isFrontendClosedV281029(p);
  return p._f={works:t.works,kind:t.kind,maker:t.maker,closed,closing:isClosing(p),close:!closed&&p.closeDate&&!isNoDeadlineProductV281029(p)?String(p.closeDate).slice(0,10):''};
}
function shopExtraMatchV281223(p,q,anyState){
  const f=shopFacetV281223(p);
  if(!anyState&&q.show!=='all'&&f.closed!==(q.show==='closed'))return false;
  return(!q.work||f.works.includes(q.work))&&(!q.kind||f.kind===q.kind)&&(!q.maker||f.maker===q.maker)&&(!q.close||f.close===q.close);
}
function shopCatKeyV281223(){return ['new','direct','closing'].includes(S.mode)?S.mode:S.smart==='pokemoncenter'?'寶可夢中心':S.cat||''}
function shopInCatV281223(p,k){
  return !k||(k==='new'?shopIsNewV281223(p):k==='direct'?/現貨|直購/.test(String(p.type||'')):k==='closing'?shopFacetV281223(p).closing:k==='寶可夢中心'?(p._hay||'').includes(SHOP_CENTER_V281223):p.category===k);
}
const SHOP_CENTER_V281223=String((shopSmartDefV2812148('pokemoncenter')||{}).value||'pokémon center').toLowerCase();
function shopCatNameV281223(k){return SHOP_CAT_NAME_V281223[k]||k}
// Every number is "how many are left with the other choices kept", so no option leads to
// an empty page. Until the full catalogue is in, the head file supplies the plain numbers.
function shopCountsV281223(){
  const idx=S.shopIndex;if(!idx)return null;
  if(idx.partialTotal){const c=idx.partialCounts;return c&&c.cats&&shopPlainV281223(shopQuery(0))?{cat:c.cats,work:{},kind:{},maker:{},close:c.dates||{},show:{'':c.open,closed:c.closed,all:c.all},covers:c.covers||{}}:null}
  const key=shopCatKeyV281223(),needle=(S.query||(S.smart&&S.smart!=='pokemoncenter'?shopSmartNeedleV2812148():'')).trim().toLowerCase();
  const out={cat:{},work:{},kind:{},maker:{},close:{},show:{'':0,closed:0,all:0},covers:{}},add=(o,k)=>{if(k)o[k]=(o[k]||0)+1};
  const cats=SHOP_CATS_V281223;
  idx.all.forEach(p=>{
    if(needle&&!(p._hay||'').includes(needle)||S.ip&&getIp(p)!==S.ip)return;
    const f=shopFacetV281223(p);let miss='',n=0;const no=k=>{miss=k;n++};
    if(!shopInCatV281223(p,key))no('cat');
    if(S.work&&!f.works.includes(S.work))no('work');
    if(S.kind&&f.kind!==S.kind)no('kind');
    if(S.maker&&f.maker!==S.maker)no('maker');
    if(S.close&&f.close!==S.close)no('close');
    const state=S.show==='all'||f.closed===(S.show==='closed');
    if(!n){out.show.all++;out.show[f.closed?'closed':'']++}
    if(!state||n>1)return;
    if(!n||miss==='cat')cats.forEach(k=>{if(shopInCatV281223(p,k))out.cat[k]=(out.cat[k]||0)+1});
    if(!n||miss==='work')f.works.forEach(k=>add(out.work,k));
    if(!n||miss==='kind')add(out.kind,f.kind);
    if(!n||miss==='maker')add(out.maker,f.maker);
    if(!n||miss==='close')add(out.close,f.close);
  });
  out.covers=idx.covers||(idx.covers=shopCoversV281223(idx.all));
  return out;
}
// The picture of a category is its newest product that can still be ordered.
function shopCoversV281223(all){
  const best={};
  all.forEach(p=>{if(shopFacetV281223(p).closed)return;const m=String(p.imageUrl||'').match(/[?&]id=([\w-]+)/);if(!m)return;const r=Number(p.rowOrder||0);
    SHOP_CATS_V281223.forEach(k=>{if(k&&k!=='new'&&(!best[k]||r>best[k][0])&&shopInCatV281223(p,k))best[k]=[r,m[1]]})});
  Object.keys(best).forEach(k=>{best[k]=best[k][1]});return best;
}
function shopOptV281223(g,v,label,n,on){return `<button type="button" class="shop-opt${on?' on':''}" data-g="${g}" data-v="${esc(v)}" aria-pressed="${on}"><span>${esc(label)}</span><i>${Number(n||0).toLocaleString()}</i></button>`}
function shopFacetListV281223(g,find=''){
  const t=SHOP_FACET_LAST_V281223[g],last=k=>k==='其他品項'?1:0,top=g==='work'?12:8;
  let all=Object.keys(t).sort((a,b)=>last(a)-last(b)||t[b]-t[a]);
  if(find)all=all.filter(k=>k.toLowerCase().includes(find));
  let list=find||SHOP_FACET_OPEN_V281223[g]?all:all.slice(0,top);
  if(!find&&S[g]&&!list.includes(S[g]))list=[S[g],...list];
  return `<div class="shop-opts">${list.map(k=>shopOptV281223(g,k,k,t[k],S[g]===k)).join('')||'<p>沒有符合的項目</p>'}</div>`+(!find&&all.length>top?`<button type="button" class="shop-opt-more" data-facet-all="${g}">${SHOP_FACET_OPEN_V281223[g]?'收合':'顯示全部 '+all.length+' 項'}</button>`:'');
}
function shopDateV281223(d){const t=new Date(d+'T00:00:00+08:00'),left=Math.round((t.getTime()+864e5-1-taipeiTodayEndMsV281129())/864e5);return{md:Number(d.slice(5,7))+'/'+Number(d.slice(8,10)),left,note:left===0?'今天結單':left===1?'明天結單':'週'+'日一二三四五六'[new Date(d+'T12:00:00Z').getUTCDay()]}}
function renderShopFacetsV281223(){
  if(document.body.dataset.page!=='shop')return;
  const key=shopCatKeyV281223(),picks=[];
  const c=shopCountsV281223();
  $$('.shop-tile').forEach(b=>{b.classList.toggle('on',b.dataset.v===key);b.setAttribute('aria-pressed',String(b.dataset.v===key))});
  if(c){
    SHOP_FACET_LAST_V281223=c;
    $$('.shop-tile').forEach(b=>{
      const k=b.dataset.v,id=c.covers[k],box=$('.shop-tile-img',b),n=c.cat[k]||0;$('small',b).textContent=Number(n).toLocaleString();b.classList.toggle('is-none',!n&&k!==key&&!SHOP_KEEP_V281299.includes(k));
      if(id&&!box.firstElementChild&&!box.dataset.cover){box.dataset.cover=id;box.innerHTML=`<img src="https://lh3.googleusercontent.com/d/${esc(id)}=w220" alt="" width="110" height="110" decoding="async" onerror="this.remove()">`}
    });
    const block=(g,title)=>Object.keys(c[g]).length||S[g]?`<section class="shop-facet" data-facet="${g}"><h3>${title}</h3>${Object.keys(c[g]).length>15?`<input class="shop-facet-find" type="search" placeholder="找${title}" aria-label="找${title}">`:''}<div data-facet-list>${shopFacetListV281223(g)}</div></section>`:'';
    const html=`<section class="shop-facet"><h3>分類</h3><div class="shop-opts">${SHOP_CATS_V281223.filter(k=>!k||c.cat[k]||k===key||SHOP_KEEP_V281299.includes(k)).map(k=>shopOptV281223('category',k,shopCatNameV281223(k),c.cat[k],k===key)).join('')}</div></section>`
      +block('work','作品')+block('kind','品項')+block('maker','廠商')
      +`<section class="shop-facet"><h3>狀態</h3><div class="shop-opts">${Object.keys(SHOP_SHOW_V281223).map(k=>shopOptV281223('show',k,SHOP_SHOW_V281223[k],c.show[k],k===(S.show||''))).join('')}</div></section>`;
    ['#shopSide','#shopSheet'].forEach(id=>{const e=$(id);if(e&&e.__html!==html){const y=e.scrollTop;e.innerHTML=html;e.__html=html;e.scrollTop=y}});
    const days=Object.keys(c.close).sort(),now=days.slice(0,14);if(S.close&&!now.includes(S.close))now.unshift(S.close);
    const row=$('#shopDateRow'),dh=now.map(d=>{const x=shopDateV281223(d),on=S.close===d;return `<button type="button" class="shop-day${x.left<=3?' soon':''}${on?' on':''}" data-g="close" data-v="${d}" aria-pressed="${on}"><b>${x.md}</b><small>${x.note}</small><small>${Number(c.close[d]||0).toLocaleString()} 件</small></button>`}).join('');
    if(row&&row.__html!==dh){const x=row.scrollLeft;row.innerHTML=dh;row.__html=dh;row.scrollLeft=x}
    $('#shopDates')?.classList.toggle('hidden',!now.length);
  }
  if(S.query)picks.push(['q','「'+S.query+'」']);
  if(key)picks.push(['category',shopCatNameV281223(key)]);
  if(S.ip)picks.push(['ip',S.ip]);
  ['work','kind','maker'].forEach(k=>{if(S[k])picks.push([k,S[k]])});
  if(S.close)picks.push(['close',shopDateV281223(S.close).md+' 結單']);
  if(S.show)picks.push(['show',SHOP_SHOW_V281223[S.show]]);
  const box=$('#shopPicks');if(box)box.innerHTML=picks.map(p=>`<button type="button" data-g="${p[0]}" data-v="" aria-label="取消 ${esc(p[1])}">${esc(p[1])}<span aria-hidden="true">×</span></button>`).join('')+(picks.length>1?'<button type="button" class="clear" data-shop-clear>清除全部</button>':'');
  const n=picks.filter(p=>p[0]!=='q').length,badge=$('#shopFilterN');if(badge){badge.textContent=n||'';badge.classList.toggle('hidden',!n)}
  $('.shop-main')?.classList.toggle('is-filtered',picks.length>0);
  if(picks.length){const on=$('.shop-tile.on'),strip=on&&on.parentElement;if(strip)strip.scrollLeft=on.offsetLeft-strip.offsetLeft-60}
  const title=$('#shopListTitle');if(title)title.textContent=S.work||(key?shopCatNameV281223(key):S.ip||S.kind||S.maker||(S.close?shopDateV281223(S.close).md+' 結單':S.query?'搜尋結果':S.show==='closed'?'已結單商品':'全部商品'));
  const go=$('#shopSheetGo');if(go)go.textContent='看 '+Number(S.total||0).toLocaleString()+' 件商品';
}
function shopEmptyHtmlV281223(){
  let n=0;
  if(!S.show&&S.shopIndex&&!S.shopIndex.partialTotal&&S.mode!=='closing')n=staticShopData(Object.assign(shopQuery(0),{show:'closed'})).total;
  const kc=shopCatKeyV281223(),keep=SHOP_KEEP_V281299.includes(kc);return `<div class="empty-box shop-empty"><b>${keep?esc(kc)+'正在補貨，想找哪一款可以直接問':'沒有符合條件的可訂購商品'}</b>${keep?`<a class="btn" href="https://line.me/R/oaMessage/%40716hgtgt/?${encodeURIComponent('你好，我想找'+kc+'：')}" target="_blank" rel="noopener noreferrer">用 LINE 問店家</a>`:''}${n?`<button type="button" class="btn soft" data-g="show" data-v="closed">看已結單的 ${n.toLocaleString()} 件</button>`:''}<button type="button" class="btn soft" data-shop-clear>清除篩選，看全部商品</button></div>`;
}
function shopUrlV281223(){
  const u=new URLSearchParams(location.search),put=(k,v)=>v?u.set(k,v):u.delete(k);
  put('q',S.query);put('filter',S.mode!=='all'?S.mode:'');put('smart',S.smart);put('cat',S.cat);put('ip',S.ip);u.delete('focus');
  SHOP_FACETS_V281223.forEach(k=>put(k,S[k]));put('sort',S.sort!=='new'&&S.mode!=='closing'?S.sort:'');
  const t=u.toString();return location.pathname+(t?'?'+t:'');
}
function shopSetCatV281223(k){
  const was=S.mode;S.mode=['new','direct','closing'].includes(k)?k:'all';S.smart=k==='寶可夢中心'?'pokemoncenter':'';S.cat=S.mode==='all'&&!S.smart?k:'';
  if(S.mode==='closing')S.sort='closing';else if(was==='closing')S.sort='new';
}
// One way in for every choice: state, address, list. Each choice is a step Back can undo;
// typing and choices made inside the filter sheet are folded into the current step.
function shopGoV281223(patch,typing){
  const back=window.WANYE_BACK||{},sheet=shopSheetOpenV281223();
  Object.keys(patch).forEach(k=>{if(k==='category')shopSetCatV281223(patch[k]);else if(k==='q'){S.query=patch[k];if(S.query&&S.smart&&S.smart!=='pokemoncenter')S.smart=''}else S[k]=patch[k]});
  S.closingPool=null;S.restoreShown=0;clearShopMorePrefetchV281202();
  const input=$('#shopSearch');if(input&&!typing)input.value=S.query;
  try{
    const url=shopUrlV281223();
    if(typing||sheet)history.replaceState(history.state,'',url);
    else if(back.step){history.replaceState({},'',url);back.step=false}
    else{history.replaceState(Object.assign({},history.state,{y:Math.round(scrollY),shown:S.products.length}),'');history.pushState({},'',url)}
    back.url=location.href;
  }catch(e){}
  const done=applyLocalShopSelectionV28121418();
  if(!typing&&!sheet)shopToTopV281223();else if(sheet)SHOP_SHEET_CHANGED_V281223=true;
  return done;
}
let SHOP_SHEET_CHANGED_V281223=false;
// A new list starts at its top, but never pull a visitor down who has not scrolled that far.
function shopToTopV281223(){const e=$('#shopBarTop');if(e&&e.getBoundingClientRect().top<0)e.scrollIntoView({block:'start',behavior:'auto'})}
function shopSheetOpenV281223(){const e=$('#shopFilter');return !!e&&!e.classList.contains('hidden')}
function shopSheetV281223(open){
  const e=$('#shopFilter');if(!e||open===shopSheetOpenV281223())return;
  if(open){scheduleShopFullV281217().catch(()=>{});renderShopFacetsV281223()}
  e.classList.toggle('hidden',!open);document.documentElement.classList.toggle('shop-filter-open',open);
  (open?$('[data-close-filter]',e):$('#shopFilterBtn'))?.focus({preventScroll:true});
  if(open)SHOP_SHEET_CHANGED_V281223=false;else if(SHOP_SHEET_CHANGED_V281223)shopToTopV281223();
}
function initShopFacetsV281223(){
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-close-filter]'))return shopSheetV281223(false);
    if(e.target.closest('#shopFilterBtn'))return shopSheetV281223(true);
    if(e.target.closest('[data-shop-clear]'))return shopGoV281223({category:'',q:'',ip:'',work:'',kind:'',maker:'',close:'',show:''});
    const all=e.target.closest('[data-facet-all]');
    if(all){const g=all.dataset.facetAll;SHOP_FACET_OPEN_V281223[g]=!SHOP_FACET_OPEN_V281223[g];['#shopSide','#shopSheet'].forEach(id=>{$(id).__html=''});return renderShopFacetsV281223()}
    const b=e.target.closest('[data-g]');if(!b)return;
    const g=b.dataset.g,v=b.dataset.v;
    if(b.closest('.product-modal')){closeUi();return shopGoV281223(Object.assign({category:'',q:'',ip:'',work:'',kind:'',maker:'',close:'',show:''},{[g]:v}))}
    // A second press on a chosen filter lets it go.
    shopGoV281223({[g]:!['category','show'].includes(g)&&S[g]===v?'':v});
  });
  document.addEventListener('input',e=>{
    if(!e.target.classList.contains('shop-facet-find'))return;
    const box=e.target.closest('[data-facet]');$('[data-facet-list]',box).innerHTML=shopFacetListV281223(box.dataset.facet,e.target.value.trim().toLowerCase());
  });
  window.addEventListener('popstate',e=>setTimeout(()=>{
    const now=location.pathname+location.search;if(now===shopUrlV281223())return;
    const st=e.state||{};readQuery();S.closingPool=null;S.restoreShown=Number(st.shown||0);
    const input=$('#shopSearch');if(input)input.value=S.query;
    applyLocalShopSelectionV28121418().then(()=>{S.restoreShown=0;if(st.y!=null)scrollTo(0,st.y)}).catch(()=>{});
  },0));
}
// Recognising 7,500 names takes a phone most of a second, so do it in small idle slices.
function warmShopFacetsV281223(){
  const all=S.shopIndex&&!S.shopIndex.partialTotal?S.shopIndex.all:null;if(!all)return;let i=0;
  const step=()=>{const end=performance.now()+8;while(i<all.length&&performance.now()<end)shopFacetV281223(all[i++]);if(i<all.length)setTimeout(step,0);else renderShopFacetsV281223()};
  idleTask(step);
}
function readQuery(){
  const q=new URLSearchParams(location.search),get=k=>(q.get(k)||'').slice(0,80);
  S.query=get('q');S.ip=get('ip');S.smart=get('smart');if(S.query&&S.smart)S.smart='';
  S.mode=get('filter')||'all';S.cat=get('cat');if(S.cat==='其他')S.cat='娃娃';S.focus=get('focus');
  SHOP_FACETS_V281223.forEach(k=>{S[k]=get(k)});
  if(!['','closed','all'].includes(S.show))S.show='';
  S.sort=get('sort')||(S.mode==='closing'?'closing':'new');
  return q;
}
function shopQuery(offset=0){const smartNeedle=!S.query?shopSmartNeedleV2812148():'';const q={offset,limit:PAGE_SIZE,sort:S.sort,q:S.query||smartNeedle,category:S.cat,ip:S.ip,mode:['fav','recent'].includes(S.mode)?'all':S.mode,work:S.work||'',kind:S.kind||'',maker:S.maker||'',close:S.close||'',show:S.show||''};if(S.mode==='fav')q.ids=[...S.favorites];if(S.mode==='recent')q.ids=S.recent.slice();return q}
function shopKey(){return 'wanye:v2812148:shop:'+JSON.stringify({q:S.query,smart:S.smart,ip:S.ip,cat:S.cat,facets:shopFacetSigV281223(),mode:S.mode,sort:S.sort})}
function applyShopData(d,reset){
  let items=normalizeProducts(d);
  if(S.mode==='closing')items=strictClosingListV281129(items);
  const seen=new Set(S.products.map(productId));
  if(reset)S.products=items;
  else items.forEach(p=>{if(!seen.has(productId(p)))S.products.push(p)});
  if(S.mode==='closing'){
    S.products=strictClosingListV281129(S.products);
    S.total=S.products.length;S.nextOffset=S.products.length;S.hasMore=false;
    S.counts=Object.assign({},d?.counts||S.counts||{},{closing:S.products.length});
  }else{
    S.products=localProductSort(S.products,S.sort||'new');
    S.total=Number(d?.total??S.products.length);
    S.nextOffset=Number(d?.nextOffset??S.products.length);
    S.hasMore=!!d?.hasMore;
    S.counts=d?.counts||S.counts||{};
  }
  if(Array.isArray(d?.categories)&&d.categories.length)S.categories=d.categories;
  if(Array.isArray(d?.ips)&&d.ips.length)S.ips=d.ips;
  S.shownSigV281222=JSON.stringify([shopQuery(0),S.mode]);
  renderShop(true,S.products);
  hidePageLoader();
  requestAnimationFrame(()=>renderChips());
}
function renderChips(force=false){
  const specialBox=$('#shopSpecials'),ipBox=$('#shopIps'),catBox=$('#shopCats'),subBox=$('#shopSubtypes');
  const ipSig=S.ips.join('|'),catList=shopOrderedCategoriesV2812148(S.categories),catSig=catList.join('|');
  if(specialBox){
    if(force||specialBox.dataset.sig!=='v2812148'){specialBox.innerHTML=SHOP_SPECIAL_FILTERS_V2812148.map(x=>`<button class="chip chip-special" data-smart="${esc(x.key)}">${esc(x.label)}</button>`).join('');specialBox.dataset.sig='v2812148'}
    $$('[data-smart]',specialBox).forEach(b=>b.classList.toggle('on',b.dataset.smart===S.smart));
  }
  if(ipBox){
    const dynamic=S.ips.slice(0,20).map(x=>`<button class="chip" data-ip="${esc(x)}">${esc(x)}</button>`).join('');
    const known=new Set(S.ips.map(String));
    const extra=SHOP_EXTRA_IP_FILTERS_V2812148.filter(x=>!known.has(x.label)).map(x=>`<button class="chip" data-smart-ip="${esc(x.key)}">${esc(x.label)}</button>`).join('');
    const sig=ipSig+'|extra-v2812148';
    if(force||ipBox.dataset.sig!==sig){ipBox.innerHTML=dynamic+extra;ipBox.dataset.sig=sig}
    $$('[data-ip]',ipBox).forEach(b=>b.classList.toggle('on',b.dataset.ip===S.ip&&!S.smart));
    $$('[data-smart-ip]',ipBox).forEach(b=>b.classList.toggle('on',b.dataset.smartIp===S.smart));
  }
  if(catBox){
    if(force||catBox.dataset.sig!==catSig){catBox.innerHTML=catList.slice(0,24).map(x=>`<button class="chip" data-cat="${esc(x)}">${esc(SHOP_CATEGORY_LABEL_V2812148[x]||x)}</button>`).join('');catBox.dataset.sig=catSig}
    $$('[data-cat]',catBox).forEach(b=>b.classList.toggle('on',b.dataset.cat===S.cat));
  }
  if(subBox){
    if(force||subBox.dataset.sig!=='v2812148'){subBox.innerHTML=SHOP_SUBTYPE_FILTERS_V2812148.map(x=>`<button class="chip chip-subtype" data-smart-sub="${esc(x.key)}">${esc(x.label)}</button>`).join('');subBox.dataset.sig='v2812148'}
    $$('[data-smart-sub]',subBox).forEach(b=>b.classList.toggle('on',b.dataset.smartSub===S.smart));
  }
  $$('[data-shop-mode]').forEach(b=>b.classList.toggle('on',b.dataset.shopMode===S.mode));
  const sortBox=$('#shopSort');if(sortBox){sortBox.disabled=S.mode==='closing';sortBox.value=['priceAsc','priceDesc','closing'].includes(S.sort)?S.sort:'new'}
  if(!S.shopIndex||S.shopIndex.partialTotal||S.shopIndex.all.every((p,i)=>i%200||p._f))renderShopFacetsV281223();
}
function shopFreshLoadingMarkup(){return '<div class="shop-fresh-loader" role="status" aria-live="polite"><div class="shop-fresh-loader-head"><span class="shop-fresh-spinner" aria-hidden="true"></span><div><strong>正在同步最新商品</strong><small>確認最新上架與庫存狀態</small></div></div><div class="shop-fresh-skeletons" aria-hidden="true">'+Array.from({length:8},()=>'<i></i>').join('')+'</div></div>'}
// v28.12.18: this blanked the grid to a skeleton even when real cards were already on
// screen (shop.html now ships the newest 12), making the visitor wait through a loading
// state for content they could already see. Only draw the skeleton on an empty grid.
function showShopFreshLoading(){const grid=$('#shopGrid');if(grid){if(!grid.querySelector('.product-card'))grid.innerHTML=shopFreshLoadingMarkup();grid.setAttribute('aria-busy','true')}$('#shopResult')&&($('#shopResult').textContent='正在同步最新商品…');$('#shopMore')&&($('#shopMore').style.display='none')}
// v28.12.22: every refresh and every load-more used to replace the grid's innerHTML, so
// all the pictures already on screen were thrown away and downloaded and decoded again
// (measured on the live site: the first page redrew at 6.6s and its images came back at
// 9.2-10.1s). Cards are now matched by product id: an unchanged card is not touched, a
// changed one is swapped but keeps its loaded picture, and only new ones are created.
function shopImgKeyV281222(img){const u=img?String(img.getAttribute('src')||''):'',m=u.match(/(?:[?&]id=|googleusercontent\.com\/d\/)([\w-]+)/);return m?m[1]:u}
function reconcileShopGridV281222(grid,list){
  const have=new Map();
  [...grid.children].forEach(el=>{const id=el.dataset&&el.dataset.productId;if(id&&!have.has(id))have.set(id,el);else el.remove()});
  if(!list.length){grid.innerHTML=shopEmptyHtmlV281223();return}
  let cursor=grid.firstElementChild;
  list.forEach((p,i)=>{
    const id=productId(p),html=productCardFastV281105(p,i<4),sig=html.replace(/ loading="[a-z]+" fetchpriority="[a-z]+"/g,'');
    let el=have.get(id);have.delete(id);
    if(!el||el.__sigV281222!==sig){
      const t=document.createElement('template');t.innerHTML=html;const next=t.content.firstElementChild;next.__sigV281222=sig;
      if(el){
        const a=el.querySelector('.product-media img'),b=next.querySelector('.product-media img');
        if(a&&b&&!a.hidden&&shopImgKeyV281222(a)===shopImgKeyV281222(b))b.replaceWith(a);
        if(cursor===el)cursor=next;
        el.replaceWith(next);
      }
      el=next;
    }
    if(el===cursor)cursor=cursor.nextElementSibling;else grid.insertBefore(el,cursor);
  });
  have.forEach(el=>el.remove());
}
// v28.14.22 會員寄賣的橫排排在預購中間；重畫商品後要放回原位
function shopShelfV281422(){const w=window;w.SHOP_VIEW={q:String(S.query||'').trim(),plain:!S.query&&!S.ip&&!S.cat&&!S.smart&&S.mode==='all'&&!SHOP_FACETS_V281223.some(k=>S[k])};if(w.CSSHELF)w.CSSHELF.place()}
function renderShop(reset,list){const grid=$('#shopGrid');if(!grid)return;reconcileShopGridV281222(grid,list||S.products);shopShelfV281422();$('#shopResult')&&($('#shopResult').textContent=`${Number(S.total||S.products.length).toLocaleString()} 件`);$('#shopTotal')&&($('#shopTotal').textContent=Number(S.counts.all??S.total??S.products.length).toLocaleString());$('#shopNew')&&($('#shopNew').textContent=Number(S.counts.new??0).toLocaleString());$('#shopClosing')&&($('#shopClosing').textContent=Number(S.counts.closing??0).toLocaleString());$$('[data-shop-mode]').forEach(b=>b.classList.toggle('on',b.dataset.shopMode===S.mode));if($('#shopMore')){$('#shopMore').style.display=S.hasMore?'inline-flex':'none';$('#shopMore').disabled=false;$('#shopMore').textContent='載入更多商品'}}
async function fetchShop(reset=true){
  const token=++S.shopRenderToken;
  const q=shopQuery(reset?0:S.nextOffset);
  const grid=$('#shopGrid');

  if(reset)clearShopMorePrefetchV281202();

  if(S.mode==='closing'){
    document.body.classList.add('shop-filtering');
    if(grid)grid.setAttribute('aria-busy','true');
    try{
      if(reset||!Array.isArray(S.closingPool)){
        const r=await fetchStrictClosingPoolV281129();
        if(token!==S.shopRenderToken)return;
        S.closingPool=r.items;S.categories=r.categories;S.ips=r.ips;
        S.counts=Object.assign({},S.counts||{},r.counts||{});
        S.products=[];S.total=S.closingPool.length;S.nextOffset=0;S.hasMore=S.total>0;
      }
      const start=reset?0:S.nextOffset,page=(S.closingPool||[]).slice(start,start+PAGE_SIZE);
      if(reset)S.products=page;
      else{
        const seen=new Set(S.products.map(productId));
        page.forEach(p=>{if(!seen.has(productId(p)))S.products.push(p)});
      }
      S.total=(S.closingPool||[]).length;S.nextOffset=start+page.length;S.hasMore=S.nextOffset<S.total;
      renderChips();renderShop(true,S.products);document.body.classList.add('shop-fresh-ready');hidePageLoader();
    }catch(e){
      console.warn('[shop] strict closing sync failed',e);
      if(grid)grid.innerHTML='<div class="empty-box">快結單商品暫時無法同步，請稍後重新整理</div>';
    }finally{
      if(token===S.shopRenderToken){document.body.classList.remove('shop-filtering');if(grid)grid.setAttribute('aria-busy','false')}
    }
    return;
  }

  document.body.classList.add('shop-filtering');
  if(grid)grid.setAttribute('aria-busy','true');

  try{
    // First paint requests two pages in one fast call. Only page 1 is rendered;
    // page 2 stays in memory so the first "load more" can be instant.
    const isInitialFastBoot=reset&&!S.query&&!S.smart&&!S.ip&&!S.cat&&S.mode==='all'&&S.sort==='new';
    const requestQ=reset?Object.assign({},q,{limit:isInitialFastBoot?PAGE_SIZE*2:PAGE_SIZE}):q;
    const live=await fetchNewestShopFirstV281037(requestQ);
    if(token!==S.shopRenderToken)return;
    if(!live)throw new Error('最新商品資料沒有回傳');

    const liveItems=localProductSort(markLiveOnlyNewestV281038(normalizeProducts(live)),S.sort||'new');

    if(reset){
      const firstItems=liveItems.slice(0,PAGE_SIZE);
      const prefetchedItems=liveItems.slice(PAGE_SIZE,PAGE_SIZE*2);
      const total=Math.max(Number(live?.total||0),liveItems.length);
      const firstData=Object.assign({},live,{
        items:firstItems,
        offset:0,
        nextOffset:firstItems.length,
        hasMore:total>firstItems.length,
        total
      });
      applyShopData(firstData,true);
      document.body.classList.add('shop-fresh-ready');

      if(prefetchedItems.length){
        const off=firstItems.length;
        storeShopMorePrefetchV281202(off,Object.assign({},live,{
          items:prefetchedItems,
          offset:off,
          nextOffset:off+prefetchedItems.length,
          hasMore:total>(off+prefetchedItems.length),
          total
        }));
      }else if(S.hasMore){
        idleTask(()=>prefetchNextShopPageV281202());
      }

      // Reconcile only the visible first page, never replace the prefetched page.
      // v28.12.14.15 fresh-only：首屏已在 render 前完成 newest window 核對，不再二次換卡。
    }else{
      const d=Object.assign({},live,{items:liveItems});
      applyShopData(d,false);
      if(S.hasMore)idleTask(()=>prefetchNextShopPageV281202());
    }
  }catch(e){
    console.warn('[shop] live sync unavailable; fallback only now',e);
    if(token!==S.shopRenderToken)return;
    if(reset&&!S.products.length){
      try{
        const simple=!S.query&&!S.smart&&!S.ip&&!S.cat&&S.mode==='all'&&S.sort==='new';
        if(simple){
          const head=await loadShopHeadV281105(),snap=headShopPageV281105(head,q);
          if(token!==S.shopRenderToken)return;
          if(snap&&normalizeProducts(snap).length){
            applyShopData(snap,true);document.body.classList.add('shop-fresh-ready');
            if(S.hasMore)idleTask(()=>prefetchNextShopPageV281202());
          }else if(grid)grid.innerHTML='<div class="empty-box">商城目前沒有可顯示商品</div>';
        }else if(grid){
          grid.innerHTML='<div class="empty-box">最新商品同步失敗，請再按一次分類</div>';
          $('#shopResult')&&($('#shopResult').textContent='最新資料同步失敗');
        }
      }catch(_){
        if(grid){grid.innerHTML='<div class="empty-box">商城暫時無法同步，請稍後重新整理</div>';$('#shopResult')&&($('#shopResult').textContent='同步失敗')}
      }
    }
  }finally{
    if(token===S.shopRenderToken){document.body.classList.remove('shop-filtering');if(grid)grid.setAttribute('aria-busy','false')}
  }
}
function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}}
async function initShop(){
  readQuery();renderShopContext();$('#shopSearch')&&($('#shopSearch').value=S.query);$('#shopSort')&&($('#shopSort').value=S.sort);
  S.products=[];S.total=0;S.nextOffset=0;S.hasMore=false;S.categories=[];S.ips=[];
  // The static cards answer the default view only; a filtered link must not flash them.
  const plainStart=shopPlainV281223(shopQuery(0))&&S.sort==='new';
  if(!plainStart&&$('#shopGrid'))$('#shopGrid').innerHTML='';
  showShopFreshLoading();
  initShopFacetsV281223();
  $('#shopSearch')?.addEventListener('input',debounce(e=>shopGoV281223({q:e.target.value.trim()},true),100));
  $('#shopSort')?.addEventListener('change',e=>shopGoV281223({sort:e.target.value}));
  if(S.focus)addRecent(S.focus);
  // v28.12.22: the first screen comes from the published catalogue, whatever the link asks
  // for (category, search, 寶可夢中心...). The backend is asked behind it, and the full
  // catalogue is fetched once the page is idle so later clicks are answered from memory.
  await applyLocalShopSelectionV28121418();
  document.body.classList.add('shop-fresh-ready');
  idleTask(()=>refreshShopHeadBackgroundV281217().finally(syncShopSignV281232));
  startShopNewsV281446();
  initShopAutoPagingV281222();
  warmShopFullOnIntentV281217();
  const lean=navigator.connection&&(navigator.connection.saveData||/2g/.test(String(navigator.connection.effectiveType||'')));
  if(!lean){const warm=()=>setTimeout(()=>idleTask(()=>scheduleShopFullV281217().then(()=>{warmShopFacetsV281223();if(S.mode!=='closing'&&!shopPlainV281223(shopQuery(0)))renderLocalShopV28121418(true).catch(()=>{})}).catch(()=>{})),900);document.readyState==='complete'?warm():window.addEventListener('load',warm,{once:true})}
  let shopVisibleRefreshAt=Date.now();
  const refreshVisibleShop=()=>{if(document.hidden||Date.now()-shopVisibleRefreshAt<15000)return;shopVisibleRefreshAt=Date.now();refreshShopHeadBackgroundV281217().finally(syncShopSignV281232)};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshVisibleShop()});
  window.addEventListener('pageshow',refreshVisibleShop);
}
function renderKujiPage(d){const items=Array.isArray(d?.items)?d.items:genericItems(d,['items','kuji','list','sets']),c=d?.counts||{};$('#rateCount')&&($('#rateCount').textContent=c.all??items.length);$('#rateActive')&&($('#rateActive').textContent=c.active??items.filter(x=>Number(x.remaining||1)>0).length);$('#rateMajor')&&($('#rateMajor').textContent=(c.major??items.reduce((a,x)=>a+Number(x.majorRemaining||0),0))||'—');$('#kujiRateGrid')&&($('#kujiRateGrid').innerHTML=items.map(drawCard).join('')||'<div class="empty-box">目前沒有公開一番賞</div>');hidePageLoader()}
async function initKuji(){await swr('wanye:v283:kuji',renderKujiPage,async()=>{try{return await rpcRead('getPublicV283KujiLite',[])}catch(e){return await rpcRead('getPublicKujiList',[])}},21600000)}
function renderOnline(d){let regular=Array.isArray(d?.regular)?d.regular:[],japan=Array.isArray(d?.japan)?d.japan:[];if(!regular.length&&d?.fallbackRegular)regular=d.fallbackRegular;if(!japan.length&&d?.fallbackJapan)japan=d.fallbackJapan;if(regular.length)S.onlineDraws=regular;if(japan.length||Array.isArray(d?.japan))S.japanDraws=japan;$('#onlineCount')&&($('#onlineCount').textContent=regular.length);$('#japanCount')&&($('#japanCount').textContent=japan.length);$('#onlineGrid')&&($('#onlineGrid').innerHTML=regular.map(drawCard).join('')||'<div class="empty-box">目前沒有線上抽賞</div>');$('#japanGrid')&&($('#japanGrid').innerHTML=japan.map(proxyCard).join('')||'<div class="empty-box">目前沒有開放中的日本官方代抽</div>');hidePageLoader()}
async function initOnline(){const boot=inlineJson('onlineBootData');if(boot){applyOnlineState(boot);renderOnline(boot)}try{const snap=await loadOnlineStatic();applyOnlineState(snap);renderOnline(snap)}catch(e){console.warn('[online] static snapshot unavailable',e)}const q=new URLSearchParams(location.search),focus=q.get('draw');if(focus)setTimeout(()=>openDraw(focus),30);Promise.allSettled([rpcRead('getPublicOnlineKujiListV27180',[]),rpcRead('getPublicJapanOnlineProxyListV27276',[])]).then(results=>{const regular=results[0].status==='fulfilled'?genericItems(results[0].value,['items','kuji','list','sets']):S.onlineDraws,japan=results[1].status==='fulfilled'?genericItems(results[1].value,['items','japan','list']):S.japanDraws;const d={regular:regular.length?regular:S.onlineDraws,japan:Array.isArray(japan)?japan:S.japanDraws};applyOnlineState(d);renderOnline(d)})}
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
async function memberLoginRpc(lineId,phone){try{return await rpcWrite('memberPortalLoginV281040',[lineId,phone,S.deviceId])}catch(e){if(!unsupportedMemberRpc(e))throw e;try{return await rpcWrite('memberPortalLoginV284',[lineId,phone,S.deviceId])}catch(e2){if(!unsupportedMemberRpc(e2))throw e2;return rpcWrite('memberPortalLoginV280',[phone,S.deviceId])}}}
async function memberRefreshRpc(){try{return await rpcWrite('memberPortalRefreshV284',[S.memberToken,S.deviceId])}catch(e){if(!unsupportedMemberRpc(e))throw e;return rpcWrite('memberPortalRefreshV280',[S.memberToken,S.deviceId])}}
function memberRewardCardV281100(x,points){x=x||{};const cost=Number(x.points||0),stock=Number(x.stock||0),ok=points>=cost&&stock>0;return `<div class="member-reward-card ${ok?'can-redeem':'locked'}"><div><small>POINT REWARD</small><b>${esc(x.name||'兌換品')}</b><span>${esc(x.note||'')}</span></div><div class="member-reward-cost"><strong>${cost.toLocaleString()} 點</strong><small>庫存 ${stock}</small></div><div class="member-reward-state">${ok?'門市可兌換':(stock<1?'目前無庫存':'還差 '+Math.max(0,cost-points)+' 點')}</div></div>`}
function memberRewardsHtmlV281100(d,points){const rewards=Array.isArray(d.availableRewards)?d.availableRewards:[],reds=Array.isArray(d.redemptions)?d.redemptions:[],status=d.pointStatus||{},need=Number(status.nextPointNeed??1000);return `<div class="member-content-head"><div><small>POINT REWARDS</small><b>點數兌換</b></div><span>NT$1,000 = 1 點</span></div><div class="member-point-progress-card"><div><small>目前可用</small><strong>${points.toLocaleString()} 點</strong></div><div><small>下一點進度</small><strong>再消費 ${money(need)} 得 1 點</strong></div></div><div class="member-reward-grid">${rewards.length?rewards.map(x=>memberRewardCardV281100(x,points)).join(''):'<div class="empty-box">目前沒有上架中的點數兌換品</div>'}</div><div class="member-content-head member-redemption-head"><div><small>REDEMPTION HISTORY</small><b>我的兌換紀錄</b></div><span>${reds.length} 筆</span></div><div class="record-list">${reds.length?reds.map(x=>`<div class="record member-record"><div class="member-record-main"><b>${esc(x.rewardName||'點數兌換')}</b><small>${esc(x.dateTime||'')}</small><div class="member-record-meta"><span>數量 ${Number(x.qty||1)}</span><span>扣除 ${Number(x.totalPoints||0)} 點</span></div></div><span class="tag">${esc(x.status||'已兌換')}</span></div>`).join(''):'<div class="empty-box">目前沒有兌換紀錄</div>'}</div>`}
function renderMember(type=MEMBER_VIEW){MEMBER_VIEW=type||'preorders';$('#memberLogin')?.classList.toggle('hidden',!!S.member);$('#memberPortal')?.classList.toggle('hidden',!S.member);if(!S.member)return;const d=S.member.data||{},c=d.profile||d.customer||d.member||{},contact=memberContactProfile(),points=Number(c.points??d.pointsBalance??d.points??0),status=d.pointStatus||{};$('#memberName').textContent=c.name||contact.name||S.member.name||'頑夜會員';$('#memberPhoneMasked').textContent=[contact.lineId?('LINE '+contact.lineId):'',c.phoneMasked||contact.phone||''].filter(Boolean).join(' · ');$('#memberPoints').textContent=points.toLocaleString();$('#memberSpend').textContent=money(c.totalSpend??d.totalSpend??0);$('#memberPointRule')&&($('#memberPointRule').textContent='消費 NT$1,000 = 1 點');$('#memberPointProgress')&&($('#memberPointProgress').textContent='再消費 '+money(Number(status.nextPointNeed??1000))+' 可再獲得 1 點');$('#memberPreorderCount').textContent=Number(d.preorderOpenCount??memberRecords('preorders').filter(x=>!['已取貨','取消'].includes(x.status)).length);$('#memberShopCount').textContent=memberRecords('shop').length;$('#memberKujiCount').textContent=memberRecords('kuji').length;$('#memberActivityCount').textContent=memberRecords('activities').length;$$('[data-member-tab]').forEach(b=>b.classList.toggle('on',b.dataset.memberType===MEMBER_VIEW));const box=$('#memberContent');if(!box)return;if(MEMBER_VIEW==='rewards'){box.innerHTML=memberRewardsHtmlV281100(d,points);return}const list=memberRecords(MEMBER_VIEW);box.innerHTML=`<div class="member-content-head"><div><small>MEMBER RECORDS</small><b>${({preorders:'我的預購',shop:'商城訂單',purchases:'實體消費',points:'點數紀錄',kuji:'店內線上抽',japan:'日本代抽',activities:'活動報名'})[MEMBER_VIEW]||'會員紀錄'}</b></div><span>${list.length} 筆</span></div><div class="record-list">${list.length?list.map(x=>memberRecordHtml(MEMBER_VIEW,x)).join(''):'<div class="empty-box">目前沒有這一類紀錄</div>'}</div>`}
async function memberLogin(){const lineId=$('#memberLineId')?.value.trim()||'',phone=$('#memberPhone')?.value.replace(/[\s-]/g,'')||'';if(!lineId||!phone)return toast('請輸入 LINE ID 與手機號碼');const b=$('#memberLoginBtn');if(b){b.disabled=true;b.textContent='登入中…'}$('#memberLoginError')?.classList.add('hidden');try{const r=await memberLoginRpc(lineId,phone);S.memberToken=r.memberToken||r.token||'';if(S.memberToken)localStorage.setItem('wanye:memberToken',S.memberToken);if($('#rememberLineId')?.checked)localStorage.setItem('wanye:rememberLineId',lineId);else localStorage.removeItem('wanye:rememberLineId');persistMember(r,{phone,lineId});(r.preferences?.favorites||r.data?.preferences?.favorites||[]).forEach(x=>S.favorites.add(String(x.id||x.targetId)));saveFav();renderMember();toast('登入成功')}catch(e){if($('#memberLoginError')){$('#memberLoginError').textContent=e.message||'登入失敗';$('#memberLoginError').classList.remove('hidden')}toast(e.message||'登入失敗')}finally{if(b){b.disabled=false;b.textContent='登入會員中心'}}}
function showAuth(tab){const isLogin=tab!=='register';$('#memberLoginPanel')?.classList.toggle('hidden',!isLogin);$('#memberRegisterPanel')?.classList.toggle('hidden',isLogin);$$('[data-auth-tab]').forEach(b=>b.classList.toggle('on',b.dataset.authTab===(isLogin?'login':'register')))}
async function memberRegister(){const name=$('#memberRegisterName')?.value.trim()||'',phone=$('#memberRegisterPhone')?.value.replace(/[\s-]/g,'')||'',lineId=$('#memberRegisterLineId')?.value.trim()||'',err=$('#memberRegisterError'),b=$('#memberRegisterBtn');if(err){err.textContent='';err.classList.add('hidden')}if(!name||!phone||!lineId){const msg='請填寫姓名、手機號碼與 LINE ID';if(err){err.textContent=msg;err.classList.remove('hidden')}return toast(msg)}if(!/^0?9\d{8}$/.test(phone.replace(/\D/g,''))&&!/^\d{8,15}$/.test(phone.replace(/\D/g,''))){const msg='請填寫正確手機號碼';if(err){err.textContent=msg;err.classList.remove('hidden')}return toast(msg)}if(lineId.replace(/^@+/,'').replace(/\s+/g,'').length<2){const msg='請填寫正確 LINE ID';if(err){err.textContent=msg;err.classList.remove('hidden')}return toast(msg)}if(b){b.disabled=true;b.textContent='建立會員中…'}try{const r=await rpcWrite('memberPortalRegisterV281040',[{name,phone,lineId},S.deviceId]);S.memberToken=r.memberToken||r.token||'';if(S.memberToken)localStorage.setItem('wanye:memberToken',S.memberToken);localStorage.setItem('wanye:rememberLineId',lineId);persistMember(r,{name,phone,lineId});(r.preferences?.favorites||r.data?.preferences?.favorites||[]).forEach(x=>S.favorites.add(String(x.id||x.targetId)));saveFav();if($('#memberLineId'))$('#memberLineId').value=lineId;if($('#memberPhone'))$('#memberPhone').value=phone;if($('#rememberLineId'))$('#rememberLineId').checked=true;renderMember();toast(r.message||'會員註冊成功')}catch(e){let msg=e?.message||'會員註冊失敗';if(unsupportedMemberRpc(e))msg='會員註冊後端尚未更新，請先聯絡頑夜客服協助。';if(err){err.textContent=msg;err.classList.remove('hidden')}toast(msg)}finally{if(b){b.disabled=false;b.textContent='建立會員並登入'}}}
async function refreshMember(){if(!S.memberToken)return null;try{const r=await memberRefreshRpc();persistMember(r);(r.preferences?.favorites||r.data?.preferences?.favorites||[]).forEach(x=>S.favorites.add(String(x.id||x.targetId)));saveFav();renderMember(MEMBER_VIEW);return r}catch(e){S.member=null;S.memberToken='';localStorage.removeItem('wanye:memberToken');localStorage.removeItem('wanye:memberCache');renderMember();throw e}}
async function memberLogout(){try{if(S.memberToken)await rpcWrite('memberPortalLogoutV280',[S.memberToken])}catch(e){}S.member=null;S.memberToken='';localStorage.removeItem('wanye:memberToken');localStorage.removeItem('wanye:memberCache');localStorage.removeItem('wanye:memberContact');localStorage.removeItem('wanye:shopCheckoutProfile');renderMember();toast('已登出')}
function memberTab(type,btn){MEMBER_VIEW=type||'preorders';$$('[data-member-tab]').forEach(x=>x.classList.remove('on'));btn?.classList.add('on');renderMember(MEMBER_VIEW)}
async function initMember(){const remembered=localStorage.getItem('wanye:rememberLineId')||'',contact=readJson('wanye:memberContact',{})||{};if($('#memberLineId'))$('#memberLineId').value=remembered||contact.lineId||'';if($('#memberPhone'))$('#memberPhone').value=contact.phone||'';if($('#rememberLineId'))$('#rememberLineId').checked=!!(remembered||contact.lineId);if($('#memberRegisterName'))$('#memberRegisterName').value=contact.name||'';if($('#memberRegisterPhone'))$('#memberRegisterPhone').value=contact.phone||'';if($('#memberRegisterLineId'))$('#memberRegisterLineId').value=remembered||contact.lineId||'';renderMember();syncCounts();if(S.memberToken){refreshMember().catch(e=>{console.warn('member refresh failed',e?.message||e);toast('會員登入已失效，請重新登入')})}}
function openWish(){addGlobalUi();const modal=$('#productModal');if(!modal)return;modal.innerHTML=`<div class="wish-modal-shell"><button class="product-modal-close" type="button" data-close-ui>×</button><div class="wish-modal-head"><span class="wish-modal-kicker">WISH LIST</span><h2>我要許願</h2><p>商城找不到想要的商品？留下商品名稱、參考網址或預算，我們會依需求協助尋找。</p></div><div class="wish-modal-form"><label><span>想找的商品 <b>*</b></span><input id="wishName" placeholder="例如：寶可夢中心限定娃娃"></label><label><span>參考網址</span><input id="wishUrl" placeholder="商品網址、貼文網址（可不填）"></label><label><span>預算</span><input id="wishBudget" placeholder="預算金額（可不填）" inputmode="numeric"></label><label><span>其他需求</span><textarea id="wishNote" placeholder="版本、尺寸、角色、希望到貨時間等"></textarea></label><div class="wish-modal-note">${S.memberToken?'已登入會員，可直接送出。':'送出許願需要先登入會員。'}</div><button class="wish-submit-btn" type="button" data-wish-submit>送出許願</button></div></div>`;modal.classList.remove('hidden');$('.backdrop')?.classList.remove('hidden');document.body.classList.add('modal-open');setTimeout(()=>$('#wishName')?.focus(),30)}
async function submitWish(){if(!S.memberToken){toast('請先登入會員後再送出許願');setTimeout(()=>{location.href='./member.html'},450);return}const p={productName:$('#wishName')?.value.trim(),url:$('#wishUrl')?.value.trim(),budget:Number($('#wishBudget')?.value||0),note:$('#wishNote')?.value.trim()};if(!p.productName)return toast('請輸入想找的商品');const b=$('[data-wish-submit]');if(b){b.disabled=true;b.textContent='送出中…'}try{const r=await rpcWrite('submitPublicV28Wish',[S.memberToken,S.deviceId,p]);toast(r?.message||'許願已送出');closeUi()}catch(e){toast(e.message||'送出失敗');if(b){b.disabled=false;b.textContent='重新送出'}}}

let SHOP_MORE_LOADER_STATE_V281202={shownAt:0};
function showShopMoreLoaderV281202(){
  const el=$('#shopMoreLoader');if(!el)return;
  SHOP_MORE_LOADER_STATE_V281202.shownAt=Date.now();
  el.classList.add('is-show');el.setAttribute('aria-hidden','false');
}
async function hideShopMoreLoaderV281202(){
  const el=$('#shopMoreLoader');if(!el)return;
  // v28.12.18: load-more usually serves from the local index in a few milliseconds, so a
  // 420ms floor on this spinner was most of the wait the visitor felt when paging.
  const remain=Math.max(0,120-(Date.now()-SHOP_MORE_LOADER_STATE_V281202.shownAt));
  if(el.classList.contains('is-show')&&remain)await new Promise(r=>setTimeout(r,remain));
  el.classList.remove('is-show');el.setAttribute('aria-hidden','true');
}
async function shopMore(){
  if(!S.hasMore)return;
  const b=$('#shopMore');
  if(b){b.disabled=true;b.textContent='載入更多商品…'}
  try{
    // The head file already holds the next pages of the default view.
    let snap=S.shopIndex?staticShopData(shopQuery(Number(S.nextOffset||0))):null;
    if(!snap||S.shopIndex.partialTotal&&(!shopPlainV281223(shopQuery(0))||S.sort!=='new'||snap.items.length<PAGE_SIZE)){await ensureShopLocalReadyV28121418();snap=staticShopData(shopQuery(Number(S.nextOffset||0)))}
    applyShopData(snap,false);
  }catch(e){
    console.warn('[shop] local load-more fallback',e);
    await fetchShop(false);
  }finally{
    if(b){b.disabled=false;b.textContent=S.hasMore?'載入更多商品':'載入完成';b.style.display=S.hasMore?'inline-flex':'none'}
  }
}
function initFollow(){const e=$('#homeFollow');if(e)e.innerHTML=['寶可夢','航海王','戰鬥陀螺','三麗鷗'].map(x=>`<a class="chip" href="./shop.html?ip=${encodeURIComponent(x)}">＋ ${x}</a>`).join('')}
async function registerSW(){return true}
window.WANYE={memberLogin,memberRegister,showAuth,memberLogout,memberTab,openWish,submitWish,shopMore,openSearch,openCart,openProduct,openDraw,submitOnlineOrder,openActivitySignup,submitActivitySignup,openJapanProxyReservation,submitJapanProxyReservation,updateJapanProxyEstimate:updateJapanProxyEstimateV281039};
document.addEventListener('DOMContentLoaded',()=>{bindGlobal();initFollow();registerSW();const p=document.body.dataset.page,immediate=(p==='online'&&$('#onlineGrid .draw-card'))||(p==='home'&&($('#homeKujiGrid .draw-card')||$('#homeEvents .activity-card')))||(p==='member'&&!!S.member);if(!immediate&&p!=='shop')showPageLoader(p);else hidePageLoader();const run=p==='home'?initHome:p==='shop'?initShop:p==='kuji'?initKuji:p==='online'?initOnline:p==='activities'?initActivities:p==='member'?initMember:null;const done=()=>{hidePageLoader();idleTask(warmShopCache);if(p==='home')setTimeout(()=>showDailyKujiIfNeeded(false),420)};if(run)Promise.resolve(run()).catch(e=>{console.error(e);if(!(p==='shop'&&$('#shopGrid .product-card')))toast('部分資料載入失敗')}).finally(done);else done();syncCounts()});
})();