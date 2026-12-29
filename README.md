<p align="center">
  <img src="assets/banner.svg" alt="why-notes — 代码说「是什么」，笔记说「为什么」" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/lb-li/why-notes/stargazers"><img src="https://img.shields.io/github/stars/lb-li/why-notes?style=for-the-badge&logo=github&label=Star&color=2F5BFF" alt="GitHub stars" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-131316?style=for-the-badge" alt="MIT License" /></a>
  <a href="skills/why-notes/SKILL.md"><img src="https://img.shields.io/badge/Agent%20Skill-why--notes-2F5BFF?style=for-the-badge" alt="Agent Skill" /></a>
  <img src="https://img.shields.io/badge/Node-%E2%89%A5%2022.18-3C873A?style=for-the-badge&logo=node.js&logoColor=white" alt="Node >= 22.18" />
</p>

<p align="center">
  <a href="https://lb-li.github.io/why-notes/"><b>在线体验决策看板</b></a>
  &nbsp;·&nbsp;
  <a href="#60-秒上手"><b>60 秒上手</b></a>
  &nbsp;·&nbsp;
  <a href="#命令速查"><b>命令速查</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/lb-li/why-notes/stargazers"><b>点个 Star</b></a>
</p>

> AI 写代码越来越快，但每个新会话都从零开始：它读得到代码「现在怎么跑」，读不到「当年为什么这样定」。why-notes 把决策留痕做成一条能落地的流水线——写进仓库、随代码 review、由脚本把关、最后收进一个可逛的看板。方法提炼自 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的工程实践，打包成一个装完即用的 Agent Skill。

---

## 它解决什么问题

| 你遇到的瞬间 | 没有 why-notes | 有了 why-notes |
|---|---|---|
| 新会话接手一个「写得很怪」的模块 | 从代码猜意图，顺手把当年防死锁的写法「优化」掉 | 先检索 `.agents/notes/`，读到这条约束的来龙去脉 |
| 有人第三次提出同一个被否方案 | 重新评审、重新否决，谁也说不清上次为什么不行 | `rejected/` 里躺着这个方案**最强的理由**和否决原因 |
| Code Review 只看到「改了什么」 | diff 里只有结果，取舍和代价全靠口头补充 | 代码与决策笔记同批提交：为什么改、放弃了什么，一目了然 |
| 半年后想复盘架构怎么演变的 | 翻聊天记录、翻 commit message | 打开看板：时间线、避坑智库、系统承重墙一屏看完 |

---

## 60 秒上手

```bash
# ① 把 skill 装进你的项目（安装器会写入 .agents/skills/ 与 .claude/skills/）
npx skills add lb-li/why-notes

# ② 初始化：建 .agents/notes 目录骨架、写 AGENTS.md、配好 npm scripts
node .agents/skills/why-notes/scripts/init.ts

# ③ 想让 CI 自动把关？把校验工作流复制到 .github/workflows/
node .agents/skills/why-notes/scripts/init.ts --ci
```

之后像平常一样提需求，只在需要留痕时加一句话：

```text
这次改动涉及跨模块契约，动手前先按 why-notes 写一篇 Note 再开始。
```

AI 会先在 `proposed/` 给出结构化提案（问题、方案、备选及各自最强的理由），你确认后再动代码；落地时把笔记一起转正为 `implemented/`，与代码同一个 PR 提交。

---

## 生命周期

```mermaid
flowchart LR
  Q["改动来了"] --> D{"值得留痕吗？"}
  D -- "样式 / 常规 CRUD / 错别字" --> C["直接改代码"]
  D -- "行为 · 架构 · 跨文件契约<br/>流程工具链 · 测试策略 · 落盘格式" --> P["proposed/{class}/<br/>Problem · Proposal · Alternatives"]
  P -- "评审通过" --> I["implemented/{class}/<br/>Decision · Alternatives · Consequences"]
  P -- "否决" --> R["rejected/{class}/<br/>冻结提案 + 一句话原因"]
  I -- "被新方案取代" --> A["archived/{class}/<br/>SHA-256 封印 · 只增不改"]
```

路径即状态：`.agents/notes/{lifecycle}/{class}/yyyy-mm-dd-topic.md`，不建总索引——想看待评审就进 `proposed/`，想避坑就进 `rejected/`。

| 维度 | 取值 |
|---|---|
| lifecycle（4 个） | `proposed` 提案 · `implemented` 已落地 · `rejected` 已否决 · `archived` 已封存 |
| class（6 个，封闭集） | `feature` · `bug-fix` · `simplification` · `architecture` · `process` · `testing` |

