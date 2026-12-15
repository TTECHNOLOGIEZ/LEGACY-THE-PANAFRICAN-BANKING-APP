import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './live.css';
import App from './App.jsx';
import Wallet from './Wallet.jsx';
import Studio from './Studio.jsx';
import Logo from './components/Logo.jsx';
import './theme.css';

const routes = [['', 'Calculator'], ['#wallet', 'Wallets'], ['#studio', 'Transfer studio']];
function Root() {
  const [hash, setHash] = React.useState(location.hash);
  const previous = React.useRef(hash);
  const active = routes.find(([path]) => path === hash)?.[0] ?? '';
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
      const heading = document.querySelector('main h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({preventScroll:true});
      }
    }
  }, [hash]);
  return <>
    <nav className="workspaceNav" aria-label="Sandbox">
      <Logo />
      {routes.map(([path,label]) => <a key={label} href={path || '#'} aria-current={active === path ? 'page' : undefined}>{label}</a>)}
    </nav>
    {active === '#wallet' ? <Wallet /> : !active && <App />}
    <div hidden={active !== '#studio'}><Studio /></div>
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
