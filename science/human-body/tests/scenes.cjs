// Integration of the real chapter, theatre and ladder with a simulated speech engine.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const known = require('./known.js');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 650 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.stack));
    await page.clock.install({ time: new Date('2026-10-02T12:00:00Z') });
    await page.clock.pauseAt(new Date('2026-10-02T12:00:03Z'));
    await known.open(page);
    const wait = ms => page.clock.runFor(ms);
    // ONLY=sleep,weeks or ONLY=bones/jobs,food/jobs skips the outside integration checks.
    const only = process.env.ONLY?.split(',').map(id => id.trim());
    await page.goto(url + (only ? '?ch=care' : '?ch=outside'));
    await known(page);
    if (!only) await checkOutside(page, wait);
    await page.evaluate(() => { myBodyGame.S.paused = true; });
    // (PART=1/4 node scenes.cjs plays every fourth one: run the four parts side by side)
    const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
    const all = (await page.evaluate(() =>
      Object.entries(BodyScenes).flatMap(([ch, scenes]) => Object.keys(scenes).map(k => [ch, k]))));
    const matches = ([ch, key], id) => id === key || id === ch + '/' + key;
    if (only) for (const id of only) {
      const found = all.filter(pair => matches(pair, id));
      assert(found.length, 'Unknown scene ' + id);
      assert.equal(found.length, 1, 'Use chapter/id for ' + id);
    }
    const scenes = all.filter((pair, i) => only ? only.some(id => matches(pair, id)) : i % parts === part - 1);
    // Exercise each complete animation and its interactive turns in isolation.
    for (const pair of scenes) {
      await page.evaluate(([ch, key]) => {
        window.complete = null;
        Theatre.play(BodyScenes[ch][key], { clothed: ch === 'outside' || ch === 'care' }).then(result => { window.complete = result; });
      }, pair);
      let completed = false;
      for (let tries = 0; tries < 25; tries++) {
        // WebP pose decoding runs in real time even with an accelerated lesson clock.
        if (await page.evaluate(([ch, key]) => BodyScenes[ch][key].beats.some(b => b.pose), pair)) await page.waitForTimeout(80);
        await wait(12000);
        const state = await page.evaluate(() => ({
          done: window.complete, turn: document.querySelector('.th-turn') && Theatre.turnAt
        }));
        if (state.done) { completed = true; break; }
        if (!state.turn) continue;
        if (state.turn.from) {
          await page.mouse.move(...state.turn.from); await page.mouse.down();
          await wait(300);
          for (const p of state.turn.via || []) await page.mouse.move(...p, { steps: 4 });
          await page.mouse.move(...state.turn.to, { steps: 6 }); await page.mouse.up();
        } else await page.mouse.click(...state.turn.to);
      }
      if (!completed) {
        errors.push(pair);
        await page.screenshot({ path: '/tmp/body-scene-' + pair.join('-') + '.png' });
        console.log('Incomplete', pair);
      }
    }
    console.log('Checked', scenes.length, 'teaching scenes');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });

async function checkOutside(page, wait) {
    await page.evaluate(() => {
      const g = myBodyGame;
      g.coach.hideAllCards(); g.S.started = true;
      g.ladder.moveTo(8);
      for (let i = 1; i <= 8; i++) g.ladder.shown({ card:'new', stage:i });
      Object.assign(g.ladder.state, { step: 2, topCount: 4, topHist: [1,1,1,1], sinceReview: 3 });
      g.next();
    });
    await wait(1200);
    const click = async selector => {
      const r = await page.locator(selector).first().boundingBox();
      assert(r, selector); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
    };
    for (const id of await page.evaluate(() => myBodyGame.current.labels.map(l => l.id))) {
      await click('#cards [data-id="'+id+'"]'); await click('.dot[data-part="'+id+'"] .dot-mark'); await wait(1500);
    }
    // His turns in the senses scene, with a real drag each: eyes shut, eyes open, the bell, hands over ears, the bell again, his own ears.
    const turnNow = () => page.evaluate(() => document.querySelector('.th-turn') && Theatre.turnAt);
    let turns = 0;
    for (let i = 0; i < 90 && turns < 6; i++) {
      await page.waitForTimeout(80); await wait(1000);
      const turn = await turnNow(); if (!turn?.to) continue;
      turns++;
      if (turn.from) {
        await page.mouse.move(...turn.from); await page.mouse.down(); await wait(200);
        await page.mouse.move(...turn.to, { steps: 6 }); await page.mouse.up();
      } else await page.mouse.click(...turn.to);
      await wait(1500);
    }
    assert.equal(turns, 6);
    for (let i = 0; i < 20 && await page.evaluate(() => Theatre.playing); i++) await wait(1000);
    const scene = await page.evaluate(() => ({ lines, stage: myBodyGame.ladder.stage }));
    assert.equal(scene.stage, 9);
    assert(['I see with my eyes.', 'My eyes are shut. I can’t see.', 'I hear the bell.', 'It is quiet.'].every((t) => scene.lines.some((l) => l.replace(/'/g, '’') === t)), scene.lines.join(' | '));
    const first = await page.evaluate(() => [myBodyGame.current.target, myBodyGame.S.plan.stage, myBodyGame.S.plan.step, Theatre.playing]);
    assert.deepEqual(first, ['ear', 9, 0, false]);
    console.log('Stage 8 completion → senses teaching → its first question');
    await page.evaluate(() => {
      window.lines = [];
      Theatre.play({ beats: [
        { enter: 'front' },
        { glow: 'leg', side: 'left', say: 'Leg!' },
        { words: ['arm', 'leg'], answer: 'leg', ask: 'What is it called?', then: 'Yes! Leg.' },
        { clear: true },
      ], end: 'Now you name more.' });
    });
    for (let i = 0; i < 50 && !(await page.evaluate(() => lines.includes('What is it called?'))); i++) await wait(500);
    assert.equal(await page.evaluate(() => lines.at(-1)), 'What is it called?');
    await page.mouse.move(500, 200);
    await wait(4600);
    assert.equal(await page.evaluate(() => lines.at(-1)), 'What is it called?');
    await wait(600);
    assert.equal(await page.evaluate(() => lines.at(-1)), 'Leg.');
    await wait(30000);
    assert.equal(await page.evaluate(() => lines.filter(t => t === 'Leg.').length), 1);
    await click('.th-word[data-word="leg"]');
    await wait(8000); assert.equal(await page.evaluate(() => Theatre.playing), false);
    console.log('Scene choices wait for inactivity and speak just once');
    await page.evaluate(() => {
      window.lines = [];
      const g = myBodyGame;
      g.ladder.restart(); g.ladder.moveTo(8); g.next();
    });
    await wait(24000);
    const move = await page.evaluate(() => Theatre.turnAt);
    await page.mouse.click(...move.from); await wait(600); await page.mouse.click(...move.to);
    await wait(7000); assert.equal(await page.evaluate(() => Theatre.playing), false);
    assert.equal(await page.evaluate(() => myBodyGame.current.kind), 'label');
    assert.equal(await page.evaluate(() => lines.some(t => t === 'Put the names on the picture.')), false);
    await click('#hearQuestion');
    assert.equal(await page.evaluate(() => lines.filter(t => t === 'Put the names on the picture.').length), 1);
    console.log('Two taps complete the teaching drag, full instructions only on request');
}
