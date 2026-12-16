import { legacyFeeUSD, bankFeeUSD } from './fees.js';

// Cost of sending `usd` under the sandbox fee model vs a typical bank wire model
// ($45 flat + 3% FX markup). Both are illustrative; `share` drives bar widths.
export function compareCosts(usd) {
  if (!(usd > 0) || !Number.isFinite(usd)) return null;
  const legacy = legacyFeeUSD(usd);
  const bank = bankFeeUSD(usd);
  const round = (v) => Math.round(v * 100) / 100;
  return { legacy: round(legacy), bank: round(bank), saved: round(Math.max(bank - legacy, 0)), share: bank ? legacy / bank : 0 };
}

// Maps scroll progress (0..1) to one of `count` timeline steps.
export function stepAt(progress, count) {
  if (!(count > 0)) return 0;
  const p = Math.min(Math.max(Number(progress) || 0, 0), 1);
  return Math.min(count - 1, Math.floor(p * count));
}
