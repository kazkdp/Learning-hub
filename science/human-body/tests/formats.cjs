// Complete a representative puzzle in each format using visible controls.
// Stage access is widened in the isolated browser only, as in render.cjs.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const known = require('./known.js');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  const errors = [], played = new Set();
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1366, height: 650 } });
    page.setDefaultTimeout(2500);
    await page.clock.install({ time: new Date('2026-10-02T11:00:00Z') });
    await page.clock.pauseAt(new Date('2026-10-02T11:00:03Z'));
    page.on('pageerror', e => errors.push(e.stack));
    await page.route('**/game.js?*', async route => {
      const r = await route.fetch();
      await route.fulfill({ response: r, body: 'BodyRoute.openStages = (all, s, ch) => all[ch].STAGES.length;\n' + await r.text() });
    });
    const tick = ms => page.clock.runFor(ms);
    const point = async selector => {
      const b = await page.locator(selector).first().boundingBox();
      assert(b && b.width && b.height, selector);
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    const click = async sel => page.mouse.click(...await point(sel));
    const card = id => '#cards [data-id="' + id + '"], #figure .look-row [data-id="' + id + '"]';   // picture answers stand in the picture's place
    await page.goto(url);
    for (const ch of await page.evaluate(() => Object.keys(BodyChapters))) {
      await page.goto(url + '?ch=' + ch);
      await known(page);
      const cases = await page.evaluate(() => {
        myBodyGame.coach.hideAllCards();
        return myBodyGame.STAGES.flatMap((st, i) => st.steps.flatMap((sp, step) =>
          sp.mix.map((m, index) => ({ stage: i + 1, step, index, kind: m.k })))).reverse();
      });
      let visited = false;
      for (const test of cases) {
        if (played.has(test.kind) && visited) continue;
        try {
          await page.evaluate(({ stage, step, index }) => {
            const g = myBodyGame;
            clearTimeout(g.S.nextTimer);
            g.ladder.moveTo(stage); g.ladder.shown({ card: 'new', stage });
            for (let j = 0; j < step; j++) g.ladder.harder();
            const block = g.STG[stage].steps[step], mix = block.mix;
            block.mix = [mix[index]];
            g.S.plan = { stage, step };
            const it = g.makeItem(g.S.plan);
            block.mix = mix;
            g.show(it, false);
          }, test);
          await tick(1000);
          for (let n = 0; n < 12; n++) {
            const q = await page.evaluate(() => {
              const { current: it, S } = myBodyGame;
              if (S.solved) return { solved: true, errors: S.misses };
              const svg = document.querySelector('#figure svg.body-svg');
              const screen = ([x,y]) => {
                const p = new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
                return [p.x, p.y];
              };
              if (it.kind === 'mixed') {
                const p = it.pieces.find(x => !x.done);
                return { drag: screen(p.xy), to: screen(p.home) };
              }
              if (it.kind === 'mend') {   // (any open place of its kind takes it)
                const M = it.M, p = it.pieces.find(x => !x.done), id = Object.keys(M.SLOTS).find(s => !M.isOn(s) && M.SLOTS[s].kind === M.SLOTS[p.id].kind), a = M.middle(p.id);
                return { drag: screen([a[0] + p.L.xy[0], a[1] + p.L.xy[1]]), to: screen(M.middle(id)) };
              }
              if (it.kind === 'years') return { drag: screen([it.Q.knobX(), it.Q.knobY]), to: screen([it.Q.xAt(8), it.Q.knobY]), pull: true };
              if (['tap','side','jobTap','feed','brain','follow'].includes(it.kind)) {
                const A = BodyArt;
                const hit = A.hits(it.view)[it.target].find(h => {
                  const x = h.c?.[0] ?? h.p[0][0];
                  return !it.side || A.sideOf(it.view, x) === it.side;
                });
                const pos = hit.c || [0,1].map(j => hit.p.reduce((s,a) => s + a[j], 0) / hit.p.length);
                return { pos: screen(pos) };
              }
              if (it.kind === 'sort') {
                const id = it.pieces.find(id => !document.querySelector('#cards [data-id="'+id+'"]').disabled);
                return { card: id, dest: '.mat[data-zone="'+it.home[id]+'"]' };
              }
              if (it.kind === 'plate') return { card: it.foods.find(id => !it.on.includes(id) && !it.on.some(f => BodyPlate.JOB[f] === BodyPlate.JOB[id])) };
              if (it.kind === 'gap') return { card: it.answers[it.filled], dest: '.gap-hole[data-hole="'+it.filled+'"]' };
              if (it.kind === 'slide') return { dest: '[data-stop="'+it.target+'"]' };
              if (it.kind === 'wrong') return { dest: '.tag[data-part="'+it.wrongAt+'"] .tag-box' };
              if (it.kind === 'order') return { card: it.seq[it.done] };
              if (it.placed) {
                const id = it.labels.find(l => !it.placed[l.id]).id;
                return { card: id, dest: '.dot[data-part="'+id+'"] .dot-mark' };
              }
              return { card: it.gap || it.target || it.q.a };
            });
            if (q.solved) { assert.equal(q.errors, 0); break; }
            assert(n < 11, 'Unsolved ' + JSON.stringify(q));
            if (q.drag) {
              if (n === 0 && !q.pull) { await page.mouse.click(...q.drag); await page.mouse.click(...q.to); }
              else {
                await page.mouse.move(...q.drag); await page.mouse.down();
                await page.mouse.move(...q.to, { steps: 5 }); await page.mouse.up();
              }
            }
            if (q.pos) await page.mouse.click(...q.pos);
            if (q.card) await click(card(q.card));
            if (q.dest) await click(q.dest);
            await tick(1250);
          }
          console.log('ok', ch, test.kind);
          visited = true;
          played.add(test.kind);
        } catch (e) {
          errors.push([ch, test, e.message]);
          await page.screenshot({ path: '/tmp/body-format-' + ch + '-' + test.kind + '.png' });
          visited = true;
          played.add(test.kind);
        }
      }
    }
    console.log(played.size, 'formats');
    assert.deepEqual(errors, []);
    assert.equal(played.size, 24);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
