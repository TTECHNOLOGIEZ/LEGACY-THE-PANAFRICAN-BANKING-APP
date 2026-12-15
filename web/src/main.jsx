import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './live.css';
import App from './App.jsx';
import Wallet from './Wallet.jsx';

function Root() {
  const [wallet, setWallet] = React.useState(location.hash === '#wallet');
  React.useEffect(() => {
    function navigate() {
      setWallet(location.hash === '#wallet');
      if (!location.hash || location.hash === '#wallet') window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  React.useEffect(() => {
    const heading = document.querySelector('main h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
    if (location.hash === '#method') document.getElementById('method')?.scrollIntoView();
  }, [wallet]);
  return wallet ? <Wallet /> : <App />;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
