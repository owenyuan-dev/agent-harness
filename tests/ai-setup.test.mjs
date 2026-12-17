import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf-8');

test('AI setup documentation covers users who have not cloned the repository', () => {
  const en = read('AI-SETUP.md');
  const zh = read('AI-SETUP.zh-CN.md');
  const bootstrap = read('docs/ai-bootstrap.txt');
  const readme = read('README.md');

  for (const text of [en, bootstrap, readme]) {
    assert.match(text, /https:\/\/github\.com\/owenyuan-dev\/agent-harness/);
  }
  assert.match(en, /Do not ask me to clone/);
  assert.match(zh, /不要让我手动 clone/);
  assert.match(en, /raw\.githubusercontent\.com\/owenyuan-dev\/agent-harness\/main\/AI-SETUP\.md/);
  assert.match(zh, /raw\.githubusercontent\.com\/owenyuan-dev\/agent-harness\/main\/AI-SETUP\.zh-CN\.md/);
  assert.match(readme, /No clone needed/);
});
