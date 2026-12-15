import { motion } from 'framer-motion';
import Logo from './Logo.jsx';

const letters = 'LEGACY'.split('');

export default function Intro({ onDone }) {
  return (
    <motion.div className="intro" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
      <div className="intro-inner">
        <Logo size={112} animate withWord={false} />
        <div className="intro-word">
          {letters.map((l, i) => (
            <motion.span key={i} initial={{ y: '110%' }} animate={{ y: 0 }}
              transition={{ delay: 1.2 + i * 0.07, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={i === letters.length - 1 ? () => setTimeout(onDone, 700) : undefined}>{l}</motion.span>
          ))}
        </div>
        <motion.div className="intro-bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.4, ease: 'easeInOut' }} />
      </div>
    </motion.div>
  );
}
