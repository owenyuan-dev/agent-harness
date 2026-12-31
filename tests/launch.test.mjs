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
  assert.match(launch, /13 coding agents/);
  assert.match(launch, /28 flat agent skills/);
  assert.doesNotMatch(launch, /11 coding agents|31 flat agent skills|v0\.12\.1/);
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'LAUNCH.zh-CN.md')));
  const launchZh = read('docs/LAUNCH.zh-CN.md');
  assert.match(launchZh, /发布帖/);
  assert.match(launchZh, /13 个 Agent/);
  assert.match(launchZh, /28 个 Skill/);
  assert.doesNotMatch(launchZh, /11 个|v0\.12\.1/);
  assert.match(read('docs/ai-bootstrap.zh-CN.txt'), /agent-harness/);

  const previewSvg = read('assets/social-preview.svg');
  assert.match(previewSvg, /13 agents/);
  assert.match(previewSvg, /28 skills/);
  assert.doesNotMatch(previewSvg, /11 agents|37 skills/);

  const png = fs.readFileSync(path.join(ROOT, 'assets', 'social-preview.png'));
  assert.equal(png.readUInt32BE(16), 1280);
  assert.equal(png.readUInt32BE(20), 640);
  assert.ok(fs.existsSync(path.join(ROOT, 'assets', 'social-preview.jpg')));
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'assets', 'social-preview.png')));
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'assets', 'social-preview.jpg')));

  const vpConfig = read('site/.vitepress/config.mts');
  assert.match(vpConfig, /og:image/);
  assert.match(vpConfig, /twitter:card/);
});
