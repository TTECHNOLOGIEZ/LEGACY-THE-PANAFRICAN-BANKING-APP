import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform, useMotionValue, animate } from 'framer-motion';
import Intro from './components/Intro.jsx';
import Logo from './components/Logo.jsx';
import Converter from './components/Converter.jsx';
import Globe from './components/Globe.jsx';
import Reveal from './components/Reveal.jsx';

function Counter({ to, suffix = '', prefix = '' }) {
  const v = useMotionValue(0); const [n, setN] = useState(0); const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { animate(v, to, { duration: 2, ease: [0.22, 1, 0.36, 1] }); io.disconnect(); } });
    io.observe(ref.current); const un = v.on('change', (x) => setN(x)); return () => { io.disconnect(); un(); };
  }, [to, v]);
  return <span ref={ref}>{prefix}{Math.round(n).toLocaleString()}{suffix}</span>;
}

function Magnetic({ children }) {
  const x = useMotionValue(0); const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 }); const sy = useSpring(y, { stiffness: 200, damping: 15 });
  return (
    <motion.div style={{ x: sx, y: sy, display: 'inline-block' }}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.3); y.set((e.clientY - r.top - r.height / 2) * 0.3); }}
      onMouseLeave={() => { x.set(0); y.set(0); }}>{children}</motion.div>
  );
}

const features = [
  { k: '01', t: 'Real rate. Always.', d: 'You get the mid-market rate you see on Google. No markup hidden in the spread — ever.' },
  { k: '02', t: 'Built for big numbers', d: 'Send $5 or $5M. Tiered pricing drops as you scale, with a hard $250 fee cap.' },
  { k: '03', t: '180+ countries', d: 'Local rails — SEPA, Faster Payments, ACH, PIX, UPI, M-Pesa, MoMo — for same-day arrival.' },
  { k: '04', t: 'Bank-grade security', d: 'Licensed partners, segregated accounts, passkeys, and real-time fraud scoring on every transfer.' },
  { k: '05', t: 'Global accounts', d: 'Get paid like a local with USD, EUR and GBP account details in minutes.' },
  { k: '06', t: 'Stablecoin rails', d: 'Optional USDC settlement for corridors where banks are slow — converted to local cash on arrival.' },
];

const rows = [
  ['Fee on $100,000', '$200', '$350–$600', '$3,045+'],
  ['FX markup', '0%', '0.4–1%', '2–4%'],
  ['Fee cap', '$250', 'None', 'None'],
  ['Transfer limit', '$5M / day', '$1M', 'Varies'],
  ['Arrival', 'Minutes', '1–2 days', '3–5 days'],
];

const marquee = ['Lagos', 'London', 'Accra', 'Dubai', 'Nairobi', 'Toronto', 'Mumbai', 'Berlin', 'São Paulo', 'Sydney', 'Johannesburg', 'New York'];

export default function App() {
  const [intro, setIntro] = useState(true);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -120]);
  const heroO = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const words = 'Send fortunes, not fees.'.split(' ');

  return (
    <>
      <AnimatePresence>{intro && <Intro key="intro" onDone={() => setIntro(false)} />}</AnimatePresence>
      <motion.div className="progress" style={{ scaleX: progress }} />

      <motion.header className="nav" initial={{ y: -80 }} animate={{ y: intro ? -80 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 20 }}>
        <Logo size={30} />
        <nav>{['Send', 'Business', 'Accounts', 'Pricing', 'Security'].map((l) => <a key={l} href={`#${l.toLowerCase()}`}>{l}</a>)}</nav>
        <div className="nav-cta"><a href="#login">Log in</a><Magnetic><a className="btn primary" href="#get">Get started</a></Magnetic></div>
      </motion.header>

      <main>
        <section className="hero">
          <div className="blob b1" /><div className="blob b2" />
          <motion.div className="hero-copy" style={{ y: heroY, opacity: heroO }}>
            <motion.span className="pill" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: intro ? 0 : 1, scale: 1 }}><i /> Now live in 180+ countries</motion.span>
            <h1>
              {words.map((w, i) => (
                <span className="mask" key={i}><motion.span initial={{ y: '110%' }} animate={{ y: intro ? '110%' : 0 }} transition={{ delay: 0.15 + i * 0.09, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>{i === 2 ? <em>{w}</em> : w}&nbsp;</motion.span></span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: intro ? 0 : 1 }} transition={{ delay: 0.7 }}>
              LEGACY moves large sums across borders at the real exchange rate, with fees that shrink as you send more — capped at $250, no matter the amount.
            </motion.p>
            <motion.div className="cta-row" initial={{ opacity: 0, y: 20 }} animate={{ opacity: intro ? 0 : 1, y: 0 }} transition={{ delay: 0.9 }}>
              <Magnetic><a className="btn primary lg" href="#get">Open free account</a></Magnetic>
              <a className="btn ghost lg" href="#pricing">See pricing →</a>
            </motion.div>
          </motion.div>
          {!intro && <Converter />}
        </section>

        <div className="marquee"><div className="track">{[...marquee, ...marquee].map((c, i) => <span key={i}>{c} <b>•</b></span>)}</div></div>

        <section className="stats">
          {[[180, '+', '', 'countries'], [250, '', '$', 'max fee, any amount'], [0, '%', '', 'FX markup'], [5, 'M', '$', 'daily limit']].map(([n, s, p, l], i) => (
            <Reveal key={l} delay={i * 0.1} className="stat"><strong><Counter to={n} suffix={s} prefix={p} /></strong><span>{l}</span></Reveal>
          ))}
        </section>

        <section id="send" className="split">
          <Reveal><span className="eyebrow">Global network</span><h2>Money that moves like a message.</h2><p>We route every transfer over the fastest local rail in each country, so your money never sits in a correspondent bank queue.</p></Reveal>
          <Reveal delay={0.2}><Globe /></Reveal>
        </section>

        <section className="features">
          <Reveal><span className="eyebrow">Why LEGACY</span><h2>Everything banks charge for. Nothing they hide.</h2></Reveal>
          <div className="grid">
            {features.map((f, i) => (
              <Reveal key={f.k} delay={(i % 3) * 0.1}>
                <motion.article className="card feature" whileHover={{ y: -8, boxShadow: '0 30px 60px -20px rgba(59,91,255,.25)' }}>
                  <span className="k">{f.k}</span><h3>{f.t}</h3><p>{f.d}</p>
                </motion.article>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="pricing" className="compare">
          <Reveal><span className="eyebrow">Pricing</span><h2>The math is the marketing.</h2></Reveal>
          <Reveal delay={0.15}>
            <table>
              <thead><tr><th /><th className="us">LEGACY</th><th>Fintech apps</th><th>Banks</th></tr></thead>
              <tbody>{rows.map((r, i) => (
                <motion.tr key={r[0]} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                  {r.map((c, j) => <td key={j} className={j === 1 ? 'us' : ''}>{c}</td>)}
                </motion.tr>
              ))}</tbody>
            </table>
            <p className="fine">Competitor figures are typical published ranges and vary by corridor.</p>
          </Reveal>
        </section>

        <section className="final">
          <Reveal><Logo size={64} withWord={false} /><h2>Build a legacy,<br /><em>not a fee bill.</em></h2>
            <Magnetic><a className="btn primary lg" href="#get">Get started — it’s free</a></Magnetic></Reveal>
        </section>
      </main>

      <footer><Logo size={24} /><span>© {new Date().getFullYear()} LEGACY. Money services provided via licensed partners.</span></footer>
    </>
  );
}
