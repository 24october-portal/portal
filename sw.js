const CACHE='portal-v40';
const ASSETS=['./','./index.html','./data.json','./manifest.json','./icon-192.png','./icon-512.png','./favicon-32.png','./apple-touch-icon.png','./portal-video-poster.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).catch(()=>{}));});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  if(u.pathname.endsWith('.mp4'))return; // let the browser stream/seek video directly
  // page + data: network first, cache as offline fallback
  if(req.mode==='navigate'||req.destination==='document'||u.pathname.endsWith('.html')||u.pathname.endsWith('data.json')){
    e.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
      const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));return res;
    }).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
    return;
  }
  // static assets: cache first
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{
    const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));return res;
  }).catch(()=>r)));
});
