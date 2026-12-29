import { ACCOUNT_LIMITS, FEE_TIERS, PROFIT_RULES } from './legacyConfig.js';

export function targetFee(amount, accountType = 'personal') {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const tiers = FEE_TIERS[accountType] || FEE_TIERS.personal;
  return tiers.find(([limit]) => amount <= limit)?.[1] ?? tiers.at(-1)[1];
}
export function limitFor(accountType = 'personal', key = 'perTransfer') {
  return ACCOUNT_LIMITS[accountType]?.[key] ?? ACCOUNT_LIMITS.personal[key];
}
export function quoteSustainability({ principal, accountType = 'personal', collectionCost = 0, payoutCost = 0, fxCost = 0, taxCost = 0, settlementCost = 0, riskAllowance = 0, operationalCost = 0, routeAvailable = false }) {
  const fee = targetFee(principal, accountType);
  const costs = collectionCost + payoutCost + fxCost + taxCost + settlementCost + riskAllowance + operationalCost;
  const targetProfit = principal * PROFIT_RULES.targetContributionRate;
  const contributionProfit = fee - costs;
  return { fee, costs, targetProfit, contributionProfit, sustainable: routeAvailable && contributionProfit >= targetProfit, disclosed: true };
}
