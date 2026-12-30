/* 日本代購拍照頁專用：沒網路也打得開。只管 japan-cam.html，不影響官網其他頁。 */
const NAME='japan-cam-281493a',FILES=['./japan-cam.html','./config.js?v=281440a','./gas-bridge.js?v=281485a','./vendor/facets.js?v=281493a','./japan-cam-v281276.js?v=281493a','./assets/logo.png?v=281240a'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('japan-cam-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(NAME),hit=await c.match(r,{ignoreSearch:r.mode==='navigate'});
    // 頁面本身先試網路（最多等 3 秒），才拿得到新版；其他檔案有版本號，直接用存好的
    if(hit&&r.mode!=='navigate')return hit;
    const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),hit?3000:30000);
    try{const x=await fetch(r.mode==='navigate'?r.url:r,{signal:ctl.signal});if(x.ok&&r.mode==='navigate')c.put('./japan-cam.html',x.clone());return x}catch(err){if(hit)return hit;throw err}finally{clearTimeout(t)}})())});
