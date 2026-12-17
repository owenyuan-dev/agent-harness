import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.html'))
    .map(e => path.join(dir, e.name));
}

test('static docs navigation links resolve to local files', () => {
  const files = htmlFiles(DOCS);
  assert.ok(files.length >= 3);
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf-8');
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const raw = m[1];
      if (/^(https?:|mailto:|tel:|#|data:|javascript:)/.test(raw)) continue;
      if (raw.includes('${') || raw.includes('{')) continue;
      const rel = raw.split('#')[0].split('?')[0];
      if (!rel) continue;
      const target = path.resolve(path.dirname(file), rel);
      assert.ok(fs.existsSync(target), `${path.relative(ROOT, file)} -> ${raw} not found`);
    }
  }
});

test('HTML pages share a consistent top-level navigation', () => {
  const index = fs.readFileSync(path.join(DOCS, 'index.html'), 'utf-8');
  const catalog = fs.readFileSync(path.join(DOCS, 'catalog.html'), 'utf-8');
  const docs = fs.readFileSync(path.join(DOCS, 'docs.html'), 'utf-8');
  for (const html of [index, catalog]) assert.match(html, /href="\.\/docs\.html"/);
  assert.match(index, /href="\.\/catalog\.html"/);
  assert.match(catalog, /href="\.\/CATALOG\.md"/);
  assert.match(docs, /href="\.\/catalog\.html"/);
});

test('English and Chinese HTML pages cross-link and declare hreflang', () => {
  const pairs = [
    ['index.html', 'index.zh-CN.html'],
    ['catalog.html', 'catalog.zh-CN.html'],
    ['docs.html', 'docs.zh-CN.html'],
    ['search.html', 'search.zh-CN.html'],
    ['blog.html', 'blog.zh-CN.html'],
  ];
  for (const [en, zh] of pairs) {
    const enHtml = fs.readFileSync(path.join(DOCS, en), 'utf-8');
    const zhHtml = fs.readFileSync(path.join(DOCS, zh), 'utf-8');
    assert.match(enHtml, new RegExp(`href="\\./${zh.replace('.', '\\.')}"`), `${en} missing ${zh} link`);
    assert.match(zhHtml, new RegExp(`href="\\./${en.replace('.', '\\.')}"`), `${zh} missing ${en} link`);
    assert.match(enHtml, /hreflang="zh-CN"/);
    assert.match(zhHtml, /hreflang="en"/);
  }
});

test('docs assistant is opt-in and assets are syntactically valid', () => {
  for (const file of ['docs-assistant.js', 'docs-ai-search.js', 'docs-assistant.config.js']) {
    const source = fs.readFileSync(path.join(DOCS, 'assets', file), 'utf-8');
    assert.doesNotThrow(() => new Function(source), `${file} has invalid syntax`);
  }
  const config = fs.readFileSync(path.join(DOCS, 'assets', 'docs-assistant.config.js'), 'utf-8');
  assert.match(config, /widgetKey:\s*''/);
  assert.match(config, /apiBase:\s*''/);
  for (const page of ['index.html', 'search.zh-CN.html']) {
    const html = fs.readFileSync(path.join(DOCS, page), 'utf-8');
    assert.match(html, /assets\/docs-assistant\.js/);
  }
  for (const page of ['search.html', 'search.zh-CN.html']) {
    const html = fs.readFileSync(path.join(DOCS, page), 'utf-8');
    assert.match(html, /assets\/docs-ai-search\.js/);
  }
});
