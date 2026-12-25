import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { TOML_MANAGED_MARKER, renderCodexAgentToml } from '../shared/scripts/ai-hooks/lib/adapter-registry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INIT_SCRIPT = path.join(ROOT, 'init-template.mjs');

test('cursor and copilot receive skills, subagents, and pass drift checks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-adapters-'));
  try {
    const init = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=cursor,copilot', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(init.status, 0, `init failed: ${init.stderr}\n${init.stdout}`);

    for (const base of ['.cursor', '.github']) {
      assert.ok(fs.existsSync(path.join(dir, base, 'skills', 'dev-development', 'SKILL.md')), `missing ${base} skill`);
      assert.ok(fs.existsSync(path.join(dir, base, 'agents', 'planner.md')), `missing ${base} agent`);
    }
    assert.ok(fs.existsSync(path.join(dir, '.cursor', 'rules', 'ai-harness.mdc')));
    assert.ok(fs.existsSync(path.join(dir, '.github', 'copilot-instructions.md')));

    const syncScript = path.join(dir, 'scripts', 'ai-hooks', 'sync-adapters.mjs');
    const clean = spawnSync(process.execPath, [syncScript, '--require-cursor', '--require-copilot'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(clean.status, 0, `sync failed: ${clean.stderr}\n${clean.stdout}`);

    fs.appendFileSync(path.join(dir, '.cursor', 'skills', 'dev-development', 'SKILL.md'), '\nDRIFT\n');
    const drifted = spawnSync(process.execPath, [syncScript, '--require-cursor', '--require-copilot'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(drifted.status, 1, 'drift should fail the check');
    assert.match(drifted.stdout, /漂移/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('opencode, gemini, and cline receive skills; opencode receives subagents', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-adapters-new-'));
  try {
    const init = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=opencode,gemini,cline', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(init.status, 0, `init failed: ${init.stderr}\n${init.stdout}`);

    for (const base of ['.opencode', '.gemini', '.cline']) {
      assert.ok(fs.existsSync(path.join(dir, base, 'skills', 'dev-development', 'SKILL.md')), `missing ${base} skills`);
    }
    assert.ok(fs.existsSync(path.join(dir, '.opencode', 'agents', 'planner.md')), 'missing opencode agents');
    assert.equal(fs.existsSync(path.join(dir, '.gemini', 'agents')), false);
    assert.equal(fs.existsSync(path.join(dir, '.cline', 'agents')), false);

    const syncScript = path.join(dir, 'scripts', 'ai-hooks', 'sync-adapters.mjs');
    const checked = spawnSync(
      process.execPath,
      [syncScript, '--require-opencode', '--require-gemini', '--require-cline'],
      { cwd: dir, encoding: 'utf-8' },
    );
    assert.equal(checked.status, 0, `sync failed: ${checked.stderr}\n${checked.stdout}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('windsurf mirrors skills and zed uses the native .agents layout', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-adapters-q2-'));
  try {
    const init = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=windsurf,zed', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(init.status, 0, `init failed: ${init.stderr}\n${init.stdout}`);

    assert.ok(fs.existsSync(path.join(dir, '.windsurf', 'skills', 'dev-development', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-development', 'SKILL.md')));
    assert.equal(fs.existsSync(path.join(dir, '.zed')), false);

    const syncScript = path.join(dir, 'scripts', 'ai-hooks', 'sync-adapters.mjs');
    const checked = spawnSync(process.execPath, [syncScript, '--require-windsurf'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(checked.status, 0, `sync failed: ${checked.stderr}\n${checked.stdout}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('codex compiles .codex/agents/*.toml safely while dsh and antigravity stay native', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-codex-dsh-agy-'));
  try {
    const init = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=codex,dsh,antigravity', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(init.status, 0, `init failed: ${init.stderr}\n${init.stdout}`);

    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-orchestrate', 'references', 'subagent-protocol.md')));
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-orchestrate', 'references', 'cli-backends.md')));
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'project', 'agent-routing.md')));
    assert.equal(fs.existsSync(path.join(dir, '.dsh')), false);
    assert.equal(fs.existsSync(path.join(dir, '.antigravity')), false);

    const reviewerTomlPath = path.join(dir, '.codex', 'agents', 'diff-reviewer.toml');
    const testWriterTomlPath = path.join(dir, '.codex', 'agents', 'test-writer.toml');
    assert.ok(fs.existsSync(reviewerTomlPath), 'missing diff-reviewer.toml');
    assert.ok(fs.existsSync(testWriterTomlPath), 'missing test-writer.toml');

    const reviewerToml = fs.readFileSync(reviewerTomlPath, 'utf-8');
    const testWriterToml = fs.readFileSync(testWriterTomlPath, 'utf-8');
    assert.ok(reviewerToml.startsWith(TOML_MANAGED_MARKER));
    assert.match(reviewerToml, /^name = "diff-reviewer"$/m);
    assert.match(reviewerToml, /^sandbox_mode = "read-only"$/m);
    assert.match(testWriterToml, /^sandbox_mode = "workspace-write"$/m);
    assert.equal(reviewerToml.includes('harness-agent:'), false, 'internal marker should be stripped from instructions');

    // Hand-written custom TOML and hand-written override must be preserved across re-runs
    const customTomlPath = path.join(dir, '.codex', 'agents', 'custom-local.toml');
    const plannerTomlPath = path.join(dir, '.codex', 'agents', 'planner.toml');
    fs.writeFileSync(customTomlPath, 'name = "custom-local"\ndescription = "user custom"\ndeveloper_instructions = "keep"\n');
    fs.writeFileSync(plannerTomlPath, 'name = "planner"\ndescription = "manual override"\ndeveloper_instructions = "manual"\n');

    const setupScript = path.join(dir, 'scripts', 'ai-hooks', 'setup-adapters.mjs');
    const rerun = spawnSync(process.execPath, [setupScript], { cwd: dir, encoding: 'utf-8' });
    assert.equal(rerun.status, 0, `setup rerun failed: ${rerun.stderr}\n${rerun.stdout}`);
    assert.ok(fs.existsSync(customTomlPath), 'hand-written custom TOML must not be pruned');
    assert.match(fs.readFileSync(plannerTomlPath, 'utf-8'), /manual override/);

    const syncScript = path.join(dir, 'scripts', 'ai-hooks', 'sync-adapters.mjs');
    const clean = spawnSync(process.execPath, [syncScript, '--require-codex'], { cwd: dir, encoding: 'utf-8' });
    assert.equal(clean.status, 0, `sync failed: ${clean.stderr}\n${clean.stdout}`);

    // Drifting a managed TOML must be caught by sync-adapters
    fs.appendFileSync(reviewerTomlPath, '\n# DRIFT\n');
    const drifted = spawnSync(process.execPath, [syncScript, '--require-codex'], { cwd: dir, encoding: 'utf-8' });
    assert.equal(drifted.status, 1, 'drifted codex toml should fail check');
    assert.match(drifted.stdout, /漂移/);

    // User-owned agent-routing.md survives --upgrade untouched
    const routingPath = path.join(dir, '.agents', 'project', 'agent-routing.md');
    fs.appendFileSync(routingPath, '\nCUSTOM_ROUTING_LINE\n');
    const upgraded = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--upgrade', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(upgraded.status, 0, `upgrade failed: ${upgraded.stderr}\n${upgraded.stdout}`);
    assert.match(fs.readFileSync(routingPath, 'utf-8'), /CUSTOM_ROUTING_LINE/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('renderCodexAgentToml escapes special characters and defaults to read-only sandbox', () => {
  const md = [
    '---',
    'name: edge-agent',
    'description: Handles "quotes" and C:\\paths safely',
    '---',
    '',
    'Line with backslash \\ and triple """ quotes and trailing "',
  ].join('\r\n');

  const toml = renderCodexAgentToml(md, 'fallback');
  assert.ok(toml.startsWith(TOML_MANAGED_MARKER));
  assert.match(toml, /^name = "edge-agent"$/m);
  assert.match(toml, /^description = "Handles \\"quotes\\" and C:\\\\paths safely"$/m);
  assert.match(toml, /^sandbox_mode = "read-only"$/m);
  assert.ok(toml.includes('\\\\ and triple \\"\\"\\" quotes and trailing \\"'));
  assert.equal(toml.includes('\r'), false);
});

test('project skill overrides (.agents/overrides/<skill>.md) compose cleanly into mirrors without upgrade conflicts', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-overrides-'));
  try {
    const init = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=claude,cursor', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(init.status, 0, init.stderr);

    const overridesDir = path.join(dir, '.agents', 'overrides');
    fs.mkdirSync(overridesDir, { recursive: true });
    fs.writeFileSync(
      path.join(overridesDir, 'dev-development.md'),
      '- All billing mutations must emit an audit event.\n',
    );

    const setupScript = path.join(dir, 'scripts', 'ai-hooks', 'setup-adapters.mjs');
    const syncScript = path.join(dir, 'scripts', 'ai-hooks', 'sync-adapters.mjs');

    const setupRes = spawnSync(process.execPath, [setupScript], { cwd: dir, encoding: 'utf-8' });
    assert.equal(setupRes.status, 0, setupRes.stderr);

    for (const toolBase of ['.claude', '.cursor']) {
      const mirrored = fs.readFileSync(path.join(dir, toolBase, 'skills', 'dev-development', 'SKILL.md'), 'utf-8');
      assert.match(mirrored, /PROJECT OVERRIDE: \.agents\/overrides\/dev-development\.md/);
      assert.match(mirrored, /All billing mutations must emit an audit event/);
    }

    const syncRes = spawnSync(process.execPath, [syncScript, '--require-claude', '--require-cursor'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(syncRes.status, 0, `${syncRes.stdout}\n${syncRes.stderr}`);

    // Upgrading leaves base skill clean (no .template-new) and preserves overrides
    const upgraded = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--upgrade', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(upgraded.status, 0, upgraded.stderr);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-development', 'SKILL.md.template-new')), false);
    assert.match(
      fs.readFileSync(path.join(dir, '.claude', 'skills', 'dev-development', 'SKILL.md'), 'utf-8'),
      /All billing mutations must emit an audit event/,
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
