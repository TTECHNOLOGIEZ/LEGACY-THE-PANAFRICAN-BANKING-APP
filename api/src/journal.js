export function journal({ cents, fee, received, code }) {
  if (![cents, fee, received].every(Number.isSafeInteger) || fee < 0 || cents <= fee || received <= 0)
    throw new RangeError('Invalid minor units');
  if (!['GHS', 'KES', 'NGN'].includes(code)) throw new RangeError('Unsupported currency');
  const rows = [
    ['sender', 'USD', -cents], ['fees', 'USD', fee], ['clearing', 'USD', cents - fee],
    ['clearing', code, -received], ['recipient', code, received],
  ];
  return Object.freeze(rows.map(([account, currency, delta]) => Object.freeze({ account, currency, delta })));
}
