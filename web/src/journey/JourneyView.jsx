import { useEffect, useReducer, useRef, useState } from 'react';
import { formatMinor, SANDBOX_RATES } from '../lib/money.js';
import { PURPOSES, SIMULATION_NOTICE, purposeLabel } from '../lib/transfer.js';
import { initialState, reducer, availableCents, CORRIDORS } from '../lib/flow.js';

const CORRIDOR_NAMES = {
  EUR: 'Euro', GBP: 'British pound', CAD: 'Canadian dollar', AED: 'UAE dirham', GHS: 'Ghanaian cedi',
  NGN: 'Nigerian naira', KES: 'Kenyan shilling', ZAR: 'South African rand', JPY: 'Japanese yen',
};
const TRANSFER_STEPS = [['quote', 'Amount'], ['purpose', 'Purpose'], ['confirm', 'Review'], ['receipt', 'Receipt']];

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduce;
}

// Animates a displayed integer toward a new target when the target changes. The first paint shows the
// real value, so nothing reads as zero while the animation waits. The ledger never reads this value.
function useCountUp(target, animate) {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  useEffect(() => {
    const begin = shownRef.current;
    if (!animate || begin === target) {
      shownRef.current = target;
      setShown(target);
      return undefined;
    }
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 800);
      const eased = 1 - (1 - t) ** 3;
      const value = Math.round(begin + (target - begin) * eased);
      shownRef.current = value;
      setShown(value);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, animate]);
  return animate ? shown : target;
}

function show(minor, code, hidden) {
  return hidden ? `${code} ••••••` : `${code} ${formatMinor(minor, code)}`;
}

function Money({ minor, code, hidden, animate }) {
  const shown = useCountUp(minor, animate && !hidden);
  return <span className="jn-num">{hidden ? `${code} ••••••` : `${code} ${formatMinor(shown, code)}`}</span>;
}

function perUsd(code) {
  const { num, den } = SANDBOX_RATES[code];
  return (Number(num) / Number(den)).toLocaleString('en-US', { maximumFractionDigits: 4 });
}

function Screen({ title, children }) {
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  return <section className="jn-screen" aria-labelledby="jn-title">
    <h2 id="jn-title" tabIndex={-1} ref={heading} className="jn-title">{title}</h2>
    {children}
  </section>;
}

function TiltCard({ name, reduce }) {
  const ref = useRef(null);
  function set(prop, value) { ref.current.style.setProperty(prop, value); }
  function move(e) {
    if (reduce) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    set('--rx', `${(0.5 - py) * 18}deg`);
    set('--ry', `${(px - 0.5) * 22}deg`);
    set('--mx', `${px * 100}%`);
    set('--my', `${py * 100}%`);
  }
  function reset() {
    set('--rx', '0deg');
    set('--ry', '0deg');
  }
  return <div className="jn-card-stage" onPointerMove={move} onPointerLeave={reset}>
    <div className="jn-card" ref={ref} aria-hidden="true">
      <span className="jn-chip" />
      <strong className="jn-card-brand">LEGACY</strong>
      <span className="jn-card-num">•••• •••• •••• 0000</span>
      <span className="jn-card-name">{name ? name.toUpperCase() : 'SANDBOX HOLDER'}</span>
      <small>Simulated · not valid for purchases</small>
    </div>
  </div>;
}

function RouteArc({ code, reduce }) {
  const d = 'M 40 110 Q 200 8 360 110';
  return <svg className="jn-route" viewBox="0 0 400 140" role="img" aria-label={`Illustrative route from USD to ${code}`}>
    <path className="jn-route-line" d={d} pathLength="1" />
    <circle cx="40" cy="110" r="6" className="jn-node" />
    <circle cx="360" cy="110" r="6" className="jn-node jn-node-dest" />
    <text x="40" y="132" className="jn-route-label">USD</text>
    <text x="360" y="132" textAnchor="end" className="jn-route-label">{code}</text>
    {!reduce && <circle r="4" className="jn-dot"><animateMotion dur="2.4s" repeatCount="indefinite" path={d} /></circle>}
  </svg>;
}

