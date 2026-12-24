
# RoboJudge 2 · Video annotation and review

[Open the site](https://yqi19.github.io/robojudge2/?guide=1) · [Quick guide (PDF)](https://yqi19.github.io/robojudge2/RoboJudge2-Quick-Guide.pdf) · [70-second walkthrough](https://yqi19.github.io/robojudge2/RoboJudge2-Guide-EN.mp4?v=34) · [Review standards](https://yqi19.github.io/robojudge2/training.html)

## Review a clip

Enter a reviewer name or ID and click **Start annotation** on a desktop browser. Six clips contain edited agent drafts based on GPT-6.2 Sol video judgments. Review each draft before using it. No model runs when the page loads.

1. Check the two independent 1–5 scores, six diagnostic items and visible evidence. Open **Review standard** beside either score. Both scores carry through to the QA pages and export.
2. Complete **Physics QA**. Describe the visible physical event and severity. A failed task can still look physically plausible.
3. Complete **Instruction QA**. Check the failed step, timing, spatial error and proposed correction. Drag below the player to mark evidence. Image directions use +X right and +Y down. Colored arrows illustrate proposals in a single image. They cannot be used as robot commands.
4. Correct any unsupported answer. Click **Review & submit**, then **Submit review**. The file contains the reviewer ID, edited agent baseline, human answers, differences, scores and six question records.

## Submitting and working offline

Use the [team entry](https://robojudge2-reviews-yqi19.valiantgrape256.chatgpt.site/annotate/) if you have project access. Use the public page to work locally or send a JSONL backup to your coordinator. The tutorial shows the earlier export labels. The two final buttons now read **Review & submit** and **Submit review**.

- Wait for **6 examples ready offline** on the same computer and browser. **More options** also offers a separate download of 100 pilot videos and posters. Keep this tab open until that download completes.
- Editing a draft stays local. Confirming queues a copy with a unique ID and downloads an example backup. Only a receipt confirms the upload. Reconnect and reopen the same origin to retry. A team access notice means the backend has not confirmed your record. Keep the file. Do not clear site data while uploads are pending.
- The [administrator dashboard](https://robojudge2-reviews-yqi19.valiantgrape256.chatgpt.site/) accepts submitted JSONL backups and exports either queue. Access to the [private dataset](https://huggingface.co/datasets/yqi19/RoboJudge2-Submissions) is separate from permission to submit. Names are self-reported. Use assigned IDs and a separate browser profile per reviewer. Never include private information in an answer.
- Reviewers can switch between clips while offline. Drafts and pending records are specific to a browser and origin. Cache eviction, clearing browser data or closing a private browsing session can remove them.

## Edit the site

Fork [yqi19/yqi19.github.io](https://github.com/yqi19/yqi19.github.io) and clone your fork. From the repository root run

```sh
git switch -c edit-robojudge2
python3 -m http.server 8796 --bind 127.0.0.1 --directory robojudge2
```

Open [the local guide](http://127.0.0.1:8796/?guide=1). The site uses plain HTML, CSS and ES modules.

| Change | Files |
| --- | --- |
| Landing page, navigation, submission | `app.js`, `style.css` |
| Pre-filled scores, answers, references and arrows | `model-data.js` |
| Clip-specific questions and optional tags | `prompts.js`, `forms.js`, [agent prompt](AGENT_PROMPT.md) |
| Reviewer identity, draft and download | `review.js` |
| Offline pack, upload and retry | `offline.js`, `sw.js`, `cloud.js` |
| Submission service, admin and migrations | [backend source](https://github.com/yqi19/yqi19.github.io/tree/main/robojudge2/backend) |
| Scoring anchors and diagnostics | `sheet.js`, `rubric.js`, `i18n.js` |
| Validation and question export | `criteria.js` |
| Video playback and timing | `media-source.js`, `player.js`, `timeline.js` |
| Guide and review standards | `training.js`, `RoboJudge2-Quick-Guide.pdf` |
| Blind pilot | `clips.js`, `store.js`, `admin.js` |

For a new example, copy the spoon records in both data modules. Use a unique ID and supply `examples/ID.mp4`, `examples/ID-first.jpg` and `examples/ID-ref.jpg`. Times are relative to the clip. Multiple views are synchronized and joined side by side. Optional arrows use image percentages [start X, start Y, target X, target Y] inside the selected camera view. Keep new baselines separate from old drafts by versioning the storage key. Update the server clip catalog, asset query strings and service worker cache version together after changes.

Test the guide, playback and backward seeking, both score changes, all six answers, missing evidence, unfinished viewing, the Other failure field, JSONL and draft reload. Submit a pull request limited to `robojudge2/`. GitHub Pages deploys from main. The [Hugging Face Space](https://huggingface.co/spaces/yqi19/RoboJudge2-VQA) is a separate static mirror.

## Sources and access

Based on [Robojudge2](https://github.com/chengye629/Robojudge2/tree/300d374), with references to [RoboJudge 1 annotation](https://github.com/SiYuanJasperMa/MLLM-as-Embodied-World-Judge-Annotation) and [VLA-FixBench](https://bowen-yan-research.github.io/papers/vla-fault-recovery/). Media sources include [paired rollouts](https://huggingface.co/datasets/juyil/coding-agent-paired-rollouts), [PixelWorld](https://huggingface.co/datasets/HuggingFriends/PixelWorld) and [RoboJudge-Train](https://huggingface.co/datasets/HuggingFriends/RoboJudge-Train). Public site media is accessible by URL. No unified open-source license has been declared for this directory. Check upstream terms before reuse.
