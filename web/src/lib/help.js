const rules = [
  ['cards', /\b(cards?|freeze|unfreeze|stolen|lost)\b/i],
  ['statements', /\b(statements?|export|download|receipts?)\b/i],
  ['vaults', /\b(goals?|sav(e|ing|ings)|vaults?)\b/i],
  ['costs', /\b(fees?|costs?|rates?|pricing|charges?)\b/i],
  ['studio', /\b(send|sending|transfers?|remittance)\b/i]
];
export function helpTopic(text) {
  return rules.find(([, pattern]) => pattern.test(text))?.[0];
}
