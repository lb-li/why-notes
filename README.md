<div align="center">

<img src="assets/why-notes.svg" width="112" alt="why-notes icon" />

# why-notes

**代码说「是什么」，笔记说「为什么」。**
让 AI 每一次动手前，先看见这个仓库立过的规矩。

<br/>

<a href="https://github.com/lb-li/why-notes/stargazers"><img src="https://img.shields.io/github/stars/lb-li/why-notes?style=for-the-badge&logo=github&label=Star&color=2F5BFF" alt="GitHub stars" /></a>
<a href="skills/why-notes/SKILL.md"><img src="https://img.shields.io/badge/Agent%20Skills-Skill-2F5BFF?style=for-the-badge" alt="Agent Skills" /></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-131316?style=for-the-badge" alt="MIT License" /></a>

<br/><br/>

<a href="https://lb-li.github.io/why-notes/"><strong>👉 在线体验决策看板</strong></a>
　·　<a href="https://github.com/lb-li/why-notes/stargazers"><strong>⭐ 点个 Star 支持一下</strong></a>

</div>

---

## 🤔 为什么需要 why-notes

AI 一天能帮你交十几个 PR，但每个新会话都是一张白纸：

- **它只看得见代码「现在怎么跑」，看不见「为什么必须这样跑」。** 一段写得很别扭的代码，可能是当年为了避死锁故意留下的，AI 却会「好心」把它优化掉。
- **三个月前被否决的方案，会被新会话重新热情地提一遍。** 因为没人把「这条路试过了，不行」写下来。
- **每个新会话都在重新猜规矩。** 提示词里的「请注意架构」，拦不住任何一次越界。

`why-notes` 把**决策笔记（Agent Note）**写进仓库 `.agents/notes/`，并用脚本兜底校验：**动手前先查规矩，落地时代码和笔记一起交，被取代时干净封存**。

> 方法提炼自 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的工程实践，做成了一个装完即用的 Agent Skill。

---

## 🚀 三步开始

```bash
# 1. 安装 Skill（装到 .agents/skills/ 与 .claude/skills/）
npx skills add lb-li/why-notes

# 2. 在项目根目录一键接入：建目录骨架、写 AGENTS.md、配 npm scripts
node .agents/skills/why-notes/scripts/init.ts

# 3. 需要 CI 校验时（可选）
node .agents/skills/why-notes/scripts/init.ts --ci
```

日常使用就一句话——像平时一样提需求，改动大的时候点名让它先立笔记：

```text
把鉴权模块从 Session 重构成 JWT，改动比较大，
动手前先按 why-notes 立一篇 Note。
```

AI 会先在 `proposed/` 给出结构化提案（背景、备选及各自最强的理由），等你确认后再施工；代码落地时，笔记随同转为 `implemented/`。

---

## 🔄 它是怎么转起来的

| 阶段 | 放在哪 | 写什么 |
|---|---|---|
| **动手前** | `proposed/{class}/` | 要解决什么问题、考虑过哪几条路——每条被放弃的路先写它**最强的理由**，再解释为什么不用 |
| **落地后** | `implemented/{class}/` | 只写现在时事实：`Decision` + `Alternatives considered` + `Consequences`（收益与代价都写） |
| **被取代** | `archived/{class}/` | 物理移入并写入 SHA-256 封印，只插一行 `Archived:`——此后只增不改，篡改了当场报警 |

**路径即状态，没有总索引**：`.agents/notes/{lifecycle}/{class}/yyyy-mm-dd-topic.md`

`feature` · `bug-fix` · `simplification` · `architecture` · `process` · `testing` —— 6 个封闭分类，自造类别会被校验脚本拦下。

**什么值得记？** 改了行为、架构、跨文件契约、流程工具链、测试策略、落盘/网络/配置格式——命中任一项就写；纯排版、样式、依赖补丁、常规 CRUD 直接交代码，不给自己加戏。

**一篇笔记长什么样：**

```markdown
# Agent Note: 优先选用持续维护的依赖，而非手写实现

Status: implemented

## Problem
仓库没写依赖政策，agent 从「外部依赖很少」推断出「不要加依赖」……

## Decision
引入维护良好的外部依赖（或 Node 内置）替换手写实现，是正当的简化。

## Alternatives considered
- **维持隐性的「不加新依赖」文化** — 最省事，但它从来不是一项有记录的决策……
- **一份获批包的硬性白名单** — 看起来可控，但仓库还在预发布、依赖集合很小……

## Consequences
- **收益**：巡查简化时，「用包 Y 替换手写的 X」算正规产出。
- **代价**：依赖清单会增长，供应链接触面随之扩大。
```

---

## 🪟 决策看板

一条命令生成单文件 `board.html`，双击就能看：决策全景、承重墙、避坑智库、演进时间线，以及分栏阅读器。

