import { useState } from 'react';
import './wallet.css';
import './overview.css';

const ledger = {
  GHS: [['Accra Studio', 8400], ['Market', -320], ['Transport', -85]],
  USD: [['Design invoice', 2400], ['Workspace', -180]],
  GBP: [['Client payment', 1250], ['Train', -46]],
};

function totals(rows) {
  const incoming = rows.reduce((sum, [, n]) => sum + Math.max(n, 0), 0);
  const outgoing = rows.reduce((sum, [, n]) => sum - Math.min(n, 0), 0);
  return { incoming, outgoing, balance: incoming - outgoing };
}

function Overview() {
  return <details>
    <summary>Compare wallets</summary>
    <p>Bars show the share of income spent in each currency. No conversion is applied.</p>
    {Object.entries(ledger).map(([code, rows]) => {
      const { balance, incoming, outgoing } = totals(rows);
      const ratio = incoming ? outgoing / incoming : null;
      return <p key={code}>
        {code} {balance.toFixed(2)} available · {ratio === null ? 'No income' : <>
          {(ratio * 100).toFixed(1)}% spent{' '}
          <meter aria-label={`${code} share spent`} value={ratio} max={Math.max(1, ratio)} />
        </>}
      </p>;
    })}
  </details>;
}

export default function Wallet() {
  const [code, select] = useState('GHS');
  const [hidden, hide] = useState(false);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const rows = ledger[code];
  const format = new Intl.NumberFormat('en-GB', { style: 'currency', currency: code, currencyDisplay: 'code' });
  const money = n => hidden ? '••••' : format.format(n);
  const { incoming, outgoing, balance } = totals(rows);
  const visible = rows.filter(([label,n]) =>
    (filter === 'All' || (filter === 'In' ? n > 0 : n < 0)) &&
    label.toLowerCase().includes(query.trim().toLowerCase())
  );
  const csv = ['Sample activity,Currency,Amount', ...visible.map(([label,n]) => `${label},${code},${n.toFixed(2)}`)].join('\r\n');

  return <main className="walletDemo">
    <a href="#">← LEGACY home</a>
    <p>Sample accounts only · No real funds</p>
    <h1>My wallets</h1>
    <div role="group" aria-label="Currency">
      {Object.keys(ledger).map(c => <button key={c} aria-pressed={c===code} onClick={() => { select(c); setQuery(''); }}>{c}</button>)}
    </div>
    <div className="accountSplit">
      <section key={code} aria-label="Wallet balance">
        Available balance
        <strong aria-live="polite">{money(balance)}</strong>
        <button onClick={() => hide(!hidden)}>{hidden?'Show':'Hide'} amounts</button>
      </section>
      <aside aria-label="Cash flow">
        <h2>Cash flow</h2>
        <p>In · {money(incoming)}</p><p>Out · {money(outgoing)}</p>
        {!hidden && <meter aria-label="Share of income spent" min="0" max={incoming} value={outgoing} />}
        <a href="#studio">Simulate a transfer →</a>
      </aside>
    </div>
    {!hidden && <Overview />}
    <h2>Activity</h2>
    <label>Search by description<input type="search" value={query} onChange={e=>setQuery(e.target.value)} /></label>
    {['All','In','Out'].map(f => <button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}
    <ul>{visible.map(([label,n]) => <li key={label}><span>{label}</span><b>{money(n)}</b></li>)}</ul>
    {!visible.length && <p role="status">No matches. Try another filter or description.</p>}
    {!hidden && visible.length > 0 && <a download={`sample-${code}.csv`} href={'data:text/csv;charset=utf-8,'+encodeURIComponent(csv)}>Download filtered sample CSV</a>}
  </main>;
}
