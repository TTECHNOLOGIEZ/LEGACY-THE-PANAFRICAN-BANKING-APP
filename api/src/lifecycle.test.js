import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from './lifecycle.js';
test('terminal events replay but cannot change quote or outcome', () => {
  for (const end of ['cancelled', 'simulated']) {
    const apply = createSession();
    assert.throws(() => apply('a', 'q', end));
    apply('a', 'q', 'review');
    const result = apply('a', 'q', end);
    assert.equal(apply('a', 'q', end), result);
    assert.throws(() => apply('a', 'other', end));
    assert.throws(() => apply('a', 'q', 'review'));
  }
});
