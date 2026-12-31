const CACHE='playnight-fast-v281240a';
const CORE=[
  './style.css?v=281129mobilelayout9',
  './frontend-core-v281217.css?v=281269a',
  './frontend-performance-v281217.js?v=281498a',
  './assets/logo.png?v=281240a',
  './assets/ui-icons.svg'
];

self.addEventListener('install',event=>{
  self.skipWaiting();
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.allSettled(CORE.map(u=>cache.add(u)));
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('playnight-fast-')&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

function isStatic(req,url){
  if(url.origin!==self.location.origin)return false;
  if(req.destination==='style'||req.destination==='script'||req.destination==='image'||req.destination==='font')return true;
  return /\.(?:css|js|json|svg|png|jpe?g|webp|gif|woff2?)(?:$|\?)/i.test(url.pathname+url.search);
}

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(!isStatic(req,url))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(req);
    // Hourly data: take the published file, and the stored one only if the network is slow.
    if(cached&&/\/snapshot\/|\/shop-head-|\/closing-products-/.test(url.pathname)){
      const net=fetch(req).then(res=>{if(res&&res.ok){cache.put(req,res.clone());return res}return null}).catch(()=>null);
      event.waitUntil(net);
      return (await Promise.race([net,new Promise(r=>setTimeout(()=>r(null),1500))]))||cached;
    }
    const refresh=fetch(req).then(res=>{
      if(res&&res.ok&&res.type!=='opaque')cache.put(req,res.clone());
      return res;
    }).catch(()=>null);
    if(cached){
      event.waitUntil(refresh);
      return cached;
    }
    const fresh=await refresh;
    return fresh||new Response('',{status:504,statusText:'Offline'});
  })());
});
/* v28.14.27 新套組通知：推播本身不帶內容，收到後自己去問最新的套組 */
self.window=self;try{importScripts('./config.js?v=281440a')}catch(e){}
self.addEventListener('push',event=>{
  event.waitUntil((async()=>{
    let list=[];
    try{
      const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),20000),r=await fetch(self.WANWAN_GAS_EXEC_URL+'?bridge=jsonp&callback=n&args=%5B%5D&action=getPublicSiteV281260&t='+Date.now(),{signal:ctl.signal,credentials:'omit'}),x=await r.text();clearTimeout(t);
      const d=JSON.parse(x.slice(x.indexOf('(')+1,x.lastIndexOf(')')));list=JSON.parse(d.data.settings.new_sets||'[]').filter(s=>s.a>Date.now()-1800000).sort((a,b)=>b.a-a.a);
    }catch(e){}
    const s=list[0],to=!s?'./online.html?mode=timed':s.k==='ld'&&list.length===1?'./online.html?mode=timed&set='+encodeURIComponent(s.i):s.k==='ld'?'./online.html?mode=timed':'./online.html';
    await self.registration.showNotification(s?'新套組上線'+(list.length>1?'，共 '+list.length+' 套':''):'頑夜 TOY 通知',{body:s?s.t:'通知已開啟。有新套組上線會在這裡告訴你。',icon:'./assets/logo.png',tag:s?'set-'+s.a:'hello',data:{to}});
  })());
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();const to=new URL((event.notification.data||{}).to||'./online.html',self.location).href;
  event.waitUntil((async()=>{const l=await self.clients.matchAll({type:'window',includeUncontrolled:true});const w=l.find(c=>c.url===to);if(w)return w.focus();return self.clients.openWindow(to)})());
});
