(function(){
'use strict';
var D=document,W=window;
var idle=W.requestIdleCallback||function(fn){return setTimeout(function(){fn({timeRemaining:function(){return 0},didTimeout:true})},350)};
var seenPrefetch=new Set();
var routeAssets={
  'index.html':[
    ['./ui-v281114.css?v=281223a','style'],['./ui-home-group-v281211.css?v=281211','style'],['./ui-group-fix-v281213.css?v=281219','style'],
    ['./app-v281117-home.js?v=281223a','script'],['./home-group-v281211.js?v=281223a','script'],['./home-rate-v281129.js?v=281223a','script']
  ],
  'shop.html':[
    ['./ui-v281114.css?v=281223a','style'],['./app-v281214-shopcategories.js?v=281223a','script']
  ],
  'member.html':[
    ['./ui-v281114.css?v=281223a','style'],['./member-v281212.css?v=28121510','style'],['./app-v281212-member.js?v=281223a','script']
  ],
  'online.html':[
    ['./ui-v281114.css?v=281223a','style'],['./ui-online-clean-v281210.css?v=281129c','style'],['./ui-group-fix-v281213.css?v=281219','style'],
    ['./app-v281108.js?v=281223a','script'],['./online-group-v281213.js?v=281223a','script']
  ],
  'activities.html':[
    ['./ui-v281114.css?v=281223a','style'],['./app-v281029.js?v=281223a','script']
  ],
  'kuji.html':[
    ['./ui-v281114.css?v=281223a','style'],['./app-v281207-kujisyncfix.js?v=281223a','script']
  ]
};

function isLocalHtml(a){
  if(!a||!a.href)return null;
  try{
    var u=new URL(a.href,location.href);
    if(u.origin!==location.origin)return null;
    if(!/\.html(?:$|\?)/i.test(u.pathname+u.search))return null;
    return u.href;
  }catch(e){return null}
}
function prefetchUrl(url,as){
  if(!url)return;
  var key=String(as||'document')+'|'+url;
  if(seenPrefetch.has(key))return;
  seenPrefetch.add(key);
  var l=D.createElement('link');
  l.rel='prefetch';l.as=as||'document';l.href=url;
  D.head.appendChild(l);
}
// v28.12.17: this used to pull the next two pages' whole script and style sets on idle,
// so every shop visitor downloaded member's and home's bundles whether or not they ever
// opened them (~90KB gzipped). Idle now warms the document only; the page-specific assets
// are fetched when the visitor actually reaches for a link.
function prefetchRoute(url,withAssets){
  if(!url)return;
  prefetchUrl(url,'document');
  if(!withAssets)return;
  try{
    var u=new URL(url,location.href),name=u.pathname.split('/').pop()||'index.html';
    (routeAssets[name]||[]).forEach(function(x){prefetchUrl(new URL(x[0],location.href).href,x[1])});
  }catch(e){}
}
function intentPrefetch(e){
  var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
  var u=isLocalHtml(a);
  if(u)prefetchRoute(u,true);
}
function optimizeImages(root){
  var imgs=(root&&root.querySelectorAll?root:D).querySelectorAll('img:not([data-perf-image])');
  var vh=W.innerHeight||800, high=0;
  imgs.forEach(function(img){
    img.setAttribute('data-perf-image','1');
    if(!img.getAttribute('decoding'))img.decoding='async';
    var critical=img.closest('.site-header,.home-banner-slide.is-active,.product-modal-main')||img.loading==='eager'||img.getAttribute('fetchpriority')==='high';
    if(critical){
      if(high<3&&!img.getAttribute('fetchpriority')){img.setAttribute('fetchpriority','high');high++}
      return;
    }
    var r;
    try{r=img.getBoundingClientRect()}catch(e){}
    if(!r||r.top>vh*1.15||r.bottom<0){
      if(!img.getAttribute('loading'))img.loading='lazy';
      if(!img.getAttribute('fetchpriority'))img.setAttribute('fetchpriority','low');
      img.setAttribute('data-perf-lazy','1');
    }
  });
}
function deferBelowFold(){
  var vh=W.innerHeight||800;
  var nodes=D.querySelectorAll('main .section, main section, .footer, #shopGrid, #onlineGrid, #japanGrid, #homeProducts, #homeClosingPreviewGrid, #homeKujiGrid, #kujiGrid');
  nodes.forEach(function(el){
    if(el.classList.contains('perf-auto-section')||el.classList.contains('perf-auto-grid'))return;
    var r;try{r=el.getBoundingClientRect()}catch(e){}
    if(!r||r.top<vh*1.2)return;
    if(/grid/i.test(el.id||'')||el.classList.contains('product-grid')||el.classList.contains('draw-grid'))el.classList.add('perf-auto-grid');
    else el.classList.add('perf-auto-section');
  });
}
function idleRoutePrefetch(){
  try{
    if(navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||'')))return;
  }catch(e){}
  var p=location.pathname.split('/').pop()||'index.html';
  var map={
    'index.html':['./shop.html','./online.html'],
    'shop.html':['./member.html','./index.html'],
    'online.html':['./kuji.html','./shop.html'],
    'kuji.html':['./online.html','./shop.html'],
    'member.html':['./shop.html'],
    'activities.html':['./index.html','./shop.html']
  };
  (map[p]||[]).forEach(function(h){try{prefetchRoute(new URL(h,location.href).href,false)}catch(e){}});
}
function registerFastCache(){
  try{
    if('serviceWorker' in navigator){
      navigator.serviceWorker.register('./sw-v281217.js?v=281223a').catch(function(e){console.warn('[perf] service worker skipped',e)});
    }
  }catch(e){}
}
function visible(el){
  if(!el)return false;
  try{var r=el.getBoundingClientRect();return r.width>0&&r.height>0}catch(e){return false}
}
// v28.12.17: Esc closes whatever overlay is open, by triggering the page's own close control.
function closeTopOverlay(e){
  if(e.key!=='Escape'&&e.key!=='Esc')return;
  if(orderWrites>0)return;   // an order is being created: do not let Esc disturb the page
  var kuji=D.querySelector('#dailyKujiOverlay [data-daily-kuji-close]');
  if(visible(kuji)){kuji.click();e.preventDefault();return}
  var sels=['.shop-filter:not(.hidden) .shop-filter-panel [data-close-filter]','.product-modal:not(.hidden) [data-close-ui]','.online-modal:not(.hidden) [data-close-ui]',
            '.cart-drawer:not(.hidden) [data-close-ui]','.global-search:not(.hidden) [data-close-ui]',
            '.backdrop:not(.hidden)[data-close-ui]'];
  for(var i=0;i<sels.length;i++){
    var el=D.querySelector(sels[i]);
    if(el&&(visible(el)||el.classList.contains('backdrop'))){el.click();e.preventDefault();return}
  }
}
// v28.12.22: on a phone, Back with a product or the cart open used to leave the shop. The
// first window opened adds one history step; Back then closes the window. A window closed
// with its own button leaves that step behind, so a Back with nothing open passes over it.
var OVERLAYS='.shop-filter,.product-modal,.online-modal,.cart-drawer,.global-search';
function overlayOpen(){return Array.prototype.some.call(D.querySelectorAll(OVERLAYS),function(e){return !e.classList.contains('hidden')&&visible(e)})}
function initBackCloses(){
  if(!W.MutationObserver||!history.pushState)return;
  // Shared with the shop's filters, which move the address themselves.
  var B=W.WANYE_BACK={step:!!(history.state&&history.state.wanyeOverlay),url:location.href};
  function check(){if(!B.step&&overlayOpen()){B.step=true;try{history.pushState({wanyeOverlay:1},'')}catch(e){B.step=false}}}
  var mo=new MutationObserver(check);
  function watch(){D.querySelectorAll(OVERLAYS).forEach(function(e){if(!e.__backWatch){e.__backWatch=1;mo.observe(e,{attributes:true,attributeFilter:['class']})}});check()}
  watch();new MutationObserver(watch).observe(D.body,{childList:true});
  W.addEventListener('popstate',function(){
    var was=B.url,moved=location.href!==was;B.url=location.href;
    if(!B.step)return;
    if(orderWrites>0){try{history.pushState({wanyeOverlay:1},'',was);B.url=was}catch(e){}return}
    B.step=false;
    if(overlayOpen()){
      // Choices made inside the filter sheet stay chosen when Back closes it.
      if(moved){try{history.pushState({},'',was);B.url=was}catch(e){}}
      closeTopOverlay({key:'Escape',preventDefault:function(){}});
    }else if(!moved)history.back();
  });
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',function(){setTimeout(initBackCloses,0)});else setTimeout(initBackCloses,0);
// v28.12.17: orders go out through a hidden form and can take several seconds on a slow
// connection. Nothing used to cover the page while that happened, so an impatient customer
// could press送出 again or reload and create a second order. This blocks the page for the
// whole write, counts the seconds so it visibly looks alive, and warns before a reload.
var ORDER_WRITE=/^(submitShopCart|submitOnlineKuji|submitKujiGroup|submitActivity|submitMemberPreorder|submitGroupKuji)/i;
var orderWrites=0,orderOverlay=null,orderTimer=null,orderStartedAt=0;
function orderOverlayShow(){
  if(orderOverlay)return;
  orderStartedAt=Date.now();
  orderOverlay=D.createElement('div');
  orderOverlay.setAttribute('role','alertdialog');
  orderOverlay.setAttribute('aria-live','assertive');
  orderOverlay.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(10,18,40,.72);backdrop-filter:blur(3px)';
  orderOverlay.innerHTML='<div style="background:#fff;border-radius:18px;padding:26px 24px;max-width:320px;width:100%;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.3);font-family:inherit">'
    +'<div class="wanye-order-spin" style="width:38px;height:38px;margin:0 auto 16px;border:3px solid #e3e9f4;border-top-color:#2f5bff;border-radius:50%"></div>'
    +'<div style="font-size:16px;font-weight:800;color:#11275c;line-height:1.5">訂單處理中</div>'
    +'<div style="font-size:13px;color:#5b6b89;margin-top:8px;line-height:1.7">請不要關閉或重新整理這個頁面。<br>系統正在建立訂單，完成後會自動顯示結果。</div>'
    +'<div data-order-elapsed style="font-size:12px;color:#8794ad;margin-top:12px;font-variant-numeric:tabular-nums">已等候 0 秒</div></div>';
  D.body.appendChild(orderOverlay);
  if(!D.getElementById('wanye-order-spin-css')){
    var st=D.createElement('style');st.id='wanye-order-spin-css';
    st.textContent='@keyframes wanyeOrderSpin{to{transform:rotate(360deg)}}.wanye-order-spin{animation:wanyeOrderSpin .9s linear infinite}@media (prefers-reduced-motion:reduce){.wanye-order-spin{animation-duration:2.4s}}';
    D.head.appendChild(st);
  }
  orderTimer=setInterval(function(){
    var el=orderOverlay&&orderOverlay.querySelector('[data-order-elapsed]');
    if(el)el.textContent='已等候 '+Math.round((Date.now()-orderStartedAt)/1000)+' 秒';
  },1000);
}
function orderOverlayHide(){
  if(orderTimer){clearInterval(orderTimer);orderTimer=null}
  if(orderOverlay&&orderOverlay.parentNode)orderOverlay.parentNode.removeChild(orderOverlay);
  orderOverlay=null;
}
function initOrderGuard(){
  window.addEventListener('wanye:rpc-write-start',function(e){
    if(!ORDER_WRITE.test(String(e&&e.detail&&e.detail.action||'')))return;
    orderWrites++;orderOverlayShow();
  });
  window.addEventListener('wanye:rpc-write-end',function(e){
    if(!ORDER_WRITE.test(String(e&&e.detail&&e.detail.action||'')))return;
    orderWrites=Math.max(0,orderWrites-1);
    if(!orderWrites)orderOverlayHide();
  });
  window.addEventListener('beforeunload',function(e){
    if(orderWrites>0){e.preventDefault();e.returnValue='訂單還在處理中，離開可能造成重複下單。'}
  });
}
function init(){
  registerFastCache();
  initOrderGuard();
  D.addEventListener('keydown',closeTopOverlay);
  D.addEventListener('pointerover',intentPrefetch,{passive:true,capture:true});
  D.addEventListener('touchstart',intentPrefetch,{passive:true,capture:true});
  optimizeImages(D);
  idle(function(){deferBelowFold();idleRoutePrefetch()},{timeout:1600});
  var mo=new MutationObserver(function(list){
    idle(function(){
      list.forEach(function(m){m.addedNodes&&m.addedNodes.forEach(function(n){if(n.nodeType===1){if(n.matches&&n.matches('img'))optimizeImages(n.parentNode||D);else optimizeImages(n)}})});
    },{timeout:1200});
  });
  if(D.body)mo.observe(D.body,{childList:true,subtree:true});
  W.addEventListener('pageshow',function(e){if(e.persisted){D.documentElement.classList.add('perf-bfcache-restored');}});
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();