// Default platform configuration. Plain data only: the admin portal edits a copy of this shape and nothing
// here needs a code change to adjust. Fees, limits and fixed costs are EUR cents. Percentages are basis points.
// Every provider, tariff and exchange rate below is ILLUSTRATIVE. None is a contract, partner or live price.
const EXPIRES = '2030-01-01T00:00:00Z';
const tariff = (fixed, bps) => ({ fixed, bps, expiresAt: EXPIRES });

export const DEFAULT_CONFIG = {
  version: 1,
  liveTransfers: false,
  quoteTtlSeconds: 600,
  currencies: {
    EUR: { minor: 2, perEur: '1' }, GBP: { minor: 2, perEur: '0.86' }, USD: { minor: 2, perEur: '1.09' },
    KES: { minor: 2, perEur: '140.6' }, GHS: { minor: 2, perEur: '16.8' }, NGN: { minor: 2, perEur: '1678' },
  },
  countries: {
    DE: { currency: 'EUR', send: true, dial: '49', city: 'Berlin', at: [13.4, 52.52] },
    GB: { currency: 'GBP', send: true, dial: '44', city: 'London', at: [-0.12, 51.5] },
    US: { currency: 'USD', send: true, dial: '1', city: 'New York', at: [-74, 40.71] },
    KE: { currency: 'KES', receive: true, dial: '254', digits: 9, city: 'Nairobi', at: [36.82, -1.29], tax: tariff(0, 0), methods: { mpesa: '^(7|1)', airtel: '^(73|78|10)' } },
    GH: { currency: 'GHS', receive: true, dial: '233', digits: 9, city: 'Accra', at: [-0.19, 5.56], tax: tariff(0, 0), methods: { mtn: '^(24|25|53|54|55|59)', telecel: '^(20|50)' } },
    NG: { currency: 'NGN', receive: true, dial: '234', digits: 10, city: 'Lagos', at: [3.38, 6.52], tax: tariff(0, 0), methods: { mtn: '^(70|80|81|90|91)' } },
  },
  // Routes hidden from customers until approved. Key: FROM-TO.
  corridors: Object.fromEntries(['DE', 'GB', 'US'].flatMap((a) => ['KE', 'GH', 'NG'].map((b) => [`${a}-${b}`, { active: true }]))),
  collection: { id: 'stripe', active: true, live: false, tariff: tariff(20, 0) },
  payouts: [
    { id: 'sandbox-a', name: 'Sandbox payout A', active: true, live: false, reliability: 98, countries: ['KE', 'GH', 'NG'], methods: ['mpesa', 'mtn', 'airtel', 'telecel'], tariff: tariff(10, 15) },
    { id: 'sandbox-b', name: 'Sandbox payout B', active: true, live: false, reliability: 97, countries: ['KE', 'GH'], methods: ['mpesa', 'mtn'], tariff: tariff(30, 5) },
  ],
  minReliability: 95,
  costs: { fx: tariff(0, 10), settlement: tariff(0, 2), risk: tariff(0, 10), operations: tariff(2, 0) },
  // [amount up to, target fee]
  fees: {
    personal: [[2500, 10], [5000, 20], [10000, 30], [25000, 50], [50000, 75], [100000, 99], [250000, 149]],
    business: [[10000, 30], [50000, 75], [100000, 99], [250000, 149], [500000, 199], [1000000, 299]],
  },
  minAmount: 100,
  margin: { targetBps: 30, reducedBps: 15, promoBps: 0, returnSavingsPct: 100, maxFxBps: 100, maxFeeBps: 600 },
  // { route, account, bps, approvedBy }
  marginExceptions: [],
  // { route?, account?, budget } with an optional approved loss budget in EUR cents
  zeroFee: [],
  limits: {
    personal: { transfer: 250000, day: 500000, month: 1500000, year: 6000000 },
    business: { transfer: 1000000, day: 2500000, month: 10000000, year: 50000000 },
  },
  // Lower caps by sending country. Same keys as limits.
  countryLimits: {},
  enhancedCheckAbove: 500000,
};

export const PURPOSES = ['family-support', 'education', 'healthcare', 'groceries', 'electricity', 'water', 'rent', 'transportation', 'housing-construction', 'business-support', 'community-projects'];
export const ORG_TYPES = ['private-payer', 'freelancer', 'sole-proprietor', 'company', 'partnership', 'association', 'church', 'foundation', 'other'];
export const LEGAL_FORMS = {
  DE: ['Einzelunternehmen', 'Freiberufler', 'GbR', 'UG', 'GmbH', 'AG', 'Eingetragener Verein (e.V.)', 'gGmbH', 'Stiftung'],
  GB: ['Sole trader', 'Partnership', 'LLP', 'Private limited company (Ltd)', 'PLC', 'Community interest company (CIC)', 'Charitable incorporated organisation (CIO)', 'Unincorporated association', 'Charitable trust'],
  US: ['Sole proprietorship', 'General partnership', 'LLP', 'LLC', 'C corporation', 'S corporation', 'Nonprofit corporation', 'Unincorporated association', 'Private foundation'],
};
export const GROUPS = ['employees', 'contractors', 'suppliers', 'beneficiaries', 'volunteers', 'other'];
// A registration number is never demanded from applicants who do not have one.
export const needsRegistrationNumber = (type) => ['company', 'foundation'].includes(type);
