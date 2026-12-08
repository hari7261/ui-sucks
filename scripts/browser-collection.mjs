import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
try {
  for(const width of [320,390,768,1440]) {
    const context = await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    const page = await context.newPage(); const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('https://registry.npmjs.org/**',route=>route.abort());
    await page.route('https://api.github.com/**',route=>route.abort());
    await page.goto(url);
    await page.locator('.component-tile').first().waitFor();
    const routes = await page.locator('.component-tile').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
    const hrefs = locator => locator.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')).sort());
    const navigation = page.locator('.sidebar .category-nav');
    const expectedRoutes = await hrefs(navigation.locator('a'));
    const formRoutes = await hrefs(navigation.filter({has: page.locator('summary', {hasText: 'Forms'})}).locator('a'));
    assert.deepEqual([...routes].sort(), expectedRoutes, 'Every navigation entry has a catalog tile');
    assert.equal(new Set(routes).size, routes.length, 'Every component has a unique route');
    for (const id of ['studio-button', 'expandable-product-card', 'newsletter-signup']) {
      assert(routes.includes('#/' + id), 'Missing catalog entry: ' + id);
    }
    const overflows = [];
    for(const route of routes) {
      await page.goto(url+route);
      await page.locator('.preview').waitFor();
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) overflows.push('Page: ' + route);
      if (await page.locator('.preview').evaluate(el => el.scrollWidth > el.clientWidth + 1)) overflows.push('Preview: ' + route);
    }
    assert.deepEqual(overflows, [], 'Overflowing routes at ' + width + 'px: ' + overflows.join(', '));
    async function open(id){await page.goto(url+'#/'+id);await page.locator('.preview').waitFor();}
    await open('command-palette');
    const trigger=page.getByRole('button',{name:'Open commands'});
    await trigger.click();
    const input=page.getByRole('combobox',{name:'Search commands'});
    await input.fill('invite'); await page.keyboard.press('Enter');
    await page.getByRole('dialog').waitFor({state:'hidden'});
    assert.equal(await trigger.evaluate(el=>el===document.activeElement),true,'Command focus restoration');
    assert((await page.locator('.preview').innerText()).includes('Invite selected'));
    await trigger.click(); await page.keyboard.press('Escape'); await page.getByRole('dialog').waitFor({state:'hidden'});
    await open('segmented-control');
    await page.getByRole('radio',{name:'Design',exact:true}).focus(); await page.keyboard.press('ArrowRight');
    assert(await page.getByRole('radio',{name:'Develop',exact:true}).isChecked());
    await open('data-table');
    await page.getByRole('searchbox',{name:'Search Workspace members'}).fill('Riley');
    assert.equal(await page.locator('.preview tbody tr').count(),1);
    await open('password-field');
    await page.getByRole('button',{name:'Show password'}).click();
    assert.equal(await page.locator('.preview input').getAttribute('type'),'text');
    await open('file-upload');
    await page.locator('.preview input[type=file]').setInputFiles({name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('Notes')});
    assert((await page.locator('.preview').innerText()).includes('notes.txt'));
    await open('countdown'); await page.getByRole('button',{name:'Start',exact:true}).click(); await page.getByRole('button',{name:'Pause',exact:true}).click(); await page.getByRole('button',{name:'Reset',exact:true}).click();
    assert.equal((await page.getByRole('timer').innerText()).replace(/\s/g,''),'01:30');
    await page.goto(url);
    await page.getByRole('searchbox',{name:'Search the collection'}).fill('does not exist');
    await page.getByRole('button',{name:'Reset filters'}).click();
    assert.deepEqual(await hrefs(page.locator('.component-tile')), expectedRoutes);
    await page.getByRole('button',{name:'Forms',exact:true}).click();
    assert(formRoutes.includes('#/newsletter-signup'));
    assert.deepEqual(await hrefs(page.locator('.component-tile')), formRoutes);
    if (width < 760) {
      await page.getByRole('button', {name:'Menu', exact:true}).click();
      const sidebar = page.locator('.sidebar');
      await sidebar.locator('summary').filter({hasText:'Forms'}).click();
      await sidebar.getByRole('link', {name:'Password Field'}).click();
      await page.getByRole('heading', {level:1, name:'Password Field'}).waitFor();
      await sidebar.waitFor({state:'hidden'});
    }
    assert.deepEqual(errors,[],'No browser exceptions');
    await context.close(); console.log(`Collection: ${routes.length} routes + interactions passed at ${width}px`);
  }
} finally {await browser.close();}
