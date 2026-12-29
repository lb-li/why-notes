import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'notes-skill-install-')));
const env = { ...process.env, DISABLE_TELEMETRY: '1' };
delete env.AGENT_NOTE_ROOT;
delete env.AGENT_NOTE_ARCHIVE_BASE_REF;

function run(cwd, args, success = true) {
  const win = process.platform === 'win32';
  const result = spawnSync(win ? 'npx.cmd' : 'npx', ['--yes', ...args], { cwd, env, encoding: 'utf8', shell: win });
  if (result.error) throw result.error;
  assert.equal(result.status === 0, success, `${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

function runNode(cwd, args, success = true) {
  const result = spawnSync('node', args, { cwd, env, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status === 0, success, `node ${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

try {
  for (const mode of ['symlink', 'copy']) {
    const host = join(scratch, mode);
    mkdirSync(host);
    // Deliberately omit --skill: discover the single skill from the repository root.
    const output = run(host, ['skills@1.7.1', 'add', repo, '--agent', 'codex', 'claude-code', '-y',
      ...(mode === 'copy' ? ['--copy'] : [])]);
    assert.match(output, /why-notes/);

    const canonical = join(host, '.agents/skills/why-notes');
    const claude = join(host, '.claude/skills/why-notes');
    for (const installed of [canonical, claude]) {
      assert.deepEqual(readdirSync(installed).sort(), ['SKILL.md', 'assets', 'package.json', 'references', 'scripts', 'templates']);
      assert.deepEqual(readdirSync(join(installed, 'assets')).sort(), ['agent-notes-board.html', 'why-notes.svg']);
      assert.deepEqual(readdirSync(join(installed, 'references')).sort(), ['archiving.md', 'verification.md', 'writing.md']);
      assert.ok(existsSync(join(installed, 'templates/verify-notes.yml')));
      assert.equal(readFileSync(join(installed, 'SKILL.md'), 'utf8'),
        readFileSync(join(repo, 'skills/why-notes/SKILL.md'), 'utf8'));
    }

    const script = (name) => join(canonical, 'scripts', `${name}.ts`);

    // init: skeleton + AGENTS.md marker block + package.json scripts, idempotent, --ci workflow
    writeFileSync(join(host, 'package.json'), JSON.stringify({ name: 'host', version: '1.0.0' }, null, 2));
    runNode(host, [script('init')]);
    assert.ok(existsSync(join(host, '.agents/notes/implemented/architecture')));
    assert.ok(existsSync(join(host, '.agents/notes/archived/testing')));
    const agentsPath = join(host, 'AGENTS.md');
    const agentsFirst = readFileSync(agentsPath, 'utf8');
    assert.ok(agentsFirst.includes('<!-- why-notes:start -->'));
    assert.ok(agentsFirst.includes('verify-notes'));
    const pkg = JSON.parse(readFileSync(join(host, 'package.json'), 'utf8'));
    assert.match(pkg.scripts['verify-notes'], /^node \.agents\/skills\/why-notes\/scripts\/verify-agent-note-tree\.ts && /);
    assert.match(pkg.scripts['archive-agent-note'], /^node \.agents\/skills\/why-notes\/scripts\/archive-agent-note\.ts$/);
    runNode(host, [script('init')]);
    assert.equal(readFileSync(agentsPath, 'utf8'), agentsFirst);
    runNode(host, [script('init'), '--ci']);
    assert.match(readFileSync(join(host, '.github/workflows/verify-notes.yml'), 'utf8'),
      /node \.agents\/skills\/why-notes\/scripts\/verify-agent-note-tree\.ts/);

    const noteDir = join(host, '.agents/notes/implemented/process');
    mkdirSync(noteDir, { recursive: true });
    const note = join(noteDir, '2026-10-07-install-check.md');
    writeFileSync(note, '# Agent Note: Install check\n\nStatus: implemented\n\n## Problem\nValidate installed paths.\n\n## Decision\nRun from the host project.\n\n## Alternatives considered\nRunning from the skill directory targets the wrong notes.\n\n## Consequences\nHost notes are checked.\n');
    for (const name of ['verify-agent-note-tree', 'verify-agent-note-format', 'verify-archived-agent-notes']) {
      runNode(host, [script(name)]);
    }
    // A broken host note must fail even though the installed skill has no notes.
    writeFileSync(note, readFileSync(note, 'utf8').replace('Status: implemented', 'Status: proposed'));
    runNode(host, [join(claude, 'scripts/verify-agent-note-format.ts')], false);
    writeFileSync(note, readFileSync(note, 'utf8').replace('Status: proposed', 'Status: implemented'));
    runNode(host, [script('build-board'), '--init', 'board.html', 'Install check']);
    assert.match(readFileSync(join(host, 'board.html'), 'utf8'), /Install check/);
    runNode(host, [script('build-board'), '--bundle', '.agents/notes', 'demo.html', 'Install check']);
    assert.match(readFileSync(join(host, 'demo.html'), 'utf8'), /Host notes are checked/);
    runNode(host, [script('archive-agent-note'), note]);
    runNode(host, [script('verify-archived-agent-notes')]);
    assert.ok(existsSync(join(host, '.agents/notes/archived/process/2026-10-07-install-check.md')));
    const anchors = runNode(host, [script('check-note-anchors')]);
    assert.match(anchors, /\[active notes volume\]/);
    console.log(`ok: ${mode} installation, Codex/Claude paths, host validation, init, boards, archive`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
