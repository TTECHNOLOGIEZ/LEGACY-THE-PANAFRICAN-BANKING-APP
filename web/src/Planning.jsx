import { useState } from 'react';

function Slider({label,value,set,min,max,step=1}) {
  return <label>{label} · {value}<input type="range" min={min} max={max} step={step} value={value} onChange={e=>set(Number(e.target.value))}/></label>;
}
function Card() {
  const [frozen,freeze] = useState(false);
  const [limit,change] = useState(250);
  const [purchase,price] = useState(100);
  return <details><summary>Sample card · {frozen?'Frozen':'Active'}</summary>
    <p>Demo only. No card is issued.</p>
    <button onClick={()=>freeze(!frozen)}>{frozen?'Unfreeze':'Freeze'} sample card</button>
    <Slider label="Per-purchase limit (USD)" value={limit} set={change} min={0} max={1000} step={25}/>
    <Slider label="Test purchase (USD)" value={purchase} set={price} min={1} max={1000}/>
    <output>{frozen?'Blocked: frozen':purchase>limit?'Over sample limit':'Within sample limit'}</output>
  </details>;
}
function Goal() {
  const [target,setTarget] = useState(1200);
  const [saved,setSaved] = useState(0);
  const [monthly,setMonthly] = useState(100);
  return <details><summary>Savings planner</summary>
    <Slider label="Goal (USD)" value={target} set={setTarget} min={100} max={10000} step={100}/>
    <Slider label="Already saved (USD)" value={saved} set={setSaved} min={0} max={10000} step={25}/>
    <Slider label="Monthly contribution (USD)" value={monthly} set={setMonthly} min={25} max={1000} step={25}/>
    <progress aria-label="Goal progress" max={target} value={Math.min(target,saved)}/>
    <p>{saved>=target?'Goal reached':`${Math.ceil((target-saved)/monthly)} months remaining without interest`}</p>
  </details>;
}
function Invoice() {
  const [hours,setHours] = useState(8);
  const [rate,setRate] = useState(50);
  const [drafts,setDrafts] = useState([]);
  return <details><summary>Business · Draft invoices</summary>
    <Slider label="Hours" value={hours} set={setHours} min={1} max={160}/>
    <Slider label="Hourly rate (USD)" value={rate} set={setRate} min={1} max={500}/>
    <p>Before tax: USD {hours*rate}</p>
    <button onClick={()=>setDrafts([...drafts,{hours,rate}])}>Save sample draft for this session</button>
    {drafts.map((d,i)=><p key={i}>Draft {i+1} · {d.hours} hours × USD {d.rate} = USD {d.hours*d.rate}</p>)}
    <output>Unsent drafts: USD {drafts.reduce((sum,d)=>sum+d.hours*d.rate,0)}</output>
  </details>;
}
export default function Planning() {
  return <><h2>Planning tools</h2><Card/><Goal/><Invoice/></>;
}
