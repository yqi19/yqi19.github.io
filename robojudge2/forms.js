import {tr} from './lang.js?v=35'
import {promptFor} from './prompts.js?v=35'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function diagnosticForm(q,a,card){
 const pa=q.id==='physics'
 const questions=pa?[['observation','物理现象','Physics'],['severity','严重程度','Severity']]:[['failureSummary','哪里失败了','Failure'],['timingEvidence','什么时候失败的','Timing'],['spatialSentence','空间关系与证据','Spatial failure'],['correction','纠偏','Cause and correction']]
 return questions.map(([k,cn,en],idx)=>{
  const {text,options}=promptFor(card.id,k)
  const hint=k==='spatialSentence'?tr('写清哪两个部位、相对位置怎样变化，以及看得见的接触或间隙。','Name the mismatch, direction and rough offset in visible units.'):k==='severity'?tr('用文字说明严重程度和依据。没有异常可写未见异常。','Describe the severity in words.'):tr('写一句具体的画面依据，证据不足时说明看不清的部分。','Give one visible observation, noting uncertainty.')
  const hasOther=k==='failureSummary'&&a.checks?.[k]?.includes('Other failure')
  return `<section class="free-question" ${k==='spatialSentence'?'id="plain-spatial"':''}>
    <label for="prose-${k}"><small>Q${idx+1}　${tr(cn,en)}${k==='timingEvidence'?'<span data-time-proof></span>':''}</small>${esc(text)}</label>
    ${k==='correction'?'<label class="ref-field">Reference frame<input type="text" data-prose="referenceFrame" maxlength="160" placeholder="Main image at 3.20 s · +X right, +Y down" value="'+esc(a.referenceFrame)+'"></label>':''}
    <textarea rows="${k==='correction'?5:k==='spatialSentence'?4:3}" maxlength="800" id="prose-${k}" data-prose="${k}" aria-label="${tr(cn,en)} · ${tr('理由','Evidence')}" placeholder="${hint}">${esc(a[k])}</textarea>
    ${options.length?`<div class="brief-checks" role="group" aria-label="${esc(text)}"><small>${tr("错误标签 · 选填","Optional errors")}</small>${options.map((o,i)=>`<label><input type="checkbox" data-check-key="${k}" value="${esc(o)}" ${a.checks?.[k]?.includes(o)?'checked':''}><span>${esc(o)}</span></label>`).join('')}</div>`:''}
    ${k==='failureSummary'?`<label data-other-label ${hasOther?'':'hidden'}>${tr('请写明Other failure的具体表现','Describe the other failure')}<input data-other type="text" maxlength="220" value="${esc(a.otherFailure)}" placeholder="${tr('例如夹爪松开时碰倒了目标容器','E.g. The gripper knocked over the bin.')}"></label>`:''}
   </section>`
 }).join('')+`<label class="view-entry">${tr('证据视角','Evidence view')}<span>${tr('选填','Optional')}</span>
 <input type="text" maxlength="120" data-prose="viewText" placeholder="${tr('如主视角、腕部视角，或两者结合','Main view, wrist view or both')}" value="${esc(a.viewText)}"></label>`
}
export function bindForm(root,q,a,card,player,save){
 root.querySelectorAll('[data-prose]').forEach(el=>{el.oninput=()=>{a[el.dataset.prose]=el.value;save()}})
 const other=root.querySelector('[data-other]')
 if(other)other.oninput=()=>{a.otherFailure=other.value;save()}
 root.querySelectorAll('[data-check-key]').forEach(el=>el.onchange=()=>{
  const k=el.dataset.checkKey
  const chosen=[...root.querySelectorAll('[data-check-key="'+k+'"]:checked')].map(n=>n.value)
  ;(a.checks??={})[k]=chosen
  if(other&&k==='failureSummary'){
   const visible=chosen.includes('Other failure')
   root.querySelector('[data-other-label]').hidden=!visible
   if(visible){a.otherFailure=other.value;other.focus()}else delete a.otherFailure
  }
  save()
 })
}
