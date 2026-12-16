import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import Logo from './Logo.jsx';

const questions = [
  ['Does LEGACY move real money?', 'No. LEGACY is a sandbox until a licensed partner is signed. Every figure on this page is an estimate.'],
  ['Where do the rates come from?', 'Fixed example rates in the fee engine, unless a rate provider is configured. The converter says which one you are seeing.'],
  ['What is the bank comparison based on?', 'A simple model: USD 45 plus a 3% exchange markup. It is not a quote from any specific bank.'],
  ['Can I open an account?', 'Not yet. The wallets and transfers here are demonstrations so you can see how the product will work.'],
];
const ease = [0.22, 1, 0.36, 1];

// Accordion: height animates so the answer visibly unfolds from its question.
export function Faq() {
  const [open, setOpen] = useState(0);
  const reduced = useReducedMotion();
  return <section className="faq" aria-labelledby="faq-title">
    <h2 id="faq-title">Questions, answered plainly.</h2>
    <div>{questions.map(([q, a], i) => {
      const expanded = open === i;
      return <div className="faqItem" key={q}>
        <h3><button type="button" id={`faq-q${i}`} aria-expanded={expanded} aria-controls={`faq-a${i}`} onClick={() => setOpen(expanded ? -1 : i)}>
          <span>{q}</span><motion.i aria-hidden="true" animate={{ rotate: expanded ? 45 : 0 }} transition={{ duration: reduced ? 0 : 0.3, ease }}>+</motion.i>
        </button></h3>
        <AnimatePresence initial={false}>
          {expanded && <motion.div id={`faq-a${i}`} role="region" aria-labelledby={`faq-q${i}`} className="faqAnswer"
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.4, ease }}><p>{a}</p></motion.div>}
        </AnimatePresence>
      </div>;
    })}</div>
  </section>;
}

// Footer: the wordmark rises letter by letter as it enters view, closing the loop with the intro.
export function Closing() {
  const reduced = useReducedMotion();
  const letters = 'LEGACY'.split('');
  return <footer className="closing">
    <div className="closingTop">
      <Logo size={44} withWord={false} />
      <p>Built in the open for people who send money home.<br />Sandbox only. No accounts, no transfers, no real funds.</p>
      <a className="start" href="#studio">Try a sample transfer ↗</a>
    </div>
    <p className="closingWord" aria-hidden="true">
      {letters.map((l, i) => <span key={i}><motion.span initial={reduced ? false : { y: '105%' }} whileInView={{ y: 0 }}
        viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.8, delay: i * 0.06, ease }}>{l}</motion.span></span>)}
    </p>
  </footer>;
}
