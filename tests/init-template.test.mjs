import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INIT_SCRIPT = path.join(ROOT, 'init-template.mjs');

function makeTmpDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `agent-harness-${prefix}-`));
}

function countFiles(dir) {
  let count = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) count += countFiles(p);
    else count++;
  }
  return count;
}

function runInit(target, args = []) {
  return spawnSync(process.execPath, [INIT_SCRIPT, target, ...args], {
    cwd: ROOT,
    encoding: 'utf-8',
  });
}

test('profiles: minimal < standard < full and AGENTS.md renders exact flavor skills without placeholders', () => {
  const dirs = {
    minimal: makeTmpDir('minimal'),
    standard: makeTmpDir('standard'),
    full: makeTmpDir('full'),
  };
  try {
    for (const profile of ['minimal', 'standard', 'full']) {
      const res = runInit(dirs[profile], ['--preset=fullstack-react-node', `--profile=${profile}`, '--yes']);
      assert.equal(res.status, 0, `${profile} init failed: ${res.stderr}\n${res.stdout}`);

      const agentsMd = fs.readFileSync(path.join(dirs[profile], 'AGENTS.md'), 'utf-8');
      assert.match(agentsMd, /\.agents\/stack-skills\.md/);
      assert.ok(agentsMd.split(/\r?\n/).length <= 50, `AGENTS.md must be <=50 lines, got ${agentsMd.split(/\r?\n/).length}`);
      const stackSkills = fs.readFileSync(path.join(dirs[profile], '.agents', 'stack-skills.md'), 'utf-8');
      assert.match(stackSkills, /\.agents\/skills\/react-nextjs-skill\/SKILL\.md/);
      assert.match(stackSkills, /\.agents\/skills\/nodejs-fastify-nestjs-skill\/SKILL\.md/);
      assert.match(stackSkills, /\.agents\/skills\/database-skill\/SKILL\.md/);
      assert.doesNotMatch(agentsMd, /<[A-Z_]+>/, 'AGENTS.md must not contain placeholder tokens');

      // verify minimal omits agents/ and templates/
      assert.equal(fs.existsSync(path.join(dirs[profile], '.agents', 'agents')), profile !== 'minimal');
      assert.equal(fs.existsSync(path.join(dirs[profile], '.agents', 'templates')), profile !== 'minimal');
      assert.equal(fs.existsSync(path.join(dirs[profile], '.agents', 'templates', 'e2e')), profile === 'full');
      for (const template of ['adr-template.md', 'glossary-template.md', 'verification-plan-template.md']) {
        assert.equal(
          fs.existsSync(path.join(dirs[profile], '.agents', 'templates', template)),
          profile === 'full',
          `${template} should only be installed in full profile`,
        );
      }
    }

    const counts = {
      minimal: countFiles(dirs.minimal),
      standard: countFiles(dirs.standard),
      full: countFiles(dirs.full),
    };
    assert.ok(counts.minimal < counts.standard, `expected minimal(${counts.minimal}) < standard(${counts.standard})`);
    assert.ok(counts.standard < counts.full, `expected standard(${counts.standard}) < full(${counts.full})`);
  } finally {
    for (const d of Object.values(dirs)) fs.rmSync(d, { recursive: true, force: true });
  }
});

test('--version and --list-enhancements expose discoverable CLI metadata', () => {
  const version = runInit('.', ['--version']);
  assert.equal(version.status, 0, version.stderr);
  assert.match(version.stdout.trim(), /^agent-harness v\d+\.\d+\.\d+/);

  const enhancements = runInit('.', ['--list-enhancements']);
  assert.equal(enhancements.status, 0, enhancements.stderr);
  for (const name of ['multi-project-config', 'i18n', 'theme', 'seo', 'ai-safety']) {
    assert.ok(enhancements.stdout.includes(name), `missing enhancement: ${name}`);
  }
});

