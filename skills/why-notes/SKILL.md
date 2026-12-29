---
name: why-notes
description: Use when a change is non-trivial by DSH standards (behavior, architecture, cross-file contracts, process/tooling, testing strategy, or on-disk/wire/config formats), when choosing between technical alternatives, superseding a decision, or writing a postmortem. Records the why and rejected options in .agents/notes/ with script-enforced gates; skips purely mechanical edits (CRUD, styling, patches, tagging, formatting).
---

# Why Notes

> 记下「为什么」的决策笔记：方法提炼自 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的工程实践——为什么这样改、放弃了什么、怎么证明改对了，都留在 `.agents/notes/`，给下一个改这段代码的人用。

## 1. 要不要写

**快速返回——以下纯机械或局部改动严禁立 Note，直接改代码：**

- 纯排版格式化、错别字、无歧义重命名
- 样式调整（不改行为）
- 依赖补丁（不改行为）、版本发布打标（RC/Release tag）
- 常规 CRUD、单模块内看 diff 即懂的显式逻辑修复（无跨文件影响）

**非平凡改动必须写。** 命中任一即非平凡：改了**行为**、**架构**、**跨文件契约**、**流程与工具链**、**测试策略**、**落盘 / 网络 / 配置格式**，或其他维护者日后可能重访的决定。判不准时从严。

写之前想清楚守住哪个方向：**往前看**（立新规：通信契约、状态流转、访问边界、不变量）、**往回看**（记妥协：为看不见的约束放弃主流解法）、**做减法**（收窄暴露面、废弃旧东西）。

写在散文里的规矩等于没有规矩——能机械检查的纪律都有脚本兜底。宿主项目的 `AGENTS.md` / `CLAUDE.md` 与用户直接指令高于本 Skill。

## 2. 路径即分类

每条 Note 的路径就是身份：`.agents/notes/{lifecycle}/{class}/yyyy-mm-dd-topic.md`。

- **Lifecycle**：`proposed` 动手前方案稿 · `implemented` 已落地、随代码同步 · `rejected` 审慎否决、仅防重犯时保留 · `archived` 冻结封存、永久只读
- **Class（封闭集，6 个）**：`feature` 新能力 · `bug-fix` 修缺陷 · `simplification` 只删不增 · `architecture` 源码结构 · `process` 工具与流程 · `testing` 测试策略

不建 `INDEX.md`：目录即状态，想看待评审看 `proposed/`，避坑看 `rejected/`，配合全文检索足够。判据与边界见 `references/writing.md`。

## 3. 格式骨架

正文用简体中文（代码、命令、专有名词除外）。前三行固定：

```markdown
# Agent Note: <标题>

Status: <状态>
```

状态必须与所在 lifecycle 一致（`rejected` 带一句话原因）；文件名日期是**首次提出日**。

- `proposed` 必填：`## Problem` → `## Proposal` → `## Alternatives considered`（`## Acceptance criteria`、`## Risks` 可选）
- `implemented` 必填：`## Problem` → `## Decision`（现在时） → `## Alternatives considered` → `## Consequences`
- `rejected`：冻结的 proposal 形态，结论在 `Status:` 行

`## Alternatives considered` 必填：只记录真实考虑过的对手方案，先写它最强的理由再否定，没权衡过的选项不要编。模板见 `templates/`。

## 4. 什么时候写、改、归档

- **动手前检索**：按模块名/关键词搜 `.agents/notes/` 活跃区（`proposed` + `implemented` + `rejected`）；`archived/` 默认不读。先看命中标题，只读最相关的 1–3 篇，命中太多就收窄关键词（细则见 `references/writing.md`）。
- **优先就地同步**：已有归属的改动直接更新那篇 Note 的事实（路径、符号、默认值），不另起新篇、不写变更流水账。决定或理由翻转 → 新开一篇并互链。
- **写新 Note 当场审计**：按模块名/关键词搜活跃笔记，每篇命中当场分类（无关 / 部分重叠互链 / 完全吸收后删或归档 / 过时提案 reject 或删）。
- **proposed → implemented**：同一次改动里移到 `implemented/<class>/`（文件名日期不动）、改 `Status`、`## Proposal` → 现在时 `## Decision`、`Acceptance criteria` / `Risks` 折进 `## Consequences` 或 `## Testing`。
- **被取代**：部分重叠两篇都留、互链；完全取代由新笔记吸收旧篇独特理由，能删则删，不能删用 `archive-agent-note.ts` 归档（只插 `Archived:` 一行 + SHA-256 封印 + 入站链接报告）。互链写在新笔记。
- **垃圾不进归档**：`proposed` 过时转 `Status: rejected — <原因>`；无防坑价值的被否记录直接删。

完整判定见 `references/writing.md`，归档与冻结契约见 `references/archiving.md`。

## 5. 校验与命令

在宿主项目根目录运行（Node ≥ 22.18 直接 `node` 跑 `.ts`；更低版本把 `node` 换成 `npx tsx`）：

```sh
node .agents/skills/why-notes/scripts/init.ts          # 首次接入：建目录、写 AGENTS.md、配 npm scripts；--ci 复制工作流
node .agents/skills/why-notes/scripts/verify-agent-note-tree.ts
node .agents/skills/why-notes/scripts/verify-agent-note-format.ts
node .agents/skills/why-notes/scripts/verify-archived-agent-notes.ts
node .agents/skills/why-notes/scripts/archive-agent-note.ts <note> [--superseded-by <新笔记>]
node .agents/skills/why-notes/scripts/check-note-anchors.ts   # 软报告：锚点 + 活跃笔记体量，不进 CI
node .agents/skills/why-notes/scripts/build-board.ts --init board.html "项目决策看板"
```

写完或改完任何笔记后必须跑校验：有 `npm run verify-notes` 用 npm script，没有就用上面的 `node` 命令——不得以「未配置校验入口」为由跳过。看板打包用 `--bundle <notes目录> <输出.html> "名字"`。脚本说明见 `references/verification.md`。

## References（按需加载）

- `references/writing.md` — 何时写/改/归档、6 类判定、格式与文风、检索纪律与篇幅建议
- `references/archiving.md` — 归档、取代与冻结契约
- `references/verification.md` — 校验脚本说明、语义自检与接入建议
