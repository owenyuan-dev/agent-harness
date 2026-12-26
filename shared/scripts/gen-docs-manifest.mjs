#!/usr/bin/env node
/**
 * gen-docs-manifest.mjs — 生成面向 AskSlot 知识库增量同步的标准 Manifest（AIT-6）
 *
 * 收集两类高信噪比资产：
 *   1) 校准后的核心中英文 Markdown 文档（复用 site/scripts/docs-routes.mjs 映射站内 canonical sourceUrl）
 *   2) docs/skills.json 中的 38 个一级 AAIF Skill（合并 SKILL.md 摘要生成高检索命中率技能卡片）
 *
 * 自动排除历史噪音（CHANGELOG / ROADMAP / GOOD-FIRST-ISSUES / MIGRATION）。
 *
 * 用法：
 *   node shared/scripts/gen-docs-manifest.mjs --site-base https://harness.owenyuan.dev --out /tmp/ai-template-kb.json
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { DOC_ROUTES } from '../../site/scripts/docs-routes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PREFIX = 'ai-template/';

function parseArgs(argv) {
  const opts = {
    siteBase: 'https://harness.owenyuan.dev',
    out: '',
    includeSkills: true,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--no-skills') {
      opts.includeSkills = false;
      continue;
    }
    const next = argv[i + 1];
    if (next === undefined) throw new Error(`Missing value for ${arg}`);
    i += 1;
    if (arg === '--site-base') opts.siteBase = next;
    else if (arg === '--out') opts.out = next;
    else throw new Error(`Unknown option: ${arg}`);
  }
  return opts;
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function buildDocItems(siteBase) {
  const cleanBase = siteBase.replace(/\/+$/, '');
  const items = [];

  // Root overview READMEs (EN + ZH)
  for (const [src, route, lang] of [
    ['README.md', '/', 'en'],
    ['README.zh-CN.md', '/zh/', 'zh-CN'],
  ]) {
    const abs = path.join(ROOT, src);
    if (!fs.existsSync(abs)) continue;
    const content = fs.readFileSync(abs, 'utf-8');
    items.push({
      externalKey: `${PREFIX}${src}`,
      filename: path.basename(src),
      lang,
      category: 'start',
      sourceUrl: `${cleanBase}${route}`,
      sha256: sha256(content),
      securityLevel: 1,
      accessTags: ['public'],
      content,
    });
  }

  for (const entry of DOC_ROUTES) {
    if (entry.kbExclude) continue;
    const abs = path.join(ROOT, entry.src);
    if (!fs.existsSync(abs)) continue;
    const content = fs.readFileSync(abs, 'utf-8');
    items.push({
      externalKey: `${PREFIX}${entry.src}`,
      filename: path.basename(entry.src),
      lang: entry.lang,
      category: entry.category,
      sourceUrl: `${cleanBase}${entry.route}`,
      sha256: sha256(content),
      securityLevel: 1,
      accessTags: ['public'],
      content,
    });
  }

  return items;
}

function buildSkillCardItems(siteBase) {
  const cleanBase = siteBase.replace(/\/+$/, '');
  const skillsPath = path.join(ROOT, 'docs', 'skills.json');
  if (!fs.existsSync(skillsPath)) return [];
  const raw = JSON.parse(fs.readFileSync(skillsPath, 'utf-8'));
  const skills = Array.isArray(raw) ? raw : (raw.skills ?? []);

  return skills.map((skill) => {
    const relSource = String(skill.source || skill.path || '');
    const skillFile = relSource ? path.join(ROOT, relSource) : '';
    const rawBody = skillFile && fs.existsSync(skillFile) ? fs.readFileSync(skillFile, 'utf-8') : '';
    // Strip YAML frontmatter for cleaner RAG chunking
    const stripped = rawBody.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim();
    const flavors = Array.isArray(skill.flavors)
      ? skill.flavors.join(', ')
      : String(skill.flavors || 'all');
    const content = [
      `# Skill: ${skill.name}`,
      '',
      `- **Container**: \`${skill.container}\``,
      `- **Applicable Flavors**: \`${flavors}\``,
      `- **Source Path**: \`${relSource}\``,
      `- **Summary**: ${skill.description}`,
      '',
      stripped,
    ].join('\n');

    return {
      externalKey: `${PREFIX}skills/${skill.name}.md`,
      filename: `${skill.name}.md`,
      lang: 'zh-CN',
      category: 'skill',
      sourceUrl: `${cleanBase}/zh/catalog#${encodeURIComponent(skill.name)}`,
      sha256: sha256(content),
      securityLevel: 1,
      accessTags: ['public'],
      content,
    };
  });
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const docItems = buildDocItems(opts.siteBase);
  const skillItems = opts.includeSkills ? buildSkillCardItems(opts.siteBase) : [];
  const items = [...docItems, ...skillItems];
  const manifest = {
    prefix: PREFIX,
    generatedAt: new Date().toISOString(),
    siteBase: opts.siteBase,
    counts: {
      docs: docItems.length,
      skills: skillItems.length,
      total: items.length,
    },
    items,
  };

  if (opts.out) {
    const outPath = path.resolve(opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2), 'utf-8');
    console.log(
      `[gen-docs-manifest] wrote ${items.length} items (${docItems.length} docs + ${skillItems.length} skills) -> ${outPath}`,
    );
  } else {
    console.log(JSON.stringify(manifest.counts));
  }
}

main();
