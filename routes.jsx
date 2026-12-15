import React,{useState,useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import Recipient from './recipient.jsx';
function Routes(){
 const [from,setFrom]=useState('US'),[to,setTo]=useState('DE');
 const supported=from==='US'&&['DE','FR'].includes(to);
 useLayoutEffect(()=>{document.getElementById('root').hidden=!supported},[supported]);
 return <fieldset style={{maxWidth:'70rem',margin:'1rem auto',border:'1px solid #ccd7ce'}}><legend>Demo route</legend><label>Sending country <select value={from} onChange={e=>setFrom(e.target.value)}><option value="US">United States</option><option value="GB">United Kingdom</option></select></label><label>Receiving country <select value={to} onChange={e=>setTo(e.target.value)}><option value="DE">Germany</option><option value="FR">France</option><option value="CA">Canada</option></select></label><p role="status">{supported?'Illustrative USD to EUR route.':'No sandbox quote for this route. Choose United States to Germany or France.'}</p>{supported&&<Recipient key={from+to}/>}</fieldset>;
}
createRoot(document.getElementById('routes')).render(<Routes/>);
