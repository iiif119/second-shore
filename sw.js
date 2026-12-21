/* Cache only this exhibition's public static files. A PDF never becomes part of the lecture cache. */
const scope=new URL(self.registration.scope)
const prefix='shore-'+scope.pathname+'-'
const CACHE=prefix+'72c27c5b5fa7d7'
const root=scope.href
const valid=(r,doc=false)=>r.status===200&&!r.redirected&&r.type!=='opaque'&&(/text\/html/i.test(r.headers.get('content-type')||'')===doc)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 const response=await fetch(root,{cache:'reload'})
 if(!valid(response,true)||!(await response.clone().text()).includes('name="author"')||!(await response.clone().text()).includes('"version":"72c27c5b5fa7d7"'))throw Error('Version mismatch')
 await cache.put(root,response)
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const k of await caches.keys())if(k!==CACHE&&k.startsWith(prefix))await caches.delete(k)
})()))
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url)
 if(q.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||q.headers.has('range'))return
 const rel=u.pathname.slice(scope.pathname.length)
 if(q.mode==='navigate'&&(rel===''||rel==='index.html')){
  e.respondWith((async()=>{
   const cached=await caches.match(root,{cacheName:CACHE})
   if(!cached)return fetch(q)
   const online=fetch(q,{cache:'no-cache'}).then(res=>valid(res,true)?res:cached).catch(()=>cached)
   return Promise.race([online,new Promise(ok=>setTimeout(()=>ok(cached),1300))])
  })())
  return
 }
 if(!/^assets\/(?:(?:fast|thumb|sections)\/[\w.-]+\.(?:svg|webp|js)|[\w.-]+\.(?:js|svg|woff2|css))$/.test(rel))return
 if(u.searchParams.has('retry'))u.searchParams.delete('retry')
 const key=u.href
 e.respondWith((async()=>{
  const c=await caches.open(CACHE)
  const cached=await c.match(key)
  if(cached)return cached
  const r=await fetch(q)
  if(valid(r)){try{await c.put(key,r.clone())}catch{}}
  return r
 })())
})
