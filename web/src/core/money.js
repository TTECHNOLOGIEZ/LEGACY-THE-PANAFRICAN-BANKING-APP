// Integer minor units only. Rates are decimal strings turned into exact fractions, so no float touches an amount.
export function fraction(text) {
  if (typeof text !== 'string' || !/^\d+(\.\d+)?$/.test(text) || !/[1-9]/.test(text)) throw new Error('invalid_rate');
  const [whole, part = ''] = text.split('.');
  return [BigInt(whole + part), 10n ** BigInt(part.length)];
}
export const ceilDiv = (n, d) => (n + d - 1n) / d;

export function parseAmount(text, minor = 2) {
  const clean = String(text).trim().replace(',', '.');
  if (!new RegExp(`^\\d{1,10}(\\.\\d{0,${minor}})?$`).test(clean)) return null;
  const [whole, part = ''] = clean.split('.');
  return Number(whole + part.padEnd(minor, '0'));
}

// Convert minor units between currencies at the mid rate. mode: 'floor' for payouts, 'ceil' for costs.
export function convert(value, from, to, config, mode = 'floor') {
  if (from === to) return BigInt(value);
  const a = config.currencies[from];
  const b = config.currencies[to];
  const [an, ad] = fraction(a.perEur);
  const [bn, bd] = fraction(b.perEur);
  const n = BigInt(value) * bn * ad * 10n ** BigInt(b.minor);
  const d = bd * an * 10n ** BigInt(a.minor);
  return mode === 'ceil' ? ceilDiv(n, d) : n / d;
}

// Decimal text of a ratio, truncated, for showing an exchange rate.
export function ratio(n, d, places = 4) {
  const scaled = String((BigInt(n) * 10n ** BigInt(places)) / BigInt(d)).padStart(places + 1, '0');
  return `${scaled.slice(0, -places)}.${scaled.slice(-places)}`;
}
