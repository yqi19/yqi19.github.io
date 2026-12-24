import {languagePicker,bindLanguagePicker,localeURL} from './i18n.js?v=8'
import {tr} from './lang.js?v=30'
const page=document.querySelector('#training-placeholder')
page.innerHTML=`<header class="topbar"><div class="header-inner"><b>RoboJudge 2　/　VQA</b><div class="account">${languagePicker()}</div></div></header>
<main class="shell stack training-start" style="max-width:940px"><h1>${tr('单视频评估指南','Single-video guide')}</h1>
<video style="background:#122241;width:100%;max-height:70vh;border-radius:12px" src="./RoboJudge2-Guide-ZH.mp4?v=30" playsinline controls preload="metadata"></video>
<div class="inline"><a class="btn primary" href="./?review=spoon">${tr('查看示例','Open examples')}</a><a class="btn" download href="./RoboJudge2-Guide-ZH.mp4?v=30">${tr('下载操作视频','Download guide')}</a></div>
${[
 ['先看物理','Physics first','先给物理合理性打 1–5 分，只看画面，文字可随时修改。自然滑落符合重力，即使任务失败。轻微问题选部分，明显违背选不符。未出现相关交互选不适用，遮挡或证据不足选看不清。','A natural slip can be physically valid. Use Partial for minor issues, Fail for clear violations, N/A for absent events and Unclear for insufficient evidence.'],
 ['物理 QA','Physics QA','核对模型对异常现象和严重程度的描述。如果没有异常，写「未见异常」即可。任务失败不等于违反物理规律。','Review the physical observation and its severity. A failed task can be physically valid.'],
 ['空间描述','Spatial understanding','只用一句话，写清物体相对目标的位置、接触或支撑。例如「金铃仍由桌面承托，与已升高的夹爪分离」。看不清深度时不猜测远近。','Use one sentence about the spatial relation. Avoid guessing depth.'],
 ['失败理解','Failure understanding','写清发生了什么，哪一步没做成。若重试，用事实说明恢复了什么。只填「其他失败」无法提交。视角和证据片段选填，直接在播放器下方拖选时间。','Explain what happened and any recovery. View and interval are optional. Drag the evidence strip under the player to select a time range.'],
 ['复核与导出','Review and export','我的记录可导出逐问 JSONL。管理员在当前浏览器管理 QC、原始记录与一致性。只按敷衍或流程违规做 QC，意见不同不剔除。每条保留 3 人，总分取中位数，细项取多数，无多数交复核。','Export JSONL in My records. Review QC locally. Exclude only for documented process issues, never disagreement. Keep three raters. Use median scores, majority labels and review ties.']
].map(([a,b,c,d],i)=>`<section class="panel pad stack"><h2>0${i+1}　${tr(a,b)}</h2><p>${tr(c,d)}</p></section>`).join('')}
<div class="inline"><a class="btn primary" href="examples.html#slip">${tr('看真实片段','View examples')}</a><a class="btn" href="${localeURL('./')}">${tr('返回工作台','Back')}</a></div></main>`
bindLanguagePicker(page)
