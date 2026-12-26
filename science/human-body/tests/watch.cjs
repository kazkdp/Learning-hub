// The new Watch me, in real time: Ollie shows a new way once, the child's first go is the same example (no star, no
// record), then the real puzzle; Ollie can be asked again; near misses are not mistakes; help after three clear misses.
// node watch.cjs (all sizes together), or SIZE=1366x650 node watch.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const known = require('./known.js');
const sizes = process.env.SIZE ? [process.env.SIZE] : ['1366x650', '1180x820', '820x1180'];

async function run(browser, size) {
  const [width, height] = size.split('x').map(Number);
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1300 });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.stack));
  await known.open(page);
  const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 45000, polling: 60 });
  // begin: a stage and step of a chapter, with only these ways of answering met
  const begin = async (ch, stage, step, ways) => {
    await page.goto(url + '?ch=' + ch);
    await page.evaluate(([stage, step, ways]) => {
      localStorage.clear();
      window.lines = [];
      Kit.isSpeaking = () => false;
      Kit.speak = (line, o) => { lines.push(String(line)); o?.onend?.(); };
      Kit.speakThen = (line) => { lines.push(String(line)); return new Promise((go) => setTimeout(go, 60)); };
      const g = myBodyGame, l = g.ladder;
      Kit.setting(BodyRoute.SETTING, { ways });
      g.STAGES.forEach((st) => { st.taught = false; });
      const n = g.STAGES.findIndex((s) => s.id === stage) + 1;
      l.moveTo(n); l.shown({ card: 'new', stage: n });
      for (let i = 0; i < step; i++) l.harder();
      g.S.started = true; g.coach.hideAllCards(); g.next();
    }, [stage, step, ways]);
  };
  const press = async (sel) => { const b = await page.locator(sel).first().boundingBox(); assert(b, sel); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const now = () => page.evaluate(() => {
    const { S, current: it, ladder } = myBodyGame;
    return { copy: S.copy, support: S.support, solved: S.solved, misses: S.misses, stars: Stars.total?.() ?? 0, played: ladder.state.solved, tried: ladder.state.stageTried,
      labels: it.labels?.map((l) => l.id), target: it.target, lines: lines.slice(), over: document.documentElement.scrollWidth - innerWidth };
  });
  const ready = () => until(() => !document.querySelector('.turn') && myBodyGame.current && !myBodyGame.S.solved && !myBodyGame.S.demo && !myBodyGame.S.paused);
  const takeHand = async () => {
    await page.locator('.turn.is-offer .turn-pad').waitFor();
    await page.waitForTimeout(250);
    await page.click('.turn-pad'); await ready();
  };
  const placeAll = async () => {
    for (const id of (await now()).labels) {   // at a child's pace: faster than this is held back as rushing
      await page.waitForTimeout(900); await press('#cards [data-id="' + id + '"]');
      await page.waitForTimeout(300); await press('.dot[data-part="' + id + '"] .dot-mark');
    }
    await page.waitForTimeout(400);
    const left = await page.evaluate(() => myBodyGame.S.solved ? [] : myBodyGame.current.labels.filter((l) => !myBodyGame.current.placed[l.id]).map((l) => l.id));
    assert.deepEqual(left, [], 'every name went on its dot');
    await until(() => myBodyGame.S.solved);
  };
  try {
    await begin('outside', 'label', 1, ['tap', 'card']);
    await page.locator('.turn').waitFor();
    // While Ollie has the hand a tap answers nothing.
    await page.mouse.click(width * 0.3, height * 0.5);
    await takeHand();
    let a = await now();
    assert(a.copy); assert(a.lines.includes('I drag each name to its place.')); assert(a.lines.includes('All done.'));
    assert(a.labels.length <= 3); assert.equal(a.misses, 0);
    const before = [a.stars, a.played, a.tried];
    await placeAll();
    a = await now();
    assert.deepEqual([a.stars, a.played, a.tried], before, 'the copy gives no star and no record');
    await until(() => !myBodyGame.S.copy && !myBodyGame.S.solved);
    await ready();
    const real = await now();
    assert.equal(real.copy, false);
    assert(await page.evaluate(() => BodyRoute && Kit.setting(BodyRoute.SETTING).ways.includes('label')));
    console.log(size, 'shown once, copied without a star, then the real puzzle');

    await page.locator('.turn-again').waitFor();
    await press('.turn-again');
    await takeHand();
    a = await now(); assert(a.copy);
    await placeAll();
    await until(() => !myBodyGame.S.copy && !myBodyGame.S.solved); await ready();
    a = await now();
    assert.deepEqual(a.labels.slice().sort(), real.labels.slice().sort(), 'the same puzzle comes back');
    assert.equal(a.support, 'prompted');
    assert(a.over <= 2, 'page is wider than the screen');
    console.log(size, 'Ollie shows it again and the same puzzle comes back');

    await begin('outside', 'big', 0, ['tap', 'card']);
    await ready(); await page.waitForTimeout(500);
    assert.equal(await page.locator('.turn').count(), 0);
    // A point on another part, but only a few pixels from the right one; and one well inside another part.
    const at = await page.evaluate(() => {
      const it = myBodyGame.current, svg = document.querySelector('#figure svg.body-svg'), m = svg.getScreenCTM(), A = BodyArt, r = svg.getBoundingClientRect();
      const part = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(m.inverse()); return A.partAt(it.view, p.x, p.y, it.choices); };
      const top = (x, y) => document.elementFromPoint(x, y)?.closest('#figure');
      let edge, far;
      for (let y = Math.max(0, r.top); y < Math.min(innerHeight, r.bottom); y += 3) for (let x = Math.max(0, r.left); x < Math.min(innerWidth, r.right); x += 3) {
        if (!top(x, y)) continue;
        const id = part(x, y), ring = (d) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => part(x + d * Math.cos(k * Math.PI / 4), y + d * Math.sin(k * Math.PI / 4)));
        if (id === it.target) continue;
        if (!edge && ring(9).includes(it.target)) edge = [x, y];
        if (!far && id && ring(12).every((q) => q === id) && !ring(40).includes(it.target)) far = [x, y];
      }
      return { edge, far };
    });
    if (at.edge) { await page.mouse.click(...at.edge); await page.waitForTimeout(200); assert.equal((await now()).misses, 0, 'a near miss is not a mistake'); }
    assert(at.far, 'a clear wrong part to tap');
    if (!(await now()).solved) {
      for (let m = 1; m <= 6 && !(await now()).solved; m++) { await page.mouse.click(...at.far); await page.waitForTimeout(1500); }
      await until(() => myBodyGame.S.solved);
      a = await now();
      assert.equal(a.support, 'assisted'); assert(a.misses >= 3);
    }
    console.log(size, 'near miss forgiven' + (at.edge ? '' : ' (no shared edge here)') + ', help after three clear misses');
    assert.deepEqual(errors, []);
  } catch (e) {
    await page.screenshot({ path: '/tmp/body-watch-' + size + '.png' });
    console.error(size, await now().catch(() => null));
    throw e;
  } finally { await page.close(); }
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try { await Promise.all(sizes.map((s) => run(browser, s))); } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
