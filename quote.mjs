export function quote(input, partner = true) {
  if (typeof input !== 'string' || !/^\d{1,8}(\.\d{1,2})?$/.test(input)) throw Error('Enter a positive USD amount with at most two decimal places.');
  const [d, c = ''] = input.split('.');
  const usd = Number(d) * 100 + Number(c.padEnd(2, '0'));
  if (usd < 100 || usd > 1e9) throw Error('Demo range: $1 to $10 million.');
  // All values are minor units. Partner payments are separate from currency conversion.
  const commission = partner ? Math.min(100, Math.floor(usd / 1_000_000)) : 0;
  return { usd, eur: Math.floor((usd * 92 + 50) / 100), commission };
}
