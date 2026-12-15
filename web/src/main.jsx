import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './live.css';
import App from './App.jsx';
import Wallet from './Wallet.jsx';
import Studio from './Studio.jsx';

function Root() {
  const [hash, setHash] = React.useState(location.hash);
  React.useEffect(() => {
    const navigate = () => setHash(location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  React.useEffect(() => {
    if (hash === '#method') return document.getElementById('method')?.scrollIntoView();
    window.scrollTo(0, 0);
  }, [hash]);
  const wallet = hash === '#wallet';
  return <>
    <nav className="workspaceNav" aria-label="Sandbox"><a href="#">Calculator</a><a href="#wallet">Wallets</a><a href="#studio">Transfer studio →</a></nav>
    {wallet ? <Wallet /> : hash !== '#studio' && <App />}
    <div hidden={hash !== '#studio'}><Studio /></div>
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
