// Only an explicit submission creates an outbox entry. Local typing never uploads.
const local=['localhost','127.0.0.1'].includes(location.hostname)
export const host=local&&location.pathname.startsWith('/annotate/')?location.origin:local?'http://127.0.0.1:8853':'https://robojudge2-reviews-yqi19.valiantgrape256.chatgpt.site'
const pending='rj2-outbox-v1:',last='rj2-receipt-v1:',running=new Map()
const transient=new Map()
const uuid=()=>crypto.randomUUID()
const storage=(k,fallback=null)=>{try{return localStorage.getItem(k)??fallback}catch{return fallback}}
const safeSave=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}}
function client(){
 const k='rj2-installation-id'
 const cid=storage(k)||uuid()
 safeSave(k,cid)
 return cid
}
const stateKey=row=>last+JSON.stringify([row.kind,row.reviewer,row.example_id])
function entries(){
 const out=new Map(transient)
 try{for(const k of Object.keys(localStorage))if(k.startsWith(pending)){
  try{const item=JSON.parse(localStorage.getItem(k));if(item?.submission&&item?.record)out.set(item.submission,item)}catch{}
 }}catch{}
 return [...out.values()]
}
export function status(row){
 const key=stateKey(row)
 if(entries().some(o=>stateKey(o.record)===key))return 'Pending upload'
 const receipt=storage(key)
 return receipt?'Last receipt · '+receipt.slice(0,8):''
}
let notice=''
function exportPending(){
 const a=document.createElement('a')
 const lines=entries().map(e=>JSON.stringify({...e.record,submission:e.submission})+'\n')
 a.href=URL.createObjectURL(new Blob(lines,{type:'application/x-ndjson'}))
 a.download='RoboJudge2-pending-'+new Date().toISOString().slice(0,10)+'.jsonl'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
}
function draw(message=''){
 const rows=entries()
 let node=document.querySelector('#upload-queue')
 if(!rows.length){notice='';node?.remove();return}
 if(!node){
  node=document.createElement('div')
  node.id='upload-queue';node.className='cloud-warning'
  node.innerHTML='<span role="status"></span><button type="button" class="btn tiny">Retry upload</button><button type="button" class="btn tiny" data-backup>Download pending</button>'
  node.querySelector('[data-backup]').onclick=exportPending
  node.querySelector('button').onclick=()=>retryAll()
  document.body.prepend(node)
 }
 node.querySelector('span').textContent=message||notice||rows.length+' pending upload'+(rows.length===1?'':'s')+' on this browser. Keep your local copy.'
 node.querySelector('button').disabled=running.size>0
}
export function stageSubmission(record){
 // Preserve the ID across network failures and repeated confirmations of the same draft.
 const signature=r=>JSON.stringify([r.kind,r.example_id,r.reviewer,r.human_answers,r.review_note,r.watched,r.plays])
 const item=entries().find(e=>signature(e.record)===signature(record))||{submission:uuid(),client:client(),record}
 const durable=safeSave(pending+item.submission,JSON.stringify(item))
 if(!durable)transient.set(item.submission,item)
 draw('Sending your review…')
 return item
}
export async function send(item){
 const id=item.submission
 if(running.has(id))return running.get(id)
 const promise=(async()=>{
  const limit=new AbortController(),timer=setTimeout(()=>limit.abort(),30000)
  try{
   if(!navigator.onLine)throw Error('Offline')
   if(!local&&location.origin!==host){
    // Do not send names or answers to a sign-in page. Wait for a reachable API.
    const health=await fetch(host+'/api/health',{credentials:'omit',redirect:'error',signal:limit.signal,cache:'no-store'}).catch(()=>null)
    if(!health?.ok||!(await health.json().catch(()=>null))?.ok)throw Error('Team access required or service offline. Keep this JSONL for coordinator import.')
   }
   const response=await fetch(host+'/api/submit',{method:'POST',credentials:'same-origin',redirect:'error',signal:limit.signal,headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...item,invite:sessionStorage.getItem('rj2-invite')||undefined})})
   const saved=await response.json().catch(()=>null)
   if(!response.ok||saved?.ok!==true||saved.receipt!==id){
    if(saved?.queued&&saved.receipt===id)throw Error('Archive pending. The team has a copy. Retry to confirm the private archive.')
    if(response.status===403&&saved?.error?.includes('invitation')){
     const code=prompt('Enter your reviewer invitation code.')
     if(code?.trim())sessionStorage.setItem('rj2-invite',code.trim())
     throw Error('Check the invitation code, then retry.')
    }
    if(response.status===422&&saved?.error){
     try{localStorage.removeItem(pending+id)}catch{}
     transient.delete(id)
     throw Error('Not submitted. '+saved.error)
    }
    throw Error('Upload failed. Check your connection and retry.')
   }
   notice=''
   safeSave(stateKey(item.record),id)
   try{localStorage.removeItem(pending+id)}catch{}
   transient.delete(id)
   window.dispatchEvent(new CustomEvent('rj-uploaded',{detail:{record:item.record,id}}))
   return id
  }finally{clearTimeout(timer)}
 })()
 running.set(id,promise)
 draw('Sending your review…')
 try{return await promise}
 catch(error){
  notice=error.message.startsWith('Team access required')||error.message.startsWith('Not submitted.')||error.message.includes('invitation')||error.message.startsWith('Archive pending.')?error.message:
   transient.has(id)?'Browser storage is full. Download pending reviews before closing.':
   !navigator.onLine?'Offline · Saved on this device. Reconnect and reopen this site to upload.':
   'Upload pending · Check your connection and team access. Keep your JSONL backup for the coordinator.'
  throw Error(notice)
 }finally{running.delete(id);draw()}
}
async function retryAll(){
 for(const item of entries()){
  try{await send(item)}
  catch(e){draw(e.message);return}
 }
 draw()
}
export function watchUploads(notify){
 window.addEventListener('online',retryAll)
 window.addEventListener('offline',()=>draw('Offline · Saved on this device. Reopen this site when connected.'))
 window.addEventListener('storage',e=>{if(e.key?.startsWith(pending))draw()})
 window.addEventListener('rj-uploaded',e=>{
  const row=e.detail.record
  if(row.kind==='example_review'){
   const key='rj2-review-en-33-'+encodeURIComponent(row.reviewer)+'-'+row.example_id+'-confirmed'
   safeSave(key,JSON.stringify({...row,receipt:e.detail.id}))
  }
  const spot=document.querySelector('[data-receipt]')
  if(spot&&spot.dataset.receipt===row.example_id)spot.textContent=status(row)
  notify('Submitted · Receipt '+e.detail.id.slice(0,8))
 })
 draw()
 if(entries().length){if(navigator.onLine)retryAll();else draw('Offline · Saved on this device. Reopen this site when connected.')}
}
