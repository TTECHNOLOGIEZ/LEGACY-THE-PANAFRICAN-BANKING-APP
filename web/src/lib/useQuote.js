import { useEffect, useMemo, useState } from 'react';
import { quote } from './fees.js';

const API = import.meta.env.VITE_API_URL || 'https://legacy-api-jsq7.onrender.com';

// Optimistic: render the local quote instantly, then reconcile with the server (debounced).
export function useQuote(amount, from, to) {
  const local = useMemo(() => quote(amount || 0, from, to), [amount, from, to]);
  const [remote, setRemote] = useState(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    setRemote(null);
    if (!(amount > 0)) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`${API}/v1/quote?amount=${amount}&from=${from}&to=${to}`, { signal: ctrl.signal });
        if (!r.ok) throw new Error(String(r.status));
        setRemote(await r.json());
        setLive(true);
      } catch (e) {
        if (e.name !== 'AbortError') setLive(false);
      }
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [amount, from, to]);

  return { ...(remote || local), live: live && !!remote };
}
