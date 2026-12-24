import {spatialText} from './spatial.js?v=35'
import cards from './clips.js?v=35'
import {coreReady,tr,opts,physics,instruction,missing,answerText,recoveryText,cameras} from './criteria.js?v=35'
import { t as msg } from "./i18n.js?v=35";

export const ROUND = Object.freeze({ id: "single100", version: "vqa-3.2", title: msg("Robojudge2 试跑"), target: 3 });

export const types = {
  score: tr("单视频评估","Single-video VQA")
};

export const taskQueue = task => ["stages","qa"].includes(task?.type)?"score":task?.type;

const options = (rows) => rows.map(([value, label, detail]) => ({ value, label, detail }));

export const SCORE_RUBRIC = "rj2-vqa-3.2";
export const SUBSCORE_OPTIONS=opts;
const physical = {
  id: "physics",
  label: tr("物理合理性 · Physics Plausibility","Physics Plausibility"),
  criterion: msg("只看视频，判断操作主体、场景和物体、接触与运动是否合理。"),
  options: options([
    [1,msg("全程严重异常"),msg("严重的物理错误贯穿整段视频。")],
    [2,msg("有严重异常"),msg("出现严重物理错误，例如抓取时夹爪明显穿过物体。")],
    [3,msg("局部明显异常"),msg("部分片段有明显的物理异常。")],
    [4,msg("仅有轻微异常"),msg("只有轻微的物理异常，例如夹爪边缘短暂变形，关键动作仍符合物理。")],
    [5,msg("无可见异常"),msg("整段视频中没有可见的物理违规。")]
  ]),
  diagnostics: physics
};

const goal = {
  id: "instruction",
  label: tr("指令遵循 · Instruction Following","Instruction Following"),
  criterion: msg("对照指令和视频首帧，核对操作主体、目标物体和最终结果。"),
  options: options([
    [1,msg("没做这件事"),msg("没开始做指令里的事，或完全做了别的事。")],
    [2,msg("重大偏差"),msg("做了相关动作，但用错物体或明显偏离指令。")],
    [3,msg("部分完成"),msg("只完成了一部分要求。")],
    [4,msg("差一个小细节"),msg("主要目标做到了，只漏了非关键要求。")],
    [5,msg("做成了"),msg("东西、动作和最后状态都符合指令。")]
  ]),
  diagnostics: instruction
};

export const missingSubscores=missing;

export function ratingComplete(q,a){
 return coreReady(q,a) && q.options.some(o=>String(o.value)===String(a?.value)) && !!a?.reason?.trim();
}
export function axisComplete(q,a){
 return ratingComplete(q,a) && missing(q,a)===0;
}
export function subscoreSummary(q,a){
 return [a?.observation,a?.severity,a?.failureSummary,a?.otherFailure,a?.timingEvidence,a?.correction,a?.referenceFrame,a?.outcome,a?.viewText,q.id==='physics'?tr('主体结构','Agent consistency')+' '+(opts.find(o=>o.value===a?.subscores?.integrity)?.label||'–')+' · '+tr('场景与物体','Scene and object')+' '+(opts.find(o=>o.value===a?.subscores?.persistence)?.label||'–'):'',a?.subscores?.interaction_realism!==undefined?tr('交互真实性','Interaction realism')+' '+opts.find(o=>o.value===a.subscores.interaction_realism)?.label:'',...(q?.diagnostics??[]).filter(i=>a?.subscores?.[i.id]!==undefined).map(i=>i.label+' '+answerText(i,a)),recoveryText(a?.failure,q.id),spatialText(a)].filter(Boolean).join(' · ')
}

const stageOptions = options([
  ["success",msg("成功"),msg("这一步做成了。")],
  ["failed",msg("失败"),msg("做了这一步，但没做成。")],
  ["na",msg("不适用"),msg("视频里没做到这一步。")]
]);

const stage = (id, label, criterion) => ({id, label, criterion, options:stageOptions});
const doneOptions = options([
  ["success",msg("成功"),msg("所有必需步骤均有证据，且最终状态正确。")],
  ["failed",msg("失败"),msg("至少一项必需条件未成立。")]
]);

export const taskText = msg("用夹爪把红色方块放进绿色托盘。");
export const expected = msg("结束时红方块留在托盘内，夹爪已松开。");
const view = (id, label = msg("正面")) => ({id, label});
const episode = (id, ...views) => ({id, views});

export const TASKS=cards.map((card,i)=>{
 const asset={id:card.id,label:card.view_order.map(k=>cameras[k]).join("  /  "),format:"mp4"}
 return {id:"V-"+String(i+1).padStart(3,"0"),card,type:"score",episodes:[episode(card.id,asset)],
  source:tr("匿名单视频","Blind video"),prompt:card.instruction,
  expected:tr(card.expected_zh,"Verify all stated actions and the final state. Use Unclear if the video cannot establish the outcome."),
  questions:[physical,goal].map(q=>({...q,seconds:card.seconds,options:q.options}))}
})

export const TRAINING = {
  id:"training",type:"training",episodes:[episode("practice",view("s05"))],prompt:taskText,expected,
  questions:[
    {id:"completion",label:msg("视频里，指令完成了吗？"),criterion:msg("观察红方块最后的位置。"),options:doneOptions},
    stage("practice_release",msg("放置阶段怎么填？"),msg("先确认机器人是否进入放置阶段。"))
  ],
  answer:{completion:"failed",practice_release:"na"}
};

export function questionOptions(question, order) {
  if (question.id !== "preference" && question.choiceMode!=="episodes") return question.options;
  return [...order.map((id,index)=>({value:id,label:msg("视频 ")+String.fromCharCode(65+index)})),{value:"tie",label:msg("并列")}];
}

export const issueCategories = Object.freeze({
  playback:msg("视频无法观看"),
  hidden:msg("关键画面不可见"),
  unclear:msg("题目有歧义"),
  sync:msg("视角不同步")
});

export function issueText(record) {
  const label=issueCategories[record.reportCategory];
  return label ? label+" · "+record.report : record.report;
}
