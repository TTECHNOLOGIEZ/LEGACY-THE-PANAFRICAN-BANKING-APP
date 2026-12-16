import { motion, useReducedMotion } from 'framer-motion';

// The mark: an "L" whose foot turns into a route that rises to a destination.
// Origin at the top of the stem, arrival at the lime dot. One path, one dot.
export const MARK_ROUTE = 'M21 13V39a7 7 0 0 0 7 7h4c9 0 15-7 15-19';
const ease = [0.22, 1, 0.36, 1];

export default function Logo({ size = 32, animate = false, withWord = true }) {
  const reduced = useReducedMotion();
  const play = animate && !reduced;
  const Svg = play ? motion.svg : 'svg';
  const Path = play ? motion.path : 'path';
  const Dot = play ? motion.circle : 'circle';
  return (
    <span className="logo" role="img" aria-label="LEGACY">
      <Svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" fill="none"
        {...(play && { initial: { scale: 0.6, rotate: -8, opacity: 0 }, animate: { scale: 1, rotate: 0, opacity: 1 },
          transition: { type: 'spring', stiffness: 260, damping: 18 } })}>
        <rect width="64" height="64" rx="16" fill="var(--legacy-green, #00654c)" />
        <Path d={MARK_ROUTE} stroke="white" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"
          {...(play && { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.7, delay: 0.25, ease } })} />
        {play && <motion.circle cx="47" cy="18" r="5" stroke="#dcfe92" strokeWidth="2"
          initial={{ scale: 1, opacity: 0 }} animate={{ scale: [1, 2.6], opacity: [0.9, 0] }}
          transition={{ duration: 0.7, delay: 0.95, ease: 'easeOut' }} style={{ transformOrigin: '47px 18px' }} />}
        <Dot cx="47" cy="18" r="5" fill="#dcfe92"
          {...(play && { initial: { scale: 0 }, animate: { scale: 1 }, style: { transformOrigin: '47px 18px' },
            transition: { type: 'spring', stiffness: 500, damping: 14, delay: 0.9 } })} />
      </Svg>
      {withWord && <span className="logo-word" aria-hidden="true">
        {play ? 'LEGACY'.split('').map((l, i) => <span className="logo-clip" key={i}><motion.span
          initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.55 + i * 0.05, duration: 0.6, ease }}>{l}</motion.span></span>) : 'LEGACY'}
      </span>}
    </span>
  );
}
