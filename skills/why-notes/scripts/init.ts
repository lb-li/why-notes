#!/usr/bin/env node
/**
 * One-command host setup for why-notes.
 * Run from the host repo root:
 *   node <skill-dir>/scripts/init.ts [--ci] [--force]
 * Creates the .agents/notes skeleton, writes the rules block into AGENTS.md
 * (or CLAUDE.md when that is the only one present), adds npm scripts when
 * package.json exists, and with --ci copies the verify-notes workflow.
 * Re-running is idempotent: the marked rules block is updated in place.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const skillDir = resolve(scriptDir, "..");
const hostRoot = process.cwd();
const args = process.argv.slice(2);
const withCi = args.includes("--ci");
const force = args.includes("--force") || args.includes("-f");

const toPosix = (p: string) => p.split(sep).join("/");
const relativeOrAbsolute = (abs: string) => {
  const rel = toPosix(relative(hostRoot, abs));
  return rel && !rel.startsWith("..") ? rel : toPosix(abs);
};
const skillRef = relativeOrAbsolute(skillDir);
const skillMdRef = relativeOrAbsolute(join(skillDir, "SKILL.md"));

const LIFECYCLES = ["proposed", "implemented", "rejected", "archived"];
const CLASSES = ["feature", "bug-fix", "simplification", "architecture", "process", "testing"];

// 1. Directory skeleton: 4 lifecycles x 6 classes
let createdDirs = 0;
for (const lifecycle of LIFECYCLES) {
  for (const cls of CLASSES) {
    const dir = join(hostRoot, ".agents", "notes", lifecycle, cls);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
      createdDirs++;
    }
  }
}

// 2. Rules block in AGENTS.md (fallback: CLAUDE.md, else create AGENTS.md)
const START = "<!-- why-notes:start -->";
const END = "<!-- why-notes:end -->";
const block = [
  START,
  "## 重要改动必须留笔记",
  "",
  `1. 非平凡改动（改了行为、架构、跨文件契约、流程与工具链、测试策略、落盘/网络/配置格式）前，遵循 ${skillMdRef} 写或更新笔记；机械性小改（样式、格式化、打标、不改行为的补丁）直接提交。`,
  "2. 写之前先检索 .agents/notes/ 里的同主题旧笔记：有归属就地更新；新想法先放 proposed/，落地随同代码改动转 implemented/；新方案彻底取代旧决策时，同批归档旧篇并标明被谁取代。",
  "3. 被放弃的方案先写它最强的理由，再解释为什么不用。",
  `4. 写完或改完笔记后跑校验（npm run verify-notes；未配置时用 ${skillMdRef} §5 的 node 命令），红了先修再交。`,
  END,
].join("\n");

const rulesTarget =
  !existsSync(join(hostRoot, "AGENTS.md")) && existsSync(join(hostRoot, "CLAUDE.md"))
    ? "CLAUDE.md"
    : "AGENTS.md";
const rulesPath = join(hostRoot, rulesTarget);
let rulesMsg = "";
if (existsSync(rulesPath)) {
  const existing = readFileSync(rulesPath, "utf8").replace(/\r\n?/g, "\n");
  const startIdx = existing.indexOf(START);
  const endIdx = existing.indexOf(END);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const updated = existing.slice(0, startIdx) + block + existing.slice(endIdx + END.length);
    writeFileSync(rulesPath, updated, "utf8");
    rulesMsg = `已更新 ${rulesTarget} 里的规则段`;
  } else {
    writeFileSync(rulesPath, `${existing.replace(/\s*$/, "")}\n\n${block}\n`, "utf8");
    rulesMsg = `已向 ${rulesTarget} 追加规则段`;
  }
} else {
  writeFileSync(rulesPath, `${block}\n`, "utf8");
  rulesMsg = `已创建 ${rulesTarget} 并写入规则段`;
}

// 3. npm scripts when package.json exists
const pkgPath = join(hostRoot, "package.json");
let scriptsMsg = "未找到 package.json，跳过 npm scripts";
if (existsSync(pkgPath)) {
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    pkg.scripts = pkg.scripts && typeof pkg.scripts === "object" ? pkg.scripts : {};
    const run = (name: string) => `node ${skillRef}/scripts/${name}.ts`;
    pkg.scripts["verify-notes"] = [
      run("verify-agent-note-tree"),
      run("verify-agent-note-format"),
      run("verify-archived-agent-notes"),
    ].join(" && ");
    pkg.scripts["archive-agent-note"] = run("archive-agent-note");
    writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
    scriptsMsg = "已写入 npm scripts: verify-notes, archive-agent-note";
  } catch {
    scriptsMsg = "package.json 不是合法 JSON，跳过 npm scripts";
  }
}

// 4. Optional CI workflow
let ciMsg = "未传 --ci，跳过工作流";
if (withCi) {
  const templatePath = join(skillDir, "templates", "verify-notes.yml");
  const workflowDir = join(hostRoot, ".github", "workflows");
  const workflowPath = join(workflowDir, "verify-notes.yml");
  if (!existsSync(templatePath)) {
    ciMsg = "缺少 templates/verify-notes.yml 模板，跳过工作流";
  } else if (existsSync(workflowPath) && !force) {
    ciMsg = ".github/workflows/verify-notes.yml 已存在，未覆盖（加 --force 可覆盖）";
  } else {
    mkdirSync(workflowDir, { recursive: true });
    const tpl = readFileSync(templatePath, "utf8").replaceAll(
      ".agents/skills/why-notes",
      skillRef,
    );
    writeFileSync(workflowPath, tpl, "utf8");
    ciMsg = `已写入 .github/workflows/verify-notes.yml（Skill 路径：${skillRef}）`;
    if (skillRef.startsWith("..") || skillRef.startsWith("/") || /^[A-Za-z]:\//.test(skillRef)) {
      ciMsg += "；注意 Skill 不在仓库内，CI 无法访问，请把 Skill 提交进仓库后重跑 init --ci --force";
    }
  }
}

console.log("why-notes init");
console.log(`  Skill 目录: ${skillDir}`);
console.log(`  笔记骨架: .agents/notes/{${LIFECYCLES.join(",")}} × {${CLASSES.join(",")}}（新建 ${createdDirs} 个目录）`);
console.log(`  规则段: ${rulesMsg}`);
console.log(`  npm scripts: ${scriptsMsg}`);
console.log(`  CI 工作流: ${ciMsg}`);
