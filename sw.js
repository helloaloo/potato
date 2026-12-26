self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
// Network only for checkout, delivery and personal data.
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url)
 if(event.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL('assets/images/',self.registration.scope).pathname))return
 event.respondWith(caches.open('ha-product-images-1').then(async cache=>{
  const saved=await cache.match(event.request)
  if(saved)return saved
  const r=await fetch(event.request)
  if(r.ok)await cache.put(event.request,r.clone()).catch(()=>{})
  return r
 }).catch(()=>fetch(event.request)))
})
