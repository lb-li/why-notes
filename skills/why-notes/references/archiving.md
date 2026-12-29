# 按需阅读：归档、取代与冻结契约（archiving）

> 收尾、复盘或大版本跃迁时对照；日常改动只做就地同步与当场审计。

## 1. 执行频次

- **日常提交（90%）**：改了模块顺手更新持有该决定的 Note（80%）；新增 Note 时当场审计活跃笔记（10%）。
- **里程碑大扫除（10%）**：季度复盘、大版本发布或活跃笔记过多影响检索时，集中清理漏网。

## 2. 过时判定与保留红线

判断不看字数与年龄，只看「未来防撞护栏价值」。

**活跃区免检保留（严禁归档）**：所有权边界（如「UI 层严禁直连 DB」）、否定性保证（「绝不提供某能力」）、安全与合规底线、易复踩的被否决方案。

**归档标准**（仅 `implemented/`）：被新架构完全取代但仍有独立杠杆（否定性保证 / 所有权边界 / 重新引入条件），或一次性设计与窄细节（已闭环的 UI 边距、废弃平台的单点适配器、简单 bug 修补）。

**垃圾清理（不进归档）**：`proposed/` 绝不归档——前提消失或不再推进转 `Status: rejected — <原因>`；无价值的 `rejected/` 直接物理删除。

**校准示例**：该归档的——折叠侧边栏控制栏、某 CLI 参数适配器、文档生成管线（已闭环或机器已接管）；该保留的——事件溯源会话存储、跨产品所有权解析规则、并行 pre-push 门禁、写着重新引入条件的已下线能力。

## 3. 归档操作流

```bash
node .agents/skills/why-notes/scripts/archive-agent-note.ts \
  .agents/notes/implemented/<class>/<filename>.md \
  [--superseded-by .agents/notes/implemented/<class>/<新笔记>.md]
```

CLI 依次完成：

1. **写头部标记**：`Archived: YYYY-MM-DD` 紧邻 `Status: implemented` 插入（L3/L4 之间不留空行，封印校验器逐行核对）。
2. **物理移动**：`implemented/<class>/...` → `archived/<class>/...`（无 git 同样工作）。
3. **封印入 `archived/manifest.json`**：记录 SHA-256，之后任何篡改都会被 `verify-archived` 报警。
4. **入站死链报告**：扫描活跃笔记里指向该笔记的相对链接，列出需人工修复的清单。
5. **可选 `--superseded-by`**：校验新笔记存在，并在新笔记末尾补一条指向归档路径的相对链接；不改归档篇。

除 `Archived:` 一行外，禁止修改归档正文任何字符。若 `archived/` 已有笔记但缺 manifest，运行 `verify-archived-agent-notes.ts --write` 一次性补封印。

## 4. 永久冻结契约

进入 `archived/` 后：永久只读（严禁编辑、翻译、重排版、更新、移动或删除）；`verify-archived` 校验头部布局、manifest 哈希与 append-only（有 git 时与基线 ref 对比，env `AGENT_NOTE_ARCHIVE_BASE_REF`，默认 HEAD；无 git 降级为哈希自校验并提示）；`verify-agent-note-tree` 与 `verify-agent-note-format` 默认跳过 `archived/`；冲突或评审时以 `implemented/` 为准，`archived/` 仅作历史考据，取代关系以新笔记互链与入站改写为准。

命令从宿主项目根目录执行；Skill 安装在其他位置时替换 `.agents/skills/why-notes` 为实际路径。
