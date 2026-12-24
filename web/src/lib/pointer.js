// One delegated listener for the two pointer effects: surfaces that catch light and buttons that lean.
const GLOW = '.glow, .workspace article, .workspace .fiHero, .portfolio6, .tiles6 button, .toolMenu a';
const MAGNET = '.button, .cta';

export function followPointer() {
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let leaning = null;
  function move(e) {
    const target = e.target instanceof Element ? e.target : null;
    const lit = target?.closest(GLOW);
    if (lit) {
      const box = lit.getBoundingClientRect();
      lit.style.setProperty('--px', `${e.clientX - box.left}px`);
      lit.style.setProperty('--py', `${e.clientY - box.top}px`);
    }
    const magnet = target?.closest(MAGNET);
    if (leaning && leaning !== magnet) leaning.style.translate = '';
    leaning = magnet;
    if (magnet) {
      const box = magnet.getBoundingClientRect();
      magnet.style.translate = `${(e.clientX - box.left - box.width / 2) * 0.16}px ${(e.clientY - box.top - box.height / 2) * 0.28}px`;
    }
  }
  window.addEventListener('pointermove', move, { passive: true });
  return () => window.removeEventListener('pointermove', move);
}
