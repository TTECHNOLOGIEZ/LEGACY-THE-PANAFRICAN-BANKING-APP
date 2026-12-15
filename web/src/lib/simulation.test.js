import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from './simulation.js';

test('reject malformed input, out-of-range amounts and unsupported currencies', () => {
  for (const value of ['0.99','-2','1e3','1.001','1000000.01',null]) assert.equal(simulate(value,'GHS'), null);
  assert.equal(simulate('100','JPY'), null);
});
test('fee floor, half cent, cap and net payout', () => {
  assert.deepEqual(simulate('100','GHS'), { cents:10000, fee:50, code:'GHS', received:153230 });
  assert.equal(simulate('150','NGN').fee,53);
  assert.equal(simulate('1000000','KES').fee,25000);
});
