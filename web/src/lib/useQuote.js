import { useEffect, useState } from 'react';
import { quote } from './fees.js';
import { simulate } from './simulation.js';

const API = import.meta.env.VITE_API_URL || 'https://legacy-api-jsq7.onrender.com';

export function useQuote(amount, from, to) {
  const [remote, setRemote] = useState(null);
  const key = new URLSearchParams({amount,from,to}).toString();
  const local = quote(amount, from, to);
  const simulation = from === 'USD' ? simulate(String(amount), to) : null;
  if (simulation) {
    local.fee = simulation.fee / 100;
    local.received = simulation.received / 100;
  }
  useEffect(() => {
    if (!(amount > 0)) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`${API}/v1/quote?${key}`, {signal: controller.signal});
        if (!response.ok) return;
        const result = await response.json();
        if (!controller.signal.aborted) setRemote({key, result});
      } catch { /* The local example remains available offline. */ }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [amount, key]);
  const data = remote?.key === key ? remote.result : null;
  const agrees = ['rate','fee','received'].every(field => Number.isFinite(data?.[field]) && Math.abs(data[field]-local[field]) < 1e-8);
  return agrees ? {...local,rate:data.rate,fee:data.fee,received:data.received,live:true} : {...local,live:false};
}
