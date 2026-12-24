import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, reducer } from './flow.js';

const run = (actions) => actions.reduce(reducer, initialState());

test('switching to the receive side carries the current payout over', () => {
  const s = run([{ type: 'send', text: '100.00' }, { type: 'mode', mode: 'receive' }]);
  assert.equal(s.receiveText, '1532.30');
  assert.equal(s.quote.sendCents, 10000);
  assert.equal(s.error, '');
});

test('amounts above 999 survive a round trip between directions', () => {
  const s = run([{ type: 'mode', mode: 'receive' }, { type: 'receive', text: '30000' }, { type: 'mode', mode: 'send' }]);
  assert.match(s.sendText, /^\d{4}\.\d{2}$/);
  assert.equal(s.error, '');
  assert.ok(s.quote.receiveMinor >= 3000000);
});
