// admin.html carries a copy of the validation rules; this keeps it identical to lib.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('admin.html validation block matches lib.mjs', async () => {
  const lib = await readFile(new URL('./lib.mjs', import.meta.url), 'utf8');
  const admin = await readFile(new URL('../../admin.html', import.meta.url), 'utf8');
  const fromLib = lib.slice(lib.indexOf('export const IG_CAPTION_MAX'), lib.indexOf('export function dueItems')).replace(/export /g, '').trim();
  const m = admin.match(/\/\*SYNC-START\*\/\n([\s\S]*?)\/\*SYNC-END\*\//);
  assert.ok(m, 'SYNC block missing in admin.html');
  assert.equal(m[1].trim(), fromLib);
});
