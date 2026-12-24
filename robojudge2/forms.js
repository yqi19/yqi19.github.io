import {tr,impact,temporalLabels,opts,issue,cameras,failures,recovery,failed,retry,describe,evidenceOK} from './criteria.js?v=22'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const options=(dict,value)=>Object.entries(dict).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${esc(v)}</option>`).join('')
function evidence(key,d,card,after=false){
 const cams=card.view_order
 return `<div class="evidence-form" data-form="${key}">
 <div class="inline"><b>${after?tr('补救动作与结果','Retry and result'):tr('定位证据','Locate evidence')}</b>
 <button type="button" class="btn tiny" data-mark>${tr('取当前片段','Use current clip')}</button>
 <button type="button" class="btn tiny" data-all>${tr('整段','Full clip')}</button>
 <button type="button" class="btn tiny" data-replay>${tr('回放','Replay')}</button></div>
 <div class="evt-time">${['start','end'].map((k,i)=>`<label>${i?tr('结束秒','End (s)'):tr('开始秒','Start (s)')}<input type="number" min="0" max="${card.seconds}" step="any" data-field="${k}" value="${esc(d?.[k])}"></label>`).join('')}
 <label>${tr('视角','View')}<select data-field="view">${options(Object.fromEntries(cams.map(c=>[c,cameras[c]])),d?.view)}</select></label></div>
 <input type="text" aria-label="${tr('涉及对象','Object')}" maxlength="85" data-field="object" value="${esc(d?.object)}" placeholder="${tr('涉及对象，如右夹爪与红杯','Object, e.g. right gripper and red cup')}">
 <textarea data-field="text" maxlength="450" aria-label="${tr('画面证据','Observation')}" placeholder="${after?tr('做了什么补救？哪个状态恢复了？','Describe the retry and what was restored.'):tr('具体哪里有问题？如夹爪尚未接触，杯子就悬空跟随。','What went wrong? E.g. the cup rose before contact.')}">${esc(d?.text)}</textarea>
 <p class="answer-preview"></p></div>`
}
export function diagnosticForm(q,a,card){
 return `<div class="vqa">
 <div class="qa-note">${tr('逐项回答，部分符合或不符合时写出证据。没有相关事件选不适用，证据不足选看不清。','Give evidence for partial or failed items. Use N/A for absent events and Unclear for insufficient evidence.')}</div>
 ${q.diagnostics.map((i,index)=>{
  const val=a.subscores?.[i.id]
  return `<section class="vqa-item" data-item="${i.id}"><h3><small>Q${index+(q.id==="instruction"?2:1)}</small> ${esc(i.label)}</h3>
  <p class="secondary">${esc(i.criterion)}</p>
  <div class="options" role="radiogroup" aria-label="${esc(i.label)}">${opts.map(o=>`<label class="option"><input type="radio" data-choice="${i.id}" name="${i.id}" value="${o.value}" ${o.value===val?'checked':''}><span>${o.label}</span></label>`).join('')}</div>
  <div data-extra>${issue(val)?evidence(i.id,a.details?.[i.id],card):''}</div></section>`
 }).join('')}
 ${q.id==='instruction'?`<section class="vqa-item recovery"><h3><small>Q9 · Failure Understanding</small><br> ${tr('首次失败在哪里？后来是否恢复？','Where was the first failure? Did it recover?')}</h3>
 <p class="secondary">${tr('只看本局。重新尝试不等于恢复，局部恢复也不保证最终成功。','Stay within this video. Retrying, restoring a step and final success are distinct.')}</p>
 <select aria-label="Failure" data-failure><option value="">${tr('选择首次失败类型','Select first failure')}</option>${options(failures,a.failure?.type)}</select>
 <div data-incident>${incident(a.failure,card)}</div></section>`:''}</div>`
}
function incident(f,card){
 const title=`<h3 class="time-title"><small>Q10 · Temporal Localization</small><br>${tr('最早何时能看出执行偏离目标？','When is the first deviation visible?')}</h3>`
 if(!failed(f?.type))return f?.type?title+`<p class="qa-note">${temporalLabels[f.type==='none'?'na':'unknown']}</p>`:''
 return `<label>${tr('对当前步骤有多大影响？','How was the step affected?')}<select data-impact><option value="">${tr('请选择','Choose')}</option>${options(impact,f.impact)}</select></label>`+evidence('failure',f,card)+`<select aria-label="Recovery" data-result><option value="">${tr('后来发生了什么？','What happened next?')}</option>${options(recovery,f.result)}</select><div data-after>${retry(f.result)?evidence('after',f.after,card,true):''}</div>
 ${title}
 <p class="secondary">${tr('只标第一次有把握看出问题的时刻，时间应落在上面的失败片段内。不要用重试时间倒推。','Mark the first visible sign within the failure interval. Do not infer onset from a retry.')}</p>
 <select data-timing><option value="">${tr('选择可见性','Choose visibility')}</option>${options({visible:temporalLabels.visible,unknown:temporalLabels.unknown},f.timing)}</select>
 <div data-time-entry ${f.timing==='visible'?'':'hidden'}><input data-onset aria-label="Onset (s)" type="number" min="0" max="${card.seconds}" step="any" value="${esc(f.onset)}"> s <button type="button" class="btn tiny" data-now>${tr('使用当前时间','Use player time')}</button><p data-time-error></p></div>`
}
export function bindForm(root,q,a,card,player,save,notify){
 function bindEvidence(){
  root.querySelectorAll('[data-form]').forEach(box=>{
   const key=box.dataset.form
   const d=key==='failure'?a.failure:key==='after'?(a.failure.after??={}):(a.details[key]??={})
   const fields=[...box.querySelectorAll('[data-field]')]
   function refresh(){
    for(const input of fields){
     const k=input.dataset.field
     d[k]=input.type==='number'&&input.value!==''?Number(input.value):input.value
    }
    const ok=evidenceOK(d,card.seconds)
    const early=key==='after'&&Number(a.failure.start)>Number(d.start)
    box.querySelector('.answer-preview').textContent=early?tr('补救时间不能早于失败。','Retry cannot precede failure.'):ok?describe(d):tr('请补全有效时间段、对象和可见事实。','Add valid times, object and visible evidence.')
   }
   function setRange(start,end){
    fields[0].value=start;fields[1].value=end;refresh();save()
   }
   fields.forEach(f=>f.oninput=()=>{refresh();save()})
   box.querySelector('[data-mark]').onclick=()=>{
    player.pause()
    const cue=player.evidence()
    if(cue)setRange(cue.start,Math.min(card.seconds,Number(cue.end.toFixed(4))))
   }
   box.querySelector('[data-all]').onclick=()=>setRange(0,card.seconds)
   box.querySelector('[data-replay]').onclick=()=>{
    if(d.start!==''&&d.start>=0&&d.end>d.start&&d.end<=card.seconds)player.preview(d)
    else notify(tr('请检查时间范围。','Check time range.'))
   }
   refresh()
  })
 }
 a.subscores??={};a.details??={}
 root.querySelectorAll('[data-choice]').forEach(node=>node.onchange=()=>{
  const k=node.dataset.choice
  const val=isNaN(Number(node.value))?node.value:Number(node.value)
  a.subscores[k]=val
  if(!issue(val))delete a.details[k]
  node.closest('section').querySelector('[data-extra]').innerHTML=issue(val)?evidence(k,a.details[k],card):''
  bindEvidence();save()
 })
 function bindResult(){
  const find=k=>root.querySelector('[data-'+k+']')
  if(find('impact')){
   const f=a.failure
   function check(){
    find('time-error').textContent=f.timing==='visible'&&(!Number.isFinite(f.onset)||f.onset<f.start||f.onset>f.end)?tr('请把起点标在失败片段内。','Choose a time inside the failure interval.'):''
   }
   find('impact').onchange=ev=>{f.impact=ev.target.value;save()}
   find('timing').onchange=ev=>{
    f.timing=ev.target.value
    find('time-entry').hidden=f.timing!=='visible'
    if(f.timing!=='visible'){delete f.onset;find('onset').value=''}
    check();save()
   }
   find('onset').oninput=ev=>{f.onset=ev.target.value===''?null:Number(ev.target.value);check();save()}
   find('now').onclick=()=>{player.pause();f.onset=Math.min(card.seconds,+root.querySelector('video').currentTime.toFixed(4));find('onset').value=f.onset;check();save()}
   find('incident').oninput=check;find('incident').onclick=check;check()
  }
  const res=root.querySelector('[data-result]')
  if(res)res.onchange=()=>{
   a.failure.result=res.value
   if(!retry(res.value))delete a.failure.after
   root.querySelector('[data-after]').innerHTML=retry(res.value)?evidence('after',a.failure.after,card,true):''
   bindEvidence();save()
  }
 }
 const f=root.querySelector('[data-failure]')
 if(f)f.onchange=()=>{
  a.failure=failed(f.value)?{...a.failure,type:f.value}:{type:f.value}
  root.querySelector('[data-incident]').innerHTML=incident(a.failure,card)
  bindResult();bindEvidence();save()
 }
 bindResult();bindEvidence()
}
