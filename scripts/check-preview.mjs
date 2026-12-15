// node scripts/check-preview.mjs <vercel-origin> <pages-origin> <render-origin>
import assert from 'node:assert/strict';
const origins = process.argv.slice(2);
assert.equal(origins.length, 3, 'Supply Vercel, Cloudflare Pages and Render origins');
for (const [index, origin] of origins.entries()) {
  const url = new URL(origin);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.href, `${url.origin}/`, 'Expected a bare origin');
  const api = index === 2;
  const response = await fetch(new URL(api ? '/health' : '/', url), {
    signal: AbortSignal.timeout(15000), redirect: 'error',
  });
  assert.equal(response.status, 200, url.host);
  if (api) {
    await response.json();
  } else {
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('x-frame-options')?.toUpperCase(), 'DENY');
    assert.match(await response.text(), /id=["']root["']/);
  }
  console.log(`${url.host} OK`);
}
