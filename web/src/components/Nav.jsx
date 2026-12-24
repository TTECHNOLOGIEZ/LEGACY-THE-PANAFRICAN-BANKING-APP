import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Logo from './Logo.jsx';
import Concierge from './Concierge.jsx';

function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const next = theme === 'dark' ? 'light' : 'dark';
  function apply() {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('legacy:theme', next); } catch { /* The choice lasts for this visit only. */ }
    setTheme(next);
  }
  function toggle(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const page = document.documentElement;
    page.style.setProperty('--from-x', `${box.x + box.width / 2}px`);
    page.style.setProperty('--from-y', `${box.y + box.height / 2}px`);
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => flushSync(apply));
    else apply();
  }
  return <button type='button' className='navButton theme' onClick={toggle} aria-label={`Use ${next} theme`}>
    <svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true'><circle cx='12' cy='12' r='8.2' fill='none' stroke='currentColor' strokeWidth='1.6' /><path d='M12 3.8a8.2 8.2 0 0 1 0 16.4z' fill='currentColor' /></svg>
  </button>;
}

export default function Nav({ active, primary, sections, labels, onHome }) {
  const menu = useRef(null);
  const toggle = useRef(null);
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const results = sections
    .map(([name, paths]) => [name, paths.filter((path) => labels.has(path) && `${name} ${labels.get(path)} ${path}`.toLowerCase().includes(term))])
    .filter(([, paths]) => paths.length);
  function close() { menu.current.open = false; setQuery(''); }
  useEffect(() => {
    const outside = (e) => { if (!menu.current.contains(e.target)) close(); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, []);
  useEffect(close, [active]);
  const link = (path) => <a key={path} href={path || '#'} onClick={close} aria-current={active === path ? 'page' : undefined}>{labels.get(path)}</a>;
  return <nav className='nav' aria-label='Sandbox'>
    <a className='navHome' href='#' aria-label='LEGACY home' onClick={onHome}><Logo /></a>
    <div className='navPrimary'>{primary.map(link)}</div>
    <details ref={menu} onToggle={(e) => { if (!e.currentTarget.open) setQuery(''); }} onKeyDown={(e) => {
      if (e.key === 'Escape') { close(); toggle.current.focus(); }
    }}>
      <summary ref={toggle} className='navButton'>All tools</summary>
      <div className='toolMenu'>
        <input type='search' aria-label='Search banking tools' placeholder='Search tools' value={query} onChange={(e) => setQuery(e.target.value)} />
        {!results.length && <p role='status'>No matching tools</p>}
        {results.map(([name, paths]) => <section key={name}><h2>{name}</h2>{paths.map(link)}</section>)}
      </div>
    </details>
    <Concierge />
    <ThemeToggle />
  </nav>;
}
