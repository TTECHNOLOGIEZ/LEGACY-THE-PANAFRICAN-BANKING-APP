import RouteGlobe from './components/RouteGlobe.jsx';
import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import Converter from './components/Converter.jsx';
import { simulate } from './lib/simulation.js';
import './home.css';
import './arrival.css';
import './motion.css';
import './closing.css';
import { Faq, Closing } from './components/Closing.jsx';
import { ScrollMeter, CurrencyRibbon, Timeline, FeeRace, Facts } from './components/Showcase.jsx';

const routes = [['Accra','GHS'], ['Lagos','NGN'], ['Nairobi','KES']];
function Journey() {
  const [index, choose] = useState(0);
  const [city, code] = routes[index];
  const payout = simulate('100', code).received / 100;
  return <section className="journey" aria-label="Compare destinations">
    <div><small>ONE HUNDRED US DOLLARS</small><h2>Where is it going?</h2>
      {routes.map(([name], i) => <button key={name} aria-pressed={index === i} onClick={() => choose(i)}>{name}</button>)}
      <p>Illustrative USD 0.50 fee included. Routes and rates are illustrative.</p>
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
    <Journey />
    <Timeline />
    <FeeRace />
    <Facts />
    <section id="method"><h2>How the estimate works</h2>
      <p>We subtract the fee before converting the balance at the example rate. We round the payout to two decimal places.</p>
      <a href="#costs">Compare rates after fees →</a>
    </section>
    <Faq />
    <Closing />
  </div>;
}
