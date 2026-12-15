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
    await click('USD');
    assert.match(await page.locator('strong').innerText(), /2,220/);
    await click('Out');
    assert.deepEqual(await page.locator('li span').allTextContents(), ['Workspace']);
    await click('Hide amounts');
    assert.doesNotMatch(await page.locator('main:visible').innerText(), /\d/);
    await click('GBP');
    await click('Show amounts');
    assert.match(await page.locator('strong').innerText(), /1,204/);
    await page.getByText('LEGACY home',{exact:false}).click();
    await page.locator('#quote-amount').waitFor();
    await page.getByRole('link',{name:/Transfer studio/}).click();
    await click('Review example');
    assert.match(await page.locator('dl').innerText(), /1,532.30/);
    await click('Finish simulation');
    await page.getByText('Ama · Accra', {exact:false}).locator('visible=true').first().waitFor().catch(()=>{});
    await page.locator('summary').first().click();
    await page.getByText(/Not proof of payment/).waitFor();
    await page.close();
  }
} finally { await browser.close(); }
