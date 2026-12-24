import { useEffect, useReducer, useRef, useState } from 'react';
import Card3D from '../components/Card3D.jsx';
import Globe from '../components/Globe.jsx';
import PurposeIcon from '../components/PurposeIcon.jsx';
import Rolling from '../components/Rolling.jsx';
import Rosette from '../components/Rosette.jsx';
import { Emblem } from '../components/Logo.jsx';
import { formatMinor, SANDBOX_RATES } from '../lib/money.js';
import { PURPOSES, SIMULATION_NOTICE, purposeLabel } from '../lib/transfer.js';
import { initialState, reducer, availableCents, CORRIDORS } from '../lib/flow.js';

const ORIGIN = { name: 'New York', at: [-74, 40.71] };
const PLACES = {
  GHS: { name: 'Accra', currency: 'Ghanaian cedi', at: [-0.19, 5.56] },
  NGN: { name: 'Lagos', currency: 'Nigerian naira', at: [3.38, 6.52] },
  KES: { name: 'Nairobi', currency: 'Kenyan shilling', at: [36.82, -1.29] },
  ZAR: { name: 'Johannesburg', currency: 'South African rand', at: [28.05, -26.2] },
  GBP: { name: 'London', currency: 'British pound', at: [-0.13, 51.51] },
  EUR: { name: 'Paris', currency: 'Euro', at: [2.35, 48.86] },
  AED: { name: 'Dubai', currency: 'UAE dirham', at: [55.27, 25.2] },
  CAD: { name: 'Toronto', currency: 'Canadian dollar', at: [-79.38, 43.65] },
  JPY: { name: 'Tokyo', currency: 'Japanese yen', at: [139.69, 35.68] },
};
const DESTINATIONS = Object.keys(PLACES).filter((code) => CORRIDORS.includes(code));
const STEPS = [['quote', 'Amount'], ['purpose', 'Purpose'], ['confirm', 'Review'], ['receipt', 'Receipt']];

function show(minor, code, hidden) {
  return hidden ? `${code} ••••••` : `${code} ${formatMinor(minor, code)}`;
}

function perUsd(code) {
  const { num, den } = SANDBOX_RATES[code];
  return (Number(num) / Number(den)).toLocaleString('en-US', { maximumFractionDigits: 4 });
}

function Screen({ title, children }) {
  return <section className='jnScreen' aria-labelledby='jn-title'>
    <h2 id='jn-title' tabIndex={-1}>{title}</h2>
    {children}
  </section>;
}

function Go({ to, dispatch, gold, children, ...rest }) {
  return <button type='button' className={gold ? 'button gold' : 'button'} onClick={() => dispatch({ type: 'goto', step: to })} {...rest}>{children}</button>;
}

function Welcome({ dispatch }) {
  return <div className='jnSplit jnWelcome'>
    <Screen title='Plan a transfer from start to receipt.'>
      <p>Set up a profile, see the full cost, say what it is for and print a receipt. Every balance here is simulated and nothing is sent.</p>
      <div><Go to='onboard' gold dispatch={dispatch}>Start a sandbox profile</Go></div>
    </Screen>
    <Card3D />
  </div>;
}

function Onboard({ state, dispatch }) {
  const [name, setName] = useState(state.name);
  return <Screen title='What should we call you?'>
    <form className='jnNarrow' onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'onboard', name }); }}>
      <label>Name on this sandbox profile
        <input className='jnBigInput' value={name} onChange={(e) => setName(e.target.value)} autoComplete='off' maxLength={60} aria-describedby='jn-name-help jn-name-error' />
      </label>
      <p id='jn-name-help'>Use a made-up name. No identity check happens here, and it clears when you reload.</p>
      <p id='jn-name-error' role='status' className='jnError'>{state.error}</p>
      <button type='submit' className='button gold'>Continue</button>
    </form>
  </Screen>;
}

