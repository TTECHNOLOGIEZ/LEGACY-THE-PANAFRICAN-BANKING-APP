import test from 'node:test';
import assert from 'node:assert/strict';
import { legacyFeeUSD, quote, FEE_CAP_USD } from './fees.js';

test('fee is capped for very large transfers', () => {
  assert.equal(legacyFeeUSD(50_000_000), FEE_CAP_USD);
});
test('minimum fee applies', () => {
  assert.equal(legacyFeeUSD(10), 0.5);
});
test('zero / invalid amounts cost nothing', () => {
  assert.equal(legacyFeeUSD(0), 0);
  assert.equal(legacyFeeUSD(NaN), 0);
});
test('same-currency quote is consistent', () => {
  const q = quote(1000, 'USD', 'USD');
  assert.equal(q.rate, 1);
  assert.ok(Math.abs(q.received + q.fee - 1000) < 1e-9);
});
