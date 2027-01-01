const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
 const browser = await chromium.launch({headless:true});
 try {
  for(const w of [320,390,768,1280]){
    const ctx = await browser.newContext({viewport:{width:w,height:900},reducedMotion:'reduce',isMobile:w<600,hasTouch:w<600});
    const page=await ctx.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('https://aakash9972sn.github.io/aakash-portfolio-v2/?qa=22af7f1',{waitUntil:'networkidle'});
    assert.equal(await page.title(),'Aakash | Electronics & Systems');
    const bounds=await page.evaluate(()=>({view:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
    assert.ok(bounds.scroll<=bounds.view+1,JSON.stringify(bounds));
    assert.equal(await page.locator('[data-category]:not([hidden])').count(),6);
    await page.locator('[data-scene=analog]').click();
    assert.equal(await page.locator('#chip-label').textContent(),'ANA');
    await page.locator('[data-filter=embedded]').click();
    assert.equal(await page.locator('#project-count').textContent(),'2 projects');
    await page.locator('[data-filter=all]').click();
    await page.locator('#theme').click();
    assert.equal(await page.locator('#theme').getAttribute('aria-pressed'),'true');
    await page.reload();
    assert.equal(await page.locator('#theme').getAttribute('aria-pressed'),'true');
    await page.locator('#about').scrollIntoViewIfNeeded();
    await page.locator('img').evaluate(img=>img.decode());
    const img=await page.locator('img').evaluate(i=>i.naturalWidth);
    assert.ok(img>0);
    assert.deepEqual(errors,[]);
    console.log('PASS viewport '+w+' '+JSON.stringify(bounds)+' scenes, filters, persistent theme, portrait');
    await ctx.close();
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
