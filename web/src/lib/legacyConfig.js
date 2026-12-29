// Configurable LEGACY platform rules. Keep corridor, limits and pricing data separate from UI code.
export const PLATFORM_MODE = 'demo';
export const SUPPORTED_LOCALES = ['en', 'de', 'fr'];
export const SENDING_COUNTRIES = [
  { country: 'DE', currency: 'EUR', label: 'Germany' },
  { country: 'GB', currency: 'GBP', label: 'United Kingdom' },
  { country: 'US', currency: 'USD', label: 'United States' },
];
export const RECEIVING_COUNTRIES = [
  { country: 'KE', currency: 'KES', label: 'Kenya', providers: ['M-Pesa'] },
  { country: 'GH', currency: 'GHS', label: 'Ghana', providers: ['MTN MoMo'] },
  { country: 'NG', currency: 'NGN', label: 'Nigeria', providers: [] },
];
export const CORRIDORS = SENDING_COUNTRIES.flatMap((sender) => RECEIVING_COUNTRIES.map((receiver) => ({
  id: `${sender.country}-${receiver.country}`,
  fromCountry: sender.country,
  fromCurrency: sender.currency,
  toCountry: receiver.country,
  toCurrency: receiver.currency,
  active: receiver.providers.length > 0,
  payoutMethods: receiver.providers,
})));
export const ACCOUNT_LIMITS = {
  personal: { perTransfer: 2500, rolling24h: 5000, rolling30d: 15000, annual: 60000 },
  business: { perTransfer: 10000, rolling24h: 25000, rolling30d: 100000, annual: 500000 },
};
export const FEE_TIERS = {
  personal: [[25, 0.10], [50, 0.20], [100, 0.30], [250, 0.50], [500, 0.75], [1000, 0.99], [2500, 1.49]],
  business: [[100, 0.30], [500, 0.75], [1000, 0.99], [2500, 1.49], [5000, 1.99], [10000, 2.99]],
};
export const PROFIT_RULES = { targetContributionRate: 0.003, reducedMarginRate: 0.0015, promotionalMarginRate: 0, savingsReturnedToCustomer: 1 };
export const DEMO_NOTICE = 'Demo environment. No real money is transferred.';
export function activeCorridors() { return CORRIDORS.filter((corridor) => corridor.active); }