`init.ts` 会在项目根写入 `AGENTS.md` 规则块（若项目只有 `CLAUDE.md` 则写进它），并在有 `package.json` 时配好 `npm run verify-notes` 与 `npm run archive-agent-note`。

---

## 一篇笔记的骨架

三行固定开头，正文用简体中文（代码、命令、专有名词除外）。`implemented` 必填四节；`Alternatives considered` 永远必填——而且要先写它最强的理由，再写为什么不用。

```markdown
# Agent Note: 决策看板走单文件离线，不搭本地服务

Status: implemented

## Problem
看板只是把 `.agents/notes/` 渲染出来，却要为此维护一个 Web 服务：端口、依赖、进程、部署……

## Decision
看板是单个 HTML 文件：模板与数据都可以内联，双击即可打开；需要热同步时，用浏览器 File System Access API 直读本地目录。

## Alternatives considered
- **起一个本地 Node 服务 + 前端框架** — 生态最顺手、开发体验最好；但把「看个笔记」变成需要维护的工程，违背轻量初衷。
- **只做静态导出，不提供热同步** — 实现最简单；但改完笔记要重新构建，打断「写—看」节奏。

## Consequences
- **收益**：零依赖、离线可看，能直接丢进 GitHub Pages 或聊天窗口分发。
- **代价与已知上限**：没有服务端能力，检索与同步都在浏览器内完成，模板需要自己保持精简。
```

写作时的几条硬规矩：

- **只写现在时事实**：`implemented` 记录已经发生的事，不写「计划」「将要」。
- **只记真实权衡**：没考虑过的选项不要编；文件名日期是首次提出日。
- **单篇 80–120 行以内**：笔记是给下一个改代码的人（和 AI）读的，不是论文；`check-note-anchors.ts` 会软报告活跃笔记体量。
- **代码里留锚点**：`// Note: 见 .agents/notes/implemented/architecture/2026-07-20-xxx.md`，`check-note-anchors.ts` 会检查锚点是否指向存在的笔记。
- **被取代就封存**：`archive-agent-note.ts` 只插一行 `Archived:`、写入 SHA-256 封印，此后只增不改。

---

## 决策看板

一条命令生成单文件看板，离线可用，也可以直接部署到 GitHub Pages：

```bash
# 本地直读模式：打开 board.html，授权读取本地 .agents/notes 后热同步
node .agents/skills/why-notes/scripts/build-board.ts --init board.html "项目决策看板"

# 单文件打包：把笔记数据内联进 HTML，方便分发与部署
node .agents/skills/why-notes/scripts/build-board.ts --bundle .agents/notes demo.html "项目决策看板"
```

<p align="center">
  <img src="assets/board-baseline.png" alt="决策看板 · 总览" width="100%" />
</p>

<table>
  <tr>
    <td width="50%"><img src="assets/board-note.png" alt="分栏阅读器与阅读进度" width="100%" /></td>
    <td width="50%"><img src="assets/board-search.png" alt="命令搜索" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/board-pitfalls.png" alt="避坑智库" width="100%" /></td>
    <td width="50%"><img src="assets/board-timeline.png" alt="横向演进时间线" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/board-collapsed.png" alt="收起后的图标侧栏" width="100%" /></td>
    <td width="50%"><img src="assets/board-dark.png" alt="深色主题" width="100%" /></td>
  </tr>
</table>

看板里能做什么：

| 交互 | 怎么用 |
|---|---|
| 命令搜索 | <kbd>⌘</kbd> <kbd>K</kbd> / <kbd>Ctrl</kbd> <kbd>K</kbd> / <kbd>/</kbd> 唤起，决策与备选方案一起搜，<kbd>↑</kbd> <kbd>↓</kbd> 选择，<kbd>↵</kbd> 打开，<kbd>Esc</kbd> 关闭 |
| 分栏阅读 | 点任意笔记，右侧展开阅读面板，顶部带阅读进度条；<kbd>[</kbd> <kbd>]</kbd> 翻上/下一条，<kbd>Esc</kbd> 关闭 |
| 收缩侧栏 | 点侧栏右上角按钮或 <kbd>Ctrl</kbd> <kbd>B</kbd>，收起成图标栏把空间让给内容，状态记在本地 |
| 本地热同步 | 授权读取本地 `.agents/notes` 目录，改完笔记切回浏览器自动刷新 |
| 双主题 | 默认跟随系统，右上角一键切换浅色 / 深色并记住选择；细窄滚动条、零外部字体、离线可用 |

