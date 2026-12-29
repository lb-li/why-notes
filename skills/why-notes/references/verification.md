# 按需阅读：校验脚本与语义自检（verification）

> 接入 CI 或写完笔记自检时对照。

## 1. 校验脚本（零新增依赖，Node ≥ 22.18 直接 `node` 运行；更低版本用 `npx tsx` 替代 `node`）

1. **`verify-agent-note-tree`** — lifecycle 封闭集 `proposed/implemented/rejected` + `archived`、class 封闭集 6 个、路径深度 `{lifecycle}/{class}/file.md`、文件名 `yyyy-mm-dd-topic.md`、禁止 `INDEX.md`、活跃笔记内部相对 Markdown 链接有效性。
2. **`verify-agent-note-format`** — 头块（第 1 行 `# Agent Note:` 半/全角冒号、第 2/4 行空行、第 3 行 `Status:` 与 lifecycle 一致且全篇唯一）；首节必须 `## Problem`/`## 问题`；`proposed` 必填 `Proposal` + `Alternatives considered`（`Acceptance criteria` / `Risks` 可选）；`implemented` 必填 `Decision` + `Alternatives considered` + `Consequences`，并禁用提案式标题（`## Proposal` / `## Plan` / `## Migration plan` / `## Acceptance criteria` 及中文别名）；`## Alternatives considered` 及其别名（`## 备选方案` 等）必写；CRLF/BOM 自动归一。
3. **`verify-archived`** — 每篇归档头部布局逐行校验（L3 `Status: implemented` / L4 `Archived: YYYY-MM-DD` 紧邻 / L5 空行）；`archived/manifest.json` 每文件有封印、每条目有文件、sha256 与磁盘一致；append-only（有 git 时与基线 ref 的 manifest 逐条对比，env `AGENT_NOTE_ARCHIVE_BASE_REF`，CI 必须指向变更前 commit；无 git 自动降级为哈希自校验）。`--write` 先证明既有封印未变，再为未封印文件追加封印。
4. **`check-note-anchors`**（软报告，退出码恒 0，不进 CI）— 扫描源码里的 `// Note:` / `# Note:` 锚点，报告悬空锚点、没有锚点指向的 implemented 笔记、缺路径的锚点行；并输出活跃笔记体量统计（活跃篇数、总行数、超长单篇 Top 列表，篇幅建议 ≤ 80–120 行）。

## 2. 接入建议

- 轻量（个人/无 git）：前两个脚本即可，归档封印在第一次归档后自然生效。
- 完整（团队）：`npm run verify-notes` 三线串进 CI，失败即红；`templates/verify-notes.yml` 可作模板，或 `init.ts --ci` 自动复制并改好路径。
- 安装本身不自动创建宿主 npm scripts；`init.ts` 会在有 `package.json` 时写入 `verify-notes` 与 `archive-agent-note`。

## 3. 写完笔记后的语义自检（脚本管结构，这张清单管意思）

只向用户报缺口和写得好的地方（≤5 行），缺口给具体修法：

- **Problem**：动机脱离方案也能独立成立；触发清楚（什么破了、什么要变、不做会怎样）。
- **Decision / Proposal**：具体到能行动；理由是被「vs」逼出来的。
- **Alternatives considered**：≥2 个真备选，不编没权衡过的选项；每个被否项先写最强论据再写为何否；否掉理由落到具体驱动条件。
- **Consequences**：代价和收益都写；简化注明已知上限与何时重访；没有基线不写相对量词。
- **Verification / Testing（implemented）**：落到可确认表面（哪条路径、什么量级、跑什么命令）。
- **动手前**：能自己查到的事实不要问用户。

汇报形态：

```markdown
**语义自检：<filename>**
✅ 稳定：动机独立成立 / 有 2 个真备选 / 后果代价收益兼备
⚠️ 缺口：
- Alternatives — 有"做了 vs 不做"稻草人，补一个与现行方案平行的真实选项
建议：修以上 1 处后落盘 / 可接受缺口，直接放行
```

用户接受缺口即放行；不接受就修再落盘。

## 4. 脚本路径

文中 `scripts/` 相对于 Skill 安装目录。运行时保持当前目录为宿主项目根目录，并用实际 Skill 路径调用脚本；`init.ts` 会自动探测安装位置。
