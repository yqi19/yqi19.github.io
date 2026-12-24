// Keep the target fixed and require a private dataset on every write.
const target='https://huggingface.co/api/datasets/yqi19/RoboJudge2-Submissions'
type Saved={submission:string,received:number,payload:string,clip:string,queue:string}
export async function archive(env:Cloudflare.Env, row:Saved, local:boolean){
 const db=env.DB!
 if(!env.HF_REVIEW_WRITE)return local
 const existing=await db.prepare('SELECT revision FROM archived WHERE submission=?').bind(row.submission).first()
 if(existing)return true
 const headers={Authorization:'Bearer '+env.HF_REVIEW_WRITE,'User-Agent':'RoboJudge2-Review/1.0'}
 const file=(row.queue==='system_test'?'checks':'records/'+row.queue+'/'+row.clip)+'/'+row.submission+'.jsonl'
 const record=JSON.stringify({...JSON.parse(row.payload),receipt:row.submission,received_at:new Date(row.received).toISOString()})+'\n'
 const bytes=new TextEncoder().encode(record)
 let data=''
 for(let start=0;start<bytes.length;start+=8192)data+=String.fromCharCode(...bytes.subarray(start,start+8192))
 try{
  const check=await fetch(target+'?expand=private',{headers,redirect:'error',signal:AbortSignal.timeout(7000)})
  if(!check.ok||(await check.json() as {private?:boolean}).private!==true)return false
  const body=[
   {key:'header',value:{summary:'Store validated '+row.queue+' '+row.submission.slice(0,8),description:''}},
   {key:'file',value:{path:file,encoding:'base64',content:btoa(data)}}
  ].map(x=>JSON.stringify(x)+'\n').join('')
  const response=await fetch(target+'/commit/main',{method:'POST',redirect:'error',headers:{...headers,'Content-Type':'application/x-ndjson'},body,signal:AbortSignal.timeout(14000)})
  if(!response.ok)return false
  const result=await response.json() as {commitOid?:string}
  if(!result.commitOid)return false
  await db.prepare('INSERT OR IGNORE INTO archived(submission,revision) VALUES(?,?)').bind(row.submission,result.commitOid).run()
  return true
 }catch{return false}
}
