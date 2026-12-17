// Retired service worker. The site now uses sw-v281217.js (registered by frontend-performance-v281217.js).
// This stub only clears old caches and unregisters itself so returning visitors move to the current version.
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil((async function(){
  try{var ks=await caches.keys();await Promise.all(ks.map(function(k){return caches.delete(k)}))}catch(_){}
  try{await self.registration.unregister()}catch(_){}
})())});
