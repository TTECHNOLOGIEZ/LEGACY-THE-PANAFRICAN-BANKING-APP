import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, reducer, availableCents, OPENING_SIMULATED_CENTS } from './flow.js';
import { formatMinor } from './money.js';
import { assertBalanced } from './ledger.js';

const at = '2025-01-01T00:00:00.000Z';
const run = (actions, state = initialState()) => actions.reduce(reducer, state);
const ready = () => run([
  { type: 'onboard', name: 'Ama Mensah' },
  { type: 'send', text: '100.00' },
  { type: 'target', code: 'GHS' },
]);

test('onboarding needs a name of at least two characters', () => {
  const rejected = run([{ type: 'onboard', name: ' A ' }]);
  assert.equal(rejected.step, 'welcome');
  assert.ok(rejected.error.length > 0);
  const accepted = run([{ type: 'onboard', name: '  Ama Mensah ' }]);
  assert.equal(accepted.step, 'dashboard');
  assert.equal(accepted.name, 'Ama Mensah');
});

test('forward quote recalculates when the amount or destination changes', () => {
  const s = ready();
  assert.equal(s.quote.receiveMinor, 153230);
  assert.equal(s.error, '');
});

test('invalid input shows an error and no quote', () => {
  const s = run([{ type: 'send', text: 'abc' }]);
  assert.equal(s.quote, null);
  assert.ok(s.error.length > 0);
});

test('reverse mode fills in the smallest USD amount that delivers the target', () => {
  const s = run([
    { type: 'mode', mode: 'receive' },
    { type: 'target', code: 'GHS' },
    { type: 'receive', text: '1532.30' },
  ]);
  assert.equal(s.quote.sendCents, 10000);
  assert.equal(s.sendText, '100.00');
});

test('confirmation needs a quote and a purpose', () => {
  const noPurpose = run([{ type: 'confirm', reference: 'LGC-SIM-0001', createdAt: at }], ready());
  assert.notEqual(noPurpose.step, 'receipt');
  assert.match(noPurpose.error, /purpose/);

  const noQuote = run([{ type: 'send', text: '' }, { type: 'purpose', id: 'rent' }, { type: 'confirm', reference: 'LGC-SIM-0001', createdAt: at }], ready());
  assert.equal(noQuote.step, 'dashboard');
  assert.match(noQuote.error, /valid amount/);
});

test('a confirmed transfer posts balanced entries, creates a simulated receipt and lowers the balance', () => {
  const s = run([
    { type: 'purpose', id: 'education' },
    { type: 'confirm', reference: 'LGC-SIM-0001', createdAt: at },
  ], ready());
  assert.equal(s.step, 'receipt');
  assert.equal(s.receipts.length, 1);
  assert.equal(s.receipts[0].simulated, true);
  assert.equal(s.receipts[0].purpose, 'Education');
  assert.equal(assertBalanced(s.postings), true);
  assert.equal(availableCents(s), OPENING_SIMULATED_CENTS - 10000);
});

test('a transfer above the simulated balance is refused', () => {
  const s = run([
    { type: 'send', text: '6000.00' },
    { type: 'purpose', id: 'rent' },
    { type: 'confirm', reference: 'LGC-SIM-0001', createdAt: at },
  ], ready());
  assert.notEqual(s.step, 'receipt');
  assert.match(s.error, /too low/);
  assert.equal(s.receipts.length, 0);
});

test('privacy mode toggles on and off', () => {
  const hidden = run([{ type: 'hide' }]);
  assert.equal(hidden.hidden, true);
  assert.equal(run([{ type: 'hide' }, { type: 'hide' }]).hidden, false);
  assert.equal(formatMinor(10000, 'USD'), '100.00');
});
