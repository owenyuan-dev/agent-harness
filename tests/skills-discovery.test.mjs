import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG_PATH = path.join(ROOT, 'skills.sh.json');

function listSkillDirs(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'SKILL.md')))
    .map(e => e.name);
}

test('skills.sh.json exposes every skill container with existing paths and unique names', () => {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  assert.equal(config.$schema, 'https://skills.sh/schemas/skills.sh.schema.json');
  assert.ok(Array.isArray(config.paths) && config.paths.length > 0);

  const names = new Map();
  for (const rel of config.paths) {
    assert.match(rel, /^\.\//, `path must start with "./": ${rel}`);
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `path does not exist: ${rel}`);
    const skills = listSkillDirs(abs);
    assert.ok(skills.length > 0, `no <name>/SKILL.md found under: ${rel}`);
    for (const name of skills) {
      assert.ok(!names.has(name), `duplicate skill name "${name}" in ${rel} and ${names.get(name)}`);
      names.set(name, rel);
    }
  }

  for (const required of ['dev-development', 'dev-orchestrate', 'engineering-craft']) {
    assert.ok(names.has(required), `missing required skill: ${required}`);
  }
});
