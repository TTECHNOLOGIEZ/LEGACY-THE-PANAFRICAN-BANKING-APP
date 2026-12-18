import {useState} from 'react';
import './wallet.css';
import './overview.css';

const ledger={
 GHS:[['Accra Studio',8400],['Market',-320],['Transport',-85]],
 USD:[['Design invoice',2400],['Workspace',-180]],
 GBP:[['Client payment',1250],['Train',-46]],
 NGN:[['Lagos project',450000],['Supplies',-50000]],
 KES:[['Nairobi invoice',26000],['Travel',-3200]],
 ZAR:[['Consulting',9000],['Rent',-2800]]
};
const rates={GHS:12,USD:1,GBP:0.8,NGN:1500,KES:130,ZAR:18};
const codes=Object.keys(ledger);
const sum=rows=>rows.reduce((s,[,n])=>s+n,0);
const balance=c=>sum(ledger[c]);
const portfolio=codes.reduce((s,c)=>s+balance(c)/rates[c],0);

function Preview({code}){
 const [action,setAction]=useState('Exchange');
 const [amount,setAmount]=useState('100');
 const [to,setTo]=useState(code==='USD'?'GHS':'USD');
 const n=Number(amount);
 const valid=/^\d{1,9}(\.\d{1,2})?$/.test(amount)&&n>0;
 const debit=['Send','Exchange'].includes(action);
 return <div className="preview6">
  {['Send','Receive','Exchange','Request'].map(a=><button key={a} aria-pressed={action===a} onClick={()=>setAction(a)}>{a}</button>)}
  <p>Preview only · No payments or requests are sent.</p>
  <label>Amount ({code}) <input inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
  {action==='Exchange'&&<label>To <select value={to} onChange={e=>setTo(e.target.value)}>{codes.filter(c=>c!==code).map(c=><option key={c}>{c}</option>)}</select></label>}
  <p role="status">{!valid?'Enter a positive amount with up to two decimal places.':debit&&n>balance(code)?'Insufficient sample balance':action==='Request'?`Request for ${code} ${n.toFixed(2)} · Pending, balance unchanged`:<>{action==='Exchange'&&`Estimated credit: ${to} ${(n*rates[to]/rates[code]).toFixed(2)} · `}Projected {code} balance: {(balance(code)+(debit?-n:n)).toFixed(2)}</>}</p>
 </div>;
}

export default function Wallet(){
 const [code,select]=useState('GHS');
 const [hidden,hide]=useState(false);
 const [filter,setFilter]=useState('All');
 const [query,setQuery]=useState('');
 const money=(n,c=code)=>hidden?'••••':n.toLocaleString('en-GH',{style:'currency',currency:c,currencyDisplay:'code'});
 const rows=ledger[code];
 const incoming=sum(rows.filter(([,n])=>n>0));
 const outgoing=incoming-balance(code);
 const visible=rows.filter(([label,n])=>(filter==='All'||filter===(n>0?'In':'Out'))&&label.toLowerCase().includes(query.trim().toLowerCase()));
 const csv=['Sample activity,Currency,Amount',...visible.map(([label,n])=>`${label},${code},${n.toFixed(2)}`)].join('\r\n');
 return <main className="walletDemo">
  <style>{`.walletDemo .portfolio6{background:linear-gradient(120deg,#053b32,#006650);color:white;padding:1.4rem;border-radius:22px;border-top:3px solid #e3bd67;overflow-wrap:anywhere}.portfolio6 b{display:block;color:#ffe19a;font-size:clamp(1.4rem,5vw,2.6rem)}.walletDemo .tiles6{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;margin:1rem 0}.tiles6 button{border-radius:16px;min-height:84px;overflow-wrap:anywhere}.tiles6 button[aria-pressed=true]{background:#005442;color:white;box-shadow:inset 0 0 0 2px #e3bd67}.preview6{padding:1rem;border:1px solid #b49452;border-radius:16px;margin-block:1rem}.preview6 :is(input,select,button){min-height:44px;max-width:100%;box-sizing:border-box}.walletDemo progress{display:block;width:100%;accent-color:#006650}@media(prefers-reduced-motion:no-preference){.tiles6 button{transition:transform .2s}.tiles6 button:hover{transform:translateY(-3px)}}`}</style>
  <a href="#">← LEGACY home</a><p>Sample accounts only · No real funds</p><h1>My wallets</h1>
  <div className="portfolio6">Total portfolio<b>{money(portfolio,'USD')}</b>Fixed sample rates · Not live quotes</div>
  <button onClick={()=>hide(!hidden)}>{hidden?'Show':'Hide'} amounts</button>
  <div className="tiles6" role="group" aria-label="Currency">{codes.map(c=><button key={c} aria-label={c} aria-pressed={c===code} onClick={()=>{select(c);setQuery('')}}>{c}<br/>{money(balance(c),c)}</button>)}</div>
  <div className="accountSplit">
   <section key={code} aria-label="Wallet balance">Available balance<strong aria-live="polite">{money(balance(code))}</strong><a href="#studio">Simulate a transfer →</a></section>
   <aside aria-label="Cash flow"><h2>Cash flow</h2>
    {['In','Out'].map((label,i)=>{const value=i?outgoing:incoming;return <p key={label}>{label} · {money(value)}{!hidden&&<progress aria-label={label} value={value} max={incoming}/>}</p>})}
    {!hidden&&<meter aria-label="Share of income spent" max={incoming} value={outgoing}/>}
   </aside>
  </div>
  {!hidden&&<><details><summary>Compare wallets</summary>{codes.map(c=>{const ratio=1-balance(c)/sum(ledger[c].filter(([,n])=>n>0));return <p key={c}>{c} {balance(c).toFixed(2)} available · {(ratio*100).toFixed(1)}% spent <meter aria-label={`${c} share spent`} value={ratio}/></p>})}</details><Preview key={code} code={code}/></>}
  <h2>Activity</h2><label>Search by description<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
  {['All','In','Out'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}
  <ul>{visible.map(([label,n])=><li key={label}><span>{label}</span><b>{money(n)}</b></li>)}</ul>
  {!visible.length&&<p role="status">No matches. Try another filter or description.</p>}
  {!hidden&&visible.length>0&&<a download={`sample-${code}.csv`} href={'data:text/csv;charset=utf-8,'+encodeURIComponent(csv)}>Download filtered sample CSV</a>}
 </main>;
}
