import { useState } from 'react';
export const path = '#reference';
export const title = 'Reference rates';
const codes = ['EUR', 'GBP', 'CAD'];
export default function Reference() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('');
  async function refresh() {
    setStatus('Loading');
    setData(null);
    try {
      const response = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,CAD', {
        signal: AbortSignal.timeout(8000), credentials: 'omit', referrerPolicy: 'no-referrer',
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (result.base !== 'USD' || !/^\d{4}-\d\d-\d\d$/.test(result.date) ||
          !codes.every(c => Number.isFinite(result.rates[c]) && result.rates[c] > 0)) throw new Error();
      setData(result);
      setStatus(`Published ${result.date}`);
    } catch { setStatus('Rates unavailable. Try again later.'); }
  }
  return <>
    <p>Daily reference values from Frankfurter for one US dollar. These do not change the sample transfer rates.</p>
    <button disabled={status === 'Loading'} onClick={refresh}>Fetch reference rates</button>
    <p role="status">{status}</p>
    {data && codes.map(c => <article key={c}>{c} {data.rates[c].toFixed(5)}</article>)}
  </>;
}
