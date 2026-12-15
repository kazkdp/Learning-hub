/* Time Studio – interactive 12-stage telling-the-time game (v1).
   Same autism & SEND research architecture as Describing Studio:
   - Shared kit/ladder.js with stricter 2-choice mastery & safe noJump boundaries.
   - Errorless side-by-side preview on first contact with each new clock concept.
   - Halfway visual-scaffold fading (coloured hands, fraction slices & 5-minute rings -> plain clocks).
   - Hands-on interactive clock setting (big step buttons + direct tap/drag on the dial).
   - Fluent multi-day gating on Stages 9–12 (Digital, Set 5-min, AM/PM & 24h Routines, Elapsed Time).
   - Zero duplicate puzzles back-to-back, gentle hints, British English voice, Ollie host. */
(function () {
  'use strict';

  const ART = window.SBArt;
  const TS = window.TSArt;
  const C = window.TS_CONTENT;
  const STAGE_LIST = C.STAGE_LIST;
  const STAGES = {};
  STAGE_LIST.forEach((S, i) => { STAGES[i + 1] = S; });
  const TOP = STAGE_LIST.length;
  const SID = (n) => (STAGES[n] ? STAGES[n].id : '');
  const SNUM = (id) => STAGE_LIST.findIndex((S) => S.id === id) + 1;

  /* =====================================================================
     1. RULES
     ===================================================================== */
  const RULES = {
    autoAfter: 4,
    glowAfter: 2,
    idleHintMs: 12000,
    tapLockMs: 700,
    autoNextMs: 2200,
    recentKeep: 20,
    builtKeep: 40
  };

  /* Stricter 2-choice ladder rules (matching Describing Studio & DESIGN-RULES §3) */
  const LADDER_RULES = {
    upFirst: 3,
    upWindow: 6,
    upNeed: 5,
    fastTop: 6,
    gateTop: 10,
    gateTopNeed: 9,
    chalAfter: 4,
    chalNeed: 4
  };

  /* =====================================================================
     2. SMALL HELPERS
     ===================================================================== */
  const $ = (id) => document.getElementById(id);
  const esc = (s) => (window.Kit ? Kit.esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rand(a.length)];
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function setting(name, value) {
    if (!window.Kit) return arguments.length > 1 ? value : undefined;
    return arguments.length > 1 ? Kit.setting(name, value) : Kit.setting(name);
  }
  let FAST = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, FAST ? Math.min(ms, 15) : ms));

  function durLabel(mins) {
    if (mins === 60) return '1 hour';
    return `${mins} minutes`;
  }

  function speakTimeText(text) {
    return String(text || '')
      .replace(/\b(\d{1,2}):00\b/g, '$1 o’clock')
      .replace(/\bam\b/gi, 'A M')
      .replace(/\bpm\b/gi, 'P M');
  }

  /* =====================================================================
     3. TALKING – calm en-GB voice, Ollie beak sync
     ===================================================================== */
  let voice = null;
  function hasSpeech() {
    return typeof window !== 'undefined' && !!window.speechSynthesis;
  }
  function pickVoice() {
    if (!hasSpeech() || typeof window.speechSynthesis.getVoices !== 'function') return;
    const vs = window.speechSynthesis.getVoices() || [];
    voice = vs.find((v) => /en-GB/i.test(v.lang) && /female|libby|sonia|hazel|serena|google uk english female/i.test(v.name)) ||
      vs.find((v) => /en-GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if (hasSpeech()) {
    pickVoice();
    try { window.speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {}
  }
  const voiceOn = () => setting('readAloud') !== false;
  const soundsOn = () => setting('sounds') !== false;
  let talkGen = 0;
  const keepU = [];
  let talker = null;

  function speakable(t) {
    return String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
  }
  const speaking = () => {
    try { return !FAST && hasSpeech() && window.speechSynthesis.speaking; } catch (e) { return false; }
  };
  function stopTalk() {
    talkGen++;
    try { if (hasSpeech()) window.speechSynthesis.cancel(); } catch (e) {}
    if (talker) { talker.talking = false; talker = null; }
  }
  function talk(text, opts) {
    opts = opts || {};
    const clean = speakable(speakTimeText(text));
    const readMs = Math.max(680, clean.length * 55);
    if (!clean) return Promise.resolve(true);
    const who = opts.who || null;
    if (FAST || !voiceOn() || !hasSpeech()) return wait(FAST ? 10 : Math.min(readMs, 2400)).then(() => true);
    const my = ++talkGen;
    return new Promise((resolve) => {
      let done = false, guard = null, started = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(guard);
        if (who) who.talking = false;
        resolve(my === talkGen);
      };
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        if (voice) u.voice = voice;
        u.lang = (voice && voice.lang) || 'en-GB';
        u.rate = opts.rate || 0.9;
        u.pitch = opts.pitch || 1;
        u.onstart = () => {
          started = true;
          if (who && my === talkGen) { talker = who; who.talking = true; }
          clearTimeout(guard);
          guard = setTimeout(finish, readMs * 2 + 2500);
        };
        u.onend = finish;
        u.onerror = () => { if (started) finish(); else setTimeout(finish, Math.min(readMs, 2400)); };
        keepU.push(u);
        if (keepU.length > 6) keepU.shift();
        window.speechSynthesis.speak(u);
        guard = setTimeout(() => {
          if (!started) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
            setTimeout(finish, Math.min(readMs, 2200));
          }
        }, 2200);
      } catch (e) { finish(); }
    });
  }

  function playSound(kind, n) {
    if (ART && ART.sound) {
      try { ART.sound(kind, n); } catch (e) {}
    }
  }

  /* =====================================================================
     4. SAVED PROGRESS & HUB LADDER
     ===================================================================== */
  const st = { recent: [], built: [], seenPreviews: [] };
  let ladder = null, sittingBuilt = [], started = false;
  let jumpNote = '', jumpSay = '', plan = null, cardPlan = null;

  function fallbackLadder() {
    let stage = 1, step = 0, sit = 0, seen = [];
    return {
      get state() { return { sid: SID(stage), step, chal: null }; },
      get stage() { return stage; },
      get step() { return step; },
      label: () => `Stage ${stage} of ${TOP}: ${STAGES[stage].name}`,
      next() {
        if (sit >= 10) return { card: 'end' };
        if (!seen.includes(stage)) return { card: 'new', stage, step };
        return { stage, step };
      },
      shown(p) { if (p && !seen.includes(p.stage)) seen.push(p.stage); },
      result(p, ok) { sit++; if (ok && step < STAGES[stage].steps.length - 1) step++; return { note: '', say: '' }; },
      newSitting() { sit = 0; },
      moveTo(n) { stage = Math.max(1, Math.min(TOP, n)); step = 0; },
      easier() { step = Math.max(0, step - 1); },
      harder() { step = Math.min(STAGES[stage].steps.length - 1, step + 1); },
      undoJump() {},
      restart() { stage = 1; step = 0; sit = 0; seen = []; },
      save() {},
      panel() {
        return {
          where: `Stage ${stage} of ${TOP}: ${STAGES[stage].name}`,
          rule: '', chal: '', canUndo: false,
          stages: STAGE_LIST.map((S, i) => ({ n: i + 1, name: S.name, current: i + 1 === stage })),
          skills: []
        };
      }
    };
  }

  function makeLadder() {
    if (window.Ladder && typeof Ladder.create === 'function') {
      ladder = Ladder.create({
        stages: STAGE_LIST,
        rules: LADDER_RULES,
        words: { item: 'question', items: 'questions', expert: 'Time Expert' },
        keep: {
          save: () => ({
            recent: st.recent,
            built: st.built.slice(-RULES.builtKeep),
            seenPreviews: st.seenPreviews.slice(-20)
          }),
          load: (s) => {
            if (Array.isArray(s.recent)) st.recent = s.recent.slice(-40);
            if (Array.isArray(s.built)) st.built = s.built.slice(-60);
            if (Array.isArray(s.seenPreviews)) st.seenPreviews = s.seenPreviews.map(String).slice(-20);
          }
        },
        onChange: () => updateTop()
      });
    } else {
      ladder = fallbackLadder();
    }
  }
  const saveState = () => { if (ladder && ladder.save) ladder.save(); };

  function remember(key) {
    if (!key) return;
    st.recent = st.recent.filter((r) => r !== key);
    st.recent.push(key);
    if (st.recent.length > RULES.recentKeep) st.recent.shift();
  }
  function fresh(list, keyFn) {
    const getKey = keyFn || ((x) => x.id);
    const free = shuffle(list.filter((x) => !st.recent.includes(getKey(x))));
    return free.length ? free[0] : pick(list);
  }

  /* =====================================================================
     5. SMART TIME PICKERS & DISTRACTOR GENERATORS
     ===================================================================== */
  let seq = 0;
  const ALL_HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  function pickFreshHM(hours, mins) {
    const pairs = [];
    hours.forEach((h) => mins.forEach((m) => pairs.push({ h, m, key: `${h}:${m}` })));
    const chosen = fresh(pairs, (p) => 'hm-' + p.key);
    return { h: chosen.h, m: chosen.m };
  }

  /* Visual scaffold options derived cleanly from stage, minute, and help level */
  function clockOptsFor(sid, h, m, help, L) {
    const plain = help >= 1;
    const opts = { plain };
    if (plain) return opts;
    if (m === 0) {
      opts.haloHour = h;
    } else if (m === 30) {
      opts.sector = 'half';
      opts.haloHour = h;
    } else if (m === 15) {
      opts.sector = 'qpast';
      opts.haloHour = h;
    } else if (m === 45) {
      opts.sector = 'qto';
      opts.nextArrow = true;
    } else if (m > 0 && m < 30) {
      opts.sector = 'past';
      opts.ring = (L && L.ring) || 'five-past';
    } else if (m > 30) {
      opts.sector = 'to';
      opts.ring = (L && L.ring) || 'five-to';
      opts.nextArrow = true;
    }
    if (sid === 'digital' && !plain) {
      opts.ring = (m === 0 || m === 15 || m === 30 || m === 45) ? 'quarters' : 'five-all';
    }
    return opts;
  }

  /* Generate n-1 plausible, distinct wrong (h, m) pairs */
  function wrongTimePairs(h, m, count, poolMins, sid) {
    const out = [];
    const seen = new Set([`${TS.normHour12(h)}:${TS.normMin(m)}`]);
    const add = (ch, cm) => {
      const nh = TS.normHour12(ch);
      const nm = TS.normMin(cm);
      const k = `${nh}:${nm}`;
      if (seen.has(k)) return false;
      seen.add(k);
      out.push({ h: nh, m: nm });
      return true;
    };

    // Pedagogically targeted confusable distractors first
    if (m === 45) {
      add(h + 1, 45); // classic quarter-to off-by-one hour
      add(h, 15);     // quarter past vs quarter to
      add(h + 1, 15);
      add(h - 1, 45);
    } else if (m === 15) {
      add(h, 45);
      add(h, 30);
      add(h + 1, 15);
      add(h - 1, 15);
    } else if (m === 30) {
      if (sid === 'half-past') add(h, 0);
      add(h + 1, 30);
      add(h - 1, 30);
      add(h + 3, 30);
      add(h + 6, 30);
    } else if (m === 0) {
      shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).forEach((off) => {
        if (out.length < count + 2) add(h + off, 0);
      });
    } else if (m < 30) {
      // Minutes past: contrast other 5-min past + opposite 'to' + adjacent hour
      add(h, 60 - m);
      add(h, m === 5 ? 10 : m === 25 ? 20 : m + 5);
      add(h + 1, m);
      add(h, m === 5 ? 20 : 5);
      add(h - 1, m);
    } else {
      // Minutes to: contrast adjacent hour (classic "to" mistake!), mirror past, nearby 5-min
      add(h + 1, m);
      add(h, 60 - m);
      add(h, m === 55 ? 50 : m === 35 ? 40 : m - 5);
      add(h - 1, m);
      add(h, 45);
    }

    // Fallback fill if still short
    let guard = 0;
    while (out.length < count && guard++ < 40) {
      add(pick(ALL_HOURS), pick(poolMins || [m]));
    }
    return shuffle(out.slice(0, Math.max(count, out.length))).slice(0, count);
  }

  /* =====================================================================
     6. PUZZLE GENERATORS (All 12 Stages)
     ===================================================================== */
  function makePickClockPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const hours = L.hours || ALL_HOURS;
    const mins = L.mins || [0];
    const chosen = (flags.h != null) ? { h: flags.h, m: flags.m != null ? flags.m : mins[0] } : pickFreshHM(hours, mins);
    const n = flags.choices || L.choices || 2;

    let wrongPairs;
    if (flags.wrong) {
      wrongPairs = flags.wrong;
    } else if (SG.id === 'oclock-pick') {
      const otherHrs = shuffle(hours.filter((x) => x !== chosen.h)).slice(0, n - 1);
      wrongPairs = otherHrs.map((oh) => ({ h: oh, m: 0 }));
    } else if (SG.id === 'half-past') {
      // Contrast half past vs o'clock of same hour (for 2-choice) or another half-past
      wrongPairs = [Math.random() < 0.55 ? { h: chosen.h, m: 0 } : { h: TS.normHour12(chosen.h + 3), m: 30 }];
    } else if (SG.id === 'quarter-past') {
      wrongPairs = [Math.random() < 0.5 ? { h: chosen.h, m: 30 } : { h: chosen.h, m: 0 }];
    } else if (SG.id === 'quarter-to') {
      wrongPairs = [Math.random() < 0.6 ? { h: TS.normHour12(chosen.h + 1), m: 15 } : { h: TS.normHour12(chosen.h - 1), m: 45 }];
    } else {
      wrongPairs = wrongTimePairs(chosen.h, chosen.m, n - 1, mins, SG.id);
    }

    const help = flags.help != null ? flags.help : L.help;
    const all = [{ h: chosen.h, m: chosen.m, ok: true }].concat(wrongPairs.slice(0, n - 1).map((w) => ({ h: w.h, m: w.m, ok: false })));
    const clocks = shuffle(all).map((cl) => ({
      id: 'cl' + (++seq),
      h: cl.h,
      m: cl.m,
      ok: cl.ok,
      label: TS.formatWords(cl.h, cl.m),
      opts: clockOptsFor(SG.id, cl.h, cl.m, help, L)
    }));

    const targetLabel = TS.formatWords(chosen.h, chosen.m);
    return {
      id: `${SG.id}-${chosen.h}-${chosen.m}`,
      recentKey: `hm-${chosen.h}:${chosen.m}`,
      previewKey: SG.previewKey || null,
      mode: 'pick-clock', stage, step, sid: SG.id, skill: SG.skill,
      help, h: chosen.h, m: chosen.m, clocks,
      targetText: targetLabel,
      digitalPrompt: false,
      phrase: `It is ${targetLabel}!`,
      promptSpeak: `Tap ${targetLabel}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeReadPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    if (L.subMode === 'pick-clock' && !flags.forceRead) {
      return makePickClockPuzzle(stage, step, L, flags);
    }
    const mins = L.mins || [0];
    const chosen = (flags.h != null) ? { h: flags.h, m: flags.m != null ? flags.m : mins[0] } : pickFreshHM(ALL_HOURS, mins);
    const n = flags.choices || L.choices || 3;
    const help = flags.help != null ? flags.help : L.help;
    const wrongPairs = flags.wrong || wrongTimePairs(chosen.h, chosen.m, n - 1, mins, SG.id);
    const rightText = TS.formatWords(chosen.h, chosen.m);
    const cards = shuffle([{ text: rightText, ok: true }].concat(
      wrongPairs.map((w) => ({ text: TS.formatWords(w.h, w.m), ok: false }))
    )).map((c) => ({ id: 'c' + (++seq), text: c.text, ok: c.ok }));

    return {
      id: `${SG.id}-${chosen.h}-${chosen.m}`,
      recentKey: `hm-${chosen.h}:${chosen.m}`,
      previewKey: SG.previewKey || null,
      mode: 'read', stage, step, sid: SG.id, skill: SG.skill,
      help, h: chosen.h, m: chosen.m,
      clockOpts: clockOptsFor(SG.id, chosen.h, chosen.m, help, L),
      cards,
      answerText: rightText,
      phrase: `It is ${rightText}.`,
      promptSpeak: 'What time does the clock show?',
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeSetPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const mins = L.mins || [0];
    const chosen = (flags.h != null) ? { h: flags.h, m: flags.m != null ? flags.m : mins[0] } : pickFreshHM(ALL_HOURS, mins);
    const help = flags.help != null ? flags.help : L.help;
    const stepMin = L.stepMin || 30;
    // Start the hands at a distinct, easy-to-see neutral position (never already equal to target!)
    const startH = chosen.h === 12 ? 6 : 12;
    const startM = chosen.m === 0 ? (stepMin === 60 ? 0 : 0) : 0;
    const isDigital = L.promptKind === 'digital';
    const wordText = TS.formatWords(chosen.h, chosen.m);
    const displayText = isDigital ? TS.formatDigital(chosen.h, chosen.m, { padHour: true }) : wordText;

    return {
      id: `${SG.id}-${chosen.h}-${chosen.m}`,
      recentKey: `hm-${chosen.h}:${chosen.m}`,
      mode: 'set', stage, step, sid: SG.id, skill: SG.skill,
      help, h: chosen.h, m: chosen.m,
      startH, startM,
      stepMin,
      ghost: !!(L.ghost && help === 0),
      isDigital,
      ring: help === 0 ? (stepMin === 5 ? 'five-all' : stepMin <= 15 ? 'quarters' : 'none') : 'none',
      targetText: displayText,
      wordText,
      phrase: `You set ${wordText}!`,
      promptSpeak: `Set the clock to ${wordText}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeDigitalPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const mins = L.mins || [0, 30];
    const chosen = (flags.h != null) ? { h: flags.h, m: flags.m != null ? flags.m : mins[0] } : pickFreshHM(ALL_HOURS, mins);
    const n = flags.choices || L.choices || 3;
    const help = flags.help != null ? flags.help : L.help;
    const wrongPairs = flags.wrong || wrongTimePairs(chosen.h, chosen.m, n - 1, mins, SG.id);
    const wordText = TS.formatWords(chosen.h, chosen.m);
    const digText = TS.formatDigital(chosen.h, chosen.m, { padHour: true });

    if (L.dir === 'to-clock') {
      const all = [{ h: chosen.h, m: chosen.m, ok: true }].concat(wrongPairs.map((w) => ({ h: w.h, m: w.m, ok: false })));
      const clocks = shuffle(all).map((cl) => ({
        id: 'cl' + (++seq),
        h: cl.h, m: cl.m, ok: cl.ok,
        label: TS.formatDigital(cl.h, cl.m, { padHour: true }),
        opts: { plain: help >= 1 }
      }));
      return {
        id: `dig-c-${chosen.h}-${chosen.m}`,
        recentKey: `hm-${chosen.h}:${chosen.m}`,
        mode: 'pick-clock', stage, step, sid: SG.id, skill: SG.skill,
        help, h: chosen.h, m: chosen.m, clocks,
        targetText: digText,
        digitalPrompt: true,
        phrase: `${digText} is ${wordText}!`,
        promptSpeak: `Tap the clock showing ${wordText}.`,
        warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
      };
    }

    const cards = shuffle([{ h: chosen.h, m: chosen.m, ok: true }].concat(wrongPairs.map((w) => ({ h: w.h, m: w.m, ok: false })))).map((c) => ({
      id: 'c' + (++seq),
      h: c.h, m: c.m, ok: c.ok,
      text: TS.formatDigital(c.h, c.m, { padHour: true }),
      isDigital: true
    }));

    return {
      id: `dig-d-${chosen.h}-${chosen.m}`,
      recentKey: `hm-${chosen.h}:${chosen.m}`,
      mode: 'read', stage, step, sid: SG.id, skill: SG.skill,
      help, h: chosen.h, m: chosen.m,
      clockOpts: clockOptsFor('digital', chosen.h, chosen.m, help, L),
      cards,
      answerText: digText,
      phrase: `${digText} — ${wordText}!`,
      promptSpeak: 'Pick the matching digital time.',
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeRoutinePuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const pool = L.ask === 'h24'
      ? C.ROUTINE_ITEMS.filter((x) => x.h24 >= 13)
      : C.ROUTINE_ITEMS;
    const item = flags.entry || fresh(pool);
    const help = flags.help != null ? flags.help : L.help;
    let cards = [];
    let promptSpeak = '';
    let phrase = '';

    if (L.ask === 'ampm') {
      const rightAp = item.ampm;
      cards = shuffle([
        { id: 'c' + (++seq), text: 'am (morning)', speak: 'A M, morning', ok: rightAp === 'am', icon: help === 0 ? '🌅' : '' },
        { id: 'c' + (++seq), text: 'pm (afternoon / evening)', speak: 'P M, afternoon or evening', ok: rightAp === 'pm', icon: help === 0 ? '🌙' : '' }
      ]);
      promptSpeak = `${item.title} Is that A M or P M?`;
      phrase = `${TS.formatDigital(item.h, item.m, { ampm: item.ampm })}! ${item.title}`;
    } else if (L.ask === 'digital') {
      const oppAp = item.ampm === 'am' ? 'pm' : 'am';
      const altH = TS.normHour12(item.h + (item.h === 12 ? 2 : 1));
      const rightStr = TS.formatDigital(item.h, item.m, { ampm: item.ampm });
      cards = shuffle([
        { id: 'c' + (++seq), text: rightStr, ok: true },
        { id: 'c' + (++seq), text: TS.formatDigital(item.h, item.m, { ampm: oppAp }), ok: false },
        { id: 'c' + (++seq), text: TS.formatDigital(altH, item.m, { ampm: item.ampm }), ok: false }
      ]);
      promptSpeak = `${item.title} Pick the right time.`;
      phrase = `${rightStr}! ${item.title}`;
    } else {
      // 24-hour everyday afternoon/evening match
      const rightStr = TS.formatDigital(item.h24, item.m, { use24: true });
      const amStr = TS.formatDigital(item.h, item.m, { padHour: true });
      const alt24 = item.h24 === 21 ? 19 : item.h24 + 2;
      cards = shuffle([
        { id: 'c' + (++seq), text: rightStr, ok: true },
        { id: 'c' + (++seq), text: amStr, ok: false },
        { id: 'c' + (++seq), text: TS.formatDigital(alt24, item.m, { use24: true }), ok: false }
      ]);
      promptSpeak = `${item.title} Pick the 24-hour digital time.`;
      phrase = `${rightStr} is ${TS.formatDigital(item.h, item.m, { ampm: 'pm' })}!`;
    }

    return {
      id: `${SG.id}-${L.ask}-${item.id}`,
      recentKey: item.id,
      mode: 'routine', stage, step, sid: SG.id, skill: SG.skill,
      help, ask: L.ask, item, cards,
      clockOpts: { plain: help >= 1 },
      phrase, promptSpeak,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeElapsedPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const pool = L.ask === 'mix'
      ? C.ELAPSED_ITEMS
      : C.ELAPSED_ITEMS.filter((x) => x.ask === L.ask);
    const item = flags.entry || fresh(pool);
    const help = flags.help != null ? flags.help : L.help;
    const n = flags.choices || L.choices || 3;
    let cards = [];
    let promptSpeak = '';
    let phrase = '';

    if (item.ask === 'after') {
      const rightStr = TS.formatDigital(item.h2, item.m2);
      const total2 = item.h2 * 60 + item.m2;
      const candOffsets = item.jump === 60 ? [-30, 30, 60] : [-15, 15, 30, 60];
      const wrongStrs = [];
      for (const off of shuffle(candOffsets)) {
        const tm = ((total2 + off) % 720 + 720) % 720;
        const wh = TS.normHour12(Math.floor(tm / 60));
        const wm = tm % 60;
        const s = TS.formatDigital(wh, wm);
        if (s !== rightStr && !wrongStrs.includes(s)) wrongStrs.push(s);
        if (wrongStrs.length >= n - 1) break;
      }
      cards = shuffle([{ text: rightStr, ok: true }].concat(wrongStrs.map((s) => ({ text: s, ok: false })))).map((c) => ({
        id: 'c' + (++seq), text: c.text, ok: c.ok
      }));
      promptSpeak = `${item.title} What time does it finish?`;
      phrase = `It finishes at ${TS.formatWords(item.h2, item.m2)}!`;
    } else {
      const rightStr = durLabel(item.jump);
      const wrongStrs = shuffle(item.wrongDurs || [15, 30, 45, 60]).filter((d) => d !== item.jump).slice(0, n - 1).map(durLabel);
      cards = shuffle([{ text: rightStr, ok: true }].concat(wrongStrs.map((s) => ({ text: s, ok: false })))).map((c) => ({
        id: 'c' + (++seq), text: c.text, ok: c.ok
      }));
      promptSpeak = `${item.title} How long did it take?`;
      phrase = `It took ${rightStr}!`;
    }

    return {
      id: `${SG.id}-${item.id}`,
      recentKey: item.id,
      mode: 'elapsed', stage, step, sid: SG.id, skill: SG.skill,
      help, ask: item.ask, item, cards,
      phrase, promptSpeak,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makePuzzle(stage, step, flags) {
    flags = flags || {};
    const SG = STAGES[stage];
    const L = SG.steps[Math.min(step, SG.steps.length - 1)];
    if (SG.mode === 'pick-clock') return makePickClockPuzzle(stage, step, L, flags);
    if (SG.mode === 'read') return makeReadPuzzle(stage, step, L, flags);
    if (SG.mode === 'set') return makeSetPuzzle(stage, step, L, flags);
    if (SG.mode === 'digital') return makeDigitalPuzzle(stage, step, L, flags);
    if (SG.mode === 'routine') return makeRoutinePuzzle(stage, step, L, flags);
    return makeElapsedPuzzle(stage, step, L, flags);
  }

  /* =====================================================================
     7. RENDERING STAGE, STRIP & BANK
     ===================================================================== */
  let P = null, T = null, gen = 0, idleTimer = 0, stageMini = null;
  const alive = (g) => g === gen;

  function stopStageMini() {
    if (stageMini && stageMini.scene && stageMini.scene.stop) {
      try { stageMini.scene.stop(); } catch (e) {}
    }
    stageMini = null;
  }

  function mountCastBuddy(svgEl, who, act) {
    if (!svgEl || !ART || !ART.mini || !who) return;
    stopStageMini();
    if (who === 'leo' || who === 'maya') {
      stageMini = ART.mini(svgEl, 'kid', { name: who, act: act || 'wave', viewBox: '-64 -208 128 214' });
    } else if (who === 'milo') {
      stageMini = ART.mini(svgEl, 'cat', { act: act || 'sit', viewBox: '-76 -118 152 126' });
    } else if (who === 'rex') {
      stageMini = ART.mini(svgEl, 'dog', { act: act || 'wag', viewBox: '-68 -134 176 140' });
    } else if (who === 'ollie') {
      stageMini = ART.mini(svgEl, 'owl', { act: act || 'idle', viewBox: '-74 -126 148 130' });
    }
  }

  function tip(text, good) {
    const t = $('tip');
    const line = $('tipLine');
    const clean = text || '';
    t.textContent = clean;
    t.className = good ? 'good' : '';
    if (line) line.classList.toggle('is-empty', !clean);
  }

  function setBankEmpty(isEmpty) {
    const row = $('bankRow');
    if (row) row.classList.toggle('is-empty', !!isEmpty);
  }

  function renderStage(celebrate) {
    stopStageMini();
    const box = $('stage');

    if (T.phase === 'preview' && P.previewKey && C.PREVIEWS[P.previewKey]) {
      const pr = C.PREVIEWS[P.previewKey];
      box.className = 'stage-inner mode-pick cols-2';
      box.innerHTML = `
        <div class="clock-card" data-prev="left">${TS.clockSvg({ h: pr.left.h, m: pr.left.m }, pr.left.opts)}</div>
        <div class="clock-card" data-prev="right">${TS.clockSvg({ h: pr.right.h, m: pr.right.m }, pr.right.opts)}</div>`;
      return;
    }

    if (P.mode === 'pick-clock') {
      box.className = 'stage-inner mode-pick cols-' + P.clocks.length;
      box.innerHTML = P.clocks.map((cl) => {
        const cls = [
          'clock-card',
          T.out.has(cl.id) ? 'out' : '',
          celebrate && cl.ok ? 'won transform-pop' : '',
          celebrate && !cl.ok ? 'dim' : ''
        ].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-clock="${cl.id}" aria-label="Clock showing ${esc(cl.label)}">
          ${TS.clockSvg({ h: cl.h, m: cl.m }, Object.assign({}, cl.opts, { celebrate: celebrate && cl.ok }))}
        </button>`;
      }).join('');
      return;
    }

    if (P.mode === 'read') {
      box.className = 'stage-inner mode-solo';
      const opts = Object.assign({}, P.clockOpts, { celebrate });
      box.innerHTML = `<div class="clock-showcase${celebrate ? ' won transform-pop' : ''}">${TS.clockSvg({ h: P.h, m: P.m }, opts)}</div>`;
      return;
    }

    if (P.mode === 'set') {
      box.className = 'stage-inner mode-set';
      const setOpts = {
        plain: P.help >= 1,
        interactive: !celebrate,
        celebrate,
        ring: P.ring,
        ghost: P.ghost && !celebrate ? { h: P.h, m: P.m } : null,
        sector: P.help === 0 && T.curM === 30 ? 'half'
          : P.help === 0 && T.curM === 15 ? 'qpast'
          : P.help === 0 && T.curM === 45 ? 'qto' : 'none'
      };
      box.innerHTML = `
        <div class="clock-showcase interactive${celebrate ? ' won transform-pop' : ''}">
          ${TS.clockSvg({ h: T.curH, m: T.curM, aria: `Interactive clock set to ${TS.formatWords(T.curH, T.curM)}` }, setOpts)}
        </div>`;
      return;
    }

    if (P.mode === 'routine') {
      box.className = 'stage-inner mode-routine';
      const it = P.item;
      box.innerHTML = `
        <div class="routine-panel">
          ${TS.skyBannerSvg(it.period, it.icon, it.period.charAt(0).toUpperCase() + it.period.slice(1))}
          <svg id="routineBuddy" class="routine-buddy" aria-hidden="true"></svg>
          <div class="routine-caption">${esc(it.title)}</div>
        </div>
        <div class="clock-showcase routine-clock${celebrate ? ' won transform-pop' : ''}">
          ${TS.clockSvg({ h: it.h, m: it.m }, Object.assign({}, P.clockOpts, { celebrate }))}
        </div>`;
      mountCastBuddy($('routineBuddy'), it.who, celebrate ? 'happy' : it.act);
      return;
    }

    if (P.mode === 'elapsed') {
      box.className = 'stage-inner mode-elapsed';
      const it = P.item;
      const startOpts = {
        plain: P.help >= 1,
        sector: P.help === 0 && it.ask === 'after' ? 'elapsed' : 'none',
        elapsedMins: it.jump
      };
      const endOpts = { plain: P.help >= 1, celebrate };
      const veiled = it.ask === 'after' && !celebrate;
      const rightBody = veiled
        ? `<div class="veil-q" aria-hidden="true">?</div>`
        : TS.clockSvg({ h: it.h2, m: it.m2 }, endOpts);
      const jumpTxt = it.ask === 'after' ? `+ ${durLabel(it.jump)}` : '?';
      box.innerHTML = `
        <div class="el-card">
          <span class="el-top">Start</span>
          ${TS.clockSvg({ h: it.h1, m: it.m1 }, startOpts)}
          <span class="el-cap">${esc(TS.formatDigital(it.h1, it.m1))}</span>
        </div>
        <div class="el-jump" aria-hidden="true">
          <span class="el-jump-val">${esc(jumpTxt)}</span>
          <span class="el-arrow">➜</span>
        </div>
        <div class="el-card${veiled ? ' veiled' : ''}${celebrate ? ' won transform-pop' : ''}">
          <span class="el-top">Finish</span>
          ${rightBody}
          <span class="el-cap">${veiled ? '?' : esc(TS.formatDigital(it.h2, it.m2))}</span>
        </div>`;
    }
  }

  function renderStrip() {
    const strip = $('strip');
    const done = T.phase === 'done';

    if (T.phase === 'preview') {
      strip.className = 'strip';
      strip.innerHTML = `<span>Look closely at both clocks…</span>`;
      return;
    }

    if (P.mode === 'pick-clock') {
      strip.className = 'strip';
      if (P.digitalPrompt) {
        strip.innerHTML = `<span>${done ? 'Match!' : 'Tap the clock for'}</span>
          <span class="dig-badge${P.help >= 2 ? ' plain' : ''}">${TS.digitalHtml(P.h, P.m, { padHour: true, plain: P.help >= 2 })}</span>`;
      } else {
        strip.innerHTML = `<span>${done ? 'It is' : 'Tap'}</span>
          <span class="time-target${P.help >= 1 ? ' plain' : ''}">${esc(P.targetText)}</span>`;
      }
      return;
    }

    if (P.mode === 'read') {
      strip.className = 'strip';
      strip.innerHTML = done
        ? `<span class="time-target">${esc(P.phrase)}</span>`
        : `<span>${P.sid === 'digital' ? 'Pick the matching digital time.' : 'What time does the clock show?'}</span>`;
      return;
    }

    if (P.mode === 'set') {
      strip.className = 'strip';
      if (P.isDigital) {
        strip.innerHTML = `<span>${done ? 'Set!' : 'Set the clock to'}</span>
          <span class="dig-badge${P.help >= 1 ? ' plain' : ''}">${TS.digitalHtml(P.h, P.m, { padHour: true, plain: P.help >= 1 })}</span>`;
      } else {
        strip.innerHTML = `<span>${done ? 'Well done!' : 'Set the clock to'}</span>
          <span class="time-target${P.help >= 1 ? ' plain' : ''}">${esc(P.targetText)}</span>`;
      }
      return;
    }

    if (P.mode === 'routine') {
      strip.className = 'strip';
      if (done) {
        strip.innerHTML = `<span class="time-target">${esc(P.phrase)}</span>`;
      } else if (P.ask === 'ampm') {
        strip.innerHTML = `<span>Is this <b>am</b> or <b>pm</b>?</span>`;
      } else if (P.ask === 'h24') {
        strip.innerHTML = `<span>Pick the 24-hour digital time.</span>`;
      } else {
        strip.innerHTML = `<span>Pick the right <b>am / pm</b> time.</span>`;
      }
      return;
    }

    if (P.mode === 'elapsed') {
      strip.className = 'strip';
      strip.innerHTML = done
        ? `<span class="time-target">${esc(P.phrase)}</span>`
        : `<span>${esc(P.item.title)} ${P.ask === 'after' ? 'What time does it finish?' : 'How long did it take?'}</span>`;
    }
  }

  function renderBank() {
    const bank = $('bank');
    if (T.phase === 'done' && !T.demo) {
      bank.innerHTML = `<button type="button" class="btn-primary next-btn" id="nextBtn">Next ➜</button>`;
      setBankEmpty(false);
      return;
    }
    if (T.phase === 'preview' || P.mode === 'pick-clock') {
      bank.innerHTML = '';
      setBankEmpty(true);
      return;
    }
    if (P.mode === 'set') {
      const plain = P.help >= 1;
      const minStep = P.stepMin;
      const minGroup = minStep < 60
        ? `<div class="ctrl-group${plain ? '' : ' is-min'}">
            <span class="ctrl-tag">Minutes</span>
            <button type="button" class="step-btn${plain ? '' : ' is-min'}" data-delta="${-minStep}">−${minStep}m</button>
            <button type="button" class="step-btn${plain ? '' : ' is-min'}" data-delta="${minStep}">+${minStep}m</button>
          </div>`
        : '';
      bank.innerHTML = `
        <div class="set-controls">
          <div class="ctrl-group${plain ? '' : ' is-hour'}">
            <span class="ctrl-tag">Hour</span>
            <button type="button" class="step-btn${plain ? '' : ' is-hour'}" data-delta="-60">−1 hr</button>
            <button type="button" class="step-btn${plain ? '' : ' is-hour'}" data-delta="60">+1 hr</button>
          </div>
          ${minGroup}
          <button type="button" class="btn-primary check-btn" id="checkSetBtn">Check ✔</button>
        </div>`;
      setBankEmpty(false);
      return;
    }

    const plain = P.help >= 2;
    bank.innerHTML = P.cards.map((c) => {
      const cls = [
        'card',
        plain ? 'r-plain' : 'r-time',
        T.out.has(c.id) ? 'out' : '',
        T.phase === 'done' && c.ok ? 'won-pick' : ''
      ].filter(Boolean).join(' ');
      const inner = c.isDigital
        ? TS.digitalHtml(c.h, c.m, { padHour: true, plain: P.help >= 1 })
        : `${c.icon ? `<span>${esc(c.icon)}</span>` : ''}<span>${esc(c.text)}</span>`;
      return `<button type="button" class="${cls}" data-id="${c.id}">${inner}</button>`;
    }).join('');
    setBankEmpty(false);
  }

  /* =====================================================================
     8. GAMEPLAY LOOP + ERRORLESS CONCEPT PREVIEW + INTERACTIVE DIAL
     ===================================================================== */
  function helpThresholds(maxWrong) {
    const mw = Math.max(1, maxWrong);
    if (mw <= 1) return { glowAt: 1, autoAt: 99 };
    return {
      glowAt: Math.min(RULES.glowAfter, mw),
      autoAt: Math.min(RULES.autoAfter, mw + 1)
    };
  }

  async function runConceptPreview(g) {
    const pr = C.PREVIEWS[P.previewKey];
    if (!pr) return;
    const lEl = document.querySelector('#stage [data-prev="left"]');
    const rEl = document.querySelector('#stage [data-prev="right"]');
    const addCap = (el, txt) => {
      if (!el) return;
      el.classList.add('preview-lit');
      const cap = document.createElement('span');
      cap.className = 'preview-cap';
      cap.textContent = txt;
      el.appendChild(cap);
    };
    const clearCaps = () => {
      [lEl, rEl].forEach((el) => {
        if (!el) return;
        el.classList.remove('preview-lit');
        const cap = el.querySelector('.preview-cap');
        if (cap) cap.remove();
      });
    };

    await wait(240);
    if (!alive(g)) return;
    addCap(lEl, pr.left.label);
    await talk(pr.left.say);
    if (!alive(g)) return;
    await wait(240);
    if (!alive(g)) return;
    clearCaps();
    addCap(rEl, pr.right.label);
    await talk(pr.right.say);
    if (!alive(g)) return;
    await wait(320);
    if (!alive(g)) return;
    clearCaps();

    if (P.previewKey && !st.seenPreviews.includes(P.previewKey)) {
      st.seenPreviews.push(P.previewKey);
      saveState();
    }
    T.phase = 'build';
    renderStage(false);
    renderStrip();
    renderBank();
    talk(P.promptSpeak);
    armIdle();
  }

  function startPuzzle(p) {
    stopTalk();
    stopIdle();
    const g = ++gen;
    P = p;
    const needsPreview = !!(p.previewKey && C.PREVIEWS[p.previewKey] &&
      !p.demo && !p.review && !p.challenge && !FAST && !st.seenPreviews.includes(p.previewKey));

    T = {
      out: new Set(),
      mistakes: 0,
      curH: p.startH != null ? p.startH : 12,
      curM: p.startM != null ? p.startM : 0,
      phase: needsPreview ? 'preview' : 'build',
      demo: !!p.demo,
      lock: 0,
      idle: 0
    };
    remember(p.recentKey || p.id);
    renderStage(false);
    renderStrip();
    renderBank();
    tip('');

    if (needsPreview) {
      updateTop();
      runConceptPreview(g);
      return g;
    }

    if (p.challenge) {
      tip('⬆️ Challenge!');
      if (!p.demo) talk('A challenge! ' + p.promptSpeak);
    } else if (!p.demo) {
      talk(p.promptSpeak);
    }
    if (!p.demo) armIdle();
    updateTop();
    return g;
  }

  function recordMiss() {
    T.mistakes++;
    if (T.mistakes === 1 && !T.demo && !P.missed) {
      P.missed = true;
      try { Stars.miss(P.skill); } catch (e) {}
    }
    T.lock = Date.now() + (FAST ? 0 : RULES.tapLockMs);
    playSound('soft');
  }

  /* ---- Pick Clock (Stages 1, 3.1, 5.1, 6.1, 9.4) ---- */
  function onClockPick(id, fromDemo) {
    if (!P || P.mode !== 'pick-clock' || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    const cl = P.clocks.find((x) => x.id === id);
    if (!cl || T.out.has(id)) return;
    stopIdle();
    const g = gen;
    if (cl.ok) {
      playSound('place', 1);
      return complete(fromDemo);
    }
    recordMiss();
    T.out.add(id);
    const el = document.querySelector(`#stage [data-clock="${id}"]`);
    if (el) {
      el.classList.add('out');
      el.classList.remove('wiggle');
      void el.offsetWidth;
      el.classList.add('wiggle');
    }
    const say = `That clock shows ${cl.label}.`;
    tip(say);
    talk(say);

    const { glowAt, autoAt } = helpThresholds(P.clocks.length - 1);
    if (T.mistakes >= glowAt) {
      const right = P.clocks.find((x) => x.ok);
      const rEl = right && document.querySelector(`#stage [data-clock="${right.id}"]`);
      if (rEl) rEl.classList.add('hint');
    }
    if (T.mistakes >= autoAt) {
      setTimeout(() => {
        if (alive(g) && T.phase === 'build') {
          const right = P.clocks.find((x) => x.ok);
          if (right) onClockPick(right.id, true);
        }
      }, FAST ? 0 : 900);
    } else {
      armIdle();
    }
  }

  /* ---- Multiple-Choice Time Cards (Read, Digital, Routine, Elapsed) ---- */
  function onCard(id, fromDemo) {
    if (!P || !P.cards || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    const c = P.cards.find((x) => x.id === id);
    if (!c || T.out.has(id)) return;
    stopIdle();
    const g = gen;
    if (c.ok) {
      playSound('place', 1);
      return complete(fromDemo);
    }
    recordMiss();
    T.out.add(id);
    const el = document.querySelector(`#bank [data-id="${id}"]`);
    if (el) {
      el.classList.add('out');
      el.classList.remove('wiggle');
      void el.offsetWidth;
      el.classList.add('wiggle');
    }

    let say = 'Look closely at both hands and try again.';
    if (P.sid === 'oclock-read') say = 'Look at which number the short hour hand points to.';
    else if (P.sid === 'half-past') say = 'At 6 it is half past. Look at which hour the short hand just passed.';
    else if (P.sid === 'quarter-past') say = 'Long hand at 3 means quarter past.';
    else if (P.sid === 'quarter-to') say = 'Quarter to means 15 minutes until the NEXT hour!';
    else if (P.sid === 'five-past') say = 'Count in 5s from 12 to the long hand.';
    else if (P.sid === 'five-to') say = 'Count the 5-minute jumps left up to 12.';
    else if (P.sid === 'digital') say = 'Hour first, then minutes after the two dots.';
    else if (P.mode === 'routine') say = P.ask === 'h24' ? 'For afternoon and evening times, add 12 to the hour.' : 'Look at the sky: morning is am, afternoon and evening are pm.';
    else if (P.mode === 'elapsed') say = P.ask === 'after' ? 'Count on from the start clock.' : 'Count how many minutes passed between the two clocks.';

    tip(say);
    talk(say);

    const { glowAt, autoAt } = helpThresholds(P.cards.length - 1);
    if (T.mistakes >= glowAt) {
      const right = P.cards.find((x) => x.ok);
      const rEl = right && document.querySelector(`#bank [data-id="${right.id}"]`);
      if (rEl) rEl.classList.add('hint');
    }
    if (T.mistakes >= autoAt) {
      setTimeout(() => {
        if (alive(g) && T.phase === 'build') {
          const right = P.cards.find((x) => x.ok);
          if (right) onCard(right.id, true);
        }
      }, FAST ? 0 : 900);
    } else {
      armIdle();
    }
  }

  /* ---- Hands-on Clock Setting (Stages 4 & 10) ---- */
  function stepClock(deltaMins, fromDemo) {
    if (!P || P.mode !== 'set' || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    stopIdle();
    const total = ((T.curH % 12) * 60 + T.curM + deltaMins + 720 * 4) % 720;
    T.curH = TS.normHour12(Math.floor(total / 60));
    T.curM = total % 60;
    playSound('place', 0);
    renderStage(false);
    if (!fromDemo) armIdle();
  }

  function applyDialPointer(svgEl, clientX, clientY) {
    if (!P || P.mode !== 'set' || !T || T.phase !== 'build' || T.demo) return;
    const rect = svgEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const radius = Math.min(rect.width, rect.height) / 2;
    if (dist < radius * 0.12) return;
    let deg = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (deg < 0) deg += 360;

    if (P.stepMin >= 60 || dist < radius * 0.54) {
      // Snap hour hand cleanly to nearest 1–12
      const hr = TS.normHour12(Math.round(deg / 30));
      if (hr !== T.curH) {
        T.curH = hr;
        playSound('place', 0);
        renderStage(false);
      }
    } else {
      // Snap minute hand to nearest stepMin
      const rawMin = Math.round(deg / 6) % 60;
      const snapped = (Math.round(rawMin / P.stepMin) * P.stepMin) % 60;
      if (snapped !== T.curM) {
        T.curM = snapped;
        playSound('place', 0);
        renderStage(false);
      }
    }
    armIdle();
  }

  function onCheckSet(fromDemo) {
    if (!P || P.mode !== 'set' || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    stopIdle();
    const g = gen;
    if (TS.normHour12(T.curH) === TS.normHour12(P.h) && TS.normMin(T.curM) === TS.normMin(P.m)) {
      playSound('place', 1);
      return complete(fromDemo);
    }

    recordMiss();
    const wrap = document.querySelector('#stage .clock-showcase');
    if (wrap) {
      wrap.classList.remove('wiggle');
      void wrap.offsetWidth;
      wrap.classList.add('wiggle');
    }

    let say;
    if (T.curM !== P.m && T.curH === P.h) {
      say = P.m === 0 ? 'Move the long minute hand up to 12 for o’clock.'
        : P.m === 30 ? 'Move the long minute hand down to 6 for half past.'
        : P.m === 15 ? 'Move the long minute hand to 3 for quarter past.'
        : P.m === 45 ? 'Move the long minute hand to 9 for quarter to.'
        : `Check the long minute hand — count in 5s to ${P.m} minutes.`;
    } else if (T.curH !== P.h && T.curM === P.m) {
      say = P.m === 45
        ? `Almost! For quarter to ${TS.normHour12(P.h + 1)}, the short hand goes just before ${TS.normHour12(P.h + 1)}.`
        : `Move the short hour hand to ${P.h}.`;
    } else {
      say = `Your clock shows ${TS.formatWords(T.curH, T.curM)}. Try setting ${P.wordText}.`;
    }
    tip(say);
    talk(say);

    if (T.mistakes >= RULES.autoAfter) {
      setTimeout(() => {
        if (alive(g) && T.phase === 'build') {
          T.curH = P.h;
          T.curM = P.m;
          renderStage(false);
          setTimeout(() => { if (alive(g) && T.phase === 'build') onCheckSet(true); }, FAST ? 0 : 600);
        }
      }, FAST ? 0 : 900);
    } else {
      armIdle();
    }
  }

  /* ---- Completion & Auto-Advance ---- */
  const PRAISE = ['Brilliant! 🎉', 'Spot on! 👏', 'Great! 🎉', 'You got it! 🎉', 'Super! 👏'];

  async function complete(fromDemo) {
    const g = gen;
    T.phase = 'done';
    stopIdle();
    const clean = T.mistakes === 0;
    if (!T.demo) {
      if (clean) {
        try { Stars.win(P.skill); } catch (e) {}
      } else {
        playSound('yay');
      }
      recordResult(clean);
      if (jumpNote) playSound('magic');
    } else {
      playSound('sparkle');
    }
    renderStage(true);
    renderStrip();
    if (!T.demo) renderBank();
    tip(T.demo ? '' : jumpNote || (P.challenge && !clean ? 'Well done for finishing that challenge!' : pick(PRAISE)), true);
    jumpNote = '';
    await talk(P.phrase, { rate: 0.9 });
    if (!alive(g)) return;
    if (jumpSay) {
      const say = jumpSay;
      jumpSay = '';
      await talk(say);
      if (!alive(g)) return;
    }
    const nb = $('nextBtn');
    if (nb) nb.classList.add('ready');
    if (!T.demo) autoNext(g);
  }

  function autoNext(g) {
    setTimeout(function go() {
      if (!alive(g) || !T || T.phase !== 'done' || T.demo) return;
      if (anyCardOpen() || speaking()) return setTimeout(go, 600);
      onNext();
    }, RULES.autoNextMs);
  }

  function recordResult(clean) {
    const text = P.phrase;
    st.built.push({ t: text, ok: clean ? 1 : 0, s: SID(P.stage), d: today() });
    if (st.built.length > RULES.builtKeep) st.built.shift();
    sittingBuilt.push({ t: text, ok: clean });
    const out = ladder.result(plan || { stage: P.stage, step: P.step }, clean);
    jumpNote = out.note;
    jumpSay = out.say;
  }

  /* =====================================================================
     9. OLLIE HOST, DISTINCT START SHOWCASE & LADDER FLOW
     ===================================================================== */
  const OWLS = {}, owlTimers = {};
  function owlHost(where) {
    if (OWLS[where]) return OWLS[where];
    const svg = $(where + 'Owl');
    if (!svg || !ART || !ART.mini) return null;
    const m = ART.mini(svg, 'owl', { act: 'idle', viewBox: '-74 -126 148 130' });
    return (OWLS[where] = m.actor);
  }
  function owlSeq(where, steps) {
    const o = owlHost(where);
    if (!o) return;
    (owlTimers[where] || []).forEach(clearTimeout);
    owlTimers[where] = steps.map(([act, at]) => (at ? setTimeout(() => o.act(act), at) : (o.act(act), 0)));
  }
  function owlAct(where, act, back) {
    owlSeq(where, back ? [[act, 0], ['idle', back]] : [[act, 0]]);
  }

  const SHOWCASE_PAIRS = [
    {
      left:  { word: '3 o’clock',     h: 3, m: 0,  opts: { haloHour: 3 } },
      right: { word: 'half past 3',   h: 3, m: 30, opts: { sector: 'half', haloHour: 3 } }
    },
    {
      left:  { word: 'quarter past 4', h: 4, m: 15, opts: { sector: 'qpast', haloHour: 4 } },
      right: { word: 'quarter to 5',   h: 4, m: 45, opts: { sector: 'qto', nextArrow: true } }
    },
    {
      left:  { word: '10 past 7', h: 7, m: 10, opts: { sector: 'past', ring: 'five-past' } },
      right: { word: '10 to 8',   h: 7, m: 50, opts: { sector: 'to', ring: 'five-to', nextArrow: true } }
    }
  ];
  let showcaseIdx = 0, showcaseTimer = 0;

  function renderShowcasePair(idx) {
    const pair = SHOWCASE_PAIRS[idx % SHOWCASE_PAIRS.length];
    const lArt = $('scLeftArt'), rArt = $('scRightArt');
    const lWord = $('scLeftWord'), rWord = $('scRightWord');
    if (!lArt || !rArt) return;
    lArt.innerHTML = TS.clockSvg({ h: pair.left.h, m: pair.left.m }, pair.left.opts);
    rArt.innerHTML = TS.clockSvg({ h: pair.right.h, m: pair.right.m }, pair.right.opts);
    lWord.textContent = pair.left.word;
    rWord.textContent = pair.right.word;
  }

  function startShowcase() {
    stopShowcase();
    showcaseIdx = 0;
    renderShowcasePair(0);
    owlSeq('start', [['wave', 0], ['idle', 1600]]);
    if (ART && ART.REDUCED) return;
    showcaseTimer = setInterval(() => {
      if (!$('startCard') || !$('startCard').classList.contains('show')) return stopShowcase();
      const l = $('scLeft'), r = $('scRight');
      if (l) l.classList.add('swap');
      if (r) r.classList.add('swap');
      setTimeout(() => {
        showcaseIdx = (showcaseIdx + 1) % SHOWCASE_PAIRS.length;
        renderShowcasePair(showcaseIdx);
        if (l) l.classList.remove('swap');
        if (r) r.classList.remove('swap');
        owlAct('start', 'teach', 1200);
      }, 240);
    }, 3600);
  }

  function stopShowcase() {
    clearInterval(showcaseTimer);
    showcaseTimer = 0;
  }

  function play(p) {
    plan = p;
    startPuzzle(makePuzzle(p.stage, p.step, { warm: p.warm, review: p.review, challenge: p.challenge }));
  }

  function nextPuzzle() {
    const p = ladder.next();
    if (p.card === 'end') return showEnd();
    if (p.card === 'expert') {
      owlAct('expert', 'happy');
      return show('expertCard');
    }
    if (p.card) return showNewKind(p.stage, p.card, p);
    play(p);
  }

  function onNext() {
    stopTalk();
    nextPuzzle();
  }

  /* =====================================================================
     10. OVERLAY CARDS & ALL 12 WATCH-ME DEMOS
     ===================================================================== */
  function show(id) { $(id).classList.add('show'); }
  function hide(id) { $(id).classList.remove('show'); }
  function anyCardOpen() { return !!document.querySelector('.overlay.show'); }
  function hideCards() { ['newCard', 'endCard', 'expertCard', 'startCard'].forEach(hide); clearTimeout(newCardTimer); stopShowcase(); }

  let newCardTimer = 0, newCardStage = 1;
  function showNewKind(stage, mode, p) {
    stopTalk();
    stopIdle();
    newCardStage = stage;
    cardPlan = p || null;
    const S = STAGES[stage];
    $('newBadge').textContent = mode === 'again' ? '👀 Watch how to do it' : '✨ New kind of puzzle!';
    $('newTitle').textContent = S.name;
    $('newLine').textContent = S.line;
    $('newKey').innerHTML = S.key.map((k) => `<span>${esc(k)}</span>`).join('<span aria-hidden="true">·</span>');
    $('newSmall').textContent = mode === 'challenge'
      ? `⬆️ Challenge from stage ${stage} of ${TOP}. Watch me do the first one.`
      : `Stage ${stage} of ${TOP}. Watch me do the first one.`;
    show('newCard');
    owlSeq('new', [['land', 0], ['wave', 1150], ['teach', 2700]]);
    const g = ++gen;
    clearTimeout(newCardTimer);
    const introPrefix = mode === 'again' ? 'Watch how to do it. ' : mode === 'challenge' ? 'Here is a challenge! ' : '';
    talk(introPrefix + S.line + ' Watch me do the first one.', { who: owlHost('new') }).then(() => {
      if (g === gen && $('newCard').classList.contains('show')) {
        newCardTimer = setTimeout(startDemoFromCard, FAST ? 5 : 900);
      }
    });
  }

  function startDemoFromCard() {
    if (!$('newCard').classList.contains('show')) return;
    clearTimeout(newCardTimer);
    hide('newCard');
    runDemo(newCardStage, true);
  }

  function banner(kind, text, small) {
    const b = $('demoBanner');
    if (!kind) { b.className = 'demo-banner'; b.innerHTML = ''; return; }
    b.className = 'demo-banner show ' + kind;
    b.innerHTML = esc(text) + (small ? `<small>${esc(small)}</small>` : '');
  }

  const DEMO = {
    'oclock-pick':  (n) => makePuzzle(n, 0, { h: 3, m: 0, wrong: [{ h: 8, m: 0 }], demo: true }),
    'oclock-read':  (n) => makePuzzle(n, 0, { h: 5, m: 0, wrong: [{ h: 9, m: 0 }], demo: true }),
    'half-past':    (n) => makePuzzle(n, 0, { h: 4, m: 30, wrong: [{ h: 4, m: 0 }], demo: true }),
    'set-basic':    (n) => makePuzzle(n, 0, { h: 2, m: 0, demo: true }),
    'quarter-past': (n) => makePuzzle(n, 0, { h: 6, m: 15, wrong: [{ h: 6, m: 30 }], demo: true }),
    'quarter-to':   (n) => makePuzzle(n, 0, { h: 4, m: 45, wrong: [{ h: 5, m: 15 }], demo: true }),
    'five-past':    (n) => makePuzzle(n, 0, { h: 2, m: 10, wrong: [{ h: 2, m: 20 }, { h: 3, m: 10 }], demo: true }),
    'five-to':      (n) => makePuzzle(n, 0, { h: 7, m: 50, wrong: [{ h: 8, m: 50 }, { h: 7, m: 10 }], demo: true }),
    'digital':      (n) => makePuzzle(n, 0, { h: 3, m: 30, wrong: [{ h: 3, m: 0 }, { h: 6, m: 30 }], demo: true }),
    'set-five':     (n) => makePuzzle(n, 0, { h: 1, m: 15, demo: true }),
    'day-routine':  (n) => makePuzzle(n, 0, { entry: C.ROUTINE_ITEMS[1], demo: true }),
    'elapsed':      (n) => makePuzzle(n, 0, { entry: C.ELAPSED_ITEMS[0], demo: true })
  };

  let demoGen = 0;
  async function fingerTo(el, dg) {
    if (!el || dg !== demoGen) return;
    const f = $('finger');
    const r = el.getBoundingClientRect();
    f.classList.add('show');
    f.style.transform = `translate(${Math.round(r.left + r.width / 2)}px, ${Math.round(r.top + r.height / 2)}px)`;
    await wait(680);
    if (dg !== demoGen) return;
    f.classList.add('press');
    await wait(200);
    f.classList.remove('press');
  }

  async function coach(text, dg) {
    if (dg !== demoGen) return;
    tip('💭 ' + text);
    await talk(text);
    await wait(200);
  }

  function stopDemo() {
    demoGen++;
    $('finger').classList.remove('show', 'press');
    $('game').classList.remove('demo-on');
    banner(null);
  }

  async function runDemo(stage, isNew) {
    const dg = ++demoGen;
    const id = SID(stage);
    const p = DEMO[id](stage);
    $('game').classList.add('demo-on');
    banner('watch', '👀 Watch me – this is a demo', 'You don’t need to press anything yet');
    startPuzzle(p);
    await wait(700);
    if (dg !== demoGen) return;

    if (p.mode === 'pick-clock') {
      const say = id === 'oclock-pick' ? 'Short hand at 3, long hand at 12 — 3 o’clock!'
        : id === 'half-past' ? 'Long hand halfway down to 6 — half past 4!'
        : id === 'quarter-past' ? 'Long hand at 3 — quarter past 6!'
        : 'Long hand at 9, almost at 5 — quarter to 5!';
      await coach(say, dg);
      const right = p.clocks.find((x) => x.ok);
      await fingerTo(document.querySelector(`#stage [data-clock="${right.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      onClockPick(right.id, true);
      await wait(1200);
    } else if (p.mode === 'set') {
      await coach(`Let’s move the hands to ${p.wordText}!`, dg);
      const plusHr = document.querySelector('#bank [data-delta="60"]');
      while (T.curH !== p.h && dg === demoGen) {
        await fingerTo(plusHr, dg);
        if (dg !== demoGen) return;
        stepClock(60, true);
        await wait(240);
      }
      if (p.m > 0 && p.stepMin < 60) {
        const plusMin = document.querySelector(`#bank [data-delta="${p.stepMin}"]`);
        while (T.curM !== p.m && dg === demoGen) {
          await fingerTo(plusMin, dg);
          if (dg !== demoGen) return;
          stepClock(p.stepMin, true);
          await wait(240);
        }
      }
      await fingerTo($('checkSetBtn'), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      onCheckSet(true);
      await wait(1100);
    } else {
      const say = id === 'oclock-read' ? 'Short hand at 5 — 5 o’clock!'
        : id === 'five-past' ? 'Count in 5s from 12: 5, 10 — 10 past 2!'
        : id === 'five-to' ? 'Two 5-minute jumps left to 12 — 10 to 8!'
        : id === 'digital' ? 'Half past 3 is 03:30 on a digital clock!'
        : id === 'day-routine' ? 'Breakfast is in the morning — that is A M!'
        : '4 o’clock plus 30 minutes is half past 4 — 4:30!';
      await coach(say, dg);
      const right = p.cards.find((x) => x.ok);
      await fingerTo(document.querySelector(`#bank [data-id="${right.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      onCard(right.id, true);
      await wait(1100);
    }

    if (dg !== demoGen) return;
    $('finger').classList.remove('show');
    await wait(350);
    if (dg !== demoGen) return;
    $('game').classList.remove('demo-on');
    banner('turn', 'Your turn!');
    tip('');
    $('bank').innerHTML = `<button type="button" class="btn-primary next-btn ready" id="turnBtn">Your turn →</button>`;
    setBankEmpty(false);
    talk('That’s how you do it. Now it’s your turn!');
    if (isNew && cardPlan) {
      ladder.shown(cardPlan);
      cardPlan = null;
    }
  }

  function yourTurn() {
    stopDemo();
    nextPuzzle();
  }

  function showEnd() {
    stopTalk();
    stopIdle();
    try { Stars.done(); } catch (e) {}
    const n = sittingBuilt.length;
    $('endTitle').textContent = `That’s ${n} question${n === 1 ? '' : 's'}! 🎉`;
    $('endLine').textContent = 'Have a rest, or keep going.';
    $('realLifeTip').textContent = '🕐 Try it in real life: ' + pick(C.REAL_LIFE_PROMPTS);
    $('builtList').innerHTML = sittingBuilt.map((b, i) => `<button type="button" data-b="${i}">${esc(b.t)}<span class="st">${b.ok ? '⭐' : '✔'}</span></button>`).join('');
    show('endCard');
    owlAct('end', 'dance', 2600);
    talk(`That’s ${n} question${n === 1 ? '' : 's'}! Have a rest, or keep going.`, { who: owlHost('end') });
    ladder.newSitting();
  }

  /* =====================================================================
     11. GENTLE IDLE NUDGE, SPEAKER, TOP BAR & GROWN-UPS PANEL
     ===================================================================== */
  function stopIdle() { clearTimeout(idleTimer); }
  function armIdle() {
    clearTimeout(idleTimer);
    if (!T || T.demo || FAST || T.phase !== 'build') return;
    const g = gen;
    idleTimer = setTimeout(() => {
      if (!alive(g) || !T || T.demo || T.phase !== 'build' || anyCardOpen()) return;
      T.idle++;
      const s = $('strip');
      if (s) { s.classList.remove('ask'); void s.offsetWidth; s.classList.add('ask'); }
      talk(P.promptSpeak);
      armIdle();
    }, RULES.idleHintMs);
  }

  async function onSpeak() {
    if (!P || !T || T.phase === 'preview') return;
    stopTalk();
    stopIdle();
    const g = gen;
    if (T.phase === 'done') {
      await talk(P.phrase);
      return;
    }
    const okPrompt = await talk(P.promptSpeak);
    if (!okPrompt || !alive(g) || !T || T.phase !== 'build') return;
    if (P.cards && P.cards.length) {
      for (const c of P.cards) {
        if (T.out.has(c.id) || !alive(g)) continue;
        const el = document.querySelector(`#bank [data-id="${c.id}"]`);
        if (el) el.classList.add('lit');
        const ok = await talk(c.speak || c.text);
        if (el) el.classList.remove('lit');
        if (!ok) break;
        await wait(120);
      }
    }
    armIdle();
  }

  function updateTop() {
    if (!ladder) return;
    let line = ladder.label();
    if (P && P.challenge && ladder.state.chal) line = `⬆️ Challenge from stage ${P.stage}`;
    else if (P && P.warm) line += ' · warm-up';
    else if (P && P.review) line += ' · remember this one?';
    $('stageLine').textContent = line;
  }

  const fmt = (f, t) => (t ? `${f} of ${t} right first time` : 'not tried yet');
  let resetArmed = false;

  function renderGrownups() {
    const g = ladder.panel();
    $('gpStatus').textContent = g.where;
    $('gpRule').textContent = g.rule;
    $('gpJump').textContent = g.chal;
    $('gpUndoJump').hidden = !g.canUndo;
    $('gpStages').innerHTML = g.stages.map((x) => `<button type="button" class="btn-tool" data-stage="${x.n}"${x.current ? ' aria-current="true"' : ''}>${x.n}. ${esc(x.name)}</button>`).join('');
    $('gpVoice').textContent = 'Voice: ' + (voiceOn() ? 'on' : 'off');
    $('gpSounds').textContent = 'Sounds: ' + (soundsOn() ? 'on' : 'off');
    $('gpSkills').innerHTML = g.skills.map((k) => `<li><b>${esc(k.name)}:</b> ${fmt(k.f, k.t)}</li>`).join('');
    $('gpBuilt').innerHTML = st.built.length
      ? st.built.slice(-14).reverse().map((b) => `<li>${esc(b.t)} ${b.ok ? '⭐' : '<span class="small">(after a try)</span>'}</li>`).join('')
      : '<li>None yet.</li>';
    $('gpReset').textContent = 'Start again from stage 1';
    resetArmed = false;
  }

  function updateSoundBtn() {
    const on = voiceOn() || soundsOn();
    $('soundIco').textContent = on ? '🔔' : '🔕';
    $('soundText').textContent = on ? 'Sound on' : 'Sound off';
  }

  function measureBar() {
    const h = $('topbar').getBoundingClientRect().bottom;
    document.documentElement.style.setProperty('--bar-h', Math.max(0, Math.round(h)) + 'px');
  }

  /* =====================================================================
     12. WIRING (Clicks, Direct Clock Dial Drag, Keyboard & Grown-ups)
     ===================================================================== */
  let dialDragging = false;

  function bind() {
    $('stage').addEventListener('click', (e) => {
      const cl = e.target.closest('[data-clock]');
      if (cl) return onClockPick(cl.dataset.clock);
    });
    $('stage').addEventListener('pointerdown', (e) => {
      const dial = e.target.closest('[data-dial="1"]');
      if (!dial || !P || P.mode !== 'set' || !T || T.phase !== 'build' || T.demo) return;
      dialDragging = true;
      try { dial.setPointerCapture(e.pointerId); } catch (err) {}
      applyDialPointer(dial, e.clientX, e.clientY);
    });
    $('stage').addEventListener('pointermove', (e) => {
      if (!dialDragging) return;
      const dial = document.querySelector('#stage [data-dial="1"]');
      if (dial) applyDialPointer(dial, e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', () => { dialDragging = false; });

    $('bank').addEventListener('click', (e) => {
      const c = e.target.closest('.card');
      if (c && c.dataset.id) return onCard(c.dataset.id);
      const stepB = e.target.closest('[data-delta]');
      if (stepB) return stepClock(Number(stepB.dataset.delta));
      if (e.target.closest('#checkSetBtn')) return onCheckSet();
      if (e.target.closest('#nextBtn')) return onNext();
      if (e.target.closest('#turnBtn')) return yourTurn();
    });

    $('sayBtn').addEventListener('click', onSpeak);
    $('startBtn').addEventListener('click', () => {
      stopShowcase();
      hide('startCard');
      playSound('magic');
      started = true;
      nextPuzzle();
    });
    $('watchBtn').addEventListener('click', startDemoFromCard);
    $('keepBtn').addEventListener('click', () => {
      hide('endCard');
      stopTalk();
      sittingBuilt = [];
      nextPuzzle();
    });
    $('builtList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-b]');
      if (b) {
        stopTalk();
        const item = sittingBuilt[Number(b.dataset.b)];
        talk(item ? item.t : b.textContent);
      }
    });
    $('expertBtn').addEventListener('click', () => { hide('expertCard'); nextPuzzle(); });
    $('soundBtn').addEventListener('click', () => {
      const on = !(voiceOn() || soundsOn());
      setting('readAloud', on);
      setting('sounds', on);
      if (!on) stopTalk();
      updateSoundBtn();
    });
    $('gpBtn').addEventListener('click', () => { stopIdle(); renderGrownups(); show('gpCard'); });
    $('gpClose').addEventListener('click', () => { hide('gpCard'); armIdle(); });
    $('gpCard').addEventListener('click', (e) => { if (e.target === $('gpCard')) { hide('gpCard'); armIdle(); } });
    $('gpStages').addEventListener('click', (e) => {
      const b = e.target.closest('[data-stage]');
      if (!b) return;
      stopDemo();
      hideCards();
      hide('gpCard');
      ladder.moveTo(Number(b.dataset.stage));
      started = true;
      nextPuzzle();
    });
    const here = () => {
      renderGrownups();
      if (started && P && !T.demo) play({ stage: ladder.stage, step: ladder.step });
    };
    $('gpEasier').addEventListener('click', () => { ladder.easier(); here(); });
    $('gpUndoJump').addEventListener('click', () => { ladder.undoJump(); here(); });
    $('gpHarder').addEventListener('click', () => { ladder.harder(); here(); });
    $('gpShow').addEventListener('click', () => {
      hide('gpCard');
      stopDemo();
      hideCards();
      started = true;
      showNewKind(ladder.stage, 'again');
    });
    $('gpVoice').addEventListener('click', () => {
      setting('readAloud', !voiceOn());
      if (!voiceOn()) stopTalk();
      renderGrownups();
      updateSoundBtn();
    });
    $('gpSounds').addEventListener('click', () => {
      setting('sounds', !soundsOn());
      renderGrownups();
      updateSoundBtn();
    });
    $('gpReset').addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        $('gpReset').textContent = 'Tap again to start from stage 1';
        return;
      }
      st.recent = [];
      st.seenPreviews = [];
      ladder.restart();
      hide('gpCard');
      stopDemo();
      hideCards();
      sittingBuilt = [];
      started = true;
      nextPuzzle();
    });

    document.addEventListener('keydown', (e) => {
      if (anyCardOpen() || !T || T.demo) return;
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === 'Enter') {
        if (T.phase === 'done' && $('nextBtn')) {
          e.preventDefault();
          return onNext();
        }
        if (T.phase === 'build' && P && P.mode === 'set') {
          e.preventDefault();
          return onCheckSet();
        }
      }
      if (T.phase === 'build' && P && P.mode === 'set') {
        if (e.key === 'ArrowRight') { e.preventDefault(); return stepClock(P.stepMin); }
        if (e.key === 'ArrowLeft')  { e.preventDefault(); return stepClock(-P.stepMin); }
        if (e.key === 'ArrowUp')    { e.preventDefault(); return stepClock(60); }
        if (e.key === 'ArrowDown')  { e.preventDefault(); return stepClock(-60); }
      }
      if (T.phase === 'build' && /^[1-4]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (P.mode === 'pick-clock' && P.clocks && P.clocks[idx]) {
          e.preventDefault();
          onClockPick(P.clocks[idx].id);
        } else if (P.cards && P.cards[idx]) {
          e.preventDefault();
          onCard(P.cards[idx].id);
        }
      }
    });
    window.addEventListener('resize', measureBar);
  }

  /* =====================================================================
     13. START
     ===================================================================== */
  function init() {
    if (ART && ART.setSoundCheck) ART.setSoundCheck(soundsOn);
    makeLadder();
    updateTop();
    updateSoundBtn();
    bind();
    measureBar();
    setTimeout(measureBar, 400);
    show('startCard');
    startShowcase();
  }

  window.timeGame = {
    get state() { return ladder.state; },
    get ladder() { return ladder; },
    get own() { return st; },
    get P() { return P; },
    get T() { return T; },
    RULES, LADDER_RULES, STAGES, STAGE_LIST, SID, SNUM,
    saveState,
    makePuzzle, startPuzzle, nextPuzzle, play,
    moveToStage: (n) => ladder.moveTo(n),
    runDemo, showEnd, onClockPick, onCard, stepClock, onCheckSet,
    set fast(v) { FAST = !!v; },
    get fast() { return FAST; },
    stopDemo, hideCards
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
