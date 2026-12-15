import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
 const page = await browser.newPage({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:4173');
 const input = page.getByRole('textbox',{name:'You send · USD'});
 await input.waitFor();
 for (let i=0;i<16 && !(await input.evaluate(e=>e===document.activeElement));i++) await page.keyboard.press('Tab');
 assert.ok(await input.evaluate(e=>e===document.activeElement),'amount reachable using Tab');
 await page.keyboard.press('Control+a'); await page.keyboard.type('-1');
 await page.locator('[aria-live="polite"]').filter({hasText:'Enter a positive USD amount'}).waitFor();
 assert.equal(await input.getAttribute('aria-invalid'),'true');
 await page.keyboard.press('Control+a'); await page.keyboard.type('100');
 await page.getByRole('region',{name:'Simulated quote receipt'}).waitFor();
 assert.equal(await input.getAttribute('aria-invalid'),'false');
 assert.equal(await page.locator('header svg').evaluate(e=>getComputedStyle(e).animationName),'none');
} finally {await browser.close();}
