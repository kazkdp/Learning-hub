/* Sentence Studio – the game (17 Nov 2026; second course 22 Dec 2026).
   Teaching idea: Colourful Semantics. A sentence answers questions about a picture, in order:
   Who? (orange) → What doing? (yellow) → What? (green) → Where? (blue). The child taps the cards in order and
   finishes with the full stop, which is a card of its own so it is learned that it always goes last.
   14 stages, one new thing each; inside a stage help fades step by step. Moving on needs about 80%.
   Kas (22 Dec 2026): sentences are one of the hardest things to get right, so lots of practice and no rushing:
   about 25 sentences a stage even when every one is right (RULES.ladder), from the big list in maker.js.
   The same thing is practised in different ways: build it, make it longer, which picture is it, is it finished,
   fill the gap, fix it, put a story in order. "Make it happen" is free: the child chooses the cards and the
   picture does what the sentence says. No wrong answers, no stars.
   Stages have ids (who, whole, what, …) so new ones can be slotted in later without breaking saved progress.
   The order follows school order, stretched out for autistic children: concrete, picture-led steps first,
   anything abstract much later (RULES.md §4).
   When a sentence is finished it is read back once and play moves on by itself after about 2 seconds.
   No facts after each sentence: Kas found they pulled the child away from building it (22 Nov 2026). */
