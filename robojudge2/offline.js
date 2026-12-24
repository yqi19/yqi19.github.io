import clips from './clips.js?v=35'
import {VIDEO_BASE} from './player.js?v=35'
const cacheName='rj2-pilot-35'
const status=text=>{const s=document.querySelector('[data-offline]');if(s)s.textContent=text}
let active=false
export async function prepare(){
 if(!('serviceWorker' in navigator)||!window.isSecureContext){status('Use HTTPS to save videos for offline review.');return}
 if(active){if(navigator.serviceWorker?.controller)status("6 examples ready offline");return}
 active=true
 status('Preparing six examples for offline use…')
 try{
  await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  const installed=await Promise.race([navigator.serviceWorker.ready,new Promise(ok=>setTimeout(()=>ok(null),50000))])
  if(!installed)throw Error()
  status('6 examples ready offline')
 }catch{status('Offline pack unavailable. Reopen this page online.');active=false}
}
export async function savePilot(button){
 const label=t=>button.textContent=t
 button.disabled=true
 try{
  const cache=await caches.open(cacheName)
  let complete=0
  const list=clips.slice()
  const download=async()=>{
   while(list.length){
    const clip=list.shift()
    for(const path of [VIDEO_BASE+clip.id+'.mp4','./media/'+clip.id+'.jpg']){
     const url=new URL(path,document.baseURI).href
     if(await cache.match(url))continue
     const r=await fetch(url,{credentials:'omit'})
     if(!r.ok||r.status===206)throw Error()
     await cache.put(url,r)
    }
    label('Saving videos · '+(++complete)+' / '+clips.length)
   }
  }
  await Promise.all([download(),download(),download()])
  label('100 pilot clips ready offline')
 }catch{label('Resume pilot download')}
 finally{button.disabled=false}
}
