// node --test science/human-body/tests/practice.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Ladder = require('../../../kit/ladder.js');
const { BodyPractice: P } = require('../practice.js');
global.window = {};
for (const file of fs.readdirSync(path.join(__dirname, '..')).filter(f => f.startsWith('ch-'))) require('../' + file);
const { BodyChapters: chapters } = window;
delete global.window;
function make(saved) {
  const p = P.create();
  const stages = chapters.outside.STAGES.map(s => P.stage('outside', s));
  const l = Ladder.create({ stages, rules: { warmups: 0 }, storage: { load: () => saved, save() {} }, keep: p });
  return { l, p };
}

// The app's own rule before every puzzle (game.js, previewRules).
const rules = (stages, l) => stages.forEach(st => { st.noJump = !P.mayTry(st, l); });

test('all 12 chapters use private stage copies, may step aside, and start with no early tries', () => {
  assert.equal(Object.keys(chapters).length, 12);
  for (const ch of Object.values(chapters)) for (const st of ch.STAGES) {
    const copy = P.stage(ch.id, st);
    assert.notEqual(copy, st);
    assert(copy.role);
    assert.equal(copy.sidetrackable, true); assert.equal(copy.noJump, true); assert.equal(copy.taught, !st.noJump);
  }
  assert.equal(chapters.outside.STAGES[7].noJump, undefined);
  assert.equal(Ladder.RULES.warmups, 2);
});
test('independent boards advance through Stage 6 without a hand preview', () => {
  const { l, p } = make();
  l.moveTo(6);
  for (let stage = 1; stage <= 6; stage++) l.shown({ card: 'new', stage });
  let boards = 0;
  while (l.stage === 6) {
    if (l.sitting() === 10) l.newSitting();
    const plan = p.next(l);
    assert(!plan.peek);
    if (plan.stage === 6) boards++;
    l.result(plan, true, { support: 'none' });
    assert(boards < 11);
  }
  assert.equal(boards, 9);
  assert.equal(l.stage, 7);
  if (l.sitting() === 10) l.newSitting();
  assert.deepEqual(p.next(l), { card: 'new', stage: 7 });
});
test('a missed try at a harder one returns before a due review, without discarding it', () => {
  const { l, p } = make();
  l.moveTo(2);
  l.shown({ card: 'new', stage: 1 }); l.shown({ card: 'new', stage: 2 });
  l.state.step = 1;                      // past the easiest step: now a harder one may be offered
  l.S(3).noJump = !P.mayTry(l.S(3), l);
  assert.equal(l.S(3).noJump, false);
  l.state.sinceReview = 2;
  for (let i = 0; i < 2; i++) l.result(p.next(l), true);
  assert.equal(p.next(l).card, 'challenge');
  const challenge = p.next(l);
  assert(challenge.peek);
  p.returning('face');
  l.result(challenge, false);
  const back = p.next(l);
  assert.equal(back.stage, 2); assert(back.returning);
  p.returning(null);
  l.result(back, true);
  assert(p.next(l).review);
});
test('returning from a preview respects breaks and persists across reload', () => {
  const { l, p } = make({ v: 4, sid: 'label', seen: ['label'], returnTo: 'label', step: 2, solved: 5, placing: false });
  assert.deepEqual(p.warmups(l, false), []);
  for (let j = 0; j < 10; j++) l.result({ stage: 6, step: 2, warm: true }, true);
  assert.equal(p.next(l).card, 'end');
  l.newSitting(); assert(p.next(l).returning);
});
test('a legacy hand challenge is retired, top-step successes survive warm-up', () => {
  const { l, p } = make({ v: 4, sid: 'label', seen: ['senses','label'], chal: { to: 'handsfeet' }, step: 2, solved: 5,
    topHist: [1,1,1], topCount: 3, placing: false });
  assert.equal(l.state.chal, null);
  for (const plan of p.warmups(l, false)) l.result(plan, true);
  assert.equal(l.step, 2); assert.equal(l.state.topCount, 3);
});
test('ambiguous and empty drops are neutral, clear wrong and near correct drops are distinguished', () => {
  const hit = (a,b) => P.destination([{ id:'arm', distance:a }, { id:'leg', distance:b }], 'arm', 52, 18);
  assert.equal(hit(45,70), 'arm'); assert.equal(hit(42,40), null);
  assert.equal(hit(12,10), null); assert.equal(hit(88,29), null);
  assert.equal(hit(66,5), 'leg'); assert.equal(hit(100,140), null);
});
test('spaced individual practice prioritises an error after a gap and keeps correct placements', () => {
  const p = P.create();
  const it = { stageId: 'label' };
  p.result(it, 'foot', false); p.result(it, 'foot', true); p.result(it, 'head', true);
  p.finish(it, false, 'assisted');
  assert.equal(p.save().practice.parts.label.head.correct, 1);
  assert.equal(p.save().practice.parts.label.foot.correct, 0);
  assert.equal(p.rank('label', ['foot','elbow'])[0], 'elbow');
  p.finish({ stageId: 'label', target: 'elbow' }, true, 'none');
  const resumed = P.create(); resumed.load(p.save());
  assert.equal(resumed.rank('label', ['head','elbow','foot'])[0], 'foot');
});
test('no stage offers a harder one from its easiest step, and every stage is introduced', () => {
  let count = 0;
  for (const ch of Object.values(chapters)) {
    const stages = ch.STAGES.map(st => P.stage(ch.id, st));
    const p = P.create();
    const l = Ladder.create({ stages, rules: { warmups: 0 }, storage: { load: () => null, save() {} }, keep: p });
    for (let i = 1; i <= stages.length; i++) {
      count++;
      l.moveTo(i); l.newSitting();
      assert.deepEqual(p.next(l), { card: 'new', stage: i }, ch.id + '/' + i);
      l.shown({ card: 'new', stage: i });
      for (let j = 0; j < 2; j++) { rules(stages, l); if (l.state.step === 0) assert(stages.every(st => st.noJump)); l.result(p.next(l), true); }
      const plan = p.next(l);
      if (plan.card === 'challenge' || plan.peek) assert.equal(plan.stage, i + 1);
    }
  }
  assert.equal(count, 105);
});
