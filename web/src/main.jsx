import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './live.css';
import App from './App.jsx';
import Wallet from './Wallet.jsx';
import Studio from './Studio.jsx';
import Logo from './components/Logo.jsx';
import './theme.css';
import './workspace.css';
import './navigation.css';
import './groups.css';

const pages = Object.values(import.meta.glob('./pages/*.jsx', { eager: true }));
const primary = [['#overview', 'Overview'], ['#wallet', 'Wallets'], ['#studio', 'Transfer studio']];
const labels = new Map([['', 'Home'], ...primary, ...pages.map(p => [p.path, p.title])]);
const groups = [
  ['Transfers', ['#studio', '#people', '#costs', '#routes', '#statements']],
  ['Money', ['#wallet', '#cards', '#vaults', '#budget', '#business']],
];
const grouped = new Set(groups.flatMap(([, paths]) => paths));
const sections = [...groups, ['Workspace', [...labels.keys()].filter(path => !grouped.has(path))]];

function Navigation({ active }) {
  const menu = useRef(null);
  const toggle = useRef(null);
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const results = sections.map(([name, paths]) => [name, paths.filter(path => labels.has(path) && `${name} ${labels.get(path)} ${path}`.toLowerCase().includes(term))]).filter(([, paths]) => paths.length);
  function close() { menu.current.open = false; setQuery(''); }
  useEffect(() => {
    function outside(e) { if (!menu.current.contains(e.target)) close(); }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, []);
  useEffect(close, [active]);
  function link(path) {
    return <a key={path} href={path || '#'} onClick={close} aria-current={active === path ? 'page' : undefined}>{labels.get(path)}</a>;
  }
  return <nav className="workspaceNav mast" aria-label="Sandbox">
    <Logo />{primary.map(([path]) => link(path))}
    <details ref={menu} onToggle={e => { if (!e.currentTarget.open) setQuery(''); }} onKeyDown={e => {
      if (e.key === 'Escape') { close(); toggle.current.focus(); }
    }}>
      <summary ref={toggle}>All tools</summary>
      <div className="toolMenu">
        <input type="search" aria-label="Search banking tools" placeholder="Search banking tools" value={query} onChange={e => setQuery(e.target.value)} />
        {!results.length && <p role="status">No matching tools</p>}
        {results.map(([name, paths]) => <section key={name}><h2>{name}</h2>{paths.map(link)}</section>)}
      </div>
    </details>
  </nav>;
}

function Root() {
  const [hash, setHash] = useState(location.hash);
  const [person, setPerson] = useState(null);
  const [records, setRecords] = useState([]);
  const active = labels.has(hash) ? hash : '';
  useEffect(() => {
    const navigate = () => setHash(location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const previous = useRef(hash);
  useEffect(() => {
    const changed = previous.current !== hash;
    previous.current = hash;
    document.title = `LEGACY | ${labels.get(active)}`;
    if (hash === '#method') document.getElementById('method')?.scrollIntoView();
    else if (changed) {
      window.scrollTo(0, 0);
      const visible = [...document.querySelectorAll('main h1')].find(h => !h.closest('[hidden]'));
      if (visible) { visible.tabIndex = -1; visible.focus({ preventScroll: true }); }
    }
  }, [hash, active]);
  function start(recipient) { setPerson({ ...recipient }); location.hash = 'studio'; }
  return <>
    <Navigation active={active} />
    {!active && <App />}
    {active === '#wallet' && <Wallet />}
    <div hidden={active !== '#studio'}><Studio person={person} history={records} setHistory={setRecords} /></div>
    {pages.map(({ default: Page, path, title }) => <main className="workspacePage" key={path} hidden={active !== path}>
      <small>LEGACY / SANDBOX · No real transactions</small><h1>{title}</h1>
      <Page start={start} records={records} active={active === path} />
    </main>)}
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
