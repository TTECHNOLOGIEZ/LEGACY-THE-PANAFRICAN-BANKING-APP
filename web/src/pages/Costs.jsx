import { useState } from 'react';
import { simulate } from '../lib/simulation.js';
import { RATES } from '../lib/fees.js';

export const path = '#costs';
export const title = 'Transfer costs';

export default function Costs() {
  const [amount, setAmount] = useState('100');
  const quotes = ['GHS', 'KES', 'NGN'].map(code => simulate(amount, code));
  const first = quotes[0];
  return <>
    <label>Send USD <input inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} /></label>
    {!first ? <p role="status">Enter 1 to 1000000 USD with up to two decimal places.</p> : <div aria-live="polite">
      <p>Fee: USD {(first.fee / 100).toFixed(2)} ({(100 * first.fee / first.cents).toFixed(3)}%).</p>
      <p>USD {((first.cents - first.fee) / 100).toFixed(2)} is converted at the example rate.</p>
      {quotes.map(({ code, received, cents }) => <article key={code}>
        <h2>{code} {(received / 100).toFixed(2)}</h2>
        Example rate: {RATES[code]} · After fees: {(received / cents).toFixed(4)} {code} per USD sent
      </article>)}
    </div>}
    <a href="#studio">Open transfer studio with its own amount</a>
  </>;
}
