const CACHE='playnight-fast-v281240a';
const CORE=[
  './style.css?v=281129mobilelayout9',
  './frontend-core-v281217.css?v=281217speed2',
  './frontend-performance-v281217.js?v=281240a',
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