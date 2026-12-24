import { useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { stepAt } from '../lib/compare.js';
import { formatMinor, quoteUsdTransfer } from '../lib/money.js';

const quote = quoteUsdTransfer(10000, 'GHS');
const parts = [
  ['You send', `USD ${formatMinor(quote.sendCents, 'USD')}`, 'The full amount that leaves the sender.'],
  ['Fee comes off', `USD ${formatMinor(quote.feeCents, 'USD')}`, 'Taken once, before anything is converted.'],
  ['What gets converted', `USD ${formatMinor(quote.netCents, 'USD')}`, 'The amount left after the fee.'],
  ['The rate', `1 USD = ${quote.rate.num / quote.rate.den} GHS`, 'An illustrative sandbox rate, not a live one.'],
  ['What arrives', `GHS ${formatMinor(quote.receiveMinor, 'GHS')}`, 'Rounded once, to the nearest pesewa.'],
];

function Plate({ index }) {
  return <svg className="plate" style={{ '--i': index }} viewBox="-100 -100 200 200" fill="none">
    {index === 0 && <><circle r="98" className="pDark" /><circle r="90" pathLength="60" className="pTicks" /><circle r="72" className="pLine" /><path d="M0 0V-62M0 0L38 22" className="pHand" /><circle r="6" className="pGold" /></>}
    {index === 1 && <><circle r="44" className="pGold" /><circle r="48" pathLength="24" className="pTeeth" /><circle r="30" className="pCut" /><path d="M-30 0H30M0-30V30" className="pSpoke" /><circle r="9" className="pDarkFill" /></>}
    {index === 2 && <><circle r="98" className="pGreen" />{Array.from({ length: 12 }, (_, i) => <ellipse key={i} rx="88" ry="40" transform={`rotate(${i * 15})`} className="pRose" />)}</>}
    {index === 3 && <><circle r="82" className="pRing" /><circle r="82" pathLength="36" className="pNotch" /><circle r="54" className="pLine" /></>}
    {index === 4 && <><circle r="98" className="pIvory" /><circle r="90" pathLength="120" className="pFine" /><path d="M-38-52V40H54" className="pMark" /><path d="M-38-52C14-46 54-8 54 40" className="pArc" /><circle cx="54" cy="40" r="11" className="pGold" /></>}
  </svg>;
}

// A quote, taken apart like a watch movement. Scrolling lifts the plates off each other, so each
// figure in the list has one physical part. With reduced motion it starts already open.
export default function Movement() {
  const section = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    section.current?.style.setProperty('--p', Math.min(1, p * 1.7).toFixed(4));
    setStep(stepAt(p, parts.length));
  });
  return <section id="method" ref={section} className="movement" aria-labelledby="movement-title">
    <div className="mvPin">
      <h2 id="movement-title">Every part of a transfer, taken apart</h2>
      <div className="mvStage" aria-hidden="true"><div className="mvStack">{parts.map(([name], i) => <Plate key={name} index={i} />)}</div></div>
      <ol className="mvParts">{parts.map(([name, figure, note], i) => <li key={name} data-on={i === step || undefined}>
        <span>{name}</span><b>{figure}</b><p>{note}</p>
      </li>)}</ol>
    </div>
  </section>;
}