function HistoryList({ receipts, hidden }) {
  if (!receipts.length) return <p>No simulated transfers yet. Your first one will appear here.</p>;
  return <ol className='jnHistory'>{receipts.map((r) => <li key={r.reference}>
    <PurposeIcon id={r.purposeId} />
    <div><strong>{r.purpose}</strong><small>{r.reference}, simulated</small></div>
    <div><strong>{show(r.receiveMinor, r.receiveCode, hidden)}</strong><small>{show(r.sendCents, 'USD', hidden)} sent</small></div>
  </li>)}</ol>;
}

function Dashboard({ state, receipts, dispatch }) {
  const open = (mode) => { dispatch({ type: 'mode', mode }); dispatch({ type: 'goto', step: 'quote' }); };
  return <Screen title={`Good to see you, ${state.name || 'there'}.`}>
    <div className='jnBalance'>
      <Rosette />
      <p>Simulated balance</p>
      <p className='jnFigure'>{state.hidden ? show(0, 'USD', true) : <>USD <Rolling value={formatMinor(availableCents(state), 'USD')} /></>}</p>
      <div>
        <button type='button' className='button gold' onClick={() => open('send')}>Send abroad</button>
        <button type='button' className='button' onClick={() => open('receive')}>Set what they receive</button>
      </div>
    </div>
    <div className='jnSplit'>
      <section aria-labelledby='jn-recent'>
        <h3 id='jn-recent'>Recent activity</h3>
        <HistoryList receipts={receipts.slice(0, 3)} hidden={state.hidden} />
        {receipts.length > 3 && <Go to='history' dispatch={dispatch}>See all {receipts.length}</Go>}
      </section>
      <section aria-labelledby='jn-rates'>
        <h3 id='jn-rates'>Example rates for 1 USD</h3>
        <dl>{DESTINATIONS.map((code) => <div key={code}><dt>{PLACES[code].currency}</dt><dd>{perUsd(code)} {code}</dd></div>)}</dl>
      </section>
    </div>
  </Screen>;
}

function Quote({ state, dispatch }) {
  const { mode, target, quote, error, hidden } = state;
  const sending = mode === 'send';
  return <Screen title={sending ? 'See what arrives.' : 'See what you need to send.'}>
    <div className='jnSplit jnQuote'>
      <div>
        <div role='group' aria-label='Which amount do you know?'>
          <button type='button' aria-pressed={sending} onClick={() => dispatch({ type: 'mode', mode: 'send' })}>I know what I send</button>
          <button type='button' aria-pressed={!sending} onClick={() => dispatch({ type: 'mode', mode: 'receive' })}>I know what they need</button>
        </div>
        <label>{sending ? 'Amount you send (USD)' : `Amount they receive (${target})`}
          <input className='jnBigInput' inputMode='decimal' autoComplete='off' value={sending ? state.sendText : state.receiveText}
            aria-invalid={Boolean(error)} aria-describedby='jn-quote-error'
            onChange={(e) => dispatch({ type: sending ? 'send' : 'receive', text: e.target.value })} />
        </label>
        <p id='jn-quote-error' role='status' className='jnError'>{error}</p>
        <div className='jnPlaces' role='group' aria-label='Destination'>
          {DESTINATIONS.map((code) => <button key={code} type='button' aria-pressed={target === code} onClick={() => dispatch({ type: 'target', code })}>{PLACES[code].name} <small>{code}</small></button>)}
        </div>
      </div>
      <div>
        <Globe origin={ORIGIN} destination={PLACES[target]} />
        {quote ? <>
          <div className='jnArrives' aria-live='polite'>
            <p>{sending ? `Arrives in ${PLACES[target].name}` : 'You would send'}</p>
            <p className='jnFigure'>{hidden ? show(0, sending ? target : 'USD', true)
              : sending ? <>{target} <Rolling value={formatMinor(quote.receiveMinor, target)} /></> : <>USD <Rolling value={formatMinor(quote.sendCents, 'USD')} /></>}</p>
          </div>
          <dl>
            <div><dt>You send</dt><dd>{show(quote.sendCents, 'USD', hidden)}</dd></div>
            <div><dt>Fee, taken first</dt><dd>{show(quote.feeCents, 'USD', hidden)}</dd></div>
            <div><dt>Converted</dt><dd>{show(quote.netCents, 'USD', hidden)}</dd></div>
            <div><dt>Example rate</dt><dd>1 USD = {perUsd(target)} {target}</dd></div>
            <div><dt>They receive</dt><dd>{show(quote.receiveMinor, target, hidden)}</dd></div>
          </dl>
          <Go to='purpose' gold dispatch={dispatch}>Choose a purpose</Go>
        </> : <p>Enter an amount to see the full cost.</p>}
      </div>
    </div>
  </Screen>;
}

