// Purpose catalogue and simulated receipts. A receipt is always labelled as a simulation.

export const PURPOSES = [
  { id: 'education', label: 'Education' },
  { id: 'healthcare', label: 'Healthcare payments' },
  { id: 'groceries', label: 'Groceries' },
  { id: 'electricity', label: 'Electricity' },
  { id: 'water', label: 'Water' },
  { id: 'rent', label: 'Rent' },
  { id: 'transportation', label: 'Transportation' },
  { id: 'family-support', label: 'Family support' },
  { id: 'housing-construction', label: 'Housing construction' },
  { id: 'business-support', label: 'Business support' },
  { id: 'community-projects', label: 'Community projects' },
];

export const SIMULATION_NOTICE = 'Simulation only. No money was sent and no payment provider was charged.';

export function purposeLabel(id) {
  const purpose = PURPOSES.find((p) => p.id === id);
  if (!purpose) throw new Error(`Unknown purpose ${id}.`);
  return purpose.label;
}

export function buildSimulatedReceipt({ reference, purpose, quote, createdAt }) {
  if (!reference || typeof createdAt !== 'string') throw new Error('A receipt needs a reference and a timestamp.');
  return {
    reference,
    status: 'simulated',
    simulated: true,
    notice: SIMULATION_NOTICE,
    purpose: purposeLabel(purpose),
    sendCents: quote.sendCents,
    feeCents: quote.feeCents,
    netCents: quote.netCents,
    receiveMinor: quote.receiveMinor,
    receiveCode: quote.code,
    rate: quote.rate,
    createdAt,
  };
}
