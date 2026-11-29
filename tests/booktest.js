// The game is only the book: the logo, the book flies into the hands and opens on the contents; chapters with
// sections; a section without a teacher, a back button, at most five questions plus the optional six-pair task;
// wrong answers go to the chapter's drill; a chapter test of 20 random questions.
// Usage: node tests/booktest.js <folder for screenshots>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '.';
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(700);
  ok(await p.isVisible('#bootLogo'), 'starts on the logo');
  ok(!(await p.isVisible('#home')) && !(await p.isVisible('#s1')), 'no home screen, no title');
  await p.click('#bootLogo'); await p.waitForTimeout(1200);
  ok(await p.isVisible('#bkScene') && await p.isVisible('#bkFlyer'), 'the book flies in the air');
  await p.screenshot({ path: `${out}/book_fly.png` });
  await p.waitForTimeout(5200);
  ok(await p.isVisible('#bkView') && !(await p.isVisible('#bkScene')), 'it settles, opens and the contents are up');
  ok((await p.$$('.bk-ch')).length === 5 && (await p.$$('.bk-tab')).length === 5, 'four chapters and the appendix, five bookmarks');
  await p.screenshot({ path: `${out}/book_toc.png` });
  const force = { force: true };
  await p.click('.bk-tab >> nth=0', force); await p.waitForTimeout(900);
  const secs = await p.$$eval('.bk-sec b', a => a.map(x => x.textContent));
  ok(secs.length >= 10 && secs[0] === 'Как всё начиналось', `chapter I: ${secs.length} sections in book order`);
  ok(await p.isVisible('.bk-card.empty'), 'no wrong answers yet');
  await p.screenshot({ path: `${out}/book_chapter.png` });
  // a section with the optional six-pair task
  const play = async () => {
    let asked = 0, opt = 0;
    for (let i = 0; i < 700; i++) {
      if (await p.isVisible('#mPanel') && /пройден|Тест главы|Отработка/.test(await p.$eval('#mPanel', e => e.textContent))) break;
      if (await p.isVisible('#mMeme')) { await p.click('#mMemeOk'); await p.waitForTimeout(200); continue; }
      if (await p.isVisible('.m-optag')) opt++;
      const any = await p.$$('#mChoices button:not(:disabled)');
      if (any.length && await p.isVisible('#mChoices')) {
        if (await p.isVisible('.m-match')) {   // link the pairs in order, then check
          const n = (await p.$$('.m-match .m-l')).length;
          for (let j = 0; j < n; j++) { await p.click(`.m-match .m-l >> nth=${j}`); await p.click(`.m-match .m-r >> nth=${j}`); }
          await p.click('.m-mini.go'); await p.waitForTimeout(250); asked++; continue;
        }
        await any[0].click(); asked++; await p.waitForTimeout(250); continue;
      }
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(90);
    }
    return { asked, opt };
  };
  await p.click('text=Эволюция сустава и система CMS', force); await p.waitForTimeout(1500);
  ok(await p.isVisible('#mTop') && !(await p.isVisible('#bk')), 'a section opens on paper, the book layer is hidden');
  ok(!(await p.isVisible('#mWalker')), 'no teacher');
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(700); }
  const before = await p.$eval('#mText', e => e.textContent);
  await p.click('#mBackBtn'); await p.waitForTimeout(900);
  ok((await p.$eval('#mText', e => e.textContent)) !== before, 'the ‹ button steps back a line');
  await p.screenshot({ path: `${out}/book_lesson.png` });
  const r1 = await play();
  ok(r1.opt > 0, 'the six-pair task is marked optional');
  const panel = await p.$eval('#mPanel', e => e.innerText);
  ok(/пройден/.test(panel) && /из 5\b/.test(panel), 'section results: five counted questions');
  ok(!/Практика/.test(panel), 'no practice');
  await p.screenshot({ path: `${out}/book_result.png` });
  await p.click('text=К разделам главы'); await p.waitForTimeout(900);
  ok(await p.isVisible('#bk') && (await p.$$('.bk-sec.done')).length === 1, 'back in the chapter, the section is done');
  const wrongs = await p.evaluate(() => JSON.parse(localStorage.getItem('ortho-master-v2') || '{}').wrongs || null);
  console.log('wrong answers saved:', wrongs && wrongs.length);
  // the chapter test
  await p.click('.bk-card.test', force); await p.waitForTimeout(1500);
  const r2 = await play();
  const tp = await p.$eval('#mPanel', e => e.innerText);
  ok(/Тест главы I/.test(tp) && /из 20\b/.test(tp), 'chapter test: 20 questions');
  await p.click('text=К разделам главы'); await p.waitForTimeout(900);
  const wr = await p.$$('.bk-card:not(.test):not(.empty)');
  if (wr.length) {
    await p.click('.bk-card:not(.test):not(.empty)', force); await p.waitForTimeout(1500);
    await play();
    ok(/Отработка ошибок/.test(await p.$eval('#mPanel', e => e.innerText)), 'the drill of wrong answers runs');
  } else ok(true, 'no wrong answers to drill');
  ok(!(await p.evaluate(() => document.body.innerText)).includes('БАРИН'), 'no barin on screen');
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close();
  console.log(fails ? `${fails} failed` : 'no errors');
  process.exit(fails ? 1 : 0);
})();
