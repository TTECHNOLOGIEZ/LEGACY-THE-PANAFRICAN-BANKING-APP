import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Globe from './components/Globe.jsx';
import Card3D from './components/Card3D.jsx';
import Converter from './components/Converter.jsx';
import Rolling from './components/Rolling.jsx';
import Rosette from './components/Rosette.jsx';
import Aurora from './components/Aurora.jsx';
import Story from './components/Story.jsx';
import { Marquee, SplitTitle, Statement } from './components/Kinetic.jsx';
import PurposeIcon from './components/PurposeIcon.jsx';
import { Emblem } from './components/Logo.jsx';
import { compareCosts } from './lib/compare.js';
import { formatMinor, quoteUsdTransfer } from './lib/money.js';
import { PURPOSES, SIMULATION_NOTICE } from './lib/transfer.js';
import './landing.css';

const ORIGIN = { name: 'New York', at: [-74, 40.71] };
const CITIES = [
  { name: 'Accra', code: 'GHS', at: [-0.19, 5.56] },
  { name: 'Lagos', code: 'NGN', at: [3.38, 6.52] },
  { name: 'Nairobi', code: 'KES', at: [36.82, -1.29] },
  { name: 'Johannesburg', code: 'ZAR', at: [28.05, -26.2] },
].map((city) => ({ ...city, quote: quoteUsdTransfer(10000, city.code) }));
const out = [0.16, 1, 0.3, 1];

function Hero({ ready }) {
  const [city, setCity] = useState(CITIES[0]);
  return <section className='hero' data-ready={ready}>
    <Aurora />
    <div className='heroCopy'>
      <SplitTitle text='Home is closer than the map says.' />
      <p className='lede'>See what arrives, what it costs and what it is for, before anything moves.</p>
      <div className='ctas'>
        <a className='button gold' href='#journey'>Try a transfer</a>
        <a className='button' href='#overview'>Open the dashboard</a>
      </div>
      <p className='truth'>This is a sandbox. No real money moves, and LEGACY is not a bank.</p>
    </div>
    <div className='heroGlobe'>
      <div className='orbit' aria-hidden='true'><i /><i /><i /></div>
      <Globe origin={ORIGIN} destination={city} ready={ready} />
      <div className='payout glow'>
        <p aria-live='polite'><span>USD 100.00 to {city.name} arrives as</span>
          <strong>{city.code} <Rolling value={formatMinor(city.quote.receiveMinor, city.code)} /></strong>
          <span>after a USD {formatMinor(city.quote.feeCents, 'USD')} fee, at an example rate</span></p>
        <div className='cities' role='group' aria-label='Destination'>
          {CITIES.map((c) => <button key={c.code} type='button' aria-pressed={c === city} onClick={() => setCity(c)}>{c.name}</button>)}
        </div>
      </div>
    </div>
  </section>;
}

const BANDS = [
  ['Accra', 'Lagos', 'Nairobi', 'Johannesburg'],
  ['School fees', 'Clinic bills', 'Rent', 'The weekly shop', 'Prepaid units'],
];

// [what it pays for, what a request would show, who confirms it]
const REQUESTS = {
  education: ['School fees', 'Term, student reference and fee amount', 'The school'],
  healthcare: ['A clinic bill', 'Invoice number and date of care', 'The clinic'],
  groceries: ['The weekly shop', 'Shop, basket limit and dates', 'The shop'],
  electricity: ['Prepaid units', 'Meter number and units', 'The utility'],
  water: ['The water bill', 'Account number and billing month', 'The utility'],
  rent: ['A month of rent', 'Address, month and amount', 'The landlord'],
  transportation: ['Fares or fuel', 'Trip, dates and limit', 'The recipient'],
  'family-support': ['Monthly support', 'An amount and dates you both agree', 'The recipient'],
  'housing-construction': ['The next building stage', 'Milestone, photos and supplier bill', 'The supplier'],
  'business-support': ['Stock or equipment', 'Supplier invoice', 'The supplier'],
  'community-projects': ['A shared project', 'Budget, organiser and progress notes', 'The organiser'],
};

function Purpose() {
  const [id, setId] = useState('education');
  const [title, shows, confirms] = REQUESTS[id];
  return <section className='purpose' aria-labelledby='purpose-title'>
    <div className='purposeIntro'>
      <h2 id='purpose-title' className='reveal'>Send school fees, not just money.</h2>
      <p>Choose what a payment is for. The recipient decides whether to take part and what to share.</p>
    </div>
    <div className='purposeList' role='group' aria-label='Purpose'>
      {PURPOSES.map((p) => <button key={p.id} type='button' aria-pressed={p.id === id} onClick={() => setId(p.id)}><PurposeIcon id={p.id} />{p.label}</button>)}
    </div>
    <div className='request glow' aria-live='polite'>
      <Rosette />
      <AnimatePresence mode='wait' initial={false}>
        <motion.div key={id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28, ease: out }}>
          <PurposeIcon id={id} />
          <h3>{title}</h3>
          <dl>
            <div><dt>The request shows</dt><dd>{shows}</dd></div>
            <div><dt>Confirmed by</dt><dd>{confirms}</dd></div>
            <div><dt>Recipient can</dt><dd>Accept, change or decline</dd></div>
          </dl>
        </motion.div>
      </AnimatePresence>
      <p className='concept'>Design preview. The sandbox records a purpose but does not send requests yet.</p>
    </div>
  </section>;
}

