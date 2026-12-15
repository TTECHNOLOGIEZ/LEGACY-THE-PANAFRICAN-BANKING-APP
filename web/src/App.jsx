import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import Converter from './components/Converter.jsx';
import './home.css';

export default function App() {
  const [intro, setIntro] = useState(() => !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (!intro) return;
    const timer = setTimeout(() => setIntro(false), 1200);
    return () => clearTimeout(timer);
  }, [intro]);

  return <div className="studioHome">
    <header><Logo size={32} /><a href="#wallet">Explore demo wallet →</a></header>
    {intro && <div className="brandFlash" aria-hidden="true"><Logo size={78} animate /></div>}
    <main>
      <div>
        <small>TRANSFER SANDBOX</small>
        <h1>What arrives<br/><em>after fees?</em></h1>
        <p>Choose two currencies and enter an amount. See how the example fee changes what the recipient would get.</p>
        <p>Rates are illustrative, not live. No accounts are opened and no money moves.</p>
        <a href="#method">How we calculate it ↓</a>
      </div>
      <Converter />
    </main>
    <section id="method">
      <h2>Follow the calculation</h2>
      <ol><li>Start with the amount in the sending currency.</li><li>Subtract the estimated fee. If it covers the full amount, the estimate is zero.</li><li>Multiply the remainder by the example rate. Displayed figures are rounded.</li></ol>
    </section>
  </div>;
}
