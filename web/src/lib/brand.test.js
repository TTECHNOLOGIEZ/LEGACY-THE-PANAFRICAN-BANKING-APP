import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('favicon follows the app route and opts into motion only when allowed', () => {
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  const icon = read('../../public/logo.svg');
  const route = read('../components/Logo.jsx').match(/MARK_ROUTE = '([^']+)'/)[1];
  assert.ok(icon.includes(`d="${route}"`));
  assert.match(icon, /prefers-reduced-motion: no-preference/);
});
