// Recipient checks. A registered name is only ever shown when a lookup source returned it.
export function checkPhone(input, country, config) {
  const { dial, digits, methods } = config.countries[country];
  let local = String(input).replace(/[\s().-]/g, '');
  if (local.startsWith('+')) {
    if (!local.startsWith(`+${dial}`)) return { ok: false, error: 'wrong_country' };
    local = local.slice(dial.length + 1);
  } else if (local.startsWith(`00${dial}`)) local = local.slice(dial.length + 2);
  else if (local.startsWith(dial) && local.length === dial.length + digits) local = local.slice(dial.length);
  local = local.replace(/^0/, '');
  if (!/^\d+$/.test(local) || local.length !== digits) return { ok: false, error: 'bad_phone' };
  const detected = Object.keys(methods).filter((id) => new RegExp(methods[id]).test(local));
  return { ok: true, phone: `+${dial}${local}`, detected };
}

// Published test numbers. Any other number answers 'unavailable', as a real provider without lookup would.
export const TEST_NUMBERS = { '+254700000001': 'TEST WANJIKU KAMAU', '+233240000001': 'TEST AMA MENSAH', '+2348000000001': 'TEST CHIDI OKAFOR' };
export const sandboxLookup = { simulated: true, lookup: async (phone) => TEST_NUMBERS[phone] ?? null };

export async function verifyName(provider, phone) {
  try {
    const name = await provider?.lookup(phone);
    return typeof name === 'string' && name.trim() ? { status: 'verified', name, simulated: Boolean(provider.simulated) } : { status: 'unavailable' };
  } catch { return { status: 'unavailable' }; }
}
