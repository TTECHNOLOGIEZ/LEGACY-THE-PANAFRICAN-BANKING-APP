import React from 'react';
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
const groups = [
  ['Transfers', ['#people', '#costs', '#routes', '#statements']],
  ['Money', ['#cards', '#vaults', '#budget', '#business']],
];
const grouped = new Set(groups.flatMap(([, paths]) => paths));
const sections = [...groups, ['Workspace', pages.map(p => p.path).filter(p => !grouped.has(p))]];
const labels = new Map([...primary, ...pages.map(p => [p.path, p.title])]);

function Navigation({ active }) {
  const menu = React.useRef(null);
  const toggle = React.useRef(null);
  function close() { menu.current.open = false; }
  function link(path) {
    return labels.has(path) && <a key={path} href={path || '#'} onClick={close}
      aria-current={active === path ? 'page' : undefined}>{labels.get(path)}</a>;
  }
  React.useEffect(close, [active]);
  return <nav className="workspaceNav" aria-label="Sandbox">
    <Logo />
    {primary.map(([path]) => link(path))}
    <details ref={menu} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) close();
    }} onKeyDown={e => {
      if (e.key === 'Escape') { close(); toggle.current.focus(); }
    }}>
      <summary ref={toggle}>All tools</summary>
      <div className="toolMenu">{sections.map(([name, paths]) => <section key={name}>
        <h2>{name}</h2>{paths.map(link)}
      </section>)}</div>
    </details>
  </nav>;
}

function Root() {
  const [hash, setHash] = React.useState(location.hash);
  const [person, setPerson] = React.useState(null);
  const [records, setRecords] = React.useState([]);
  const active = labels.has(hash) ? hash : '';
  React.useEffect(() => {
    const navigate = () => setHash(location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const previous = React.useRef(hash);
  React.useEffect(() => {
    const changed = previous.current !== hash;
    previous.current = hash;
    document.title = `LEGACY | ${labels.get(active)}`;
    if (hash === '#method') document.getElementById('method')?.scrollIntoView();
    else if (changed) {
      window.scrollTo(0, 0);
      const heading = [...document.querySelectorAll('main h1')].find(h => !h.closest('[hidden]'));
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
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
