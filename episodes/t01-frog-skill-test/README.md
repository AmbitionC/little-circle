# t01 小青蛙找妈妈：两个第三方 skill 试做（2026-12-13）

同一故事、同一套 12 句英文台词，各做一版对比：

- **A 黏土定格**：[lemo-animi](https://github.com/lemomo-ai/lemo-animi)（CC BY-NC 4.0，商用需授权；个人创作者 12 个月自媒体收入 ≤5 万元可署名变现）。装在用户 Mac：`~/lemo-animi` 软链到 `~/.claude/skills/lemo-animi`，环境在 `~/lemo-animi-env`（conda 建的 python3.12，ffmpeg 用 sbv-ffmpeg 环境）。生图走本机 Codex，约 3 分钟一张。产物在 Mac `out/frog-test/lemo-clay/`（不提交）。
- **B 3D 纸雕**：[papercraft](https://github.com/xikhar/papercraft)（MIT）。云端渲染，本目录 `papercraft/scene.js` 是场景源码。

## 纸雕版怎么复现

1. `npx skills add xikhar/papercraft` 或把 `skills/papercraft/assets` 拷成项目里的 `papercraft/`；`npm i three@0.187.0`，把 `three.module.js`、`three.core.js` 放 `vendor/`（云端连不上 jsdelivr）。
2. 云端没显卡：capture.py 要改成用 `/opt/pw-browsers/chromium` + `--use-angle=swiftshader --enable-unsafe-swiftshader`，`wait_for_function` 加 `polling=250`，否则一直等不到 ready。
3. `python capture.py <项目> --size 1080p film:timeline=33,24 --audio`：792 帧约 27 分钟。
4. 配音（edge-tts 分角色，Mac 上生成，不提交）按 `subs.ass` 的时间点混入，字幕用 Fredoka SemiBold。

对比页：https://claude.ai/artifact/1TEJz8nTtYDqPXs4fazj3y
