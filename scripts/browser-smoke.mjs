import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const url = 'http://127.0.0.1:4173/';
const browser = await chromium.launch({headless:true});
try {
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({viewport:{width,height:700}, reducedMotion:'reduce'});
    async function open(route) {
      await page.goto(url + '#/' + route);
      await page.locator('.preview').waitFor();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Document overflows at ' + width + ' / ' + route);
    }
    async function inside(locator) {
      await locator.waitFor({state:'visible'});
      const b = await locator.boundingBox();
      assert(b && b.x >= -1 && b.y >= -1 && b.x+b.width <= width+1 && b.y+b.height <= 701, 'Layer outside viewport at ' + width);
    }
    await open('dropdown-menu');
    await page.getByRole('button',{name:'Actions'}).click();
    await inside(page.getByRole('menu'));
    await page.getByRole('menuitem',{name:'Edit'}).click();
    assert((await page.locator('output').innerText()).includes('edit'));
    await open('combobox');
    await page.getByRole('combobox').fill('Jap');
    await inside(page.getByRole('listbox'));
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    assert.equal(await page.getByRole('combobox').inputValue(),'Japan');
    await open('dialog');
    await page.getByRole('button',{name:'Open settings'}).click();
    await inside(page.getByRole('dialog'));
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({state:'hidden'});
    await open('drawer');
    await page.getByRole('button',{name:'Preferences'}).click();
    await inside(page.getByRole('dialog'));
    await page.getByRole('button',{name:'Close', exact:true}).click();
    await page.getByRole('dialog').waitFor({state:'hidden'});
    await page.close();
    console.log('Browser smoke passed at ' + width + 'px');
  }
} finally { await browser.close(); }
