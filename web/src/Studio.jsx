import { useState } from 'react';
import { simulate } from './lib/simulation.js';
import './studio.css';

const recipients = { GHS: 'Ama · Accra', KES: 'Amani · Nairobi', NGN: 'Tomi · Lagos' };
const money = (cents, currency = 'USD') => new Intl.NumberFormat('en', {style:'currency', currency, currencyDisplay:'code'}).format(cents / 100);

function Summary({ item }) {
  return <dl>{[['Recipient',recipients[item.code]],['Amount',money(item.cents)],['Fee',money(item.fee)],['After fees',money(item.cents-item.fee)],['Estimated payout',money(item.received,item.code)]].map(([term,value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>;
}

export default function Studio() {
  const [amount,setAmount] = useState('100');
  const [code,setCode] = useState('GHS');
  const [review,setReview] = useState(null);
  const [history,setHistory] = useState([]);
  const [query,setQuery] = useState('');
  const [frozen,setFrozen] = useState(false);
  const [monthly,setMonthly] = useState(100);
  const [hours,setHours] = useState(8);
  const quote = simulate(amount,code);
  const matches = history.filter(item => `${recipients[item.code]} ${item.code}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <main className="legacyStudio">
    <small>LEGACY / SANDBOX</small><h1>Transfer studio</h1>
    <p>Sample recipients and fixed example rates. No money moves. Refreshing clears this session.</p>
    <section aria-live="polite">
      {!review ? <form onSubmit={e=>{e.preventDefault(); if(quote) setReview(quote);}}>
        <label>Sample recipient<select value={code} onChange={e=>setCode(e.target.value)}>{Object.entries(recipients).map(([key,name])=><option key={key} value={key}>{name} ({key})</option>)}</select></label>
        <label>Amount in USD<input inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} aria-invalid={!quote}/></label>
        {!quote && <p>Enter 1 to 1000000 with up to two decimal places, without commas.</p>}
        <button disabled={!quote}>Review example</button>
      </form> : <><h2>Review simulation</h2><Summary item={review}/><button onClick={()=>setReview(null)}>Edit</button><button onClick={()=>{setHistory(items=>[review,...items]);setReview(null);setQuery('');}}>Finish simulation</button></>}
    </section>
    <h2>Session history · {history.length}</h2>
    <label>Find by recipient, city or currency<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {!matches.length && <p>{history.length?'No matching examples.':'Complete a simulation to see a summary.'}</p>}
    {matches.map((item,index)=><details key={history.length-history.indexOf(item)}><summary>{recipients[item.code]} · {money(item.cents)}</summary><Summary item={item}/><p>Simulation only. Not proof of payment.</p></details>)}
    <h2>Planning tools</h2>
    <details><summary>Sample card · {frozen?'Frozen':'Active'}</summary><p>Demo only. No card is issued.</p><button onClick={()=>setFrozen(!frozen)}>{frozen?'Unfreeze':'Freeze'} sample card</button></details>
    <details><summary>Savings goal · USD 1,200</summary><label>Monthly contribution · {money(monthly*100)}<input type="range" min="25" max="600" step="25" value={monthly} onChange={e=>setMonthly(Number(e.target.value))}/></label><p>{Math.ceil(1200/monthly)} months from zero, without interest.</p></details>
    <details><summary>Business · Estimate an invoice</summary><label>Hours at USD 50/hour · {hours}<input type="range" min="1" max="160" value={hours} onChange={e=>setHours(Number(e.target.value))}/></label><p>Before tax: {money(hours*5000)}</p></details>
    <details><summary>Session totals</summary><p>Modeled fees: {money(history.reduce((sum,item)=>sum+item.fee,0))}</p><p>Simulated volume: {money(history.reduce((sum,item)=>sum+item.cents,0))}</p></details>
  </main>;
}
