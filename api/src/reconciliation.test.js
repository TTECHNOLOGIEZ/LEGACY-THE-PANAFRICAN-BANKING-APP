import test from 'node:test';
import assert from 'node:assert/strict';
import { journal } from './journal.js';

const max = Number.MAX_SAFE_INTEGER;
const input = { cents: max, fee: max - 1, received: max, code: 'KES' };

for (const code of ['GHS', 'NGN', 'KES']) {
  test(`${code}: reconcile account balances beyond safe aggregate size`, () => {
    const balances = new Map();
    for (const fee of [0, max - 1]) {
      for (const { account, currency, delta } of journal({ ...input, code, fee })) {
        const key = `${account}:${currency}`;
        balances.set(key, (balances.get(key) ?? 0n) + BigInt(delta));
      }
    }
    const m = BigInt(max);
    assert.deepEqual(balances, new Map([
      ['sender:USD', -2n * m], ['fees:USD', m - 1n], ['clearing:USD', m + 1n],
      [`clearing:${code}`, -2n * m], [`recipient:${code}`, 2n * m],
    ]));
  });
}

test('reject unsafe or non-integral journal amounts in every field', () => {
  for (const field of ['cents', 'fee', 'received']) {
    for (const value of [max + 1, Infinity, NaN, 1.5, '2', null]) {
      assert.throws(() => journal({ ...input, fee: 0, [field]: value }), RangeError);
    }
  }
});
