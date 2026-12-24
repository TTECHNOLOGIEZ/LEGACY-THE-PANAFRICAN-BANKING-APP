import React,{useState,useEffect} from 'react'
import '../atlas9.css'
export const path='#wealth', title='Wealth hub'
const usd=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
export default function Wealth({active}){
 const [funds,B]=useState([3000,500,0,1500]),[bucket,K]=useState(1),[amount,A]=useState(100),[monthly,M]=useState(150),[goal,G]=useState(10000),[years,Y]=useState(5),[risk,R]=useState(1),[msg,T]=useState(''),[unlock,U]=useState(0),[now,D]=useState(Date.now)
 useEffect(()=>{if(!unlock)return;const timer=setTimeout(()=>D(Date.now()),Math.max(0,unlock-Date.now())+50);return()=>clearTimeout(timer)},[unlock])
 if(!active)return null
 const locked=unlock>now,rate=[2,5,8][risk],start=funds[3],points=[start]
 let value=start
 for(let i=1;i<=years*12;i++){value=value*(1+rate/1200)+monthly;if(i%12===0)points.push(value)}
 function move(sign){const n=sign*amount;if(!Number.isSafeInteger(amount)||amount<=0||funds[0]<n||funds[bucket]<-n)return T('Enter whole dollars within the available balance.');if(bucket===2&&locked)return T('Vault locked for this demo minute.');if(bucket===2&&sign>0){D(Date.now());U(Date.now()+60000)}B(funds.map((v,i)=>i===0?v-n:i===bucket?v+n:v));T('Simulated '+(sign>0?'deposit':'withdrawal')+' of '+usd(amount))}
 const saved=funds[1]+funds[2],pct=Math.min(100,100*saved/goal)
 return <section className='plan9'><article><small>Net worth in this demo</small><h2>{usd(funds.reduce((a,b)=>a+b))}</h2>Cash {usd(funds[0])} · Savings {usd(saved)} · Invested {usd(start)}<p>Session only. No real funds or guaranteed returns.</p>
 <label>Destination<select value={bucket} onChange={e=>{K(+e.target.value);T('')}}>{['Flexible','Timed · 60 seconds','Investment'].map((s,i)=><option key={s} value={i+1}>{s} · {usd(funds[i+1])}</option>)}</select></label><label>USD<input type='number' min='1' value={amount||''} onChange={e=>A(+e.target.value)}/></label><button onClick={()=>move(1)}>Deposit</button> <button onClick={()=>move(-1)}>Withdraw</button><p role='status' key={msg}>{msg}</p>{locked&&<p>Timed vault opens at {new Date(unlock).toLocaleTimeString()}</p>}
 <div className='ring9' style={{'--p':pct+'%'}}><b>{Math.floor(pct)}%</b></div><label>{pct===100?'Goal reached':'Savings target'} · {usd(goal)}<input type='range' min='500' max='20000' step='500' value={goal} onChange={e=>G(+e.target.value)}/></label></article>
 <article><small>Hypothetical value after {years} {years===1?'year':'years'}</small><h2 key={value}>{usd(value)}</h2>Projected growth {usd(value-start-monthly*12*years)}
 <svg viewBox='0 0 320 150' role='img' aria-label='Projected yearly balances' key={points.join()}>{points.map((n,i)=>{const x=10+300*i/years,y=140-125*n/(value||1);return <g key={i}><path d={`M${x} 140V${y}`} stroke='#1FA37F' strokeWidth='8'/><circle cx={x} cy={y} r='5' fill='#D6B675'><title>Year {i}: {usd(n)}</title></circle></g>})}</svg>
 <label>Illustrative risk scenario<select value={risk} onChange={e=>R(+e.target.value)}><option value='0'>Cautious · 2%</option><option value='1'>Balanced · 5%</option><option value='2'>Growth · 8%</option></select></label>Model mix: {[20,50,80][risk]}% equities / {[80,50,20][risk]}% bonds
 <label>Monthly addition · {usd(monthly)}<input type='range' min='0' max='1500' step='25' value={monthly} onChange={e=>M(+e.target.value)}/></label><label>Years · {years}<input type='range' min='1' max='20' value={years} onChange={e=>Y(+e.target.value)}/></label><p>Constant nominal annual rate compounded monthly. End-of-month additions are hypothetical. Excludes fees and tax. Investments can lose value.</p></article></section>
}
