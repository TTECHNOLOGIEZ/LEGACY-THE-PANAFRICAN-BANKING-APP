import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {quote} from './quote.mjs';
import './style.css';
const money = (n,c) => new Intl.NumberFormat('en-US',{style:'currency',currency:c}).format(n/100);
function Studio(){
 const [amount,setAmount]=useState('1000000'), [partner,setPartner]=useState(true);
 let q,error;
 try { q=quote(amount,partner); } catch(e) { error=e.message; }
 return <main>
  <header><svg aria-hidden="true" viewBox="0 0 40 40"><path d="M8 4v28h27M17 4v19h18"/></svg> LEGACYZ <small>TRANSFER STUDIO</small></header>
  <section><article><p>01 / CROSS-BORDER QUOTE</p><h1>Know what<br/>arrives.</h1><div>Explore a simulated US dollar transfer to the euro area.</div></article>
  <aside><p>USD → EUR　 /　SANDBOX</p><label htmlFor="amount">You send · USD</label><input id="amount" inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} aria-invalid={!!error} aria-describedby="limits"/>
  <div aria-live="polite">{error || <><span>Recipient gets · EUR</span><strong>{money(q.eur,'EUR')}</strong></>}</div>
  <hr/><div>Illustrative rate · 1 USD = 0.92 EUR</div><div>Customer fee · $0.00</div>
  <label><input type="checkbox" checked={partner} onChange={e=>setPartner(e.target.checked)}/> Model partner-funded commission</label>{q&&<div>Paid separately by partner: {money(q.commission,'USD')}</div>}
  <hr/><div id="limits"><b>No daily or weekly caps set by LEGACYZ.</b><p>This is a simulated quote, not approval to transfer funds. The demo accepts $1 to $10 million per quote. Partner limits and verification may apply to a real transfer.</p></div>
  </aside></section><footer>Simulation only · No deposits, accounts or transfers. Rates and commissions are illustrative.</footer>
 </main>;
}
createRoot(document.getElementById('root')).render(<Studio/>);
