import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Curriculum = require('../kit/curriculum.js');
const Guard = require('../kit/guard.js');
const Ladder = require('../kit/ladder.js');
const StarsCore = require('../kit/stars.js');
const Store = require('../kit/store.js');
const PlanetsData = require('../science/planets-data.js');
const WorldData = require('../geography/world-data.js');

/* =========================================================================
   1. CURRICULUM SPINE (Pre-KS -> Year 9) & PARENT ANALYTICS
   ========================================================================= */
test('Curriculum defines 11 UK progression bands from Pre-KS 1–6 to Year 9, and nothing above (RULES.md §1)', () => {
  assert.equal(Curriculum.BANDS.length, 11);
  assert.equal(Curriculum.BANDS[0].id, 'pre-ks');
  assert.equal(Curriculum.BANDS[Curriculum.BANDS.length - 1].id, 'y9');
  assert.equal(Curriculum.bandIndex('y7'), 8);
  assert.equal(Curriculum.bandIndex('y9'), 10);
  assert.equal(Curriculum.band('y7').short, 'Y7');
  assert.equal(Curriculum.band('y8').ks, 'Key Stage 3');
  assert.equal(Curriculum.bandInfo('y9').short, 'Y9');
  ['entry', 'ks3', 'gcse-f', 'gcse-h'].forEach((id) => {
    assert.ok(!Curriculum.BANDS.some((b) => b.id === id), `band ${id} must not exist`);
  });
  Curriculum.PATHWAYS.forEach((pw) => pw.chapters.forEach((ch) => ch.range.forEach((r) => {
    assert.ok(Curriculum.BANDS.some((b) => b.id === r), `${ch.title} uses unknown band ${r}`);
  })));
  assert.equal(Curriculum.PRE_KS_STANDARDS.length, 6);
});

test('Curriculum maps all 6 subject pathways and all core live games', () => {
  assert.equal(Curriculum.PATHWAYS.length, 6);
  const expectedGames = [
    'maths/addition.html',
    'maths/subtraction.html',
    'maths/more-or-less.html',
    'maths/time-studio.html',
    'writing/sentence-studio.html',
    'writing/describing-studio.html',
    'maths/patterns.html',
    'maths/tally-charts.html',
    'reading/reading-detective.html',
    'story-time/story.html'
  ];
  for (const act of expectedGames) {
    const g = Curriculum.game(act);
    assert.ok(g, `Missing game manifest for ${act}`);
    assert.ok(g.title && g.section && g.kind);
  }
  assert.equal(Curriculum.game('questions/ask-and-find-out.html'), null, 'Removed game must not exist in Curriculum.GAMES');
  for (const [act, g] of Object.entries(Curriculum.GAMES)) {
    assert.ok(g.emoji && String(g.emoji).trim().length > 0, `Curriculum.GAMES["${act}"] must define an emoji`);
  }
  assert.equal(Curriculum.game('writing/describing-studio.html').stages.length, 12);
  assert.equal(Curriculum.game('maths/time-studio.html').stages.length, 24);
  assert.equal(Curriculum.game('maths/addition.html').stages.length, 12);
});

test('Curriculum.masteryState classifies SEND mastery states cleanly', () => {
  assert.equal(Curriculum.masteryState({ tried: 0, first: 0 }).code, 'not-started');
  assert.equal(Curriculum.masteryState({ tried: 2, first: 2 }).code, 'exploring');
  assert.equal(Curriculum.masteryState({ tried: 10, first: 5, focus: true }).code, 'focus');
  assert.equal(Curriculum.masteryState({ tried: 8, first: 4 }).code, 'building');
  assert.equal(Curriculum.masteryState({ tried: 8, first: 6 }).code, 'almost');
  assert.equal(Curriculum.masteryState({ tried: 10, first: 6, passed: true, slipped: true, recent: [1, 0, 1, 0, 1] }).code, 'refresh');
  assert.equal(Curriculum.masteryState({ tried: 12, first: 11, passed: true, days: 3, box: 3 }).code, 'mastered');
});

test('Curriculum.summarizeHub & summarizeGame compute spiky profiles, focus areas, and v2 save compatibility', () => {
  const today = new Date().toISOString().slice(0, 10);
  const store = {
    v: 1,
    results: [
      {
        activity: 'writing/describing-studio.html',
        finishedAt: today + 'T10:00:00Z',
        total: 2,
        score: 1,
        items: [
          { type: 'Expanded noun phrases', firstTry: false, stageId: 'expand', branch: 'where', errorType: 'where-phrase', prompt: 'the muddy brown dog under the tree' },
          { type: 'Opposites', firstTry: true, stageId: 'opposites', ms: 2400 }
        ]
      },
      {
        activity: 'maths/time-studio.html',
        finishedAt: today + 'T11:00:00Z',
        total: 1,
        score: 1,
        items: [{ type: 'Digital time', firstTry: true, stageId: 'dhour', ms: 2100 }]
      }
    ],
    settings: {
      'progress:writing/describing-studio.html': {
        savedAt: today + 'T10:00:00Z',
        data: {
          v: 3,
          sid: 'vivid',
          level: 9,
          step: 1,
          seen: ['colours', 'size', 'states', 'transform', 'opposites', 'upgrade', 'two', 'detective', 'vivid'],
          focus: {
            two: { active: true, reason: 'Tricky branch — kept in priority practice', since: today, clearRun: [1, 0, 1], clearDays: [today] }
          },
          mem: {
            colours: { box: 4, due: '2027-01-05', t: 10, f: 10, days: ['2026-12-10', '2026-12-12', today], recent: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
            opposites: { box: 3, due: '2026-12-25', t: 10, f: 9, days: ['2026-12-14', today], recent: [1, 1, 1, 1, 1, 1, 1, 1, 1, 0] },
            two: { box: 1, due: today, t: 18, f: 8, days: [today], recent: [0, 1, 0, 0, 1, 0, 1, 0, 0, 1] },
            vivid: { box: 1, due: today, t: 6, f: 5, days: [today], recent: [1, 1, 1, 0, 1, 1] }
          },
          skills: {
            colours: { f: 10, t: 10 },
            opposites: { f: 9, t: 10 },
            two: { f: 8, t: 18 },
            vivid: { f: 5, t: 6 }
          }
        }
      },
      // Legacy v2 save without focus/mem/days
      'progress:maths/addition.html': {
        savedAt: today + 'T09:00:00Z',
        data: {
          v: 2,
          sid: 'counton',
          level: 6,
          step: 1,
          seen: ['count', 'put5', 'put10', 'take', 'one', 'counton'],
          skills: {
            count: { f: 8, t: 8 },
            put5: { f: 9, t: 10 }
          }
        }
      },
      'analytics:v1': {
        'writing/describing-studio.html': {
          days: ['2026-12-15', '2026-12-16', today],
          skills: { 'Expanded noun phrases': { f: 1, t: 4, recent: [0, 1, 0, 0], msSum: 9000, msCount: 4, hints: 2, imp: 1 } },
          errors: [
            { at: today, skill: 'Expanded noun phrases', stageId: 'expand', errorType: 'where-phrase', prompt: 'the muddy brown dog under the tree' },
            { at: today, skill: 'Expanded noun phrases', stageId: 'expand', errorType: 'where-phrase', prompt: 'the shiny red bus near the park' }
          ],
          weekly: { '2026-12-14': { t: 20, f: 15, imp: 1 } }
        }
      }
    }
  };

  const desc = Curriculum.summarizeGame('writing/describing-studio.html', store);
  assert.equal(desc.started, true);
  assert.equal(desc.workingBand.id, 'y3');
  assert.equal(desc.focusAreas.length, 1);
  assert.equal(desc.focusAreas[0].stageId, 'two');
  assert.ok(desc.trickyPatterns.length >= 1);
  assert.equal(desc.trickyPatterns[0].errorType, 'where-phrase');
  assert.ok(desc.homeTips.length >= 1);

  const add = Curriculum.summarizeGame('maths/addition.html', store);
  assert.equal(add.started, true);
  assert.equal(add.workingBand.id, 'y1');

  const hub = Curriculum.summarizeHub(store);
  assert.ok(hub.activeDaysCount >= 3);
  assert.ok(hub.focusAreas.some((f) => f.gameTitle === 'Describing Studio'));
  assert.ok(hub.strengths.length >= 1);
});

/* =========================================================================
   2. CALM INPUT GUARD (Anti-Rapid-Tap, Settling Window & Position Habit)
   ========================================================================= */
test('Guard ignores accidental tap during settling window without penalty', () => {
  let t = 1000;
  const g = Guard.create({ now: () => t, rules: { settleMs: 480 } });
  g.startItem();
  t = 1200; // only 200ms since item start
  const r1 = g.checkTap('a');
  assert.equal(r1.allow, false);
  assert.equal(r1.ok, false);
  assert.equal(r1.reason, 'settle');

  t = 1600; // 600ms since item start -> accepted
  const r2 = g.checkTap('a');
  assert.equal(r2.allow, true);
  assert.equal(r2.ok, true);
});

test('Guard detects rapid machine-gun tapping across choices and triggers calm non-punitive reset', () => {
  let t = 5000;
  let calmCalled = 0;
  const g = Guard.create({
    now: () => t,
    rules: { settleMs: 300, rapidCount: 3, rapidWindowMs: 1400, calmPauseMs: 1500 },
    onCalmReset: () => { calmCalled++; }
  });

  g.startItem();
  t += 400; assert.equal(g.checkTap('c1').allow, true);
  t += 180; assert.equal(g.checkTap('c2').allow, true);
  t += 180; const burst = g.checkTap('c3');
  assert.equal(burst.allow, false);
  assert.equal(burst.ok, false);
  assert.equal(burst.reason, 'rapid');
  assert.equal(burst.impulsive, true);
  assert.equal(calmCalled, 1);

  // During calm pause, taps remain paused
  t += 400;
  assert.equal(g.checkTap('c1').allow, false);
  assert.equal(g.checkTap('c1').reason, 'lock');

  // After calm pause expires, input works again, and item is marked impulsive
  t += 1300;
  assert.equal(g.checkTap('c1').allow, true);
  const done = g.finishItem(true);
  assert.equal(done.impulsive, true);
});

test('Guard detects position stereotypy (3 consecutive misses on same slot)', () => {
  let t = 1000;
  const g = Guard.create({ now: () => t });
  g.startItem();
  assert.equal(g.recordMiss('left').positionBias, false);
  assert.equal(g.recordMiss('left').positionBias, false);
  const third = g.recordMiss('left');
  assert.equal(third.positionBias, true);
  assert.equal(third.slot, 'left');
});

/* =========================================================================
   3. LADDER v4 (v2/v3 migration, Spaced Repetition, Weak-Branch Focus, Anti-Impulsive, Deck)
   ========================================================================= */
function makeStages() {
  return [
    { id: 's1', name: 'Stage 1', branch: 'size', steps: [{}, {}, {}], gateNeed: 9 },
    { id: 's2', name: 'Stage 2', branch: 'where', steps: [{}, {}], sidetrackable: true },
    { id: 's3', name: 'Stage 3', branch: 'colour', steps: [{}, {}] },
    { id: 's4', name: 'Stage 4', branch: 'vivid', steps: [{}, {}] },
    { id: 's5', name: 'Fluent Stage', branch: 'expand', steps: [{}, {}], fluent: true }
  ];
}

function memStorage(initial) {
  let data = initial ? JSON.parse(JSON.stringify(initial)) : null;
  return {
    load: () => data,
    save: (d) => { data = JSON.parse(JSON.stringify(d)); }
  };
}

test('Ladder v4 upgrades legacy v2 saves cleanly without losing stage or skills', () => {
  const v2 = {
    v: 2,
    sid: 's2',
    level: 2,
    step: 1,
    seen: ['s1', 's2'],
    skills: { s1: { f: 10, t: 10 }, s2: { f: 3, t: 4 } }
  };
  const lad = Ladder.create({ stages: makeStages(), storage: memStorage(v2) });
  assert.equal(lad.state.v, 4);
  assert.equal(lad.state.placing, false, 'Legacy save with existing progress should not reopen placement');
  assert.equal(lad.stage, 2);
  assert.equal(lad.step, 1);
  assert.equal(lad.state.skills.s1.f, 10);
  assert.ok(lad.state.focus && lad.state.mem && lad.state.branches);
  assert.equal(lad.canUndo(), false);
  lad.undoJump(); // safe no-op
});

test('Ladder records "knows it": expert day first, then a later-day check on the top stage (RULES.md §11)', () => {
  let day = '2026-12-17';
  const store = memStorage({ v: 4, level: 5, sid: 's5', step: 1, seen: ['s1', 's2', 's3', 's4', 's5'], expert: true, expertAt: '2026-12-17' });
  const lad = Ladder.create({ stages: makeStages(), storage: store, today: () => day });
  assert.equal(lad.state.expertAt, '2026-12-17');
  const top = { stage: 5, step: 1 };
  lad.result(top, true, { support: 'none' });
  assert.equal(lad.state.checkedAt, '', 'Same day as becoming expert is not a later check');
  day = '2026-12-19';
  lad.result(top, true, { support: 'prompted' });
  assert.equal(lad.state.checkedAt, '', 'A right answer after a hint is not the check');
  lad.result(top, false, { support: 'none' });
  assert.equal(lad.state.checkedAt, '', 'A miss is not the check');
  lad.result(top, true, { support: 'none' });
  assert.equal(lad.state.checkedAt, '2026-12-19');
  assert.equal(store.load().checkedAt, '2026-12-19', 'Saved in the progress record');

  // An older expert save with no date starts counting from today
  const old = Ladder.create({ stages: makeStages(), storage: memStorage({ v: 4, level: 5, sid: 's5', expert: true }), today: () => '2026-12-20' });
  assert.equal(old.state.expertAt, '2026-12-20');
  assert.equal(old.state.checkedAt, '');
});

test('Ladder v3 protects against impulsive tapping (impulsive clean answers never advance or jump)', () => {
  const lad = Ladder.create({ stages: makeStages(), storage: memStorage(), today: () => '2026-12-17' });
  for (let i = 0; i < 15; i++) {
    const p = lad.next();
    if (p.card) { lad.shown(p); continue; }
    lad.result(p, true, { impulsive: true });
    if (lad.sitting() >= 10) lad.newSitting();
  }
  assert.equal(lad.stage, 1, 'Impulsive rapid tapper must remain at Stage 1');
  assert.equal(lad.step, 0, 'Impulsive rapid tapper must not advance step');
  assert.equal(lad.state.chal, null, 'Impulsive rapid tapper must never trigger challenge jumps');
});

test('Ladder v3 weak-branch Focus Area: sidetracks after prolonged struggle, prioritizes reviews, uses Behavioural Momentum, and requires cross-day clearance before fluent stages', () => {
  let day = '2026-12-10';
  const lad = Ladder.create({
    stages: makeStages(),
    storage: memStorage(),
    today: () => day
  });
  // Put child at Stage 2 ("where" branch), already seen Stage 1 & 2
  lad.moveTo(2);
  lad.state.seen = [1, 2];
  lad.state.skills.s1 = { f: 10, t: 10 };

  // Child struggles heavily on Stage 2 (18 real Stage 2 items at ~33% accuracy)
  let stage2Count = 0;
  for (let safety = 0; safety < 60 && stage2Count < 18 && lad.stage === 2; safety++) {
    const p = lad.next();
    if (p.card === 'end') { lad.newSitting(); continue; }
    if (p.card) { lad.shown(p); continue; }
    if (p.stage === 2 && !p.warm && !p.review) {
      const ok = stage2Count % 3 === 0;
      stage2Count++;
      lad.result(p, ok, { branch: 'where' });
    } else {
      lad.result(p, true);
    }
  }

  // Should have sidetracked past Stage 2 to Stage 3 AND flagged Stage 2 as an active Focus Area!
  assert.equal(lad.stage, 3, 'Should move sideways past wall to Stage 3 so child is not trapped');
  assert.ok(lad.state.focus.s2 && lad.state.focus.s2.active, 'Stage 2 should be flagged as an active Focus Area');
  assert.equal(lad.panel().focusAreas.length, 1);

  // First show the new Stage 3 intro card, then confirm priority reviews serve Stage 2 (focus: true)
  lad.newSitting();
  const intro3 = lad.next();
  if (intro3.card) lad.shown(intro3);
  lad.state.sinceReview = 5;
  const revPlan = lad.next();
  assert.equal(revPlan.stage, 2, 'Priority review should serve the active Focus Area stage');
  assert.equal(revPlan.focus, true);

  // Missing a focus review triggers Behavioural Momentum (high-p easy win next)
  lad.result(revPlan, false, { branch: 'where' });
  const momPlan = lad.next();
  assert.equal(momPlan.momentum, true, 'After missing a focus review, next item should give a Behavioural Momentum confidence win');
  lad.result(momPlan, true);

  // Clearing the Focus Area requires 4 of 5 clean across at least 2 calendar days
  day = '2026-12-11';
  for (let k = 0; k < 4; k++) {
    lad.result({ stage: 2, step: 0, review: true, focus: true }, true, { branch: 'where' });
  }
  assert.equal(lad.state.focus.s2.active, true, '4 clean on 1 day alone must NOT clear the Focus Area yet');

  day = '2026-12-12';
  const clearedOut = lad.result({ stage: 2, step: 0, review: true, focus: true }, true, { branch: 'where' });
  assert.equal(lad.state.focus.s2.active, false, '4 of 5 clean across 2+ days clears the Focus Area!');
  assert.equal(clearedOut.focusCleared, true, 'Result flags focusCleared');
});

test('Ladder v3 spaced repetition boxes advance on clean reviews and reset on miss', () => {
  let day = '2026-12-01';
  const lad = Ladder.create({ stages: makeStages(), storage: memStorage(), today: () => day });

  lad.result({ stage: 1, step: 0 }, true);
  assert.equal(lad.state.mem.s1.box, 1);
  assert.equal(lad.state.mem.s1.due, '2026-12-02'); // +1 day

  day = '2026-12-02';
  lad.result({ stage: 1, step: 0, review: true }, true);
  assert.equal(lad.state.mem.s1.box, 2);
  assert.equal(lad.state.mem.s1.due, '2026-12-05'); // +3 days

  day = '2026-12-05';
  lad.result({ stage: 1, step: 0, review: true }, false);
  assert.equal(lad.state.mem.s1.box, 1, 'Miss resets Leitner memory box back to 1');
  assert.equal(lad.state.mem.s1.due, '2026-12-05');
});

test('Ladder.createDeck manages standalone knowledge cards (Planets / Countries) without forcing a stage ladder', () => {
  let day = '2026-12-10';
  const deck = Ladder.createDeck({
    items: [
      { id: 'mercury', name: 'Mercury' },
      { id: 'venus', name: 'Venus' },
      { id: 'earth', name: 'Earth' },
      { id: 'mars', name: 'Mars' }
    ],
    storage: memStorage(),
    today: () => day
  });

  const first = deck.next();
  assert.ok(first.item && first.item.id);
  deck.result(first, true);
  assert.equal(deck.state.cards[first.item.id].box, 1);
  assert.equal(deck.state.cards[first.item.id].due, '2026-12-11');

  // Impulsive tap does not promote card
  const second = deck.next();
  deck.result(second, true, { impulsive: true });
  assert.equal(deck.state.cards[second.item.id], undefined);

  // Summary reports progress cleanly
  const sum = deck.summary();
  assert.equal(sum.total, 4);
  assert.equal(sum.impulsiveCount, 1);
});

/* =========================================================================
   4. UNIVERSAL BALANCED STAR ECONOMY (kit/stars.js)
   ========================================================================= */
test('StarsCore.effortFor scales effort fairly from quick Pre-KS taps up to Year 9', () => {
  const preKs = StarsCore.effortFor({ band: 'pre-ks' });
  const y1 = StarsCore.effortFor({ band: 'y1' });
  const y3 = StarsCore.effortFor({ band: 'y3' });
  const y7 = StarsCore.effortFor({ band: 'y7' });
  const y9 = StarsCore.effortFor({ band: 'y9' });

  assert.ok(preKs < y1 && y1 < y3 && y3 < y7 && y7 < y9, 'Higher curriculum bands should earn strictly more effort');
  assert.equal(preKs, 35, 'Pre-KS quick task earns 35 pts (~3 wins = 1 star)');
  assert.equal(y9, 175, 'Year 9 task earns 175 pts');

  // Named tiers & explicit numbers
  assert.equal(StarsCore.effortFor({ effort: 'quick' }), 35);
  assert.equal(StarsCore.effortFor({ effort: 'thinking' }), 100);
  assert.equal(StarsCore.effortFor({ effort: 'mastery' }), 200);
  assert.equal(StarsCore.effortFor({ effort: 80 }), 80);

  // Mode multipliers (challenge > normal > practice/momentum)
  const normalY2 = StarsCore.effortFor({ band: 'y2', mode: 'normal' });
  const chalY2 = StarsCore.effortFor({ band: 'y2', mode: 'challenge' });
  const pracY2 = StarsCore.effortFor({ band: 'y2', mode: 'practice' });
  const momY2 = StarsCore.effortFor({ band: 'y2', mode: 'momentum' });
  assert.ok(chalY2 > normalY2, 'Challenge mode gives extra effort');
  assert.ok(pracY2 < normalY2 && momY2 < normalY2, 'Practice and momentum modes earn gentler effort');

  // Impulsive rapid taps earn 0 effort
  assert.equal(StarsCore.effortFor({ band: 'y9', impulsive: true }), 0);
});

test('StarsCore.applyEffort banks leftover charge across wins and converts every 100 pts into whole stars', () => {
  // 3 quick Pre-KS sums (35 + 35 + 35 = 105) -> 0, 0, then 1 star with 5 charge left!
  let r = StarsCore.applyEffort(0, 35);
  assert.deepEqual(r, { stars: 0, charge: 35, added: 35 });

  r = StarsCore.applyEffort(r.charge, 35);
  assert.deepEqual(r, { stars: 0, charge: 70, added: 35 });

  r = StarsCore.applyEffort(r.charge, 35);
  assert.deepEqual(r, { stars: 1, charge: 5, added: 35 });

  // A 200-point win adds 2 whole stars and preserves the 5 banked charge
  r = StarsCore.applyEffort(r.charge, 200);
  assert.deepEqual(r, { stars: 2, charge: 5, added: 200 });

  // Zero effort never loses banked charge
  r = StarsCore.applyEffort(65, 0);
  assert.deepEqual(r, { stars: 0, charge: 65, added: 0 });
});

test('StarsCore.sittingBonus rewards finishing full stories and sittings fairly without over-rewarding tiny bursts', () => {
  // Too few items tried -> 0 bonus
  assert.equal(StarsCore.sittingBonus({ tried: 2 }), 0);

  // Standard 5+ question sitting -> 50 pts (half a star)
  assert.equal(StarsCore.sittingBonus({ tried: 6 }), 50);

  // Full 10-question Story Time book -> 150 pts (1.5 stars bonus)
  assert.equal(StarsCore.sittingBonus({ kind: 'story', tried: 10 }), 150);

  // Shorter 3-question Reading Detective story -> 100 pts (1 full star bonus)
  assert.equal(StarsCore.sittingBonus({ kind: 'story', tried: 3 }), 100);

  // Explicit opt-out -> 0
  assert.equal(StarsCore.sittingBonus({ kind: 'story', tried: 10, bonus: false }), 0);

  // Cross-game fairness check: finishing a 10-question Story Time (8 first-try @ 75 pts + 150 story bonus = 750 pts -> 7 stars)
  // vs 10 quick Pre-KS sums (10 @ 35 pts + 50 sitting bonus = 400 pts -> 4 stars)
  const storyStars = StarsCore.applyEffort(0, 8 * 75 + StarsCore.sittingBonus({ kind: 'story', tried: 10 })).stars;
  const quickSumStars = StarsCore.applyEffort(0, 10 * 35 + StarsCore.sittingBonus({ tried: 10 })).stars;
  assert.ok(storyStars > quickSumStars, `10-question story (${storyStars}⭐) must earn more than 10 quick 1+1 taps (${quickSumStars}⭐)`);
});

test('StarsCore.sittingBonus gives full completion bonus for 5-item and 8-item Sensory Profile sittings without penalty', () => {
  // 5-item Sensory Profile sitting completed 100% -> full completion bonus (100 standard / 150 deep / 50 quick)
  assert.equal(StarsCore.sittingBonus({ tried: 5, targetSitting: 5 }), 100);
  assert.equal(StarsCore.sittingBonus({ tried: 5, targetSitting: 5, avgEffort: 150 }), 150);
  assert.equal(StarsCore.sittingBonus({ tried: 5, targetSitting: 5, avgEffort: 35 }), 50);
  assert.equal(StarsCore.sittingBonus({ tried: 5, settings: { sensory: { sittingLength: 5 } } }), 100);

  // 8-item Sensory Profile sitting completed 100% -> full completion bonus
  assert.equal(StarsCore.sittingBonus({ tried: 8, targetSitting: 8 }), 100);
  assert.equal(StarsCore.sittingBonus({ tried: 8, targetSitting: 8, avgEffort: 150 }), 150);
  assert.equal(StarsCore.sittingBonus({ tried: 8, settings: { sensory: { sittingLength: 8 } } }), 100);

  // Explicit fullSitting flag also awards full bonus (once >= 4 items tried)
  assert.equal(StarsCore.sittingBonus({ tried: 5, fullSitting: true }), 100);
  assert.equal(StarsCore.sittingBonus({ tried: 3, fullSitting: true }), 0);

  // Partial 5-item or 10-item sitting still awards partial credit
  assert.equal(StarsCore.sittingBonus({ tried: 4, targetSitting: 5 }), 50);
  assert.equal(StarsCore.sittingBonus({ tried: 6, targetSitting: 10 }), 50);
});

test('Curriculum.summarizeGame and summarizeHub compute weekly accuracy from items[].firstTry, independent of star weights', () => {
  const now = new Date().toISOString();
  const store = {
    results: [
      {
        activity: 'maths/addition.html',
        section: 'Maths',
        title: 'Addition',
        finishedAt: now,
        // Even though 3 quick Pre-KS sums only awarded 1 star (score: 1), all 3 were right first try (100% accuracy)!
        score: 1,
        total: 3,
        items: [
          { type: 'Counting on', firstTry: true },
          { type: 'Counting on', firstTry: true },
          { type: 'Counting on', firstTry: true },
        ],
      },
      {
        activity: 'maths/addition.html',
        section: 'Maths',
        title: 'Addition',
        finishedAt: now,
        // Impulsive items are excluded from accuracy denominator
        score: 0,
        total: 2,
        items: [
          { type: 'Counting on', firstTry: false },
          { type: 'Counting on', firstTry: true, impulsive: true },
        ],
      },
    ],
    settings: {},
  };
  const gameSum = Curriculum.summarizeGame('maths/addition.html', store);
  assert.equal(gameSum.totalTried, 4, 'Excludes impulsive item from tried denominator');
  assert.equal(gameSum.totalFirst, 3, 'Counts items[].firstTry rather than r.score');
  assert.equal(gameSum.allTimePct, 75, '3 of 4 non-impulsive items = 75% accuracy');
  assert.equal(gameSum.weeks[gameSum.weeks.length - 1].pct, 75, 'Weekly trend bar reflects 75% first-try accuracy, not star count');

  const hubSum = Curriculum.summarizeHub(store);
  assert.equal(hubSum.weekTried, 4);
  assert.equal(hubSum.weekFirst, 3);
  assert.equal(hubSum.weekPct, 75);
});

/* =========================================================================
   5. STAGE 3: SCIENCE & GEOGRAPHY KNOWLEDGE DECK EXPLORERS
   ========================================================================= */
test('PlanetsData provides all 10 Solar System bodies, valid SVGs, and balanced questions', () => {
  assert.equal(PlanetsData.BODIES.length, 10);
  assert.equal(PlanetsData.PLANETS_ONLY.length, 8);

  PlanetsData.BODIES.forEach((b) => {
    const svg = PlanetsData.bodySVG(b.id, 140, 't');
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `Valid SVG for ${b.id}`);

    // Fresh card (box 0): 3 unique options, exactly 1 correct
    const q0 = PlanetsData.buildQuestion(b, 0, () => 0.1);
    assert.equal(q0.options.length, 3, `Box 0 should give 3 choices for ${b.id}`);
    assert.equal(q0.options.filter((o) => o.correct).length, 1);
    assert.equal(new Set(q0.options.map((o) => o.id)).size, 3);

    // Familiar card (box 2): 4 unique options, valid skill & prompt
    const q2 = PlanetsData.buildQuestion(b, 2, () => 0.85);
    assert.equal(q2.options.length, 4, `Box 2 should give 4 choices for ${b.id}`);
    assert.equal(q2.options.filter((o) => o.correct).length, 1);
    assert.equal(new Set(q2.options.map((o) => o.id)).size, 4);
    assert.ok(q2.prompt.length > 5 && q2.clue.length > 5);
  });
});

