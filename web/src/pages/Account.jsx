import {useEffect,useState} from 'react';
export const title='Account';
export const path='#account';
const {VITE_LEGACY_AUTH,VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY}=import.meta.env;
const enabled=VITE_LEGACY_AUTH==='enabled' && VITE_SUPABASE_URL && VITE_SUPABASE_ANON_KEY;
export default function Account(){
  const [client,setClient]=useState(null);
  const [user,setUser]=useState(null);
  const [status,report]=useState('');
  useEffect(()=>{
    if(!enabled)return;
    let cancelled=false,subscription;
    import('@supabase/supabase-js').then(({createClient})=>{
      if(cancelled)return;
      const db=createClient(VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY);
      subscription=db.auth.onAuthStateChange((_,session)=>setUser(session?.user??null)).data.subscription;
      setClient(db);
    }).catch(()=>report('Account service unavailable.'));
    return ()=>{cancelled=true;subscription?.unsubscribe();};
  },[]);
  if(!enabled)return <p>Cloud sign-in is not configured. Explore the demo without entering any personal information. Sample activity resets on refresh.</p>;
  async function login(e){
    e.preventDefault();
    const email=new FormData(e.currentTarget).get('email');
    const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:false}});
    report(error?'Could not request a link.':'If registered, check your email.');
  }
  if(user)return <Preferences key={user.id} client={client} owner={user.id}/>;
  return <><form onSubmit={login}><label>Registered demo email <input required type="email" name="email"/></label><button disabled={!client}>Request sign-in link</button></form><p role="status">{status}</p></>;
}
function Preferences({client,owner}){
  const [code,setCode]=useState('GHS');
  const [status,report]=useState('Loading…');
  useEffect(()=>{
    let live=true;
    client.from('demo_preferences').select('currency').eq('owner',owner).maybeSingle().then(({data,error})=>{
      if(!live)return;
      if(data)setCode(data.currency);
      report(error?'Unable to load preferences.':'Only this preference is stored.');
    });
    return ()=>{live=false;};
  },[client,owner]);
  async function save(){
    const {error}=await client.from('demo_preferences').upsert({owner,currency:code});
    report(error?'Could not save.':'Preference saved.');
  }
  return <><label>Preferred currency <select disabled={status==='Loading…'} value={code} onChange={e=>setCode(e.target.value)}><option>GHS</option><option>NGN</option><option>KES</option></select></label><button disabled={status==='Loading…'} onClick={save}>Save preference</button><button onClick={async()=>{const {error}=await client.auth.signOut();if(error)report('Sign-out failed.');}}>Sign out</button><p role="status">{status}</p></>;
}
