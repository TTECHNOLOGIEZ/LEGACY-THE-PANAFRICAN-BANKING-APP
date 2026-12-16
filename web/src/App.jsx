import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import Converter from './components/Converter.jsx';
import RoutePrint from './components/RoutePrint.jsx';
import { Faq, Closing } from './components/Closing.jsx';
import { ScrollMeter, CurrencyRibbon, Timeline, FeeRace, Facts } from './components/Showcase.jsx';
import './home.css';
import './arrival.css';
import './motion.css';
import './closing.css';
import './route-desk.css';

const cities = { GHS: 'Accra', NGN: 'Lagos', KES: 'Nairobi' };

export default function App({ estimate, setEstimate, start }) {
  const [intro, setIntro] = useState(() => !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (!intro) return;
    const dismiss = () => setIntro(false);
    const timer = setTimeout(dismiss, 1150);
    window.addEventListener('keydown', dismiss);
    window.addEventListener('pointerdown', dismiss);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', dismiss);
      window.removeEventListener('pointerdown', dismiss);
    };
  }, [intro]);
  const { from, to } = estimate;
  return <div className="studioHome arrival routeHome">
    {intro && <div className="brandFlash" aria-hidden="true"><Logo size={76} animate /></div>}
    <ScrollMeter />
    <main>
      <div className="lead">
        <small>TRANSFER SANDBOX</small>
        <h1>What arrives<br/> <em>in {cities[to] || to}?</em></h1>
        <p>Compare the fee and the amount received. These are example rates. No money moves.</p>
        <RoutePrint key={`${from}-${to}`} from={from} to={to} />
        <div className="routeChoices" role="group" aria-label="Example destinations from USD">
          {Object.entries(cities).map(([code, name]) => <button key={code} type="button"
            aria-pressed={from === 'USD' && to === code}
            onClick={() => setEstimate(prev => ({ ...prev, from: 'USD', to: code }))}>{name}</button>)}
        </div>
        <div className="routeLinks"><a href="#wallet">Explore demo wallet →</a><a href="#method">How it works</a></div>
      </div>
      <Converter estimate={estimate} setEstimate={setEstimate} start={start} />
    </main>
    <CurrencyRibbon />
    <Timeline />
    <FeeRace />
    <Facts />
    <section id="method"><h2>How the estimate works</h2>
      <p>We deduct the fee before applying the example rate. The studio supports sample transfers of USD 1–1,000,000 to Ghana, Nigeria and Kenya. Other routes are for comparison only.</p>
      <a href="#costs">Compare rates after fees →</a>
    </section>
    <Faq />
    <Closing />
  </div>;
}
