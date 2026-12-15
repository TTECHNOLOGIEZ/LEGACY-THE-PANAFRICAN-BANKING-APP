import { RATES } from './fees.js';

// USD demo only. Destinations have two decimal places. Round each leg half up.
export function simulate(input, code) {
  if (typeof input !== 'string' || !/^\d{1,7}(\.\d{1,2})?$/.test(input) || !['GHS','NGN','KES'].includes(code)) return null;
  const [whole, fraction = ''] = input.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (cents < 100 || cents > 100_000_000) return null;
  const bps = cents <= 1_000_000 ? 35 : cents <= 10_000_000 ? 20 : 10;
  const fee = Math.min(25000, Math.max(50, Math.floor((cents * bps + 5000) / 10000)));
  const rate = Math.round(RATES[code] * 100);
  return { cents, fee, code, received: Math.floor(((cents - fee) * rate + 50) / 100) };
}
