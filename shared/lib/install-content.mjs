/**
 * install-content.mjs — 共享资产、Flavor、Enhancement、Plugin 的安装编排
 *
 * 只决定“复制哪些目录”，具体写入与冲突处理由 file-ops 注入。
 */
import fs from 'node:fs';
import path from 'node:path';
import { collectDynamicStackSkills, renderAgentsMd } from './render.mjs';
import { getEnhancementSkill, selectedEnhancementSkills } from './enhancements.mjs';

function readJsonFile(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, 'utf-8')); } catch { return fallback; }
}

export const MINIMAL_SKILLS = new Set([
  'dev-development',
  'dev-bugfix',
  'dev-review',
  'dev-test',
  'dev-gate',
  'engineering-craft',
  'stability-security',
  'testing-qa',
]);

export const STANDARD_TEMPLATES = new Set([
  'README.md',
  'development-plan-template.md',
  'pr-template.md',
  'test-plan-template.md',
  'env-example-template.md',
  'local-dev-and-deploy-template.md',
]);

export const FULL_ONLY_SCRIPTS = new Set([
  'scan-project.mjs',
  'contract-check.mjs',
  'contract-check.manifest.json',
]);

export const MOTHER_REPO_ONLY_SCRIPTS = new Set([
  'install-global-skills.mjs',
  'check-skill-triggers.mjs',
  'gen-docs-manifest.mjs',
  'gen-docs-search.mjs',
  'gen-extension-manifest.mjs',
  'gen-skill-catalog.mjs',
  'gen-tool-matrix.mjs',
]);

export const MINIMAL_SCRIPTS = new Set([
  'ai-hooks',
  'check-ai-rules.mjs',
  'change.mjs',
  'extension.mjs',
  'import-rules.mjs',
  'template-status.mjs',
  'template-update.mjs',
]);

