(function(){
'use strict';
var D=document,W=window;
var idle=W.requestIdleCallback||function(fn){return setTimeout(function(){fn({timeRemaining:function(){return 0},didTimeout:true})},350)};
var seenPrefetch=new Set();
var routeAssets={
  'index.html':[
    ['./ui-v281114.css?v=281114','style'],['./ui-home-group-v281211.css?v=281211','style'],['./ui-group-fix-v281213.css?v=281219','style'],
    ['./app-v281117-home.js?v=281217speed5','script'],['./home-group-v281211.js?v=281207freshsync1','script'],['./home-rate-v281129.js?v=281207remainfix2','script']
  ],
  'shop.html':[
    ['./ui-v281105.css?v=281129p','style'],['./app-v281214-shopcategories.js?v=281217speed5','script']
  ],
  'member.html':[
    ['./ui-v281105.css?v=281129p','style'],['./member-v281212.css?v=28121510','style'],['./app-v281212-member.js?v=281217speed5','script']
  ],
  'online.html':[
    ['./ui-v281108.css?v=281108','style'],['./ui-online-clean-v281210.css?v=281129c','style'],['./ui-group-fix-v281213.css?v=281219','style'],
    ['./app-v281108.js?v=281217speed5','script'],['./online-group-v281213.js?v=281208fastkuji1','script']
  ],
  'activities.html':[
    ['./ui-v281029.css?v=281029','style'],['./app-v281029.js?v=281217speed5','script']
  ],
  'kuji.html':[
    ['./ui-v281029.css?v=281029','style'],['./app-v281207-kujisyncfix.js?v=281217speed5','script']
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
function prefetchRoute(url){
  if(!url)return;
  prefetchUrl(url,'document');
  try{
    var u=new URL(url,location.href),name=u.pathname.split('/').pop()||'index.html';
    (routeAssets[name]||[]).forEach(function(x){prefetchUrl(new URL(x[0],location.href).href,x[1])});
  }catch(e){}
}
function intentPrefetch(e){
  var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
  var u=isLocalHtml(a);
  if(u)prefetchRoute(u);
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
  (map[p]||[]).forEach(function(h){try{prefetchRoute(new URL(h,location.href).href)}catch(e){}});
}
function registerFastCache(){
  try{
    if('serviceWorker' in navigator){
      navigator.serviceWorker.register('./sw-v281217.js?v=281217speed5').catch(function(e){console.warn('[perf] service worker skipped',e)});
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
  var kuji=D.querySelector('#dailyKujiOverlay [data-daily-kuji-close]');
  if(visible(kuji)){kuji.click();e.preventDefault();return}
  var sels=['.product-modal:not(.hidden) [data-close-ui]','.online-modal:not(.hidden) [data-close-ui]',
            '.cart-drawer:not(.hidden) [data-close-ui]','.global-search:not(.hidden) [data-close-ui]',
            '.backdrop:not(.hidden)[data-close-ui]'];
  for(var i=0;i<sels.length;i++){
    var el=D.querySelector(sels[i]);
    if(el&&(visible(el)||el.classList.contains('backdrop'))){el.click();e.preventDefault();return}
  }
}
function init(){
  registerFastCache();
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