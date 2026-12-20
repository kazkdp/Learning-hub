/* Time Studio – interactive 15-stage telling-the-time game (v2).
   Autism & SEND research architecture:
   - Concrete Zero-Start (Stages 1–2): One-hand hour clock FIRST so a learner who knows 1–12
     succeeds immediately before a second hand ever appears.
   - Hands-on direct-drag clock hands with soft wooden mechanical tick + live window sky
     + Ollie's Day baked Nano Banana storybook missions.
   - Dedicated Two-Lap 12h ↔ 24h bridge (Stage 14): Dual-ring 1–12 / 13–23 dial + Lap 1/Lap 2
     toggle + continuous 12-crossing + "+12 after lunch" concrete bridge fading to plain clocks.
   - Pre-baked warm British voice sprites via Kit.loadVoicePack('time/audio') + en-GB fallback.
   - Shared kit/ladder.js with stricter 2-choice mastery & fluent multi-day gating on Stages 11–15. */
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
      .replace(/\b00:00\b/g, 'zero zero hundred, midnight')
      .replace(/\b(\d{2}):00\b/g, (_, hh) => `${Number(hh)} hundred`)
      .replace(/\b(\d{1,2}):00\b/g, '$1 o’clock')
      .replace(/\bam\b/gi, 'A M')
      .replace(/\bpm\b/gi, 'P M');
  }

  /* =====================================================================
     3. WARM BRITISH VOICE (Pre-baked MP3 sprites + en-GB fallback) & TACTILE TICK
     ===================================================================== */
  let voice = null;
  function hasSpeech() {
    return typeof window !== 'undefined' && !!window.speechSynthesis;
  }
  function pickVoice() {
    if (!hasSpeech() || typeof window.speechSynthesis.getVoices !== 'function') return;
    const vs = window.speechSynthesis.getVoices() || [];
    voice = vs.find((v) => /en[-_]GB/i.test(v.lang) && /google uk english female|libby|sonia|serena|kate|martha|hazel|female/i.test(v.name)) ||
      vs.find((v) => /en[-_]GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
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
    try {
      if (FAST) return false;
      if (window.Kit && typeof Kit.isSpeaking === 'function') return Kit.isSpeaking();
      return hasSpeech() && window.speechSynthesis.speaking;
    } catch (e) { return false; }
  };
  function stopTalk() {
    talkGen++;
    try {
      if (window.Kit && typeof Kit.stopSpeaking === 'function') Kit.stopSpeaking();
      else if (hasSpeech()) window.speechSynthesis.cancel();
    } catch (e) {}
    if (talker) { talker.talking = false; talker = null; }
  }
  function talk(text, opts) {
    opts = opts || {};
    const clean = speakable(speakTimeText(text));
    const readMs = Math.max(680, clean.length * 55);
    if (!clean) return Promise.resolve(true);
    const who = opts.who || null;
    if (FAST || !voiceOn()) return wait(FAST ? 10 : Math.min(readMs, 2400)).then(() => true);
    const my = ++talkGen;
    const ready = (window.Kit && typeof Kit.readyVoicePacks === 'function') ? Kit.readyVoicePacks(350) : Promise.resolve();
    return ready.then(() => {
      if (my !== talkGen) return false;
      return new Promise((resolve) => {
        let done = false, guard = null, started = false;
        const finish = () => {
          if (done) return;
          done = true;
          clearTimeout(guard);
          if (who) who.talking = false;
          resolve(my === talkGen);
        };
        if (window.Kit && typeof Kit.playVoice === 'function') {
          const ok = Kit.playVoice(clean, {
            rate: opts.rate || 0.9,
            pitch: opts.pitch || 1,
            onstart: () => {
              started = true;
              if (who && my === talkGen) { talker = who; who.talking = true; }
              clearTimeout(guard);
              guard = setTimeout(finish, Math.max(6500, readMs * 2 + 3000));
            },
            onend: finish
          });
          if (!ok) {
            setTimeout(finish, Math.min(readMs, 2000));
          } else {
            guard = setTimeout(() => { if (!started) finish(); }, 3500);
          }
          return;
        }
        if (!hasSpeech()) return wait(Math.min(readMs, 2400)).then(finish);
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
    });
  }

  /* Calm wooden mechanical clock tick via Web Audio API */
  let tickCtx = null;
  function playTick(isLapFlip) {
    if (!soundsOn() || FAST) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!tickCtx) tickCtx = new AC();
      if (tickCtx.state === 'suspended') tickCtx.resume().catch(() => {});
      const now = tickCtx.currentTime;
      const osc = tickCtx.createOscillator();
      const gain = tickCtx.createGain();
      osc.type = isLapFlip ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(isLapFlip ? 520 : 680, now);
      osc.frequency.exponentialRampToValueAtTime(isLapFlip ? 780 : 280, now + (isLapFlip ? 0.08 : 0.032));
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isLapFlip ? 0.12 : 0.09, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isLapFlip ? 0.095 : 0.042));
      osc.connect(gain);
      gain.connect(tickCtx.destination);
      osc.start(now);
      osc.stop(now + (isLapFlip ? 0.1 : 0.048));
    } catch (e) {}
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

    if (m === 45) {
      add(h + 1, 45);
      add(h, 15);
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
      add(h, 60 - m);
      add(h, m === 5 ? 10 : m === 25 ? 20 : m + 5);
      add(h + 1, m);
      add(h, m === 5 ? 20 : 5);
      add(h - 1, m);
    } else {
      add(h + 1, m);
      add(h, 60 - m);
      add(h, m === 55 ? 50 : m === 35 ? 40 : m - 5);
      add(h - 1, m);
      add(h, 45);
    }

    let guard = 0;
    while (out.length < count && guard++ < 40) {
      add(pick(ALL_HOURS), pick(poolMins || [m]));
    }
    return shuffle(out.slice(0, Math.max(count, out.length))).slice(0, count);
  }

  /* =====================================================================
     6. PUZZLE GENERATORS (All 15 Stages)
     ===================================================================== */
  /* Stage 1: Meet the hour hand (One-hand clock pick) */
  function makeOneHandPickPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const hours = L.hours || ALL_HOURS;
    const h = flags.h != null ? flags.h : pickFreshHM(hours, [0]).h;
    const n = flags.choices || L.choices || 2;
    const help = flags.help != null ? flags.help : L.help;
    const wrongHrs = flags.wrong
      ? flags.wrong.map((w) => w.h)
      : shuffle(hours.filter((x) => x !== h)).slice(0, n - 1);

    const all = [{ h, ok: true }].concat(wrongHrs.slice(0, n - 1).map((wh) => ({ h: wh, ok: false })));
    const clocks = shuffle(all).map((cl) => ({
      id: 'cl' + (++seq),
      h: cl.h,
      m: 0,
      ok: cl.ok,
      label: `hour ${cl.h}`,
      opts: { oneHand: true, plain: help >= 1, haloHour: help === 0 ? cl.h : null }
    }));

    return {
      id: `${SG.id}-${h}`,
      recentKey: `oh-${h}`,
      mode: 'pick-clock',
      oneHand: true,
      stage, step, sid: SG.id, skill: SG.skill,
      help, h, m: 0, clocks,
      targetText: String(h),
      phrase: `The short hand points to ${h}!`,
      promptSpeak: `Tap the clock pointing to ${h}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  /* Stage 2: Turn the hour hand (One-hand direct-drag + live window sky) */
  function makeOneHandSetPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const hours = L.hours || ALL_HOURS;
    const h = flags.h != null ? flags.h : pickFreshHM(hours, [0]).h;
    const help = flags.help != null ? flags.help : L.help;
    const startH = h === 12 ? 6 : 12;

    return {
      id: `${SG.id}-${h}`,
      recentKey: `ohs-${h}`,
      mode: 'set',
      oneHand: true,
      stage, step, sid: SG.id, skill: SG.skill,
      help, h, m: 0,
      startH, startM: 0,
      stepMin: 60,
      ghost: !!(L.ghost && help === 0),
      isDigital: false,
      ring: 'none',
      targetText: String(h),
      wordText: String(h),
      phrase: `You pointed the hour hand to ${h}!`,
      promptSpeak: `Turn the short hour hand to ${h}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  /* Stages 3, 5.1, 7.1, 8.1, 11.4: Pick clock */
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

  /* Stages 4, 5, 7, 8, 9, 10: Read clock */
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

  /* Stages 6 & 12: Hands-on Clock Setting (with Ollie's Day storybook missions!) */
  function makeSetPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const mins = L.mins || [0];
    const help = flags.help != null ? flags.help : L.help;
    const stepMin = L.stepMin || 30;
    let chosen, mission = null;

    if (flags.mission) {
      mission = flags.mission;
      chosen = { h: mission.h, m: mission.m };
    } else if (flags.h != null) {
      chosen = { h: flags.h, m: flags.m != null ? flags.m : mins[0] };
      if (L.mission) {
        mission = C.SET_MISSIONS.find((x) => x.h === chosen.h && x.m === chosen.m) || null;
      }
    } else if (L.mission) {
      const mPool = C.SET_MISSIONS.filter((x) => mins.includes(x.m));
      if (mPool.length) {
        mission = fresh(mPool, (x) => `mis-${x.h}:${x.m}`);
        chosen = { h: mission.h, m: mission.m };
      } else {
        chosen = pickFreshHM(ALL_HOURS, mins);
      }
    } else {
      chosen = pickFreshHM(ALL_HOURS, mins);
    }

    const startH = chosen.h === 12 ? 6 : 12;
    const startM = 0;
    const isDigital = L.promptKind === 'digital';
    const wordText = TS.formatWords(chosen.h, chosen.m);
    const displayText = isDigital ? TS.formatDigital(chosen.h, chosen.m, { padHour: true }) : wordText;

    return {
      id: `${SG.id}-${chosen.h}-${chosen.m}`,
      recentKey: mission ? `mis-${chosen.h}:${chosen.m}` : `hm-${chosen.h}:${chosen.m}`,
      mode: 'set', stage, step, sid: SG.id, skill: SG.skill,
      help, h: chosen.h, m: chosen.m,
      startH, startM,
      stepMin,
      mission,
      ghost: !!(L.ghost && help === 0),
      isDigital,
      ring: help === 0 ? (stepMin === 5 ? 'five-all' : stepMin <= 15 ? 'quarters' : 'none') : 'none',
      targetText: displayText,
      wordText,
      phrase: `You set ${wordText}!`,
      promptSpeak: mission ? mission.short : `Set the clock to ${wordText}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  /* Stage 11: Analogue & Digital */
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

  /* Stage 13: Morning (am) & Afternoon (pm) Routines */
  function makeRoutinePuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    // Exclude midnight from basic am/pm steps (covered cleanly in Stage 14 Two-Lap!)
    const pool = C.ROUTINE_ITEMS.filter((x) => x.h24 !== 0 && (L.ask !== 'set-ampm' || x.m % 15 === 0));
    const item = flags.entry || fresh(pool);
    const help = flags.help != null ? flags.help : L.help;
    const wordText = TS.formatWords(item.h, item.m);

    if (L.ask === 'set-ampm') {
      const startH = item.h === 12 ? 6 : 12;
      const stepMin = item.m === 0 ? 60 : (item.m === 30 ? 30 : 15);
      return {
        id: `${SG.id}-setap-${item.id}`,
        recentKey: item.id,
        previewKey: SG.previewKey || null,
        mode: 'set',
        setAmpm: true,
        stage, step, sid: SG.id, skill: SG.skill,
        help, h: item.h, m: item.m,
        targetAmpm: item.ampm,
        startH, startM: 0,
        startAmpm: item.ampm === 'am' ? 'pm' : 'am',
        stepMin,
        item,
        mission: { imgKey: item.imgKey, period: item.period, who: item.who, h24: item.h24, short: item.title },
        targetText: `${wordText} (${item.ampm === 'am' ? 'morning' : 'afternoon / evening'})`,
        wordText,
        phrase: `${TS.formatDigital(item.h, item.m, { ampm: item.ampm })}! ${item.title}`,
        promptSpeak: `${item.title} Set ${wordText} and choose A M or P M.`,
        warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
      };
    }

    let cards = [];
    let promptSpeak = '';
    let phrase = '';

    if (L.ask === 'ampm') {
      const rightAp = item.ampm;
      cards = shuffle([
        { id: 'c' + (++seq), text: 'am · morning', speak: 'A M, morning', ok: rightAp === 'am', icon: help === 0 ? '🌅' : '' },
        { id: 'c' + (++seq), text: 'pm · afternoon / evening', speak: 'P M, afternoon or evening', ok: rightAp === 'pm', icon: help === 0 ? '🌙' : '' }
      ]);
      promptSpeak = `${item.title} Is that A M or P M?`;
      phrase = `${TS.formatDigital(item.h, item.m, { ampm: item.ampm })}! ${item.title}`;
    } else {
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
    }

    return {
      id: `${SG.id}-${L.ask}-${item.id}`,
      recentKey: item.id,
      previewKey: SG.previewKey || null,
      mode: 'routine', stage, step, sid: SG.id, skill: SG.skill,
      help, ask: L.ask, item, cards,
      clockOpts: { plain: help >= 1 },
      phrase, promptSpeak,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  /* Stage 14: Two Laps — Dedicated 12-hour ↔ 24-hour Bridge */
  function makeTwoLapPuzzle(stage, step, L, flags) {
    const SG = STAGES[stage];
    const help = flags.help != null ? flags.help : L.help;

    // Step 1: Hands-on Two-Lap Dial! Set the 24-hour time by switching Lap 1 / Lap 2 & dragging hands
    if (L.ask === 'set-lap2') {
      const pool = C.ROUTINE_ITEMS.filter((x) => x.h24 >= 13 && (x.m === 0 || x.m === 30));
      const item = flags.entry || fresh(pool, (x) => 'tl1-' + x.id);
      const stepMin = item.m === 0 ? 60 : 30;
      const startH = item.h === 12 ? 9 : 12;
      const target24 = TS.format24(item.h24, item.m);
      return {
        id: `${SG.id}-set-${item.id}`,
        recentKey: 'tl1-' + item.id,
        previewKey: SG.previewKey || null,
        mode: 'two-lap-set',
        stage, step, sid: SG.id, skill: SG.skill,
        help,
        h: item.h, m: item.m, h24: item.h24,
        targetLap: TS.hour24ToLap12(item.h24).lap,
        startH, startM: 0, startLap: 1,
        stepMin,
        item,
        ring24: true,
        formula: !!L.formula,
        target24,
        phrase: `${target24} is ${TS.formatDigital(item.h, item.m, { ampm: item.ampm })}!`,
        promptSpeak: `Set the two-lap clock to ${target24}. Switch to Lap 2 for afternoon or evening.`,
        warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
      };
    }

    // Steps 2–4: Guided 24h, Mixed +12 Bridge (with midday & midnight), and Plain 24h Mastery
    const pool = L.ask === 'to-24-guided'
      ? C.ROUTINE_ITEMS.filter((x) => x.h24 >= 13)
      : C.ROUTINE_ITEMS;
    const item = flags.entry || fresh(pool, (x) => `tl-${L.ask}-${x.id}`);
    const n = flags.choices || L.choices || 3;
    const right24 = TS.format24(item.h24, item.m);
    const right12 = TS.formatDigital(item.h, item.m, { ampm: item.ampm });
    const lapInfo = TS.hour24ToLap12(item.h24);

    // Step 4 alternates between "24h digital -> pick 12h am/pm" and "scene + clock -> pick 24h"
    const dir = (L.ask === 'h24-plain' && Math.random() < 0.45 && !flags.forceTo24) ? 'to-12' : 'to-24';

    let cards = [];
    let promptSpeak = '';
    let phrase = '';

    if (dir === 'to-12') {
      const oppAp = item.ampm === 'am' ? 'pm' : 'am';
      const alt1 = TS.normHour12(item.h + 2);
      const alt2 = TS.normHour12(item.h + (item.h === 12 ? 1 : -1));
      const cands = [
        { text: right12, ok: true },
        { text: TS.formatDigital(item.h, item.m, { ampm: oppAp }), ok: false },
        { text: TS.formatDigital(alt1, item.m, { ampm: item.ampm }), ok: false },
        { text: TS.formatDigital(alt2, item.m, { ampm: item.ampm }), ok: false }
      ];
      cards = shuffle(cands.slice(0, n)).map((c) => ({ id: 'c' + (++seq), text: c.text, ok: c.ok }));
      promptSpeak = `What is ${right24} on a 12-hour clock?`;
      phrase = `${right24} is ${right12}!`;
    } else {
      const seen = new Set([right24]);
      const wrongs = [];
      const addW = (h24Cand) => {
        const s = TS.format24(h24Cand, item.m);
        if (!seen.has(s)) { seen.add(s); wrongs.push(s); }
      };
      // Classic 12h vs 24h distractors: forgetting +12, adding +10 instead of +12, midnight vs midday
      if (item.h24 === 0) {
        addW(12); addW(22); addW(20);
      } else if (item.h24 === 12) {
        addW(0); addW(22); addW(14);
      } else if (item.h24 >= 13) {
        addW(item.h);                 // forgot +12!
        addW(item.h + 10);            // classic +10 slip!
        addW(item.h24 >= 22 ? item.h24 - 2 : item.h24 + 2);
        addW(item.h24 - 1);
      } else {
        addW(item.h24 + 12);          // added +12 to morning!
        addW(item.h24 + 2);
        addW(item.h24 === 1 ? 11 : item.h24 - 1);
      }
      const all = [{ text: right24, ok: true }].concat(wrongs.slice(0, n - 1).map((t) => ({ text: t, ok: false })));
      cards = shuffle(all).map((c) => ({ id: 'c' + (++seq), text: c.text, ok: c.ok, is24h: true }));
      promptSpeak = `${item.title} Pick the 24-hour time.`;
      phrase = `${right24} is ${right12}!`;
    }

    return {
      id: `${SG.id}-${L.ask}-${item.id}`,
      recentKey: `tl-${L.ask}-${item.id}`,
      previewKey: SG.previewKey || null,
      mode: 'two-lap-read',
      dir,
      stage, step, sid: SG.id, skill: SG.skill,
      help, ask: L.ask,
      item,
      lap: lapInfo.lap,
      ring24: !!L.ring24,
      formula: !!L.formula,
      right24, right12,
      cards,
      phrase, promptSpeak,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  /* Stage 15: Elapsed Time & Finish Time */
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
    if (SG.mode === 'one-hand-pick') return makeOneHandPickPuzzle(stage, step, L, flags);
    if (SG.mode === 'one-hand-set') return makeOneHandSetPuzzle(stage, step, L, flags);
    if (SG.mode === 'pick-clock') return makePickClockPuzzle(stage, step, L, flags);
    if (SG.mode === 'read') return makeReadPuzzle(stage, step, L, flags);
    if (SG.mode === 'set') return makeSetPuzzle(stage, step, L, flags);
    if (SG.mode === 'digital') return makeDigitalPuzzle(stage, step, L, flags);
    if (SG.mode === 'routine') return makeRoutinePuzzle(stage, step, L, flags);
    if (SG.mode === 'two-lap') return makeTwoLapPuzzle(stage, step, L, flags);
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

  function isSetMode() {
    return !!(P && (P.mode === 'set' || P.mode === 'two-lap-set'));
  }

  function currentHour24ForWindow() {
    if (!P || !T) return 9;
    if (P.mode === 'two-lap-set') return TS.lap12To24(T.curH, T.curLap);
    if (P.setAmpm) {
      const h = TS.normHour12(T.curH);
      return T.curAmpm === 'pm' ? (h === 12 ? 12 : h + 12) : (h === 12 ? 0 : h);
    }
    if (P.oneHand) {
      // Map hours 1–12 across a gentle daytime window progression (7am..6pm feel)
      const h = TS.normHour12(T.curH);
      return h >= 7 && h <= 12 ? h : h + 12;
    }
    const h = TS.normHour12(T.curH);
    return h >= 7 && h <= 11 ? h : (h === 12 ? 12 : h + 12);
  }

  function renderStage(celebrate) {
    stopStageMini();
    const box = $('stage');
    const draggingCls = dialDragging ? ' is-dragging' : '';

    if (T.phase === 'preview' && P.previewKey && C.PREVIEWS[P.previewKey]) {
      const pr = C.PREVIEWS[P.previewKey];
      const leftSky = pr.left.period ? `<div class="prev-sky">${TS.windowSkySvg(pr.left.h24 != null ? pr.left.h24 : 9, 0, { period: pr.left.period })}</div>` : '';
      const rightSky = pr.right.period ? `<div class="prev-sky">${TS.windowSkySvg(pr.right.h24 != null ? pr.right.h24 : 15, 0, { period: pr.right.period })}</div>` : '';
      box.className = 'stage-inner mode-pick cols-2';
      box.innerHTML = `
        <div class="clock-card" data-prev="left">${leftSky}${TS.clockSvg({ h: pr.left.h, m: pr.left.m }, pr.left.opts)}</div>
        <div class="clock-card" data-prev="right">${rightSky}${TS.clockSvg({ h: pr.right.h, m: pr.right.m }, pr.right.opts)}</div>`;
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

    /* Hands-on Clock Setting: Stage 2 (1-hand), Stage 6 (Ollie's Day), Stage 12 (5-min), Stage 13.3 (Set + am/pm) */
    if (P.mode === 'set') {
      box.className = 'stage-inner mode-set' + draggingCls;
      const setOpts = {
        oneHand: !!P.oneHand,
        plain: P.help >= 1,
        interactive: !celebrate,
        celebrate,
        ring: P.ring || 'none',
        haloHour: (P.oneHand && P.help === 0) ? T.curH : null,
        ghost: P.ghost && !celebrate ? { h: P.h, m: P.m, oneHand: !!P.oneHand } : null,
        sector: (!P.oneHand && P.help === 0 && T.curM === 30) ? 'half'
          : (!P.oneHand && P.help === 0 && T.curM === 15) ? 'qpast'
          : (!P.oneHand && P.help === 0 && T.curM === 45) ? 'qto' : 'none'
      };
      const curH24 = currentHour24ForWindow();
      let leftCardHtml = '';
      if (P.mission) {
        leftCardHtml = TS.sceneCardHtml(P.mission.imgKey, {
          period: P.mission.period,
          h24: P.mission.h24,
          caption: P.mission.short,
          celebrate,
          buddyId: 'routineBuddy'
        });
      } else {
        const readout = P.oneHand ? `Hour hand at ${T.curH}` : TS.formatWords(T.curH, T.curM);
        leftCardHtml = `
          <div class="side-panel">
            <div class="window-card">
              ${TS.windowSkySvg(curH24, T.curM, { subLabel: P.oneHand ? `Hour ${T.curH}` : '' })}
              <div class="window-readout">${esc(readout)}</div>
              <div class="window-sub">Drag the hand or tap the arrows</div>
            </div>
          </div>`;
      }
      box.innerHTML = `
        ${leftCardHtml}
        <div class="clock-showcase interactive${celebrate ? ' won transform-pop' : ''}">
          ${TS.clockSvg({ h: T.curH, m: T.curM, aria: P.oneHand ? `One-hand clock pointing to ${T.curH}` : `Interactive clock set to ${TS.formatWords(T.curH, T.curM)}` }, setOpts)}
        </div>`;
      if (P.mission && $('routineBuddy')) {
        mountCastBuddy($('routineBuddy'), P.mission.who, celebrate ? 'happy' : 'wave');
      }
      return;
    }

    /* Stage 13 (Steps 1–2): Storybook Routine Scene + Clock */
    if (P.mode === 'routine') {
      box.className = 'stage-inner mode-routine';
      const it = P.item;
      box.innerHTML = `
        ${TS.sceneCardHtml(it.imgKey, {
          period: it.period,
          h24: it.h24,
          m: it.m,
          short: it.short,
          caption: it.title,
          celebrate,
          buddyId: 'routineBuddy'
        })}
        <div class="clock-showcase routine-clock${celebrate ? ' won transform-pop' : ''}">
          ${TS.clockSvg({ h: it.h, m: it.m }, Object.assign({}, P.clockOpts, { celebrate }))}
        </div>`;
      if ($('routineBuddy')) mountCastBuddy($('routineBuddy'), it.who, celebrate ? 'happy' : it.act);
      return;
    }

    /* Stage 14 Step 1: Hands-on Two-Lap 24-Hour Dial! */
    if (P.mode === 'two-lap-set') {
      box.className = 'stage-inner mode-twolap' + draggingCls;
      const curH24 = TS.lap12To24(T.curH, T.curLap);
      const cur24Str = TS.format24(curH24, T.curM);
      const isLap2 = T.curLap === 2;
      const bridgeHtml = isLap2
        ? (T.curH === 12
          ? `<div class="formula-bridge"><span>12 midnight</span><span class="formula-plus">=</span><span>${esc(cur24Str)}</span></div>`
          : `<div class="formula-bridge"><span>${T.curH} pm</span><span class="formula-plus">+ 12 =</span><span>${esc(cur24Str)}</span></div>`)
        : `<div class="formula-bridge is-am"><span>Lap 1 · ${T.curH === 12 ? '12 midday' : T.curH + ' am'}</span><span>=</span><span>${esc(cur24Str)}</span></div>`;

      box.innerHTML = `
        <div class="lap-panel">
          ${TS.windowSkySvg(curH24, T.curM, { subLabel: isLap2 ? 'Lap 2 · +12' : 'Lap 1 · morning' })}
          <div class="lap-switch" role="group" aria-label="Choose Lap 1 or Lap 2">
            <button type="button" class="lap-btn lap-1${!isLap2 ? ' is-on' : ''}" data-lap="1" aria-pressed="${!isLap2}">☀️ Lap 1<br>01–12</button>
            <button type="button" class="lap-btn lap-2${isLap2 ? ' is-on' : ''}" data-lap="2" aria-pressed="${isLap2}">🌙 Lap 2<br>13–23 (+12)</button>
          </div>
          ${bridgeHtml}
          <div class="ts-pb-cap">${esc(P.item.title)}</div>
        </div>
        <div class="clock-showcase interactive is-lap2-card${celebrate ? ' won transform-pop' : ''}">
          ${TS.clockSvg({ h: T.curH, m: T.curM, aria: `Two-lap clock set to ${cur24Str}` }, {
            ring: 'lap2',
            lap: T.curLap,
            interactive: !celebrate,
            celebrate
          })}
        </div>`;
      return;
    }

    /* Stage 14 Steps 2–4: Two-Lap Reading & 12h ↔ 24h Conversion */
    if (P.mode === 'two-lap-read') {
      box.className = 'stage-inner mode-twolap';
      const it = P.item;
      if (P.dir === 'to-12') {
        // Plain 24h digital badge + storybook scene -> choose 12h am/pm!
        box.innerHTML = `
          ${TS.sceneCardHtml(it.imgKey, {
            period: it.period,
            h24: it.h24,
            m: it.m,
            short: it.short,
            caption: it.title,
            celebrate,
            buddyId: 'routineBuddy'
          })}
          <div class="side-panel">
            <div class="window-card">
              <div class="window-sub">24-hour digital clock</div>
              <span class="dig-badge is-24h plain">${TS.digitalHtml(it.h24, it.m, { use24: true, plain: true })}</span>
              <div class="window-sub">${celebrate ? esc(P.right12) : 'Which 12-hour time matches?'}</div>
            </div>
          </div>`;
        if ($('routineBuddy')) mountCastBuddy($('routineBuddy'), it.who, celebrate ? 'happy' : it.act);
        return;
      }

      // Scene + (Dual-Ring or Plain) Clock + optional fading "+12" bridge
      const bridgeCue = P.formula
        ? (it.h24 === 0
          ? `<div class="formula-bridge"><span>Midnight (12 am)</span><span class="formula-plus">→</span><span>${celebrate ? '00:00' : '??:00'}</span></div>`
          : it.h24 >= 13
          ? `<div class="formula-bridge"><span>${it.h} pm</span><span class="formula-plus">+ 12 =</span><span>${celebrate ? esc(P.right24) : '?'}</span></div>`
          : `<div class="formula-bridge is-am"><span>Lap 1 (${it.h24 === 12 ? '12 midday' : it.h + ' am'})</span><span>→</span><span>${celebrate ? esc(P.right24) : 'keep the hour'}</span></div>`)
        : '';

      const clkOpts = P.ring24
        ? { ring: 'lap2', lap: P.lap, celebrate }
        : { plain: P.help >= 1, celebrate };

      box.innerHTML = `
        <div class="lap-panel">
          ${TS.sceneCardHtml(it.imgKey, {
            period: it.period,
            h24: it.h24,
            m: it.m,
            short: it.short,
            caption: it.title,
            celebrate,
            buddyId: 'routineBuddy'
          })}
          ${bridgeCue}
        </div>
        <div class="clock-showcase${P.ring24 ? ' is-lap2-card' : ' routine-clock'}${celebrate ? ' won transform-pop' : ''}">
          ${TS.clockSvg({ h: it.h, m: it.m }, clkOpts)}
        </div>`;
      if ($('routineBuddy')) mountCastBuddy($('routineBuddy'), it.who, celebrate ? 'happy' : it.act);
      return;
    }

    /* Stage 15: Elapsed Time */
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
      if (P.oneHand) {
        strip.innerHTML = `<span>${done ? 'The short hand points to' : 'Tap the clock pointing to'}</span>
          <span class="time-target is-hr${P.help >= 1 ? ' plain' : ''}">${esc(P.targetText)}</span>`;
      } else if (P.digitalPrompt) {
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
      if (P.oneHand) {
        strip.innerHTML = `<span>${done ? 'Well done!' : 'Turn the short hour hand to'}</span>
          <span class="time-target is-hr${P.help >= 1 ? ' plain' : ''}">${esc(P.targetText)}</span>`;
      } else if (P.setAmpm) {
        strip.innerHTML = done
          ? `<span class="time-target">${esc(P.phrase)}</span>`
          : `<span>Set</span><span class="time-target">${esc(P.wordText)}</span><span>and pick <b>am</b> or <b>pm</b>.</span>`;
      } else if (P.isDigital) {
        strip.innerHTML = `<span>${done ? 'Set!' : 'Set the clock to'}</span>
          <span class="dig-badge${P.help >= 1 ? ' plain' : ''}">${TS.digitalHtml(P.h, P.m, { padHour: true, plain: P.help >= 1 })}</span>`;
      } else {
        strip.innerHTML = `<span>${done ? 'Well done!' : 'Set the clock to'}</span>
          <span class="time-target${P.help >= 1 ? ' plain' : ''}">${esc(P.targetText)}</span>`;
      }
      return;
    }

    if (P.mode === 'two-lap-set') {
      strip.className = 'strip';
      strip.innerHTML = done
        ? `<span class="time-target is-24h">${esc(P.phrase)}</span>`
        : `<span>Set the two-lap clock to</span>
           <span class="dig-badge is-24h">${TS.digitalHtml(P.h24, P.m, { use24: true })}</span>`;
      return;
    }

    if (P.mode === 'two-lap-read') {
      strip.className = 'strip';
      if (done) {
        strip.innerHTML = `<span class="time-target is-24h">${esc(P.phrase)}</span>`;
      } else if (P.dir === 'to-12') {
        strip.innerHTML = `<span>What is</span>
          <span class="dig-badge is-24h plain">${TS.digitalHtml(P.item.h24, P.item.m, { use24: true, plain: true })}</span>
          <span>on a 12-hour clock?</span>`;
      } else {
        strip.innerHTML = `<span>Pick the <b>24-hour</b> digital time.</span>`;
      }
      return;
    }

    if (P.mode === 'routine') {
      strip.className = 'strip';
      if (done) {
        strip.innerHTML = `<span class="time-target">${esc(P.phrase)}</span>`;
      } else if (P.ask === 'ampm') {
        strip.innerHTML = `<span>Is this <b>am</b> or <b>pm</b>?</span>`;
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
    if (isSetMode()) {
      const plain = P.help >= 1 && P.mode !== 'two-lap-set';
      const minStep = P.stepMin;
      const minGroup = (!P.oneHand && minStep < 60)
        ? `<div class="ctrl-group${plain ? '' : ' is-min'}">
            <span class="ctrl-tag">Minutes</span>
            <button type="button" class="step-btn${plain ? '' : ' is-min'}" data-delta="${-minStep}">−${minStep}m</button>
            <button type="button" class="step-btn${plain ? '' : ' is-min'}" data-delta="${minStep}">+${minStep}m</button>
          </div>`
        : '';
      const apGroup = P.setAmpm
        ? `<div class="ctrl-group is-ap">
            <button type="button" class="step-btn${T.curAmpm === 'am' ? ' is-ap-on' : ''}" data-ampm="am" aria-pressed="${T.curAmpm === 'am'}">🌅 am</button>
            <button type="button" class="step-btn${T.curAmpm === 'pm' ? ' is-ap-on' : ''}" data-ampm="pm" aria-pressed="${T.curAmpm === 'pm'}">🌙 pm</button>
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
          ${apGroup}
          <button type="button" class="btn-primary check-btn" id="checkSetBtn">Check ✔</button>
        </div>`;
      setBankEmpty(false);
      return;
    }

    const plain = P.help >= 2;
    bank.innerHTML = P.cards.map((c) => {
      const cls = [
        'card',
        plain ? 'r-plain' : (c.is24h ? 'r-24h' : 'r-time'),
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
     8. GAMEPLAY LOOP + ERRORLESS PREVIEW + DIRECT-DRAG & TWO-LAP HANDLERS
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
      curLap: p.startLap != null ? p.startLap : 1,
      curAmpm: p.startAmpm || 'am',
      phase: needsPreview ? 'preview' : 'build',
      demo: !!p.demo,
      lock: 0,
      idle: 0,
      idlePrompted: false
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
    if (!p.demo && guard) guard.startItem();
    updateTop();
    return g;
  }

  const guard = window.Guard && !FAST ? window.Guard.create({
    onCalmReset: (info) => {
      tip(info.message);
      if (window.Guard.showCalmBanner) Guard.showCalmBanner(info.message);
    }
  }) : null;

  function diagMeta(extra) {
    const sid = P ? SID(P.stage) : '';
    const out = Object.assign({
      stageId: sid,
      step: P ? (P.step || 0) : 0,
      mode: P ? (P.mode || '') : '',
      prompt: P ? (P.phrase || P.wordText || '') : ''
    }, extra || {});
    if (window.Curriculum && sid) {
      const gDef = Curriculum.game('maths/time-studio.html');
      const sDef = gDef && gDef.stages && gDef.stages.find((x) => x.id === sid);
      if (sDef) {
        out.band = sDef.band;
        if (!out.branch && sDef.branch) out.branch = sDef.branch;
      }
    }
    return out;
  }

  function recordMiss(slot, errorType) {
    T.mistakes++;
    const bias = guard && !T.demo ? guard.recordMiss(slot || 'choice') : null;
    if (T.mistakes === 1 && !T.demo && !P.missed) {
      P.missed = true;
      try {
        Stars.miss(P.skill, diagMeta({
          errorType: bias && bias.positionBias ? 'position-habit' : (errorType || (P && P.sid) || 'wrong-time')
        }));
      } catch (e) {}
    }
    T.lock = Date.now() + (FAST ? 0 : RULES.tapLockMs);
    playSound('soft');
  }

  /* ---- Pick Clock ---- */
  function onClockPick(id, fromDemo) {
    if (!P || P.mode !== 'pick-clock' || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    if (!fromDemo && guard) {
      const chk = guard.checkTap('clock:' + id);
      if (!chk.ok) return;
    }
    const cl = P.clocks.find((x) => x.id === id);
    if (!cl || T.out.has(id)) return;
    stopIdle();
    const g = gen;
    if (cl.ok) {
      playSound('place', 1);
      return complete(fromDemo);
    }
    recordMiss('clock:' + id, P.oneHand ? 'hour-hand' : 'clock-pick');
    T.out.add(id);
    const el = document.querySelector(`#stage [data-clock="${id}"]`);
    if (el) {
      el.classList.add('out');
      el.classList.remove('wiggle');
      void el.offsetWidth;
      el.classList.add('wiggle');
    }
    const say = P.oneHand ? `That short hand points to ${cl.h}.` : `That clock shows ${cl.label}.`;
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

  /* ---- Multiple-Choice Time Cards ---- */
  function onCard(id, fromDemo) {
    if (!P || !P.cards || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    if (!fromDemo && guard) {
      const chk = guard.checkTap('card:' + id);
      if (!chk.ok) return;
    }
    const c = P.cards.find((x) => x.id === id);
    if (!c || T.out.has(id)) return;
    stopIdle();
    const g = gen;
    if (c.ok) {
      playSound('place', 1);
      return complete(fromDemo);
    }
    recordMiss('card:' + id, P.sid === 'quarter-to' ? 'quarter-to-hour' : (P.mode === 'two-lap-read' ? '24h-convert' : P.sid));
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
    else if (P.mode === 'routine') say = 'Look at the picture: morning is am, afternoon and evening are pm.';
    else if (P.mode === 'two-lap-read') {
      if (P.dir === 'to-12') {
        say = P.item.h24 >= 13 ? 'Past 12, take away 12 to find the pm hour!' : 'Under 12 is morning — am.';
      } else if (P.item.h24 === 0) {
        say = 'Midnight is 00:00 — a brand-new day begins!';
      } else if (P.item.h24 >= 13) {
        say = 'On Lap 2 after lunch, add 12 to the hour!';
      } else {
        say = 'Morning and midday stay 1 to 12 on Lap 1.';
      }
    } else if (P.mode === 'elapsed') {
      say = P.ask === 'after' ? 'Count on from the start clock.' : 'Count how many minutes passed between the two clocks.';
    }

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

  /* ---- Hands-on Clock Setting & Two-Lap Controls ---- */
  function setLap(lap, fromDemo) {
    if (!P || P.mode !== 'two-lap-set' || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    const nextLap = lap === 2 ? 2 : 1;
    if (nextLap !== T.curLap) {
      T.curLap = nextLap;
      playTick(true);
      renderStage(false);
    }
    if (!fromDemo) armIdle();
  }

  function setAmpmChoice(ap, fromDemo) {
    if (!P || !P.setAmpm || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    const val = ap === 'pm' ? 'pm' : 'am';
    if (val !== T.curAmpm) {
      T.curAmpm = val;
      playTick(true);
      renderBank();
    }
    if (!fromDemo) armIdle();
  }

  function stepClock(deltaMins, fromDemo) {
    if (!isSetMode() || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    stopIdle();
    if (P.mode === 'two-lap-set') {
      const cur24 = TS.lap12To24(T.curH, T.curLap);
      const total24 = (cur24 * 60 + T.curM + deltaMins + 1440 * 4) % 1440;
      const nh24 = Math.floor(total24 / 60);
      const nm = total24 % 60;
      const info = TS.hour24ToLap12(nh24);
      const lapFlipped = info.lap !== T.curLap;
      T.curH = info.h;
      T.curM = nm;
      T.curLap = info.lap;
      playTick(lapFlipped);
      renderStage(false);
      if (!fromDemo) armIdle();
      return;
    }

    const total = ((T.curH % 12) * 60 + T.curM + deltaMins + 720 * 4) % 720;
    T.curH = TS.normHour12(Math.floor(total / 60));
    T.curM = P.oneHand ? 0 : total % 60;
    playTick(false);
    renderStage(false);
    if (!fromDemo) armIdle();
  }

  function applyDialPointer(svgEl, clientX, clientY) {
    if (!isSetMode() || !T || T.phase !== 'build' || T.demo) return;
    const rect = svgEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const radius = Math.min(rect.width, rect.height) / 2;
    if (dist < radius * 0.1) return;
    let deg = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (deg < 0) deg += 360;

    const hourZone = P.oneHand || P.stepMin >= 60 || dist < radius * 0.56;
    if (hourZone) {
      const prevH = T.curH;
      const hr = TS.normHour12(Math.round(deg / 30));
      if (hr !== prevH) {
        let flipped = false;
        // Continuous 12-crossing flips Lap 1 <-> Lap 2 naturally in Two-Lap mode!
        if (P.mode === 'two-lap-set') {
          if (prevH === 12 && hr === 1) { T.curLap = T.curLap === 1 ? 2 : 1; flipped = true; }
          else if (prevH === 1 && hr === 12) { T.curLap = T.curLap === 1 ? 2 : 1; flipped = true; }
        }
        T.curH = hr;
        playTick(flipped);
        renderStage(false);
      }
    } else {
      const rawMin = Math.round(deg / 6) % 60;
      const snapped = (Math.round(rawMin / P.stepMin) * P.stepMin) % 60;
      if (snapped !== T.curM) {
        T.curM = snapped;
        playTick(false);
        renderStage(false);
      }
    }
    armIdle();
  }

  function onCheckSet(fromDemo) {
    if (!isSetMode() || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    stopIdle();
    const g = gen;

    let isCorrect = false;
    if (P.mode === 'two-lap-set') {
      const cur24 = TS.lap12To24(T.curH, T.curLap);
      isCorrect = cur24 === P.h24 && TS.normMin(T.curM) === TS.normMin(P.m);
    } else if (P.setAmpm) {
      isCorrect = TS.normHour12(T.curH) === TS.normHour12(P.h) &&
        TS.normMin(T.curM) === TS.normMin(P.m) &&
        T.curAmpm === P.targetAmpm;
    } else {
      isCorrect = TS.normHour12(T.curH) === TS.normHour12(P.h) &&
        (P.oneHand || TS.normMin(T.curM) === TS.normMin(P.m));
    }

    if (isCorrect) {
      playSound('place', 1);
      return complete(fromDemo);
    }

    const setErr = P.mode === 'two-lap-set' && T.curLap !== P.targetLap ? '24h-lap'
      : (P.setAmpm && T.curAmpm !== P.targetAmpm ? 'ampm-mismatch'
      : (T.curM !== P.m && T.curH === P.h ? 'minute-hand' : 'hour-hand'));
    recordMiss('set-clock', setErr);
    const wrap = document.querySelector('#stage .clock-showcase');
    if (wrap) {
      wrap.classList.remove('wiggle');
      void wrap.offsetWidth;
      wrap.classList.add('wiggle');
    }

    let say;
    if (P.oneHand) {
      say = `The short hand points to ${T.curH}. Turn it to ${P.h}.`;
    } else if (P.mode === 'two-lap-set') {
      if (T.curLap !== P.targetLap) {
        say = P.targetLap === 2
          ? `Switch to Lap 2 (+12) for ${P.target24}!`
          : `Switch to Lap 1 for morning time ${P.target24}!`;
      } else if (T.curM !== P.m) {
        say = P.m === 30 ? 'Move the long minute hand down to 6 for half past.' : 'Move the long minute hand up to 12.';
      } else {
        say = `Look at the outer ring to find ${TS.pad2(P.h24)} — move the short hand to ${P.h}.`;
      }
    } else if (P.setAmpm && T.curH === P.h && T.curM === P.m && T.curAmpm !== P.targetAmpm) {
      say = `Great clock! Now check the picture — is it am or pm?`;
    } else if (T.curM !== P.m && T.curH === P.h) {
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
          if (P.mode === 'two-lap-set') T.curLap = P.targetLap;
          if (P.setAmpm) T.curAmpm = P.targetAmpm;
          renderStage(false);
          if (P.setAmpm) renderBank();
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
      const gRes = guard ? guard.finishItem(clean) : { ms: null, impulsive: false };
      const meta = diagMeta({
        ms: gRes.ms,
        impulsive: !!gRes.impulsive,
        support: clean ? (T.idlePrompted ? 'prompted' : 'none') : undefined
      });
      if (clean) {
        try { Stars.win(P.skill, meta); } catch (e) {}
      } else {
        playSound('yay');
      }
      recordResult(clean, meta);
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

  function recordResult(clean, meta) {
    const text = P.phrase;
    st.built.push({ t: text, ok: clean ? 1 : 0, s: SID(P.stage), d: today() });
    if (st.built.length > RULES.builtKeep) st.built.shift();
    sittingBuilt.push({ t: text, ok: clean });
    const out = ladder.result(plan || { stage: P.stage, step: P.step }, clean, meta);
    jumpNote = out.note;
    jumpSay = out.say;
  }

  /* =====================================================================
     9. OLLIE HOST, START SHOWCASE & LADDER FLOW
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
      left:  { word: 'Hour hand at 3', h: 3, m: 0,  opts: { oneHand: true, haloHour: 3 } },
      right: { word: '3 o’clock',      h: 3, m: 0,  opts: { haloHour: 3 } }
    },
    {
      left:  { word: '3 o’clock',      h: 3, m: 0,  opts: { haloHour: 3 } },
      right: { word: 'half past 3',    h: 3, m: 30, opts: { sector: 'half', haloHour: 3 } }
    },
    {
      left:  { word: 'Lap 1 · 03:00',  h: 3, m: 0,  opts: { ring: 'lap2', lap: 1 } },
      right: { word: 'Lap 2 · 15:00',  h: 3, m: 0,  opts: { ring: 'lap2', lap: 2 } }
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
     10. OVERLAY CARDS & ALL 15 WATCH-ME DEMOS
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
    'one-hand-tap': (n) => makePuzzle(n, 0, { h: 3, wrong: [{ h: 6 }], demo: true }),
    'one-hand-set': (n) => makePuzzle(n, 0, { h: 2, demo: true }),
    'oclock-pick':  (n) => makePuzzle(n, 0, { h: 3, m: 0, wrong: [{ h: 8, m: 0 }], demo: true }),
    'oclock-read':  (n) => makePuzzle(n, 0, { h: 5, m: 0, wrong: [{ h: 9, m: 0 }], demo: true }),
    'half-past':    (n) => makePuzzle(n, 0, { h: 4, m: 30, wrong: [{ h: 4, m: 0 }], demo: true }),
    'set-basic':    (n) => makePuzzle(n, 0, { mission: C.SET_MISSIONS[4], demo: true }), // 2 o'clock painting
    'quarter-past': (n) => makePuzzle(n, 0, { h: 6, m: 15, wrong: [{ h: 6, m: 30 }], demo: true }),
    'quarter-to':   (n) => makePuzzle(n, 0, { h: 4, m: 45, wrong: [{ h: 5, m: 15 }], demo: true }),
    'five-past':    (n) => makePuzzle(n, 0, { h: 2, m: 10, wrong: [{ h: 2, m: 20 }, { h: 3, m: 10 }], demo: true }),
    'five-to':      (n) => makePuzzle(n, 0, { h: 7, m: 50, wrong: [{ h: 8, m: 50 }, { h: 7, m: 10 }], demo: true }),
    'digital':      (n) => makePuzzle(n, 0, { h: 3, m: 30, wrong: [{ h: 3, m: 0 }, { h: 6, m: 30 }], demo: true }),
    'set-five':     (n) => makePuzzle(n, 0, { h: 1, m: 15, demo: true }),
    'day-routine':  (n) => makePuzzle(n, 0, { entry: C.ROUTINE_ITEMS[1], demo: true }),
    'two-lap-24h':  (n) => makePuzzle(n, 0, { entry: C.ROUTINE_ITEMS[9], demo: true }), // 2 pm = 14:00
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
      const say = id === 'one-hand-tap' ? 'The short hour hand points right to 3!'
        : id === 'oclock-pick' ? 'Short hand at 3, long hand at 12 — 3 o’clock!'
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
    } else if (p.mode === 'two-lap-set') {
      await coach('14:00 is after lunch — tap Lap 2 to see the outer numbers!', dg);
      await fingerTo(document.querySelector('#stage [data-lap="2"]'), dg);
      if (dg !== demoGen) return;
      setLap(2, true);
      await wait(320);
      await coach('Now move the hour hand to 14 on the outer ring — that is 2 plus 12!', dg);
      const plusHr = document.querySelector('#bank [data-delta="60"]');
      let guard = 0;
      while (T.curH !== p.h && dg === demoGen && guard++ < 12) {
        await fingerTo(plusHr, dg);
        if (dg !== demoGen) return;
        stepClock(60, true);
        await wait(240);
      }
      await fingerTo($('checkSetBtn'), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      onCheckSet(true);
      await wait(1100);
    } else if (p.mode === 'set') {
      await coach(p.oneHand ? `Let’s turn the short hour hand to ${p.h}!` : `Let’s move the hands to ${p.wordText}!`, dg);
      const plusHr = document.querySelector('#bank [data-delta="60"]');
      let guard = 0;
      while (T.curH !== p.h && dg === demoGen && guard++ < 12) {
        await fingerTo(plusHr, dg);
        if (dg !== demoGen) return;
        stepClock(60, true);
        await wait(240);
      }
      if (!p.oneHand && p.m > 0 && p.stepMin < 60) {
        const plusMin = document.querySelector(`#bank [data-delta="${p.stepMin}"]`);
        let mGuard = 0;
        while (T.curM !== p.m && dg === demoGen && mGuard++ < 12) {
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
    const sitTarget = ladder && ladder.RULES && ladder.RULES.sitting ? ladder.RULES.sitting : 10;
    try { Stars.done({ kind: 'sitting', fullSitting: true, targetSitting: sitTarget }); } catch (e) {}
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
      T.idlePrompted = true;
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
    let bandSuffix = '';
    if (window.Curriculum) {
      const gDef = Curriculum.game('maths/time-studio.html');
      const sDef = gDef && gDef.stages && gDef.stages.find((x) => x.id === SID(ladder.stage));
      const b = sDef && Curriculum.band(sDef.band);
      if (b) bandSuffix = ` · UK ${b.short}`;
    }
    const focusNote = g.focusAreas && g.focusAreas.length
      ? ' Focus areas being practised: ' + g.focusAreas.map((f) => f.name).join(', ') + '.'
      : '';
    $('gpStatus').textContent = g.where + bandSuffix;
    $('gpRule').textContent = g.rule;
    $('gpJump').textContent = (g.chal || '') + focusNote;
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
     12. WIRING (Clicks, Direct Clock Dial Drag, Lap Switch, Keyboard)
     ===================================================================== */
  let dialDragging = false;

  function bind() {
    $('stage').addEventListener('click', (e) => {
      const cl = e.target.closest('[data-clock]');
      if (cl) return onClockPick(cl.dataset.clock);
      const lapBtn = e.target.closest('[data-lap]');
      if (lapBtn) return setLap(Number(lapBtn.dataset.lap));
    });
    $('stage').addEventListener('pointerdown', (e) => {
      const dial = e.target.closest('[data-dial="1"]');
      if (!dial || !isSetMode() || !T || T.phase !== 'build' || T.demo) return;
      dialDragging = true;
      $('stage').classList.add('is-dragging');
      try { dial.setPointerCapture(e.pointerId); } catch (err) {}
      applyDialPointer(dial, e.clientX, e.clientY);
    });
    $('stage').addEventListener('pointermove', (e) => {
      if (!dialDragging) return;
      const dial = document.querySelector('#stage [data-dial="1"]');
      if (dial) applyDialPointer(dial, e.clientX, e.clientY);
    });
    const endDrag = () => {
      if (!dialDragging) return;
      dialDragging = false;
      $('stage').classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    $('bank').addEventListener('click', (e) => {
      const c = e.target.closest('.card');
      if (c && c.dataset.id) return onCard(c.dataset.id);
      const stepB = e.target.closest('[data-delta]');
      if (stepB) return stepClock(Number(stepB.dataset.delta));
      const apB = e.target.closest('[data-ampm]');
      if (apB) return setAmpmChoice(apB.dataset.ampm);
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
        if (T.phase === 'build' && isSetMode()) {
          e.preventDefault();
          return onCheckSet();
        }
      }
      if (T.phase === 'build' && isSetMode()) {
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
    if (window.Kit && typeof Kit.loadVoicePack === 'function') {
      Kit.loadVoicePack(Kit.url('maths/audio'));
    }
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
    runDemo, showEnd, onClockPick, onCard, stepClock, setLap, setAmpmChoice, onCheckSet,
    set fast(v) { FAST = !!v; },
    get fast() { return FAST; },
    stopDemo, hideCards
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
