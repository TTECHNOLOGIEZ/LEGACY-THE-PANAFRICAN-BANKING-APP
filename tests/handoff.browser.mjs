// Run against the web/ preview on port 4174. No backend or account required.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const width of [320, 375, 768, 1440]) {
    const reducedMotion = width === 1440 ? 'no-preference' : 'reduce';
    const page = await browser.newPage({ viewport: { width, height: 860 }, reducedMotion });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(7000);
    await page.route('https://**/*', r => r.abort());
    await page.goto(process.argv[2] || 'http://127.0.0.1:4174/');
    const quote = page.getByRole('region', { name: 'Illustrative transfer quote' });
    const amount = quote.locator('#quote-amount');
    const from = quote.getByLabel('From currency');
    const to = quote.getByLabel('To currency');
    const proceed = quote.getByRole('button', { name: 'Continue in studio' });
    const payout = quote.getByLabel('Estimated recipient amount');
    const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await amount.fill('850');
    await to.selectOption('KES');
    assert.match(await payout.textContent(), /109,265.58/);
    await fits();
    await proceed.press('Enter');
    const studio = page.locator('.legacyStudio');
    await studio.waitFor();
    assert.equal(await studio.locator('form input').inputValue(), '850');
    assert.equal(await studio.locator('form select').inputValue(), 'KES');
    assert.equal(new URL(page.url()).hash, '#studio');
    await studio.getByRole('button', { name: 'Review example' }).click();
    assert.match(await studio.locator('dl').first().innerText(), /109,265.58/);
    await studio.getByRole('button', { name: 'Finish simulation' }).click();
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    assert.equal(await amount.inputValue(), '850');
    await amount.fill('0');
    assert.equal(await amount.getAttribute('aria-invalid'), 'true');
    assert.equal(await proceed.isEnabled(), false);
    assert.equal(await payout.textContent(), '—');
    await amount.fill('1000000000');
    await to.selectOption('NGN');
    assert.equal(await proceed.isEnabled(), false);
    await fits();
    await amount.fill('100');
    await quote.getByRole('button', { name: 'Swap currencies' }).click();
    assert.equal(await from.inputValue(), 'NGN');
    assert.equal(await to.inputValue(), 'USD');
    assert.equal(await proceed.isEnabled(), false);
    await page.getByRole('button', { name: 'Accra', exact: true }).click();
    assert.equal(await from.inputValue(), 'USD');
    assert.equal(await to.inputValue(), 'GHS');
    assert.match(await payout.textContent(), /1,532.30/);
    if (reducedMotion === 'reduce') {
      assert.equal(await page.locator('.brandFlash').count(), 0);
      assert.equal(await page.locator('.routePrint').evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    }
    await proceed.click();
    await studio.waitFor();
    assert.equal(await studio.locator('form input').inputValue(), '100');
    assert.match(await studio.innerText(), /Session history · 1/);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally { await browser.close(); }
