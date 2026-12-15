import {useState} from 'react';
export const title='Vaults';
export const path='#vaults';
export default function Vaults(){
  const [goals,setGoals]=useState([{name:'Emergency fund',target:1000,saved:200}]);
  function add(e){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    setGoals([...goals,{name:data.get('name'),target:Number(data.get('target')),saved:0}]);
    e.currentTarget.reset();
  }
  function adjust(i,delta){setGoals(goals.map((g,j)=>i===j?{...g,saved:Math.min(g.target,Math.max(0,g.saved+delta))}:g));}
  return <><p>Session examples only · Whole USD · Refresh resets goals</p>
    <h2 aria-live="polite">USD {goals.reduce((n,g)=>n+g.saved,0)} saved of {goals.reduce((n,g)=>n+g.target,0)}</h2>
    <form onSubmit={add}><label>Goal name <input name="name" required maxLength={32}/></label><label>Target USD <input name="target" type="number" required min="1" max="1000000"/></label><button>Create example goal</button></form>
    {goals.map((g,i)=><article key={i}><h2>{g.name}</h2><progress aria-label={g.name} max={g.target} value={g.saved}/><p>{g.saved} / {g.target} USD · {g.saved===g.target?'Complete':`${g.target-g.saved} left`}</p>
      <button disabled={g.saved===g.target} onClick={()=>adjust(i,50)}>Add {Math.min(50,g.target-g.saved)} USD</button>
      <button disabled={!g.saved} onClick={()=>adjust(i,-50)}>Remove {Math.min(50,g.saved)} USD</button></article>)}</>;
}
