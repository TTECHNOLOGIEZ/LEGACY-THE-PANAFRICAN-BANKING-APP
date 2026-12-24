import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:4174/';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const intro = page.locator('.intro');
  const home = page.getByRole('link', { name: 'LEGACY home', exact: true });
  const gone = () => intro.waitFor({ state: 'detached' });

  // The intro plays on load, then hands the emblem to the navigation.
  await page.goto(url);
  await intro.waitFor();
  await gone();
  assert.equal(await page.locator('.nav .emblem').evaluate((e) => getComputedStyle(e).visibility), 'visible');

  // A reload replays it without losing the current page.
  await page.getByRole('link', { name: 'Wallets', exact: true }).click();
  await page.reload();
  await intro.waitFor();
  await gone();
  await page.getByRole('heading', { name: 'My wallets' }).waitFor();

  // Pressing the logo replays it and returns to the landing page.
  await home.click();
  await intro.waitFor();
  await gone();
  assert.equal(new URL(page.url()).hash, '');
  await page.getByRole('heading', { level: 1, name: /Home is closer/ }).waitFor();

  // Any key skips it.
  await page.reload();
  await intro.waitFor();
  const started = Date.now();
  await page.keyboard.press('Escape');
  await gone();
  assert.ok(Date.now() - started < 2000);

  // The theme changes inside a view transition, then survives a reload.
  await page.getByRole('button', { name: 'Use light theme' }).click();
  await page.locator('html[data-theme=light]').waitFor();
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  assert.deepEqual(errors, []);
  await page.close();

  for (const width of [320, 375, 768, 1440]) {
    const calm = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    await calm.goto(url);
    await calm.locator('.hero h1').waitFor();
    assert.equal(await calm.locator('.intro').count(), 0);
    assert.ok(await calm.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}`);
    assert.equal(await calm.locator('h1:visible').count(), 1);
    await calm.close();
  }
} finally { await browser.close(); }
