// Small review files use a browser-local media URL. This also supports static
// servers that return the full file for a byte-range request.
const localFiles=new Map()
export async function loadMedia(video){
 const url=video.dataset.mediaSrc
 if(!url)return
 const small=/examples\/|RoboJudge2-Guide-|media\/s05/.test(url)
 const local=['localhost','127.0.0.1'].includes(location.hostname)
 let cached=null
 if(!small){
  try{cached=await (await caches.open('rj2-pilot-35')).match(new URL(url,document.baseURI).href)}catch{}
  if(!cached&&!local){video.src=url;return}
 }
 try{
  if(!localFiles.has(url)){
   const download=(cached?Promise.resolve(cached):fetch(url)).then(r=>{
    if(!r.ok)throw new Error('Media unavailable')
    return r.blob()
   }).then(blob=>URL.createObjectURL(blob))
   localFiles.set(url,download)
  }
  const src=await localFiles.get(url)
  if(video.isConnected)video.src=src
  if(!small && localFiles.size>9){
   const key=localFiles.keys().next().value
   localFiles.get(key).then(old=>URL.revokeObjectURL(old)).catch(()=>{})
   localFiles.delete(key)
  }
 }catch{
  localFiles.delete(url)
  if(video.isConnected)video.src=url
 }
}
