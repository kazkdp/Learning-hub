/* Patterns – the game itself (game.js): the journey map, each puzzle,
   Ollie's "Watch me" (kit/turn.js), hints, stars and the grown-ups panel.

   Moving on is the hub's shared ladder (kit/ladder.js, RULES.md §4) with the 16 stages
   in stages.js (agreed with Kas, 20 Dec 2026). The ladder decides the stage and step,
   warm-ups, reviews and peeks; this file picks the puzzle and plays it.
   - Each step lists a few puzzles from different worlds; they come in turn.
   - Ollie shows each new kind of puzzle the first time it comes ("Watch me"), and again
     after 3 misses in a row. Then the child copies the very same puzzle (no star).
   - One mistake: another one like it. Two in a row: the ladder goes one step easier.
   - Fast tapping does nothing (kit/guard.js): taps right after a mistake are ignored, and a
     star only comes when it is right first time.
   - Kas, 15 Dec 2026: only a few words after a puzzle. */
(function () {
  'use strict';
  const A = window.PArt, PW = window.PWorlds, SC = window.PScenes, Train = window.PTrain;
  const { WORLDS, KINDS, kindOf } = PW;
  const { STAGES } = window.PStages;
  const TOP = STAGES.length;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => Kit.esc(String(s));
  const rand = n => Math.floor(Math.random() * n), pick = a => a[rand(a.length)];
  const sum = a => a.reduce((x, y) => x + y, 0);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- settings ---------- */
  const savedSet = Kit.setting('patterns') || {};
  const SET = { watch: savedSet.watch !== false, calm: !!savedSet.calm, themes: savedSet.themes && typeof savedSet.themes === 'object' ? savedSet.themes : {} };
  const saveSet = () => Kit.setting('patterns', SET);
  const themesOn = () => PW.ALL_THEMES.filter(t => SET.themes[t] !== false);
  PW.setThemes(themesOn());
  const autoRead = () => Kit.setting('readAloud') === true;
  const motionOK = () => !SET.calm && document.documentElement.dataset.calm !== '1' && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- sounds: soft tones, notes from one friendly scale ---------- */
  let actx = null;
  function audio() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  const NOTES = [523.25, 659.25, 783.99, 880, 587.33, 1046.5];
  function tone(f, t0, len, vol, type) {
    const c = audio(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + 0.05);
  }
  function sound(kind, i) {
    if (!Kit.soundsOn()) return;
    if (kind === 'tick') tone(660, 0, 0.09, 0.05);
    else if (kind === 'soft') tone(233, 0, 0.25, 0.06, 'triangle');
    else if (kind === 'right') { tone(783.99, 0, 0.35, 0.09); tone(1046.5, 0.12, 0.5, 0.08); }
    else if (kind === 'note') { if (!SET.calm) tone(NOTES[(i || 0) % NOTES.length], 0, 0.45, 0.06); }
    else if (kind === 'level') [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => tone(f, k * 0.14, 0.55, 0.08));
  }
  function speak(text) {
    const t = String(text).replace(/[▶✓]/g, '').replace(/−\s?/g, 'minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ')
      .replace(/\+/g, ' plus ').replace(/…/g, ', ').replace(/→/g, ' to ').replace(/(\d)n\b/g, '$1 n').replace(/(\d)½/g, '$1 and a half').replace(/½/g, ' a half').replace(/¼/g, ' and a quarter').replace(/¾/g, ' and three quarters');
    Kit.speak(t);
  }
  // What Ollie says for a longer text on the screen: short, and always the same words, so it can be recorded
  // (tools/voice-lines/patterns.json). The numbers and pieces are there to see.
  const SHORT = [
    [/^A long necklace has .* How many (.*)\?$/, 'How many $1 are on the long necklace?'],
    [/^Start at .*\. The rule is .*\. What/, 'Use the rule. What'],
    [/^(Say it out loud from the start|Say it with letters|Say the top train with letters|Say this train with letters|Say the letters|Say it|Undo it|Do the rule once|Count the bits|Look at the first one|Look at the first coloured numbers|Keep going): .*$/, '$1.'],
    [/^\d.* = \?$/, 'Now work it out.'],
    [/^Carriage \d+ .*$/, 'That carriage doesn’t fit.'],
    [/^Fill all \d+ carriages, then press Check\.$/, 'Fill all the carriages, then press Check.'],
    [/^\d+ beads is .*$/, 'Count in bits.'],
    [/^Bits end at .*$/, 'Look where each bit ends.'],
    [/^So carriage .*$/, 'Now count along the bit.'],
    [/^From step .*$/, 'Count the jumps.'],
    [/^Count on \d+ from \d+\.$/, 'Count on.'],
    [/^Count the blocks\. Step .*$/, 'Count the blocks.'],
    [/^Each step adds \d+\. Step .*$/, 'Look at how much each step adds.'],
    [/^(Here’s the answer\.|Here is one way to do it\.|Let’s finish this one together\.|I’ve put that one in for you\.) .*$/, '$1'],
    [/^(A warm-up|Remember this one\?)\.? (.*)$/, '$2'],
    [/^Stage \d+: .* Tap it to go in\.$/, 'Tap your stage to go in.'],
  ];
  const spoken = text => SHORT.reduce((t, [a, b]) => t.replace(a, b), String(text));
  const say = text => speak(spoken(text));

  /* ---------- calm input guard ---------- */
  const guard = window.Guard ? Guard.create({
    rules: { settleMs: 420, missLockMs: 650, rapidCount: 4, rapidWindowMs: 1300, calmPauseMs: 1500 },
    onCalmReset(info) { setMsg(info.message || 'Slow down — take your time to look.', 'info'); }
  }) : null;

  /* ---------- progress, and the shared ladder ---------- */
  // The ladder saves its own state with Stars.save (so the Parent Report can read it), and keeps
  // this game's own few things beside it under "pat" (kinds tried, kinds shown, recent puzzles).
  // Kas, 20 Dec 2026: progress from the old levels does not need keeping, so older saves start again
  // (a save without "pat" is from the old levels: its level number would mean something else).
  function blank() { return { v: 6, rounds: 0, stars: 0, kinds: {}, met: {}, recent: [], rot: {} }; }
  let P = blank();
  const stored = Stars.load() || null;
  let hasSaved = !!stored;
  const fresh = stored && typeof stored === 'object' && stored.pat && stored.pat.v === 6 ? stored : null;
  if (fresh) P = Object.assign(blank(), fresh.pat);
  ['recent'].forEach(k => { if (!Array.isArray(P[k])) P[k] = []; });
  ['kinds', 'met', 'rot'].forEach(k => { if (!P[k] || typeof P[k] !== 'object') P[k] = {}; });
  const ladder = Ladder.create({
    stages: STAGES,
    words: { item: 'puzzle', items: 'puzzles', expert: 'Pattern Expert' },
    keep: { save: () => ({ pat: P }) },
    storage: {
      load: () => fresh,
      save: d => { if (!hasSaved && !(P.rounds > 0)) return; hasSaved = true; Stars.save(d); },
    },
  });
  const save = () => ladder.save();
  const sitLen = () => ladder.RULES.sitting;
  const stageOf = n => STAGES[n - 1];

  /* ---------- a sitting, and picking the next puzzle ---------- */
  let session = null, lastMiss = null, demoNext = false;
  function newSession() {
    session = { id: 'pat-' + Date.now().toString(36), startedAt: new Date().toISOString(), count: 0, nonImpulsive: 0, firstTry: 0, done: false };
    ladder.newSitting();
  }
  // The puzzle for a plan from the ladder: the step's puzzles in turn (one from each world),
  // the same one again after a miss, and any one of them for a warm-up or a review.
  function itemFor(plan) {
    const stg = stageOf(plan.stage), step = Math.min(plan.step || 0, stg.steps.length - 1), items = stg.steps[step].items;
    const frontier = !plan.warm && !plan.review;
    if (frontier && lastMiss && lastMiss.stage === plan.stage && lastMiss.step === step) {
      const it = lastMiss.item; lastMiss = null;
      return { item: it, flavour: 'retry' };
    }
    if (!frontier) return { item: pick(items), flavour: plan.review ? 'review' : 'warm' };
    const key = stg.id + ':' + step, i = P.rot[key] || 0;
    P.rot[key] = i + 1;
    return { item: items[i % items.length], flavour: 'level' };
  }

  /* ---------- screens ---------- */
  let screenNow = 'map';
  function screen(name) {
    Train.layout(name === 'play' && isTrain());
    screenNow = name;
    ['map', 'play', 'card', 'summary'].forEach(s => { $('#' + s).hidden = s !== name; });
    document.body.dataset.screen = name;
  }
  let msgText = '';
  function setMsg(text, kind) {
    msgText = text;
    const m = $('#msg');
    m.dataset.kind = kind || 'info';
    m.classList.toggle('repeat-prompt', screenNow === 'play' && isTrain() && text === PZ.prompt);
    $('#msg-text').textContent = text;
  }

  /* ---------- top bar: the stage line and the sound button ---------- */
  function drawTop() {
    const line = $('#stageLine');
    if (line) {
      const n = Math.min(ladder.sitting() + 1, sitLen());
      line.textContent = V && V.demo && screenNow === 'play' ? 'Watch me' : ladder.label() + (screenNow === 'play' ? ` · Puzzle ${n} of ${sitLen()}` : '');
    }
    const on = Kit.soundsOn();
    $('#sound-icon').textContent = on ? '🔔' : '🔕';
    $('#sound-text').textContent = on ? 'Sound on' : 'Sound off';
    $('#sound-btn').setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  /* ---------- the puzzle screen ---------- */
  let PZ = null, PLAN = null, V = null;
  const isTrain = () => PZ && PZ.scene.style === 'train';
  const piece = t => isTrain() ? A.trainPiece(t) : A.svg(t, 'pc');
  function freshV(o) {
    return {
      id: (V ? V.id : 0) + 1, demo: !!o.demo, copy: !!o.copy, locked: !!o.demo, solved: false, revealed: false, lit: false,
      filled: {}, fillAt: 0, justId: null, ghostSlots: new Set(), slotMiss: 0, vis: new Set(), marks: {},
      built: [], justBuilt: false, sel: new Set(), order: [], tries: 0, misses: 0, hints: 0, checks: 0,
      cool: Date.now() + 400, star: false, moved: false,
    };
  }
  const newPuzzle = plan => PW.makePuzzle(kindOf(plan.e), Object.assign({}, plan.item.p));
  // o.demo: Ollie is doing it · o.copy: the child does the one Ollie just did (no star, the ladder isn't told)
  // o.same: this very puzzle, not a new one · o.hints: help already used
  function showPuzzle(plan, o = {}) {
    PLAN = plan;
    PZ = o.same || newPuzzle(plan);
    V = freshV(o);
    V.hints = o.hints || 0;
    if (guard && !o.demo) guard.startItem();
    screen('play');
    againBtn.hidden = !!o.demo;
    drawAll();
    setMsg(o.demo ? '' : openingText(), 'info');
    if (autoRead() && !o.demo) say(PZ.prompt);
  }
  function openingText() {
    if (V.copy) return PZ.prompt;
    const f = PLAN.flavour;
    if (f === 'warm') return 'A warm-up. ' + PZ.prompt;
    if (f === 'review') return 'Remember this one? ' + PZ.prompt;
    if (f === 'retry') return 'Here’s another one like that.';
    return PZ.prompt;
  }
  const FLAVOUR = { warm: 'Warm-up', review: 'Remember this one?', retry: 'Another one like that' };
  function drawAll() { drawTop(); drawPlay(); drawButtons(); }
  function drawPlay() {
    const W = WORLDS[PZ.w];
    $('#play').style.setProperty('--tint', W.tint);
    $('#q').textContent = PZ.prompt;
    const fl = $('#flavour');
    fl.hidden = !(PLAN && FLAVOUR[PLAN.flavour]) || V.demo;
    fl.textContent = PLAN && FLAVOUR[PLAN.flavour] || '';
    fl.dataset.kind = PLAN && PLAN.flavour || '';
    redraw();
  }
  function redraw() {
    const sc = $('#scene');
    sc.className = `scene sc-${PZ.scene.type} k-${PZ.kind}`;
    sc.innerHTML = SC.render(PZ, V);
    $('#answers').innerHTML = answersHTML();
    $('#answers').className = `answers m-${PZ.mech}${V.locked ? ' locked' : ''}`;
    Train.prepare((PZ.palette || PZ.opts || []).length);
    V.justId = null; V.justBuilt = false;
  }
  function answersHTML() {
    const lock = V.locked ? ' aria-disabled="true"' : '';
    if (PZ.mech === 'choose') {
      return PZ.opts.map((o, i) => {
        const m = V.marks['opt' + i] || '';
        const off = V.solved || V.revealed || m === 'gone' ? ' disabled' : '';
        return `<button type="button" class="opt k-${SC.optionKind(o)} ${m}" data-act="opt" data-i="${i}" aria-label="${esc(o.say || o.text || A.name(o.tok) || 'answer')}"${lock}${off && !m.includes('right') ? off : ''}>${SC.option(o, piece)}</button>`;
      }).join('');
    }
    if (PZ.mech === 'fill' || PZ.mech === 'build') {
      const done = V.solved || V.revealed;
      let h = '<div class="pal">' + PZ.palette.map((t, i) => `<button type="button" class="opt k-tok pal-b" data-act="pal" data-i="${i}" aria-label="${esc(A.name(t))}"${lock}${done ? ' disabled' : ''}>${piece(t)}</button>`).join('') + '</div>';
      if (PZ.mech === 'build' && !done) {
        h += `<div class="tools"><button type="button" class="tool" data-act="undo"${lock}${V.built.length ? '' : ' disabled'}>${A.icon('undo', 22)}Take one off</button>` +
          `<button type="button" class="tool check" data-act="check"${lock}${V.built.length ? '' : ' disabled'}>${A.icon('check', 22, 'currentColor', 3)}Check</button></div>`;
      }
      return h;
    }
    if (PZ.mech === 'select' && !(V.solved || V.revealed)) {
      return `<div class="tools"><button type="button" class="tool" data-act="clear"${lock}${V.sel.size ? '' : ' disabled'}>${A.icon('undo', 22)}Clear</button>` +
        `<button type="button" class="tool check" data-act="check"${lock}${V.sel.size ? '' : ' disabled'}>${A.icon('check', 22, 'currentColor', 3)}Check</button></div>`;
    }
    return '';
  }
  function drawButtons() {
    const main = $('#main-btn'), hint = $('#hint-btn');
    let label = '';
    if (screenNow === 'map') label = session && !session.done && session.count ? 'Carry on' : (P.rounds ? 'Keep going' : 'Let’s go');
    else if (screenNow === 'card') label = cardLabel;
    else if (V && V.demo) label = '';
    else if (V && V.solved) label = 'Next';
    main.hidden = !label;
    main.innerHTML = `${esc(label)}${A.icon('next', 24, '#FFFFFF', 3)}`;
    const canHint = screenNow === 'play' && V && !V.locked && !V.solved && !V.revealed && V.hints < PZ.hints.length;
    hint.hidden = !canHint;
    $('#say-btn').hidden = screenNow === 'card';
  }

  /* ---------- answering ---------- */
  function findCell(id) {
    const sc = PZ.scene;
    const all = sc.type === 'line' ? sc.rows.flatMap(r => r.cells) : (sc.cells || []);
    return all.find(c => c.id === id);
  }
  function missed(el, text) {
    sound('soft');
    V.cool = Date.now() + 700;
    if (guard) guard.recordMiss(el ? (el.dataset.i || el.dataset.id || '') : '');
    if (el) { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); }
    setMsg(text || pick(['Not that one. Have another look.', 'Not quite. Look again.', 'Have another look.']), 'try');
  }
  function answer(b, dropped) {
    if (!b || Train.busy() || !V || V.locked || V.solved || V.revealed || b.getAttribute('aria-disabled') === 'true') return;
    if (Date.now() < V.cool) return;
    const act = b.dataset.act;
    if (guard && (act === 'opt' || act === 'check' || (act === 'pal' && PZ.mech === 'fill') || (act === 'cell' && (PZ.mech === 'tap' || PZ.mech === 'order')))) {
      const chk = guard.checkTap(b.dataset.i || b.dataset.id || act);
      if (!chk.ok) return;
    }
    audio();
    if (act === 'opt') pickOption(+b.dataset.i, b, dropped);
    else if (act === 'pal') pickPalette(+b.dataset.i, b, dropped);
    else if (act === 'cell') tapCell(b.dataset.id, b);
    else if (act === 'undo') { V.built.pop(); sound('tick'); redraw(); }
    else if (act === 'clear') { V.sel.clear(); sound('tick'); redraw(); }
    else if (act === 'check') check();
  }
  function pickOption(i, btn, dropped) {
    const o = PZ.opts[i];
    if (!o || V.marks['opt' + i]) return;
    Train.place(btn, o.right, () => markOption(i, btn, o), dropped);
  }
  function markOption(i, btn, o) {
    V.tries++;
    if (o.right) { V.marks['opt' + i] = 'right'; solve(V.tries === 1); return; }
    V.marks['opt' + i] = 'gone'; V.misses++;
    if (V.misses >= 2 || PZ.opts.filter((x, k) => !V.marks['opt' + k]).length <= 1) { missed(btn); giveAnswer(); return; }
    redraw(); missed($(`#answers [data-i="${i}"]`));
  }
  function pickPalette(i, btn, dropped) {
    const tok = PZ.palette[i];
    if (PZ.mech === 'build') {
      if (V.built.length >= PZ.n) { setMsg('Your train is full. Press Check, or take one off.', 'try'); return; }
      Train.place(btn, true, () => {
        V.built.push(tok); V.justBuilt = true;
        if (!isTrain()) sound('tick');
        redraw();
      }, dropped);
      return;
    }
    const id = PZ.slots[V.fillAt]; if (!id) return;
    const cell = findCell(id);
    const fits = A.key(tok) === A.key(cell.tok);
    Train.place(btn, fits, () => fillSlot(btn, cell, tok, fits), dropped);
  }
  function fillSlot(btn, cell, tok, fits) {
    const id = cell.id, i = btn.dataset.i;
    if (fits) {
      V.filled[id] = tok; V.justId = id; V.fillAt++; V.slotMiss = 0; if (!isTrain()) sound('tick');
      if (V.fillAt >= PZ.slots.length) solve(V.misses === 0); else { redraw(); setMsg(PZ.slots.length > 1 ? 'Yes. Now the next one.' : PZ.prompt, 'info'); }
      return;
    }
    V.misses++; V.slotMiss++;
    if (V.misses >= 8) { missed(btn); giveAnswer('Let’s finish this one together. '); return; }
    if (V.slotMiss >= 4) {
      // Still stuck after the clue: put this one in for him, so it never turns into a battle.
      V.filled[id] = cell.tok; V.justId = id; V.fillAt++; V.slotMiss = 0;
      if (V.fillAt >= PZ.slots.length) { giveAnswer('I’ve put that one in for you. '); return; }
      redraw(); missed(null, 'I’ve put that one in for you. Now the next one.'); return;
    }
    if (V.slotMiss >= 2) { V.ghostSlots.add(id); redraw(); missed($(`#answers [data-i="${i}"]`), 'Here’s a clue: I’ve shown the piece faintly.'); return; }
    missed(btn);
  }
  function tapCell(id, el) {
    if (PZ.mech === 'tap') {
      V.tries++;
      if (PZ.rightIds.includes(id)) {
        if (isTrain()) Feel.snap();
        V.marks[id] = 'right'; solve(V.tries === 1); return;
      }
      V.marks[id] = 'nope'; V.misses++;
      if (V.misses >= 2) { missed(el); giveAnswer(); return; }
      redraw(); missed($(`#scene [data-id="${id}"]`));
    } else if (PZ.mech === 'select') {
      if (V.sel.has(id)) V.sel.delete(id);
      else {
        if (PZ.maxSel && V.sel.size >= PZ.maxSel) {
          V.sel.clear(); V.misses++; redraw();
          missed(null, 'That’s a lot of squares. Let’s start this one again.'); return;
        }
        V.sel.add(id);
      }
      sound('tick'); redraw();
    } else if (PZ.mech === 'order') {
      if (V.order.includes(id)) return;
      const want = PZ.orderIds[V.order.length];
      if (id === want) {
        V.order.push(id); V.marks[id] = 'picked'; sound('tick');
        if (V.order.length === PZ.orderIds.length) solve(V.misses === 0); else redraw();
        return;
      }
      V.misses++;
      if (V.misses >= 3) { missed(el); giveAnswer(); return; }
      missed(el);
    }
  }
  const normKey = ids => {
    const pts = ids.map(id => id.slice(1).split('_').map(Number));
    const mx = Math.min(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1]));
    return pts.map(p => (p[0] - mx) + ',' + (p[1] - my)).sort().join(' ');
  };
  function check() {
    V.checks++;
    if (PZ.mech === 'build') {
      const r = PZ.check(V.built);
      if (r.ok) { if (r.explain) PZ.explain = r.explain; solve(V.checks === 1); return; }
      V.misses++;
      if (r.cut !== undefined) V.built = V.built.slice(0, r.cut);
      if (V.checks >= 3) { missed(null); giveAnswer(PZ.own ? 'Here is one way to do it. ' : ''); return; }
      redraw(); missed(null, r.msg); return;
    }
    if (PZ.mech === 'select') {
      const want = new Set(PZ.want);
      const ok = PZ.shiftOk && V.sel.size ? normKey([...V.sel]) === normKey(PZ.want) : (V.sel.size === want.size && [...want].every(id => V.sel.has(id)));
      if (ok) { solve(V.checks === 1 && V.misses === 0); return; }
      V.misses++;
      let wrong = 0;
      [...V.sel].forEach(id => { if (!want.has(id)) { V.sel.delete(id); wrong++; } });
      const left = [...want].filter(id => !V.sel.has(id)).length;
      if (V.checks >= 3) { missed(null); giveAnswer(); return; }
      redraw();
      missed(null, wrong ? `${wrong === 1 ? 'One square' : wrong + ' squares'} didn’t fit, so I took ${wrong === 1 ? 'it' : 'them'} away.${left ? ' Some are still missing.' : ''}` : 'Some squares are still missing.');
    }
  }
  function solve(clean) {
    V.solved = true; V.lit = !PZ.noLight;
    const star = clean && !V.demo;
    V.star = star;
    let flyingStar = false;
    if (!V.demo) flyingStar = record(star);
    if (!flyingStar) sound(V.demo ? 'tick' : (star ? 'right' : 'tick'));
    drawPlay();
    // Kas, 15 Dec 2026: a few words only once it is solved. The reason (PZ.explain) shows only when the answer is given after 3 misses.
    let text = star ? pick(['Yes!', 'That’s right!', 'Well done!', 'Brilliant!', 'You got it!']) : 'That’s it.';
    if (V.copy) text = 'Well done!';
    setMsg(text, 'good');
    drawButtons(); drawTop();
    if (V.moved) sound('level');
    lightUp();
    if (autoRead() || V.copy) say(V.copy ? 'Well done!' : text);
  }
  function giveAnswer(lead) {
    V.revealed = true; V.solved = true; V.lit = !PZ.noLight;
    if (PZ.mech === 'choose') PZ.opts.forEach((o, i) => { if (o.right) V.marks['opt' + i] = 'right'; });
    if (PZ.mech === 'tap') V.marks[PZ.showRight || PZ.rightIds[0]] = 'right';
    if (PZ.mech === 'build') V.built = PZ.solution.slice();
    if (PZ.mech === 'order') { V.order = PZ.orderIds.slice(); PZ.orderIds.forEach(id => { V.marks[id] = 'picked'; }); }
    if (PZ.mech === 'fill') PZ.slots.forEach(id => { V.filled[id] = findCell(id).tok; });
    if (PZ.mech === 'select') V.sel = new Set(PZ.want);
    if (!V.demo) record(false);
    drawPlay();
    setMsg(((lead || 'Here’s the answer. ') + PZ.explain).trim(), 'info');
    drawButtons(); drawTop();
    lightUp();
  }

  /* ---------- light up the bits that repeat, with a note for each piece ---------- */
  async function lightUp() {
    const id = V.id;
    if (PZ.noLight) return;
    await wait(motionOK() ? 350 : 0);
    const els = $$('#scene [data-u]');
    if (!els.length || V.id !== id) return;
    const groups = new Map();
    els.forEach(e => { const u = e.dataset.u; if (!groups.has(u)) groups.set(u, []); groups.get(u).push(e); });
    const keys = [...groups.keys()].sort((a, b) => +a - +b).slice(0, 8);
    if (!motionOK()) return;
    for (const k of keys) {
      if (V.id !== id) return;
      const g = groups.get(k).filter(e => e.isConnected);
      g.forEach(e => e.classList.add('glow'));
      for (const e of g) { if (e.dataset.note !== undefined) { sound('note', +e.dataset.note); await wait(120); } }
      await wait(200);
      g.forEach(e => e.classList.remove('glow'));
    }
  }

  /* ---------- recording: stars, saving, and telling the ladder ---------- */
  function record(star) {
    if (V.copy) { if (guard) guard.finishItem(star); return false; }
    const plan = PLAN, kind = PZ.kind, stg = stageOf(plan.stage);
    const gInfo = guard ? guard.finishItem(star) : { impulsive: false, ms: 0 };
    const clean = star && !gInfo.impulsive;
    const support = V.hints > 0 ? 'prompted' : 'none';
    const s = P.kinds[kind] || [0, 0]; s[0]++; if (clean) s[1]++; P.kinds[kind] = s;
    P.rounds++; if (clean) P.stars++;
    session.count++; if (!gInfo.impulsive) session.nonImpulsive++; if (clean) session.firstTry++;
    P.recent.push({ s: plan.stage, k: kind, ok: clean ? 1 : 0, f: plan.flavour }); if (P.recent.length > 40) P.recent = P.recent.slice(-40);
    const before = ladder.stage;
    ladder.result(plan, clean, { support, impulsive: !!gInfo.impulsive });
    // One miss: another one like it next (once). Two in a row: the ladder has gone a step easier.
    lastMiss = !clean && plan.flavour === 'level' && !plan.peek ? { stage: plan.stage, step: Math.min(plan.step || 0, stg.steps.length - 1), item: plan.item } : null;
    V.moved = ladder.stage !== before;
    save();

    const meta = {
      stageId: stg.id,
      branch: WORLDS[PZ.w].id,
      band: stg.band,
      hints: V.hints,
      support,
      ms: gInfo.ms || undefined,
      impulsive: gInfo.impulsive || undefined,
      errorType: !clean ? (KINDS[kind] ? KINDS[kind].name : kind) : undefined,
      prompt: PZ.prompt
    };
    let starWon = false;
    if (star) starWon = !!Stars.win(stg.skill, meta);
    else Stars.miss(stg.skill, meta);
    return starWon;
  }

  /* ---------- "Watch me": Ollie shows how (a new kind of puzzle, or after 3 misses). kit/turn.js ---------- */
  const show = Turn.show({ curtain: '#C9655A', top: '#F8EBCF' });
  let againBtn = null, resume = null;   // resume: the puzzle to go back to after "Show me again"
  const hideOwl = () => { show.stop(); $('#carry').hidden = true; };
  // For each kind: how he looks at it, then what he finds. Always about himself, never telling the child.
  const ALONG = 'I look along the pattern.', ROUND = 'I go round the necklace.', TILES = 'I look at the tiles.', JUMPS = 'I look at the jumps.', GROWS = 'I look at how it grows.', TURNS = 'I look at how it turns.', GOES_UP = 'I look at how it goes up.';
  const THINKS = {
    copy: ['I look at the top train.', 'I make mine the same.'], next: [ALONG, 'This one comes next.'], ringNext: [ROUND, 'This bead comes next.'],
    carry: [ALONG, 'I keep it going.'], ringFinish: [ROUND, 'I keep it going.'],
    order: ['I look at all the towers.', () => (/tallest to/.test(PZ.prompt) ? 'I start with the tallest.' : 'I start with the shortest.')],
    size: ['I look at the sizes.', 'This size comes next.'], tileRow: ['I look down the garden.', 'This row comes next.'], tileFinish: [TILES, 'I keep it going.'],
    numNext: [JUMPS, 'This number comes next.'], gridNext: ['I look at the coloured numbers.', 'I count on. This one comes next.'], gridShape: ['I look at the coloured numbers.', 'This one matches.'],
    grow: [GROWS, 'This step comes next.'], growBuild: [GROWS, 'I build the next step.'], growAdd: ['I look for the new blocks.', 'This many are added.'],
    turnNext: [TURNS, 'This one comes next.'], flipNext: ['I look at how it flips.', 'This one comes next.'],
    mirrorWhich: ['I look at the picture.', 'This is the mirror picture.'], mirrorFinish: ['I look at the coloured side.', 'I make the other side match.'], mirrorLine: ['I look at the picture.', 'The two halves match here.'],
    missing: [ALONG, 'This one is missing.'], ringMissing: [ROUND, 'This bead is missing.'], tileMissing: [TILES, 'This tile is missing.'], gaps: [ALONG, 'I fill the gaps.'], tileGaps: [TILES, 'I fill the gaps.'],
    growMissing: [GROWS, 'This step is missing.'], numMissing: [JUMPS, 'This number is missing.'], turnMissing: [TURNS, 'This one is missing.'],
    fix: [ALONG, 'This one is wrong.'], ringFix: [ROUND, 'This bead is wrong.'], tileFix: [TILES, 'This tile is wrong.'], numFix: [JUMPS, 'This number is wrong.'],
    unit: [ALONG, 'It starts again here.'], bit: [ALONG, 'This bit repeats.'], is: [ALONG, () => (PZ.scene.unit ? 'It repeats. It is a pattern.' : 'It does not repeat.')],
    ringJoin: [ROUND, () => (PZ.scene.joinBad ? 'It does not join up.' : 'It joins up.')], same: ['I look along the train.', 'This one has the same pattern.'], tileMotif: [TILES, 'This block repeats.'],
    letters: ['I look along the train.', 'These letters match.'], make: [ALONG, 'I make the same pattern.'], own: ['I choose a bit.', 'I do it again and again.'],
    far: [ALONG, 'I count on. This is the one.'], growCount: [GROWS, 'I count on. This many blocks.'], ringCount: [ROUND, 'I count the beads. This many.'],
    growTable: [GOES_UP, 'This number is missing.'], growFar: [GOES_UP, 'I count on. This many blocks.'],
    machineOut: ['I look at the rule.', 'This number comes out.'], ruleUse: ['I look at the rule.', 'I use it each time. This is the number.'],
    machineRule: ['I look at what goes in, and what comes out.', 'This is the rule.'], machineIn: ['I work backwards.', 'This number went in.'], ruleFind: [JUMPS, 'This is the rule.'],
  };
  const thinks = i => { const t = (THINKS[PZ.kind] || [ALONG, 'This is the one.'])[i]; return typeof t === 'function' ? t() : t; };
  // The bits he touches while he looks: a few, in order
  function lookAt() {
    const type = PZ.scene.type, known = el => !/\b(q|gap|empty|later|open)\b/.test(el.className);
    const cells = $$('#scene [data-id]').filter(known), w = PZ.scene.w || 1;
    if (PZ.mech === 'build') return PZ.own ? [] : cells.filter(el => !el.dataset.id.startsWith('r' + PZ.scene.rows.findIndex(x => x.build))).slice(0, 6);
    if (type === 'grid') {
      const on = $$('#scene .cell.on');
      if (on.length) return on.slice(0, 4);
      return (PZ.kind === 'tileRow' ? cells.filter((el, i) => i % w === 0) : cells).slice(0, 4);
    }
    if (type === 'mirror') return $$('#scene .mcell.given, #scene .pic').slice(0, 3);
    if (type === 'machine') return $$('#scene .mrule:not(.q), #scene .mnum:not(.q)').slice(0, 4);
    if (type === 'figs') { const figs = $$('#scene .fig').filter(known); return (figs.length ? figs : cells).slice(0, 5); }
    return cells.slice(0, 6);
  }
  function demoSteps() {
    const s = [];
    if (PZ.mech === 'choose') {
      const i = PZ.opts.findIndex(o => o.right);
      const to = PZ.target && $(`#scene [data-id="${PZ.target}"]`) ? `#scene [data-id="${PZ.target}"]` : null;
      s.push({ from: `#answers [data-i="${i}"]`, carry: to ? SC.option(PZ.opts[i], piece) : null, to, apply: () => { V.marks['opt' + i] = 'right'; V.solved = true; } });
    } else if (PZ.mech === 'fill') {
      PZ.slots.forEach((id, k) => {
        const want = findCell(id).tok, pi = PZ.palette.findIndex(t => A.key(t) === A.key(want));
        s.push({ from: `#answers [data-i="${pi}"]`, carry: piece(want), to: `#scene [data-id="${id}"]`, apply: () => { V.filled[id] = want; V.fillAt = k + 1; V.justId = id; } });
      });
    } else if (PZ.mech === 'tap') {
      const id = PZ.showRight || PZ.rightIds[0];
      s.push({ to: `#scene [data-id="${id}"]`, tap: true, apply: () => { V.marks[id] = 'right'; V.solved = true; } });
    } else if (PZ.mech === 'build') {
      const row = PZ.scene.rows.findIndex(r => r.build);
      PZ.solution.forEach((t, k) => {
        const pi = PZ.palette.findIndex(x => A.key(x) === A.key(t));
        s.push({ from: `#answers [data-i="${pi}"]`, carry: piece(t), to: `#scene [data-id="r${row}c${k}"]`, apply: () => { V.built.push(t); V.justBuilt = true; } });
      });
      s.push({ to: '#answers [data-act="check"]', tap: true, apply: () => { V.solved = true; } });
    } else if (PZ.mech === 'select') {
      PZ.want.forEach(id => s.push({ to: `#scene [data-id="${id}"]`, tap: true, quick: true, apply: () => { V.sel.add(id); } }));
      s.push({ to: '#answers [data-act="check"]', tap: true, apply: () => { V.solved = true; } });
    } else if (PZ.mech === 'order') {
      PZ.orderIds.forEach(id => s.push({ to: `#scene [data-id="${id}"]`, tap: true, apply: () => { V.order.push(id); V.marks[id] = 'picked'; } }));
    }
    return s;
  }
  function runDemo(plan) {
    const pz = newPuzzle(plan), many = pz.mech === 'build' || pz.mech === 'select';
    const carry = $('#carry');
    const hold = (x, y) => { const b = $('#play').getBoundingClientRect(); carry.style.transform = `translate(${Math.round(x - b.left - 42)}px, ${Math.round(y - b.top - 48)}px)`; };
    return show.run({
      again: !!P.met[plan.e],
      parts: many ? 3 : 2,
      set() { showPuzzle(plan, { demo: true, same: pz }); },
      async act(s) {
        await s.tell(thinks(0));
        for (const el of lookAt()) {
          await s.tap(el, { quick: true, low: 0.6, then: () => { if (motionOK()) { el.classList.remove('glow'); void el.offsetWidth; el.classList.add('glow'); } if (el.dataset.note !== undefined) sound('note', +el.dataset.note); } });
        }
        s.bead();
        const steps = demoSteps();
        if (steps[0]) await s.go(() => $(steps[0].from || steps[0].to));
        await s.tell(thinks(1));
        for (const [n, st] of steps.entries()) {
          const press = /"check"/.test(st.to || '');
          if (press) s.bead();
          const quick = st.quick || n > 0;
          const done = () => {
            carry.hidden = true; carry.innerHTML = ''; st.apply();
            if (isTrain() && st.to) Feel.snap(); else sound('tick');
            redraw();
          };
          if (st.from) await s.tap(() => $(st.from), { quick, then: () => { if (st.to) { carry.innerHTML = st.carry || ''; const e = $(st.from).getBoundingClientRect(); hold(e.left + e.width / 2, e.top + e.height * 0.7); carry.hidden = false; sound('tick'); } else done(); } });
          if (press) { await s.go(() => $(st.to)); await s.tell('I press Check.'); }
          if (st.to) {
            if (st.from) { s.hold(true); await s.go(() => $(st.to), { ms: quick ? 480 : 650, move: hold }); s.hold(false); done(); await s.wait(160); }
            else await s.tap(() => $(st.to), { quick, then: done });
          }
        }
        V.solved = true; V.lit = !PZ.noLight; drawPlay();
        s.bead();
        lightUp();
        await s.wait(900);
      },
      yours() { P.met[plan.e] = 1; save(); showPuzzle(plan, { copy: true, same: pz }); },
    });
  }
  // Ollie in the corner: he shows it once more, the child copies it, then it's back to the same puzzle (as if with a hint)
  function showMeAgain() {
    if (Train.busy() || screenNow !== 'play' || !V || V.demo || !PLAN) return;
    if (!V.copy && !V.solved) resume = { plan: PLAN, pz: PZ };
    P.met[PLAN.e] = 1;
    runDemo(PLAN);
  }

  /* ---------- hints ---------- */
  function showHint() {
    if (Train.busy() || !V || V.solved || V.locked) return;
    const h = PZ.hints[V.hints];
    if (!h) return;
    V.hints++;
    if (h.show) V.vis.add(h.show);
    redraw(); drawButtons();
    setMsg(h.text, 'hint');
    if (autoRead()) say(h.text);
  }

  /* ---------- the flow ---------- */
  let cardLabel = 'Next', cardThen = null;
  function startSitting() {
    if (!session || session.done) newSession();
    nextPuzzle();
  }
  function nextPuzzle() {
    hideOwl();
    if (resume) {
      const back = resume; resume = null;
      if (V && V.copy) { showPuzzle(back.plan, { same: back.pz, hints: 1 }); return; }
    }
    const plan = ladder.next();
    if (plan.card === 'end') { showSummary(); return; }
    if (plan.card === 'expert') { showCard('expert', {}, () => nextPuzzle()); return; }
    if (plan.card === 'again') { ladder.shown(plan); demoNext = true; nextPuzzle(); return; }
    if (plan.card) {   // a stage he hasn't seen: new, a peek at the next one, or a review
      const stg = stageOf(plan.stage);
      showCard(stg.same && plan.card === 'new' ? 'next' : 'stage', { stage: plan.stage }, () => { ladder.shown(plan); nextPuzzle(); });
      return;
    }
    const it = itemFor(plan);
    const p = Object.assign({}, plan, it, { e: it.item.k });
    const kind = it.item.k;
    const again = demoNext && it.flavour !== 'warm' && it.flavour !== 'review';
    if (again) demoNext = false;
    if (SET.watch && (!P.met[kind] || again)) { if (again) P.met[kind] = 1; runDemo(p); return; }
    P.met[kind] = 1;
    showPuzzle(p);
  }
  function onMain() {
    audio();
    if (screenNow === 'map' || screenNow === 'summary') { startSitting(); return; }
    if (screenNow === 'card') { const f = cardThen; cardThen = null; if (f) f(); return; }
    if (!V || !V.solved) return;
    nextPuzzle();
  }

  /* ---------- cards: a new stage, the next stage, Pattern Expert ---------- */
  function stageIcon(n, size) {
    const stg = stageOf(n), W = WORLDS[stg.w];
    return `<svg class="card-icon" viewBox="-50 -50 100 100" aria-hidden="true"${size ? ` width="${size}" height="${size}"` : ''}><circle r="48" fill="${W.col}"/><g transform="scale(1.3)">${A.worldIcon(stg.w, W.col)}</g></svg>`;
  }
  function showCard(type, ev, then) {
    hideOwl();
    screen('card');
    cardThen = then;
    let h = '';
    if (type === 'stage' || type === 'next') {
      const stg = stageOf(ev.stage);
      cardLabel = type === 'next' ? 'Keep going' : 'Let’s go';
      h = `<div class="card-in">${stageIcon(ev.stage)}` +
        `<p class="card-kicker">${type === 'next' ? '⬆️ Next stage! ' : ''}Stage ${ev.stage} of ${TOP}</p><h2>${esc(stg.name)}</h2><p class="card-text">${esc(stg.line)}</p></div>`;
      setMsg(stg.line, 'info');
    } else {
      cardLabel = '';   // Home and Next are on the card
      sound('level');
      h = `<div class="card-in"><svg class="card-icon" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="48" fill="#F4C452"/><g transform="scale(1.3)">${A.worldIcon(8, '#F4C452')}</g></svg>` +
        `<p class="card-kicker">You finished all ${TOP} stages</p><h2>Pattern Expert</h2><p class="card-text">You can spot patterns in lines, circles, tiles, numbers, mirrors and machines. Shall we keep going?</p><div class="sum-btns"><a class="tool" href="../index.html">🏠 Home</a><button type="button" class="tool check" id="card-next">Next${A.icon('next', 24, '#FFFFFF', 3)}</button></div></div>`;
      setMsg('You are a Pattern Expert!', 'good');
    }
    $('#card').innerHTML = h;
    if ($('#card-next')) $('#card-next').addEventListener('click', onMain);
    drawTop(); drawButtons();
    if (autoRead()) say(msgText);
    else if (type === 'stage') speak('Here’s a new puzzle.');
  }

  /* ---------- the journey map ---------- */
  // 16 stops on a winding path: 4 rows of 4 on a wide screen, 2 columns of 8 on a phone held upright.
  function mapLayout() {
    const box = $('#map').getBoundingClientRect();
    const tall = box.width > 0 && box.width < box.height * 0.95;
    if (tall) {
      const pts = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) pts.push([r % 2 ? [440, 160][c] : [160, 440][c], 76 + r * 146]);
      return { w: 600, h: 1180, pts, r: 44, font: 25 };
    }
    const pts = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) pts.push([r % 2 ? [1135, 820, 505, 190][c] : [190, 505, 820, 1135][c], 70 + r * 145]);
    return { w: 1326, h: 590, pts, r: 42, font: 22 };
  }
  function mapSVG() {
    const L = mapLayout(), now = ladder.stage - 1, expert = !!ladder.state.expert;
    const pts = L.pts, seg = [];
    const p = [pts[0]].concat(pts, [pts[pts.length - 1]]);
    for (let i = 1; i < p.length - 2; i++) {
      const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
      seg.push(`M${p1[0]} ${p1[1]}C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`);
    }
    let s = `<svg class="map-svg" viewBox="0 0 ${L.w} ${L.h}" preserveAspectRatio="xMidYMin meet" role="group" aria-label="The pattern journey: ${TOP} stages joined by a path.">` +
      `<rect x="6" y="6" width="${L.w - 12}" height="${L.h - 12}" rx="24" fill="#F8EEDB"/>`;
    s += `<path d="${seg.join('')}" fill="none" stroke="#EDDDBD" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
    seg.forEach((d, i) => { s += `<path d="${d}" fill="none" stroke="${i < now || expert ? '#E3A12A' : '#BF9761'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 16"/>`; });
    const R = L.r;
    pts.forEach(([x, y], i) => {
      const stg = STAGES[i], W = WORLDS[stg.w], state = i < now || expert ? 'done' : i === now ? 'now' : 'later';
      let g = '';
      if (state === 'now') g += `<g class="map-go" role="button" tabindex="0" aria-label="Go: stage ${i + 1}, ${esc(stg.name)}"><circle cx="${x}" cy="${y + 10}" r="${R + 44}" fill="transparent"/><circle class="map-pulse" cx="${x}" cy="${y}" r="${R + 12}" fill="none" stroke="#F4C452" stroke-width="7"/>`;
      g += `<g${state === 'later' ? ' class="later"' : ''}><circle cx="${x}" cy="${y}" r="${R}" fill="#FFFDF7" stroke="#D9C29A" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${R - 8}" fill="${W.col}"/><g transform="translate(${x} ${y}) scale(${((R - 8) / 46).toFixed(2)})">${A.worldIcon(stg.w, W.col)}</g></g>`;
      g += `<circle cx="${x - R * 0.72}" cy="${y - R * 0.72}" r="15" fill="${state === 'now' ? '#2F5DA8' : '#FFFDF7'}" stroke="${state === 'now' ? '#2F5DA8' : '#D9C29A'}" stroke-width="2.5"/><text x="${x - R * 0.72}" y="${y - R * 0.72 + 6}" text-anchor="middle" class="map-num${state === 'now' ? ' on' : ''}">${i + 1}</text>`;
      if (state === 'done') g += `<circle cx="${x + R * 0.72}" cy="${y - R * 0.72}" r="15" fill="#F4C452" stroke="#FFFDF7" stroke-width="3"/><path d="M${x + R * 0.72 - 7} ${y - R * 0.72}l5 5 9 -10" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      const name = stg.short, w = Math.round(name.length * L.font * 0.52 + 26);
      g += `<rect x="${x - w / 2}" y="${y + R + 6}" width="${w}" height="${L.font + 12}" rx="${(L.font + 12) / 2}" fill="${state === 'now' ? '#2F5DA8' : '#FFFDF7'}" stroke="${state === 'now' ? '#2F5DA8' : '#E2CBA3'}" stroke-width="2"/>` +
        `<text x="${x}" y="${y + R + 6 + L.font * 0.98}" text-anchor="middle" class="map-label${state === 'now' ? ' on' : ''}" style="font-size:${L.font}px">${esc(name)}</text>`;
      if (state === 'now') g += '</g>';
      s += g;
    });
    const [cx, cy] = pts[Math.min(now, TOP - 1)];
    const right = cx + R + 70 < L.w;
    s += `<g transform="translate(${right ? cx + R + 34 : cx - R - 34} ${cy + 22}) scale(.42)"><g class="owl-bob">${A.owl(false)}</g></g>`;
    return s + '</svg>';
  }
  function showMap() {
    hideOwl();
    screen('map');
    const stg = stageOf(ladder.stage);
    $('#map').innerHTML = `<div class="map-head"><h2>Your pattern journey</h2><p>${TOP} stages. Each one starts easy.</p></div><div class="map-box"></div>`;
    $('#map .map-box').innerHTML = mapSVG();
    setMsg(P.rounds ? `Stage ${ladder.stage}: ${stg.name}. Tap it to go in.` : 'Welcome to Patterns! Tap stage 1 to start.', 'info');
    const go = $('#map .map-go');
    if (go) {
      go.addEventListener('click', onMain);
      go.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onMain(); } });
    }
    drawTop(); drawButtons();
  }
  let mapTimer = 0;
  window.addEventListener('resize', () => { clearTimeout(mapTimer); mapTimer = setTimeout(() => { if (screenNow === 'map') showMap(); }, 200); });

  /* ---------- end of a sitting ---------- */
  function showSummary() {
    hideOwl();
    screen('summary');
    session.done = true;
    Stars.done({ quiet: true, kind: 'sitting', tried: session.nonImpulsive, targetSitting: sitLen(), fullSitting: true });
    const n = session.count;
    $('#summary').innerHTML = `<div class="sum-in"><div class="sum-star">${A.starIcon(110)}</div>` +
      `<h2>That’s ${n} ${n === 1 ? 'puzzle' : 'puzzles'}! 🎉</h2><p class="sum-sub">Shall we keep going?</p>` +
      `<p class="sum-where">${esc(ladder.label())}</p>` +
      `<div class="sum-btns"><a class="tool" href="../index.html">🏠 Home</a><button type="button" class="tool check" id="sum-next">Next${A.icon('next', 24, '#FFFFFF', 3)}</button></div></div>`;
    $('#sum-next').addEventListener('click', onMain);
    setMsg('Well done!', 'good');
    drawTop(); drawButtons();
    if (autoRead()) say('Shall we keep going?');
  }

  /* ---------- grown-ups panel ---------- */
  let levelChanged = false, resetArmed = false, resetTimer = 0, showHow = false;
  function renderGrownups() {
    const lp = ladder.panel();
    const rows = lp.skills.map((k, i) => k.t ? `<tr><th>${i + 1}. ${esc(k.name)}</th><td>${Math.round(100 * k.f / k.t)}%</td><td>${k.f} of ${k.t}</td></tr>` : '').join('');
    const recent = P.recent.slice(-12).reverse().map(x => `<li><span class="${x.ok ? 'ok' : 'no'}">${x.ok ? '★' : '·'}</span> ${esc(KINDS[x.k] ? KINDS[x.k].name : x.k)}${x.f !== 'level' ? ` <em>(${esc(FLAVOUR[x.f] || x.f)})</em>` : ''}</li>`).join('');
    const tog = (key, label, on) => `<label class="g-toggle"><input type="checkbox" data-set="${key}"${on ? ' checked' : ''}> ${label}</label>`;
    const themes = PW.ALL_THEMES.map(t => {
      const first = Object.keys(A.THEMES[t].pieces)[0];
      return `<button type="button" class="g-theme" data-theme="${t}" aria-pressed="${SET.themes[t] !== false}">${A.svg({ theme: t, id: first }, 'pc')}${esc(A.THEMES[t].label)}</button>`;
    }).join('');
    const stg = stageOf(ladder.stage), step = stg.steps[ladder.step] || stg.steps[0];
    $('#grown-body').innerHTML =
      `<section><h3>Where he is</h3><p><strong>${esc(lp.where)}</strong></p>` +
      `<p>Puzzles at this step: ${esc(step.items.map(it => KINDS[it.k].name).filter((x, i, a) => a.indexOf(x) === i).join(', '))}.</p>` +
      `<p>${esc(lp.rule)}</p><p>${esc(lp.chal)}</p>` +
      `<p class="g-label">Move to a stage:</p><div class="g-stages">${lp.stages.map(st => `<button type="button" class="tool${st.current ? ' is-current' : ''}" data-g="stage" data-n="${st.n}"${st.current ? ' aria-current="true"' : ''}>${st.n}. ${esc(st.name)}</button>`).join('')}</div>` +
      `<div class="g-row"><button type="button" class="tool" data-g="easier">− Easier step</button><button type="button" class="tool" data-g="harder">Harder step +</button><button type="button" class="tool" data-g="show">👀 Show how to play</button></div></section>` +
      `<section><h3>Settings</h3>${tog('watch', 'Ollie shows each new kind of puzzle first (“Watch me”)', SET.watch)}${tog('read', 'Read questions out loud (all games)', autoRead())}` +
      `${tog('sounds', 'Sounds and chimes', Kit.soundsOn())}${tog('calm', 'Calm mode: less movement, no chimes', SET.calm)}</section>` +
      `<section><h3>Pieces he likes</h3><p>Repeating patterns use only the pieces switched on. Keep at least two on.</p><div class="g-themes">${themes}</div></section>` +
      `<section><h3>Right first time</h3>${rows ? `<table class="g-table"><tbody>${rows}</tbody></table>` : '<p>Nothing yet.</p>'}` +
      `${recent ? `<p class="g-label">Recent puzzles:</p><ul class="g-recent">${recent}</ul>` : ''}</section>` +
      '<section><h3>How it works</h3><ul class="g-how">' +
      `<li>${TOP} stages in the school order of the ideas: copying and carrying on a pattern, bits of three, size, tiles, longer bits, counting patterns, growing patterns, turns, mirrors, then what is missing, spotting the wrong one, which bit repeats, far along the pattern and number machines.</li>` +
      '<li>Every stage mixes the worlds, so the same idea comes on a train, a necklace, tiles or numbers. Each stage starts easy and gets harder in small steps.</li>' +
      '<li>Moving on is the hub’s shared ladder. The last five stages are harder kinds: each opens only once he is fluent, on different days.</li>' +
      '<li>Ollie shows each new kind of puzzle once, then your child copies the same one (no star). One mistake: another one like it. Two in a row: one step easier. Three in a row: Ollie shows it again.</li>' +
      `<li>Each sitting follows the Sensory Profile sitting length (now ${sitLen()} puzzles), with warm-ups and reviews (“Remember this one?”). Stars follow the hub’s effort points and save to My Stars and the Parent Report.</li>` +
      '<li>The hardest puzzles (rules for any step, shape grids, “this changes to that”) are kept for a later game for older learners.</li></ul>' +
      `<p><a class="tool" href="../parent-report.html?game=maths%2Fpatterns.html">📊 Open full parent report →</a></p></section>` +
      `<section><h3>Start again</h3><p>Back to stage 1. His stars stay.</p><button type="button" class="tool warn" data-g="reset">${resetArmed ? 'Tap again to start again from stage 1' : 'Start again from stage 1'}</button></section>`;
  }
  function onGrownClick(ev) {
    const b = ev.target.closest('button');
    if (!b) return;
    const g = b.dataset.g;
    if (g) hasSaved = true;   // a grown-up's change is kept even before any puzzle
    if (g === 'stage') { ladder.moveTo(+b.dataset.n); levelChanged = true; }
    else if (g === 'easier') { ladder.easier(); levelChanged = true; }
    else if (g === 'harder') { ladder.harder(); levelChanged = true; }
    else if (g === 'show') { showHow = true; levelChanged = true; $('#grownups').close(); return; }
    else if (g === 'reset') {
      if (!resetArmed) {
        resetArmed = true; clearTimeout(resetTimer);
        resetTimer = setTimeout(() => { resetArmed = false; if ($('#grownups').open) renderGrownups(); }, 3000);
      } else {
        resetArmed = false; ladder.restart(); lastMiss = null; levelChanged = true;
      }
    } else if (b.dataset.theme) {
      const t = b.dataset.theme, on = SET.themes[t] !== false;
      if (on && themesOn().length <= 2) return;
      SET.themes[t] = !on; saveSet(); PW.setThemes(themesOn());
      b.setAttribute('aria-pressed', String(!on));
      return;
    } else return;
    save();
    renderGrownups();
  }
  function onGrownChange(ev) {
    const t = ev.target, k = t.dataset.set;
    if (!k) return;
    if (k === 'watch') { SET.watch = t.checked; saveSet(); }
    if (k === 'calm') { SET.calm = t.checked; saveSet(); document.body.classList.toggle('calm', SET.calm); }
    if (k === 'read') Kit.setting('readAloud', t.checked);
    if (k === 'sounds') { Kit.setting('sounds', t.checked); drawTop(); }
  }
  function onGrownClose() {
    const changed = levelChanged; levelChanged = false;
    if (showHow) {
      showHow = false;
      if (screenNow === 'play' && PLAN && !V.demo) { showMeAgain(); return; }
      demoNext = true;
    }
    if (!changed) { if (screenNow === 'map') showMap(); else drawTop(); return; }
    lastMiss = null;
    if (screenNow === 'play') { if (!session || session.done) newSession(); nextPuzzle(); }
    else if (screenNow === 'map') showMap();
    else drawTop();
  }

  /* ---------- start ---------- */
  function init() {
    document.body.insertAdjacentHTML('afterbegin', A.defs());
    document.body.classList.toggle('calm', SET.calm);
    $('#say-btn').innerHTML = A.icon('speak', 22);
    $('#hint-btn').innerHTML = `${A.icon('bulb', 22)}Hint`;
    if (Kit.loadVoicePack) Kit.loadVoicePack(Kit.url('maths/patterns/audio'));
    againBtn = show.againButton($('#play'), showMeAgain);
    $('#grown-close').innerHTML = A.icon('close', 22);
    Train.init(answer);
    $('#play').addEventListener('click', ev => answer(ev.target.closest('[data-act]')));
    $('#main-btn').addEventListener('click', onMain);
    $('#hint-btn').addEventListener('click', showHint);
    $('#say-btn').addEventListener('click', () => { audio(); say(screenNow === 'play' && V && !V.solved && $('#msg').dataset.kind === 'info' ? PZ.prompt : msgText); });
    $('#sound-btn').addEventListener('click', () => { Kit.setting('sounds', !Kit.soundsOn()); drawTop(); if (Kit.soundsOn()) sound('tick'); });
    const dlg = $('#grownups');
    $('#grown-btn').addEventListener('click', () => { levelChanged = false; resetArmed = false; renderGrownups(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
    $('#grown-close').addEventListener('click', () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); });
    dlg.addEventListener('click', onGrownClick);
    dlg.addEventListener('change', onGrownChange);
    dlg.addEventListener('close', onGrownClose);
    showMap();
  }

  // For testing in a browser: window.patternsGame
  window.patternsGame = {
    get progress() { return P; }, get view() { return V; }, get puzzle() { return PZ; }, get plan() { return PLAN; }, get session() { return session; }, get screen() { return screenNow; },
    ladder, STAGES, WORLDS, KINDS,
    puzzleFor(ref, opts = {}) { if (!session) newSession(); const it = window.PStages.entry(ref); showPuzzle({ stage: ladder.stage, step: ladder.step, item: it, e: it.k, flavour: opts.flavour || 'level' }, opts); },
    start: startSitting, map: showMap, show, runDemo, showMeAgain, say, THINKS,
    demo(ref) { if (!session) newSession(); const it = window.PStages.entry(ref); return runDemo({ stage: ladder.stage, step: ladder.step, item: it, e: it.k, flavour: 'level' }); },
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
