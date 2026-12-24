/* Offline support for Chery's Haven. Newest version when online, saved copy when offline. */
const CACHE='cherys-haven-v12.5';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const old=(await caches.keys()).filter(n=>n.startsWith('cherys-haven-')&&n!==CACHE);await Promise.all(old.map(n=>caches.delete(n)));await self.clients.claim();
 // someone still looking at an older version gets the new one straight away
 if(old.length)for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{})})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE),have=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  if(!have)return net.catch(async()=>(e.request.mode==='navigate'&&await c.match('./index.html'))||Response.error());
  net.catch(()=>{});return Promise.race([net.then(r=>r.ok?r:have).catch(()=>have),new Promise(r=>setTimeout(()=>r(have.clone()),4000))])})())});
