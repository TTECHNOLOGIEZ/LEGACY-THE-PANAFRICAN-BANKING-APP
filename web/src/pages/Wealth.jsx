import { useEffect, useState } from 'react';

export const path = '#wealth';
export const title = 'Plan ahead';
const usd = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', currencyDisplay: 'code', maximumFractionDigits: 0 });
const BUCKETS = ['Flexible savings', 'Timed savings, 60 seconds', 'Investment'];
const SCENARIOS = [['Adverse', 2], ['Baseline', 5], ['Optimistic', 8]];

export default function Wealth({ active }) {
  const [funds, setFunds] = useState([3000, 500, 0, 1500]);
  const [bucket, setBucket] = useState(1);
  const [amount, setAmount] = useState(100);
  const [monthly, setMonthly] = useState(150);
  const [goal, setGoal] = useState(10000);
  const [years, setYears] = useState(5);
  const [scenario, setScenario] = useState(1);
  const [message, setMessage] = useState('');
  const [unlock, setUnlock] = useState(0);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!unlock) return undefined;
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0, unlock - Date.now()) + 50);
    return () => clearTimeout(timer);
  }, [unlock]);
  if (!active) return null;

  const locked = unlock > now;
  const start = funds[3];
  const saved = funds[1] + funds[2];
  const project = (rate) => {
    const points = [start];
    let value = start;
    for (let i = 1; i <= years * 12; i++) {
      value = value * (1 + rate / 1200) + monthly;
      if (i % 12 === 0) points.push(value);
    }
    return points;
  };
  const points = project(SCENARIOS[scenario][1]);
  const end = points.at(-1);
  function move(sign) {
    const n = sign * amount;
    if (!Number.isSafeInteger(amount) || amount <= 0 || funds[0] < n || funds[bucket] < -n) return setMessage('Enter whole dollars within the available balance.');
    if (bucket === 2 && locked) return setMessage('These savings are locked for the demo minute.');
    if (bucket === 2 && sign > 0) { setNow(Date.now()); setUnlock(Date.now() + 60000); }
    setFunds(funds.map((v, i) => (i === 0 ? v - n : i === bucket ? v + n : v)));
    return setMessage(`Simulated ${sign > 0 ? 'deposit' : 'withdrawal'} of ${usd(amount)}.`);
  }
  return <div className='plan'>
    <section>
      <h2>{usd(funds.reduce((a, b) => a + b))} simulated</h2>
      <p>Cash {usd(funds[0])}. Savings {usd(saved)}. Invested {usd(start)}. Resets on reload.</p>
      <label>Move money to or from<select value={bucket} onChange={(e) => { setBucket(+e.target.value); setMessage(''); }}>{BUCKETS.map((name, i) => <option key={name} value={i + 1}>{name}: {usd(funds[i + 1])}</option>)}</select></label>
      <label>Whole USD<input type='number' min='1' value={amount || ''} onChange={(e) => setAmount(+e.target.value)} /></label>
      <button onClick={() => move(1)}>Deposit</button><button onClick={() => move(-1)}>Withdraw</button>
      <p role='status'>{message}</p>
      {locked && <p>Timed savings open at {new Date(unlock).toLocaleTimeString()}.</p>}
      <label>Savings target: {usd(goal)}<input type='range' min='500' max='20000' step='500' value={goal} onChange={(e) => setGoal(+e.target.value)} /></label>
      <progress aria-label='Savings target' max={goal} value={Math.min(goal, saved)} />
    </section>
    <section>
      <h2>{usd(end)} in {years} {years === 1 ? 'year' : 'years'}</h2>
      <p>{SCENARIOS[scenario][0]} scenario at {SCENARIOS[scenario][1]}% a year, of which {usd(end - start - monthly * 12 * years)} is growth.</p>
      <svg viewBox='0 0 320 150' role='img' aria-label={`Projected balance rises from ${usd(start)} to ${usd(end)}`}>{points.map((n, i) => {
        const x = 10 + (300 * i) / years;
        const y = 140 - (125 * n) / (end || 1);
        return <path key={i} d={`M${x} 140V${y}`} stroke='var(--gold)' strokeWidth='7'><title>Year {i}: {usd(n)}</title></path>;
      })}</svg>
      <div role='group' aria-label='Scenario'>{SCENARIOS.map(([name], i) => <button key={name} aria-pressed={i === scenario} onClick={() => setScenario(i)}>{name}</button>)}</div>
      <label>Monthly addition: {usd(monthly)}<input type='range' min='0' max='1500' step='25' value={monthly} onChange={(e) => setMonthly(+e.target.value)} /></label>
      <label>Years: {years}<input type='range' min='1' max='20' value={years} onChange={(e) => setYears(+e.target.value)} /></label>
      <p>This is arithmetic, not a forecast or advice. It assumes a constant yearly rate and leaves out inflation, fees and tax. Investments can lose value.</p>
    </section>
  </div>;
}
