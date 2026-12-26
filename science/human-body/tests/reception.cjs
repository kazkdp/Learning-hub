// Reception, lessons 2 to 6: every question (another day's too), answered wrong once and then right, with real clicks on what can be
// seen. The wrong choice is really offered and gets its clue, the right one is accepted, and nothing covers a part.
// node reception.cjs (each lesson at one size), or SIZE=1366x650 node reception.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const known = require('./known.js');
const LESSONS = [['outside', 'face', '1024x768'], ['outside', 'name', '768x1024'], ['outside', 'useit', '1024x768'],
  ['care', 'cleanhands', '768x1024'], ['care', 'foodwater', '1366x650']];

async function run(browser, [ch, id, size]) {
  const [width, height] = (process.env.SIZE || size).split('x').map(Number);
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.stack));
  page.setDefaultTimeout(8000);
  await known.open(page);
  await page.goto(url + '?ch=' + ch); await known(page);
  // each question on its own: [step (or the number of steps, for another day), place in the mix, place in its list]
  const list = await page.evaluate(([ch, id]) => {
    const st = myBodyGame.STAGES.find((s) => s.id === id), bank = BodyChapters[ch].BANKS;
    return [...st.steps.map((s) => s.mix), st.another || []].flatMap((mix, k) => mix.flatMap((m, j) =>
      (m.goes || (m.bank ? bank[m.bank] : [0])).map((_, i) => [k, j, i])));
  }, [ch, id]);
  // every part a question offers can be tapped on every picture it is asked on
  assert.deepEqual(await page.evaluate((id) => {
    const st = myBodyGame.STAGES.find((s) => s.id === id);
    return [...st.steps.flatMap((s) => s.mix), ...(st.another || [])].filter((m) => m.k === 'tap').flatMap((m) => m.goes.flatMap((g) =>
      (g.view ? [g.view] : m.views).flatMap((v) => [g.id, ...g.with].filter((q) => !BodyArt.hits(v)[q]).map((q) => [v, g.ask, q]))));
  }, id), []);
  const tapPart = async (part) => {
    const at = await page.evaluate((part) => {
      const v = myBodyGame.current.view, m = document.querySelector('#figure svg').getScreenCTM(), s = BodyArt.hits(v)[part][0];
      const c = BodyArt.anchor(v, part) || s.c || [0, 1].map((d) => s.p.reduce((a, q) => a + q[d], 0) / s.p.length);
      return [c[0] * m.a + m.e, c[1] * m.d + m.f];
    }, part);
    assert(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('#figure'), at), id + ': ' + part + ' is covered');
    await page.mouse.click(...at);
  };
  const card = (c) => page.click('#cards [data-id="' + c + '"], #figure [data-id="' + c + '"]');
  const now = () => page.evaluate(() => ({ tip: document.getElementById('tip').textContent.trim(), solved: myBodyGame.S.solved, misses: myBodyGame.S.misses }));
  for (const at of list) {
    const it = await page.evaluate(([ch, id, [k, j, i]]) => {
      const g = myBodyGame, n = g.STAGES.findIndex((s) => s.id === id) + 1, st = g.STG[n], bank = BodyChapters[ch].BANKS, plan = { stage: n, step: Math.min(k, st.steps.length - 1) };
      const m = { ...(k < st.steps.length ? st.steps[k].mix : st.another)[j] };
      const go = m.goes?.[i];
      if (go && m.n !== 0) m.goes = [go];   // (n: 0 is chosen from all of them, so the others stay)
      if (m.bank) { bank.one = [bank[m.bank][i]]; m.bank = 'one'; }
      clearTimeout(g.S.nextTimer); g.S.started = true; g.S.lastTarget = ''; g.S.plan = plan; g.coach.hideAllCards();
      let x;
      for (let n = 0; n < 80; n++) { x = g.makeItem(plan, false, m); if (!go || x.ask === go.ask) break; }
      g.show(x, false);
      return { kind: x.kind, target: x.kind === 'choose' ? x.q.a : x.target, choices: x.kind === 'tap' ? x.choices : x.options || x.choices, seq: x.seq, text: document.getElementById('promptText').textContent };
    }, [ch, id, at]);
    const name = id + ' ' + at + ' ' + it.text;
    assert(it.text, name);
    await page.waitForTimeout(800);
    const act = it.kind === 'tap' ? tapPart : card;
    await act(it.kind === 'order' ? it.seq[2] : it.choices.find((c) => c !== it.target));
    await page.waitForTimeout(300);
    let s = await now();
    assert(!s.solved && s.tip, name + ': a wrong choice gets its clue');
    await page.waitForTimeout(900);   // faster than a child would be is held back as rushing
    for (const c of it.kind === 'order' ? it.seq : [it.target]) { await act(c); await page.waitForTimeout(450); }
    await page.waitForTimeout(300);
    s = await now();
    assert(s.solved, name + ': the right answer is accepted');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), name + ': too wide');
  }
  assert.deepEqual(errors, []);
  console.log(width, id, list.length, 'questions, wrong and then right');
  await page.close();
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try { await Promise.all(LESSONS.map((l) => run(browser, l))); } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
