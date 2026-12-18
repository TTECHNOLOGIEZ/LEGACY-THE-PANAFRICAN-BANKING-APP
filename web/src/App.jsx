import RouteGlobe from './components/RouteGlobe.jsx';
import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import Converter from './components/Converter.jsx';
import { simulate } from './lib/simulation.js';
import './home.css';
import './arrival.css';
import './motion.css';
import './closing.css';
import './landing.css';
import { Faq, Closing } from './components/Closing.jsx';
import { ScrollMeter, CurrencyRibbon, Timeline, FeeRace, Facts } from './components/Showcase.jsx';

const routes = [['Accra','GHS'], ['Lagos','NGN'], ['Nairobi','KES']];
function Journey() {
  const [index, choose] = useState(0);
  const [city, code] = routes[index];
  const payout = simulate('100', code).received / 100;
  return <section className="journey" aria-label="Compare destinations">
    <div><small>ONE HUNDRED US DOLLARS</small><h2>What arrives in {city}?</h2>
      {routes.map(([name], i) => <button key={name} aria-pressed={index === i} onClick={() => choose(i)}>{name}</button>)}
      <p>Illustrative USD 0.50 fee included. Routes and rates are illustrative.</p>
      <svg className="wovenRoute" key={code} viewBox="0 0 400 140" aria-hidden="true" fill="none">
        {Array.from({ length: 13 }, (_, i) => <path key={i} pathLength="1"
          style={{ animationDelay: `${i * 24}ms` }} stroke={i === 6 ? '#a56312' : 'currentColor'}
          d={`M10 92 C100 ${i * 12 - 42} 260 ${code === 'GHS' ? 115 - i * 8 : code === 'KES' ? i * 8 : 170 - i * 12} 390 42`} />)}
        <circle cx="10" cy="92" r="7" fill="currentColor" />
        <circle cx="390" cy="42" r="7" fill="#a56312" />
      </svg>
    </div>
    <div aria-live="polite">
      <RouteGlobe code={code} />
      <p>Estimated payout in {city}</p><b>{code} {payout.toLocaleString('en-US',{minimumFractionDigits:2})}</b>
    </div>
  </section>;
}

export default function App() {
  const [intro, setIntro] = useState(() => !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (!intro) return;
    const dismiss = () => setIntro(false);
    const timer = setTimeout(dismiss, 1700);
    window.addEventListener('keydown', dismiss);
    return () => { clearTimeout(timer); window.removeEventListener('keydown', dismiss); };
  }, [intro]);
  return <div className="studioHome arrival">
    {intro && <div className="brandFlash" aria-hidden="true"><Logo size={76} animate /></div>}
    <ScrollMeter />
    <main>
      <div className="lead">
        <small>LEGACY · TRANSFER SANDBOX</small>
        <h1>Across borders.<br/><em>Closer to home.</em></h1>
        <p>See what arrives in Accra, Lagos or Nairobi. Check the fee and example rate before you simulate a transfer. No money moves.</p>
        <a className="start" href="#studio">Try a transfer ↗</a><a href="#wallet">Explore demo wallet →</a>
      </div>
      <Converter />
    </main>
    <CurrencyRibbon />
    <nav className="quickActions" aria-label="Quick actions"><a href="#costs">Compare fees ↗</a><a href="#vaults">Plan savings ↗</a><a href="#statements">Review activity ↗</a></nav>
    <Journey />
    <Timeline />
    <FeeRace />
    <Facts />
    <section id="method"><h2>How the estimate works</h2>
      <ol><li>Start with the amount you entered.</li><li>Subtract the fee before converting the balance.</li><li>Multiply by the example rate and round the payout to two decimal places.</li></ol>
      <a href="#costs">Compare rates after fees →</a>
    </section>
    <Faq />
    <Closing />
  </div>;
}
