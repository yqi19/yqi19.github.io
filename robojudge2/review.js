import {demos} from './model-data.js?v=30'
import {tr,cameras} from './criteria.js?v=30'
const model='gpt-6.2-sol'
const date=()=>new Date().toISOString()
export function reviewSetup(base){
 const id=new URL(location).searchParams.get('review')
 if(!Object.hasOwn(demos,id))return null
 const d=demos[id],key='rj2-review-text-30-'+id
 const task={...base,id:'DEMO-'+id,prompt:d.prompt,expected:d.expected,card:{id,view_order:d.views,seconds:d.seconds,fps:d.fps,expected_zh:d.expected},questions:base.questions.map(q=>({...q,seconds:d.seconds})),episodes:[{id,views:[{id,format:'mp4',label:d.views.map(k=>cameras[k]).join(' / '),url:'./examples/'+id+'.mp4',poster:'./examples/'+id+'-first.jpg'}]}]}
 let draft
 try{draft=JSON.parse(localStorage.getItem(key))}catch{}
 draft??={userId:'local-reviewer',taskId:task.id,order:[id],watches:{},answers:structuredClone(d.answers)}
 return {id,d,task,draft,key,persist(){try{localStorage.setItem(key,JSON.stringify(draft));return true}catch{return false}}}
}
export function reviewHeader(r,esc){
 const d=r.d,a=d.answers
 return `<div class="review-hub"><div class="review-label"><strong>GPT-6.2 Sol · 模型预标</strong><small>示范校对　/　不计入正式数据</small></div>
 <div class="demo-links">${Object.entries(demos).map(([id,obj],i)=>`<a ${id===r.id?'aria-current="page"':''} href="?review=${id}">0${i+1} ${esc(obj.name)}</a>`).join('')}</div>
 <div class="model-note"><strong>${esc(d.summary)}</strong><span>物理 ${a.physics.value}/5　指令 ${a.instruction.value}/5</span></div>
 </div>`
}
function changes(a,b,path=''){
 if(JSON.stringify(a)===JSON.stringify(b))return []
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return [{field:path,before:a??null,after:b??null}]
 return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>changes(a[k],b[k],path?path+'.'+k:k))
}
export function confirmReview(r,showDialog,modal,notify,esc,records,version){
 const delta=changes(r.d.answers,r.draft.answers)
 const fields=delta.map(x=>esc(x.field.replace('physics.','物理 · ').replace('instruction.','指令 · ').replace('spatialSentence','空间描述').replace('failureSummary','失败描述').replace('interval.start','片段开始').replace('interval.end','片段结束').replace('viewText','视角').replace('observation','物理现象').replace('severity','严重程度'))).join('、')
 const pane=showDialog('复核模型预标',`<div class="stack"><p>${delta.length?'修改了 '+delta.length+' 个字段。'+fields:'目前与 GPT-6.2 Sol 预标一致。'}</p><p>请确认已检查视频、两项评分、时间与空间证据。结果只在本机保存。</p><label>修订说明（选填）<textarea maxlength="500" data-edit-note></textarea></label><button class="btn primary" data-confirm>${delta.length?'确认修订并导出':'原样确认并导出'} JSONL</button></div>`)
 pane.querySelector('[data-confirm]').onclick=()=>{
  const row={example_id:r.id,kind:'example_review',model,reviewed_at:date(),decision:delta.length?'corrected':'accepted',changes:delta,review_note:pane.querySelector('textarea').value,model_answers:r.d.answers,human_answers:r.draft.answers,plays:r.draft.watches[r.id].plays,qa:records([r.task],[{...r.draft,status:'submitted',scoreRubric:version}])}
  try{localStorage.setItem(r.key+'-confirmed',JSON.stringify(row))}catch{notify('本机存储已满，请保留导出文件。')}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(row)+'\n'],{type:'application/x-ndjson'}));a.download='RoboJudge2-review-'+r.id+'.jsonl';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);modal.close()
 }
}
