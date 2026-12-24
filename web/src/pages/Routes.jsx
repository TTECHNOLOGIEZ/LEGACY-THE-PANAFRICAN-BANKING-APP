import {useState,useEffect} from 'react';
import {simulate} from '../lib/simulation.js';
export const path='#routes';
export const title='Route map';
const destinations={GHS:['Ghana','Accra',270,148,'Ama','Kojo'],NGN:['Nigeria','Lagos',280,145,'Ada','Tobi'],KES:['Kenya','Nairobi',380,169,'Wema','Kamau']};
export default function Routes(){
 const [code,choose]=useState('GHS');
 const [country,city,x,y,...names]=destinations[code];
 const [name,pick]=useState('Ama');
 const [search,find]=useState('');
 const [amount,setAmount]=useState('100');
 const [method,setMethod]=useState('Mobile money');
 const [step,go]=useState(0);
 const [recent,save]=useState([]);
 const [ref,setRef]=useState('');
 const [balance,setBalance]=useState(100000);
 useEffect(()=>{
  if(step!==2&&step!==3)return;
  const timer=setTimeout(()=>go(step+1),1200);
  return ()=>clearTimeout(timer);
 },[step]);
 function select(c,n=destinations[c][4]){choose(c);pick(n);find('')}
 const cents=Math.round(Number(amount)*100);
 const valid=/^\d{1,4}(\.\d{1,2})?$/.test(amount)&&cents>=100&&cents<=balance;
 const rate=simulate('100',code).received/9950;
 const summary=valid?`${name} · ${city}, ${country} · ${method}\nUSD ${(cents/100).toFixed(2)} including USD 0.50 fee · 1 USD ≈ ${rate.toFixed(3)} ${code}\nPayout: ${code} ${(simulate(amount,code).received/100).toFixed(2)} · Estimated ${method==='Bank'?'1 business day':'5 minutes'}`:'';
 const matches=names.filter(n=>n.toLowerCase().includes(search.trim().toLowerCase()));
 function confirm(){
  const id='DEMO-'+crypto.randomUUID();
  setRef(id);save([{id,name,code,text:`LEGACY SIMULATION — NOT PROOF OF PAYMENT\n${id}\n${new Date().toISOString()}\n${summary}`},...recent]);go(2);
 }
 return <div className="send7">
 <style>{`.send7{max-width:42rem;margin:auto;display:grid;gap:12px;overflow-wrap:anywhere}.send7 :is(button,input,select){box-sizing:border-box;max-width:100%;min-height:44px;padding:10px;border-radius:12px;margin:3px}.send7 button{background:#00543f;color:white;border:1px solid #cbac62}.send7 button[aria-pressed=true]{background:#ffe19a;color:#00392a}.send7 button:disabled{opacity:.5}.send7 .quote7{white-space:pre-line;background:linear-gradient(125deg,#00382d,#00634d);color:white;padding:20px;border-radius:18px;border-top:3px solid #dfb965;line-height:1.8}.send7 progress{width:100%;accent-color:#007654}`}</style>
 <h2>Cross-border transfer</h2><small>Sandbox only · Fictional recipients and rates · No money moves</small>
 {step===0&&<>
 <label>Destination <select value={code} onChange={e=>select(e.target.value)}>{Object.entries(destinations).map(([c,d])=><option key={c} value={c}>{d[0]} · {c}</option>)}</select></label>
 <div>{Object.entries(destinations).map(([c,d])=><button key={c} aria-pressed={c===code} onClick={()=>select(c)}>{d[1]}</button>)}</div>
 <svg className="routeMap" viewBox="0 0 450 220" width="100%" aria-hidden="true"><path d="M0 165H450M270 0V220" stroke="#71978b" strokeDasharray="3 4"/><text x="24" y="29">New York</text><path className="routeArc" key={code} pathLength="1" d={`M48 43 Q175 0 ${x} ${y}`} fill="none" stroke="#00654c" strokeWidth="3"/><circle cx="48" cy="43" r="4"/>{Object.entries(destinations).map(([c,d])=><circle key={c} cx={d[2]} cy={d[3]} r={code===c?6:3} fill="#a76a12"/>)}<text x={x} y={y+29} textAnchor="middle">{city}</text></svg>
 {recent.length>0&&<div>Recent: {recent.slice(0,3).map(r=><button key={r.id} onClick={()=>select(r.code,r.name)}>{r.name}</button>)}</div>}
 <label>Saved recipients <input type="search" value={search} onChange={e=>find(e.target.value)}/></label>
 <div>{matches.map(n=><button key={n} aria-pressed={name===n} onClick={()=>pick(n)}>{n}</button>)}{!matches.length&&'No matches'}</div>
 <label>Delivery <select value={method} onChange={e=>setMethod(e.target.value)}><option>Mobile money</option><option>Bank</option></select></label>
 <label>USD amount · ${(balance/100).toFixed(2)} available <input inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)}/></label></>}
 {step===1&&<h3>Review transfer</h3>}
 {step<2&&<div className="quote7" role="status">{summary||'Enter at least USD 1 within your demo balance, with at most two decimals.'}</div>}
 {step===0&&<button disabled={!valid||!matches.includes(name)} onClick={()=>go(1)}>Review transfer</button>}
 {step===1&&<><button onClick={()=>go(0)}>Edit</button><button onClick={confirm}>Confirm simulation</button></>}
 {step>=2&&<><progress aria-label="Transfer progress" value={step-1} max="3"/><div role="status">{['Checking details','Routing demo payment','Simulation complete'][step-2]} · {ref}</div></>}
 {step===4&&<button onClick={()=>{setBalance(balance-cents);go(0)}}>New transfer</button>}
 {recent.slice(step===2||step===3?1:0).map(r=><a key={r.id} download={r.id+'.txt'} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(r.text)}>Download demo receipt · {r.name} · {r.id.slice(-6)}</a>)}
 </div>;
}
