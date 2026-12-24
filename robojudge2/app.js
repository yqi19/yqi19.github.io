import {prepare,savePilot} from './offline.js?v=35'
import {stageSubmission,send,watchUploads,status as uploadStatus,host as serviceURL} from './cloud.js?v=35'
import {loadMedia} from './media-source.js?v=35'
import {addTimeline} from './timeline.js?v=35'
import {reviewSetup,reviewHeader,confirmReview,reviewer,directionCard} from './review.js?v=35'
import {sheet} from './sheet.js?v=35'
import {coreLabels} from './criteria.js?v=35'

import {tr,records} from './criteria.js?v=35'
import {diagnosticForm,bindForm} from './forms.js?v=35'
import { t as msg, languagePicker, bindLanguagePicker, localeURL, demoName } from "./i18n.js?v=35";
import { isQaTask, qaStatus } from "./qa.js?v=35";
import { qaEvidenceMarkup, qaFlowMarkup, bindQaEvidence } from "./qa-fields.js?v=35";

(async function setup() {
  const s = await import("./store.js?v=35");
  const { ROUND, TASKS, TRAINING, types, taskQueue, questionOptions, issueCategories, issueText, SCORE_RUBRIC, SUBSCORE_OPTIONS, ratingComplete, axisComplete, missingSubscores, subscoreSummary } = await import("./rubric.js?v=35");
  const { attachPlayer, finished, mediaCard } = await import("./player.js?v=35");
  const { adminUI } = await import("./admin.js?v=35");
  const app = document.querySelector("#app");
  document.querySelector(".skiplink").textContent=msg("跳到内容");
  const modal = document.querySelector("#modal");
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const badge = (label, kind="") => `<span class="badge ${kind}">${esc(label)}</span>`;
  const button = (label, action, kind="") => `<button type="button" class="btn ${kind}" data-action="${action}">${esc(label)}</button>`;
  const guideLinks = () => review?`<div class="action-row guide-only"><a href="training.html" target="_blank">Review standards ↗</a></div>`:`<div class="action-row"><a class="btn" href="./RoboJudge2-Guide-EN.mp4?v=34" target="_blank" rel="noopener">▶ ${tr("操作视频","Video guide")}</a>${!review?`<a class="btn" href="./?review=spoon" target="_blank">${tr("查看示例","Examples")}</a>`:""}<a class="btn" href="examples.html" target="_blank">${tr("空间示例","Examples")}</a><a class="btn" href="${localeURL("./training.html")}" target="_blank" rel="noopener">${msg("培训材料")}</a></div>`;
  const heading = (title, copy="", extra="") => `<div class="page-heading"><div><h1>${esc(title)}</h1>${copy?`<p class="secondary">${esc(copy)}</p>`:""}</div>${extra}</div>`;
  const videoLabel = (index, task) => task.type==="compare" ? msg("视频 ")+String.fromCharCode(65+index) : msg("视频");
  const mobile = navigator.userAgentData?.mobile || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints>1);
  const review=reviewSetup(TASKS[0])
  const preview=!!review||new URL(location.href).searchParams.get('preview')==='1'
  let previewStep=review&&['2','3'].includes(new URL(location).searchParams.get('page'))?+new URL(location).searchParams.get('page'):0
  const previewTask=review?.task||{...TASKS[0],id:'DEMO',prompt:'Place the spoon on the blue towel.',
   expected:tr('片段结束时，勺子落在蓝毛巾上并由毛巾支撑。','The spoon rests on the blue towel at the end of the clip.'),
   card:{id:'example',view_order:['main'],seconds:3.8,fps:5,expected_zh:'勺子在蓝毛巾上。'},
   questions:TASKS[0].questions.map(q=>({...q,seconds:3.8})),
   episodes:[{id:'example',views:[{id:'example',format:'mp4',label:tr('主视角','Main view'),url:'./examples/slip.mp4',poster:'./examples/initial.jpg'}]}]}
  const demoDraft=()=>({taskId:'DEMO',userId:'preview',order:['example'],watches:{},answers:{physics:{},instruction:{}}})
  let sample=review?.draft||demoDraft()
  let user = s.userId(), players = [], toastTimer, dialogPlayers = [];
  if (!s.personFor(user) && user !== s.admin.id) user = null;
  const routeKey="rj2-eval-21-view";
  const taskKey=queue=>routeKey+"-task-"+queue;
  const savedView=sessionStorage.getItem(routeKey);
  if(savedView==="stages"){
    const legacy=TASKS.find(t=>t.type==="stages"&&s.personal(user).some(a=>a.taskId===t.id&&a.status==="draft"));
    if(legacy)sessionStorage.setItem(taskKey("score"),legacy.id);
    sessionStorage.setItem(routeKey,"score");
  }
  const availableViews=user===s.admin.id?["people","rounds"]:[...Object.keys(types),"training","practice","mine"];
  let view=availableViews.includes(savedView)?savedView:
    user===s.admin.id?"people":"score";

  function notify(message){
    const node = $("#announce");
    clearTimeout(toastTimer);
    node.textContent = message;
    node.hidden = false;
    toastTimer = setTimeout(() => {node.hidden=true;}, 3800);
  }
  function syncBlind(task,a,decision){
    const clip=task.episodes[0].id
    const row={kind:'blind_review',example_id:clip,reviewer:a.userId==='demo-member'?reviewer():s.personFor(a.userId)?.name||a.userId,
      decision,reviewed_at:new Date().toISOString(),plays:a.watches[clip].plays,watched:a.watches[clip].ranges,
      human_answers:a.answers,changes:a.edits||[],qa:records([task],[{...a,status:'submitted'}])}
    const item=stageSubmission(structuredClone(row))
    send(item).catch(e=>notify(e.message))
  }
  function stopDialogPlayback() {
    dialogPlayers.forEach(p=>p.controller.dispose());
    dialogPlayers=[];
  }
  function showDialog(title, body, wide=false) {
    stopDialogPlayback();
    if (modal.open) modal.close();
    modal.classList.toggle("wide-dialog",wide);
    modal.innerHTML = `<div class="dialog-head"><h2 id="modal-title">${esc(title)}</h2>${button(msg("关闭"),"close","quiet")}</div><div class="dialog-body">${body}</div>`;
    modal.querySelector("[data-action=close]").onclick = () => modal.close();
    modal.showModal();
    return modal;
  }

  function inspectMedia(episodes) {
    dialogPlayers=episodes.map(({episode,label})=>({
      id:episode.id,
      controller:attachPlayer(modal.querySelector(`[data-episode="${episode.id}"]`),episode,label,{},()=>{},notify,()=>{
        dialogPlayers.filter(p=>p.id!==episode.id).forEach(p=>p.controller.pause());
      })
    }));
    return cue=>dialogPlayers.find(p=>p.id===cue.episodeId)?.controller.preview(cue);
  }
  const admin = adminUI({s,esc,badge,button,heading,showDialog,notify,render,TASKS,types,ROUND,mediaCard,inspectMedia});
  modal.addEventListener("close", () => {if (!modal.open) stopDialogPlayback();});

  function header(person){
    const nav = person?.id===s.admin.id ? [["people",msg("全员进度")],["rounds",msg("轮次与覆盖")]] :
      [["score",types.score],["training",msg("培训")],["mine",msg("我的记录")]];
    return `<header class="topbar"><div class="header-inner">
      <div class="brand"><span class="mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 5h14v14H5zM9 9h6v6H9zM2 9h3m-3 6h3m14-6h3m-3 6h3"/></svg></span>RoboJudge 2 <span class="badge">VQA</span></div>
      ${person?`<nav class="nav" aria-label="${msg("主导航")}">${nav.map(([id,name])=>`<button type="button" data-view="${id}" ${view===id||id==="training"&&view==="practice"?'aria-current="page"':""}>${name}</button>`).join("")}</nav>
      <div class="account">${languagePicker()}<span class="name">${esc(demoName(person))}</span>${button(msg("退出"),"sign-out","quiet")}</div>`:`<div class="account">${languagePicker()}<span class="badge">${msg("演示版")}</span></div>`}</div></header>`;
  }
  function selectActor(id){
    user = id;
    s.signIn(id);
    navigate(id===s.admin.id ? "people" : "score");
  }
  function entry(){
    $("#main").innerHTML=`<section class="intro">
      <h1>Please watch this demo about how to annotate.</h1>
      <div class="walkthrough"><video data-media-src="./RoboJudge2-Guide-EN.mp4?v=34" controls playsinline preload="metadata" poster="./examples/spoon-landed.jpg" aria-label="70-second annotation demo with English narration and captions"></video></div>
      <form class="intro-controls"><label>Reviewer name<input id="reviewer-name" maxlength="48" required value="${esc(reviewer())}" autocomplete="off"></label><button type="submit" class="btn primary" id="start-review">Start annotation →</button><a href="training.html">Review standards</a><a href="./RoboJudge2-Quick-Guide.pdf" target="_blank">PDF</a></form>
      <div class="offline-line"><span data-offline role="status">Preparing offline review…</span></div>
      <details><summary>${tr('独立盲标和管理 · 100 条视频','More options')}</summary><div class="action-row">${button(tr('开始试标','Try the pilot'),'demo')}${button(tr('新建标注员','New rater'),'register')}${button(msg('登录'),'login','quiet')}${button(tr('本机管理与导出','Local export'),'admin','quiet')}<button type="button" class="btn" data-pilot-download>Save 100 pilot clips offline · 156 MB</button>${location.origin!==serviceURL?`<a href="${serviceURL}/annotate/" target="_blank" rel="noopener" class="btn">Team sign-in</a>`:''}<a href="${serviceURL}/" target="_blank" rel="noopener" class="btn">Team dashboard</a></div></details>
    </section>`
    loadMedia($(".walkthrough video"))
    $("[data-pilot-download]").onclick=e=>savePilot(e.currentTarget)
    $(".intro-controls").onsubmit=e=>{
      e.preventDefault()
      const n=$("#reviewer-name").value.trim()
      if(!n){notify("Enter a reviewer name.");return}
      try{localStorage.setItem("rj2-reviewer",n)}catch{notify("Enable browser storage to save your reviewer name.");return}
      location.href="?review=spoon"
    }
    $("[data-action=register]").onclick = () => actorForm(true);
    $("[data-action=login]").onclick = () => actorForm(false);
    $("[data-action=demo]").onclick = () => selectActor("demo-member");
    $("[data-action=admin]").onclick = () => selectActor(s.admin.id);
  }
  function actorForm(creating){
    const pane = showDialog(creating?msg("注册演示账号"):msg("登录演示账号"), `<form class="form-stack">
      <label><span class="label">${msg("演示昵称")}</span><input type="text" name="nickname" maxlength="30" required autocomplete="off" autofocus></label>
      <p role="alert" class="error" hidden></p><div class="action-row"><button class="btn primary">${creating?msg("注册并开始标注"):msg("登录")}</button></div></form>`);
    pane.querySelector("form").onsubmit = event => {
      event.preventDefault();
      const name = String(new FormData(event.currentTarget).get("nickname")).trim();
      try {
        const person = creating ? s.register(name) : s.state.people.find(p=>p.name.toLowerCase()===name.toLowerCase());
        if (!person) throw new Error(msg("这个浏览器没有该演示账号。"));
        pane.close();selectActor(person.id);
      } catch (error) {
        const node = pane.querySelector("[role=alert]");
        node.textContent = error.message;
        node.hidden = false;
      }
    };
  }

  function context(task){
    return `<div class="context"><p><strong>${msg("指令")}</strong> ${esc(task.prompt)}</p><p><strong>${msg("预期结果")}</strong> ${esc(task.expected)}</p></div>`;
  }
  function cueLabel(cue, assignment, task){
    const index = assignment.order.indexOf(cue.episodeId);
    return `${task.type==="compare"?videoLabel(index,task)+" · ":""}${cue.start.toFixed(1)}–${cue.end.toFixed(1)} ${msg("秒")}`;
  }

  function question(q, assignment, task, detail=false){
    const answer = assignment.answers[q.id] ?? {};
    const choices = questionOptions(q,assignment.order);
    const qa=q.kind==="qa";
    const episodes=assignment.order.map((id,index)=>({episode:task.episodes.find(ep=>ep.id===id),index}));
    if(detail){
      return `<section class="panel question"><h2 id="q-${q.id}">${esc(q.label)}</h2>
      <p class="criterion">${q.id==='physics'?tr('只看画面。自然滑落也可以符合物理。','Assess physical plausibility independently of task success.'):tr('只勾可确认的错误。未失败就写成功证据，遮挡时说明无法确认的部分。','Use visible evidence. If the step succeeded or is hidden, say so. Leave unsupported error tags blank.')}</p>
      <fieldset data-question="${q.id}" aria-labelledby="q-${q.id}" disabled>

      ${diagnosticForm(q,answer,task.card)}
      </fieldset></section>`;
    }
    const reasonHint=tr("一句话概括判断依据，指出最关键的画面。","Describe the key visual evidence in one sentence.")
    return `<section class="panel question"><div class="question-title"><h2 id="q-${q.id}">${esc(q.label)}</h2></div>
      <p class="criterion">${esc(q.criterion)}</p><p class="rule stage-hint" data-stage-hint="${q.id}" hidden></p><fieldset data-question="${q.id}" aria-labelledby="q-${q.id}" disabled>
      ${qa?`<h3 class="qa-label">${msg("选一个答案")}</h3>`:q.diagnostics?`<div class="diagnostics-heading"><h3 class="label">${msg("总分")}</h3><p>${tr("独立评分 · 1–5 分","Independent rating · 1–5")}</p></div>`:""}
      <div class="options ${qa?"qa-options":""}" style="--cols:${choices.length}">${choices.map(o=>`<label class="option"><input type="radio" name="pick-${q.id}" data-answer="${q.id}" value="${esc(o.value)}" ${String(o.value)===String(answer.value)?"checked":""}><span>${Number.isInteger(o.value)?`<strong>${o.value}</strong>`:""}${esc(o.label)}</span></label>`).join("")}</div>
      ${Number.isInteger(choices[0]?.value)?`<details class="anchor-details" open><summary>${msg("每档判定说明")}</summary><dl>${choices.map(o=>`<dt>${o.value} ${msg("分")}</dt><dd>${esc(o.detail)}</dd>`).join("")}</dl></details>`:""}
      ${qa?qaEvidenceMarkup(q,answer,episodes,index=>videoLabel(index,task),esc):""}
      <label class="label" for="reason-${q.id}">${msg(qa?"为什么选这个答案？":"理由")}</label><textarea id="reason-${q.id}" data-reason="${q.id}" spellcheck="false" maxlength="800" placeholder="${msg(reasonHint)}">${esc(answer.reason)}</textarea>
      ${qa?"":`<div class="cue-row">${task.type==="compare"?`<select data-cue-source="${q.id}" aria-label="${msg("证据视频")}">${assignment.order.map((id,i)=>`<option value="${id}">${videoLabel(i,task)}</option>`).join("")}</select>`:""}
      <button class="btn quiet tiny" type="button" data-capture="${q.id}">${msg("标记当前片段")}</button><button class="btn quiet tiny" type="button" data-preview="${q.id}" ${answer.cue?"":"hidden"}>${answer.cue?cueLabel(answer.cue,assignment,task):""}</button>
      <button class="btn quiet tiny" type="button" data-clear-cue="${q.id}" ${answer.cue?"":"hidden"}>${msg("移除证据")}</button>
      </div>`}</fieldset></section>`;
  }

  function work(task, assignment){
    window.scrollTo(0,0);
    const host = $("#main"), training = task.type==="training";
    const order = assignment.order.map(id=>task.episodes.find(e=>e.id===id));
    const scored=task.type==="score";
    const physics=task.questions.find(q=>q.id==="physics");
    const instruction=task.questions.find(q=>q.id==="instruction");
    const first=scored && (!assignment.physicsLocked || assignment.scoreRubric!==SCORE_RUBRIC ||
      !ratingComplete(physics,assignment.answers.physics));
    const step=preview?previewStep:(!scored||first||!assignment.instructionLocked||!ratingComplete(instruction,assignment.answers.instruction))?0:
      !assignment.physicsQaDone||!axisComplete(physics,assignment.answers.physics)?2:3;
    const detail=scored && step>=2;
    const previewTabs=preview?`<div class="preview-tabs"><a href="./?guide=1">Guide & video</a><span>${review?tr('人工校对','Review'):tr('预览','Preview')}</span>${[[0,tr('1 · 评分表','1 · Ratings')],[2,tr('2 · 物理 QA','2 · Physics QA')],[3,tr('3 · 指令 QA','3 · Instruction QA')]].map(([n,t])=>`<button type="button" class="btn tiny ${n===step?'primary':''}" data-tab="${n}">${t}</button>`).join('')}</div>`:''
    function tabs(){
     if(!preview){
      if(detail){
       const back=document.createElement('button')
       back.className='btn tiny';back.textContent=tr('← 上一页','← Back')
       back.onclick=()=>{assignment.physicsQaDone=false;if(step===2){assignment.physicsLocked=false;assignment.instructionLocked=false}s.persist();render()}
       host.querySelector('.page-meta').prepend(back)
      }
      return
     }
     host.insertAdjacentHTML('afterbegin',(review?reviewHeader(review,esc,step):'')+previewTabs)
     host.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>{previewStep=Number(el.dataset.tab);if(review){const u=new URL(location.href);u.searchParams.set('page',previewStep||1);history.replaceState(null,'',u)}render()})
    }
    const names=[tr('评分表','Ratings'),tr('物理 QA','Physics QA'),tr('指令 QA','Instruction QA')];
    const next=[tr('确认物理评分','Confirm physics'),tr('确认指令评分，进入 VQA','Confirm and start VQA'),tr('继续到指令 QA','Instruction QA'),review?tr("核对并提交","Review & submit"):preview?tr('完成预览','Finish preview'):msg('提交并继续')];
    const qa=isQaTask(task);
    const person = s.personFor(user);
    const queue=taskQueue(task);
    const completed = s.personal(user).filter(a=>a.status==="submitted"&&taskQueue(TASKS.find(t=>t.id===a.taskId))===queue).length;
    if(scored&&!detail){
      const controller=sheet({host,task,assignment,preview,step,esc,notify,context,persist:review?.persist||s.persist,completed,review,links:guideLinks(),report,skip:()=>{
        const other=s.defer(user,queue,assignment)
        if(!other){notify(tr('暂无其他视频可领。','No other video available.'));return}
        sessionStorage.setItem(taskKey(queue),other.taskId);render()
      },advance:()=>{
        if(preview){previewStep=2;render();return}
        try{s.advance(assignment,step);render()}catch(e){notify(e.message)}
      }})
      players=[{id:order[0].id,controller}]
      tabs();return
    }
    const required = scored?[step%2?instruction:physics]:task.questions;
    const allViews = order.flatMap(ep=>ep.views);
    const watched = () => allViews.every(v=>finished(assignment.watches[v.id]));
    const missing = () => qa?!qaStatus(task,assignment).ready:required.some(q=>{
      const answer=assignment.answers[q.id];
      return scored?!(detail?axisComplete(q,answer):ratingComplete(q,answer)):answer?.value==null || !answer?.reason?.trim();
    });
    const sortedQuestions=required;
    const watchLabel = task.type==="compare"?msg("每局视频"):task.type==="stages"?msg("两个固定视角"):msg("视频");
    host.innerHTML = heading(training?msg("演示练习"):step+" / 3　"+names[step-1],"",`<div class="page-meta">${training?"":badge(task.id)+badge(msg("已交 ")+completed+msg(" 题"))}${guideLinks()}${preview?"":button(msg("报告问题"),"report")}</div>`)
      + `<div class="layout"><div class="stack media-column">${task.type==="compare"?`<div class="panel pad">${context(task)}</div>`:""}
      <div class="media-grid ${order.length>1?"double":""}">${order.map((ep,i)=>mediaCard(ep,videoLabel(i,task),esc)).join("")}</div>
      <div id="watch-note" class="rule"></div>
      ${scored?`<div class="stepbar">${names.map((name,i)=>`<span class="${i===step-1?'current':i<step-1?'complete':''}">${i<step-1?'✓ ':''}${name}</span>`).join('')}</div>`:''}
      ${scored&&step===3?`<div class="panel pad repeat-task">${context(task)}</div>`:''}</div><div class="question-stack">
      ${training?`<div class="rule">${context(task)}</div>`:""}
      ${scored&&(!first||preview)?`<div class="panel locked"><div class="score-pair">
        <strong>${tr('物理','Physics')}　${esc(assignment.answers.physics.value||"–")} / 5</strong>
        ${detail?`<strong>${tr('指令','Instruction')}　${esc(assignment.answers.instruction.value||"–")} / 5</strong>`:''}
      </div>${step===1?`<div class="score-context"><img src="./media/${esc(order[0].views[0].id)}.jpg" alt="${msg('对照首帧')}">${context(task)}</div>`:''}</div>`:""}
      ${task.type==="stages"?`<div class="panel pad"><h2>${msg("按步骤判断")}</h2>${context(task)}<p class="secondary">${msg("做了但没做成，选「失败」。没做到这一步，选「不适用」。")}</p></div>`:""}
      ${qa?`<div class="panel pad">${qaFlowMarkup()}${task.type==="compare"?"":context(task)}</div>`:""}
      ${sortedQuestions.map(q=>question(q,assignment,task,detail)).join("")}
      ${first&&!preview?`<div class="panel locked"><strong>${tr("指令遵循","Instruction Following")}</strong><span class="secondary">${msg("确认物理评分后，查看指令和首帧。")}</span></div>`:""}
      ${!preview&&step===3?'<small>Submitting sends your reviewer name, answers and viewing data to the project team.</small>':''}
      <div class="panel final-bar"><div><span id="requirements"></span><small id="saved">${msg("草稿保存在本浏览器")}</small></div><button type="button" id="submit" class="btn primary" disabled>${training?msg("提交练习"):next[step]}</button></div>
      <p class="error" role="alert" id="task-error" hidden></p></div></div>`;
    let updateQa=()=>{};
    function stageChoices(id, allowed, hint=""){
      const field=host.querySelector(`[data-question="${id}"]`);
      const selection=assignment.answers[id];
      field.querySelectorAll("input[type=radio]").forEach(input=>{
        const disabled=allowed!==null && !allowed.includes(input.value);
        input.disabled=disabled;
        if(disabled && input.checked)input.checked=false;
      });
      if(allowed!==null && selection?.value && !allowed.includes(selection.value))delete selection.value;
      const explanation=host.querySelector(`[data-stage-hint="${id}"]`);
      explanation.textContent=hint;
      explanation.hidden=!hint;
    }
    function gate(){
      const ready=watched();
      const notWatched=allViews.filter(v=>!finished(assignment.watches[v.id])).length;
      $("#watch-note").hidden=true;
      host.querySelectorAll("fieldset[data-question]").forEach(f=>{f.disabled=false; f.querySelectorAll("[data-answer]").forEach(n=>n.disabled=false);});
      if(task.type==="stages"){
        for(const [id,previous] of [["move","grasp"],["release","move"]]){
          const prev=assignment.answers[previous]?.value;
          stageChoices(id,prev && prev!=="success"?["na"]:null,prev && prev!=="success"?msg("上一步没做成，这一步选「不适用」。"):"");
        }
        const stages=["grasp","move","release"].map(id=>assignment.answers[id]?.value);
        const complete=stages.every(value=>value==="success");
        stageChoices("overall",stages.every(Boolean)?[complete?"success":"failed"]:null);
      }
      const choiceCount=sortedQuestions.filter(q=>assignment.answers[q.id]?.value==null).length;
      const reasonCount=sortedQuestions.filter(q=>!assignment.answers[q.id]?.reason?.trim()).length;
      const subscoreCount=!detail?0:sortedQuestions.reduce((count,q)=>count+missingSubscores(q,assignment.answers[q.id]),0);
      const status=qa?qaStatus(task,assignment):null;
      const missingEvidence=status?.answers.reduce((sum,result)=>sum+result.missingEvidence,0)??0;
      if(status)updateQa(status);
      $("#requirements").textContent=([
        choiceCount?choiceCount+msg(" 题没选"):"",
        subscoreCount?subscoreCount+tr(" 项待答或缺证据"," items need answers or evidence"):"",
        missingEvidence?msg("还差证据片段")+" "+missingEvidence:"",
        reasonCount?reasonCount+msg(" 条理由没写"):""
      ].filter(Boolean).join(" · ")||msg("可以提交"));
      $("#submit").disabled=scored&&step===2&&missing();
      if(ready&&$("#task-error").dataset.watch==="yes"){$("#task-error").hidden=true;delete $("#task-error").dataset.watch}
      if(detail&&missing())$("#requirements").textContent=tr('请补全理由，选「其他失败」时写清具体表现。','Complete the written answers and reference frame. If you selected Other failure, describe it.')
    }
    function save(){
      gate();
      if(review){$("#saved").textContent=review.persist()?tr("本机校对草稿已保存","Saved locally"):tr("本机保存失败","Save failed");return}
      if(preview){$("#saved").textContent=tr("预览不保存","Preview only");return} const ok=s.persist();
      $("#saved").textContent=ok?msg("草稿已保存"):msg("无法保存到浏览器");
    }
    players = order.map((ep,i)=>({
      id:ep.id, controller:attachPlayer(host.querySelector(`[data-episode="${ep.id}"]`),ep,videoLabel(i,task),assignment.watches,save,notify,()=>{
        players.filter(p=>p.id!==ep.id).forEach(p=>p.controller.pause());
      })
    }));
    if(detail){
      const q=sortedQuestions[0]
      bindForm(host,q,answer(q.id),task.card,players[0].controller,save,notify)

    }
    if(detail)addTimeline(host,players[0].controller,task.card,answer(sortedQuestions[0].id),save)
    if(review&&step===3)host.querySelector(".media-column").insertAdjacentHTML("beforeend",directionCard(review))
    tabs();
    if(qa)updateQa=bindQaEvidence({host,task,assignment,players,save,notify});
    gate();
    const qaButton=host.querySelector("[data-action=qa]");
    if(qaButton)qaButton.onclick=()=>{
      const sample=s.reserve(user,queue,undefined,true);
      if(!sample){notify(msg("暂时没有可领的 QA 题。"));return;}
      sessionStorage.setItem(taskKey(queue),sample.taskId);
      render();
    };
    function answer(id){return assignment.answers[id] ??= {};}
    host.querySelectorAll("[data-answer]").forEach(node=>node.onchange=()=>{
      answer(node.dataset.answer).value=node.value;save();
    });
    host.querySelectorAll("[data-subscore]").forEach(node=>node.onchange=()=>{
      const axis=answer(node.dataset.axis);
      axis.subscores??={};
      axis.subscores[node.dataset.subscore]=Number(node.value);
      save();
    });
    host.querySelectorAll("[data-reason]").forEach(node=>node.oninput=()=>{
      answer(node.dataset.reason).reason=node.value;save();
    });
    host.querySelectorAll("[data-capture]").forEach(node=>node.onclick=()=>{
      const id=node.dataset.capture;
      const epId=host.querySelector(`[data-cue-source="${id}"]`)?.value??order[0].id;
      const cue=players.find(p=>p.id===epId).controller.evidence();
      if(!cue||cue.end-cue.start<.1){notify(msg("先把视频拖到想标的位置。"));return;}
      answer(id).cue=cue;
      const preview=host.querySelector(`[data-preview="${id}"]`);
      preview.textContent=cueLabel(cue,assignment,task);
      preview.hidden=false;host.querySelector(`[data-clear-cue="${id}"]`).hidden=false;save();
    });
    host.querySelectorAll("[data-clear-cue]").forEach(node=>node.onclick=()=>{
      const id=node.dataset.clearCue;
      delete answer(id).cue;
      host.querySelector(`[data-preview="${id}"]`).hidden=true;
      node.hidden=true;save();
    });
    host.querySelectorAll("[data-preview]").forEach(node=>node.onclick=()=>{
      const cue=answer(node.dataset.preview).cue;
      if(cue){
        players.filter(p=>p.id!==cue.episodeId).forEach(p=>p.controller.pause());
        players.find(p=>p.id===cue.episodeId)?.controller.preview(cue);
      }
    });
    function fault(message){
      $("#task-error").textContent=message;$("#task-error").hidden=false;
    }
    $("#submit").onclick=()=>{
      if((!scored||step===3)&&!watched()){
        const message="you haven't finished watching the video"
        $("#task-error").dataset.watch="yes";fault(message);notify(message);return
      }
      if(missing()){const warning=$("#requirements").textContent;fault(warning);notify(warning);return}
      $("#task-error").hidden=true;
      if(preview){
        if(step===2){previewStep=3;render();return}
        if(review){
         if(!task.questions.every(q=>axisComplete(q,assignment.answers[q.id]))){notify(tr('请补全评分、物理 QA 和指令 QA。','Complete ratings and both QA pages.'));return}
         confirmReview(review,showDialog,modal,notify,esc,records,SCORE_RUBRIC)
         return
        }
        showDialog(tr('预览完成','Preview complete'),`<p>${tr('练习数据未提交。返回评分表可查看刚才的答案。','Preview data was not submitted. Review your ratings in the first tab.')}</p><button type="button" data-home class="btn primary">${tr('返回首页','Home')}</button>`)
        modal.querySelector('[data-home]').onclick=()=>location.href='./'
        return
      }
      if(!training&&(s.state.roundStatus!=="open"||!s.state.reviewed[task.id]||person.status!=="active"||person.qc==="excluded")){
        fault(msg("任务当前不可提交，草稿已保留。"));return;
      }
      if(scored&&step<3){
        try{s.advance(assignment,step);}
        catch(error){fault(error.message);return;}
        render();return;
      }
      if(task.type==="stages"){
        const {grasp,move,release,overall}=assignment.answers;
        if((grasp.value!=="success"&&move.value!=="na")||(move.value!=="success"&&release.value!=="na")){
          fault(msg("没做到的后续步骤要选「不适用」。"));return;
        }
        if((overall.value==="success")!==[grasp,move,release].every(a=>a.value==="success")){
          fault(msg("三步都做成，整局才选「成功」。"));return;
        }
      }
      if(training){
        if(Object.entries(task.answer).some(([id,value])=>assignment.answers[id].value!==value)){
          fault(msg("再看一遍。红方块留在桌面，夹爪未开始放置。"));return;
        }
        person.training="passed";person.trainingAt=new Date().toISOString();assignment.status="submitted";
        if(!s.persist()){person.training="pending";delete person.trainingAt;assignment.status="draft";fault(msg("无法保存培训结果。"));return;}
        navigate("score");notify(msg("培训通过，可以开始领题。"));return;
      }
      try{s.finish(assignment,"submitted");syncBlind(task,assignment,'submitted');render();}
      catch(error){fault(error.message);}
    };
    if(!preview)$("[data-action=report]").onclick=report;
    function report(){
      const pane=showDialog(msg("报告问题"),`<form class="form-stack"><label><span class="label">${msg("原因")}</span><select name="category">${Object.entries(issueCategories).map(([value,label])=>`<option value="${value}">${esc(label)}</option>`).join("")}</select></label>
      <label><span class="label">${msg("一句说明")}</span><textarea name="reason" required maxlength="600"></textarea></label><div><button class="btn primary">${msg("提交问题")}</button></div></form>`);
      pane.querySelector("form").onsubmit=event=>{
        event.preventDefault();
        const data=new FormData(event.currentTarget), reason=String(data.get("reason")).trim();
        if(!reason){notify(msg("请写一句说明。"));return;}
      if(training){pane.close();notify(msg("练习视频打不开时，刷新页面再试。"));return;}
        assignment.reportCategory=String(data.get("category"));
        assignment.report=reason;
        try{s.finish(assignment,"issue");pane.close();render();notify(msg("问题已记录。"));}
        catch(error){notify(error.message);}
      };
    };
  }

  function training(person){
    const passed=person.training==="passed";
    $("#main").innerHTML=heading(msg("培训"),"",badge(passed?msg("已通过"):msg("未做练习"),passed?"ok":""))+`<div class="panel pad stack training-start">
    <p>${tr("① 给物理合理性打 1–5 分，勾选三项诊断并写证据。自然滑落可以符合物理。","1. Annotate as you watch. A natural slip may be physically valid.")}</p>
    <p>${tr("② 看指令与预期，再给指令遵循打 1–5 分。必要动作没做算未满足，未进入的后续阶段选不适用，遮挡选看不清。","2. Compare against the instruction. Missing a required action is a miss. Unreached later stages are N/A. Use Unclear for occlusion.")}</p>
    <p>${tr("③ 物理 2 问，指令 3 问。写清失败环节、发生时间和空间关系。错误标签可多选。","3. Check the physical observation and severity. Review spatial relations and task failure on the instruction page.")}</p>
    <div class="action-row">${passed?button(tr("继续标注","Resume"),"begin","primary"):button(tr("开始练习 · 6 秒","Practice · 6 s"),"practice","primary")}</div>
    ${guideLinks()}</div>`;
    const btn=$("[data-action=begin]")
    if(btn)btn.onclick=()=>navigate("score");
    const practice=$("[data-action=practice]");
    if(practice)practice.onclick=()=>navigate("practice");
  }
  function mine(){
    const rows=s.personal(user).slice().reverse();
    $("#main").innerHTML=heading(msg("我的记录"))+`<div class="panel table-wrap"><table><thead><tr><th>${msg("题号")}</th><th>${msg("题型")}</th><th>${msg("状态")}</th><th>${msg("操作")}</th></tr></thead><tbody>${rows.map(a=>{
      const t=TASKS.find(task=>task.id===a.taskId);
      return `<tr><td>${esc(a.taskId)}</td><td>${types[taskQueue(t)]}</td><td>${a.status==="submitted"?badge(uploadStatus({kind:'blind_review',example_id:t.episodes[0].id,reviewer:a.userId==='demo-member'?reviewer():s.personFor(a.userId)?.name||a.userId})||'Saved locally',"ok"):a.status==="issue"?badge(msg("已报错"),"wait"):badge(msg("草稿"))}</td><td><button class="person-button" data-mine="${a.taskId}">${a.status==="draft"?msg("继续"):msg("查看")}</button></td></tr>`;
    }).join("")||msg("<tr><td class=\"empty\" colspan=\"4\">还没有领取任务。</td></tr>")}</tbody></table></div>`;
    const exportBtn=document.createElement("button")
    exportBtn.className="btn primary";exportBtn.textContent=tr("导出 JSONL","Export JSONL")
    const filter=document.createElement('select')
    filter.style.width="auto";filter.setAttribute('aria-label','VQA category')
    for(const [k,v] of Object.entries({'':tr('全部问答','All questions'),ratings:tr('仅总分和理由','Scores and reasons'),physics_plausibility:'Physics Plausibility',instruction_following:'Instruction Following · '+tr('全部指令问题','All instruction questions'),spatial_deviation:'Spatial Deviation',spatial_correction:'Cause and correction',temporal_localization:'Temporal Localization',failure_understanding:'Failure Understanding'})){
      filter.add(new Option(v,k))
    }
    exportBtn.onclick=()=>{
      const lines=filter.value==='ratings'?rows.filter(a=>a.status==='submitted').map(a=>({
       task_id:a.taskId,video_id:a.order[0],diagnostics:{...coreLabels(a.answers.physics),...coreLabels(a.answers.instruction)},annotator_id:a.userId,rubric:a.scoreRubric,
       physics_plausibility_score:Number(a.answers.physics.value)||null,physics_reason:a.answers.physics.reason,
       instruction_following_score:Number(a.answers.instruction.value)||null,instruction_reason:a.answers.instruction.reason
      })):records(TASKS,rows).filter(r=>!filter.value||r.category===filter.value||filter.value==="physics_plausibility"&&r.axis==="physics"||filter.value==="instruction_following"&&r.axis==="instruction")
      if(!lines.length){notify(tr("暂无已提交记录","No submissions"));return}
      const url=URL.createObjectURL(new Blob([lines.map(r=>JSON.stringify(r)).join("\n")+"\n"],{type:"application/x-ndjson"}))
      const link=document.createElement("a");link.href=url;link.download="RoboJudge2-"+user+"-"+(filter.value||"all")+".jsonl";link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
    }
    $("#main .page-heading").append(filter,exportBtn)
    document.querySelectorAll("[data-mine]").forEach(link=>link.onclick=()=>{
      const a=rows.find(r=>r.taskId===link.dataset.mine), t=TASKS.find(x=>x.id===a.taskId);
      if(a.status==="draft"){
        const queue=taskQueue(t);
        sessionStorage.setItem(taskKey(queue),a.taskId);
        navigate(queue);return;
      }
      const votes=t.questions.map(q=>{
        const answer=a.answers[q.id];
        const choice=questionOptions(q,a.order).find(v=>String(v.value)===String(answer?.value));
        const summary=subscoreSummary(q,answer);
        return choice?`<li><strong>${esc(q.label)} · ${esc(typeof choice.value==="number"?choice.value+msg(" 分"):choice.label)}</strong>
          ${summary?`<p class="rating-summary">${esc(summary)}</p>`:""}<p>${esc(answer.reason)}</p></li>`:"";
      }).join("");
      const pane=showDialog(a.taskId,`<div class="person-detail">${a.report?`<p>${esc(issueText(a))}</p>`:""}<ul class="box-list">${votes}</ul></div>`);
      if(a.status==='submitted'){
       const editable=[]
       function add(target,key,label){
        if(typeof target?.[key]==='string'&&target[key].trim())editable.push({target,key,label})
       }
       for(const q of t.questions){
        const x=a.answers[q.id],f=x?.failure
        add(x,'reason',q.label)
        add(f,'text',q.label+' · '+tr('异常证据','Evidence'))
        add(f?.after,'text',q.label+' · '+tr('恢复证据','Recovery'))
        for(const [key,label] of Object.entries({spatialSentence:'空间描述',failureSummary:'失败描述',timingEvidence:'Timing',referenceFrame:'Reference frame',correction:'Correction',outcome:'片尾结果',otherFailure:'其他失败',observation:'物理现象',severity:'严重程度',viewText:'证据视角'}))add(x,key,label)
        add(x,'spatialReason',tr('空间判断','Spatial judgment'))
        x?.segments?.forEach((d,i)=>add(d,'note',tr('空间片段 ','Spatial segment ')+(i+1)))
       }
       const form=document.createElement('form');form.className='stack'
       form.innerHTML=editable.map(({target,key,label})=>`<label>${esc(label)}<textarea required maxlength="800">${esc(target[key])}</textarea></label>`).join('')+`<button class="btn primary">${tr('保存文字修订','Save text corrections')}</button>`
       pane.querySelector('.dialog-body').append(form)
       form.onsubmit=e=>{
        e.preventDefault()
        const before=structuredClone(a),values=[...form.querySelectorAll('textarea')].map(t=>t.value.trim())
        if(values.some(x=>!x)){notify(tr('请保留具体证据。','Provide evidence.'));return}
        const edits=[]
        editable.forEach(({target,key,label},i)=>{if(target[key]!==values[i]){edits.push({label,old:target[key],value:values[i]});target[key]=values[i]}})
        if(edits.length)(a.edits??=[]).push({at:new Date().toISOString(),edits})
        if(!s.persist()){Object.assign(a,before);notify(tr('无法保存修改','Could not save'));pane.close();return}
        pane.close()
        if(edits.length&&a.scoreRubric===SCORE_RUBRIC)syncBlind(t,a,'revised')
        else notify('Saved locally')
       }
      }
    });
  }
  function render(){
    players.forEach(p=>p.controller.dispose());players=[];
    const person=user===s.admin.id?s.admin:s.personFor(user);
    window.scrollTo(0,0);
    app.innerHTML=header(preview?null:person)+`<main class="shell" id="main" tabindex="-1"></main>`;
    bindLanguagePicker(app,()=>players.forEach(player=>player.controller.pause()));
    document.querySelectorAll("[data-view]").forEach(link=>link.onclick=()=>navigate(link.dataset.view));
    if(preview){
      if(mobile){$("#main").innerHTML=heading(msg("请在电脑上标注"),msg("使用桌面浏览器打开同一链接。"));return}
      work(previewTask,sample);return
    }
    if(!person||new URL(location.href).searchParams.has("guide")){entry();return;}
    $("[data-action=sign-out]").onclick=()=>{
      s.signOut();sessionStorage.removeItem(routeKey);
      Object.keys(types).forEach(queue=>sessionStorage.removeItem(taskKey(queue)));
      user=null;render();
    };
    const main=$("#main");
    if(person.id===s.admin.id){if(view==="rounds")admin.rounds(main);else admin.people(main);return;}
    if(mobile){main.innerHTML=heading(msg("请在电脑上标注"),msg("使用桌面浏览器打开同一链接。"));return;}
    if(view==="training"||person.training!=="passed"&&view!=="practice"){training(person);return;}
    if(view==="practice"){
      if(person.training==="passed"){navigate("training");return;}
      work(TRAINING,s.practice(person.id));return;
    }
    if(view==="mine"){mine();return;}
    function unavailable(message){main.innerHTML=heading(types[view])+`<div class="panel empty">${esc(message)}</div>`;}
    if(person.status!=="active"||person.qc==="excluded"){unavailable(msg("当前账号暂停领题。已保存的内容可在「我的记录」查看。"));return;}
    if(s.state.roundStatus!=="open"){unavailable(msg("本轮已暂停，草稿已保留。"));return;}
    const assignment=s.reserve(person.id,view,sessionStorage.getItem(taskKey(view)));
    if(!assignment){unavailable(msg("当前没有可领取的任务。"));return;}
    sessionStorage.setItem(taskKey(view),assignment.taskId);
    work(TASKS.find(t=>t.id===assignment.taskId),assignment);
  }
  function navigate(next){view=next;sessionStorage.setItem(routeKey,next);render();}
  render();
  watchUploads(notify);
  prepare();
})();
