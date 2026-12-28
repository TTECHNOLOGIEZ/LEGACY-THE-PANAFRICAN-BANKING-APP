import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from './config.js';
import { advance, canApprove, checkLimits, createTransfer, csvCell, DAY, findDuplicates, nextDates, parseCsv } from './transfers.js';
import { checkPhone, sandboxLookup, verifyName } from './recipients.js';
import { receiptPdf } from './pdf.js';

const quote = { id: 'q1', amount: 5000, amountEur: 5000, expiresAt: 1000 };
const recipient = { id: 'r1', phone: '+254700000001' };
const make = (extra) => createTransfer([], { key: 'abc-123-def-456', quote, recipient, by: 'm1', at: 1, ...extra }).transfer;
const proof = (source, verified = true) => ({ at: 2, event: { source, verified } });

test('collecting a payment does not complete a transfer', () => {
  const paid = advance(make(), 'payment_collected', proof('collection'));
  assert.throws(() => advance(paid, 'completed', proof('collection')), /invalid_transition/);
  const sent = advance(paid, 'payout_submitted', { at: 3 });
  assert.throws(() => advance(sent, 'completed', proof('collection')), /unverified_event/);
  assert.throws(() => advance(sent, 'completed', proof('payout', false)), /unverified_event/);
  assert.equal(advance(sent, 'completed', proof('payout')).status, 'completed');
});
test('a failed payout can be refunded once', () => {
  let t = advance(make(), 'payment_collected', proof('collection'));
  t = advance(t, 'payout_submitted', { at: 3 });
  t = advance(t, 'failed', proof('payout'));
  t = advance(t, 'refund_pending', { at: 4 });
  t = advance(t, 'refunded', proof('collection'));
  assert.equal(advance(t, 'refunded', proof('collection')), t);
  assert.throws(() => advance(t, 'payout_submitted', { at: 5 }));
});
test('the same key never creates a second transfer', () => {
  const t = make();
  const again = createTransfer([t], { key: t.key, quote, recipient, at: 5 });
  assert.equal(again.created, false);
  assert.equal(again.transfer, t);
  assert.throws(() => createTransfer([t], { key: t.key, quote: { ...quote, id: 'q2' }, recipient, at: 5 }), /key_conflict/);
  assert.throws(() => make({ at: 1000 }), /quote_expired/);
});
test('limits include pending transfers and roll', () => {
  const now = 100 * DAY;
  const sent = (amountEur, ago, status = 'awaiting_payment') => ({ quote: { amountEur }, status, createdAt: now - ago });
  const check = (transfers, amountEur = 200000, extra = {}) => checkLimits({ transfers, amountEur, account: 'personal', from: 'DE', config: DEFAULT_CONFIG, now, ...extra });
  assert.equal(check([], 250001).limit, 'transfer');
  assert.equal(check([sent(200000, 1), sent(100000, 2)]).ok, true);
  assert.deepEqual(check([sent(200000, 1), sent(150000, 2)]), { ok: false, limit: 'day', available: 150000 });
  assert.equal(check([sent(200000, 1), sent(150000, 2, 'refunded')]).ok, true);
  assert.equal(check([sent(400000, DAY)]).ok, true);
  assert.equal(check(Array.from({ length: 7 }, (_, i) => sent(200000, (i + 2) * DAY))).limit, 'month');
  assert.equal(check([], 200000, { override: { transfer: 1000 } }).limit, 'transfer');
  assert.equal(check([], 200000, { config: { ...DEFAULT_CONFIG, countryLimits: { DE: { personal: { transfer: 5 } } } } }).limit, 'transfer');
});
test('CSV import and duplicate detection', () => {
  const rows = parseCsv('name,country,method,phone,amount\r\n"Doe, Jane",ke,MPESA,+254700000001,50\nB,KE,mpesa,+254700000002,50.5\nC,KE,mpesa,+254700000001,50');
  assert.equal(rows[0].name, 'Doe, Jane');
  assert.equal(rows[1].amount, 5050);
  assert.deepEqual(findDuplicates(rows), [false, false, true]);
  assert.deepEqual(findDuplicates(rows, [{ ...make(), createdAt: 10 }], 20), [true, false, true]);
  assert.throws(() => parseCsv(' '), /csv_empty/);
  assert.throws(() => parseCsv('"open'), /csv_quote/);
  assert.equal(csvCell('=1+1'), '"\'=1+1"');
});
test('schedules handle short months and custom dates', () => {
  assert.deepEqual(nextDates({ start: '2027-01-31', every: 'monthly' }), ['2027-01-31', '2027-02-28', '2027-03-31']);
  assert.deepEqual(nextDates({ start: '2027-01-01', every: 'weekly' }, 2, '2027-01-01'), ['2027-01-08', '2027-01-15']);
  assert.deepEqual(nextDates({ every: 'custom', dates: ['2027-05-02', '2027-01-02', '2027-01-02'] }), ['2027-01-02', '2027-05-02']);
});
test('nobody approves their own payment', () => {
  const t = make({ status: 'pending_approval' });
  assert.equal(canApprove('approver', 'm2', t), true);
  assert.equal(canApprove('owner', 'm1', t), false);
  assert.equal(canApprove('accountant', 'm2', t), false);
});
test('phones are normalised and names never invented', async () => {
  const phone = (v, c = 'KE') => checkPhone(v, c, DEFAULT_CONFIG);
  for (const v of ['0700 000 001', '+254 700 000001', '254700000001', '00254700000001']) assert.equal(phone(v).phone, '+254700000001');
  assert.equal(phone('+233240000001').error, 'wrong_country');
  assert.equal(phone('123').error, 'bad_phone');
  assert.deepEqual(phone('0240000001', 'GH').detected, ['mtn']);
  assert.equal((await verifyName(sandboxLookup, '+254700000001')).status, 'verified');
  assert.deepEqual(await verifyName(sandboxLookup, '+254711111111'), { status: 'unavailable' });
  assert.deepEqual(await verifyName({ lookup: async () => { throw new Error(); } }, 'x'), { status: 'unavailable' });
});
test('receipt PDF has correct offsets', () => {
  const pdf = receiptPdf({ title: 'Beleg', notice: 'Demo', rows: [['Gebühr (€)', '0,99 €']] });
  assert.ok([...pdf].every((c) => c.charCodeAt(0) < 128));
  assert.equal(pdf.slice(Number(pdf.match(/startxref\n(\d+)/)[1])).startsWith('xref'), true);
  assert.ok(pdf.includes('\\200'));
});