test('WorldData provides 7 continents, 12 countries, crisp SVG flags, World Map SVG, and balanced questions', () => {
  assert.equal(WorldData.CONTINENTS.length, 7);
  assert.equal(WorldData.COUNTRIES.length, 12);
  assert.equal(WorldData.ALL_ITEMS.length, 19);

  const mapSvg = WorldData.worldMapSVG({ highlightContinent: 'europe', highlightCountry: 'uk', interactive: true, showLabels: true });
  assert.ok(mapSvg.includes('<svg') && mapSvg.includes('data-map-id="europe"') && mapSvg.includes('data-map-id="uk"'));

  WorldData.COUNTRIES.forEach((co) => {
    const flag = WorldData.flagSVG(co.id, 120, 80);
    assert.ok(flag.startsWith('<svg') && flag.endsWith('</svg>'), `Valid flag SVG for ${co.id}`);
    assert.ok(WorldData.byId(co.continent), `Country ${co.id} links to valid continent`);
  });

  WorldData.ALL_ITEMS.forEach((it) => {
    const q0 = WorldData.buildQuestion(it, 0, () => 0.2);
    assert.equal(q0.options.length, 3);
    assert.equal(q0.options.filter((o) => o.correct).length, 1);
    assert.equal(new Set(q0.options.map((o) => o.id)).size, 3);

    const q2 = WorldData.buildQuestion(it, 2, () => 0.9);
    assert.equal(q2.options.length, 4);
    assert.equal(q2.options.filter((o) => o.correct).length, 1);
    assert.equal(new Set(q2.options.map((o) => o.id)).size, 4);
  });
});

test('Curriculum.summarizeGame & summarizeHub track Knowledge Deck progress and surface tricky cards', () => {
  const store = {
    results: [],
    settings: {
      'progress:science/planets.html': {
        data: {
          kind: 'deck',
          cards: {
            sun: { box: 3, t: 3, f: 3, recent: [1, 1, 1], days: ['2026-12-16', '2026-12-17'] },
            earth: { box: 3, t: 3, f: 3, recent: [1, 1, 1], days: ['2026-12-17'] },
            saturn: { box: 2, t: 2, f: 2, recent: [1, 1], days: ['2026-12-17'] },
            mercury: { box: 2, t: 2, f: 2, recent: [1, 1], days: ['2026-12-17'] },
            venus: { box: 2, t: 2, f: 2, recent: [1, 1], days: ['2026-12-17'] },
            jupiter: { box: 2, t: 2, f: 2, recent: [1, 1], days: ['2026-12-17'] },
            mars: { box: 1, t: 3, f: 1, recent: [0, 1, 0], days: ['2026-12-17'] }
          },
          solved: 17,
          impulsiveCount: 0
        }
      }
    }
  };

  const rep = Curriculum.summarizeGame('science/planets.html', store);
  assert.equal(rep.kind, 'deck');
  assert.equal(rep.started, true);
  assert.equal(rep.deckSummary.known, 6);
  assert.equal(rep.deckSummary.mastered, 2);
  assert.equal(rep.workingBand.id, 'y3', '60% known promotes working band to Y3');
  assert.equal(rep.focusAreas.length, 1);
  assert.equal(rep.focusAreas[0].name, 'Mars');
  assert.ok(rep.headline.includes('6 of 10 cards'));
  assert.ok(rep.homeTips.length >= 1);

  const hub = Curriculum.summarizeHub(store);
  const sciPath = hub.pathways.find((p) => p.id === 'science');
  const geoPath = hub.pathways.find((p) => p.id === 'geography');
  assert.equal(sciPath.chapters[0].live, true);
  assert.equal(sciPath.startedCount, 1);
  assert.equal(sciPath.workingBand.id, 'y3');
  assert.equal(geoPath.chapters[0].live, true);
});

/* =========================================================================
   6. SHARED HUB VOICE PACK INTEGRITY (kit/audio/manifest.json + pack-*.mp3)
   ========================================================================= */
test('Shared Hub Voice Pack contains all 104 universal phrases with valid MP3 sprites and durations', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const audioDir = path.join(process.cwd(), 'kit', 'audio');
  const manifest = JSON.parse(fs.readFileSync(path.join(audioDir, 'manifest.json'), 'utf8'));

  assert.equal(manifest.v, 2);
  assert.ok(Array.isArray(manifest.packs) && manifest.packs.length >= 1);
  manifest.packs.forEach((p) => {
    const full = path.join(audioDir, p);
    assert.ok(fs.existsSync(full), `Sprite file ${p} exists`);
    assert.ok(fs.statSync(full).size > 20_000, `Sprite file ${p} is non-empty`);
  });

  const keys = Object.keys(manifest.sprites);
  assert.ok(keys.length >= 100, `Expected >= 100 universal shared voice clips, got ${keys.length}`);

  // Verify core cross-game phrases & numbers exist and have healthy durations
  const mustHave = [
    'brilliant!', 'spot on!', 'well done!', 'try again.', 'look closely.',
    "slow down — let's look together.", 'take a slow breath and look closely.',
    "that's ten sums! well done.", "that's ten space cards! well done.",
    "that's ten places! well done.", 'which planet is this?',
    'which continent is highlighted on the map?', 'which country does this flag belong to?',
    'zero', 'ten', 'twenty'
  ];
  mustHave.forEach((k) => {
    const sp = manifest.sprites[k];
    assert.ok(Array.isArray(sp) && sp.length === 3, `Missing required shared clip: ${k}`);
    assert.ok(sp[0] >= 0 && sp[0] < manifest.packs.length, `Valid pack index for ${k}`);
    assert.ok(sp[2] >= 0.2 && sp[2] <= 8.0, `Sensible clip duration (${sp[2]}s) for ${k}`);
  });
});

/* =========================================================================
   7. NEXT-GEN SEND CORE: SENSORY PROFILE, NOW & NEXT, SYNC CODE, KITCHEN TABLE
   ========================================================================= */
test('HubCore manages Sensory Profile, optional Now & Next plan lifecycle, Device Sync Codes, and Kitchen Table tips', () => {
  const HubCore = require('../kit/hub-core.js');

  // Sensory profile normalization
  const sDefault = HubCore.normalizeSensory(null);
  assert.equal(sDefault.voiceRate, 1.0);
  assert.equal(sDefault.sittingLength, 10);
  assert.equal(sDefault.calmVisuals, false);

  const sCustom = HubCore.normalizeSensory({ voiceRate: 0.85, calmVisuals: true, readingRuler: true, spaciousText: true, sittingLength: 5 });
  assert.equal(sCustom.voiceRate, 0.85);
  assert.equal(sCustom.sittingLength, 5);
  assert.equal(sCustom.calmVisuals, true);
  assert.equal(sCustom.readingRuler, true);
  assert.equal(sCustom.spaciousText, true);

  // Now & Next plan lifecycle: create -> auto-tick -> allDone -> next-day auto-clear
  const dToday = new Date('2026-12-18T10:00:00Z');
  const dTomorrow = new Date('2026-12-19T10:00:00Z');
  const plan = HubCore.createPlan([
    { activity: 'maths/addition.html', title: 'Addition', emoji: '➕' },
    { activity: 'science/habitats.html', title: 'Living Things & Habitats', emoji: '🌿' }
  ], { date: '2026-12-18', now: dToday, keepUntilDone: false });

  assert.equal(plan.steps.length, 2);
  assert.equal(HubCore.planSummary(plan, dToday).doneCount, 0);

  const tick1 = HubCore.tickPlanStep(plan, 'maths/addition.html', dToday);
  assert.equal(tick1.changed, true);
  assert.equal(tick1.allDone, false);
  assert.equal(tick1.plan.steps[0].done, true);

  const tick2 = HubCore.tickPlanStep(tick1.plan, 'science/habitats.html', dToday);
  assert.equal(tick2.changed, true);
  assert.equal(tick2.allDone, true);

  // Next morning auto-clears non-persistent plans
  assert.equal(HubCore.normalizePlan(plan, dTomorrow), null);

  // Persistent plan survives next morning if keepUntilDone is true
  const keepPlan = HubCore.createPlan([{ activity: 'maths/uk-coins.html', title: 'UK Coins' }], { date: '2026-12-18', now: dToday, keepUntilDone: true });
  assert.ok(HubCore.normalizePlan(keepPlan, dTomorrow) !== null);

  // Device Sync Code round-trip + corruption rejection
  const payload = { v: 1, settings: { sensory: sCustom, starCharge: 42 }, results: [{ activity: 'maths/uk-coins.html', score: 3, total: 5 }] };
  const code = HubCore.encodeSyncCode(payload);
  assert.ok(code.startsWith('LH1-'));
  const decoded = HubCore.decodeSyncCode(code);
  assert.equal(decoded.ok, true);
  assert.equal(decoded.data.settings.starCharge, 42);
  assert.equal(decoded.data.results[0].score, 3);
  assert.equal(decoded.data.settings.sensory.sittingLength, 5);

  const tampered = HubCore.decodeSyncCode(code.slice(0, -2) + 'ZZ');
  assert.equal(tampered.ok, false);

  // Kitchen Table ideas return autism-affirming 2-minute off-screen tips
  const ideas = HubCore.kitchenTableIdeas({
    focusAreas: [{ gameTitle: 'UK Coins & Shopping', skill: 'Counting coins', name: 'Count coins' }],
    games: []
  });
  assert.ok(Array.isArray(ideas) && ideas.length >= 1);
  assert.ok(ideas[0].title && ideas[0].text);
});

/* =========================================================================
   8. PROGRESSIVE CHAPTER UNLOCKING & PARENT-CONTROLLED RETIREMENT
   ========================================================================= */
test('Curriculum.chapterVisibility locks unmet prereqs, never auto-retires, surfaces readyToRetire, and hides parent-retired chapters', () => {
  const freshStore = { results: [], settings: {} };
  const pvFresh = Curriculum.chapterVisibility('maths/place-value.html', freshStore);
  assert.equal(pvFresh.status, 'locked');
  assert.equal(pvFresh.autoStatus, 'locked');
  assert.equal(pvFresh.readyToRetire, false);

  const mlFresh = Curriculum.chapterVisibility('maths/more-or-less.html', freshStore);
  assert.equal(mlFresh.status, 'active');
  assert.equal(mlFresh.readyToRetire, false);

  // Addition at Stage 6 unlocks Place Value while More or Less remains active
  const stage6Store = {
    results: [],
    settings: { 'progress:maths/addition.html': { data: { v: 3, level: 6, step: 0, sid: 'counton' } } }
  };
  assert.equal(Curriculum.chapterVisibility('maths/place-value.html', stage6Store).status, 'active');
  assert.equal(Curriculum.chapterVisibility('maths/more-or-less.html', stage6Store).status, 'active');
  assert.equal(Curriculum.chapterVisibility('maths/more-or-less.html', stage6Store).readyToRetire, false);

  // Addition at Stage 8 NEVER auto-hides More or Less: stays active + sets readyToRetire: true
  const stage8Store = {
    results: [],
    settings: { 'progress:maths/addition.html': { data: { v: 3, level: 8, step: 0, sid: 'turn' } } }
  };
  const mlSup = Curriculum.chapterVisibility('maths/more-or-less.html', stage8Store);
  assert.equal(mlSup.status, 'active', 'Superseded chapter must stay active until parent clicks Retire');
  assert.equal(mlSup.autoStatus, 'active');
  assert.equal(mlSup.readyToRetire, true);
  assert.ok(mlSup.retireReason.includes('Addition Stage 8+'));
  assert.equal(Curriculum.chapterVisibility('maths/place-value.html', stage8Store).status, 'active');

  // Ladder expert needs a later check (checkedAt) AND 0 open focus areas to surface readyToRetire (RULES.md §11)
  const oneDayExpert = {
    results: [],
    settings: {
      'progress:maths/addition.html': {
        data: { v: 3, level: 12, expert: true, mem: { numbers: { days: ['2026-12-18'] } }, focus: {} }
      }
    }
  };
  assert.equal(Curriculum.chapterVisibility('maths/addition.html', oneDayExpert).readyToRetire, false);

  const focusOpenExpert = {
    results: [],
    settings: {
      'progress:maths/addition.html': {
        data: {
          v: 3, level: 12, expert: true,
          expertAt: '2026-12-17', checkedAt: '2026-12-18',
          mem: { numbers: { days: ['2026-12-17', '2026-12-18'] } },
          focus: { bonds: { active: true } }
        }
      }
    }
  };
  assert.equal(Curriculum.chapterVisibility('maths/addition.html', focusOpenExpert).readyToRetire, false);

  // Played on many days but no check after becoming expert: not yet
  const noLaterCheck = {
    results: [],
    settings: {
      'progress:maths/addition.html': {
        data: {
          v: 4, level: 12, expert: true, expertAt: '2026-12-18',
          mem: { numbers: { days: ['2026-12-10', '2026-12-14', '2026-12-18'] } },
          focus: {}
        }
      }
    }
  };
  assert.equal(Curriculum.chapterVisibility('maths/addition.html', noLaterCheck).readyToRetire, false);

  const multiDayClearExpert = {
    results: [],
    settings: {
      'progress:maths/addition.html': {
        data: {
          v: 4, level: 12, expert: true, expertAt: '2026-12-17', checkedAt: '2026-12-18',
          mem: { numbers: { days: ['2026-12-17', '2026-12-18'] } },
          focus: { bonds: { active: false } }
        }
      }
    }
  };
  const addReady = Curriculum.chapterVisibility('maths/addition.html', multiDayClearExpert);
  assert.equal(addReady.status, 'active');
  assert.equal(addReady.readyToRetire, true);
  assert.ok(addReady.retireReason.includes('later day'));

  // Knowledge deck with all cards mastered surfaces readyToRetire while staying active
  const allPlanets = {};
  PlanetsData.BODIES.forEach((b) => { allPlanets[b.id] = { box: 3, t: 3, f: 3 }; });
  const deckStore = {
    results: [],
    settings: { 'progress:science/planets.html': { data: { kind: 'deck', cards: allPlanets } } }
  };
  const planetsVis = Curriculum.chapterVisibility('science/planets.html', deckStore);
  assert.equal(planetsVis.status, 'active');
  assert.equal(planetsVis.readyToRetire, true);
  assert.ok(planetsVis.retireReason.includes('All 10 cards mastered'));

  // Parent overrides win cleanly: retired hides completely, legacy 'completed' maps cleanly to 'retired'
  const overrideStore = {
    results: [],
    settings: {
      'chapters:overrides': {
        'maths/place-value.html': 'active',
        'maths/more-or-less.html': 'retired',
        'maths/subtraction.html': 'completed',
        'maths/uk-coins.html': 'locked'
      }
    }
  };
  assert.equal(Curriculum.chapterVisibility('maths/place-value.html', overrideStore).status, 'active');
  const mlRet = Curriculum.chapterVisibility('maths/more-or-less.html', overrideStore);
  assert.equal(mlRet.status, 'retired');
  assert.equal(mlRet.override, 'retired');

  const subLegacy = Curriculum.chapterVisibility('maths/subtraction.html', overrideStore);
  assert.equal(subLegacy.status, 'retired', 'Legacy completed override must normalize cleanly to retired');
  assert.equal(subLegacy.override, 'retired');

  assert.equal(Curriculum.chapterVisibility('maths/uk-coins.html', overrideStore).status, 'locked');

  const secVis = Curriculum.sectionVisibility([
    { page: 'maths/place-value.html' },
    { page: 'maths/more-or-less.html' },
    { page: 'maths/subtraction.html' },
    { page: 'maths/uk-coins.html' }
  ], overrideStore);
  assert.equal(secVis.active.length, 1);
  assert.equal(secVis.retired.length, 2);
  assert.equal(secVis.locked.length, 1);
});

