import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { LAND } from '../lib/land.js';
import { decodeLand, greatCircle, inAfrica, rotate, toLonLat, toVector, turn } from '../lib/globe.js';

const RAD = Math.PI / 180;
const dots = decodeLand(LAND).map((at) => ({ at: toVector(at), home: inAfrica(at) }));
const STEPS = 80;
const INKS = ['sea', 'lit', 'land', 'home', 'rim', 'route', 'text'];

// A dotted globe on a 2D canvas: no WebGL, so it runs on low-end phones. Africa is lit in gold.
// `origin` and `destination` are { name, at: [lon, lat] } and should be stable references.
export default function Globe({ origin, destination, ready = true }) {
  const canvas = useRef(null);
  const reduced = useReducedMotion();
  const scene = useRef({ view: [-40, 14], drag: [0, 0], wave: 0, route: 0, aim: [0, 10] });

  useEffect(() => {
    const s = scene.current;
    s.origin = origin;
    s.destination = destination;
    s.path = greatCircle(origin.at, destination.at, STEPS);
    s.aim = toLonLat(s.path[Math.round(STEPS * 0.62)]);
    s.route = 0;
    s.paint?.();
  }, [origin, destination]);
  useEffect(() => { scene.current.ready = ready; }, [ready]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    const s = scene.current;
    let size = 0;
    let frame = 0;
    let last = 0;
    let ink = {};

    function readInk() {
      const css = getComputedStyle(el);
      ink = Object.fromEntries(INKS.map((name) => [name, css.getPropertyValue(`--globe-${name}`).trim()]));
    }
    function still() {
      Object.assign(s, { view: [...s.aim], drag: [0, 0], wave: 1, route: 1 });
      paint(0);
    }
    function paint(now) {
      if (!size) return;
      const r = size * 0.4;
      const c = size / 2;
      const view = [
        s.view[0] + s.drag[0] + (reduced ? 0 : Math.sin(now / 5200) * 5),
        Math.max(-60, Math.min(60, s.view[1] + s.drag[1])),
      ];
      const put = (v) => { const [x, y, z] = rotate(v, view); return [c + x * r, c - y * r, z, Math.hypot(x, y)]; };
      ctx.clearRect(0, 0, size, size);

      const sea = ctx.createRadialGradient(c - r * 0.45, c - r * 0.55, r * 0.05, c, c, r);
      sea.addColorStop(0, ink.lit);
      sea.addColorStop(1, ink.sea);
      ctx.fillStyle = sea;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, 7);
      ctx.fill();
      ctx.strokeStyle = ink.rim;
      ctx.lineWidth = 1;
      ctx.stroke();

      // The bezel is graduated like a watch and turns with the longitude in view.
      for (const major of [false, true]) {
        ctx.beginPath();
        for (let i = 0; i < 120; i++) {
          if ((i % 10 === 0) !== major) continue;
          const a = i * 3 * RAD - view[0] * RAD;
          const outer = r * (major ? 1.17 : 1.135);
          ctx.moveTo(c + Math.cos(a) * r * 1.1, c + Math.sin(a) * r * 1.1);
          ctx.lineTo(c + Math.cos(a) * outer, c + Math.sin(a) * outer);
        }
        ctx.lineWidth = major ? 2 : 1;
        ctx.strokeStyle = major ? ink.home : ink.rim;
        ctx.stroke();
      }

      // Land appears as a wave that starts at the destination.
      const centre = toVector(s.destination.at);
      const edge = Math.cos(Math.PI * s.wave);
      for (const home of [false, true]) {
        for (let tier = 0; tier < 3; tier++) {
          ctx.beginPath();
          for (const dot of dots) {
            if (dot.home !== home || dot.at[0] * centre[0] + dot.at[1] * centre[1] + dot.at[2] * centre[2] < edge) continue;
            const [x, y, z] = put(dot.at);
            if (z <= 0.03 || Math.min(2, Math.floor(z * 3)) !== tier) continue;
            const d = r * (home ? 0.0125 : 0.0095) * (0.5 + 0.5 * z);
            ctx.moveTo(x + d, y);
            ctx.arc(x, y, d, 0, 7);
          }
          ctx.globalAlpha = [0.35, 0.68, 1][tier];
          ctx.fillStyle = home ? ink.home : ink.land;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      const shown = s.path.slice(0, Math.round(s.route * STEPS) + 1).map(put);
      const line = (points, width, alpha) => {
        ctx.beginPath();
        points.forEach(([x, y, z, reach], i) => {
          if (i && (z > 0 || reach > 1)) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width;
        ctx.stroke();
        ctx.globalAlpha = 1;
      };
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink.route;
      line(shown, 7, 0.16);
      line(shown, 2, 1);
      if (s.route === 1 && !reduced) {
        const head = Math.floor(((now / 2600) % 1) * STEPS);
        ctx.strokeStyle = ink.home;
        line(shown.slice(Math.max(0, head - 9), head + 1), 4, 1);
      }

      ctx.font = `600 ${Math.max(13, size * 0.026)}px 'Hanken Grotesk Variable', sans-serif`;
      for (const [place, on] of [[s.origin, s.wave > 0.2], [s.destination, s.route === 1]]) {
        const [x, y, z] = put(toVector(place.at));
        if (!on || z < 0) continue;
        if (place === s.destination && !reduced) {
          const pulse = (now / 1800) % 1;
          ctx.beginPath();
          ctx.arc(x, y, 6 + pulse * 18, 0, 7);
          ctx.globalAlpha = 1 - pulse;
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = ink.route;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 7);
        ctx.fillStyle = ink.route;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = ink.text;
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.strokeStyle = ink.sea;
        ctx.fillStyle = ink.text;
        ctx.textAlign = x > c ? 'right' : 'left';
        const side = x > c ? -12 : 12;
        ctx.strokeText(place.name, x + side, y - 11);
        ctx.fillText(place.name, x + side, y - 11);
      }
    }
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const ease = 1 - Math.exp(-dt * 2.6);
      s.view[0] += turn(s.view[0], s.aim[0]) * ease;
      s.view[1] += (s.aim[1] - s.view[1]) * ease;
      if (!s.held) s.drag = s.drag.map((v) => v * (1 - ease));
      if (s.ready) {
        s.wave = Math.min(1, s.wave + dt / 1.8);
        if (s.wave > 0.45) s.route = Math.min(1, s.route + dt / 1.3);
      }
      paint(now);
      frame = requestAnimationFrame(tick);
    }

    s.paint = reduced ? still : () => {};
    const resize = new ResizeObserver(([entry]) => {
      size = entry.contentRect.width;
      const ratio = Math.min(2, devicePixelRatio || 1);
      el.width = el.height = Math.round(size * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      s.paint();
    });
    const theme = new MutationObserver(() => { readInk(); s.paint(); });
    // Nothing is drawn while the globe is off screen.
    const sight = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reduced) { last = performance.now(); frame = requestAnimationFrame(tick); }
    });
    readInk();
    resize.observe(el);
    sight.observe(el);
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      sight.disconnect();
      theme.disconnect();
    };
  }, [reduced]);

  function grab(e) {
    if (reduced) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scene.current.held = { x: e.clientX, y: e.clientY, drag: scene.current.drag };
  }
  function pull(e) {
    const s = scene.current;
    if (!s.held) return;
    const scale = 57 / (e.currentTarget.clientWidth * 0.4);
    s.drag = [s.held.drag[0] - (e.clientX - s.held.x) * scale, s.held.drag[1] + (e.clientY - s.held.y) * scale];
  }
  const drop = () => { scene.current.held = null; };
  return <canvas ref={canvas} className='globe' aria-hidden='true' onPointerDown={grab} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop} />;
}
