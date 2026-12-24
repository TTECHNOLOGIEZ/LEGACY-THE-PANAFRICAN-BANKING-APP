// Guilloche line work, as printed on passports and banknotes: one closed curve traced around a circle.
const POINTS = 1440;
const d = Array.from({ length: POINTS + 1 }, (_, i) => {
  const t = (i / POINTS) * Math.PI * 14;
  const r = 62 + 30 * Math.cos((t * 17) / 7);
  return `${i ? 'L' : 'M'}${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}`;
}).join('');

export default function Rosette() {
  return <svg className='rosette' viewBox='0 0 200 200' fill='none' stroke='currentColor' strokeWidth='.45' aria-hidden='true'><path d={d} /></svg>;
}
