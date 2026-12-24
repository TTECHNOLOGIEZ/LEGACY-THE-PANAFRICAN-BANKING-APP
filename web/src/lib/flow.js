// Journey state for the sandbox transfer flow. Pure and deterministic: no clock, no randomness.
// The view supplies the reference and the timestamp when a transfer is confirmed.
import { parseMinor, formatMinor, quoteUsdTransfer, reverseUsdTransfer, SANDBOX_RATES } from './money.js';
import { transferPostings, balanceOf } from './ledger.js';
import { buildSimulatedReceipt } from './transfer.js';

// Simulated money only. Every screen that shows it must label it as simulated.
export const OPENING_SIMULATED_CENTS = 500000; // $5,000.00
export const CORRIDORS = Object.keys(SANDBOX_RATES);

export function initialState() {
  return {
    step: 'welcome',
    name: '',
    mode: 'send',
    target: 'GHS',
    sendText: '100.00',
    receiveText: '',
    quote: null,
    error: '',
    purpose: null,
    postings: [],
    receipts: [],
    hidden: false,
  };
}

export function availableCents(state) {
  // Payer postings are negative debits, so the balance is the opening amount plus that sum.
  return OPENING_SIMULATED_CENTS + balanceOf(state.postings, 'sandbox:payer', 'USD');
}

// Text for an amount field. parseMinor rejects thousands separators, so leave them out.
function editable(minorUnits, code) {
  return formatMinor(minorUnits, code).replaceAll(',', '');
}

function recalculate(state) {
  try {
    if (state.mode === 'send') {
      const quote = quoteUsdTransfer(parseMinor(state.sendText, 'USD'), state.target);
      return { ...state, quote, error: '' };
    }
    const quote = reverseUsdTransfer(parseMinor(state.receiveText, state.target), state.target);
    return { ...state, quote, sendText: editable(quote.sendCents, 'USD'), error: '' };
  } catch (err) {
    return { ...state, quote: null, error: err.message };
  }
}

export function reducer(state, action) {
  switch (action.type) {
    case 'goto':
      return { ...state, step: action.step, error: '' };
    case 'onboard': {
      const name = action.name.trim();
      if (name.length < 2) {
        return { ...state, error: 'Enter at least two characters for the name on this sandbox profile.' };
      }
      return { ...state, name, step: 'dashboard', error: '' };
    }
    case 'mode': {
      // Carry the current payout over, so switching direction never starts from an empty field.
      const carry = action.mode === 'receive' && state.mode === 'send' ? recalculate(state).quote : null;
      const receiveText = carry ? editable(carry.receiveMinor, carry.code) : state.receiveText;
      return recalculate({ ...state, mode: action.mode, receiveText });
    }
    case 'target':
      return recalculate({ ...state, target: action.code });
    case 'send':
      return recalculate({ ...state, sendText: action.text });
    case 'receive':
      return recalculate({ ...state, receiveText: action.text });
    case 'purpose':
      return { ...state, purpose: action.id, error: '' };
    case 'hide':
      return { ...state, hidden: !state.hidden };
    case 'confirm': {
      if (!state.quote) return { ...state, error: 'Enter a valid amount before confirming.' };
      if (!state.purpose) return { ...state, error: 'Choose a purpose before confirming.' };
      if (state.quote.sendCents > availableCents(state)) {
        return { ...state, error: 'The simulated balance is too low for this transfer.' };
      }
      const postings = [...state.postings, ...transferPostings(state.quote, { reference: action.reference })];
      const receipt = buildSimulatedReceipt({
        reference: action.reference,
        purpose: state.purpose,
        quote: state.quote,
        createdAt: action.createdAt,
      });
      return { ...state, postings, receipts: [receipt, ...state.receipts], step: 'receipt', error: '' };
    }
    default:
      return state;
  }
}
