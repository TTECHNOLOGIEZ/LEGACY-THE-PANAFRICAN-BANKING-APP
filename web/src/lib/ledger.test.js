import test from 'node:test';
import assert from 'node:assert/strict';
import { assertBalanced, transferPostings, balanceOf } from './ledger.js';
import { quoteUsdTransfer } from './money.js';

test('a simulated transfer posts balanced entries in each currency', () => {
  const postings = transferPostings(quoteUsdTransfer(10000, 'GHS'), { reference: 'LGC-SIM-1' });
  assert.equal(assertBalanced(postings), true);
  assert.equal(balanceOf(postings, 'sandbox:payer', 'USD'), -10000);
  assert.equal(balanceOf(postings, 'sandbox:fee-revenue', 'USD'), 50);
  assert.equal(balanceOf(postings, 'sandbox:recipient', 'GHS'), 153230);
  assert.equal(balanceOf(postings, 'sandbox:fx-clearing', 'GHS'), -153230);
});

test('unbalanced or fractional postings are rejected', () => {
  assert.throws(() => assertBalanced([{ account: 'a', currency: 'USD', minor: 10 }]), /Unbalanced/);
  assert.throws(() => assertBalanced([
    { account: 'a', currency: 'USD', minor: 1.5 },
    { account: 'b', currency: 'USD', minor: -1.5 },
  ]), /integer/);
});
