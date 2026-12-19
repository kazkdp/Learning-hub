import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Curriculum = require('../kit/curriculum.js');
const Guard = require('../kit/guard.js');
const Ladder = require('../kit/ladder.js');
const StarsCore = require('../kit/stars.js');
const PlanetsData = require('../science/planets-data.js');
const WorldData = require('../geography/world-data.js');

/* =========================================================================
   1. CURRICULUM SPINE (Pre-KS -> GCSE Higher) & PARENT ANALYTICS
   ========================================================================= */
test('Curriculum defines all 11 UK progression bands from Pre-KS to GCSE Higher', () => {
  assert.equal(Curriculum.BANDS.length, 11);
  assert.equal(Curriculum.BANDS[0].id, 'pre-ks');
  assert.equal(Curriculum.BANDS[Curriculum.BANDS.length - 1].id, 'gcse-h');
  assert.equal(Curriculum.bandIndex('gcse-h'), 10);
  assert.equal(Curriculum.band('ks3').short, 'KS3');
  assert.equal(Curriculum.band('gcse-f').short, 'GCSE F');
  assert.equal(Curriculum.bandInfo('gcse-h').short, 'GCSE H');
});

test('Curriculum maps all 6 GCSE subject pathways and all core live games', () => {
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
    'questions/ask-and-find-out.html',
    'story-time/story.html'
  ];
  for (const act of expectedGames) {
    const g = Curriculum.game(act);
    assert.ok(g, `Missing game manifest for ${act}`);
    assert.ok(g.title && g.section && g.kind);
  }
  assert.equal(Curriculum.game('writing/describing-studio.html').stages.length, 12);
  assert.equal(Curriculum.game('maths/time-studio.html').stages.length, 15);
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
        items: [{ type: 'Half past', firstTry: true, stageId: 'half-past', ms: 2100 }]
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
   3. LADDER v3 (v2 migration, Spaced Repetition, Weak-Branch Focus, Anti-Impulsive, Deck)
   ========================================================================= */
function makeStages() {
  return [
    { id: 's1', name: 'Stage 1', branch: 'size', steps: [{}, {}, {}], gateNeed: 9 },
    { id: 's2', name: 'Stage 2', branch: 'where', steps: [{}, {}] },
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

test('Ladder v3 upgrades legacy v2 saves cleanly without losing stage or skills', () => {
  const v2 = {
    v: 2,
    sid: 's2',
    level: 2,
    step: 1,
    seen: ['s1', 's2'],
    skills: { s1: { f: 10, t: 10 }, s2: { f: 3, t: 4 } }
  };
  const lad = Ladder.create({ stages: makeStages(), storage: memStorage(v2) });
  assert.equal(lad.state.v, 3);
  assert.equal(lad.stage, 2);
  assert.equal(lad.step, 1);
  assert.equal(lad.state.skills.s1.f, 10);
  assert.ok(lad.state.focus && lad.state.mem && lad.state.branches);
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
test('StarsCore.effortFor scales effort fairly from quick Pre-KS taps up to GCSE Higher', () => {
  const preKs = StarsCore.effortFor({ band: 'pre-ks' });
  const y1 = StarsCore.effortFor({ band: 'y1' });
  const y3 = StarsCore.effortFor({ band: 'y3' });
  const ks3 = StarsCore.effortFor({ band: 'ks3' });
  const gcseH = StarsCore.effortFor({ band: 'gcse-h' });

  assert.ok(preKs < y1 && y1 < y3 && y3 < ks3 && ks3 < gcseH, 'Higher curriculum bands should earn strictly more effort');
  assert.equal(preKs, 35, 'Pre-KS quick task earns 35 pts (~3 wins = 1 star)');
  assert.equal(gcseH, 200, 'GCSE Higher task earns 200 pts (2 stars)');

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
  assert.equal(StarsCore.effortFor({ band: 'gcse-h', impulsive: true }), 0);
});

test('StarsCore.applyEffort banks leftover charge across wins and converts every 100 pts into whole stars', () => {
  // 3 quick Pre-KS sums (35 + 35 + 35 = 105) -> 0, 0, then 1 star with 5 charge left!
  let r = StarsCore.applyEffort(0, 35);
  assert.deepEqual(r, { stars: 0, charge: 35, added: 35 });

  r = StarsCore.applyEffort(r.charge, 35);
  assert.deepEqual(r, { stars: 0, charge: 70, added: 35 });

  r = StarsCore.applyEffort(r.charge, 35);
  assert.deepEqual(r, { stars: 1, charge: 5, added: 35 });

  // A GCSE Higher win (200) adds 2 whole stars and preserves the 5 banked charge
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
   8. PROGRESSIVE CHAPTER UNLOCKING & COMPLETED SHELF
   ========================================================================= */
test('Curriculum.chapterVisibility locks Place Value until Addition Stage 6, graduates More or Less at Stage 8, and honours parent overrides', () => {
  const freshStore = { results: [], settings: {} };
  assert.equal(Curriculum.chapterVisibility('maths/place-value.html', freshStore).status, 'locked');
  assert.equal(Curriculum.chapterVisibility('maths/more-or-less.html', freshStore).status, 'active');

  // Addition at Stage 6 unlocks Place Value while More or Less remains active
  const stage6Store = {
    results: [],
    settings: { 'progress:maths/addition.html': { data: { v: 3, level: 6, step: 0, sid: 'counton' } } }
  };
  assert.equal(Curriculum.chapterVisibility('maths/place-value.html', stage6Store).status, 'active');
  assert.equal(Curriculum.chapterVisibility('maths/more-or-less.html', stage6Store).status, 'active');

  // Addition at Stage 8 graduates More or Less to the tucked-away Completed shelf!
  const stage8Store = {
    results: [],
    settings: { 'progress:maths/addition.html': { data: { v: 3, level: 8, step: 0, sid: 'turn' } } }
  };
  assert.equal(Curriculum.chapterVisibility('maths/more-or-less.html', stage8Store).status, 'completed');
  assert.equal(Curriculum.chapterVisibility('maths/place-value.html', stage8Store).status, 'active');

  // Parent overrides win cleanly
  const overrideStore = {
    results: [],
    settings: {
      'chapters:overrides': {
        'maths/place-value.html': 'active',
        'maths/more-or-less.html': 'active',
        'maths/uk-coins.html': 'locked'
      }
    }
  };
  assert.equal(Curriculum.chapterVisibility('maths/place-value.html', overrideStore).status, 'active');
  assert.equal(Curriculum.chapterVisibility('maths/more-or-less.html', overrideStore).status, 'active');
  assert.equal(Curriculum.chapterVisibility('maths/uk-coins.html', overrideStore).status, 'locked');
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

test('CoinsData provides all 8 authentic UK coins, SVGs, and valid puzzles across all 6 stages', () => {
  const CD = require('../maths/coins-data.js');
  assert.equal(CD.COINS.length, 8);
  assert.equal(CD.STAGES.length, 6);
  assert.equal(CD.formatMoney(5), '5p');
  assert.equal(CD.formatMoney(100), '£1');
  assert.equal(CD.formatMoney(105), '£1.05');

  CD.COINS.forEach((c) => {
    const svg = CD.coinSVG(c.value);
    assert.ok(svg.startsWith('<svg') && svg.includes(c.label));
  });

  for (let si = 0; si < CD.STAGES.length; si++) {
    for (let st = 0; st < CD.STAGES[si].steps.length; st++) {
      const it = CD.makeItem(si, st, () => 0.37);
      assert.ok(it.prompt && it.skill && it.answer > 0);
      if (it.choices) {
        assert.ok(it.choices.includes(it.answer), `Choices include answer for ${it.stageId}`);
        assert.equal(new Set(it.choices).size, it.choices.length);
      }
    }
  }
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
   10. PER-GAME WARM VOICE PACK INTEGRITY (science, geography, maths)
   ========================================================================= */
test('Per-game warm British voice packs exist and have valid manifests and MP3 sprites', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const packsToCheck = [
    { dir: 'science/audio', minClips: 30 },
    { dir: 'geography/audio', minClips: 18 },
    { dir: 'maths/audio', minClips: 25 }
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




