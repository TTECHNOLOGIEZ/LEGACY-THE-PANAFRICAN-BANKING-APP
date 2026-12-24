import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const [width, theme] of [[375, 'light'], [768, 'dark'], [1440, 'light']]) {
    const page = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(6000);
    await page.addInitScript((t) => localStorage.setItem('legacy:theme', t), theme);
    await page.goto('http://127.0.0.1:4174/#journey');
    const journey = page.locator('.jn');
    const click = (name) => journey.getByRole('button', { name, exact: true }).click();
    const heading = (name) => journey.getByRole('heading', { level: 2, name }).waitFor();
    const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}`);

    await click('Start a sandbox profile');
    await click('Continue');
    await journey.getByText(/at least two characters/).waitFor();
    await journey.getByLabel('Name on this sandbox profile').fill('Ama Mensah');
    await click('Continue');
    await heading(/Good to see you, Ama Mensah/);
    assert.match(await journey.innerText(), /5,000\.00/);
    await fits();

    // Forward, then reverse, then back again.
    await click('Send abroad');
    await heading('See what arrives.');
    assert.ok(await page.locator('#jn-title').evaluate((e) => e === document.activeElement));
    assert.match(await journey.locator('dl').innerText(), /1,532\.30/);
    await click('I know what they need');
    await journey.getByLabel(/Amount they receive/).fill('30000');
    await click('I know what I send');
    assert.equal(await journey.locator('#jn-quote-error').innerText(), '');
    await journey.getByLabel(/Amount you send/).fill('100');
    await fits();

    await click('Choose a purpose');
    assert.ok(await journey.getByRole('button', { name: 'Review transfer' }).isDisabled());
    await journey.getByRole('radio', { name: 'Education' }).check();
    await fits();
    await click('Review transfer');

    // Hidden amounts must be shown before a transfer can be confirmed.
    const confirm = journey.getByRole('button', { name: 'Confirm simulated transfer' });
    await journey.getByRole('checkbox').check();
    await click('Hide amounts');
    assert.ok(await confirm.isDisabled());
    assert.doesNotMatch(await journey.locator('.jnNarrow').innerText(), /\d/);
    await click('Show amounts to confirm');
    await journey.getByRole('checkbox').check();
    await confirm.click();

    await heading('Simulation complete.');
    assert.match(await journey.locator('.paper').innerText(), /LGC-SIM-0001[\s\S]*Education[\s\S]*99\.50[\s\S]*0\.50[\s\S]*100\.00[\s\S]*1,532\.30[\s\S]*No money was sent/);
    await journey.getByRole('link', { name: 'Download this receipt' }).waitFor();
    await fits();
    await click('View history');
    assert.equal(await journey.locator('.jnHistory li').count(), 1);
    await click('Back to home');
    assert.match(await journey.innerText(), /4,900\.00/);

    // The session survives a visit to another page.
    await page.getByRole('link', { name: 'Wallets', exact: true }).click();
    await page.getByRole('link', { name: 'Transfer journey', exact: true }).first().click();
    await heading(/Good to see you, Ama Mensah/);
    await page.close();
  }
} finally { await browser.close(); }
