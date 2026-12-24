import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMinor, formatMinor, quoteUsdTransfer, reverseUsdTransfer, MAX_SEND_CENTS } from './money.js';

test('parses decimal text into integer minor units', () => {
  assert.equal(parseMinor('12.5', 'USD'), 1250);
  assert.equal(parseMinor('0.10', 'USD'), 10);
  assert.equal(parseMinor('1500', 'JPY'), 1500);
  assert.throws(() => parseMinor('1.5', 'JPY'));
  assert.throws(() => parseMinor('1.234', 'USD'));
  assert.throws(() => parseMinor('-1', 'USD'));
  assert.throws(() => parseMinor('1e3', 'USD'));
  assert.throws(() => parseMinor('1.5', 'XYZ'));
});

test('formats minor units with grouping and currency-specific decimals', () => {
  assert.equal(formatMinor(153230, 'GHS'), '1,532.30');
  assert.equal(formatMinor(5, 'USD'), '0.05');
  assert.equal(formatMinor(1234567, 'JPY'), '1,234,567');
  assert.equal(formatMinor(-250, 'USD'), '-2.50');
});

test('quotes $100 to GHS after the minimum fee', () => {
  const q = quoteUsdTransfer(10000, 'GHS');
  assert.equal(q.feeCents, 50); // 0.35% of $100 is $0.35, raised to the $0.50 floor
  assert.equal(q.netCents, 9950);
  assert.equal(q.receiveMinor, 153230); // 99.50 x 15.4 = 1,532.30 GHS
  assert.deepEqual(q.rate, { num: 154, den: 10, source: 'illustrative', indicative: true });
});

test('fee tier boundaries and cap', () => {
  assert.equal(quoteUsdTransfer(1_000_000, 'EUR').feeCents, 3500); // $10,000 at 0.35%
  assert.equal(quoteUsdTransfer(1_000_001, 'EUR').feeCents, 2000); // next cent drops to 0.20%
  assert.equal(quoteUsdTransfer(10_000_001, 'EUR').feeCents, 10000); // above $100,000 drops to 0.10%
  assert.equal(quoteUsdTransfer(100_000_000, 'EUR').feeCents, 25000); // $1,000,000 would be $1,000, capped at $250
});

test('net amount never goes down as the send amount goes up', () => {
  let previousNet = -1;
  for (let cents = 100; cents <= 2_000_000; cents += 97) {
    const { netCents } = quoteUsdTransfer(cents, 'NGN');
    assert.ok(netCents >= previousNet, `net fell at ${cents} cents`);
    previousNet = netCents;
  }
});

test('reverse quote returns the smallest send that delivers the target', () => {
  const targets = [1, 2, 99, 769, 770, 1234, 153230, 919999999];
  for (let t = 1; t <= 3000; t += 7) targets.push(t * 311);
  for (const target of targets) {
    const r = reverseUsdTransfer(target, 'GHS');
    assert.ok(r.receiveMinor >= target, `short for ${target}`);
    if (r.sendCents > 100) {
      assert.ok(quoteUsdTransfer(r.sendCents - 1, 'GHS').receiveMinor < target, `not minimal for ${target}`);
    }
  }
});

test('rejects out-of-range, fractional and unsupported inputs', () => {
  assert.throws(() => quoteUsdTransfer(99, 'EUR'));
  assert.throws(() => quoteUsdTransfer(MAX_SEND_CENTS + 1, 'EUR'));
  assert.throws(() => quoteUsdTransfer(10.5, 'EUR'));
  assert.throws(() => quoteUsdTransfer(1000, 'XOF'), /No illustrative rate/);
  assert.throws(() => reverseUsdTransfer(0, 'EUR'));
  assert.throws(() => reverseUsdTransfer(1e30, 'EUR'));
});