function Welcome({ dispatch, reduce }) {
  return <Screen title="Plan a cross-border transfer. Nothing is sent.">
    <p className="jn-lede">
      Walk the full sandbox journey: profile, quote, reverse quote, purpose, review, receipt and history.
      Every balance and receipt here is simulated.
    </p>
    <TiltCard reduce={reduce} />
    <div className="jn-actions">
      <button type="button" className="jn-primary" onClick={() => dispatch({ type: 'goto', step: 'onboard' })}>
        Start a sandbox profile
      </button>
    </div>
  </Screen>;
}

function Onboard({ state, dispatch }) {
  const [name, setName] = useState(state.name);
  return <Screen title="Create a sandbox profile">
    <form onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'onboard', name }); }}>
      <label className="jn-field">
        <span>Name on this sandbox profile</span>
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" maxLength={60} />
      </label>
      <p className="jn-muted">Use a made-up name. No identity check happens in the sandbox.</p>
      <p role="status" className="jn-error">{state.error}</p>
      <div className="jn-actions"><button type="submit" className="jn-primary">Continue</button></div>
    </form>
  </Screen>;
}

function Dashboard({ state, dispatch, reduce }) {
  const available = availableCents(state);
  const open = (mode) => { dispatch({ type: 'mode', mode }); dispatch({ type: 'goto', step: 'quote' }); };
  return <Screen title={`Good to see you, ${state.name || 'there'}.`}>
    <div className="jn-balance">
      <p className="jn-label">Simulated available balance</p>
      <p className="jn-big"><Money minor={available} code="USD" hidden={state.hidden} animate={!reduce} /></p>
      <p className="jn-muted">Simulated money only. It is not held or moved anywhere.</p>
    </div>
    <div className="jn-actions">
      <button type="button" className="jn-primary" onClick={() => open('send')}>Send abroad</button>
      <button type="button" onClick={() => open('receive')}>Set the amount they receive</button>
    </div>
    <section className="jn-block" aria-labelledby="jn-rates">
      <h3 id="jn-rates">Rate watchlist · illustrative</h3>
      <ul className="jn-rates">
        {CORRIDORS.map((code) => <li key={code}>
          <span>{code}</span><small>{CORRIDOR_NAMES[code]}</small><b>{perUsd(code)} per USD</b>
        </li>)}
      </ul>
    </section>
    <section className="jn-block" aria-labelledby="jn-recent">
      <h3 id="jn-recent">Recent activity</h3>
      {state.receipts.length
        ? <ol className="jn-history">{state.receipts.slice(0, 3).map((r) => <li key={r.reference}>
            <div><strong>{r.reference}</strong><span>{r.purpose}</span></div>
            <span>{show(r.receiveMinor, r.receiveCode, state.hidden)}</span>
          </li>)}</ol>
        : <p className="jn-muted">No simulated transfers yet.</p>}
    </section>
  </Screen>;
}

function Quote({ state, dispatch, reduce }) {
  const { mode, target, quote, error, hidden } = state;
  return <Screen title={mode === 'send' ? 'See what arrives' : 'See what you need to send'}>
    <div className="jn-split">
      <div className="jn-form">
        <fieldset className="jn-seg">
          <legend className="jn-sr">Direction</legend>
          <button type="button" aria-pressed={mode === 'send'} onClick={() => dispatch({ type: 'mode', mode: 'send' })}>I send USD</button>
          <button type="button" aria-pressed={mode === 'receive'} onClick={() => dispatch({ type: 'mode', mode: 'receive' })}>They receive</button>
        </fieldset>
        <label className="jn-field">
          <span>{mode === 'send' ? 'Amount you send (USD)' : `Amount they receive (${target})`}</span>
          <input
            inputMode="decimal"
            autoComplete="off"
            value={mode === 'send' ? state.sendText : state.receiveText}
            onChange={(e) => dispatch({ type: mode === 'send' ? 'send' : 'receive', text: e.target.value })}
          />
        </label>
        <fieldset className="jn-chips">
          <legend>Destination</legend>
          {CORRIDORS.map((code) => <button key={code} type="button" aria-pressed={target === code}
            onClick={() => dispatch({ type: 'target', code })}>{code}</button>)}
        </fieldset>
        <p role="status" className={error ? 'jn-error' : 'jn-sr'}>{error}</p>
      </div>
      <div className="jn-result">
        {quote ? <>
          <RouteArc key={target} code={target} reduce={reduce} />
          <dl className="jn-dl">
            <div><dt>Sender pays</dt><dd>{show(quote.sendCents, 'USD', hidden)}</dd></div>
            <div><dt>Fee</dt><dd>{show(quote.feeCents, 'USD', hidden)}</dd></div>
            <div><dt>Converted</dt><dd>{show(quote.netCents, 'USD', hidden)}</dd></div>
            <div className="jn-dl-hero"><dt>Recipient receives</dt><dd><Money minor={quote.receiveMinor} code={target} hidden={hidden} animate={!reduce} /></dd></div>
            <div><dt>Rate</dt><dd>1 USD = {perUsd(target)} {target} <small>illustrative</small></dd></div>
          </dl>
          <div className="jn-actions">
            <button type="button" className="jn-primary" onClick={() => dispatch({ type: 'goto', step: 'purpose' })}>Choose a purpose</button>
          </div>
        </> : <p className="jn-muted">Enter an amount to see the full cost.</p>}
      </div>
    </div>
  </Screen>;
}