test('enhancement packages share one enhancement-governance skill with only enabled references', () => {
  const dir = makeTmpDir('enhancement-merge');
  const plain = makeTmpDir('enhancement-plain');
  try {
    const res = runInit(dir, ['--preset=frontend-web', '--profile=standard', '--enhancement=i18n,theme', '--yes']);
    assert.equal(res.status, 0, `${res.stderr}\n${res.stdout}`);
    const skillDir = path.join(dir, '.agents', 'skills', 'enhancement-governance');
    assert.ok(fs.existsSync(path.join(skillDir, 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(skillDir, 'references', 'i18n.md')));
    assert.ok(fs.existsSync(path.join(skillDir, 'references', 'theme.md')));
    assert.equal(fs.existsSync(path.join(skillDir, 'references', 'seo.md')), false);
    assert.equal(fs.existsSync(path.join(skillDir, 'references', 'ai-safety.md')), false);
    for (const legacy of ['i18n-governance', 'theme-governance', 'seo-governance', 'ai-safety-governance']) {
      assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', legacy)), false, `${legacy} must not be installed`);
    }
    const stackSkills = fs.readFileSync(path.join(dir, '.agents', 'stack-skills.md'), 'utf-8');
    assert.match(stackSkills, /enhancement-governance/);
    assert.match(stackSkills, /references：i18n\.md、theme\.md/);

    const plainRes = runInit(plain, ['--preset=frontend-web', '--profile=standard', '--yes']);
    assert.equal(plainRes.status, 0, `${plainRes.stderr}\n${plainRes.stdout}`);
    assert.equal(fs.existsSync(path.join(plain, '.agents', 'skills', 'enhancement-governance')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(plain, { recursive: true, force: true });
  }
});

test('--hooks creates and losslessly merges .claude/settings.json without duplicating entries', () => {
  const dir = makeTmpDir('hooks');
  try {
    const claudeDir = path.join(dir, '.claude');
    fs.mkdirSync(claudeDir, { recursive: true });
    const settingsPath = path.join(claudeDir, 'settings.json');
    fs.writeFileSync(settingsPath, JSON.stringify({
      model: 'custom-model',
      permissions: { allow: ['Read'] },
      hooks: {
        PostToolUse: [
          { matcher: 'Bash', hooks: [{ type: 'command', command: 'echo custom-hook' }] },
        ],
      },
    }, null, 2));

    const r1 = runInit(dir, ['--preset=frontend-web', '--yes', '--hooks']);
    assert.equal(r1.status, 0, r1.stderr);

    const after1 = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    assert.equal(after1.model, 'custom-model');
    assert.deepEqual(after1.permissions, { allow: ['Read'] });
    assert.equal(after1.hooks.PreToolUse.length, 1);
    assert.equal(after1.hooks.UserPromptSubmit.length, 1);
    assert.equal(after1.hooks.PostToolUse.length, 2);
    assert.equal(after1.hooks.Stop.length, 1);

    // Re-running upgrade must be idempotent (no duplicate hook entries)
    const r2 = runInit(dir, ['--upgrade', '--yes', '--hooks']);
    assert.equal(r2.status, 0, r2.stderr);
    const after2 = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    assert.equal(after2.hooks.PreToolUse.length, 1);
    assert.equal(after2.hooks.UserPromptSubmit.length, 1);
    assert.equal(after2.hooks.PostToolUse.length, 2);
    assert.equal(after2.hooks.Stop.length, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('dev-orchestrate skill ships with full profile and stays out of minimal/standard', () => {
  const minimal = makeTmpDir('orchestrate-minimal');
  const standard = makeTmpDir('orchestrate-standard');
  const full = makeTmpDir('orchestrate-full');
  try {
    const minimalRes = runInit(minimal, ['--preset=frontend-web', '--profile=minimal', '--yes']);
    const standardRes = runInit(standard, ['--preset=frontend-web', '--profile=standard', '--yes']);
    const fullRes = runInit(full, ['--preset=frontend-web', '--profile=full', '--yes']);
    assert.equal(minimalRes.status, 0, minimalRes.stderr);
    assert.equal(standardRes.status, 0, standardRes.stderr);
    assert.equal(fullRes.status, 0, fullRes.stderr);

    assert.equal(fs.existsSync(path.join(minimal, '.agents', 'skills', 'dev-orchestrate')), false);
    assert.equal(fs.existsSync(path.join(standard, '.agents', 'skills', 'dev-orchestrate')), false);

    const skillDir = path.join(full, '.agents', 'skills', 'dev-orchestrate');
    assert.equal(fs.existsSync(path.join(skillDir, 'SKILL.md')), true);
    assert.equal(fs.existsSync(path.join(skillDir, 'references', 'subagent-protocol.md')), true);
    assert.equal(fs.existsSync(path.join(skillDir, 'references', 'orca-commands.md')), true);
    assert.equal(fs.existsSync(path.join(skillDir, 'references', 'cli-backends.md')), true);
    assert.equal(fs.existsSync(path.join(skillDir, 'references', 'templates.md')), true);
    assert.equal(fs.existsSync(path.join(standard, '.agents', 'project', 'agent-routing.md')), true);
    assert.equal(fs.existsSync(path.join(minimal, '.agents', 'project', 'agent-routing.md')), false);

    const skillMd = fs.readFileSync(path.join(skillDir, 'SKILL.md'), 'utf-8');
    assert.match(skillMd, /^name: dev-orchestrate$/m);
    assert.match(skillMd, /worker_done/);
  } finally {
    fs.rmSync(minimal, { recursive: true, force: true });
    fs.rmSync(standard, { recursive: true, force: true });
    fs.rmSync(full, { recursive: true, force: true });
  }
});

test('--no-hooks skips .claude/settings.json and --tools selectively generates adapters', () => {
  const dir = makeTmpDir('tools');
  try {
    const res = runInit(dir, ['--preset=frontend-web', '--tools=claude,codebuddy', '--no-hooks', '--setup', '--yes']);
    assert.equal(res.status, 0, res.stderr);

    assert.equal(fs.existsSync(path.join(dir, '.claude', 'settings.json')), false);
    assert.equal(fs.existsSync(path.join(dir, '.claude', 'skills', 'dev-development', 'SKILL.md')), true);
    assert.equal(fs.existsSync(path.join(dir, '.codebuddy', 'skills', 'dev-development', 'SKILL.md')), true);
    assert.equal(fs.existsSync(path.join(dir, '.codebuddy', 'rules', 'project_rules.md')), true);
    assert.equal(fs.existsSync(path.join(dir, '.trae')), false);
    assert.equal(fs.existsSync(path.join(dir, '.codex')), false);

    // Generated project self-checks must pass
    execFileSync(process.execPath, ['scripts/ai-hooks/sync-adapters.mjs'], { cwd: dir, stdio: 'pipe' });
    execFileSync(process.execPath, ['scripts/check-ai-rules.mjs'], { cwd: dir, stdio: 'pipe' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--plugin=jira and --upgrade preserve project facts, memory, changes, plugins and flag customized managed files', () => {
  const dir = makeTmpDir('upgrade');
  try {
    const r1 = runInit(dir, ['--preset=frontend-web', '--plugin=jira', '--yes', '--setup']);
    assert.equal(r1.status, 0, r1.stderr);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-jira', 'SKILL.md')), true);

    const overviewPath = path.join(dir, '.agents', 'project', 'overview.md');
    const memoryPath = path.join(dir, '.agents', 'memory', 'MEMORY.md');
    const customChangePath = path.join(dir, '.agents', 'changes', 'feat-demo', 'proposal.md');
    const managedSkillPath = path.join(dir, '.agents', 'skills', 'dev-bugfix', 'SKILL.md');

    fs.appendFileSync(overviewPath, '\nCUSTOM_PROJECT_FACT\n');
    fs.appendFileSync(memoryPath, '\nCUSTOM_MEMORY_FACT\n');
    fs.mkdirSync(path.dirname(customChangePath), { recursive: true });
    fs.writeFileSync(customChangePath, '# Custom Proposal\n');
    fs.appendFileSync(managedSkillPath, '\n<!-- user customization -->\n');

    const r2 = runInit(dir, ['--upgrade', '--yes']);
    assert.equal(r2.status, 0, r2.stderr);

    assert.match(fs.readFileSync(overviewPath, 'utf-8'), /CUSTOM_PROJECT_FACT/);
    assert.match(fs.readFileSync(memoryPath, 'utf-8'), /CUSTOM_MEMORY_FACT/);
    assert.equal(fs.existsSync(customChangePath), true);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-jira', 'SKILL.md')), true);
    assert.equal(fs.existsSync(managedSkillPath + '.template-new'), true, 'customized managed file should produce .template-new');

    const profile = JSON.parse(fs.readFileSync(path.join(dir, '.agents', 'stack-profile.json'), 'utf-8'));
    assert.deepEqual(profile.plugins, ['jira']);
    assert.deepEqual(profile.flavors, ['react-nextjs']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--prune-legacy removes obsolete v0.2 dirs/flat skills while preserving project facts and plugin workflows', () => {
  const dir = makeTmpDir('prune');
  try {
    fs.mkdirSync(path.join(dir, '.agents', 'rules'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.agents', 'hooks'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.agents', 'plans', 'active'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.agents', 'workflows'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.agents', 'skills', 'core', 'api-skill'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.agents', 'skills', 'dev-code-review'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.agents', 'project'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agents', 'workflows', 'development.md'), '# old');
    fs.writeFileSync(path.join(dir, '.agents', 'workflows', 'jira-ops.md'), '# plugin workflow');
    fs.writeFileSync(path.join(dir, '.agents', 'skills', 'old-flat-skill.md'), '# flat');
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'project-overview.md'), '# real project facts');

    const res = runInit(dir, ['--preset=frontend-web', '--upgrade', '--prune-legacy', '--yes']);
    assert.equal(res.status, 0, res.stderr);

    assert.equal(fs.existsSync(path.join(dir, '.agents', 'rules')), false);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'hooks')), false);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'plans')), false);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'core')), false);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-code-review')), false);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'old-flat-skill.md')), false);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'workflows', 'development.md')), false);

    // Must preserve plugin workflow and user's old project-overview.md
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'workflows', 'jira-ops.md')), true);
    assert.match(fs.readFileSync(path.join(dir, '.agents', 'project', 'project-overview.md'), 'utf-8'), /real project facts/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('non-Node root (pyproject.toml) renders direct node commands in AGENTS.md and supports vue-admin + python + java', () => {
  const dir = makeTmpDir('pyroot');
  try {
    fs.writeFileSync(path.join(dir, 'pyproject.toml'), '[project]\nname = "demo-py"\n');
    const res = runInit(dir, ['--flavor=vue-admin,backend-python,backend-java,database,fullstack', '--yes', '--setup']);
    assert.equal(res.status, 0, res.stderr);

    assert.equal(fs.existsSync(path.join(dir, 'package.json')), false, 'should not create fake package.json in Python root');
    const agentsMd = fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf-8');
    assert.ok(agentsMd.split(/\r?\n/).length <= 50, `non-Node AGENTS.md must be <=50 lines, got ${agentsMd.split(/\r?\n/).length}`);
    assert.match(agentsMd, /node scripts\/ai-hooks\/setup-adapters\.mjs/);
    assert.match(agentsMd, /\.agents\/stack-skills\.md/);
    const stackSkills = fs.readFileSync(path.join(dir, '.agents', 'stack-skills.md'), 'utf-8');
    assert.match(stackSkills, /\.agents\/skills\/vue-admin-skill\/SKILL\.md/);
    assert.match(stackSkills, /\.agents\/skills\/python-fastapi-skill\/SKILL\.md/);
    assert.match(stackSkills, /\.agents\/skills\/java-springboot-skill\/SKILL\.md/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--help prints usage and exits 0', () => {
  const res = spawnSync(process.execPath, [INIT_SCRIPT, '--help'], { cwd: ROOT, encoding: 'utf-8' });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /--tools=/);
  assert.match(res.stdout, /cursor, copilot/);
});

test('--tools=cursor,copilot generates entry adapters and mirrors skills without clobbering handwritten copilot-instructions.md', () => {
  const dir = makeTmpDir('cursor-copilot');
  try {
    const r1 = runInit(dir, ['--preset=frontend-web', '--tools=claude,cursor,copilot', '--yes', '--setup']);
    assert.equal(r1.status, 0, r1.stderr);

    const cursorEntry = path.join(dir, '.cursor', 'rules', 'ai-harness.mdc');
    const cursorFlavorRule = path.join(dir, '.cursor', 'rules', 'react-nextjs-patterns.mdc');
    const copilotEntry = path.join(dir, '.github', 'copilot-instructions.md');

    assert.equal(fs.existsSync(cursorEntry), true);
    assert.equal(fs.existsSync(cursorFlavorRule), true);
    assert.equal(fs.existsSync(copilotEntry), true);
    assert.match(fs.readFileSync(cursorEntry, 'utf-8'), /react-nextjs-skill\/SKILL\.md/);
    assert.match(fs.readFileSync(copilotEntry, 'utf-8'), /react-nextjs-skill\/SKILL\.md/);

    // sync-adapters verifies both cursor and copilot entries cleanly
    execFileSync(process.execPath, ['scripts/ai-hooks/sync-adapters.mjs'], { cwd: dir, stdio: 'pipe' });

    // Handwritten copilot-instructions.md without marker must NOT be overwritten
    fs.writeFileSync(copilotEntry, '# Custom Handwritten Copilot Instructions\n');
    execFileSync(process.execPath, ['scripts/ai-hooks/setup-adapters.mjs'], { cwd: dir, stdio: 'pipe' });
    assert.match(fs.readFileSync(copilotEntry, 'utf-8'), /Custom Handwritten Copilot Instructions/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('generated project ships an AI harness CI workflow and preserves a custom one on upgrade', () => {
  const dir = makeTmpDir('ci-workflow');
  try {
    const created = runInit(dir, ['--preset=frontend-web', '--yes']);
    assert.equal(created.status, 0, created.stderr);

    const workflowPath = path.join(dir, '.github', 'workflows', 'ai-harness.yml');
    assert.ok(fs.existsSync(workflowPath), 'missing generated CI workflow');
    const content = fs.readFileSync(workflowPath, 'utf-8');
    assert.match(content, /npm run ai:verify -- --all/);
    assert.match(content, /npm run check/);
    assert.match(content, /actions\/checkout@v7/);
    assert.match(content, /node-version: '22'/);

    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf-8'));
    assert.ok(pkg.scripts['ai:verify'], 'missing ai:verify script');

    fs.writeFileSync(workflowPath, 'name: Custom Workflow\n');
    const upgraded = runInit(dir, ['--upgrade', '--yes']);
    assert.equal(upgraded.status, 0, upgraded.stderr);
    assert.match(fs.readFileSync(workflowPath, 'utf-8'), /Custom Workflow/);
    assert.ok(fs.existsSync(`${workflowPath}.template-new`), 'expected template-new for custom workflow');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('strict CLI rejects unknown flags with exit 2', () => {
  const res = spawnSync(process.execPath, [INIT_SCRIPT, '--definitely-unknown'], {
    cwd: ROOT,
    encoding: 'utf-8',
  });
  assert.equal(res.status, 2);
  assert.match(res.stderr, /未知参数/);
});

test('--json emits a machine-readable init summary and list output', () => {
  const dir = makeTmpDir('json');
  try {
    const created = runInit(dir, ['--preset=frontend-web', '--yes', '--json']);
    assert.equal(created.status, 0, created.stderr);
    const report = JSON.parse(created.stdout);
    assert.equal(report.ok, true);
    assert.equal(report.target, dir);
    assert.equal(report.profile, 'standard');
    assert.equal(report.tools.includes('claude'), true);
    assert.ok(report.managedFiles > 0);

    const flavors = runInit('.', ['--list-flavors', '--json']);
    assert.equal(flavors.status, 0, flavors.stderr);
    assert.ok(Array.isArray(JSON.parse(flavors.stdout)));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--diff reports updates without writing managed files', () => {
  const dir = makeTmpDir('diff');
  try {
    const created = runInit(dir, ['--preset=frontend-web', '--yes']);
    assert.equal(created.status, 0, created.stderr);
    fs.appendFileSync(path.join(dir, 'AGENTS.md'), '\n<!-- local edit -->\n');

    const diff = runInit(dir, ['--diff', '--yes']);
    assert.equal(diff.status, 0, diff.stderr);
    assert.match(diff.stdout, /~ AGENTS\.md/);
    assert.match(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf-8'), /local edit/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('init fails safely when the target path is a file', () => {
  const dir = makeTmpDir('file-target');
  const target = path.join(dir, 'not-a-directory.txt');
  fs.writeFileSync(target, 'keep me\n');
  try {
    const res = runInit(target, ['--preset=frontend-web', '--yes']);
    assert.notEqual(res.status, 0);
    assert.equal(fs.readFileSync(target, 'utf-8'), 'keep me\n');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--list-tools exposes every adapter and --no-ci skips the generated workflow', () => {
  const tools = runInit('.', ['--list-tools', '--json']);
  assert.equal(tools.status, 0, tools.stderr);
  const rows = JSON.parse(tools.stdout);
  assert.ok(Array.isArray(rows) && rows.length >= 11);
  for (const name of ['claude', 'opencode', 'gemini', 'cline', 'windsurf', 'zed']) {
    assert.ok(rows.some(r => r.name === name), `missing tool: ${name}`);
  }

  const dir = makeTmpDir('no-ci');
  try {
    const created = runInit(dir, ['--preset=frontend-web', '--yes', '--no-ci']);
    assert.equal(created.status, 0, created.stderr);
    assert.equal(fs.existsSync(path.join(dir, '.github', 'workflows', 'ai-harness.yml')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('mother-repo-only generator scripts are never copied into generated projects', () => {
  const dir = makeTmpDir('no-gen-scripts');
  try {
    const created = runInit(dir, ['--preset=frontend-web', '--profile=full', '--yes']);
    assert.equal(created.status, 0, created.stderr);
    for (const script of [
      'install-global-skills.mjs',
      'check-skill-triggers.mjs',
      'gen-docs-search.mjs',
      'gen-extension-manifest.mjs',
      'gen-skill-catalog.mjs',
      'gen-tool-matrix.mjs',
    ]) {
      assert.equal(fs.existsSync(path.join(dir, 'scripts', script)), false, `${script} must not leak to target`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--tools=codex enables codex hooks by default and respects --no-hooks without writing .claude/settings.json', () => {
  const dirOn = makeTmpDir('codex-hooks-on');
  const dirOff = makeTmpDir('codex-hooks-off');
  try {
    const rOn = runInit(dirOn, ['--preset=frontend-web', '--tools=codex', '--yes', '--setup']);
    assert.equal(rOn.status, 0, rOn.stderr);
    assert.equal(fs.existsSync(path.join(dirOn, '.codex', 'hooks.json')), true);
    assert.equal(fs.existsSync(path.join(dirOn, '.claude', 'settings.json')), false);
    const profOn = JSON.parse(fs.readFileSync(path.join(dirOn, '.agents', 'stack-profile.json'), 'utf-8'));
    assert.equal(profOn.hooksEnabled, true);

    const rOff = runInit(dirOff, ['--preset=frontend-web', '--tools=codex', '--no-hooks', '--yes', '--setup']);
    assert.equal(rOff.status, 0, rOff.stderr);
    assert.equal(fs.existsSync(path.join(dirOff, '.codex', 'hooks.json')), false);
    const profOff = JSON.parse(fs.readFileSync(path.join(dirOff, '.agents', 'stack-profile.json'), 'utf-8'));
    assert.equal(profOff.hooksEnabled, false);
  } finally {
    fs.rmSync(dirOn, { recursive: true, force: true });
    fs.rmSync(dirOff, { recursive: true, force: true });
  }
});

test('--upgrade prunes unmodified obsolete managed files from manifest while preserving customized ones', async () => {
  const dir = makeTmpDir('manifest-prune');
  try {
    const r1 = runInit(dir, ['--preset=frontend-web', '--profile=standard', '--yes']);
    assert.equal(r1.status, 0, r1.stderr);

    // Inject two fake obsolete managed entries into old manifest: one unmodified, one modified locally
    const manifestPath = path.join(dir, '.agents', '.template-manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

    const staleCleanRel = '.agents/skills/obsolete-clean/SKILL.md';
    const staleDirtyRel = '.agents/skills/obsolete-dirty/SKILL.md';
    fs.mkdirSync(path.join(dir, '.agents', 'skills', 'obsolete-clean'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.agents', 'skills', 'obsolete-dirty'), { recursive: true });
    fs.writeFileSync(path.join(dir, staleCleanRel), '# old clean\n');
    fs.writeFileSync(path.join(dir, staleDirtyRel), '# user edited\n');

    const { createHash } = await import('node:crypto');
    const cleanHash = createHash('sha256').update('# old clean\n').digest('hex');
    manifest.files[staleCleanRel] = cleanHash;
    manifest.files[staleDirtyRel] = '0000000000000000000000000000000000000000000000000000000000000000';
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

    const r2 = runInit(dir, ['--upgrade', '--yes']);
    assert.equal(r2.status, 0, r2.stderr);

    assert.equal(fs.existsSync(path.join(dir, staleCleanRel)), false, 'unmodified obsolete file should be pruned');
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'obsolete-clean')), false, 'empty parent dir should be removed');
    assert.equal(fs.existsSync(path.join(dir, staleDirtyRel)), true, 'customized obsolete file must be preserved');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('--upgrade --diff reports removals safely, blocks symlink escape and non-canonical keys, and preserves --no-hooks', async () => {
  const dir = makeTmpDir('prune-safety');
  const outside = makeTmpDir('prune-outside');
  try {
    const r1 = runInit(dir, ['--preset=frontend-web', '--tools=codex', '--no-hooks', '--yes']);
    assert.equal(r1.status, 0, r1.stderr);
    assert.equal(fs.existsSync(path.join(dir, '.codex', 'hooks.json')), false);

    // Prepare outside file behind an intermediate symlink directory inside target
    const outsideSecret = path.join(outside, 'keep.txt');
    fs.writeFileSync(outsideSecret, 'outside\n');
    const symParent = path.join(dir, '.agents', 'skills', 'escaped-dir');
    fs.symlinkSync(outside, symParent, 'dir');

    const { createHash } = await import('node:crypto');
    const manifestPath = path.join(dir, '.agents', '.template-manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

    // 1. Legit obsolete file for --diff preview
    const legitObsolete = '.agents/skills/old-temp/SKILL.md';
    fs.mkdirSync(path.join(dir, '.agents', 'skills', 'old-temp'), { recursive: true });
    fs.writeFileSync(path.join(dir, legitObsolete), '# temp\n');
    manifest.files[legitObsolete] = createHash('sha256').update('# temp\n').digest('hex');

    // 2. Non-canonical key pointing at active managed AGENTS.md
    manifest.files['./AGENTS.md'] = createHash('sha256').update(fs.readFileSync(path.join(dir, 'AGENTS.md'))).digest('hex');

    // 3. Intermediate symlink escape target
    manifest.files['.agents/skills/escaped-dir/keep.txt'] = createHash('sha256').update('outside\n').digest('hex');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

    // --diff reports - removal without modifying disk
    const diffRes = runInit(dir, ['--upgrade', '--diff', '--yes']);
    assert.equal(diffRes.status, 0, diffRes.stderr);
    assert.match(diffRes.stdout, /- \.agents\/skills\/old-temp\/SKILL\.md/);
    assert.equal(fs.existsSync(path.join(dir, legitObsolete)), true, '--diff must not delete files');

    // Real upgrade prunes legit obsolete, protects AGENTS.md & outside file, and keeps hooksEnabled=false
    const upRes = runInit(dir, ['--upgrade', '--yes']);
    assert.equal(upRes.status, 0, upRes.stderr);
    assert.equal(fs.existsSync(path.join(dir, legitObsolete)), false);
    assert.equal(fs.existsSync(path.join(dir, 'AGENTS.md')), true, 'non-canonical key must not delete active AGENTS.md');
    assert.equal(fs.existsSync(outsideSecret), true, 'symlink escape must not delete outside files');
    assert.equal(fs.existsSync(path.join(dir, '.codex', 'hooks.json')), false, '--upgrade must preserve hooksEnabled=false');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  }
});
