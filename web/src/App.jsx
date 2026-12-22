import {useEffect,useRef,useState} from 'react';
import {motion,useScroll,useTransform,useSpring,useMotionValue,useReducedMotion,AnimatePresence} from 'framer-motion';
import Converter from './components/Converter.jsx';
import RouteGlobe from './components/RouteGlobe.jsx';
import {simulate} from './lib/simulation.js';
import {RATES} from './lib/fees.js';
import {Faq,Closing} from './components/Closing.jsx';
import {ScrollMeter,Timeline,FeeRace,Facts} from './components/Showcase.jsx';
import './motion.css';
import './closing.css';
import './nova.css';

const ease=[0.22,1,0.36,1];
const routes=[['Accra','GHS','Ghana'],['Lagos','NGN','Nigeria'],['Nairobi','KES','Kenya']];
const words=['home.','family.','Accra.','Lagos.','Nairobi.'];

function Aurora(){
  const reduced=useReducedMotion();
  const x=useMotionValue(50),y=useMotionValue(30);
  const sx=useSpring(x,{stiffness:40,damping:20}),sy=useSpring(y,{stiffness:40,damping:20});
  const bg=useTransform([sx,sy],([a,b])=>`radial-gradient(600px circle at ${a}% ${b}%,rgba(220,254,146,.22),transparent 60%)`);
  useEffect(()=>{
    if(reduced)return;
    const move=e=>{x.set(e.clientX/innerWidth*100);y.set(e.clientY/innerHeight*100)};
    addEventListener('pointermove',move);return()=>removeEventListener('pointermove',move);
  },[reduced]);
  return <div className="aurora" aria-hidden="true"><i/><i/><i/><motion.b style={{background:bg}}/><div className="grain"/></div>;
}

function Rotator(){
  const [i,set]=useState(0);const reduced=useReducedMotion();
  useEffect(()=>{if(reduced)return;const t=setInterval(()=>set(n=>(n+1)%words.length),2200);return()=>clearInterval(t)},[reduced]);
  return <span className="rotator"><AnimatePresence mode="wait"><motion.em key={words[i]} initial={{y:'100%',opacity:0,filter:'blur(8px)'}} animate={{y:0,opacity:1,filter:'blur(0px)'}} exit={{y:'-100%',opacity:0,filter:'blur(8px)'}} transition={{duration:.6,ease}}>{words[i]}</motion.em></AnimatePresence></span>;
}

function Magnetic({children,className,href}){
  const ref=useRef(null);const reduced=useReducedMotion();
  const x=useSpring(0,{stiffness:200,damping:15}),y=useSpring(0,{stiffness:200,damping:15});
  function move(e){if(reduced)return;const r=ref.current.getBoundingClientRect();x.set((e.clientX-r.left-r.width/2)*.3);y.set((e.clientY-r.top-r.height/2)*.3)}
  return <motion.a ref={ref} href={href} className={className} style={{x,y}} onPointerMove={move} onPointerLeave={()=>{x.set(0);y.set(0)}} whileTap={{scale:.96}}>{children}</motion.a>;
}

function Card3D(){
  const ref=useRef(null);const reduced=useReducedMotion();const [back,flip]=useState(false);
  const rx=useSpring(0,{stiffness:150,damping:18}),ry=useSpring(0,{stiffness:150,damping:18});
  const gx=useMotionValue(50),gy=useMotionValue(50);
  const shine=useTransform([gx,gy],([a,b])=>`radial-gradient(circle at ${a}% ${b}%,rgba(255,255,255,.35),transparent 55%)`);
  function move(e){if(reduced)return;const r=ref.current.getBoundingClientRect();const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;ry.set((px-.5)*24);rx.set((.5-py)*24);gx.set(px*100);gy.set(py*100)}
  return <div className="cardStage" onPointerMove={move} onPointerLeave={()=>{rx.set(0);ry.set(0)}} ref={ref}>
    <motion.button type="button" className="vcard" aria-label="Flip demo card" aria-pressed={back} onClick={()=>flip(!back)}
      style={{rotateX:rx,rotateY:ry}} animate={{rotateZ:back?0:-6,scale:back?1.02:1}} initial={reduced?false:{y:80,opacity:0,rotateZ:-18}} whileInView={{y:0,opacity:1}} viewport={{once:true}} transition={{duration:1,ease}}>
      <motion.span className="shine" style={{background:shine}}/>
      <span className="chip"/><strong>LEGACY</strong>
      <span className="pan">{back?'ATLAS / DEMO ONLY':'••••  ••••  ••••  0926'}</span>
      <small>{back?'Not valid for purchases':'Virtual · Sandbox'}</small>
    </motion.button>
    <p className="hint">Move your cursor · tap to flip</p>
  </div>;
}

function Bento(){
  const tiles=[['wallet','Multi-currency wallets','Hold USD, GHS, NGN and KES side by side in a demo wallet.','big'],['cards','Virtual cards','Freeze, unfreeze and set limits on a pretend card.',''],['costs','Fees in plain sight','Compare the full cost before you commit.',''],['statements','Every transfer, traced','Statements and receipts you can actually read.','wide'],['vaults','Vaults','Set money aside for school fees or rent.','']];
  function spot(e){const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--mx',`${e.clientX-r.left}px`);e.currentTarget.style.setProperty('--my',`${e.clientY-r.top}px`)}
  return <section className="bento" aria-labelledby="bento-title">
    <motion.h2 id="bento-title" initial={{opacity:0,y:40}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.8,ease}}>One app. <em>Every corridor.</em></motion.h2>
    <div className="bentoGrid">{tiles.map(([url,t,d,size],i)=><motion.a key={url} href={'#'+url} className={`tile ${size}`} onPointerMove={spot}
      initial={{opacity:0,y:60,scale:.96}} whileInView={{opacity:1,y:0,scale:1}} viewport={{once:true,margin:'-80px'}} transition={{duration:.8,delay:i*.08,ease}}>
      <small>0{i+1}</small><strong>{t}</strong><p>{d}</p><span className="arrow" aria-hidden="true">↗</span>
      {size==='big'&&<div className="balances" aria-hidden="true">{['USD 1,240.00','GHS 18,996.80','NGN 1,902,440','KES 160,232'].map((b,j)=><motion.span key={b} initial={{x:-30,opacity:0}} whileInView={{x:0,opacity:1}} viewport={{once:true}} transition={{delay:.4+j*.12,duration:.6,ease}}>{b}</motion.span>)}</div>}
    </motion.a>)}</div>
  </section>;
}

