import { motion } from 'framer-motion';

// The mark: an "L" (foundation) with an orbit arc (money in motion) ending in a node (arrival).
export default function Logo({ size = 32, animate = false, withWord = true }) {
  const draw = (delay) => (animate
    ? { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { duration: 1.1, delay, ease: [0.65, 0, 0.35, 1] } }
    : {});
  return (
    <span className="logo" aria-label="LEGACY">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <motion.rect width="64" height="64" rx="16" fill="#0A0A0B"
          {...(animate ? { initial: { scale: 0.4, rotate: -20, opacity: 0 }, animate: { scale: 1, rotate: 0, opacity: 1 }, transition: { type: 'spring', stiffness: 160, damping: 16 } } : {})}
          style={{ originX: '50%', originY: '50%' }} />
        <motion.path d="M22 14v30a6 6 0 0 0 6 6h16" stroke="#fff" strokeWidth="5" strokeLinecap="round" {...draw(0.35)} />
        <motion.path d="M34 14c8 0 14 6 14 14" stroke="#3B5BFF" strokeWidth="5" strokeLinecap="round" {...draw(0.9)} />
        <motion.circle cx="48" cy="28" r="3.5" fill="#3B5BFF"
          {...(animate ? { initial: { scale: 0 }, animate: { scale: [0, 1.8, 1] }, transition: { delay: 1.8, duration: 0.6 } } : {})} />
      </svg>
      {withWord && <span className="logo-word">LEGACY</span>}
    </span>
  );
}
