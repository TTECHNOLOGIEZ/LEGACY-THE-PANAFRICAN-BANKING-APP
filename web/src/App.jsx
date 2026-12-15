import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import Converter from './components/Converter.jsx';
import { simulate } from './lib/simulation.js';
import './home.css';
import './atlas.css';

const cities = { GHS: 'Accra', KES: 'Nairobi', NGN: 'Lagos' };

function Atlas() {
  const [code, choose] = useState('GHS');
  const sample = simulate('100', code);
  return <section className="atlas" aria-labelledby="atlas-title">
    <div>
      <small>ROUTE ATLAS / USD 100</small>
      <h2 id="atlas-title">One starting amount. Three destinations.</h2>
      <p>Compare a fixed example after a USD 0.50 fee. These cities illustrate the demo, not service availability.</p>
      {Object.entries(cities).map(([key,city]) => <button type="button" key={key} aria-pressed={code === key} onClick={() => choose(key)}>{city}</button>)}
    </div>
    <div aria-live="polite">
      <svg key={code} viewBox="0 0 320 112" aria-hidden="true" fill="none" stroke="currentColor">
        <path d="M12 90H308" strokeDasharray="2 6" />
        <path className="arc" pathLength="1" d={`M12 90 Q160 ${code === 'GHS' ? -65 : code === 'KES' ? 0 : -30} 308 90`} strokeWidth="2" />
        <circle cx="12" cy="90" r="6" fill="white"/><circle cx="308" cy="90" r="6" fill="currentColor"/>
      </svg>
      <p>{cities[code]} · Estimated payout</p>
      <strong>{code} {(sample.received / 100).toLocaleString('en-US',{minimumFractionDigits:2})}</strong>
    </div>
  </section>;
}

export default function App() {
  const [intro, setIntro] = useState(() => !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (!intro) return;
    const timer = setTimeout(() => setIntro(false), 1200);
    return () => clearTimeout(timer);
  }, [intro]);
  return <div className="studioHome">
    {intro && <div className="brandFlash" aria-hidden="true"><Logo size={78} animate /></div>}
    <main>
      <div>
        <small>LEGACY / TRANSFER SANDBOX</small>
        <h1>What arrives<br/><em>after fees?</em></h1>
        <p>Choose two currencies to see the fee, the amount converted and the estimated payout.</p>
        <p>Example rates only. No accounts are opened and no money moves.</p>
        <a href="#wallet">Explore demo wallet →</a>
      </div>
      <Converter />
    </main>
    <Atlas />
    <section id="method">
      <h2>Follow the calculation</h2>
      <ol><li>Start with the amount in the sending currency.</li><li>Subtract the estimated fee. If it covers the full amount, the estimate is zero.</li><li>Multiply the remainder by the example rate. Displayed figures are rounded.</li></ol>
      <a href="#studio">Review a sample transfer →</a>
    </section>
  </div>;
}
