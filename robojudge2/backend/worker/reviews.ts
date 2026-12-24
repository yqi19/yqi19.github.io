import {archive} from './archive'
import catalog from './catalog.json'

const allowed = new Set(['https://yqi19.github.io','https://yqi19-robojudge2-vqa.static.hf.space'])
const questions = ['physics_observation','physics_severity','failure_understanding','timing_evidence','spatial_understanding','cause_and_correction']
const fields = ['observation','severity','failureSummary','timingEvidence','spatialSentence','correction']
const required = [['integrity','persistence','interaction_realism'],['agent','target','end_state']]
const uuid=/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i
const string=(s:unknown,n=800)=>typeof s==='string' && !!s.trim() && s.length<=n
type RecordData=Record<string,any>
class Invalid extends Error{}
function ensure(test:unknown, message:string){if(!test)throw new Invalid(message)}
async function read(req:Request){
 const stream=req.body?.getReader()
 if(!stream)throw new Invalid('Missing body.')
 const decoder=new TextDecoder()
 let size=0,body=''
 while(true){
  const {value,done}=await stream.read()
  if(done)break
  size+=value.length
  if(size>128*1024){await stream.cancel();throw new Invalid('Record exceeds 128 KB.')}
  body+=decoder.decode(value,{stream:true})
 }
 try{return JSON.parse(body+decoder.decode())}catch{throw new Invalid('Invalid JSON.')}
}
function validate(row:RecordData){
 ensure(row&&['example_review','blind_review','system_test'].includes(row.kind),'Unknown review type.')
 ensure(string(row.reviewer,48)&&!/[\x00-\x1f]/.test(row.reviewer),'Invalid reviewer name.')
 const a=row.human_answers,clip=row.example_id,qa=row.qa
 ensure(typeof clip==='string'&&Object.hasOwn(catalog,clip),'Unknown clip.')
 const [seconds,task]=(catalog as Record<string,any>)[clip]
 ensure(row.kind==='system_test'||(task.startsWith('DEMO-')===(row.kind==='example_review')),'Incorrect review queue.')
 ensure(Number.isInteger(row.plays)&&row.plays>0&&Array.isArray(row.watched)&&row.watched.length<=1000,'Watch data is missing.')
 let end=0,covered=0
 for(const pair of row.watched){
  ensure(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isFinite)&&pair[0]>=0&&pair[1]>pair[0]&&pair[1]<=seconds+0.75,'Invalid watch interval.')
  covered+=Math.max(0,Math.min(seconds,pair[1])-Math.max(end,pair[0]))
  end=Math.max(end,pair[1])
 }
 ensure(covered>=seconds-Math.min(.25,seconds*.035),"you haven't finished watching the video")
 ensure(Array.isArray(qa)&&qa.length===6,'Complete all six questions.')
 for(const [i,axis] of ['physics','instruction'].entries()){
  const ans=a?.[axis]
  ensure(ans&&/^[1-5]$/.test(String(ans.value))&&string(ans.reason,600),'Check the scores and reasons.')
  ensure(required[i].every(k=>[0,1,2,'na','unknown'].includes(ans.subscores?.[k])),'Complete all diagnostics.')
  if(ans.interval!=null){
   const {start,end}=ans.interval
   ensure(Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>start&&end<=seconds+.005,'Check the selected time range.')
  }
 }
 ensure(string(a.instruction.referenceFrame,160),'Specify the reference frame.')
 if(a.instruction.checks?.failureSummary?.includes('Other failure'))ensure(string(a.instruction.otherFailure,220),'Describe the other failure.')
 for(const [i,q] of qa.entries()){
  const axis=i<2?'physics':'instruction'
  ensure(q?.video_id===clip&&q.task_id===task&&q.axis===axis&&q.question_id===questions[i]&&q.rubric==='rj2-vqa-3.2','Wrong video or question version.')
  ensure(string(q.question)&&string(q.answer)&&q.answer===a[axis][fields[i]],'Check each written answer.')
  ensure(q.physics_plausibility_score===Number(a.physics.value)&&q.instruction_following_score===Number(a.instruction.value)&&q.score===Number(a[axis].value),'Inconsistent scores.')
 }
 ensure(['accepted','corrected','submitted','revised','test'].includes(row.decision),'Unknown decision.')
 return {clip,physical:Number(a.physics.value),instruction:Number(a.instruction.value)}
}
export async function reviews(req:Request,env:Cloudflare.Env){
 const url=new URL(req.url),path=url.pathname,origin=req.headers.get('Origin')||''
 const local=['localhost','127.0.0.1'].includes(url.hostname)
 const cross=allowed.has(origin)||(local&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))
 const same=origin===url.origin
 const headers=new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'})
 if(cross||same)headers.set('Access-Control-Allow-Origin',origin)
 const reply=(obj:unknown,status=200)=>Response.json(obj,{headers,status})
 if(req.method==='OPTIONS'&&(cross||same)){
  headers.set('Access-Control-Allow-Methods','POST, GET, OPTIONS')
  headers.set('Access-Control-Allow-Headers','Content-Type')
  return new Response(null,{status:204,headers})
 }
 const db=env.DB
 if(!db)return reply({error:'Database unavailable.'},503)
 try{
  if(path==='/api/health'&&req.method==='GET'){
   await db.prepare('SELECT submission FROM reviews LIMIT 1').first()
   return reply({ok:true,version:2,invite:!!env.REVIEW_INVITE})
  }
  if(req.method!=='POST')return reply({error:'Method not allowed.'},405)
  const authorized=same&&!!env.REVIEW_ADMIN&&req.headers.get('X-Review-Key')===env.REVIEW_ADMIN
  if(path==='/api/submit'){

   if(!cross&&!same)return reply({error:'Open the official annotation site.'},403)
   const body=await read(req)
   if(!authorized&&env.REVIEW_INVITE&&body?.invite!==env.REVIEW_INVITE)return reply({error:'A valid invitation code is required.'},403)
   const id=body?.submission,client=body?.client,row=body?.record
   ensure(typeof id==='string'&&uuid.test(id)&&typeof client==='string'&&uuid.test(client),'Invalid receipt ID.')
   const {clip,physical,instruction}=validate(row)
   ensure(row.kind==='system_test'||(row.kind==='example_review'?['accepted','corrected']:['submitted','revised']).includes(row.decision),'Invalid submission decision.')
   const now=Date.now(),payload=JSON.stringify(row)
   if(row.kind==='system_test' && (!env.REVIEW_ADMIN || body.admin!==env.REVIEW_ADMIN))return reply({error:'Reserved test queue.'},403)
   const result=await db.prepare(`INSERT INTO reviews(submission,received,client,reviewer,queue,clip,physical,instruction,decision,payload)
     SELECT ?,?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM reviews WHERE client=? AND received>?) < 45
     ON CONFLICT(submission) DO NOTHING`).bind(id,now,client,row.reviewer,row.kind,clip,physical,instruction,row.decision,payload,client,now-60000).run()
   const retry=result.meta.changes!==1
   const original=retry?await db.prepare('SELECT received FROM reviews WHERE submission=? AND (client=? OR ?=1) AND payload=?').bind(id,client,authorized?1:0,payload).first<{received:number}>():{received:now}
   if(!original)return reply({error:'Please wait a minute and retry.'},429)
   const received=original.received
   const done=await archive(env,{submission:id,received,payload,clip,queue:row.kind},local)
   if(!done)return reply({ok:false,queued:true,receipt:id},202)
   return reply({ok:true,receipt:id,received,retry},retry?200:201)
  }
  if(path!=='/api/admin')return reply({error:'Unknown endpoint.'},404)
  if(!authorized)return reply({error:'Administrator access required.'},403)
  const args=await read(req)
  const queue=args?.queue
  ensure(['example_review','blind_review','system_test'].includes(queue),'Select a queue.')
  if(args.retry===true){
   const rows=await db.prepare('SELECT submission,received,payload,clip,queue FROM reviews WHERE queue=? AND NOT EXISTS(SELECT 1 FROM archived a WHERE a.submission=reviews.submission) LIMIT 6').bind(queue).all<{submission:string,received:number,payload:string,clip:string,queue:string}>()
   let saved=0
   for(const row of rows.results){if(await archive(env,row,local))saved++;else break}
   return reply({saved,pending:rows.results.length-saved})
  }
  const before=Number(args?.before||Date.now()+1000)
  const cursor=Number(args?.cursor||0)
  ensure(Number.isSafeInteger(before)&&Number.isSafeInteger(cursor),'Invalid page.')
  const {results}=await db.prepare(`SELECT rowid as idx,submission,reviewer,clip,physical,instruction,decision,received,EXISTS(SELECT 1 FROM archived a WHERE a.submission=reviews.submission) AS saved${args.export===true?',payload':''}
    FROM reviews WHERE queue=? AND received<=? AND rowid>? ORDER BY rowid LIMIT ?`).bind(queue,before,cursor,args.export===true?30:250).all()
  return reply({rows:results,before})
 }catch(e){
  if(e instanceof Invalid)return reply({error:e.message},422)
  if(e instanceof TypeError)return reply({error:'Invalid review format.'},422)
  return reply({error:'The annotation service is temporarily unavailable.'},503)
 }
}
