import { useLayoutEffect, useRef } from 'react';
import { Emblem } from './Logo.jsx';
import './intro.css';

const EASE = 'cubic-bezier(.76,0,.18,1)';
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// The opening. `load` draws the emblem, then the veil folds into the logo in the navigation, so the
// page visibly comes from the brand. `return` runs when someone taps that logo: the veil opens out of
// it, the page underneath goes home, and the veil folds back. Any tap, key or scroll skips the hold.
export default function Intro({ mode, onCovered, onDone }) {
  const veil = useRef(null);
  const mark = useRef(null);
  const copy = useRef(null);
  const calls = useRef(null);
  calls.current = { onCovered, onDone };

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.intro = mode;
    let stopped = false;
    let skip;
    const skipped = new Promise((resolve) => { skip = resolve; });
    const signals = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    signals.forEach((name) => window.addEventListener(name, skip, { passive: true }));

    const rest = mark.current.getBoundingClientRect();
    const centre = { x: rest.left + rest.width / 2, y: rest.top + rest.height / 2 };
    function home() {
      const r = document.querySelector('[data-brand] .emblem')?.getBoundingClientRect();
      return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width } : { x: innerWidth / 2, y: 0, size: 36 };
    }
    const docked = (h) => `translate(${h.x - centre.x}px, ${h.y - centre.y}px) scale(${h.size / rest.width})`;
    const circle = (h, r) => `circle(${r}px at ${h.x}px ${h.y}px)`;
    const reach = () => Math.hypot(innerWidth, innerHeight) + 40;
    const play = (el, frames, duration, delay = 0) => el.animate(frames, { duration, delay, easing: EASE, fill: 'both' });

    async function run() {
      if (mode === 'return') {
        const h = home();
        play(veil.current, [{ clipPath: circle(h, 0) }, { clipPath: circle(h, reach()) }], 620);
        play(mark.current, [{ transform: docked(h) }, { transform: 'none' }], 620);
        await wait(640);
        if (stopped) return;
        calls.current.onCovered();
      }
      await Promise.race([wait(mode === 'load' ? 2200 : 1250), skipped]);
      if (stopped) return;
      const h = home();
      root.dataset.intro = 'leaving';
      play(copy.current, [{ opacity: 1 }, { opacity: 0 }], 220);
      play(mark.current, [{ transform: 'none' }, { transform: docked(h) }], 760);
      const out = play(veil.current, [{ clipPath: circle(h, reach()) }, { clipPath: circle(h, h.size / 2) }], 800, 60);
      await Promise.race([out.finished.catch(() => {}), wait(1100)]);
      if (!stopped) calls.current.onDone();
    }
    run();
    return () => {
      stopped = true;
      signals.forEach((name) => window.removeEventListener(name, skip));
      [veil, mark, copy].forEach((ref) => ref.current?.getAnimations().forEach((a) => a.cancel()));
      delete root.dataset.intro;
    };
  }, [mode]);

  return <div className="intro" data-mode={mode} ref={veil} aria-hidden="true">
    <svg className="introRose" viewBox="-100 -100 200 200" fill="none">
      {Array.from({ length: 18 }, (_, i) => <ellipse key={i} rx="96" ry="46" transform={`rotate(${i * 10})`} />)}
    </svg>
    <div className="introMark" ref={mark}><Emblem size="100%" /></div>
    <div className="introCopy" ref={copy}>
      <p className="introWord">{[...'LEGACY'].map((l, i) => <span key={i}><b style={{ '--i': i }}>{l}</b></span>)}</p>
      <p className="introNote">Tap to skip</p>
    </div>
  </div>;
}
