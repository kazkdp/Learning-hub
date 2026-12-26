// Progress saved before the rebuild (oldsaves.js). node --test oldsaves.cjs: every old place in every chapter, by itself.
// node oldsaves.cjs browser: whole old saves in the real page (the hub served as for the other tests).
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const Old = require('../oldsaves.js'), R = require('../route.js');

global.window = {};
for (const file of fs.readdirSync(path.join(__dirname, '..')).filter((f) => f.startsWith('ch-'))) require('../' + file);
const REAL = window.BodyChapters;
delete global.window;
const chapters = () => Object.fromEntries(R.ORDER.map((ch) => [ch, { STAGES: REAL[ch].STAGES.slice() }]));

if (process.argv[2] !== 'browser') {
  const { test } = require('node:test');
  test('every old place opens, keeps what was finished, and hides no lesson', () => {
    for (const ch of Object.keys(Old.WAS)) Old.WAS[ch].forEach((sid, i) => {
      for (const extra of [{}, { resting: true }, { expert: true, expertAt: '2026-12-01' }]) {
        const all = chapters(), L = all[ch].STAGES, d = { v: 4, sid, level: i + 1, seen: Old.WAS[ch].slice(0, i + 1), mem: {}, solved: 40, ...extra };
        const now = Old.bring(d, ch, L, R.YEARS), mine = Old.order(L, now.metBefore, R.YEARS), n = R.doneCount(mine, now), at = [ch, sid, JSON.stringify(extra)].join(' ');
        const had = Old.WAS[ch].slice(0, extra.expert ? i + 1 : i);
        assert.equal(mine.length, L.length, at);
        assert.deepEqual(mine.slice(0, n).map((s) => s.id).sort(), had.filter((id) => L.some((s) => s.id === id)).sort(), at + ': only what he had counts as done');
        assert(mine.every((s, k) => !k || R.YEARS.indexOf(mine[k - 1].band) <= R.YEARS.indexOf(s.band)), at + ': the years go up');
        if (n < mine.length) assert.equal(now.sid, mine[n].id, at);
        assert.equal(Old.bring(now, ch, L, R.YEARS), now, at + ': only once');
        all[ch].STAGES = mine;
        const settings = { [R.keyOf(ch)]: { data: now } }, open = R.openStages(all, settings, ch);
        const load = R.toLadder(mine, open, now, 0);
        assert(mine.slice(0, open).some((s) => s.id === load.sid), at + ': the ladder starts on an open lesson');
        assert(R.next(all, settings), at);
      }
    });
  });
  test('a new save is left alone, and so is none', () => {
    const L = chapters().outside.STAGES, d = { v: 4, sid: 'skin', level: 11, rebuilt: 1 };
    assert.equal(Old.bring(d, 'outside', L, R.YEARS), d); assert.equal(Old.bring(null, 'outside', L, R.YEARS), null); assert.equal(Old.order(L, undefined, R.YEARS), L);
  });
} else (async () => {
  const { chromium } = require('playwright');
  const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  const save = (sid, more) => (ch) => { const w = Old.WAS[ch], i = w.indexOf(sid); return { v: 4, sid, level: i + 1, step: 1, solved: 60, seen: w.slice(0, i + 1), placing: false, practice: { v: 1, parts: {}, turns: {}, clock: 3 },
    mem: Object.fromEntries(w.slice(0, i).map((id) => [id, { box: 2, due: '2026-12-01', t: 6, f: 5, recent: [1, 1, 1], days: ['2026-11-30'], passedAt: '2026-11-30' }])), ...more }; };
  // [name, the chapters' places, where Carry on goes, its first lesson]
  const CASES = [
    ['on a lesson that is gone', { outside: save('facesmall') }, 'outside', 'useit'],
    ['all of the outside done', { outside: save('wrong', { expert: true }), growing: save('stages', { resting: true }), teeth: save('kinds', { resting: true }) }, 'outside', 'useit'],
    ['in the middle of Year 3', { outside: save('wrong', { expert: true }), growing: save('stages', { resting: true }), teeth: save('kinds', { resting: true }), breathing: save('airway', { resting: true }), bones: save('armbones') }, 'outside', 'useit'],
    ['nearly at the start', { outside: save('name') }, 'outside', 'name'],
  ];
  try {
    for (const [name, places, wantCh, wantId] of CASES) {
      const page = await browser.newPage({ viewport: { width: 1366, height: 650 } }), errors = [];
      page.on('pageerror', (e) => errors.push(e.stack));
      const settings = Object.fromEntries(Object.keys(places).map((ch) => ['progress:science/human-body/' + ch + '.html', { by: 'stars.js', savedAt: '2026-12-20T10:00:00Z', data: places[ch](ch) }]));
      await page.goto(url);
      await page.evaluate((s) => { for (const k of Object.keys(s)) Kit.setting(k, s[k]); }, settings);
      await page.goto(url);
      assert.match(await page.locator('#carryOn').getAttribute('href'), new RegExp('ch=' + wantCh + '$'), name);
      for (const ch of Object.keys(places)) {
        await page.goto(url + '?ch=' + ch);
        const got = await page.evaluate(() => ({ sid: myBodyGame.STG[myBodyGame.ladder.stage].id, plan: myBodyGame.ladder.next(), start: document.getElementById('startCard').classList.contains('show') }));
        if (ch === wantCh) { assert.equal(got.sid, wantId, name); assert.equal(got.plan.card, 'new', name + ': the scene plays first'); }
        assert(got.start, name);
      }
      assert.deepEqual(errors, [], name);
      console.log('ok', name);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
