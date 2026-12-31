const release='30478CD2C7526952', files=["scene.js?v=BAF06DAF62","run.js?v=0BCF1F7D7A","fallback.js?v=3792199EC5","journey.js?v=299D2FC517","encounters.js?v=E4CB343EB9","post.js?v=333C2C145C","three.js?v=13767D3750","trail-portrait.jpg","trail-wide.jpg","spruce.png","lunar.jpg","postmark.svg","paw.png","icon-192.png?paw=E1B42A7709","icon-512.png?paw=B47FDFB78C","maskable-512.png?paw=E6D0F3E081","apple-touch-icon.png","site.webmanifest"]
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
  const response=await fetch(url(file),{cache:'reload'})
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
 addr.search='';addr.hash=''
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

