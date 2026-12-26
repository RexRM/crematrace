/* CremaTrace offline cache.
   Network first, so a new build is picked up the moment there is a connection;
   the cache is only used when the network cannot answer. */
const C='crematrace-v151',FILES=['./','./index.html','./manifest.json','./icon.png',
  './snd/grinder.m4a','./snd/pour.m4a','./snd/beans.m4a'];
const key=u=>new URL(u,self.location).pathname;
self.addEventListener('install',e=>{self.skipWaiting();
  e.waitUntil((async()=>{const c=await caches.open(C);
    /* stored under the same key the fetch handler looks up, or the pre-cache is never found */
    await Promise.all(FILES.map(async f=>{
      try{const r=await fetch(f,{cache:'reload'});
        if(r&&r.status===200)await c.put(key(f),r)}catch{}}))})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==C)await caches.delete(k);
  await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==self.location.origin)return;
  /* audio and video ask for byte ranges; a worker cannot answer those, so let them through */
  if(r.headers.has('range'))return;
  /* the update check has to reach the site or fail: the saved copy would always say it is up to date */
  if(u.searchParams.has('check'))return;
  e.respondWith((async()=>{
    /* GitHub Pages lets a page sit in Chrome's own cache for ten minutes; the shell must
       come from the network every launch or a new build goes unseen */
    const shell=r.mode==='navigate'||/\.(html|js|json)$|\/$/.test(u.pathname);
    try{const res=await fetch(shell?new Request(r.url,{cache:'reload'}):r);
      if(res&&res.status===200&&res.type==='basic'){
        const c=await caches.open(C);
        try{await c.put(key(r.url),res.clone())}catch{}}
      return res}
    catch(err){const c=await caches.open(C);
      const hit=await c.match(key(r.url));
      if(hit)return hit;
      if(r.mode==='navigate'){const h=await c.match('/crematrace/index.html')||await c.match(key('./index.html'));
        if(h)return h}
      return Response.error()}})())});
