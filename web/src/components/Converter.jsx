import { useState } from 'react';
import { RATES } from '../lib/fees.js';
import { useQuote } from '../lib/useQuote.js';

const codes = Object.keys(RATES);
const money = (value, currency) => new Intl.NumberFormat('en', { style: 'currency', currency }).format(value);

export default function Converter() {
  const [amount, setAmount] = useState('250000');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('GHS');
  const valid = /^\d+(?:\.\d{0,2})?$/.test(amount) && Number(amount) > 0 && Number(amount) <= 1000000000;
  const live = useQuote(valid ? Number(amount) : 0, from, to);
  const q = valid ? live : null;
  const options = codes.map(code => <option key={code}>{code}</option>);
  return <section className="card converter" aria-label="Illustrative transfer quote">
    <span className={`live ${live.live ? 'on' : ''}`} aria-live="polite"><i />{live.live ? 'Served by API' : 'Local estimate'}</span>
    <div className="field"><label htmlFor="quote-amount">You send</label><div className="row">
      <input id="quote-amount" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} aria-invalid={!valid} aria-describedby="amount-limit" />
      <select aria-label="From currency" value={from} onChange={e => setFrom(e.target.value)}>{options}</select>
    </div></div>
    <p className="fine" id="amount-limit">Sandbox input range: 0.01–1 billion {from}, up to two decimal places. Not a payout limit.</p>
    <button type="button" className="swap" aria-label="Swap currencies" onClick={() => { setFrom(to); setTo(from); }}>⇅</button>
    <div className="field"><span>They receive</span><div className="row">
      <output aria-label="Estimated recipient amount">{q ? money(q.received, to) : '—'}</output>
      <select aria-label="To currency" value={to} onChange={e => setTo(e.target.value)}>{options}</select>
    </div></div>
    {q && <dl className="meta">
      <div><dt>Illustrative exchange rate</dt><dd>1 {from} = {q.rate.toFixed(4)} {to}</dd></div>
      <div><dt>Estimated fee</dt><dd>{money(q.fee, from)}</dd></div>
      <div><dt>Amount converted after fee</dt><dd>{money(Math.max(0, Number(amount) - q.fee), from)}</dd></div>
    </dl>}
    <details className="fine"><summary>How this estimate works</summary><p>We subtract the model fee before converting the remainder at a fixed example rate. If the fee exceeds the amount, the recipient estimate is zero.</p></details>
    <p className="fine">Sandbox only. No money is sent and no rate is reserved.</p>
  </section>;
}
