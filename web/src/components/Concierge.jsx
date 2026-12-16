import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';

const topics={
  costs:['Compare costs','Compare the fee and the amount received for the same starting amount. Rates here are illustrative.'],
  studio:['Plan a transfer','Choose the destination and amount, then review the recipient total. No funds will move.'],
  cards:['Card controls','Card controls here only affect simulations. For a lost real card, contact your issuer immediately.'],
  statements:['Statements','Open Statements to review the available activity and export options.'],
  vaults:['Savings goals','Open Vaults to set a target and track practice contributions.']
};
export default function Concierge(){
  const dialog=useRef(null);
  const [answer,setAnswer]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    function shortcut(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.current.showModal();}}
    window.addEventListener('keydown',shortcut);
    return ()=>window.removeEventListener('keydown',shortcut);
  },[]);
  async function ask(e){
    e.preventDefault();
    const question=e.currentTarget.elements.question.value.trim();
    if(!question||busy)return;
    const local=[/fee|cost|rate/i,/send|transfer/i,/card|freeze/i,/statement|export/i,/goal|sav|vault/i].findIndex(pattern=>pattern.test(question));
    if(local>=0){setAnswer(Object.keys(topics)[local]);return;}
    if(import.meta.env.VITE_CONCIERGE_AI!=='true'||/\d|@/.test(question)){setAnswer('unknown');return;}
    setBusy(true);
    try{
      const response=await fetch('/api/concierge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question}),signal:AbortSignal.timeout(8000)});
      const {topic}=await response.json();
      setAnswer(response.ok&&Object.hasOwn(topics,topic)?topic:'unknown');
    }catch{setAnswer('unknown');}finally{setBusy(false);}
  }
  const result=topics[answer];
  return <><button className="helpTrigger" onClick={()=>dialog.current.showModal()} aria-haspopup="dialog">Concierge</button>
  {createPortal(<dialog className="helpSheet" ref={dialog} aria-labelledby="helpTitle" onClose={()=>{dialog.current.querySelector('form').reset();setAnswer('');}}>
    <button style={{float:'right'}} onClick={()=>dialog.current.close()}>Close</button>
    <h2 id="helpTitle">Concierge</h2>
    <form onSubmit={ask}>
      <label>What would you like to do?<input name="question" maxLength={180} required autoComplete="off" placeholder="How do I compare fees?"/></label>
      <p>General questions only. Never include personal or account details. {import.meta.env.VITE_CONCIERGE_AI==='true'?'Unmatched questions may be sent to OpenAI.':'Local help only.'}</p>
      <button type="submit" disabled={busy}>Find help</button>
    </form>
    <div role="status">{busy?'Looking up a topic…':result?result[1]:answer?'I couldn’t match that question. Choose a topic below.':''}</div>
    {(result?[answer]:Object.keys(topics)).map(key=><a key={key} href={'#'+key} onClick={()=>dialog.current.close()}>{topics[key][0]} ↗</a>)}
  </dialog>,document.body)}</>;
}
