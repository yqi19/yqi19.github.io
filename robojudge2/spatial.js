import {tr} from './lang.js?v=25'
import {cameras} from './criteria.js?v=25'
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))

const unknown=tr('看不清','Unclear')
export const outcomes={met:tr('空间要求满足','Met'),miss:tr('存在偏差','Deviation'),fixed:tr('有偏差，后恢复','Recovered'),unknown,na:tr('不涉及空间要求','N/A')}
const phases={approach:tr('接近与对齐','Approach'),grip:tr('接触与抓取','Grasp'),lift:tr('提起','Lift'),move:tr('搬运或移动','Transport'),insert:tr('插入或装配','Insertion'),release:tr('释放与放置','Placement'),retry:tr('重试','Retry'),end:tr('终态','End state'),other:tr('其他','Other')}
const relations={on:tr('在表面上并受支撑','On and supported'),inside:tr('在容器内','Inside'),align:tr('对准中心或开口','Aligned'),grip:tr('稳定夹持','Held securely'),lift:tr('离开支撑面','Lifted clear'),touch:tr('接触目标','Contact'),turn:tr('朝向符合要求','Oriented correctly'),beside:tr('位于指定一侧','On specified side'),open:tr('打开或关闭到位','Open or closed'),other:tr('其他关系','Other')}
const actual={on:tr('由目标支撑','Supported by target'),off:tr('落在旁边','Beside target'),inside:tr('已进入内部','Inside'),rim:tr('碰到边缘，未进入','At rim'),partial:tr('部分进入','Partly inserted'),held:tr('夹持中','Held'),slip:tr('滑脱或掉落','Dropped'),touch:tr('接触但未夹住','Contact only'),apart:tr('分离或悬在上方','Separated'),wrong:tr('朝向或开合不符','Pose mismatch'),other:tr('其他','Other'),unknown}
const axes={lateral:{left:tr('偏左','Left'),aligned:tr('大致对齐','Aligned'),right:tr('偏右','Right'),unknown},
 depth:{near:tr('更靠近镜头','Nearer'),level:tr('前后接近','Similar depth'),far:tr('更远离镜头','Farther'),unknown},
 height:{above:tr('在上方','Above'),level:tr('高度相近','Similar height'),below:tr('在下方','Below'),unknown},
 orientation:{ok:tr('方向合适','Aligned'),tilt:tr('倾斜或歪斜','Tilted'),reverse:tr('方向相反','Reversed'),unknown,na:tr('无要求','N/A')}}
