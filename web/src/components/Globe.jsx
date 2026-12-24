import { useEffect, useRef } from 'react';
import { ORIGIN, PLACES, toVector, rotate, routePoint, facing, landDots } from '../lib/globe.js';

let cachedDots;
const cities = Object.entries(PLACES).map(([code, place]) => ({ code, vector: toVector(place) }));
const start = toVector(ORIGIN);
const SAMPLES = 56;

// A dotted globe on a 2D canvas: real sphere rotation, no WebGL, so it also runs on phones without a
// capable GPU. It only draws while visible. With reduced motion it draws one still frame per change.
function createGlobe(canvas, reduced) {
  const ctx = canvas.getContext('2d');
  const dots = (cachedDots ??= landDots());
  let colours = {}, size = 0, ratio = 1, frame = 0, visible = true, last = 0, skip = false;
  let route = null, bornAt = 0, spin = 0, dragging = null;
  const view = { yaw: -0.5, pitch: 0.25 };
  const goal = { ...view };

  function palette() {
    const css = getComputedStyle(document.documentElement);
    for (const name of ['lit', 'core', 'dot', 'home', 'route']) colours[name] = css.getPropertyValue(`--globe-${name}`).trim();
    colours.text = css.getPropertyValue('--text').trim();
  }
  function place(v, r) {
    const [x, y, z] = rotate(v, view.yaw, view.pitch);
    return { x: size / 2 + x * r, y: size / 2 - y * r, z, seen: z > 0 || Math.hypot(x, y) > 1 };
  }
  function draw(now) {
    const age = reduced ? 1e4 : now - bornAt;
    const drawn = 1 - (1 - Math.min(1, age / 1300)) ** 3;
    const r = size * 0.43 * (1 - 0.05 * Math.sin(Math.PI * Math.min(1, age / 1100)));
    const c = size / 2;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.globalAlpha = 1;
    const shade = ctx.createRadialGradient(c - r * 0.4, c - r * 0.5, r * 0.08, c, c, r);
    shade.addColorStop(0, colours.lit);
    shade.addColorStop(1, colours.core);
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.arc(c, c, r, 0, 7); ctx.fill();
    ctx.strokeStyle = colours.home; ctx.lineWidth = 1; ctx.globalAlpha = 0.45; ctx.stroke();
    // A bezel of sixty ticks turns with the globe, like the ring around the emblem.
    ctx.beginPath();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - view.yaw;
      const outer = r * (i % 5 ? 1.055 : 1.085);
      ctx.moveTo(c + Math.cos(a) * r * 1.035, c + Math.sin(a) * r * 1.035);
      ctx.lineTo(c + Math.cos(a) * outer, c + Math.sin(a) * outer);
    }
    ctx.stroke();

    const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    const layers = Array.from({ length: 6 }, () => new Path2D());
    const s = Math.max(1.1, r * 0.0125);
    for (let i = 0; i < dots.length; i += 4) {
      const depth = dots[i] * sy + dots[i + 2] * cy;
      const z = dots[i + 1] * sp + depth * cp;
      if (z < 0.02) continue;
      const size3 = s * (0.6 + 0.6 * z);
      layers[(z < 0.3 ? 0 : z < 0.65 ? 1 : 2) + 3 * dots[i + 3]].rect(
        c + (dots[i] * cy - dots[i + 2] * sy) * r - size3 / 2, c - (dots[i + 1] * cp - depth * sp) * r - size3 / 2, size3, size3);
    }
    layers.forEach((path, i) => {
      ctx.fillStyle = i < 3 ? colours.dot : colours.home;
      ctx.globalAlpha = [0.18, 0.4, 0.62, 0.45, 0.8, 1][i];
      ctx.fill(path);
    });

    for (const city of cities) {
      const p = place(city.vector, r);
      if (p.z < 0.05) continue;
      ctx.globalAlpha = 0.8; ctx.fillStyle = colours.text;
      ctx.beginPath(); ctx.arc(p.x, p.y, s * 0.8, 0, 7); ctx.fill();
    }
    if (!route) return;
    ctx.strokeStyle = colours.route; ctx.lineCap = 'round';
    ctx.globalAlpha = 0.95; ctx.lineWidth = Math.max(1.6, r * 0.007);
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i <= SAMPLES * drawn; i++) {
      const p = place(routePoint(start, route.vector, i / SAMPLES), r);
      if (!p.seen) { pen = false; continue; }
      if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
      pen = true;
    }
    ctx.stroke();
    if (!reduced && age > 1100) {
      const head = ((age - 1100) % 2600) / 2100;
      for (let i = 0; i < 12; i++) {
        const t = head - i * 0.012;
        if (t < 0 || t > 1) continue;
        const p = place(routePoint(start, route.vector, t), r);
        if (!p.seen) continue;
        ctx.globalAlpha = 1 - i / 12; ctx.fillStyle = colours.text;
        ctx.beginPath(); ctx.arc(p.x, p.y, s * (1.5 - i * 0.09), 0, 7); ctx.fill();
      }
    }
    const ends = [[start, ORIGIN.city, 1], [route.vector, route.city, drawn]];
    ctx.font = `600 ${Math.max(12, Math.min(16, r * 0.045))}px "Onest Variable", sans-serif`;
    ends.forEach(([vector, name, on], i) => {
      const p = place(vector, r);
      if (p.z < 0) return;
      ctx.globalAlpha = on; ctx.fillStyle = colours.route;
      ctx.beginPath(); ctx.arc(p.x, p.y, s * 1.7, 0, 7); ctx.fill();
      if (i && !reduced) {
        const pulse = (age % 2600) / 2600;
        ctx.globalAlpha = on * (1 - pulse); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, s * (1.7 + pulse * 9), 0, 7); ctx.stroke();
      }
      // A halo in the globe colour keeps city names readable over dots and routes.
      ctx.globalAlpha = on; ctx.strokeStyle = colours.core; ctx.lineWidth = 5; ctx.lineJoin = 'round';
      ctx.strokeText(name, p.x + s * 3, p.y + s * 5);
      ctx.fillStyle = colours.text; ctx.fillText(name, p.x + s * 3, p.y + s * 5);
      ctx.strokeStyle = colours.route;
    });
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    skip = !skip;
    if (size < 460 && skip) return; // Half rate on phones: smooth enough, much less heat.
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!dragging) {
      goal.yaw += spin * dt;
      spin *= Math.exp(-dt * 2.4);
      const ease = 1 - Math.exp(-dt * 3.4);
      const sway = Math.sin(now / 4200) * 0.1;
      const turn = Math.atan2(Math.sin(goal.yaw + sway - view.yaw), Math.cos(goal.yaw + sway - view.yaw));
      view.yaw += turn * ease;
      view.pitch += (goal.pitch - view.pitch) * ease;
    }
    draw(now);
  }
  function still() { if (size) draw(performance.now()); }
  function wake() {
    cancelAnimationFrame(frame);
    if (reduced) still();
    else if (visible) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  function down(e) { dragging = { x: e.clientX, y: e.clientY, at: e.timeStamp }; spin = 0; canvas.setPointerCapture(e.pointerId); }
  function move(e) {
    if (!dragging) return;
    const k = 2.6 / size;
    const dx = (e.clientX - dragging.x) * k;
    view.yaw -= dx;
    if (e.pointerType === 'mouse') view.pitch = Math.min(1.1, Math.max(-1.1, view.pitch + (e.clientY - dragging.y) * k));
    spin = Math.max(-4, Math.min(4, (-dx * 1000) / Math.max(8, e.timeStamp - dragging.at)));
    goal.yaw = view.yaw; goal.pitch = view.pitch;
    dragging = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    if (reduced) still();
  }
  function up() { dragging = null; }
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  const resize = new ResizeObserver(() => {
    size = canvas.clientWidth;
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * ratio);
    still();
  });
  resize.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  seen.observe(canvas);
  const themed = new MutationObserver(() => { palette(); still(); });
  themed.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  palette();
  document.fonts?.ready.then(still);

  return {
    fly(code) {
      const vector = toVector(PLACES[code]);
      route = { vector, city: PLACES[code].city };
      Object.assign(goal, facing(start, vector));
      spin = 0;
      bornAt = performance.now();
      if (reduced) { Object.assign(view, goal); still(); }
    },
    stop() { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); themed.disconnect(); },
  };
}

export default function Globe({ code, className = '' }) {
  const canvas = useRef(null);
  const globe = useRef(null);
  useEffect(() => {
    globe.current = createGlobe(canvas.current, matchMedia('(prefers-reduced-motion: reduce)').matches);
    return () => globe.current.stop();
  }, []);
  useEffect(() => { globe.current.fly(code); }, [code]);
  return <canvas ref={canvas} className={`globe ${className}`} role="img"
    aria-label={`Globe with an illustrative route from ${ORIGIN.city} to ${PLACES[code].city}, ${PLACES[code].country}`} />;
}
