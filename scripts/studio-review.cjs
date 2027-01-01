const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {evaluate}=require('../test-centre/practice-calculator.js');
const base='http://127.0.0.1:8000/aakash-portfolio-v2/';
const routes=['','test-centre/','test-centre/gate-test.html?mode=paper&set=EC2026','aangan/','aangan/drills.html','figure-studio.html','rtl-lab/signed-adder-explorer.html','analog-circuit-analysis-design.html','pcb-designing-bootcamp.html','rfid-card-detection.html','smart-id-attendance.html','perfect-guess/','blunder/'];
for(const [input,result] of [['2+3*4',14],['2^3^2',512],['-2^2',-4],['(-2)^2',4],['sqrt(81)+log(100)',11],['5!',120],['1e-3+2e-3',.003],['50%',.5]])assert(Math.abs(evaluate(input)-result)<1e-9);
assert(Math.abs(evaluate('sin(30)',true)-.5)<1e-10);assert.throws(()=>evaluate('1/0'));assert.throws(()=>evaluate('alert(1)'));assert.equal(evaluate('ans+1',false,2),3);
const check=async(p,selector,pattern)=>{await p.locator(selector).waitFor({state:'visible',timeout:12000});await p.waitForFunction(({selector,source,flags})=>new RegExp(source,flags).test(document.querySelector(selector)?.innerText||''),{selector,source:pattern.source,flags:pattern.flags},{timeout:12000});assert.match(await p.locator(selector).innerText(),pattern,selector)};
const click=async(p,s)=>p.locator(s).click({timeout:15000});
async function home(p){
 await p.locator('#world-mode').waitFor();
 await p.waitForFunction(()=>document.querySelector('#world-mode').textContent.includes('LIVE 3D')||document.querySelector('#world-mode').textContent.includes('FILM MODE'),{timeout:15000});
 await click(p,'[data-scene="2"]');await check(p,'#chapter-title',/Invisible\s*signals/i);assert.equal(await p.locator('#chapter-open').getAttribute('href'),'analog-circuit-analysis-design.html');
 await p.waitForFunction(()=>document.querySelector('#world').dataset.filmReady==='true');await click(p,'#world-mode');await p.waitForFunction(()=>document.querySelector('#world').classList.contains('film-active'));assert.match(await p.locator('#world-mode').innerText(),/FILM MODE/);
 await click(p,'[data-scene="0"]');await check(p,'#chapter-title',/spark/i);await click(p,'[data-filter="analog"]');await check(p,'#project-count',/2 projects/);await click(p,'[data-filter="all"]');await check(p,'#project-count',/6 projects/);
 await p.evaluate(()=>scrollTo(0,0));await click(p,'[data-scene="0"]');
}
async function dashboard(p){
 await check(p,'#track-title',/GATE EC/);await click(p,'#cockpit-topic');await check(p,'#gate-summary',/56 topics/);
 await p.locator('#gate-sort').selectOption('shortest');const n=await p.locator('#gate-results [data-questions]').allTextContents();assert(n.length>1&&n.every((v,i)=>i===0||+v>=+n[i-1]));
 await p.locator('#gate-search').fill('nonexistent-qa-xyz');await check(p,'#gate-summary',/0 topics/);await click(p,'#gate-clear-filters');await check(p,'#gate-summary',/56 topics/);await click(p,'[data-gate-mode="unit"]');await check(p,'#gate-summary',/unit/);
 await click(p,'[data-gate-mode="paper"]');await check(p,'#gate-summary',/31 paper sets/);await click(p,'#gate-list-view');assert.match(await p.locator('#gate-results').getAttribute('class'),/gate-list-view/);
 await p.locator('.gate-detail-btn').first().click();await check(p,'#gate-preview-title',/2026/);assert(await p.locator('.gate-preview-topic').count()>0);await click(p,'#gate-set-preview [aria-label="Close paper details"]');await click(p,'#gate-grid-view');assert(!((await p.locator('#gate-results').getAttribute('class')).includes('gate-list-view')));
 await click(p,'#change-track');await click(p,'[data-track="cuet-pg"]');await check(p,'#track-title',/CUET/);await click(p,'#cockpit-topic');await check(p,'#test-summary',/matching test/);
 await click(p,'#change-track');await click(p,'[data-track="neet"]');await check(p,'#track-title',/NEET/);await click(p,'#cockpit-full');await check(p,'#test-summary',/matching test/);
 await click(p,'#change-track');await click(p,'[data-track="gate"]');await click(p,'[data-branch="gate-ee"]');await check(p,'#track-title',/GATE EE/);await click(p,'#cockpit-full');await check(p,'#gate-summary',/paper set/);
 await click(p,'#change-track');await click(p,'[data-branch="gate"]');await check(p,'#track-title',/GATE EC/);await click(p,'#cockpit-history');assert.equal(await p.locator('#activity-history').getAttribute('open'),'');await click(p,'#theme-toggle');assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');await click(p,'#theme-toggle');
}
async function runner(p,context,width){
 await p.locator('#workbench').waitFor({state:'visible',timeout:15000});await check(p,'#title',/2026/);await check(p,'#position',/Question 1/);
 await p.locator('#controls input[value=B]').check();await click(p,'#flag');await check(p,'#exam-count-answered',/^1$/);await check(p,'#exam-count-marked',/^1$/);
 if(width<901)await click(p,'#palette-open');await click(p,'[data-palette-filter="marked"]');assert.equal(await p.locator('#palette button:not([hidden])').count(),1);if(width<901)await click(p,'#palette-close');
 await click(p,'#exam-next-unanswered');await check(p,'#position',/Question 2/);await click(p,'[data-open-calculator]');await p.locator('#cal-expression').fill('sqrt(81)+log(100)');await p.locator('#cal-expression').press('Enter');await check(p,'#cal-result',/^11$/);await click(p,'[data-close-calc]');
 await p.reload({waitUntil:'domcontentloaded'});await check(p,'#position',/Question 2/);await check(p,'#exam-count-answered',/^1$/);await click(p,'#exam-next-marked');await check(p,'#position',/Question 1/);assert.equal(await p.locator('#controls input:checked').getAttribute('value'),'B');assert.equal(await p.locator('#flag').getAttribute('aria-pressed'),'true');
 if(width<901)await click(p,'#palette-open');await p.locator('#palette button').nth(24).click();await check(p,'#position',/Question 25/);await p.locator('#controls input[value=A]').check();await p.locator('#controls input[value=C]').check();assert.equal(await p.locator('#controls input:checked').count(),2);await click(p,'#clear');assert.equal(await p.locator('#controls input:checked').count(),0);
 if(width<901)await click(p,'#palette-open');await p.locator('#palette button').nth(29).click();await check(p,'#position',/Question 30/);await p.locator('#controls input[aria-label="Numerical answer"]').fill('abc');await check(p,'#feedback',/valid number/);await p.locator('#controls input[aria-label="Numerical answer"]').fill('3.25');await check(p,'#exam-count-answered',/^2$/);await click(p,'#clear');await check(p,'#exam-count-answered',/^1$/);await click(p,'#exam-next-marked');
 // Disposable profile: exact attempt submission and retake, no authenticated data involved.
 if(width<901)await click(p,'#palette-open');await click(p,'#submit');await p.locator('#confirm').waitFor({state:'visible'});await p.locator('#confirm button[value="cancel"]').click();assert(await p.locator('#workbench').isVisible());if(width<901)await click(p,'#palette-open');await click(p,'#submit');await click(p,'#confirm-yes');await check(p,'#status',/Submitted/);await check(p,'#marks',/Practice marks:/);
 await p.locator('#gate-review-tools select').selectOption('correct');await check(p,'#position',/Question 1/);assert.equal(await p.locator('#controls input:checked').getAttribute('value'),'B');
 await click(p,'#retake');await click(p,'#confirm-yes');await check(p,'#exam-count-answered',/^0$/);
}
async function figure(p){
 await p.locator('[data-preset]').first().click();assert((await p.locator('#figure-prompt').inputValue()).length>8);await p.locator('#figure-layout').selectOption('vertical');await p.locator('#figure-style').selectOption('print');await click(p,'#figure-template');await check(p,'#figure-kind',/800 × 1000/);await p.waitForFunction(()=>document.querySelector('#figure-preview img')?.naturalWidth===800);assert(await p.locator('#figure-svg').isEnabled());const d=p.waitForEvent('download');await click(p,'#figure-svg');assert((await d).suggestedFilename().endsWith('.svg'));const png=p.waitForEvent('download');await click(p,'#figure-download');assert((await png).suggestedFilename().endsWith('.png'));await click(p,'#figure-fit');
}
(async()=>{
 const browser=await chromium.launch({headless:true});const fail=[];fs.mkdirSync('review-shots',{recursive:true});
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',serviceWorkers:'block'});
  await context.route('**/api/**',r=>r.abort());await context.route('**/ws/aangan-live**',r=>r.abort());
  for(const [i,route] of routes.entries()){
   const p=await context.newPage(),errors=[],missing=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))missing.push(r.status()+' '+r.url())});
   try{
    const res=await p.goto(base+route,{waitUntil:'domcontentloaded',timeout:30000});assert.equal(res.status(),200);assert(await p.locator('body').evaluate(el=>el.classList.contains('atlas-suite')||el.querySelector('#world-mode')),'new UI missing');
    if(!route)await home(p);
    else if(route==='test-centre/')await dashboard(p);
    else if(route.startsWith('test-centre/gate-test.html'))await runner(p,context,width);
    else if(route==='aangan/'){await p.locator('#main').waitFor();await click(p,'.hero [data-go="daily"]');await p.locator('#daily-root').waitFor();assert(await p.locator('[data-daily-action]').count());await click(p,'#nav [data-go="review"]');await p.locator('#view').waitFor();await click(p,'#nav [data-go="progress"]');await click(p,'#nav [data-go="live"]');await p.locator('#live-start').waitFor({state:'attached'});assert.equal(await p.locator('#live-consent').isChecked(),false);assert.equal(await p.locator('#live-start').isEnabled(),false);}
    else if(route==='figure-studio.html')await figure(p);
    else if(route==='rtl-lab/signed-adder-explorer.html'){await p.locator('#a').fill('5');await p.locator('#b').fill('3');await check(p,'#sum',/8/);await p.locator('#a').fill('-5');await check(p,'#sum',/-2|−2/);}
    else if(route==='analog-circuit-analysis-design.html'){await p.locator('.bode-btn[data-cap="100"]').click();const before=await p.locator('#bode-fz-disp').innerText();await p.locator('.bode-btn[data-cap="10"]').click();assert.notEqual(await p.locator('#bode-fz-disp').innerText(),before);await click(p,'#eng-bias-reset');}
    else if(route==='pcb-designing-bootcamp.html'){assert(await p.locator('#workflow').count());assert(await p.locator('[data-workbench-open]').isVisible());}
    else if(route==='rfid-card-detection.html'){await click(p,'#eng-uid-mismatch');await check(p,'#eng-uid-result',/mismatch|reject|differ|UNREGISTERED/i);}
    else if(route==='smart-id-attendance.html'){await click(p,'#eng-event-example');assert(Number(await p.locator('#eng-event-minutes').innerText())>0);await click(p,'#eng-event-reset');assert.equal(await p.locator('#eng-event-minutes').innerText(),'0');}
    else if(route==='perfect-guess/'){await click(p,'#midpoint-btn');await p.locator('#guess-input').fill('1e2');await click(p,'#submit-guess-btn');assert(await p.locator('#guess-input').isVisible());}
    else if(route==='blunder/'){await click(p,'[data-filter="Fruits"]');await p.locator('[data-product-card]').first().waitFor();assert(await p.locator('[data-product-card]').count()>0);}
    const sizes=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,w:innerWidth}));if(sizes.sw>sizes.w+6)fail.push(width+' '+route+' overflow '+JSON.stringify(sizes));if(errors.length)fail.push(width+' '+route+' JS '+errors.join('; '));if(missing.length)fail.push(width+' '+route+' missing '+missing.join('; '));
    await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'review-shots/'+width+'-'+i+'.png',timeout:15000});console.log('CHECKED',width,route||'home',sizes);
   }catch(e){fail.push(width+' '+route+': '+e.message);await p.screenshot({path:'review-shots/'+width+'-'+i+'-failed.png'}).catch(()=>{});}
   await p.close();
  }await context.close();
 }
 // Actual glass animation: no reduced motion, no navigation latency.
 const motion=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'no-preference',serviceWorkers:'block'});const m=await motion.newPage();await m.goto(base+'test-centre/',{waitUntil:'domcontentloaded'});
 try{await m.locator('#theme-toggle').click();await m.locator('canvas.prism-burst').waitFor({state:'attached',timeout:1000});assert.equal(await m.locator('html').getAttribute('data-theme'),'dark');console.log('GLASS EFFECT VERIFIED');}catch(e){fail.push('motion '+e.message)}await motion.close();await browser.close();
 console.log(JSON.stringify(fail,null,2));if(fail.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
