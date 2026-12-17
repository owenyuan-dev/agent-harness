#!/usr/bin/env node
/**
 * demo.mjs — 30 秒体验：从模板生成一个最小可运行工程并跑通全套自检
 *
 * 零依赖，只用 Node 内置模块。生成结果可直接复制为真实项目起点。
 *
 * 用法：
 *   node examples/demo.mjs [目标目录] [preset] [--force]
 *   node examples/demo.mjs                          # 默认 /tmp/agent-harness-demo + fullstack-react-node
 *   node examples/demo.mjs ./my-app frontend-web    # 指定目录与 preset
 *   node examples/demo.mjs ./my-app fullstack-react-node --tools=claude,cursor,copilot --profile=full
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const TOOLS = args.find(a => a.startsWith('--tools='))?.slice('--tools='.length) || 'claude';
const PROFILE = args.find(a => a.startsWith('--profile='))?.slice('--profile='.length);
const positional = args.filter(a => !a.startsWith('--'));
const TARGET = resolve(positional[0] || join(tmpdir(), 'agent-harness-demo'));
const PRESET = positional[1] || 'fullstack-react-node';

function run(label, cmd, cmdArgs, cwd) {
  console.log(`\n▶ ${label}`);
  const r = spawnSync(cmd, cmdArgs, { cwd, stdio: 'inherit', shell: false });
  if (r.status !== 0) {
    console.error(`✗ ${label} 失败（exit ${r.status}）`);
    process.exit(r.status || 1);
  }
}

if (existsSync(TARGET)) {
  if (!FORCE) {
    console.error(`目标已存在：${TARGET}\n如需覆盖请加 --force`);
    process.exit(1);
  }
  rmSync(TARGET, { recursive: true, force: true });
}

console.log(`目标目录：${TARGET}`);
console.log(`使用 preset：${PRESET}`);
console.log(`工具入口：${TOOLS}${PROFILE ? `（profile=${PROFILE}）` : ''}`);

// 1. 最小目标工程骨架（生成后即为可复制起点）
mkdirSync(TARGET, { recursive: true });
writeFileSync(
  join(TARGET, 'package.json'),
  JSON.stringify({ name: 'agent-harness-demo', version: '0.1.0', private: true, type: 'module' }, null, 2) + '\n',
);
writeFileSync(
  join(TARGET, 'README.md'),
  '# AI Template Demo\n\n由 `agent-harness` 生成的最小工程。已包含动态渲染的 `AGENTS.md`、一级平铺 `.agents/skills/` 与 `.claude/settings.json` 硬门禁 Hooks。\n\n下一步：按实际项目改写 `.agents/project/`，删除 `.agents/.scaffold` 并运行 `npm run check`。\n',
);

// 2. 接入 harness（默认 standard 档 + Claude Hooks 自动接线 + 派生入口）
const initArgs = [join(ROOT, 'init-template.mjs'), TARGET, `--preset=${PRESET}`, `--tools=${TOOLS}`, '--yes', '--setup'];
if (PROFILE) initArgs.push(`--profile=${PROFILE}`);
run('初始化 harness', process.execPath, initArgs, ROOT);

// 3. 自检（一键体检：Node / AGENTS.md / Hooks / Adapter / 规则防漂移 / 契约）
run('一键体检（ai:doctor）', process.execPath, [join(TARGET, 'scripts', 'ai-hooks', 'doctor.mjs')], TARGET);

if (TOOLS.split(',').includes('claude') && !existsSync(join(TARGET, '.claude', 'settings.json'))) {
  console.error('✗ 缺少自动接线的 .claude/settings.json');
  process.exit(1);
}

console.log('\n=== 生成结果（顶层）===');
for (const e of readdirSync(TARGET).sort()) {
  if (!e.startsWith('.git') && e !== 'node_modules') console.log(`  ${e}`);
}
console.log(`\n✓ Demo 完成。目录 ${TARGET} 可直接复制为真实项目起点。`);
console.log('  30 秒检查清单：AGENTS.md 动态栈路径 / 一级 .agents/skills / .claude/settings.json 硬门禁 / 全套自检通过。');