const tag={lateral:tr('左右','Lateral'),depth:tr('前后','Depth'),height:tr('高度','Height'),orientation:tr('朝向','Orientation')}
const status={normal:tr('达到该步要求','Achieved'),lost:tr('失败或丢失进度','Failed or lost'),retry:tr('再次尝试','Reattempt'),restored:tr('重新达到要求','Recovered'),unknown}
const cues={multi:tr('多视角相互印证','Multiple views'),support:tr('接触、遮挡或支撑','Contact / occlusion'),motion:tr('前后帧运动','Motion over time'),projection:tr('只有画面位置','Image position only'),unknown}
function select(key,label,opts,value){
 return `<label>${label}<select data-k="${key}"><option value="">${tr('请选择','Choose')}</option>${Object.entries(opts).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${e(v)}</option>`).join('')}</select></label>`
}
function section(d,i,card){
 const views=Object.fromEntries(card.view_order.map(k=>[k,cameras[k]]))
 return `<section class="seg" data-seg="${i}">
 <div class="line"><b>${tr('片段','Segment')} ${i+1}</b><button type="button" class="btn tiny" data-remove>${tr('移除','Remove')}</button></div>
 <div class="pair">${select('phase',tr('动作阶段','Phase'),phases,d.phase)}${select('state',tr('该步骤的状态','Status'),status,d.state)}</div>
 <div class="pair">${['start','end'].map((k,n)=>`<label>${n?tr('结束（秒）','End (s)'):tr('开始（秒）','Start (s)')}<input type="number" data-k="${k}" min="0" step="any" max="${card.seconds}" value="${e(d[k])}"></label>`).join('')}</div>
 <div class="inline"><button type="button" class="btn tiny" data-set="start">${tr('当前为起点','Set start')}</button><button type="button" class="btn tiny" data-set="end">${tr('当前为终点','Set end')}</button><button type="button" class="btn tiny" data-review>${tr('回看片段','Play segment')}</button></div>
 <div class="pair"><label>A · ${tr('实际对象','Object')}<input maxlength="80" data-k="object" type="text" placeholder="${tr('如勺子','Spoon')}" value="${e(d.object)}"></label>
 <label>B · ${tr('参照物','Reference')}<input maxlength="80" data-k="target" type="text" placeholder="${tr('如蓝毛巾','Blue towel')}" value="${e(d.target)}"></label></div>
 <div class="pair">${select('goal',tr('指令所需关系','Required relation'),relations,d.goal)}${select('observed',tr('实际接触或位置','Observed relation'),actual,d.observed)}</div>
 <div class="pair">${select('view',tr('证据视角','View'),views,d.view)}${select('cue',tr('判断依据','Depth cue'),card.view_order.length>1?cues:Object.fromEntries(Object.entries(cues).slice(1)),d.cue)}</div>
 <button type="button" class="btn primary" data-freeze>${tr('定格当前帧，标 A 和 B','Freeze frame and mark A & B')}</button>
 <label><input type="checkbox" data-no-points ${d.occluded?'checked':''}> ${tr('关键点不可见，无法同时标出','Cannot see both points')}</label>
 <div data-summary></div>
 <div class="axes"><strong>${tr('A 相对 B 在哪里？','Where is A relative to B?')}</strong>
 <p class="secondary">${tr('左右与远近以所选镜头为准，高度按重力方向。画面靠上不一定更高或更远。','Left/right and depth use the selected camera. Height follows gravity. High in the image does not imply high in the scene.')}</p>
 <div class="pair">${Object.keys(axes).map(k=>select(k,tag[k],axes[k],d[k])).join('')}</div></div>
 <label>${tr('画面中哪里不对？如果恢复了，说明如何确认。','What happened? What shows recovery, if any?')}<textarea maxlength="500" data-k="note" placeholder="${tr('写看得见的事实，不猜测控制器意图。','Only visible evidence.') }">${e(d.note)}</textarea></label>
 <small data-valid></small></section>`
}
export function spatialForm(a){
 return `<div id="spatial"><div class="line"><strong>Q1 · Spatial Deviation Understanding</strong><a href="examples.html" target="_blank" rel="noopener">${tr('看 4 个片段','4 examples')} ↗</a></div>
 <h3>${tr('物体相对目标的位置、接触和朝向符合指令吗？','Did the spatial relations match the task?')}</h3>
 <p>${tr('标出最能说明判断的片段。偏差与恢复可分别添加。单图无法确认深度时，选看不清。','Mark the most informative segment. Add separate failure and recovery segments. Leave ambiguous depth unclear.')}</p>
 ${select('spatial',tr('空间偏差判断','Spatial outcome'),outcomes,a.spatial)}
 <div data-segments></div><button type="button" class="btn" data-add>＋ ${tr('添加当前片段','Add segment')}</button>
 <small data-spatial-status></small></div>`
}
const mandatory=['phase','state','object','target','goal','observed','view','cue','note',...Object.keys(axes)]
const hasTime=(d,card)=>Number.isFinite(d.start)&&Number.isFinite(d.end)&&d.start>=0&&d.end>d.start&&d.end<=card.seconds+.001
function valid(d,card){
 if(!hasTime(d,card)||mandatory.some(k=>!d[k]?.trim()))return false
 if(d.cue==='projection'&&(d.depth!=='unknown'||d.height!=='unknown'))return false
 return d.occluded||d.frame?.view===d.view&&d.frame.points.length===2&&d.frame.time>=d.start-.001&&d.frame.time<=d.end+.001
}
export function spatialReady(a,card){
 if(!a?.spatial)return false
 if(['na','unknown'].includes(a.spatial))return !!a.spatialReason?.trim()
 const rows=a.segments||[]
 if(!rows.length||rows.some(d=>!valid(d,card)))return false
 if(a.spatial==='fixed')return rows.some(d=>d.state==='lost'&&rows.some(r=>r.state==='restored'&&r.start>d.start))
 return a.spatial!=='miss'||rows.some(d=>d.state==='lost')
}
export function spatialText(a){
 if(!a?.spatial)return ''
 return [outcomes[a.spatial],a.spatialReason,...(a.segments||[]).map(d=>[d.start+'–'+d.end+' s',cameras[d.view],phases[d.phase],status[d.state],d.object+' / '+d.target,relations[d.goal]+' → '+actual[d.observed],...Object.keys(axes).map(k=>tag[k]+' '+axes[k][d[k]]),d.note].join(' · '))].filter(Boolean).join(' ｜ ')
}
export function bindSpatial(root,a,card,player,save,notify){
 const wrap=root.querySelector('#spatial')
 if(!wrap)return
 const video=root.querySelector('video')
 const list=wrap.querySelector('[data-segments]')
 const add=wrap.querySelector('[data-add]')
 const pick=wrap.querySelector('[data-k=spatial]')
 const rows=a.segments??=[]
 const now=()=>Math.round(video.currentTime*10000)/10000
 function update(){
  wrap.querySelector('[data-spatial-status]').textContent=spatialReady(a,card)?tr('已完成空间判断','Spatial judgment complete'):a.spatial==='fixed'?tr('至少标一个失败片段和一个更晚的恢复片段。','Mark failure and a later recovery.'):a.spatial==='miss'?tr('请添加片段并标明失败或丢失进度。','Add a segment with failed or lost status.'):tr('请补全空间判断。','Complete the spatial question.')
  save()
 }
 function addRow(){
  player.pause()
  const cue=player.evidence()
  rows.push({start:cue?.start??0,end:Math.min(card.seconds,Number((cue?.end??2).toFixed(4))),view:card.view_order[0]})
 }
 function render(){
  const skip=['na','unknown'].includes(a.spatial)
  add.hidden=skip||!a.spatial
  list.innerHTML=skip?`<textarea maxlength="300" placeholder="${tr('缺少什么证据，或为何不适用？','Why unclear or inapplicable?')}">${e(a.spatialReason)}</textarea>`:rows.map((d,i)=>section(d,i,card)).join('')
  if(skip){list.querySelector('textarea').oninput=event=>{a.spatialReason=event.target.value;update()};return}
  list.querySelectorAll('[data-seg]').forEach((box,i)=>{
   const d=rows[i]
   const summary=box.querySelector('[data-summary]')
   function refresh(){
    summary.innerHTML=d.frame?`<button type="button" class="btn tiny" data-see>${d.frame.time.toFixed(2)} s · ${tr('查看标点','Review points')}</button>`:''
    const check=summary.querySelector('[data-see]')
    if(check)check.onclick=async()=>{
     player.pause();video.currentTime=d.frame.time
     for(let j=0;j<60&&(video.seeking||video.readyState<2);j++)await new Promise(r=>setTimeout(r,50))
     freeze(true)
    }
    box.querySelector('[data-valid]').textContent=valid(d,card)?tr('片段已记录','Segment recorded'):d.cue==='projection'&&(d.depth!=='unknown'||d.height!=='unknown')?tr('只有画面证据时，前后和高度请选择看不清。','Projection alone does not establish depth or height.'):tr('填写片段信息，在起止时间内定格标点。','Complete segment fields and mark a frame in this interval.')
   }
   function freeze(review=false){
    player.pause()
    const t=review?d.frame.time:now()
    if(!hasTime(d,card)||t<d.start-.001||t>d.end+.001||video.seeking||video.readyState<2){
     notify(tr('先将视频定位到片段内，等画面加载后再定格。','Seek into the segment and wait for the frame.'));return
    }
    const dialog=document.createElement('dialog');dialog.className='point-dialog'
    dialog.innerHTML=`<h2>${t.toFixed(2)} s · ${e(cameras[d.view])}</h2><p></p><div class="point-frame"><canvas></canvas><div></div></div><div class="inline"><button class="btn" data-cancel>${tr('取消','Cancel')}</button><button class="btn" data-reset>${tr('重标','Reset')}</button><button class="btn primary" data-ok>${tr('保存两点','Save points')}</button></div>`
    document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove())
    const c=dialog.querySelector('canvas'),w=c.width=video.videoWidth/card.view_order.length,h=c.height=video.videoHeight
    c.getContext('2d').drawImage(video,card.view_order.indexOf(d.view)*w,0,w,h,0,0,w,h)
    let pts=review?[...d.frame.points]:[]
    function draw(){
     c.nextElementSibling.innerHTML=pts.map(([x,y],j)=>`<b style="left:${x*100}%;top:${y*100}%">${j?'B':'A'}</b>`).join('')
     dialog.querySelector('p').textContent=pts.length===2?tr('核对两点后保存。','Check and save.'):pts.length?tr('点 B · 参照物 ','Mark B · reference ')+(d.target||''):tr('点 A · 实际对象 ','Mark A · actual object ')+(d.object||'')
     dialog.querySelector('[data-ok]').disabled=pts.length!==2
    }
    c.onclick=ev=>{if(pts.length===2)return;const r=c.getBoundingClientRect();pts.push([(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height]);draw()}
    dialog.querySelector('[data-reset]').onclick=()=>{pts=[];draw()}
    dialog.querySelector('[data-cancel]').onclick=()=>dialog.close()
    dialog.querySelector('[data-ok]').onclick=()=>{
     d.frame={time:t,view:d.view,points:pts,format:'normalized_image_xy_top_left_A_object_B_reference',width:w,height:h}
     d.occluded=false;box.querySelector('[data-no-points]').checked=false;dialog.close();refresh();update()
    }
    draw();dialog.showModal()
   }
   box.querySelector('[data-freeze]').onclick=()=>freeze()
   box.querySelector('[data-no-points]').onchange=ev=>{d.occluded=ev.target.checked;if(d.occluded)delete d.frame;refresh();update()}
   box.querySelectorAll('[data-k]').forEach(f=>f.oninput=()=>{
    const k=f.dataset.k;d[k]=f.type==='number'&&f.value!==''?Number(f.value):f.value
    if(k==='view')delete d.frame
    refresh();update()
   })
   box.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{player.pause();const k=b.dataset.set;box.querySelector('[data-k='+k+']').value=d[k]=Math.min(card.seconds,now());refresh();update()})
   box.querySelector('[data-remove]').onclick=()=>{rows.splice(i,1);render();update()}
   box.querySelector('[data-review]').onclick=()=>hasTime(d,card)?player.preview(d):notify(tr('请检查起止时间','Check interval'))
   refresh()
  })
 }
 add.onclick=()=>{addRow();render();update();list.lastElementChild.scrollIntoView({block:'center'})}
 pick.onchange=()=>{
  if(rows.length&&['na','unknown',''].includes(pick.value)&&!confirm(tr('这会清空已标片段。继续吗？','Clear existing segments?'))){pick.value=a.spatial;return}
  a.spatial=pick.value
  if(['na','unknown',''].includes(a.spatial))rows.length=0
  else{delete a.spatialReason;if(!rows.length)addRow()}
  render();update()
 }
 render();update()
}
