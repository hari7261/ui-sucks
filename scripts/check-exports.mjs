import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
for (const [key, entry] of Object.entries(pkg.exports)) {
  if (typeof entry === 'string') { await access(new URL('../' + entry, import.meta.url)); continue; }
  const specifier = key === '.' ? pkg.name : pkg.name + key.slice(1);
  for (const target of Object.values(entry)) await access(new URL('../' + target, import.meta.url));
  const esm = await import(specifier);
  const cjs = require(specifier);
  assert.ok(Object.keys(esm).length > 0, specifier + ' has no ESM exports');
  assert.deepEqual(Object.keys(esm).sort(), Object.keys(cjs).sort(), specifier + ' export mismatch');
}