(function () {
  'use strict';

  const ART = window.SBArt, C = window.SB_CONTENT, M = window.SB_MAKER;
  const { SCENES, NO_DISTRACT, PLACE_GROUP, DOING_GROUP } = C;

  /* =====================================================================
     1. RULES – this game's own numbers. How it moves on (steps, stages, 80%, challenges, reviews,
        warm-ups, sittings of 10) is the hub's ladder, the same in every game: kit/ladder.js.
     ===================================================================== */
  const RULES = {
    autoAfter: 5,         // wrong taps on one box before the right card moves in by itself
    glowAfter: 3,         // wrong taps on one box before the right card glows
    idleHintMs: 12000,
    tapLockMs: 700,       // taps are ignored this long after a miss, so tapping everything doesn't work
    autoNextMs: 2200,     // a finished sentence stays this long after it is read back, then the next one comes
    recentKeep: 60,
    recentKeys: 6,        // the same action doesn't come back within this many sentences
    builtKeep: 40,
    sayEvery: 3,          // after every 3rd finished sentence: a quiet moment to say it
    sayMs: 3600,
    course: 2,            // the second course (22 Dec 2026) starts everyone at stage 1; stars are kept
    // Slower than the hub's usual numbers on purpose (Kas: "far too short and rushes")
    ladder: { upFirst: 4, upWindow: 6, upNeed: 5, fastTop: 8 }
  };

  const ROLE = { o: 'who', y: 'doing', g: 'what', b: 'where', k: 'join', r: 'why' };
  const LABEL = { who: 'Who?', doing: 'What doing?', what: 'What?', where: 'Where?', join: 'Joining word', why: 'Why?' };
  /* help: 0 coloured cards and boxes, 1 coloured boxes and plain cards, 2 all plain. extra: cards that don't fit.
     which: some sentences become "Which picture is it?"; stretch: some start half built ("Make it longer").
     settled: harder ideas are never jumped into. The others can be, but only while the child's level is being found. */
  const STAGE_LIST = [
    { id: 'who', name: 'Who and doing', skill: 'Who and doing', mode: 'chunk', key: ['who', 'doing'],
      line: 'Who is it? What are they doing? Put the cards in order, then finish with a full stop.',
      steps: [
        { help: 0, extra: 0, form: 'a', note: 'coloured cards and boxes, with pictures' },
        { help: 0, extra: 1, form: 'a', note: 'coloured, plus one card that doesn’t match the picture' },
        { help: 1, extra: 1, form: 'a', which: true, note: 'coloured boxes, plain cards, one that doesn’t match' },
        { help: 2, extra: 1, form: 'a', which: true, note: 'plain boxes and cards, one that doesn’t match' },
        { help: 2, extra: 2, form: 'a', which: true, note: 'plain, plus two cards that don’t match' }] },
    // A sentence needs WHO and DOING. Without this a child can lay cards in order and still not know what a sentence is.
    { id: 'whole', name: 'Is it finished?', skill: 'Whole sentences', mode: 'pick', key: ['who', 'doing'],
      line: 'A finished sentence tells us WHO and what they are DOING. Find the one that is finished.',
      steps: [
        { help: 0, opts: 2, frag: 'one', note: 'a finished sentence or just one part, coloured' },
        { help: 0, opts: 2, frag: 'two', note: 'a finished sentence or two parts with something missing, coloured' },
        { help: 2, opts: 2, frag: 'two', note: 'the same without colours' },
        { help: 2, opts: 3, frag: 'mix', note: 'one finished sentence out of three' },
        { help: 2, opts: 3, frag: 'long', note: 'a short finished sentence and two longer ones that aren’t' }] },
    { id: 'what', name: 'Adding what', skill: 'Adding what', mode: 'chunk', key: ['who', 'doing', 'what'],
      line: 'Now say WHAT they are doing it to. Who? What doing? What?',
      steps: [
        { help: 0, extra: 0, form: 'b', note: 'coloured cards and boxes, with pictures' },
        { help: 0, extra: 1, form: 'b', stretch: true, note: 'coloured, plus one card that doesn’t match the picture' },
        { help: 1, extra: 1, form: 'b', which: true, stretch: true, note: 'coloured boxes, plain cards, one that doesn’t match' },
        { help: 2, extra: 1, form: 'b', which: true, stretch: true, note: 'plain boxes and cards, one that doesn’t match' },
        { help: 2, extra: 2, form: 'b', which: true, stretch: true, note: 'plain, plus two cards that don’t match' }] },
    // The same three cards in another order mean something else, so the picture has to be used.
    { id: 'order', name: 'Who is chasing?', skill: 'Who does it', mode: 'chunk', key: ['who', 'doing', 'who'], settled: true,
      line: 'Rex is chasing Milo. Milo is chasing Rex. The one who does it goes first!',
      steps: [
        { help: 0, extra: 0, form: 'order', note: 'two names, the one doing it goes first; coloured' },
        { help: 1, extra: 0, form: 'order', which: true, note: 'coloured boxes, plain cards' },
        { help: 1, extra: 1, form: 'order', which: true, note: 'coloured boxes, plus a card that doesn’t match' },
        { help: 2, extra: 1, form: 'order', which: true, note: 'plain, plus a card that doesn’t match' },
        { help: 2, extra: 2, form: 'order', which: true, note: 'plain, plus two cards that don’t match' }] },
    { id: 'where', name: 'Adding where', skill: 'Adding where', mode: 'chunk', key: ['who', 'doing', 'what', 'where'],
      line: 'Now say WHERE it is happening. Who? What doing? What? Where?',
      steps: [
        { help: 0, extra: 0, form: 'c3', note: 'who, doing and where; coloured, with pictures' },
        { help: 0, extra: 1, form: 'c3', stretch: true, note: 'coloured, plus one card that doesn’t match' },
        { help: 1, extra: 1, form: 'c4', which: true, stretch: true, note: 'four parts; coloured boxes, plain cards, one that doesn’t match' },
        { help: 2, extra: 1, form: 'c', which: true, stretch: true, note: 'plain boxes and cards, one that doesn’t match' },
        { help: 2, extra: 2, form: 'c', which: true, stretch: true, note: 'plain, plus two cards that don’t match' }] },
    // In, on, under (22 Nov 2026): the picture shows the position; the wrong card is the same place with the wrong word.
    { id: 'pos', name: 'In, on, under', skill: 'In, on, under', mode: 'chunk', key: ['who', 'doing', 'where'],
      line: 'Look where they are. IN, ON or UNDER? The picture shows you.',
      steps: [
        { help: 0, extra: 0, form: 'pos', note: 'in, on or under; coloured, with pictures' },
        { help: 0, extra: 1, form: 'pos', note: 'coloured, plus the same place with the wrong word (in, on or under)' },
        { help: 1, extra: 1, form: 'pos', which: true, note: 'coloured boxes, plain cards, plus the wrong position' },
        { help: 2, extra: 1, form: 'pos', which: true, note: 'plain boxes and cards, plus the wrong position' },
        { help: 2, extra: 2, form: 'pos', which: true, note: 'plain, plus the wrong position and another card' }] },
    // Joining with "and" on its own (22 Nov 2026): two people first (Leo and Maya are…), then two whole parts.
    { id: 'and', name: 'Joining with and', skill: 'Joining words', mode: 'chunk', key: ['who', 'join', 'doing'],
      line: 'AND joins two parts together. Leo AND Maya are dancing.',
      steps: [
        { help: 0, extra: 0, form: 'and2', note: 'two names joined with “and”, coloured (either name can go first)' },
        { help: 1, extra: 1, form: 'and2', note: 'two names, coloured boxes, one card that doesn’t match' },
        { help: 0, extra: 0, form: 'and5', note: 'two whole parts joined with “and”, coloured' },
        { help: 1, extra: 1, form: 'and', note: 'any “and” sentence, coloured boxes, one card that doesn’t match' },
        { help: 2, extra: 1, form: 'and', note: 'plain boxes and cards, one card that doesn’t match' }] },
    // The little words get lost first in autistic children's sentences, so they get a stage of their own.
    { id: 'little', name: 'Little words', skill: 'Little words', mode: 'gap', key: [], settled: true,
      line: 'Little words hold a sentence together. One is missing. Which one is it?',
      steps: [
        { gaps: ['is', 'and'], opts: 2, note: '“is” and “and”' },
        { gaps: ['prep'], opts: 2, note: '“in”, “on” and “under”, from the picture' },
        { gaps: ['a'], opts: 2, note: '“a” and “an”' },
        { gaps: ['be'], opts: 2, note: '“is” and “are”' },
        { gaps: ['is', 'and', 'prep', 'a', 'be'], opts: 3, note: 'all of them, three to choose from' }] },
    { id: 'many', name: 'More than one', skill: 'More than one', mode: 'chunk', key: ['who', 'doing'], settled: true,
      line: 'One duck IS swimming. Two ducks ARE swimming. Count them first!',
      steps: [
        { help: 0, extra: 0, form: 'many', note: 'one, two, three or four; coloured' },
        { help: 0, extra: 1, form: 'many', wrong: ['num'], which: true, note: 'coloured, plus the wrong number' },
        { help: 1, extra: 1, form: 'many', wrong: ['be'], note: 'coloured boxes, plus the wrong “is” or “are”' },
        { help: 2, extra: 1, form: 'many', wrong: ['num', 'be'], which: true, note: 'plain, one card that doesn’t match' },
        { help: 2, extra: 2, form: 'many', wrong: ['num', 'be'], which: true, note: 'plain, the wrong number and the wrong “is” or “are”' }] },
    { id: 'word', name: 'Word by word', skill: 'Word by word', mode: 'word', key: [],
      line: 'Now build it one word at a time. A sentence starts with a capital letter and ends with a full stop.',
      steps: [
        { help: 0, extra: 0, form: 'a', note: '3 to 4 words, coloured' },
        { help: 1, extra: 0, form: 'b', note: '4 to 6 words, plain' },
        { help: 1, extra: 1, form: 'b', note: '4 to 6 words, plus one extra word' },
        { help: 2, extra: 1, form: 'c', note: '5 to 8 words, plus one extra word' },
        { help: 2, extra: 2, form: 'any', note: 'any kind of sentence so far, plus two extra words' }] },
    { id: 'ask', name: 'Asking questions', skill: 'Asking questions', mode: 'word', key: [], settled: true,
      line: 'WHO asks about a person. WHERE asks about a place. A question ends with a question mark.',
      steps: [
        { q: 'answer', help: 0, note: 'read the question, tap the answer (coloured)' },
        { q: 'answer', help: 2, note: 'read the question, tap the answer (plain)' },
        { q: 'start', help: 2, note: 'look at the answer and choose the question word' },
        { q: 'build', ask: 1, help: 1, extra: 0, note: 'build the whole question' },
        { q: 'build', ask: 0.6, help: 2, extra: 1, note: 'questions and telling sentences mixed: ? or .' }] },
    // Saying why, the first of the "still concrete" stages: the reason is always in the picture. Never jumped into.
    { id: 'because', name: 'Saying why', skill: 'Saying why', mode: 'chunk', key: ['who', 'doing', 'join', 'why'], settled: true,
      line: 'BECAUSE tells us WHY. Look at the picture to find the reason.',
      steps: [
        { help: 0, extra: 0, form: 'because', note: '“because” and a reason you can see, coloured' },
        { help: 0, extra: 1, form: 'because', note: 'coloured, plus a reason that doesn’t fit the picture' },
        { help: 1, extra: 1, form: 'because', stretch: true, note: 'coloured boxes, plain cards, plus a reason that doesn’t fit' },
        { help: 2, extra: 1, form: 'because', stretch: true, note: 'plain, plus a reason that doesn’t fit' },
        { help: 2, extra: 2, form: 'because', stretch: true, note: 'plain, plus two cards that don’t fit' }] },
    { id: 'detect', name: 'Sentence detective', skill: 'Fixing sentences', mode: 'fix', key: [], settled: true,
      line: 'Each sentence has ONE mistake. Find it and tap it to fix it!',
      steps: [
        { mistakes: ['stop'], check: true, note: 'a missing full stop' },
        { mistakes: ['stop', 'cap'], check: true, note: 'a missing full stop or capital letter at the start' },
        { mistakes: ['stop', 'cap', 'name'], check: true, note: '+ names without a capital letter' },
        { mistakes: ['cap', 'name', 'be'], check: false, note: '+ “is” where it should be “are”' },
        { mistakes: ['stop', 'cap', 'name', 'be', 'mark', 'swap'], check: false, note: '+ the wrong end mark, or two words swapped' }] },
    { id: 'story', name: 'First, next, last', skill: 'Telling a story', mode: 'story', key: [], settled: true,
      line: 'Sentences can tell a story. What happens first? What happens next? What happens last?',
      steps: [
        { pics: 2, extra: 0, note: 'two pictures: first and next' },
        { pics: 3, extra: 0, note: 'three pictures: first, next, last' },
        { pics: 3, extra: 1, note: 'three pictures, plus a sentence that doesn’t belong' },
        { pics: 3, extra: 2, note: 'three pictures, plus two sentences that don’t belong' }] }
  ];
  // Read by the ladder each time it needs it (kit/ladder.js `hard`): peeks ahead only while his level is being found.
  STAGE_LIST.forEach((S) => Object.defineProperty(S, 'noJump', { enumerable: true, get: () => !!S.settled || !(ladder && ladder.state.placing) }));
  const STAGES = {};
  STAGE_LIST.forEach((S, i) => { STAGES[i + 1] = S; });
  const TOP = STAGE_LIST.length;
  const SID = (n) => (STAGES[n] ? STAGES[n].id : '');
  const SNUM = (id) => STAGE_LIST.findIndex((S) => S.id === id) + 1;   // 0 if unknown
  const NAMES = ['Leo', 'Maya', 'Milo', 'Rex', 'Ollie'];

  /* =====================================================================
     2. SMALL HELPERS
     ===================================================================== */
  const $ = (id) => document.getElementById(id);
  const esc = (s) => (window.Kit ? Kit.esc(s) : String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rand(a.length)];
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const uc = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function setting(name, value) {
    if (!window.Kit) return arguments.length > 1 ? value : undefined;
    return arguments.length > 1 ? Kit.setting(name, value) : Kit.setting(name);
  }
  let FAST = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, FAST ? Math.min(ms, 15) : ms));
  const parse = (str) => String(str).split('|').map((c) => ({ role: ROLE[c.charAt(0)] || 'plain', text: c.slice(2).trim() }));
  const words = (parts) => { const out = []; parts.forEach((p) => p.text.split(' ').forEach((w) => out.push({ role: p.role, text: w }))); return out; };
  const qWords = (q) => q.replace(/[?.!]\s*$/, '').split(' ').map((w) => ({ role: 'plain', text: w }));
  const sentenceText = (parts, end) => parts.map((p) => p.text).join(' ') + end;

  /* =====================================================================
     3. TALKING – en-GB voice; questions he builds in a younger voice
     ===================================================================== */
  let voice = null;
  function pickVoice() {
    // One voice for the whole hub: the kit's (RULES.md §2.7). The lines below are only for a preview without the kit.
    if (window.Kit && Kit.voice) { voice = Kit.voice(); return; }
    if (!('speechSynthesis' in window)) return;
    const vs = window.speechSynthesis.getVoices() || [];
    voice = vs.find((v) => /en-GB/i.test(v.lang) && /female|libby|sonia|hazel|serena|google uk english female/i.test(v.name)) ||
      vs.find((v) => /en-GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); try { window.speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
  const voiceOn = () => setting('readAloud') !== false;
  const soundsOn = () => setting('sounds') !== false;
  let talkGen = 0;
  const keepU = [];
  let talker = null;   // a character whose mouth moves while the voice talks
  function speakable(t) {
    return String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}️‍]/gu, '').replace(/\s+/g, ' ').trim();
  }
  const speaking = () => {
    try {
      if (FAST) return false;
      if (window.Kit && typeof Kit.isSpeaking === 'function' && Kit.isSpeaking()) return true;
      return 'speechSynthesis' in window && window.speechSynthesis.speaking;
    } catch (e) { return false; }
  };
  function stopTalk() {
    talkGen++;
    try {
      if (window.Kit && typeof Kit.stopSpeaking === 'function') Kit.stopSpeaking();
      else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) {}
    if (talker) talker.talking = false;
  }
  function talk(text, opts) {
    opts = opts || {};
    const clean = speakable(text);
    const readMs = Math.max(700, clean.length * 55);
    if (!clean) return Promise.resolve();
    const who = opts.who || null;
    if (FAST || !voiceOn()) return wait(FAST ? 10 : Math.min(readMs, 2600));
    const my = ++talkGen;
    return new Promise((resolve) => {
      let done = false, guard = null, started = false;
      const finish = () => { if (done) return; done = true; clearTimeout(guard); if (who) who.talking = false; resolve(my === talkGen); };
      const onStart = () => {
        started = true;
        if (who && my === talkGen) { talker = who; who.talking = true; }
        clearTimeout(guard);
        guard = setTimeout(finish, readMs * 2 + 2500);
      };
      try {
        if (window.Kit && typeof Kit.playVoice === 'function') {
          const ok = Kit.playVoice(clean, { rate: opts.rate || 0.9, pitch: opts.pitch || 1, onstart: onStart, onend: finish });
          if (ok) {
            guard = setTimeout(() => { if (!started) finish(); }, 2500);
            return;
          }
        }
        if (!('speechSynthesis' in window)) { setTimeout(finish, Math.min(readMs, 2600)); return; }
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        if (voice) u.voice = voice;
        u.lang = (voice && voice.lang) || 'en-GB';
        u.rate = opts.rate || 0.9;
        u.pitch = opts.pitch || 1;
        u.onstart = onStart;
        u.onend = finish;
        u.onerror = () => { if (started) finish(); else setTimeout(finish, Math.min(readMs, 2600)); };
        keepU.push(u); if (keepU.length > 6) keepU.shift();
        window.speechSynthesis.speak(u);
        guard = setTimeout(() => { if (!started) { try { window.speechSynthesis.cancel(); } catch (e) {} setTimeout(finish, Math.min(readMs, 2200)); } }, 2200);
      } catch (e) { finish(); }
    });
  }
  const sayMark = (m) => (m === '?' ? 'question mark' : 'full stop');

  /* =====================================================================
     4. SAVED PROGRESS – the ladder keeps where he is (by stage id, through Stars.save);
        the game adds its own: the pictures seen lately and the sentences he built.
     ===================================================================== */
  const TAGS = { first: 'first stages', always: 'always', off: 'off' };   // when the name tags are shown
  const st = { recent: [], keys: [], built: [], kinds: [], freeN: 0, met: false, tags: 'first' };
  var ladder = null;   // var: the stage list above asks for it while it is being made
  let sittingBuilt = [], started = false, freeDone = false, sayCount = 0;
  /* The first course (9 stages, before 22 Dec 2026) is not carried over: Kas asked for much more practice, so everyone
     starts the second course at stage 1. A child who can already do it moves through quickly while the level is found. */
  const store = {
    load() { const s = window.Stars && Stars.load ? Stars.load() : null; return s && s.course === RULES.course ? s : null; },
    save(d) { if (window.Stars && Stars.save) Stars.save(d); }
  };
  function makeLadder() {
    ladder = Ladder.create({
      stages: STAGE_LIST, storage: store, rules: RULES.ladder,
      words: { item: 'sentence', items: 'sentences', expert: 'Sentence Expert' },
      keep: {
        save: () => ({ course: RULES.course, recent: st.recent, built: st.built.slice(-RULES.builtKeep), kinds: st.kinds, freeN: st.freeN, met: st.met, tags: st.tags }),
        load: (s) => { if (Array.isArray(s.recent)) st.recent = s.recent.slice(-RULES.recentKeep); if (Array.isArray(s.built)) st.built = s.built.slice(-60); if (Array.isArray(s.kinds)) st.kinds = s.kinds.map(String); st.freeN = Number(s.freeN) || 0; st.met = !!s.met; if (TAGS[s.tags]) st.tags = s.tags; }
      },
      onChange: () => updateTop()
    });
  }
  const saveState = () => ladder.save();

  /* =====================================================================
     5. MAKING A PUZZLE
     ===================================================================== */
  const isTwo = (t) => /^o [^|]+\|k and\|o /.test(t);   // two names: Leo and Maya are…
  const andOf = (s) => s.n || (s.j && s.j.includes('|k and|') && s.j);
  const FORM = {
    a: (s) => s.a, b: (s) => s.b, c: (s) => s.c,
    c3: (s) => s.c && parse(s.c).length === 3 && s.c, c4: (s) => s.c && parse(s.c).length === 4 && s.c,
    order: (s) => s.order, many: (s) => s.many,
    pos: (s) => s.p && s.px && s.p,
    and: andOf,
    and2: (s) => { const t = andOf(s); return t && isTwo(t) && t; },
    and5: (s) => { const t = andOf(s); return t && !isTwo(t) && t; },
    // The reason has to be something the picture shows. "Because he is tired" has to be guessed, so it is left out.
    because: (s) => s.j && s.j.includes('k because') && s.jx && (s.see || !/\|r (he|she|they)\b/.test(s.j)) && s.j,
    any: (s) => s.many || s.order || s.p || s.c || s.b
  };
  const pools = {};
  const scenesFor = (f) => pools[f] || (pools[f] = SCENES.filter((s) => FORM[f](s)));
  /* Choose an action first, then one of its pictures, so an action with many pictures doesn't come up all the time. */
  const keyOf = (s) => s.key || s.id.replace(/^t-/, '');
  function fresh(list) {
    const free = list.filter((s) => !st.recent.includes(s.id)), use = free.length ? free : list;
    const by = new Map();
    use.forEach((s) => { const k = keyOf(s); if (!by.has(k)) by.set(k, []); by.get(k).push(s); });
    const keys = [...by.keys()], open = keys.filter((k) => !st.keys.includes(k));
    return pick(by.get(pick(open.length ? open : keys)));
  }
  function remember(sc) {
    st.recent = st.recent.filter((r) => r !== sc.id).concat(sc.id).slice(-RULES.recentKeep);
    st.keys = st.keys.concat(keyOf(sc)).slice(-RULES.recentKeys);
  }
  // Every chunk of every scene, by role (to choose cards that don't fit the picture)
  const POOL = { who: [], doing: [], what: [], where: [] };
  SCENES.forEach((s) => ['a', 'b', 'c', 'j', 'n'].forEach((k) => { if (s[k]) parse(s[k]).forEach((p) => { if (POOL[p.role] && !POOL[p.role].some((q) => q.text === p.text)) POOL[p.role].push({ text: p.text, from: s.id }); }); }));
  function sceneTexts(sc) {
    const t = new Set();
    ['a', 'b', 'c', 'j', 'n', 'p'].forEach((k) => { if (sc[k]) parse(sc[k]).forEach((p) => t.add(p.text.toLowerCase())); });
    (sc.also || []).forEach((x) => t.add(x.toLowerCase()));
    if (/milo/i.test(sc.id) || /Milo/.test(sc.j || '')) t.add('milo');
    if (sc.id === 'maya-laugh') t.add('milo');
    return t;
  }
  function chunkExtras(sc, parts, n, form, o) {
    o = o || {};
    const out = [], used = sceneTexts(sc);
    // In, on, under: the wrong card is the same place with the wrong position word
    if (form === 'pos' && n > 0 && sc.px) shuffle(sc.px).slice(0, n).forEach((t) => out.push({ role: 'where', text: t }));
    // More than one: the wrong number, or the wrong "is" or "are"
    if (form === 'many') return shuffle(o.wrong || ['num', 'be']).slice(0, n).map((k) => parse(sc.manyx[k])[0]);
    // Who does it: another name, or another doing word
    if (form === 'order') {
      const names = parts.map((p) => p.text);
      const cards = [{ role: 'who', text: pick(NAMES.filter((x) => !names.includes(x))) }, { role: 'doing', text: pick(Object.keys(M.ORDER).filter((v) => v !== sc.pair.verb).map((v) => 'is ' + v)) }];
      return shuffle(cards).slice(0, n);
    }
    if (out.length >= n) return out;
    const plural = parts.some((p) => p.role === 'doing' && /^are\b/.test(p.text));
    const roles = shuffle(parts.filter((p) => ['who', 'doing', 'what', 'where'].includes(p.role) && !(p.role === 'who' && (plural || parts.filter((q) => q.role === 'who').length > 1))));
    if (n > 0 && sc.jx && parts.some((p) => p.role === 'why')) out.push({ role: 'why', text: sc.jxs ? pick(sc.jxs) : parse(sc.jx)[0].text });
    for (const p of roles) {
      if (out.length >= n) break;
      let pool = POOL[p.role].filter((q) => q.from !== sc.id && !used.has(q.text.toLowerCase()) && !NO_DISTRACT.includes(q.text));
      if (p.role === 'where') pool = pool.filter((q) => !PLACE_GROUP[p.text] || PLACE_GROUP[q.text] !== PLACE_GROUP[p.text]);
      if (p.role === 'doing') pool = pool.filter((q) => (!DOING_GROUP[p.text] || DOING_GROUP[q.text] !== DOING_GROUP[p.text]) && q.text.split(' ')[0] === p.text.split(' ')[0] && q.text.split(' ').length === p.text.split(' ').length);
      if (p.role === 'who') { pool = pool.filter((q) => !/ and /.test(q.text) && q.text !== 'The leaves'); if (Math.random() < 0.6) pool = pool.filter((q) => NAMES.includes(q.text)); }
      if (!pool.length) continue;
      const q = pick(pool);
      out.push({ role: p.role, text: q.text });
      used.add(q.text.toLowerCase());
    }
    return out;
  }
  function wordExtras(sc, ws, n) {
    const out = [], have = new Set(ws.map((w) => w.text));
    const first = ws[0].text;
    const tries = shuffle(['twin', 'who', 'doing', 'what', 'doing', 'what']);
    for (const kind of tries) {
      if (out.length >= n) break;
      if (kind === 'twin') {
        if (!NAMES.includes(first) && !have.has(lc(first)) && /^[A-Z]/.test(first)) { out.push({ role: 'plain', text: lc(first), twin: true }); have.add(lc(first)); }
        continue;
      }
      const role = kind;
      const pool = POOL[role].filter((q) => q.from !== sc.id && !NO_DISTRACT.includes(q.text));
      const used = sceneTexts(sc);
      for (const q of shuffle(pool)) {
        if (used.has(q.text.toLowerCase())) continue;
        const w = role === 'who' ? (q.text.startsWith('The ') ? q.text.slice(4) : q.text) : q.text.split(' ').pop();
        if (!w || have.has(w) || have.has(uc(w)) || have.has(lc(w)) || w.length < 3) continue;
        out.push({ role, text: role === 'who' && !NAMES.includes(w) ? lc(w) : w });
        have.add(w);
        break;
      }
    }
    return out;
  }

  let cardSeq = 0;
  function cardsFor(parts, extras, ends) {
    const list = parts.map((p) => ({ id: 'c' + (++cardSeq), text: p.text, role: p.role, kind: 'part' }))
      .concat(extras.map((p) => ({ id: 'c' + (++cardSeq), text: p.text, role: p.role, kind: 'extra' })))
      .concat(ends.map((m) => ({ id: 'c' + (++cardSeq), text: m, role: 'plain', kind: 'end' })));
    // shuffle, but never in the sentence's own order and never with the right first card first
    for (let t = 0; t < 30; t++) {
      const s = shuffle(list);
      const inOrder = s.filter((c) => c.kind === 'part').every((c, i) => c.text === parts[i].text);
      if ((s[0].text !== parts[0].text || list.length < 3) && !(inOrder && parts.length > 1)) return s;
    }
    return list.slice().reverse();
  }


  /* "Leo and Maya are waving" is just as right as "Maya and Leo are waving", so both orders count
     (until 22 Dec 2026 the second one was marked wrong). The same for two whole parts joined with "and". */
  function otherOrder(parts) {
    const j = parts.findIndex((p) => p.role === 'join' && p.text === 'and'), whos = parts.filter((p) => p.role === 'who');
    if (j < 0 || whos.length !== 2 || !whos.every((p) => NAMES.includes(p.text))) return null;
    if (j === 1) return [parts[2], parts[1], parts[0]].concat(parts.slice(3));
    const a = parts.slice(0, j), b = parts.slice(j + 1);
    return a.length === b.length && a.every((p, i) => p.role === b[i].role) ? b.concat(parts[j], a) : null;
  }
  const common = (stage, step, sc, flags) => ({
    stage, step, scene: sc, sid: STAGES[stage].id, skill: STAGES[stage].skill, mode: STAGES[stage].mode, end: '.', help: 0, answer: '',
    warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
  });
  const givenCard = (p, i) => ({ id: 'g' + i, text: p.text, role: p.role, kind: 'part', given: true });
  const endGiven = (m) => ({ id: 'gend', text: m, role: 'plain', kind: 'end', given: true });

  function makePuzzle(stage, step, flags) {
    flags = flags || {};
    const SG = STAGES[stage], L = SG.steps[Math.min(step, SG.steps.length - 1)];
    if (SG.mode === 'fix') return makeFix(stage, step, L, flags);
    if (SG.mode === 'pick') return makeWhole(stage, step, L, flags);
    if (SG.mode === 'gap') return makeGap(stage, step, L, flags);
    if (SG.mode === 'story') return makeStory(stage, step, L, flags);
    if (SG.id === 'ask') return makeAsk(stage, step, L, flags);
    const f = flags.form || L.form;
    const kind = flags.kind || (flags.demo || flags.warm ? 'build' : L.which && Math.random() < 0.25 ? 'which' : L.stretch && Math.random() < 0.25 ? 'stretch' : 'build');
    if (kind === 'which') { const w = makeWhich(stage, step, f, flags); if (w) return w; }
    const sc = flags.scene || fresh(scenesFor(f));
    let parts = parse(FORM[f](sc) || sc.a || sc.b);
    if (SG.mode === 'word') parts = words(parts);
    const help = flags.help != null ? flags.help : L.help, nExtra = flags.extra != null ? flags.extra : L.extra;
    const P = Object.assign(common(stage, step, sc, flags), {
      kind: 'build', parts, help, sameWho: SG.id === 'order',
      cardColour: help === 0, slotColour: SG.mode === 'chunk' ? help <= 1 : help === 0,
      labels: SG.mode === 'chunk' && help <= 1, icons: help === 0 && SG.mode === 'chunk', ask: help === 0
    });
    const alt = SG.mode === 'chunk' && otherOrder(parts);
    P.alts = alt ? [parts, alt] : [parts];
    if (kind === 'stretch') {
      // Make it longer: the start is there, the last part is chosen from three
      const last = parts[parts.length - 1];
      P.given = parts.slice(0, -1).map(givenCard);
      P.stretch = true;
      const more = last.role === 'why' ? [] : chunkExtras(sc, [last], 1, f).concat(chunkExtras(sc, [last], 1, f));
      const ex = last.role === 'why' ? (sc.jxs || [parse(sc.jx)[0].text]).map((t) => ({ role: 'why', text: t })) : more;
      P.cards = cardsFor([last], ex.filter((e, i) => ex.findIndex((q) => q.text === e.text) === i), ['.']);
      return P;
    }
    P.cards = cardsFor(parts, SG.mode === 'word' ? wordExtras(sc, parts, nExtra) : chunkExtras(sc, parts, nExtra, f, { wrong: L.wrong }), ['.']);
    return P;
  }

  /* ---------- Is it finished? One whole sentence, and parts with something missing ---------- */
  function makeWhole(stage, step, L, flags) {
    const long = L.frag === 'long';
    const sc = flags.scene || fresh(scenesFor('c').filter((s) => { const c = parse(s.c); return c[0].role === 'who' && c[1] && c[1].role === 'doing' && c[c.length - 1].role === 'where' && c.length <= 4 && (!long || s.a); }));
    const c = parse(sc.c), who = c[0], doing = c[1], where = c[c.length - 1], what = c.length === 4 ? c[2] : null;
    const act = what ? [doing, what] : [doing];
    const short = sc.a ? parse(sc.a) : [who].concat(act);
    const up = (ps) => ps.map((p) => Object.assign({}, p));
    const NOWHO = `Not finished. It doesn’t say WHO.`, whoL = /^The /.test(who.text) ? lc(who.text) : who.text;
    const NODO = `Not finished. What ${doing.text.split(' ')[0]} ${whoL} doing?`;
    const one = [{ parts: [who], why: NODO }, { parts: act, why: NOWHO }, { parts: [where], why: 'Not finished. WHO is there? What are they doing?' }];
    const two = [{ parts: act.concat(where), why: NOWHO }, { parts: [who, where], why: NODO }];
    const frags = L.frag === 'one' ? one : L.frag === 'mix' ? one.concat(two) : two;
    const right = long ? short : Math.random() < 0.5 ? short : c;
    const opts = shuffle([{ ok: true, parts: up(right) }].concat(shuffle(frags).slice(0, L.opts - 1))).map((x) => Object.assign(x, { id: 'c' + (++cardSeq), role: 'plain', text: x.parts.map((p) => p.text).join(' ') }));
    return Object.assign(common(stage, step, sc, flags), { kind: 'pick', parts: up(right), help: L.help, cardColour: L.help === 0, opts, ask1: 'Which one is finished?', tapSay: 'Tap the finished sentence.' });
  }

  /* ---------- Little words: one is missing ---------- */
  const PREPS = ['in', 'on', 'under'];
  const GAP = {
    is: { from: 'a', at: (w) => w === 'is', wrong: () => ['and', 'in'], tip: 'Say it slowly. Leave a gap where the word is missing.' },
    and: { from: 'and2', at: (w) => w === 'and', wrong: () => ['is', 'on'], tip: 'Which word joins the two names?' },
    prep: { from: 'pos', at: (w) => PREPS.includes(w), wrong: (w, sc) => { const x = sc.px[0].split(' ')[0]; return [x, PREPS.find((p) => p !== w && p !== x)]; }, tip: 'Look at the picture. In, on or under?' },
    a: { from: 'b', at: (w) => w === 'a' || w === 'an', wrong: (w) => [w === 'a' ? 'an' : 'a', 'is'], tip: 'We say AN before a, e, i, o and u. An apple. A ball.' },
    be: { from: 'beAny', at: (w) => w === 'is' || w === 'are', wrong: (w) => [w === 'is' ? 'are' : 'is', 'and'], tip: 'One: is. More than one: are.' }
  };
  FORM.beAny = (s) => (s.many ? s.many : s.n && isTwo(s.n) ? s.n : s.key && s.a);
  function makeGap(stage, step, L, flags) {
    const type = flags.gap || pick(L.gaps), G = GAP[type];
    let list = scenesFor(G.from);
    if (type === 'is') list = list.filter((s) => / is /.test(s.a.replace('|y', '')));
    if (type === 'a') { const an = Math.random() < 0.5; list = list.filter((s) => (an ? /\|g an /.test(s.b) : /\|g a /.test(s.b))); }
    if (type === 'be' && !flags.scene) { const two = Math.random() < 0.5; list = list.filter((s) => /\bare\b/.test(FORM.beAny(s)) === two); }
    const sc = flags.scene || fresh(list), parts = words(parse(FORM[G.from](sc)));
    const at = parts.findIndex((p) => G.at(p.text)), w = parts[at].text;
    return Object.assign(common(stage, step, sc, flags), {
      kind: 'build', gap: type, gapTip: G.tip, mode: 'word', parts, alts: [parts], help: 2,
      given: parts.map((p, i) => (i === at ? null : givenCard(p, i))).concat(endGiven('.')),
      cards: shuffle([{ id: 'c' + (++cardSeq), text: w, role: 'plain', kind: 'part' }].concat(G.wrong(w, sc).slice(0, L.opts - 1).map((t) => ({ id: 'c' + (++cardSeq), text: t, role: 'plain', kind: 'extra' }))))
    });
  }

  /* ---------- Asking questions: every question is about something the picture shows, and its answer is shown ---------- */
  function questionsFor(sc) {
    const out = [], src = sc.c || sc.b || sc.a;
    if (!src || (!sc.key && !sc.c)) return out;
    const c = parse(src), get = (r) => c.find((p) => p.role === r);
    const who = get('who'), doing = get('doing'), what = get('what'), where = get('where');
    if (!who || !doing || !NAMES.includes(who.text) || !/^is /.test(doing.text) || c.filter((p) => p.role === 'who').length > 1) return out;
    const rest = doing.text.slice(3), full = c.map((p) => p.text).join(' ') + '.';
    const q = (t, a, role) => out.push({ sc, ws: t.split(' ').map((w) => ({ role: 'plain', text: w })), a: a.replace(/^\w/, (m) => m.toUpperCase()) + '.', role, full, c, rest });
    q(`Who is ${rest}${what ? ' ' + what.text : ''}`, who.text, 'who');
    q(`What is ${who.text} doing`, rest + (what ? ' ' + what.text : ''), 'doing');
    if (what) q(`What is ${who.text} ${rest}`, what.text, 'what');
    if (where) { q(`Where is ${who.text}`, where.text, 'where'); q(`Where is ${who.text} ${rest}${what ? ' ' + what.text : ''}`, where.text, 'where'); }
    return out;
  }
  let QS = null;
  const askScenes = () => QS || (QS = SCENES.filter((s) => s.make && s.c && questionsFor(s).length));
  function makeAsk(stage, step, L, flags) {
    const sc = flags.scene || fresh(askScenes()), qs = questionsFor(sc);
    const base = common(stage, step, sc, flags);
    if (L.q === 'build' && Math.random() >= L.ask) {
      const parts = words(parse(Math.random() < 0.5 && sc.a ? sc.a : (sc.b || sc.a)));
      return Object.assign(base, { kind: 'build', marks: true, parts, alts: [parts], help: L.help, cards: cardsFor(parts, wordExtras(sc, parts, L.extra), ['.', '?']) });
    }
    // A question word first, then one of its questions, so WHO, WHAT and WHERE come up equally often
    const word = flags.ask || pick([...new Set(qs.map((x) => x.ws[0].text))]), Q = pick(qs.filter((x) => x.ws[0].text === word));
    Object.assign(base, { end: '?', isQ: true, parts: Q.ws, alts: [Q.ws], help: L.help, answer: Q.a, marks: true });
    if (L.q === 'answer') {
      const c = Q.c, act = c.filter((p) => p.role === 'doing' || p.role === 'what');
      const all = [{ role: 'who', text: c[0].text }, { role: 'doing', text: act.map((p) => p.text).join(' ').replace(/^is /, '') }, { role: 'where', text: c[c.length - 1].text }];
      const right = Q.role === 'what' ? { role: 'what', text: c.find((p) => p.role === 'what').text } : all.find((x) => x.role === Q.role);
      const wrong = all.filter((x) => x.role !== Q.role && !(Q.role === 'what' && x.role === 'doing'));
      const opts = shuffle([Object.assign({ ok: true }, right)].concat(shuffle(wrong).slice(0, 2))).map((x) => ({ id: 'c' + (++cardSeq), ok: !!x.ok, role: x.role, text: x.text, parts: [x], why: { who: 'WHO asks for a name.', what: 'WHAT asks for a thing.', doing: 'What are they DOING?', where: 'WHERE asks for a place.' }[Q.role] }));
      return Object.assign(base, { kind: 'pick', opts, cardColour: L.help === 0, strip: true, tapSay: 'Tap the answer.' });
    }
    if (L.q === 'start') {
      return Object.assign(base, { kind: 'build', gap: 'ask', gapTip: 'Look at the answer. Is it a person, a thing or a place?', showAnswer: true,
        given: Q.ws.map((p, i) => (i ? givenCard(p, i) : null)).concat(endGiven('?')),
        cards: shuffle(['Who', 'What', 'Where'].map((t) => ({ id: 'c' + (++cardSeq), text: t, role: 'plain', kind: t === word ? 'part' : 'extra' }))) });
    }
    return Object.assign(base, { kind: 'build', cards: cardsFor(Q.ws, wordExtras(sc, Q.ws, L.extra), ['.', '?']) });
  }

  /* ---------- Which picture is it? Other pictures with one thing changed ---------- */
  function lookAlikes(sc, f) {
    const out = [], add = (s, diff) => { if (s && (FORM[f](s) || '') !== (FORM[f](sc) || '')) out.push({ sc: s, diff }); };
    if (sc.pair) {
      const { verb, a, b, place } = sc.pair, V = M.ORDER[verb];
      if (!(V.who.includes(b) && V.whom.includes(a))) return [];
      return [{ sc: M.orderScene(verb, b, a, place), diff: 'who' }];   // only the other way round: that is the whole point
    }
    if (sc.posn) { SCENES.forEach((s) => { if (s.posn && s.posn.who === sc.posn.who && s.posn.bg === sc.posn.bg && s.place === sc.place) add(s, 'where'); }); return shuffle(out); }
    if (sc.many) { const one = sc.id.replace(/\d$/, ''); SCENES.forEach((s) => { if (s.many && s.id !== sc.id && s.id.replace(/\d$/, '') === one) add(s, 'who'); }); return shuffle(out); }
    if (!sc.make) return [];
    const { who, act, what, where } = sc.make, D = what ? M.DOKEY[act] : null;
    M.ALL.forEach((w) => { if (w !== who && (D ? D.who.includes(w) : M.canAct(w, act))) add(M.compose(w, act, what, where), 'who'); });
    if (D) Object.keys(D.what).forEach((g) => { if (g !== what) add(M.compose(who, act, g, where), 'what'); });
    const mine = D ? D.y : 'is ' + M.ACT[act].t, far = (t) => !DOING_GROUP[mine] || DOING_GROUP[t] !== DOING_GROUP[mine];
    Object.keys(M.ACT).forEach((k) => { if (k !== act && M.canAct(who, k) && far('is ' + M.ACT[k].t)) add(M.compose(who, k, '', where), 'doing'); });
    if (/^c/.test(f)) M.PLACES.forEach((p) => { if (p !== where && PLACE_GROUP[M.WHERE[p].t] !== PLACE_GROUP[M.WHERE[where].t] && !(D && D.where && !D.where.includes(p))) add(M.compose(who, act, what, p), 'where'); });
    return out;
  }
  function makeWhich(stage, step, f, flags) {
    const can = scenesFor(f).filter((s) => s.make || s.pair || s.posn || s.many);
    const sc = flags.scene || fresh(can);
    const alikes = shuffle(lookAlikes(sc, f)), others = [];
    // Different kinds of difference first: another person, another action, another place
    alikes.forEach((x) => { if (others.length < 2 && !others.some((o) => o.diff === x.diff && alikes.some((y) => y.diff !== x.diff && !others.includes(y)))) others.push(x); });
    if (!others.length) return null;
    const parts = parse(FORM[f](sc));
    return Object.assign(common(stage, step, sc, flags), {
      kind: 'which', parts, cards: [], help: STAGES[stage].steps[step].help, sameWho: !!sc.pair, tapSay: 'Which picture is it?',
      pics: shuffle([{ sc, ok: true }].concat(others)).map((x) => ({ id: 'c' + (++cardSeq), sc: x.sc, ok: !!x.ok, diff: x.diff || '' }))
    });
  }

  /* ---------- First, next, last ---------- */
  function makeStory(stage, step, L, flags) {
    const list = M.STORIES.filter((s) => !st.recent.includes(s.id)), s = flags.story ? M.STORIES.find((x) => x.id === flags.story) : pick(list.length ? list : M.STORIES);
    const use = s.parts.slice(0, L.pics), parts = use.map((x) => ({ role: 'plain', text: x.t + '.' }));
    const have = new Set(s.parts.map((x) => x.t));
    const pool = shuffle(M.STORIES.filter((x) => x.id.replace(/-(leo|maya)$/, '') !== s.id.replace(/-(leo|maya)$/, '')).flatMap((x) => x.parts.map((q) => q.t)).filter((t) => !have.has(t)));
    const extra = pool.slice(0, L.extra).map((t) => ({ role: 'plain', text: t + '.' }));
    return Object.assign(common(stage, step, { id: s.id, key: s.id }, flags), {
      kind: 'build', mode: 'story', parts, alts: [parts], noEnd: true, end: '', help: 2, pics: use.map((x) => ({ sc: x.sc })),
      picNames: ['First', 'Next', 'Last'].slice(0, L.pics), cards: cardsFor(parts, extra, [])
    });
  }

  /* Sentence detective: one mistake to find. */

  let STAT = null;
  function statements() {
    if (!STAT) { STAT = []; SCENES.forEach((s) => ['a', 'b', 'c', 'n', 'p', 'many'].forEach((k) => { if (s[k]) STAT.push({ sc: s, ws: words(parse(s[k])).map((w) => w.text), end: '.' }); })); }
    return STAT;
  }
  let QUES = null;
  function questions() { return QUES || (QUES = askScenes().flatMap((s) => questionsFor(s).map((q) => ({ sc: s, ws: q.ws.map((w) => w.text), end: '?' })))); }
  function makeFix(stage, step, L, flags) {
    let type = flags.mistake || pick(L.mistakes);
    let pool;
    if (type === 'cap') pool = statements().filter((x) => !NAMES.includes(x.ws[0]));
    else if (type === 'be') pool = statements().filter((x) => x.ws.filter((w) => w === 'is' || w === 'are').length === 1);
    else if (type === 'name') pool = statements().concat(questions()).filter((x) => x.ws.some((w) => NAMES.includes(w)));
    else if (type === 'swap') pool = statements().filter((x) => x.ws.length >= 4);
    else if (type === 'mark') pool = statements().concat(questions(), questions());
    else pool = statements();
    if (flags.scene) pool = pool.filter((x) => x.sc.id === flags.scene.id).concat(pool.filter((x) => x.sc.id === flags.scene.id).length ? [] : pool);
    let base = pool[0];
    if (!flags.scene) { const sc = fresh([...new Set(pool.map((x) => x.sc))]); base = pick(pool.filter((x) => x.sc === sc)); }
    const ws = base.ws.slice();
    const toks = ws.map((w) => ({ text: w, fix: w }));
    let at = [];
    let endTok = { text: base.end, fix: base.end, end: true };
    if (type === 'stop') { endTok = { text: '', fix: '.', end: true, gap: true }; at = [ws.length]; }
    else if (type === 'cap') { toks[0].text = lc(ws[0]); at = [0]; }
    else if (type === 'name') { const i = ws.findIndex((w) => NAMES.includes(w)); toks[i].text = lc(ws[i]); at = [i]; }
    else if (type === 'be') { const i = ws.findIndex((w) => w === 'is' || w === 'are'); toks[i].text = ws[i] === 'is' ? 'are' : 'is'; at = [i]; }
    else if (type === 'mark') { endTok = { text: base.end === '?' ? '.' : '?', fix: base.end, end: true }; at = [ws.length]; }
    else if (type === 'swap') {
      const cand = []; for (let i = 1; i < ws.length - 1; i++) if (ws[i] !== ws[i + 1] && !NAMES.includes(ws[i + 1])) cand.push(i);
      const i = pick(cand.length ? cand : [1]);
      toks[i] = { text: ws[i + 1], fix: ws[i] }; toks[i + 1] = { text: ws[i], fix: ws[i + 1] }; at = [i, i + 1];
    }
    toks.push(endTok);
    return {
      kind: 'fix', stage, step, scene: base.sc, type, toks, at, end: base.end, isQ: base.end === '?',
      parts: ws.map((w) => ({ text: w, role: 'plain' })), skill: STAGES[stage].skill, check: L.check, checks: L.mistakes,
      answer: '', sid: STAGES[stage].id, mode: 'fix', warm: !!flags.warm, review: !!flags.review, demo: !!flags.demo, challenge: !!flags.challenge
    };
  }

  /* =====================================================================
     6. THE SCREEN – picture, sentence strip, cards
     ===================================================================== */
  let SC = null, P = null, T = null, gen = 0, idleTimer = 0;
  const kidRole = (role) => (role === 'what' && P && P.sameWho ? 'who' : role);   // Rex is chasing Milo: both names look the same
  const alive = (g) => g === gen;
  const iconFor = (c) => window.SB_ICONS.get(c.text);
  function tip(text, good) {
    const t = $('tip');
    t.textContent = text || '';
    t.className = good ? 'good' : '';
  }
  function cardHtml(c, opts) {
    opts = opts || {};
    if (c.kind === 'end') return `<button type="button" class="pp-card card r-plain mark${c.text === '?' ? ' q' : ''}" data-id="${c.id}" aria-label="${sayMark(c.text)}"><span class="mk">${c.text === '?' ? '?' : ''}</span></button>`;
    const role = kidRole(c.role), colour = opts.colour ? 'r-' + (role === 'plain' ? 'plain' : role) : 'r-plain';
    const ic = opts.icon ? iconFor(c) : '';
    const mode = P && (P.mode === 'word' || P.mode === 'gap') ? ' word' : P && P.mode === 'story' ? ' line' : '';
    return `<button type="button" class="pp-card card ${colour}${mode}${c.given ? ' given' : ''}" data-id="${c.id}">${ic ? `<span class="ic" aria-hidden="true">${ic}</span>` : ''}<span class="tx">${esc(c.text)}</span></button>`;
  }
  /* A whole answer to choose (Is it finished? / the answer to a question) */
  function optHtml(o) {
    const segs = o.parts.map((p) => `<span class="seg ${P.cardColour ? 'r-' + p.role : 'r-plain'}">${esc(p.text)}</span>`).join(' ');
    return `<button type="button" class="pp-card card opt r-plain" data-id="${o.id}">${segs}</button>`;
  }
  /* The strong card beside the picture: what to do now. It only gives the helping questions (Who is it? What is he doing?)
     at the steps that have them. */
  function askText() {
    if (P.kind === 'free') return F.done ? 'You made it happen!' : freeAsk(F.at);
    if (T.phase === 'done') return T.praise || 'Listen to the sentence.';
    if (P.kind === 'fix') return 'Tap the mistake.';
    if (P.kind === 'which') return 'Which picture matches the sentence?';
    if (P.kind === 'pick') return P.ask1 || P.tapSay;
    if (P.gap && P.showAnswer) return `The answer is: ${P.answer} Which question word goes first?`;
    if (P.gap || P.mode === 'story' || P.ask) return slotQuestion(T.at) || 'Build the sentence.';
    return P.isQ ? 'Build the question.' : P.stretch ? 'Make the sentence longer.' : 'Build the sentence.';
  }
  function renderAsk() { $('ask').textContent = askText(); }
  function renderSlots() {
    const box = $('slots');
    renderAsk();
    if (P.kind === 'fix') return renderFix();
    if (P.kind === 'free') return renderFree();
    box.className = 'slots' + (P.mode === 'story' ? ' story' : '') + (P.mode === 'word' || P.mode === 'gap' ? ' words' : '');
    if (P.kind === 'pick' && P.ask1 && T.phase === 'build') { box.innerHTML = '<div class="slot whole next"></div>'; return; }
    const n = P.parts.length, full = (P.kind === 'pick' || P.kind === 'which');   // the sentence is there to be read
    let html = '';
    P.parts.forEach((p, i) => {
      const filled = T.filled[i] || (full ? givenCard(p, i) : null);
      const role = kidRole(p.role);
      const cls = ['slot', P.mode === 'word' || P.isQ ? 'word' : '', P.slotColour && role !== 'plain' ? 'coloured r-' + role : '', filled ? 'filled' : '', !filled && i === T.at ? 'next' : ''].filter(Boolean).join(' ');
      const lab = P.picNames ? `<span class="lab">${P.picNames[i]}</span>` : P.labels && LABEL[role] ? `<span class="lab">${esc(LABEL[role])}</span>` : '';
      html += `<div class="${cls}" data-slot="${i}">${filled ? cardHtml(filled, { colour: filled.role !== 'plain' }) : lab}</div>`;
    });
    if (!P.noEnd) {
      const endFilled = T.filled[n] || (full ? endGiven(P.end) : null);
      html += `<div class="slot end${endFilled ? ' filled done' : ''}${!endFilled && T.at === n ? ' next' : ''}" data-slot="${n}">${endFilled ? cardHtml(endFilled) : P.help === 0 ? '<span class="lab">full stop</span>' : ''}</div>`;
    }
    box.innerHTML = html;
  }
  function renderBank() {
    const bank = $('bank');
    bank.className = 'bank' + (P.kind === 'pick' ? ' opts' : '') + (P.mode === 'story' ? ' lines' : '');
    if (P.kind === 'fix') { bank.innerHTML = P.check ? `<div class="checklist">${checklist().map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''; return; }
    if (P.kind === 'free') return renderFreeBank();
    if (P.kind === 'pick') { bank.innerHTML = P.opts.map(optHtml).join(''); return; }
    if (P.kind === 'which') { bank.innerHTML = ''; return; }
    bank.innerHTML = P.cards.map((c) => { const h = cardHtml(c, { colour: P.cardColour, icon: P.icons }); return T.used.has(c.id) ? h.replace('class="pp-card card', 'class="pp-card card used') : h; }).join('');
  }
  function checklist() {
    const out = ['Capital letter at the start', 'Full stop at the end'];
    if (P.checks.includes('name')) out.push('Names start with a capital letter');
    return out;
  }
  function showSide(mode) { $('side').hidden = mode === 'next'; }   // the word cards can be read out while there are cards

  /* ---------- the picture ---------- */
  function drawScene(S, sc) {
    S.clear();
    S.bg(sc.bg, sc.bgo || {});
    try { sc.setup(S); } catch (e) { console.warn(e); }
    if (sc.place) S.qa(`[data-place="${sc.place}"]`).forEach((e) => e.setAttribute('data-role', ((e.getAttribute('data-role') || '') + ' where').trim()));
    else S.qa(`[data-place="${sc.bg === 'night' ? 'garden' : sc.bg}"]`).forEach((e) => e.setAttribute('data-role', 'where'));
    if (tagsOn()) tagAll(S);
    if (!S.qa('[data-role~="where"]').length) { const g = S.qa('[data-place]')[0]; if (g) g.setAttribute('data-role', 'where'); }
  }
  /* Name tags. The names are made up, so a child can't know them yet: in the first stages (and in Make it happen)
     everyone wears a little paper tag. Later the tags are help: they come back when a name goes wrong. */
  const TAG_STAGES = 4;
  const tagsOn = () => st.tags === 'always' || (st.tags === 'first' && !!P && (P.stage <= TAG_STAGES || P.kind === 'free' || !!P.tagged));
  function tagActor(S, a) {
    if (a.tag || !NAMES.includes(a.name.charAt(0).toUpperCase() + a.name.slice(1))) return;
    const name = M.WHO[a.name].t, w = 30 + name.length * 13.5;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'name-tag');
    g.innerHTML = `<path d="M0 -24 L0 -9" stroke="#7D6B55" stroke-width="2.2"/><rect x="${-w / 2 + 2}" y="-9" width="${w}" height="30" rx="6" fill="rgba(66,50,34,.28)"/><rect x="${-w / 2}" y="-13" width="${w}" height="30" rx="6" fill="#F6E8CB" stroke="#D3BE94" stroke-width="1.2"/><circle cy="-13" r="4" fill="#C99A3C" stroke="#8F6A22" stroke-width="1.2"/><circle cx="-1.2" cy="-14.2" r="1.2" fill="#F6E2AE"/><text y="9.5" text-anchor="middle" font-family="Lexend, Quicksand, sans-serif" font-weight="600" font-size="21" fill="#1B2028">${name}</text>`;
    S.L.top.appendChild(g);
    a.tag = g;
    const put = () => { const lie = a.rot ? 1 : 0; g.setAttribute('transform', `translate(${(a.x + (lie ? Math.sin(a.rot * Math.PI / 180) * 128 * a.s : 0)).toFixed(1)},${Math.min(382, a.y + (lie ? 62 : 26)).toFixed(1)})`); g.setAttribute('opacity', a.opacity); };
    S.onTick(put); put();
  }
  const tagAll = (S) => S.actors.filter((a) => a.kind !== 'thing').forEach((a) => tagActor(S, a));
  /* A name went wrong: the tags come (back) for this picture. */
  function helpNames() {
    if (!P || P.tagged || st.tags === 'off') return;
    P.tagged = true;
    if (P.pics) RIGS.forEach((r) => { if (r.live) tagAll(r.S); }); else tagAll(SC);
    reframe();
  }
  /* The camera comes closer, so faces and hands are big enough to read. Everyone stays in the picture, with the ground
     under them. Pictures where someone travels a long way (wide, or their own path) keep the whole view. */
  const HOPS = { jump: 72, skip: 34, chase: 30, cheer: 34, hoot: 24, sneeze: 14, yawn: 10 };
  function frame(S, sc, minH) {
    const svg = S.svg, box = svg.getBoundingClientRect();
    S.view('0 0 800 400');
    if (!box.width || !box.height || !S.actors.length) return;
    S.step(0.05);
    const aspect = box.width / box.height, travels = sc.wide || (!sc.pair && !sc.many && S.actors.some((a) => a.path));
    let x1 = 0, x2 = 800, y1 = 0, y2 = 400;
    if (Array.isArray(sc.wide)) { [x1, x2, y1, y2] = sc.wide; if (S.actors.some((a) => a.tag)) y2 = 400; }   // the part of the picture that everything happens in
    else if (!travels || aspect < 1.2) {
      const m = svg.getScreenCTM(); if (!m) return;
      const k = 1 / m.a, all = S.actors.map((a) => a.g).concat(S.actors.filter((a) => a.tag).map((a) => a.tag)).map((e) => e.getBoundingClientRect()).filter((r) => r.width);
      if (!all.length) return;
      // jumps go up out of the first moment's picture: leave room for them
      const top = (a) => { const b = a.g.getBoundingClientRect(); return b.top - m.a * a.s * (HOPS[a.action] || 0); };
      const pad = sc.pair || sc.many || travels ? 56 : 34;
      x1 = Math.max(0, (Math.min(...all.map((r) => r.left)) - m.e) * k - pad); x2 = Math.min(800, (Math.max(...all.map((r) => r.right)) - m.e) * k + pad);
      y1 = Math.max(0, (Math.min(...all.map((r) => r.top), ...S.actors.filter((a) => HOPS[a.action] && a.g.getBoundingClientRect().width).map(top)) - m.f) * k - 26); y2 = Math.min(400, (Math.max(...all.map((r) => r.bottom)) - m.f) * k + (S.actors.some((a) => a.tag) ? 8 : 26));
    }
    let h = Math.max(minH || 285, y2 - y1), w = h * aspect;
    if (w < x2 - x1) { w = x2 - x1; h = w / aspect; }
    // Tall narrow boxes: the people stand a little below the middle, with sky above and ground below
    const cx = (x1 + x2) / 2, x = cx - w / 2, y = (h > y2 - y1 + 140 ? (y1 + y2) / 2 - h * 0.56 : h >= 400 ? 200 - h / 2 : Math.max(0, Math.min(400 - h, y2 - h)));
    // The drawn picture is 800 × 400 with copies beside it. Its edges are put exactly on screen pixels, or a thin line shows there.
    const d = window.devicePixelRatio || 1, px = Math.round((box.width / w) * 800 * d) / (800 * d), snap = (v, off) => Math.round((v * px + off) * d) / (px * d) - off / px;
    S.view(`${-snap(-x, box.left % 1)} ${400 - snap(400 - y, box.top % 1)} ${box.width / px} ${box.height / px}`);
  }
  /* Two or three small pictures instead of one (Which picture? and First, next, last) */
  const RIGS = [];
  function showPics(pics, names) {
    const box = $('pics');
    $('picture').classList.toggle('many', !!pics); $('game').classList.toggle('wide', !!pics);
    if (!pics) { box.hidden = true; RIGS.forEach((r) => { if (r.live) { r.S.stop(); r.S.clear(); r.live = false; } }); SC.start(); return; }
    SC.clear(); SC.stop();
    box.hidden = false;
    box.className = 'pics n' + pics.length + (names ? ' story' : '');
    for (let i = 0; i < 3; i++) {
      if (!RIGS[i]) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pic pp-scene';
        b.innerHTML = '<svg></svg><span class="pic-name pp-name"></span>'; box.appendChild(b);
        RIGS[i] = { b, S: ART.makeScene(b.querySelector('svg'), { paper: true }), live: false };
      }
      const r = RIGS[i], p = pics[i];
      r.b.hidden = !p; r.b.className = 'pic pp-scene'; r.b.disabled = !!names;
      if (!p) { if (r.live) { r.S.stop(); r.S.clear(); r.live = false; } continue; }
      r.b.dataset.id = p.id || ''; r.b.setAttribute('aria-label', 'Picture ' + (i + 1));
      r.b.querySelector('.pic-name').textContent = names ? names[i] : '';
      r.S.start(); r.live = true; r.sc = p.sc;
    }
    RIGS.forEach((r) => { if (r.live) { drawScene(r.S, r.sc); frame(r.S, r.sc, 270); } });   // once every box has its size
  }
  function reframe() {
    if (!P) return;
    if (P.pics) RIGS.forEach((r) => { if (r.live) frame(r.S, r.sc, 270); }); else if (P.scene && P.scene.setup) frame(SC, P.scene, P.sid === 'where' ? 330 : 0);
  }
  function buildScene(sc) { showPics(null); drawScene(SC, sc); frame(SC, sc, P && P.sid === 'where' ? 330 : 0); }
  function mainKid() { return SC.actors.find((a) => a.kind === 'kid' && a.roles.includes('who')) || null; }

  /* =====================================================================
     7. PLAYING A PUZZLE
     ===================================================================== */
  function startPuzzle(p) {
    stopTalk(); stopIdle();
    const g = ++gen;
    P = p;
    $('game').classList.remove('free');
    T = { at: 0, filled: (p.given || []).slice(), used: new Set(), mistakes: 0, slotMiss: {}, phase: 'build', demo: p.demo, lock: 0, idle: 0, idlePrompted: false };
    T.at = nextOpen();
    remember(p.scene);
    $('game').classList.toggle('wide', !!p.pics);
    showSide('build');
    renderSlots(); renderBank();   // the cards first: the picture gets the room that is left
    tip('');
    if (p.pics) showPics(p.pics, p.picNames); else buildScene(p.scene);
    againBtn.hidden = !!p.demo || !(p.copy || shownOnce.has(p.stage));
    $('game').classList.toggle('fixing', p.kind === 'fix');
    if (p.challenge) {
      tip('A tricky one. Give it a go.');
      talk(p.kind === 'fix' ? 'A challenge! Find the mistake and tap it.' : 'A challenge! Give it a go.');
    } else if (p.kind === 'fix') {
      if (!p.demo) talk('Find the mistake and tap it.');
    } else if (!p.demo && p.kind === 'which') {
      talk('Which picture is it? ' + sentenceText(p.parts, '.'));
    } else if (!p.demo && p.kind === 'pick') {
      if (p.isQ) { talk(p.parts.map((x) => x.text).join(' ') + '?', { pitch: 1.2 }); } else talk(p.ask1);
    } else if (!p.demo && p.stretch) {
      talk('Make it longer. ' + slotQuestion(T.at));
    } else if (!p.demo && p.gap) {
      if (p.showAnswer) { talk('The answer is: ' + p.answer + ' Which question word goes first?'); } else talk('Which little word is missing?');
    } else if (!p.demo && p.mode === 'story') {
      talk('What happens first?');
    } else if (p.ask && !p.demo) {
      talk(slotQuestion(0));
    }
    if (!p.demo) armIdle();
    if (!p.demo && guard) guard.startItem();
    updateTop();
    return g;
  }

  /* The next empty box: some puzzles start with part of the sentence already there. */
  const boxes = () => P.parts.length + (P.noEnd ? 0 : 1);
  function nextOpen() { for (let i = 0; i < boxes(); i++) if (!T.filled[i]) return i; return boxes(); }

  /* The question for each box (Colourful Semantics asks these). */
  function slotQuestion(i) {
    if (!P || P.kind !== 'build') return '';
    if (P.mode === 'story') return i === 0 ? 'What happens first?' : i === 2 ? 'What happens last?' : 'What happens next?';
    if (i >= P.parts.length) return P.marks ? 'Does it ask or tell? Choose the end.' : 'The sentence is finished. What goes at the end?';
    if (P.gap === 'ask') return 'Which question word goes first?';
    if (P.gap) return 'Which little word is missing?';
    if (P.mode === 'word') return i === 0 ? 'Which word comes first?' : 'Which word comes next?';
    const p = P.parts[i];
    if (P.sid === 'order') { const d = P.parts[1].text.replace(/^is /, ''); return i === 0 ? `Who is ${d}?` : i === 1 ? `What is ${P.parts[0].text} doing?` : `Who is ${P.parts[0].text} ${d}?`; }
    if (P.sid === 'many') return i === 0 ? 'How many can you see?' : /^One /.test(P.parts[0].text) ? 'What is it doing?' : 'What are they doing?';
    if (p.role === 'who') return P.parts.slice(0, i).some((q) => q.role === 'who') ? 'Who else is there?' : /^The /.test(p.text) ? 'Who or what is it?' : 'Who is it?';
    if (p.role === 'join') return 'Which word joins the two parts?';
    let wi = -1;
    for (let k = i - 1; k >= 0; k--) if (P.parts[k].role === 'who') { wi = k; break; }
    let whoText = wi >= 0 ? P.parts[wi].text : 'it';
    if (wi >= 2 && P.parts[wi - 1].text === 'and' && P.parts[wi - 2].role === 'who') {
      const d = P.parts.slice(wi + 1).find((q) => q.role === 'doing');
      if (d && /^are\b/.test(d.text)) whoText = P.parts[wi - 2].text + ' and ' + whoText;
    }
    const whoL = /^The /.test(whoText) ? lc(whoText) : whoText;
    const clause = P.parts.slice(wi + 1, i);
    const doing = clause.find((q) => q.role === 'doing') || P.parts.slice(wi + 1).find((q) => q.role === 'doing');
    const what = clause.find((q) => q.role === 'what');
    const aux = doing ? doing.text.split(' ')[0] : 'is', rest = doing ? doing.text.split(' ').slice(1).join(' ') : '';
    const tail = rest + (what ? ' ' + what.text : '');
    if (p.role === 'doing') return clause.some((q) => q.role === 'doing') ? `What else ${aux} ${whoL} doing?` : `What ${aux} ${whoL} doing?`;
    if (p.role === 'what') return `What ${aux} ${whoL} ${rest}?`;
    if (p.role === 'where') return P.sid === 'pos' ? `Where ${aux} ${whoL} ${tail}? In, on or under?` : `Where ${aux} ${whoL} ${tail}?`;
    if (p.role === 'why') return `Why ${aux} ${whoL} ${tail}?`;
    return 'What comes next?';
  }

  const guard = window.Guard && !FAST ? window.Guard.create({
    onCalmReset: (info) => {
      tip(info.message);
      if (window.Guard.showCalmBanner) Guard.showCalmBanner(info.message);
    }
  }) : null;

  function diagMeta(extra) {
    const sid = P ? SID(P.stage) : '';
    const promptText = P ? (P.kind === 'fix' ? P.parts.map((x) => x.text).join(' ') + P.end : sentenceText(P.parts, P.end)) : '';
    const out = Object.assign({
      stageId: sid,
      step: P ? (P.step || 0) : 0,
      mode: P ? (P.mode || P.kind || '') : '',
      prompt: promptText
    }, extra || {});
    if (window.Curriculum && sid) {
      const gDef = Curriculum.game('writing/sentence-studio.html');
      const sDef = gDef && gDef.stages && gDef.stages.find((x) => x.id === sid);
      if (sDef) {
        out.band = sDef.band;
        if (!out.branch && sDef.branch) out.branch = sDef.branch;
      }
    }
    return out;
  }

  function cardById(id) { return P.cards.find((c) => c.id === id); }
  function onCard(id, fromDemo) {
    if (P && (P.kind === 'pick' || P.kind === 'which')) return onPick(id, fromDemo);
    if (!P || P.kind !== 'build' || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    if (!fromDemo && guard) {
      const chk = guard.checkTap('card:' + id);
      if (!chk.ok) return;
    }
    const c = cardById(id); if (!c || T.used.has(id)) return;
    const n = P.parts.length, i = T.at;
    if (i < n && c.kind === 'part') {   // two names joined with "and": either can go first
      const alt = P.alts.find((a) => a[i].text === c.text && a.every((x, k) => !T.filled[k] || T.filled[k].text === x.text));
      if (alt) P.parts = alt;
    }
    const ok = i < n ? (c.kind === 'part' && c.text === P.parts[i].text) : (c.kind === 'end' && c.text === P.end);
    stopIdle();
    if (ok) return place(c, i, fromDemo);
    miss(c, i);
  }

  function flyCard(fromEl, toEl) {
    if (!fromEl || !toEl || FAST) return Promise.resolve();
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const clone = fromEl.cloneNode(true);
    clone.classList.add('flyer'); clone.classList.remove('hint', 'lit', 'wiggle');
    clone.style.left = a.left + 'px'; clone.style.top = a.top + 'px'; clone.style.width = a.width + 'px'; clone.style.height = a.height + 'px';
    document.body.appendChild(clone);
    fromEl.classList.add('used');
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = clone.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx}px, ${dy - 14}px) scale(1.05)`, offset: 0.78 }, { transform: `translate(${dx}px, ${dy}px) scale(1)` }], { duration: ART.REDUCED ? 120 : 620, easing: 'cubic-bezier(.35,.05,.25,1)' });
    return anim.finished.catch(() => {}).then(() => clone.remove());
  }

  async function place(c, i, fromDemo) {
    const g = gen;
    const n = P.parts.length;
    T.used.add(c.id);
    T.filled[i] = c;
    T.at = nextOpen();
    const from = document.querySelector(`#bank [data-id="${c.id}"]`), to = document.querySelector(`#slots [data-slot="${i}"]`);
    tip('');
    stopTalk();
    await flyCard(from, to);
    if (!alive(g)) return;
    renderSlots(); renderBank();
    if (c.kind === 'end') {
      ART.sound('dot');
      const done = await talk(sayMark(c.text));
      if (!alive(g)) return;
      return complete(fromDemo, done);
    }
    ART.sound('place', i);
    if (T.at >= boxes()) {   // the full stop was already there
      const done = await talk(c.text);
      if (!alive(g)) return;
      return complete(fromDemo, done);
    }
    const role = P.parts[i].role;
    if (role === 'join') SC.glow('doing', 1200, 'join');
    else if (role === 'why') SC.glow('where', 1500, 'why');
    else if (role !== 'plain') SC.glow(role, 1500, role);
    const spoke = talk(c.text);
    if (!fromDemo) armIdle();
    if ((P.ask || P.mode === 'story') && !fromDemo && T.at <= n) {
      const ok = await spoke;
      if (ok && alive(g) && T.phase === 'build' && T.at === i + 1) { await wait(250); if (alive(g) && T.phase === 'build' && T.at === i + 1) talk(slotQuestion(T.at)); }
    }
  }

  /* Tapping one whole answer: the finished sentence, the answer to a question, or the right picture */
  const pickEl = (id) => document.querySelector(P.kind === 'which' ? `#pics [data-id="${id}"]` : `#bank [data-id="${id}"]`);
  async function onPick(id, fromDemo) {
    if (!T || T.phase !== 'build' || (T.demo && !fromDemo)) return;
    if (!fromDemo && Date.now() < T.lock) return;
    if (!fromDemo && guard && !guard.checkTap('card:' + id).ok) return;
    const c = (P.opts || P.pics).find((x) => x.id === id); if (!c) return;
    const g = gen, el = pickEl(id);
    stopIdle();
    if (!c.ok) return missPick(c, el);
    T.phase = 'fixing';
    stopTalk(); tip('');
    if (el) el.classList.add('right');
    (P.opts || P.pics).forEach((x) => { if (!x.ok) { const e = pickEl(x.id); if (e) e.classList.add('off'); } });
    ART.sound('fix');
    if (P.kind === 'pick') {
      await flyCard(P.ask1 ? el : null, $('slots').firstElementChild);
      if (!alive(g)) return;
      const role = c.role; if (role && role !== 'plain') SC.glow(role, 1800, role);
      if (P.isQ) await talk(P.answer); else { T.phase = 'done'; renderSlots(); ART.sound('dot'); }
    }
    await wait(300);
    if (!alive(g)) return;
    return complete(fromDemo);
  }
  function missPick(c, el) {
    const g = gen;
    countMiss('card:' + c.id, P.kind === 'which' ? 'picture-' + (c.diff || 'other') : P.isQ ? 'question-word' : 'not-finished');
    if (el) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); }
    const say = P.kind === 'which' ? { who: P.sid === 'many' ? 'Count them. How many?' : P.sameWho ? `Who is ${P.parts[1].text.replace(/^is /, '')}? That name is first.` : 'Read it again. WHO is it?', doing: 'Read it again. What are they DOING?', what: 'Read it again. WHAT is it?', where: 'Read it again. WHERE is it?' }[c.diff] || 'Read it again.' : c.why;
    tip(say); talk(say);
    if (P.kind === 'which' && c.diff === 'who') helpNames();
    const right = (P.opts || P.pics).find((x) => x.ok);
    if (T.mistakes >= RULES.glowAfter) { const e = pickEl(right.id); if (e) e.classList.add('hint'); }
    if (T.mistakes >= RULES.autoAfter) setTimeout(() => { if (alive(g) && T.phase === 'build') onPick(right.id, true); }, FAST ? 0 : 900);
    armIdle();
  }
  /* One miss counted for each sentence, however many taps it takes. */
  function countMiss(key, errorType, more) {
    T.mistakes++;
    const bias = guard && !T.demo ? guard.recordMiss(key) : null;
    if (T.mistakes === 1 && !T.demo && !P.missed) {
      P.missed = true;
      try { Stars.miss(P.skill, diagMeta(Object.assign({ errorType: bias && bias.positionBias ? 'position-habit' : errorType }, more || {}))); } catch (e) {}
    }
    T.lock = Date.now() + (FAST ? 0 : RULES.tapLockMs);
    ART.sound('soft');
  }

  function miss(c, i) {
    const g = gen;
    const n = P.parts.length;
    const expectedRole = i < n ? P.parts[i].role : 'punctuation';
    countMiss('card:' + c.id, P.gap ? 'little-word-' + P.gap : c.kind === 'end' ? 'punctuation-timing' : c.kind === 'extra' ? 'distractor-' + (c.role || 'card') : 'slot-' + (expectedRole || 'order'), { branch: expectedRole || undefined });
    T.slotMiss[i] = (T.slotMiss[i] || 0) + 1;
    const el = document.querySelector(`#bank [data-id="${c.id}"]`);
    if (el) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); }
    // What to say – point to where to look, never the answer
    let say;
    if (P.gap) say = P.gapTip;
    else if (P.mode === 'story') say = c.kind === 'extra' ? 'That is not in the pictures.' : 'Not yet. ' + slotQuestion(i);
    else if (c.kind === 'end' && i < n) say = c.text === '?' ? 'The question mark goes at the end, when the sentence is finished.' : 'The full stop goes at the end, when the sentence is finished.';
    else if (c.kind === 'end') say = P.end === '?' ? 'This sentence ASKS something, so it needs a question mark.' : 'This sentence TELLS us something, so it ends with a full stop.';
    else if (P.mode === 'word' && i === 0 && /^[A-Z]/.test(P.parts[0].text) && c.text.toLowerCase() === P.parts[0].text.toLowerCase()) say = 'A sentence starts with a capital letter.';
    else if (P.sid === 'order' && c.kind === 'part' && c.role !== 'doing' && i === 0) { say = `Look. Who is ${P.parts[1].text.replace(/^is /, '')}? That name goes first.`; SC.glow('doing', 1800, 'hint'); }
    else if (P.sid === 'many' && c.kind === 'extra') { say = c.role === 'who' ? 'Count them. How many?' : 'One: is. More than one: are.'; SC.glow('who', 1600, 'hint'); }
    else if (c.kind === 'extra' && P.sid === 'pos' && c.role === 'where') { say = 'Look at the picture again. In, on or under?'; SC.glow('where', 1600, 'hint'); }
    else if (c.kind === 'extra') { say = 'Look at the picture again.'; SC.glow(['who', 'doing', 'what', 'where'].includes(c.role) ? c.role : c.role === 'why' ? 'where' : 'who', 1600, 'hint'); }
    else if (P.mode === 'word' && i === 0 && !/^[A-Z]/.test(c.text)) say = 'A sentence starts with a capital letter.';
    else say = P.mode === 'word' ? 'Not yet. ' + slotQuestion(i) : 'That card comes later. ' + slotQuestion(i);
    if (i < n && c.kind !== 'end' && (P.parts[i].role === 'who' || NAMES.includes(P.parts[i].text))) helpNames();
    tip(say);
    talk(say);
    if (i < n && T.slotMiss[i] >= 2) { const r = P.parts[i].role; if (r !== 'plain') setTimeout(() => { if (alive(g)) SC.glow(r === 'join' ? 'doing' : r, 1800, 'hint'); }, 300); }
    if (T.slotMiss[i] >= RULES.glowAfter) glowRight();
    if (T.slotMiss[i] >= RULES.autoAfter) setTimeout(() => { if (alive(g) && T.phase === 'build' && T.at === i) { const r = rightCard(); if (r) place(r, i, true); } }, FAST ? 0 : 900);
  }
  function rightCard() {
    if (!P || !P.cards) return null;
    const n = P.parts.length, i = T.at;
    return P.cards.find((c) => !T.used.has(c.id) && (i < n ? c.kind === 'part' && c.text === P.parts[i].text : c.kind === 'end' && c.text === P.end));
  }
  function glowRight() {
    const r = rightCard(); if (!r) return;
    const el = document.querySelector(`#bank [data-id="${r.id}"]`); if (el) el.classList.add('hint');
  }

  /* ---------- the sentence is finished ---------- */
  const PRAISE = ['Brilliant sentence!', 'Well built!', 'That’s a great sentence!', 'You did it!', 'Super sentence!'];
  async function complete(fromDemo) {
    const g = gen;
    T.phase = 'done';
    stopIdle();
    const clean = T.mistakes === 0 && !P.missed;
    if (P.copy) {                       // the same one Ollie did: no star, and the ladder isn't told
      if (guard) guard.finishItem(clean);
      ART.sound('yay');
    } else if (!T.demo) {
      const gRes = guard ? guard.finishItem(clean) : { ms: null, impulsive: false };
      const meta = diagMeta({
        ms: gRes.ms,
        impulsive: !!gRes.impulsive,
        support: clean ? (T.idlePrompted || P.prompted ? 'prompted' : 'none') : undefined
      });
      if (clean) { try { Stars.win(P.skill, meta); } catch (e) {} } else ART.sound('yay');
      recordResult(clean, meta);
      if (jumpNote) { ART.sound('magic'); }
    } else ART.sound('sparkle');
    const text = sentenceText(P.parts, P.end);
    T.praise = T.demo ? '' : pick(PRAISE);
    if (P.kind === 'which' || P.kind === 'pick') renderSlots(); else renderAsk();
    tip(T.demo ? '' : jumpNote, true);
    if (T.demo) $('bank').innerHTML = '';
    jumpNote = '';
    showSide('next');
    if (!T.demo) showNext();
    if (P.kind === 'pick' && P.isQ) tip(P.answer, true); else await readSentence(g);
    if (!alive(g)) return;
    if (jumpSay) { const say = jumpSay; jumpSay = ''; await talk(say); if (!alive(g)) return; }
    if (P.isQ && P.answer && P.kind === 'build') {   // a question gets its answer
      tip(P.answer, true); SC.glow({ Who: 'who', Where: 'where' }[P.parts[0].text] || 'doing', 1600, 'hint');
      await talk(P.answer); if (!alive(g)) return;
    }
    if (!T.demo && P.mode === 'chunk' && ++sayCount % RULES.sayEvery === 0) {   // a quiet moment to say it; nothing listens or marks it
      tip('Now you say it!', true); await talk('Now you say it.'); if (!alive(g)) return;
      ART.sound('soft'); await wait(RULES.sayMs); if (!alive(g)) return;
    }
    if (!T.demo) autoNext(g);
    return text;
  }
  async function readSentence(g) {
    const slots = [...document.querySelectorAll('#slots .slot, #slots .tok')];
    const text = P.kind === 'fix' ? P.toks.map((t) => t.fix).join(' ').replace(/ ([.?])$/, '$1') : sentenceText(P.parts, P.end);
    const total = text.length;
    let acc = 0;
    const timers = [];
    const ms = Math.max(1400, total * 62);
    P.parts.forEach((p, i) => {
      const at = (acc / total) * ms;
      acc += p.text.length + 1;
      timers.push(setTimeout(() => {
        if (!alive(g)) return;
        slots.forEach((s) => { const c = s.querySelector('.card') || s; c.classList.remove('lit'); });
        const s = slots[i]; if (s) (s.querySelector('.card') || s).classList.add('lit');
        if (p.role !== 'plain' && P.kind !== 'fix') SC.glow(p.role === 'join' ? 'doing' : p.role === 'why' ? 'where' : p.role, 900, p.role);
      }, FAST ? 0 : at));
    });
    await talk(text, { rate: 0.88, pitch: P.isQ ? 1.25 : 1 });
    timers.forEach(clearTimeout);
    slots.forEach((s) => { const c = s.querySelector('.card') || s; c.classList.remove('lit'); });
  }
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  function showNext() {
    const bank = $('bank');
    bank.innerHTML = `<button type="button" class="pp-key is-lead go" id="nextBtn">Next ${ARROW}</button>`;
  }
  /* Hub rule: once it's solved, play moves on by itself after about 2 seconds (Next still works sooner).
     It waits while a card or the grown-ups panel is open, or while something is being read aloud. */
  function autoNext(g) {
    setTimeout(function go() {
      if (!alive(g) || T.phase !== 'done' || T.demo) return;
      if (anyCardOpen() || speaking()) return setTimeout(go, 600);
      onNext();
    }, RULES.autoNextMs);
  }
  /* ---------- Ollie the owl, our host: introduces new kinds of puzzle and cheers at the end ---------- */
  const OWLS = {}, owlTimers = {};
  function owlHost(where) {
    if (OWLS[where]) return OWLS[where];
    const svg = $(where + 'Owl'); if (!svg) return null;
    const m = ART.mini(svg, 'owl', { act: 'idle', viewBox: '-74 -126 148 130' });
    return (OWLS[where] = m.actor);
  }
  /* A little sequence for Ollie: [[action, at ms], …]. A new one replaces any that is still waiting. */
  function owlSeq(where, steps) {
    const o = owlHost(where); if (!o) return;
    (owlTimers[where] || []).forEach(clearTimeout);
    owlTimers[where] = steps.map(([act, at]) => (at ? setTimeout(() => o.act(act), at) : (o.act(act), 0)));
  }
  /* Ollie does something now; `back` ms later he goes back to standing. */
  function owlAct(where, act, back) { owlSeq(where, back ? [[act, 0], ['idle', back]] : [[act, 0]]); }

  function recordResult(clean, meta) {
    const text = P.kind === 'fix' ? P.parts.map((p) => p.text).join(' ') + P.end : sentenceText(P.parts, P.end);
    st.built.push({ t: text, ok: clean ? 1 : 0, s: SID(P.stage), d: today() });
    if (st.built.length > RULES.builtKeep) st.built.shift();
    sittingBuilt.push({ t: text, ok: clean });
    const out = ladder.result(plan || { stage: P.stage, step: P.step }, clean, meta);   // the ladder decides what happens next
    jumpNote = out.note; jumpSay = out.say;
  }

  /* ---------- Sentence detective ---------- */
  function renderFix() {
    const box = $('slots');
    box.className = 'slots fix-row'; renderAsk();
    box.innerHTML = P.toks.map((t, i) => {
      const cls = ['pp-card r-plain tok', t.gap ? 'gap' : '', t.end ? 'markt' : '', t.done ? 'fixed' : '', t.okd ? 'ok' : ''].filter(Boolean).join(' ');
      const label = t.gap ? 'the end of the sentence' : t.text === '.' ? 'full stop' : t.text === '?' ? 'question mark' : t.text;
      return `<button type="button" class="${cls}" data-tok="${i}" aria-label="${esc(label)}">${t.gap ? '·' : t.end && t.text === '.' ? '<span class="mk"></span>' : esc(t.text)}</button>`;
    }).join('');
  }
  async function onTok(i, fromDemo) {
    if (!P || P.kind !== 'fix' || !T || T.phase !== 'build') return;
    if (T.demo && !fromDemo) return;
    if (!fromDemo && Date.now() < T.lock) return;
    if (!fromDemo && guard) {
      const chk = guard.checkTap('tok:' + i);
      if (!chk.ok) return;
    }
    stopIdle();
    const g = gen;
    if (P.at.includes(i)) {
      T.phase = 'fixing';
      P.toks.forEach((t) => { t.text = t.fix; if (t.gap) t.gap = false; });
      P.at.forEach((k) => { P.toks[k].done = true; });
      renderFix();
      ART.sound('fix');
      const rule = { stop: 'A sentence ends with a full stop.', cap: 'A sentence starts with a capital letter.', name: 'Names always start with a capital letter.', mark: P.end === '?' ? 'It asks something, so it needs a question mark.' : 'It tells us something, so it ends with a full stop.', swap: 'Now the words are in the right order.', be: 'One: is. More than one: are.' }[P.type];
      tip(rule, true);
      await talk(rule);
      if (!alive(g)) return;
      return complete(fromDemo);
    }
    countMiss('tok:' + i, 'fix-' + (P.type || 'proofread'));
    P.toks[i].okd = true;
    renderFix();
    const el = document.querySelector(`#slots [data-tok="${i}"]`);
    if (el) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); }
    const say = T.mistakes >= 2 ? (P.type === 'swap' ? 'Read it out loud. Does it sound right?' : P.type === 'name' ? 'Check the names.' : P.type === 'be' ? 'How many are there? Is or are?' : 'Check the start and the end of the sentence.') : 'That part is fine. Look again.';
    tip(say); talk(say);
    if (T.mistakes >= RULES.glowAfter) P.at.forEach((k) => { const e = document.querySelector(`#slots [data-tok="${k}"]`); if (e) e.classList.add('hint'); });
    if (T.mistakes >= RULES.autoAfter) setTimeout(() => { if (alive(g) && T.phase === 'build') onTok(P.at[0], true); }, 900);
  }

  /* =====================================================================
     8. MOVING ON – steps and stages
     ===================================================================== */
  /* ---------- What comes next: the ladder's plan (kit/ladder.js) ---------- */
  let jumpNote = '', jumpSay = '', plan = null, cardPlan = null;
  function play(p) {
    // All stages finished: mostly sentences from every stage, so it isn't one story after another
    if (ladder.state.expert && p.stage === TOP && !p.review && Math.random() < 0.7) { const n = 1 + rand(TOP - 1); p = { stage: n, step: STAGES[n].steps.length - 1, review: true }; }
    plan = p;
    const puz = makePuzzle(p.stage, p.step, { warm: p.warm, review: p.review, challenge: p.challenge });
    if (KINDS[puz.kind] && !st.kinds.includes(puz.kind)) return showNewKind(p.stage, 'kind', null, puz.kind);   // first time: shown how
    startPuzzle(puz);
  }
  function nextPuzzle() {
    // Halfway through a sitting, once "Who and doing" is behind him: one sentence of his own
    if (!freeDone && ladder.stage > 1 && sittingBuilt.length >= Math.floor(ladder.RULES.sitting / 2)) { freeDone = true; return startFree(true); }
    const p = ladder.next();
    if (p.card === 'end') return showEnd();
    if (p.card === 'expert') { owlAct('expert', 'happy'); return show('expertCard'); }
    if (p.card) return showNewKind(p.stage, p.card, p);   // new / again / review / challenge: the card and demo first
    play(p);
  }
  function onNext() {
    stopTalk();
    if (P && P.copy && resume) { const p = resume; resume = null; startPuzzle(p); return; }   // back to the one he was doing
    nextPuzzle();
  }

  /* =====================================================================
     8a. MEET THEM – who is who, before the first sentence. One friend at a time with the name, then "Tap Milo".
         No stars, nothing for the ladder. A wrong tap shows that friend's own name, so it teaches too.
     ===================================================================== */
  let meetScene = null, meet = null;
  const MEET = { leo: ['wave', 'Leo is a boy.'], maya: ['wave', 'Maya is a girl.'], milo: ['sit', 'Milo is a cat.'], rex: ['wag', 'Rex is a dog.'], ollie: ['wave', 'Ollie is an owl.'] };
  const meetPut = (who, x, y, s, act) => { const k = M.WHO[who].kind, o = { x, y, s, act }; const a = k === 'kid' ? meetScene.kid(who, o) : k === 'cat' ? meetScene.cat(o) : k === 'dog' ? meetScene.dog(o) : meetScene.owl(o); return a; };
  function startMeet() {
    stopTalk(); stopIdle(); gen++;
    if (!meetScene) meetScene = ART.makeScene($('meetScene'), { aspect: 'xMidYMid meet', paper: true });
    meetScene.start();
    meet = { phase: 'see', i: 0, left: [], say: '', lock: false };
    show('meetCard');
    meetSee();
  }
  /* The ground is always at the bottom; the park goes on to the sides on a wide screen. Gives the width it shows. */
  function meetView(minW, minH) {
    const b = $('meetScene').getBoundingClientRect(), as = b.width && b.height ? b.width / b.height : 2, h = Math.max(minH, minW / as), w = h * as;
    meetScene.view(`${400 - w / 2} ${400 - h} ${w} ${h}`);
    return w;
  }
  function meetDots(n) { $('meetDots').innerHTML = M.ALL.map((w, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); }
  function meetSay(title, line) { $('meetTitle').textContent = title; $('meetLine').textContent = line; meet.say = title + ' ' + line; talk(meet.say); }
  function meetSee() {
    const who = M.ALL[meet.i], S = meetScene;
    S.clear(); S.bg('park');
    meetView(330, 285);
    const a = meetPut(who, 400, 348, { kid: 1.15, cat: 1.5, dog: 1.3, owl: 1.7 }[M.WHO[who].kind], MEET[who][0]);
    tagActor(S, a); $('meetTaps').hidden = true; $('meetNext').hidden = false; $('meetNext').textContent = 'Next';
    meetDots(meet.i + 1);
    meetSay(`This is ${M.WHO[who].t}.`, MEET[who][1]);
  }
  function meetNext() {
    stopTalk();
    if (meet.phase === 'done') { st.met = true; saveState(); hide('meetCard'); meetScene.stop(); meetScene.clear(); return nextPuzzle(); }
    if (++meet.i < M.ALL.length) return meetSee();
    // Now find them: everybody in a row, without tags
    meet.phase = 'find'; meet.left = shuffle(M.ALL); meet.order = shuffle(M.ALL); meet.a = {};
    const S = meetScene; S.clear(); S.bg('park');
    const gap = meetView(640, 270) / 5;
    meet.order.forEach((w, i) => { meet.a[w] = meetPut(w, 400 + (i - 2) * gap, 346, { kid: 0.95, cat: 0.92, dog: 0.74, owl: 1.05 }[M.WHO[w].kind], { cat: 'sit', dog: 'sit', kid: 'idle', owl: 'idle' }[M.WHO[w].kind]); });
    $('meetTaps').innerHTML = meet.order.map((w, i) => `<button type="button" data-who="${w}" aria-label="Friend ${i + 1}"></button>`).join('');
    $('meetTaps').hidden = false; $('meetNext').hidden = true;
    meetAsk();
  }
  function meetAsk() { meetDots(M.ALL.length - meet.left.length); meet.miss = 0; meet.lock = false; meetSay(`Tap ${M.WHO[meet.left[0]].t}.`, ''); }
  function meetGlow(who) { const b = document.querySelector(`#meetTaps [data-who="${who}"]`); if (b) b.classList.add('hint'); }
  async function meetTap(who) {
    if (!meet || meet.phase !== 'find' || meet.lock) return;
    const want = meet.left[0], a = meet.a[who], name = M.WHO[who].t;
    tagActor(meetScene, a);
    if (who !== want) {
      ART.sound('soft'); meet.miss++;
      $('meetLine').textContent = `That is ${name}. Find ${M.WHO[want].t}.`; stopTalk(); talk($('meetLine').textContent);
      if (meet.miss >= 2 || meet.order.filter((w) => !meet.a[w].tag).length === 0) meetGlow(want);
      return;
    }
    meet.lock = true;
    document.querySelectorAll('#meetTaps .hint').forEach((b) => b.classList.remove('hint'));
    ART.sound('yay');
    a.act({ kid: 'cheer', cat: 'purr', dog: 'sit', owl: 'happy' }[M.WHO[who].kind]);
    $('meetTitle').textContent = `Yes! ${name}.`; $('meetLine').textContent = '';
    meet.left.shift();
    stopTalk(); await talk(`Yes! ${name}.`); await wait(500);
    if (!meet || meet.phase !== 'find' || !$('meetCard').classList.contains('show')) return;
    if (['leo', 'maya', 'ollie'].includes(who)) a.act('idle');
    if (meet.left.length) return meetAsk();
    meet.phase = 'done'; meetDots(5); $('meetTaps').hidden = true; $('meetNext').hidden = false; $('meetNext').textContent = 'Let’s build sentences';
    meetSay('You know everyone!', '');
  }

  /* =====================================================================
     8b. MAKE IT HAPPEN – the child chooses the cards and the picture does what the sentence says.
         Every card fits, so nothing is wrong. No stars and nothing for the ladder. Any card can be changed.
     ===================================================================== */
  let F = null;
  const PAGE = 6;
  const freeDo = () => (F.act ? M.DOKEY[F.act] : null);
  const freeSlots = () => ['who', 'act'].concat(freeDo() ? ['what'] : [], ['where', 'end']);
  const FROLE = { who: 'who', act: 'doing', what: 'what', where: 'where', end: 'plain' };
  const FASK = { who: 'Who is in your picture?', end: 'Finish it with a full stop.' };
  const freeAsk = (k) => { const n = F.who && M.WHO[F.who].t; return k === 'act' ? `What is ${n} doing?` : k === 'what' ? `What ${actText(F.act).replace(/^is /, `is ${n} `)}?` : k === 'where' ? `Where is ${n}?` : FASK[k]; };
  const actText = (a) => (M.DOKEY[a] ? M.DOKEY[a].y : 'is ' + M.ACT[a].t);
  function freeOptions(k) {
    if (k === 'who') return M.ALL.map((v) => ({ v, t: M.WHO[v].t }));
    if (k === 'act') return Object.keys(M.ACT).filter((a) => M.canAct(F.who, a)).concat(M.DO.filter((d) => d.who.includes(F.who)).map((d) => d.key)).map((v) => ({ v, t: actText(v) }));
    if (k === 'what') return Object.keys(freeDo().what).map((v) => ({ v, t: v }));
    if (k === 'where') return Object.keys(M.WHERE).filter((p) => !(freeDo() && freeDo().where) || freeDo().where.includes(p) || M.WHERE[p].extra).map((v) => ({ v, t: M.WHERE[v].t }));
    return [{ v: '.', t: '.' }];
  }
  function openFree(k) { F.at = k; F.page = 0; F.opts = k === 'who' ? freeOptions(k) : shuffle(freeOptions(k)); }
  const freeCards = () => F.opts.slice(F.page * PAGE, (F.page + 1) * PAGE);
  const freeValue = (k) => ({ who: () => M.WHO[F.who].t, act: () => actText(F.act), what: () => F.what, where: () => M.WHERE[F.where].t, end: () => '.' }[k]());
  const freeHas = (k) => (k === 'end' ? F.done : !!F[k]);
  const freeText = () => freeSlots().filter((k) => k !== 'end' && freeHas(k)).map(freeValue).join(' ') + (F.done ? '.' : '');
  function freeScene() {
    if (!F.who) return { id: 'free', bg: 'plain', setup() {} };
    const D = freeDo();
    if (!F.act || (D && !F.what)) return { id: 'free', bg: F.where || 'plain', setup: (S) => M.stand(S, F.who, F.where || 'garden') };
    const s = M.compose(F.who, F.act, D ? F.what : '', F.where || 'garden');
    return Object.assign(s, { bg: F.where || 'plain' });
  }
  function startFree(mid) {
    stopTalk(); stopIdle(); stopDemo(); hideCards();
    gen++;
    againBtn.hidden = true;
    st.freeN++;
    F = { who: '', act: '', what: '', where: '', done: false, mid: !!mid };
    P = { kind: 'free', mode: 'chunk', parts: [], alts: [], cards: [], end: '.', stage: ladder.stage, sid: 'free', skill: '', scene: null };
    T = { at: 0, filled: [], used: new Set(), mistakes: 0, slotMiss: {}, phase: 'free', demo: false, lock: 0, idle: 0 };
    const half = mid && st.freeN % 2 === 0;
    if (half) { F.who = pick(M.ALL); F.act = pick(freeOptions('act')).v; }   // "Finish it your way": the start is there
    openFree(!half ? 'who' : freeDo() ? 'what' : 'where');
    $('game').classList.add('free');
    $('game').classList.remove('fixing');
    showSide('build');
    drawFree();
    updateTop();
    tip(half ? 'Finish it your way.' : 'You choose. The picture does it.');
    talk((half ? 'Finish it your way! ' + freeText() + '. ' : 'Make it happen! You choose. ') + freeAsk(F.at));
  }
  function drawFree() { P.scene = freeScene(); buildScene(P.scene); renderSlots(); renderBank(); }
  function renderFree() {
    const box = $('slots');
    box.className = 'slots'; renderAsk();
    box.innerHTML = freeSlots().map((k, i) => {
      const has = freeHas(k), end = k === 'end', role = FROLE[k];
      const cls = ['slot', end ? 'end' : 'coloured r-' + role, has ? 'filled' + (end ? ' done' : '') : '', F.at === k && !F.done ? 'next' : ''].filter(Boolean).join(' ');
      if (!has) return `<div class="${cls}">${end ? '' : `<span class="lab">${LABEL[role]}</span>`}</div>`;
      if (end) return `<div class="${cls}"><span class="pp-card card r-plain mark"><span class="mk"></span></span></div>`;
      return `<div class="${cls}" data-fslot="${i}"><button type="button" class="pp-card card r-${role}" aria-label="${esc(freeValue(k))}. Tap to change it."><span class="tx">${esc(freeValue(k))}</span></button></div>`;
    }).join('');
  }
  function renderFreeBank() {
    const bank = $('bank');
    if (F.done) {
      bank.innerHTML = `<button type="button" class="pp-key go" data-free="again">Make another</button><button type="button" class="pp-key is-lead go" data-free="next">${F.mid ? 'Next' : 'Puzzles'} ${ARROW}</button>`;
      return;
    }
    const role = FROLE[F.at];
    bank.innerHTML = freeCards().map((o) => {
      const c = { id: 'f-' + o.v, text: o.t, role, kind: o.v === '.' ? 'end' : 'part' };
      return cardHtml(c, { colour: true, icon: true }).replace('<button ', `<button data-free="${esc('pick:' + o.v)}" `);
    }).join('') + (F.opts.length > PAGE ? '<button type="button" class="pp-key go is-small" data-free="more">More cards</button>' : '');
  }
  async function onFree(what) {
    if (!P || P.kind !== 'free') return;
    const g = gen;
    if (what === 'again') { const mid = F.mid; startFree(false); F.mid = mid; return; }
    if (what === 'next') { stopTalk(); return nextPuzzle(); }
    if (what === 'more') { F.page = (F.page + 1) * PAGE >= F.opts.length ? 0 : F.page + 1; return renderBank(); }
    const v = what.slice(5), k = F.at;
    if (k === 'end') F.done = true;
    else {
      F[k] = v;
      // A new choice can make a later card impossible (Milo can't clap): that box opens again
      if (k === 'who' && F.act && !freeOptions('act').some((o) => o.v === F.act)) { F.act = ''; F.what = ''; }
      if (k === 'act') F.what = freeDo() && freeDo().what[F.what] ? F.what : '';
      if (F.where && !freeOptions('where').some((o) => o.v === F.where)) F.where = '';
    }
    stopTalk(); tip('');
    const text = k === 'end' ? '' : freeValue(k), next = freeSlots().find((x) => !freeHas(x));
    if (next) openFree(next);
    if (k === 'end') { renderSlots(); renderBank(); ART.sound('dot'); } else { drawFree(); ART.sound('place', Math.min(4, freeSlots().indexOf(k))); SC.glow(FROLE[k], 1500, FROLE[k]); }
    if (F.done) {
      const t = freeText();
      st.built.push({ t, ok: 1, s: 'free', d: today() });
      if (st.built.length > RULES.builtKeep) st.built.shift();
      saveState();
      ART.sound('yay');
      tip('Tap a card in the sentence to change it.');
      await talk(t, { rate: 0.88 });
      return;
    }
    const ok = await talk(text);
    if (ok && g === gen && next && F.at === next) talk(freeAsk(next));
  }
  /* Tap a card in the sentence to choose another one. */
  function reopenFree(i) {
    if (!P || P.kind !== 'free') return;
    const k = freeSlots()[i];
    if (!k || k === 'end') return;
    stopTalk();
    F.done = false;
    openFree(k);
    renderSlots(); renderBank();
    tip(''); talk(freeAsk(k));
  }


  /* =====================================================================
     9. CARDS AND THE "WATCH ME" DEMO
     ===================================================================== */
  function show(id) { $(id).classList.add('show'); }
  function hide(id) { $(id).classList.remove('show'); }
  function anyCardOpen() { return !!document.querySelector('.overlay.show'); }

  // A new way of playing that turns up inside a stage gets its own card and demo, once
  const KINDS = { which: { name: 'Which picture?', line: 'Read the sentence. Then tap the picture that matches it.' } };
  let newCardTimer = 0, newCardMode = 'new', newCardStage = 1, newCardKind = '';
  function showNewKind(stage, mode, p, kind) {
    stopTalk(); stopIdle();
    newCardMode = mode; newCardStage = stage; newCardKind = kind || ''; cardPlan = p || null;
    const S = kind ? Object.assign({}, STAGES[stage], KINDS[kind], { key: [] }) : STAGES[stage];
    $('newBadge').textContent = mode === 'again' ? 'Let’s look again' : 'Something new';
    $('newTitle').textContent = S.name;
    $('newLine').textContent = S.line;
    $('newKey').innerHTML = S.key.map((r) => `<span class="pp-name r-${r}">${esc(LABEL[r])}</span>`).join('') + (S.key.length && S.mode === 'chunk' ? '<span class="pp-name r-plain">full stop</span>' : '');
    $('newSmall').textContent = kind ? '' : `Stage ${stage} of ${TOP}`;
    show('newCard');
    owlSeq('new', [['land', 0], ['wave', 1150], ['teach', 2700]]);
    const g = ++gen;
    clearTimeout(newCardTimer);
    talk(S.name + '. ' + S.line, { who: owlHost('new') })
      .then(() => { if (g === gen && $('newCard').classList.contains('show')) newCardTimer = setTimeout(startDemoFromCard, FAST ? 5 : 900); });
  }
  function startDemoFromCard() {
    if (!$('newCard').classList.contains('show')) return;
    clearTimeout(newCardTimer);
    hide('newCard');
    runDemo(newCardStage, true, newCardKind);
  }
  const byId = (id) => SCENES.find((s) => s.id === id);
  const demo = (n, step, o) => makePuzzle(n, step, Object.assign({ demo: true }, o));
  const DEMO = {
    who: (n) => demo(n, 0, { scene: byId('leo-jump') }),
    whole: (n) => demo(n, 0, { scene: byId('m-leo-jump-garden') }),
    what: (n) => demo(n, 0, { scene: byId('maya-apple') }),
    order: (n) => demo(n, 0, { scene: byId('o-chasing-rex-milo-garden') }),
    where: (n) => demo(n, 0, { scene: byId('milo-sleep') }),
    pos: (n) => demo(n, 1, { scene: byId('pos-milo-on-box') }),
    and: (n) => demo(n, 0, { scene: byId('kids-wave') }),
    little: (n) => demo(n, 0, { scene: byId('m-maya-dance-garden'), gap: 'is' }),
    many: (n) => demo(n, 1, { scene: byId('many-duck-2') }),
    word: (n) => demo(n, 0, { scene: byId('bee'), form: 'a' }),
    ask: (n) => demo(n, 0, { scene: byId('m-leo-jump-garden'), ask: 'Who' }),
    because: (n) => demo(n, 0, { scene: byId('b-leo-umbrella') }),
    detect: (n) => demo(n, 0, { scene: byId('leo-jump'), mistake: 'stop' }),
    story: (n) => demo(n, 0, { story: 's-seed-maya' })
  };
  const DEMOKIND = { which: (n) => demo(1, 2, { kind: 'which', scene: byId('m-rex-jump-garden') }) };
  /* "Watch me" on the hub's paper stage (kit/turn.js): Ollie builds one, then the child copies that same one. */
  const watch = Turn.show({ curtain: '#4C6284', top: '#F6E8CB' });
  const againBtn = watch.againButton($('picture'), () => showMeAgain());
  const shownOnce = new Set();   // stages Ollie has shown on this visit
  let resume = null;
  function stopDemo() { watch.stop(); resume = null; }
  const cardEl = (id) => document.querySelector(`#bank [data-id="${id}"]`);
  /* What Ollie says before each card. He only talks about himself. */
  function sayCard(id, p, i) {
    const part = p.parts[i];
    if (!part) return 'I finished, so I put a full stop.';
    if (p.gap) return 'A little word is missing. Maya is dancing.';
    if (p.mode === 'word') return i === 0 ? 'I start with the capital letter.' : '';
    if (p.mode === 'story') return ['I look for what happens first.', 'Then I look for what happens next.', 'This one is last.'][i];
    if (id === 'order') return ['Rex is behind. He is doing the chasing.', '', ''][i];
    if (id === 'many') return ['I count. One, two.', 'More than one, so I pick are.'][i] || '';
    if (id === 'pos' && part.role === 'where') return 'He is on the box, so I pick on the box.';
    if (part.role === 'join') return part.text === 'and' ? 'I join them with and.' : 'Because tells me why.';
    if (part.role === 'who') return i ? '' : 'I see who it is.';
    return { doing: 'I look at what is happening.', what: 'Now I pick what.', where: 'Now I pick where.', why: 'I look for the reason.' }[part.role] || '';
  }
  async function act(s, p, id) {
    if (p.kind === 'fix') {
      await s.tell('One thing is wrong. I check the start first.');
      await s.tell('Leo has a capital letter. That is fine.'); s.bead();
      await s.tell('I check the end. The full stop is missing.');
      await s.tap(() => document.querySelector(`#slots [data-tok="${p.at[0]}"]`));
      await onTok(p.at[0], true); s.bead();
    } else if (p.kind === 'pick' || p.kind === 'which') {
      const list = p.opts || p.pics, right = list.find((x) => x.ok);
      if (p.kind === 'which') { await s.tell(sentenceText(p.parts, '.')); s.bead(); await s.tell('I look for Rex, and he is jumping.'); }
      else if (p.isQ) { await s.tell(p.parts.map((x) => x.text).join(' ') + '?'); s.bead(); await s.tell('Who asks for a name. Leo is the one jumping.'); }
      else { await s.tell('I read them. This one stops too soon.'); s.bead(); await s.tell('This one says who, and what he is doing.'); }
      await s.tap(() => pickEl(right.id));
      await onPick(right.id, true); s.bead();
    } else {
      while (T.phase === 'build') {
        const i = T.at, line = sayCard(id, p, i), r = rightCard();
        if (!r) return;
        if (line) await s.tell(line);
        await s.tap(() => cardEl(r.id));
        await place(r, i, true);
        s.bead();
        await s.wait(260);
      }
    }
    await s.wait(600);
  }
  function runDemo(n, isNew, kind) {
    stopTalk(); stopIdle();
    const id = SID(n), make = () => (kind ? DEMOKIND[kind](n) : DEMO[id](n)), p = make();
    return watch.run({
      again: !isNew || newCardMode === 'again',
      parts: p.kind === 'build' ? p.parts.length + (p.noEnd ? 0 : 1) - (p.given || []).filter(Boolean).length : 2,
      set() { hideCards(); startPuzzle(p); window.scrollTo(0, 0); },
      async act(s) {
        await act(s, p, id);
        shownOnce.add(n);
        if (kind && !st.kinds.includes(kind)) { st.kinds.push(kind); saveState(); }
        if (isNew && cardPlan) { ladder.shown(cardPlan); cardPlan = null; }   // he has now been shown this kind
      },
      yours() { startPuzzle(Object.assign(p.kind === 'fix' ? make() : p, { demo: false, copy: true })); }
    });
  }
  // Ollie waits in the picture's corner: tap him to see it again
  function showMeAgain() {
    if (!P || !T || T.phase !== 'build' || P.kind === 'free' || watch.on || anyCardOpen()) return;
    const back = P.copy ? resume : Object.assign(P, { prompted: true });
    newCardMode = 'again';
    runDemo(P.stage, false, P.kind === 'which' ? 'which' : '');
    resume = back;
  }

  const SPEAK = $('sayBtn').innerHTML;   // the little speaker: tap a sentence to hear it
  function showEnd() {
    stopTalk(); stopIdle();
    const sitTarget = ladder && ladder.RULES && ladder.RULES.sitting ? ladder.RULES.sitting : 10;
    try { Stars.done({ kind: 'sitting', fullSitting: true, targetSitting: sitTarget }); } catch (e) {}
    const n = sittingBuilt.length;
    $('endTitle').textContent = `That’s ${n} sentence${n === 1 ? '' : 's'}!`;
    $('endLine').textContent = 'Have a rest, or keep going.';
    $('builtList').innerHTML = sittingBuilt.map((b, i) => `<button type="button" data-b="${i}"><span>${esc(b.t)}</span>${SPEAK}</button>`).join('');
    show('endCard');
    owlAct('end', 'dance', 2600);
    talk(`That’s ${n} sentence${n === 1 ? '' : 's'}! Have a rest, or keep going.`, { who: owlHost('end') });
    ladder.newSitting();
    freeDone = false;
  }

  /* =====================================================================
     10. NUDGES – point where to look, never the answer
     ===================================================================== */
  function stopIdle() { clearTimeout(idleTimer); }
  function armIdle() {
    clearTimeout(idleTimer);
    if (!T || T.demo || FAST || P.kind === 'free') return;
    const g = gen;
    idleTimer = setTimeout(() => {
      if (!alive(g) || !T || T.demo || T.phase !== 'build' || anyCardOpen()) return;
      T.idle++;
      T.idlePrompted = true;
      if (P.kind === 'fix') {
        const q = T.idle > 1 ? 'Check the start and the end of the sentence.' : 'Find the mistake and tap it.';
        tip(T.idle > 1 ? q : ''); talk(q);
      } else if (P.kind === 'pick' || P.kind === 'which') {
        const q = T.idle > 1 && P.kind === 'which' ? sentenceText(P.parts, '.') : P.tapSay;
        tip(T.idle > 1 ? 'Look at each one. Take your time.' : ''); talk(q);
      } else {
        const s = document.querySelector(`#slots [data-slot="${T.at}"]`);
        if (s) { s.classList.remove('ask'); void s.offsetWidth; s.classList.add('ask'); }
        const q = slotQuestion(T.at);
        tip(P.ask || P.gap || P.mode === 'story' ? '' : q); talk(q);
        if (T.idle > 1 && T.at < P.parts.length && P.scene.setup) { const r = P.parts[T.at].role; if (r !== 'plain') SC.glow(r === 'join' ? 'doing' : r, 1800, 'hint'); }
      }
      armIdle();
    }, RULES.idleHintMs);
  }

  /* =====================================================================
     11. GROWN-UPS PANEL AND TOP BAR
     ===================================================================== */
  function updateTop() {
    if (!ladder) return;
    let line = ladder.label();
    if (P && P.kind === 'free') line = 'Make it happen';
    else if (P && P.warm) line += ' · warm-up'; else if (P && P.review) line += ' · remember this one?';
    $('stageLine').textContent = line;
  }
  const fmt = (f, t) => (t ? `${f} of ${t} right first time` : 'not tried yet');
  let resetArmed = false;
  function renderGrownups() {
    const g = ladder.panel();   // the same words in every game on the ladder
    let bandSuffix = '';
    if (window.Curriculum) {
      const gDef = Curriculum.game('writing/sentence-studio.html');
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
    $('gpTags').textContent = 'Name tags: ' + TAGS[st.tags];
    $('gpSkills').innerHTML = g.skills.map((k) => `<li><b>${esc(k.name)}:</b> ${fmt(k.f, k.t)}</li>`).join('');
    $('gpBuilt').innerHTML = st.built.length ? st.built.slice(-14).reverse().map((b) => `<li>${esc(b.t)} ${b.ok ? '' : '<span class="small">(after a try)</span>'}</li>`).join('') : '<li>None yet.</li>';
    $('gpReset').textContent = 'Start again from stage 1';
    resetArmed = false;
  }
  function updateSoundBtn() {
    const on = voiceOn() || soundsOn();
    $('soundIco').textContent = on ? '🔔' : '🔕';
    $('soundText').textContent = on ? 'Sound on' : 'Sound off';
  }
  function hideCards() { ['newCard', 'endCard', 'expertCard', 'startCard', 'meetCard'].forEach(hide); clearTimeout(newCardTimer); if (meetScene) { meetScene.stop(); meetScene.clear(); } }
  function measureBar() {
    const h = $('topbar').getBoundingClientRect().bottom;
    document.documentElement.style.setProperty('--bar-h', Math.max(0, Math.round(h)) + 'px');
  }
  async function readCards() {
    if (!P || !T || !['build', 'free'].includes(T.phase)) return;
    stopTalk(); stopIdle();
    const g = gen;
    if (P.kind === 'fix') { await talk(P.toks.map((t) => t.text).join(' ')); armIdle(); return; }
    if (P.kind === 'which') { await talk(sentenceText(P.parts, '.')); armIdle(); return; }
    const list = P.kind === 'free' ? freeCards().map((o) => ({ id: 'f-' + o.v, text: o.t, kind: o.v === '.' ? 'end' : 'part' })) : P.opts || P.cards;
    for (const c of list) {
      if (T.used.has(c.id) || !alive(g)) continue;
      const el = document.querySelector(`#bank [data-id="${c.id}"]`);
      if (el) el.classList.add('lit');
      const ok = await talk(c.kind === 'end' ? sayMark(c.text) : c.text);
      if (el) el.classList.remove('lit');
      if (!ok) break;
      await wait(150);
    }
    armIdle();
  }

  /* =====================================================================
     12. WIRING
     ===================================================================== */
  function bind() {
    $('bank').addEventListener('click', (e) => {
      const fr = e.target.closest('[data-free]'); if (fr) return onFree(fr.dataset.free);
      const c = e.target.closest('.card'); if (c && c.dataset.id) return onCard(c.dataset.id);
      if (e.target.closest('#nextBtn')) return onNext();
    });
    $('pics').addEventListener('click', (e) => { const b = e.target.closest('.pic'); if (b && b.dataset.id) onCard(b.dataset.id); });
    $('slots').addEventListener('click', (e) => {
      const fs = e.target.closest('[data-fslot]'); if (fs) return reopenFree(Number(fs.dataset.fslot));
      const t = e.target.closest('.tok'); if (t) return onTok(Number(t.dataset.tok));
      const c = e.target.closest('.slot.filled .card'); if (c) { const card = P && T && (T.filled.find((x) => x && x.id === c.dataset.id) || (P.kind !== 'build' && P.parts.map(givenCard).find((x) => x.id === c.dataset.id))); if (card) { stopTalk(); talk(card.kind === 'end' ? sayMark(card.text) : card.text); } }
    });
    $('side').addEventListener('click', (e) => {
      if (e.target.closest('#readCards')) return readCards();
    });
    $('sayBtn').addEventListener('click', () => {
      if (!P) return;
      stopTalk();
      if (P.kind === 'free') { talk(freeText() || 'Who is in your picture?'); return; }
      if (P.kind === 'pick' && !P.isQ && T.phase === 'build') { talk(P.ask1); return; }
      if (T.phase !== 'build' || P.kind !== 'build' && P.kind !== 'fix') return readSentence(gen);
      const so = P.kind === 'fix' ? P.toks.map((t) => t.text).join(' ') : T.filled.filter(Boolean).map((c) => (c.kind === 'end' ? '' : c.text)).join(' ');
      if (so) talk(so); else talk(slotQuestion(T.at));
    });
    $('startBtn').addEventListener('click', () => {
      hide('startCard');
      ART.sound('magic');
      leaveStart();
      started = true;
      if (!st.met && ladder.stage <= TAG_STAGES) startMeet(); else nextPuzzle();
    });
    $('startFree').addEventListener('click', () => { hide('startCard'); ART.sound('magic'); leaveStart(); started = true; startFree(false); });
    $('startMeet').addEventListener('click', () => { hide('startCard'); ART.sound('magic'); leaveStart(); started = true; startMeet(); });
    $('meetNext').addEventListener('click', meetNext);
    $('meetTaps').addEventListener('click', (e) => { const b = e.target.closest('[data-who]'); if (b) meetTap(b.dataset.who); });
    $('meetHear').addEventListener('click', () => { stopTalk(); talk(meet.say); });
    $('endFree').addEventListener('click', () => { hide('endCard'); stopTalk(); sittingBuilt = []; startFree(false); });
    $('watchBtn').addEventListener('click', startDemoFromCard);
    $('keepBtn').addEventListener('click', () => { hide('endCard'); stopTalk(); sittingBuilt = []; nextPuzzle(); });
    $('builtList').addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (b) { stopTalk(); talk(sittingBuilt[Number(b.dataset.b)] ? sittingBuilt[Number(b.dataset.b)].t : b.textContent); } });
    $('expertBtn').addEventListener('click', () => { hide('expertCard'); nextPuzzle(); });
    $('soundBtn').addEventListener('click', () => {
      const on = !(voiceOn() || soundsOn());
      setting('readAloud', on); setting('sounds', on);
      if (!on) stopTalk();
      updateSoundBtn();
    });
    $('gpBtn').addEventListener('click', () => { stopIdle(); renderGrownups(); show('gpCard'); });
    $('gpClose').addEventListener('click', () => { hide('gpCard'); armIdle(); });
    $('gpCard').addEventListener('click', (e) => { if (e.target === $('gpCard')) { hide('gpCard'); armIdle(); } });
    $('gpStages').addEventListener('click', (e) => {
      const b = e.target.closest('[data-stage]'); if (!b) return;
      stopDemo(); hideCards(); hide('gpCard');
      ladder.moveTo(Number(b.dataset.stage));
      started = true;
      nextPuzzle();
    });
    const here = () => { renderGrownups(); if (started && P && !T.demo) play({ stage: ladder.stage, step: ladder.step }); };
    $('gpEasier').addEventListener('click', () => { ladder.easier(); here(); });
    $('gpUndoJump').addEventListener('click', () => { ladder.undoJump(); here(); });
    $('gpHarder').addEventListener('click', () => { ladder.harder(); here(); });
    $('gpShow').addEventListener('click', () => { hide('gpCard'); stopDemo(); hideCards(); started = true; showNewKind(ladder.stage, 'again'); });
    $('gpVoice').addEventListener('click', () => { setting('readAloud', !voiceOn()); if (!voiceOn()) stopTalk(); renderGrownups(); updateSoundBtn(); });
    $('gpSounds').addEventListener('click', () => { setting('sounds', !soundsOn()); renderGrownups(); updateSoundBtn(); });
    $('gpTags').addEventListener('click', () => { const k = Object.keys(TAGS); st.tags = k[(k.indexOf(st.tags) + 1) % k.length]; saveState(); renderGrownups(); if (P && P.scene && P.scene.setup && !P.pics) buildScene(P.scene); });
    $('gpReset').addEventListener('click', () => {
      if (!resetArmed) { resetArmed = true; $('gpReset').textContent = 'Tap again to start from stage 1'; return; }
      st.recent = []; st.keys = []; st.kinds = []; freeDone = false;
      ladder.restart();
      hide('gpCard'); stopDemo(); hideCards(); sittingBuilt = []; started = true;
      nextPuzzle();
    });
    document.addEventListener('keydown', (e) => {
      if (anyCardOpen() || !T || T.demo) return;
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === 'Enter' && T.phase === 'done' && $('nextBtn')) { e.preventDefault(); onNext(); }
    });
    let rt = 0;
    window.addEventListener('resize', () => { measureBar(); clearTimeout(rt); rt = setTimeout(() => { reframe(); if ($('startCard').classList.contains('show')) fitStart(); }, 150); });
  }

  /* =====================================================================
     13. START
     ===================================================================== */
  let startScene = null;
  // Emptied as well as stopped: a hidden picture would keep the sky's colours that the next picture needs
  function leaveStart() { if (startScene) { startScene.stop(); startScene.clear(); } }
  /* everyone from Leo to Ollie, the ground along the bottom, more sky when the picture is tall */
  function fitStart() {
    const b = $('startScene').getBoundingClientRect(), as = b.width && b.height ? b.width / b.height : 1.4, w = Math.max(590, 330 * as), h = w / as;
    startScene.view(`${462 - w / 2} ${400 - h} ${w} ${h}`);
  }
  function init() {
    ART.setSoundCheck(soundsOn);
    SC = ART.makeScene($('scene'), { paper: true });
    makeLadder();
    updateTop();
    updateSoundBtn();
    bind();
    measureBar();
    setTimeout(measureBar, 400);
    // The cast says hello on the Start card
    startScene = ART.makeScene($('startScene'), { paper: true });
    startScene.bg('park');
    startScene.kid('leo', { x: 235, y: 372, s: 0.86, act: 'wave' });
    startScene.kid('maya', { x: 345, y: 372, s: 0.86, act: 'dance' });
    startScene.cat({ x: 448, y: 374, s: 0.78, act: 'sit' });
    startScene.dog({ x: 572, y: 376, s: 0.76, act: 'wag', flip: true });
    const ow = startScene.owl({ x: 646, y: 250, s: 0.5, act: 'fly', noShadow: true });
    ow.path = (t, a) => { const w = ART.REDUCED ? 0.5 : t * Math.PI * 2 / 8; a.x = 646 + 38 * Math.sin(w); a.y = 250 + 14 * Math.sin(2 * w); a.rot = 9 * Math.cos(w); };
    startScene.actors.forEach((a) => tagActor(startScene, a));
    SC.bg('plain');
    $('startMeet').hidden = !st.met;
    $('startFree').hidden = ladder.stage < 2;
    show('startCard');
    fitStart();
  }

  /* For the automatic tests */
  window.sentenceGame = {
    get state() { return ladder.state; }, get ladder() { return ladder; }, get own() { return st; },
    get P() { return P; }, get T() { return T; }, get SC() { return SC; },
    RULES, STAGES, SCENES, SID, SNUM, saveState, loadState: () => makeLadder(), makePuzzle, startPuzzle, nextPuzzle, play,
    moveToStage: (n) => ladder.moveTo(n), runDemo, showEnd, showNewKind, startFree, onFree, reopenFree, get F() { return F; }, freeCards, freeText, onCard, onPick, onTok, FORM, POOL, scenesFor, questionsFor, lookAlikes, rightCard, slotQuestion,
    set fast(v) { FAST = !!v; }, get fast() { return FAST; },
    startMeet, meetTap, meetNext, get meet() { return meet; }, tagsOn,
    stopDemo, hideCards, parse, words, qWords
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