function Horizon(){
  const ref=useRef(null);
  const {scrollYProgress}=useScroll({target:ref,offset:['start end','end start']});
  const x=useTransform(scrollYProgress,[0,1],['10%','-55%']);
  const x2=useTransform(scrollYProgress,[0,1],['-50%','5%']);
  const items=Object.entries(RATES).filter(([c])=>c!=='USD');
  return <section ref={ref} className="horizon" aria-label="Example rates per 1 USD, not live">
    <motion.div style={{x}} className="hrow">{items.map(([c,r])=><span key={c}>USD→{c} <b>{r.toLocaleString('en-US')}</b></span>)}</motion.div>
    <motion.div style={{x:x2}} className="hrow ghost" aria-hidden="true">{['Send','Hold','Convert','Receive','Send','Hold','Convert','Receive'].map((w,i)=><span key={i}>{w}</span>)}</motion.div>
  </section>;
}

function Explorer(){
  const [index,pick]=useState(0);const [city,code,country]=routes[index];
  const value=(simulate('100',code).received/100).toLocaleString('en-US',{minimumFractionDigits:2});
  return <section className="explorer" aria-labelledby="explorer-title">
    <div><small>ROUTE EXPLORER · USD 100</small><h2 id="explorer-title">What arrives in <AnimatePresence mode="wait"><motion.em key={city} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}} transition={{duration:.35,ease}}>{city}?</motion.em></AnimatePresence></h2>
    <div className="seg" role="group" aria-label="Destination">{routes.map(([name],i)=><button key={name} aria-pressed={index===i} onClick={()=>pick(i)}>{index===i&&<motion.span layoutId="segPill" className="pill" transition={{type:'spring',stiffness:400,damping:32}}/>}<span>{name}</span></button>)}</div>
    <p>Illustrative payout to {country} after the demo fee. Example rate, no money moves.</p></div>
    <div className="globeWrap" aria-live="polite"><RouteGlobe code={code}/><motion.b key={code} initial={{scale:.8,opacity:0}} animate={{scale:1,opacity:1}} transition={{type:'spring',stiffness:260,damping:18}}>{code} {value}</motion.b></div>
  </section>;
}

export default function App(){
  const reduced=useReducedMotion();
  const hero=useRef(null);
  const {scrollYProgress}=useScroll({target:hero,offset:['start start','end start']});
  const heroY=useTransform(scrollYProgress,[0,1],[0,reduced?0:180]);
  const heroO=useTransform(scrollYProgress,[0,.8],[1,0]);
  const heroS=useTransform(scrollYProgress,[0,1],[1,reduced?1:.92]);
  const line=(t,d)=><span className="mask"><motion.span initial={reduced?false:{y:'110%'}} animate={{y:0}} transition={{duration:1,delay:d,ease}}>{t}</motion.span></span>;
  return <div className="studioHome nova">
    <ScrollMeter/>
    <header ref={hero} className="novaHero">
      <Aurora/>
      <motion.div className="heroInner" style={{y:heroY,opacity:heroO,scale:heroS}}>
        <motion.span className="badge" initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} transition={{delay:.2,duration:.6}}><i/>Pan-African banking · sandbox preview</motion.span>
        <h1>{line('Send money',.1)}<br/>{line(<>to <Rotator/></>,.25)}</h1>
        <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.6,duration:.8,ease}}>See exactly what arrives in Ghana, Nigeria or Kenya before you send. Transparent fees, example rates, zero surprises. No real money moves.</motion.p>
        <motion.div className="ctas" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.85}}>
          <Magnetic href="#studio" className="cta primary">Try a transfer <span aria-hidden="true">↗</span></Magnetic>
          <Magnetic href="#overview" className="cta ghost">Open dashboard</Magnetic>
        </motion.div>
      </motion.div>
      <motion.div className="heroConverter" initial={reduced?false:{opacity:0,y:80,rotateX:20}} animate={{opacity:1,y:0,rotateX:0}} transition={{delay:.5,duration:1.2,ease}}><Converter/></motion.div>
      <div className="scrollCue" aria-hidden="true"><span/></div>
    </header>
    <Horizon/>
    <section className="cardSection"><div><small>VIRTUAL CARDS</small><h2>A card that feels <em>like yours.</em></h2><p>Spin up a virtual card in the sandbox, freeze it, flip it, set limits. It's a preview of the real thing.</p><a className="link" href="#cards">Manage virtual card →</a></div><Card3D/></section>
    <Bento/>
    <Explorer/>
    <div className="lightZone">
      <section id="method"><h2>From dollars to local currency</h2><p>We subtract the fee, multiply by the example rate and round to two decimal places.</p><a href="#costs">Compare fees →</a></section>
      <Timeline/><FeeRace/><Facts/><Faq/><Closing/>
    </div>
  </div>;
}
