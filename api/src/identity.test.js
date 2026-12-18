import test from 'node:test';
import assert from 'node:assert/strict';
import { identityStatus } from './identity.js';

test('identity results must match the requested case', async () => {
  const fixture = { lookup: async () => ({ reference: 'sample', status: 'review' }) };
  assert.equal(await identityStatus(fixture, 'sample'), 'review');
  assert.equal(await identityStatus(fixture, 'other'), 'unavailable');
  assert.equal(await identityStatus(null, 'sample'), 'unavailable');
  assert.equal(await identityStatus({ lookup: async () => { throw new Error(); } }, 'sample'), 'unavailable');
});
