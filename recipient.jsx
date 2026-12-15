import React,{useState} from 'react';
import {reverse} from './reverse.mjs';
const fmt=(c,currency)=>new Intl.NumberFormat('en-US',{style:'currency',currency}).format(c/100);
export default function Recipient(){const [v,set]=useState(''); let result,error;if(v){try{result=reverse(v)}catch(e){error=e.message}}return <details><summary>Calculate from what the recipient needs</summary><label>Recipient needs · EUR <input inputMode="decimal" value={v} onChange={e=>set(e.target.value)}/></label><p aria-live="polite">{error||(result&&`Minimum to send: ${fmt(result.usd,'USD')}. Recipient gets ${fmt(result.eur,'EUR')} at the demo rate.`)}</p></details>}
