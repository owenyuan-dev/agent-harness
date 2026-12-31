import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'contract-check.mjs');

test('parses object-keys implementation with as const satisfies and ignores nested keys', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'contract-check-'));
  try {
    fs.writeFileSync(
      path.join(dir, 'contract.ts'),
      "export const ORDER_STATUS = ['PENDING', 'PAID'] as const;\n",
      'utf-8',
    );
    fs.writeFileSync(
      path.join(dir, 'impl.ts'),
      "export const ORDER_STATUS_KEY = {\n  PENDING: { label: 'pending' },\n  PAID: 'paid',\n} as const satisfies Record<string, unknown>;\n",
      'utf-8',
    );
    const manifest = {
      pairs: [
        {
          name: 'OrderStatus',
          side: 'web',
          contractType: 'const-array',
          contract: 'contract.ts',
          contractEnum: 'ORDER_STATUS',
          implMode: 'object-keys',
          ts: 'impl.ts',
          tsType: 'ORDER_STATUS_KEY',
        },
      ],
    };
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest), 'utf-8');

    const result = spawnSync(
      process.execPath,
      [SCRIPT, '--config', 'manifest.json'],
      { cwd: dir, encoding: 'utf-8' },
    );
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
    assert.match(result.stdout, /\| OrderStatus \| web \| consistent \| - \| - \|/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
