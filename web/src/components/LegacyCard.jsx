import { useRef, useState } from 'react';
import { Emblem } from './Logo.jsx';

// Tilt follows the pointer and moves the light across the metal. Tap or press Enter to turn it over.
export default function LegacyCard() {
  const card = useRef(null);
  const [back, setBack] = useState(false);
  function light(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const set = (name, value) => card.current.style.setProperty(name, value);
    set('--rx', `${(0.5 - y) * 22}deg`); set('--ry', `${(x - 0.5) * 28}deg`);
    set('--lx', `${x * 100}%`); set('--ly', `${y * 100}%`);
  }
  function settle() { ['--rx', '--ry', '--lx', '--ly'].forEach((name) => card.current.style.removeProperty(name)); }
  return <div className="cardStage" onPointerMove={light} onPointerLeave={settle}>
    <button type="button" ref={card} className="metal" aria-pressed={back} aria-label="Turn the preview card over" onClick={() => setBack(!back)}>
      <span className="metalBody">
        <span className="metalFace">
          <svg className="metalRose" viewBox="-100 -100 200 200" fill="none" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <ellipse key={i} rx="98" ry="52" transform={`rotate(${i * 9})`} />)}</svg>
          <span className="metalTop"><Emblem size={46} /><span>LEGACY</span></span>
          <span className="metalChip" />
          <span className="metalNumber">•••• •••• •••• 0000</span>
          <span className="metalFoot">Sandbox preview</span>
        </span>
        <span className="metalFace metalBack">
          <span className="metalStripe" />
          <span className="metalNumber">0000 0000 0000 0000</span>
          <span className="metalFoot">Not a real card. It cannot be used for purchases.</span>
        </span>
      </span>
    </button>
  </div>;
}
