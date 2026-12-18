import React,{useEffect,useState} from 'react'
import Atlas from '../components/Atlas.jsx'
export {path,title} from '../components/Atlas.jsx'
export default function Wealth(props){
 // Mount the portal host only after the workspace navigation is in the DOM.
 const [ready,setReady]=useState(false)
 useEffect(()=>setReady(true),[])
 return ready?<Atlas {...props}/>:null
}
