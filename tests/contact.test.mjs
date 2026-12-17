import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf-8');

test('public contact email is consistent across repository and docs site', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.author.email, 'hello@owenyuan.dev');
  assert.equal(pkg.author.url, 'https://owenyuan.dev');

  for (const file of ['README.md', 'README.zh-CN.md', 'SECURITY.md', 'CODE_OF_CONDUCT.md', 'docs/index.html', 'docs/catalog.html', 'docs/docs.html', 'docs/search.html']) {
    assert.match(read(file), /hello@owenyuan\.dev/, `${file} missing contact email`);
  }
});