/* =========================================================================
   9. NEW VISUAL CHAPTERS: PLACE VALUE, UK COINS & LIVING THINGS HABITATS
   ========================================================================= */
test('PlaceValueData generates valid puzzles and SVGs across all 6 stages and steps', () => {
  const PV = require('../maths/place-value-data.js');
  assert.equal(PV.STAGES.length, 6);
  assert.equal(PV.STAGES[5].fluent, true);

  for (let si = 0; si < PV.STAGES.length; si++) {
    for (let st = 0; st < PV.STAGES[si].steps.length; st++) {
      const it = PV.makeItem(si, st, () => 0.42);
      assert.ok(it.prompt && it.skill && it.effort >= 50);
      if (it.choices) {
        assert.ok(it.choices.includes(it.answer), `Choices include answer for ${it.stageId}`);
        assert.equal(new Set(it.choices).size, it.choices.length, `Unique choices for ${it.stageId}`);
      }
    }
  }
  assert.ok(PV.base10SVG(2, 4, 7).startsWith('<svg'));
  assert.ok(PV.barModelSVG(50, 20, 30, 'partB', false).startsWith('<svg'));
});

test('CoinsData: 8 UK coins, 29 main stages and 11 of coin sums, and every puzzle can be solved', () => {
  const CD = require('../maths/coins-data.js');
  assert.deepEqual(CD.COINS.map((c) => c.value), [1, 2, 5, 10, 20, 50, 100, 200]);
  assert.deepEqual(CD.STAGES.map((s) => !!s.side), Array(29).fill(false).concat(Array(11).fill(true)), 'the main path first, then the side path');
  assert.equal(CD.formatMoney(5), '5p');
  assert.equal(CD.formatMoney(100), '£1');
  assert.equal(CD.formatMoney(105), '£1.05');
  for (let si = 0; si < CD.STAGES.length; si++) {
    const s = CD.STAGES[si];
    assert.ok(s.intro && s.show.length && s.steps.length === 3, `${s.id} teaches before it asks`);
    for (let st = 0; st < s.steps.length; st++) for (let n = 0; n < 60; n++) {
      const it = CD.makeItem(si, st), at = `${s.id} step ${st + 1}: ${it.prompt}`;
      assert.ok(it.prompt && it.skill && it.tip, at);
      if (it.options) assert.ok(it.options.some((o) => o[0] === it.answer) && new Set(it.options.map((o) => o[1])).size === it.options.length, at);
      if (it.jars) assert.ok(it.jars.some((j) => j.id === it.answer) && it.jars.every((j) => j.amount >= it.price), at);
      if (it.kind === 'cardok') assert.equal(it.from >= it.price, it.answer === 1, at);
      if (it.receipts) assert.ok(!it.receipts.includes(it.list.lines[it.answer]) && it.receipts.length === it.list.lines.length - 1, at);
      if (it.choices) assert.ok(it.choices.includes(it.answer) && new Set(it.choices).size === 4, at);
      if (it.kind === 'enough') assert.equal(it.have >= it.price, it.answer === 1, at);
      if (it.target != null) assert.equal(CD.sum(CD.fewest(it.target - CD.sum(it.start), it.trayCoins)), it.target - CD.sum(it.start), at);
      if (it.kind === 'till') assert.ok(it.answer > it.price && (it.notes || it.answer - it.price < 100), at);
      if (it.kind === 'same') assert.ok(CD.fewest(it.target, it.trayCoins.filter((v) => v < it.target)).length, at);
      if (it.kind === 'budget') assert.ok(CD.sum(it.shelf.map((x) => x.price).sort((a, b) => a - b).slice(0, it.need)) <= it.max, at);
    }
  }
});

test('CoinRoute: coin sums never hold the main path up, and one saved record keeps both', () => {
  const CD = require('../maths/coins-data.js'), CR = require('../maths/uk-coins/route.js'), Ladder = require('../kit/ladder.js');
  let rec = null, day = 0, seed = 11;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const make = (r) => CR.create({ Ladder, stages: CD.STAGES, random, activity: 'maths/uk-coins.html', today: () => new Date(Date.UTC(2027, 0, 1 + day)).toISOString().slice(0, 10),
    storage: { load: () => r || (rec && JSON.parse(JSON.stringify(rec))), save: (d) => { rec = JSON.parse(JSON.stringify(d)); } } });
  let sums = 0;
  for (day = 0; day < 60; day++) {                          // right nearly always on the main path, never on a sum
    const g = make();
    for (let k = 0; k < 200; k++) {
      const p = g.next();
      if (p.card === 'end') { g.newSitting(); break; }
      if (p.card) { if (p.stage) g.shown(p); continue; }
      if (g.isSums(p)) sums++;
      g.result(p, !g.isSums(p) && random() < 0.93, { support: 'none' });
    }
  }
  assert.ok(sums >= 9, 'coin sums were offered');
  assert.equal(rec.expert, true, 'the main path was finished');
  assert.equal(rec.sums.sid, 'count-same');
  const rep = Curriculum.summarizeGame('maths/uk-coins.html', { results: [], settings: { 'progress:maths/uk-coins.html': { data: rec } } });
  assert.equal(rep.mainTotal, 29);
  assert.equal(rep.stages.find((s) => s.id === 'life-tricks').passed, true);
  assert.equal(rep.stages.find((s) => s.id === 'match-coin').can, 'put each coin back in its own place', 'the report says what he can do');
  assert.equal(rep.stages.find((s) => s.id === 'count-same').can, '');
  assert.equal(rep.stages.find((s) => s.id === 'count-same').passed, false, 'finishing the main path does not pass the sums');
  const T = require('../maths/uk-coins/trip-data.js');      // shopping trips: a path of their own that opens as he goes along
  const mk = (r) => CR.create({ Ladder, stages: CD.STAGES, trips: T.STAGES, random, activity: 'maths/uk-coins.html', storage: { load: () => r, save: (d) => { rec = JSON.parse(JSON.stringify(d)); } } });
  let g = mk({ v: 4, route: 2, level: 1, sid: 'match-coin', step: 0, seen: [], solved: 3, mem: {}, skills: {}, focus: {} });
  assert.equal(g.trip.open(), 0, 'not before he can pay');
  g = mk({ v: 4, route: 2, level: 8, sid: 'next-pound', step: 0, seen: ['next-pound'], solved: 60, mem: {}, skills: {}, focus: {} });
  assert.equal(g.trip.open(), 1);
  for (let k = 0; k < 8; k++) { const p = g.trip.next(); if (p.card) { g.shown(p); continue; } assert.equal(p.stage, g.tripFrom + 1); g.trip.result(p, true, { support: 'none' }); }
  g.trip.leave();
  assert.equal(rec.trip.sid, 'trip-pence', 'clean trips move the trips on'); assert.equal(rec.sid, 'next-pound', 'and nothing else');
  assert.ok(rec.mem['trip-one'].t >= 3); assert.ok(g.trip.next().held, 'the next level waits for the main path');
  const rt = Curriculum.summarizeGame('maths/uk-coins.html', { results: [], settings: { 'progress:maths/uk-coins.html': { data: rec } } });
  assert.equal(rt.stages.find((s) => s.id === 'trip-one').passed, true); assert.equal(rt.stages.find((s) => s.id === 'trip-pence').passed, false); assert.equal(rt.mainTotal, 29);
  mk(rec).moveTo(g.tripFrom + 3); assert.equal(mk(rec).trip.open(), 3, 'a grown-up can open any level');
  make({ v: 4, level: 9, sid: 'pay-exact', step: 1, seen: [], solved: 40, mem: { 'count-small': { box: 2, t: 9, f: 8 } }, skills: {}, focus: {} }).save();
  assert.equal(rec.sid, 'meet-notes', 'an older record goes to the first main stage he has not done');
  assert.equal(rec.sums.sid, 'pay-exact');
  assert.ok(rec.mem['count-small']);
  const from2 = (o) => { make(Object.assign({ v: 4, route: 2, step: 1, seen: [], solved: 40, mem: { card: { box: 2, t: 9, f: 8 } }, skills: {}, focus: {} }, o)).save(); return rec; };
  assert.equal(from2({ sid: 'card' }).sid, 'best-buy', 'before “Money you can’t see”, the better buy came after the card');
  assert.equal(from2({ sid: 'best-buy' }).sid, 'bank-in'); assert.equal(from2({ sid: 'best-buy', expert: true }).expert, false); assert.ok(rec.mem.card);
  assert.equal(from2({ sid: 'basket' }).sid, 'basket');
  const from3 = (o) => from2(Object.assign({ route: 3 }, o));
  assert.equal(from3({ sid: 'bank-check', expert: true }).sid, 'life-earn', 'an expert from before “Money in my life” goes on with it'); assert.equal(rec.expert, false);
  assert.equal(from3({ sid: 'card' }).sid, 'card');
  const h = make({ v: 4, route: 4, sid: 'basket', step: 0, seen: [], solved: 9, mem: {}, skills: {}, focus: {}, home: { pay: 'magic', hide: [1, 7], own: [{ id: 'milk', price: 155 }, { id: 'x' }], jobs: { sort: '2027-01-02' } } });
  assert.deepEqual(h.home, { own: [{ id: 'milk', price: 155 }], pay: 'both', hide: [1], calc: false, jobs: { sort: '2027-01-02' } }, 'odd choices are dropped');
  h.setHome({ calc: true }); assert.equal(rec.home.calc, true); assert.equal(rec.home.own.length, 1); h.restart(); assert.equal(rec.home.own.length, 1, 'starting again keeps the grown-up’s choices');
  assert.ok(h.passed('match-coin') === false && make({ v: 4, route: 4, sid: 'basket', step: 0, seen: [], solved: 9, mem: {}, skills: {}, focus: {} }).passed('next-pound'));
});

test('CoinTrip: the family’s own list and the way he pays are kept to', () => {
  const T = require('../maths/uk-coins/trip-data.js'), CD = require('../maths/coins-data.js');
  const own = [{ id: 'milk', price: 155 }, { id: 'bread', price: 200 }, { id: 'cheese', price: 349 }, { id: 'cake', price: 1000 }];
  assert.equal(T.street(1, 0).shops.length, 3, 'no list, no shop');
  ['both', 'cash', 'card'].forEach((pay) => {
    T.setHome({ own, pay });
    assert.equal(T.street(1, 0).shops.length, 4);
    for (let level = 1; level <= 5; level++) for (const step of [0, 1]) for (const shop of ['mine', 'corner']) for (let n = 0; n < 60; n++) {
      const parts = T.build(level, step, shop), kinds = parts.map((p) => p.kind), at = `${pay} ${level} ${shop} ${kinds}`;
      if (pay === 'card') assert.ok(!kinds.includes('next') && kinds.includes('bytap'), at);
      if (pay === 'cash') assert.ok(!kinds.includes('bytap'), at);
      const last = parts[parts.length - 2]; if (last.change && !kinds.includes('putback')) assert.ok(CD.sum(last.change) === last.back, at);
      if (shop === 'mine') parts.filter((p) => p.goods).forEach((p) => p.goods.forEach((g) => { const o = own.find((x) => x.id === g.id); if (o) assert.equal(g.price, o.price, 'his real price: ' + at); }));
    }
  });
  T.setHome({ own: [], pay: 'both' });
  CD.hide([1, 2]);
  for (let n = 0; n < 200; n++) assert.ok(!T.build(2, 0, 'corner').some((p) => p.change && p.change.some((v) => v < 5)));
  CD.hide([]);
});

test('CoinTrip: every trip can be done, with prices, money and change that are right', () => {
  const CD = require('../maths/coins-data.js'), T = require('../maths/uk-coins/trip-data.js');
  let no = 0, all = 0;
  T.STAGES.slice(0, 3).forEach((s, i) => s.steps.forEach((sp, step) => T.SHOPS.forEach((shop) => {
    for (let n = 0; n < 150; n++) {
      const parts = T.build(i + 1, step, shop.id), by = (p) => parts.find((x) => x.part === p), at = `${s.id} ${shop.id} ${by('enough').prompt}`;
      assert.deepEqual(['shop'].concat(parts.map((p) => p.part)), T.plan(i + 1), 'always the same order');
      const { list, price } = parts[0], find = by('find'), en = by('enough'), pay = by('pay'), take = by('take');
      assert.equal(list.length, sp.n, at); assert.equal(CD.sum(list.map((g) => g.price)), price, at);
      assert.ok(find.goods.length > list.length && find.goods.every((g) => T.GOODS[g.id].shops.includes(shop.id) && g.price > 0), at);
      assert.equal(en.have >= price, en.answer === 1, at); all++; if (!en.answer) no++;
      const paid = pay.answer;
      if (pay.kind === 'next') assert.ok(pay.own.length * 100 >= paid && paid - price < 100 && (sp.whole ? paid === price : paid > price), at);
      else assert.ok(pay.coins.includes(paid) && paid > price && pay.coins.every((v) => v <= price || v >= paid), at);
      assert.equal(CD.sum(take.change), paid - price, at);
      if (sp.calc) assert.equal(Math.round(eval(T.keys(list).slice(0, -1).join('')) * 100), price, at);
    }
  })));
  assert.ok(no / all > 0.12 && no / all < 0.35, 'sometimes there is not enough: ' + no / all);
  // levels 4 and 5: what he puts back or swaps changes the rest of the trip, and he can always pay
  const total = (l) => CD.sum(l.map((g) => g.price)), seen = {};
  const ends = (tail, list, money) => {
    const pay = tail.filter((p) => p.part === 'pay'), take = tail.find((p) => p.part === 'take'), note = pay.find((p) => p.kind === 'find');
    assert.equal(take.price, total(list)); assert.ok(pay.length && total(list) <= money.have, 'he can pay');
    assert.equal(CD.sum(take.change), note ? note.answer - total(list) : 0); if (note) assert.ok(note.coins.includes(note.answer) && note.answer >= total(list));
  };
  [4, 5].forEach((level) => T.STAGES[level - 1].steps.forEach((sp, step) => T.SHOPS.forEach((shop) => {
    for (let n = 0; n < 150; n++) {
      let parts = T.build(level, step, shop.id); parts.forEach((p) => { seen[p.tag || p.kind] = 1; });
      const sold = parts.find((p) => p.tag === 'sold'), back = parts.find((p) => p.tag === 'back'), { money, list } = parts[0];
      if (sold) {
        const other = sold.goods.find((g) => !list.includes(g)), now = T.swapped(sold, other.id);
        assert.ok(now.length === list.length && now.includes(other) && !now.some((g) => g.id === sold.sold)); ends(T.afterList(sold, now), now, money);
      } else if (back) {
        const ok = list.filter((g) => T.backWorks(back, g.id)); assert.ok(total(list) > money.have && ok.length, 'one thing put back is enough');
        ok.forEach((g) => ends(T.finish(back, T.without(back, g.id)), T.without(back, g.id), money));
      } else ends(parts, list, money);
    }
  })));
  ['sold', 'fail', 'back', 'bytap', 'find'].forEach((k) => assert.ok(seen[k], k));
});

test('HabitatsData provides 12 UK/world nature cards, valid SVGs, and balanced deck questions', () => {
  const HD = require('../science/habitats-data.js');
  assert.equal(HD.CARDS.length, 12);
  HD.CARDS.forEach((c) => {
    assert.ok(HD.cardSVG(c.id).startsWith('<svg'));
    const qVis = HD.buildQuestion(c.id, () => 0.2);
    const qClue = HD.buildQuestion(c.id, () => 0.8);
    assert.equal(qVis.showArt, true);
    assert.equal(qClue.showArt, false);
    assert.equal(qVis.options.length, 4);
    assert.equal(qClue.options.length, 4);
    assert.ok(qVis.options.some((o) => o.id === c.id));
    assert.ok(qClue.options.some((o) => o.id === c.id));
  });
});

/* =========================================================================
   10. PER-GAME WARM VOICE PACK INTEGRITY (science, geography; the maths apps have Ollie's voice: tools/check-voice.mjs)
   ========================================================================= */
test('Per-game warm British voice packs exist and have valid manifests and MP3 sprites', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const packsToCheck = [
    { dir: 'science/audio', minClips: 30 },
    { dir: 'geography/audio', minClips: 18 }
  ];
  for (const p of packsToCheck) {
    const fullDir = path.join(process.cwd(), p.dir);
    const manifest = JSON.parse(fs.readFileSync(path.join(fullDir, 'manifest.json'), 'utf8'));
    assert.equal(manifest.v, 2);
    assert.ok(Object.keys(manifest.sprites).length >= p.minClips, `${p.dir} clip count >= ${p.minClips}`);
    for (const file of manifest.packs) {
      const fPath = path.join(fullDir, file);
      assert.ok(fs.existsSync(fPath) && fs.statSync(fPath).size > 20_000, `${p.dir}/${file} valid MP3`);
    }
  }
});

/* =========================================================================
   11. DUAL-LAYER UK CURRICULUM & AUTISM EDUCATION TRUST (AET) BLUEPRINT
   ========================================================================= */
test('Curriculum.validateBlueprint verifies all UK objective codes, AET branches, pathways and DAG prereqs', () => {
  const res = Curriculum.validateBlueprint();
  assert.equal(res.ok, true, `Blueprint errors: ${res.errors.join('; ')}`);
  assert.equal(Curriculum.AET_BRANCHES.length, 8);
  assert.equal(Curriculum.PFA_PILLARS.length, 4);
  assert.ok(Object.keys(Curriculum.OBJECTIVES).length >= 30);

  // Key Stage 3 (Y7–Y9) effort carries on cleanly above Y6
  const y6 = StarsCore.effortFor({ band: 'y6' });
  const y7 = StarsCore.effortFor({ band: 'y7' });
  const y8 = StarsCore.effortFor({ band: 'y8' });
  assert.ok(y6 < y7 && y7 < y8, `Expected y6 (${y6}) < y7 (${y7}) < y8 (${y8})`);
});

