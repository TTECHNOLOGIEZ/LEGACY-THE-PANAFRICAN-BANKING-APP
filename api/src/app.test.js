import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { handler } from './app.js';

async function withServer(fn) {
  const s = createServer(handler).listen(0);
  await new Promise((r) => s.once('listening', r));
  try { await fn(`http://127.0.0.1:${s.address().port}`); } finally { s.close(); }
}

test('health', () => withServer(async (b) => {
  const r = await fetch(`${b}/health`); assert.equal(r.status, 200);
}));
test('valid quote', () => withServer(async (b) => {
  const j = await (await fetch(`${b}/v1/quote?amount=1000&from=USD&to=EUR`)).json();
  assert.equal(j.from, 'USD'); assert.ok(j.received > 0); assert.ok(j.fee > 0);
}));
test('rejects bad currency and amount', () => withServer(async (b) => {
  assert.equal((await fetch(`${b}/v1/quote?amount=10&from=XXX&to=EUR`)).status, 400);
  assert.equal((await fetch(`${b}/v1/quote?amount=-1&from=USD&to=EUR`)).status, 400);
}));
test('enforces daily limit', () => withServer(async (b) => {
  assert.equal((await fetch(`${b}/v1/quote?amount=9000000&from=USD&to=EUR`)).status, 422);
}));
