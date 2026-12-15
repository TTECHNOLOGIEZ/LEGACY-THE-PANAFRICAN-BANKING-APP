import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const width of [320, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(6000);
    await page.goto('http://127.0.0.1:4174/');
    const nav = page.getByRole('navigation', { name: 'Sandbox' });
    const wallet = nav.getByRole('link', { name: 'Wallets', exact: true });
    await wallet.waitFor();
    assert.equal(await page.locator('.brandFlash').count(), 0);
    await wallet.press('Enter');
    await page.locator('.walletDemo h1:focus').waitFor();
    assert.equal(await wallet.getAttribute('aria-current'), 'page');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const download = page.locator('.walletDemo a[download]');
    await download.waitFor();
    await page.getByRole('button', { name: 'Hide amounts' }).press('Enter');
    await download.waitFor({ state: 'detached' });
    assert.equal(await page.locator('.walletDemo meter').count(), 0);
    await page.close();
  }
} finally {
  await browser.close();
}