test('Curriculum.summarizeHub computes 8-branch AET Independence Profile & cross-chapter progression graph', () => {
  const today = new Date().toISOString().slice(0, 10);
  const store = {
    v: 1,
    results: [
      {
        activity: 'maths/uk-coins.html',
        finishedAt: today + 'T10:00:00Z',
        total: 6,
        score: 5,
        items: [
          { type: 'Recognising UK coins', firstTry: true, stageId: 'spot-coin' },
          { type: 'Recognising UK coins', firstTry: true, stageId: 'spot-coin' },
          { type: 'Counting coins', firstTry: true, stageId: 'count-small' },
          { type: 'Counting coins', firstTry: true, stageId: 'count-small' },
          { type: 'Counting coins', firstTry: true, stageId: 'count-small' },
          { type: 'Counting coins', firstTry: false, stageId: 'count-small' }
        ]
      }
    ],
    settings: {
      sensory: { voiceRate: 0.85, readingRuler: true, sittingLength: 8 },
      'plan:today': { date: today, steps: [{ activity: 'maths/uk-coins.html', title: 'UK Coins', done: true }, { activity: 'maths/addition.html', title: 'Addition', done: false }] },
      'progress:maths/addition.html': {
        data: { v: 3, level: 6, step: 0, sid: 'counton', skills: { count: { f: 8, t: 8 }, put5: { f: 8, t: 8 } } }
      },
      'progress:maths/uk-coins.html': {
        data: {
          v: 3, level: 3, step: 0, sid: 'pay-exact',
          mem: {
            'spot-coin': { box: 3, t: 8, f: 8, days: ['2026-12-17', today], recent: [1, 1, 1, 1, 1, 1, 1, 1] },
            'count-small': { box: 2, t: 6, f: 5, days: ['2026-12-18', today], recent: [1, 1, 1, 1, 1, 0] }
          }
        }
      }
    }
  };

  const hub = Curriculum.summarizeHub(store);
  assert.equal(hub.aetProfile.length, 8);

  const indep = hub.aetProfile.find((b) => b.id === 'aet-indep');
  assert.ok(indep && indep.stage.rank >= 2, 'UK Coins progress should advance AET Independence branch');

  const sensory = hub.aetProfile.find((b) => b.id === 'aet-sensory');
  assert.equal(sensory.stage.code, 'achieved', 'Active sensory accommodations must not downgrade aet-sensory independence');
  assert.ok(sensory.supportNote.includes('0.85× calm voice') && sensory.supportNote.includes('reading ruler') && sensory.supportNote.includes('8-item sittings'));

  const flex = hub.aetProfile.find((b) => b.id === 'aet-flex');
  assert.ok(flex.supportNote.includes('Now & Next active'));

  // Place Value should appear as newly unlocked via Addition Stage 6 in the progression graph
  assert.ok(hub.progression.edges.length >= 6);
  assert.ok(hub.progression.readyNext.some((r) => r.activity === 'maths/place-value.html'));
});

test('Curriculum.summarizeAET reports all sensory accommodations neutrally without downgrading independence', () => {
  const allSupports = { voiceRate: 0.85, sittingLength: 5, calmVisuals: true, spaciousText: true, readingRuler: true };
  // Before any hub use -> nyd, noting supports ready
  const beforeUse = Curriculum.summarizeHub({ v: 1, results: [], settings: { sensory: allSupports } });
  const sensBefore = beforeUse.aetProfile.find((b) => b.id === 'aet-sensory');
  assert.equal(sensBefore.stage.code, 'nyd');
  assert.ok(sensBefore.supportNote.includes('0.85× calm voice') && sensBefore.supportNote.includes('5-item sittings'));

  // Once child is using the hub -> achieved with neutral access supports note
  const activeUse = Curriculum.summarizeHub({
    v: 1,
    results: [{
      activity: 'maths/addition.html',
      finishedAt: '2026-12-18T10:00:00Z',
      total: 5,
      score: 5,
      items: [{ type: 'Counting', firstTry: true }]
    }],
    settings: { sensory: allSupports }
  });
  const sensAfter = activeUse.aetProfile.find((b) => b.id === 'aet-sensory');
  assert.equal(sensAfter.stage.code, 'achieved');
  assert.ok(sensAfter.supportNote.includes('active access supports'));
  assert.ok(sensAfter.supportNote.includes('extra-calm visuals') && sensAfter.supportNote.includes('spacious reading text'));
});

/* =========================================================================
   12. BASELINE VS NOW & WEEKLY LEARNING STORY ENGINE
   ========================================================================= */
test('Ladder v3 & createDeck automatically record baseline and firstAt/passedAt/masteredAt milestone dates', () => {
  let day = '2026-12-10';
  const store = memStorage();
  const lad = Ladder.create({ stages: makeStages(), storage: store, today: () => day });

  // Pass Stage 1 cleanly through its steps (decline optional jump challenge so Stage 1 itself completes)
  for (let i = 0; i < 20 && lad.stage === 1; i++) {
    const p = lad.next();
    if (p.card) { lad.shown(p); continue; }
    lad.result(p, p.challenge ? false : true);
    if (lad.sitting() >= 10) lad.newSitting();
  }

  assert.equal(lad.stage, 2, 'Should advance cleanly to Stage 2');
  assert.ok(lad.state.baseline && lad.state.baseline.at === '2026-12-10' && lad.state.baseline.stage === 1);
  assert.equal(lad.state.mem.s1.firstAt, '2026-12-10');
  assert.equal(lad.state.mem.s1.passedAt, '2026-12-10');

  // Review Stage 1 on a later day -> reaches box >= 3 across 2 days -> stamps masteredAt
  day = '2026-12-14';
  lad.result({ stage: 1, step: 2, review: true }, true);
  assert.equal(lad.state.mem.s1.masteredAt, '2026-12-14');

  // Reloading preserves baseline and milestone dates
  const lad2 = Ladder.create({ stages: makeStages(), storage: store, today: () => day });
  assert.equal(lad2.state.baseline.at, '2026-12-10');
  assert.equal(lad2.state.mem.s1.passedAt, '2026-12-10');
  assert.equal(lad2.state.mem.s1.masteredAt, '2026-12-14');

  // Deck stamps baseline, firstAt, knownAt, masteredAt
  const deckStore = memStorage();
  const deck = Ladder.createDeck({
    items: [{ id: 'earth', name: 'Earth' }, { id: 'mars', name: 'Mars' }],
    storage: deckStore,
    today: () => day
  });
  deck.result({ item: { id: 'earth', name: 'Earth' } }, true); // box 1
  deck.result({ item: { id: 'earth', name: 'Earth' } }, true); // box 2 -> knownAt
  deck.result({ item: { id: 'earth', name: 'Earth' } }, true); // box 3 -> masteredAt
  assert.equal(deck.state.baseline.at, '2026-12-14');
  assert.equal(deck.state.cards.earth.firstAt, '2026-12-14');
  assert.equal(deck.state.cards.earth.knownAt, '2026-12-14');
  assert.equal(deck.state.cards.earth.masteredAt, '2026-12-14');
});

test('Curriculum.learningStory & captureBaseline summarize Started vs Now, Newly Learned, Struggling, and Teach Next accurately', () => {
  // 1. Clean empty state
  const emptyStory = Curriculum.learningStory({ v: 1, results: [], settings: {} }, { window: 'week', today: '2026-12-19' });
  assert.equal(emptyStory.learned.length, 0);
  assert.equal(emptyStory.baselineCompare.length, 0);
  assert.ok(emptyStory.headline.includes('No sessions recorded yet'));

  // 2. Populated 2-week journey
  const store = {
    v: 1,
    results: [
      {
        activity: 'maths/addition.html',
        finishedAt: '2026-12-08T10:00:00Z',
        total: 6, score: 4,
        items: [
          { type: 'Count & join', firstTry: true },
          { type: 'Count & join', firstTry: true },
          { type: 'Count & join', firstTry: false },
          { type: 'Count & join', firstTry: true },
          { type: 'Count & join', firstTry: false },
          { type: 'Count & join', firstTry: true }
        ]
      },
      {
        activity: 'maths/addition.html',
        finishedAt: '2026-12-17T10:00:00Z',
        total: 6, score: 6,
        items: [
          { type: 'Make 10', firstTry: true },
          { type: 'Make 10', firstTry: true },
          { type: 'Make 10', firstTry: true },
          { type: 'Make 10', firstTry: true },
          { type: 'Make 10', firstTry: true },
          { type: 'Make 10', firstTry: true }
        ]
      },
      {
        activity: 'writing/describing-studio.html',
        finishedAt: '2026-12-18T11:00:00Z',
        total: 5, score: 3,
        items: [
          { type: 'Two describing words', firstTry: false, stageId: 'two', errorType: 'word-order', prompt: 'the soft little cat' },
          { type: 'Two describing words', firstTry: false, stageId: 'two', errorType: 'word-order', prompt: 'the muddy brown dog' },
          { type: 'Opposites', firstTry: true, stageId: 'opposites' },
          { type: 'Opposites', firstTry: true, stageId: 'opposites' },
          { type: 'Opposites', firstTry: true, stageId: 'opposites' }
        ]
      }
    ],
    settings: {
      'baseline:v1': {
        startedAt: '2026-12-08',
        label: 'Initial starting point',
        games: {
          'maths/addition.html': { at: '2026-12-08', stage: 1, sid: 'count', band: 'pre-ks', masteredCount: 0, independence: 'emerging' },
          'writing/describing-studio.html': { at: '2026-12-08', stage: 4, sid: 'transform', band: 'y1', masteredCount: 3, independence: 'emerging' }
        }
      },
      'progress:maths/addition.html': {
        data: {
          v: 3, level: 7, sid: 'counton20', step: 0,
          mem: {
            count: { box: 3, t: 8, f: 8, days: ['2026-12-08', '2026-12-10'], recent: [1, 1, 1, 1, 1, 1], firstAt: '2026-12-08', passedAt: '2026-12-08', masteredAt: '2026-12-10' },
            counton: { box: 2, t: 10, f: 9, days: ['2026-12-16', '2026-12-17'], recent: [1, 1, 1, 1, 1, 1, 1, 1, 1, 0], firstAt: '2026-12-16', passedAt: '2026-12-17' }
          },
          focus: {
            put10: { active: false, reason: 'Slipped earlier', since: '2026-12-11', clearedAt: '2026-12-16' }
          }
        }
      },
      'progress:writing/describing-studio.html': {
        data: {
          v: 3, level: 8, sid: 'detective', step: 0,
          mem: {
            opposites: { box: 3, t: 10, f: 9, days: ['2026-12-14', '2026-12-18'], recent: [1, 1, 1, 1, 1, 1, 1, 1, 1, 0], firstAt: '2026-12-14', passedAt: '2026-12-18', masteredAt: '2026-12-18' },
            two: { box: 1, t: 12, f: 5, days: ['2026-12-18'], recent: [0, 1, 0, 0, 1, 0], firstAt: '2026-12-15' }
          },
          focus: {
            two: { active: true, reason: 'Tricky branch — kept in priority practice', since: '2026-12-18' }
          }
        }
      }
    }
  };

  const weekStory = Curriculum.learningStory(store, { window: 'week', today: '2026-12-19' });
  assert.equal(weekStory.windowStats.activeDays, 2);
  assert.equal(weekStory.windowStats.tried, 11);
  assert.ok(weekStory.windowStats.accuracyDelta > 0, 'Accuracy improved vs prior week');
  assert.ok(weekStory.learned.some((x) => x.kind === 'focus-cleared'), 'Cleared focus area should appear in Newly Learned');
  assert.ok(weekStory.learned.some((x) => x.activity === 'maths/addition.html' && x.kind === 'stage'), 'Newly passed Addition stage appears in This Week');
  assert.ok(!weekStory.learned.some((x) => x.name === 'Count together (up to 5)'), 'Old Dec 8 pass should not appear in 7-day window');

  // Since Start includes baseline comparison & earlier passes
  const fullStory = Curriculum.learningStory(store, { window: 'since-baseline', today: '2026-12-19' });
  const addRow = fullStory.baselineCompare.find((r) => r.activity === 'maths/addition.html');
  assert.ok(addRow && addRow.stagesGained >= 6 && addRow.bandImproved, 'Addition should show +6 stages & Pre-KS -> Y1 jump');

  // Struggling includes Describing Studio 'two' with real prompt examples
  const struggle = weekStory.struggling.find((s) => s.activity === 'writing/describing-studio.html');
  assert.ok(struggle && struggle.examples.length >= 1, 'Struggling should include concrete prompt examples');

  // Next to Teach surfaces actionable upcoming skills & newly unlocked Place Value
  assert.ok(weekStory.nextToTeach.length >= 2);
  assert.ok(weekStory.nextToTeach.some((n) => n.activity === 'maths/place-value.html' || n.activity === 'writing/describing-studio.html'));

  // captureBaseline freezes current state cleanly for a new term
  const snap = Curriculum.captureBaseline(store, { label: 'Spring term', today: '2026-12-19' });
  assert.equal(snap.startedAt, '2026-12-19');
  assert.equal(snap.games['maths/addition.html'].stage, 7);
});

/* =========================================================================
   13. SYNC CODE BANKING/MERGE, IMPULSIVE NON-DOUBLE-COUNT & KIT HELPERS
   ========================================================================= */
test('HubCore.encodeSyncCode banks sittings beyond 250 into stars:bank without losing stars', () => {
  const HubCore = require('../kit/hub-core.js');
  const results = [];
  for (let i = 0; i < 270; i++) {
    const d = new Date(Date.UTC(2026, 0, 1 + i)).toISOString();
    results.push({ activity: 'maths/addition.html', title: 'Addition', score: 2, total: 10, adds: true, finishedAt: d });
  }
  const store = { v: 1, results, settings: { sensory: { voiceRate: 0.85, calmVisuals: true } } };
  const code = HubCore.encodeSyncCode(store);
  const dec = HubCore.decodeSyncCode(code);
  assert.equal(dec.ok, true);
  assert.equal(dec.data.results.length, 250);
  const bank = dec.data.settings['stars:bank']['maths/addition.html'];
  assert.ok(bank, 'Dropped 20 sittings must be banked into stars:bank');
  assert.equal(bank.times, 20);
  assert.equal(bank.sum, 40);
  assert.equal(bank.adds, true);
  const keptStars = dec.data.results.reduce((s, r) => s + r.score, 0);
  assert.equal(bank.sum + keptStars, 540, 'Total stars across banked + kept must equal original 540');
});

test('Curriculum.summarizeGame does not double-count impulsive taps logged in both results and ladder progress', () => {
  const store = {
    v: 1,
    results: [
      {
        activity: 'maths/addition.html',
        finishedAt: '2026-12-18T10:00:00Z',
        total: 5, score: 3,
        items: [
          { type: 'Counting', firstTry: true },
          { type: 'Counting', firstTry: true },
          { type: 'Counting', firstTry: true },
          { type: 'Counting', firstTry: false, impulsive: true },
          { type: 'Counting', firstTry: false, impulsive: true }
        ]
      }
    ],
    settings: {
      'progress:maths/addition.html': {
        rounds: 5,
        data: { v: 3, level: 2, sid: 'put5', impulsiveCount: 2, mem: {} }
      }
    }
  };
  const rep = Curriculum.summarizeGame('maths/addition.html', store);
  assert.equal(rep.impulsiveTotal, 2, 'Should take max(results, prog.impulsiveCount) = 2 instead of summing to 4');
});

/* =========================================================================
   14. LADDER v4 6-LEARNER SIMULATION, SETTLED BASELINE, STAIRS VS SIDE-BY-SIDE & FIRe-LITE
   ========================================================================= */
function makeAdditionStages() {
  return Curriculum.game('maths/addition.html').stages.map((s) => ({
    id: s.id,
    name: s.name,
    branch: s.branch,
    encompasses: s.encompasses,
    steps: [{}, {}, {}]
  }));
}

test('Ladder v4 Learner 1 (Complete Beginner): stays safely at Stage 1 and settles Baseline at Stage 1 after 2 misses', () => {
  const lad = Ladder.create({
    stages: makeAdditionStages(),
    storage: memStorage(),
    today: () => '2026-12-18'
  });
  assert.equal(lad.state.placing, true);
  assert.equal(lad.state.baseline, null, 'Baseline must not lock on Question 1');

  // First item right -> still placing, baseline still null
  const p1 = lad.next();
  if (p1.card) lad.shown(p1);
  const q1 = lad.next();
  lad.result(q1, true);
  assert.equal(lad.state.placing, true);
  assert.equal(lad.state.baseline, null);

  // Two misses on Stage 1 -> locks baseline cleanly at Stage 1
  for (let i = 0; i < 2; i++) {
    const p = lad.next();
    if (p.card) { lad.shown(p); i--; continue; }
    lad.result(p, false);
  }
  assert.equal(lad.stage, 1);
  assert.equal(lad.state.placing, false);
  assert.ok(lad.state.baseline && lad.state.baseline.stage === 1 && lad.state.baseline.sid === 'count');
});

test('Ladder v4 Learner 2 (Capable child knowing Stages 1-5): climbs via 1-stage peeks (~5 items/stage), never skips a stage, locks Baseline at Stage 5, and logs 0 fake learned stages', () => {
  const stages = makeAdditionStages();
  const storage = memStorage();
  const lad = Ladder.create({
    stages,
    storage,
    today: () => '2026-12-18'
  });

  const visitedStages = new Set([1]);
  let itemsPlayed = 0;

  // Child knows Stages 1..5 cleanly, and misses Stage 6 peek (their real learning frontier is Stage 5)
  for (let safety = 0; safety < 80; safety++) {
    const p = lad.next();
    if (p.card === 'end') { lad.newSitting(); continue; }
    if (p.card) { lad.shown(p); continue; }
    visitedStages.add(p.stage);
    itemsPlayed++;
    if (p.peek) {
      // Never leaps more than 1 stage ahead
      assert.equal(p.stage, lad.stage + 1, 'Placement peeks must only ever be 1 stage ahead');
    }
    const knows = p.stage <= 5;
    lad.result(p, knows);
    if (!lad.state.placing) break;
  }

  assert.equal(lad.state.placing, false, 'Placement should settle when Stage 6 peek is missed');
  assert.equal(lad.stage, 5, 'Should settle cleanly at Stage 5');
  assert.ok(lad.state.baseline && lad.state.baseline.stage === 5 && lad.state.baseline.sid === 'one');
  // Never skipped any stage 1..5
  for (let n = 1; n <= 5; n++) assert.ok(visitedStages.has(n), `Must visit Stage ${n} without skipping`);
  assert.ok(itemsPlayed <= 28, `Capable child should place to Stage 5 smoothly in ~20-25 items (got ${itemsPlayed})`);

  // Verify Curriculum.learningStory reports 0 fake stages learned during placement
  // even if a legacy auto-captured Stage 1 baseline:v1 existed from the same day!
  const store = {
    v: 1,
    results: [{
      activity: 'maths/addition.html',
      finishedAt: '2026-12-18T10:00:00Z',
      total: itemsPlayed,
      score: itemsPlayed - 1,
      items: [{ type: 'Counting', firstTry: true }]
    }],
    settings: {
      'baseline:v1': {
        startedAt: '2026-12-18',
        label: 'Initial starting point',
        games: { 'maths/addition.html': { at: '2026-12-18', stage: 1, sid: 'count', band: 'pre-ks', masteredCount: 0 } }
      },
      'progress:maths/addition.html': { data: storage.load() }
    }
  };
  const story = Curriculum.learningStory(store, { window: 'since-baseline', today: '2026-12-18' });
  const addLearned = story.learned.filter((x) => x.activity === 'maths/addition.html');
  assert.equal(addLearned.length, 0, 'Placement climb must NOT report fake Newly Learned stages');
  const addRow = story.baselineCompare.find((r) => r.activity === 'maths/addition.html');
  assert.ok(addRow && addRow.startLabel.includes('Stage 5'), `Baseline should use settled Stage 5, got "${addRow && addRow.startLabel}"`);
  assert.equal(addRow.stagesGained, 0, '0 stages gained right after placement settles');
});

test('Ladder v4 Learner 3 (Spiky profile on sidetrackable stage): moves on after ~7 sticky items and loops Focus Area back every 3 items', () => {
  let day = '2026-12-18';
  const stages = Curriculum.game('writing/sentence-studio.html').stages.map((s) => ({
    id: s.id, name: s.name, branch: s.branch, sidetrackable: !!s.sidetrackable, steps: [{}, {}]
  }));
  const lad = Ladder.create({ stages, storage: memStorage(), today: () => day });
  const W = stages.findIndex((s) => s.id === 'what') + 1; // 'what' is sidetrackable: true
  lad.moveTo(W);
  lad.state.seen = stages.slice(0, W).map((_, i) => i + 1);

  let stickyItems = 0;
  for (let safety = 0; safety < 40 && lad.stage === W; safety++) {
    const p = lad.next();
    if (p.card === 'end') { lad.newSitting(); continue; }
    if (p.card) { lad.shown(p); continue; }
    if (p.stage === W && !p.warm && !p.review) {
      stickyItems++;
      lad.result(p, stickyItems % 3 === 0);
    } else {
      lad.result(p, true);
    }
  }
  assert.equal(lad.stage, W + 1, 'Sidetrackable stage moves on to the next one after sticky items');
  assert.ok(stickyItems >= 7 && stickyItems <= 9, `Should sidetrack around 7 items (got ${stickyItems})`);
  assert.ok(lad.state.focus.what && lad.state.focus.what.active, 'The stage is flagged as active Focus Area');

  // Show the next stage's intro, then after 3 items on it, Focus Area loops back
  const intro = lad.next();
  if (intro.card) lad.shown(intro);
  lad.state.sinceReview = 3;
  const rev = lad.next();
  assert.equal(rev.review, true);
  assert.equal(rev.focus, true);
  assert.equal(rev.stage, W);
});

