import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import PurposeIcon from './PurposeIcon.jsx';
import { formatMinor, quoteUsdTransfer } from '../lib/money.js';

const q = quoteUsdTransfer(10000, 'GHS');
const STEPS = [
  { title: 'Quote it', body: 'The fee comes off first, so you see what arrives before you decide anything.',
    rows: [['You send', `USD ${formatMinor(q.sendCents, 'USD')}`], ['Fee', `USD ${formatMinor(q.feeCents, 'USD')}`], ['They receive', `GHS ${formatMinor(q.receiveMinor, 'GHS')}`]] },
  { title: 'Name it', body: 'Say what the money is for. The sandbox records the purpose with the transfer.', icon: 'education',
    rows: [['Purpose', 'Education'], ['Recipient', 'A fictional school'], ['Destination', 'Accra']] },
  { title: 'Check it', body: 'Review every line while it can still be changed. Nothing is sent from here.',
    rows: [['Converted', `USD ${formatMinor(q.netCents, 'USD')}`], ['Rate', 'Example only'], ['Money moved', 'None']] },
  { title: 'Keep it', body: 'The receipt adds up to the cent and stays marked as a simulation.',
    rows: [['Fee + converted', `USD ${formatMinor(q.feeCents + q.netCents, 'USD')}`], ['Sent', `USD ${formatMinor(q.sendCents, 'USD')}`], ['Status', 'Simulated']] },
];

// On wide screens the section pins and the four steps of one transfer travel sideways along a route.
export default function Story() {
  const section = useRef(null);
  const track = useRef(null);
  const reduced = useReducedMotion();
  const [travel, setTravel] = useState(0);
  const [pinned, setPinned] = useState(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const x = useTransform(progress, [0, 1], [0, -travel]);

  useEffect(() => {
    // Pin only where a whole card fits under the heading.
    const wide = matchMedia('(min-width: 901px) and (min-height: 640px)');
    const decide = () => setPinned(wide.matches && !reduced);
    decide();
    wide.addEventListener('change', decide);
    return () => wide.removeEventListener('change', decide);
  }, [reduced]);
  // Measured after the row layout is applied, then again whenever either width changes.
  useEffect(() => {
    if (!pinned) { setTravel(0); return undefined; }
    const resize = new ResizeObserver(() => setTravel(Math.max(0, track.current.scrollWidth - track.current.parentElement.clientWidth)));
    resize.observe(track.current);
    resize.observe(track.current.parentElement);
    return () => resize.disconnect();
  }, [pinned]);

  return <section className='story' ref={section} data-pinned={pinned || undefined} style={pinned ? { height: `calc(100svh + ${travel}px)` } : undefined} aria-labelledby='story-title'>
    <div className='storyFrame'>
      <h2 id='story-title'>Follow one transfer.</h2>
      <div className='route' aria-hidden='true'><motion.i style={{ scaleX: pinned ? progress : 1 }} /></div>
      <div className='storyWindow'>
        <motion.ol ref={track} style={{ x: pinned ? x : 0 }}>
          {STEPS.map((step, i) => <li key={step.title} className='step glow'>
            <span className='stepNumber' aria-hidden='true'>{i + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            <dl>{step.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{k === 'Purpose' && <PurposeIcon id={step.icon} />}{v}</dd></div>)}</dl>
          </li>)}
        </motion.ol>
      </div>
    </div>
  </section>;
}
