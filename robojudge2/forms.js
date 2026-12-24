import {tr,schemes,noEvent,later,temporalLabels,opts,issue,cameras,failed,retry,describe,evidenceOK} from './criteria.js?v=29'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const options=(dict,value)=>Object.entries(dict).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${esc(v)}</option>`).join('')
function evidence(key,d,card,after=false,pa=false){
 const cams=card.view_order
 return `<div class="evidence-form" data-form="${key}">
 <div class="inline"><b>${after&&pa?tr('物理恢复片段（选填）','Later physical state'):after?tr('恢复片段（选填）','Retry and result'):tr('定位证据','Locate evidence')}</b>
 <button type="button" class="btn tiny" data-mark>${tr('取当前片段','Use current clip')}</button>
 <button type="button" class="btn tiny" data-all>${tr('整段','Full clip')}</button>
 <button type="button" class="btn tiny" data-replay>${tr('回放','Replay')}</button></div>
 <div class="evt-time">${['start','end'].map((k,i)=>`<label>${i?tr('结束秒','End (s)'):tr('开始秒','Start (s)')}<input type="number" min="0" max="${card.seconds}" step="any" data-field="${k}" value="${esc(d?.[k])}"></label>`).join('')}
 <label>${tr('视角','View')}<select data-field="view">${options(Object.fromEntries(cams.map(c=>[c,cameras[c]])),d?.view)}</select></label></div>
 <input type="text" aria-label="${tr('涉及对象','Object')}" maxlength="85" data-field="object" value="${esc(d?.object)}" placeholder="${tr('涉及对象，如右夹爪与红杯','Object, e.g. right gripper and red cup')}">
 <textarea data-field="text" maxlength="450" aria-label="${tr('画面证据','Observation')}" placeholder="${after&&pa?tr('接触、形状或运动何时恢复正常？有无复发？','Which contact, shape or motion returned to normal? Did it recur?'):after?tr('做了什么补救？哪个状态恢复了？','Describe the retry and what was restored.'):tr('具体哪里有问题？如夹爪尚未接触，杯子就悬空跟随。','What went wrong? E.g. the cup rose before contact.')}">${esc(d?.text)}</textarea>
 <p class="answer-preview"></p></div>`
}
export function diagnosticForm(q,a,card){
 const pa=q.id==='physics'
 const {types}=schemes(q.id)

 return `<div class="vqa">
 <div class="qa-note" hidden>${tr('已带入评分页的诊断。部分或不符需标片段。没发生选不适用，遮挡选看不清。','Ratings carry over. Add evidence for partial or failed items. Use N/A for absent events and Unclear for insufficient evidence.')}</div>
 ${q.diagnostics.map((i,index)=>{
  const val=a.subscores?.[i.id]
  return `<section class="vqa-item" data-item="${i.id}"><h3><small>Q${index+(q.id==="instruction"?2:1)}</small> ${esc(i.label)}</h3>
  <p class="secondary">${esc(i.criterion)}</p>
  <div class="options" role="radiogroup" aria-label="${esc(i.label)}">${opts.map(o=>`<label class="option"><input type="radio" data-choice="${i.id}" name="${i.id}" value="${o.value}" ${o.value===val?'checked':''}><span>${o.label}</span></label>`).join('')}</div>
  <div data-extra>${issue(val)?evidence(i.id,a.details?.[i.id],card):''}</div></section>`
 }).join('')}
 <section class="vqa-item recovery">
 <h3><small>Q${pa?1:2} · Failure Understanding</small><br>${pa?tr('画面中出现了什么物理异常？','What physical anomaly appears first?'):tr('任务在哪一步失败？','Where did execution fail first?')}</h3>
 <p class="secondary">${pa?tr('只看形态、运动和接触。自然滑落可以符合物理。物体穿透后重新分离可记物理恢复，原先的穿透仍计入评分。','Judge shape, motion and contact. A natural slip is valid. Later separation may resolve penetration but does not erase it.'):tr('写出没完成的步骤和画面证据。若后来恢复，可另加片段。','Check progress. A retry counts as recovery only if the lost state is restored.')}</p>
 <select aria-label="Failure" data-failure><option value="">${pa?tr('选择物理异常','Select physical violation'):tr('选择执行失败类型','Select execution failure')}</option>${options(types,a.failure?.type)}</select>
 <div data-incident>${incident(a.failure,card,q.id)}</div></section></div>`
}
function incident(f,card,id){
 const pa=id==='physics'
 const {effects}=schemes(id)
 const title=`<h3 class="time-title"><small>Q${pa?2:3} · Temporal Localization</small><br>${pa?tr('何时首次出现物理异常？','When is the first physical violation visible?'):tr('最早何时能看出执行偏离目标？','When is the first deviation visible?')}</h3>`
 if(!failed(f?.type))return f?.type?`<p class="qa-note">${f.type==='none'?noEvent(id):temporalLabels.unknown}</p>`:''
 return `<label>${pa?tr('物理异常有多严重？','How severe was the violation?'):tr('对当前步骤有多大影响？','How was the step affected?')}<select data-impact><option value="">${tr('请选择','Choose')}</option>${options(effects,f.impact)}</select></label>`+evidence('failure',f,card)+`<button type="button" class="btn tiny add-after" data-optional-after>${retry(f.result)?tr('移除恢复片段','Remove recovery interval'):tr('＋ 添加恢复片段（选填）','＋ Add recovery interval (optional)')}</button><div data-after>${retry(f.result)?evidence('after',f.after,card,true,pa):''}</div>
 ${title}
 <p class="secondary">${tr('选首次看清问题的时刻，落在上面的异常片段内。','Mark the first visible sign within the failure interval.')}</p>
 <select data-timing><option value="">${tr('选择可见性','Choose visibility')}</option>${options({visible:temporalLabels.visible,unknown:temporalLabels.unknown},f.timing)}</select>
 <div data-time-entry ${f.timing==='visible'?'':'hidden'}><input data-onset aria-label="Onset (s)" type="number" min="0" max="${card.seconds}" step="any" value="${esc(f.onset)}"> s <button type="button" class="btn tiny" data-now>${tr('使用当前时间','Use player time')}</button><p data-time-error></p></div>`
}
export function bindForm(root,q,a,card,player,save,notify){
 function bindEvidence(){
  root.querySelectorAll('[data-form]').forEach(box=>{
   const key=box.dataset.form
   const d=key==='failure'?a.failure:key==='after'?(a.failure.after??={}):(a.details[key]??={})
   const fields=[...box.querySelectorAll('[data-field]')]
   if(key==='failure'){
    box.querySelector('[data-copy]')?.remove()
    const choices=Object.entries(a.details||{}).filter(([k,v])=>issue(a.subscores[k])&&evidenceOK(v,card.seconds))
    if(choices.length){
     const select=document.createElement('select');select.dataset.copy='1'
     select.add(new Option(tr('可复用上面标过的异常片段','Reuse an earlier evidence segment'),''))
     for(const [k,v] of choices)select.add(new Option(describe(v),k))
     select.onchange=()=>{if(!select.value)return;const v=a.details[select.value];for(const el of fields)el.value=v[el.dataset.field];refresh();save()}
     box.prepend(select)
    }
   }
   function refresh(){
    for(const input of fields){
     const k=input.dataset.field
     d[k]=input.type==='number'&&input.value!==''?Number(input.value):input.value
    }
    const ok=evidenceOK(d,card.seconds)
    const early=key==='after'&&d.start!==''&&!later(a.failure)
    box.querySelector('.answer-preview').textContent=early?tr('后续片段必须晚于首次异常。','The later segment must start after the first anomaly.'):ok?describe(d):tr('请补全有效时间段、对象和可见事实。','Add valid times, object and visible evidence.')
   }
   function setRange(start,end){
    fields[0].value=start;fields[1].value=end;refresh();save();bindEvidence()
   }
   fields.forEach(f=>{f.oninput=()=>{refresh();save()};f.onchange=()=>{if(!['failure','after'].includes(key)&&root.querySelector('[data-impact]'))bindEvidence()}})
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
    const laterBox=root.querySelector('[data-form=after] .answer-preview')
    if(laterBox&&evidenceOK(f.after,card.seconds))laterBox.textContent=later(f)?describe(f.after):tr('后续片段必须晚于首次异常。','The later segment must start after the first anomaly.')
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
  const button=root.querySelector('[data-optional-after]')
  if(button)button.onclick=()=>{
   const add=!retry(a.failure.result)
   if(!add){delete a.failure.after;delete a.failure.result}
   else{a.failure.result='recovered';a.failure.after={}}
   button.textContent=add?tr('移除恢复片段','Remove recovery interval'):tr('＋ 添加恢复片段（选填）','＋ Add recovery interval (optional)')
   root.querySelector('[data-after]').innerHTML=add?evidence('after',a.failure.after,card,true,q.id==='physics'):''
   bindEvidence();save()
  }
 }
 const f=root.querySelector('[data-failure]')
 if(f)f.onchange=()=>{
  a.failure=failed(f.value)?{...a.failure,type:f.value}:{type:f.value}
  root.querySelector('[data-incident]').innerHTML=incident(a.failure,card,q.id)
  bindResult();bindEvidence();save()
 }
 bindResult();bindEvidence()
}
