import {useState} from 'react';
import './wallet.css';

const ledger = {
  GHS: [['Accra Studio',8400],['Market',-320],['Transport',-85]],
  USD: [['Design invoice',2400],['Workspace',-180]],
  GBP: [['Client payment',1250],['Train',-46]]
};
export default function Wallet(){
  const [code,select]=useState('GHS');
  const [hidden,hide]=useState(false);
  const [filter,setFilter]=useState('All');
  const rows=ledger[code];
  const format=new Intl.NumberFormat('en-GB',{style:'currency',currency:code,currencyDisplay:'code'});
  const money=n=>hidden?'••••':format.format(n);
  return <main className="walletDemo">
    <a href="#">← LEGACY home</a>
    <p>Sandbox · Sample data only. No sign-in, account creation or money movement.</p>
    <h1>My wallets</h1>
    {Object.keys(ledger).map(c=><button key={c} aria-pressed={c===code} onClick={()=>select(c)}>{c}</button>)}
    <section key={code} aria-label="Wallet balance">
      Available balance
      <strong aria-live="polite">{money(rows.reduce((sum,[,n])=>sum+n,0))}</strong>
      <button onClick={()=>hide(!hidden)}>{hidden?'Show':'Hide'} amounts</button>
    </section>
    <h2>Activity</h2>
    {['All','In','Out'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}
    <ul>{rows.filter(([,n])=>filter==='All'||(filter==='In'?n>0:n<0)).map(([label,n])=><li key={label}><span>{label}</span><b>{money(n)}</b></li>)}</ul>
  </main>;
}