function Purpose({ state, dispatch }) {
  return <Screen title="What is this payment for?">
    <p className="jn-lede">A purpose helps you and the recipient share the same intent. It does not change the price.</p>
    <fieldset className="jn-purposes">
      <legend className="jn-sr">Purpose</legend>
      {PURPOSES.map((p, i) => <label key={p.id} className="jn-purpose" style={{ '--i': i }}>
        <input type="radio" name="purpose" value={p.id} checked={state.purpose === p.id}
          onChange={() => dispatch({ type: 'purpose', id: p.id })} />
        <span>{p.label}</span>
      </label>)}
    </fieldset>
    <div className="jn-actions">
      <button type="button" onClick={() => dispatch({ type: 'goto', step: 'quote' })}>Back</button>
      <button type="button" className="jn-primary" disabled={!state.purpose} onClick={() => dispatch({ type: 'goto', step: 'confirm' })}>Review transfer</button>
    </div>
  </Screen>;
}

function Review({ state, dispatch }) {
  const [ack, setAck] = useState(false);
  const { quote, hidden } = state;
  if (!quote) {
    return <Screen title="Review"><p className="jn-muted">Enter an amount first.</p>
      <div className="jn-actions"><button type="button" onClick={() => dispatch({ type: 'goto', step: 'quote' })}>Back to amount</button></div>
    </Screen>;
  }
  function submit() {
    dispatch({
      type: 'confirm',
      reference: `LGC-SIM-${String(state.receipts.length + 1).padStart(4, '0')}`,
      createdAt: new Date().toISOString(),
    });
  }
  return <Screen title="Review the simulated transfer">
    <dl className="jn-dl">
      <div><dt>Purpose</dt><dd>{purposeLabel(state.purpose)}</dd></div>
      <div><dt>Sender pays</dt><dd>{show(quote.sendCents, 'USD', hidden)}</dd></div>
      <div><dt>Fee</dt><dd>{show(quote.feeCents, 'USD', hidden)}</dd></div>
      <div className="jn-dl-hero"><dt>Recipient receives</dt><dd>{show(quote.receiveMinor, quote.code, hidden)}</dd></div>
      <div><dt>Simulated balance after</dt><dd>{show(availableCents(state) - quote.sendCents, 'USD', hidden)}</dd></div>
    </dl>
    <p className="jn-notice">{SIMULATION_NOTICE}</p>
    <label className="jn-check">
      <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
      <span>I understand this is a simulation. No money leaves LEGACY and no provider is charged.</span>
    </label>
    <p role="status" className="jn-error">{state.error}</p>
    <div className="jn-actions">
      <button type="button" onClick={() => dispatch({ type: 'goto', step: 'purpose' })}>Back</button>
      <button type="button" className="jn-primary" disabled={!ack} onClick={submit}>Confirm simulated transfer</button>
    </div>
  </Screen>;
}

