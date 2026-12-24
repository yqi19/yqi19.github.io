import {tr} from './criteria.js?v=30'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function diagnosticForm(q,a,card){
 const pa=q.id==='physics'
 const question=(key,num,title,text,hint,ref)=>`<section class="free-question"><label for="prose-${key}"><small>Q${num}　${title}</small>${text}</label>
 <textarea rows="${key==='severity'?2:3}" maxlength="800" id="prose-${key}" data-prose="${key}" placeholder="${hint}">${esc(a[key])}</textarea>
 <p class="example-line">${ref}</p></section>`
 return (pa?
 question('observation',1,'Physics Understanding',tr('画面中发生了什么物理异常？','What physical violation is visible?'),tr('没有异常可以写「未见异常」。','If none, write “No visible violation”.'),tr('示例　锅身几乎没转动，黑色短柄却从右侧变到了左侧。','Example　The handle switches sides without the pot turning.'))+
 question('severity',2,'Severity',tr('物理异常有多严重？','How severe is the physical violation?'),tr('简述异常对画面的影响，或写「无」。','Describe the effect or write “None”.'),tr('示例　异常明显，无法连续追踪锅柄与夹爪的接触。','Example　The discontinuity makes contact hard to track.')):
 question('failureSummary',2,'Failure Understanding',tr('操作中发生了什么，哪一步没做成？','What happened and which step failed?'),tr('用一句话说清失败经过。成功时描述完成的结果。','Describe the failure or the observed successful result.'),tr('示例　勺子脱手后被重新夹起，但片尾仍没放到毛巾上。','Example　The spoon was grasped again but never placed on the towel.')))+
 `<label class="view-entry">${tr('证据视角','Evidence view')}<span>${tr('选填','Optional')}</span>
 <input type="text" maxlength="120" data-prose="viewText" placeholder="${tr('如主视角、腕部视角，或两者结合','Main view, wrist view or both')}" value="${esc(a.viewText)}"></label>`
}
export function bindForm(root,q,a,card,player,save){
 root.querySelectorAll('[data-prose]').forEach(el=>{
  el.oninput=()=>{a[el.dataset.prose]=el.value;save()}
 })
}
