import './logo.css';

// The emblem: an L forms the two axes of a globe quadrant. One route leaves the top of the L,
// crosses the quadrant like a watch hand, and lands on the point of arrival.
export const MARK_ROUTE = 'M21 17V45H45';
export const MARK_ARC = 'M21 17C37 19 45 30 45 45';

export function Emblem({ size = 36 }) {
  return <svg className="emblem" width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="31" fill="#090A0B" />
    <circle className="eBezel" cx="32" cy="32" r="30" pathLength="1" stroke="#D6B675" strokeWidth="1.3" />
    <circle className="eTicks" cx="32" cy="32" r="27" pathLength="60" stroke="#D6B675" strokeWidth="2" strokeDasharray=".22 .78" />
    <path className="eMeridian" d="M21 28C30 29 34 35 34 45" pathLength="1" stroke="#1FA37F" strokeWidth="1.8" />
    <path className="eL" d={MARK_ROUTE} pathLength="1" stroke="#F7F5EF" strokeWidth="5" strokeLinecap="square" />
    <path className="eArc" d={MARK_ARC} pathLength="1" stroke="#D6B675" strokeWidth="2.2" />
    <circle className="eEcho" cx="45" cy="45" r="4" stroke="#D6B675" />
    <circle className="ePoint" cx="45" cy="45" r="4" fill="#D6B675" />
  </svg>;
}

export default function Logo({ size = 36, withWord = true }) {
  return <span className="logo">
    <Emblem size={size} />
    {withWord && <span className="logoWord" aria-hidden="true">LEGACY</span>}
  </span>;
}
