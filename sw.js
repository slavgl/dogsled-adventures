const release='2F5D3B791C6E7CF9', files=["scene.js?v=DFCEC388ED","run.js?v=372F354993","fallback.js?v=217851F42F","journey.js?v=D3EB372F64","three.js?v=13767D3750","spruce.png","lunar.jpg","postmark.svg","site.webmanifest"]
// Only handle this game. Other GitHub Pages projects can share the origin.
const keyPrefix='dogsled-adventures-'
const cacheKey=keyPrefix+release
const url=file=>new URL(file,self.registration.scope).href
const home=url('./')
const shell=url('index.html?release='+release)
const paths=new Set(files.map(url))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const index=await fetch(shell,{cache:'no-store'})
 if(!index.ok||!(await index.clone().text()).includes('content="'+release+'"'))throw Error('Waiting for matching trail files')
 const cache=await caches.open(cacheKey)
 await Promise.all(files.map(async file=>{
  const response=await fetch(url(file))
  if(!response.ok)throw Error('Missing trail file')
  await cache.put(url(file),response)
 }))
 await cache.put(home,index)
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(keyPrefix)&&k!==cacheKey)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const addr=new URL(req.url)
 addr.search=''
 if(req.mode==='navigate'&&(addr.href===home||addr.href===url('index.html'))){
  event.respondWith((async()=>{
   const cache=await caches.open(cacheKey)
   try{
    const response=await fetch(req,{cache:'no-cache'})
    if(response.ok||response.status<500)return response
   }catch{}
   return await cache.match(home)||Response.error()
  })())
 }else if(paths.has(req.url)){
  event.respondWith(caches.open(cacheKey).then(async cache=>await cache.match(req)||fetch(req)))
 }
})

