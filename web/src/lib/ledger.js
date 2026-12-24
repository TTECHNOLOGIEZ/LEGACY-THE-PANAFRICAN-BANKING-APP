// Balanced double-entry postings in integer minor units. Sandbox only: nothing here moves money.
// Each transfer debits the payer, credits the fee account and the FX clearing account in USD, then
// moves the receive amount from clearing to the recipient in the destination currency.

export function assertBalanced(postings) {
  const sums = new Map();
  for (const posting of postings) {
    if (!Number.isSafeInteger(posting.minor)) throw new Error('Postings must be integer minor units.');
    sums.set(posting.currency, (sums.get(posting.currency) ?? 0) + posting.minor);
  }
  for (const [currency, sum] of sums) {
    if (sum !== 0) throw new Error(`Unbalanced postings in ${currency}.`);
  }
  return true;
}

export function transferPostings(quote, { reference }) {
  const postings = [
    { reference, account: 'sandbox:payer', currency: 'USD', minor: -quote.sendCents },
    { reference, account: 'sandbox:fee-revenue', currency: 'USD', minor: quote.feeCents },
    { reference, account: 'sandbox:fx-clearing', currency: 'USD', minor: quote.netCents },
    { reference, account: 'sandbox:fx-clearing', currency: quote.code, minor: -quote.receiveMinor },
    { reference, account: 'sandbox:recipient', currency: quote.code, minor: quote.receiveMinor },
  ];
  assertBalanced(postings);
  return postings;
}

export function balanceOf(postings, account, currency) {
  return postings
    .filter((p) => p.account === account && p.currency === currency)
    .reduce((sum, p) => sum + p.minor, 0);
}
