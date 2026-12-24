import { useState } from 'react';
import Globe from './components/Globe.jsx';
import Odometer from './components/Odometer.jsx';
import Movement from './components/Movement.jsx';
import Converter from './components/Converter.jsx';
import PurposePassport from './components/PurposePassport.jsx';
import LegacyCard from './components/LegacyCard.jsx';
import { FeeRace } from './components/Showcase.jsx';
import { Faq } from './components/Closing.jsx';
import { ORIGIN, PLACES } from './lib/globe.js';
import { formatMinor, quoteUsdTransfer } from './lib/money.js';
import './landing.css';

function Hero() {
  const [code, setCode] = useState('GHS');
  const quote = quoteUsdTransfer(10000, code);
  const place = PLACES[code];
  return <header className="hero">
    <Globe code={code} />
    <div className="heroCopy">
      <h1><span><b>Money,</b></span> <span><b>minus the</b></span> <span><b>distance</b></span></h1>
      <p className="lede rise">See what arrives in Accra, Lagos, Nairobi and six other cities, with every fee shown first. LEGACY is a sandbox: nothing you do here moves real money.</p>
      <div className="actions rise">
        <a className="button" href="#journey">Plan a transfer</a>
        <a className="button quiet" href="#wallet">Explore demo wallet</a>
      </div>
    </div>
    <div className="ticket rise">
      <div className="cities" role="group" aria-label="Destination">
        {Object.entries(PLACES).map(([key, p]) => <button key={key} type="button" aria-pressed={key === code} onClick={() => setCode(key)}>{p.city}</button>)}
      </div>
      <div className="ticketFigures" aria-live="polite">
        <p>USD {formatMinor(quote.sendCents, 'USD')} from {ORIGIN.city} arrives in {place.city} as</p>
        <strong>{code} <Odometer text={formatMinor(quote.receiveMinor, code)} /></strong>
        <p>After a USD {formatMinor(quote.feeCents, 'USD')} fee, at 1 USD = {quote.rate.num / quote.rate.den} {code}. Illustrative rate, not live.</p>
      </div>
    </div>
  </header>;
}

function Footer() {
  return <footer className="foot">
    <div className="footTop">
      <p><b>LEGACY is not a bank.</b> It holds no money and offers no accounts. Real transfers would need licensed partners, and none is connected today.</p>
      <p>Made in Ghana by TTECHNOLOGIES.<br />Founded by Thaddeus Tagoe.</p>
      <nav aria-label="Footer"><a href="#costs">Compare fees</a><a href="#account">Account</a><a href="https://github.com/TTECHNOLOGIEZ/LEGACY-THE-PANAFRICAN-BANKING-APP">Source code</a></nav>
    </div>
    <p className="footWord" aria-hidden="true">LEGACY</p>
  </footer>;
}

export default function App() {
  return <main className="home">
    <Hero />
    <Movement />
    <section className="try" aria-labelledby="try-title">
      <div><h2 id="try-title">Now try your own amount</h2><p className="lede">Change either currency. The fee, the rate and the amount that arrives update together.</p></div>
      <Converter />
    </section>
    <FeeRace />
    <PurposePassport />
    <section className="cardShow" aria-labelledby="card-title">
      <LegacyCard />
      <div><h2 id="card-title">Turn it over</h2><p className="lede">Move across the card to catch the light, then tap it. In the card lab you can freeze a sample card and test its limits. No card is issued.</p><a className="textLink" href="#cards">Open the card lab</a></div>
    </section>
    <Faq />
    <Footer />
  </main>;
}
