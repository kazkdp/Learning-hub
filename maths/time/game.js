/* Time Studio – the game itself (game.js): what comes next, the question, help, stars and the 👪 panel.
   The stages are in content.js, the ways to play in plays.js, the pictures in art.js.
   Moving on is the hub's ladder (kit/ladder.js); cards, the pretend finger and the 👪 panel are the hub's coach (kit/coach.js).
   "Watch me" is the hub's paper stage (kit/turn.js): Ollie does one in runDemo(), then the child copies that same one (yourTurn).
   What is said out loud is in words.js. */
(function () {
  'use strict';

  const C = window.TContent, P = window.TPlays, W = window.TimeWords, $ = (id) => document.getElementById(id);
  const setting = (k, v) => (window.Kit ? (v === undefined ? Kit.setting(k) : Kit.setting(k, v)) : undefined);

  /* ---------- the stages. Grown-ups can switch the clock-with-hands chapter off ---------- */
  const handsOn = setting('timeHands') !== false;
  const LIST = C.STAGE_LIST.filter((S) => handsOn || !S.hands), TOP = LIST.length, STAGES = {};
  LIST.forEach((S, i) => { STAGES[i + 1] = S; });
  const IDS = C.STAGE_LIST.map((S) => S.id);

  const st = { turns: {}, kinds: [] };
  let ladder = null, hidden = null;
  // The hub's save, with two extras: a save from the old Time Studio starts afresh (different stages),
  // and what he did in the clock-with-hands chapter is kept while that chapter is switched off.
  const storage = {
    load() {
      const s = Stars.load();
      if (!s || !IDS.includes(s.sid)) return null;
      if (!handsOn) hidden = { mem: s.mem || {}, skills: s.skills || {}, focus: s.focus || {}, seen: s.seen || [] };
      return s;
    },
    save(d) {
      if (hidden) {
        const off = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !LIST.some((S) => S.id === k)));
        d.mem = Object.assign(off(hidden.mem), d.mem); d.skills = Object.assign(off(hidden.skills), d.skills); d.focus = Object.assign(off(hidden.focus), d.focus);
        d.seen = d.seen.concat(hidden.seen.filter((k) => !LIST.some((S) => S.id === k) && !d.seen.includes(k)));
      }
      Stars.save(d);
    }
  };
  function makeLadder() {
    ladder = Ladder.create({
      stages: LIST, storage, words: { item: 'puzzle', items: 'puzzles', expert: 'Time expert' },
      keep: { save: () => ({ turns: st.turns, kinds: st.kinds }), load: (s) => { if (s.turns && typeof s.turns === 'object') st.turns = s.turns; if (Array.isArray(s.kinds)) st.kinds = s.kinds.map(String); } },
      onChange: () => topLine()
    });
  }
  function topLine() { if (ladder) $('stageLine').textContent = ladder.label(); }

  /* ---------- the hub frame ---------- */
  const coach = Coach.create({
    ladder: () => ladder, stages: STAGES, top: TOP, shell: '.app', turn: { curtain: '#6B4F73', top: '#F2D58C' },
    words: { items: 'puzzles', expert: 'Time expert', expertLine: `You can do all ${TOP} kinds of time puzzle.` },
    onPause: () => { G.paused = true; },
    onStart: () => { G.started = true; coach.hideCard('startCard'); next(); },
    onTurn: () => yourTurn(),
    onKeepGoing: () => { coach.hideCard('endCard'); next(); },
    canNext: () => !G.paused && $('nextBtn').classList.contains('visible'), onNext: () => next(),
    onRestart: () => { if (!G.started) return; calm(); next(); },
    onShowHow: (n) => { G.started = true; calm(); G.back = null; runDemo({ stage: n, step: ladder.step, card: 'again' }); }
  });
  function calm() { coach.stopDemo(); coach.hideAllCards(); coach.hideBanner(); G.held = G.back = G.example = null; }

  /* ---------- sounds: soft paper taps ---------- */
  let ac = null;
  function tone(f, len, vol, type, at) {
    if (!coach.soundsOn()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (at || 0);
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + len);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + .02);
    } catch (e) { /* no sound: carry on */ }
  }
  const tick = () => tone(620, .05, .07, 'triangle');
  const softNo = () => tone(230, .2, .07, 'triangle');

  /* ---------- the voice ---------- */
  // Says it and waits until it is said (or as long as reading it takes, with the voice off)
  function say(text) {
    const t = W.spoken(text), read = Math.max(900, t.length * 62);
    if (!coach.voiceOn() || !window.Kit) return new Promise((r) => setTimeout(r, Math.min(read, 3200)));
    return new Promise((resolve) => {
      const cap = setTimeout(resolve, read * 2 + 2500);
      Kit.speak(t, { rate: .95, pitch: 1.05, onend: () => { clearTimeout(cap); resolve(); } });
    });
  }
  const quiet = () => { if (window.Kit && Kit.stopSpeaking) Kit.stopSpeaking(); };

  /* ---------- one puzzle ---------- */
  const G = { paused: true, started: false, q: null, plan: null, ctl: null, run: 0, misses: 0, support: 'none', solved: true, busy: false, last: 0, held: null, copy: null, back: null, example: null, timers: [] };
  const recent = [];
  function make(stage, step, kind) {
    const S = STAGES[stage]; let q = null;
    for (let i = 0; i < 40; i++) {
      const n = st.turns[S.id] || 0; q = S.make(step, n + (kind ? i : 0)); q.key = S.id + ':' + (q.key || q.ask);
      if ((!kind || q.kind === kind) && !recent.includes(q.key)) break;
    }
    return q;
  }
  const still = () => document.documentElement.dataset.calm === '1' || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function clear() {
    G.run++; G.timers.forEach(clearTimeout); G.timers = []; clearTimeout(G.auto);
    const sc = $('scene'), an = $('answers'); sc.innerHTML = ''; an.innerHTML = ''; sc.className = 'scene'; an.className = 'answers'; an.removeAttribute('data-n'); sc.scrollTop = 0;
    showOllie(false);
    $('nextBtn').classList.remove('visible'); $('tip').textContent = ''; $('tip').className = 'tip';
  }
  // Draws a puzzle. how: { demo } while the finger plays it, else what to do when it is won or missed
  function draw(q, how) {
    clear();
    const run = G.run, live = () => run === G.run;
    $('ask').textContent = q.ask; $('tag').hidden = false; $('app').dataset.kind = q.kind;
    const ctx = {
      scene: $('scene'), answers: $('answers'), demo: !!how.demo, still: still(), live,
      awake: () => live() && !how.demo && !G.paused && !G.solved,
      tap: (slot) => live() && !how.demo && !G.paused && !G.solved && (touch(), !coach.guard || coach.guard.checkTap(slot).allow),
      seq: () => { if (coach.guard) coach.guard.state.recentTaps = []; },
      touch, tick, soft: softNo, busy: (on) => { G.busy = on; touch(); },
      later: (fn, ms) => { G.timers.push(setTimeout(() => { if (live()) fn(); }, ms)); },
      miss: (slot) => { if (live() && how.miss) how.miss(slot); }, win: () => { if (live()) how.win(); }
    };
    return P.start(q, ctx);
  }
  const touch = () => { G.last = Date.now(); };
  const PRAISE = ['Well done!', 'Spot on!', 'Nice work!', 'You got it!', 'Good thinking!'];

  function play(plan, q, how) {
    const o = how || {};
    Object.assign(G, { plan, q, copy: o.copy ? { plan, q } : null, misses: 0, support: o.support || 'none', solved: false, paused: false, busy: false, nudged: false });
    st.turns[STAGES[plan.stage].id] = (st.turns[STAGES[plan.stage].id] || 0) + 1;
    recent.push(q.key); if (recent.length > 8) recent.shift();
    coach.hideBanner();
    G.ctl = draw(q, { miss, win }); showOllie(true);
    if (plan.challenge && !G.copy) coach.showBanner('note', 'Challenge!', 'A tricky one – give it a go.');
    if (coach.guard) coach.guard.startItem();
    touch(); say(q.ask);
  }
  function miss(slot) {
    if (G.solved) return;
    G.misses++; softNo(); if (coach.guard) coach.guard.recordMiss(slot);
    if (G.misses >= 4) { G.support = 'assisted'; G.solved = true; tip('Let’s look together.'); say('Let’s look together.'); const c = G.ctl, r = G.run; setTimeout(() => { if (r === G.run) c.solve(); }, 900); return; }
    tip(G.q.tip); say(G.q.tip);
    if (G.misses >= 2) G.ctl.help(G.misses);
  }
  function tip(s, good) { const t = $('tip'); t.textContent = s; t.className = 'tip show' + (good ? ' good' : ''); }

  function win() {
    const q = G.q, plan = G.plan, S = STAGES[plan.stage], clean = G.misses === 0;
    G.solved = true; G.busy = false; showOllie(false);
    if (G.copy) { if (coach.guard) coach.guard.finishItem(clean); tip('Well done!', true); say('Well done!'); const r = G.run; G.auto = setTimeout(() => { if (r === G.run) next(); }, 2200); return; }   // the same one Ollie did: no star
    const g = coach.guard ? coach.guard.finishItem(clean) : { impulsive: false, ms: null, hints: 0 };
    const meta = coach.metaFor(plan.stage, { step: plan.step, support: G.support, hints: g.hints, impulsive: g.impulsive, ms: g.ms, prompt: q.ask, errorType: clean ? '' : q.kind });
    if (clean) Stars.win(S.skill, null, meta); else Stars.miss(S.skill, null, meta);
    const out = ladder.result(plan, clean, { support: G.support, impulsive: g.impulsive }) || {};
    if (clean) { const w = C.pick(PRAISE); tip(w, true); say(w); } else { tip(cap(q.yes), true); say(q.yes); }
    if (out.note) { coach.showBanner('note', out.note); if (out.say) say(out.say); }
    const run = G.run;
    G.auto = setTimeout(() => {
      if (run !== G.run) return;
      $('nextBtn').classList.add('visible');
      G.auto = setTimeout(() => { if (run === G.run && !G.paused) next(); }, clean && !out.note ? 1500 : 2800);
    }, 700);
  }

  /* ---------- a hint when nothing has been tapped for a while: the question again, and a gentle pulse ---------- */
  setInterval(() => {
    if (G.paused || G.solved || G.busy || G.nudged || document.hidden || coach.demo.running) return;
    if (Date.now() - G.last < 14000) return;
    G.nudged = true; if (G.support === 'none') G.support = 'prompted';
    if (coach.guard) coach.guard.noteHint();
    coach.pulse($('scene')); tip(G.q.tip); say(G.q.ask);
  }, 1000);

  /* ---------- what comes next ---------- */
  function next() {
    clear(); quiet(); G.copy = null;
    if (G.back) { const b = G.back; G.back = null; play(b.plan, b.q, { support: 'prompted' }); return; }
    if (G.held) { const h = G.held; G.held = null; play(h.plan, make(h.plan.stage, h.plan.step, h.kind)); return; }
    const p = ladder.next();
    if (p.card === 'end') { $('tag').hidden = true; coach.endSitting(); return; }
    if (p.card === 'expert') { $('tag').hidden = true; coach.endCard('expert'); return; }
    if (p.card) { runDemo(p); return; }
    const q = make(p.stage, p.step);
    // A way of playing he has not met yet gets its own card and demo first
    if (!st.kinds.includes(q.kind)) { G.held = { plan: p, kind: q.kind }; runDemo({ stage: p.stage, step: p.step, kind: q.kind, card: 'kind' }); return; }
    play(p, q);
  }

  /* =====================================================================
     "WATCH ME": the card, the paper stage, and Ollie does one by himself (p.card: new, challenge, again, kind; none = straight to the stage)
     ===================================================================== */
  async function runDemo(p) {
    coach.stopDemo(); G.paused = true; clear();
    const tok = coach.demo.token, isNew = !!p.card && p.card !== 'again', on = () => tok === coach.demo.token;
    coach.demo.running = true; G.solved = true; G.copy = null; G.example = null; coach.hideBanner(); $('tag').hidden = true;
    if (p.card) {
      coach.kindCard(p.stage, p.card === 'again' ? 'again' : p.card === 'challenge' ? 'challenge' : 'new');
      if (p.card === 'kind') { const k = C.KINDS[p.kind]; $('newKindTitle').textContent = k[0]; $('newKindLine').textContent = k[1]; $('newKindSmall').textContent = 'Watch me do the first one.'; }
      $('newKindArt').innerHTML = art(p); P.paint($('newKindArt'));
      coach.showCard('newKindCard');
      if (isNew) await coach.tell('Here’s a new puzzle.', tok);
      await coach.wait(isNew ? 900 : 2200, tok);
    }
    await coach.stageIn(tok);
    const q = p.q || make(p.stage, p.card === 'new' || p.card === 'challenge' ? 0 : p.step || 0, p.kind);
    recent.push(q.key); if (recent.length > 8) recent.shift();
    let won = false; const ctl = draw(q, { demo: true, win: () => { won = true; } });
    await coach.stageOpen((ctl.beads || 1) + 2, tok, !isNew);
    const point = (t) => () => { const r = typeof t === 'function' ? t() : t.getBoundingClientRect(), s = coach.shellRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height * (typeof t === 'function' ? .5 : .74) }; };
    const only = (pr) => pr.then((v) => (on() ? v : new Promise(() => {})));   // a stopped demo goes no further
    const tell = (s) => { const t = W.spoken(s); return t ? only(coach.tell(t, tok)) : Promise.resolve(); };
    const d = {
      go: (t, ms) => only(coach.fingerTo(point(t), ms || 750, tok)), press: () => only(coach.press(tok)), hold: (v) => coach.holdFinger(v),
      say: (s, asIs) => (on() ? tell(asIs ? s : W.asI(s)) : new Promise(() => {})), wait: (ms) => only(coach.wait(ms, tok)), until: (f) => only(coach.until(f, tok, 30000)), bead: () => { if (on()) coach.bead(); }
    };
    await tell(W.DOING[q.kind]); coach.bead();
    await ctl.demo(d);
    await d.until(() => won);
    if (!ctl.beads) coach.bead();
    tip(cap(q.yes), true); await tell(q.yes); coach.bead(); await d.wait(900);
    if (!st.kinds.includes(q.kind)) st.kinds.push(q.kind);
    if (p.card && p.card !== 'kind') ladder.shown(p);
    ladder.save && ladder.save();
    G.example = { plan: { stage: p.stage, step: p.step || 0 }, q };
    await coach.handOver(tok);                             // calls yourTurn() when the child takes the hand
  }
  function yourTurn() {
    const x = G.example; G.example = null;
    if (x) play(x.plan, x.q, { copy: true }); else next();
  }
  // Ollie waits in the corner: tap him to see it again
  let ollie = null;
  function showOllie(on) {
    if (!ollie && coach.turn) ollie = coach.turn.againButton($('app'), showMeAgain);
    if (ollie) ollie.hidden = !on;
  }
  function showMeAgain() {
    if (G.paused || G.solved || G.busy || coach.demo.running) return;
    const c = G.copy, plan = G.plan;
    if (!c) G.back = { q: G.q, plan };
    runDemo({ stage: plan.stage, step: plan.step, kind: G.q.kind, q: c ? c.q : null });
  }
  // A small picture for the card, one for each chapter
  function art(p) {
    const A = window.TArt, ch = STAGES[p.stage].chapter;
    return ch === 1 ? `<span class="win">${A.sky({ t: 9 })}</span>` : ch === 2 ? A.disc({ of: 60, left: 35 }) : ch === 3 ? C.dig(C.pick([450, 510, 630])) : ch === 4 ? A.icon('bus') + C.dig(510) : C.face(195);
  }

  /* ---------- ready ---------- */
  function init() {
    if (window.Kit && Kit.loadVoicePack) Kit.loadVoicePack(Kit.url('maths/time/audio'));
    makeLadder(); coach.bind(); coach.updatePanel(); topLine();
    $('startArt').innerHTML = `<span class="win">${window.TArt.sky({ t: 9 })}</span>` + `<div class="s-dig">${C.dig(540)}</div>`; P.paint($('startArt'));
    $('endArt').innerHTML = `<span class="win">${window.TArt.sky({ t: 19 })}</span>`; P.paint($('endArt'));
    $('nextBtn').addEventListener('click', () => { if (G.solved) next(); });
    $('sayBtn').addEventListener('click', () => { if (G.q && !G.paused && !coach.demo.running) { touch(); say(G.q.ask); } });
    const h = $('gpHands');
    h.textContent = 'Clock with hands: ' + (handsOn ? 'on' : 'off'); h.classList.toggle('active', handsOn);
    h.addEventListener('click', () => { setting('timeHands', !handsOn); location.reload(); });
    let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (G.ctl && G.ctl.resize && !G.solved) G.ctl.resize(); }, 150); });
  }
  init();

  // For testing (RULES.md §12)
  window.timeGame = { ladder, coach, G, STAGES, st, next, play: (stage, step, turn) => { G.started = true; calm(); if (turn != null) st.turns[STAGES[stage].id] = turn; play({ stage, step }, make(stage, step)); }, demo: (stage, step, kind) => { G.started = true; calm(); return runDemo({ stage, step: step || 0, kind, card: kind ? 'kind' : 'new' }); } };
})();
