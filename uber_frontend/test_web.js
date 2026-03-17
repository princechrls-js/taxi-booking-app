const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('requestfailed', request =>
    console.log('REQUEST FAILED:', request.url(), request.failure().errorText)
  );

  console.log('Navigating to http://localhost:8082...');
  
  try {
    await page.goto('http://localhost:8082', { waitUntil: 'networkidle2' });
    
    // Wait for the bundle to load
    await page.waitForTimeout(5000);

    const bodyHTML = await page.evaluate(() => document.body.innerHTML);
    const rootHTML = await page.evaluate(() => document.getElementById('root') ? document.getElementById('root').innerHTML : 'NO ROOT DIV');
    
    console.log('--- BODY HTML ---');
    console.log(bodyHTML.substring(0, 500) + '...');
    
    console.log('--- ROOT HTML ---');
    console.log(rootHTML);

  } catch (err) {
    console.error('Navigation error:', err);
  }

  await browser.close();
})();
