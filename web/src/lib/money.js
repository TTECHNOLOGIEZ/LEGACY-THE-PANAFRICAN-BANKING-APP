// LEGACY sandbox money core. Amounts are integers in minor units (cents, or whole units for
// zero-decimal currencies). No floating-point value reaches an amount. Rates are ILLUSTRATIVE
// sandbox values carried over from the existing demo table. They are not live quotes.

export const CURRENCIES = {
  USD: { minor: 2 }, EUR: { minor: 2 }, GBP: { minor: 2 }, CAD: { minor: 2 }, AED: { minor: 2 },
  GHS: { minor: 2 }, NGN: { minor: 2 }, KES: { minor: 2 }, ZAR: { minor: 2 },
  JPY: { minor: 0 }, XOF: { minor: 0 }, XAF: { minor: 0 },
};

// Destination major units per 1 USD, as an exact fraction. Only currencies listed here are quotable.
export const SANDBOX_RATES = {
  EUR: { num: 92n, den: 100n },
  GBP: { num: 79n, den: 100n },
  CAD: { num: 138n, den: 100n },
  AED: { num: 367n, den: 100n },
  GHS: { num: 154n, den: 10n },
  NGN: { num: 1540n, den: 1n },
  KES: { num: 129n, den: 1n },
  ZAR: { num: 182n, den: 10n },
  JPY: { num: 151n, den: 1n },
};

export const MIN_SEND_CENTS = 100;           // $1.00
export const MAX_SEND_CENTS = 1_000_000_000; // $10,000,000.00 demo ceiling

const FEE_FLOOR = 50n;     // $0.50
const FEE_CAP = 25_000n;   // $250.00

function metaFor(code) {
  const meta = CURRENCIES[code];
  if (!meta) throw new Error(`Unknown currency ${code}.`);
  return meta;
}

function feeBasisPoints(cents) {
  return cents <= 1_000_000n ? 35n : cents <= 10_000_000n ? 20n : 10n;
}

// Parse decimal text such as "12.5" into integer minor units. Rejects signs, exponents and extra decimals.
export function parseMinor(text, code) {
  const { minor } = metaFor(code);
  const pattern = minor === 0 ? /^\d{1,12}$/ : new RegExp(`^\\d{1,12}(\\.\\d{1,${minor}})?$`);
  if (typeof text !== 'string' || !pattern.test(text)) {
    throw new Error(`Enter an amount in ${code} with at most ${minor} decimal places.`);
  }
  const [whole, fraction = ''] = text.split('.');
  const fractionMinor = minor ? BigInt(fraction.padEnd(minor, '0')) : 0n;
  return Number(BigInt(whole) * 10n ** BigInt(minor) + fractionMinor);
}

// Format integer minor units with thousands separators and currency-specific decimals.
export function formatMinor(minorUnits, code) {
  const { minor } = metaFor(code);
  if (!Number.isSafeInteger(minorUnits)) throw new Error('Amount must be an integer number of minor units.');
  const sign = minorUnits < 0 ? '-' : '';
  const digits = String(Math.abs(minorUnits)).padStart(minor + 1, '0');
  const whole = digits.slice(0, digits.length - minor).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const fraction = minor ? `.${digits.slice(-minor)}` : '';
  return `${sign}${whole}${fraction}`;
}

// Destination minor units for a net USD amount: round half up of net × rate, using exact integers.
export function receiveMinorFor(netCents, code) {
  const { minor } = metaFor(code);
  const rate = SANDBOX_RATES[code];
  if (!rate) throw new Error(`No illustrative rate is configured for ${code}.`);
  const numerator = BigInt(netCents) * rate.num * 10n ** BigInt(minor);
  const denominator = rate.den * 100n;
  return Number((2n * numerator + denominator) / (2n * denominator));
}

// Forward quote: how much arrives for a given USD send amount in cents.
export function quoteUsdTransfer(sendCents, code) {
  if (!Number.isSafeInteger(sendCents) || sendCents < MIN_SEND_CENTS || sendCents > MAX_SEND_CENTS) {
    throw new Error('Demo range: $1.00 to $10,000,000.00.');
  }
  const rate = SANDBOX_RATES[code];
  if (!rate) throw new Error(`No illustrative rate is configured for ${code}.`);
  const cents = BigInt(sendCents);
  const rawFee = (cents * feeBasisPoints(cents) + 5000n) / 10000n;
  const fee = rawFee < FEE_FLOOR ? FEE_FLOOR : rawFee > FEE_CAP ? FEE_CAP : rawFee;
  const net = cents - fee;
  return {
    sendCents,
    feeCents: Number(fee),
    netCents: Number(net),
    code,
    receiveMinor: receiveMinorFor(net, code),
    rate: { num: Number(rate.num), den: Number(rate.den), source: 'illustrative', indicative: true },
  };
}

// Reverse quote: the smallest USD send that delivers at least the target. Binary search over a
// monotone function, so no closed-form inverse can drift from the forward quote.
export function reverseUsdTransfer(targetMinor, code) {
  if (!Number.isSafeInteger(targetMinor) || targetMinor < 1) throw new Error('Enter a positive amount to receive.');
  if (quoteUsdTransfer(MAX_SEND_CENTS, code).receiveMinor < targetMinor) {
    throw new Error('That amount is above the demo ceiling.');
  }
  let low = MIN_SEND_CENTS;
  let high = MAX_SEND_CENTS;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (quoteUsdTransfer(mid, code).receiveMinor >= targetMinor) high = mid;
    else low = mid + 1;
  }
  return quoteUsdTransfer(low, code);
}
