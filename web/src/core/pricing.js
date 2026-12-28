// Pricing and routing engine. Pure: configuration, inputs and the clock come from the caller.
import { ceilDiv, convert, ratio } from './money.js';

export class QuoteError extends Error {
  constructor(code, detail = {}) { super(code); this.code = code; this.detail = detail; }
}
const BPS = 10000n;

// A tariff that is missing, malformed or expired is an error. It is never read as zero.
export function tariffProblem(tariff, now) {
  if (!tariff || ![tariff.fixed, tariff.bps].every((v) => Number.isSafeInteger(v) && v >= 0)) return 'missing';
  return Date.parse(tariff.expiresAt) > now ? null : 'expired';
}

function charge(tariff, base, currency, config, now) {
  const problem = tariffProblem(tariff, now);
  if (problem) throw new QuoteError('pricing_unavailable', { problem });
  return convert(tariff.fixed, 'EUR', currency, config, 'ceil') + ceilDiv(base * BigInt(tariff.bps), BPS);
}

export function targetFee(amountEur, account, config) {
  const tier = config.fees[account].find(([upTo]) => amountEur <= upTo);
  return tier ? tier[1] : null;
}

const matches = (rule, route, account) => (!rule.route || rule.route === route) && (!rule.account || rule.account === account);

function priceOn(provider, { principal, currency, account, route, tax, base, config, now }) {
  const margin = config.margin;
  const exception = config.marginExceptions.find((e) => e.approvedBy && matches(e, route, account));
  const target = ceilDiv(principal * BigInt(exception ? exception.bps : margin.targetBps), BPS);
  const maxFx = (principal * BigInt(margin.maxFxBps)) / BPS;
  const maxFee = (principal * BigInt(margin.maxFeeBps)) / BPS + base;

  function settle(startFee) {
    let fee = startFee;
    // Collection is charged on principal plus fee, so a raised fee is re-costed until it is stable.
    for (let i = 0; i < 12; i++) {
      const costs = {
        collection: charge(config.collection.tariff, principal + fee, currency, config, now),
        payout: charge(provider.tariff, principal, currency, config, now),
        tax: charge(tax, principal, currency, config, now),
        ...Object.fromEntries(Object.entries(config.costs).map(([k, v]) => [k, charge(v, principal, currency, config, now)])),
      };
      const cost = Object.values(costs).reduce((a, b) => a + b, 0n);
      const need = cost + target - startFee;
      if (need <= 0n) {
        const saved = (-need * BigInt(margin.returnSavingsPct)) / 100n;
        return { fee: startFee - saved, fx: 0n, cost, costs, target, reason: saved ? 'reduced' : 'target' };
      }
      if (need <= maxFx) return { fee: startFee, fx: need, cost, costs, target, reason: 'target' };
      const raised = cost + target - maxFx;
      if (raised <= fee && i) return { fee, fx: maxFx, cost, costs, target, reason: 'raised' };
      fee = raised;
    }
    throw new QuoteError('unsustainable');
  }

  const zero = config.zeroFee.find((r) => matches(r, route, account));
  if (zero) {
    const free = settle(0n);
    if (free.fee === 0n) return { ...free, reason: 'zero' };
    // Only an approved budget may absorb a loss.
    const loss = free.cost - maxFx;
    if (zero.budget && loss <= convert(zero.budget, 'EUR', currency, config)) return { ...free, fee: 0n, fx: maxFx, reason: 'promo' };
  }
  const priced = settle(base);
  if (priced.fee > maxFee) throw new QuoteError('unsustainable');
  return priced;
}

export function eligibleProviders({ to, method, config, now }) {
  return config.payouts.filter((p) => p.active && p.reliability >= config.minReliability && p.countries.includes(to)
    && p.methods.includes(method) && !tariffProblem(p.tariff, now));
}

// amount is what the recipient's transfer is worth; the fee is added on top and shown before confirmation.
export function createQuote({ id, amount, from, to, method, account, config, now }) {
  const route = `${from}-${to}`;
  const source = config.countries[from];
  const target = config.countries[to];
  if (!source?.send || !target?.receive || source.suspended || target.suspended || !config.corridors[route]?.active || !config.collection.active) throw new QuoteError('route_unavailable');
  if (!target.methods[method]) throw new QuoteError('method_unavailable');
  const currency = source.currency;
  const min = Number(convert(config.minAmount, 'EUR', currency, config, 'ceil'));
  if (!Number.isSafeInteger(amount) || amount < min) throw new QuoteError('below_minimum', { min, currency });
  const amountEur = Number(convert(amount, currency, 'EUR', config));
  const cap = Math.min(config.limits[account].transfer, config.countryLimits[from]?.[account]?.transfer ?? Infinity);
  const max = Number(convert(cap, 'EUR', currency, config));
  const feeEur = targetFee(amountEur, account, config);
  if (amount > max || feeEur === null) throw new QuoteError('above_maximum', { max, currency });

  const providers = eligibleProviders({ to, method, config, now });
  if (!providers.length) throw new QuoteError('pricing_unavailable', { problem: 'no_provider' });
  const principal = BigInt(amount);
  const base = convert(feeEur, 'EUR', currency, config, 'ceil');
  const input = { principal, currency, account, route, tax: target.tax, base, config, now };
  const [best] = providers.map((provider) => ({ provider, ...priceOn(provider, input) }))
    .sort((a, b) => (a.cost < b.cost ? -1 : a.cost > b.cost ? 1 : b.provider.reliability - a.provider.reliability));
  const receive = convert(principal - best.fx, currency, target.currency, config);
  return Object.freeze({
    id, account, route, from, to, method, currency, receiveCurrency: target.currency,
    amount, fee: Number(best.fee), total: Number(principal + best.fee), receive: Number(receive),
    rate: ratio(receive * 10n ** BigInt(config.currencies[currency].minor), principal * 10n ** BigInt(config.currencies[target.currency].minor)),
    fxMargin: Number(best.fx), targetFee: Number(base), feeReason: best.reason, amountEur,
    provider: best.provider.id, configVersion: config.version, createdAt: now, expiresAt: now + config.quoteTtlSeconds * 1000,
    internal: Object.freeze({
      costs: Object.fromEntries(Object.entries(best.costs).map(([k, v]) => [k, Number(v)])),
      cost: Number(best.cost), targetProfit: Number(best.target), revenue: Number(best.fee + best.fx), profit: Number(best.fee + best.fx - best.cost),
    }),
  });
}

// Costs, margins and provider names stay on the server.
export function publicQuote({ internal, provider, ...quote }) { return quote; }
export const quoteExpired = (quote, now) => now >= quote.expiresAt;

export function reconcile(quote, actualCost) {
  if (!Number.isSafeInteger(actualCost) || actualCost < 0) throw new Error('invalid_cost');
  return { estimated: quote.internal.cost, actual: actualCost, variance: actualCost - quote.internal.cost, profit: quote.internal.revenue - actualCost };
}
