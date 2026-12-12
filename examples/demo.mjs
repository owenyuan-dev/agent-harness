#!/usr/bin/env node
/**
 * demo.mjs — 30 秒体验：从模板生成一个最小可运行工程并跑通全套自检
 *
 * 零依赖，只用 Node 内置模块。生成结果可直接复制为真实项目起点。
 *
 * 用法：
 *   node examples/demo.mjs [目标目录] [preset] [--force]
 *   node examples/demo.mjs                          # 默认 /tmp/ai-template-demo + fullstack-react-node
 *   node examples/demo.mjs ./my-app frontend-web    # 指定目录与 preset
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
const positional = args.filter(a => !a.startsWith('--'));
const TARGET = resolve(positional[0] || join(tmpdir(), 'ai-template-demo'));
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

// 1. 最小目标工程骨架（生成后即为可复制起点）
mkdirSync(TARGET, { recursive: true });
writeFileSync(
  join(TARGET, 'package.json'),
  JSON.stringify({ name: 'ai-template-demo', version: '0.1.0', private: true, type: 'module' }, null, 2) + '\n',
);
writeFileSync(
  join(TARGET, 'README.md'),
  '# AI Template Demo\n\n由 `ai-template` 生成的最小工程。已包含动态渲染的 `AGENTS.md`、一级平铺 `.agents/skills/` 与 `.claude/settings.json` 硬门禁 Hooks。\n\n下一步：按实际项目改写 `.agents/project/`，删除 `.agents/.scaffold` 并运行 `npm run check`。\n',
);

// 2. 接入 harness（默认 standard 档 + Claude Hooks 自动接线 + 派生入口）
run('初始化 harness', process.execPath, [join(ROOT, 'init-template.mjs'), TARGET, `--preset=${PRESET}`, '--yes', '--setup'], ROOT);

// 3. 自检（验证生成结果一致 / 规则防漂移 / 契约门禁 opt-in）
run('Adapter 一致性', process.execPath, [join(TARGET, 'scripts', 'ai-hooks', 'sync-adapters.mjs')], TARGET);
run('规则防漂移巡检', process.execPath, [join(TARGET, 'scripts', 'check-ai-rules.mjs')], TARGET);
run('契约同步门禁（未启用软跳过）', process.execPath, [join(TARGET, 'scripts', 'contract-sync.mjs'), '--check'], TARGET);

if (!existsSync(join(TARGET, '.claude', 'settings.json'))) {
  console.error('✗ 缺少自动接线的 .claude/settings.json');
  process.exit(1);
}

console.log('\n=== 生成结果（顶层）===');
for (const e of readdirSync(TARGET).sort()) {
  if (!e.startsWith('.git') && e !== 'node_modules') console.log(`  ${e}`);
}
console.log(`\n✓ Demo 完成。目录 ${TARGET} 可直接复制为真实项目起点。`);
console.log('  30 秒检查清单：AGENTS.md 动态栈路径 / 一级 .agents/skills / .claude/settings.json 硬门禁 / 全套自检通过。');
