"use client"
import {useMemo,useRef,useState} from 'react'

type Row={saved:number,idx:number,submission:string,received:number,clip:string,reviewer:string,physical:number,instruction:number,decision:string,payload?:string}
export default function Page(){
 const [key,setKey]=useState(''),[authorized,setAuthorized]=useState(false)
 const [state,setState]=useState(''), [busy,setBusy]=useState(false)
 const [queue,setQueue]=useState('example_review'),[data,setData]=useState<Row[]>([])
 const [term,setTerm]=useState(''),[latest,setLatest]=useState(true)
 const cycle=useRef(0)
 const filter=(rows:Row[])=>{
  const seen=new Set<string>()
  return rows.slice().reverse().filter(r=>{
   const id=JSON.stringify([r.reviewer,r.clip])
   if(latest&&seen.has(id))return false
   seen.add(id)
   return [r.reviewer,r.clip,r.submission].some(v=>v.toLowerCase().includes(term.trim().toLowerCase()))
  })
 }
 const selected=useMemo(()=>filter(data),[data,term,latest])
 async function read(name:string,download=false,message=''){
  const ticket=++cycle.current
  setBusy(true);setState('Loading…')
  try{
   let cursor=0,before=0
   const rows:Row[]=[]
   do{
    const response=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','X-Review-Key':key.trim()},body:JSON.stringify({queue:name,export:download,cursor,before})})
    if(!response.ok)throw Error(response.status===403?'Check the administrator key.':'Could not load submissions.')
    const batch=await response.json() as {before:number,rows:Row[]}
    if(ticket!==cycle.current)return
    before=batch.before
    rows.push(...batch.rows)
    cursor=batch.rows.length===(download?30:250)?batch.rows[batch.rows.length-1].idx:0
   }while(cursor)
   setAuthorized(true)
   if(download){
    const lines=filter(rows).map(r=>JSON.stringify({...JSON.parse(r.payload!),receipt:r.submission,received_at:new Date(r.received).toISOString()})+'\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(lines,{type:'application/x-ndjson'}));a.download='RoboJudge2-'+name+'-'+new Date().toISOString().slice(0,10)+'.jsonl';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
    setState(lines.length+' records exported.')
   }else{setData(rows);setQueue(name);setState(message||'Updated '+new Date().toLocaleTimeString())}
  }catch(err){if(ticket===cycle.current)setState(err instanceof Error?err.message:'Could not load submissions.')}
  finally{if(ticket===cycle.current)setBusy(false)}
 }
 async function sync(){
  setBusy(true)
  try{
   const res=await fetch('/api/admin',{method:'POST',headers:{'X-Review-Key':key.trim(),'Content-Type':'application/json'},body:JSON.stringify({queue,retry:true})})
   if(!res.ok)throw Error()
   const result=await res.json() as {saved:number,pending:number}
   await read(queue,false,result.saved+' archived.'+(result.pending?' Please retry later.':''))
  }catch{setState('Archive unavailable. Your database copy is safe.');setBusy(false)}
 }
 async function restore(files:File[]){
  if(!files.length)return
  setBusy(true)
  let n=0,failed=0,deferred=0
  const client=crypto.randomUUID()
  try{
   for(const f of files){
    if(f.size>16*1024*1024){failed++;continue}
    for(const line of (await f.text()).split(/\r?\n/)){
     if(!line.trim())continue
     try{
      const {submission,receipt,received_at,...record}=JSON.parse(line)
      if(!(submission||receipt)||!['blind_review','example_review'].includes(record.kind)){failed++;continue}
      const res=await fetch('/api/submit',{method:'POST',headers:{'Content-Type':'application/json','X-Review-Key':key.trim()},body:JSON.stringify({submission:submission||receipt,record,client})})
      if(res.status===202)deferred++
      else if(res.ok)n++
      else failed++
     }catch{failed++}
    }
   }
   await read(queue,false,n+' confirmed · '+deferred+' pending archive · '+failed+' invalid or unavailable.')
  }finally{setBusy(false)}
 }
 return <main>
 <header><b>RoboJudge 2</b><a href="/annotate/">Start annotation</a><a href="https://yqi19.github.io/robojudge2/">Public website</a></header>
 {!authorized?<section className="login"><h1>Review submissions</h1><p>Use Start annotation to submit a review. The administrator key is only needed to import, view or download records.</p>
 <form onSubmit={e=>{e.preventDefault();read(queue)}}><label>Administrator key<input type="password" value={key} autoComplete="current-password" required onChange={e=>setKey(e.target.value)} /></label><button disabled={busy}>Open dashboard</button></form><p role="status">{state}</p></section>:
 <><div className="line"><h1>Submissions</h1><button className="quiet" disabled={busy} onClick={()=>{cycle.current++;setKey('');setData([]);setState('');setAuthorized(false);setBusy(false);setTerm('')}}>Sign out</button></div>
 <div className="tools"><select aria-label="Review queue" value={queue} disabled={busy} onChange={e=>{setTerm('');read(e.target.value)}}><option value="example_review">Agent reviews</option><option value="blind_review">Blind pilot</option></select>
 <input type="search" placeholder="Reviewer, clip or receipt" value={term} onChange={e=>setTerm(e.target.value)}/>
 <button disabled={busy} className="quiet" onClick={()=>read(queue)}>Refresh</button>
 <button disabled={busy||!selected.length} onClick={()=>read(queue,true)}>Download JSONL</button></div>
 <div className="line">
 <label>Import submitted JSONL <input type="file" accept=".jsonl,.ndjson" multiple disabled={busy} onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value='';restore(files)}}/></label>
 <a href="https://huggingface.co/datasets/yqi19/RoboJudge2-Submissions/tree/main" rel="noopener" target="_blank">Private dataset ↗</a>
 {data.some(r=>!r.saved)&&<button disabled={busy} className="quiet" onClick={sync}>Retry archive (up to 6)</button>}</div>
 <div className="line counts"><span><b>{selected.length}</b> submissions</span><span><b>{new Set(selected.map(x=>x.reviewer)).size}</b> names</span><span><b>{new Set(selected.map(x=>x.clip)).size}</b> clips</span></div>
 <div className="line"><label><input type="checkbox" checked={latest} onChange={e=>setLatest(e.target.checked)}/> Latest entry per reviewer name and clip</label><small role="status">{state}</small></div>
 <div className="scroll"><table><thead><tr>{['Reviewer','Clip','Physics','Instruction','Decision','Received','Archive','Receipt'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>
 {selected.map(x=><tr key={x.submission}><td>{x.reviewer}</td><td>{x.clip}</td><td>{x.physical}/5</td><td>{x.instruction}/5</td><td>{x.decision}</td><td>{new Date(x.received).toLocaleString()}</td><td>{x.saved?'Saved':'Pending'}</td><td title={x.submission}>{x.submission.slice(0,8)}</td></tr>)}
 {!selected.length&&<tr><td colSpan={8}>No matching submissions.</td></tr>}</tbody></table></div>
 <p>Reviewer names are self-reported. Each download includes the selected records and all six QA answers for each record.</p></>}
 </main>
}
