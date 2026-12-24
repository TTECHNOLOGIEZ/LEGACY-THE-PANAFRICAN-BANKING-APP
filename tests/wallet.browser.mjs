import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  for (const width of [375,768,1280,1440]) {
    const page = await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
    page.setDefaultTimeout(6000);
    await page.goto('http://127.0.0.1:4174/');
    await page.getByText('Explore demo wallet', {exact:false}).click();
    const click = name => page.getByRole('button',{name,exact:true}).click();
    const balance = page.locator('.walletDemo strong');
    await click('USD');
    assert.match(await balance.innerText(), /2,220/);
    await click('Out');
    assert.deepEqual(await page.locator('.walletDemo li span').allTextContents(), ['Workspace']);
    await click('Hide amounts');
    assert.doesNotMatch(await page.locator('main:visible').innerText(), /\d/);
    await click('GBP');
    await click('Show amounts');
    assert.match(await balance.innerText(), /1,204/);
    await page.getByText('LEGACY home',{exact:false}).click();
    await page.locator('#quote-amount').waitFor();
    await page.getByRole('link',{name:/Transfer studio/}).click();
    await click('Review example');
    assert.match(await page.locator('.legacyStudio dl').innerText(), /1,532\.30/);
    await click('Finish simulation');
    await page.locator('summary').filter({hasText:'Ama'}).click();
    await page.getByText('Simulation only. Not proof of payment.',{exact:true}).waitFor();
    await page.getByText(/Sample card · Active/).click();
    await click('Freeze sample card');
    await page.getByText(/Sample card · Frozen/).waitFor();
    await page.close();
  }
} finally { await browser.close(); }
