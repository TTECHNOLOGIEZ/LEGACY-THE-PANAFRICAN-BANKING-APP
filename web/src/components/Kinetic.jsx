import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';

// Headline whose letters flip up one by one. The heading keeps a plain accessible name.
export function SplitTitle({ text }) {
  let n = 0;
  return <h1 aria-label={text}>{text.split(' ').map((word, w) => <span key={w} aria-hidden='true'>
    <span className='word'>{[...word].map((char, i) => <span className='char' key={i} style={{ '--n': n++ }}>{char}</span>)}</span>{' '}
  </span>)}</h1>;
}

// Two bands of type that drift with the scroll and lean with its speed.
export function Marquee({ rows }) {
  const reduced = useReducedMotion();
  const band = useRef(null);
  const { scrollY } = useScroll();
  const { scrollYProgress } = useScroll({ target: band, offset: ['start end', 'end start'] });
  const speed = useSpring(useVelocity(scrollY), { stiffness: 220, damping: 40 });
  const skewX = useTransform(speed, [-2500, 0, 2500], [14, 0, -14], { clamp: true });
  const left = useTransform(scrollYProgress, [0, 1], ['0%', '-22%']);
  const right = useTransform(scrollYProgress, [0, 1], ['-22%', '0%']);
  return <div className='marquee' ref={band} aria-hidden='true'>
    {rows.map((words, i) => <motion.div key={i} style={reduced ? undefined : { x: i % 2 ? right : left, skewX }}>
      {[...words, ...words, ...words].map((word, k) => <span key={k}>{word}<i /></span>)}
    </motion.div>)}
  </div>;
}

function Lit({ progress, range, children }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

// A paragraph that lights up word by word as it crosses the screen.
export function Statement({ text }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 45%'] });
  const words = text.split(' ');
  return <section className='statement' ref={ref}>
    <p className='sr'>{text}</p>
    <p aria-hidden='true'>{reduced ? text : words.map((word, i) => <Lit key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{word}</Lit>)}</p>
  </section>;
}
