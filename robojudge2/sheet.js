import {diagnosticForm,bindForm} from './forms.js?v=25'
import {tr,coreIds,opts} from './criteria.js?v=25'
import {ratingComplete,axisComplete} from './rubric.js?v=25'
import {mediaCard,attachPlayer,finished} from './player.js?v=25'
const labels={
 integrity:[tr('主体结构','Agent consistency'),tr('手指、连杆和夹爪完整，无扭曲或断裂。','Fingers, links and gripper keep their shape.')],
 persistence:[tr('场景与物体','Scene & object consistency'),tr('场景连贯，物体没有突然消失或复制。','No unexplained disappearance or duplication.')],
 interaction_realism:[tr('交互真实性','Interaction realism'),tr('接触、碰撞、支撑与重力表现合理。','Contact, collisions and gravity are plausible.')],
 agent:[tr('执行主体','Agent match'),tr('执行者与首帧和指令中的要求一致。','Actor matches the first frame and instruction.')],
 target:[tr('目标物体','Object correct'),tr('核对被操作物体的身份、颜色与类别。','Identity, color and object type match.')],
 end_state:[tr('目标达成','Goal completed'),tr('视频结束时，指令要求的结果仍成立。','Required outcome holds at the end.')]
}
const symbols={0:'✕',1:'△',2:'✓'}
function tri(id,a){
 const [name,hint]=labels[id]
 return `<div class="tri"><h3>${name}</h3><p>${hint}</p><div role="radiogroup" aria-label="${name}">
 ${[0,1,2,'na','unknown'].map(v=>{
 const label=opts.find(o=>o.value===v).label
 return `<label class="tri-${v}"><input type="radio" data-core="${id}" name="${id}" value="${v}" ${a.subscores[id]===v?'checked':''}><span>${symbols[v]?symbols[v]+' ':''}${label}</span></label>`
 }).join('')}</div></div>`
}
function axis(q,a,esc){
 const pa=q.id==='physics'
 const id=pa?'physical_adherence':'instruction_alignment'
 return `<fieldset class="axis-sheet" data-axis="${q.id}" disabled>
 <legend>${q.label}<small>${pa?tr('仅看画面','Video only'):tr('对照指令和首帧','Instruction & first frame')}</small></legend>
 <div class="rating-line"><label for="${id}">${tr('评分','Score')} (1–5) <output for="${id}">${a.value||'–'}</output></label><span class="score-hint" aria-live="polite"></span>
 <details><summary>${tr('评分标准','Rubric')}</summary><dl>${q.options.map(o=>`<dt>${o.value} · ${esc(o.label)}</dt><dd>${esc(o.detail)}</dd>`).join('')}</dl></details></div>
 <div class="score-slider"><input id="${id}" aria-label="${q.label}" type="range" min="1" max="5" step="1" value="${a.value||3}">
 <div>${q.options.map(o=>`<button type="button" data-level="${o.value}" title="${esc(o.detail)}">${o.value}</button>`).join('')}</div></div>
 <div class="tri-grid">${coreIds[q.id].map(id=>tri(id,a)).join('')}</div>
 <label class="note-label">${pa?tr('物理证据','Physical evidence'):tr('指令遵循证据','Instruction evidence')} <b>*</b>
 <textarea rows="2" data-reason="${q.id}" required maxlength="500" placeholder="${pa?tr('描述主体、场景和交互的可见证据，例如物体松脱后自然落回桌面。','Describe the actor, scene and interactions. Cite visible evidence.'):tr('具体做了什么？对照要求说明执行者、物体和最终结果。','Describe the actor, target and outcome relative to the instruction.')}">${esc(a.reason)}</textarea></label></fieldset>`
}
export function sheet({host,task,assignment,preview,step,esc,notify,context,persist,advance,report,skip,links,completed,review}){
 const ep=task.episodes[0],asset=ep.views[0],questions=task.questions
 const answers=assignment.answers
 const both=preview||step===1
 questions.forEach(q=>{(answers[q.id]??={}).subscores??={}})
 const ready=()=>finished(assignment.watches[asset.id])
 const required=preview?questions:[questions[step]]
 const complete=()=>required.every(q=>q.id==='physics'?axisComplete(q,answers.physics):ratingComplete(q,answers[q.id]))
 const pa=answers.physics
 const showEvent=()=>!!pa.value&&(+pa.value<5||Object.values(pa.subscores).some(x=>x===0||x===1)||pa.failure&&pa.failure.type!=='none')
 const clean=()=>+pa.value===5&&Object.values(pa.subscores).some(x=>x===0||x===1)

 host.innerHTML=`<div class="sheet">
 <div class="sheet-bar"><div class="inline"><h1>${review?tr('校对评分','Check ratings'):preview?tr('标注预览','Preview'):tr('视频标注','Annotate')}</h1><span class="badge">${task.id}</span><span class="badge">${task.card.seconds} s</span>
 <small>${review?tr('直接修改有误的选项或证据','Edit any inaccurate label or evidence'):preview?tr('练习片段 · 不保存','Practice clip · Unsaved'):tr('已提交 ','Completed ')+completed}</small></div>${links}</div>
 <section class="sheet-body panel"><div class="film-strip">
 <aside><h3>${tr('初始帧','Initial frame')}</h3><a href="${asset.poster||'./media/'+asset.id+'.jpg'}" title="${tr('查看原图','Open frame')}" target="_blank" rel="noopener"><img src="${asset.poster||'./media/'+asset.id+'.jpg'}" alt="${tr('初始帧','Initial frame')}"></a>
 <div class="view-info"><b>${asset.label}</b><p>${tr('先看完整视频，再根据画面独立判断物理表现。','Watch the full clip before judging physical plausibility.')}</p></div>
 <span id="watch-note"></span></aside>
 ${mediaCard(ep,tr('待评视频','Video to rate'),esc)}</div>
 ${axis(questions[0],answers.physics,esc)}
 <fieldset class="pa-extra" data-extra-pa hidden disabled>${diagnosticForm(questions[0],answers.physics,task.card)}</fieldset>
 <p class="pa-check" data-check hidden>${tr('5 分表示无可见物理异常。请核对分数、诊断和异常类型。','A 5 indicates no visible physical violation. Check the rating, diagnostics and event.')}</p>
 ${both?`<section class="instruction-slab" id="task-instruction"><h3>${tr('任务指令','Task instruction')}</h3>${context(task)}</section>
 ${axis(questions[1],answers.instruction,esc)}`:`<div class="next-gate">${tr('确认物理评分后显示任务指令和指令评分。','The instruction appears after you confirm physics.')}</div>`}
 <div class="sheet-status"><span id="requirements"></span><span id="saved"></span></div>
 <div class="sheet-actions"><button class="btn primary" type="button" id="submit" disabled>${both?tr('继续到指令 VQA →','Instruction VQA →'):tr('确认物理评分，查看指令 →','Confirm physics & show task →')}</button>
 ${preview?`<a class="btn" href="./">${tr('返回首页','Home')}</a>`:`<button type="button" class="btn" data-defer>${tr('稍后再标','Skip for now')}</button><button type="button" class="btn danger" data-action="report">${tr('报告问题','Report')}</button>`}</div>
 </section></div>`
 const $=sel=>host.querySelector(sel)
 function gate(){
  const watched=ready()
  const extra=$('[data-extra-pa]')
  if(!showEvent()&&+pa.value===5&&pa.failure?.type!=='none')pa.failure={type:'none'}
  if(showEvent()&&+pa.value<5&&pa.failure?.type==='none'){delete pa.failure;extra.querySelector('[data-failure]').value='';extra.querySelector('[data-incident]').innerHTML=''}
  extra.hidden=!showEvent()
  extra.disabled=!watched||(!preview&&step===1)
  extra.querySelector('[data-failure] option[value="none"]').disabled=+pa.value<5
  $('[data-check]').hidden=!(clean()||(+pa.value===5&&pa.failure?.type!=='none'))

  $('#watch-note').textContent=watched?tr('✓ 已完整观看','✓ Watched'):tr('看完后解锁评分','Watch to unlock')
  for(const box of host.querySelectorAll('[data-axis]'))box.disabled=!watched||(!preview&&step===1&&box.dataset.axis==='physics')
  $('#requirements').textContent=!watched?tr('先看完整段视频','Watch the full clip'):!complete()?tr('请选总分、各项诊断并写出证据','Complete each rating, checklist and note'):tr('✓ 评分已填完','✓ Ratings complete')
  $('#submit').disabled=!watched||!complete()||!$('[data-check]').hidden
 }
 function save(){
  gate()
  if(!preview||review)$('#saved').textContent=persist()?tr('本机草稿已保存','Draft saved locally'):tr('无法保存草稿','Could not save')
 }
 for(const box of host.querySelectorAll('[data-axis]')){
  const q=questions.find(q=>q.id===box.dataset.axis),a=answers[q.id]
  const slider=box.querySelector('[type=range]')
  function refresh(){
   const o=q.options.find(o=>String(o.value)===String(a.value))
   const hint=box.querySelector('.score-hint')
   box.querySelector('output').textContent=o?.value||'–'
   hint.textContent=o?o.detail:tr('拖动滑杆或点选分数','Drag the slider or click a score')
   hint.dataset.band=o?.value||''
   slider.classList.toggle('unrated',!o)
   slider.setAttribute('aria-valuetext',hint.textContent)
   for(const b of box.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(b.dataset.level===String(a.value)))
  }
  slider.onclick=slider.oninput=()=>{a.value=slider.value;refresh();save()}
  box.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{slider.value=b.dataset.level;slider.oninput()})
  box.querySelectorAll('[data-core]').forEach(n=>n.onchange=()=>{const k=n.dataset.core;a.subscores[k]=isNaN(+n.value)?n.value:+n.value;if(![0,1].includes(a.subscores[k]))delete a.details?.[k];save()})
  box.querySelector('textarea').oninput=e=>{a.reason=e.target.value;save()}
  refresh()
 }
 $('#submit').onclick=()=>{if(ready()&&complete()&&$('[data-check]').hidden)advance()}
 if(!preview){$('[data-action=report]').onclick=report;$('[data-defer]').onclick=skip}
 gate()
 if(!preview&&step===1)requestAnimationFrame(()=>$('#task-instruction')?.scrollIntoView({block:'center'}))
 const player=attachPlayer($('.media-panel'),ep,asset.label,assignment.watches,save,notify)
 bindForm(host,questions[0],pa,task.card,player,save,notify)
 return player
}
