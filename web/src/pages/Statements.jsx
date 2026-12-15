import { useState } from 'react';

export const path = '#statements';
export const title = 'Statements';
const decimal = cents => (cents / 100).toFixed(2);

export default function Statements({ records, active }) {
  const [code, setCode] = useState('');
  const [day, setDay] = useState('');
  if (!active) return null;
  const rows = records.filter(r => (!code || r.code === code) && r.time.startsWith(day));
  const csv = ['Simulation reference,UTC,USD sent,USD fee,Currency,Sample payout',
    ...rows.map(r => [r.id, r.time, decimal(r.cents), decimal(r.fee), r.code, decimal(r.received)].join(','))
  ].join('\r\n');
  return <>
    <p>Simulations from this session only. Reloading clears them.</p>
    <label>Payout currency <select value={code} onChange={e => setCode(e.target.value)}>
      <option value="">All</option><option>GHS</option><option>KES</option><option>NGN</option>
    </select></label>
    <label>Date (UTC) <input type="date" value={day} onChange={e => setDay(e.target.value)} /></label>
    <button onClick={() => { setCode(''); setDay(''); }}>Clear filters</button>
    <p role="status">{rows.length} matches · USD {decimal(rows.reduce((sum, r) => sum + r.cents, 0))} sent in simulations</p>
    {rows.length > 0 && <a download="legacy-simulations.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}>Export matching rows without names</a>}
    {rows.map(r => <article key={r.id}>
      <h2>{r.id}</h2><time dateTime={r.time}>{r.time}</time>
      <p>USD {decimal(r.cents)} including USD {decimal(r.fee)} fee → {r.code} {decimal(r.received)}</p>
    </article>)}
  </>;
}
