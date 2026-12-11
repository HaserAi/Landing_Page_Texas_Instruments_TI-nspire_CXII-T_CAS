// Screenshots der App im Demo-Modus (Browser)
const { chromium } = require('playwright-core');
const path = require('path');
// Aufruf: node tools/shoot.js <Pfad zum App-Repo> <Zielordner>
const src = 'file://' + path.resolve(process.argv[2], 'src/index.html');
const out = path.resolve(process.argv[3]);

(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  for (const scheme of ['dark', 'light']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, colorScheme: scheme });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('pageerror', e.message));
    await page.goto(src);
    await page.addStyleTag({content:'.demo{display:none!important}'});
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/app-files-${scheme}.png` });
    // Rechner steuern
    const btn = page.locator('button[data-cmd="control"]');
    if (await btn.count()) {
      await btn.first().click().catch(e => console.log('click', e.message));
      await page.waitForTimeout(2000);
      // Demo-Bildschirm durch einen echten Graphen ersetzen
      await page.evaluate(src => {
        const c = document.querySelector('#screen'); if (!c) return;
        const r = c.getBoundingClientRect(), i = new Image(); i.src = src;
        Object.assign(i.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 9999 });
        document.body.append(i);
      }, 'file://' + out + '/calc-screen.png');
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/app-control-${scheme}.png`, clip:{x:440,y:88,width:400,height:690} });
    }
    await ctx.close();
  }
  await browser.close();
})();
