/* CremaTrace offline cache.
   Network first, so a new build is picked up the moment there is a connection;
   the cache is only used when the network cannot answer. */
const C='crematrace-v3',FILES=['./','./index.html','./manifest.json','./icon.png',
  './snd/beans.m4a','./snd/grinder.m4a','./snd/load.m4a','./snd/pour.m4a','./snd/beep.m4a','./snd/on.m4a','./snd/tamp.m4a'];
const key=u=>new URL(u).pathname;
self.addEventListener('install',e=>{self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==C)await caches.delete(k);
  await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==self.location.origin)return;
  e.respondWith((async()=>{
    try{const res=await fetch(r);
      if(res&&res.ok&&res.type==='basic'){const c=await caches.open(C);await c.put(key(r.url),res.clone())}
      return res}
    catch(err){const c=await caches.open(C);
      return await c.match(key(r.url))||await c.match('./index.html')||Response.error()}})())});
