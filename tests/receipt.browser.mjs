import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  for (const mobile of [false,true]) {
    const page = await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile});
    await page.goto('http://127.0.0.1:4173');
    const receipt=page.getByRole('region',{name:'Simulated quote receipt'});
    async function check(partnerAmount){
      await receipt.waitFor();
      const lines=await receipt.locator('dt').evaluateAll(nodes=>nodes.map(dt=>[dt.textContent,dt.nextElementSibling.textContent]));
      assert.deepEqual(lines,[['You pay','$1,000,000.00'],['Recipient gets','€920,000.00'],['Customer fee','$0.00'],['Partner pays LEGACYZ separately',partnerAmount]]);
    }
    await check('$1.00');
    await page.getByRole('checkbox').uncheck();
    await check('$0.00');
    const amount=page.getByRole('textbox',{name:'You send · USD'});
    await amount.fill('-1');
    await receipt.waitFor({state:'detached'});
    assert.equal(await amount.getAttribute('aria-invalid'),'true');
    await page.getByText('Enter a positive USD amount with at most two decimal places.').waitFor();
    await amount.fill('1000000');
    await check('$0.00');
    await page.close();
    console.log(`${mobile?'Mobile':'Desktop'} receipt checks passed`);
  }
} finally { await browser.close(); }
