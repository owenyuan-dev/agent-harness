import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'context-budget.mjs');

function writeSkill(dir, name, description = 'Demo skill description.') {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'SKILL.md'), `---\nname: ${name}\ndescription: "${description}"\nmetadata:\n  applicable_flavors: "all"\n---\n\n# ${name}\n`, 'utf-8');
}

test('reports project context metrics as JSON', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'context-budget-'));
  try {
    writeSkill(path.join(dir, '.agents', 'skills', 'demo-a'), 'demo-a', 'a'.repeat(42));
    fs.mkdirSync(path.join(dir, '.agents', 'agents'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agents', 'agents', 'reviewer.md'), '---\nname: reviewer\ndescription: "Reviews changes."\n---\n', 'utf-8');
    fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# Agents\n\nRules.\n', 'utf-8');
    fs.mkdirSync(path.join(dir, '.agents', 'changes', 'active-one'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agents', 'changes', 'active-one', 'proposal.md'), '# Proposal\n', 'utf-8');
    fs.mkdirSync(path.join(dir, '.agents', 'memory'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agents', 'memory', 'MEMORY.md'), '# Memory\n', 'utf-8');
    fs.mkdirSync(path.join(dir, '.agents', 'project'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'overview.md'), '# Overview\n', 'utf-8');
    fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({ profile: 'standard' }), 'utf-8');
    const mcpPath = path.join(dir, 'mcp.json');
    fs.writeFileSync(mcpPath, JSON.stringify({ version: 1, servers: { a: {}, b: {} } }), 'utf-8');

    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--json', `--mcp=${mcpPath}`], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.profile, 'standard');
    assert.equal(payload.metrics.skills, 1);
    assert.equal(payload.metrics.skillDescriptionChars, 42);
    assert.equal(payload.metrics.agents, 1);
    assert.equal(payload.metrics.activeChanges, 1);
    assert.equal(payload.metrics.globalMcpServers, 2);
    assert.deepEqual(payload.warnings, []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--strict fails when profile budget is exceeded', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'context-budget-strict-'));
  try {
    for (let i = 0; i < 15; i += 1) {
      writeSkill(path.join(dir, '.agents', 'skills', `skill-${i}`), `skill-${i}`);
    }
    fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({ profile: 'minimal' }), 'utf-8');
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--strict', '--json', '--mcp=/nonexistent'], { encoding: 'utf-8' });
    assert.equal(result.status, 1, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.ok(payload.warnings.some((item) => item.includes('skills 15 > 14')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('resolves active MCP servers from project mcpPacks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'context-budget-mcp-'));
  try {
    fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, '.agents', 'stack-profile.json'),
      JSON.stringify({ profile: 'standard', mcpPacks: ['ui'] }),
      'utf-8',
    );
    fs.writeFileSync(path.join(dir, '.mcp.json'), JSON.stringify({ mcpServers: { c: {} } }), 'utf-8');
    fs.mkdirSync(path.join(dir, '.codex'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, '.codex', 'config.toml'),
      'model = "x"\n\n[mcp_servers.c]\ncommand = "npx"\n',
      'utf-8',
    );
    const mcpPath = path.join(dir, 'mcp.json');
    fs.writeFileSync(
      mcpPath,
      JSON.stringify({
        defaultPacks: ['core'],
        packs: { core: ['a', 'b'], ui: ['c'], code: ['d'] },
        servers: { a: {}, b: {}, c: {}, d: {} },
      }),
      'utf-8',
    );
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--json', `--mcp=${mcpPath}`], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.metrics.globalMcpServers, 3);
    assert.equal(payload.metrics.mcpCatalogServers, 4);
    assert.deepEqual(payload.metrics.mcpPacks, ['core', 'ui']);
    assert.equal(payload.metrics.projectMcpServers, 1);
    assert.equal(payload.metrics.codexProjectMcpServers, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
