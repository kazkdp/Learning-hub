/* Calculator Studio – play (maths/calculator/game.js).
   The ladder (kit/ladder.js) picks the stage and step, stages.js makes the puzzle, calc.js does the sum, dots.js shows it,
   and kit/coach.js runs the cards, the 👪 panel and the pretend finger. This file joins them up:
     1. the calculator on screen   2. showing a puzzle   3. pressing and answering   4. help   5. Ollie's demo
     6. the free calculator        7. starting up
   Ollie's demo is one function (playDemo), so a new hub-wide demo can replace it later. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const LIST = CalcStages.STAGE_LIST, STAGES = [null].concat(LIST);
  const FIXES = LIST.findIndex((s) => s.id === 'rub') + 1;   // from here on he knows ⌫
  const IDLE_MS = 13000, NEXT_MS = 2400;

  const state = { phase: null, item: null, plan: null, at: 0, pos: 0, misses: 0, itemMisses: 0, support: 'none', busy: true, paused: true, solved: false, free: false, skin: 'ink', first: true, turn: 0 };
  let calc = CalcLogic.create(), ladder = null, idleT = 0, nextT = 0, hintT = 0, item = 0;

  const calmNow = () => document.documentElement.getAttribute('data-calm') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dots = Dots.create($('dots'), { calm: calmNow, onCount: (i) => blip(420 + i * 45, 0.10) });

  /* ---------- sounds: soft key clicks (the hub plays the star's chime) ---------- */
  let ac = null;
  function blip(freq, len, vol, type) {
    if (!coach.soundsOn()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
    } catch (e) { /* no sound: carry on */ }
  }
  /* The voice. The hub's recorded clips don't have these lines yet, so every line uses the browser's British voice:
     one voice all the way through. When the lines are recorded, drop preferAudio. */
  let talking = 0;
  function say(text) {
    if (!text || !coach.voiceOn() || !window.Kit || !Kit.speak) return Promise.resolve();
    const me = ++talking, words = String(text).replace(/ − /g, ' take away ').replace(/−/g, 'minus ').replace(/ \+ /g, ' plus ').replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/⌫/g, 'the rub out key').replace(/ = /g, ' equals ');
    return new Promise((res) => {
      const end = () => { if (me === talking) talking++; res(); };
      setTimeout(end, 1400 + words.length * 95);
      Kit.speak(words, { rate: 0.95, pitch: 1.05, preferAudio: false, onend: end });
    });
  }

  /* ---------- 1. the calculator ---------- */
  const BACK = '<svg class="ic" viewBox="0 0 40 30" aria-hidden="true"><path d="M13 3h20a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H13L3 15z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/><path d="M18 10l10 10M28 10L18 20" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
  const ROWS = [['C', '⌫', '÷'], ['7', '8', '9', '×'], ['4', '5', '6', '−'], ['1', '2', '3', '+'], ['0', '.', '=']];
  const KEYNAMES = { 'C': 'Clear', '⌫': 'Rub out', '÷': 'Divide', '×': 'Times', '−': 'Take away', '+': 'Plus', '=': 'Equals', '.': 'Dot', 'x²': 'Squared', '√': 'Square root', '%': 'Percent', '(': 'Open bracket', ')': 'Close bracket' };
  const kind = (k) => (CalcLogic.OPS.indexOf(k) >= 0 ? 'op' : k === '=' ? 'eq' : k === 'C' || k === '⌫' ? 'wipe' : /^[0-9.]$/.test(k) ? '' : 'fn');
  const face = (k) => (k === '⌫' ? BACK : k === 'x²' ? '<span>x<sup style="font-size:.6em">2</sup></span>' : k);
  function drawKeys(extra) {
    const rows = extra ? [extra].concat(ROWS) : ROWS;
    $('calc').classList.toggle('extra', !!extra);
    $('keys').innerHTML = rows.map((r) => r.map((k) => '<button type="button" class="key key-btn ' + kind(k) + (k === 'C' || k === '=' ? ' wide' : '') + '" data-key="' + k + '" aria-label="' + (KEYNAMES[k] || k) + '">' + face(k) + '</button>').join('')).join('');
  }
  const keyEl = (k) => $('keys').querySelector('[data-key="' + k + '"]');
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '−': 'g' };
  const BAR = { a: '6,2 30,2 25,8 11,8', g: '9,31 27,31 31,34.500 27,38 9,38 5,34.500', d: '11,61 25,61 30,67 6,67', f: '3,5 9,11 9,28 5,32 3,30', b: '33,5 27,11 27,28 31,32 33,30', e: '3,39 5,37 9,41 9,58 3,64', c: '33,39 31,37 27,41 27,58 33,64' };
  function segments(t) {   // the square numbers of an old calculator screen
    let out = '';
    for (const ch of t) {
      if (ch === '.') { out += '<svg viewBox="0 0 10 69"><circle class="on" cx="5" cy="64" r="4.200"/></svg>'; continue; }
      const on = SEG[ch] || '';
      out += '<svg viewBox="0 0 36 69">' + Object.keys(BAR).map((s) => '<polygon class="' + (on.indexOf(s) >= 0 ? 'on' : 'off') + '" points="' + BAR[s] + '"/>').join('') + '</svg>';
    }
    return '<span class="seg" aria-label="' + t + '">' + out + '</span>';
  }
  function drawScreen(text, trail) {
    const v = calc.view(), t = text === undefined ? v.display : text;
    $('trail').textContent = trail === undefined ? v.trail : trail;
    $('digits').innerHTML = state.skin === 'classic' && t !== 'Error' ? segments(t) : t;
    $('digits').setAttribute('data-value', t);
  }
  function pop() { const d = $('digits'); d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); }
  function dip(k) { const e = keyEl(k); if (!e) return; e.classList.add('down'); setTimeout(() => e.classList.remove('down'), 130); blip(kind(k) ? 330 : 440 + Number(k === '.' ? 0 : k) * 18, 0.09, 0.045, 'triangle'); }

  /* ---------- 2. showing a puzzle ---------- */
  const colourSum = (t, hot) => {
    if (hot) return t.replace(hot, '<span class="hot">' + hot + '</span>');
    const m = t.match(/^([\d.]+) ([+−×÷]) ([\d.]+)( =.*)?$/);   // only a plain two-number sum
    return m ? '<span class="a">' + m[1] + '</span> ' + m[2] + ' <span class="b">' + m[3] + '</span>' + (m[4] || '') : t;
  };
  function goodsHtml(list) { return '<div class="goods">' + list.map((g) => '<div class="item">' + CalcArt.goods(g[0]) + '<span>' + CalcStages.tag(g[1]) + '</span></div>').join('') + '</div>'; }
  function capsHtml(caps, keys, screen, big) {
    let after = false;
    return caps.map((c, i) => {
      const k = c === null ? (keys ? keys[i] : '?') : c, op = CalcLogic.OPS.indexOf(k) >= 0;
      const tone = kind(k) || (/^[0-9.]$/.test(k) && caps.length > 2 ? (after ? 'second' : 'first') : '');
      if (op) after = true;
      return '<span class="cap ' + tone + (c === null ? ' gap' : '') + (big ? ' huge' : '') + '" data-i="' + i + '">' + (screen ? segments(k) : face(k)) + '</span>';
    }).join('');
  }
  function drawTask(ph) {
    $('ask').className = 'ask';
    $('ask').textContent = ph.ask;
    let html = '';
    if (ph.goods) html += goodsHtml(ph.goods);
    if (ph.words) html += '<p class="words">' + ph.words + '</p>';
    if (ph.big && ph.big !== true) html += '<span class="sumtext">' + colourSum(ph.big) + '</span>';
    if (ph.text) html += '<span class="sumtext">' + colourSum(ph.text, ph.hot) + '</span>';
    if (ph.caps && !ph.words) html += '<span class="caps">' + capsHtml(ph.caps, ph.keys, ph.screen, ph.big === true) + '</span>';
    $('model').innerHTML = html;
    markCap();
  }
  function markCap() {
    const ph = state.phase;
    $('model').querySelectorAll('.cap').forEach((c) => {
      const i = Number(c.dataset.i);
      if (ph && ph.t !== 'keys') return;
      c.classList.toggle('done', i < state.pos); c.classList.toggle('now', i === state.pos && !state.solved && $('model').querySelectorAll('.cap').length > 1);
    });
  }
  const wanted = () => { const ph = state.phase; if (!ph || ph.t === 'choose') return null; return ph.t === 'keys' ? ph.keys[state.pos] : state.guide ? ph.model[state.pos] : null; };
  function glow() {
    $('keys').querySelectorAll('.glow').forEach((k) => k.classList.remove('glow'));
    const ph = state.phase, k = wanted();
    if (k && !state.solved && (ph.glow || state.guide)) { const e = keyEl(k); if (e) e.classList.add('glow'); }
  }
  function drawPicks(ph) {
    $('picks').querySelectorAll('.pick').forEach((b) => b.remove());
    if (!ph || ph.t !== 'choose') return;
    ph.options.forEach((op, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pick'; b.dataset.i = i; b.innerHTML = op.h;
      b.addEventListener('click', () => choose(i));
      $('picks').insertBefore(b, $('nextBtn'));
    });
  }

  function present(it, demo) {
    clearTimeout(nextT); clearTimeout(idleT); clearTimeout(hintT);
    item++;
    Object.assign(state, { item: it, at: -1, itemMisses: 0, support: 'none', solved: false, busy: true, paused: false, held: false });
    $('nextBtn').hidden = true; $('turnBtn').classList.remove('visible'); $('againBtn').hidden = true;
    const extra = it.sci || it.extra ? ['(', ')', 'x²', '√'] : null;
    if (it.look.percent) extra.splice(3, 1, '%');
    drawKeys(extra);
    calc = CalcLogic.create({ sci: !!it.sci });
    (it.pre || []).forEach((k) => calc.press(k));
    (it.off || []).forEach((k) => { const e = keyEl(k); e.classList.add('off'); e.setAttribute('aria-disabled', 'true'); });
    const look = Object.assign({}, it.look);
    dots.reset(look);
    const p0 = it.phases[0];
    if (look.wells) dots.follow(Object.assign(calc.view(), { a: 0, empty: false }));
    else if (look.play) { state.held = true; actOut(); }
    else if (look.show !== undefined) { state.held = true; dots.show(look.show, look.spread ? 1 + item % 50 : 0); }
    else if (p0.thermo) { state.held = true; dots.picture(CalcArt.thermometer(p0.thermo[0], p0.thermo[0])); }
    else if (it.pre && p0.t === 'choose' && p0.big && /class="next"/.test(p0.big)) dots.picture(CalcArt.penny(calc.view().a));
    else if (it.pre && look.rowsOf) dots.equals({ type: 'eq', a: calc.view().a - look.rowsOf, op: '+', b: look.rowsOf, result: calc.view().a });
    else if (it.pre) dots.follow(calc.view());
    else if (p0.t === 'choose' && p0.big && !look.quiet) thinkPicture(p0.big);
    drawScreen(it.screen, it.screen ? '' : undefined);
    nextPhase(demo);
  }
  // before pressing, a sum to think about is shown as its two amounts
  function thinkPicture(t) { const m = String(t).match(/^(\d+) ([+−×÷]) (\d+)( =|$)/); if (m && +m[1] < 200 && +m[3] < 200) dots.show({ a: +m[1], op: m[2], b: +m[3] }); }
  async function actOut() {
    const me = item, p = state.item.look.play;
    $('againBtn').hidden = true;
    await dots.play(p[0], p[1], p[2]);
    if (me === item && !state.solved) $('againBtn').hidden = false;
  }

  function nextPhase(demo) {
    state.at++;
    const ph = state.phase = state.item.phases[state.at];
    Object.assign(state, { pos: 0, misses: 0, guide: false });
    if (ph.fresh || (state.at && ph.t === 'sum' && !ph.goods)) { calc.reset(); if (!state.held) dots.follow(calc.view()); drawScreen(); }
    if (state.at && ph.t === 'choose' && /class="next"/.test(ph.big || '')) dots.picture(CalcArt.penny(calc.view().a));
    drawTask(ph); drawPicks(ph); glow();
    $('calc').classList.toggle('rest', ph.t === 'choose');
    if (demo) return;
    state.busy = false;
    if (state.at === 0) coach.guard.startItem();
    say(ph.say || ph.ask);
    idle();
  }

  /* ---------- 3. pressing and answering ---------- */
  function press(k, demo) {
    const ph = state.phase;
    if (state.free) return pressFree(k);
    if (!demo && (coach.demo.running || state.paused || state.busy || state.solved)) { if (coach.demo.running) nudge(); return; }
    if (!ph || ph.t === 'choose') { if (ph && !state.solved && !demo) $('picks').querySelectorAll('.pick:not(.no)').forEach(coach.pulse); return; }
    if (!demo) {
      idle();
      const first = state.pos === 0 && state.at === 0 && !state.misses && !calc.view().keys.length;
      if (first && !coach.guard.checkTap('k' + k).allow) return;
      if ((state.item.off || []).indexOf(k) >= 0) { wobble(k); tip('That key is broken. Try another key.'); return; }
      if (ph.t === 'keys' && k !== ph.keys[state.pos]) return wrongKey(k, first);
      if (state.guide && ph.t === 'sum' && k !== ph.model[state.pos]) { wobble(k); return; }
    }
    dip(k);
    const ev = calc.press(k);
    if (ev.type === 'none') return;
    state.pos++;
    drawScreen(); markCap(); glow();
    const finished = ph.t === 'keys' ? state.pos >= ph.keys.length : ev.type === 'eq';
    if (ph.t === 'sum' && !finished && calc.view().keys.length > 24) { calc.press('C'); state.pos = 0; drawScreen(); }
    if (ev.type === 'eq' || ev.type === 'fn') { pop(); return finish(ev, finished, demo === true); }
    if (!state.held) dots.follow(calc.view());
    if (finished) return finish(null, true, demo === true);   // 'help' is his own puzzle, done together: play carries on after it
  }

  async function finish(ev, finished, demo) {
    const ph = state.phase, me = item, at = state.at;
    if (finished) { state.busy = true; clearTimeout(idleT); }
    let right = true;
    if (ph.t === 'sum') {
      const got = Number(calc.display().replace('−', '-'));
      right = Math.abs(got - ph.value) < 1e-6 && ev.op !== undefined && (typeof ph.needOp !== 'string' || ev.op === ph.needOp);
      if (ph.goods || ph.t === 'sum' && ph.hot) right = Math.abs(got - ph.value) < 1e-6 && !ev.plain;
    }
    if (ev) {
      if (ph.thermo && right) await dots.picture(CalcArt.thermometer(ph.thermo[0], ph.thermo[1], 1));
      else if (state.held && right && state.item.look.play) { say(String(ev.result)); }
      else if (!state.held || !right) { state.held = false; await dots.equals(ev); if (!finished || (ph.countUp && !demo)) { if (ph.countUp) say(calc.display()); } }
      else if (Array.isArray(state.item.look.show)) await dots.equals(ev);
    } else { await dots.settle(); if (state.held) await dots.pulse(); }
    if (me !== item || at !== state.at) return;
    if (!finished) return;
    if (!right) return wrongSum(ev);
    if (demo) return;
    if (state.at < state.item.phases.length - 1) { await pause(ev ? 700 : 350); if (me === item) nextPhase(); return; }
    solved(ev);
  }
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  function choose(i, demo) {
    const ph = state.phase, b = $('picks').querySelector('.pick[data-i="' + i + '"]');
    if (!demo && (coach.demo.running || state.paused || state.busy || state.solved || b.classList.contains('no'))) { if (coach.demo.running) nudge(); return; }
    if (!demo && !coach.guard.checkTap('p' + i).allow) return;
    if (i !== ph.right) {
      b.classList.add('no'); b.setAttribute('aria-disabled', 'true'); blip(210, 0.16, 0.05);
      coach.guard.recordMiss('p' + i); miss(); idle();
      if (state.misses >= 2 || ph.options.length === 2) $('picks').querySelector('.pick[data-i="' + ph.right + '"]').classList.add('lit');
      return tip(ph.tip);
    }
    b.classList.remove('lit'); b.classList.add('yes'); blip(620, 0.14, 0.05);
    $('picks').querySelectorAll('.pick:not(.yes)').forEach((x) => x.classList.add('no'));
    if (demo) return;
    state.busy = true; clearTimeout(idleT);
    const me = item;
    setTimeout(() => { if (me !== item) return; if (state.at < state.item.phases.length - 1) nextPhase(); else solved(); }, 850);
  }

  function solved(ev) {
    state.solved = true; state.busy = true;
    clearTimeout(idleT); glow(); markCap();
    $('againBtn').hidden = true;
    const gaps = state.phase; if (gaps.t === 'sum' && gaps.caps) $('model').innerHTML = capsHtml(gaps.model);
    const it = state.item, plan = state.plan, st = STAGES[plan.stage], g = coach.guard.finishItem(!state.itemMisses);
    const clean = !state.itemMisses && !g.impulsive;
    const meta = coach.metaFor(plan.stage, { step: plan.step, support: state.support, hints: g.hints, impulsive: g.impulsive, ms: g.ms, prompt: it.key + (it.phases[0].text ? '' : ': ' + it.phases[0].ask) });
    if (clean) Stars.win(st.skill, null, meta); else Stars.miss(st.skill, null, meta);
    const out = ladder.result(plan, clean, { support: state.support, impulsive: g.impulsive }), v = calc.display();
    const last = it.phases[it.phases.length - 1];
    const words = last.after === 'money' ? 'That is ' + CalcStages.tag(last.value) + '.' : state.itemMisses ? 'That’s it.' : 'Well done!';
    $('ask').className = 'ask good'; $('ask').textContent = words;
    if (last.after === 'money') say('That is ' + CalcStages.sayMoney(last.value) + '.'); else if (ev && ev.type === 'eq' && !last.countUp && !it.look.play) say(v); else if (!ev || it.look.play) say(words);
    if (out.note) setTimeout(() => { if (state.solved) { $('ask').textContent = out.note; } }, 1100);
    coach.updatePanel();
    $('picks').querySelectorAll('.pick').forEach((b) => { if (!b.classList.contains('yes')) b.remove(); });
    $('nextBtn').hidden = false;
    nextT = setTimeout(nextItem, NEXT_MS + (out.note ? 2200 : 0) + (last.after ? 900 : 0));
  }

  /* ---------- 4. help: a tip, then a glow, then together ---------- */
  function tip(text) { $('ask').className = 'ask tip'; $('ask').textContent = text; say(text); }
  function wobble(k) { const e = keyEl(k); if (!e) return; e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); blip(200, 0.14, 0.05); }
  const prompted = () => { if (state.support === 'none') state.support = 'prompted'; };
  function miss() { state.misses++; state.itemMisses++; }
  function wrongKey(k, checked) {   // one tap is checked once, or two slow taps would look like rushing
    if (!checked && !coach.guard.checkTap('k' + k).allow) return;
    wobble(k); coach.guard.recordMiss('k' + k); miss();
    helpUp();
  }
  function helpUp() {
    const ph = state.phase;
    if (state.misses === 1) tip(ph.tip);
    else if (state.misses < 4) { state.guide = true; prompted(); glow(); tip(ph.countTip && state.misses === 2 ? 'Let’s count them together.' : 'Press the glowing key.'); if (ph.countTip) dots.pulse(); } else together();
  }
  function wrongSum(ev) {
    const ph = state.phase, me = item;
    miss(); coach.guard.recordMiss('=');
    tip('That made ' + calc.display() + '. ' + ph.tip);
    setTimeout(() => {
      if (me !== item) return;
      calc.press('C'); calc.reset(); state.pos = 0; drawScreen(); state.held = false;
      if (state.item.look.play) { state.held = true; dots.reset(Object.assign({}, state.item.look)); actOut(); }
      else if (state.item.look.wells) dots.follow(Object.assign(calc.view(), { a: 0, empty: false }));
      else if (state.item.look.show !== undefined) { state.held = true; dots.show(state.item.look.show); } else if (ph.thermo) { state.held = true; dots.picture(CalcArt.thermometer(ph.thermo[0], ph.thermo[0])); } else dots.clear();
      if (state.misses >= 2) { state.guide = true; prompted(); if (!ph.text) $('model').innerHTML += '<span class="sumtext">' + colourSum(ph.model.join('').replace(/=$/, '').replace(/([+−×÷])/g, ' $1 ')) + '</span>'; glow(); }
      state.busy = false;
      if (state.misses >= 4) together(); else idle();
    }, 2300);
  }
  // after four misses it is done for him, slowly, and play carries on
  async function together() {
    const me = item, ph = state.phase, keys = ph.t === 'keys' ? ph.keys : ph.model;
    state.support = 'assisted'; state.busy = true; state.guide = true;
    tip('Let’s do it together.');
    await pause(1300);
    while (me === item && !state.solved && state.phase === ph && state.pos < keys.length) { glow(); await pause(500); if (me !== item || state.phase !== ph) return; press(keys[state.pos], 'help'); await pause(350); }
  }
  function idle() {
    clearTimeout(idleT);
    const me = item;
    idleT = setTimeout(() => {
      if (me !== item || state.solved || state.busy || state.paused || coach.demo.running || document.hidden) return;
      const ph = state.phase;
      coach.guard.noteHint(); prompted();
      say(ph.say || ph.ask);
      const c = $('model').querySelector('.cap.now') || $('model').firstElementChild;
      if (ph.t === 'choose') $('picks').querySelectorAll('.pick:not(.no)').forEach(coach.pulse); else if (ph.countTip) dots.pulse(); else if (c) coach.pulse(c);
      if (ph.t === 'keys' && !ph.countTip && state.item.look.show === undefined && !state.item.look.play && ph.caps && !ph.caps.includes(null)) { state.guide = true; glow(); }
      idle();
    }, IDLE_MS);
  }
  // a tap while Ollie is playing gets a small answer, so it never feels broken
  let nudged = 0;
  function nudge() { if (Date.now() - nudged < 1500) return; nudged = Date.now(); const w = $('ollie'); if (w.animate && !calmNow()) w.animate([{ transform: 'none' }, { transform: 'translateY(-12px) rotate(-4deg)' }, { transform: 'none' }], 500); blip(520, 0.1, 0.03); }

  /* ---------- what comes next ---------- */
  function nextItem() {
    clearTimeout(nextT); coach.hideBanner(); document.body.classList.remove('after');
    const p = ladder.next();
    if (p.card === 'end') return coach.endSitting();
    if (p.card === 'expert') return coach.endCard('expert');
    if (p.card) return showDemo(p);
    state.plan = p;
    present(CalcStages.make(LIST[p.stage - 1].id, p.step));
  }

  /* ---------- 5. Ollie's demo ---------- */
  function showDemo(p) {
    clearTimeout(nextT); clearTimeout(idleT);
    coach.stopDemo(); coach.hideAllCards();
    $('turnBtn').classList.remove('visible');
    const tok = coach.demo.token, st = STAGES[p.stage];
    coach.demo.running = true;
    coach.kindCard(p.stage, p.card === 'again' ? 'again' : p.card === 'challenge' ? 'challenge' : 'new');
    state.paused = true; coach.showCard('newKindCard');
    const hush = say(st.name.replace('−', 'minus').replace('+', 'plus').replace('×', 'times').replace('÷', 'divide') + '. ' + st.line);
    return Promise.all([hush, coach.wait(2600, tok)]).then(() => {
      if (tok !== coach.demo.token) return;
      coach.hideCard('newKindCard');
      return playDemo(p, tok);
    });
  }
  async function playDemo(p, tok) {
    const live = () => tok === coach.demo.token, d = coach.wait;
    document.body.classList.remove('after'); document.body.classList.add('demo');
    coach.showBanner('watch', '👀 Watch me – this is a demo', 'You don’t need to press anything yet');
    const it = CalcStages.demo(STAGES[p.stage].id);
    present(it, true);
    coach.showFinger(coach.shellRect().width * 0.42, coach.shellRect().height * 0.62);
    if (it.look.play) await dots.settle().then(() => d(3600, tok));
    for (let n = 0; n < it.phases.length && live(); n++) {
      if (n) nextPhase(true);
      const ph = state.phase;
      await Promise.all([say(ph.say || ph.ask), d(1100, tok)]); if (!live()) return;
      if (ph.t === 'choose') {
        const b = $('picks').querySelector('.pick[data-i="' + ph.right + '"]');
        await coach.fingerTo(() => coach.centre(b), 800, tok); if (!live()) return;
        await coach.press(tok); choose(ph.right, true); await d(1300, tok); continue;
      }
      const keys = ph.t === 'keys' ? ph.keys : ph.model;
      for (const k of keys) {
        const e = keyEl(k); e.classList.add('key-show');
        await coach.fingerTo(() => coach.centre(e), 560, tok); if (!live()) return;
        await coach.press(tok); if (!live()) return;
        press(k, true);
        if (k === '=' || k === 'x²' || k === '√') { await d(200, tok); await dots.settle(); await d(ph.countUp ? 500 : 1000, tok); await dots.settle(); if (!ph.countUp && live()) await Promise.race([say(calc.display()), d(1800, tok)]); } else { await d(260, tok); await dots.settle(); }
        if (!live()) return;
      }
      await d(1500, tok);
    }
    if (!live()) return;
    coach.hideFinger(); coach.demo.running = false; state.paused = true; state.solved = true;
    ladder.shown(p);
    document.body.classList.remove('demo'); document.body.classList.add('after');
    drawPicks(null);
    coach.showBanner('turn', 'That’s how you do it. Now it’s your turn!');
    say('That’s how you do it. Now it’s your turn!');
    blip(523, 0.25, 0.05); setTimeout(() => blip(784, 0.35, 0.05), 160);
    $('turnBtn').classList.add('visible');
  }
  function endDemo() { document.body.classList.remove('demo', 'after'); item++; $('turnBtn').classList.remove('visible'); }

  /* ---------- 6. the free calculator: any sum, no questions, no stars ---------- */
  function startFree() {
    coach.stopDemo(); coach.hideAllCards(); endDemo();
    clearTimeout(nextT); clearTimeout(idleT);
    Object.assign(state, { free: true, paused: false, phase: null, solved: false, held: false });
    drawKeys(null); calc = CalcLogic.create(); drawScreen(); drawPicks(null); dots.reset({});
    $('calc').classList.remove('rest'); $('againBtn').hidden = true;
    $('model').innerHTML = ''; $('ask').className = 'ask'; $('ask').textContent = 'Press any sum. Watch the dots.';
    say('Press any sum. Watch the dots.');
    $('nextBtn').textContent = 'Back to the puzzles'; $('nextBtn').hidden = false;
  }
  function pressFree(k) {
    dip(k);
    const ev = calc.press(k);
    if (ev.type === 'none') return;
    drawScreen();
    if (ev.type === 'eq') { pop(); if (ev.repeat > 1 && ev.op === '+' && Number.isInteger(ev.result / ev.b) && ev.result / ev.b <= 12 && ev.b <= 12) dots.look({ rowsOf: ev.b }); else dots.look({}); dots.equals(ev); say(calc.display()); return; }
    dots.look({}); dots.follow(calc.view());
  }
  function leaveFree() { state.free = false; $('nextBtn').textContent = 'Next →'; $('nextBtn').hidden = true; nextItem(); }

  /* ---------- 7. starting up ---------- */
  function setSkin(name) {
    state.skin = CalcArt.SKINS[name] ? name : 'ink';
    document.body.className = document.body.className.replace(/\bskin-\w+/, 'skin-' + state.skin);
    document.querySelectorAll('.skin').forEach((b) => b.setAttribute('aria-pressed', b.dataset.skin === state.skin ? 'true' : 'false'));
    $('hero').innerHTML = CalcArt.hero(state.skin); drawScreen();
  }
  const go = () => { coach.hideAllCards(); state.free = false; $('nextBtn').textContent = 'Next →'; nextItem(); };
  const coach = Coach.create({
    ladder: () => ladder, stages: STAGES, top: LIST.length, shell: '#shell',
    words: { items: 'calculator puzzles', expert: 'Calculator expert', expertLine: 'You can do every kind of calculator puzzle.' },
    onPause: () => { state.paused = true; clearTimeout(idleT); clearTimeout(nextT); },
    onStart: go, onKeepGoing: go, onTurn: () => { endDemo(); nextItem(); },
    canNext: () => !$('nextBtn').hidden && !state.free, onNext: () => nextItem(),
    onRestart: () => { coach.stopDemo(); endDemo(); go(); },
    onShowHow: (n) => { state.free = false; $('nextBtn').textContent = 'Next →'; showDemo({ card: 'again', stage: n }); },
    onStopDemo: () => { document.body.classList.remove('demo'); item++; }
  });
  ladder = Ladder.create({
    stages: LIST, words: { item: 'puzzle', items: 'puzzles', expert: 'Calculator expert' },
    keep: { save: () => ({ skin: state.skin }), load: (s) => { if (s && s.skin) state.skin = s.skin; } }
  });

  drawKeys(null);
  $('ollie').innerHTML = Ollie.svg({ size: 110 }); $('kindOwl').innerHTML = $('endOwl').innerHTML = Ollie.svg({ size: 104 });
  $('skins').innerHTML = Object.keys(CalcArt.SKINS).map((k) => '<button type="button" class="skin" data-skin="' + k + '" aria-label="' + CalcArt.SKINS[k].name + ' calculator">' + CalcArt.mini(k) + '</button>').join('');
  $('skins').addEventListener('click', (e) => { const b = e.target.closest('.skin'); if (b) { setSkin(b.dataset.skin); blip(500, 0.1); } });
  setSkin(state.skin);
  $('keys').addEventListener('pointerdown', (e) => { const b = e.target.closest('.key'); if (b && e.button === 0) { e.preventDefault(); state.touch = Date.now(); press(b.dataset.key); } });
  $('keys').addEventListener('click', (e) => { const b = e.target.closest('.key'); if (b && Date.now() - (state.touch || 0) > 700) press(b.dataset.key); });   // Enter or a switch on a focused key
  $('hearBtn').addEventListener('click', () => { if (state.free) return say($('ask').textContent); if (state.phase && !state.paused && !state.solved) say(state.phase.say || state.phase.ask); });
  $('againBtn').addEventListener('click', () => { if (state.item && state.item.look.play && !state.solved && !state.busy) actOut(); });
  $('nextBtn').addEventListener('click', () => (state.free ? leaveFree() : nextItem()));
  $('freeBtn').addEventListener('click', startFree); $('freeBtn2').addEventListener('click', startFree);
  const TYPED = { '+': '+', '-': '−', '*': '×', 'x': '×', '/': '÷', '=': '=', 'Enter': '=', '.': '.', ',': '.', 'Backspace': '⌫', 'Escape': 'C', 'c': 'C', '%': '%', '(': '(', ')': ')' };
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('.overlay.show') || $('grownupsDock').classList.contains('open')) return;
    if (e.key === 'Enter' && document.activeElement && document.activeElement !== document.body && document.activeElement.tagName === 'BUTTON') return;
    const k = /^[0-9]$/.test(e.key) ? e.key : TYPED[e.key];
    if (k && keyEl(k)) { e.preventDefault(); press(k); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.phase && !state.solved && !state.paused) idle(); });
  coach.bind(); coach.updatePanel(); coach.showCard('startCard');
  document.fonts && document.fonts.ready.then(() => dots.paint());
  window.calculatorGame = { ladder: ladder, coach: coach, dots: dots, state: state, press: press, choose: choose, present: present, get calc() { return calc; }, demoOf: (n) => showDemo({ card: 'new', stage: n }), play: (id, step) => { coach.stopDemo(); coach.hideBanner(); coach.hideAllCards(); endDemo(); state.plan = { stage: LIST.findIndex((s) => s.id === id) + 1, step: step }; present(CalcStages.make(id, step)); } };
})();
