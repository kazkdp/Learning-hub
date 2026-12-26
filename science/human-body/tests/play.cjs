// Run against a locally served Hub. Only ephemeral browser contexts with synthetic
// progress are used. The clock advances while the pointer is down and between drops.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const known = require('./known.js');
const errors = [];
async function run(browser, width, height, touch) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: touch ? 'reduce' : 'no-preference', hasTouch: touch });
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => { errors.push(e.stack); console.error(e.stack); });
  await page.clock.install({ time: new Date('2026-10-02T10:00:00Z') });
  await page.clock.pauseAt(new Date('2026-10-02T10:00:03Z'));
  await known.open(page);
  const wait = ms => page.clock.runFor(ms);
  const evaluate = fn => page.evaluate(fn);
  const point = async selector => {
    const b = await page.locator(selector).first().boundingBox();
    assert(b && b.width && b.height, selector);
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const card = id => '#cards button[data-id="' + id + '"]';
  const dot = id => '.dot[data-part="' + id + '"] .dot-mark';
  const click = async selector => {
    const pos = await point(selector);
    if (touch) await page.touchscreen.tap(...pos); else await page.mouse.click(...pos);
  };
  const drag = async (id, to, hold = 0) => {
    // A dropped card glides back to the tray on normal-motion screens.
    // CSS transitions use real compositor time even with the lesson clock paused.
    await page.locator(card(id)).evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)));
    await page.mouse.move(...await point(card(id))); await page.mouse.down();
    await page.mouse.move(...to, { steps: 5 });
    if (hold) await wait(hold);
    await page.mouse.up();
  };
  const state = () => evaluate(() => {
    const g = myBodyGame, { S, ladder, current } = g;
    return { stage: ladder.stage, step: ladder.step, top: ladder.state.topCount, solved: S.solved, support: S.support, misses: S.misses,
      placed: Object.keys(current.placed || {}), labels: current.labels?.map(x => x.id), kind: current.kind, said: window.lines, plan: S.plan };
  });
  // Next, on the green strip (which slides in on the compositor's own time)
  const goOn = async () => {
    await page.locator('#strip').evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)));
    await click('#stripBtn'); await wait(900);
  };
  const start = async (stage, step) => {
    await page.goto(url + '?ch=outside');
    await known(page);
    await page.evaluate(([stage, step]) => {
      const g = myBodyGame, l = g.ladder;
      g.STAGES.forEach(st => { st.taught = false; });   // no tries at a harder one here (practice.cjs has those)
      l.moveTo(stage); l.shown({ card: 'new', stage });
      for (let i = 0; i < step; i++) l.harder();
      g.S.started = true;
      g.coach.hideAllCards(); g.next();
    }, [stage, step]);
    await wait(950);
  };
  const answer = async id => {
    if (touch) { await click(card(id)); await click(dot(id)); }
    else await drag(id, await point(dot(id)));
  };
  try {
    await start(8, 2);
    await page.screenshot({ path: '/tmp/body-' + width + '.png' });
    let a = await state();
    const ids = a.labels;
    assert.equal(ids.length, 5);
    assert.equal(a.said.length, 1);
    if (touch) {
      const client = await page.context().newCDPSession(page);
      const contact = (type, pos) => client.send('Input.dispatchTouchEvent', { type, touchPoints: pos ? [{ x: pos[0], y: pos[1] }] : [] });
      await contact('touchStart', await point(card(ids[0])));
      await contact('touchMove', await point(dot(ids[1])));
      await wait(7000);
      await contact('touchCancel');
      const cancelled = await state();
      assert.equal(cancelled.misses, 0); assert.equal(cancelled.placed.length, 0);
      assert.equal(cancelled.said.length, 1);
      await client.detach();
      console.log(width, 'cancelled touch over a different dot ignored');
    }
    await drag(ids[0], [5, 5]); await drag(ids[0], [5, 5]);
    assert.equal((await state()).misses, 0);
    assert.match(await page.locator('#tip').textContent(), /Tap/);
    const before = (await state()).said.length;
    await drag(ids[0], await point(dot(ids[0])), 24000);
    a = await state();
    assert.equal(a.said.length, before);
    assert.equal(a.placed.length, 1);
    for (const id of ids.slice(1)) { await wait(3000); await answer(id); }
    a = await state();
    assert.equal(a.misses, 0); assert(a.solved); assert.equal(a.support, 'none'); assert.equal(a.top, 1);
    await goOn();
    a = await state();
    assert.equal(a.labels.length, 6); assert.equal(new Set([...ids, ...a.labels]).size, 11);
    assert.equal(a.said.filter(t => t === 'Put the names on the picture.').length, 1);
    for (const id of a.labels) { await wait(2000); await answer(id); }
    assert.equal((await state()).top, 2);
    await goOn();
    a = await state(); assert.equal(a.labels.length, 2);
    for (const id of a.labels) { await wait(1600); await answer(id); }
    assert.equal((await state()).top, 3);
    console.log(width, 'slow boards counted, partial progress, two complementary sets and short check');
    await page.reload();
    await known(page);
    await click('#startBtn'); await wait(1000);
    a = await state();
    assert.equal(a.step, 2); assert.equal(a.top, 3); assert(a.plan.warm);
    for (const id of a.labels) { await wait(1500); await answer(id); }
    await goOn();
    a = await state(); assert.equal(a.top, 3); assert.equal(a.kind, 'name');
    await click(card(await evaluate(() => myBodyGame.current.target)));
    assert.equal((await state()).top, 4);
    console.log(width, 'saved top-step resume after warm-up');
    await start(8, 1);
    a = await state();
    const [bad, other] = a.labels;
    for (let m = 1; m <= 4; m++) {
      await drag(bad, await point(dot(other))); await wait(1100);
      assert.equal((await state()).misses, m);
    }
    // The helping paper hand is a CSS animation: it moves in real time, even with the lesson clock paused.
    for (let i = 0; i < 30 && !(await state()).placed.includes(bad); i++) { await page.waitForTimeout(150); await wait(150); }
    assert((await state()).placed.includes(bad));
    for (const id of a.labels.slice(1)) { await answer(id); await wait(1200); }
    const result = await evaluate(() => Stars.load());
    assert.equal(result.stepHist.at(-1), 0);
    assert.equal(result.practice.parts.label[bad].run, 0);
    assert(result.practice.parts.label[other].run >= 1);
    console.log(width, 'four misses, automatic placement, partial credit');
    // Prove that the Body glue itself protects the return question when
    // a review is due. Stage 3 only asks for familiar vocabulary.
    await start(2, 1);
    await page.evaluate(() => {
      const g = myBodyGame, l = g.ladder;
      l.shown({ card: 'new', stage: 1 });
      l.state.sinceReview = 4;
      l.state.chal = { to: 3, ok: 0, demo: true };
      g.next();
    });
    await wait(1000);
    assert((await state()).plan.peek);
    await click(card(await evaluate(() => myBodyGame.current.choices.find(x => x !== myBodyGame.current.target))));
    await wait(1100);
    await click(card(await evaluate(() => myBodyGame.current.target)));
    await goOn();
    a = await state();
    assert(a.plan.returning); assert.equal(a.plan.stage, 2); assert.equal(a.step, 1);
    assert.equal(await evaluate(() => myBodyGame.ladder.state.sinceReview), 4);
    console.log(width, 'missed preview returns before due review');

    await start(3, 1);
    await page.evaluate(() => { window.talking = true; Kit.isSpeaking = () => window.talking; });
    await wait(7000);
    assert.equal((await state()).said.length, 1);
    await page.evaluate(() => { window.talking = false; });
    await wait(4500);
    assert.equal((await state()).said.length, 1);
    await wait(1000);
    assert((await state()).said.length > 1);
    console.log(width, 'five quiet seconds after a long spoken question');
    await start(3, 1);
    await wait(3000);
    assert.equal((await state()).said.length, 1);
    await page.mouse.move(120, 250);
    await wait(4200); assert.equal((await state()).said.length, 1);
    await wait(1000); a = await state();
    const words = await page.locator('#cards button').allTextContents();
    assert.equal(a.said.length, 1 + words.length);   // the names on the cards, one line each
    assert.equal(a.support, 'none');
    await click('#hearQuestion'); assert.equal((await state()).said.length, 2 + words.length);
    await click(card(await evaluate(() => myBodyGame.current.target)));
    assert.equal((await state()).solved, true);
    await goOn();
    await evaluate(() => { window.lines = []; Kit.setting('voice', false); });
    await wait(12000);
    assert.equal((await state()).said.length, 0);
    console.log(width, 'movement, delayed reading, replay, voice-off');
  } catch (err) {
    await page.screenshot({ path: '/tmp/body-fail-' + width + '.png' });
    console.error(await state().catch(() => null));
    throw err;
  } finally { await page.close(); }
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try {
    await run(browser, 1366, 650, false);
    await run(browser, 768, 1024, true);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
