import {useEffect,useState} from 'react';
import {simulate} from './lib/simulation.js';
import Planning from './Planning.jsx';
import './studio.css';
const names={GHS:'Ama',KES:'Amani',NGN:'Tomi'};
const money=(n,c='USD')=>new Intl.NumberFormat('en',{style:'currency',currency:c,currencyDisplay:'code'}).format(n/100);
function lines(r){return [['Recipient',r.person],['Amount',money(r.cents)],['Fee',money(r.fee)],['After fees',money(r.cents-r.fee)],['Estimated payout',money(r.received,r.code)]];}
function Summary({item}){return <dl>{lines(item).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;}
function receipt(r){return 'data:text/plain;charset=utf-8,'+encodeURIComponent(['SIMULATION ONLY — NOT PROOF OF PAYMENT',r.id,r.time,...lines(r).map(row=>row.join(': ')),'No money moved.'].join('\n'));}
export default function Studio({person,history,setHistory}){
  const [recipient,select]=useState({name:'Ama',code:'GHS'});
  const [amount,setAmount]=useState('100');
  const [review,setReview]=useState(null);
  const [query,setQuery]=useState('');
  useEffect(() => {
    if (!person) return;
    const { code, name, amount: quotedAmount } = person;
    select({ code, name: name ?? names[code] });
    // Recipient selection alone should not overwrite the amount already entered.
    if (quotedAmount !== undefined) setAmount(quotedAmount);
    setReview(null);
  }, [person]);
  const quote=simulate(amount,recipient.code);
  function finish(){
    const item={...review,id:`DEMO-${history.length+1}`,time:new Date().toISOString()};
    setHistory([item,...history]);setReview(null);setQuery('');
  }
  function repeat(r){select({name:r.person,code:r.code});setAmount((r.cents/100).toFixed(2));setReview(null);document.getElementById('transfer-start').focus();}
  const matches=history.filter(r=>`${r.id} ${r.person} ${r.code} ${{GHS:'Accra',KES:'Nairobi',NGN:'Lagos'}[r.code]}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <main className="legacyStudio"><h1>Transfer studio</h1><p>Sandbox · Example rates only. Refresh clears this session. No money moves.</p>
    <a href="#people">Choose a saved sample recipient →</a>
    <section aria-live="polite"><h2 id="transfer-start" tabIndex={-1}>{review?'Review simulation':'Choose a recipient'}</h2>
    {review?<><Summary item={review}/><button onClick={()=>setReview(null)}>Edit</button><button onClick={finish}>Finish simulation</button></>:<form onSubmit={e=>{e.preventDefault();if(quote)setReview({...quote,person:recipient.name});}}>
      <label>Sample recipient<select value={recipient.code} onChange={e=>select({code:e.target.value,name:names[e.target.value]})}>{Object.entries(names).map(([key,name])=><option key={key} value={key}>{key===recipient.code?recipient.name:name} ({key})</option>)}</select></label>
      <label>Amount in USD<input inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} aria-invalid={!quote}/></label>
      {!quote&&<p>Enter 1 to 1000000 without commas, up to two decimal places.</p>}<button disabled={!quote}>Review example</button></form>}</section>
    <h2>Session history · {history.length}</h2><label>Find by reference, recipient, city or currency<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {!matches.length&&<p role="status">No examples to display.</p>}
    {matches.map(r=><details key={r.id}><summary>{r.id} · {r.person} · {money(r.cents)}</summary><time>{r.time}</time><Summary item={r}/><p>Simulation only. Not proof of payment.</p><a download={`${r.id}.txt`} href={receipt(r)}>Download simulation summary</a><button onClick={()=>repeat(r)}>Use these details again</button></details>)}
    <Planning/><details><summary>Session totals</summary><p>Modeled fees: {money(history.reduce((n,r)=>n+r.fee,0))}</p><p>Simulated volume: {money(history.reduce((n,r)=>n+r.cents,0))}</p>{Object.keys(names).map(c=><p key={c}>{c} {money(history.filter(r=>r.code===c).reduce((n,r)=>n+r.received,0),c)}</p>)}</details></main>;
}