function Receipt({ state, dispatch }) {
  const r = state.receipts[0];
  if (!r) {
    return <Screen title="No receipt yet"><div className="jn-actions"><button type="button" onClick={() => dispatch({ type: 'goto', step: 'dashboard' })}>Back to home</button></div></Screen>;
  }
  return <Screen title="Simulated receipt">
    <div className="jn-receipt">
      <span className="jn-stamp" aria-hidden="true">SIMULATED</span>
      <p className="jn-ref">{r.reference}</p>
      <dl className="jn-dl">
        <div><dt>Purpose</dt><dd>{r.purpose}</dd></div>
        <div><dt>Sender paid</dt><dd>{show(r.sendCents, 'USD', state.hidden)}</dd></div>
        <div><dt>Fee</dt><dd>{show(r.feeCents, 'USD', state.hidden)}</dd></div>
        <div className="jn-dl-hero"><dt>Recipient receives</dt><dd>{show(r.receiveMinor, r.receiveCode, state.hidden)}</dd></div>
        <div><dt>Rate</dt><dd>{r.rate.num / r.rate.den} per USD <small>illustrative</small></dd></div>
      </dl>
      <p className="jn-notice">{r.notice}</p>
      <p className="jn-muted"><time dateTime={r.createdAt}>{new Date(r.createdAt).toUTCString()}</time></p>
    </div>
    <div className="jn-actions">
      <button type="button" className="jn-primary" onClick={() => dispatch({ type: 'goto', step: 'history' })}>View history</button>
      <button type="button" onClick={() => dispatch({ type: 'goto', step: 'dashboard' })}>Back to home</button>
    </div>
  </Screen>;
}

function History({ state }) {
  return <Screen title="Transaction history">
    {state.receipts.length
      ? <ol className="jn-history">{state.receipts.map((r) => <li key={r.reference}>
          <div><strong>{r.reference}</strong><span>{r.purpose}</span></div>
          <div><span>{show(r.sendCents, 'USD', state.hidden)}</span><span>{show(r.receiveMinor, r.receiveCode, state.hidden)}</span></div>
          <span className="jn-tag">Simulated</span>
        </li>)}</ol>
      : <p className="jn-muted">No simulated transfers yet.</p>}
  </Screen>;
}

export default function JourneyView() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [theme, setTheme] = useState('dark');
  const reduce = usePrefersReducedMotion();
  const railIndex = TRANSFER_STEPS.findIndex(([id]) => id === state.step);
  const screens = {
    welcome: <Welcome dispatch={dispatch} reduce={reduce} />,
    onboard: <Onboard state={state} dispatch={dispatch} />,
    dashboard: <Dashboard state={state} dispatch={dispatch} reduce={reduce} />,
    quote: <Quote state={state} dispatch={dispatch} reduce={reduce} />,
    purpose: <Purpose state={state} dispatch={dispatch} />,
    confirm: <Review state={state} dispatch={dispatch} />,
    receipt: <Receipt state={state} dispatch={dispatch} />,
    history: <History state={state} />,
  };
  return <div className="jn" data-theme={theme}>
    <header className="jn-top">
      <p className="jn-kicker">Sandbox · simulated money · illustrative rates</p>
      <div className="jn-top-actions">
        <button type="button" aria-pressed={state.hidden} onClick={() => dispatch({ type: 'hide' })}>
          {state.hidden ? 'Show amounts' : 'Hide amounts'}
        </button>
        <button type="button" aria-pressed={theme === 'light'} onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}>
          {theme === 'dark' ? 'Light theme' : 'Dark theme'}
        </button>
      </div>
    </header>
    {railIndex >= 0 && <ol className="jn-rail" aria-label="Transfer progress">
      {TRANSFER_STEPS.map(([id, label], i) => <li key={id} aria-current={i === railIndex ? 'step' : undefined}
        data-done={i < railIndex ? 'true' : undefined}>{label}</li>)}
    </ol>}
    <div className="jn-stage" key={state.step}>{screens[state.step]}</div>
    <p className="jn-foot">No real money moves in this sandbox. Rates are illustrative and not offered by any licensed provider.</p>
  </div>;
}
