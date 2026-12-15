import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './live.css';
import App from './App.jsx';
import Wallet from './Wallet.jsx';
import Studio from './Studio.jsx';
import Logo from './components/Logo.jsx';
import './theme.css';
import './workspace.css';

const pages = Object.values(import.meta.glob('./pages/*.jsx',{eager:true}));
const routes = [['','Calculator'],['#wallet','Wallets'],['#studio','Transfer studio'],...pages.map(p=>[p.path,p.title])];
function Root() {
  const [hash,setHash] = React.useState(location.hash);
  const [person,setPerson] = React.useState(null);
  const [records,setRecords] = React.useState([]);
  const active = routes.find(([path])=>path===hash)?.[0] ?? '';
  React.useEffect(()=>{
    const navigate = ()=>setHash(location.hash);
    window.addEventListener('hashchange',navigate);
    return ()=>window.removeEventListener('hashchange',navigate);
  },[]);
  const previous = React.useRef(hash);
  React.useEffect(()=>{
    const changed = previous.current !== hash;
    previous.current = hash;
    if (hash==='#method') document.getElementById('method')?.scrollIntoView();
    else if (changed) {
      window.scrollTo(0,0);
      const heading = document.querySelector('main:not([hidden]) h1');
      if (heading) { heading.tabIndex=-1; heading.focus({preventScroll:true}); }
    }
  },[hash]);
  function start(recipient) { setPerson({...recipient}); location.hash='studio'; }
  return <>
    <nav className="workspaceNav" aria-label="Sandbox"><Logo/>
      {routes.map(([path,label])=><a key={label} href={path||'#'} aria-current={active===path?'page':undefined}>{label}</a>)}
    </nav>
    {!active && <App/>}
    {active==='#wallet' && <Wallet/>}
    <div hidden={active!=='#studio'}><Studio person={person} history={records} setHistory={setRecords}/></div>
    {pages.map(({default:Page,path,title})=><main className="workspacePage" key={path} hidden={active!==path}>
      <small>LEGACY / SANDBOX · No real transactions</small><h1>{title}</h1>
      <Page start={start} records={records} active={active===path}/>
    </main>)}
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Root/></React.StrictMode>);
