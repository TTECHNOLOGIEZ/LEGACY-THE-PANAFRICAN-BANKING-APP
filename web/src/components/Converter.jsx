import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RATES } from '../lib/fees.js';
import { useQuote } from '../lib/useQuote.js';

const fmt = (n, c) => new Intl.NumberFormat('en', { style: 'currency', currency: c, maximumFractionDigits: 2 }).format(n || 0);
const codes = Object.keys(RATES);

export default function Converter() {
  const [amount, setAmount] = useState(250000);
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('GHS');
  const q = useQuote(Number(amount) || 0, from, to);

  return (
    <motion.div className="card converter" initial={{ opacity: 0, y: 40, rotateX: 12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: 0.5, duration: 1, ease: [0.22, 1, 0.36, 1] }} whileHover={{ y: -4 }}>
      <span className={`live ${q.live ? 'on' : ''}`}><i />{q.live ? 'Live quote' : 'Estimate'}</span>
      <label className="field"><span>You send</span>
        <div className="row">
          <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))} aria-label="Amount" />
          <select value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From currency">{codes.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
      </label>
      <motion.button className="swap" whileTap={{ rotate: 180 }} onClick={() => { setFrom(to); setTo(from); }} aria-label="Swap currencies">⇅</motion.button>
      <label className="field"><span>They receive</span>
        <div className="row">
          <AnimatePresence mode="popLayout">
            <motion.output key={Math.round(q.received) + to} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>{fmt(q.received, to)}</motion.output>
          </AnimatePresence>
          <select value={to} onChange={(e) => setTo(e.target.value)} aria-label="To currency">{codes.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
      </label>
      <dl className="meta">
        <div><dt>Mid-market rate</dt><dd>1 {from} = {q.rate.toFixed(4)} {to}</dd></div>
        <div><dt>LEGACY fee</dt><dd>{fmt(q.fee, from)}</dd></div>
        <div className="save"><dt>You save vs. banks</dt><dd>{fmt(q.saved, from)}</dd></div>
        <div><dt>Arrives</dt><dd>Minutes, most corridors</dd></div>
      </dl>
      <motion.button className="btn primary block" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>Send with LEGACY</motion.button>
      <p className="fine">Indicative rates. Live pricing is locked for 30s at checkout.</p>
    </motion.div>
  );
}
