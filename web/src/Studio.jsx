import { useState } from 'react';
import { simulate } from './lib/simulation.js';
import Planning from './Planning.jsx';
import './studio.css';

const recipients = { GHS: 'Ama · Accra', KES: 'Amani · Nairobi', NGN: 'Tomi · Lagos' };
const money = (cents, currency = 'USD') => new Intl.NumberFormat('en', {style:'currency', currency, currencyDisplay:'code'}).format(cents / 100);

function lines(item) {
  return [['Recipient', recipients[item.code]], ['Amount', money(item.cents)], ['Fee', money(item.fee)], ['After fees', money(item.cents-item.fee)], ['Estimated payout', money(item.received,item.code)]];
}
function Summary({item}) {
  return <dl>{lines(item).map(([term,value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>;
}
function receipt(item) {
  const text = ['LEGACY SIMULATION ONLY — NOT PROOF OF PAYMENT', item.id, item.time, ...lines(item).map(row=>row.join(': ')), 'No money moved.'].join('\n');
  return 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
}
export default function Studio() {
  const [amount,setAmount] = useState('100');
  const [code,setCode] = useState('GHS');
  const [review,setReview] = useState(null);
  const [history,setHistory] = useState([]);
  const [query,setQuery] = useState('');
  const quote = simulate(amount,code);
  const matches = history.filter(item => `${item.id} ${recipients[item.code]} ${item.code}`.toLowerCase().includes(query.trim().toLowerCase()));
  function finish() {
    const item = {...review, id:`DEMO-${history.length+1}`, time:new Date().toISOString()};
    setHistory([item,...history]);
    setReview(null);
    setQuery('');
  }
  function repeat(item) {
    setAmount((item.cents/100).toFixed(2));
    setCode(item.code);
    setReview(null);
    document.getElementById('transfer-start').focus();
  }
  return <main className="legacyStudio">
    <small>LEGACY / SANDBOX</small><h1>Transfer studio</h1>
    <p>Sample recipients and fixed example rates. No money moves. Refreshing clears this session.</p>
    <section aria-live="polite">
      <h2 id="transfer-start" tabIndex={-1}>{review?'Review simulation':'Choose a recipient'}</h2>
      {!review ? <form onSubmit={e=>{e.preventDefault(); if(quote) setReview(quote);}}>
        <label>Sample recipient<select value={code} onChange={e=>setCode(e.target.value)}>{Object.entries(recipients).map(([key,name])=><option key={key} value={key}>{name} ({key})</option>)}</select></label>
        <label>Amount in USD<input inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} aria-invalid={!quote}/></label>
        {!quote && <p>Enter 1 to 1000000 with up to two decimal places, without commas.</p>}
        <button disabled={!quote}>Review example</button>
      </form> : <><Summary item={review}/><button onClick={()=>setReview(null)}>Edit</button><button onClick={finish}>Finish simulation</button></>}
    </section>
    <h2 aria-live="polite">Session history · {history.length}</h2>
    <label>Find by reference, recipient, city or currency<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {!matches.length && <p role="status">{history.length?'No matching examples.':'Complete a simulation to see a summary.'}</p>}
    {matches.map(item=><details key={item.id}>
      <summary>{item.id} · {recipients[item.code]} · {money(item.cents)}</summary>
      <time dateTime={item.time}>{new Date(item.time).toLocaleString()}</time>
      <Summary item={item}/><p>Simulation only. Not proof of payment.</p>
      <a download={`${item.id}.txt`} href={receipt(item)}>Download simulation summary</a>
      <button onClick={()=>repeat(item)}>Use these details again</button>
    </details>)}
    <Planning />
    <details><summary>Session totals</summary><p>Modeled fees: {money(history.reduce((sum,item)=>sum+item.fee,0))}</p><p>Simulated volume: {money(history.reduce((sum,item)=>sum+item.cents,0))}</p>
      {Object.entries(recipients).map(([key,label])=><p key={key}>{label}: {money(history.filter(item=>item.code===key).reduce((sum,item)=>sum+item.received,0),key)}</p>)}
    </details>
  </main>;
}