> 想直接体验？打开 **[lb-li.github.io/why-notes](https://lb-li.github.io/why-notes/)**，里面内置了 5 篇示例笔记。

---

## 命令速查

所有脚本零第三方依赖，Node ≥ 22.18 可以直接 `node` 运行 `.ts`（更低版本把 `node` 换成 `npx tsx`）。路径以安装后的 `.agents/skills/why-notes/scripts/` 为例：

| 命令 | 做什么 | 不过时 |
|---|---|---|
| `init.ts [--ci] [--force]` | 建目录骨架、写 `AGENTS.md` 规则块、配 npm scripts；`--ci` 复制 GitHub 工作流 | 报错退出 |
| `verify-agent-note-tree.ts` | 目录、分类、文件名、笔记之间的相对链接 | 非零退出 |
| `verify-agent-note-format.ts` | 三行头块、Status 与目录一致、必备小节、备选方案必填 | 非零退出 |
| `verify-archived-agent-notes.ts` | 归档封印 SHA-256、只增不改（无 git 时降级只验哈希） | 非零退出 |
| `archive-agent-note.ts <note> [--superseded-by <新笔记>]` | 归档：只插 `Archived:` 一行、写封印、报告入站链接 | 报错退出 |
| `check-note-anchors.ts` | 软报告：`// Note:` 锚点 + 活跃笔记体量 | 只提醒，不进 CI |
| `build-board.ts --init / --bundle` | 生成决策看板 | 报错退出 |

`init.ts` 会在有 `package.json` 的项目里写好 `npm run verify-notes` 与 `npm run archive-agent-note`——提交前跑一下 `verify-notes` 就够了。

---

## 常见疑问

**和 ADR（架构决策记录）有什么不一样？**
ADR 大多只留下「已采纳 / 已拒绝」的结论；why-notes 把「动手前的提案」「被放弃方案最强的理由」「封存后只增不改」都做成了目录与脚本可校验的流程，AI 可以按目录直接检索，而不是靠人记。

**AI 每次都要读一堆笔记，会不会把上下文撑爆？**
不会。没有总索引，按模块名 / 关键词检索，只读最相关的 1–3 篇；`archived/` 默认不读；`check-note-anchors.ts` 会报告活跃笔记体量，单篇建议 ≤ 80–120 行。

**小项目、个人项目值得用吗？**
只跑一次 `init.ts` 就行。日常只在行为、架构、跨文件契约、流程工具链、测试策略、落盘 / 网络 / 配置格式变化时才写；纯样式、常规 CRUD、错别字直接改代码。

**会不会绑定某个 AI 工具？**
不会。它就是仓库里的 Markdown 目录，任何读得到仓库的 agent 都能用；看板是单个 HTML 文件，离线可开。

**老仓库接入要改很多吗？**
不用。在根目录执行 `init.ts` 即可，幂等、可重复执行；已存在的笔记目录不会被覆盖，已存在的 `AGENTS.md` 只做标记块增补（`<!-- why-notes:start -->` … `<!-- why-notes:end -->`）。

---

## 如果它帮到了你

- **点个 Star**，让更多被 AI 改乱代码库的人看到它：<a href="https://github.com/lb-li/why-notes/stargazers"><img src="https://img.shields.io/github/stars/lb-li/why-notes?style=social" alt="Star lb-li/why-notes" /></a>
- 把项目转给那位每天都在 review 十几个 AI PR 的同事
- 有想法、踩了坑，或者想加新的校验规则？欢迎提 Issue / PR

---

## 仓库里有什么

```text
skills/why-notes/          ← 唯一会被安装的内容
├─ SKILL.md                ← 给 AI 的主契约（什么时候写、写什么、怎么校验）
├─ references/             ← writing.md / archiving.md / verification.md
├─ templates/              ← proposed / implemented / rejected 模板 + CI 工作流
├─ scripts/                ← init、三条校验线、归档、锚点报告、看板生成
└─ assets/                 ← 看板模板与图标

assets/                    ← README 用的横幅、配图与图标
scripts/                   ← 仓库维护脚本（导入、导出、安装测试）
.github/workflows/         ← 本仓库自己的校验流水线
```

安装内容全部收在 `skills/why-notes/` 里，其余文件只服务于本仓库的维护与展示。仓库根 `package.json` 提供 `npm run verify-notes`、`npm run init-board`、`npm run bundle-board`、`npm run test-skill-install` 等维护脚本。

## 友情链接

- [LinuxDo](https://linux.do) — 真诚、友善、团结、专业，你的品质开源与技术社区

## 许可证

[MIT](LICENSE)
