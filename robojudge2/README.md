
# RoboJudge 2 · Video annotation and review

[Open the site](https://yqi19.github.io/robojudge2/?guide=1) · [Quick guide (PDF)](https://yqi19.github.io/robojudge2/RoboJudge2-Quick-Guide.pdf) · [70-second walkthrough](https://yqi19.github.io/robojudge2/RoboJudge2-Guide-EN.mp4?v=34) · [Review standards](https://yqi19.github.io/robojudge2/training.html)

## Review a clip

Enter a reviewer name or ID and click **Start annotation** on a desktop browser. Six clips contain edited agent drafts based on GPT-6.2 Sol video judgments. Review each draft before using it. No model runs when the page loads.

1. Check the two independent 1–5 scores, six diagnostic items and visible evidence. Open **Review standard** beside either score. Both scores carry through to the QA pages and export.
2. Complete **Physics QA**. Describe the visible physical event and severity. A failed task can still look physically plausible.
3. Complete **Instruction QA**. Check the failed step, timing, spatial error and proposed correction. Drag below the player to mark evidence. Image directions use +X right and +Y down. Colored arrows illustrate proposals in a single image. They cannot be used as robot commands.
4. Correct any unsupported answer. Click **Review & export**, then **Confirm and export JSONL**. The file contains the reviewer ID, edited agent baseline, human answers, differences, scores and six question records.

Drafts are saved in local browser storage by reviewer name and clip. The name is a local label, with no authentication or central submission service. Use the same browser and domain to resume a draft. Export before clearing local storage. The separate blind pilot under More options uses its own queue of 100 clips.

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
| Scoring anchors and diagnostics | `sheet.js`, `rubric.js`, `i18n.js` |
| Validation and question export | `criteria.js` |
| Video playback and timing | `media-source.js`, `player.js`, `timeline.js` |
| Guide and review standards | `training.js`, `RoboJudge2-Quick-Guide.pdf` |
| Blind pilot | `clips.js`, `store.js`, `admin.js` |

For a new example, copy the spoon records in both data modules. Use a unique ID and supply `examples/ID.mp4`, `examples/ID-first.jpg` and `examples/ID-ref.jpg`. Times are relative to the clip. Multiple views are synchronized and joined side by side. Optional arrows use image percentages [start X, start Y, target X, target Y] inside the selected camera view. Keep new baselines separate from old drafts by versioning the storage key. Update asset query strings consistently after changes.

Test the guide, playback and backward seeking, both score changes, all six answers, missing evidence, unfinished viewing, the Other failure field, JSONL and draft reload. Submit a pull request limited to `robojudge2/`. GitHub Pages deploys from main. The [Hugging Face Space](https://huggingface.co/spaces/yqi19/RoboJudge2-VQA) is a separate static mirror.

## Sources and access

Based on [Robojudge2](https://github.com/chengye629/Robojudge2/tree/300d374), with references to [RoboJudge 1 annotation](https://github.com/SiYuanJasperMa/MLLM-as-Embodied-World-Judge-Annotation) and [VLA-FixBench](https://bowen-yan-research.github.io/papers/vla-fault-recovery/). Media sources include [paired rollouts](https://huggingface.co/datasets/juyil/coding-agent-paired-rollouts), [PixelWorld](https://huggingface.co/datasets/HuggingFriends/PixelWorld) and [RoboJudge-Train](https://huggingface.co/datasets/HuggingFriends/RoboJudge-Train). Public site media is accessible by URL. No unified open-source license has been declared for this directory. Check upstream terms before reuse.
