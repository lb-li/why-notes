# 按需阅读：何时写、怎么写（writing）

> 写或改 Note 时对照。格式骨架见 `SKILL.md` §3。

## 1. 检索纪律与上下文护栏

动手重构或选型前，先查历史约束（四法）：

1. **入口注释（若有）**：代码入口若已有 `// Note: ... 见 .agents/notes/...`，顺着它读；不要为了检索去补锚点。
2. **分类树物理切片**：不扫全库，按意图直切目录（架构看 `implemented/architecture/`，避坑看 `rejected/`）。
3. **精准全局检索**：`rg --hidden --glob '!.agents/notes/archived/**' "<机制名或关键词>" .agents/notes/`。
4. **模块文档下钻**：子模块 README 涉及设计依据时，顺着相对 Markdown 链接直达对应 Note。

纪律：先 `rg -l` 看命中文件名与标题，只打开最相关的 1–3 篇；命中太多就收窄关键词；`archived/` 默认不读（仅考古时看）。问用户之前先自己查，只有真正的取舍才占用用户时间。

**篇幅建议**：单篇 Note 建议 ≤ 80–120 行，只写事实、理由、备选与代价，不写流水账；细节放代码与链接。

## 2. 场景判定矩阵

| 场景 | 操作 | 要点 |
|---|---|---|
| 代码重构、改名、移包、改默认参数 | 原地更新现有 Note 事实 | 直接改路径/类名/默认值，不追加变更流水账；理由变了才新建 |
| 写新 Note 之前 | 当场审计活跃笔记 | 按模块名/关键词搜 proposed + implemented + rejected，命中当场分类（无关 / 部分重叠互链 / 完全吸收后删或归档 / 过时提案 reject 或删） |
| 全新架构尝试或技术选型 | 新建 `proposed/` | 动手前写清动机、真实考虑过的备选与验收指标 |
| 完成开发准备合入 | 转 `implemented/` | 见 §4；与代码同批落盘（git 场景同一 commit/PR） |
| 方案被部分取代 | 两篇都留、互链 | 只更新仍成立的事实，禁止归档 |
| 评审中被否决 | `rejected/` 或删除 | 仅当能防重犯时保留并写原因，否则物理删除 |
| 新架构完全取代旧架构 | 先吸收，能删则删，否则归档 | 指针写在新笔记，不写进归档篇 |
| 版本打标、依赖小补丁、排版 | 免除 | 直接提交代码 |

## 3. 原地同步与分类

- **优先就地同步**：DeepSeek Harness 的演进里 Note 新增很少，原地事实修正占绝大多数。Note 是与代码共存亡的「现行法律」。
- **禁止把一篇 Note 改成另一个决定**：`## Decision` 不许改写成反面，禁止只靠 git 当旧理由的唯一副本。
- **时态**：`proposed` 可用将来时；`implemented` 一律现在时描述已落地事实。
- **6 类判据**：`feature` 用户/模型可见的新能力或产品选择；`bug-fix` 修缺陷或补 postmortem 缺口；`simplification` 只删不增、行为不变的收敛；`architecture` 发出去的源码怎么组织；`process` 围着代码转的工具链与流程；`testing` 测试策略与基建。`refactor` 不单列（行为变归对应类，不变归 `simplification`）。
- **语义要求**：备选只写真实考虑过的对手方案，先写最强论据再否；`simplification` 的 Consequences 写清代价上限与何时该重访；验证落到可确认表面（路径、量级、命令），无基线不写相对量词。

## 4. proposed → implemented 与取代

同一次改动里做完：① 移到 `implemented/<class>/`，文件名日期不动；② `Status: proposed` → `Status: implemented`；③ `## Proposal` → 现在时 `## Decision`；④ `Acceptance criteria` / `Risks` 折进 `## Consequences`（或现在时 `## Testing`）；⑤ 删计划段。门禁只拒提案标题（`## Proposal` / `## Plan` / `## Migration plan` / `## Acceptance criteria` 及中文别名），现在时靠纪律不靠词法扫描。

**部分重叠**：两篇都留、双方加相对链接，只更新仍成立的事实。**完全吸收**：审计旧篇独有的安全边界、否定性保证、失败场景、重新引入条件与验证缺口，写入新篇的 Decision / Alternatives / Consequences；旧篇能删则删，还有独立杠杆再用 `archive-agent-note.ts` 归档，入站链接改到新篇或归档路径。详见 `references/archiving.md`。

## 5. 格式细节

- 头块兼容全角冒号（`# Agent Note：标题`），新笔记建议半角；状态不含日期与括号；全篇只出现一个 `Status:` 行。
- 自由节（package 拓扑、wire 契约、schema 等）放在 `Decision` 与 `Alternatives` 之间；保留可检索的机制名与 `must` / `may` / `never` 时序强调。
- 跨 Note 引用用相对 Markdown 链接 `[topic](../../implemented/architecture/2026-…-….md)`，不要裸数字。
- 可选源码锚点：`// Note: ... 见 .agents/notes/...`；`check-note-anchors.ts` 做软报告，不是门禁。
- 中文节标题别名可过校验：`## 问题`、`## 决策`/`## 决定`、`## 备选方案`/`## 替代方案`/`## 其他做法`、`## 后果`/`## 影响`/`## 结果` 等；看板解析与校验脚本已对齐。

## 6. 文风与去泄露自检

- 只写代码说不清的：行为、失败、时序、所有权、后果与取舍；别复述代码或推导过程。
- 说人话，点名谁做了什么、在什么条件下、会怎样；一个事实只在一处讲透，其余链过去。
- 删去会话/PR 痕迹：`后续 PR`、`本 PR 新增`、`used to`、`不再`、`评审时否掉`、`(decision 7)` 等改为现在时的仓库视角；未做事项用 `TODO` 或 issue 引用。
- 删过头警示：别把必须/禁止的义务删成可选；别把 proposed 的假设写成已落地事实；别丢掉承重溯源（实测值、来源）。
- 简化机会：公开方法/事件/配置没有生产消费方、两处表示同一事实、为「以后可能要」做的通用性、手写已有依赖能覆盖的能力——用 `rg` 查生产调用点证实；小而确定的清理记 `TODO`，durable 取舍才写 Note（`proposed/simplification` 或 `implemented/simplification`）。
