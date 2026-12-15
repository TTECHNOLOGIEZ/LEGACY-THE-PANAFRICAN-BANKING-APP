import test from 'node:test';
import assert from 'node:assert/strict';
import { journal } from './journal.js';
const sample = { cents: 10000, fee: 50, received: 153230, code: 'GHS' };
test('each currency clears independently and entries are immutable', () => {
  const rows = journal(sample);
  for (const code of ['USD', 'GHS']) {
    const group = rows.filter(r => r.currency === code);
    assert.ok(group.length >= 2);
    assert.equal(group.reduce((sum, r) => sum + r.delta, 0), 0);
  }
  assert.throws(() => { rows[0].delta = 0; });
  for (const fee of [-1, 0.1, 10000, NaN]) assert.throws(() => journal({ ...sample, fee }));
});
