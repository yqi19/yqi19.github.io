import {tr} from './lang.js?v=30'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function spatialText(a){
 if(a?.spatialSentence!=null)return a.spatialSentence
 return a?.spatialReason||a?.segments?.map(d=>d.note).filter(Boolean).join(' ')||''
}
export const spatialReady=a=>!!spatialText(a).trim()
export function spatialForm(a){
 return `<section class="free-question" id="plain-spatial">
 <label for="spatial-sentence"><small>Q1　Spatial Understanding</small>${tr('物体和目标的空间关系如何？','Where is the object relative to the target?')}</label>
 <textarea id="spatial-sentence" rows="3" data-prose="spatialSentence" maxlength="800" placeholder="${tr('一句话说明哪个物体在哪里、是否接触或受到支撑。','Describe position, contact or support in one sentence.')}">${esc(spatialText(a))}</textarea>
 <p class="example-line">${tr('示例　夹爪已抬高，金铃仍在夹爪下方的桌面上，没有随它离桌。','Example　The bell stays on the table below the raised gripper.')}</p></section>`
}
