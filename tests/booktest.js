// The game is only the book: it opens on the logo, a tap flies into the temple, the master's intro,
// a scroll with a back button, at most five questions at its end, results without practice.
// Usage: node tests/booktest.js <folder for screenshots>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '.';
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 780 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(700);
  ok(await p.isVisible('#bootLogo'), 'starts on the logo');
  ok(!(await p.isVisible('#home')) && !(await p.isVisible('#s1')) && !(await p.isVisible('#homeBar')), 'no home screen, no title, no home bar');
  await p.screenshot({ path: `${out}/book_logo.png` });
  await p.click('#bootLogo'); await p.waitForTimeout(350);
  await p.screenshot({ path: `${out}/book_fly.png` });
  await p.waitForTimeout(900);
  ok(!(await p.isVisible('#bootLogo')) && await p.isVisible('#s12'), 'the logo is gone, the temple is up');
  const intro = await p.$eval('#mText', e => e.textContent);
  await p.waitForTimeout(1500);
  ok((await p.$eval('#mText', e => e.textContent)).length > 0 && !intro.includes('практика'), 'the master speaks');
  await p.screenshot({ path: `${out}/book_master.png` });
  for (let i = 0; i < 40; i++) { if (await p.isVisible('#mTop')) break; await p.keyboard.press('Enter'); await p.waitForTimeout(250); }
  ok(await p.isVisible('#mTop'), 'the first scroll begins');
  for (let i = 0; i < 4; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(900); }
  const before = await p.$eval('#mText', e => e.textContent);
  await p.click('#mBackBtn'); await p.waitForTimeout(1200);
  ok((await p.$eval('#mText', e => e.textContent)) !== before, 'the ‹ button steps back a line');
  let asked = 0;
  for (let i = 0; i < 600; i++) {
    if (await p.isVisible('#mPanel') && (await p.$eval('#mPanel', e => e.textContent)).includes('пройден')) break;
    const any = await p.$$('#mChoices button:not(:disabled)');
    if (any.length && await p.isVisible('#mChoices')) { await any[0].click(); await p.waitForTimeout(250); continue; }
    if (await p.$eval('#mStage', e => e.classList.contains('asking'))) asked++;
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  }
  const panel = await p.$eval('#mPanel', e => e.innerText);
  ok(/из 5\b/.test(panel), 'five questions counted at the end of the scroll');
  ok(!panel.includes('Практика') && panel.includes('Следующий свиток'), 'results without practice');
  await p.click('text=К свиткам'); await p.waitForTimeout(800);
  ok(!(await p.$eval('#mPanel', e => e.innerText)).includes('Главный экран'), 'no «Главный экран» in the menu');
  ok(!(await p.evaluate(() => document.body.innerText)).includes('БАРИН'), 'no barin on screen');
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close();
  console.log(fails ? `${fails} failed` : 'no errors');
  process.exit(fails ? 1 : 0);
})();
