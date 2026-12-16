import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { helpTopic } from '../lib/help.js';

const topics = {
  costs: ['Compare costs', 'Enter the same amount for each route. Compare what the recipient gets after fees. Rates are illustrative.'],
  studio: ['Plan a transfer', 'Choose a destination and enter an amount to see what would arrive. No money moves.'],
  cards: ['Card controls', 'Lost a real card? Contact your issuer immediately. Controls here cannot freeze a real card.'],
  statements: ['Statements', 'Open Statements to review your activity and see the available export options.'],
  vaults: ['Savings goals', 'Open Vaults to set a target and track practice contributions.']
};
const enabled = import.meta.env.VITE_CONCIERGE_AI === 'true';

export default function Concierge() {
  const dialog = useRef(null);
  const pending = useRef(null);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        dialog.current.showModal();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => {
      window.removeEventListener('keydown', shortcut);
      pending.current?.abort();
    };
  }, []);

  function reset() {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setAnswer('');
  }

  async function ask(event) {
    event.preventDefault();
    const question = event.currentTarget.elements.question.value.trim();
    if (!question || busy) return;
    const local = helpTopic(question);
    if (local) return setAnswer(local);
    if (!enabled || /\d|@/.test(question)) return setAnswer('unknown');
    const controller = new AbortController();
    pending.current = controller;
    const timer = setTimeout(() => controller.abort(), 8000);
    setBusy(true);
    try {
      const response = await fetch('/api/concierge', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({question}), signal: controller.signal
      });
      const {topic} = await response.json();
      if (pending.current === controller) setAnswer(response.ok && Object.hasOwn(topics, topic) ? topic : 'unknown');
    } catch {
      if (pending.current === controller) setAnswer('unavailable');
    } finally {
      clearTimeout(timer);
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  const result = topics[answer];
  const fallback = answer === 'unavailable' ? 'Help search is offline. Choose a topic below.' : 'Choose the closest topic below.';
  return <>
    <button className="helpTrigger" onClick={() => dialog.current.showModal()} aria-haspopup="dialog">Concierge</button>
    {createPortal(<dialog className="helpSheet" ref={dialog} aria-labelledby="helpTitle" onClose={() => { reset(); dialog.current.querySelector('form').reset(); }}>
      <button style={{float:'right'}} onClick={() => dialog.current.close()}>Close</button>
      <h2 id="helpTitle">Concierge</h2>
      <form onSubmit={ask}>
        <label>What would you like to do?<input name="question" onChange={reset} maxLength={180} required autoComplete="off" placeholder="How do I compare fees?"/></label>
        <p>Never include personal or account details. {enabled ? 'Unmatched questions may be sent to OpenAI.' : 'Local help only.'}</p>
        <button type="submit" disabled={busy}>Find help</button>
      </form>
      <div role="status">{busy ? 'Looking up a topic…' : result?.[1] || (answer && fallback)}</div>
      {(result ? [answer] : Object.keys(topics)).map(key => <a key={key} href={'#'+key} onClick={() => dialog.current.close()}>{topics[key][0]} ↗</a>)}
      {result && <button onClick={reset}>All topics</button>}
    </dialog>, document.body)}
  </>;
}
