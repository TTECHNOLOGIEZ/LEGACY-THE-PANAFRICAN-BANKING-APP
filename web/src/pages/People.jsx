import { useState } from 'react';
export const title = 'Recipients';
export const path = '#people';
const countries = { GHS: 'Ghana', KES: 'Kenya', NGN: 'Nigeria' };
const initial = [{ name: 'Ama', code: 'GHS' }, { name: 'Tomi', code: 'NGN' }, { name: 'Amani', code: 'KES' }];
export default function People({ start, records }) {
  const [people, setPeople] = useState(initial);
  const [search, setSearch] = useState('');
  const [status, report] = useState('');
  function add(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = data.get('nickname').trim().replace(/\s+/g, ' ');
    const code = data.get('currency');
    if (!/^[\p{L}][\p{L}\p{M} ’'-]{0,31}$/u.test(name)) return report('Use a fictional name with letters, spaces, apostrophes or hyphens.');
    if (people.some(p => p.name.toLowerCase() === name.toLowerCase() && p.code === code)) return report('Already saved for this currency.');
    setPeople([...people, { name, code }]);
    form.reset(); setSearch(''); report('Added for this session.');
  }
  const visible = people.filter(p => `${p.name} ${p.code} ${countries[p.code]}`.toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    <p>Use fictional names only. Refresh clears this list.</p>
    <form onSubmit={add} autoComplete="off">
      <label>Nickname <input required name="nickname" maxLength={32} /></label>
      <label>Destination <select name="currency">{Object.entries(countries).map(([code, name]) => <option key={code} value={code}>{name} · {code}</option>)}</select></label>
      <button>Add sample recipient</button>
    </form>
    <p role="status">{status}</p>
    <label>Find recipient <input type="search" value={search} onChange={e => setSearch(e.target.value)} /></label>
    {!visible.length && <p>No matching recipients.</p>}
    {visible.map(p => <article key={`${p.code}:${p.name}`}>
      <h2>{p.name} · {p.code}</h2>
      <button onClick={() => start(p)}>Start example for {p.name}</button>
      <button onClick={() => { setPeople(people.filter(x => x !== p)); report('Removed from list. History is unchanged.'); }}>Remove from list</button>
      {records.filter(r => r.person === p.name && r.code === p.code).map(r => <p key={r.id}>{r.id} · Simulation complete · {r.time}</p>)}
    </article>)}
  </>;
}
