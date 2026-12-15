import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const [origin, expected] = process.argv.slice(2);
assert.ok(origin && expected, 'node tests/release.mjs <origin> <expected SHA or local>');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const width of [360, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 820 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.name));
    const response = await page.goto(origin);
    assert.equal(response.status(), 200);
    await page.locator('#quote-amount').waitFor();
    assert.equal(await page.locator('html').getAttribute('data-release'), expected);
    await page.getByRole('link', { name: 'Wallets', exact: true }).click();
    await page.getByRole('heading', { name: 'My wallets' }).waitFor();
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally { await browser.close(); }
