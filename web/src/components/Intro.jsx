import { useEffect, useRef, useState } from 'react';
import { Emblem } from './Logo.jsx';

// Gold dust falls in from the edges and settles into two orbits around the emblem.
function Dust() {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    const ratio = Math.min(2, devicePixelRatio || 1);
    const w = innerWidth;
    const h = innerHeight;
    el.width = w * ratio;
    el.height = h * ratio;
    ctx.scale(ratio, ratio);
    const dots = Array.from({ length: w < 700 ? 260 : 620 }, (_, i) => ({
      a: Math.random() * Math.PI * 2,
      from: Math.hypot(w, h) * (0.35 + Math.random() * 0.45),
      orbit: (i % 3 ? 112 : 168) + (Math.random() - 0.5) * 16,
      wait: Math.random() * 0.5,
      spin: (i % 3 ? 1 : -0.7) * (0.35 + Math.random() * 0.25),
      r: 0.5 + Math.random() * 1.5,
      green: i % 9 === 0,
    }));
    const start = performance.now();
    let frame = 0;
    function draw(now) {
      const t = (now - start) / 1000;
      const lift = document.querySelector('.introMark')?.offsetTop ?? h / 2 - 140;
      const cx = w / 2;
      const cy = lift + 74;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const p = Math.min(1, Math.max(0, (t - d.wait) / 1.25));
        const e = 1 - (1 - p) ** 4;
        const radius = d.from + (d.orbit - d.from) * e;
        const angle = d.a + (1 - e) * 3 + t * d.spin;
        ctx.globalAlpha = 0.15 + e * 0.75;
        ctx.fillStyle = d.green ? '#35D6A4' : '#E8CC8E';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, d.r, 0, 7);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={canvas} className='dust' />;
}

// Plays on every load and whenever the logo is pressed. The emblem draws itself, then flies to its place
// in the navigation while the screen closes into it. Any key or tap skips it. Reduced motion never mounts it.
export default function Intro({ quick, onReveal, onDone }) {
  const mark = useRef(null);
  const leaving = useRef(false);
  const [flight, setFlight] = useState(null);

  useEffect(() => {
    const page = document.documentElement;
    page.dataset.intro = 'on';
    let end;
    function leave() {
      if (leaving.current) return;
      leaving.current = true;
      const from = mark.current.getBoundingClientRect();
      const to = document.querySelector('.nav .emblem').getBoundingClientRect();
      const x = to.x + to.width / 2;
      const y = to.y + to.height / 2;
      setFlight({
        '--fly-x': `${x - from.x - from.width / 2}px`,
        '--fly-y': `${y - from.y - from.height / 2}px`,
        '--fly-s': to.width / from.width,
        '--to-x': `${x}px`,
        '--to-y': `${y}px`,
      });
      onReveal();
      end = setTimeout(onDone, 950);
    }
    const key = (e) => { if (!e.repeat) leave(); };
    const hold = setTimeout(leave, quick ? 1350 : 3000);
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', leave);
    return () => {
      clearTimeout(hold);
      clearTimeout(end);
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', leave);
      delete page.dataset.intro;
    };
  }, []);

  return <div className='intro' data-quick={quick || undefined} data-leaving={flight ? true : undefined} style={flight ?? undefined} aria-hidden='true'>
    <div className='veil'><Dust /></div>
    <div className='introStage'>
      <div className='introMark' ref={mark}><Emblem size={148} draw /></div>
      <p className='introWord'>{'LEGACY'.split('').map((letter, i) => <span key={i}><b style={{ '--i': i }}>{letter}</b></span>)}</p>
      <p className='introLine'>Borderless financial intelligence</p>
    </div>
  </div>;
}
