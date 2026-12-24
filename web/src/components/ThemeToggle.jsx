import { useState } from 'react';
import { flushSync } from 'react-dom';
import Icon from './Icons.jsx';

const root = document.documentElement;

export default function ThemeToggle() {
  const [theme, setTheme] = useState(root.dataset.theme || 'dark');
  const next = theme === 'dark' ? 'light' : 'dark';

  function apply() {
    root.dataset.theme = next;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', next === 'dark' ? '#090A0B' : '#F7F5EF');
    try { localStorage.setItem('legacy:theme', next); } catch { /* The choice lasts for this visit. */ }
    flushSync(() => setTheme(next));
  }
  function toggle(event) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const r = event.currentTarget.getBoundingClientRect();
    const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    document.startViewTransition(apply).ready.then(() => {
      root.animate({ clipPath: [`circle(0 at ${at})`, `circle(150vmax at ${at})`] },
        { duration: 700, easing: 'cubic-bezier(.76,0,.18,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  }
  return <button type="button" className="themeToggle" onClick={toggle} aria-label={`Use ${next} theme`}>
    <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
  </button>;
}
