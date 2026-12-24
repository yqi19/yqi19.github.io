import {tr} from './lang.js?v=35'
export function addTimeline(root,player,card,answer,save){
 const host=root.querySelector('.media-panel'),video=host.querySelector('video')
 const bar=document.createElement('div')
 bar.className='edit-strip'
 bar.innerHTML=`<div class="strip-tools"><small>${tr('拖选证据片段','Drag to mark evidence (optional)')}</small><output></output><button class="btn tiny" data-loop>${tr('回放','Replay')}</button><button class="btn tiny" data-clear>${tr('清除','Clear')}</button></div>
 <div class="strip-rail" title="${tr('拖选时间段或拖动两端微调','Drag an interval or adjust the edges')}"><div class="strip-range"><i data-edge="start"></i><i data-edge="end"></i></div><b></b></div>`
 host.append(bar)
 const $=s=>bar.querySelector(s),rail=$('.strip-rail'),range=$('.strip-range')
 const duration=card.seconds, proof=root.querySelector('[data-time-proof]')
 let drag
 function show(d){
  const valid=d&&d.end>d.start
  if(proof)proof.textContent=valid?d.start.toFixed(2)+' – '+d.end.toFixed(2)+' s':tr('在视频下方拖选片段','Drag under the video')
  range.hidden=!valid
  if(valid){range.style.left=(100*d.start/duration)+'%';range.style.width=(100*(d.end-d.start)/duration)+'%'}
  $('output').textContent=valid?d.start.toFixed(2)+' – '+d.end.toFixed(2)+' s':''
  $('[data-loop]').hidden=$('[data-clear]').hidden=!valid
 }
 function at(e){const r=rail.getBoundingClientRect();return Math.max(0,Math.min(duration,Math.round((e.clientX-r.left)*duration*1000/r.width)/1000))}
 function draw(e){
  if(!drag)return
  const v=at(e)
  drag.range={start:Math.min(v,drag.from),end:Math.max(v,drag.from)}
  show(drag.range)
  if(video.readyState>=1)video.currentTime=v
 }
 rail.onpointerdown=e=>{
  if(e.button!==0)return
  player.pause()
  const edge=e.target.dataset.edge,d=answer.interval
  drag={from:edge==='start'?d.end:edge==='end'?d.start:at(e)}
  rail.setPointerCapture(e.pointerId);draw(e)
 }
 rail.onpointermove=draw
 rail.onpointerup=e=>{
  if(!drag)return
  draw(e)
  if(drag.range.end>drag.range.start){answer.interval=drag.range;save()}
  drag=null;show(answer.interval)
 }
 rail.onpointercancel=()=>{drag=null;show(answer.interval)}
 $('[data-clear]').onclick=()=>{delete answer.interval;show();save()}
 $('[data-loop]').onclick=()=>player.preview(answer.interval)
 video.addEventListener('timeupdate',()=>{$('.strip-rail>b').style.left=(100*video.currentTime/duration)+'%'})
 show(answer.interval)
}
