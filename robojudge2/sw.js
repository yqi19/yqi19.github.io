// Cache only public application assets. Never cache submissions or private results.
const version='rj2-shell-35-1'
const scope=self.registration.scope
const page=new URL('index.html',scope).href
const demos=['spoon','lift','moka','hanger','carrot','dresser']
const modules='admin agreement app clips cloud criteria forms i18n lang media-source model-data offline player prompts qa-fields qa review rubric sheet spatial store timeline training'.split(' ')
const core=[
 'index.html','training.html','style.css?v=35','RoboJudge2-Quick-Guide.pdf','RoboJudge2-Guide-EN.mp4?v=34',
 'examples/spoon-landed.jpg',...modules.map(x=>x+'.js?v=35'),
 ...demos.flatMap(d=>['.mp4','-first.jpg','-ref.jpg'].map(ext=>'examples/'+d+ext))
].map(s=>new URL(s,scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(core.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('rj2-shell-')&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(scope))return
 const u=new URL(req.url)
 const clean=u.origin+u.pathname
 const nav=req.mode==='navigate'
 const entry=clean===scope||clean===page
 const key=entry?page:clean===scope+'training.html'?clean:req.url
 if(clean.startsWith(scope+'media/')&&clean.endsWith('.jpg')){
  event.respondWith(caches.open('rj2-pilot-35').then(c=>c.match(req)).then(r=>r||fetch(req)))
  return
 }
 if(!core.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  if(nav){
   try{const response=await fetch(req);if(response.ok)return response}catch{}
  }
  const item=await cache.match(key)
  if(item&&nav&&item.redirected)return new Response(item.body,{headers:item.headers,status:item.status})
  return item||fetch(req)
 })())
})
