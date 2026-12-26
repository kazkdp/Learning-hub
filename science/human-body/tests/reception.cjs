// The rebuilt lessons from lesson 2 (Reception to Year 3 so far): every question (another day's too), answered wrong once and then right, with real clicks on what can be
// seen. The wrong choice is really offered and gets its clue, the right one is accepted, and nothing covers a part.
// node reception.cjs (each lesson at one size), SIZE=1366x650 node reception.cjs, or node reception.cjs feet mouth (only these; SHOTS=/tmp/x- keeps pictures)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const known = require('./known.js');
const LESSONS = [['outside', 'face', '1024x768'], ['outside', 'name', '768x1024'], ['outside', 'useit', '1024x768'],
  ['care', 'cleanhands', '768x1024'], ['care', 'foodwater', '1366x650'],
  ['outside', 'more', '768x1024'], ['outside', 'handsfeet', '1366x650'], ['outside', 'feet', '1024x768'], ['teeth', 'mouth', '768x1024'], ['outside', 'label', '1366x650'],
  ['outside', 'senses', '1024x768'], ['outside', 'smelltaste', '768x1024'], ['outside', 'skin', '1366x650'], ['outside', 'scenes', '1024x768'],
  ['outside', 'back', '1366x650'], ['outside', 'missing', '768x1024'], ['growing', 'grow', '1366x650'], ['growing', 'order', '1024x768'], ['breathing', 'air', '768x1024'],
  ['care', 'needs', '1366x650'], ['care', 'foodjobs', '1024x768'], ['care', 'moving', '768x1024'], ['care', 'germs', '1366x650'], ['care', 'sleep', '1024x768'],
  ['bones', 'jobs', '1366x650'], ['bones', 'feel', '768x1024'], ['bones', 'build', '1024x768'], ['bones', 'joints', '1366x650'], ['muscles', 'label', '768x1024'],
  ['senses', 'myeye', '1366x650'], ['senses', 'light', '768x1024'], ['care', 'suncare', '1024x768'], ['care', 'plate', '1366x650'],
  ['food', 'place', '768x1024'], ['food', 'jobs', '1366x650'], ['teeth', 'jobs', '1024x768'], ['teeth', 'food', '768x1024'], ['teeth', 'brush', '1366x650'],
  ['growing', 'stages', '768x1024'], ['growing', 'fast', '1366x650'], ['growing', 'changes', '1024x768'], ['heart', 'carries', '1366x650'], ['breathing', 'airway', '768x1024'],
  ['heart', 'platetotoe', '1024x768'], ['care', 'weeks', '1366x650'], ['care', 'habits', '768x1024'], ['care', 'medicines', '1366x650']]
  .filter(([, id]) => process.argv.length < 3 || process.argv.includes(id));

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
      (m.goes || (m.k === 'sort' ? [0] : m.bank ? bank[m.bank] : [0])).map((_, i) => [k, j, i])));
  }, [ch, id]);
  // every part a question offers can be tapped on every picture it is asked on
  assert.deepEqual(await page.evaluate((id) => {
    const st = myBodyGame.STAGES.find((s) => s.id === id);
    return [...st.steps.flatMap((s) => s.mix), ...(st.another || [])].filter((m) => m.k === 'tap' && m.goes).flatMap((m) => m.goes.flatMap((g) =>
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
      if (m.bank && m.k !== 'sort') { bank.one = [bank[m.bank][i]]; m.bank = 'one'; }
      clearTimeout(g.S.nextTimer); g.S.started = true; g.S.lastTarget = ''; g.S.plan = plan; g.coach.hideAllCards();
      let x;
      for (let n = 0; n < 80; n++) { x = g.makeItem(plan, false, m); if (!go || x.ask === go.ask) break; }
      g.show(x, false);
      return { kind: x.kind, sort: x.kind === 'sort' && { home: x.home, pieces: x.pieces, mats: x.groups.map((g) => g.id) }, dance: !!x.spec.dance, labels: ['label', 'place'].includes(x.kind) && x.labels.map((l) => l.id), target: x.kind === 'choose' ? x.q.a : x.target, choices: x.kind === 'tap' ? x.choices : x.options || x.choices, seq: x.seq, text: document.getElementById('promptText').textContent };
    }, [ch, id, at]);
    const name = id + ' ' + at + ' ' + it.text;
    assert(it.text, name);
    await page.waitForTimeout(800);
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + id + '-' + at.join('') + '.png' });
    if (['slide', 'follow'].includes(it.kind)) continue;   // (played in play.cjs and watch.cjs)
    if (it.labels) {   // the first name on the wrong dot, then every name on its own
      const put = async (name, part) => { await card(name); await page.waitForTimeout(150); await page.click('.dot[data-part="' + part + '"] .dot-mark', { force: true }); };
      await put(it.labels[0], it.labels[1]); await page.waitForTimeout(1100);
      assert.equal(await page.evaluate(() => myBodyGame.S.misses), 1, name + ': a name on the wrong part'); if (it.dance) assert((await now()).tip, name + ': its own clue');
      for (const l of it.labels) { if (!await page.locator('#cards [data-id="' + l + '"].is-picked').count()) await put(l, l); else await page.click('.dot[data-part="' + l + '"] .dot-mark', { force: true }); await page.waitForTimeout(700); }
      assert((await now()).solved, name + ': all the names are on');
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + id + '-' + at.join('') + '-right.png' });
      if (it.dance) { await page.waitForTimeout(1300); assert(await page.evaluate(() => { const a = BodyPerson.of(document.getElementById('figure')).a; return Object.values(a).some((v) => Math.abs(v) > 1); }), name + ': the skeleton dances'); }
      continue;
    }
    if (it.sort) {   // a piece on the wrong mat glides back with its clue; then every piece is dragged to its own
      const drag = async (id, z) => {
        const at = async (q) => { const b = await page.locator(q).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
        await page.mouse.move(...await at('#cards [data-id="' + id + '"]')); await page.mouse.down(); await page.mouse.move(...await at('.mat[data-zone="' + z + '"]'), { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(700);
      };
      const { home, pieces, mats } = it.sort;
      await drag(pieces[0], mats.find((z) => z !== home[pieces[0]])); const s = await now(); assert(s.misses === 1 && s.tip, name + ': a piece on the wrong mat gets its clue'); await page.waitForTimeout(600);
      for (const id of pieces) await drag(id, home[id]);
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + id + '-' + at.join('') + '-right.png' });
      assert((await now()).solved, name + ': everything is sorted'); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), name + ': too wide');
      continue;
    }
    if (it.kind === 'mend') {   // a piece on the wrong joint glides back with its clue; then every piece, dragged (the first by two taps); then all of it dances
      const spots = (from, to) => page.evaluate(([from, to]) => {
        const I = myBodyGame.current, M = I.M, m = document.querySelector('#figure svg').getScreenCTM(), p = I.pieces.find((q) => !q.done && (!from || M.SLOTS[q.id].kind === from));
        const kind = p && M.SLOTS[p.id].kind, open = Object.keys(M.SLOTS).find((id) => !M.isOn(id) && M.SLOTS[id].kind === (to || kind)), on = (q) => [q[0] * m.a + m.e, q[1] * m.d + m.f];
        if (!p) return null;
        const a = M.middle(p.id), b = to ? M.joint(open) : M.middle(open); return { from: on([a[0] + p.L.xy[0], a[1] + p.L.xy[1]]), to: on(b), n: I.pieces.filter((q) => q.done).length };
      }, [from, to]);
      const drag = async (t) => { await page.mouse.move(...t.from); await page.mouse.down(); await page.mouse.move(...t.to, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(650); };
      const first = it.text.includes('arms') || it.text.includes('together') ? ['arm', 'leg'] : ['hand', 'foot'];
      await drag(await spots(...first)); await page.waitForTimeout(300);
      let s = await now(); assert(s.misses === 1 && s.tip, name + ': a piece on the wrong joint gets its clue');
      if (it.text.includes('together')) { await drag(await spots('hand')); assert.equal((await now()).misses, 1, name + ': too early is not wrong'); }
      await page.waitForTimeout(800);
      for (let n = 0, t; (t = await spots()); n++) {
        assert.equal(t.n, n, name + ': piece ' + n + ' is on');
        if (n) await drag(t); else { await page.mouse.click(...t.from); await page.waitForTimeout(700); await page.mouse.click(...t.to); await page.waitForTimeout(650); }
      }
      assert((await now()).solved, name + ': the person is whole');
      await page.waitForTimeout(2600);
      const hand = await page.evaluate(() => { const m = document.querySelector('#figure svg').getScreenCTM(), q = myBodyGame.current.M.point('handR'); return [q[0] * m.a + m.e, q[1] * m.d + m.f, m.a]; });
      await page.mouse.move(hand[0], hand[1]); await page.mouse.down(); await page.mouse.move(hand[0] - 60 * hand[2], hand[1] - 200 * hand[2], { steps: 5 });
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + id + '-' + at.join('') + '-dance.png' });
      assert(await page.evaluate(() => myBodyGame.current.M.a.armR > 60), name + ': the person dances with his hand'); await page.mouse.up();
      continue;
    }
    if (it.kind === 'plate') {   // a second food for a full jar gets its clue; then one food for each jar
      const two = await page.evaluate(() => { const by = {}; myBodyGame.current.foods.forEach((f) => (by[BodyPlate.JOB[f]] = by[BodyPlate.JOB[f]] || []).push(f)); return Object.values(by); });
      await card(two[0][0]); await page.waitForTimeout(1900); await card(two[0][1]); await page.waitForTimeout(300);
      const s = await now(); assert(s.misses === 1 && s.tip && !s.solved, name + ': a food for a full jar gets its clue'); await page.waitForTimeout(900);
      for (const q of two.slice(1)) { await card(q[1]); await page.waitForTimeout(1900); }
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + id + '-' + at.join('') + '-right.png' });
      assert((await now()).solved, name + ': all three jars are full');
      continue;
    }
    if (it.kind === 'years') {   // too far and too soon get their own clue; then he stops at the child
      const pullTo = async (y) => {
        const t = await page.evaluate((y) => { const Q = myBodyGame.current.Q, m = document.querySelector('#figure svg').getScreenCTM(), on = (x) => [x * m.a + m.e, Q.knobY * m.d + m.f]; return [on(Q.knobX()), on(Q.xAt(y))]; }, y);
        await page.mouse.move(...t[0]); await page.mouse.down(); await page.mouse.move(...t[1], { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(400); return now();
      };
      const from = await page.evaluate(() => myBodyGame.current.start);
      let s = await pullTo(from ? 16 : 1.5); assert.equal(s.tip, from ? 'I am nearly an adult. Go back a little.' : 'I am still a baby. Pull on.'); assert(!s.solved);
      await page.waitForTimeout(900); s = await pullTo(from ? 2.6 : 19); assert.equal(s.tip, from ? 'I am still very little. Pull on.' : 'Now I am an adult. Go back a little.');
      await page.waitForTimeout(900); s = await pullTo(7); assert(s.solved, name + ': he stops at the child');
      continue;
    }
    const act = it.kind === 'tap' ? tapPart : card;
    await act(it.kind === 'order' ? it.seq[2] : it.choices.find((c) => c !== it.target));
    await page.waitForTimeout(300);
    let s = await now();
    assert(!s.solved && s.tip, name + ': a wrong choice gets its clue');
    await page.waitForTimeout(900);   // faster than a child would be is held back as rushing
    for (const c of it.kind === 'order' ? it.seq : [it.target]) { await act(c); await page.waitForTimeout(450); }
    await page.waitForTimeout(300);
    if (process.env.SHOTS) { await page.waitForTimeout(500); await page.screenshot({ path: process.env.SHOTS + id + '-' + at.join('') + '-right.png' }); }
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
  const left = [...LESSONS], some = async () => { while (left.length) await run(browser, left.shift()); };   // a few at a time: all at once is too much for a small computer
  try { await Promise.all([1, 2, 3, 4].map(some)); } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
