import { motion, useReducedMotion } from 'framer-motion';

const strokes = ['M15 13V49H50', 'M25 38C25 26 32 19 48 19', 'M40 11L48 19L40 27'];

export default function Logo({ size = 32, animate = false, withWord = true }) {
  const reduced = useReducedMotion();
  const draw = animate && !reduced;
  return (
    <span className="logo" role="img" aria-label="LEGACY">
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect width="64" height="64" rx="15" fill="var(--legacy-green, #00654c)" />
        <g stroke="white" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          {strokes.map((d, index) => draw ? (
            <motion.path key={d} d={d} initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.32, delay: index * 0.17, ease: 'easeOut' }} />
          ) : <path key={d} d={d} />)}
        </g>
      </svg>
      {withWord && <span className="logo-word">LEGACY</span>}
    </span>
  );
}
