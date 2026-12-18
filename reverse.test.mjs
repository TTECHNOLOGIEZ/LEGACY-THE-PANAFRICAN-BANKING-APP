import test from 'node:test';
import assert from 'node:assert/strict';
import {reverse} from './reverse.mjs';
import {quote} from './quote.mjs';

const decimal = cents => (cents / 100).toFixed(2);
test('reverse finds the least valid USD sufficient for each EUR target', () => {
  for (const start of [1, 919950, 91999950, 919999801]) {
    for (let target = start; target < start + 200; target++) {
      const result = reverse(decimal(target));
      assert.deepEqual(result, quote(decimal(result.usd)));
      assert.equal(result.eur, Math.max(92, target));
      if (result.usd > 100) assert.ok(quote(decimal(result.usd - 1)).eur < target);
    }
  }
});

test('reverse rejects invalid and out-of-range EUR targets', () => {
  for (const input of ['', '0', '-1', '1e2', '0.001', '9200000.01']) {
    assert.throws(() => reverse(input));
  }
});