function Purpose({ state, dispatch }) {
  return <Screen title='What is this payment for?'>
    <p>The purpose is printed on the receipt. It does not change the price or restrict how the money is used.</p>
    <fieldset className='jnPurposes'>
      <legend className='sr'>Purpose</legend>
      {PURPOSES.map((p) => <label key={p.id}>
        <input type='radio' name='purpose' value={p.id} checked={state.purpose === p.id} onChange={() => dispatch({ type: 'purpose', id: p.id })} />
        <PurposeIcon id={p.id} /><span>{p.label}</span>
      </label>)}
    </fieldset>
    <div>
      <Go to='quote' dispatch={dispatch}>Back</Go>
      <Go to='confirm' gold dispatch={dispatch} disabled={!state.purpose}>Review transfer</Go>
    </div>
  </Screen>;
}

function Review({ state, dispatch }) {
  const [agreed, setAgreed] = useState(false);
  const { quote, hidden } = state;
  if (!quote) return <Screen title='Enter an amount first.'><div><Go to='quote' gold dispatch={dispatch}>Go to amount</Go></div></Screen>;
  function submit() {
    dispatch({ type: 'confirm', reference: `LGC-SIM-${String(state.receipts.length + 1).padStart(4, '0')}`, createdAt: new Date().toISOString() });
  }
  return <Screen title='Check it before you confirm.'>
    <div className='jnNarrow'>
      <dl>
        <div><dt>Purpose</dt><dd>{purposeLabel(state.purpose)}</dd></div>
        <div><dt>Destination</dt><dd>{PLACES[quote.code].name}</dd></div>
        <div><dt>You send</dt><dd>{show(quote.sendCents, 'USD', hidden)}</dd></div>
        <div><dt>Fee, included</dt><dd>{show(quote.feeCents, 'USD', hidden)}</dd></div>
        <div><dt>Simulated balance after</dt><dd>{show(availableCents(state) - quote.sendCents, 'USD', hidden)}</dd></div>
      </dl>
      <div className='jnArrives'><p>They receive</p><p className='jnFigure'>{show(quote.receiveMinor, quote.code, hidden)}</p></div>
      {hidden
        ? <p>Amounts are hidden. <button type='button' onClick={() => dispatch({ type: 'hide' })}>Show amounts to confirm</button></p>
        : <label className='jnAgree'><input type='checkbox' checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /><span>I understand this is a simulation. No money moves and no provider is charged.</span></label>}
      <p role='status' className='jnError'>{state.error}</p>
      <Go to='purpose' dispatch={dispatch}>Back</Go>
      <button type='button' className='button gold' disabled={!agreed || hidden} onClick={submit}>Confirm simulated transfer</button>
    </div>
  </Screen>;
}

function receiptFile(r) {
  const lines = [
    'LEGACY SIMULATED RECEIPT. NOT PROOF OF PAYMENT.', r.reference, new Date(r.createdAt).toUTCString(), `Purpose: ${r.purpose}`,
    `Sent: ${show(r.sendCents, 'USD')}`, `Fee: ${show(r.feeCents, 'USD')}`, `Converted: ${show(r.netCents, 'USD')}`,
    `Example rate: 1 USD = ${perUsd(r.receiveCode)} ${r.receiveCode}`, `Received: ${show(r.receiveMinor, r.receiveCode)}`, r.notice,
  ];
  return `data:text/plain;charset=utf-8,${encodeURIComponent(lines.join('\n'))}`;
}

