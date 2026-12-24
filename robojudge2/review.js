import {demos} from './model-data.js?v=34'
import {tr,cameras} from './criteria.js?v=34'
const model='gpt-6.2-sol'
const date=()=>new Date().toISOString()
export function reviewer(){
 try{return localStorage.getItem('rj2-reviewer')||'Reviewer 01'}catch{return 'Reviewer 01'}
}
export function reviewSetup(base){
 const id=new URL(location).searchParams.get('review')
 if(!Object.hasOwn(demos,id))return null
 const d=demos[id],key='rj2-review-en-33-'+encodeURIComponent(reviewer())+'-'+id
 const task={...base,id:'DEMO-'+id,prompt:d.prompt,expected:d.expected,card:{id,view_order:d.views,seconds:d.seconds,fps:d.fps,expected_en:d.expected,reference:d.reference},questions:base.questions.map(q=>({...q,seconds:d.seconds})),episodes:[{id,views:[{id,format:'mp4',label:d.views.map(k=>cameras[k]).join(' / '),url:'./examples/'+id+'.mp4',poster:'./examples/'+id+'-first.jpg'}]}]}
 let draft
 try{draft=JSON.parse(localStorage.getItem(key))}catch{}
 draft??={userId:reviewer(),taskId:task.id,order:[id],watches:{},answers:structuredClone(d.answers)}
 return {id,d,task,draft,key,persist(){try{localStorage.setItem(key,JSON.stringify(draft));return true}catch{return false}}}
}
export function reviewHeader(r,esc,step){
 const d=r.d,a=r.draft.answers
 return `<div class="review-hub"><div class="review-label"><strong>Agent draft · GPT-6.2 Sol</strong><small>Reviewer · ${esc(r.draft.userId)}　<a href="?guide=1">Change name</a></small></div>
 <div class="demo-links">${Object.entries(demos).map(([id,obj],i)=>`<a ${id===r.id?'aria-current="page"':''} href="?review=${id}&page=${step}">0${i+1}　${esc(obj.name)}</a>`).join('')}</div>
 <div class="model-note"><strong>${esc(d.summary)}</strong><span>Review each answer and correct any mistakes.</span></div></div>`
}
export function directionCard(r){
 const ref=r.d.reference,side=ref.camera==='Wrist'?'right':r.d.views.length===2?'left':'main'
 const [x,y,u,v]=ref.arrow||[]
 const arrow=ref.arrow?`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="tip" markerWidth="5" markerHeight="5" refX="4.5" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 Z" fill="#ffe661"/></marker></defs><line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke-width="1.5" stroke="#ffe661" marker-end="url(#tip)"/><circle cx="${x}" cy="${y}" r="1.7" fill="white"/></svg>`:''
 return `<aside class="panel reference-card"><div class="snapshot ${side}"><img src="./examples/${r.id}-ref.jpg" alt="Reference frame for ${r.d.name}">${arrow}</div><div><b>${ref.camera} image · ${ref.seconds.toFixed(2)} s</b><p>+X → right　+Y ↓ down</p><small>${ref.arrow?'Yellow arrow · proposed '+(r.id==='moka'?'pot transfer':'gripper alignment'):'Check visible support and contact.'} Image directions only. No robot coordinates.</small></div></aside>`
}
function changes(a,b,path=''){
 if(JSON.stringify(a)===JSON.stringify(b))return []
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return [{field:path,before:a??null,after:b??null}]
 return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>changes(a[k],b[k],path?path+'.'+k:k))
}
export function confirmReview(r,showDialog,modal,notify,esc,records,version){
 const delta=changes(r.d.answers,r.draft.answers)
 const fields=[...new Set(delta.map(x=>x.field.split('.').slice(0,2).join(' / ')))].map(esc).join(', ')
 const pane=showDialog('Review changes',`<div class="stack"><p>Reviewer · ${esc(r.draft.userId)}</p><p>${delta.length?'Edited fields · '+fields:'No edits to the agent draft.'}</p><p>Check both scores, the video interval and the proposed correction before exporting.</p><label>Reviewer note (optional)<textarea maxlength="500" data-edit-note></textarea></label><button class="btn primary" data-confirm>Confirm and export JSONL</button></div>`)
 pane.querySelector('[data-confirm]').onclick=()=>{
  const row={example_id:r.id,kind:'example_review',reviewer:r.draft.userId,model,draft_source:"Agent preannotation with edited English evidence and suggested corrections",reviewed_at:date(),decision:delta.length?'corrected':'accepted',changes:delta,review_note:pane.querySelector('textarea').value,model_answers:r.d.answers,human_answers:r.draft.answers,plays:r.draft.watches[r.id].plays,qa:records([r.task],[{...r.draft,status:'submitted',scoreRubric:version}])}
  try{localStorage.setItem(r.key+'-confirmed',JSON.stringify(row))}catch{notify('Browser storage is full. Keep the downloaded file.')}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(row)+'\n'],{type:'application/x-ndjson'}));a.download='RoboJudge2-review-'+r.draft.userId.replace(/[^a-z0-9_-]/gi,'_')+'-'+r.id+'.jsonl';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);modal.close()
 }
}
