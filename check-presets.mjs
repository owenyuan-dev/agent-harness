#!/usr/bin/env node
/**
 * check-presets.mjs — preset 矩阵与 flavor / plugin 一致性校验
 *
 * 校验：id 唯一、projectType/clientForm 合法、installable preset 引用的 flavor 必须存在且未归档、
 * archived preset 必须不可安装、可选 plugins 必须存在。
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'shared', 'presets', 'project-types.json'), 'utf-8'));
const flavorDirs = new Set(fs.readdirSync(path.join(ROOT, 'flavors'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name));
const archivedFlavors = new Set(fs.existsSync(path.join(ROOT, 'docs', 'archive', 'flavors'))
  ? fs.readdirSync(path.join(ROOT, 'docs', 'archive', 'flavors'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)
  : []);
const pluginDirs = new Set(fs.existsSync(path.join(ROOT, 'plugins'))
  ? fs.readdirSync(path.join(ROOT, 'plugins'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)
  : []);
const typeIds = new Set(doc.projectTypes.map(t => t.id));
const formIds = new Set(doc.clientForms.map(c => c.id));
const errors = [];
const seen = new Set();

for (const p of doc.presets) {
  const at = `preset ${p.id}`;
  if (seen.has(p.id)) errors.push(`${at}: id 重复`);
  seen.add(p.id);
  if (!typeIds.has(p.projectType)) errors.push(`${at}: 未知 projectType ${p.projectType}`);
  if (!formIds.has(p.clientForm)) errors.push(`${at}: 未知 clientForm ${p.clientForm}`);
  const flavors = [...(p.stackFlavors ?? []), ...(p.autoAttached ?? [])];
  if (!Array.isArray(p.stackFlavors) || p.stackFlavors.length === 0) errors.push(`${at}: stackFlavors 为空`);
  for (const f of flavors) {
    if (flavorDirs.has(f)) continue;
    if (archivedFlavors.has(f)) {
      if (p.installable !== false) errors.push(`${at}: 引用已归档 flavor ${f}，必须 installable:false`);
      if (p.archived !== true) errors.push(`${at}: 引用已归档 flavor ${f}，应标记 archived:true`);
      continue;
    }
    errors.push(`${at}: flavor 不存在 ${f}`);
  }
  if (p.archived === true && p.installable !== false) errors.push(`${at}: archived 必须 installable:false`);
  for (const plugin of p.plugins ?? []) {
    if (!pluginDirs.has(plugin)) errors.push(`${at}: plugin 不存在 ${plugin}`);
  }
}

if (!doc.presets.some(p => p.installable !== false)) errors.push('没有任何可安装 preset');

console.log('=== Preset 矩阵校验 ===');
console.log(`presets: ${doc.presets.length}；可安装: ${doc.presets.filter(p => p.installable !== false).length}；flavors: ${flavorDirs.size}；plugins: ${pluginDirs.size}`);
for (const e of errors) console.error(`  ✗ ${e}`);
if (errors.length) {
  console.error(`\n✗ preset 校验失败：${errors.length} 处`);
  process.exit(1);
}
console.log('\n✓ preset / flavor / plugin 引用一致。');
