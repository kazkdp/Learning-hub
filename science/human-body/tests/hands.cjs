// What his hand can do (hands.js), with a real mouse, a tap and the keyboard, at a laptop's and a tablet's size: pull, slide, twist and
// brush, that what he moves stays where he leaves it, and "I did it". Then lesson 1's questions and its goes for another day.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const known = require('./known.js');
const errors = [];
async function run(browser, width, height, calm) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: calm ? 'reduce' : 'no-preference' });
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => errors.push(e.stack));
  await page.goto(url + '?ch=outside'); await known(page);
  await page.evaluate(() => { window.sounds = []; BodySounds.play = (n) => sounds.push(n); });
  const until = (fn, arg) => page.waitForFunction(fn, arg, { polling: 50 });
  // plays one scene; gives back when the handle is there
  const scene = async (beats) => {
    await page.evaluate((b) => { window.done = null; window.lines = []; document.getElementById('startCard').classList.remove('show'); Theatre.play({ beats: b, end: 'End.' }, { clothed: true }).then((r) => { window.done = r; }); }, beats);
    await until(() => document.querySelector('.th-pull, .th-did'));
  };
  const at = () => page.evaluate(() => Theatre.turnAt);
  const over = () => until(() => window.done === true);
  const armOf = () => page.evaluate(() => BodyPerson.of(document.querySelector('.th-fig')).a.armR || 0);

  const arm = { pull: 'armUp', tag: 'lift', ask: 'Lift my arm.', then: 'My arm goes up!', rest: false };
  await scene([{ enter: 'meSoft' }, arm]);
  let t = await at();
  await page.mouse.move(...t.from); await page.mouse.down(); await page.mouse.move(...t.via[1], { steps: 5 });
  const part = await armOf(); assert(part > 15 && part < 60, 'the arm follows his hand: ' + part);
  await page.mouse.up(); await page.waitForTimeout(300);
  assert.equal(await armOf(), part, 'it stays where he leaves it');
  assert(await page.locator('.th-pull').count(), 'and it is still his turn');
  await page.mouse.move(...t.via[1]); await page.mouse.down(); await page.mouse.move(...t.to, { steps: 8 }); await page.mouse.up();
  await over();
  assert(await page.evaluate(() => lines.includes('My arm goes up!')));
  // a tap does it for him; so does Enter; the arrow keys move it bit by bit
  await scene([{ enter: 'meSoft' }, arm]); t = await at(); await page.mouse.click(...t.from); await over();
  await scene([{ enter: 'meSoft' }, arm]); await page.locator('.th-pull').focus(); await page.keyboard.press('Enter'); await over();
  await scene([{ enter: 'meSoft' }, arm]); await page.locator('.th-pull').focus();
  for (let i = 0; i < 14 && !(await page.evaluate(() => window.done)) && await page.locator('.th-pull').count(); i++) await page.keyboard.press('ArrowUp');
  await over();
  // both ways, and the stamp has its sound
  await scene([{ enter: 'meSoft' }, { pull: 'headTip', tag: 'move', ask: 'Move my head.' }]); t = await at();
  await page.mouse.move(...t.from); await page.mouse.down(); await page.mouse.move(2 * t.from[0] - t.to[0], t.to[1], { steps: 6 }); await page.mouse.up(); await over();
  await scene([{ enter: 'meSoft' }, { pull: 'footOut', tag: 'stamp', ask: 'Pull my foot, then let go.' }]); t = await at();
  await page.mouse.move(...t.from); await page.mouse.down(); await page.mouse.move(...t.to, { steps: 6 }); await page.mouse.up(); await over();
  assert(await page.evaluate(() => sounds.includes('stamp')));

  // things on the page
  const drag = async () => { t = await at(); await page.mouse.move(...t.from); await page.mouse.down(); for (const p of t.via || []) await page.mouse.move(...p, { steps: 6 }); await page.mouse.move(...t.to, { steps: 6 }); await page.mouse.up(); };
  await page.evaluate(() => { Theatre.drives.test = (v) => { window.driven = v; }; });
  await scene([{ prop: 'drum', at: [0.3, 0.6] }, { slide: 'drum', to: [0.7, 0.6], tag: 'slide', ask: 'Slide it.', drives: 'test' }]); await drag(); await over();
  assert(await page.evaluate(() => window.driven >= 0.6));
  await scene([{ prop: 'bell', at: [0.4, 0.6] }, { twist: 'bell', to: 200, tag: 'turn', ask: 'Turn it.', drives: 'test' }]); await drag(); await over();
  assert(await page.evaluate(() => window.driven >= 0.6));
  await scene([{ prop: 'apple', at: [0.4, 0.55] }, { prop: 'blood-drop', at: [0.4, 0.55] }, { prop: 'feather', at: [0.7, 0.7] },
    { brush: 'feather', on: 'apple', rub: 'blood-drop', tag: 'brush', ask: 'Brush it.', drives: 'test' }]);
  await page.screenshot({ path: '/tmp/body-brush-' + width + '.png' });
  await drag(); await over();
  assert(await page.evaluate(() => window.driven >= 0.75));

  // the person bends with no cuts (soft.js), and the other lessons keep the person made of pieces
  await scene([{ enter: 'meSoft' }, arm]);
  await until(() => document.querySelector('.th-fig .person.is-soft') && document.querySelector('.th-fig canvas.soft-person'));
  await page.locator('.th-pull').focus(); await page.keyboard.press('Enter'); await over();
  await scene([{ enter: 'me' }, arm]); assert.equal(await page.locator('.th-fig canvas').count(), 0);
  await page.locator('.th-pull').focus(); await page.keyboard.press('Enter'); await over();

  // his own body: no timer
  await scene([{ enter: 'meSoft' }, { move: 'Now you. Put your arms up.', does: 'lift' }]);
  await page.waitForTimeout(2500); assert.equal(await page.evaluate(() => window.done), null);
  await page.click('.th-did'); await over();

  // lesson 1: every question, wrong and then right; the wrong choices really are offered
  const ask = (step, id, day) => page.evaluate(([step, id, day]) => {
    const g = myBodyGame, st = g.STAGES[0], m = (day ? st.another : st.steps[step].mix)[0], one = m.goes.filter((x) => x.id === id);
    clearTimeout(g.S.nextTimer); g.S.started = true; g.S.plan = { stage: 1, step, review: day };
    g.show(g.makeItem({ stage: 1, step, review: day }, false, { ...m, goes: one }), false);
    return { with: one[0].with, clue: one[0].clue, then: one[0].then, choices: g.current.choices, view: g.current.view };
  }, [step, id, day]);
  const tap = async (id) => page.mouse.click(...await page.evaluate((id) => { const v = myBodyGame.current.view, h = BodyArt.hits(v)[id][0], c = h.c || [0, 1].map((i) => h.p.reduce((a, q) => a + q[i], 0) / h.p.length), m = document.querySelector('#figure svg').getScreenCTM(); return [c[0] * m.a + m.e, c[1] * m.d + m.f]; }, id));
  const day = width < 1200;   // the laptop does the steps, the tablet does another day
  for (const [step, id] of [[0, 'arm'], [0, 'head'], [0, 'foot'], [1, 'tummy'], [1, 'hand'], [1, 'leg']]) {
    const q = await ask(step, id, day);
    assert.equal(q.view, day ? 'kidSoft' : 'meSoft'); assert.deepEqual([...q.choices].sort(), [id, ...q.with].sort());
    await page.waitForTimeout(750); await tap(q.with[0]); await page.waitForTimeout(500);
    assert.equal(await page.textContent('#tip'), q.clue);
    await page.waitForTimeout(900); await tap(id); await page.waitForTimeout(450);
    assert.equal(await page.evaluate(() => myBodyGame.S.solved), true, id); assert.equal(await page.textContent('#tip'), q.then);
    assert(await page.evaluate(() => Object.values(BodyPerson.of(document.getElementById('figure')).a).some((v) => v)), id + ' moves');
  }
  // a review, a warm-up and the daily round ask about the child; ordinary questions never do
  assert.deepEqual(await page.evaluate(() => { const g = myBodyGame; g.ladder.moveTo(2); return [{ review: true }, { warm: true }, {}].map((p) => g.makeItem({ stage: 1, step: 0, ...p }).view); }), ['kidSoft', 'kidSoft', 'meSoft']);
  console.log(width, 'pull, slide, twist, brush, I did it, and lesson 1' + (day ? ' on another day' : ''));
  await page.close();
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try {
    await Promise.all([run(browser, 1366, 650, false), run(browser, 1024, 768, true), run(browser, 768, 1024, false)]);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
