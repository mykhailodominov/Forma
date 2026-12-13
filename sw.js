const CACHE='forma-v1.3.0';
const ASSETS=['./','./index.html','./style.css','./app.js','./training.js','./exercise-media.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Network-first: online users always get the newest files; offline falls back to the cache.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const network=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('timeout')),4000);
    fetch(e.request,{cache:'no-cache'}).then(r=>{clearTimeout(timer);resolve(r)},err=>{clearTimeout(timer);reject(err)});
  });
  e.respondWith(network.then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(c=>c||caches.match('./index.html'))));
});
