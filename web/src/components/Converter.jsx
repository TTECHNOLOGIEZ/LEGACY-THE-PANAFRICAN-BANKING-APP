import { RATES } from '../lib/fees.js';
import { simulate } from '../lib/simulation.js';
import { useQuote } from '../lib/useQuote.js';

const codes = Object.keys(RATES);
const money = (value, currency) => new Intl.NumberFormat('en', { style: 'currency', currency }).format(value);

export default function Converter({ estimate, setEstimate, start }) {
  const { amount, from, to } = estimate;
  const change = patch => setEstimate(current => ({ ...current, ...patch }));
  const value = Number(amount);
  const valid = /^\d+(?:\.\d{0,2})?$/.test(amount) && value > 0 && value <= 1_000_000_000;
  const local = useQuote(valid ? value : 0, from, to);
  const q = valid ? local : null;
  // Keep the calculator's broader range; the editable USD studio has its own limits.
  const draft = valid && from === 'USD' && simulate(String(value), to);
  const options = codes.map(code => <option key={code}>{code}</option>);
  const hint = !valid ? `Enter 0.01 to 1 billion ${from} without commas, up to two decimal places.`
    : !draft ? 'Estimate only. To try the studio, choose 1–1,000,000 USD to GHS, NGN or KES.'
    : 'Edit the example before you review it. No money moves.';
  return <section className="card converter desk" aria-label="Illustrative transfer quote">
    <div className="deskTitle"><strong>Transfer estimate</strong><span>{local.live ? 'API example' : 'Local example'}</span></div>
    <div className="field"><label htmlFor="quote-amount">You send</label><div className="row">
      <input id="quote-amount" inputMode="decimal" autoComplete="off" value={amount} onChange={e => change({ amount: e.target.value })} aria-invalid={!valid} aria-describedby="amount-limit" />
      <select aria-label="From currency" value={from} onChange={e => change({ from: e.target.value })}>{options}</select>
    </div></div>
    <div className="deskSeam">
      <button type="button" className="swap" aria-label="Swap currencies" onClick={() => change({ from: to, to: from })}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="1.8"><path d="M3 8l5-5 5 5M8 3v15M21 16l-5 5-5-5M16 21V6"/></svg>
      </button>
    </div>
    <div className="field receive"><span>They receive</span><div className="row">
      <output aria-label="Estimated recipient amount" aria-live="polite">{q ? money(q.received, to) : '—'}</output>
      <select aria-label="To currency" value={to} onChange={e => change({ to: e.target.value })}>{options}</select>
    </div></div>
    <dl className="meta">
      <div><dt>Fee included</dt><dd>{q ? money(q.fee, from) : '—'}</dd></div>
      <div><dt>Converted after fee</dt><dd>{q ? money(Math.max(0, value - q.fee), from) : '—'}</dd></div>
      <div><dt>Example rate</dt><dd>{q ? `1 ${from} = ${q.rate.toFixed(4)} ${to}` : '—'}</dd></div>
    </dl>
    {q && q.fee >= value && <p className="deskWarning">The example fee uses up this amount. Nothing would arrive.</p>}
    <button type="button" className="continueQuote" disabled={!draft} aria-describedby="amount-limit"
      onClick={() => start({ code: draft.code, amount: String(draft.cents / 100) })}>
      Continue in studio <span aria-hidden="true">→</span>
    </button>
    <p id="amount-limit" className={!valid ? 'deskWarning' : ''} role="status">{hint}</p>
    <details className="fine"><summary>How this estimate works</summary>
      <p>The example fee is deducted before conversion at a fixed illustrative rate. The calculator accepts 0.01 to 1 billion {from}, not a real transfer limit. No rate is reserved.</p>
    </details>
  </section>;
}