export function createInstallContent({ root, target, upgrade, copyEntry, writeManagedText }) {
  function isNonNodeRoot() {
    const hasPkg = fs.existsSync(path.join(target, 'package.json'));
    const hasOther = fs.existsSync(path.join(target, 'pyproject.toml')) || fs.existsSync(path.join(target, 'pom.xml'));
    return !hasPkg && hasOther;
  }

  function copyShared(profile, tools, flavors, plugins, enhancements = [], opts = {}) {
    const hooksEnabled = opts.hooksEnabled !== false;
    const profileDef = readJsonFile(path.join(root, 'profiles', `${profile}.json`), null);
    const bundleDef = readJsonFile(path.join(root, 'profiles', 'bundles.json'), { bundles: {} });
    const selectedBundles = Array.isArray(opts.bundles) ? opts.bundles : (profileDef?.bundles || []);
    const selectedSkills = new Set();
    for (const bundleName of selectedBundles) {
      const bundle = bundleDef?.bundles?.[bundleName];
      for (const skill of bundle?.skills || []) selectedSkills.add(skill);
    }
    for (const skill of opts.skills || []) selectedSkills.add(skill);
    for (const skill of selectedEnhancementSkills(enhancements)) selectedSkills.add(skill);
    for (const skill of opts.excludeSkills || []) selectedSkills.delete(skill);
    const hasProfileSelection = Array.isArray(opts.bundles) || selectedBundles.length > 0 || (opts.skills?.length ?? 0) > 0;
    const selectedAgents = new Set(
      Array.isArray(opts.agents) ? opts.agents : (profileDef?.agents || []),
    );
    for (const agent of opts.excludeAgents || []) selectedAgents.delete(agent);
    const templateSelection = profileDef?.templates || [];
    const copyAllTemplates = profile === 'full' || templateSelection.includes('all');
    console.log(`【shared → .agents/ + 根 AGENTS.md（profile=${profile}, tools=${tools.join(',')}）】`);
    const renderedAgents = renderAgentsMd(flavors, plugins, enhancements, {
      root,
      nonNodeRoot: isNonNodeRoot(),
      selectedSkills: hasProfileSelection ? selectedSkills : null,
    });
    writeManagedText(path.join(target, 'AGENTS.md'), renderedAgents);
    const stackSkills = collectDynamicStackSkills(flavors, plugins, enhancements, root, {
      exclude: new Set(opts.excludeSkills || []),
    });
    writeManagedText(
      path.join(target, '.agents', 'stack-skills.md'),
      `# Installed Stack Skills\n\n> 由 agent-harness 自动生成，请勿手改；升级会刷新本文件。\n\n${stackSkills}\n`,
    );

    copyEntry(path.join(root, 'shared', '.agents-README.md'), path.join(target, '.agents', 'README.md'), false, true);
    copyEntry(path.join(root, 'shared', 'presets'), path.join(target, '.agents', 'presets'), false, true);

    const skillsSrc = path.join(root, 'shared', 'skills');
    for (const entry of fs.readdirSync(skillsSrc, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (hasProfileSelection) {
          if (!selectedSkills.has(entry.name)) continue;
        } else if (profile === 'minimal' && !MINIMAL_SKILLS.has(entry.name)) {
          continue;
        }
        copyEntry(path.join(skillsSrc, entry.name), path.join(target, '.agents', 'skills', entry.name), false, true);
      } else if (profile !== 'minimal' && entry.name === 'README.md') {
        copyEntry(path.join(skillsSrc, entry.name), path.join(target, '.agents', 'skills', entry.name), false, true);
      }
    }

    const projectSrc = path.join(root, 'shared', 'project');
    if (profile === 'minimal') {
      for (const f of ['overview.md', 'conventions.md']) {
        copyEntry(path.join(projectSrc, f), path.join(target, '.agents', 'project', f), false, false);
      }
    } else {
      copyEntry(projectSrc, path.join(target, '.agents', 'project'), false, false);
    }

    const memorySrc = path.join(root, 'shared', 'memory');
    if (profile === 'minimal') {
      copyEntry(path.join(memorySrc, 'MEMORY.md'), path.join(target, '.agents', 'memory', 'MEMORY.md'), false, false);
    } else {
      copyEntry(memorySrc, path.join(target, '.agents', 'memory'), false, false);
    }

    copyEntry(path.join(root, 'shared', 'changes'), path.join(target, '.agents', 'changes'), false, false);

    if (profile !== 'minimal') {
      if (profileDef && Array.isArray(profileDef.agents)) {
        for (const agent of selectedAgents) {
          const src = path.join(root, 'shared', 'agents', `${agent}.md`);
          if (!fs.existsSync(src)) continue;
          copyEntry(src, path.join(target, '.agents', 'agents', `${agent}.md`), false, true);
        }
      } else {
        copyEntry(path.join(root, 'shared', 'agents'), path.join(target, '.agents', 'agents'), false, true);
      }
    }

    if (copyAllTemplates) {
      copyEntry(path.join(root, 'shared', 'templates'), path.join(target, '.agents', 'templates'), false, true);
    } else if (profile !== 'minimal') {
      const tplSrc = path.join(root, 'shared', 'templates');
      const templates = templateSelection.length > 0 ? templateSelection : [...STANDARD_TEMPLATES];
      for (const name of templates) {
        copyEntry(path.join(tplSrc, name), path.join(target, '.agents', 'templates', name), false, true);
      }
    }

    const scriptsSrc = path.join(root, 'shared', 'scripts');
    for (const entry of fs.readdirSync(scriptsSrc, { withFileTypes: true })) {
      if (MOTHER_REPO_ONLY_SCRIPTS.has(entry.name)) continue;
      if (profile === 'minimal') {
        if (MINIMAL_SCRIPTS.has(entry.name) || entry.name.startsWith('contract-sync.')) {
          copyEntry(path.join(scriptsSrc, entry.name), path.join(target, 'scripts', entry.name), false, true);
        }
      } else if (profile === 'standard') {
        if (FULL_ONLY_SCRIPTS.has(entry.name)) continue;
        copyEntry(path.join(scriptsSrc, entry.name), path.join(target, 'scripts', entry.name), false, true);
      } else {
        copyEntry(path.join(scriptsSrc, entry.name), path.join(target, 'scripts', entry.name), false, true);
      }
    }

    if (tools.includes('codex') && hooksEnabled) {
      copyEntry(path.join(root, 'shared', '.codex'), path.join(target, '.codex'), false, true);
    }
    if (tools.includes('codebuddy')) {
      const mdc = path.join(root, 'shared', '.codebuddy-shared');
      if (fs.existsSync(mdc)) {
        copyEntry(mdc, path.join(target, '.codebuddy', 'rules'), false, true);
      }
    }
  }

  function copyFlavor(f, profile, tools) {
    console.log(`【flavors/${f} → .agents/ merge】`);
    const base = path.join(root, 'flavors', f);
    const map = {
      skills: '.agents/skills',
      project: '.agents/project',
    };
    if (profile !== 'minimal') {
      map.agents = '.agents/agents';
      map['docs-guide'] = '.agents/docs-guide';
      map.templates = '.agents/templates';
    }
    for (const [s, d] of Object.entries(map)) {
      const owned = s === 'project';
      copyEntry(path.join(base, s), path.join(target, d), !upgrade, !owned);
    }
    if (tools.includes('codebuddy') || tools.includes('cursor')) {
      const rulesDir = path.join(base, 'rules');
      if (fs.existsSync(rulesDir)) {
        for (const entry of fs.readdirSync(rulesDir)) {
          if (!entry.endsWith('.mdc')) continue;
          if (tools.includes('codebuddy')) {
            copyEntry(path.join(rulesDir, entry), path.join(target, '.codebuddy', 'rules', entry), !upgrade, true);
          }
          if (tools.includes('cursor')) {
            copyEntry(path.join(rulesDir, entry), path.join(target, '.cursor', 'rules', entry), !upgrade, true);
          }
        }
      }
    }
  }

  function copyEnhancement(e) {
    const base = path.join(root, 'enhancements', e);
    const skillsSrc = path.join(base, 'skills');
    if (fs.existsSync(skillsSrc)) {
      console.log(`【enhancements/${e} → .agents/skills/ + .agents/enhancements/${e}】`);
      copyEntry(skillsSrc, path.join(target, '.agents', 'skills'), false, true);
    } else {
      console.log(`【enhancements/${e} → .agents/enhancements/${e}】`);
    }
    for (const entry of fs.readdirSync(base)) {
      if (entry === 'skills' || entry === 'references' || entry === 'package.json.snippet') continue;
      copyEntry(path.join(base, entry), path.join(target, '.agents', 'enhancements', e, entry), false, true);
    }
    const mapping = getEnhancementSkill(e);
    if (mapping) {
      const refSrc = path.join(base, 'references', mapping.reference);
      const refDst = path.join(target, '.agents', 'skills', mapping.skill, 'references', mapping.reference);
      copyEntry(refSrc, refDst, false, true);
    }
  }

  function copyPlugin(p) {
    console.log(`【plugins/${p} → .agents/ + scripts/plugins/${p}】`);
    const base = path.join(root, 'plugins', p);
    const map = {
      skills: '.agents/skills',
      workflows: '.agents/workflows',
      rules: '.agents/rules',
      scripts: `scripts/plugins/${p}`,
      'README.md': `.agents/plugins/${p}/README.md`,
    };
    for (const [s, d] of Object.entries(map)) {
      copyEntry(path.join(base, s), path.join(target, d), false, true);
    }
  }

  return { copyShared, copyFlavor, copyEnhancement, copyPlugin };
}
