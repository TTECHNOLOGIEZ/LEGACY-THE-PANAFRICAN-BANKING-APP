import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './live.css';
import App from './App.jsx';
import Wallet from './Wallet.jsx';
import Studio from './Studio.jsx';

function Root() {
  const [hash, setHash] = React.useState(location.hash);
  const previous = React.useRef(hash);
  React.useEffect(() => {
    const navigate = () => setHash(location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  React.useEffect(() => {
    const changed = previous.current !== hash;
    previous.current = hash;
    if (hash === '#method') {
      document.getElementById('method')?.scrollIntoView();
    } else if (changed) {
      window.scrollTo(0, 0);
      const heading = document.querySelector('main:not([hidden]) h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({preventScroll:true});
      }
    }
  }, [hash]);
  return <>
    <nav className="workspaceNav" aria-label="Sandbox"><a href="#">Calculator</a><a href="#wallet">Wallets</a><a href="#studio">Transfer studio →</a></nav>
    {hash === '#wallet' ? <Wallet /> : hash !== '#studio' && <App />}
    <div hidden={hash !== '#studio'}><Studio /></div>
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
