import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'mcp-packs.mjs');

function fixture(dir) {
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, '.agents', 'stack-profile.json'),
    JSON.stringify({ mcpPacks: ['core', 'ui'] }),
    'utf-8',
  );
  const mcpPath = path.join(dir, 'mcp.json');
  fs.writeFileSync(
    mcpPath,
    JSON.stringify({
      version: 1,
      defaultPacks: ['core'],
      packs: { core: ['docs'], ui: ['browser'], code: ['code'] },
      servers: {
        docs: { transport: 'stdio', command: 'npx', args: ['docs'] },
        browser: { transport: 'stdio', command: 'npx', args: ['browser'] },
        code: { transport: 'http', url: 'https://example.com/mcp' },
      },
    }),
    'utf-8',
  );
  return mcpPath;
}

test('writes only non-default pack servers to project .mcp.json and backs up changes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-packs-'));
  try {
    const mcpPath = fixture(dir);
    const dry = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`, '--dry-run', '--json'], { encoding: 'utf-8' });
    assert.equal(dry.status, 0, dry.stderr);
    assert.equal(fs.existsSync(path.join(dir, '.mcp.json')), false);
    assert.equal(fs.existsSync(path.join(dir, '.codex', 'config.toml')), false);
    const dryPayload = JSON.parse(dry.stdout);
    assert.deepEqual(dryPayload.servers, ['docs', 'browser']);
    assert.deepEqual(dryPayload.packs, ['core', 'ui']);
    assert.deepEqual(dryPayload.projectServers, ['browser']);
    assert.ok(dryPayload.codexOutput.endsWith('.codex/config.toml'));

    const real = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`, '--json'], { encoding: 'utf-8' });
    assert.equal(real.status, 0, real.stderr);
    const output = JSON.parse(fs.readFileSync(path.join(dir, '.mcp.json'), 'utf-8'));
    assert.deepEqual(Object.keys(output.mcpServers), ['browser']);
    assert.equal(output.mcpServers.docs, undefined);
    assert.equal(output.mcpServers.browser.args[0], 'browser');
    const codexConfig = fs.readFileSync(path.join(dir, '.codex', 'config.toml'), 'utf-8');
    assert.match(codexConfig, /# >>> agent-harness project MCP \(managed\) >>>/);
    assert.match(codexConfig, /\[mcp_servers\.browser\]/);
    assert.match(codexConfig, /command = "npx"/);
    assert.match(codexConfig, /args = \["browser"\]/);
    assert.doesNotMatch(codexConfig, /\[mcp_servers\.docs\]/);

    fs.writeFileSync(path.join(dir, '.mcp.json'), '{"mcpServers":{}}\n', 'utf-8');
    const update = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`], { encoding: 'utf-8' });
    assert.equal(update.status, 0, update.stderr);
    const backups = fs.readdirSync(path.join(dir, '.agents', '.mcp-backups'));
    assert.equal(backups.length, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('merges managed Codex MCP block with existing config and removes it when packs are disabled', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-packs-codex-'));
  try {
    const mcpPath = fixture(dir);
    const codexDir = path.join(dir, '.codex');
    fs.mkdirSync(codexDir, { recursive: true });
    fs.writeFileSync(path.join(codexDir, 'config.toml'), 'model = "custom-model"\n', 'utf-8');

    const first = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`, '--json'], { encoding: 'utf-8' });
    assert.equal(first.status, 0, first.stderr);
    const firstConfig = fs.readFileSync(path.join(codexDir, 'config.toml'), 'utf-8');
    assert.match(firstConfig, /model = "custom-model"/);
    assert.match(firstConfig, /\[mcp_servers\.browser\]/);

    const second = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`, '--json'], { encoding: 'utf-8' });
    assert.equal(second.status, 0, second.stderr);
    assert.ok(JSON.parse(second.stdout).actions.every((item) => item.action === 'unchanged'));

    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({}), 'utf-8');
    const removed = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`, '--json'], { encoding: 'utf-8' });
    assert.equal(removed.status, 0, removed.stderr);
    const finalConfig = fs.readFileSync(path.join(codexDir, 'config.toml'), 'utf-8');
    assert.match(finalConfig, /model = "custom-model"/);
    assert.doesNotMatch(finalConfig, /mcp_servers|agent-harness project MCP/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('renders Codex HTTP MCP servers and deletes a managed-only config when packs are disabled', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-packs-codex-http-'));
  try {
    const mcpPath = fixture(dir);
    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({ mcpPacks: ['ui', 'code'] }), 'utf-8');
    const created = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`], { encoding: 'utf-8' });
    assert.equal(created.status, 0, created.stderr);
    const config = fs.readFileSync(path.join(dir, '.codex', 'config.toml'), 'utf-8');
    assert.match(config, /\[mcp_servers\.code\]/);
    assert.match(config, /url = "https:\/\/example\.com\/mcp"/);

    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({}), 'utf-8');
    const removed = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`], { encoding: 'utf-8' });
    assert.equal(removed.status, 0, removed.stderr);
    assert.equal(fs.existsSync(path.join(dir, '.codex', 'config.toml')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('treats project mcpPacks as additions on top of defaultPacks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-packs-add-'));
  try {
    const mcpPath = fixture(dir);
    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({ mcpPacks: ['ui'] }), 'utf-8');
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`, '--json'], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.deepEqual(payload.packs, ['core', 'ui']);
    assert.deepEqual(payload.projectPacks, ['ui']);
    assert.deepEqual(payload.servers, ['docs', 'browser']);
    assert.deepEqual(payload.projectServers, ['browser']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('writes an empty project .mcp.json when only defaultPacks are active', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-packs-core-'));
  try {
    const mcpPath = fixture(dir);
    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({}), 'utf-8');
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`, '--json'], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.deepEqual(payload.packs, ['core']);
    assert.deepEqual(payload.servers, ['docs']);
    assert.deepEqual(payload.projectServers, []);
    const output = JSON.parse(fs.readFileSync(path.join(dir, '.mcp.json'), 'utf-8'));
    assert.deepEqual(output, { mcpServers: {} });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects unknown packs', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-packs-bad-'));
  try {
    const mcpPath = fixture(dir);
    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({ mcpPacks: ['missing'] }), 'utf-8');
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`], { encoding: 'utf-8' });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /未知 MCP pack: missing/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects malformed project mcpPacks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-packs-type-'));
  try {
    const mcpPath = fixture(dir);
    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({ mcpPacks: 'ui' }), 'utf-8');
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, `--mcp=${mcpPath}`], { encoding: 'utf-8' });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /stack-profile\.mcpPacks 必须是字符串数组/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
