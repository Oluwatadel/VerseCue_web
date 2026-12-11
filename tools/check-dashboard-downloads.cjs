const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const{chromium}=require(process.env.PLAYWRIGHT_MODULE||'C:/Users/DELL/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||'C:/Users/DELL/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
 const base=process.env.VERSECUE_TEST_URL||'http://127.0.0.1:3098';const out=path.resolve('artifacts/dashboard-downloads-review');fs.mkdirSync(out,{recursive:true});
 try{
  const context=await browser.newContext();let accountStatus=200,organisation='Demo church',failure=false;const requests=[];
  await context.route('**/api/account',r=>r.fulfill({status:accountStatus,json:{account:{organisationName:organisation}}}));
  await context.route('**/api/download/*?prepare=1',r=>{requests.push(r.request().url());return r.fulfill({status:failure?503:200,json:failure?{error:'Download test unavailable'}:{url:'https://transfer.invalid/start?kind='+ (r.request().url().includes('/mobile?')?'android':'windows')}})});
  await context.route('https://transfer.invalid/**',r=>r.fulfill({body:'Secure transfer fixture',contentType:'text/html'}));
  const page=await context.newPage();page.setDefaultNavigationTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:1000});await page.goto(base+'/account/downloads',{waitUntil:'domcontentloaded'});
   await page.getByRole('button',{name:'Download Android APK'}).waitFor({timeout:120000});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal(await page.locator('.workspace-header').getByText('Downloads',{exact:true}).count(),1);
   if(width===1440)assert.equal(await page.getByRole('navigation',{name:'Account navigation'}).getByRole('link',{name:/Downloads/}).getAttribute('aria-current'),'page');
   await page.screenshot({path:path.join(out,'downloads-'+width+'.png'),fullPage:true});console.log('PASS dashboard downloads at '+width);
  }
  for(const name of ['Download Windows installer','Download Android APK']){
   const popupPromise=page.waitForEvent('popup');await page.getByRole('button',{name}).click();const transfer=await popupPromise;await transfer.waitForURL('https://transfer.invalid/**');
   assert.equal(page.url(),base+'/account/downloads');assert.equal(await transfer.evaluate(()=>window.opener===null),true);await transfer.close();
  }
  assert.ok(requests.some(r=>r.includes('/windows?'))&&requests.some(r=>r.includes('/mobile?')));console.log('PASS both secure transfers preserve dashboard and isolate opener');
  failure=true;await page.getByRole('button',{name:'Download Windows installer'}).click();await page.getByRole('alert').filter({hasText:'Download test unavailable'}).waitFor();assert.equal(page.url(),base+'/account/downloads');console.log('PASS preparation error stays in dashboard');
  failure=false;await page.evaluate(()=>{window.open=()=>null;});await page.getByRole('button',{name:'Download Android APK'}).click();const fallback=page.getByRole('link',{name:'Continue secure download'});await fallback.waitFor();assert.equal(await fallback.getAttribute('target'),'_blank');assert.equal(page.url(),base+'/account/downloads');console.log('PASS popup-blocked fallback preserves dashboard');
  await page.goto(base+'/account/mobile-download',{waitUntil:'domcontentloaded'});await page.waitForURL(base+'/account/downloads');console.log('PASS legacy download QR route stays inside dashboard');
  organisation='';await page.reload();await page.getByRole('link',{name:'Complete your profile'}).waitFor();assert.equal(await page.getByRole('button',{name:'Download Android APK'}).count(),0);console.log('PASS incomplete profile does not expose download controls');
  accountStatus=401;await page.reload();await page.waitForURL('**/account/login?next=/account/downloads',{timeout:120000});console.log('PASS guest sign-in returns to dashboard downloads');assert.deepEqual(errors,[]);
  await context.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
