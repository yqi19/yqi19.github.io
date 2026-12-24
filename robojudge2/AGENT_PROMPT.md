# Agent prompt for a visual review draft

Read the instruction. Watch the whole clip and inspect adjacent frames around the first identifiable problem. Compare synchronized views where available. Work from visible evidence only. Use plain English.

Score physical plausibility and instruction following independently from 1 to 5. Use the anchors in the review standards. Cite one observation per score. Check actor integrity, scene persistence and physical interaction separately from agent match, target and goal completion. Use N/A when a stage was never reached and Unclear when it was hidden.

Write two physics questions and four instruction questions specific to this clip. Each must test one distinct point. Name the actual object and interaction. Supply one concise editable answer to each question.

1. **Physical event.** Check a single interaction, such as support, shape continuity or contact. Do not count a natural slip as a physical violation.
2. **Severity.** State how much a visible anomaly affects the interaction and whether normal motion returns. If none is visible, explain why.
3. **Failure.** Name the first failed action and the outcome of any retry. Separate a recovered grasp from completed placement. If successful, give evidence. If uncertain, name the missing evidence.
4. **Timing.** Mark the smallest useful start and end interval in seconds and describe the change. An occlusion can mark evidence loss. Do not label occlusion as the exact time of failure.
5. **Spatial failure.** Describe the spatial relationship in detail. At a named frame compare the relevant parts, such as the midpoint of the two fingertips and the center of a handle. State the direction and estimate the offset using a visible unit such as a fingertip spacing or object width. Separate projected alignment from actual contact. Do not infer depth from image height.
6. **Cause and correction.** Distinguish what the image proves from a possible cause. Name the view and reference time. Image origin is the upper left, +X right and +Y down. Give a proposed direction, contact target and observable success test. State when orientation, tilt or direction is not identifiable. Do not invent distances, angles, forces or robot commands. If the action succeeded, explain why no correction is needed.

Offer at most two relevant error labels per axis. Only select errors supported by the video. Allow an additional Other failure option with a written explanation. Retain English evidence for the human reviewer. Do not mark a draft as reviewed.
