import test from 'node:test';
import assert from 'node:assert/strict';
import { compareCosts, stepAt } from './compare.js';

test('compareCosts rejects bad input', () => {
  for (const v of [0, -5, NaN, Infinity, undefined]) assert.equal(compareCosts(v), null);
});
test('compareCosts at USD 1,000: 0.35% vs $45 + 3%', () => {
  assert.deepEqual(compareCosts(1000), { legacy: 3.5, bank: 75, saved: 71.5, share: 3.5 / 75 });
});
test('compareCosts honours the $0.50 floor and $250 cap', () => {
  assert.equal(compareCosts(10).legacy, 0.5);
  assert.equal(compareCosts(10_000_000).legacy, 250);
});
test('stepAt clamps and buckets progress', () => {
  assert.equal(stepAt(-1, 4), 0);
  assert.equal(stepAt(0.24, 4), 0);
  assert.equal(stepAt(0.25, 4), 1);
  assert.equal(stepAt(1, 4), 3);
  assert.equal(stepAt(0.5, 0), 0);
});
