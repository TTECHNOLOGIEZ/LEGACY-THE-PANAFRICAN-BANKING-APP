import { useState } from 'react';
import './overview-panel.css';
export const path = '#overview';
export const title = 'Transfer overview';
const routes = {GHS:'Ghana', NGN:'Nigeria', KES:'Kenya'};
const money = (value, currency='USD') => (value/100).toLocaleString('en-US',{style:'currency',currency,currencyDisplay:'code'});
export default function Overview({records, active}) {
  const [code, select] = useState('');
  if (!active) return null;
  const rows = records.filter(r => !code || r.code === code);
  const sum = field => rows.reduce((total,r) => total+r[field],0);
  return <section className="lgPanel">
    <p>Session simulations · Cleared on reload</p>
    <div className="lgChoices">{['', ...Object.keys(routes)].map(c => <button key={c} aria-pressed={code===c} onClick={()=>select(c)}>{routes[c] || 'All routes'}</button>)}</div>
    <div aria-live="polite" className="lgFigures" key={code}>
      <div>Simulated volume<strong>{money(sum('cents'))}</strong></div>
      <div>Included fees<strong>{money(sum('fee'))}</strong></div>
      {code && <div>Estimated payout<strong>{money(sum('received'),code)}</strong></div>}
    </div>
    <a href="#studio">Simulate a transfer →</a>
    <h2>Where your money would go</h2>
    {rows.length ? Object.entries(routes).map(([c,name]) => {
      const amount = rows.filter(r=>r.code===c).reduce((n,r)=>n+r.cents,0);
      return amount > 0 && <div key={c}>{name} · {money(amount)}<div className="lgTrack"><i style={{width:`${100*amount/sum('cents')}%`}} /></div></div>;
    }) : <p>No simulations for this selection yet.</p>}
    <nav aria-label="Overview shortcuts">{['Wallet','Cards','Vaults','Budget','Business','Statements'].map(name => <a key={name} href={'#'+name.toLowerCase()}>{name} ↗</a>)}</nav>
  </section>;
}
