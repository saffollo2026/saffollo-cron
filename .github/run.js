const puppeteer = require('puppeteer');

(async () => {
  const url = process.env.CRON_URL;
  if (!url) throw new Error('CRON_URL secret missing');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    );
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });

    let text = '';
    for (let i = 0; i < 18; i++) {
      await new Promise(r => setTimeout(r, 1500));
      try {
        const html = await page.content();
        text = await page.evaluate(() =>
          document.body && document.body.innerText ? document.body.innerText.trim() : ''
        );
        if (!html.includes('aes.js') && text.length > 0) break;
      } catch (_) {}
    }

    console.log('Server Response:', text.slice(0, 500));
    if (!text || text.includes('aes.js')) {
      throw new Error('InfinityFree aes.js challenge not cleared');
    }
  } finally {
    await browser.close();
  }
})();
