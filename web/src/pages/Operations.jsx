import {useState} from 'react';
import {simulate} from '../lib/simulation.js';
export const title='Operations';
export const path='#operations';
const api=import.meta.env.VITE_API_URL || 'https://legacy-api-jsq7.onrender.com';
export default function Operations({records}){
  const [status,setStatus]=useState('Not checked');
  const [exceptions,onlyExceptions]=useState(false);
  async function check(){
    setStatus('Checking…');
    try {
      const result=await fetch(`${api}/health`,{cache:'no-store',signal:AbortSignal.timeout(12000)});
      setStatus(result.ok && (await result.json()).ok===true?'Responded OK':'Unexpected response');
    } catch {setStatus('No response within this check. Retry after a cold start.');}
  }
  const rows=records.map(r=>{
    const expected=simulate((r.cents/100).toFixed(2),r.code);
    return {...r,matched:expected?.received===r.received && expected?.fee===r.fee};
  });
  return <><p>Current browser session only. This is not a staff console or a settlement report.</p>
    <h2>Quote API</h2><button onClick={check} disabled={status==='Checking…'}>Check service</button><p role="status">{status}</p>
    <h2>Simulation review</h2><p>{rows.length} examples · {rows.filter(r=>!r.matched).length} differences</p>
    <p>Recalculates each example with the current local fee model, not an independent bank record.</p>
    <button aria-pressed={exceptions} onClick={()=>onlyExceptions(!exceptions)}>{exceptions?'Show all':'Differences only'}</button>
    {!rows.length&&<p><a href="#studio">Create a simulation to review</a></p>}
    {rows.filter(r=>!exceptions||!r.matched).map(r=><article key={r.id}>{r.id} · USD {(r.cents/100).toFixed(2)} → {r.code} · {r.matched?'Matches model':'Review required'}</article>)}</>;
}
