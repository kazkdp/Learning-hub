/* Time Studio – the game itself (game.js): what comes next, the question, help, stars and the 👪 panel.
   The stages are in content.js, the ways to play in plays.js, the pictures in art.js.
   Moving on is the hub's ladder (kit/ladder.js); cards, the pretend finger and the 👪 panel are the hub's coach (kit/coach.js).
   All the "Watch me" code is in runDemo(), so it can be swapped for a shared one. */
(function () {
  'use strict';

  const C = window.TContent, P = window.TPlays, $ = (id) => document.getElementById(id);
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
    ladder: () => ladder, stages: STAGES, top: TOP, shell: '.app',
    words: { items: 'puzzles', expert: 'Time expert', expertLine: `You can do all ${TOP} kinds of time puzzle.` },
    onPause: () => { G.paused = true; },
    onStart: () => { G.started = true; coach.hideCard('startCard'); next(); },
    onTurn: () => { coach.hideBanner(); showTurn(false); next(); },
    onKeepGoing: () => { coach.hideCard('endCard'); next(); },
    canNext: () => !G.paused && $('nextBtn').classList.contains('visible'), onNext: () => next(),
    onRestart: () => { if (!G.started) return; calm(); next(); },
    onShowHow: (n) => { G.started = true; calm(); runDemo({ stage: n, step: ladder.step, card: 'again' }); },
    onStopDemo: () => { $('app').classList.remove('watching'); }
  });
  const showTurn = (on) => $('turnBtn').classList.toggle('visible', on);
  function calm() { coach.stopDemo(); coach.hideAllCards(); coach.hideBanner(); showTurn(false); G.held = null; }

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
  function spoken(s) {
    return String(s).replace(/\b(\d{1,2}):00 is\b/g, '$1, zero zero, is').replace(/\b(\d{1,2}):(\d\d)( [ap]m)?\b/g, (_, h, m, half) => {
      const n = Number(h), tail = half ? half : '';
      if (m === '00') return n > 12 || h[0] === '0' ? n + ' hundred' + tail : n + (half ? '' : ' o’clock') + tail;
      return n + ' ' + (m[0] === '0' ? 'oh ' + Number(m) : m) + tail;
    }).replace(/\bam\b/g, 'A M').replace(/\bpm\b/g, 'P M').replace(/[“”]/g, '');
  }
  // Says it and waits until it is said (or as long as reading it takes, with the voice off)
  function say(text) {
    const t = spoken(text), read = Math.max(900, t.length * 62);
    if (!coach.voiceOn() || !window.Kit) return new Promise((r) => setTimeout(r, Math.min(read, 3200)));
    return new Promise((resolve) => {
      const cap = setTimeout(resolve, read * 2 + 2500);
      Kit.speak(t, { rate: .95, pitch: 1.05, onend: () => { clearTimeout(cap); resolve(); } });
    });
  }
  const quiet = () => { if (window.Kit && Kit.stopSpeaking) Kit.stopSpeaking(); };
  // In a demo the voice says what the helper does ("I look for…"), never what the child should do
  const DO = /^(Look|Find|Count|Point|Turn|Start|Hop|Add|Take|Set|Watch|Wait|Tap|Think|Say|Go|Keep|See|Read|Peg)\b/;
  const asI = (tip) => tip.split(/(?<=[.?!]) /).map((s) => s.replace(DO, (w) => 'I ' + w.toLowerCase()).replace(/\bThen (go|tap|check|count|add|hop|look|the)\b/, (_, w) => (w === 'the' ? 'Then the' : 'Then I ' + w))
    .replace(/\byour\b/g, 'my').replace(/\byou\b/g, 'I')).join(' ');

  /* ---------- one puzzle ---------- */
  const G = { paused: true, started: false, q: null, plan: null, ctl: null, run: 0, misses: 0, support: 'none', solved: true, busy: false, last: 0, held: null, timers: [] };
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

  function play(plan, q) {
    Object.assign(G, { plan, q, misses: 0, support: 'none', solved: false, paused: false, busy: false, nudged: false });
    st.turns[STAGES[plan.stage].id] = (st.turns[STAGES[plan.stage].id] || 0) + 1;
    recent.push(q.key); if (recent.length > 8) recent.shift();
    coach.hideBanner();
    G.ctl = draw(q, { miss, win });
    if (plan.challenge) coach.showBanner('note', '⬆️ Challenge!', 'A tricky one – give it a go.');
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
    G.solved = true; G.busy = false;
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
    clear(); quiet(); showTurn(false);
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
     "WATCH ME": the card, then the pretend finger plays one puzzle by itself
     ===================================================================== */
  async function runDemo(p) {
    coach.stopDemo(); G.paused = true; clear();
    const tok = coach.demo.token, S = STAGES[p.stage]; coach.demo.running = true; $('tag').hidden = true;
    const on = () => tok === coach.demo.token;
    coach.kindCard(p.stage, p.card === 'again' ? 'again' : p.card === 'challenge' ? 'challenge' : 'new');
    if (p.card === 'kind') { const k = C.KINDS[p.kind]; $('newKindTitle').textContent = k[0]; $('newKindLine').textContent = k[1]; $('newKindSmall').textContent = 'Watch me do the first one.'; }
    $('newKindArt').innerHTML = art(p); P.paint($('newKindArt'));
    coach.showCard('newKindCard');
    await Promise.all([say(p.card === 'again' ? 'Let’s watch it again. ' + S.line : p.card === 'kind' ? C.KINDS[p.kind].join('. ') : S.name + '. ' + S.line), coach.wait(2600, tok)]);
    if (!on()) return;
    coach.hideCard('newKindCard');
    const step = p.card === 'again' || p.card === 'kind' ? p.step || 0 : 0;
    const q = make(p.stage, step, p.kind);
    $('app').classList.add('watching');
    coach.showBanner('watch', '👀 Watch me – this is a demo', 'You don’t need to press anything yet');
    let won = false; const ctl = draw(q, { demo: true, win: () => { won = true; } });
    const sh = coach.shellRect(); coach.showFinger(sh.width * .5, sh.height * .62);
    const point = (t) => () => { const r = typeof t === 'function' ? t() : t.getBoundingClientRect(), s = coach.shellRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; };
    const only = (pr) => pr.then((v) => (on() ? v : new Promise(() => {})));   // a stopped demo goes no further
    const d = {
      go: (t, ms) => only(coach.fingerTo(point(t), ms || 750, tok)), press: () => only(coach.press(tok)), hold: (v) => $('finger').classList.toggle('press', v),
      say: (s) => (on() ? only(say(asI(s))) : new Promise(() => {})), wait: (ms) => only(coach.wait(ms, tok)), until: (f) => only(coach.until(f, tok, 30000))
    };
    await d.wait(400); await d.say('The question says: ' + q.ask);
    await ctl.demo(d);
    await d.until(() => won);
    tip(cap(q.yes), true); await d.say(q.yes); await d.wait(500);
    coach.hideFinger(); coach.demo.running = false; $('app').classList.remove('watching');
    if (!st.kinds.includes(q.kind)) st.kinds.push(q.kind);
    if (p.card !== 'kind') ladder.shown(p);
    ladder.save && ladder.save();
    coach.showBanner('turn', 'That’s how you do it. Now it’s your turn!'); showTurn(true); say('That’s how you do it. Now it’s your turn!');
  }
  // A small picture for the card, one for each chapter
  function art(p) {
    const A = window.TArt, ch = STAGES[p.stage].chapter;
    return ch === 1 ? A.sky({ t: 9 }) : ch === 2 ? A.disc({ of: 60, left: 35 }) : ch === 3 ? C.dig(C.pick([450, 510, 630])) : ch === 4 ? A.icon('bus') + C.dig(510) : C.face(195);
  }

  /* ---------- ready ---------- */
  function init() {
    makeLadder(); coach.bind(); coach.updatePanel(); topLine();
    $('startArt').innerHTML = window.TArt.sky({ t: 9 }) + `<div class="s-dig">${C.dig(540)}</div>`; P.paint($('startArt'));
    $('nextBtn').addEventListener('click', () => { if (G.solved) next(); });
    $('sayBtn').addEventListener('click', () => { if (G.q && !coach.demo.running) { touch(); say(G.q.ask); } });
    const h = $('gpHands');
    h.textContent = 'Clock with hands: ' + (handsOn ? 'on' : 'off'); h.classList.toggle('active', handsOn);
    h.addEventListener('click', () => { setting('timeHands', !handsOn); location.reload(); });
    let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (G.ctl && G.ctl.resize && !G.solved) G.ctl.resize(); }, 150); });
  }
  init();

  // For testing (RULES.md §12)
  window.timeGame = { ladder, coach, G, STAGES, st, next, play: (stage, step, turn) => { G.started = true; calm(); if (turn != null) st.turns[STAGES[stage].id] = turn; play({ stage, step }, make(stage, step)); }, demo: (stage, step, kind) => { G.started = true; calm(); return runDemo({ stage, step: step || 0, kind, card: kind ? 'kind' : 'new' }); } };
})();
