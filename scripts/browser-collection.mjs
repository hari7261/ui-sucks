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
    assert.equal(routes.length,76,'Expected 26 existing + 50 new component families');
    for(const route of routes) {
      await page.goto(url+route);
      await page.locator('.preview').waitFor();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow: '+route+' at '+width);
      assert(await page.locator('.preview').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Preview overflow: '+route+' at '+width);
    }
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
    assert.equal(await page.locator('.component-tile').count(),76);
    await page.getByRole('button',{name:'Forms',exact:true}).click();
    assert.equal(await page.locator('.component-tile').count(),17);
    if(width<760){await page.getByRole('button',{name:'Menu',exact:true}).click();await page.locator('.sidebar summary').filter({hasText:'Forms'}).click();await page.locator('.sidebar').getByRole('link',{name:'Password Field'}).click();assert.equal(await page.locator('.sidebar').isVisible(),false);}
    assert.deepEqual(errors,[],'No browser exceptions');
    await context.close(); console.log(`Collection: 76 routes + interactions passed at ${width}px`);
  }
} finally {await browser.close();}
