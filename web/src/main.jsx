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

const pages = Object.values(import.meta.glob('./pages/*.jsx', { eager: true }));
const primary = [['', 'Home'], ['#wallet', 'Wallets'], ['#studio', 'Transfer studio']];
const tools = pages.map(p => [p.path, p.title]);

function Navigation({ active }) {
  const menu = useRef(null);
  const toggle = useRef(null);
  function close() { menu.current.open = false; }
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
  function link([path, label]) {
    return <a key={path} href={path || '#'} onClick={close} aria-current={active === path ? 'page' : undefined}>{label}</a>;
  }
  return <nav className="workspaceNav mast" aria-label="Sandbox">
    <Logo />{primary.map(link)}
    <details ref={menu} onKeyDown={e => {
      if (e.key === 'Escape') { close(); toggle.current.focus(); }
    }}>
      <summary ref={toggle}>All tools</summary>
      <div>{tools.map(link)}</div>
    </details>
  </nav>;
}

function Root() {
  const [hash, setHash] = useState(location.hash);
  const [person, setPerson] = useState(null);
  const [records, setRecords] = useState([]);
  // The draft survives in-app navigation only. No amount or recipient in the URL.
  const [estimate, setEstimate] = useState({ amount: '100', from: 'USD', to: 'GHS' });
  const active = [...primary, ...tools].find(([path]) => path === hash)?.[0] ?? '';
  useEffect(() => {
    const navigate = () => setHash(location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const previous = useRef(hash);
  useEffect(() => {
    const changed = previous.current !== hash;
    previous.current = hash;
    if (hash === '#method') document.getElementById('method')?.scrollIntoView();
    else if (changed) {
      window.scrollTo(0, 0);
      const heading = document.querySelector('main:not([hidden]) h1:not([hidden])');
      const visible = [...document.querySelectorAll('main h1')].find(h => !h.closest('[hidden]')) ?? heading;
      if (visible) { visible.tabIndex = -1; visible.focus({ preventScroll: true }); }
    }
  }, [hash]);
  function start(recipient) { setPerson({ ...recipient }); location.hash = 'studio'; }
  return <>
    <Navigation active={active} />
    {!active && <App estimate={estimate} setEstimate={setEstimate} start={start} />}
    {active === '#wallet' && <Wallet />}
    <div hidden={active !== '#studio'}><Studio person={person} history={records} setHistory={setRecords} /></div>
    {pages.map(({ default: Page, path, title }) => <main className="workspacePage" key={path} hidden={active !== path}>
      <small>LEGACY / SANDBOX · No real transactions</small><h1>{title}</h1>
      <Page start={start} records={records} active={active === path} />
    </main>)}
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
