import test from 'node:test';
import assert from 'node:assert/strict';
import { limitFor, quoteSustainability, targetFee } from './pricing.js';
test('target fees follow personal tiers', () => { assert.equal(targetFee(1000), 0.99); assert.equal(targetFee(2500), 1.49); });
test('business limits are higher than personal limits', () => { assert.equal(limitFor('business'), 10000); });
test('unsustainable routes cannot be quoted as sustainable', () => { const q = quoteSustainability({ principal: 1000, routeAvailable: true, payoutCost: 4 }); assert.equal(q.sustainable, false); });
