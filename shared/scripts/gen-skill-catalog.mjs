#!/usr/bin/env node
/**
 * gen-skill-catalog.mjs — 从 SKILL.md frontmatter 生成 docs/CATALOG.md
 *
 * 用法：
 *   node shared/scripts/gen-skill-catalog.mjs
 *   node shared/scripts/gen-skill-catalog.mjs --check
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'docs', 'CATALOG.md');
const CHECK = process.argv.includes('--check');

const CONTAINERS = [
  { title: 'Workflows & Domain', dir: 'shared/skills' },
  ...fs.readdirSync(path.join(ROOT, 'flavors'), { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => `flavors/${e.name}/skills`)
    .sort()
    .map(dir => ({ title: `Flavor: ${dir.split('/')[1]}`, dir })),
  ...fs.readdirSync(path.join(ROOT, 'enhancements'), { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => `enhancements/${e.name}/skills`)
    .sort()
    .map(dir => ({ title: `Enhancement: ${dir.split('/')[1]}`, dir })),
  ...fs.readdirSync(path.join(ROOT, 'plugins'), { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => `plugins/${e.name}/skills`)
    .sort()
    .map(dir => ({ title: `Plugin: ${dir.split('/')[1]}`, dir })),
];

function parseSkill(file) {
  const raw = fs.readFileSync(file, 'utf-8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const header = m ? m[1] : '';
  const name = (header.match(/^name:\s*(\S+)/m) || [])[1] || '';
  const desc = (header.match(/^description:\s*(?:"([^"]+)"|'([^']+)'|([^\n]+))/m) || [])
    .slice(1).find(Boolean) || '';
  return { name, description: desc.replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim() };
}

function render() {
  const sections = [];
  let total = 0;
  for (const container of CONTAINERS) {
    const base = path.join(ROOT, container.dir);
    if (!fs.existsSync(base)) continue;
    const skills = fs.readdirSync(base, { withFileTypes: true })
      .filter(e => e.isDirectory() && fs.existsSync(path.join(base, e.name, 'SKILL.md')))
      .map(e => ({ ...parseSkill(path.join(base, e.name, 'SKILL.md')), dir: e.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (skills.length === 0) continue;
    total += skills.length;
    sections.push(`## ${container.title}\n\n| Skill | Description | Source |\n| :--- | :--- | :--- |\n${skills.map(s => `| ${s.name} | ${s.description} | \`${container.dir}/${s.dir}/SKILL.md\` |`).join('\n')}\n`);
  }
  return `# Skill Catalog\n\n> 由 \`gen-skill-catalog.mjs\` 从 SKILL.md frontmatter 自动生成，请勿手改；\`npm run check:catalog\` 会校验漂移。\n\n共 ${total} 个 Skill。\n\n${sections.join('\n')}`;
}

const rendered = render();
const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf-8').replace(/\r\n/g, '\n') : '';

if (CHECK) {
  if (current === rendered) {
    console.log('✓ docs/CATALOG.md 与 SKILL frontmatter 一致');
    process.exit(0);
  }
  console.error('✗ docs/CATALOG.md 已漂移，请运行 node shared/scripts/gen-skill-catalog.mjs');
  process.exit(1);
}

fs.writeFileSync(OUT, rendered, 'utf-8');
console.log('✓ 已写入 docs/CATALOG.md');
