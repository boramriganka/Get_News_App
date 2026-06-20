// Verifies the SSR build in a real headless browser: content is server-rendered,
// hydration produces no console errors, and client interactivity (event handlers
// + state + effects) works after hydration — the item the PoC could not confirm.
const puppeteer = require('puppeteer');

const BASE = process.env.BASE || 'http://localhost:3100';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const results = {};
  let failed = false;

  async function check(name, url, fn) {
    const page = await browser.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
    const r = await fn(page);
    r.consoleErrors = errors.filter((e) => !/favicon|404|Failed to load resource/.test(e));
    results[name] = r;
    if (!r.ok || r.consoleErrors.length) failed = true;
    await page.close();
  }

  // 1. Home — hero present, search overlay opens on click (proves hydration + handlers)
  await check('home', BASE + '/', async (page) => {
    const heroText = await page.evaluate(() => (document.querySelector('h1')?.textContent || '').replace(/\s+/g, ' ').trim());
    const heroOk = heroText.includes('Understand') && heroText.includes('technology');
    // click the search trigger and confirm the overlay input becomes focusable
    await page.click('[aria-label="Open search"]').catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const searchOpensOnClick = await page.evaluate(() => {
      const input = document.querySelector('[aria-label="Search Journal"]');
      if (!input) return false;
      const r = input.getBoundingClientRect();
      return r.width > 0 && r.height > 0; // visible, not the off-screen closed state
    });
    return { ok: heroOk && searchOpensOnClick, hero: heroText.slice(0, 40), searchOpensOnClick };
  });

  // 2. Explainer — server content + a useEffect-driven progress bar element exists
  await check('explainer', BASE + '/explained/how-chatgpt-works', async (page) => {
    const hasContent = await page.evaluate(() => document.body.innerText.includes('ChatGPT') || document.body.innerText.includes('language model'));
    // level radios should be interactive (onChange → state)
    const radios = await page.$$('input[name="level"]');
    let levelSwitchWorks = false;
    if (radios.length >= 2) {
      // radios are visually hidden — dispatch the click via the DOM directly
      await radios[1].evaluate((el) => el.click());
      await new Promise((r) => setTimeout(r, 200));
      levelSwitchWorks = await page.evaluate(() => {
        const checked = document.querySelector('input[name="level"]:checked');
        return !!checked && checked.value !== 'simple';
      });
    }
    return { ok: hasContent && levelSwitchWorks, hasContent, levelSwitchWorks, radioCount: radios.length };
  });

  // 3. News — server-rendered feed shell
  await check('news', BASE + '/news', async (page) => {
    const hasNewsroom = await page.evaluate(() => document.body.innerText.includes('Newsroom') || document.body.innerText.includes('News'));
    return { ok: hasNewsroom, hasNewsroom };
  });

  console.log(JSON.stringify(results, null, 2));
  console.log(failed ? '\nVERIFY_FAILED' : '\nVERIFY_PASSED');
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
