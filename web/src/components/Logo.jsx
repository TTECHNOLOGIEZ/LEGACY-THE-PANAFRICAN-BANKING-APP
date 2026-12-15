import { motion, useReducedMotion } from 'framer-motion';

export default function Logo({ size = 32, animate = false, withWord = true }) {
  const reduced = useReducedMotion();
  const draw = animate && !reduced;
  return (
    <span className="logo" role="img" aria-label="LEGACY">
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect width="64" height="64" rx="16" fill="var(--legacy-green, #00654c)" />
        <motion.path d="M17 14V48H47 M26 36Q26 19 47 19L39 11 M47 19L39 27"
          stroke="white" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"
          initial={draw ? { pathLength: 0 } : false} animate={{ pathLength: 1 }}
          transition={{ duration: draw ? 0.7 : 0, ease: 'easeOut' }} />
      </svg>
      {withWord && <span className="logo-word">LEGACY</span>}
    </span>
  );
}