function CostRace() {
  const [amount, setAmount] = useState(1000);
  const cost = compareCosts(amount);
  const usd = (v) => new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', currencyDisplay: 'code' }).format(v);
  return <section className='race' aria-labelledby='race-title'>
    <h2 id='race-title' className='reveal'>The whole cost, side by side.</h2>
    <div className='raceBody'>
      <label htmlFor='race-amount'>Sending <output>{usd(amount)}</output></label>
      <input id='race-amount' type='range' min='50' max='50000' step='50' value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
      <dl aria-live='polite'>
        <div><dt>LEGACY fee model</dt><dd>{usd(cost.legacy)}</dd><i style={{ '--share': Math.max(cost.share, 0.006) }} /></div>
        <div><dt>Bank wire model</dt><dd>{usd(cost.bank)}</dd><i style={{ '--share': 1 }} /></div>
      </dl>
      <p>Both are models, not offers. The wire model is USD 45 plus a 3% exchange markup. LEGACY charges 0.35% or less with a USD 0.50 minimum and a USD 250 cap.</p>
    </div>
  </section>;
}

function Receipt() {
  const scene = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start 85%', 'center center'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-88%', '0%']);
  const { quote } = CITIES[0];
  return <section className='receiptScene' ref={scene} aria-labelledby='receipt-title'>
    <div>
      <h2 id='receipt-title' className='reveal'>A receipt that adds up.</h2>
      <p>Every cent is accounted for. The fee and the converted amount always equal what was sent, checked by a balanced double-entry ledger.</p>
      <a className='textLink' href='#journey'>Make one in the sandbox</a>
    </div>
    <div className='printer'>
      <div className='printerSlot' />
      <div className='printerFeed'>
        <motion.div className='paper' style={{ y: reduced ? 0 : y }}>
          <Rosette />
          <p className='paperHead'><Emblem size={40} /><span>Sample receipt</span></p>
          <dl>
            <div><dt>Purpose</dt><dd>Education</dd></div>
            <div><dt>Converted</dt><dd>USD {formatMinor(quote.netCents, 'USD')}</dd></div>
            <div><dt>Fee</dt><dd>USD {formatMinor(quote.feeCents, 'USD')}</dd></div>
            <div className='paperTotal'><dt>Sent</dt><dd>USD {formatMinor(quote.sendCents, 'USD')}</dd></div>
            <div className='paperHero'><dt>Arrives in Accra</dt><dd>GHS {formatMinor(quote.receiveMinor, 'GHS')}</dd></div>
          </dl>
          <p className='paperNote'>{SIMULATION_NOTICE}</p>
        </motion.div>
      </div>
    </div>
  </section>;
}

const QUESTIONS = [
  ['Does LEGACY move real money?', 'No. It is a sandbox until a licensed partner is signed. Every balance and receipt here is simulated.'],
  ['Is LEGACY a bank?', 'No. LEGACY does not hold deposits or a banking licence. Real transfers would run through licensed partners.'],
  ['Where do the rates come from?', 'They are fixed example rates stored in the app. They are not live, and nobody is offering them.'],
  ['Can I open an account?', 'Not yet. You can create a sandbox profile with a made-up name. It clears when you reload.'],
];

export default function App({ ready }) {
  return <main className='landing'>
    <Hero ready={ready} />
    <Marquee rows={BANDS} />
    <Statement text='Money crosses borders every day, and the reason for it usually gets left behind. LEGACY is a sandbox for keeping the reason attached, from the first quote to the last line of the receipt.' />
    <Story />
    <section className='desk' id='method' aria-labelledby='desk-title'>
      <div>
        <h2 id='desk-title' className='reveal'>What leaves. What arrives.</h2>
        <p>The fee comes off first. The rest converts at the rate shown and rounds to the smallest unit of the currency.</p>
        <a className='textLink' href='#costs'>Compare three destinations</a>
      </div>
      <Converter />
    </section>
    <Purpose />
    <section className='cardScene' aria-labelledby='card-title'>
      <Card3D />
      <div>
        <h2 id='card-title' className='reveal'>Made like a watch. Carried like a passport.</h2>
        <p>Freeze it, set a limit and test a purchase in the card lab. No card is issued.</p>
        <a className='textLink' href='#cards'>Open the card lab</a>
      </div>
    </section>
    <CostRace />
    <Receipt />
    <section className='faq' aria-labelledby='faq-title'>
      <h2 id='faq-title' className='reveal'>Straight answers.</h2>
      <div>{QUESTIONS.map(([q, a]) => <details key={q} name='faq'><summary>{q}</summary><p>{a}</p></details>)}</div>
    </section>
    <footer className='colophon'>
      <p className='colophonWord' aria-hidden='true'>{[...'LEGACY'].map((letter, i) => <span key={i} style={{ '--i': i }}>{letter}</span>)}</p>
      <div><p>A TTECHNOLOGIES product, founded by Thaddeus Tagoe.</p><p>Sandbox only. LEGACY is not a licensed bank or payment provider.</p></div>
    </footer>
  </main>;
}
