import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import '@fontsource/marcellus/latin-ext-400.css';
import '@fontsource/marcellus/latin-400.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import './brand.css';
import './app.css';
import { followPointer } from './lib/pointer.js';
import App from './App.jsx';
import Wallet from './Wallet.jsx';
import Studio from './Studio.jsx';
import Nav from './components/Nav.jsx';
import Intro from './components/Intro.jsx';
import './motion.css';

const pages = Object.values(import.meta.glob('./pages/*.jsx', { eager: true }));
const primary = ['#journey', '#people', '#overview'];
const hiddenLegacyPaths = new Set(['#wallet', '#cards', '#vaults', '#budget', '#wealth', '#costs', '#archive', '#diagnostics', '#inbox', '#operations', '#reference', '#welcome']);
const labels = new Map([['', 'Home'], ['#studio', 'Send money'], ...pages.filter((p) => !hiddenLegacyPaths.has(p.path)).map((p) => [p.path, p.path === '#overview' ? 'Activity' : p.title])]);
const groups = [
  ['Send', ['#journey', '#studio', '#people', '#routes']],
  ['Manage', ['#overview', '#business', '#statements', '#account']],
];
const grouped = new Set(groups.flatMap(([, paths]) => paths));
const sections = [...groups, ['Workspace', [...labels.keys()].filter((path) => !grouped.has(path))]];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Root() {
  const [hash, setHash] = useState(location.hash);
  const [person, setPerson] = useState(null);
  const [records, setRecords] = useState([]);
  const [intro, setIntro] = useState(() => (calm() ? null : { run: 0 }));
  const [ready, setReady] = useState(calm);
  const active = labels.has(hash) ? hash : '';
  useEffect(() => {
    const navigate = () => setHash(location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(followPointer, []);
  const previous = useRef(hash);
  useEffect(() => {
    const changed = previous.current !== hash;
    previous.current = hash;
    document.title = `LEGACY | ${labels.get(active)}`;
    if (hash === '#method') document.getElementById('method')?.scrollIntoView();
    else if (changed) {
      window.scrollTo(0, 0);
      const visible = [...document.querySelectorAll('main h1')].find((h) => !h.closest('[hidden]'));
      if (visible) { visible.tabIndex = -1; visible.focus({ preventScroll: true }); }
    }
  }, [hash, active]);
  function start(recipient) { setPerson({ ...recipient }); location.hash = 'studio'; }
  function goHome(e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || calm()) return;
    e.preventDefault();
    if (intro) return;
    setReady(false);
    setIntro({ run: performance.now(), quick: true });
    // Change page once the doors have closed over it.
    setTimeout(() => { location.hash = ''; window.scrollTo(0, 0); }, 260);
  }
  return <MotionConfig reducedMotion='user'>
    {intro && <Intro key={intro.run} quick={intro.quick} onReveal={() => setReady(true)} onDone={() => setIntro(null)} />}
    {active && <i className='wipe' key={active} aria-hidden='true' />}
    <Nav active={active} primary={primary} sections={sections} labels={labels} onHome={goHome} />
    {!active && <App ready={ready} />}
    <div className='workspace' hidden={!active}>
      {active === '#wallet' && <Wallet />}
      <div hidden={active !== '#studio'}><Studio person={person} history={records} setHistory={setRecords} /></div>
      {pages.filter(({ path }) => !hiddenLegacyPaths.has(path)).map(({ default: Page, path, title }) => <main className='workspacePage' key={path} hidden={active !== path}>
        <small>Sandbox. No real transactions.</small><h1>{title}</h1>
        <div className='sheet glow'><Page start={start} records={records} active={active === path} /></div>
      </main>)}
    </div>
  </MotionConfig>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
