import {useEffect, useState} from 'react';
export const title='Card lab';
export const path='#cards';
const units={USD:1,NGN:1000,KES:100,GHS:10,ZAR:20};
export default function Cards(){
  const [currency,choose]=useState('USD');
  const [limits,setLimits]=useState({});
  const [locked,lock]=useState(false);
  const [shown,reveal]=useState(false);
  const [events,record]=useState([]);
  const unit=units[currency];
  const limit=limits[currency] ?? 500*unit;
  const spent=events.reduce((sum,e)=>sum+(e.currency===currency && e.status==='Approved'?e.amount:0),0);
  const money=(n,c=currency)=>`${c} ${n.toLocaleString('en-US')}`;
  useEffect(()=>{
    if(!shown) return;
    const hide=()=>reveal(false);
    const timer=setTimeout(hide,15000);
    window.addEventListener('blur',hide);
    return ()=>{clearTimeout(timer);window.removeEventListener('blur',hide)};
  },[shown]);
  function test(amount){
    const status=locked?'Declined: frozen':spent+amount>limit?'Declined: over limit':'Approved';
    record([{currency,amount,status,time:new Date().toLocaleTimeString()},...events]);
  }
  return <div className="legacyDebit">
    <style>{`
      .legacyDebit{max-width:48rem;margin:auto;display:grid;gap:1rem}
      .legacyDebit .plastic{display:grid;gap:1.6rem;width:100%;max-width:26rem;padding:6%;box-sizing:border-box;background:repeating-radial-gradient(circle at 110% 100%,transparent 0 13px,#f8db881c 14px 15px),linear-gradient(125deg,#052e25,#007459);color:white;border:1px solid #d8b865;border-radius:22px;box-shadow:0 14px 26px #00382928;text-align:left}
      .legacyDebit .plastic:disabled{filter:grayscale(1);opacity:1}
      .legacyDebit .plastic strong{color:#ffe29b;letter-spacing:.12em}
      .legacyDebit .plastic code{font-size:clamp(13px,4vw,20px);color:white;background:none;padding:0}
      .legacyDebit .row{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;justify-content:space-between}
      .legacyDebit button,.legacyDebit select{min-height:44px;border-radius:12px;padding:.7rem;background:#005740;color:white;border:0;cursor:pointer}
      .legacyDebit input{width:100%;accent-color:#007459;min-height:44px}
      .legacyDebit li{padding:.8rem 0;border-bottom:1px solid #829c9044}
      @media(prefers-reduced-motion:no-preference){.legacyDebit .plastic{transition:transform .35s}.legacyDebit .plastic:is(:hover,:focus-visible):enabled{transform:perspective(750px) rotateY(-7deg) rotateX(5deg)}}
    `}</style>
    <h2>Virtual debit card</h2>
    <small>Simulation only · No card issued or money moved. Refresh to reset.</small>
    <button className="plastic" disabled={locked} aria-pressed={shown} onClick={()=>reveal(!shown)}>
      <span className="row"><strong>LEGACY</strong>{locked?'Frozen':currency+' · Debit'}</span>
      <code>{shown?'0000 0000 0000 0425':'•••• •••• •••• 0425'}</code>
      <span>{locked?'Demo card frozen':shown?'12/30 · CVV 000 · Hide details':'Reveal demo details for 15s'}</span>
    </button>
    <div className="row"><button onClick={()=>{reveal(false);lock(!locked)}}>{locked?'Unfreeze':'Freeze'} all currencies</button>
      <label>Wallet <select value={currency} onChange={e=>{choose(e.target.value);reveal(false)}}>{Object.keys(units).map(c=><option key={c}>{c}</option>)}</select></label>
    </div>
    <label>Session limit · {money(limit)}<input type="range" min="0" max={2000*unit} step={50*unit} value={limit} onChange={e=>setLimits({...limits,[currency]:Number(e.target.value)})}/></label>
    <div className="row"><span>Spent {money(spent)}</span><b>Remaining {money(Math.max(0,limit-spent))}</b></div>
    <div className="row">{[25,100,500].map(n=><button key={n} onClick={()=>test(n*unit)}>Test {money(n*unit)}</button>)}</div>
    <h3>Simulated transactions · All wallets</h3>
    <ol aria-live="polite">{!events.length && <li>No attempts yet. Try a test payment above.</li>}{events.map((e,i)=><li key={events.length-i} className="row"><small>{e.time}</small><b>{money(e.amount,e.currency)}</b>{e.status}</li>)}</ol>
  </div>;
}