function Receipt({ state, dispatch }) {
  const [r] = state.receipts;
  const { hidden } = state;
  if (!r) return <Screen title='No receipt yet.'><div><Go to='dashboard' gold dispatch={dispatch}>Back to home</Go></div></Screen>;
  return <div className='jnSplit'>
    <Screen title='Simulation complete.'>
      <p>The ledger balances: the fee and the converted amount add up to exactly what was sent.</p>
      <div>
        <Go to='dashboard' gold dispatch={dispatch}>Back to home</Go>
        <Go to='history' dispatch={dispatch}>View history</Go>
      </div>
      {!hidden && <a download={`${r.reference}.txt`} href={receiptFile(r)}>Download this receipt</a>}
    </Screen>
    <div className='printer'>
      <div className='printerSlot' />
      <div className='printerFeed'>
        <div className='paper'>
          <Rosette />
          <p className='paperHead'><Emblem size={40} /><span>Simulated receipt</span></p>
          <p>{r.reference}<br /><time dateTime={r.createdAt}>{new Date(r.createdAt).toUTCString()}</time></p>
          <dl>
            <div><dt>Purpose</dt><dd>{r.purpose}</dd></div>
            <div><dt>Example rate</dt><dd>1 USD = {perUsd(r.receiveCode)} {r.receiveCode}</dd></div>
            <div><dt>Converted</dt><dd>{show(r.netCents, 'USD', hidden)}</dd></div>
            <div><dt>Fee</dt><dd>{show(r.feeCents, 'USD', hidden)}</dd></div>
            <div className='paperTotal'><dt>Sent</dt><dd>{show(r.sendCents, 'USD', hidden)}</dd></div>
            <div className='paperHero'><dt>Arrives in {PLACES[r.receiveCode].name}</dt><dd>{show(r.receiveMinor, r.receiveCode, hidden)}</dd></div>
          </dl>
          <p>{SIMULATION_NOTICE}</p>
        </div>
      </div>
    </div>
  </div>;
}

function History({ state, receipts, dispatch }) {
  return <Screen title='Every simulated transfer.'>
    <HistoryList receipts={receipts} hidden={state.hidden} />
    <div><Go to='dashboard' gold dispatch={dispatch}>Back to home</Go></div>
  </Screen>;
}

const SCREENS = { welcome: Welcome, onboard: Onboard, dashboard: Dashboard, quote: Quote, purpose: Purpose, confirm: Review, receipt: Receipt, history: History };

export default function JourneyView({ active }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const shown = useRef(state.step);
  useEffect(() => {
    if (shown.current === state.step) return;
    shown.current = state.step;
    document.getElementById('jn-title')?.focus();
  }, [state.step]);
  if (!active) return null;
  const Current = SCREENS[state.step];
  const at = STEPS.findIndex(([id]) => id === state.step);
  const receipts = state.receipts.map((r) => ({ ...r, purposeId: PURPOSES.find((p) => p.label === r.purpose).id }));
  return <div className='jn'>
    {state.name && <button type='button' className='jnPrivacy' aria-pressed={state.hidden} onClick={() => dispatch({ type: 'hide' })}>{state.hidden ? 'Show amounts' : 'Hide amounts'}</button>}
    {at >= 0 && <ol className='jnRail' aria-label='Transfer progress'>
      {STEPS.map(([id, label], i) => <li key={id} aria-current={i === at ? 'step' : undefined} data-done={i <= at || undefined}>{label}</li>)}
    </ol>}
    <div className='jnStage' key={state.step}><Current state={state} receipts={receipts} dispatch={dispatch} /></div>
  </div>;
}
