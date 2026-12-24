
# RoboJudge 2 · 视频校对试标

[标注说明](https://yqi19.github.io/robojudge2/?guide=1) · [8 个预标示例](https://yqi19.github.io/robojudge2/?review=spoon) · [中文操作视频](https://yqi19.github.io/robojudge2/RoboJudge2-Guide-ZH.mp4?v=30)

先读说明，点「查看示例」。这 8 个样例来自 GPT-6.2 Sol 对视频帧的判断，经过文字整理，供人校对。它们不作为人工金标。页面直接加载静态预标结果，不会在打开网页时调用模型。

1. 分别核对物理合理性与指令遵循的 1–5 分、各三项诊断和可见证据。诊断的 0、1、2 分别表示不符、部分符合、符合。未发生的阶段可选不适用，被遮挡可选看不清。
2. 物理 QA 用文字写观察结果和严重程度。正常滑落可以符合物理。
3. 指令 QA 分两句话说明空间关系和操作成败。物体在哪里、是否受支撑写在第一句。哪步失败、是否恢复、最终是否达成写在第二句。例句见页面。视角和时间片段可选。
4. 可以随时改字。最终确认时才检查观看范围。点「核对并导出」下载 JSONL。核对文件含 `model_answers`、`human_answers`、`changes`、`decision` 和 `qa`。重新打开同一示例会继续本浏览器的草稿。

## 同事如何运行和修改

在 GitHub 上 Fork [yqi19/yqi19.github.io](https://github.com/yqi19/yqi19.github.io)，克隆自己的 Fork，在仓库根目录执行以下命令。此项目使用静态 HTML、CSS 和 ES modules，无需打包。

```sh
git switch -c edit-robojudge2
python3 -m http.server 8796 --bind 127.0.0.1 --directory robojudge2
```

用桌面浏览器打开 [本地说明页](http://127.0.0.1:8796/?guide=1)。直接双击 HTML 可能遇到浏览器模块加载限制。

| 需要修改的内容 | 文件 |
| --- | --- |
| 首页、翻页、提交与个人记录 | `app.js` |
| 预标数据、任务文字与证据时间段 | `model-data.js` |
| 校对草稿、原值对照和 JSONL 下载 | `review.js` |
| 评分表、评分锚点 | `sheet.js`、`rubric.js` |
| 空间描述、失败描述、严重程度和视角 | `spatial.js`、`forms.js` |
| 题目校验及逐问导出 | `criteria.js` |
| 视频、观看范围与拖选片段 | `player.js`、`timeline.js` |
| 培训文字与页面样式 | `training.js`、`style.css` |
| 盲标队列与浏览器存储 | `clips.js`、`store.js`、`admin.js` |

新增样例时，复制 `model-data.js` 中的 `demos.elevator` 记录，使用唯一的小写英文 ID，放入对应的 `examples/ID.mp4` 和 `examples/ID-first.jpg`。例子中的时间单位为当前视频秒数。多视角视频预先同步并横向拼接，顺序见 `views`。修改预标版本时同步更新 `review.js` 的草稿键，防止旧草稿覆盖新基线。若更换标注模型，请同步更新来源标识。

在本地核对首页入口、三页切换、空白校验、未看完时的提交错误、区间拖选、无改动确认和改动对照。检查导出含两个物理回答和两个指令回答。修改模块后统一调整引用中的版本参数，避免缓存。仅提交 `robojudge2/` 下的改动，向原仓库 main 发起 Pull Request。合并后 GitHub Pages 自动部署。Hugging Face Space 是单独的静态副本，需要同步更新。

## 数据边界

本试标站在浏览器本地保存记录，跨浏览器、跨域名、跨设备不会自动同步。管理视图也只读取当前浏览器的数据。无集中收数、正式账号鉴权或跨设备配额控制。请勿录入个人信息或在前端加入 API 密钥。

首页折叠区域保留独立的 100 条盲标入口。该队列没有加载这 8 个示例的答案。公开网页的媒体文件可通过网址读取。私有数据仓库的权限不覆盖公开静态站点。

## 来源与授权

界面基于 [Robojudge2](https://github.com/chengye629/Robojudge2/tree/300d374) 迭代，参考[原版 RoboJudge 标注界面](https://github.com/SiYuanJasperMa/MLLM-as-Embodied-World-Judge-Annotation)和 [VLA-FixBench](https://bowen-yan-research.github.io/papers/vla-fault-recovery/)。
视频来自 [Coding-agent paired rollouts](https://huggingface.co/datasets/juyil/coding-agent-paired-rollouts)、[PixelWorld](https://huggingface.co/datasets/HuggingFriends/PixelWorld) 和 [RoboJudge-Train 的 LIBERO 0051](https://huggingface.co/datasets/HuggingFriends/RoboJudge-Train/tree/main/data/libero/generated_data/gigaworld_gr1_2b_f113_rewrite/task_0051/episode_0001/1)。本目录未声明统一开源许可证，各素材适用原来源的条款。
