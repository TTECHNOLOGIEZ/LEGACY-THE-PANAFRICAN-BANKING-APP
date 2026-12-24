// The opening, the logo as a way home, theme persistence, and layout at every supported width.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const origin = 'http://127.0.0.1:4174/';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const intro = page.locator('.intro');
  await page.goto(origin);
  await intro.waitFor();
  await intro.waitFor({ state: 'detached' });
  await page.reload();
  await intro.waitFor();
  await page.mouse.click(600, 400); // Skips the hold.
  await intro.waitFor({ state: 'detached', timeout: 2500 });

  await page.goto(`${origin}#cards`);
  await intro.waitFor({ state: 'detached' });
  await page.getByRole('link', { name: 'LEGACY home' }).click();
  await page.locator('.intro[data-mode=return]').waitFor();
  await intro.waitFor({ state: 'detached' });
  await page.getByRole('heading', { level: 1, name: /Money/ }).waitFor();
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-brand] .emblem')).opacity), '1');

  await page.getByRole('button', { name: 'Lagos', exact: true }).click();
  assert.match(await page.locator('.ticketFigures').textContent(), /NGN 153,230\.00/);
  await page.getByRole('img', { name: /to Lagos, Nigeria/ }).waitFor();

  await page.getByRole('button', { name: 'Use light theme' }).click();
  await page.reload();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');
  assert.deepEqual(errors, []);
  await page.close();

  for (const width of [320, 390, 768, 1024, 1440, 2560]) {
    const still = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    await still.goto(origin);
    await still.getByRole('heading', { level: 1, name: /Money/ }).waitFor();
    assert.equal(await still.locator('.intro').count(), 0, 'reduced motion skips the opening');
    for (const hash of ['', '#journey', '#overview', '#wallet', '#studio', '#cards', '#routes', '#wealth', '#business', '#vaults']) {
      await still.evaluate((h) => { location.hash = h; }, hash);
      await still.waitForTimeout(60);
      const spill = await still.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(spill <= 0, `${hash || 'home'} overflows by ${spill}px at ${width}`);
    }
    await still.close();
  }
} finally { await browser.close(); }
