import { useId } from 'react';

// The L is the corner of a globe: two meridians run from its stem to its foot, and the route ends at a point.
export const MARK_ROUTE = 'M22 15V41Q22 46 27 46H47';
const MERIDIANS = ['M22 15C36 17 47 29 47 46', 'M22 28C30 29 35 36 35 46'];

export function Emblem({ size = 36, draw = false }) {
  const id = useId();
  const gold = `url(#${id})`;
  return <svg className={draw ? 'emblem draw' : 'emblem'} width={size} height={size} viewBox='0 0 64 64' fill='none' aria-hidden='true'>
    <defs><linearGradient id={id} x1='8' y1='4' x2='56' y2='60' gradientUnits='userSpaceOnUse'>
      <stop stopColor='#A98A4C' /><stop offset='.38' stopColor='#F4E3B8' /><stop offset='.62' stopColor='#D6B675' /><stop offset='1' stopColor='#8E7038' />
    </linearGradient></defs>
    <circle cx='32' cy='32' r='31' fill='#090A0B' />
    <circle className='ring' cx='32' cy='32' r='30' stroke={gold} strokeWidth='1.6' pathLength='1' transform='rotate(-90 32 32)' />
    {size >= 64 && <circle className='ticks' cx='32' cy='32' r='27' stroke={gold} strokeWidth='2' pathLength='60' strokeDasharray='.14 .86' />}
    <g className='satellite'><circle cx='32' cy='2' r='1.9' fill='#F4E3B8' /></g>
    {MERIDIANS.map((d) => <path key={d} className='meridian' d={d} stroke={gold} strokeWidth='1.5' pathLength='1' />)}
    <path className='stem' d={MARK_ROUTE} stroke={gold} strokeWidth='5' pathLength='1' />
    <circle className='arrival' cx='47' cy='46' r='4.6' fill='#00A37A' stroke='#090A0B' strokeWidth='1.6' />
  </svg>;
}

export default function Logo({ size = 36 }) {
  return <span className='logo'><Emblem size={size} /><span className='logo-word'>LEGACY</span></span>;
}