- **命令搜索**：`⌘K` / `Ctrl+K` / `/` 随时唤起，决策与备选方案一网打尽，`↑↓` 选择、`↵` 打开
- **分栏阅读**：点任意一条笔记，右侧平滑展开阅读面板，`[` / `]` 或上下条按钮切换，`Esc` 关闭
- **本地热同步**：授权浏览器读取本地 `.agents/notes` 目录，改了笔记切回浏览器即刻刷新
- **双主题**：默认跟随系统，右上角一键切换浅色 / 深色并记住选择；零外部字体、离线可用

```bash
node .agents/skills/why-notes/scripts/build-board.ts --init board.html "项目决策看板"              # 本地直读，热更新
node .agents/skills/why-notes/scripts/build-board.ts --bundle .agents/notes demo.html "项目决策看板" # 打包单文件分发
```

<p align="center">
  <img src="assets/board-baseline.png" alt="决策看板 · 总览" width="100%" />
</p>

<table>
  <tr>
    <td width="50%"><img src="assets/board-note.png" alt="分栏阅读器" width="100%" /></td>
    <td width="50%"><img src="assets/board-search.png" alt="命令搜索" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/board-pitfalls.png" alt="避坑智库" width="100%" /></td>
    <td width="50%"><img src="assets/board-timeline.png" alt="横向演进时间线" width="100%" /></td>
  </tr>
</table>

<p align="center">
  <img src="assets/board-dark.png" alt="深色主题" width="100%" />
</p>

---

## 🛡️ 为什么它靠得住

> 写在散文里的规矩，等于没有规矩。能机械检查的纪律，全部交给脚本兜底。

- **三条校验线**：目录 / 分类 / 相对链接、头块 / 状态 / 必备节 / 备选方案、归档封印与只增不改——任何一条不过，非零退出。
- **备选方案必填**：先写它最强的理由，再写为什么不用，防止后人翻案。
- **归档永久冻结**：`manifest.json` 记录 SHA-256，有 git 时对比基线保证只增不改。
- **上下文护栏**：没有总索引，按关键词检索、只读最相关的 1–3 篇；`archived/` 默认不读；单篇建议 ≤ 80–120 行。
- **零依赖**：脚本只用 Node 内置模块，Node ≥ 22.18 直接 `node` 跑 `.ts`（更低版本用 `npx tsx` 兜底）。

```bash
node .agents/skills/why-notes/scripts/verify-agent-note-tree.ts      # 目录、分类、文件名、相对链接
node .agents/skills/why-notes/scripts/verify-agent-note-format.ts    # 头块、状态、必备节、备选方案
node .agents/skills/why-notes/scripts/verify-archived-agent-notes.ts # 归档封印、只增不改
node .agents/skills/why-notes/scripts/archive-agent-note.ts <note> [--superseded-by <新笔记>]
node .agents/skills/why-notes/scripts/check-note-anchors.ts          # 软报告：锚点 + 活跃笔记体量
```

`init.ts` 会在有 `package.json` 时写入 `npm run verify-notes` 与 `npm run archive-agent-note`，提交前跑一下就好。

---

## ⭐ 如果 why-notes 帮到了你

- **点个 Star**，让更多被 AI 改乱代码库的人看见它：  
  <a href="https://github.com/lb-li/why-notes/stargazers"><img src="https://img.shields.io/github/stars/lb-li/why-notes?style=social" alt="Star lb-li/why-notes" /></a>
- 把这篇 README 转给正在被「AI 每天十几个 PR」困扰的朋友
- 有想法、踩了坑，或者想加新的校验规则？欢迎提 Issue / PR

---

## 📦 仓库导览

- [`skills/why-notes/SKILL.md`](skills/why-notes/SKILL.md)：装给 AI 的主契约——先判「要不要写」，再谈怎么写。
- [`skills/why-notes/references/`](skills/why-notes/references/)：`writing.md`（判定与写法）、`archiving.md`（归档与冻结）、`verification.md`（校验与自检）。
- [`skills/why-notes/templates/`](skills/why-notes/templates/)：`proposed` / `implemented` / `rejected` 三份模板 + CI 模板。
- [`skills/why-notes/scripts/`](skills/why-notes/scripts/)：`init`、三线校验、归档、锚点软报告、看板生成。
- [`skills/why-notes/assets/`](skills/why-notes/assets/)：看板模板与项目图标。

可安装内容集中在 `skills/why-notes/`；根目录的 README 配图、CI 与维护脚本（`npm run verify-notes`、`npm run init-board`、`npm run bundle-board`、`npm run test-skill-install`）用于维护本仓库。

## 友情链接

- [LinuxDo](https://linux.do) — 真诚、友善、团结、专业，你的品质开源与技术社区

## 许可证

[MIT](LICENSE)
