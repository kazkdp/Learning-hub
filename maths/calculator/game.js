/* Calculator Studio – a chapter (maths/calculator/game.js), shown when the address has one: maths/calculator.html?ch=keys.
   Each chapter has its own ladder (kit/ladder.js) and is saved and reported as "maths/calculator/keys.html" (kit/stars.js reads
   <html data-chapter-param="ch">). The ladder picks the stage and step, ch-*.js makes the puzzle, keypad.js is the calculator,
   dots.js and scenes.js show what is happening, and kit/coach.js runs the cards, the 👪 panel and Ollie's turn.
     1. showing a puzzle   2. pressing   3. right or not   4. the cards   5. help   6. what comes next   7. Watch me   8. starting up
   🔒 Kas, 22 Dec 2026: the tap guard (kit/guard.js) is for the answer cards only. Never put it on the calculator's keys.
   From the fourth stage on a wrong key goes in: seeing a slip and rubbing it out with ⌫ is the skill, so a slip he puts right
   himself costs nothing. A wrong answer after = plays out too, then he tries again. */
(function () {
  'use strict';
  const S = window.Studio, $ = S.$, CH = CalcPuzzles.chapters[S.chapter];
  if (!CH) return;
  const LIST = CH.STAGE_LIST, STAGES = [null].concat(LIST), pad = S.pad, dots = S.dots, scene = S.scene, say = S.say;
  const IDLE_MS = 13000, NEXT_MS = 2400, SLIP_MS = 3500;
  const state = { item: null, phase: null, phases: [], plan: null, at: 0, pos: 0, misses: 0, itemMisses: 0, slips: 0, slipped: false, support: 'none', hints: 0, impulsive: false, t0: 0, busy: true, paused: true, solved: false, demo: false, guide: false, copy: false, back: null };
  let ladder = null, idleT = 0, nextT = 0, slipT = 0, item = 0;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const pairs = (t) => String(t).replace(/^([\d.]+) ([+−×÷]) ([\d.]+)( =.*)?$/, (m, a, op, b, r) => '<span class="a">' + a + '</span> ' + op + ' <span class="b">' + b + '</span>' + (r || ''));   // blue first, orange second

  /* ---------- 1. showing a puzzle ---------- */
  function capsHtml(ph) {
    let after = false; const keys = ph.keys || ph.model;
    return '<span class="caps' + (ph.big === true ? ' huge' : '') + '">' + ph.caps.map((c, i) => {
      const k = keys[i], digit = /^[0-9.]$/.test(k), op = CalcLogic.OPS.indexOf(k) >= 0, tone = digit ? (keys.length > 3 ? (after ? 'second' : 'first') : '') : Keypad.kind(k);
      if (op) after = true;
      return '<span class="cap ' + tone + (c === null ? ' gap' : '') + '" data-i="' + i + '">' + (ph.old ? Keypad.segments(k) : Keypad.face(k)) + '</span>';
    }).join('') + '</span>';
  }
  function drawTask(ph) {
    ask(ph.ask);
    $('model').innerHTML = (ph.words ? '<p class="words">' + ph.words + '</p>' : '') + (ph.big && ph.big !== true ? '<span class="sumtext">' + pairs(ph.big) + '</span>' : '') + (ph.text ? '<span class="sumtext">' + pairs(ph.text) + '</span>' : '') + (ph.caps ? capsHtml(ph) : '');
    mark();
  }
  function ask(text, tone) { $('ask').className = 'pp-ask ask' + (tone ? ' ' + tone : ''); $('ask').textContent = text; }
  /* How far he has got: the keys pressed so far against the keys of this puzzle. */
  const keysOf = (ph) => ph.keys || ph.model || [];
  const copies = (ph) => ph && (ph.t === 'type' || (ph.t === 'sum' && !!(ph.text || ph.caps)));   // a sum he copies key by key
  function progress() {
    const ph = state.phase, keys = keysOf(ph);
    if (ph.t === 'keys') return { ok: true, n: state.pos, next: keys[state.pos] };
    const typed = pad.view().typed, ok = typed.every((k, i) => k === keys[i]);
    return { ok: ok, n: typed.length, next: ok ? keys[typed.length] : '⌫' };
  }
  function mark(entered) {   // entered = the sum has gone in, so every key of it is done
    const ph = state.phase, caps = $('model').querySelectorAll('.cap');
    if (!ph || ph.t === 'choose' || ph.t === 'show') { pad.glow(null); return; }
    const p = entered || state.solved ? { ok: true, n: 99 } : progress();
    caps.forEach((c) => { const i = Number(c.dataset.i); c.classList.toggle('done', p.ok && i < p.n); c.classList.toggle('now', p.ok && i === p.n && !state.solved && caps.length > 1); });
    pad.glow(!state.solved && (ph.glow || state.guide || (state.slipped && !p.ok)) ? p.next : null);
  }
  function drawPicks(ph) {
    $('picks').innerHTML = '';
    if (!ph || ph.t !== 'choose') return;
    ph.options.forEach((op, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-card pick'; b.dataset.i = i; b.innerHTML = op.h; b.addEventListener('click', () => choose(i)); $('picks').appendChild(b); });
  }
  function present(it, demo) {
    clearTimeout(nextT); clearTimeout(idleT); clearTimeout(slipT);
    item++;
    Object.assign(state, { item: it, phases: demo ? it.phases : it.phases.filter((p) => p.t !== 'show'), at: -1, itemMisses: 0, support: 'none', hints: 0, impulsive: false, t0: Date.now(), solved: false, busy: true, paused: false, demo: !!demo });
    $('nextBtn').hidden = true;
    $('left').classList.toggle('has-picks', state.phases.some((p) => p.t === 'choose'));
    pad.lock(false); pad.skin(it.skin || S.skinNow()); pad.mode(it.mode || 'basic'); pad.keys(null); pad.extra(it.extra || null); pad.sign(!!it.sign); pad.broken(it.off || []); if (it.pad) pad.keys(it.pad);
    dots.reset(Object.assign({}, it.look));
    scene.set(it.scene || null); $('dots').style.visibility = it.scene ? 'hidden' : '';
    begin(); nextPhase();
  }
  /* The screen and the picture as they are before he presses anything. */
  function begin() {
    const it = state.item, ph = state.phases[Math.max(0, state.at)];
    if (ph.keep) pad.load(state.phases[state.at - 1].model); else pad.load(state.at > 0 ? [] : it.pre);
    if (state.at <= 0 && it.screen) pad.show(it.screen);
    const v = pad.view();
    if (scene.spec) return scene.typing(v);
    if (it.look.wells) dots.follow(Object.assign(v, { a: 0, empty: false }));
    else if (it.look.show !== undefined) dots.show(it.look.show, it.look.spread ? 1 + item % 50 : 0);
    else if (ph.t === 'choose' && ph.big && !it.look.quiet) think(ph.big);
    else dots.follow(v);
  }
  // before pressing, a sum to think about is shown as its two amounts
  function think(t) { const m = String(t).match(/^(\d+) ([+−×÷]) (\d+)( =|$)/); if (m && +m[1] < 200 && +m[3] < 200) dots.show({ a: +m[1], op: m[2], b: +m[3] }); }
  function nextPhase() {
    const first = state.at < 0;
    state.at++;
    const ph = state.phase = state.phases[state.at];
    Object.assign(state, { pos: 0, misses: 0, slips: 0, slipped: false, wrongNow: false, guide: false });
    if (ph.scene && ph.scene !== scene.spec) { scene.set(ph.scene); scene.typing(pad.view()); }
    if (!first && ph.t === 'sum' && !ph.keep) { if (!ph.scene && state.item.scene !== scene.spec) scene.set(state.item.scene || null); begin(); }
    drawTask(ph); drawPicks(ph);
    pad.lock(ph.t === 'choose' || ph.t === 'show');   // think first: the keys wait
    if (state.demo) return;
    state.busy = false;
    if (ph.t === 'choose') coach.guard.startItem();
    say(ph.say || ph.ask);
    idle();
  }

  /* ---------- 2. pressing ---------- */
  const live = () => !coach.demo.running && !state.paused && !state.busy && !state.solved;
  S.hooks.accept = (k) => {
    const ph = state.phase;
    if (!ph || !live()) return null;
    if (ph.t === 'keys') return k === ph.keys[state.pos];
    if (k === 'C' && state.item.noClear) return false;
    if (k === '=' && (ph.t === 'type' || !pad.view().op) && !(state.item.mode === 'phone' && pad.view().typed.some((x) => CalcLogic.OPS.indexOf(x) >= 0))) return false;
    return true;
  };
  S.hooks.blocked = (k, why) => {
    const ph = state.phase;
    if (!ph || !live()) return;
    idle();
    if (why === 'locked') return $('picks').querySelectorAll('.pick:not(.is-off)').forEach(coach.pulse);
    if (why === 'broken') return tip('That key is broken. Try another key.');
    if (ph.t === 'keys') { miss(); return helpUp(); }
    if (k === 'C') return tip('C clears everything. ⌫ rubs out just the slip.');
    tip(ph.t === 'type' ? ph.tip : 'Press the whole sum. Then press =.');
  };
  S.hooks.change = (v, ev) => {
    const ph = state.phase;
    if (!ph) return;
    if (!state.demo) idle();
    if (ph.t === 'keys') state.pos++;
    const entered = ev.type === 'eq' || ev.type === 'fn';
    mark(entered);
    if (entered) return;
    if (scene.spec) scene.typing(v); else if (state.item.look.wells && v.empty) dots.follow(Object.assign(v, { a: 0, empty: false })); else if (state.item.look.show === undefined || ph.t !== 'keys') dots.follow(v);
    if (ph.t === 'keys' ? state.pos >= ph.keys.length : ph.t === 'type' && v.typed.join('') === ph.keys.join('')) return finish(null);
    if (!state.demo && copies(ph)) slip();
  };
  S.hooks.equals = (ev) => { if (state.phase && state.phase.t === 'sum') finish(ev); };
  /* A wrong key is on the screen. He gets time to see it himself; then the tip, and ⌫ glows. */
  function slip() {
    const ok = progress().ok;
    if (ok) { state.wrongNow = false; state.slipped = false; clearTimeout(slipT); return; }
    if (!state.wrongNow) { state.wrongNow = true; if (state.item.pre && !state.slips) { state.slips = 1; return; } state.slips++; if (state.slips > 3) { miss(); prompted(); } }
    clearTimeout(slipT);
    const me = item, at = state.at;
    slipT = setTimeout(() => { if (me !== item || at !== state.at || !live() || progress().ok) return; state.slipped = true; prompted(); mark(); tip('Look at the screen. ⌫ rubs out a slip.'); }, SLIP_MS);
  }

  /* ---------- 3. right or not ---------- */
  function isRight(ev) {
    const ph = state.phase;
    if (ph.t !== 'sum') return true;
    return Math.abs(ev.result - ph.value) < 1e-6 && (ph.fn ? ev.fn === ph.fn : !ev.plain && (typeof ph.op !== 'string' || ev.op === ph.op) && (!ph.brackets || ev.typed.indexOf('(') >= 0));
  }
  async function finish(ev) {
    const me = item, at = state.at, demo = state.demo, right = isRight(ev || {});
    state.busy = true; clearTimeout(idleT); clearTimeout(slipT);
    if (ev) { if (scene.spec) await scene.equals(ev); else await dots.equals(ev); } else {
      await dots.settle();
      if (scene.spec) { if (!demo) say('Well done!'); await scene.answered(); } else if (state.item.look.show !== undefined) await dots.pulse();
    }
    if (me !== item || at !== state.at) return;
    if (!right) return wrongSum(ev);
    if (demo) return;
    if (state.at < state.phases.length - 1) { await pause(ev ? 700 : 350); if (me === item) nextPhase(); return; }
    solved(ev);
  }
  function wrongSum(ev) {
    const ph = state.phase, me = item, made = pad.view().display;
    miss();
    tip(Math.abs(ev.result - ph.value) < 1e-6 ? 'That makes ' + made + ' too. ' + ph.tip : 'That made ' + made + '. ' + ph.tip);
    setTimeout(() => {
      if (me !== item) return;
      state.pos = 0; state.wrongNow = false; state.slipped = false; begin();
      if (state.misses >= 2) { state.guide = true; prompted(); if (!ph.text && !ph.caps) $('model').insertAdjacentHTML('beforeend', '<span class="sumtext">' + pairs(ph.model.join('').replace(/=$/, '').replace(/([+−×÷])/g, ' $1 ')) + '</span>'); }
      mark(); state.busy = false;
      if (state.misses >= 4) together(); else idle();
    }, 2300);
  }
  function solved(ev) {
    state.solved = true; state.busy = true;
    clearTimeout(idleT); mark(); pad.lock(false);
    if (state.copy) return done('Well done!');
    const plan = state.plan, st = STAGES[plan.stage], it = state.item, last = state.phases[state.phases.length - 1];
    const clean = !state.itemMisses && !state.impulsive, ms = Math.min(120000, Date.now() - state.t0);
    const meta = coach.metaFor(plan.stage, { step: plan.step, support: state.support, hints: state.hints, impulsive: state.impulsive, ms: ms, prompt: it.key + (last.text ? '' : ': ' + state.phases[0].ask) });
    if (clean) Stars.win(st.skill, null, meta); else Stars.miss(st.skill, null, meta);
    const out = ladder.result(plan, clean, { support: state.support, impulsive: state.impulsive });
    coach.updatePanel();
    const words = last.after === 'money' ? 'That is ' + CalcPuzzles.tag(last.value) + '.' : state.itemMisses ? 'That’s it.' : 'Well done!';
    done(words, last.after === 'money' && last.model.length < 11 ? 'That is ' + CalcPuzzles.sayMoney(last.value) + '.' : ev && ev.type === 'eq' ? pad.view().display : !ev && scene.spec && last.t !== 'choose' ? '' : words, (out.note ? 2200 : 0) + (last.after ? 900 : 0));
    if (out.note) { const me = item; setTimeout(() => { if (me === item && state.solved) ask(out.note, 'good'); }, 1100); }
  }
  function done(words, spoken, longer) {
    ask(words, 'good'); if (spoken === undefined) say(words); else if (spoken) say(spoken);
    $('nextBtn').hidden = false;
    nextT = setTimeout(nextItem, NEXT_MS + (longer || 0));
  }

  /* ---------- 4. the answer cards (the only place for the tap guard) ---------- */
  function choose(i, demo) {
    const ph = state.phase, b = $('picks').querySelector('[data-i="' + i + '"]');
    if (!demo) { if (!live() || b.classList.contains('is-off') || !coach.guard.checkTap('p' + i).allow) return; }
    if (i !== ph.right) {
      b.classList.add('is-off'); b.setAttribute('aria-disabled', 'true'); S.blip(210, 0.16, 0.05);
      coach.guard.recordMiss('p' + i); miss(); idle();
      if (state.misses >= 2 || ph.options.length === 2) $('picks').querySelector('[data-i="' + ph.right + '"]').classList.add('is-hint');
      return tip(ph.tip);
    }
    b.classList.remove('is-hint'); b.classList.add('is-right'); S.blip(620, 0.14, 0.05);
    $('picks').querySelectorAll('.pick:not(.is-right)').forEach((x) => x.classList.add('is-off'));
    if (ph.reveal) pad.show(state.item.screen, ph.reveal + ' =');   // what was really pressed
    if (!demo) { if (coach.guard.finishItem(!state.misses).impulsive) state.impulsive = true; }
    state.busy = true; clearTimeout(idleT);
    const me = item, lastOne = state.at >= state.phases.length - 1;
    const shown = scene.spec && lastOne ? scene.answered() : pause(ph.reveal ? 1500 : 850);
    if (demo) return shown;
    return shown.then(() => { if (me !== item) return; if (lastOne) solved(); else nextPhase(); });
  }

  /* ---------- 5. help: a tip, then a glow, then together ---------- */
  function tip(text) { ask(text, 'tip'); say(text); }
  function prompted() { if (state.support === 'none') state.support = 'prompted'; }
  function miss() { state.misses++; state.itemMisses++; }
  function helpUp() {   // the first three stages, where a wrong key stays out
    const ph = state.phase;
    if (state.misses === 1) return tip(ph.tip);
    if (state.misses >= 4) return together();
    state.guide = true; prompted(); mark();
    tip(ph.countTip && state.misses === 2 ? 'Let’s count them together.' : 'Press the glowing key.');
    if (ph.countTip) dots.pulse();
  }
  // after four misses it is done for him, slowly, and play carries on
  async function together() {
    const me = item, ph = state.phase;
    state.support = 'assisted'; state.busy = true; state.guide = true;
    tip('Let’s do it together.');
    await pause(1300);
    for (let n = 0; n < 30 && me === item && !state.solved && state.phase === ph; n++) {
      const k = progress().next; if (!k) break;
      mark(); await pause(500); if (me !== item || state.phase !== ph) return;
      pad.press(k); await pause(350); if (k === '=') break;
    }
  }
  function idle() {
    clearTimeout(idleT);
    const me = item;
    idleT = setTimeout(() => {
      if (me !== item || !live() || document.hidden) return;
      if (document.querySelector('.overlay.show')) return idle();
      const ph = state.phase;
      state.hints++; prompted();
      say(ph.say || ph.ask);
      const c = $('model').querySelector('.cap.now') || $('model').firstElementChild;
      if (ph.t === 'choose') $('picks').querySelectorAll('.pick:not(.is-off)').forEach(coach.pulse); else if (ph.countTip) dots.pulse(); else if (c) coach.pulse(c);
      if (state.hints > 1 || (ph.caps && !ph.caps.includes(null))) if (ph.t !== 'choose' && !ph.countTip) { state.guide = copies(ph) || ph.t === 'keys' || !!ph.fn; mark(); }
      idle();
    }, IDLE_MS);
  }

  /* ---------- 6. what comes next ---------- */
  function nextItem() {
    clearTimeout(nextT);
    state.copy = false;
    if (state.back) {   // he asked to see it again: back to the puzzle he was on
      const b = state.back; state.back = null; state.plan = b.plan;
      present(b.item); prompted(); showOllie(true);
      return;
    }
    const p = ladder.next();
    if (p.card === 'end') return coach.endSitting();
    if (p.card === 'expert') return coach.endCard('expert');
    if (p.card) return showDemo(p.stage, p);
    state.plan = p;
    present(CalcPuzzles.make(S.chapter, LIST[p.stage - 1].id, p.step));
    showOllie(true);
  }

  /* ---------- 7. Watch me: Ollie does one on the paper stage, then the child copies it ---------- */
  // p = the ladder's card, or null when somebody asked to see it again
  async function showDemo(stage, p) {
    clearTimeout(nextT); clearTimeout(idleT);
    coach.stopDemo(); coach.hideAllCards();
    const tok = coach.demo.token, isNew = !!p && p.card !== 'again', on = () => tok === coach.demo.token;
    coach.demo.running = true; state.paused = true; showOllie(false);
    if (p) {
      coach.kindCard(stage, !isNew ? 'again' : p.card === 'challenge' ? 'challenge' : 'new');
      coach.showCard('newKindCard');
      if (isNew) await coach.tell('Here’s a new puzzle.', tok);
      await coach.wait(isNew ? 900 : 2200, tok);
    }
    await coach.stageIn(tok);
    const id = STAGES[stage].id, it = CalcPuzzles.demo(S.chapter, id);
    state.copy = false;
    present(it, true); state.paused = true;
    await coach.stageOpen(it.phases.reduce((n, ph) => n + chunks(ph).length, 0), tok, !isNew);
    for (let n = 0; n < it.phases.length; n++) {
      if (n) nextPhase();
      const ph = state.phase, line = CalcWords.demo(id, ph, n);
      if (ph.t === 'show') { await say(line); await scene.play(); if (!on()) return; await say(CalcWords.demo(id, ph, 'after')); coach.bead(); await coach.wait(1300, tok); continue; }
      if (line) await say(line);
      await coach.wait(250, tok);
      if (ph.countTip) { await dots.pulse(); await coach.wait(300, tok); }
      if (ph.t === 'choose') {
        await coach.point($('picks').querySelector('[data-i="' + ph.right + '"]'), tok);
        if (!on()) return;
        await choose(ph.right, true); coach.bead(); await coach.wait(900, tok);
        continue;
      }
      if (!progress().ok) while (on() && !progress().ok) await pressKey('⌫', tok);   // a slip to rub out first
      for (const part of chunks(ph, progress().n)) {
        for (const k of part) { await pressKey(k, tok); if (!on()) return; }
        coach.bead();
      }
      await coach.wait(1100, tok);
    }
    if (p) ladder.shown(p);
    state.solved = true; state.again = it; state.copyStage = stage;
    await coach.handOver(tok);   // calls yourTurn() when he takes the hand
  }
  // The keys in parts, one bead each: a whole number, a whole bracket, or one key.
  function chunks(ph, from) {
    if (ph.t === 'choose' || ph.t === 'show') return [[ph.right]];
    const out = []; let open = false;
    for (const k of keysOf(ph).slice(from || 0)) {
      const digit = /^[0-9.]$/.test(k), last = out[out.length - 1];
      if (last && (open || (digit && /^[0-9.]$/.test(last[last.length - 1])))) last.push(k); else out.push([k]);
      if (k === '(') open = true; else if (k === ')') open = false;
    }
    return out;
  }
  async function pressKey(k, tok) {
    const works = k === '=' || k === 'x²' || k === '√', me = state.at;
    await coach.fingerTo(() => { const e = pad.keyEl(k), c = coach.centre(e); c.y += e.offsetHeight * 0.26; return c; }, 520, tok);
    await coach.press(tok);
    if (tok !== coach.demo.token) return;
    pad.press(k);
    await say(CalcWords.key(k)); await coach.wait(60, tok); await dots.settle();
    if (!works || me !== state.at) return;
    await coach.wait(scene.spec ? 1100 : 250, tok); await dots.settle();
    if (tok === coach.demo.token) await say(pad.view().display);
    await coach.wait(150, tok);
  }
  // He has taken the hand: his first go is the very puzzle Ollie just did. No star, and the ladder isn't told.
  function yourTurn() {
    const it = state.again; state.again = null;
    if (!it) return nextItem();
    state.copy = true;
    present(it); showOllie(true);
  }
  // Ollie waits in the corner: tap him to see it again, then carry on with the same puzzle.
  let ollieBtn = null;
  function showOllie(on) {
    if (!ollieBtn && coach.turn) ollieBtn = coach.turn.againButton($('task'), showMeAgain);
    if (ollieBtn) ollieBtn.hidden = !on;
  }
  function showMeAgain() {
    if (!live()) return;
    if (!state.copy) state.back = { item: state.item, plan: state.plan };
    showDemo(state.copy ? state.copyStage : state.plan.stage, null);
  }

  /* ---------- 8. starting up ---------- */
  const go = () => { coach.hideAllCards(); S.setting('calculator:last', S.chapter); nextItem(); };
  const coach = Coach.create({
    ladder: () => ladder, stages: STAGES, top: LIST.length, shell: '#shell',
    words: { items: 'calculator puzzles', expert: 'Calculator expert', expertLine: 'You can do every puzzle in this chapter.' },
    onPause: () => { state.paused = true; clearTimeout(idleT); clearTimeout(nextT); },
    onStart: go, onKeepGoing: go, onTurn: yourTurn,
    turn: { curtain: '#35607A', top: '#F8EBCF' },   // the paper stage, in this app's blue
    canNext: () => !$('nextBtn').hidden, onNext: () => nextItem(),
    onRestart: () => { coach.stopDemo(); item++; state.back = null; go(); },
    onShowHow: (n) => { state.back = null; showDemo(n, null); },
    onStopDemo: () => { item++; state.again = null; }
  });
  ladder = Ladder.create({ stages: LIST, words: { item: 'puzzle', items: 'puzzles', expert: 'Calculator expert' } });
  document.title = CH.title + ' – Calculator Studio';
  $('barTitle').textContent = '🧮 ' + CH.title;
  $('startTitle').textContent = CH.title;
  S.picker($('startChoices'));
  $('kindOwl').innerHTML = $('endOwl').innerHTML = Ollie.svg({ size: 104 });
  $('hearBtn').addEventListener('click', () => { if (state.phase && live()) say(state.phase.say || state.phase.ask); });
  $('nextBtn').addEventListener('click', nextItem);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.phase && live()) idle(); });
  coach.bind(); coach.updatePanel(); coach.showCard('startCard');
  document.fonts && document.fonts.ready.then(() => dots.paint());
  window.calculatorGame = {   // for tests
    ladder: ladder, coach: coach, state: state, choose: choose, present: present, progress: progress, demoOf: (n) => showDemo(n, { card: 'new', stage: n }),
    play: (id, step) => { coach.stopDemo(); coach.hideAllCards(); state.copy = false; state.back = null; state.plan = { stage: LIST.findIndex((s) => s.id === id) + 1, step: step }; present(CalcPuzzles.make(S.chapter, id, step)); }
  };
})();
