import { useState } from 'react';

export const path = '#inbox';
export const title = 'Inbox & help';

export default function Inbox({ records, active }) {
  const [read, setRead] = useState(new Set());
  if (!active) return null;
  const unread = records.filter(r => !read.has(r.id));
  return <>
    <h2>Session notices</h2>
    <p role="status">{unread.length} unread</p>
    {unread.length > 0 && <button onClick={() => setRead(new Set(records.map(r => r.id)))}>Mark all as read</button>}
    {!records.length && <p>Confirm a simulation in <a href="#studio">Transfer studio</a> to see it here.</p>}
    {records.map(r => <article key={r.id}>
      <h3>{r.id} · {r.code} simulation recorded</h3>
      <time dateTime={r.time}>{new Date(r.time).toLocaleString()}</time>{' '}
      {read.has(r.id) ? 'Read' : <button onClick={() => setRead(previous => new Set(previous).add(r.id))}>Mark {r.id} as read</button>}
    </article>)}
    <h2>Help</h2>
    <details><summary>Where is my payment?</summary><p>This sandbox cannot send money. A simulation reference is not proof of payment. For a real debit, contact your bank through its official app.</p></details>
    <details><summary>Why is my history empty?</summary><p>Reloading clears simulations. Save the sample receipt in <a href="#studio">Transfer studio</a> before leaving.</p></details>
    <details><summary>How are fees calculated?</summary><p>See the <a href="#method">calculation steps</a>. Rates are examples, not offers.</p></details>
  </>;
}
