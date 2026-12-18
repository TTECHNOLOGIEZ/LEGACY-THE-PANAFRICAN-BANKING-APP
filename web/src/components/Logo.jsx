import React from 'react';
import Concierge from './Concierge.jsx';
import './signature.css';
import './engraving.css';

export const MARK_ROUTE = 'M18 12V39Q18 49 28 49H34Q47 49 47 35V29';
export default function Logo({size=32, animate=false, withWord=true}) {
  return <>
    <span className={`logo ${animate?'signature':''}`} role="img" aria-label="LEGACY">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect width="64" height="64" rx="17" fill="#00543f"/>
        <g className="fold">
          <path d="M27 12L35 20V34L27 42Z" fill="#80c8aa"/>
          <path d="M27 12L35 20V27Z" fill="#d7f4e4"/>
          <path d="M27 42L35 27V34Z" fill="#369777"/>
        </g>
        <path d={MARK_ROUTE} pathLength="1" stroke="white" strokeWidth="7" className="inkRoute"/>
        {animate && <path d={MARK_ROUTE+'V17'} pathLength="1" stroke="#f6ce80" strokeWidth="5" strokeLinecap="round" className="routeTip"/>}
        <circle cx="47" cy="17" r="6" fill="#f6ce80" className="arrivalPoint"/>
        {animate && <circle cx="47" cy="17" r="6" stroke="#f6ce80" className="echo"/>}
      </svg>
      {withWord && <span className="logo-word" aria-hidden="true">{'LEGACY'.split('').map((letter,i)=><span key={letter} style={{animationDelay:`${360+i*42}ms`}}>{letter}</span>)}</span>}
    </span>
    {withWord && !animate && <Concierge/>}
  </>;
}
