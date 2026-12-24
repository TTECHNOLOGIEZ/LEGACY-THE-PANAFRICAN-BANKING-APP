import test from 'node:test';
import assert from 'node:assert/strict';
import { PURPOSES, purposeLabel, buildSimulatedReceipt, SIMULATION_NOTICE } from './transfer.js';
import { quoteUsdTransfer } from './money.js';

test('purpose catalogue has unique ids and labels', () => {
  const ids = PURPOSES.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(PURPOSES.some((p) => p.id === 'education'));
  assert.equal(purposeLabel('education'), 'Education');
  assert.throws(() => purposeLabel('gambling'));
});

test('receipts are always labelled as simulations', () => {
  const quote = quoteUsdTransfer(10000, 'GHS');
  const receipt = buildSimulatedReceipt({ reference: 'LGC-SIM-1', purpose: 'education', quote, createdAt: '2025-01-01T00:00:00.000Z' });
  assert.equal(receipt.simulated, true);
  assert.equal(receipt.status, 'simulated');
  assert.equal(receipt.notice, SIMULATION_NOTICE);
  assert.equal(receipt.purpose, 'Education');
  assert.equal(receipt.receiveMinor, 153230);
  assert.equal(receipt.rate.source, 'illustrative');
});

test('receipts require a reference and a timestamp', () => {
  const quote = quoteUsdTransfer(10000, 'GHS');
  assert.throws(() => buildSimulatedReceipt({ purpose: 'rent', quote, createdAt: '2025-01-01T00:00:00.000Z' }));
  assert.throws(() => buildSimulatedReceipt({ reference: 'x', purpose: 'rent', quote }));
});
