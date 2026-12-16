import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { RATES, FEE_CAP_USD } from '../lib/fees.js';
import { compareCosts, stepAt } from '../lib/compare.js';

const ease = [0.22, 1, 0.36, 1];
const usd = (v) => new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' }).format(v);

/** Thin bar at the top that tracks reading progress. */
export function ScrollMeter() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return <motion.div className="scrollMeter" style={{ scaleX }} aria-hidden="true" />;
}

/** Slow ribbon of sandbox currencies. Pauses on hover; static with reduced motion. */
export function CurrencyRibbon() {
  const items = Object.entries(RATES).filter(([c]) => c !== 'USD');
  const row = items.map(([code, rate]) => <li key={code}><b>USD→{code}</b> {rate.toLocaleString('en-US')}</li>);
  return <section className="ribbon" aria-label="Example rates per 1 USD">
    <ul>{row}</ul><ul aria-hidden="true">{row}</ul>
    <p className="ribbonNote">Example rates per 1 USD. Not live.</p>
  </section>;
}

const steps = [
  ['Quote', 'See the fee and the example rate before anything else happens.'],
  ['Fund', 'Choose a demo wallet. In the sandbox, balances are pretend.'],
  ['Convert', 'The fee comes off first, then the remainder converts.'],
  ['Arrive', 'The recipient sees the estimated amount in their currency.'],
];

/** Scroll-linked walk through the four stages of a sandbox transfer. */
export function Timeline() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 60%', 'end 60%'] });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => setStep(stepAt(p, steps.length)));
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
  return <section ref={ref} className="timeline" aria-labelledby="timeline-title">
    <div className="timelineSticky">
      <small>FOUR STEPS · SANDBOX</small>
      <h2 id="timeline-title">From quote to <em>arrival.</em></h2>
      <div className="phone" aria-live="polite">
        <div className="phoneBar"><span>{steps[step][0]}</span><span>{step + 1}/4</span></div>
        <motion.div key={step} className="phoneBody" initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
          <b>{['USD 100.00', 'Demo wallet', 'USD 99.50', 'GHS 1,532.30'][step]}</b>
          <p>{steps[step][1]}</p>
        </motion.div>
        <div className="phoneTrack" aria-hidden="true"><motion.i style={{ scaleX: reduced ? 1 : fill }} /></div>
      </div>
    </div>
    <ol>{steps.map(([t, d], i) => <li key={t} data-on={i <= step || undefined}><span>{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
  </section>;
}

/** Drag the amount and watch two cost bars race. */
export function FeeRace() {
  const [amount, setAmount] = useState(1000);
  const c = compareCosts(amount);
  return <section className="race" aria-labelledby="race-title">
    <div>
      <small>COST OF SENDING</small>
      <h2 id="race-title">Fees you can <em>see.</em></h2>
      <label htmlFor="race-amount">Amount: <output>{usd(amount)}</output></label>
      <input id="race-amount" type="range" min="50" max="50000" step="50" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
      <p className="fine">Typical bank model: USD 45 wire fee plus a 3% exchange markup. LEGACY model: tiered 0.35%→0.05%, capped at USD {FEE_CAP_USD}. Both illustrative.</p>
    </div>
    <div className="bars" aria-live="polite">
      <div><span>LEGACY model</span><motion.i className="bar me" animate={{ scaleX: Math.max(c.share, 0.015) }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} /><b>{usd(c.legacy)}</b></div>
      <div><span>Typical bank model</span><motion.i className="bar them" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} /><b>{usd(c.bank)}</b></div>
      <p className="saved">Difference <strong>{usd(c.saved)}</strong></p>
    </div>
  </section>;
}

function Count({ to, prefix = '', suffix = '', decimals = 0 }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: '-60px' });
  const reduced = useReducedMotion();
  const [v, setV] = useState(reduced ? to : 0);
  useEffect(() => {
    if (!seen || reduced) return;
    const c = animate(0, to, { duration: 1.4, ease, onUpdate: setV });
    return () => c.stop();
  }, [seen, reduced, to]);
  return <b ref={ref}>{prefix}{v.toFixed(decimals)}{suffix}</b>;
}

/** Facts about the sandbox model itself — no user or volume claims. */
export function Facts() {
  return <section className="facts" aria-label="Sandbox model facts">
    <div><Count to={Object.keys(RATES).length} /><p>currencies in the sandbox</p></div>
    <div><Count to={0.05} decimals={2} suffix="%" /><p>lowest fee tier</p></div>
    <div><Count to={FEE_CAP_USD} prefix="$" /><p>fee cap per transfer</p></div>
    <div><Count to={0} prefix="$" /><p>real money moved — it’s a sandbox</p></div>
  </section>;
}
