// The daily "Remember" questions: every lesson from Reception to Year 6 is asked about from another chapter, many times over, and each question
// has its picture, its choices and no error. (A sorting question from another chapter once stopped the page.)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const known = require('./known.js');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 650 }, reducedMotion: 'reduce' }), errors = [];
    page.on('pageerror', (e) => errors.push(e.stack));
    await known.open(page);
    for (const own of ['outside', 'food']) {
      await page.goto(url + '?ch=' + own); await known(page);
      const got = await page.evaluate((own) => {
        const g = myBodyGame, bad = [], kinds = {}; let n = 0;
        g.coach.hideAllCards();
        for (const ch of BodyRoute.ORDER) if (ch !== own) BodyChapters[ch].STAGES.forEach((st, stage) => {
          if (BodyRoute.yearOf(st) > 6 || !g.canRemember(st)) return;
          for (let i = 0; i < 12; i++) try {
            g.askAgain(ch, stage); n++;
            const it = g.current; if (g.round.i) throw Error('it was passed over'); kinds[it.kind] = (kinds[it.kind] || 0) + 1;
            if (!document.getElementById('promptText').textContent) throw Error('no question');
            if (it.q && !document.querySelector('#cards [data-id="' + it.q.a + '"], #figure .look-row [data-id="' + it.q.a + '"]')) throw Error('the answer is not there: ' + it.q.a);
            for (const b of document.querySelectorAll('#cards button')) { const r = b.getBoundingClientRect(); if (!r.width || r.bottom > innerHeight) throw Error('cannot be seen: ' + b.dataset.id); }
          } catch (e) { bad.push([ch, st.id, e.message]); }
        });
        return { bad: [...new Set(bad.map(String))], kinds, n };
      }, own);
      console.log('from', own + ':', got.n, 'questions', JSON.stringify(got.kinds));
      assert.deepEqual(got.bad, []);
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
