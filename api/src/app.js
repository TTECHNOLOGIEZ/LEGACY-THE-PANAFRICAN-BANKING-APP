// Zero-dependency HTTP handler. Shares the exact fee engine used by the web app.
import { quote, RATES } from '../../web/src/lib/fees.js';

const ALLOWED = (process.env.CORS_ORIGINS || '*').split(',');
const MAX_AMOUNT = 5_000_000;

function send(res, status, body, origin) {
  const allow = ALLOWED.includes('*') ? '*' : ALLOWED.includes(origin) ? origin : ALLOWED[0];
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': allow,
    'access-control-allow-methods': 'GET, OPTIONS',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  res.end(JSON.stringify(body));
}

export function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const origin = req.headers.origin;
  if (req.method === 'OPTIONS') return send(res, 204, {}, origin);
  if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' }, origin);

  if (url.pathname === '/health') return send(res, 200, { ok: true }, origin);
  if (url.pathname === '/v1/currencies') return send(res, 200, { currencies: Object.keys(RATES) }, origin);

  if (url.pathname === '/v1/quote') {
    const amount = Number(url.searchParams.get('amount'));
    const from = (url.searchParams.get('from') || '').toUpperCase();
    const to = (url.searchParams.get('to') || '').toUpperCase();
    if (!RATES[from] || !RATES[to]) return send(res, 400, { error: 'unsupported_currency' }, origin);
    if (!Number.isFinite(amount) || amount <= 0) return send(res, 400, { error: 'invalid_amount' }, origin);
    if (amount / RATES[from] > MAX_AMOUNT) return send(res, 422, { error: 'limit_exceeded', limitUSD: MAX_AMOUNT }, origin);
    const q = quote(amount, from, to);
    return send(res, 200, { amount, from, to, ...q, expiresAt: new Date(Date.now() + 30_000).toISOString(), indicative: true }, origin);
  }
  return send(res, 404, { error: 'not_found' }, origin);
}
