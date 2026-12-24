import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  for (const width of [375,768,1280,1440]) {
    const page = await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
    page.setDefaultTimeout(6000);
    await page.goto('http://127.0.0.1:4174/');
    await page.getByRole('link',{name:'Wallets',exact:true}).click();
    const wallet = page.locator('.walletDemo');
    const click = name => page.getByRole('button',{name,exact:true}).click();
    await click('USD');
    assert.match(await wallet.locator('strong').innerText(), /2,220/);
    await click('Out');
    assert.deepEqual(await wallet.locator('li span').allTextContents(), ['Workspace']);
    await click('Hide amounts');
    assert.doesNotMatch(await wallet.innerText(), /\d/);
    await click('GBP');
    await click('Show amounts');
    assert.match(await wallet.locator('strong').innerText(), /1,204/);
    await page.getByText('LEGACY home',{exact:false}).click();
    await page.locator('#quote-amount').waitFor();
    await page.getByText('All tools',{exact:true}).click();
    await page.getByRole('link',{name:'Transfer studio',exact:true}).click();
    const studio = page.locator('.legacyStudio');
    await click('Review example');
    assert.match(await studio.locator('dl').innerText(), /1,532\.30/);
    await click('Finish simulation');
    await studio.locator('summary').filter({hasText:'Ama'}).click();
    await studio.getByText('Simulation only. Not proof of payment.',{exact:true}).waitFor();
    await page.getByText(/Sample card · Active/).click();
    await click('Freeze sample card');
    await page.getByText(/Sample card · Frozen/).waitFor();
    await page.close();
  }
} finally { await browser.close(); }
await import('./workspace.mjs');
await import('./brand.browser.mjs');
