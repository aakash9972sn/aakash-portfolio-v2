const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:8000/aakash-portfolio-v2/';
const routes=['','test-centre/','test-centre/gate-test.html?mode=paper&set=EC2026','aangan/','aangan/drills.html','figure-studio.html','rtl-lab/signed-adder-explorer.html','analog-circuit-analysis-design.html','pcb-designing-bootcamp.html','rfid-card-detection.html','smart-id-attendance.html','perfect-guess/','blunder/'];
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{})}); const fail=[];
fs.mkdirSync('review-shots',{recursive:true});
for(const width of [390,1280]){
const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',serviceWorkers:'block'});
// Disposable local profile only; suppress requests to paid or authenticated backends.
await context.route('**/api/**',r=>r.abort());
for(const [i,route] of routes.entries()){
const page=await context.newPage();
const errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))missing.push(r.status()+' '+r.url())});
try{
 const res=await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(res.status(),200);await page.waitForTimeout(500);
 assert(await page.locator('body').evaluate(el=>el.classList.contains('atlas-suite')||el.querySelector('#portal-next')),'new UI missing');
 // Actual representative control interactions, no fake backend responses.
 if(!route){const before=await page.locator('#portal-open').getAttribute('href'); await page.locator('#portal-next').click();assert.notEqual(await page.locator('#portal-open').getAttribute('href'),before);await page.locator('[data-filter="analog"]').click();await page.locator('[data-filter="all"]').click();}
 if(route==='test-centre/'){await page.locator('#change-track').click();await page.locator('[data-track="cuet-pg"]').click();await page.waitForTimeout(250);assert.match(await page.locator('#track-title').innerText(),/CUET/i);await page.locator('#change-track').click();await page.locator('[data-track="gate"]').click();await page.waitForTimeout(300);assert.match(await page.locator('#track-title').innerText(),/GATE/i);}
 if(route.startsWith('test-centre/gate-test.html')){await page.locator('#workbench').waitFor({state:'visible',timeout:12000});assert.match(await page.locator('#title').innerText(),/2026/);await page.locator('#next').click();const position=await page.locator('#position').innerText();await page.reload({waitUntil:'domcontentloaded'});await page.locator('#workbench').waitFor({state:'visible',timeout:12000});assert.equal(await page.locator('#position').innerText(),position);}
 if(route==='rtl-lab/signed-adder-explorer.html'){await page.locator('#a').fill('5');await page.locator('#b').fill('3');await page.waitForTimeout(100);assert.match(await page.locator('#sum').innerText(),/8/);await page.locator('#a').fill('-5');await page.waitForTimeout(100);assert.match(await page.locator('#sum').innerText(),/-2|−2/);}
 if(route==='perfect-guess/'){await page.locator('#midpoint-btn').click();await page.waitForTimeout(100);assert(await page.locator('#guess-input').isVisible());}
 if(route==='aangan/'){await page.locator('#main').waitFor({state:'visible'});assert(await page.locator('#view').count());}
 if(route==='figure-studio.html'){assert(await page.locator('#figure-template').isVisible());}
 const sizes=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,w:innerWidth}));if(sizes.sw>sizes.w+6)fail.push(width+' '+route+' overflow '+JSON.stringify(sizes));
 if(errors.length)fail.push(width+' '+route+' JS '+errors.join('; '));if(missing.length)fail.push(width+' '+route+' missing '+missing.join('; '));
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(100);await page.screenshot({path:'review-shots/'+width+'-'+i+'.png',timeout:15000});console.log('CHECKED',width,route||'home',sizes);
}catch(e){fail.push(width+' '+route+': '+e.message);await page.screenshot({path:'review-shots/'+width+'-'+i+'-failed.png'}).catch(()=>{});}
await page.close();
}await context.close();
}
await browser.close();console.log(JSON.stringify(fail,null,2));if(fail.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
