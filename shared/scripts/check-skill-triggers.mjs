#!/usr/bin/env node
/**
 * check-skill-triggers.mjs — 离线触发用例校验（不调用模型、不联网）
 *
 * 扫描 shared / flavors / enhancements / plugins 下的全部一级 SKILL.md：
 *   - 每个 Skill 必须能从 description 解析出「触发词：…」或 "Trigger words: …"；
 *   - 每个用例的 expected Skill 必须命中至少一个触发词；
 *   - expected 为空时必须不命中任何 Skill；
 *   - unexpected Skill 必须不被触发词命中；
 *   - 每个 Skill 至少有一个正向用例和一个 unexpected 负向覆盖；
 *   - 跨 Skill 重复或包含的触发词输出告警（不阻断，便于人工收敛）。
 *
 * 用法：
 *   node shared/scripts/check-skill-triggers.mjs
 *   node shared/scripts/check-skill-triggers.mjs --root <dir>
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

function parseRoot(argv) {
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--root') {
      const value = argv[index + 1];
      if (!value || value.startsWith('-')) {
        console.error('✗ --root 需要一个目录参数');
        process.exit(2);
      }
      return resolve(value);
    }
    if (arg.startsWith('--root=')) {
      const value = arg.slice('--root='.length);
      if (!value) {
        console.error('✗ --root 需要一个目录参数');
        process.exit(2);
      }
      return resolve(value);
    }
  }
  return DEFAULT_ROOT;
}

const ROOT = parseRoot(process.argv.slice(2));
if (!existsSync(ROOT) || !statSync(ROOT).isDirectory()) {
  console.error(`✗ --root 不是有效目录: ${ROOT}`);
  process.exit(2);
}

const CASES_FILE = join(ROOT, 'shared', 'eval', 'skill-trigger-cases.json');
const errors = [];
const warnings = [];

function parseFrontmatter(content) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
  if (!match) return null;
  const header = match[1];
  const description = (
    header.match(/^description:\s*(?:"([^"]*)"|'([^']*)'|([^\n]+))/m) || []
  ).slice(1).find((value) => value !== undefined) || '';
  return { header, description };
}

function extractTriggers(description) {
  const match = description.match(/(?:触发词|trigger words?)\s*[:：]\s*([^\n]+)/i);
  if (!match) return [];
  return match[1]
    .split(/[,，、;；]+/)
    .map((item) => item.trim().replace(/^["'“”]+|["'“”。.]+$/g, '').trim())
    .filter(Boolean);
}

function normalizePhrase(phrase) {
  return phrase
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^["'“”`]+|["'“”`]+$/g, '')
    .trim();
}

function scanSkillDir(dir, container, skills, seenNames, counts) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillFile = join(dir, entry.name, 'SKILL.md');
    if (!existsSync(skillFile)) continue;
    const rel = skillFile.slice(ROOT.length + 1).replace(/\\/g, '/');
    const fm = parseFrontmatter(readFileSync(skillFile, 'utf-8'));
    if (!fm) {
      errors.push(`${rel}: 缺 frontmatter`);
      continue;
    }
    const name = (fm.header.match(/^name:\s*(\S+)/m) || [])[1] || entry.name;
    if (name !== entry.name) {
      errors.push(`${rel}: name(${name}) 与目录(${entry.name}) 不一致`);
    }
    if (seenNames.has(name)) {
      errors.push(`${rel}: Skill 名称重复（已存在于 ${seenNames.get(name)}）`);
      continue;
    }
    seenNames.set(name, rel);
    const triggers = extractTriggers(fm.description);
    if (triggers.length === 0) {
      errors.push(`${rel}: description 缺少可解析的「触发词：…」或 "Trigger words: …"`);
    }
    skills.set(name, { name, container, triggers, path: rel });
    counts[container] = (counts[container] || 0) + 1;
  }
}

function loadSkills() {
  const skills = new Map();
  const seenNames = new Map();
  const counts = { shared: 0, flavor: 0, enhancement: 0, plugin: 0 };

  scanSkillDir(join(ROOT, 'shared', 'skills'), 'shared', skills, seenNames, counts);

  for (const [container, parent] of [
    ['flavor', 'flavors'],
    ['enhancement', 'enhancements'],
    ['plugin', 'plugins'],
  ]) {
    const base = join(ROOT, parent);
    if (!existsSync(base) || !statSync(base).isDirectory()) continue;
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      scanSkillDir(join(base, entry.name, 'skills'), container, skills, seenNames, counts);
    }
  }
  return { skills, counts };
}

function phraseMatches(input, phrase) {
  const hay = input.toLowerCase();
  const needle = phrase.toLowerCase();
  if (!needle) return false;
  const startsAlnum = /^[a-z0-9]/.test(needle);
  const endsAlnum = /[a-z0-9]$/.test(needle);
  let index = hay.indexOf(needle);
  while (index !== -1) {
    const before = index > 0 ? hay[index - 1] : '';
    const after = hay[index + needle.length] || '';
    const beforeOk = !startsAlnum || !/[a-z0-9]/.test(before);
    const afterOk = !endsAlnum || !/[a-z0-9]/.test(after);
    if (beforeOk && afterOk) return true;
    index = hay.indexOf(needle, index + 1);
  }
  return false;
}

function matchedSkills(input, skills) {
  const matches = [];
  for (const [name, skill] of skills.entries()) {
    const hits = skill.triggers.filter((trigger) => phraseMatches(input, trigger));
    if (hits.length > 0) matches.push({ name, hits });
  }
  return matches;
}

function detectTriggerOverlaps(skills) {
  const owners = new Map();
  for (const skill of skills.values()) {
    const seenInSkill = new Set();
    for (const trigger of skill.triggers) {
      const norm = normalizePhrase(trigger);
      if (!norm) continue;
      if (seenInSkill.has(norm)) {
        warnings.push(`Skill ${skill.name} 内触发词重复: "${norm}"`);
        continue;
      }
      seenInSkill.add(norm);
      if (!owners.has(norm)) owners.set(norm, []);
      owners.get(norm).push({ skill: skill.name, trigger });
    }
  }

  const entries = [...owners.entries()].sort(([left], [right]) => left.localeCompare(right));
  for (const [norm, list] of entries) {
    const names = [...new Set(list.map((item) => item.skill))];
    if (names.length > 1) {
      warnings.push(`触发词重叠: "${norm}" 同时出现在 ${names.join(', ')}`);
    }
  }

  for (const [shortNorm, shortList] of entries) {
    if (shortNorm.length < 4) continue;
    const shortSkills = new Set(shortList.map((item) => item.skill));
    for (const [longNorm, longList] of entries) {
      if (shortNorm === longNorm || !longNorm.includes(shortNorm)) continue;
      for (const shortSkill of shortSkills) {
        for (const longItem of longList) {
          if (longItem.skill !== shortSkill) {
            warnings.push(`触发词包含: ${shortSkill}:"${shortNorm}" 包含于 ${longItem.skill}:"${longNorm}"`);
          }
        }
      }
    }
  }
  return [...new Set(warnings)];
}

function readCases() {
  if (!existsSync(CASES_FILE)) {
    errors.push('缺少用例文件: shared/eval/skill-trigger-cases.json');
    return null;
  }
  try {
    const data = JSON.parse(readFileSync(CASES_FILE, 'utf-8'));
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      errors.push('skill-trigger-cases.json 顶层必须是对象');
      return null;
    }
    if (data.version !== 1) {
      errors.push('skill-trigger-cases.json version 必须为 1');
      return null;
    }
    if (!Array.isArray(data.cases) || data.cases.length === 0) {
      errors.push('skill-trigger-cases.json cases 必须是非空数组');
      return null;
    }
    return data;
  } catch (error) {
    errors.push(`skill-trigger-cases.json 解析失败: ${error.message}`);
    return null;
  }
}

function validateCases(data, skills) {
  const minPositive = data.coverage?.minPositivePerSkill ?? 1;
  const minUnexpected = data.coverage?.minUnexpectedPerSkill ?? 1;
  const minCases = data.coverage?.minCases ?? skills.size;
  if (!Number.isInteger(minPositive) || minPositive < 0) errors.push('coverage.minPositivePerSkill 必须是非负整数');
  if (!Number.isInteger(minUnexpected) || minUnexpected < 0) errors.push('coverage.minUnexpectedPerSkill 必须是非负整数');
  if (!Number.isInteger(minCases) || minCases < 0) errors.push('coverage.minCases 必须是非负整数');
  if (data.cases.length < minCases) errors.push(`用例数 ${data.cases.length} 少于要求 ${minCases}`);

  const ids = new Set();
  const inputs = new Set();
  const positiveCounts = new Map([...skills.keys()].map((name) => [name, 0]));
  const unexpectedCounts = new Map([...skills.keys()].map((name) => [name, 0]));

  for (const [index, item] of data.cases.entries()) {
    const label = item?.id ? `case ${item.id}` : `cases[${index}]`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      errors.push(`${label}: 必须是对象`);
      continue;
    }
    if (typeof item.id !== 'string' || !item.id.trim()) errors.push(`${label}: id 必须是非空字符串`);
    else if (ids.has(item.id)) errors.push(`${label}: id 重复`);
    else ids.add(item.id);
    if (typeof item.input !== 'string' || !item.input.trim()) {
      errors.push(`${label}: input 必须是非空字符串`);
      continue;
    }
    const input = item.input.trim();
    if (inputs.has(input)) errors.push(`${label}: input 重复`);
    inputs.add(input);
    const expected = item.expected ?? [];
    const unexpected = item.unexpected ?? [];
    for (const [field, value] of [['expected', expected], ['unexpected', unexpected]]) {
      if (!Array.isArray(value) || !value.every((name) => typeof name === 'string' && name.trim())) {
        errors.push(`${label}: ${field} 必须是字符串数组`);
      }
    }
    if (!Array.isArray(expected) || !Array.isArray(unexpected)) continue;
    if (expected.length === 0 && unexpected.length === 0) {
      errors.push(`${label}: expected 与 unexpected 不能同时为空`);
      continue;
    }
    const overlap = expected.filter((name) => unexpected.includes(name));
    if (overlap.length) errors.push(`${label}: expected 与 unexpected 重叠: ${overlap.join(', ')}`);
    for (const name of [...expected, ...unexpected]) {
      if (!skills.has(name)) errors.push(`${label}: 引用了不存在的 Skill: ${name}`);
    }
    const matches = matchedSkills(input, skills);
    const matchedNames = matches.map((match) => match.name);
    if (expected.length === 0) {
      if (matchedNames.length > 0) {
        errors.push(`${label}: expected 为空，但命中了 ${matchedNames.join(', ')}`);
      }
    } else {
      for (const name of expected) {
        if (skills.has(name) && !matchedNames.includes(name)) {
          errors.push(`${label}: expected ${name} 未命中任何触发词`);
        } else if (matchedNames.includes(name)) {
          positiveCounts.set(name, (positiveCounts.get(name) || 0) + 1);
        }
      }
    }
    for (const name of unexpected) {
      if (matchedNames.includes(name)) {
        const hits = matches.find((match) => match.name === name)?.hits || [];
        errors.push(`${label}: unexpected ${name} 被触发（命中: ${hits.join(', ')}）`);
      } else if (skills.has(name)) {
        unexpectedCounts.set(name, (unexpectedCounts.get(name) || 0) + 1);
      }
    }
  }

  for (const name of skills.keys()) {
    if ((positiveCounts.get(name) || 0) < minPositive) {
      errors.push(`coverage: ${name} 缺少正向用例（当前 ${positiveCounts.get(name) || 0}/${minPositive}）`);
    }
    if ((unexpectedCounts.get(name) || 0) < minUnexpected) {
      errors.push(`coverage: ${name} 缺少负向覆盖（当前 ${unexpectedCounts.get(name) || 0}/${minUnexpected}）`);
    }
  }
}

const { skills, counts } = loadSkills();
detectTriggerOverlaps(skills);
const data = readCases();
if (data && skills.size > 0) validateCases(data, skills);

const containerSummary = Object.entries(counts)
  .filter(([, count]) => count > 0)
  .map(([kind, count]) => `${kind} ${count}`)
  .join(' / ');
console.log('=== Skill 离线触发用例校验 ===');
console.log(`扫描 ${skills.size} 个 Skill（${containerSummary}），${data?.cases?.length ?? 0} 条用例，硬错误 ${errors.length}，触发词告警 ${warnings.length}`);
for (const warning of warnings) console.log(`  ⚠ ${warning}`);
for (const error of errors) console.error(`✗ ${error}`);
if (errors.length) {
  console.error(`\n✗ 离线触发用例未通过（${errors.length} 处错误）。`);
  process.exit(1);
}
console.log('\n✓ 离线触发用例全部通过。');
