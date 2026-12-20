/* Describing Studio – interactive 12-stage adjectives game (v5).
   Evidence-based autism & SEND design (Colourful Semantics, Susan Ebbels' Shape Coding,
   Derbyshire Language Scheme / Splingo, MITA, UK KS1/KS2 Appendix 2 & Direct Instruction):
   - Stricter 2-choice ladder mastery & safe noJump boundaries across cognitive shifts.
   - Errorless side-by-side preview on first contact with each brand-new contrast pair.
   - Unified recent-item tracking across all 12 stages (zero back-to-back repeats).
   - Live picture transformations (Stage 4 pop, Stage 5 veiled reveal, Stage 9 plain→vivid morph).
   - Curved Shape Coding modifier arc linking every adjective cloud to its naming word.
   - Stage 7 Step 1: 2×2 minimal-contrast receptive grid before writing two adjectives.
   - Stages 10–12 (fluent-gated across days): Comparatives/Superlatives (-er/-est),
     Expanded Noun Phrases (Adj + Noun + Where/With?), and Independent Scene Describer
     with Word Tiles by default plus an optional Typing toggle with spelling forgiveness. */
(function () {
  'use strict';

  const ART = window.SBArt;
  const DS = window.DSArt;
  const C = window.DS_CONTENT;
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
    recentKeep: 24,
    builtKeep: 40
  };

  /* Stricter ladder gate calibrated for 2-choice stages (kit/ladder.js §rules) */
  const LADDER_RULES = {
    upFirst: 3,       // 3 right first time in a row (12.5% by chance vs 25%)
    upWindow: 6,
    upNeed: 5,        // or 5 of the last 6
    fastTop: 6,       // 6 right first time in a row at top step
    gateTop: 10,
    gateTopNeed: 9,   // or 9 of the last 10 (p ≈ 0.01 against 2-choice guessing)
    chalAfter: 4,     // 4 clean right before offering a challenge jump
    chalNeed: 4       // 4 clean challenge items to confirm a jump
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

  /* =====================================================================
     3. TALKING – warm British pre-baked MP3 clips + en-GB fallback, Ollie beak sync
     ===================================================================== */
  let voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = window.speechSynthesis.getVoices() || [];
    voice = vs.find((v) => /en[-_]GB/i.test(v.lang) && /google uk english female|libby|sonia|serena|kate|martha|hazel|female/i.test(v.name)) ||
      vs.find((v) => /en[-_]GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) {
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
      return 'speechSynthesis' in window && window.speechSynthesis.speaking;
    } catch (e) { return false; }
  };
  function stopTalk() {
    talkGen++;
    try {
      if (window.Kit && typeof Kit.stopSpeaking === 'function') Kit.stopSpeaking();
      else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) {}
    if (talker) { talker.talking = false; talker = null; }
  }
  function talk(text, opts) {
    opts = opts || {};
    const clean = speakable(text);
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
        if (!('speechSynthesis' in window)) return wait(Math.min(readMs, 2400)).then(finish);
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

  /* Speak a sequence of short pre-baked phrases cleanly (stops immediately if interrupted) */
  async function talkSeq(parts, opts) {
    const list = (Array.isArray(parts) ? parts : [parts]).map(speakable).filter(Boolean);
    if (!list.length) return true;
    for (let idx = 0; idx < list.length; idx++) {
      const ok = await talk(list[idx], opts);
      if (!ok) return false;
      if (idx < list.length - 1) await wait(160);
    }
    return true;
  }

  function playSound(kind, n) {
    if (ART && ART.sound) {
      try { ART.sound(kind, n); } catch (e) {}
    }
  }

  /* =====================================================================
     4. SAVED PROGRESS & HUB LADDER
     ===================================================================== */
  const st = { recent: [], built: [], seenPairs: [], createMode: 'tiles' };
  const stageHeard = {};
  let ladder = null, sittingBuilt = [], started = false;
  let jumpNote = '', jumpSay = '', plan = null, cardPlan = null;

  function fallbackLadder() {
    let stage = 1, step = 0, sit = 0, seen = [];
    return {
      get state() { return { sid: SID(stage), step, chal: null }; },
      get stage() { return stage; },
      get step() { return step; },
      label: () => `Stage ${stage} of ${TOP} · ${STAGES[stage].name}`,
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
          rule: '',
          chal: '',
          canUndo: false,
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
        words: { item: 'puzzle', items: 'puzzles', expert: 'Adjective Expert' },
        keep: {
          save: () => ({
            recent: st.recent,
            built: st.built.slice(-RULES.builtKeep),
            seenPairs: st.seenPairs.slice(-40),
            createMode: st.createMode
          }),
          load: (s) => {
            if (Array.isArray(s.recent)) st.recent = s.recent.slice(-60);
            if (Array.isArray(s.built)) st.built = s.built.slice(-60);
            if (Array.isArray(s.seenPairs)) st.seenPairs = s.seenPairs.map(String).slice(-40);
            if (s.createMode === 'tiles' || s.createMode === 'type') st.createMode = s.createMode;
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
     5. PUZZLE GENERATORS (All 9 Stages — Unified recentKey!)
     ===================================================================== */
  let cardSeq = 0;
  function makeWordCards(words) {
    return shuffle(words).map((w) => ({ id: 'c' + (++cardSeq), text: w }));
  }

  function makeColourPuzzle(stage, step, L, flags) {
    const pool = L.pool === 'basic' ? C.BASIC_COLOURS : C.ALL_COLOURS;
    const item = flags.item || fresh(C.COLOUR_ITEMS);
    const cols = flags.colours ? flags.colours.slice() : shuffle(pool).slice(0, L.choices);
    const targetAdj = flags.target || cols[0];
    const items = shuffle(cols.map((col) => ({
      id: 'p' + (++cardSeq),
      adj: col,
      ok: col === targetAdj,
      spec: { item: item.item, colour: col, aria: `${col} ${item.noun}` }
    })));
    return {
      id: `col-${item.item}-${targetAdj}`,
      recentKey: item.id || ('c1-' + item.item),
      mode: 'contrast', stage, step, sid: 'colours', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      adj: targetAdj, noun: item.noun, items,
      phrase: `The ${targetAdj} ${item.noun}!`,
      promptIntro: 'Tap the matching colour.',
      promptStem: `The ${targetAdj} ${item.noun}.`,
      promptSpeak: `The ${targetAdj} ${item.noun}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeSizePuzzle(stage, step, L, flags) {
    let base;
    if (flags.group) {
      base = flags.group;
    } else if (L.pool === 'mixed3') {
      base = fresh(C.SIZE_TRIPLES);
    } else if (L.pool === 'all') {
      base = fresh(C.SIZE_GROUPS);
    } else {
      const subset = L.pool === 'bigsmall'
        ? C.SIZE_GROUPS.filter((g) => g.group === 'bigsmall')
        : C.SIZE_GROUPS.filter((g) => g.group === 'more');
      base = fresh(subset);
    }
    const chosenVariants = base.variants.slice(0, L.choices);
    const targetV = flags.target
      ? (chosenVariants.find((v) => v.adj === flags.target) || chosenVariants[0])
      : pick(chosenVariants);
    const items = shuffle(chosenVariants.map((v) => ({
      id: 'p' + (++cardSeq),
      adj: v.adj,
      ok: v.adj === targetV.adj,
      spec: Object.assign({ item: base.item, colour: base.colour, aria: `${v.adj} ${base.noun}` }, v)
    })));
    return {
      id: `size-${base.item}-${targetV.adj}`,
      recentKey: base.id,
      pairKey: base.pairKey || null,
      mode: 'contrast', stage, step, sid: 'size', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      adj: targetV.adj, noun: base.noun, items,
      phrase: `The ${targetV.adj} ${base.noun}!`,
      promptIntro: 'Tap the matching size.',
      promptStem: `The ${targetV.adj} ${base.noun}.`,
      promptSpeak: `The ${targetV.adj} ${base.noun}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeStatePuzzle(stage, step, L, flags) {
    let base;
    if (flags.group) {
      base = flags.group;
    } else if (L.pool === 'mixed3') {
      base = fresh(C.STATE_TRIPLES);
    } else {
      const subset = L.pool === 'objects'
        ? C.STATE_GROUPS.filter((g) => g.group === 'objects')
        : C.STATE_GROUPS;
      base = fresh(subset);
    }
    const chosenVariants = base.variants.slice(0, L.choices);
    const targetV = flags.target
      ? (chosenVariants.find((v) => v.adj === flags.target) || chosenVariants[0])
      : pick(chosenVariants);
    const items = shuffle(chosenVariants.map((v) => ({
      id: 'p' + (++cardSeq),
      adj: v.adj,
      ok: v.adj === targetV.adj,
      spec: Object.assign({ item: base.item, colour: base.colour, aria: `${v.adj} ${base.noun}` }, v)
    })));
    return {
      id: `st-${base.item}-${targetV.adj}`,
      recentKey: base.id,
      pairKey: base.pairKey || null,
      mode: 'contrast', stage, step, sid: 'states', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      adj: targetV.adj, noun: base.noun, items,
      phrase: `The ${targetV.adj} ${base.noun}!`,
      promptIntro: 'Tap the matching picture.',
      promptStem: `The ${targetV.adj} ${base.noun}.`,
      promptSpeak: `The ${targetV.adj} ${base.noun}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeChoosePuzzle(stage, step, L, flags) {
    const item = flags.entry || fresh(C.CHOOSE_ITEMS);
    const n = flags.choices || L.choices;
    const wrong = shuffle(item.wrong).slice(0, n - 1);
    const cards = makeWordCards([item.adj].concat(wrong));
    return {
      id: item.id,
      recentKey: item.id,
      mode: 'choose', stage, step, sid: 'transform', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      spec: Object.assign({ aria: `${item.adj} ${item.noun}` }, item.spec),
      compareSpec: item.compareSpec ? Object.assign({ aria: `comparison ${item.noun}` }, item.compareSpec) : null,
      adj: item.adj, noun: item.noun, cards,
      phrase: `The ${item.adj} ${item.noun}.`,
      promptIntro: 'Look at the picture. Which word describes it?',
      promptStem: `The ${item.noun} is...`,
      promptSpeak: `The ${item.noun} is...`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeFlipPuzzle(stage, step, L, flags) {
    const item = flags.entry || fresh(C.OPPOSITES);
    const n = flags.choices || L.choices;
    const wrong = shuffle(item.wrong).slice(0, n - 1);
    const cards = makeWordCards([item.b.adj].concat(wrong));
    const specA = Object.assign({ item: item.item, colour: item.colour, aria: `${item.a.adj} ${item.noun}` }, item.a);
    const specB = Object.assign({ item: item.item, colour: item.colour, aria: `${item.b.adj} ${item.noun}` }, item.b);
    return {
      id: item.id,
      recentKey: item.id,
      mode: 'flip', stage, step, sid: 'opposites', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      veil: flags.veil != null ? !!flags.veil : !!L.veil,
      noun: item.noun, specA, specB, adjA: item.a.adj, adj: item.b.adj, cards,
      phrase: `${item.a.adj} and ${item.b.adj}!`,
      shortPhrase: `The ${item.a.adj} ${item.noun} → the ${item.b.adj} ${item.noun}`,
      promptIntro: 'Find the opposite describing word.',
      promptStem: `${item.a.adj}, and the opposite is?`,
      promptSpeak: `${item.a.adj}, and the opposite is?`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeSlotPuzzle(stage, step, L, flags) {
    const pool = L.pos === 'both'
      ? C.SENTENCE_SLOTS
      : C.SENTENCE_SLOTS.filter((x) => x.pos === L.pos);
    const item = flags.entry || fresh(pool);
    const n = flags.choices || L.choices;
    const wrong = shuffle(item.wrong).slice(0, n - 1);
    const cards = makeWordCards([item.adj].concat(wrong));
    const fullSentence = item.after === '.'
      ? `${item.before} ${item.adj}.`
      : `${item.before} ${item.adj} ${item.after}`;
    return {
      id: item.id,
      recentKey: item.id,
      mode: 'slot', stage, step, sid: 'upgrade', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      who: item.who, act: item.act, solo: !!item.solo,
      pos: item.pos, noun: item.noun,
      spec: Object.assign({ aria: fullSentence }, item.spec),
      before: item.before, after: item.after, adj: item.adj, cards,
      phrase: fullSentence,
      promptIntro: 'Finish the sentence.',
      promptStem: `${item.before}...`,
      promptSpeak: `${item.before}...`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeTwoPuzzle(stage, step, L, flags) {
    const item = flags.entry || fresh(C.TWO_ADJ);
    const useGrid = flags.grid != null ? !!flags.grid : !!L.grid;

    // Step 1: 2×2 minimal-contrast receptive grid (Derbyshire 2-ICW / Splingo / MITA)
    if (useGrid) {
      const combos = [
        { size: item.size,    colour: item.colour,    ok: true },
        { size: item.altSize, colour: item.colour,    ok: false },
        { size: item.size,    colour: item.altColour, ok: false },
        { size: item.altSize, colour: item.altColour, ok: false }
      ];
      const items = shuffle(combos.map((cb) => ({
        id: 'p' + (++cardSeq),
        adj: `${cb.size} and ${cb.colour}`,
        size: cb.size,
        colour: cb.colour,
        ok: cb.ok,
        spec: { item: item.item, colour: cb.colour, size: cb.size, aria: `${cb.size} ${cb.colour} ${item.noun}` }
      })));
      return {
        id: item.id + '-g2',
        recentKey: item.id,
        mode: 'grid2', stage, step, sid: 'two', skill: STAGES[stage].skill,
        help: flags.help != null ? flags.help : L.help,
        adj1: item.size, adj2: item.colour, noun: item.noun, items,
        phrase: `The ${item.size} ${item.colour} ${item.noun}!`,
        promptIntro: 'Tap the matching picture.',
        promptStem: `The ${item.size} ${item.colour} ${item.noun}.`,
        promptSpeak: `The ${item.size} ${item.colour} ${item.noun}.`,
        warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
      };
    }

    // Steps 2–4: Expressive two-adjective sentence building (Size then Colour)
    const twins = shuffle([
      { id: 'tw-ok', target: true,  spec: { item: item.item, colour: item.colour,    size: item.size,    aria: `${item.size} ${item.colour} ${item.noun}` } },
      { id: 'tw-s',  target: false, spec: { item: item.item, colour: item.colour,    size: item.altSize, aria: `${item.altSize} ${item.colour} ${item.noun}` } },
      { id: 'tw-c',  target: false, spec: { item: item.item, colour: item.altColour, size: item.size,    aria: `${item.size} ${item.altColour} ${item.noun}` } }
    ]);
    const wordList = [item.size, item.colour, item.altSize];
    if ((flags.extra != null ? flags.extra : L.extra) > 0) wordList.push(item.altColour);
    const cards = makeWordCards(wordList);
    const fullSentence = `${item.before} ${item.size} ${item.colour} ${item.after}`;
    return {
      id: item.id,
      recentKey: item.id,
      mode: 'two', stage, step, sid: 'two', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      twins, before: item.before, after: item.after, noun: item.noun,
      targets: [item.size, item.colour],
      slotLabels: ['Size', 'Colour'],
      cards,
      phrase: fullSentence,
      promptIntro: 'Pick size first, then colour.',
      promptStem: `A... ${item.noun}.`,
      promptSpeak: `A... ${item.noun}.`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeDetectivePuzzle(stage, step, L, flags) {
    let pool;
    if (flags.entry) {
      pool = [flags.entry];
    } else if (L.count === 2) {
      pool = C.DETECTIVE_ITEMS.filter((x) => x.adj.length === 2);
    } else {
      pool = C.DETECTIVE_ITEMS.filter((x) => x.adj.length === 1 && !!x.long === !!L.long);
    }
    const item = flags.entry || fresh(pool);
    const fullSentence = item.words.join(' ').replace(/\s+([.!?])/g, '$1');
    return {
      id: item.id,
      recentKey: item.id,
      mode: 'detective', stage, step, sid: 'detective', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      who: item.who || null,
      spec: Object.assign({ aria: fullSentence }, item.spec),
      words: item.words.slice(),
      adjIndices: item.adj.slice(),
      nounAt: item.nounAt,
      verbs: (item.verbs || []).slice(),
      phrase: fullSentence,
      promptIntro: item.adj.length === 2 ? 'Tap both adjectives.' : 'Tap the describing word in the sentence.',
      promptStem: fullSentence,
      promptSpeak: fullSentence,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeVividPuzzle(stage, step, L, flags) {
    const item = flags.entry || fresh(C.VIVID_ITEMS);
    const isFix = flags.fix != null ? flags.fix : (L.fixMix && Math.random() < 0.5);
    const n = flags.choices || L.choices;
    const wrong = shuffle(item.wrong.filter((w) => w !== item.strong)).slice(0, n - 1);
    const cards = makeWordCards([item.strong].concat(wrong));
    const starterWord = isFix ? item.mismatch : item.plain;
    const fullSentence = item.after === '.'
      ? `${item.before} ${item.strong}.`
      : `${item.before} ${item.strong} ${item.after}`;
    // In upgrade mode: start on the plain visual and morph live to the vivid visual!
    // In fix mode: show the vivid visual so the mismatch is visually obvious.
    const startSpec = isFix
      ? Object.assign({ aria: fullSentence }, item.spec)
      : Object.assign({ aria: `${item.before} ${item.plain}` }, item.plainSpec || item.spec);
    return {
      id: item.id + (isFix ? '-fix' : ''),
      recentKey: item.id,
      mode: 'vivid', stage, step, sid: 'vivid', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      noun: item.noun,
      startSpec,
      spec: Object.assign({ aria: fullSentence }, item.spec),
      before: item.before, after: item.after,
      starterWord, isFix, adj: item.strong, cards,
      phrase: fullSentence,
      promptIntro: isFix
        ? 'Fix the adjective to match the picture.'
        : 'Pick an even stronger describing word.',
      promptStem: `${item.before}...`,
      promptSpeak: `${item.before}...`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeComparePuzzle(stage, step, L, flags) {
    const pool = L.kind === 'mix'
      ? C.COMPARE_ITEMS
      : C.COMPARE_ITEMS.filter((x) => x.kind === L.kind);
    const item = flags.entry || fresh(pool);
    const n = flags.choices || L.choices;
    // Always keep wrong[0] (the -er / -est counterpart) so the 2-vs-3 suffix contrast is taught directly
    const restWrong = shuffle(item.wrong.slice(1));
    const wrong = [item.wrong[0]].concat(restWrong).slice(0, n - 1);
    const cards = makeWordCards([item.adj].concat(wrong));
    const items = flags.keepOrder ? item.items.slice() : shuffle(item.items);
    const fullSentence = (!item.after || item.after === '.')
      ? `${item.before} ${item.adj}.`
      : `${item.before} ${item.adj} ${item.after}`;
    return {
      id: item.id,
      recentKey: item.id,
      mode: 'compare', stage, step, sid: 'compare', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      kind: item.kind,
      noun: item.noun,
      items,
      before: item.before, after: item.after || '.',
      adj: item.adj,
      counterpart: item.wrong[0],
      cards,
      phrase: fullSentence,
      promptIntro: 'Compare the pictures to finish the sentence.',
      promptStem: `${item.before}...`,
      promptSpeak: `${item.before}...`,
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeExpandPuzzle(stage, step, L, flags) {
    const pool = C.EXPAND_ITEMS.filter((x) => x.adjCount === L.adjCount);
    const item = flags.entry || fresh(pool);
    const extraCount = flags.extra != null ? flags.extra : L.extra;
    const rawCards = item.parts.map((pt) => ({ id: 'c' + (++cardSeq), text: pt.text, role: pt.role }));
    if (extraCount > 0 && Array.isArray(item.extra)) {
      item.extra.slice(0, extraCount).forEach((ex) => {
        rawCards.push({ id: 'c' + (++cardSeq), text: ex.text, role: ex.role });
      });
    }
    const cards = shuffle(rawCards);
    const fullSentence = `${item.starter} ${item.parts.map((pt) => pt.text).join(' ')}${item.tail || '.'}`;
    return {
      id: item.id,
      recentKey: item.id,
      mode: 'expand', stage, step, sid: 'expand', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      scene: item.scene,
      starter: item.starter,
      tail: item.tail || '.',
      noun: item.noun,
      parts: item.parts.slice(),
      targets: item.parts.map((pt) => pt.text),
      slotLabels: item.parts.map((pt) => pt.label),
      slotRoles: item.parts.map((pt) => pt.role),
      cards,
      phrase: fullSentence,
      promptIntro: 'Build the phrase to match the picture.',
      promptStem: '',
      promptSpeak: 'Build the phrase to match the picture.',
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makeCreatePuzzle(stage, step, L, flags) {
    const pool = C.CREATE_ITEMS.filter((x) => x.tier === L.tier);
    const item = flags.entry || fresh(pool);
    const extraCount = flags.extra != null ? flags.extra : L.extra;
    const rawCards = item.tokens.map((tx) => ({ id: 'c' + (++cardSeq), text: tx, role: 'plain' }));
    if (extraCount > 0 && Array.isArray(item.distractors)) {
      item.distractors.slice(0, extraCount).forEach((tx) => {
        rawCards.push({ id: 'c' + (++cardSeq), text: tx, role: 'plain' });
      });
    }
    const cards = shuffle(rawCards);
    return {
      id: item.id,
      recentKey: item.id,
      mode: 'create', stage, step, sid: 'create', skill: STAGES[stage].skill,
      help: flags.help != null ? flags.help : L.help,
      tier: item.tier,
      needAdj: item.needAdj,
      needPlace: !!item.needPlace,
      noun: item.noun,
      who: item.who || null,
      act: item.act || null,
      spec: item.spec ? Object.assign({ aria: item.example }, item.spec) : null,
      scene: item.scene || null,
      targets: item.tokens.slice(),
      nouns: item.nouns.slice(),
      adjGroups: item.adjGroups.map((g) => g.slice()),
      placeWords: (item.placeWords || []).slice(),
      peekWords: (item.peekWords || []).slice(),
      example: item.example,
      cards,
      phrase: item.example,
      promptIntro: 'Build a sentence to describe the picture.',
      promptStem: '',
      promptSpeak: 'Build a sentence to describe the picture.',
      warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  function makePuzzle(stage, step, flags) {
    flags = flags || {};
    const SG = STAGES[stage];
    const L = SG.steps[Math.min(step, SG.steps.length - 1)];
    if (SG.id === 'colours') return makeColourPuzzle(stage, step, L, flags);
    if (SG.id === 'size') return makeSizePuzzle(stage, step, L, flags);
    if (SG.id === 'states') return makeStatePuzzle(stage, step, L, flags);
    if (SG.id === 'transform') return makeChoosePuzzle(stage, step, L, flags);
    if (SG.id === 'opposites') return makeFlipPuzzle(stage, step, L, flags);
    if (SG.id === 'upgrade') return makeSlotPuzzle(stage, step, L, flags);
    if (SG.id === 'two') return makeTwoPuzzle(stage, step, L, flags);
    if (SG.id === 'detective') return makeDetectivePuzzle(stage, step, L, flags);
    if (SG.id === 'vivid') return makeVividPuzzle(stage, step, L, flags);
    if (SG.id === 'compare') return makeComparePuzzle(stage, step, L, flags);
    if (SG.id === 'expand') return makeExpandPuzzle(stage, step, L, flags);
    return makeCreatePuzzle(stage, step, L, flags);
  }

  /* =====================================================================
     6. RENDERING THE STAGE, STRIP, SHAPE CODING ARC & WORD BANK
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
    if (P.mode === 'contrast' || P.mode === 'grid2') {
      const modeCls = P.mode === 'grid2' ? 'mode-grid2' : ('mode-contrast cols-' + P.items.length);
      box.className = 'stage-inner ' + modeCls;
      box.innerHTML = P.items.map((it) => {
        const cls = [
          'pic-card',
          T.out.has(it.id) ? 'out' : '',
          celebrate && it.ok ? 'won transform-pop' : '',
          celebrate && !it.ok ? 'dim' : ''
        ].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-pic="${it.id}" aria-label="${esc(it.spec.aria)}">
          ${DS.itemSvg(it.spec, { celebrate: celebrate && it.ok })}
        </button>`;
      }).join('');
      return;
    }

    if (P.mode === 'choose') {
      box.className = 'stage-inner mode-solo';
      if (P.compareSpec) {
        box.innerHTML = `<div class="showcase has-compare${celebrate ? ' won' : ''}">
          <div class="compare-ghost" aria-hidden="true">${DS.itemSvg(P.compareSpec, { ghost: true })}</div>
          <div class="compare-target${celebrate ? ' transform-pop' : ''}">${DS.itemSvg(P.spec, { celebrate })}</div>
        </div>`;
      } else {
        box.innerHTML = `<div class="showcase${celebrate ? ' won transform-pop' : ''}">${DS.itemSvg(P.spec, { celebrate })}</div>`;
      }
      return;
    }

    if (P.mode === 'flip') {
      box.className = 'stage-inner mode-flip';
      const veiled = P.veil && !celebrate;
      const rightContent = veiled
        ? `<div class="veil-q" aria-hidden="true"><span class="veil-mark">?</span></div>`
        : DS.itemSvg(P.specB, { celebrate });
      const rightCls = [
        'flip-card', 'after',
        veiled ? 'veiled' : '',
        celebrate ? 'won transform-pop' : ''
      ].filter(Boolean).join(' ');
      box.innerHTML = `
        <div class="flip-card before">
          ${DS.itemSvg(P.specA)}
          <span class="flip-cap">${esc(P.adjA)}</span>
        </div>
        <div class="flip-arrow" aria-hidden="true">➜</div>
        <div class="${rightCls}">
          ${rightContent}
          <span class="flip-cap${celebrate ? ' done' : ''}">${celebrate ? esc(P.adj) : '?'}</span>
        </div>`;
      return;
    }

    if (P.mode === 'slot' || P.mode === 'detective') {
      const hasBuddy = !!(P.who && !P.solo);
      box.className = 'stage-inner ' + (hasBuddy ? 'mode-duo' : 'mode-solo');
      if (hasBuddy) {
        box.innerHTML = `
          <div class="cast-stage"><svg id="castBuddy" class="cast-buddy" aria-hidden="true"></svg></div>
          <div class="showcase duo-item${celebrate ? ' won transform-pop' : ''}">${DS.itemSvg(P.spec, { celebrate })}</div>`;
        mountCastBuddy($('castBuddy'), P.who, celebrate ? 'happy' : P.act);
      } else {
        box.innerHTML = `<div class="showcase${celebrate ? ' won transform-pop' : ''}">${DS.itemSvg(P.spec, { celebrate })}</div>`;
      }
      return;
    }

    if (P.mode === 'two') {
      box.className = 'stage-inner mode-two';
      box.innerHTML = P.twins.map((tw) => {
        const cls = ['twin-card', tw.target ? 'spotlight' : 'decoy', celebrate && tw.target ? 'won transform-pop' : ''].filter(Boolean).join(' ');
        return `<div class="${cls}">
          ${tw.target ? `<span class="spot-tag">This one</span>` : ''}
          ${DS.itemSvg(tw.spec, { celebrate: celebrate && tw.target })}
        </div>`;
      }).join('');
      return;
    }

    if (P.mode === 'vivid') {
      box.className = 'stage-inner mode-solo';
      const activeSpec = celebrate ? P.spec : P.startSpec;
      box.innerHTML = `<div class="showcase vivid${celebrate ? ' won transform-pop' : ''}">${DS.itemSvg(activeSpec, { celebrate })}</div>`;
      return;
    }

    if (P.mode === 'compare') {
      box.className = 'stage-inner mode-compare cols-' + P.items.length;
      box.innerHTML = P.items.map((it) => {
        const cls = ['cmp-card', it.target ? 'spotlight' : '', celebrate && it.target ? 'won transform-pop' : ''].filter(Boolean).join(' ');
        return `<div class="${cls}">
          ${it.target ? `<span class="spot-tag">This one</span>` : ''}
          ${DS.itemSvg(it.spec, { celebrate: celebrate && it.target })}
          <span class="cmp-cap">${esc(it.label)}</span>
        </div>`;
      }).join('');
      return;
    }

    if (P.mode === 'expand') {
      box.className = 'stage-inner mode-solo';
      box.innerHTML = `<div class="showcase composite${celebrate ? ' won transform-pop' : ''}">${DS.compositeSvg(P.scene, { celebrate })}</div>`;
      return;
    }

    if (P.mode === 'create') {
      if (P.scene) {
        box.className = 'stage-inner mode-solo';
        box.innerHTML = `<div class="showcase composite${celebrate ? ' won transform-pop' : ''}">${DS.compositeSvg(P.scene, { celebrate })}</div>`;
      } else if (P.who) {
        box.className = 'stage-inner mode-duo';
        box.innerHTML = `
          <div class="cast-stage"><svg id="castBuddy" class="cast-buddy" aria-hidden="true"></svg></div>
          <div class="showcase duo-item${celebrate ? ' won transform-pop' : ''}">${DS.itemSvg(P.spec, { celebrate })}</div>`;
        mountCastBuddy($('castBuddy'), P.who, celebrate ? 'happy' : P.act);
      } else {
        box.className = 'stage-inner mode-solo';
        box.innerHTML = `<div class="showcase${celebrate ? ' won transform-pop' : ''}">${DS.itemSvg(P.spec, { celebrate })}</div>`;
      }
    }
  }

  function adjChipHtml(word, showClue) {
    const ic = showClue ? DS.wordIcon(word) : '';
    return `<span class="adj-chip" data-adj="1">${DS.cloudSvg('cloud-ico')}${ic}<span>${esc(word)}</span></span>`;
  }

  function cloudSlotHtml(idx, filledWord, label, active, help, role) {
    role = role || 'adj';
    const roleCls = role === 'noun' ? 'r-noun' : role === 'where' ? 'r-where' : role === 'tile' ? 'r-tile' : '';
    const isPlain = role === 'tile' || (help >= 2 && !filledWord) || (role !== 'adj' && help >= 1 && !filledWord);
    const cls = [
      'cloud-slot',
      !isPlain ? roleCls : (role === 'tile' ? 'r-tile' : 'plain'),
      filledWord ? 'filled' : '',
      active ? 'next' : ''
    ].filter(Boolean).join(' ');
    const attrs = `data-slot="${idx}"${filledWord && role === 'adj' ? ' data-adj="1"' : ''}${filledWord && role === 'noun' ? ' data-noun="1"' : ''}`;
    if (filledWord) {
      const ico = role === 'adj' ? DS.cloudSvg('cloud-ico') : '';
      return `<div class="${cls}" ${attrs}><span class="slot-val">${ico}<span>${esc(filledWord)}</span></span></div>`;
    }
    const lab = label && help === 0 ? `<span class="slot-lab">${esc(label)}</span>` : '';
    const inner = role === 'adj' ? `<span class="slot-cloud">${DS.cloudSvg('cloud-ico')}</span>` : `<span class="slot-cloud">…</span>`;
    return `<div class="${cls}" ${attrs}>${lab}${inner}</div>`;
  }

  /* Wrap the exact naming word (noun) inside a sentence fragment so the Shape Coding arc links to it */
  function markNounInText(text, noun, linked) {
    if (!text) return '';
    if (!noun) return `<span class="st-txt">${esc(text)}</span>`;
    const re = new RegExp(`\\b(${noun.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'i');
    const m = re.exec(text);
    if (!m) return `<span class="st-txt">${esc(text)}</span>`;
    const pre = text.slice(0, m.index);
    const hit = m[1];
    const post = text.slice(m.index + hit.length);
    const cls = linked ? 'st-txt noun-target' : 'st-txt';
    return `${pre ? `<span class="st-txt">${esc(pre.trimEnd())}</span>` : ''}<span class="${cls}" data-noun="1">${esc(hit)}</span>${post ? `<span class="st-txt${post === '.' ? ' st-dot' : ''}">${esc(post.trimStart())}</span>` : ''}`;
  }

  /* Shape Coding curved modifier arc connecting adjective cloud(s) directly to the naming word */
  function drawModifierArc() {
    const strip = $('strip');
    if (!strip) return;
    const old = strip.querySelector('.mod-arc-svg');
    if (old) old.remove();
    strip.classList.remove('has-arc');
    if (!P || !T) return;
    const showArc = T.phase === 'done' || (P.mode === 'detective' && T.found.size > 0);
    if (!showArc) return;
    const adjs = Array.from(strip.querySelectorAll('[data-adj="1"]'));
    const noun = strip.querySelector('[data-noun="1"]');
    if (!adjs.length || !noun) return;

    strip.classList.add('has-arc');
    const sr = strip.getBoundingClientRect();
    const nr = noun.getBoundingClientRect();
    if (!sr.width || !nr.width) return;
    const nx = nr.left + nr.width / 2 - sr.left;
    const ny = nr.top - sr.top - 2;

    const paths = [];
    adjs.forEach((aEl, idx) => {
      const ar = aEl.getBoundingClientRect();
      if (!ar.width) return;
      // Only link when adjective and noun sit on roughly the same horizontal row
      if (Math.abs(ar.top - nr.top) > 44) return;
      const ax = ar.left + ar.width / 2 - sr.left;
      const ay = ar.top - sr.top - 2;
      const dir = nx >= ax ? 1 : -1;
      const endX = nx - dir * Math.min(12, nr.width * 0.22);
      const midX = (ax + endX) / 2;
      const lift = 15 + idx * 7;
      const midY = Math.min(ay, ny) - lift;
      // Curve + crisp small directional arrowhead
      const headA = `${(endX - dir * 6).toFixed(1)},${(ny - 6).toFixed(1)}`;
      const headB = `${(endX + dir * 2).toFixed(1)},${(ny - 7).toFixed(1)}`;
      paths.push(`<path class="mod-arc-path" d="M${ax.toFixed(1)},${ay.toFixed(1)} Q${midX.toFixed(1)},${midY.toFixed(1)} ${endX.toFixed(1)},${ny.toFixed(1)}"/>`);
      paths.push(`<polyline class="mod-arc-path" points="${headA} ${endX.toFixed(1)},${ny.toFixed(1)} ${headB}"/>`);
    });
    if (!paths.length) {
      strip.classList.remove('has-arc');
      return;
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'mod-arc-svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = paths.join('');
    strip.appendChild(svg);
  }

  function renderStrip() {
    const strip = $('strip');
    const done = T.phase === 'done';

    if (T.phase === 'preview') {
      strip.className = 'strip mode-contrast';
      strip.innerHTML = `<span class="st-txt">Look closely…</span>`;
      return;
    }

    if (P.mode === 'contrast') {
      strip.className = 'strip mode-contrast';
      const showClue = P.help === 0;
      strip.innerHTML = `<span class="st-txt">${done ? 'The' : 'Tap the'}</span>
        ${adjChipHtml(P.adj, showClue)}
        <span class="st-txt${done ? ' noun-target' : ''}" data-noun="1">${esc(P.noun)}</span>${done ? '<span class="st-txt st-dot">!</span>' : ''}`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'grid2') {
      strip.className = 'strip mode-contrast';
      const showClue = P.help === 0;
      strip.innerHTML = `<span class="st-txt">${done ? 'The' : 'Tap the'}</span>
        ${adjChipHtml(P.adj1, showClue)}
        ${adjChipHtml(P.adj2, showClue)}
        <span class="st-txt${done ? ' noun-target' : ''}" data-noun="1">${esc(P.noun)}</span>${done ? '<span class="st-txt st-dot">!</span>' : ''}`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'choose') {
      strip.className = 'strip';
      const filled = T.filled[0] || '';
      strip.innerHTML = `<span class="st-txt">The</span>
        ${cloudSlotHtml(0, filled, 'What like?', !filled, P.help)}
        <span class="st-txt${done ? ' noun-target' : ''}" data-noun="1">${esc(P.noun)}</span><span class="st-txt st-dot">.</span>`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'flip') {
      strip.className = 'strip';
      const filled = T.filled[0] || '';
      strip.innerHTML = `<span class="st-txt">The</span>
        <span class="opp-given">${esc(P.adjA)}</span>
        <span class="st-txt">${esc(P.noun)}</span>
        <span class="st-arrow" aria-hidden="true">➜</span>
        <span class="st-txt">the</span>
        ${cloudSlotHtml(0, filled, 'Opposite', !filled, P.help)}
        <span class="st-txt${done ? ' noun-target' : ''}" data-noun="1">${esc(P.noun)}</span>`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'slot') {
      strip.className = 'strip';
      const filled = T.filled[0] || '';
      const beforeHtml = P.pos === 'after' ? markNounInText(P.before, P.noun, done) : `<span class="st-txt">${esc(P.before)}</span>`;
      const endHtml = P.after === '.'
        ? `<span class="st-txt st-dot">.</span>`
        : markNounInText(P.after, P.noun, done);
      strip.innerHTML = `${beforeHtml}
        ${cloudSlotHtml(0, filled, 'Adjective', !filled, P.help)}
        ${endHtml}`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'two') {
      strip.className = 'strip';
      strip.innerHTML = `<span class="st-txt">${esc(P.before)}</span>
        ${cloudSlotHtml(0, T.filled[0] || '', P.slotLabels[0], T.at === 0, P.help)}
        ${cloudSlotHtml(1, T.filled[1] || '', P.slotLabels[1], T.at === 1, P.help)}
        ${markNounInText(P.after, P.noun, done)}`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'detective') {
      strip.className = 'strip det-wrap';
      const cueText = P.adjIndices.length === 2
        ? 'Tap both adjectives'
        : P.help === 0
          ? 'Tap the adjective (describing word)'
          : 'Tap the adjective';
      const linked = T.found.size > 0;
      const tokensHtml = P.words.map((w, i) => {
        const found = T.found.has(i);
        const checked = T.checked.has(i);
        const isNoun = i === P.nounAt;
        const cls = [
          'tok',
          found ? 'found' : '',
          checked ? 'checked' : '',
          isNoun && linked ? 'noun-target' : ''
        ].filter(Boolean).join(' ');
        const attrs = `${found ? ' data-adj="1"' : ''}${isNoun ? ' data-noun="1"' : ''}`;
        return `<button type="button" class="${cls}" data-tok="${i}"${attrs}>${found ? DS.cloudSvg('cloud-ico') : ''}<span>${esc(w)}</span></button>`;
      }).join('');
      strip.innerHTML = `${done ? '' : `<div class="det-cue">${esc(cueText)}</div>`}<div class="det-tokens">${tokensHtml}</div>`;
      if (linked) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'vivid') {
      strip.className = 'strip';
      const filled = T.filled[0] || '';
      const beforeHtml = markNounInText(P.before, P.noun, done);
      const endHtml = P.after === '.' ? `<span class="st-txt st-dot">.</span>` : `<span class="st-txt">${esc(P.after)}</span>`;
      const swapEl = filled
        ? `<div class="cloud-slot filled" data-slot="0" data-adj="1"><span class="slot-val">${DS.cloudSvg('cloud-ico')}<span>${esc(filled)}</span></span></div>`
        : `<div class="swap-slot${P.isFix ? ' fix' : ''}" data-slot="0"><span class="swap-old">${esc(P.starterWord)}</span><span class="swap-tag">${P.isFix ? 'fix me' : 'upgrade'}</span></div>`;
      strip.innerHTML = `${beforeHtml}${swapEl}${endHtml}`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'compare') {
      strip.className = 'strip';
      const filled = T.filled[0] || '';
      const beforeHtml = markNounInText(P.before, P.noun, done);
      const endHtml = P.after === '.' ? `<span class="st-txt st-dot">.</span>` : `<span class="st-txt">${esc(P.after)}</span>`;
      const lab = P.kind === 'er' ? 'Compare 2 (-er)' : 'Compare 3 (-est)';
      strip.innerHTML = `${beforeHtml}${cloudSlotHtml(0, filled, lab, !filled, P.help, 'adj')}${endHtml}`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'expand') {
      strip.className = 'strip';
      const slotsHtml = P.parts.map((pt, idx) =>
        cloudSlotHtml(idx, T.filled[idx] || '', pt.label, T.at === idx, P.help, pt.role)
      ).join('');
      strip.innerHTML = `<span class="st-txt">${esc(P.starter)}</span>${slotsHtml}<span class="st-txt st-dot">${esc(P.tail || '.')}</span>`;
      if (done) requestAnimationFrame(drawModifierArc);
      return;
    }

    if (P.mode === 'create') {
      strip.className = 'strip';
      if (done) {
        strip.innerHTML = `<span class="st-txt">${esc(P.phrase)}</span>`;
        return;
      }
      const modeSwitch = T.demo ? '' : `
        <div class="mode-switch" role="group" aria-label="Build mode">
          <button type="button" class="mode-opt" data-cmode="tiles" aria-pressed="${st.createMode === 'tiles' ? 'true' : 'false'}">🧩 Tiles</button>
          <button type="button" class="mode-opt" data-cmode="type" aria-pressed="${st.createMode === 'type' ? 'true' : 'false'}">⌨️ Type</button>
        </div>`;
      if (st.createMode === 'type' && !T.demo) {
        const goal = P.needPlace
          ? 'Write a sentence with 2 adjectives and say where it is.'
          : P.needAdj >= 2
            ? 'Write a sentence with 2 describing words.'
            : 'Write a sentence with a describing word.';
        strip.innerHTML = `<div class="create-bar">${modeSwitch}<span class="create-prompt">${esc(goal)}</span></div>`;
      } else {
        const slotsHtml = P.targets.map((_, idx) =>
          cloudSlotHtml(idx, T.filled[idx] || '', '', T.at === idx, 1, 'tile')
        ).join('');
        strip.innerHTML = `<div class="create-bar">${modeSwitch}${slotsHtml}</div>`;
      }
    }
  }

  function wordCardHtml(c, opts) {
    opts = opts || {};
    const ic = opts.icon ? DS.wordIcon(c.text) : '';
    const cloud = opts.cloud ? DS.cloudSvg('cloud-ico') : '';
    const roleCls = opts.plain
      ? 'r-plain'
      : c.role === 'noun'
        ? 'r-noun'
        : c.role === 'where'
          ? 'r-where'
          : 'r-adj';
    const cls = [
      'card',
      roleCls,
      T.used.has(c.id) ? 'used' : '',
      T.out.has(c.id) ? 'out' : ''
    ].filter(Boolean).join(' ');
    return `<button type="button" class="${cls}" data-id="${c.id}">${cloud}${ic}<span class="tx">${esc(c.text)}</span></button>`;
  }

  function renderBank() {
    const bank = $('bank');
    if (T.phase === 'done' && !T.demo) {
      bank.innerHTML = `<button type="button" class="btn-primary next-btn" id="nextBtn">Next ➜</button>`;
      setBankEmpty(false);
      return;
    }
    if (T.phase === 'preview' || P.mode === 'contrast' || P.mode === 'grid2' || P.mode === 'detective') {
      bank.innerHTML = '';
      setBankEmpty(true);
      return;
    }
    if (P.mode === 'create' && st.createMode === 'type' && !T.demo) {
      const peekHtml = T.peekOpen
        ? `<div class="peek-words">${P.peekWords.map((w) => `<button type="button" class="peek-chip" data-peek="${esc(w)}">${esc(w)}</button>`).join('')}</div>`
        : '';
      bank.innerHTML = `
        <form class="type-form" id="typeForm">
          <input type="text" class="type-input" id="typeInput" autocomplete="off" spellcheck="true"
            aria-label="Describe the picture" placeholder="Type your sentence here…" value="${esc(T.draft || '')}">
          <button type="submit" class="btn-primary type-check">Check ✔</button>
          <button type="button" class="type-peek" id="typePeekBtn">💡 Word ideas</button>
          ${peekHtml}
        </form>`;
      setBankEmpty(false);
      return;
    }
    if (P.mode === 'expand') {
      const plain = P.help >= 1;
      bank.innerHTML = P.cards.map((c) => wordCardHtml(c, {
        icon: false,
        cloud: !plain && c.role === 'adj',
        plain
      })).join('');
      setBankEmpty(false);
      return;
    }
    if (P.mode === 'create') {
      bank.innerHTML = P.cards.map((c) => wordCardHtml(c, { icon: false, cloud: false, plain: true })).join('');
      setBankEmpty(false);
      return;
    }
    const showIcon = P.help === 0 && P.mode !== 'two';
    const showCloud = P.help <= 1;
    const isPlain = P.help >= 2;
    bank.innerHTML = P.cards.map((c) => wordCardHtml(c, { icon: showIcon, cloud: showCloud, plain: isPlain })).join('');
    setBankEmpty(false);
  }

  /* =====================================================================
     7. GAMEPLAY LOOP + ERRORLESS FIRST-CONTACT PAIR PREVIEW
     ===================================================================== */
  function helpThresholds(maxWrong) {
    const mw = Math.max(1, maxWrong);
    if (mw <= 1) return { glowAt: 1, autoAt: 99 }; // 2-choice: glow remaining answer so child taps it
    return {
      glowAt: Math.min(RULES.glowAfter, mw),
      autoAt: Math.min(RULES.autoAfter, mw + 1)
    };
  }

  async function runPairPreview(g) {
    const items = P.items;
    if (!items || items.length !== 2) return;
    const cards = items.map((it) => ({
      item: it,
      el: document.querySelector(`#stage [data-pic="${it.id}"]`)
    }));
    const addCap = (el, word) => {
      if (!el) return;
      el.classList.add('preview-lit');
      const cap = document.createElement('span');
      cap.className = 'preview-cap';
      cap.textContent = word;
      el.appendChild(cap);
    };
    const clearCaps = () => {
      cards.forEach(({ el }) => {
        if (!el) return;
        el.classList.remove('preview-lit');
        const cap = el.querySelector('.preview-cap');
        if (cap) cap.remove();
      });
    };

    await wait(240);
    if (!alive(g)) return;
    addCap(cards[0].el, cards[0].item.adj);
    await talk(`This one is ${cards[0].item.adj}.`);
    if (!alive(g)) return;
    await wait(240);
    if (!alive(g)) return;
    clearCaps();
    addCap(cards[1].el, cards[1].item.adj);
    await talk(`This one is ${cards[1].item.adj}.`);
    if (!alive(g)) return;
    await wait(320);
    if (!alive(g)) return;
    clearCaps();

    if (P.pairKey && !st.seenPairs.includes(P.pairKey)) {
      st.seenPairs.push(P.pairKey);
      saveState();
    }
    T.phase = 'build';
    renderStrip();
    renderBank();
    talk(P.promptSpeak);
    armIdle();
  }

  /* Choose what the voice speaks for a puzzle:
     - Puzzle 1 of a stage (or explicit speaker tap): short orientation + natural stem
     - Puzzle 2+ of a stage: ONLY the crisp natural stem (e.g. "Milo is...", "The dog is..."),
       or silent on Stages 11-12 so he can build freely without repetitive chatter. */
  function promptPartsFor(p, includeIntro) {
    if (!p) return [];
    const intro = p.promptIntro || '';
    const stem = p.promptStem != null ? p.promptStem : (p.promptSpeak || '');
    const out = [];
    if (includeIntro && intro) out.push(intro);
    if (stem && (!out.length || speakable(stem).toLowerCase() !== speakable(out[0]).toLowerCase())) {
      out.push(stem);
    }
    return out;
  }

  function startPuzzle(p) {
    stopTalk();
    stopIdle();
    const g = ++gen;
    P = p;
    const needsPreview = p.mode === 'contrast' && p.pairKey && p.items.length === 2 &&
      !p.demo && !p.review && !p.challenge && !FAST && !st.seenPairs.includes(p.pairKey);

    T = {
      at: 0,
      filled: [],
      used: new Set(),
      out: new Set(),
      found: new Set(),
      checked: new Set(),
      mistakes: 0,
      slotMiss: {},
      draft: '',
      peekOpen: false,
      polishNote: '',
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

    const stageKey = p.sid + (p.mode === 'grid2' ? ':grid' : p.mode === 'vivid' && p.isFix ? ':fix' : '');
    const isFirstInStage = !stageHeard[stageKey];
    if (!p.demo) stageHeard[stageKey] = (stageHeard[stageKey] || 0) + 1;

    if (needsPreview) {
      updateTop();
      runPairPreview(g);
      return g;
    }

    if (!p.demo) {
      const parts = promptPartsFor(p, isFirstInStage);
      if (p.challenge) {
        tip('⬆️ Challenge!');
        talkSeq(['A challenge!'].concat(parts.length ? parts : [p.promptIntro || p.promptSpeak]));
      } else if (parts.length) {
        talkSeq(parts);
      }
      armIdle();
    }
    if (!p.demo && guard) guard.startItem();
    updateTop();
    return g;
  }

  function flyEl(fromEl, toEl) {
    if (!fromEl || !toEl || FAST) return Promise.resolve();
    const a = fromEl.getBoundingClientRect();
    const b = toEl.getBoundingClientRect();
    const clone = fromEl.cloneNode(true);
    clone.classList.add('flyer');
    clone.classList.remove('hint', 'lit');
    clone.style.left = a.left + 'px';
    clone.style.top = a.top + 'px';
    clone.style.width = a.width + 'px';
    clone.style.height = a.height + 'px';
    document.body.appendChild(clone);
    fromEl.classList.add('used');
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = clone.animate(
      [
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${dx}px, ${dy - 16}px) scale(1.06)`, offset: 0.7 },
        { transform: `translate(${dx}px, ${dy}px) scale(1)` }
      ],
      { duration: ART && ART.REDUCED ? 120 : 360, easing: 'cubic-bezier(.3,.7,.4,1)' }
    );
    return anim.finished.catch(() => {}).then(() => clone.remove());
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
      prompt: P ? (P.shortPhrase || P.phrase || '') : ''
    }, extra || {});
    if (window.Curriculum && sid) {
      const gDef = Curriculum.game('writing/describing-studio.html');
      const sDef = gDef && gDef.stages && gDef.stages.find((x) => x.id === sid);
      if (sDef) {
        out.band = sDef.band;
        if (!out.branch && sDef.branch) out.branch = sDef.branch;
      }
    }
    return out;
  }

  function recordMiss(slot, errorType, branch) {
    T.mistakes++;
    const bias = guard && !T.demo ? guard.recordMiss(slot || 'choice') : null;
    if (T.mistakes === 1 && !T.demo && !P.missed) {
      P.missed = true;
      try {
        Stars.miss(P.skill, diagMeta({
          errorType: bias && bias.positionBias ? 'position-habit' : (errorType || (P && P.mode) || 'wrong-choice'),
          branch: branch || undefined
        }));
      } catch (e) {}
    }
    T.lock = Date.now() + (FAST ? 0 : RULES.tapLockMs);
    playSound('soft');
  }

  /* ---- Mode 1 & Mode 7.1: Picture Contrast & 2×2 Receptive Grid ---- */
  function onPicture(id, fromDemo) {
    if (!P || (P.mode !== 'contrast' && P.mode !== 'grid2') || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    if (!fromDemo && guard) {
      const chk = guard.checkTap('pic:' + id);
      if (!chk.ok) return;
    }
    const item = P.items.find((x) => x.id === id);
    if (!item || T.out.has(id)) return;
    stopIdle();
    const g = gen;
    if (item.ok) {
      playSound('place', 1);
      complete(fromDemo);
      return;
    }
    recordMiss('pic:' + id, P.mode === 'grid2' ? 'two-trait-grid' : 'contrast-pick');
    T.out.add(id);
    const el = document.querySelector(`#stage [data-pic="${id}"]`);
    if (el) {
      el.classList.add('out');
      el.classList.remove('wiggle');
      void el.offsetWidth;
      el.classList.add('wiggle');
    }
    const say = `That one is ${item.adj}.`;
    tip(say);
    talk(say);

    const { glowAt, autoAt } = helpThresholds(P.items.length - 1);
    if (T.mistakes >= glowAt) {
      const right = P.items.find((x) => x.ok);
      const rEl = right && document.querySelector(`#stage [data-pic="${right.id}"]`);
      if (rEl) rEl.classList.add('hint');
    }
    if (T.mistakes >= autoAt) {
      setTimeout(() => {
        if (alive(g) && T.phase === 'build') {
          const right = P.items.find((x) => x.ok);
          if (right) onPicture(right.id, true);
        }
      }, FAST ? 0 : 900);
    } else {
      armIdle();
    }
  }

  /* ---- Modes 2–5, 10–12: Word Card Pick (choose, flip, slot, two, vivid, compare, expand, create-tiles) ---- */
  function isMultiSlot() {
    return P && (P.mode === 'two' || P.mode === 'expand' || P.mode === 'create');
  }

  function expectedWord() {
    if (isMultiSlot()) return P.targets[T.at];
    return P.adj;
  }

  function rightCard() {
    if (!P || !P.cards) return null;
    const want = expectedWord();
    return P.cards.find((c) => !T.used.has(c.id) && c.text === want) || null;
  }

  async function onCard(id, fromDemo) {
    if (!P || !P.cards || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    if (!fromDemo && guard) {
      const chk = guard.checkTap('card:' + id);
      if (!chk.ok) return;
    }
    const c = P.cards.find((x) => x.id === id);
    if (!c || T.used.has(id) || T.out.has(id)) return;
    stopIdle();
    const g = gen;
    const i = T.at;
    const want = expectedWord();

    if (c.text === want) {
      T.used.add(c.id);
      T.filled[i] = c.text;
      T.at = i + 1;
      const from = document.querySelector(`#bank [data-id="${c.id}"]`);
      const to = document.querySelector(`#strip [data-slot="${i}"]`);
      tip('');
      stopTalk();
      await flyEl(from, to);
      if (!alive(g)) return;
      playSound('place', i);
      renderStrip();
      const totalSlots = isMultiSlot() ? P.targets.length : 1;
      if (T.at >= totalSlots) {
        return complete(fromDemo);
      }
      renderBank();
      await talk(c.text);
      if (!alive(g) || T.phase !== 'build') return;
      if (!fromDemo) {
        if (P.mode === 'two') talk('Now colour.');
        else if (P.mode === 'expand') {
          const nextLab = P.slotLabels[T.at];
          if (nextLab === 'Colour') talk('Now colour.');
          else if (nextLab === 'Naming word') talk('Now the naming word.');
          else if (nextLab === 'Where / With?') talk('Now where is it?');
        }
        armIdle();
      }
      return;
    }

    // Wrong card
    const missLab = P.mode === 'expand' && P.slotLabels ? P.slotLabels[i] : '';
    const errType = P.mode === 'two' && i === 0 && c.text === P.targets[1] ? 'adjective-order'
      : P.mode === 'compare' && c.text === P.counterpart ? 'er-vs-est'
      : missLab === 'Where / With?' ? 'where-phrase'
      : (P.mode || 'wrong-word');
    const missBranch = missLab === 'Where / With?' ? 'where' : undefined;
    recordMiss('card:' + id, errType, missBranch);
    T.slotMiss[i] = (T.slotMiss[i] || 0) + 1;
    const keepVisible = isMultiSlot();
    if (!keepVisible) T.out.add(c.id);
    const el = document.querySelector(`#bank [data-id="${c.id}"]`);
    if (el) {
      if (!keepVisible) el.classList.add('out');
      el.classList.remove('wiggle');
      void el.offsetWidth;
      el.classList.add('wiggle');
    }
    let say;
    if (P.mode === 'two' && i === 0 && c.text === P.targets[1]) {
      say = 'Size first, then colour.';
    } else if (P.mode === 'two') {
      say = i === 0 ? 'Check the size.' : 'Check the colour.';
    } else if (P.mode === 'flip') {
      say = `What is the opposite of ${P.adjA}?`;
    } else if (P.mode === 'vivid') {
      say = P.isFix ? 'Look closely at the picture to fix it.' : `Pick a stronger word than ${P.starterWord}.`;
    } else if (P.mode === 'compare') {
      if (c.text === P.counterpart) {
        say = P.kind === 'er' ? 'Two things use -er.' : 'Three things use -est!';
      } else {
        say = 'Look at the spotlight picture and try again.';
      }
    } else if (P.mode === 'expand') {
      const lab = P.slotLabels[i];
      if (i === 0 && P.targets.length === 4 && c.text === P.targets[1]) {
        say = `${P.slotLabels[0]} first, then colour.`;
      } else {
        say = `Fill the highlighted box: ${lab}.`;
      }
    } else if (P.mode === 'create') {
      say = 'Read your sentence so far and pick the next word.';
    } else {
      say = 'Look at the picture and try another word.';
    }
    tip(say);
    talk(say);

    const { glowAt, autoAt } = keepVisible
      ? { glowAt: 2, autoAt: 4 }
      : helpThresholds(P.cards.length - 1);

    if (T.slotMiss[i] >= glowAt) {
      const r = rightCard();
      const rEl = r && document.querySelector(`#bank [data-id="${r.id}"]`);
      if (rEl) rEl.classList.add('hint');
    }
    if (T.slotMiss[i] >= autoAt) {
      setTimeout(() => {
        if (alive(g) && T.phase === 'build' && T.at === i) {
          const r = rightCard();
          if (r) onCard(r.id, true);
        }
      }, FAST ? 0 : 900);
    } else {
      armIdle();
    }
  }

  /* ---- Stage 12 Optional Typing Mode: Semantic + 1-Edit Forgiveness Evaluator ---- */
  function editDist(a, b) {
    a = String(a || '');
    b = String(b || '');
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 2) return 3;
    const prev = new Array(n + 1);
    const curr = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= n; j++) prev[j] = curr[j];
    }
    return prev[n];
  }

  function matchFromList(words, list) {
    let near = null;
    for (const w of words) {
      for (const target of list) {
        if (w === target) return { exact: target, near: null };
        if (!near && target.length >= 4 && w.length >= 3 && editDist(w, target) === 1) {
          near = { typed: w, target };
        }
      }
    }
    return { exact: null, near };
  }

  function evaluateTypedSentence(raw, puz) {
    const trimmed = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) return { ok: false, tip: 'Type a sentence about the picture.' };
    const words = trimmed.toLowerCase().replace(/[^a-z\s'-]/g, ' ').split(/\s+/).filter(Boolean);
    if (words.length < 3) {
      return { ok: false, tip: 'Write a full sentence (at least 3 words).' };
    }

    const nounHit = matchFromList(words, puz.nouns || [puz.noun]);
    if (!nounHit.exact) {
      if (nounHit.near) {
        return { ok: false, typo: true, tip: `Almost! Check the spelling of "${nounHit.near.target}".` };
      }
      return { ok: false, tip: `Remember to name what you see — like "${puz.noun}".` };
    }

    let exactAdjs = 0;
    let firstAdjTypo = null;
    for (const grp of (puz.adjGroups || [])) {
      const hit = matchFromList(words, grp);
      if (hit.exact) exactAdjs++;
      else if (hit.near && !firstAdjTypo) firstAdjTypo = hit.near;
    }
    const needAdj = puz.needAdj || 1;
    if (exactAdjs < needAdj) {
      if (firstAdjTypo && exactAdjs + 1 >= needAdj) {
        return { ok: false, typo: true, tip: `Great word! Check the spelling: "${firstAdjTypo.target}".` };
      }
      return {
        ok: false,
        tip: needAdj >= 2
          ? `Try using two describing words for the ${puz.noun}.`
          : `Add a describing word for the ${puz.noun}.`
      };
    }

    if (puz.needPlace && puz.placeWords && puz.placeWords.length) {
      const placeHit = matchFromList(words, puz.placeWords);
      if (!placeHit.exact) {
        if (placeHit.near) {
          return { ok: false, typo: true, tip: `Almost! Check the spelling of "${placeHit.near.target}".` };
        }
        return { ok: false, tip: `Also say where the ${puz.noun} is in the scene.` };
      }
    }

    const hasCap = /^[A-Z]/.test(trimmed);
    const hasEnd = /[.!?]$/.test(trimmed);
    const formatted = (hasCap ? trimmed : trimmed.charAt(0).toUpperCase() + trimmed.slice(1)) + (hasEnd ? '' : '.');
    let polishNote = '';
    if (!hasCap && !hasEnd) polishNote = 'Brilliant! Remember a capital letter and full stop.';
    else if (!hasCap) polishNote = 'Brilliant! Remember a capital letter at the start.';
    else if (!hasEnd) polishNote = 'Brilliant! Remember a full stop at the end.';
    return { ok: true, sentence: formatted, polishNote };
  }

  function onTypeSubmit() {
    if (!P || P.mode !== 'create' || !T || T.phase !== 'build') return;
    const inp = $('typeInput');
    const raw = inp ? inp.value : T.draft;
    T.draft = raw;
    stopIdle();
    const res = evaluateTypedSentence(raw, P);
    if (res.ok) {
      P.phrase = res.sentence;
      T.polishNote = res.polishNote || '';
      playSound('place', 1);
      complete(false);
      return;
    }
    recordMiss();
    if (inp) {
      inp.classList.remove('wiggle');
      void inp.offsetWidth;
      inp.classList.add('wiggle');
      inp.focus();
    }
    tip(res.tip);
    talk(res.tip);
    armIdle();
  }

  function setCreateMode(mode) {
    if (mode !== 'tiles' && mode !== 'type') return;
    if (st.createMode === mode) return;
    st.createMode = mode;
    saveState();
    if (P && P.mode === 'create' && T && T.phase === 'build') {
      T.at = 0;
      T.filled = [];
      T.used.clear();
      T.out.clear();
      tip('');
      renderStrip();
      renderBank();
      if (mode === 'type') {
        const inp = $('typeInput');
        if (inp) inp.focus();
      }
    }
  }

  /* ---- Mode 6: Adjective Detective (Stage 8 — Word-Role Feedback + Shape Link) ---- */
  function onTok(idx, fromDemo) {
    if (!P || P.mode !== 'detective' || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    if (!fromDemo && guard) {
      const chk = guard.checkTap('tok:' + idx);
      if (!chk.ok) return;
    }
    if (T.found.has(idx) || T.checked.has(idx)) return;
    stopIdle();
    const g = gen;
    if (P.adjIndices.includes(idx)) {
      T.found.add(idx);
      playSound('place', T.found.size);
      renderStrip();
      const word = P.words[idx].replace(/[.,!?]+$/, '');
      if (T.found.size >= P.adjIndices.length) {
        return complete(fromDemo);
      }
      const say = `Yes, "${word}"! One more to find.`;
      tip(say, true);
      talk(say);
      if (!fromDemo) armIdle();
      return;
    }

    recordMiss('tok:' + idx, idx === P.nounAt ? 'picked-noun' : (P.verbs && P.verbs.includes(idx) ? 'picked-verb' : 'picked-helper'));
    T.checked.add(idx);
    renderStrip();
    const el = document.querySelector(`#strip [data-tok="${idx}"]`);
    if (el) {
      el.classList.remove('wiggle');
      void el.offsetWidth;
      el.classList.add('wiggle');
    }
    const tapped = P.words[idx].replace(/[.,!?]+$/, '');
    const nounWord = P.words[P.nounAt] ? P.words[P.nounAt].replace(/[.,!?]+$/, '') : 'thing';
    let say;
    if (idx === P.nounAt) {
      say = `"${tapped}" is the naming word.`;
    } else if (P.verbs && P.verbs.includes(idx)) {
      say = `"${tapped}" is a doing word. Find what describes the ${nounWord}.`;
    } else {
      say = `"${tapped}" is a helper word. Find what describes the ${nounWord}.`;
    }
    tip(say);
    talk(say);

    const { glowAt, autoAt } = helpThresholds(P.words.length - P.adjIndices.length);
    if (T.mistakes >= glowAt) {
      P.adjIndices.forEach((k) => {
        if (!T.found.has(k)) {
          const rEl = document.querySelector(`#strip [data-tok="${k}"]`);
          if (rEl) rEl.classList.add('hint');
        }
      });
    }
    if (T.mistakes >= autoAt) {
      setTimeout(() => {
        if (alive(g) && T.phase === 'build') {
          const next = P.adjIndices.find((k) => !T.found.has(k));
          if (next != null) onTok(next, true);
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
    tip(T.demo ? '' : jumpNote || T.polishNote || (P.challenge && !clean ? 'Well done for finishing that challenge!' : pick(PRAISE)), true);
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
    const text = P.shortPhrase || P.phrase;
    st.built.push({ t: text, ok: clean ? 1 : 0, s: SID(P.stage), d: today() });
    if (st.built.length > RULES.builtKeep) st.built.shift();
    sittingBuilt.push({ t: text, ok: clean });
    const out = ladder.result(plan || { stage: P.stage, step: P.step }, clean, meta);
    jumpNote = out.note;
    jumpSay = out.say;
  }

  /* =====================================================================
     8. OLLIE HOST, START SHOWCASE & LADDER FLOW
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

  /* Bespoke Describing Studio Start Showcase (Ollie between cycling animated Nano Banana pairs) */
  const SHOWCASE_PAIRS = [
    {
      left: { word: 'happy', spec: { item: 'dog', colour: 'brown', state: 'happy', aria: 'happy dog' } },
      right: { word: 'sleepy', spec: { item: 'dog', colour: 'brown', state: 'sleepy', aria: 'sleepy dog' } }
    },
    {
      left: { word: 'full', spec: { item: 'bucket', colour: 'blue', state: 'full', aria: 'full bucket' } },
      right: { word: 'empty', spec: { item: 'bucket', colour: 'blue', state: 'empty', aria: 'empty bucket' } }
    },
    {
      left: { word: 'hot', spec: { item: 'mug', colour: 'red', state: 'hot', aria: 'hot mug' } },
      right: { word: 'cold', spec: { item: 'mug', colour: 'red', state: 'cold', aria: 'cold mug' } }
    },
    {
      left: { word: 'wet', spec: { item: 'umbrella', colour: 'teal', state: 'wet', aria: 'wet umbrella' } },
      right: { word: 'dry', spec: { item: 'umbrella', colour: 'teal', state: 'dry', aria: 'dry umbrella' } }
    }
  ];
  let showcaseIdx = 0, showcaseTimer = 0;

  function renderShowcasePair(idx) {
    const pair = SHOWCASE_PAIRS[idx % SHOWCASE_PAIRS.length];
    const lArt = $('scLeftArt'), rArt = $('scRightArt');
    const lWord = $('scLeftWord'), rWord = $('scRightWord');
    if (!lArt || !rArt) return;
    lArt.innerHTML = DS.itemSvg(pair.left.spec);
    rArt.innerHTML = DS.itemSvg(pair.right.spec);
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
     9. OVERLAY CARDS & ALL 9 WATCH-ME DEMOS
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
    $('newBadge').textContent = mode === 'again'
      ? '👀 Watch how to do it'
      : S.introTerm
        ? '✨ New word: ADJECTIVE!'
        : '✨ New kind of puzzle!';
    $('newTitle').textContent = S.name;
    $('newLine').textContent = S.line;
    $('newKey').innerHTML = S.key.map((k) => `<span class="key-cloud">${DS.cloudSvg('cloud-ico')}${esc(k)}</span>`).join('');
    $('newSmall').textContent = mode === 'challenge'
      ? `⬆️ Challenge from stage ${stage} of ${TOP}.`
      : `Stage ${stage} of ${TOP}.`;
    show('newCard');
    owlSeq('new', [['land', 0], ['wave', 1150], ['teach', 2700]]);
    const g = ++gen;
    clearTimeout(newCardTimer);
    const introPrefix = mode === 'again'
      ? 'Watch how to do it. '
      : mode === 'challenge'
        ? 'Here is a challenge! '
        : '';
    talk(introPrefix + S.line + ' Watch me.', { who: owlHost('new') }).then(() => {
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
    colours: (n) => makePuzzle(n, 0, { item: C.COLOUR_ITEMS[0], colours: ['red', 'blue'], target: 'red', demo: true }),
    size: (n) => makePuzzle(n, 0, { group: C.SIZE_GROUPS[1], target: 'big', demo: true }),
    states: (n) => makePuzzle(n, 0, { group: C.STATE_GROUPS[0], target: 'full', demo: true }),
    transform: (n) => makePuzzle(n, 0, { entry: C.CHOOSE_ITEMS[5], choices: 2, demo: true }),
    opposites: (n) => makePuzzle(n, 0, { entry: C.OPPOSITES[4], choices: 2, veil: false, demo: true }),
    upgrade: (n) => makePuzzle(n, 0, { entry: C.SENTENCE_SLOTS[0], choices: 3, demo: true }),
    two: (n) => makePuzzle(n, 0, { entry: C.TWO_ADJ[0], grid: true, demo: true }),
    detective: (n) => makePuzzle(n, 0, { entry: C.DETECTIVE_ITEMS[0], demo: true }),
    vivid: (n) => makePuzzle(n, 0, { entry: C.VIVID_ITEMS[0], fix: false, choices: 3, demo: true }),
    compare: (n) => makePuzzle(n, 0, { entry: C.COMPARE_ITEMS[0], keepOrder: true, choices: 3, demo: true }),
    expand: (n) => makePuzzle(n, 0, { entry: C.EXPAND_ITEMS[0], extra: 0, demo: true }),
    create: (n) => makePuzzle(n, 0, { entry: C.CREATE_ITEMS[0], extra: 0, demo: true })
  };

  let demoGen = 0;
  async function fingerTo(el, dg) {
    if (!el || dg !== demoGen) return;
    const f = $('finger');
    const r = el.getBoundingClientRect();
    f.classList.add('show');
    f.style.transform = `translate(${Math.round(r.left + r.width / 2)}px, ${Math.round(r.top + r.height / 2)}px)`;
    await wait(700);
    if (dg !== demoGen) return;
    f.classList.add('press');
    await wait(200);
    f.classList.remove('press');
  }

  async function coach(text, dg) {
    if (dg !== demoGen) return;
    tip('💭 ' + text);
    await talk(text);
    await wait(220);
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
    banner('watch', '👀 Watch me', 'Just watch for a moment');
    startPuzzle(p);
    await wait(750);
    if (dg !== demoGen) return;

    if (p.mode === 'contrast' || p.mode === 'grid2') {
      const explain = p.mode === 'grid2'
        ? 'Check size and colour: the big red ball!'
        : id === 'colours'
          ? 'Red! Tap the red ball.'
          : id === 'size'
            ? 'Big! Tap the big dog.'
            : 'Full! Tap the full bucket.';
      await coach(explain, dg);
      const right = p.items.find((x) => x.ok);
      await fingerTo(document.querySelector(`#stage [data-pic="${right.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      onPicture(right.id, true);
      await wait(1300);
    } else if (p.mode === 'choose') {
      await coach('The umbrella has spots — spotty!', dg);
      const r = rightCard();
      await fingerTo(document.querySelector(`#bank [data-id="${r.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      await onCard(r.id, true);
    } else if (p.mode === 'flip') {
      await coach('Full... the opposite adjective is empty!', dg);
      const r = rightCard();
      await fingerTo(document.querySelector(`#bank [data-id="${r.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      await onCard(r.id, true);
    } else if (p.mode === 'slot') {
      await coach('The umbrella is spotty.', dg);
      const r = rightCard();
      await fingerTo(document.querySelector(`#bank [data-id="${r.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      await onCard(r.id, true);
    } else if (p.mode === 'two') {
      await coach('Size first: big!', dg);
      const r1 = rightCard();
      await fingerTo(document.querySelector(`#bank [data-id="${r1.id}"]`), dg);
      if (dg !== demoGen) return;
      await onCard(r1.id, true);
      await wait(420);
      await coach('Now colour: red!', dg);
      const r2 = rightCard();
      await fingerTo(document.querySelector(`#bank [data-id="${r2.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      await onCard(r2.id, true);
    } else if (p.mode === 'detective') {
      await coach('The red ball bounced. Red describes the ball!', dg);
      await fingerTo(document.querySelector(`#strip [data-tok="${p.adjIndices[0]}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      await onTok(p.adjIndices[0], true);
    } else if (p.mode === 'vivid') {
      await coach('Not just big — enormous! Watch it grow!', dg);
      const r = rightCard();
      await fingerTo(document.querySelector(`#bank [data-id="${r.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      await onCard(r.id, true);
    } else if (p.mode === 'compare') {
      await coach('Comparing two balls: the red ball is bigger!', dg);
      const r = rightCard();
      await fingerTo(document.querySelector(`#bank [data-id="${r.id}"]`), dg);
      if (dg !== demoGen) return;
      $('finger').classList.remove('show');
      await onCard(r.id, true);
    } else if (p.mode === 'expand') {
      const cues = ['Adjective first: muddy!', 'Naming word: dog!', 'Where is it? Under the tree!'];
      for (let k = 0; k < p.targets.length; k++) {
        await coach(cues[k] || p.targets[k], dg);
        const r = rightCard();
        await fingerTo(document.querySelector(`#bank [data-id="${r.id}"]`), dg);
        if (dg !== demoGen) return;
        await onCard(r.id, true);
        if (k < p.targets.length - 1) await wait(320);
      }
      $('finger').classList.remove('show');
    } else if (p.mode === 'create') {
      await coach('Build your own sentence with the tiles — or tap Type anytime!', dg);
      for (let k = 0; k < p.targets.length; k++) {
        const r = rightCard();
        await fingerTo(document.querySelector(`#bank [data-id="${r.id}"]`), dg);
        if (dg !== demoGen) return;
        await onCard(r.id, true);
        if (k < p.targets.length - 1) await wait(260);
      }
      $('finger').classList.remove('show');
    }

    if (dg !== demoGen) return;
    $('finger').classList.remove('show');
    await wait(380);
    if (dg !== demoGen) return;
    $('game').classList.remove('demo-on');
    banner('turn', 'Your turn!');
    tip('');
    $('bank').innerHTML = `<button type="button" class="btn-primary next-btn ready" id="turnBtn">Your turn ➜</button>`;
    setBankEmpty(false);
    talk('Now it’s your turn!');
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
    $('endTitle').textContent = `That’s ${n} puzzle${n === 1 ? '' : 's'}! 🎉`;
    $('endLine').textContent = 'Have a rest, or keep going.';
    $('realLifeTip').textContent = '👀 Try it around you: ' + pick(C.REAL_LIFE_PROMPTS);
    $('builtList').innerHTML = sittingBuilt.map((b, i) => `<button type="button" data-b="${i}">${esc(b.t)}<span class="st">${b.ok ? '⭐' : '✔'}</span></button>`).join('');
    show('endCard');
    owlAct('end', 'dance', 2600);
    talk(`That’s ${n} puzzle${n === 1 ? '' : 's'}! Have a rest, or keep going.`, { who: owlHost('end') });
    ladder.newSitting();
  }

  /* =====================================================================
     10. GENTLE IDLE NUDGE (Never adds duplicate text!)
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
      if (P.mode === 'contrast' || P.mode === 'grid2' || P.mode === 'detective') {
        const s = $('strip');
        if (s) { s.classList.remove('ask'); void s.offsetWidth; s.classList.add('ask'); }
      } else {
        const sl = document.querySelector(`#strip [data-slot="${T.at}"]`);
        if (sl) { sl.classList.remove('ask'); void sl.offsetWidth; sl.classList.add('ask'); }
      }
      const nudge = P.promptStem || P.promptIntro || P.promptSpeak;
      if (nudge) talk(nudge);
      armIdle();
    }, RULES.idleHintMs);
  }

  /* =====================================================================
     11. SINGLE SPEAKER ACTION, TOP BAR & GROWN-UPS PANEL
     ===================================================================== */
  async function onSpeak() {
    if (!P || !T || T.phase === 'preview') return;
    stopTalk();
    stopIdle();
    const g = gen;
    if (T.phase === 'done') {
      await talk(P.phrase);
      return;
    }
    const parts = promptPartsFor(P, true);
    if (P.mode === 'contrast' || P.mode === 'grid2' || P.mode === 'detective' || (P.mode === 'create' && st.createMode === 'type')) {
      await talkSeq(parts);
      armIdle();
      return;
    }
    const okPrompt = await talkSeq(parts);
    if (!okPrompt || !alive(g) || !T || T.phase !== 'build') return;
    for (const c of P.cards) {
      if (T.used.has(c.id) || T.out.has(c.id) || !alive(g)) continue;
      const el = document.querySelector(`#bank [data-id="${c.id}"]`);
      if (el) el.classList.add('lit');
      const ok = await talk(c.text);
      if (el) el.classList.remove('lit');
      if (!ok) break;
      await wait(120);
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
      const gDef = Curriculum.game('writing/describing-studio.html');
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
    drawModifierArc();
  }

  /* =====================================================================
     12. WIRING
     ===================================================================== */
  function bind() {
    $('stage').addEventListener('click', (e) => {
      const pic = e.target.closest('[data-pic]');
      if (pic) return onPicture(pic.dataset.pic);
    });
    $('bank').addEventListener('click', (e) => {
      const c = e.target.closest('.card');
      if (c && c.dataset.id) return onCard(c.dataset.id);
      if (e.target.closest('#nextBtn')) return onNext();
      if (e.target.closest('#turnBtn')) return yourTurn();
      if (e.target.closest('#typePeekBtn')) {
        if (T) {
          const inp = $('typeInput');
          if (inp) T.draft = inp.value;
          T.peekOpen = !T.peekOpen;
          renderBank();
          const inp2 = $('typeInput');
          if (inp2) inp2.focus();
        }
        return;
      }
      const pk = e.target.closest('[data-peek]');
      if (pk) {
        const inp = $('typeInput');
        if (inp) {
          const w = pk.dataset.peek;
          const cur = inp.value;
          inp.value = cur && !/\s$/.test(cur) ? cur + ' ' + w : cur + w;
          if (T) T.draft = inp.value;
          inp.focus();
        }
      }
    });
    $('bank').addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'typeForm') {
        e.preventDefault();
        onTypeSubmit();
      }
    });
    $('bank').addEventListener('input', (e) => {
      if (e.target && e.target.id === 'typeInput' && T) {
        T.draft = e.target.value;
      }
    });
    $('strip').addEventListener('click', (e) => {
      const t = e.target.closest('.tok');
      if (t) return onTok(Number(t.dataset.tok));
      const m = e.target.closest('[data-cmode]');
      if (m) return setCreateMode(m.dataset.cmode);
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
      st.seenPairs = [];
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
      if (e.key === 'Enter' && T.phase === 'done' && $('nextBtn')) {
        e.preventDefault();
        onNext();
        return;
      }
      if (T.phase === 'build' && /^[1-4]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if ((P.mode === 'contrast' || P.mode === 'grid2') && P.items[idx]) {
          e.preventDefault();
          onPicture(P.items[idx].id);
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
      Kit.loadVoicePack('adjectives/audio');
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

  /* Hook for automated testing */
  window.describingGame = {
    get state() { return ladder.state; },
    get ladder() { return ladder; },
    get own() { return st; },
    get P() { return P; },
    get T() { return T; },
    stageHeard, promptPartsFor,
    RULES, LADDER_RULES, STAGES, STAGE_LIST, SID, SNUM,
    saveState,
    loadState: () => makeLadder(),
    makePuzzle, startPuzzle, nextPuzzle, play,
    moveToStage: (n) => ladder.moveTo(n),
    runDemo, showEnd, onPicture, onCard, onTok, rightCard,
    drawModifierArc, evaluateTypedSentence, setCreateMode,
    set fast(v) { FAST = !!v; },
    get fast() { return FAST; },
    stopDemo, hideCards
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
