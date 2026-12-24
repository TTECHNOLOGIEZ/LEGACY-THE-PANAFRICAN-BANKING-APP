import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/ojuju';
import '@fontsource-variable/onest';
import './tokens.css';
import App from './App.jsx';
import Wallet from './Wallet.jsx';
import Studio from './Studio.jsx';
import Logo from './components/Logo.jsx';
import Intro from './components/Intro.jsx';
import Icon from './components/Icons.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import Concierge from './components/Concierge.jsx';
import './shell.css';
import './pages.css';

const pages = Object.values(import.meta.glob('./pages/*.jsx', { eager: true }));
const primary = [['#journey', 'Send', 'send'], ['#overview', 'Overview', 'overview'], ['#wallet', 'Wallets', 'wallet'], ['#studio', 'Transfer studio', 'studio']];
const labels = new Map([['', 'Home'], ...pages.map((p) => [p.path, p.title]), ['#wallet', 'Wallets'], ['#studio', 'Transfer studio']]);
const groups = [
  ['Transfers', ['#journey', '#studio', '#people', '#costs', '#routes', '#statements']],
  ['Money', ['#overview', '#wallet', '#cards', '#vaults', '#budget', '#wealth', '#business']],
];
const grouped = new Set(groups.flatMap(([, paths]) => paths));
const sections = [...groups, ['Workspace', [...labels.keys()].filter((path) => !grouped.has(path))]];
const wantsMotion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

function Navigation({ active, onBrand }) {
  const menu = useRef(null);
  const toggle = useRef(null);
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const results = sections
    .map(([name, paths]) => [name, paths.filter((path) => labels.has(path) && `${name} ${labels.get(path)} ${path}`.toLowerCase().includes(term))])
    .filter(([, paths]) => paths.length);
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
  const current = (path) => (active === path ? 'page' : undefined);
  return <nav className="shell" aria-label="Sandbox">
    <a className="brand" data-brand href="#" onClick={onBrand} aria-label="LEGACY home"><Logo /></a>
    <div className="primary">
      {primary.map(([path, name, icon]) => <a key={path} href={path} aria-current={current(path)}><Icon name={icon} /><span>{name}</span></a>)}
    </div>
    <div className="shellTools">
      <Concierge />
      <ThemeToggle />
      <details ref={menu} onToggle={(e) => { if (!e.currentTarget.open) setQuery(''); }} onKeyDown={(e) => {
        if (e.key === 'Escape') { close(); toggle.current.focus(); }
      }}>
        <summary ref={toggle}>All tools</summary>
        <div className="toolMenu">
          <input type="search" aria-label="Search banking tools" placeholder="Search tools" value={query} onChange={(e) => setQuery(e.target.value)} />
          {!results.length && <p role="status">No matching tools</p>}
          {results.map(([name, paths]) => <section key={name}><h2>{name}</h2>
            {paths.map((path) => <a key={path} href={path || '#'} onClick={close} aria-current={current(path)}>{labels.get(path)}</a>)}
          </section>)}
        </div>
      </details>
    </div>
  </nav>;
}

function Root() {
  const [hash, setHash] = useState(location.hash);
  const [person, setPerson] = useState(null);
  const [records, setRecords] = useState([]);
  const [intro, setIntro] = useState(() => (wantsMotion() ? { mode: 'load', id: 0 } : null));
  const [visit, setVisit] = useState(0);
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
      window.scrollTo({ top: 0, behavior: 'instant' });
      const visible = [...document.querySelectorAll('main h1')].find((h) => !h.closest('[hidden]'));
      if (visible) { visible.tabIndex = -1; visible.focus({ preventScroll: true }); }
    }
  }, [hash, active]);
  function start(recipient) { setPerson({ ...recipient }); location.hash = 'studio'; }

  // Remounting the landing page restarts its entrance, so the logo always returns to a fresh start.
  function goHome() {
    if (location.hash) location.hash = '';
    window.scrollTo({ top: 0, behavior: 'instant' });
    setVisit((n) => n + 1);
  }
  function onBrand(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (!wantsMotion()) goHome();
    else if (!intro) setIntro({ mode: 'return', id: Date.now() });
  }
  return <>
    {intro && <Intro key={intro.id} mode={intro.mode} onCovered={goHome} onDone={() => setIntro(null)} />}
    <Navigation active={active} onBrand={onBrand} />
    {!active && <App key={visit} />}
    {active === '#wallet' && <Wallet />}
    <div hidden={active !== '#studio'}><Studio person={person} history={records} setHistory={setRecords} /></div>
    {pages.map(({ default: Page, path, title, bare }) => <main className={bare ? 'barePage' : 'workspacePage'} key={path} hidden={active !== path}>
      {!bare && <><h1>{title}</h1><p className="sandboxNote">Sandbox. No real money moves.</p></>}
      <Page start={start} records={records} active={active === path} />
    </main>)}
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
