import {useState} from 'react';
export const title='Card lab';
export const path='#cards';
export default function Cards(){
  const [locked,lock]=useState(false);
  const [limit,setLimit]=useState(500);
  const [events,record]=useState([]);
  const spent=events.reduce((n,e)=>n+(e.status==='Approved demo'?e.amount:0),0);
  function test(amount){
    const status=locked?'Frozen':amount+spent>limit?'Over session limit':'Approved demo';
    record([{amount,status},...events]);
  }
  return <><p>Independent card scenario. No card is issued. Refresh to reset.</p>
    <section style={{background:locked?'#374841':'#00654c',color:'white',padding:28,borderRadius:22,maxWidth:400,marginBlock:24}}>
      LEGACY · VIRTUAL DEMO<h2>{locked?'Frozen':'Ready to simulate'}</h2><p>USD {spent} used of {limit}</p>
    </section>
    <button onClick={()=>lock(!locked)}>{locked?'Resume':'Freeze'} demo</button>
    <label>Session limit (USD) <input type="range" min="0" max="2000" step="50" value={limit} onChange={e=>setLimit(Number(e.target.value))}/></label>
    <p>Remaining: USD {Math.max(0,limit-spent)}</p>
    {[25,100,500].map(n=><button key={n} onClick={()=>test(n)}>Test USD {n}</button>)}
    <h2>Attempts</h2><ol aria-live="polite">{events.map((e,i)=><li key={events.length-i}>USD {e.amount} · {e.status}</li>)}</ol></>;
}