test('Ladder v4 Learner 4 (Stuck on a Stair): NEVER advances, drops to step 0 scaffolding, raises stuckAlert surfaced in Parent Report, and clears on recovery', () => {
  const stages = makeAdditionStages(); // All Addition stages are Stairs (sidetrackable: false)
  const storage = memStorage();
  const lad = Ladder.create({ stages, storage, today: () => '2026-12-18' });
  lad.moveTo(2); // Stage 2: put5 (hard Stair)
  lad.state.step = 1;
  lad.state.seen = [1, 2];

  // 12 items at low accuracy (~25%)
  let stage2Items = 0;
  let sawReplay = false;
  for (let safety = 0; safety < 45 && stage2Items < 12; safety++) {
    const p = lad.next();
    if (p.card === 'end') { lad.newSitting(); continue; }
    if (p.card === 'again') { sawReplay = true; lad.shown(p); continue; }
    if (p.card) { lad.shown(p); continue; }
    if (p.stage === 2 && !p.warm && !p.review) {
      stage2Items++;
      lad.result(p, stage2Items % 4 === 0);
    } else {
      lad.result(p, true);
    }
  }

  assert.equal(lad.stage, 2, 'Hard Stair must NEVER push forward to Stage 3');
  assert.equal(lad.step, 0, 'Must step down to step 0 maximum visual scaffolding');
  assert.equal(sawReplay, true, '3 misses in a row should replay Watch-me demo once');
  assert.ok(lad.state.stuckAlert && lad.state.stuckAlert.sid === 'put5', 'Must record stuckAlert after 8+ sticky items');

  // Verify Parent Report surfaces stuckAlert + homeTip
  const store = { v: 1, results: [], settings: { 'progress:maths/addition.html': { data: storage.load() } } };
  const rep = Curriculum.summarizeGame('maths/addition.html', store);
  assert.ok(rep.stuckAlert && rep.stuckAlert.sid === 'put5' && rep.stuckAlert.homeTip.length > 10);
  const story = Curriculum.learningStory(store, { window: 'week', today: '2026-12-18' });
  const stuckItem = story.struggling.find((s) => s.kind === 'stuck' && s.activity === 'maths/addition.html');
  assert.ok(stuckItem && stuckItem.homeTip.length > 10, 'Learning Story must surface stuck coaching alert with homeTip');

  // Recovery: clean answers restore recent accuracy >= 75% (or pass the stage) and clear stuckAlert automatically
  for (let k = 0; k < 30 && lad.state.stuckAlert; k++) {
    const p = lad.next();
    if (p.card === 'end') { lad.newSitting(); continue; }
    if (p.card) { lad.shown(p); continue; }
    lad.result(p, true);
  }
  assert.equal(lad.state.stuckAlert, null, 'stuckAlert should clear automatically once accuracy recovers >= 75%');
});

test('Ladder v4 Learner 5 (Prompt-dependent child): prompted answers earn 75% effort, do not advance mastery/peeks, and trigger calm promptNote', () => {
  // StarsCore effort check
  const indepY1 = StarsCore.effortFor({ band: 'y1', support: 'none' });
  const promptedY1 = StarsCore.effortFor({ band: 'y1', support: 'prompted' });
  assert.equal(indepY1, 60);
  assert.equal(promptedY1, 45, 'Prompted answer earns 75% calm effort (60 * 0.75 = 45)');

  const storage = memStorage();
  const lad = Ladder.create({ stages: makeAdditionStages(), storage, today: () => '2026-12-18' });
  const intro = lad.next();
  if (intro.card) lad.shown(intro);

  for (let i = 0; i < 6; i++) {
    const p = lad.next();
    if (p.card === 'end') { lad.newSitting(); continue; }
    if (p.card) { lad.shown(p); continue; }
    const out = lad.result(p, true, { support: 'prompted' });
    assert.equal(out.prompted, true);
  }

  assert.equal(lad.stage, 1, 'Prompted answers must not advance stage');
  assert.equal(lad.step, 0, 'Prompted answers must not advance step');
  assert.equal(lad.state.chal, null, 'Prompted answers must not trigger placement peeks');
  assert.equal(lad.state.mem.count.prompted, 6, 'Prompted count tracked in st.mem[sid]');

  const rep = Curriculum.summarizeGame('maths/addition.html', {
    v: 1, results: [], settings: { 'progress:maths/addition.html': { data: storage.load() } }
  });
  assert.equal(rep.totalPrompted, 6);
  assert.ok(rep.promptNote.includes('6 items with a gentle clue'), 'Parent Report should surface gentle promptNote');
});

test('Ladder v4 Learner 6 (Random/rapid tapper): impulsive taps earn 0 effort stars and leave stage/accuracy uncorrupted', () => {
  assert.equal(StarsCore.effortFor({ band: 'y1', impulsive: true }), 0);
  const lad = Ladder.create({ stages: makeAdditionStages(), storage: memStorage(), today: () => '2026-12-18' });
  const intro = lad.next();
  if (intro.card) lad.shown(intro);

  for (let i = 0; i < 10; i++) {
    const p = lad.next();
    if (p.card) { lad.shown(p); continue; }
    lad.result(p, true, { impulsive: true });
  }
  assert.equal(lad.stage, 1);
  assert.equal(lad.step, 0);
  assert.equal(lad.state.impulsiveCount, 10);
  assert.equal(lad.state.mem.count.t, 0, 'Impulsive taps must not pollute accuracy tried count');
  assert.equal(lad.state.mem.count.f, 0, 'Impulsive taps must not pollute accuracy first-try count');
  assert.equal(lad.state.mem.count.recent.length, 0, 'Impulsive taps must not pollute recent accuracy window');
  assert.equal(lad.state.mem.count.impulsive, 10, 'Impulsive taps tracked separately');
});

test('Ladder v4 FIRe-lite (encompasses): pushes non-focus earlier stage due date +14 days and NEVER pushes active Focus Area', () => {
  const day = '2026-12-10';
  const stages = makeAdditionStages(); // put10 encompasses ['put5'], counton20 encompasses ['counton', 'one']
  const lad = Ladder.create({ stages, storage: memStorage(), today: () => day });

  lad.state.mem.counton = { box: 2, due: '2026-12-11', t: 8, f: 8, days: ['2026-12-09'], recent: [1, 1, 1, 1], slips: 0 };
  lad.state.mem.one = { box: 1, due: '2026-12-10', t: 8, f: 4, days: ['2026-12-09'], recent: [0, 1, 0, 1], slips: 1 };
  // Flag 'one' as an active Focus Area; keep 'counton' clean
  lad.flagFocus('one', 'Needs extra practice');

  // Clean review of Stage 7 (counton20) triggers encompasses -> counton pushed +14d (2026-12-24), 'one' untouched!
  lad.result({ stage: 7, step: 2, review: true }, true);
  assert.equal(lad.state.mem.counton.due, '2026-12-24', 'Non-focus encompassed stage pushed +14 days');
  assert.equal(lad.state.mem.one.due, '2026-12-10', 'Active Focus Area must NEVER be pushed out by encompasses');
});

test('Curriculum.learningStory shows "Finding starting level…" while a ladder game is still placing', () => {
  const store = {
    v: 1,
    results: [{
      activity: 'maths/addition.html',
      finishedAt: '2026-12-18T10:00:00Z',
      total: 3, score: 3,
      items: [{ type: 'Counting', firstTry: true }]
    }],
    settings: {
      'progress:maths/addition.html': {
        data: { v: 4, sid: 'put5', level: 2, step: 1, placing: true, baseline: null, mem: {} }
      }
    }
  };
  const rep = Curriculum.summarizeGame('maths/addition.html', store);
  assert.equal(rep.placing, true);
  assert.ok(rep.headline.includes('Finding starting level'));

  const story = Curriculum.learningStory(store, { window: 'week', today: '2026-12-18' });
  const row = story.baselineCompare.find((r) => r.activity === 'maths/addition.html');
  assert.ok(row && row.placing === true);
  assert.equal(row.startLabel, 'Finding starting level…');
  assert.equal(row.gainText, 'Finding starting level…');
  assert.equal(row.hasGain, false);
});

/* =========================================================================
   15. KIT/STORE.JS: ATOMIC TRANSACT, COMPACTION, ANALYTICS REBUILD & IMPORT
   ========================================================================= */
test('Store.transact() performs atomic updates, compacts past MAX_RESULTS/KEEP_ITEMS, and preserves stars:bank totals', () => {
  const mem = Store.makeMemoryStorage();
  const st = Store.create(mem);

  // Seed 1525 sittings (each adds: true with score: 2 -> expected total = 3050 stars)
  st.transact((data) => {
    for (let i = 0; i < 1525; i++) {
      const ts = new Date(Date.UTC(2026, 0, 1, 0, i, 0)).toISOString();
      data.results.push({
        activity: 'maths/addition.html',
        session: 'sess-' + i,
        finishedAt: ts,
        score: 2,
        total: 5,
        adds: true,
        items: [{ type: 'Counting', firstTry: true }]
      });
    }
    data.settings['stars:effort'] = 45;
  });

  const saved = st.read();
  assert.equal(saved.results.length, Store.MAX_RESULTS, 'Compacts results[] down to MAX_RESULTS (1500)');
  assert.equal(saved.settings['stars:effort'], 45, 'Atomic transact preserves setting mutations');

  // Oldest 25 sittings folded cleanly into stars:bank
  const bank = saved.settings['stars:bank']['maths/addition.html'];
  assert.ok(bank && bank.times === 25 && bank.sum === 50 && bank.adds === true);

  // Only the newest KEEP_ITEMS (600) results retain raw items[]
  const withItems = saved.results.filter((r) => Array.isArray(r.items));
  assert.equal(withItems.length, Store.KEEP_ITEMS, 'Retains raw items[] only on newest KEEP_ITEMS (600) sittings');
  assert.equal(saved.results[0].items, undefined, 'Older retained sitting strips raw items[]');

  // Star summary includes both banked (50) and live (1500 * 2 = 3000) -> exact 3050 stars
  const sum = st.starSummary();
  assert.equal(sum.total, 3050);
  assert.equal(sum.acts['maths/addition.html'].stars, 3050);
  assert.equal(sum.acts['maths/addition.html'].times, 1525);
});

test('Store.removeResult() removes sitting and rebuilds analytics:v1 cleanly without wiping compacted activities', () => {
  const mem = Store.makeMemoryStorage();
  const st = Store.create(mem);

  st.transact((data) => {
    // Real sitting for Addition: 3 clean items
    data.results.push({
      activity: 'maths/addition.html',
      session: 'real-1',
      finishedAt: '2026-12-18T10:00:00.000Z',
      score: 2,
      total: 3,
      adds: true,
      items: [
        { type: 'Make 10', firstTry: true },
        { type: 'Make 10', firstTry: true },
        { type: 'Make 10', firstTry: true }
      ]
    });
    // Adult test sitting for Addition: 2 wrong items with errorType
    data.results.push({
      activity: 'maths/addition.html',
      session: 'test-2',
      finishedAt: '2026-12-19T09:00:00.000Z',
      score: 1,
      total: 2,
      adds: true,
      items: [
        { type: 'Make 10', firstTry: false, errorType: 'test-miss', prompt: '7 + 3' },
        { type: 'Make 10', firstTry: false, errorType: 'test-miss', prompt: '6 + 4' }
      ]
    });
    // Sole test sitting on a fresh game (Time Studio)
    data.results.push({
      activity: 'maths/time-studio.html',
      session: 'time-test',
      finishedAt: '2026-12-19T09:05:00.000Z',
      score: 1,
      total: 2,
      adds: true,
      items: [{ type: 'O-clock', firstTry: false, errorType: 'clock-test', prompt: '3:00' }]
    });
    // Older compacted activity (Patterns) with NO raw items[] left, only historical analytics
    data.results.push({
      activity: 'maths/patterns.html',
      session: 'old-1',
      finishedAt: '2026-10-01T10:00:00.000Z',
      score: 5,
      total: 10,
      adds: true
    });
    data.settings['analytics:v1'] = {
      'maths/addition.html': {
        days: ['2026-12-18', '2026-12-19'],
        weekly: { '2026-12-14': { t: 5, f: 3, imp: 0 } },
        skills: { 'Make 10': { t: 5, f: 3, recent: [1, 1, 1, 0, 0], hints: 0, imp: 0, msSum: 0, msCount: 0 } },
        errors: [{ at: '2026-12-19T09:00:00.000Z', skill: 'Make 10', errorType: 'test-miss', prompt: '7 + 3' }]
      },
      'maths/time-studio.html': {
        days: ['2026-12-19'],
        weekly: { '2026-12-14': { t: 1, f: 0, imp: 0 } },
        skills: { 'O-clock': { t: 1, f: 0, recent: [0], hints: 0, imp: 0, msSum: 0, msCount: 0 } },
        errors: [{ at: '2026-12-19T09:05:00.000Z', skill: 'O-clock', errorType: 'clock-test', prompt: '3:00' }]
      },
      'maths/patterns.html': {
        days: ['2026-10-01'],
        weekly: { '2026-09-28': { t: 10, f: 9, imp: 0 } },
        skills: { 'ABAB': { t: 10, f: 9, recent: [1, 1, 1], hints: 0, imp: 0, msSum: 0, msCount: 0 } },
        errors: []
      }
    };
  });

  // Delete the adult test sitting from Addition
  assert.equal(st.removeResult('maths/addition.html', 'test-2'), true);
  assert.equal(st.removeResult('maths/addition.html', 'non-existent'), false);

  const after1 = st.read();
  assert.equal(st.starSummary().acts['maths/addition.html'].stars, 2);
  const addAn = after1.settings['analytics:v1']['maths/addition.html'];
  assert.equal(addAn.skills['Make 10'].t, 3, 'Ghost test items removed from analytics:v1');
  assert.equal(addAn.skills['Make 10'].f, 3, 'Accuracy rebuilt cleanly to 3/3');
  assert.equal(addAn.errors.length, 0, 'Ghost test errors cleared');
  assert.deepEqual(addAn.days, ['2026-12-18'], 'Ghost test day removed');

  // Delete the sole sitting from Time Studio -> analytics entry removed completely
  assert.equal(st.removeResult('maths/time-studio.html', 'time-test'), true);
  const after2 = st.read();
  assert.equal(after2.settings['analytics:v1']['maths/time-studio.html'], undefined, 'Empty activity analytics deleted');

  // Compacted Patterns analytics remains preserved even on a full rebuildAnalytics(data)
  Store.rebuildAnalytics(after2);
  assert.equal(after2.settings['analytics:v1']['maths/patterns.html'].skills['ABAB'].t, 10, 'Compacted itemless activity preserves older analytics');
});

test('Store.importData() merges settings cleanly and normalizes legacy completed overrides to retired', () => {
  const mem = Store.makeMemoryStorage();
  const st = Store.create(mem);

  st.transact((data) => {
    data.results.push({
      activity: 'maths/addition.html',
      session: 's1',
      finishedAt: '2026-12-10T10:00:00.000Z',
      score: 3,
      total: 5,
      adds: true
    });
    data.settings['progress:maths/addition.html'] = { by: 'stars.js', rounds: 10, level: 2 };
    data.settings['stars:effort'] = 30;
    data.settings.sensory = { voiceRate: 1, sittingLength: 10 };
  });

  const backup = {
    app: 'learning-hub',
    version: 1,
    data: {
      v: 1,
      results: [
        { activity: 'maths/addition.html', session: 's1', finishedAt: '2026-12-10T10:05:00.000Z', score: 4, total: 6, adds: true },
        { activity: 'maths/subtraction.html', session: 's2', finishedAt: '2026-12-12T10:00:00.000Z', score: 5, total: 8, adds: true }
      ],
      settings: {
        'progress:maths/addition.html': { by: 'stars.js', rounds: 25, level: 4 },
        'stars:effort': 75,
        sensory: { voiceRate: 0.85, sittingLength: 8, readingRuler: true },
        'plan:today': { date: '2026-12-19', steps: [{ activity: 'maths/addition.html', title: 'Addition', done: false }] },
        'chapters:overrides': {
          'maths/more-or-less.html': 'completed',
          'maths/place-value.html': 'active',
          'maths/uk-coins.html': 'locked'
        }
      }
    }
  };

  assert.equal(st.importData({ bad: true }), -1);
  const added = st.importData(backup);
  assert.equal(added, 1, 'Adds only new session while updating newer copy of s1');

  const merged = st.read();
  assert.equal(merged.results.length, 2);
  assert.equal(st.starSummary().total, 9, '4 (updated s1) + 5 (new s2) = 9 stars');
  assert.equal(merged.settings['progress:maths/addition.html'].rounds, 25);
  assert.equal(merged.settings['stars:effort'], 75);
  assert.equal(merged.settings.sensory.voiceRate, 0.85);
  assert.equal(merged.settings.sensory.readingRuler, true);
  assert.equal(merged.settings['plan:today'].steps.length, 1);
  assert.equal(merged.settings['chapters:overrides']['maths/more-or-less.html'], 'retired', 'Legacy completed override normalized to retired');
  assert.equal(merged.settings['chapters:overrides']['maths/place-value.html'], 'active');
  assert.equal(merged.settings['chapters:overrides']['maths/uk-coins.html'], 'locked');
});

test('Store testing-mode overlay isolates writes in memory without polluting underlying storage', () => {
  const mem = Store.makeMemoryStorage();
  const st = Store.create(mem);

  st.saveResult({ activity: 'maths/addition.html', session: 'real', finishedAt: '2026-12-18T10:00:00.000Z', score: 3, total: 5, adds: true });
  assert.equal(st.starSummary().total, 3);

  assert.ok(st.setTesting(60) > Date.now());
  assert.equal(st.isTesting(), true);

  // Writes during testing mode stay in memory overlay only
  st.saveResult({ activity: 'maths/addition.html', session: 'temp', finishedAt: '2026-12-19T10:00:00.000Z', score: 10, total: 10, adds: true });
  assert.equal(st.starSummary().total, 13, 'Testing session sees in-memory overlay');

  // Turning testing off discards overlay and restores untouched storage
  assert.equal(st.setTesting(0), 0);
  assert.equal(st.isTesting(), false);
  assert.equal(st.starSummary().total, 3, 'Underlying storage was never polluted during testing');
});

/* =========================================================================
   9. PHASE 1 + PHASE 2 AUDIT POLISH TESTS
   ========================================================================= */

test('Ladder v4 keeps placing=true across a 100%-accurate Sitting 1 when a next peekable stage exists', () => {
  const stages = [
    { id: 's1', name: 'Stage 1', steps: 2 },
    { id: 's2', name: 'Stage 2', steps: 2 },
    { id: 's3', name: 'Stage 3', steps: 2 },
    { id: 's4', name: 'Stage 4', steps: 2 }
  ];
  const lad = Ladder.create({
    stages,
    storage: memStorage(),
    today: () => '2026-12-19',
    rules: { sitting: 8, peekAfter: 3, peekNeed: 4 }
  });
  assert.equal(lad.state.placing, true);
  assert.equal(lad.state.baseline, null);

  // Sitting 1: 3 clean on Stage 1 + 4 clean peeks on Stage 2 (slides to Stage 2) + 1 clean on Stage 2 = 8 items, 100% clean
  let answered = 0;
  let lastStage = 1;
  while (answered < 8) {
    const plan = lad.next();
    if (plan.card) { lad.shown(plan); continue; }
    lastStage = plan.stage;
    lad.result(plan, true);
    answered++;
  }
  assert.equal(lastStage, 2);
  assert.equal(lad.stage, 2);
  assert.equal(lad.state.placing, true, '100% accurate sitting with next stage peekable stays placing into Sitting 2');
  assert.equal(lad.state.baseline, null, 'Baseline not prematurely locked at Stage 2');

  // Sitting 2: 2 more clean on Stage 2 -> peeks Stage 3 -> misses Stage 3 peek -> friction settles Baseline at Stage 2
  lad.newSitting();
  for (let i = 0; i < 2; i++) {
    let p = lad.next();
    while (p.card) { lad.shown(p); p = lad.next(); }
    lad.result(p, true);
  }
  let peek3 = lad.next();
  while (peek3.card) { lad.shown(peek3); peek3 = lad.next(); }
  assert.equal(peek3.stage, 3);
  assert.equal(peek3.peek, true);
  lad.result(peek3, false);

  assert.equal(lad.stage, 2);
  assert.equal(lad.state.placing, false, 'Friction on Stage 3 peek settles placement');
  assert.ok(lad.state.baseline && lad.state.baseline.stage === 2, 'Baseline settles cleanly at Stage 2');
});

