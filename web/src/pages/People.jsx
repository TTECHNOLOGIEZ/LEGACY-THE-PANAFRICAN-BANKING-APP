import {useState} from 'react';
export const title='Recipients';
export const path='#people';
export default function People({start,records}) {
  const [people,setPeople]=useState([{name:'Ama',code:'GHS'},{name:'Tomi',code:'NGN'},{name:'Amani',code:'KES'}]);
  const [search,setSearch]=useState('');
  function add(e){
    e.preventDefault();
    const form=e.currentTarget;
    const data=new FormData(form);
    const name=data.get('nickname').trim();
    const code=data.get('currency');
    if(!name || people.some(p=>p.name.toLowerCase()===name.toLowerCase() && p.code===code)) return;
    setPeople([...people,{name,code}]); form.reset(); setSearch('');
  }
  return <><p>Use fictional nicknames only. Entries disappear on refresh. Each nickname and currency pair must be unique.</p>
    <form onSubmit={add}><label>Nickname <input name="nickname" required maxLength={32} pattern=".*\S.*"/></label>
      <label>Currency <select name="currency"><option>GHS</option><option>KES</option><option>NGN</option></select></label><button>Add sample recipient</button></form>
    <label>Find recipient <input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    {people.filter(p=>`${p.name} ${p.code}`.toLowerCase().includes(search.toLowerCase())).map(p=>{
      const matches=records.filter(r=>r.person===p.name && r.code===p.code);
      return <article key={p.name+p.code}><h2>{p.name} · {p.code}</h2><button onClick={()=>start(p)}>Start example for {p.name}</button>
        <button onClick={()=>setPeople(people.filter(x=>x!==p))}>Remove from list</button>
        {matches.map(r=><p key={r.id}>{r.id} · Reviewed → Simulation complete · {r.time}</p>)}</article>;
    })}</>;
}
