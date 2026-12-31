#!/usr/bin/env node
/**
 * check-open-source-hygiene.mjs — 母仓开源发布前的脱敏硬门禁
 *
 * 扫描仓库内所有文本文件，命中内部路径 / 内部项目名 / 内部产品代号 /
 * 内部业务字段 / 内部 Jira 项目前缀即 exit 1，防止内部信息随公仓泄露。
 *
 * 用法：
 *   node check-open-source-hygiene.mjs          # 硬门禁：命中即 exit 1
 *   node check-open-source-hygiene.mjs --dry    # 只报告，不 exit 1（用于修复过程）
 *
 * 注意：本脚本自身包含违规关键词，扫描时自动跳过自身。
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)));
const SELF = fileURLToPath(import.meta.url);
// 上游模型元数据内嵌 prompt 文本，JSON 转义 \n 会被 Windows 盘符正则误判为本地路径。
const SKIP_FILES = new Set(['ai-profiles/model-catalog.json']);

const TEXT_EXT = new Set([
  '.md', '.mdc', '.mdx', '.txt', '.json', '.yml', '.yaml',
  '.mjs', '.js', '.cjs', '.ts', '.tsx', '.py', '.sh',
]);

const SKIP_DIRS = new Set(['.git', 'node_modules', '.claude', '.codebuddy', '.trae', '.agents', 'dist', 'cache']);

// 每条规则：id + 正则（全局）+ 说明。正则不要加 g 以外的 flag 之外的东西，
// 脚本会在匹配时手动重置 lastIndex。
const RULES = [
  {
    id: 'local-absolute-path',
    desc: '本地绝对路径（个人机器 / 内部盘符）',
    // Windows 盘符路径要求「盘符:\ 至少一段目录\ 末段」，避免把 name:\s* 这类正则当路径
    re: /(\/(?:Users|home)\/(?:yosan|jiutian)\b|[A-Za-z]:\\(?:[\w.-]+\\)+[\w.-]+)/g,
  },
  {
    id: 'internal-repo-name',
    desc: '内部仓库 / 项目名',
    // 同时覆盖连字符与空格写法（如 Tutoro-AI v2 / kb-qa-rag）
    re: /\b(?:gongzuo|agent-harness-master|tutoro(?:[-\s]?ai)?(?:[-\s]?v2)?|kb[-\s]?qa(?:[-\s]?rag)?|AskNest|app-release-center|app-publisher|image-compressor|ios-upload-tool|client-miniapp|saas-config)\b/gi,
  },
  {
    id: 'internal-product-codename',
    desc: '内部产品代号 / 公司 / 域名',
    re: /(?:qianyueji|追伴|zhuiban|yangwei|易宝支付|JTLive|livecore|hnsywl\.top)/gi,
  },
  {
    id: 'internal-tenant-brand',
    desc: '内部租户品牌 / 主体 / 子域',
    re: /(?:悦享界|千悦集|苗元集|本草食方|miaoyuanji|bcsf|xzwoxh|海南时韵|时韵网络)/gi,
  },
  {
    id: 'internal-business-field',
    desc: '内部业务字段 / 服务名',
    re: /\b(?:customerOwnerId|watchSessionId|watchReportService|track\/)\b/g,
  },
  {
    id: 'internal-jira-prefix',
    desc: '内部 Jira 项目前缀',
    re: /\bSAAS-/g,
  },
  {
    id: 'internal-ip-url',
    desc: '内网地址示例（应改为主机占位符）',
    re: /https?:\/\/(?:172\.16|192\.168|10\.)\d{1,3}\.\d{1,3}(?::\d+)?/g,
  },
  {
    id: 'unreplaced-placeholder',
    desc: '未替换的仓库/组织占位符（应改为真实 GitHub 路径）',
    re: /github:<[a-z-]+>|\bYOUR_ORG\b|\byour-org\b/gi,
  },
];

function listFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) listFiles(full, out);
      continue;
    }
    if (entry.isFile() && TEXT_EXT.has(entry.name.slice(entry.name.lastIndexOf('.')).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

const dry = process.argv.includes('--dry');
const files = listFiles(ROOT);
const findings = [];

for (const file of files) {
  if (resolve(file) === resolve(SELF)) continue; // 跳过脚本自身（含违规关键词样本）
  if (SKIP_FILES.has(relative(ROOT, file).replace(/\\/g, '/'))) continue;
  const content = readFileSync(file, 'utf-8');
  const lines = content.split(/\r?\n/);
  for (const rule of RULES) {
    for (let i = 0; i < lines.length; i++) {
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(lines[i])) !== null) {
        findings.push({
          file: relative(ROOT, file),
          line: i + 1,
          rule: rule.id,
          desc: rule.desc,
          hit: m[0],
        });
        if (m[0].length === 0) rule.re.lastIndex++;
      }
    }
  }
}

console.log('=== 开源卫生门禁（内部信息脱敏）===');
console.log(`扫描 ${files.length} 个文本文件，命中 ${findings.length} 处`);

if (findings.length === 0) {
  console.log('✓ 未发现内部信息残留，可对外发布。');
  process.exit(0);
}

for (const f of findings) {
  console.log(`✗ [${f.rule}] ${f.file}:${f.line} → ${f.hit}（${f.desc}）`);
}

if (dry) {
  console.log('\n--dry 模式：仅报告，不阻断。');
  process.exit(0);
}
console.error(`\n✗ 开源卫生门禁未通过（${findings.length} 处），请脱敏后再发布。`);
process.exit(1);