test('Ladder v4 settles baseline cleanly on prompted peek, manual moveTo, and fluent wait gate (while restart resets placing)', () => {
  const stages = [
    { id: 's1', name: 'Stage 1', steps: 2 },
    { id: 's2', name: 'Stage 2', steps: 2 },
    { id: 's3', name: 'Stage 3', steps: 2 }
  ];

  // A. Prompted answer during active placement peek -> returns calmly to Stage 1 and settles baseline
  const ladA = Ladder.create({
    stages,
    storage: memStorage(),
    today: () => '2026-12-19',
    rules: { sitting: 10, peekAfter: 2, peekNeed: 3 }
  });
  for (let i = 0; i < 2; i++) {
    let p = ladA.next();
    while (p.card) { ladA.shown(p); p = ladA.next(); }
    ladA.result(p, true);
  }
  let peekPlan = ladA.next();
  while (peekPlan.card) { ladA.shown(peekPlan); peekPlan = ladA.next(); }
  assert.equal(peekPlan.stage, 2);
  assert.equal(peekPlan.peek, true);
  ladA.result(peekPlan, true, { support: 'prompted' });

  assert.equal(ladA.stage, 1, 'Prompted peek returns cleanly to Stage 1');
  assert.equal(ladA.state.chal, null, 'Prompted peek clears active challenge');
  assert.equal(ladA.state.placing, false, 'Prompted peek settles placement');
  assert.ok(ladA.state.baseline && ladA.state.baseline.stage === 1, 'Baseline locked at Stage 1');
  let nextAfterPrompt = ladA.next();
  while (nextAfterPrompt.card) { ladA.shown(nextAfterPrompt); nextAfterPrompt = ladA.next(); }
  assert.equal(nextAfterPrompt.stage, 1, 'Peeks paused for rest of sitting after prompted peek');
  assert.ok(!nextAfterPrompt.peek);

  // B. Manual moveTo(3) during placement settles baseline to Stage 3; restart() resets placing=true and baseline=null
  const ladB = Ladder.create({ stages, storage: memStorage(), today: () => '2026-12-19' });
  assert.equal(ladB.state.placing, true);
  ladB.moveTo(3);
  assert.equal(ladB.stage, 3);
  assert.equal(ladB.state.placing, false, 'Manual moveTo settles placement');
  assert.ok(ladB.state.baseline && ladB.state.baseline.stage === 3);

  ladB.restart();
  assert.equal(ladB.stage, 1);
  assert.equal(ladB.state.placing, true, 'restart() restores placing=true');
  assert.equal(ladB.state.baseline, null, 'restart() clears baseline');

  // C. Entering st.wait = true (before a fluent stage) while placing=true settles baseline
  const fluentStages = [
    { id: 'f1', name: 'Core', steps: 1, gateNeed: 5 },
    { id: 'f2', name: 'Fluent stretch', steps: 1, fluent: true }
  ];
  const ladC = Ladder.create({
    stages: fluentStages,
    storage: memStorage(),
    today: () => '2026-12-19',
    rules: { sitting: 10 }
  });
  for (let i = 0; i < 5; i++) {
    let p = ladC.next();
    while (p.card) { ladC.shown(p); p = ladC.next(); }
    ladC.result(p, true);
  }
  assert.equal(ladC.state.wait, true, 'Waits at fluent boundary until multi-day fluency');
  assert.equal(ladC.state.placing, false, 'Entering fluent wait gate settles placement');
  assert.ok(ladC.state.baseline && ladC.state.baseline.stage === 1);
});

test('Prompted and assisted items stay out of independent accuracy across StarsCore, Store, and Curriculum (surviving compaction)', () => {
  // 1. StarsCore.effortFor
  const indepEffort = StarsCore.effortFor({ band: 'y1', support: 'none' });
  const promptedEffort = StarsCore.effortFor({ band: 'y1', support: 'prompted' });
  const assistedEffort = StarsCore.effortFor({ band: 'y1', support: 'assisted' });
  assert.ok(indepEffort > 0);
  assert.equal(assistedEffort, 0, 'Assisted (modeled/shown answer) earns 0 effort');
  assert.equal(promptedEffort, Math.round(indepEffort * 0.75), 'Prompted keeps 0.75x calm effort');

  // 2. Store.rebuildAnalytics routes prompted/assisted to prompted counters without touching t/f/recent/errors
  const today = new Date().toISOString().slice(0, 10);
  const data = {
    v: 1,
    results: [
      {
        activity: 'maths/addition.html',
        session: 'mix-1',
        finishedAt: today + 'T10:00:00.000Z',
        score: 2,
        total: 7,
        adds: true,
        items: [
          { type: 'Make 10', firstTry: true, stageId: 'make10' },
          { type: 'Make 10', firstTry: false, stageId: 'make10', errorType: 'off-by-one', prompt: '7 + 3' },
          { type: 'Make 10', firstTry: true, support: 'prompted', stageId: 'make10' },
          { type: 'Make 10', firstTry: true, support: 'prompted', stageId: 'make10' },
          { type: 'Make 10', firstTry: true, support: 'prompted', stageId: 'make10' },
          { type: 'Make 10', firstTry: true, support: 'prompted', stageId: 'make10' },
          { type: 'Make 10', firstTry: false, support: 'assisted', stageId: 'make10', errorType: 'modeled', prompt: '6 + 4' }
        ]
      }
    ],
    settings: {}
  };
  Store.rebuildAnalytics(data, 'maths/addition.html');
  const an = data.settings['analytics:v1']['maths/addition.html'];
  const sk = an.skills['Make 10'];
  assert.equal(sk.t, 2, 'Only independent items count toward tried (t)');
  assert.equal(sk.f, 1, 'Only independent first-try items count toward first (f)');
  assert.deepEqual(sk.recent, [1, 0], 'Prompted/assisted excluded from sk.recent');
  assert.equal(sk.prompted, 5, 'Both prompted and assisted tracked in sk.prompted');
  assert.equal(an.errors.length, 1, 'Assisted miss excluded from independent error log');
  const wkKey = Object.keys(an.weekly)[0];
  assert.equal(an.weekly[wkKey].t, 2);
  assert.equal(an.weekly[wkKey].f, 1);
  assert.equal(an.weekly[wkKey].prompted, 5);

  // 3. Curriculum.summarizeGame / summarizeHub / learningStory before AND after compaction
  const repBefore = Curriculum.summarizeGame('maths/addition.html', data);
  assert.equal(repBefore.allTimePct, 50, 'Independent accuracy is 1/2 = 50%');
  assert.equal(repBefore.recentPct, 50);
  assert.equal(repBefore.totalPrompted, 5);
  assert.ok(repBefore.promptNote && repBefore.promptNote.includes('5'));

  const hubBefore = Curriculum.summarizeHub(data);
  assert.equal(hubBefore.weekTried, 2, 'summarizeHub excludes prompted/assisted from weekTried');
  assert.equal(hubBefore.weekFirst, 1, 'summarizeHub excludes prompted/assisted from weekFirst');

  const storyBefore = Curriculum.learningStory(data, { window: 'week', today });
  assert.equal(storyBefore.windowStats.tried, 2, 'learningStory excludes prompted/assisted from independent item total');
  assert.equal(storyBefore.windowStats.first, 1);

  // Strip raw items[] to simulate Store compaction past KEEP_ITEMS
  const compacted = JSON.parse(JSON.stringify(data));
  delete compacted.results[0].items;
  const repAfter = Curriculum.summarizeGame('maths/addition.html', compacted);
  assert.equal(repAfter.allTimePct, 50, 'Independent accuracy survives compaction');
  assert.equal(repAfter.totalPrompted, 5, 'Prompted count survives compaction via analytics:v1');
  assert.ok(repAfter.promptNote && repAfter.promptNote.includes('5'), 'promptNote survives compaction');
});

test('Store.importData() adopts newer manual term baseline (protecting against older auto baseline) and rebuilds merged analytics', () => {
  const mem = Store.makeMemoryStorage();
  const st = Store.create(mem);

  // Device A: older auto baseline + Sitting 1 (2/2 independent)
  st.transact((data) => {
    data.results.push({
      activity: 'maths/addition.html',
      session: 'devA-1',
      finishedAt: '2026-12-14T10:00:00.000Z',
      score: 2,
      total: 2,
      adds: true,
      items: [
        { type: 'Make 10', firstTry: true },
        { type: 'Make 10', firstTry: true }
      ]
    });
    data.settings['baseline:v1'] = {
      startedAt: '2026-12-01',
      label: 'First recorded session',
      games: {
        'maths/addition.html': { at: '2026-12-01', stage: 1, stageName: 'Add to 5' }
      }
    };
    Store.rebuildAnalytics(data, 'maths/addition.html');
  });

  // Device B backup: newer manual term baseline + Sitting 2 (1/2 independent)
  const deviceB = {
    app: 'learning-hub',
    version: 1,
    data: {
      v: 1,
      results: [
        {
          activity: 'maths/addition.html',
          session: 'devB-1',
          finishedAt: '2026-12-16T10:00:00.000Z',
          score: 1,
          total: 2,
          adds: true,
          items: [
            { type: 'Make 10', firstTry: true },
            { type: 'Make 10', firstTry: false }
          ]
        }
      ],
      settings: {
        'baseline:v1': {
          startedAt: '2026-12-15',
          label: 'Spring term baseline',
          games: {
            'maths/addition.html': { at: '2026-12-15', manual: true, stage: 4, stageName: 'Make 10' }
          }
        },
        'analytics:v1': {
          'maths/addition.html': {
            days: ['2026-12-16'],
            weekly: { '2026-12-14': { t: 2, f: 1, imp: 0 } },
            skills: { 'Make 10': { t: 2, f: 1, recent: [1, 0], hints: 0, imp: 0, msSum: 0, msCount: 0 } },
            errors: []
          }
        }
      }
    }
  };

  assert.equal(st.importData(deviceB), 1);
  const merged = st.read();

  // Manual term baseline adopted
  const base = merged.settings['baseline:v1'];
  assert.equal(base.startedAt, '2026-12-15');
  assert.equal(base.label, 'Spring term baseline');
  assert.equal(base.games['maths/addition.html'].manual, true);
  assert.equal(base.games['maths/addition.html'].stage, 4);

  // Analytics rebuilt from BOTH Device A + Device B sittings (4 items, 3 firstTry)
  const an = merged.settings['analytics:v1']['maths/addition.html'];
  assert.equal(an.skills['Make 10'].t, 4, 'Merged analytics combines items from both devices');
  assert.equal(an.skills['Make 10'].f, 3, 'Merged analytics combines first-try accuracy from both devices');
  assert.deepEqual(an.days, ['2026-12-14', '2026-12-16']);

  // Importing an older automatic baseline from Device C must NOT overwrite the manual baseline
  const deviceC = {
    app: 'learning-hub',
    version: 1,
    data: {
      v: 1,
      results: [],
      settings: {
        'baseline:v1': {
          startedAt: '2026-11-20',
          label: 'Older auto baseline',
          games: {
            'maths/addition.html': { at: '2026-11-20', stage: 1, stageName: 'Add to 5' }
          }
        }
      }
    }
  };
  assert.equal(st.importData(deviceC), 0);
  const afterC = st.read().settings['baseline:v1'];
  assert.equal(afterC.startedAt, '2026-12-15', 'Older auto baseline does not regress manual baseline startedAt');
  assert.equal(afterC.label, 'Spring term baseline');
  assert.equal(afterC.games['maths/addition.html'].manual, true);
  assert.equal(afterC.games['maths/addition.html'].stage, 4);
});

/* =========================================================================
   14. PHASE 3 BATCH 1: HONEST PER-BAND COMPREHENSION & READING DETECTIVE
   ========================================================================= */
test('Reading Detective stories.js carries valid UK bands (y1..y4) and standardised skillTags on every question', async () => {
  const fs = await import('node:fs');
  const vm = await import('node:vm');
  const code = fs.readFileSync('reading/stories.js', 'utf8');
  const ctx = {};
  vm.runInNewContext(code + '\n;this.S = DEFAULT_STORIES;', ctx);
  const stories = ctx.S;

  assert.equal(stories.length, 100);
  const game = Curriculum.GAMES['reading/reading-detective.html'];
  assert.equal(game.kind, 'comprehension');
  assert.equal(game.storySource, 'reading/stories.js');

  const minIdx = Curriculum.bandIndex(game.range[0]);
  const maxIdx = Curriculum.bandIndex(game.range[1]);
  const validTags = new Set(['literal', 'sequence', 'feelings', 'why', 'evidence']);
  const seenBands = new Set();
  const seenTags = new Set();

  for (const s of stories) {
    assert.ok(s.band, `Story #${s.id} must have a band`);
    const bIdx = Curriculum.bandIndex(s.band);
    assert.ok(bIdx >= minIdx && bIdx <= maxIdx, `Story #${s.id} band "${s.band}" within y1..y4`);
    seenBands.add(s.band);
    assert.ok(Array.isArray(s.questions) && s.questions.length >= 3, `Story #${s.id} has questions`);
    for (const [qi, q] of s.questions.entries()) {
      assert.ok(validTags.has(q.skillTag), `Story #${s.id} q${qi} valid skillTag (got "${q.skillTag}")`);
      seenTags.add(q.skillTag);
      assert.ok(q.clueSentence >= 0 && q.clueSentence < s.sentences.length, `Story #${s.id} q${qi} valid clueSentence`);
      assert.ok(q.correct >= 0 && q.correct < q.options.length, `Story #${s.id} q${qi} valid correct index`);
    }
  }
  assert.deepEqual([...seenBands].sort(), ['y1', 'y2', 'y3', 'y4'], 'All four UK reading bands y1..y4 are honestly represented');
  assert.ok(seenTags.has('literal') && seenTags.has('sequence') && seenTags.has('feelings') && seenTags.has('why'));
});

test('Store.rebuildAnalytics() builds permanent per-band rollups excluding impulsive and prompted/assisted items', () => {
  const today = new Date().toISOString().slice(0, 10);
  const data = {
    v: 1,
    results: [
      {
        activity: 'reading/reading-detective.html',
        session: 'rd-band-test-1',
        finishedAt: today + 'T11:00:00.000Z',
        score: 3,
        total: 8,
        adds: true,
        items: [
          { type: 'Finding facts', skillTag: 'literal', band: 'y1', firstTry: true },
          { type: 'Feelings', skillTag: 'feelings', band: 'y1', firstTry: false },
          { type: 'Why & how', skillTag: 'why', band: 'y2', firstTry: true },
          { type: 'Why & how', skillTag: 'why', band: 'y2', firstTry: true, support: 'prompted' },
          { type: 'Proof sentence', skillTag: 'evidence', band: 'y2', firstTry: false, support: 'assisted' },
          { type: 'Finding facts', skillTag: 'literal', band: 'y3', firstTry: true, support: 'prompted' },
          { type: 'Why & how', skillTag: 'why', band: 'y4', firstTry: true, impulsive: true },
          { type: 'Story order', skillTag: 'sequence', band: 'y1', firstTry: true }
        ]
      }
    ],
    settings: {}
  };

  Store.rebuildAnalytics(data, 'reading/reading-detective.html');
  const bands = data.settings['analytics:v1']['reading/reading-detective.html'].bands;
  assert.ok(bands && typeof bands === 'object', 'analytics:v1[act].bands exists');

  assert.equal(bands.y1.t, 3);
  assert.equal(bands.y1.f, 2);
  assert.deepEqual(bands.y1.recent, [1, 0, 1]);
  assert.equal(bands.y1.imp, 0);
  assert.equal(bands.y1.prompted, 0);

  assert.equal(bands.y2.t, 1, 'Only independent Y2 attempt counts in t');
  assert.equal(bands.y2.f, 1);
  assert.deepEqual(bands.y2.recent, [1]);
  assert.equal(bands.y2.prompted, 2, 'Prompted and assisted Y2 items counted separately');

  assert.equal(bands.y3.t, 0, 'Prompted-only Y3 item does not inflate independent t');
  assert.equal(bands.y3.f, 0);
  assert.equal(bands.y3.prompted, 1);

  assert.equal(bands.y4.t, 0, 'Impulsive Y4 item does not inflate independent t');
  assert.equal(bands.y4.f, 0);
  assert.equal(bands.y4.imp, 1);
});

test('Curriculum.summarizeGame(reading-detective) reports honest per-band mastery (Y1 Secure, never fake Y4; Y2 Secure only at >=80% on >=6 Y2 items)', () => {
  const today = new Date().toISOString().slice(0, 10);

  // Scenario A: 10/10 independent Year 1 questions (100% accuracy) -> Year 1 Secure, NEVER fake Year 4!
  const y1Items = Array.from({ length: 10 }, (_, i) => ({
    type: i % 2 === 0 ? 'Finding facts' : 'Feelings',
    skillTag: i % 2 === 0 ? 'literal' : 'feelings',
    band: 'y1',
    firstTry: true
  }));
  const storeA = {
    v: 1,
    results: [
      {
        activity: 'reading/reading-detective.html',
        session: 'rd-y1',
        finishedAt: today + 'T09:00:00.000Z',
        score: 10,
        total: 10,
        adds: true,
        items: y1Items
      }
    ],
    settings: {}
  };
  Store.rebuildAnalytics(storeA, 'reading/reading-detective.html');

  const repA = Curriculum.summarizeGame('reading/reading-detective.html', storeA);
  assert.equal(repA.kind, 'comprehension');
  assert.equal(repA.workingBand.id, 'y1');
  assert.equal(repA.highestSecureBand.id, 'y1', '10/10 on Y1 stories must report Y1 Secure, never fake Y4');
  assert.equal(repA.bandBreakdown.length, 1);
  assert.equal(repA.bandBreakdown[0].band, 'y1');
  assert.equal(repA.bandBreakdown[0].state.code, 'secure');
  assert.ok(repA.headline.includes('Year 1'), 'Plain-English headline reflects actual Year 1 band');

  // Verify bandBreakdown and honest mastery survive compaction (raw items stripped)
  const compactedA = JSON.parse(JSON.stringify(storeA));
  delete compactedA.results[0].items;
  const repCompacted = Curriculum.summarizeGame('reading/reading-detective.html', compactedA);
  assert.equal(repCompacted.workingBand.id, 'y1');
  assert.equal(repCompacted.highestSecureBand.id, 'y1');
  assert.equal(repCompacted.bandBreakdown.length, 1);
  assert.equal(repCompacted.bandBreakdown[0].tried, 10);

  // Scenario B: Add 3 perfect Y2 questions (< 6 threshold) -> workingBand moves to Y2, highestSecureBand stays Y1
  const storeB = JSON.parse(JSON.stringify(storeA));
  storeB.results.push({
    activity: 'reading/reading-detective.html',
    session: 'rd-y2-part1',
    finishedAt: today + 'T10:00:00.000Z',
    score: 3,
    total: 3,
    adds: true,
    items: [
      { type: 'Why & how', skillTag: 'why', band: 'y2', firstTry: true },
      { type: 'Proof sentence', skillTag: 'evidence', band: 'y2', firstTry: true },
      { type: 'Finding facts', skillTag: 'literal', band: 'y2', firstTry: true }
    ]
  });
  Store.rebuildAnalytics(storeB, 'reading/reading-detective.html');
  const repB = Curriculum.summarizeGame('reading/reading-detective.html', storeB);
  assert.equal(repB.workingBand.id, 'y2', '3 independent Y2 questions sets workingBand to Y2');
  assert.equal(repB.highestSecureBand.id, 'y1', 'Only 3 Y2 questions is not yet secure (needs >= 6)');

  // Scenario C: Add 3 more Y2 questions (5/6 = 83% >= 80%) + 2 prompted/impulsive Y4 items -> Y2 Secure, NEVER Y4!
  const storeC = JSON.parse(JSON.stringify(storeB));
  storeC.results.push({
    activity: 'reading/reading-detective.html',
    session: 'rd-y2-part2',
    finishedAt: today + 'T11:00:00.000Z',
    score: 2,
    total: 5,
    adds: true,
    items: [
      { type: 'Why & how', skillTag: 'why', band: 'y2', firstTry: true },
      { type: 'Proof sentence', skillTag: 'evidence', band: 'y2', firstTry: true },
      { type: 'Story order', skillTag: 'sequence', band: 'y2', firstTry: false },
      { type: 'Why & how', skillTag: 'why', band: 'y4', firstTry: true, support: 'prompted' },
      { type: 'Finding facts', skillTag: 'literal', band: 'y4', firstTry: true, impulsive: true }
    ]
  });
  Store.rebuildAnalytics(storeC, 'reading/reading-detective.html');
  const repC = Curriculum.summarizeGame('reading/reading-detective.html', storeC);
  assert.equal(repC.workingBand.id, 'y2', 'Prompted/impulsive Y4 items do not move workingBand to Y4');
  assert.equal(repC.highestSecureBand.id, 'y2', '5/6 (83%) independent Y2 items achieves Year 2 Secure');
  assert.ok(repC.headline.includes('Year 2') && repC.headline.includes('secure up to Year 2'));
});

/* =========================================================================
   15. PHASE 3 BATCH 2: STORY TIME & SCHOOL WORK CRAYONS COMPREHENSION
   ========================================================================= */
test('Story Time registers the complete illustrated catalogue and checks the real listening band', async () => {
  const fs = await import('node:fs');
  const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
  const game = Curriculum.GAMES['story-time/story.html'];
  assert.equal(game.kind, 'comprehension');
  assert.equal(game.storiesDir, 'story-time/stories');
  assert.deepEqual(game.range, ['eyfs', 'y4']);
  const catalog = read('story-time/catalog.json');
  assert.ok(catalog.some(b=>b.id==='who-ate-the-cake' && b.band==='y1'));
  assert.ok(catalog.some(b=>b.id==='the-lighthouse-code' && b.band==='y4'));
  for (const b of catalog) {
    const story = read(game.storiesDir+'/'+b.id+'.json');
    assert.equal(story.band,read('books/'+b.id+'/book.json').band);
    assert.equal(story.questions.length,10);
    for (const q of story.questions) {
      assert.ok(['who','what','when','where','why','feelings','sequence','evidence'].includes(q.type));
      assert.equal(q.clip.length,2);
    }
  }
});

