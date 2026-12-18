import { useState } from 'react';
export const title = 'Saved statements';
export const path = '#archive';
const key = 'legacy:demo:statement:v1';
function read() {
  try {
    const rows = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(rows) || rows.length > 200 || !rows.every(r =>
      ['GHS', 'NGN', 'KES'].includes(r.code) && typeof r.time === 'string' &&
      Number.isFinite(Date.parse(r.time)) && [r.cents, r.fee, r.received].every(n => Number.isSafeInteger(n) && n >= 0))) return [];
    return rows;
  } catch { return []; }
}
export default function Archive({ records }) {
  const [rows, setRows] = useState(read);
  const [status, report] = useState('');
  function update(clear) {
    const next = clear ? [] : records.slice(0, 200).map(({ time, code, cents, fee, received }) => ({ time, code, cents, fee, received }));
    try {
      if (clear) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
      setRows(next);
      report(clear ? 'Snapshot removed.' : 'Snapshot saved.');
    } catch { report('Device storage unavailable. No changes saved.'); }
  }
  return <>
    <p>Save the latest 200 simulations without names. This replaces the previous snapshot. Anyone using this browser can view it after reload. Not proof of payment.</p>
    <button disabled={!records.length} onClick={() => update(false)}>Replace snapshot with this session</button>
    <button onClick={() => update(true)}>Clear saved snapshot</button>
    <p role="status">{status} {rows.length} saved</p>
    {rows.map((r, i) => <article key={i}>
      <time>{new Date(r.time).toLocaleString()}</time>
      <p>USD {(r.cents / 100).toFixed(2)} including {(r.fee / 100).toFixed(2)} fee → {r.code} {(r.received / 100).toFixed(2)}</p>
    </article>)}
  </>;
}
