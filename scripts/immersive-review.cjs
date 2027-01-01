const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 fs.mkdirSync('/tmp/immersive-review',{recursive:true});
 assert.equal(fs.existsSync('immersive/index.html'),false);
 assert.equal(fs.existsSync('app.js'),false);
 assert.equal(fs.existsSync('styles.css'),false);
 const browser=await chromium.launch({headless:true});
 try{
  for(const [w,h,motion] of [[1280,900,'no-preference'],[768,900,'no-preference'],[390,844,'no-preference'],[320,640,'reduce']]){
   const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,reducedMotion:motion});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://localhost:8000/',{waitUntil:'networkidle'});
   await page.waitForTimeout(600);
   assert.equal(await page.title(),'Aakash — Signal / System');
   assert.equal(await page.locator('a').filter({hasText:'Classic v2 portfolio'}).count(),0);
   assert.equal(await page.locator('script[src="journey.js"]').count(),1);
   assert.equal(await page.locator('[data-jump="0"]').getAttribute('aria-pressed'),'true');
   const size=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
   assert.ok(size.scroll<=size.width+1,JSON.stringify(size));
   const bounds=await page.evaluate(()=>{const c=document.querySelector('.chapter-copy').getBoundingClientRect(),b=document.querySelector('.stage-bottom').getBoundingClientRect(),s=document.querySelector('.stage').getBoundingClientRect();return {copyBottom:c.bottom,controlsTop:b.top,copyTop:c.top,stageTop:s.top,stageBottom:s.bottom}});
   assert.ok(bounds.copyBottom<=bounds.controlsTop+1,JSON.stringify(bounds));
   assert.ok(bounds.copyTop>=bounds.stageTop,JSON.stringify(bounds));
   assert.ok(bounds.stageBottom<=h+2,JSON.stringify(bounds));
   const canvas=await page.locator('canvas').evaluate(c=>{const p=c.getContext('2d').getImageData(Math.floor(c.width*.75),Math.floor(c.height*.45),1,1).data;return {w:c.width,h:c.height,alpha:p[3]}});
   assert.ok(canvas.w>0&&canvas.h>0&&canvas.alpha===255,JSON.stringify(canvas));
   await page.screenshot({path:'/tmp/immersive-review/'+w+'-origin.png'});
   await page.locator('#view-mode').click();assert.equal(await page.locator('#view-mode').getAttribute('aria-pressed'),'true');
   if(w===1280){await page.waitForTimeout(600);await page.screenshot({path:'/tmp/immersive-review/1280-model.png'})}
   await page.locator('#view-mode').click();assert.equal(await page.locator('#view-mode').getAttribute('aria-pressed'),'false');
   for(let i=1;i<4;i++){
    await page.locator('[data-jump="'+i+'"]').click();
    await page.waitForTimeout(motion==='reduce'?150:1100);
    assert.equal(await page.locator('#stage').getAttribute('data-scene'),String(i));
    assert.equal(await page.locator('[data-jump="'+i+'"]').getAttribute('aria-pressed'),'true');
    if(w===1280||w===390)await page.screenshot({path:'/tmp/immersive-review/'+w+'-chapter-'+i+'.png'});
   }
   await page.locator('#prev').click();await page.waitForTimeout(motion==='reduce'?100:1100);
   assert.equal(await page.locator('#stage').getAttribute('data-scene'),'2');
   if(motion==='reduce')assert.equal(await page.locator('#play').isDisabled(),true);
   else{await page.locator('#play').click();assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'true');await page.locator('#play').click();assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'false')}
   await page.locator('.mast a[href="#work"]').click();await page.waitForTimeout(900);
   await page.locator('[data-filter=embedded]').click();assert.equal(await page.locator('#count').textContent(),'02 projects');
   assert.equal(await page.locator('[data-category]:not([hidden])').count(),2);
   await page.locator('[data-filter=all]').click();assert.equal(await page.locator('[data-category]:not([hidden])').count(),6);
   if(w===1280||w===390){await page.waitForTimeout(800);await page.screenshot({path:'/tmp/immersive-review/'+w+'-project-gallery.png'});}
   await page.locator('#about').scrollIntoViewIfNeeded();await page.locator('.portrait img').evaluate(i=>i.decode());assert.ok(await page.locator('.portrait img').evaluate(i=>i.naturalWidth>0));
   assert.ok(await page.locator('a[href*="/aangan/"]').count()===1);assert.ok(await page.locator('a[href*="/test-centre/"]').count()>=2);
   assert.deepEqual(errors,[]);console.log('PASS',w,motion,size,bounds,canvas,'chapter navigation, play/pause, gallery, links, image');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