test('Story Time keeps replay-assisted answers separate across titles', () => {
  const base = 'story-time/story.html';
  const store = {v:1,settings:{},results:['who-ate-the-cake','the-lighthouse-code'].map((id,i)=>({
    activity:base+'?s='+id,session:id,finishedAt:new Date().toISOString(),score:1,total:3,adds:true,
    items:[{type:'Who',firstTry:true},{type:'Why',firstTry:false},{type:'What happened',firstTry:true,support:'prompted'}]
      .map(x=>({...x,band:i?'y4':'y1'}))
  }))};
  Store.rebuildAnalytics(store,base);
  const rep=Curriculum.summarizeGame(base,store);
  assert.equal(rep.totalTried,4);
  assert.equal(rep.totalFirst,2);
  assert.deepEqual(rep.bandBreakdown.map(b=>[b.band,b.prompted]),[['y1',1],['y4',1]]);
});

test('Curriculum.summarizeGame computes honest per-band mastery for Story Time & School Work Crayons (never inferring Y2/Y3 from EYFS/Y1)', () => {
  const today = new Date().toISOString().slice(0, 10);

  // 1. Story Time: 8/8 EYFS answers (e.g. Room on the Broom) -> EYFS Secure, NEVER fake Y2!
  const stStore = {
    v: 1,
    results: [
      {
        activity: 'story-time/story.html?s=room-on-the-broom',
        session: 'st-eyfs-1',
        finishedAt: today + 'T09:00:00.000Z',
        score: 8,
        total: 9,
        adds: true,
        items: [
          ...Array.from({ length: 8 }, (_, i) => ({
            type: i % 2 === 0 ? 'Who' : 'What happened',
            skillTag: 'literal',
            band: 'eyfs',
            firstTry: true
          })),
          // Impulsive Y2 tap must NOT inflate workingBand or highestSecureBand
          { type: 'Why', skillTag: 'why', band: 'y2', firstTry: true, impulsive: true }
        ]
      }
    ],
    settings: {}
  };
  Store.rebuildAnalytics(stStore, 'story-time/story.html');
  const stRep = Curriculum.summarizeGame('story-time/story.html', stStore);
  assert.equal(stRep.kind, 'comprehension');
  assert.equal(stRep.workingBand.id, 'eyfs');
  assert.equal(stRep.highestSecureBand.id, 'eyfs', 'EYFS Story Time perfection must report EYFS Secure, never fake Y2');
  assert.equal(stRep.bandBreakdown.length, 1);
  assert.equal(stRep.bandBreakdown[0].band, 'eyfs');
  assert.equal(stRep.bandBreakdown[0].state.code, 'secure');

  // 2. School Work Crayons Quit: 8/8 Y1 fact answers + 2 Y2 feelings (< 6 threshold) -> workingBand Y1 (since Y2 has <3), highestSecureBand Y1, NEVER fake Y3!
  const crGame = Curriculum.GAMES['school/crayons-quit.html'];
  assert.equal(crGame.kind, 'comprehension');
  assert.deepEqual(crGame.range, ['y1', 'y3']);

  const crStore = {
    v: 1,
    results: [
      {
        activity: 'school/crayons-quit.html',
        session: 'cr-y1-1',
        finishedAt: today + 'T10:00:00.000Z',
        score: 10,
        total: 11,
        adds: true,
        items: [
          ...Array.from({ length: 8 }, () => ({
            type: 'Finding facts',
            skillTag: 'literal',
            band: 'y1',
            firstTry: true
          })),
          { type: 'Feelings', skillTag: 'feelings', band: 'y2', firstTry: true },
          { type: 'Problems and fixes', skillTag: 'why', band: 'y2', firstTry: true },
          { type: 'Putting it together', skillTag: 'evidence', band: 'y3', firstTry: true, support: 'prompted' }
        ]
      }
    ],
    settings: {}
  };
  Store.rebuildAnalytics(crStore, 'school/crayons-quit.html');
  const crRep = Curriculum.summarizeGame('school/crayons-quit.html', crStore);
  assert.equal(crRep.kind, 'comprehension');
  assert.equal(crRep.workingBand.id, 'y1', '8 Y1 items vs only 2 Y2 items keeps workingBand at Y1 until >=3 Y2 items');
  assert.equal(crRep.highestSecureBand.id, 'y1', 'Never infer Y3 from Y1 fact answers or prompted Y3 item');
  assert.equal(crRep.bandBreakdown.length, 3, 'Band breakdown lists played/prompted bands in order (y1, y2, y3)');
  assert.equal(crRep.bandBreakdown[0].band, 'y1');
  assert.equal(crRep.bandBreakdown[0].state.code, 'secure');
  assert.equal(crRep.bandBreakdown[2].band, 'y3');
  assert.equal(crRep.bandBreakdown[2].tried, 0);
  assert.equal(crRep.bandBreakdown[2].prompted, 1);

  // Survives raw item compaction
  const crCompacted = JSON.parse(JSON.stringify(crStore));
  delete crCompacted.results[0].items;
  const crRepComp = Curriculum.summarizeGame('school/crayons-quit.html', crCompacted);
  assert.equal(crRepComp.highestSecureBand.id, 'y1');
  assert.equal(crRepComp.workingBand.id, 'y1');
});

test('HubCore.normalizePlan safely filters out removed games when Curriculum.GAMES is supplied', () => {
  const HubCore = require('../kit/hub-core.js');
  const today = new Date('2026-12-20T10:00:00Z');
  const stalePlan = {
    date: '2026-12-20',
    steps: [
      { activity: 'questions/ask-and-find-out.html', title: 'Ask and Find Out', emoji: '🦉', done: false },
      { activity: 'maths/addition.html', title: 'Addition', emoji: '➕', done: false }
    ]
  };
  const filtered = HubCore.normalizePlan(stalePlan, today, Curriculum.GAMES);
  assert.ok(filtered, 'Plan keeps remaining valid steps');
  assert.equal(filtered.steps.length, 1);
  assert.equal(filtered.steps[0].activity, 'maths/addition.html');

  const onlyStale = {
    date: '2026-12-20',
    steps: [{ activity: 'questions/ask-and-find-out.html', title: 'Ask and Find Out', emoji: '🦉', done: false }]
  };
  assert.equal(HubCore.normalizePlan(onlyStale, today, Curriculum.GAMES), null, 'Plan with only removed games normalizes to null');
});

/* =========================================================================
   16. PHASE 3 BATCH 3: STANDALONE PER-BAND TRACKING & PROMPTED SUPPORT
   ========================================================================= */
test('Curriculum.summarizeGame reports Patterns from its ladder (eyfs..y3), never inferring fake Y3; Tallies and Patterns are ladders', () => {
  const today = new Date().toISOString().slice(0, 10);

  // 1. Patterns (a ladder since 20 Dec 2026): 10/10 right at stage 1 -> working in Reception, NEVER fake Year 3
  const patProgress = (level, sid, t, f) => ({
    v: 1, results: [],
    settings: {
      'progress:maths/patterns.html': { data: {
        v: 4, level, sid, label: 'Stage ' + level + ' of 16', step: 0, seen: [sid],
        skills: { [sid]: { t, f } },
        mem: { [sid]: { t, f, recent: Array.from({ length: Math.min(t, 10) }, (_, i) => (i < f ? 1 : 0)), days: [today], box: 1 } },
        focus: {}, pat: { v: 6, rounds: t, stars: f, kinds: {}, met: {}, recent: [], rot: {} }
      } }
    }
  });
  const patRep = Curriculum.summarizeGame('maths/patterns.html', patProgress(1, 'copy', 10, 10));
  assert.equal(patRep.kind, 'ladder');
  assert.equal(patRep.workingBand.id, 'eyfs', '10/10 at stage 1 is Reception work, NEVER fake Year 3');
  assert.notEqual(patRep.highestSecureBand && patRep.highestSecureBand.id, 'y3');
  const cur = patRep.stages.find((st) => st.current);
  assert.equal(cur && cur.id, 'copy');

  // At stage 8 (Counting patterns) he is working at Year 2
  const patRep2 = Curriculum.summarizeGame('maths/patterns.html', patProgress(8, 'count', 4, 3));
  assert.equal(patRep2.workingBand.id, 'y2');
  assert.ok(patRep2.stages.slice(0, 7).every((st) => st.passed), 'Stages before the current one count as passed');

  // 2. Tallies & Bar Charts moved onto the shared ladder (20 Dec 2026): 8 stages, Year 2 to Year 3
  const tallyGame = Curriculum.game('maths/tally-charts.html');
  assert.equal(tallyGame.kind, 'ladder');
  assert.deepEqual(tallyGame.stages.map((st) => st.id), ['chart', 'fewest', 'fives', 'twist', 'four', 'pair', 'more', 'fewer']);
  assert.equal(tallyGame.stages[0].band, 'y2');
  assert.equal(tallyGame.stages[7].band, 'y3');

  // 3. Patterns moved onto the shared ladder (20 Dec 2026): 16 stages, Reception to Year 3
  const patGame = Curriculum.game('maths/patterns.html');
  assert.equal(patGame.kind, 'ladder');
  assert.equal(patGame.stages.length, 16);
  assert.equal(patGame.stages[0].id, 'copy');
  assert.equal(patGame.stages[0].band, 'eyfs');
  assert.equal(patGame.stages[15].id, 'machine');
  assert.equal(patGame.stages[15].band, 'y3');
});

