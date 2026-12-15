import { useState } from 'react';
import { simulate } from '../lib/simulation.js';

export const path = '#routes';
export const title = 'Route map';
const cities = [
  { name: 'Accra', code: 'GHS', lon: -0.19, lat: 5.56 },
  { name: 'Lagos', code: 'NGN', lon: 3.38, lat: 6.52 },
  { name: 'Nairobi', code: 'KES', lon: 36.82, lat: -1.29 },
];
const x = longitude => (longitude + 90) * 3;
const y = latitude => (55 - latitude) * 3;

export default function Routes() {
  const [city, select] = useState(cities[0]);
  const payout = simulate('100', city.code).received / 100;
  return <>
    <p>From New York · USD 100. These routes illustrate sample payouts, not availability.</p>
    {cities.map(c => <button key={c.code} aria-pressed={city === c} onClick={() => select(c)}>{c.name}</button>)}
    <svg viewBox="0 0 450 220" width="100%" aria-hidden="true">
      <defs><pattern id="meridians" width="45" height="45" y="30" patternUnits="userSpaceOnUse"><path d="M0 45V0H45" stroke="#cbded7" fill="none" /></pattern></defs>
      <rect width="450" height="220" fill="url(#meridians)" />
      <path d="M0 165H450M270 0V220" stroke="#71978b" strokeDasharray="3 4" />
      <text x="8" y="181">Equator</text><text x="24" y="29">New York</text>
      <path d={`M48 43 Q175 0 ${x(city.lon)} ${y(city.lat)}`} stroke="#00654c" strokeWidth="2" fill="none" />
      <circle cx="48" cy="43" r="4" />
      {cities.map(c => <circle key={c.code} cx={x(c.lon)} cy={y(c.lat)} r={city === c ? 6 : 3} fill={city === c ? '#00654c' : '#71978b'} />)}
      <text x={x(city.lon)} y={y(city.lat) + 29} textAnchor="middle">{city.name}</text>
    </svg>
    <p role="status">New York to {city.name}: {city.code} {payout.toFixed(2)} after fees.</p>
  </>;
}
