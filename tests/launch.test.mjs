import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf-8');

test('launch assets include metadata, preview image, and posts', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.description, /AI engineering harness/);
  for (const topic of ['agents-md', 'agent-skills', 'claude-code', 'codex', 'cursor', 'github-copilot']) {
    assert.ok(pkg.keywords.includes(topic), `missing keyword: ${topic}`);
  }

  const launch = read('docs/LAUNCH.md');
  assert.match(launch, /Repository description|GitHub repository description/);
  assert.match(launch, /GitHub topics/);
  assert.match(launch, /Social preview/);
  assert.match(launch, /X \/ Twitter/);
  assert.match(launch, /Hacker News/);
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'LAUNCH.zh-CN.md')));
  assert.match(read('docs/LAUNCH.zh-CN.md'), /发布帖/);
  assert.match(read('docs/ai-bootstrap.zh-CN.txt'), /agent-harness/);
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'blog.html')));
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'blog.zh-CN.html')));

  const png = fs.readFileSync(path.join(ROOT, 'assets', 'social-preview.png'));
  assert.equal(png.readUInt32BE(16), 1280);
  assert.equal(png.readUInt32BE(20), 640);
  assert.ok(fs.existsSync(path.join(ROOT, 'assets', 'social-preview.jpg')));
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'assets', 'social-preview.png')));
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'assets', 'social-preview.jpg')));

  const index = read('docs/index.html');
  assert.match(index, /og:image/);
  assert.match(index, /twitter:card/);
});