test('Stars.win({ band: y1, support: prompted }) + ladder.result(plan, true, { support: prompted }) exclude prompted wins from independent band/stage mastery while recording prompted counts cleanly', async () => {
  const fs = await import('node:fs');
  const vm = await import('node:vm');

  // 1. Run real kit/stars.js in a minimal browser sandbox to verify Stars.win with support: 'prompted'
  const lsMap = new Map();
  const fakeLocalStorage = {
    getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
    setItem: (k, v) => lsMap.set(k, String(v)),
    removeItem: (k) => lsMap.delete(k)
  };
  const makeEl = () => ({
    style: {},
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {},
    getAttribute: () => null,
    appendChild(c) { return c; },
    addEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    attachShadow: () => ({ appendChild() {}, querySelector: () => null })
  });
  const doc = {
    readyState: 'loading',
    currentScript: { src: 'http://localhost:3000/kit/stars.js' },
    documentElement: makeEl(),
    head: makeEl(),
    body: makeEl(),
    title: 'Addition',
    getElementsByTagName: () => [{ src: 'http://localhost:3000/kit/stars.js' }],
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: makeEl,
    addEventListener() {}
  };
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    URL,
    URLSearchParams,
    setTimeout: () => 0,
    clearTimeout() {},
    localStorage: fakeLocalStorage,
    location: { href: 'http://localhost:3000/maths/addition.html', search: '', pathname: '/maths/addition.html' },
    document: doc,
    navigator: {},
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
    removeEventListener() {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  // Load real store.js + curriculum.js + stars.js into sandbox
  vm.runInNewContext(fs.readFileSync('kit/store.js', 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync('kit/curriculum.js', 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync('kit/stars.js', 'utf8'), sandbox);

  // Record 6 prompted first-try wins at band 'y1' (should NOT grant independent Y1 band mastery!)
  for (let i = 0; i < 6; i++) {
    sandbox.Stars.win('Counting on', { band: 'y1', stageId: 'counton', support: 'prompted', prompt: `5 + ${i + 1}` });
  }
  const savedStore = JSON.parse(fakeLocalStorage.getItem('learninghub:v1'));
  const analytics = savedStore.settings['analytics:v1']['maths/addition.html'];
  assert.ok(analytics && analytics.bands && analytics.bands.y1, 'Stars.win records y1 band bucket');
  assert.equal(analytics.bands.y1.t, 0, 'Prompted first-try wins must NOT increment independent band tried count');
  assert.equal(analytics.bands.y1.f, 0, 'Prompted first-try wins must NOT increment independent band firstTry count');
  assert.equal(analytics.bands.y1.prompted, 6, 'Prompted count recorded cleanly in band analytics');
  assert.equal(analytics.skills['Counting on'].t, 0, 'Prompted first-try wins do not inflate independent skill tried');
  assert.equal(analytics.skills['Counting on'].prompted, 6, 'Prompted count recorded cleanly in skill analytics');

  // 2. Verify ladder.result(plan, true, { support: 'prompted' }) never advances step/stage mastery while recording prompted count
  const stages = makeAdditionStages();
  const lad = Ladder.create({ stages, storage: memStorage(), today: () => '2026-12-20' });
  lad.moveTo(6); // Stage 6 ('counton', band y1)
  lad.state.seen = [1, 2, 3, 4, 5, 6];
  lad.state.placing = false;
  const startStep = lad.step;
  const startStage = lad.stage;

  for (let i = 0; i < 8; i++) {
    const p = lad.next();
    if (p.card === 'end') { lad.newSitting(); i--; continue; }
    if (p.card) { lad.shown(p); i--; continue; }
    lad.result(p, true, { support: 'prompted' });
  }
  assert.equal(lad.stage, startStage, 'Prompted first-try wins must NEVER advance stage mastery');
  assert.equal(lad.step, startStep, 'Prompted first-try wins must NEVER advance step mastery');
  assert.ok(lad.state.mem.counton && lad.state.mem.counton.prompted >= 6, 'Ladder stage memory tracks prompted count cleanly');
  assert.equal(lad.state.mem.counton.t || 0, 0, 'Prompted wins do not count as independent stage attempts');
});

/* =========================================================================
   PHASE 3.5 — GUIDED SESSION RUNNER (AUTO-SIZER, WEEKLY SCHEDULE, FOCUS LOCK)
   ========================================================================= */
test('Phase 3.5 HubCore.autoSizePlan & estimateUnitMinutes size finite work units cleanly by sittingLength', () => {
  const HubCore = require('../kit/hub-core.js');

  // Unit minute estimates across sitting lengths
  assert.equal(HubCore.estimateUnitMinutes('ladder', 'maths/addition.html', 10), 4);
  assert.equal(HubCore.estimateUnitMinutes('ladder', 'maths/addition.html', 8), 3);
  assert.equal(HubCore.estimateUnitMinutes('ladder', 'maths/addition.html', 5), 2);
  assert.equal(HubCore.estimateUnitMinutes('deck', 'science/planets.html', 10), 3);
  assert.equal(HubCore.estimateUnitMinutes('deck', 'science/planets.html', 8), 2.5);
  assert.equal(HubCore.estimateUnitMinutes('deck', 'science/planets.html', 5), 2);
  assert.equal(HubCore.estimateUnitMinutes('comprehension', 'story-time/story.html', 10), 9);
  assert.equal(HubCore.estimateUnitMinutes('comprehension', 'reading/reading-detective.html', 10), 5);
  assert.equal(HubCore.hrefForActivity('story-time/story.html'), 'story-time/');
  assert.equal(HubCore.hrefForActivity('maths/addition.html'), 'maths/addition.html');

  // 20m target with Addition (4m) + Story Time (9m) -> prefers adding Addition units (3 x 4m = 12m + 9m = 21m)
  const sized20 = HubCore.autoSizePlan([
    { activity: 'maths/addition.html', title: 'Addition', kind: 'ladder', emoji: '➕' },
    { activity: 'story-time/story.html', title: 'Story Time', kind: 'comprehension', emoji: '📚' }
  ], 20, { sittingLength: 10 });
  assert.equal(sized20.steps[0].targetUnits, 3);
  assert.equal(sized20.steps[1].targetUnits, 1);
  assert.equal(sized20.steps[1].href, 'story-time/');
  assert.equal(sized20.estimatedMinutes, 21);

  // Respects max 2 units cap on Story Time alone even with 45m budget
  const sizedStories = HubCore.autoSizePlan([
    { activity: 'story-time/story.html', title: 'Story Time', kind: 'comprehension', emoji: '📚' }
  ], 45, { sittingLength: 10 });
  assert.equal(sizedStories.steps[0].targetUnits, 2);
  assert.equal(sizedStories.estimatedMinutes, 18);

  // Supports up to 6 steps in normalizePlan
  const sixSteps = [
    { activity: 'maths/addition.html', title: 'Addition' },
    { activity: 'maths/subtraction.html', title: 'Taking Away' },
    { activity: 'maths/uk-coins.html', title: 'UK Coins' },
    { activity: 'science/planets.html', title: 'Solar System' },
    { activity: 'geography/world-explorer.html', title: 'World Explorer' },
    { activity: 'story-time/story.html', title: 'Story Time' },
    { activity: 'maths/patterns.html', title: 'Patterns' }
  ];
  const p6 = HubCore.createPlan(sixSteps, { date: '2026-12-20', now: new Date('2026-12-20T09:00:00Z'), lockToPlan: true });
  assert.equal(p6.steps.length, 6, 'Plan supports up to 6 steps and caps cleanly at 6');
  assert.equal(p6.lockToPlan, true);
  assert.equal(p6.strictOrder, true);
});

test('Phase 3.5 HubCore.tickPlanStep enforces strict order when locked, tracks multi-unit progress, stars, and soft between-sitting time cap', () => {
  const HubCore = require('../kit/hub-core.js');
  const start = new Date('2026-12-20T09:00:00Z');
  const plan = HubCore.createPlan([
    { activity: 'maths/addition.html', title: 'Addition', kind: 'ladder', targetUnits: 2, targetMinutes: 8, startedAt: '2026-12-20T09:00:00Z' },
    { activity: 'story-time/story.html', title: 'Story Time', kind: 'comprehension', targetUnits: 1, targetMinutes: 9 }
  ], { date: '2026-12-20', now: start, lockToPlan: true });

  // Strict order: ticking Step 2 while Step 1 is incomplete is ignored
  const wrongOrder = HubCore.tickPlanStep(plan, 'story-time/story.html', { now: new Date('2026-12-20T09:03:00Z'), starsEarned: 2 });
  assert.equal(wrongOrder.changed, false);
  assert.equal(wrongOrder.stepCompleted, false);

  // Tick 1 of 2 on Step 1 within normal time (3 mins elapsed < 12m threshold) -> increments doneUnits, not stepCompleted yet
  const t1 = HubCore.tickPlanStep(plan, 'maths/addition.html', { now: new Date('2026-12-20T09:03:00Z'), starsEarned: 2 });
  assert.equal(t1.changed, true);
  assert.equal(t1.stepCompleted, false);
  assert.equal(t1.plan.steps[0].doneUnits, 1);
  assert.equal(t1.plan.steps[0].done, false);
  assert.equal(t1.planStars, 2);

  // Tick 2 of 2 on Step 1 -> completes Step 1 and points nextStep to Story Time
  const t2 = HubCore.tickPlanStep(t1.plan, 'maths/addition.html', { now: new Date('2026-12-20T09:07:00Z'), starsEarned: 3 });
  assert.equal(t2.changed, true);
  assert.equal(t2.stepCompleted, true);
  assert.equal(t2.allDone, false);
  assert.equal(t2.completedStep.activity, 'maths/addition.html');
  assert.equal(t2.nextStep.activity, 'story-time/story.html');
  assert.equal(t2.planStars, 5);

  // Final step completes plan
  const t3 = HubCore.tickPlanStep(t2.plan, 'story-time/story.html', { now: new Date('2026-12-20T09:16:00Z'), starsEarned: 4 });
  assert.equal(t3.changed, true);
  assert.equal(t3.stepCompleted, true);
  assert.equal(t3.allDone, true);
  assert.equal(t3.nextStep, null);
  assert.equal(t3.planStars, 9);

  // Soft between-sitting elapsed-time check: 1 unit finished after >= max(1.5x, +4m) cleanly marks step done early
  const slowPlan = HubCore.createPlan([
    { activity: 'maths/addition.html', title: 'Addition', kind: 'ladder', targetUnits: 3, targetMinutes: 8, startedAt: '2026-12-20T09:00:00Z' },
    { activity: 'science/planets.html', title: 'Solar System', kind: 'deck', targetUnits: 1, targetMinutes: 3 }
  ], { date: '2026-12-20', now: start, lockToPlan: true });
  const softRes = HubCore.tickPlanStep(slowPlan, 'maths/addition.html', { now: new Date('2026-12-20T09:14:00Z'), starsEarned: 2 });
  assert.equal(softRes.changed, true);
  assert.equal(softRes.stepCompleted, true, 'Elapsed 14m >= 12m threshold marks multi-unit step complete between sittings');
  assert.equal(softRes.plan.steps[0].doneUnits, 1);
  assert.equal(softRes.nextStep.activity, 'science/planets.html');
});

test('Phase 3.5 HubCore.resolveTodayPlan weekly materialisation, clearedDate, and checkPlanAccess Focus Lock rules', () => {
  const HubCore = require('../kit/hub-core.js');
  // 2026-12-21 is Monday (getDay() === 1); 2026-12-20 is Sunday (getDay() === 0)
  const monday = new Date('2026-12-21T08:30:00');
  const sunday = new Date('2026-12-20T08:30:00');

  const weekly = HubCore.normalizeWeekly({
    enabled: true,
    days: [1, 2, 3, 4, 5],
    targetMinutes: 20,
    lockToPlan: true,
    steps: [
      { activity: 'maths/addition.html', title: 'Addition', kind: 'ladder', targetUnits: 2 },
      { activity: 'story-time/story.html', title: 'Story Time', kind: 'comprehension', targetUnits: 1 }
    ]
  });

  // Sunday not in [1..5] -> null
  assert.equal(HubCore.resolveTodayPlan(null, weekly, null, sunday), null);

  // Monday in [1..5] -> materialises fresh plan with source: 'weekly'
  const mat = HubCore.resolveTodayPlan(null, weekly, null, monday);
  assert.ok(mat, 'Weekly schedule materialises on scheduled weekday');
  assert.equal(mat.source, 'weekly');
  assert.equal(mat.date, '2026-12-21');
  assert.equal(mat.lockToPlan, true);
  assert.equal(mat.steps[0].doneUnits, 0);

  // Cleared today -> does not re-spawn on the same day, but will spawn on Tuesday
  assert.equal(HubCore.resolveTodayPlan(null, weekly, '2026-12-21', monday), null);
  const tuesday = new Date('2026-12-22T08:30:00');
  const tueMat = HubCore.resolveTodayPlan(null, weekly, '2026-12-21', tuesday);
  assert.ok(tueMat && tueMat.date === '2026-12-22', 'Resumes fresh on next scheduled weekday');

  // checkPlanAccess when Step 1 (Addition) is active
  assert.equal(HubCore.checkPlanAccess(mat, 'index.html', monday).locked, false);
  assert.equal(HubCore.checkPlanAccess(mat, 'parent-report.html', monday).locked, false);
  assert.equal(HubCore.checkPlanAccess(mat, 'my-stars.html', monday).locked, false);
  assert.equal(HubCore.checkPlanAccess(mat, 'maths/addition.html', monday).locked, false);
  const blockedGame = HubCore.checkPlanAccess(mat, 'maths/uk-coins.html', monday);
  assert.equal(blockedGame.locked, true);
  assert.equal(blockedGame.stepIndex, 0);
  assert.equal(blockedGame.totalSteps, 2);
  assert.equal(blockedGame.activeStep.activity, 'maths/addition.html');
  assert.equal(HubCore.checkPlanAccess(mat, 'maths/index.html', monday).locked, true);

  // After Step 1 completes, Step 2 (Story Time) allows BOTH story-time/index.html and story-time/story.html
  mat.steps[0].done = true;
  mat.steps[0].doneUnits = 2;
  assert.equal(HubCore.checkPlanAccess(mat, 'story-time/index.html', monday).locked, false, 'Story Time picker allowed during Story Time step');
  assert.equal(HubCore.checkPlanAccess(mat, 'story-time/story.html', monday).locked, false, 'Story Time player allowed during Story Time step');
  assert.equal(HubCore.checkPlanAccess(mat, 'maths/addition.html', monday).locked, true, 'Completed Step 1 locked while Step 2 is active');

  // Once all steps done, Focus Lock unlocks everything for Free Choice
  mat.steps[1].done = true;
  mat.steps[1].doneUnits = 1;
  assert.equal(HubCore.checkPlanAccess(mat, 'maths/uk-coins.html', monday).locked, false);
});

test('Phase 3.5 Store.importData merges plan:weekly (newer updatedAt), plan:clearedDate (newer date), and multi-unit plan:today progress', () => {
  const mem = {};
  const fakeLS = {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: (k) => { delete mem[k]; }
  };
  const fs = require('node:fs');
  const vm = require('node:vm');
  const box = { window: null, localStorage: fakeLS, navigator: {}, Date, Math, JSON };
  box.window = box;
  vm.runInNewContext(fs.readFileSync('kit/store.js', 'utf8'), box);
  const S = box.Store;

  S.write({
    v: 1,
    results: [],
    settings: {
      'plan:today': {
        date: '2026-12-20',
        lockToPlan: true,
        steps: [
          { activity: 'maths/addition.html', title: 'Addition', targetUnits: 2, doneUnits: 0, done: false }
        ]
      },
      'plan:weekly': {
        enabled: false,
        days: [1, 2, 3],
        updatedAt: '2026-12-18T10:00:00.000Z',
        steps: []
      },
      'plan:clearedDate': '2026-12-18'
    }
  });

  S.importData({
    data: {
      v: 1,
      results: [],
      settings: {
        'plan:today': {
          date: '2026-12-20',
          lockToPlan: true,
          starsEarned: 3,
          steps: [
            { activity: 'maths/addition.html', title: 'Addition', targetUnits: 2, doneUnits: 1, done: false, starsEarned: 3 }
          ]
        },
        'plan:weekly': {
          enabled: true,
          days: [1, 2, 3, 4, 5],
          targetMinutes: 20,
          lockToPlan: true,
          updatedAt: '2026-12-20T08:00:00.000Z',
          steps: [{ activity: 'maths/addition.html', title: 'Addition', targetUnits: 2 }]
        },
        'plan:clearedDate': '2026-12-19'
      }
    }
  });

  const merged = S.read();
  assert.equal(merged.settings['plan:today'].steps[0].doneUnits, 1, 'Keeps higher doneUnits progress on same day');
  assert.equal(merged.settings['plan:today'].starsEarned, 3);
  assert.equal(merged.settings['plan:weekly'].enabled, true, 'Adopts newer plan:weekly by updatedAt');
  assert.equal(merged.settings['plan:weekly'].days.length, 5);
  assert.equal(merged.settings['plan:clearedDate'], '2026-12-19', 'Adopts newer plan:clearedDate');
});

/* =========================================================================
   14. NATIVE LIBRARY PICTURE BOOKS: CURRICULUM ANALYTICS & FOCUS LOCK
   ========================================================================= */
test('Curriculum.summarizeGame computes honest Library readingSummary without fake quiz accuracy', () => {
  const store = {
    v: 1,
    results: [
      { activity: 'library/reader.html', finishedAt: '2026-12-19T10:00:00Z', score: 1, total: 8, kind: 'story' }
    ],
    settings: {
      'progress:library/reader.html': {
        data: {
          kind: 'library',
          level: 2,
          label: '2 books read',
          booksRead: {
            'little-bus': {
              title: 'The Little Bus',
              band: 'eyfs',
              reads: 2,
              lastAt: '2026-12-18',
              lastMode: 'self',
              modes: { self: 2, listen: 0 }
            },
            'space-picnic': {
              title: 'Space Picnic',
              band: 'y2',
              reads: 1,
              lastAt: '2026-12-19',
              lastMode: 'listen',
              modes: { self: 0, listen: 1 }
            }
          },
          trickyWords: {
            astronaut: { count: 4, lastAt: '2026-12-19', band: 'y2' },
            biscuit: { count: 2, lastAt: '2026-12-18', band: 'y1' }
          }
        }
      }
    }
  };

  const rep = Curriculum.summarizeGame('library/reader.html', store);
  assert.equal(rep.kind, 'reading');
  assert.equal(rep.started, true);
  assert.equal(rep.recentPct, null, 'Pure reading must never report fake quiz accuracy');
  assert.equal(rep.allTimePct, null, 'Pure reading must never report fake quiz accuracy');
  assert.equal(rep.workingBand.id, 'y2');
  assert.equal(rep.highestSecureBand.id, 'eyfs');
  assert.ok(rep.readingSummary);
  assert.equal(rep.readingSummary.uniqueBooks, 2);
  assert.equal(rep.readingSummary.totalReads, 3);
  assert.equal(rep.readingSummary.selfReads, 2);
  assert.equal(rep.readingSummary.listenReads, 1);
  assert.equal(rep.readingSummary.booksByBand.length, 2);
  assert.equal(rep.readingSummary.trickyWords[0].word, 'astronaut');
  assert.equal(rep.readingSummary.trickyWords[0].count, 4);
  assert.ok(rep.headline.includes('Read 2 books'));
  assert.ok(rep.headline.includes('2 Read Myself'));
  assert.ok(rep.headline.includes('1 Read it to me'));
});

test('HubCore Guided Session Runner handles library/reader.html href, minutes, labels, and Focus Lock', () => {
  const HubCore = require('../kit/hub-core.js');
  const today = new Date('2026-12-20T10:00:00Z');

  assert.equal(HubCore.hrefForActivity('library/reader.html'), 'library/');
  assert.equal(HubCore.estimateUnitMinutes(null, 'library/reader.html', 10), 5);
  assert.equal(HubCore.unitLabel(null, 'library/reader.html', 1), 'book');
  assert.equal(HubCore.unitLabel(null, 'library/reader.html', 2), 'books');

  const plan = HubCore.createPlan([
    { activity: 'library/reader.html', title: 'Library', emoji: '📚', section: 'Library' },
    { activity: 'maths/addition.html', title: 'Addition', emoji: '➕', section: 'Maths' }
  ], { date: '2026-12-20', now: today, lockToPlan: true });

  assert.equal(plan.steps[0].href, 'library/');
  assert.equal(plan.steps[0].kind, 'reading');

  // When library/reader.html is the active locked step, BOTH library/index.html and library/reader.html are allowed
  assert.equal(HubCore.checkPlanAccess(plan, 'library/index.html', today).locked, false);
  assert.equal(HubCore.checkPlanAccess(plan, 'library/', today).locked, false);
  assert.equal(HubCore.checkPlanAccess(plan, 'library/reader.html', today).locked, false);

  // Other games stay locked while Library is the active step
  const blocked = HubCore.checkPlanAccess(plan, 'maths/addition.html', today);
  assert.equal(blocked.locked, true);
  assert.equal(blocked.activeStep.activity, 'library/reader.html');

  // When another game is active, library/index.html and library/reader.html are locked
  const ticked = HubCore.tickPlanStep(plan, 'library/reader.html', { now: today, starsEarned: 1 });
  assert.equal(ticked.stepCompleted, true);
  assert.equal(HubCore.checkPlanAccess(ticked.plan, 'library/index.html', today).locked, true);
  assert.equal(HubCore.checkPlanAccess(ticked.plan, 'library/reader.html', today).locked, true);
  assert.equal(HubCore.checkPlanAccess(ticked.plan, 'maths/addition.html', today).locked, false);
});

/* =========================================================================
   MY BODY'S ROUTE: one program, one path in school-year order (RULES.md §9)
   ========================================================================= */
const BodyRoute = require('../science/human-body/route.js');
const step = { steps: [{}, {}] };
const bodyChapters = {
  outside: { STAGES: [{ id: 'big', band: 'eyfs', ...step }, { id: 'face', band: 'y1', ...step }, { id: 'sides', band: 'y2', ...step }] },
  breathing: { STAGES: [{ id: 'air', band: 'y2', ...step }, { id: 'where', band: 'y6', ...step }, { id: 'gases', band: 'y7', ...step }] },
  bones: { STAGES: [{ id: 'feel', band: 'y3', ...step }, { id: 'names', band: 'y3', ...step }] }
};
const bodyDay = '2026-12-21';
const bodyKey = (ch) => 'progress:science/human-body/' + ch + '.html';
// Finish everything that is open in the chapter the route chose; returns "chapter first-last".
function playOpenPart(settings, go) {
  const all = bodyChapters[go.ch].STAGES, d = BodyRoute.savedOf(settings, go.ch);
  const floor = BodyRoute.floorOf((settings[BodyRoute.SETTING] || {}).startAt);
  const n = BodyRoute.openCount(all, d, BodyRoute.openYear(bodyChapters, settings, go.ch), floor);
  const given = BodyRoute.toLadder(all, n, d, floor, bodyDay);
  const from = given ? all.findIndex((s) => s.id === given.sid) : 0;
  assert.equal(from, go.stage, 'the ladder starts where the route says');
  const end = { ...(given || { v: 4, seen: [], mem: {} }), sid: all[n - 1].id, level: n, expert: true, expertAt: bodyDay };
  settings[bodyKey(go.ch)] = { data: BodyRoute.fromLadder(all, n, end, floor, bodyDay) };
  settings[BodyRoute.SETTING] = { ...settings[BodyRoute.SETTING], last: go.ch };
  return go.ch + ' ' + (from + 1) + '-' + n;
}
function walkRoute(settings) {
  const path = [];
  for (let i = 0; i < 20; i++) {
    const go = BodyRoute.next(bodyChapters, settings);
    if (!go || go.finished) return path;
    path.push(playOpenPart(settings, go));
  }
  throw new Error('the route never ends');
}

test('My Body route: lowest school year first, and a chapter waits for the others before its harder year', () => {
  assert.deepEqual(walkRoute({}), ['outside 1-3', 'breathing 1-1', 'bones 1-2', 'breathing 2-2']);
});

test('My Body route: "Start around" skips easier years, and moving it back loses nothing', () => {
  const settings = { [BodyRoute.SETTING]: { startAt: 'y3' } };
  assert.deepEqual(walkRoute(settings), ['bones 1-2', 'breathing 2-2']);
  settings[BodyRoute.SETTING].startAt = 'eyfs';
  assert.equal(BodyRoute.next(bodyChapters, settings).ch, 'outside');
  assert.equal(BodyRoute.doneCount(bodyChapters.bones.STAGES, BodyRoute.savedOf(settings, 'bones')), 2);
});

test('My Body "Remember": three finished stages from other chapters, once a day, due ones first', () => {
  const mem = (due, box = 2) => ({ box, due, t: 4, f: 4, recent: [1], days: ['2026-12-10'], slips: 0 });
  const settings = {
    [bodyKey('outside')]: { data: { sid: 'sides', level: 3, expert: true, mem: { big: mem('2026-12-20'), face: mem('2026-12-18'), sides: mem('2027-01-20', 4) } } },
    [bodyKey('bones')]: { data: { sid: 'names', level: 2, mem: { feel: mem('2026-12-21') } } }
  };
  const ask = (now, day = bodyDay) => BodyRoute.rememberRound(bodyChapters, settings, now, { day }).map((x) => x.ch + '/' + x.id);
  assert.deepEqual(ask('breathing'), ['outside/face', 'bones/feel', 'outside/big'], 'longest waiting first, chapters mixed');
  assert.deepEqual(ask('outside'), [], 'too little finished elsewhere: no round');
  assert.deepEqual(ask('breathing', '2026-12-01'), [], 'nothing due yet: no round');
  settings[BodyRoute.SETTING] = { remembered: bodyDay };
  assert.deepEqual(ask('breathing'), [], 'only once a day');
  assert.equal(ask('breathing', '2026-12-22').length, 3);
});

test('My Body "Remember": the other chapter keeps the answer the way its ladder does', () => {
  const d = { sid: 'names', level: 2, mem: { feel: { box: 2, due: '2026-12-21', t: 4, f: 4, recent: [1], days: ['2026-12-10'], slips: 0 } } };
  const right = BodyRoute.reviewed(d, 'feel', true, bodyDay).mem.feel, miss = BodyRoute.reviewed(d, 'feel', false, bodyDay).mem.feel;
  assert.deepEqual([right.box, right.due, right.t, right.f, right.masteredAt], [3, '2026-12-28', 5, 5, bodyDay]);
  assert.deepEqual([miss.box, miss.due, miss.slips, miss.f], [1, bodyDay, 1, 4]);
  assert.equal(BodyRoute.reviewed(d, 'feel', true, '2026-12-15').mem.feel.due, '2026-12-21', 'asked early: its day does not move');
  assert.equal(d.mem.feel.t, 4, 'the record it was given is not changed');
});

test('My Body route: a chapter that waits is "up to date", not finished; Years 7 to 9 are parked', () => {
  const settings = {};
  walkRoute(settings);
  const d = BodyRoute.savedOf(settings, 'breathing');
  assert.equal(d.resting, true);
  assert.equal(d.expert, false);
  assert.equal(d.sid, 'gases');
  assert.equal(BodyRoute.next(bodyChapters, settings).finished, true);
});

test('My Body route: a hidden chapter is left out', () => {
  assert.equal(BodyRoute.next(bodyChapters, {}, (ch) => ch !== 'outside').ch, 'breathing');
});

test('My Body route: a stage he is stuck in steps aside, and the chapter comes back two days later', () => {
  const stuck = { sid: 'big', level: 1, stageTried: 16, stageHist: [1, 0, 0, 1, 0, 0, 1, 0], stageDays: [bodyDay] };
  const settings = { [bodyKey('outside')]: { data: stuck }, [BodyRoute.SETTING]: { last: 'outside' } };
  assert.equal(BodyRoute.isStuck(stuck), true);
  assert.equal(BodyRoute.next(bodyChapters, settings, null, bodyDay).ch, 'breathing', 'the others stay open');
  assert.equal(BodyRoute.next(bodyChapters, settings, null, '2026-12-23').ch, 'outside', 'and it comes back');
  assert.equal(BodyRoute.isStuck({ ...stuck, stageHist: [1, 1, 0, 1, 1, 1, 0, 1] }), false, 'a few misses are not stuck');
});

test('My Body route: three stages of one chapter, then another chapter with work in that year has a turn', () => {
  const y3 = (id) => ({ id, band: 'y3', ...step });
  const two = { bones: { STAGES: ['a', 'b', 'c', 'd'].map(y3) }, food: { STAGES: ['e', 'f'].map(y3) } };
  assert.equal(BodyRoute.openStages(two, {}, 'bones'), 3);
  assert.equal(BodyRoute.openStages({ bones: two.bones }, {}, 'bones'), 4, 'nothing else waiting: it goes on');
  const settings = { [BodyRoute.SETTING]: { last: 'bones', from: 0 }, [bodyKey('bones')]: { data: { sid: 'd', level: 4, resting: true } } };
  assert.equal(BodyRoute.next(two, settings).ch, 'food');
});

test('My Body route: a topic a grown-up chooses comes first, and only for the year it was chosen in', () => {
  const at = (y) => ({ [BodyRoute.SETTING]: { topic: 'bones', topicYear: BodyRoute.YEARS.indexOf(y) } });
  assert.equal(BodyRoute.next(bodyChapters, at('y3')).ch, 'bones');
  assert.equal(BodyRoute.next(bodyChapters, at('y1')).ch, 'outside');
});

test('My Body route: a game waits for what the other chapters teach, unless he is stuck there', () => {
  const mix = { outside: bodyChapters.outside, body: { STAGES: [{ id: 'who', band: 'eyfs', after: ['outside/face'], ...step }] } };
  assert.equal(BodyRoute.isBlocked(mix, {}, mix.body.STAGES[0], 0), true);
  assert.equal(BodyRoute.isBlocked(mix, { [bodyKey('outside')]: { data: { sid: 'sides', level: 3 } } }, mix.body.STAGES[0], 0), false);
});

test('The route: a topic chosen ahead of the others opens for the year it was chosen in', () => {
  const settings = { [BodyRoute.SETTING]: { topic: 'bones', topicYear: BodyRoute.YEARS.indexOf('y3') } };
  assert.equal(BodyRoute.openStages(bodyChapters, settings, 'bones'), 2);
  assert.equal(BodyRoute.openStages(bodyChapters, { [BodyRoute.SETTING]: { topic: 'breathing', topicYear: 2 } }, 'breathing'), 1, 'and not for later years');
});

test('Living Earth: nine topics on one route reach all 63 lessons, in school-year order', () => {
  const dir = fileURLToPath(new URL('../science/living-earth', import.meta.url)), chapters = {};
  const Topics = { add(id, topic) { chapters[id] = topic; } };
  for (const f of fs.readdirSync(dir).filter((f) => /^ch-.*\.js$/.test(f))) new Function('Topics', fs.readFileSync(path.join(dir, f), 'utf8'))(Topics);
  const order = JSON.parse(fs.readFileSync(path.join(dir, 'topics.js'), 'utf8').match(/order: (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  assert.deepEqual([...order].sort(), Object.keys(chapters).sort());
  const numbers = Object.values(chapters).flatMap((c) => c.STAGES.map((s) => s.n)).sort((a, b) => a - b);
  assert.deepEqual(numbers, Array.from({ length: 63 }, (_, i) => i + 1), 'every lesson number once');

  const route = require('../kit/route.js').create({ app: 'science/living-earth.html', order, parked: 'y7' });
  const settings = {}, years = [], seen = new Set();
  for (let go; (go = route.next(chapters, settings)) && !go.finished;) {
    const all = chapters[go.ch].STAGES, mine = settings[route.SETTING] || {};
    if (mine.last !== go.ch) settings[route.SETTING] = { last: go.ch, from: go.stage };
    const n = route.openStages(chapters, settings, go.ch);
    assert.ok(n > go.stage, go.ch + ' opens something new');
    all.slice(go.stage, n).forEach((s) => { years.push(route.yearOf(s)); seen.add(s.id); });
    settings[route.keyOf(go.ch)] = { data: route.fromLadder(all, n, { sid: all[n - 1].id, level: n, expert: true }, 0, bodyDay) };
  }
  assert.equal(seen.size, 63);
  assert.deepEqual(years, [...years].sort((a, b) => a - b), 'never a harder year before an easier one');
});
