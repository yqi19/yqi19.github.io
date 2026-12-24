import {loadMedia} from './media-source.js?v=35'
import {TASKS} from './rubric.js?v=35'
const [physics,instruction]=TASKS[0].questions
const standards=q=>q.options.map(o=>`<li><b>${o.label}</b> · ${o.detail}</li>`).join('')
document.title='Review standards · RoboJudge 2'
document.querySelector('#training-placeholder').innerHTML=`
<main class="shell stack standards">
 <div class="inline"><a href="./?guide=1">← Guide & video</a> <a href="./RoboJudge2-Quick-Guide.pdf" target="_blank">Quick guide (PDF)</a> <a href="./?review=spoon" class="btn primary">Start annotation</a></div>
 <div class="intro-kicker">ROBOJUDGE 2　 /　 REVIEW STANDARDS</div>
 <h1>Review standards</h1>
 <p>Check the agent draft against the clip. Correct unsupported claims. If you agree, keep the original answer.</p>
 <div class="standard-grid">${[physics,instruction].map(q=>`<section class="panel pad"><h2>${q.label}</h2><ol>${standards(q)}</ol></section>`).join('')}</div>
 <section class="panel pad stack">
 <h2>Physics QA</h2>
 <p>Describe one visible interaction and explain its severity. A failed task can still earn a physics score of 5. Leave optional error tags empty when there is no visible violation.</p>
 <h2>Instruction QA</h2>
 <ol><li><b>Failure.</b> Identify the failed action. Describe any recovery separately from completion. Select only supported errors. Explain “Other failure” if selected.</li>
 <li><b>Timing.</b> Drag below the clip to mark the first visible evidence and replay it. If the action is hidden, describe the occlusion. Mark a successful action as evidence of success.</li>
 <li><b>Spatial failure.</b> Identify the misaligned parts, name the camera and estimate the offset in object widths or fingertip spacings. Avoid metric distances and unsupported depth claims. A projection between two fingers does not establish a secure grip.</li>
 <li><b>Cause and correction.</b> Name the reference camera and frame. The image origin is top left. +X points right and +Y points down. State a proposed direction, a target and a visible check. If the direction or tilt is unclear, say so. Image arrows are suggestions and cannot be used as robot commands.</li></ol>
 <p>Use N/A for a stage never reached. Use Unclear for missing visual evidence. Your scores carry through to both QA pages. Choose Review &amp; submit, then Submit review. A JSONL backup downloads. A receipt confirms a successful upload to the private dataset. If offline, reopen this site in the same browser after reconnecting. Keep the backup until you see your receipt. If access is restricted, provide the file to your coordinator for import.</p>
 </section>
 <h2>Watch the 70-second walkthrough</h2><video controls playsinline preload="metadata" data-media-src="RoboJudge2-Guide-EN.mp4?v=34"></video>
</main>`

loadMedia(document.querySelector('video'))
