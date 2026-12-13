const version="7a0cc544460464",files=["index.html","manifest.webmanifest","style.css","icon.svg","icon-180.png","icon-192.png","icon-512.png","sky.png","sprites.png","stories.png","ASSET_LICENSES.md","src/adventure.js","src/audio.js","src/core.js","src/data.js","src/icons.js","src/main.js","src/play.js","src/profiles.js","src/samples.js","src/school.js","src/studio.js","audio/LICENSE.txt","audio/bass.mp3","audio/drums.mp3","audio/flute.mp3","audio/guitar.mp3","audio/harp.mp3","audio/piano.mp3","audio/pluck.mp3","audio/sax.mp3","audio/trumpet.mp3","audio/uke.mp3","audio/violin.mp3","audio/xylo.mp3","fonts/fredoka.txt","fonts/fredoka.woff2","fonts/nunito.txt","fonts/nunito.woff2","fonts/space-grotesk.txt","fonts/space-grotesk.woff2"]
const prefix='klangwerk-'+self.registration.scope+'-',name=prefix+version
const assets=files.map(f=>new URL(f,self.registration.scope).href)
const core=assets.filter(f=>!f.endsWith('.mp3'))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const target=await caches.open(name)
 await target.addAll(core.map(url=>new Request(url,{cache:'reload'})))
 // If a sound was present before updating, refresh it before releasing the old cache.
 for(const id of await caches.keys()){
  if(id===name||!id.startsWith(prefix))continue
  const previous=await caches.open(id)
  for(const url of assets.filter(x=>x.endsWith('.mp3'))){
   if(await previous.match(url))await target.add(new Request(url,{cache:'reload'}))
  }
 }
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==name)await caches.delete(old)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=e.request.mode==='navigate'&&new URL(e.request.url).pathname===new URL(self.registration.scope).pathname?assets[0]:e.request.url
 if(!assets.includes(url)||e.request.method!=='GET')return
 e.respondWith((async()=>{
  const cache=await caches.open(name),saved=await cache.match(url)
  if(saved)return saved
  const r=await fetch(url)
  if(r.ok&&r.status===200)await cache.put(url,r.clone())
  return r
 })())
})
self.addEventListener('message',e=>e.waitUntil((async()=>{
 const port=e.ports[0],cache=await caches.open(name)
 let bytes=0,count=0,missing=[]
 for(const url of assets){
  try{
   if(e.data==='download'&&!await cache.match(url))await cache.add(url)
   const r=await cache.match(url)
   if(!r)throw Error()
   bytes+=(await r.blob()).size
   count++
   if(e.data==='download')port.postMessage(count+' / '+assets.length+' Dateien')
  }catch{missing.push(url.split('/').pop())}
 }
 port.postMessage((missing.length?'Es fehlen noch '+missing.length+' Dateien · '+missing.join(', '):'Offline bereit · App und Instrumente')+' · '+(bytes/1048576).toFixed(1)+' MB gespeichert')
})()))
