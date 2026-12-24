import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Emblem } from './Logo.jsx';

// Scrolling turns the card, the pointer tilts it and pressing it flips it. The foil highlight follows the angle.
export default function Card3D() {
  const stage = useRef(null);
  const reduced = useReducedMotion();
  const [back, setBack] = useState(false);
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] });
  const scrollTurn = useTransform(scrollYProgress, [0, 0.5, 1], [-46, -12, 20]);
  const spring = { stiffness: 120, damping: 18 };
  const tiltX = useSpring(0, spring);
  const tiltY = useSpring(0, spring);
  const flip = useSpring(0, { stiffness: 70, damping: 15 });
  const rotateY = useTransform([scrollTurn, tiltY, flip], ([a, b, c]) => (reduced ? 0 : a) + b + c);
  const shine = useTransform([rotateY, tiltX], ([y, x]) => `${50 + y * 1.4 + x}%`);

  function tilt(e) {
    if (reduced) return;
    const box = stage.current.getBoundingClientRect();
    tiltY.set(((e.clientX - box.left) / box.width - 0.5) * 34);
    tiltX.set((0.5 - (e.clientY - box.top) / box.height) * 26);
  }
  function turnOver() {
    const target = back ? 0 : 180;
    if (reduced) flip.jump(target); else flip.set(target);
    setBack(!back);
  }
  return <div className='cardStage' ref={stage} onPointerMove={tilt} onPointerLeave={() => { tiltX.set(0); tiltY.set(0); }}>
    <motion.button type='button' className='metalCard' aria-label='Turn the sample card over' aria-pressed={back} onClick={turnOver} style={{ rotateX: tiltX, rotateY, '--shine': shine }}>
      <span className='cardFace'>
        <span className='cardTop'><Emblem size={52} /><span>Sandbox</span></span>
        <span className='cardChip' />
        <span className='cardNumber'>0000 0000 0000 0000</span>
        <span className='cardName'>LEGACY</span>
      </span>
      <span className='cardFace cardBack'>
        <span className='cardStripe' />
        <span>Sample card. Not issued, and not valid for purchases.</span>
        <span className='cardName'>TTECHNOLOGIES</span>
      </span>
    </motion.button>
  </div>;
}
