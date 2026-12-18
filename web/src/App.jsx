import {useState} from 'react';
import Converter from './components/Converter.jsx';
import RouteGlobe from './components/RouteGlobe.jsx';
import {simulate} from './lib/simulation.js';
import {Faq,Closing} from './components/Closing.jsx';
import {CurrencyRibbon,Timeline,FeeRace,Facts} from './components/Showcase.jsx';
import './home.css';
import './arrival.css';
import './motion.css';
import './closing.css';
import './landing.css';
import './coast.css';
const routes=[['Accra','GHS'],['Lagos','NGN'],['Nairobi','KES']];
const products=[['wallet','Wallet','Explore currency balances'],['wealth','Wealth','Plan monthly savings'],['statements','Activity','Review your transfers'],['costs','Fees','Compare exchange rates']];
export default function App(){
 const [index,pick]=useState(0),[back,flip]=useState(false);
 const [city,code]=routes[index];
 return <div className="studioHome coast">
 <main><div className="lead"><small>LEGACY / PAN-AFRICAN BANKING DEMO</small><h1>Send across<br/>Africa. <em>See what arrives.</em></h1><p>Compare the cost of sending dollars to Ghana, Nigeria or Kenya. Try an example rate and see the payout after fees. No money moves.</p><a className="start" href="#studio">Try a transfer ↗</a> <a href="#overview">Open dashboard →</a></div><Converter/></main>
 <CurrencyRibbon/>
 <div className="shelf"><div className="plastic"><button className="sample" aria-label="Flip demo card" aria-pressed={back} onClick={()=>flip(!back)}>{back?'ATLAS / DEMO ONLY':'LEGACY'}<span>{back?'Not valid for purchases':'••••  ••••  ••••  0926'}</span><small>Tap to flip</small></button><a href="#cards">Manage virtual card →</a></div>
 {products.map(([url,title,desc],i)=><a key={url} href={'#'+url}><small>0{i+1} / ↗</small><strong>{title}</strong>{desc}</a>)}</div>
 <section className="journey"><div><small>ROUTE EXPLORER / USD 100</small><h2>What arrives in {city}?</h2>{routes.map(([name],i)=><button key={name} aria-pressed={index===i} onClick={()=>pick(i)}>{name}</button>)}<p>Illustrative payout after the demo fee.</p><svg className="wovenRoute" viewBox="0 0 400 120" fill="none" aria-hidden="true">{Array.from({length:12},(_,i)=><path key={code+i} pathLength="1" stroke={i===5?'#be903a':'currentColor'} d={`M4 95 Q180 ${i*15-50+index*20} 396 24`}/>)}</svg></div><div aria-live="polite"><RouteGlobe code={code}/><b>{code} {(simulate('100',code).received/100).toLocaleString('en-US',{minimumFractionDigits:2})}</b></div></section>
 <section id="method"><h2>From dollars to local currency</h2><p>We subtract the fee, multiply by the example rate and round to two decimal places.</p><a href="#costs">Compare fees →</a></section><details className="explain"><summary>Explore transfer steps and fee examples</summary><Timeline/><FeeRace/><Facts/></details><Faq/><Closing/></div>
}
