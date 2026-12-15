import {useState} from 'react';
export const path='#business';
export const title='Business';
export default function Business(){
  const [rows,setRows]=useState([]);
  const [filter,setFilter]=useState('All');
  const outstanding=rows.reduce((n,r)=>r.closed?n:n+r.total,0);
  function add(event){
    event.preventDefault();
    const form=event.currentTarget;
    const values=new FormData(form);
    const hours=Number(values.get('hours'));
    const rate=Number(values.get('rate'));
    setRows([{id:`DRAFT-${rows.length+1}`,client:values.get('client'),hours,rate,total:hours*rate,closed:false},...rows]);
    setFilter('All');form.reset();
  }
  return <><p>Session-only estimates for sample clients. Nothing is sent or collected.</p>
    <h2 aria-live="polite">Open drafts · USD {outstanding}</h2>
    <form onSubmit={add}>
      <label>Sample client <select name="client"><option>Harbour Studio</option><option>Forest Workshop</option></select></label>
      <label>Hours <input type="number" min="1" max="500" name="hours" required defaultValue="8"/></label>
      <label>USD per hour <input type="number" min="1" max="10000" name="rate" required defaultValue="50"/></label>
      <button>Create draft</button>
    </form>
    <label>View invoices <select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Open</option><option>Closed</option></select></label>
    {rows.filter(r=>filter==='All'||r.closed===(filter==='Closed')).map(r=>{
      const text=`LEGACY SAMPLE ONLY — ${r.id}\n${r.client}\n${r.hours} hours × USD ${r.rate}\nBefore tax: USD ${r.total}\nNot a payment request.`;
      return <article key={r.id}><h2>{r.client} · {r.id}</h2><p>{r.hours} hours × USD {r.rate} = USD {r.total} before tax</p>
        <button onClick={()=>setRows(rows.map(x=>x.id===r.id?{...x,closed:!x.closed}:x))}>{r.closed?'Reopen':'Close'} draft</button>
        <a download={`${r.id}.txt`} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(text)}>Export sample</a></article>;
    })}</>;
}
