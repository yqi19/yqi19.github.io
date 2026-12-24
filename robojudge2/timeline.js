import {tr} from './lang.js?v=28'
export function addTimeline(root,player,card,axis){
 const host=root.querySelector('.media-panel'),video=host.querySelector('video')
 const bar=document.createElement('div')
 bar.className='edit-strip'
 bar.innerHTML=`<div class="strip-tools"><select data-dest aria-label="${tr('标注片段','Interval')}"></select><output></output><button class="btn tiny" data-loop>${tr('回放选区','Replay')}</button></div>
 <div class="strip-rail" title="${tr('拖选片段，或拖动两端微调','Drag an interval, or adjust either handle')}"><div class="strip-range"><i data-edge="start"></i><i data-edge="end"></i></div><b></b></div>
 <div class="strip-tools"><small>${tr('拖选时间段，或暂停后标记','Drag a range or pause to mark')}</small><button class="btn tiny" data-in>${tr('设为开始','Set start')}</button><button class="btn tiny" data-out>${tr('设为结束','Set end')}</button></div>`
 host.append(bar)
 const $=s=>bar.querySelector(s),select=$('select'),rail=$('.strip-rail'),range=$('.strip-range')
 const duration=card.seconds
 const get=()=>root.querySelector(select.value||'[data-missing]')
 const inputs=()=>[...(get()?.querySelectorAll('[data-k=start],[data-k=end],[data-field=start],[data-field=end]')||[])]
 let drag=null,signature=''
 const rounded=x=>Math.min(duration,Math.max(0,Math.round(x*1000)/1000))
 function show(x,y){
  const valid=x!==''&&y!==''&&Number(y)>Number(x)
  range.hidden=!valid
  if(valid){range.style.left=(100*x/duration)+'%';range.style.width=(100*(y-x)/duration)+'%'}
  $('output').textContent=[x,y].map(k=>k===''?'—':Number(k).toFixed(2)).join(' – ')+' s'
  $('[data-loop]').disabled=!valid
 }
 function display(){
  if(drag)return
  const choices=[]
  root.querySelectorAll('[data-seg],[data-form=failure],[data-form=after]').forEach(n=>{
   if(n.closest('[hidden]')||n.closest('fieldset:disabled'))return
   if(n.dataset.seg!=null)choices.push(['[data-seg="'+n.dataset.seg+'"]',tr('空间片段 ','Spatial ')+(+n.dataset.seg+1)])
   else choices.push(['[data-form='+n.dataset.form+']',n.dataset.form==='after'?tr('恢复片段','Recovery'):axis==='physics'?tr('物理异常','Physical anomaly'):tr('执行失败','Failure')])
  })
  bar.hidden=!choices.length
  if(signature!==JSON.stringify(choices)){
   signature=JSON.stringify(choices)
   const prev=select.value
   select.replaceChildren(...choices.map(([key,name])=>new Option(name,key)))
   if(choices.some(x=>x[0]===prev))select.value=prev
  }
  if(choices.length)show(...inputs().map(n=>n.value))
 }
 function write(a,b){
  if(bar.hidden)return
  const fields=inputs()
  if(fields.length!==2)return
  fields.forEach((el,i)=>{const v=i?b:a;if(v!==undefined)el.value=v})
  fields[0].dispatchEvent(new Event('input',{bubbles:true}))
  fields[1].dispatchEvent(new Event('input',{bubbles:true}))
  display()
 }
 function at(e){const r=rail.getBoundingClientRect();return rounded((e.clientX-r.left)*duration/r.width)}
 function draw(e){
  if(!drag)return
  const v=at(e)
  drag.to=v
  show(Math.min(v,drag.from),Math.max(v,drag.from))
  video.currentTime=v
 }
 rail.onpointerdown=e=>{
  if(e.button!==0)return
  player.pause()
  const [a,b]=inputs().map(el=>+el.value),edge=e.target.dataset.edge
  drag={from:edge==='start'?b:edge==='end'?a:at(e),to:at(e)}
  rail.setPointerCapture(e.pointerId);draw(e)
 }
 rail.onpointermove=draw
 rail.onpointerup=e=>{
  if(!drag)return
  draw(e)
  const [a,b]=[drag.from,drag.to].sort((a,b)=>a-b)
  drag=null
  if(b>a)write(a,b)
  else display()
 }
 rail.onpointercancel=()=>{drag=null;display()}
 select.onchange=display
 $('[data-in]').onclick=()=>{player.pause();write(rounded(video.currentTime),undefined)}
 $('[data-out]').onclick=()=>{player.pause();write(undefined,rounded(video.currentTime))}
 $('[data-loop]').onclick=()=>{const [start,end]=inputs().map(f=>+f.value);player.preview({start,end})}
 video.addEventListener('timeupdate',()=>{$('.strip-rail>b').style.left=(100*video.currentTime/duration)+'%'})
 const listener=e=>{
  const n=e.target.closest('[data-seg],[data-form=failure],[data-form=after]')
  if(n)select.value=n.dataset.seg!=null?'[data-seg="'+n.dataset.seg+'"]':'[data-form='+n.dataset.form+']'
  display()
 }
 const events=['change','input','focusin','click']
 events.forEach(ev=>root.addEventListener(ev,listener))
 const timer=setInterval(()=>{if(!bar.isConnected){clearInterval(timer);events.forEach(ev=>root.removeEventListener(ev,listener));return}display()},300)
 display()
}
