import { useState } from 'react';

export const path = '#budget';
export const title = 'Session budget';
const usd = cents => `USD ${(cents / 100).toFixed(2)}`;

export default function Budget({ records, active }) {
  const [limit, setLimit] = useState('');
  if (!active) return null;
  const valid = /^[1-9]\d{0,8}$/.test(limit);
  const cap = valid ? Number(limit) * 100 : 0;
  const total = records.reduce((sum, row) => sum + row.cents, 0);
  const fees = records.reduce((sum, row) => sum + row.fee, 0);
  return <>
    <p>Transfer studio simulations only. This target resets on reload and does not block transfers.</p>
    <label>Session target (whole USD) <input inputMode="numeric" value={limit}
      aria-invalid={Boolean(limit && !valid)} onChange={e => setLimit(e.target.value)} /></label>
    <p>{usd(total)} simulated, including {usd(fees)} in fees.</p>
    <div role="status">
      {valid ? <>
        <progress aria-label="Budget used" max={cap} value={Math.min(cap, total)} />
        {usd(Math.abs(cap - total))} {total > cap ? 'over target' : 'remaining'}
      </> : 'Enter a target from 1 to 999,999,999.'}
    </div>
    {['GHS', 'KES', 'NGN'].map(code => {
      const rows = records.filter(row => row.code === code);
      if (!rows.length) return null;
      const amount = rows.reduce((sum, row) => sum + row.cents, 0);
      return <article key={code}>
        <h2>USD → {code}</h2>
        {usd(amount)} · {(100 * amount / total).toFixed(1)}% of simulated spending
      </article>;
    })}
    <a href="#studio">Open transfer studio</a>
  </>;
}
