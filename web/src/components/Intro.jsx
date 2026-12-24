import { useEffect, useRef, useState } from 'react';
import { Emblem } from './Logo.jsx';

// Plays on every load and whenever the logo is pressed. The emblem draws itself, then flies to its place
// in the navigation while the doors open. Any key or tap skips it. Reduced motion never mounts it.
export default function Intro({ quick, onReveal, onDone }) {
  const mark = useRef(null);
  const leaving = useRef(false);
  const [flight, setFlight] = useState(null);

  useEffect(() => {
    const page = document.documentElement;
    page.dataset.intro = 'on';
    let end;
    function leave() {
      if (leaving.current) return;
      leaving.current = true;
      const from = mark.current.getBoundingClientRect();
      const to = document.querySelector('.nav .emblem').getBoundingClientRect();
      setFlight({
        '--fly-x': `${to.x + to.width / 2 - from.x - from.width / 2}px`,
        '--fly-y': `${to.y + to.height / 2 - from.y - from.height / 2}px`,
        '--fly-s': to.width / from.width,
      });
      onReveal();
      end = setTimeout(onDone, 950);
    }
    const key = (e) => { if (!e.repeat) leave(); };
    const hold = setTimeout(leave, quick ? 1350 : 2700);
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', leave);
    return () => {
      clearTimeout(hold);
      clearTimeout(end);
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', leave);
      delete page.dataset.intro;
    };
  }, []);

  return <div className='intro' data-quick={quick || undefined} data-leaving={flight ? true : undefined} style={flight ?? undefined} aria-hidden='true'>
    <i className='door' /><i className='door' />
    <div className='introStage'>
      <div className='introMark' ref={mark}><Emblem size={148} draw /></div>
      <p className='introWord'>{'LEGACY'.split('').map((letter, i) => <span key={i}><b style={{ '--i': i }}>{letter}</b></span>)}</p>
      <p className='introLine'>Borderless financial intelligence</p>
    </div>
  </div>;
}
