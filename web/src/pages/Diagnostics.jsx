import { useEffect, useState } from 'react';
export const path = '#diagnostics';
export const title = 'App health';
const empty = { errors: 0, rejected: 0 };
export default function Diagnostics({ active }) {
  const [counts, setCounts] = useState(empty);
  useEffect(() => {
    const error = () => setCounts(c => ({ ...c, errors: c.errors + 1 }));
    const rejection = () => setCounts(c => ({ ...c, rejected: c.rejected + 1 }));
    window.addEventListener('error', error);
    window.addEventListener('unhandledrejection', rejection);
    return () => {
      window.removeEventListener('error', error);
      window.removeEventListener('unhandledrejection', rejection);
    };
  }, []);
  if (!active) return null;
  return <>
    <p>Browser events since the app mounted or counters were reset. No messages or personal details are sent.</p>
    <dl><dt>Uncaught errors</dt><dd>{counts.errors}</dd><dt>Unhandled promise rejections</dt><dd>{counts.rejected}</dd></dl>
    <button onClick={() => setCounts(empty)}>Reset counters</button>
    <p><a href="#operations">Check API availability</a></p>
  </>;
}
