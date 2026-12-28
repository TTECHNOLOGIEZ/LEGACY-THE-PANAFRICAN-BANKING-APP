import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from './config.js';
import { createQuote, publicQuote, quoteExpired, reconcile } from './pricing.js';
import { convert, parseAmount } from './money.js';

const now = Date.parse('2027-01-01T00:00:00Z');
const quote = (over = {}, edit = () => {}) => {
  const config = structuredClone(DEFAULT_CONFIG);
  edit(config);
  return createQuote({ id: 'q', amount: 100000, from: 'DE', to: 'KE', method: 'mpesa', account: 'personal', config, now, ...over });
};
const code = (c) => (e) => e.code === c;

test('1,000 euros earns exactly the 3 euro target after costs', () => {
  const q = quote();
  assert.equal(q.internal.targetProfit, 300);
  assert.equal(q.internal.profit, 300);
  assert.equal(q.fee, 99);
  assert.equal(q.total, q.amount + q.fee);
});
test('target fee tiers at every boundary', () => {
  const free = (c) => { c.margin.maxFxBps = 5000; };
  for (const [account, rows] of Object.entries(DEFAULT_CONFIG.fees)) {
    rows.forEach(([upTo, fee], i) => {
      assert.equal(quote({ amount: upTo, account }, free).targetFee, fee);
      if (rows[i + 1]) assert.equal(quote({ amount: upTo + 1, account }, free).targetFee, rows[i + 1][1]);
    });
  }
});
test('no quote on any route or size loses money or misses the target', () => {
  for (const route of Object.keys(DEFAULT_CONFIG.corridors)) {
    const [from, to] = route.split('-');
    for (const account of ['personal', 'business']) for (const amount of [150, 999, 2500, 4999, 10001, 77777, 200000]) {
      const q = quote({ from, to, account, amount, method: to === 'KE' ? 'mpesa' : 'mtn' });
      assert.ok(q.internal.profit >= q.internal.targetProfit, `${route} ${amount}`);
      assert.ok(q.fee >= 0 && q.fxMargin >= 0);
      assert.equal(q.receive, Number(convert(q.amount - q.fxMargin, q.currency, q.receiveCurrency, DEFAULT_CONFIG)));
    }
  }
});
test('the cheapest eligible route wins and changes with provider prices', () => {
  assert.equal(quote({ amount: 5000 }).provider, 'sandbox-a');
  assert.equal(quote({ amount: 200000 }).provider, 'sandbox-b');
  assert.equal(quote({ amount: 200000 }, (c) => { c.payouts[1].reliability = 50; }).provider, 'sandbox-a');
});
test('cheaper routes reach the customer, dearer ones raise the disclosed fee', () => {
  const base = quote();
  assert.ok(quote({}, (c) => { c.payouts[1].tariff.fixed = 0; }).receive > base.receive);
  const none = quote({}, (c) => { for (const t of [c.collection.tariff, ...c.payouts.map((p) => p.tariff), ...Object.values(c.costs)]) { t.fixed = 0; t.bps = 0; } c.margin.targetBps = 0; });
  assert.equal(none.fee, 0);
  assert.equal(none.feeReason, 'reduced');
  const dear = quote({}, (c) => { c.payouts.forEach((p) => { p.tariff.bps = 250; }); });
  assert.equal(dear.feeReason, 'raised');
  assert.ok(dear.fee > dear.targetFee && dear.internal.profit >= 300);
  assert.throws(() => quote({}, (c) => { c.payouts.forEach((p) => { p.tariff.bps = 2000; }); }), code('unsustainable'));
});
test('missing or expired prices are never treated as zero', () => {
  assert.equal(quote({ amount: 200000 }, (c) => { c.payouts[1].tariff = null; }).provider, 'sandbox-a');
  assert.equal(quote({ amount: 200000 }, (c) => { c.payouts[1].tariff.expiresAt = '2020-01-01'; }).provider, 'sandbox-a');
  assert.throws(() => quote({}, (c) => { c.payouts.forEach((p) => { p.tariff.bps = null; }); }), code('pricing_unavailable'));
  assert.throws(() => quote({}, (c) => { delete c.costs.risk.fixed; }), code('pricing_unavailable'));
  assert.throws(() => quote({}, (c) => { delete c.countries.KE.tax; }), code('pricing_unavailable'));
});
test('zero fee needs a sustainable route or an approved budget', () => {
  const q = quote({}, (c) => { c.zeroFee = [{ route: 'DE-KE' }]; });
  assert.equal(q.fee, 0);
  assert.ok(q.internal.profit >= 300);
  const small = (budget) => quote({ amount: 1000 }, (c) => { c.zeroFee = [{ account: 'personal', budget }]; });
  assert.ok(small(0).fee > 0);
  assert.equal(small(500).fee, 0);
  assert.ok(small(500).internal.profit < 0);
});
test('reduced margin applies only once approved', () => {
  const rule = (approvedBy) => (c) => { c.marginExceptions = [{ route: 'DE-KE', bps: 15, approvedBy }]; };
  assert.equal(quote({}, rule('')).internal.targetProfit, 300);
  assert.equal(quote({}, rule('owner')).internal.targetProfit, 150);
});
test('suspended or inactive routes and out of range amounts are refused', () => {
  assert.throws(() => quote({}, (c) => { c.countries.KE.suspended = true; }), code('route_unavailable'));
  assert.throws(() => quote({}, (c) => { c.corridors['DE-KE'].active = false; }), code('route_unavailable'));
  assert.throws(() => quote({ to: 'ZA' }), code('route_unavailable'));
  assert.throws(() => quote({ amount: 250001 }), code('above_maximum'));
  assert.throws(() => quote({ amount: 99 }), code('below_minimum'));
});
test('quotes lock, expire, hide internals and reconcile', () => {
  const q = quote();
  assert.equal(quoteExpired(q, now + 599999), false);
  assert.equal(quoteExpired(q, now + 600000), true);
  assert.throws(() => { q.fee = 0; });
  assert.ok(!('internal' in publicQuote(q)) && !('provider' in publicQuote(q)));
  assert.deepEqual(reconcile(q, q.internal.cost + 40), { estimated: q.internal.cost, actual: q.internal.cost + 40, variance: 40, profit: 260 });
});
test('amounts parse with a point or a comma', () => {
  assert.equal(parseAmount('12,5'), 1250);
  assert.equal(parseAmount('12.34'), 1234);
  for (const bad of ['', '-1', '1e3', '1.234', 'x']) assert.equal(parseAmount(bad), null);
});
