// In-memory sandbox only. No network, durable writes or provider calls.
export function createSession() {
  const records = new Map();
  return function transition(key, quoteId, action) {
    if (![key, quoteId].every(s => typeof s === 'string' && s.trim())) throw new Error('Missing reference');
    const previous = records.get(key);
    if (previous && previous.quoteId !== quoteId) throw new Error('Reference conflict');
    if (previous?.state === action && previous) return previous;
    const allowed = previous ? previous.state === 'review' && ['cancelled', 'simulated'].includes(action) : action === 'review';
    if (!allowed) throw new Error('Invalid transition');
    const next = Object.freeze({ key, quoteId, state: action });
    records.set(key, next);
    return next;
  };
}
