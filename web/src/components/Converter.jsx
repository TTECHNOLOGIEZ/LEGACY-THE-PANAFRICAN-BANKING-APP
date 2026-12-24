import { useState } from 'react';
import { RATES } from '../lib/fees.js';
import { useQuote } from '../lib/useQuote.js';

const codes = Object.keys(RATES);
const money = (value, currency) => new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'code' }).format(value);

export default function Converter() {
  const [amount, setAmount] = useState('500');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('GHS');
  const [turns, setTurns] = useState(0);
  const valid = /^\d+(?:\.\d{0,2})?$/.test(amount) && Number(amount) > 0 && Number(amount) <= 1000000000;
  const live = useQuote(valid ? Number(amount) : 0, from, to);
  const q = valid ? live : null;
  const options = codes.map((code) => <option key={code}>{code}</option>);
  function swap() { setFrom(to); setTo(from); setTurns(turns + 1); }
  return <section className='converter glow' aria-label='Illustrative transfer quote'>
    <div className='leg'>
      <label htmlFor='quote-amount'>You send</label>
      <input id='quote-amount' inputMode='decimal' autoComplete='off' value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={!valid} aria-describedby='amount-limit' />
      <select aria-label='From currency' value={from} onChange={(e) => setFrom(e.target.value)}>{options}</select>
    </div>
    <button type='button' className='swap' aria-label='Swap currencies' onClick={swap}>
      <svg viewBox='0 0 24 24' width='22' height='22' fill='none' stroke='currentColor' strokeWidth='1.8' style={{ transform: `rotate(${turns * 180}deg)` }} aria-hidden='true'><path d='M8 4v15M4 15l4 4 4-4M16 20V5M12 9l4-4 4 4' /></svg>
    </button>
    <div className='leg'>
      <span>They receive</span>
      <output aria-label='Estimated recipient amount'>{q ? money(q.received, to) : 'Enter an amount'}</output>
      <select aria-label='To currency' value={to} onChange={(e) => setTo(e.target.value)}>{options}</select>
    </div>
    {q && <dl>
      <div><dt>Example rate</dt><dd>1 {from} = {q.rate.toFixed(4)} {to}</dd></div>
      <div><dt>Fee</dt><dd>{money(q.fee, from)}</dd></div>
      <div><dt>Converted after the fee</dt><dd>{money(Math.max(0, Number(amount) - q.fee), from)}</dd></div>
    </dl>}
    <p id='amount-limit'>From 0.01 to 1 billion {from}, with up to two decimals. {live.live ? 'Checked against the quote API.' : 'Calculated on this device.'} No rate is reserved.</p>
  </section>;
}
