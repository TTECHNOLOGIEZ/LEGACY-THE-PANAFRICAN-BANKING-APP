// Transfer lifecycle, limits, duplicates, schedules and roles. Pure functions over plain records.
import { parseAmount } from './money.js';

const FLOW = {
  pending_approval: ['awaiting_payment', 'cancelled'],
  awaiting_payment: ['payment_collected', 'cancelled'],
  payment_collected: ['payout_submitted', 'in_review', 'refund_pending'],
  in_review: ['payout_submitted', 'refund_pending'],
  payout_submitted: ['completed', 'failed'],
  failed: ['refund_pending', 'payout_submitted'],
  refund_pending: ['refunded'],
  completed: [], refunded: [], cancelled: [],
};
// Money states move only on an authenticated provider event. Collecting a payment never completes a transfer.
const PROOF = { payment_collected: 'collection', completed: 'payout', failed: 'payout', refunded: 'collection' };
export const CLOSED = ['refunded', 'cancelled'];

export function advance(transfer, status, { event, at }) {
  if (transfer.status === status) return transfer;
  if (!FLOW[transfer.status]?.includes(status)) throw new Error('invalid_transition');
  if (PROOF[status] && !(event?.verified === true && event.source === PROOF[status])) throw new Error('unverified_event');
  return { ...transfer, status, history: [...transfer.history, { status, at }] };
}

// Same key returns the original record. Same key with different details is a conflict.
export function createTransfer(existing, { key, quote, recipient, details = {}, status = 'awaiting_payment', by, at }) {
  const previous = existing.find((t) => t.key === key);
  if (previous) {
    if (previous.quote.id !== quote.id || previous.recipient.id !== recipient.id) throw new Error('key_conflict');
    return { transfer: previous, created: false };
  }
  if (at >= quote.expiresAt) throw new Error('quote_expired');
  return { created: true, transfer: { key, reference: `LGY-${key.replace(/-/g, '').slice(0, 10).toUpperCase()}`, quote, recipient, details, by, status, createdAt: at, history: [{ status, at }] } };
}

export const DAY = 86400000;
const WINDOWS = { day: DAY, month: 30 * DAY, year: 365 * DAY };

// Pending transfers count. Pass every transfer made by the same verified person or organisation.
export function checkLimits({ transfers, amountEur, account, from, config, override = {}, now }) {
  const caps = { ...config.limits[account] };
  for (const extra of [config.countryLimits[from]?.[account] ?? {}, override]) {
    for (const [k, v] of Object.entries(extra)) caps[k] = extra === override ? v : Math.min(caps[k], v);
  }
  if (amountEur > caps.transfer) return { ok: false, limit: 'transfer', available: caps.transfer };
  for (const [name, span] of Object.entries(WINDOWS)) {
    const used = transfers.filter((t) => !CLOSED.includes(t.status) && t.createdAt > now - span).reduce((sum, t) => sum + t.quote.amountEur, 0);
    if (used + amountEur > caps[name]) return { ok: false, limit: name, available: Math.max(0, caps[name] - used) };
  }
  return { ok: true, enhanced: amountEur > config.enhancedCheckAbove };
}

const same = (a, b) => a.phone === b.phone && a.amount === b.amount;
export function findDuplicates(rows, recent = [], now = 0) {
  const past = recent.filter((t) => !CLOSED.includes(t.status) && t.createdAt > now - DAY).map((t) => ({ phone: t.recipient.phone, amount: t.quote.amount }));
  return rows.map((row, i) => rows.slice(0, i).some((r) => same(r, row)) || past.some((r) => same(r, row)));
}

// name,country,method,phone,amount with an optional header. Quoted fields may contain commas.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i <= text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === undefined) throw new Error('csv_quote');
      if (c === '"' && text[i + 1] === '"') { cell += c; i++; } else if (c === '"') quoted = false; else cell += c;
    } else if (c === '"' && !cell) quoted = true;
    else if (c === ',' || c === ';') { row.push(cell.trim()); cell = ''; }
    else if (c === '\n' || c === undefined) { row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (rows[0]?.[0].toLowerCase() === 'name') rows.shift();
  if (!rows.length) throw new Error('csv_empty');
  if (rows.length > 200) throw new Error('csv_too_long');
  return rows.map(([name = '', country = '', method = '', phone = '', amount = '']) => ({ name, country: country.toUpperCase(), method: method.toLowerCase(), phone, amount: parseAmount(amount) }));
}

// Spreadsheet apps run cells that start with these characters as formulas.
export const csvCell = (v) => { const s = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };

// Dates are YYYY-MM-DD. A monthly payment on the 31st falls on the last day of shorter months.
export function nextDates({ start, every, dates = [] }, count = 3, after = '') {
  if (every === 'custom') return [...new Set(dates)].filter((d) => d > after).sort().slice(0, count);
  const [y, m, d] = start.split('-').map(Number);
  const out = [];
  for (let i = 0; out.length < count && i < 1200; i++) {
    const date = every === 'weekly' ? new Date(Date.UTC(y, m - 1, d + 7 * i))
      : new Date(Date.UTC(y, m - 1 + i, Math.min(d, new Date(Date.UTC(y, m + i, 0)).getUTCDate())));
    const text = date.toISOString().slice(0, 10);
    if (text > after) out.push(text);
  }
  return out;
}

const CAN = { owner: ['prepare', 'approve', 'manage', 'view'], preparer: ['prepare', 'view'], approver: ['approve', 'view'], accountant: ['view'] };
export const ROLES = Object.keys(CAN);
export const can = (role, action) => Boolean(CAN[role]?.includes(action));
// Nobody approves a payment they prepared.
export const canApprove = (role, member, transfer) => can(role, 'approve') && transfer.status === 'pending_approval' && transfer.by !== member;
