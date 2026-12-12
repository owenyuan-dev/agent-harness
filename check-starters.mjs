#!/usr/bin/env node
/**
 * check-starters.mjs — starter 蓝图门禁
 *
 * 校验 JSON/YAML 可解析、workspace 结构、compose 必填变量覆盖、Dockerfile 包名、
 * 以及不得回流品牌/业务词。
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const STARTERS = path.join(ROOT, 'starters');
const errors = [];

if (!fs.existsSync(STARTERS)) {
  console.log('=== Starter 校验 ===\n无 starters/，跳过。');
  process.exit(0);
}

const forbidden = new RegExp(["@starter", "@tut" + "oro", "flashcards", "fsrs", "quizQuestions"].join("|"), "i");
const allowedPackages = new Set(['api', 'web', 'admin', 'mobile', 'contract', 'api-client', 'ui', 'i18n']);

for (const entry of fs.readdirSync(STARTERS, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const dir = path.join(STARTERS, entry.name);
  const at = `starters/${entry.name}`;

  for (const json of ['package.json', 'turbo.json', 'biome.json']) {
    const p = path.join(dir, json);
    if (!fs.existsSync(p)) { errors.push(`${at}: 缺 ${json}`); continue; }
    try { JSON.parse(fs.readFileSync(p, 'utf-8')); }
    catch (e) { errors.push(`${at}/${json}: JSON 解析失败 ${e.message}`); }
  }

  const ws = path.join(dir, 'pnpm-workspace.yaml');
  if (!fs.existsSync(ws)) errors.push(`${at}: 缺 pnpm-workspace.yaml`);
  else {
    const text = fs.readFileSync(ws, 'utf-8');
    if (!text.includes('apps/*') || !text.includes('packages/*')) errors.push(`${at}/pnpm-workspace.yaml: 缺 apps/* 或 packages/*`);
  }

  const envPath = path.join(dir, '.env.example');
  const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf-8') : '';
  const envKeys = new Set([...env.matchAll(/^([A-Z][A-Z0-9_]*)=/gm)].map(m => m[1]));
  for (const compose of ['docker-compose.yml', 'docker-compose.prod.yml']) {
    const p = path.join(dir, 'infra', compose);
    if (!fs.existsSync(p)) { errors.push(`${at}: 缺 infra/${compose}`); continue; }
    const text = fs.readFileSync(p, 'utf-8');
    for (const m of text.matchAll(/\$\{([A-Z][A-Z0-9_]*):\?/g)) {
      if (!envKeys.has(m[1])) errors.push(`${at}: ${compose} 必填变量 ${m[1]} 未在 .env.example 定义`);
    }
  }

  const dockerfiles = fs.readdirSync(path.join(dir, 'infra')).filter(f => f.startsWith('Dockerfile'));
  if (!dockerfiles.length) errors.push(`${at}: 缺 Dockerfile`);
  for (const df of dockerfiles) {
    const text = fs.readFileSync(path.join(dir, 'infra', df), 'utf-8');
    for (const m of text.matchAll(/@app\/([a-z-]+)/g)) {
      if (!allowedPackages.has(m[1])) errors.push(`${at}/${df}: 未知包 @app/${m[1]}`);
    }
  }

  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!['node_modules', '.git'].includes(e.name)) walk(p); continue; }
      if (!/\.(md|json|ya?ml|ts|conf|example|gitignore)$|Dockerfile/.test(e.name)) continue;
      const text = fs.readFileSync(p, 'utf-8');
      if (forbidden.test(text)) errors.push(`${at}/${path.relative(dir, p)}: 含品牌/业务残留`);
    }
  };
  walk(dir);
}

console.log('=== Starter 校验 ===');
for (const e of errors) console.error(`  ✗ ${e}`);
if (errors.length) {
  console.error(`\n✗ starter 校验失败：${errors.length} 处`);
  process.exit(1);
}
console.log('\n✓ starter 蓝图结构、env 与品牌剥离通过。');
