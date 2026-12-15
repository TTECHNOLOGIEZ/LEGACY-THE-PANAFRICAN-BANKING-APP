import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './live.css';
import Wallet from './Wallet.jsx';

function Root() {
  const [hash,setHash] = React.useState(location.hash);
  React.useEffect(() => {
    const change = () => { setHash(location.hash); window.scrollTo(0,0); };
    window.addEventListener('hashchange',change);
    return () => window.removeEventListener('hashchange',change);
  },[]);
  return ['#login','#get','#wallet'].includes(hash) ? <Wallet/> : <App/>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root/></React.StrictMode>);
