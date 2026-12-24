import {promptFor} from './prompts.js?v=34'
import {language} from './i18n.js?v=34'
import {tr} from './lang.js?v=34'
export {tr}
import {spatialReady,spatialText} from './spatial.js?v=34'
const collect=rows=>rows.map(([id,zh,en,hint,hintEn])=>({id,label:tr(zh,en),criterion:tr(hint,hintEn)}))
export const legacyPhysics=collect([
 ['integrity','操作主体的结构稳定吗？','Does the actor keep its structure?','手指、连杆或夹爪是否变形、增减或断开。','Check for warped, missing or extra fingers, joints or links.'],
 ['persistence','物体和场景保持一致吗？','Do objects and the scene persist?','排除遮挡和镜头移动，检查消失、复制和身份变化。','Check disappearance or duplication, allowing for occlusion and camera motion.'],
 ['motion','运动轨迹连续吗？','Is motion continuous?','注意位置突跳。低帧率导致的模糊不能直接当作瞬移。','Look for abrupt jumps. Allow for sparse frames and blur.'],
 ['contact','接触能解释物体的运动吗？','Does contact explain the motion?','如夹爪还没碰到，物体就跟着移动。未发生相关交互选不适用。','Check whether an object follows a gripper before contact. Skip if there is no interaction.'],
 ['support','支撑与重力表现合理吗？','Are support and gravity plausible?','抬起时有支撑，失去支撑后会下落。正常掉落不扣物理分。','Check support while lifting and falling after release. A natural drop is physically valid.'],
 ['collision','实体碰撞时能避免互相穿透吗？','Are collisions free of interpenetration?','重点看指尖、容器壁和桌面。图像重叠不一定是穿透。','Check fingertips, container walls and surfaces. Overlap in projection is inconclusive.'],
 ['material','材料反应符合常识吗？','Do materials behave plausibly?','刚体不应随意拉伸。衣物可折叠，液体可流动。','Rigid objects retain shape. Fabric can fold and liquids can flow.']
])
export const physics=[]
export const legacyInstruction=collect([
 ['agent','执行者符合要求吗？','Is the actor correct?','对照首帧和指令，核对执行者、工具及协作要求。','Compare the actor with the initial frame and any specified tool or team.'],
 ['target','操作的是指定物体吗？','Is the correct object manipulated?','核对颜色、类别、方位和身份，分清同类物体。','Check category, identity, color and location.'],
 ['action','实际执行了要求的动作吗？','Was the requested action performed?','靠近不等于抓住，碰到不等于拿起。完全没执行选未满足。','Distinguish reaching, touching and lifting. No attempt at the required task is a miss.'],
 ['order','动作顺序符合要求吗？','Was the required order followed?','仅限明确的先后要求。未进入后续阶段选不适用。','Only for specified sequences. Unreached later stages are not applicable.'],
 ['placement','方向或放置位置正确吗？','Is the direction or placement correct?','区分里面、旁边、上方和接触。没有进入放置阶段选不适用。','Distinguish inside, beside and on top. Skip unreached placement.'],
 ['coverage','要求的数量和步骤都完成了吗？','Were all required items and steps covered?','少拿、漏做或多做改变了结果，都要指出。','Identify omitted items or steps and extra actions that change the result.'],
 ['end_state','结束时目标状态成立吗？','Does the final state meet the goal?','看最后状态。曾经完成又丢失也要记录。遮挡选看不清。','Check the end, including lost progress. Use unclear for occlusion.']
])
export const instruction=[]
export const opts=[
 {value:2,label:tr('符合','Pass')},{value:1,label:tr('部分','Partial')},{value:0,label:tr('不符','Fail')},
 {value:'na',label:tr('不适用','N/A')},{value:'unknown',label:tr('看不清','Unclear')}
]
export const cameras={main:tr('主视角','Main'),agentview:tr('外部视角','External'),wrist:tr('腕部','Wrist'),head:tr('头部','Head'),left_wrist:tr('左腕','Left wrist'),right_wrist:tr('右腕','Right wrist')}
export const failures={none:tr('无明显失败','No visible failure'),miss:tr('抓空或未接触','Missed grasp/contact'),drop:tr('滑脱或掉落','Slip/drop'),wrong:tr('对象或动作错误','Wrong object/action'),place:tr('放置或对齐失败','Placement/alignment'),stuck:tr('停滞或遗漏','Stall/omission'),other:tr('其他失败','Other failure'),unknown:tr('无法判断','Unclear')}
export const recovery={no_retry:tr('没有补救','No retry'),retry_failed:tr('尝试补救，未恢复','Retried, still failed'),recovered:tr('已恢复该步骤','Subgoal restored'),unknown:tr('结尾截断或不可见','Truncated or unclear')}
export const impact={minor:tr('短暂偏差，没打断当前步骤','Minor disruption, step continues'),interrupted:tr('当前步骤中断或需要重做','Step interrupted or repeated'),blocked:tr('到片尾仍卡在这一步','Step still blocked at the end'),unknown:tr('无法判断影响','Unclear impact')}
export const physicalFailures={
 none:tr('没有可见物理异常','No visible physical violation'),
 warp:tr('手臂、夹爪或物体变形','Deformation'),
 discontinuity:tr('瞬移、消失或复制','Teleportation, disappearance or duplication'),
 penetration:tr('实体穿透','Interpenetration'),
 contact:tr('无接触带动或异常粘连','Motion without contact or unnatural adhesion'),
 gravity:tr('无支撑悬浮或异常下落','Unsupported motion or implausible gravity'),
 dynamics:tr('碰撞、惯性或材料响应异常','Implausible collision, inertia or material response'),
 other:tr('其他物理异常','Other physical violation'),unknown:tr('证据不足','Insufficient evidence')
}
export const physicalRecovery={
 persistent:tr('异常持续到片尾','Persists to the end'),
 partial:tr('部分恢复或异常复发','Briefly improves or recurs'),
 recovered:tr('画面恢复物理一致性','Physical consistency restored'),
 unknown:tr('后续被遮挡或视频截断','Occluded or truncated')
}
export const physicalImpact={minor:tr('局部异常，主体和接触仍可辨','Local anomaly, contact still readable'),interrupted:tr('异常破坏关键交互','Disrupts a key interaction'),blocked:tr('持续异常，无法追踪物体状态','Object state no longer traceable'),unknown:tr('看不清','Unclear')}
export const coreIds={physics:['integrity','persistence','interaction_realism'],instruction:['agent','target','end_state']}
export const coreNames={integrity:'agent_consistency',persistence:'scene_consistency',interaction_realism:'interaction_realism',agent:'agent_match',target:'object_correct',end_state:'goal_completed'}
export const coreLabels=a=>Object.fromEntries(Object.entries(coreNames).filter(([id])=>a?.subscores?.[id]!==undefined).map(([id,name])=>[name,a.subscores[id]]))
export const coreReady=(q,a)=>coreIds[q.id].every(k=>opts.some(o=>o.value===a?.subscores?.[k]))
export const schemes=id=>id==='physics'?{types:physicalFailures,results:physicalRecovery,effects:physicalImpact}:{types:failures,results:recovery,effects:impact}
export const noEvent=id=>id==='physics'?tr('无可见物理异常','No visible physical violation'):tr('无可见执行失败','No visible execution failure')
export const temporalLabels={visible:tr('能定位首次异常','Visible onset'),unknown:tr('起点不可见或难确定','Onset unclear'),na:tr('不适用','Not applicable')}
export const issue=v=>v===0||v===1
export const failed=f=>!!f&&!['none','unknown'].includes(f)
export const retry=r=>['retry_failed','recovered','partial'].includes(r)
export const later=f=>Number(f.after?.start)>Number(f.start)&&(!(f.timing==='visible')||Number(f.after.start)>f.onset)
export function evidenceOK(d,duration){
 return !!d?.object?.trim()&&!!d?.text?.trim()&&!!d.view&&d.start!==''&&d.end!==''&&Number(d.start)>=0&&Number(d.end)>Number(d.start)&&Number(d.end)<=duration+.002
}
export const vague=s=>!s?.trim()||/^(其他|其它|其他失败|其它失败|other|other failure)[。.!！\s]*$/i.test(s.trim())
export function missing(q,a){
 if(!q?.diagnostics)return 0
 return q.id==='physics'?Number(vague(a?.observation))+Number(vague(a?.severity)):
  Number(!spatialReady(a)||vague(spatialText(a)))+Number(vague(a?.failureSummary))+Number(vague(a?.timingEvidence))+Number(vague(a?.correction))+Number(vague(a?.referenceFrame))+Number(a?.checks?.failureSummary?.includes('Other failure')&&vague(a?.otherFailure)||0)
}
export function describe(d){
 return d?.text ? (d.start+'–'+d.end+' s · '+cameras[d.view]+' · '+d.object+' — '+d.text) : ''
}
export function answerText(i,a){
 const v=a?.subscores?.[i.id]
 return [opts.find(o=>o.value===v)?.label,issue(v)?describe(a?.details?.[i.id]):''].filter(Boolean).join(' · ')
}
export function recoveryText(f,id='instruction'){
 const {types,effects,results}=schemes(id)
 if(!f?.type)return ''
 return [types[f.type],effects[f.impact],temporalLabels[f.timing],f.timing==='visible'?f.onset+' s':'',failed(f.type)?describe(f):'',results[f.result],retry(f.result)?describe(f.after):''].filter(Boolean).join(' · ')
}
export function records(tasks,rows){
 return rows.filter(a=>a.status==='submitted').flatMap(a=>{
  const t=tasks.find(t=>t.id===a.taskId)
  if(!t)return []
  return t.questions.flatMap(q=>{
   const ans=a.answers[q.id]
   const common={all_diagnostics:{...coreLabels(a.answers.physics),...coreLabels(a.answers.instruction)},physics_reason:a.answers.physics.reason,instruction_reason:a.answers.instruction.reason,diagnostics:coreLabels(ans),physics_plausibility_score:Number(a.answers.physics.value)||null,instruction_following_score:Number(a.answers.instruction.value)||null,video_id:t.episodes[0].id,task_id:t.id,annotator_id:a.userId,rubric:a.scoreRubric,axis:q.id,score:ans.value==='unknown'?null:Number(ans.value),summary:ans.reason,language,instruction:q.id==='physics'?null:t.prompt,expected_zh:q.id==='physics'||t.card.expected_en?null:t.card.expected_zh,expected_en:q.id==='physics'?null:t.card.expected_en||null,views:t.card.view_order,plays:a.watches[t.episodes[0].id]?.plays}
   if(a.scoreRubric==='rj2-vqa-3.2'){
    const items=q.id==='physics'?
    [['physics_plausibility','physics_observation','observation'],['physics_plausibility','physics_severity','severity']]:
    [['failure_understanding','failure_understanding','failureSummary'],['temporal_localization','timing_evidence','timingEvidence'],['spatial_deviation','spatial_understanding','spatialSentence'],['spatial_correction','cause_and_correction','correction']]
    return items.map(([category,question_id,k])=>{
     const prompt=promptFor(t.card.id,k)
     return {...common,category,question_id,reference_frame:q.id==='instruction'?ans.referenceFrame:null,question:prompt.text,choices:prompt.options,selected:ans.checks?.[k]||[],answer:ans[k],other_failure:k==='failureSummary'?ans.otherFailure||null:null,view:ans.viewText||null,interval:ans.interval||null}
    })
   }
   if(a.scoreRubric==='rj2-vqa-3.0'){
    const items=q.id==='physics'?[
      ['physics_plausibility','physics_observation',tr('画面中发生了什么物理异常？','What physical violation is visible?'),ans.observation],
      ['physics_plausibility','physics_severity',tr('物理异常有多严重？','How severe is it?'),ans.severity]
    ]:[
      ['spatial_deviation','spatial_understanding',tr('物体和目标的空间关系如何？','Where is the object relative to the target?'),spatialText(ans)],
      ['failure_understanding','failure_understanding',tr('操作中发生了什么，哪一步没做成？','What happened and which step failed?'),ans.failureSummary]
    ]
    return items.map(([category,question_id,question,answer])=>({...common,category,question_id,question,answer,view:ans.viewText||null,interval:ans.interval||null}))
   }
   const isOld=a.scoreRubric!=='rj2-vqa-2.5'
   const items=(isOld?(q.id==='physics'?legacyPhysics:legacyInstruction):[]).map(i=>({...common,category:q.id==='physics'?'physics_plausibility':'instruction_following',question_id:i.id,question:i.label,choice:ans.subscores[i.id],answer:answerText(i,ans),evidence:issue(ans.subscores[i.id])?ans.details[i.id]:null}))
   if(q.id==='instruction'){
    items.push({...common,category:'spatial_deviation',question_id:'spatial_grounding',question:tr('相对位置、接触和朝向符合指令吗？','Do the spatial relations match the task?'),choice:ans.spatial,answer:spatialText(ans),segments:ans.segments||[]})
   }
   const f=ans.failure
   if(f?.type&&!(q.id==='physics'&&f.type==='none'&&!isOld)){
    const pa=q.id==='physics'
    if(f.type==='none'||f.type==='unknown'||f.timing){
     const t=f.type==='none'?'na':f.timing||'unknown'
     items.push({...common,category:'temporal_localization',question_id:pa?'physics_onset':'failure_onset',question:pa?tr('何时首次出现物理异常？','When is the first physical violation visible?'):tr('最早何时能看出执行偏离目标？','When is the first deviation visible?'),choice:t,answer:t==='visible'?f.onset+' s · '+describe(f):t==='na'?noEvent(q.id):temporalLabels[t],onset_s:t==='visible'?f.onset:null,evidence:failed(f.type)?{start:f.start,end:f.end,view:f.view,object:f.object,text:f.text}:null})
    }
    items.push({...common,category:'failure_understanding',impact:f.impact||null,question_id:pa?'physics_recovery':'failure_recovery',question:pa?tr('画面中出现了什么物理异常？','What physical violation occurred?'):tr('任务在哪一步失败？','Where did execution first fail?'),choice:f.type,answer:recoveryText(f,q.id),recovery_evidence:f.after||null,recovery:f.result||null,evidence:failed(f.type)?f:null})
   }
   return items
  })
 })
}
