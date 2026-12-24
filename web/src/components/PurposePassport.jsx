import { useState } from 'react';
import { PURPOSES } from '../lib/transfer.js';

// Choosing a purpose presses a passport stamp. The choice carries into the sandbox journey.
export default function PurposePassport() {
  const [index, setIndex] = useState(0);
  const { label } = PURPOSES[index];
  function choose(i) {
    setIndex(i);
    try { sessionStorage.setItem('legacy:purpose', PURPOSES[i].id); } catch { /* The journey will ask instead. */ }
  }
  return <section className="purpose" aria-labelledby="purpose-title">
    <div>
      <h2 id="purpose-title">Send for a reason</h2>
      <p className="lede">Choose what the money is for. In the sandbox, the purpose is recorded on your simulated receipt.</p>
      <div className="purposeList" role="group" aria-label="Purpose">
        {PURPOSES.map((p, i) => <button key={p.id} type="button" aria-pressed={i === index} onClick={() => choose(i)}>{p.label}</button>)}
      </div>
      <a className="textLink" href="#journey">Plan a transfer with a purpose</a>
    </div>
    <div className="passport" aria-hidden="true">
      <svg className="passportRose" viewBox="-100 -100 200 200" fill="none">{Array.from({ length: 24 }, (_, i) => <ellipse key={i} rx="94" ry="34" transform={`rotate(${i * 7.5})`} />)}</svg>
      <p>Purpose of transfer</p>
      <svg key={index} className="stamp" style={{ '--tilt': `${((index * 7) % 23) - 14}deg` }} viewBox="-110 -110 220 220" fill="none">
        <defs><path id="stampPath" d="M0 82A82 82 0 1 1 .01 82" /></defs>
        <circle r="104" strokeWidth="4" /><circle r="68" strokeWidth="2" />
        <text><textPath href="#stampPath" startOffset="50%" textAnchor="middle">LEGACY SANDBOX · NOT PROOF OF PAYMENT</textPath></text>
        <foreignObject x="-62" y="-40" width="124" height="80"><div className="stampLabel">{label}</div></foreignObject>
      </svg>
      <code>{'P<LEGACY<<SANDBOX<<<<<<<<<<<<<<<'}<br />{`${label.toUpperCase().replace(/ /g, '<')}<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<`.slice(0, 32)}</code>
    </div>
  </section>;
}
