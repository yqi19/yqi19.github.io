import {languagePicker,bindLanguagePicker,localeURL} from './i18n.js?v=8'
import {tr} from './lang.js?v=29'
const page=document.querySelector('#training-placeholder')
page.innerHTML=`<header class="topbar"><div class="header-inner"><b>RoboJudge 2　/　VQA</b><div class="account">${languagePicker()}</div></div></header>
<main class="shell stack training-start" style="max-width:940px"><h1>${tr('单视频评估指南','Single-video guide')}</h1>
<video style="background:#122241;width:100%;max-height:70vh;border-radius:12px" src="./RoboJudge2-Guide-ZH.mp4" playsinline controls preload="metadata"></video>
<div class="inline"><a class="btn primary" href="./?review=spoon">${tr('查看示例','Open examples')}</a><a class="btn" download href="./RoboJudge2-Guide-ZH.mp4">${tr('下载操作视频','Download guide')}</a></div>
${[
 ['先看物理','Physics first','先给物理合理性打 1–5 分，只看画面，文字可随时修改。自然滑落符合重力，即使任务失败。轻微问题选部分，明显违背选不符。未出现相关交互选不适用，遮挡或证据不足选看不清。','A natural slip can be physically valid. Use Partial for minor issues, Fail for clear violations, N/A for absent events and Unclear for insufficient evidence.'],
 ['再核对任务','Then check the instruction','核对主体、对象、动作、顺序和终态。未尝试必要动作算没做到，后续未进入的阶段标不适用。为指令遵循独立打 1–5 分。第二页最多 2 道物理 QA，第三页 3 道指令 QA，分别记录空间偏差、首次失败和恢复。细项不会自动改写总分。','Check actor, object, action, order and end state. Missing the required task is a failure. Skip subsequent unreached stages. Confirm each 1–5 score independently, then answer up to two physical questions and three instruction questions.'],
 ['截取空间证据','Ground the spatial relation','选择片段类型，在播放器下方拖出开始和结束时间。暂停在关键帧，在同一视角先点 A 实际对象、再点 B 参照物。前后按镜头远近，高度看支撑或运动；屏幕上方未必更高。看不清就保留未知。','Choose a segment and drag across the strip below the player. Freeze a frame and click A (object) then B (reference) in one view. Depth uses the selected camera. Height uses gravity. Image position alone cannot determine either.'],
 ['记录失误与恢复','Separate failure and recovery','失败时记录阶段、影响和可见证据，标出最早能确认偏差的时刻。重试不等于恢复。恢复片段为选填。若有证据，请指出同一局中哪个状态重新达到。不得从单次失误猜测机器人内部原因。','Mark a visible failure. A retry is not proof of recovery. Recovery evidence is optional. Include a later interval if available. Avoid guessing internal causes.'],
 ['复核与导出','Review and export','我的记录可导出逐问 JSONL。管理员在当前浏览器管理 QC、原始记录与一致性。只按敷衍或流程违规做 QC，意见不同不剔除。每条保留 3 人，总分取中位数，细项取多数，无多数交复核。','Export JSONL in My records. Review QC locally. Exclude only for documented process issues, never disagreement. Keep three raters. Use median scores, majority labels and review ties.']
].map(([a,b,c,d],i)=>`<section class="panel pad stack"><h2>0${i+1}　${tr(a,b)}</h2><p>${tr(c,d)}</p></section>`).join('')}
<div class="inline"><a class="btn primary" href="examples.html#slip">${tr('看真实片段','View examples')}</a><a class="btn" href="${localeURL('./')}">${tr('返回工作台','Back')}</a></div></main>`
bindLanguagePicker(page)
