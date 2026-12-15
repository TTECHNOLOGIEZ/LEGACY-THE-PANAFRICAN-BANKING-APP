// LEGACY fee engine. Pure + deterministic so it can be shared by web, edge and API.
// Rates are indicative mid-market placeholders; production pulls from the FX provider.
export const RATES = { USD: 1, EUR: 0.92, GBP: 0.79, GHS: 15.4, NGN: 1540, KES: 129, ZAR: 18.2, INR: 84.1, AUD: 1.52, CAD: 1.38, JPY: 151, AED: 3.67 };

// Tiered pricing: the more you send, the less you pay. Hard cap keeps large transfers cheap.
const TIERS = [
  { upTo: 10_000, pct: 0.0035 },
  { upTo: 100_000, pct: 0.002 },
  { upTo: 1_000_000, pct: 0.001 },
  { upTo: Infinity, pct: 0.0005 },
];
export const FEE_CAP_USD = 250;

export function legacyFeeUSD(amountUSD) {
  if (!(amountUSD > 0)) return 0;
  const tier = TIERS.find((t) => amountUSD <= t.upTo);
  return Math.min(Math.max(amountUSD * tier.pct, 0.5), FEE_CAP_USD);
}

// Typical bank: ~$45 wire fee + ~3% hidden FX markup.
export const bankFeeUSD = (a) => (a > 0 ? 45 + a * 0.03 : 0);

export function quote(amount, from, to) {
  const usd = amount / RATES[from];
  const feeUSD = legacyFeeUSD(usd);
  const rate = RATES[to] / RATES[from];
  const received = Math.max(usd - feeUSD, 0) * RATES[to];
  const savedUSD = Math.max(bankFeeUSD(usd) - feeUSD, 0);
  return { rate, fee: feeUSD * RATES[from], received, saved: savedUSD * RATES[from] };
}
