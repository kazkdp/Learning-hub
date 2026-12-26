// Node + Playwright. Serve the Hub locally from the repository root.
// Includes future years for rendering only. This override is confined to the test browser.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  const errors = [], kinds = new Set();
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.on('pageerror', e => errors.push(e.stack));
    await page.route('**/game.js?*', async route => {
      const r = await route.fetch();
      await route.fulfill({ response: r, body: 'BodyRoute.openStages = (all, s, ch) => all[ch].STAGES.length;\n' + await r.text() });
    });
    await page.goto(url);
    const chapters = await page.evaluate(() => Object.keys(BodyChapters));
    assert.equal(chapters.length, 11);
    for (const [width, height] of [[1366, 650], [768, 1024]]) {
      await page.setViewportSize({ width, height });
      let count = 0, stages = 0;
      for (const ch of chapters) {
        await page.goto(url + '?ch=' + ch);
        const report = await page.evaluate(() => {
          Kit.speak = () => {}; Kit.speakThen = async () => {};
          const g = myBodyGame, errors = [], kinds = [];
          g.coach.hideAllCards();
          for (const [i, st] of g.STG.entries()) {
            if (!st) continue;
            for (const [step, sp] of st.steps.entries()) {
              const mix = sp.mix;
              for (const spec of mix) {
                try {
                  sp.mix = [spec];
                  const plan = { stage: i, step };
                  g.S.plan = plan;
                  const it = g.makeItem(plan);
                  g.show(it, false);
                  kinds.push(spec.k);
                  if (!document.getElementById('promptText').textContent) throw Error('Empty question');
                  if (it.labels && it.labels.length < 2) throw Error('No labels');
                  if (it.options?.includes(undefined) || it.choices?.includes(undefined)) throw Error('Missing option');
                  if (!it.view && !it.q && !it.labels && !it.pieces) throw Error('Missing picture');
                  if (document.documentElement.scrollWidth > innerWidth + 2) throw Error('Horizontal overflow');
                  for (const box of document.querySelectorAll('.tag.pickable .tag-box')) {
                    const b = box.getBoundingClientRect();
                    const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
                    if (hit?.closest('.tag') !== box.closest('.tag')) throw Error('Unreachable label ' + box.closest('.tag').dataset.part);
                  }
                  for (const el of document.querySelectorAll('#cards button, #hearQuestion:not([hidden])')) {
                    const b = el.getBoundingClientRect();
                    if (!b.width || b.top < -1 || b.bottom > innerHeight + 1 || b.left < -1 || b.right > innerWidth + 1) throw Error('Unreachable ' + el.textContent);
                  }
                } catch (e) { errors.push([st.id, step, spec.k, e.message, e.stack.split('\n')[1]]); }
                finally { sp.mix = mix; }
              }
            }
          }
          return { errors, kinds, stages: g.STAGES.length };
        });
        count += report.kinds.length;
        stages += report.stages;
        report.kinds.forEach(k => kinds.add(k));
        if (report.errors.length) errors.push([ch, width, report.errors]);
      }
      console.log(width, stages, 'stages,', count, 'question configurations');
    }
    console.log(kinds.size, 'formats', [...kinds]);
    if (errors.length) console.error(JSON.stringify(errors));
    assert.equal(errors.length, 0);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
