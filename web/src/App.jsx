import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import Converter from './components/Converter.jsx';
import { simulate } from './lib/simulation.js';
import './home.css';
import './atlas.css';
import './landing.css';

const cities = { GHS: 'Accra', KES: 'Nairobi', NGN: 'Lagos' };

function Atlas() {
  const [code, choose] = useState('GHS');
  const sample = simulate('100', code);
  return <section className="atlas" aria-labelledby="atlas-title">
    <div>
      <small>USD 100 / EXAMPLE</small>
      <h2 id="atlas-title">What arrives in {cities[code]}?</h2>
      <p>Compare the same amount after a USD 0.50 fee. These examples don’t imply service availability.</p>
      {Object.entries(cities).map(([key, city]) => <button key={key} aria-pressed={code === key} onClick={() => choose(key)}>{city}</button>)}
    </div>
    <div aria-live="polite">
      <svg key={code} viewBox="0 0 400 140" aria-hidden="true" fill="none">
        {Array.from({ length: 13 }, (_, i) => <path className="arc" key={i} pathLength="1"
          style={{ animationDelay: `${i * 24}ms` }} stroke={i === 6 ? '#a56312' : 'currentColor'}
          d={`M10 92 C100 ${i * 12 - 42} 260 ${code === 'GHS' ? 115 - i * 8 : code === 'KES' ? i * 8 : 170 - i * 12} 390 42`} />)}
        <circle cx="10" cy="92" r="7" fill="currentColor" />
        <circle cx="390" cy="42" r="7" fill="#a56312" />
      </svg>
      <strong>{code} {(sample.received / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
      <p>Estimated payout in {cities[code]}</p>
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
      <div className="welcome">
        <small>LEGACY / TRANSFER PREVIEW</small>
        <h1>What reaches<br /><em>home?</em></h1>
        <p>Choose a currency and enter an amount. See what’s converted, what the fee costs and what’s left for the person receiving it.</p>
        <a className="walletLink" href="#wallet">Explore demo wallet →</a>
        <a href="#studio">Try a transfer</a>
        <p className="disclosure">Example rates. No account required. No money moves.</p>
      </div>
      <Converter />
    </main>
    <Atlas />
    <section id="method">
      <h2>How the estimate works</h2>
      <ol><li>Start with the amount you entered.</li><li>Subtract the fee. If it covers the entire amount, the payout is zero.</li><li>Multiply the remainder by the example rate. Displayed figures are rounded.</li></ol>
      <a href="#costs">Compare rates after fees →</a>
    </section>
  </div>;
}
