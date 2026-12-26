/* My Body – the app (game.js).
   One app, a ladder per chapter (Kas, 21 Dec 2026): science/human-body.html?ch=outside is chapter 1, saved and
   reported as "science/human-body/outside.html" (kit/stars.js and kit/kit.js read <html data-chapter-param="ch">).
   With no chapter in the address it is the front page: one big "Carry on". A child never picks a topic (Kas, 22 Dec
   2026): a grown-up can, in the press-and-hold panel.

   One route (RULES.md §9, Kas, 21 Dec 2026): route.js picks the next chapter in school-year order and says how many
   of this chapter's stages are open. When he finishes the open ones, the end card takes him on to the next chapter.

   Teach first (Kas, 21 Dec 2026): each stage starts with its scene (scenes.js, played by theatre.js): the figure
   shows and names the parts by itself, nothing can be pressed, then he does one small thing in it, then the questions.
   The first question is about the last thing he saw. "Watch again" replays the scene.

   Watch me (watch.js, kit/turn.js): the first time a way of answering comes up, Ollie shows it with the paper hand,
   inside the scene or just before the puzzle; the child's first go is the same example, with no star. Tapping Ollie
   shows it again. A child who knows how to drag a name never sees it for the next set of names.

   The ladder (kit/ladder.js) decides what comes next; the coach (kit/coach.js) does the cards, the demo finger,
   the banner and the 👪 panel; the tap guard (kit/guard.js) ignores fast tapping. This file makes each puzzle
   from the chapter's stages (ch-*.js), draws it on the body (body-art.js) with the words from atlas.js.

   Autism first (the plan, "Autism in every part of it"): one instruction, always the same shape ("Tap the nose.");
   one name per part; plain words; nothing moves except the part asked about; no timers; help that steps up
   (a pause → a visual reminder; a miss → where to look; 2 misses → the right part glows; 3 → shown); the
   wrong choice greys out; "tap everything" never works; a few words after a right answer, no explanations. */
(function () {
  'use strict';
  const A = window.BodyArt, AT = window.BodyAtlas, P = window.BodyPaper, W = window.BodyWatch;
  const $ = (id) => document.getElementById(id);
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rand(a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NS = 'http://www.w3.org/2000/svg';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const asLine = (word) => cap(word) + (/[.!?]$/.test(word) ? '' : '.');   // a name or an answer, as it is said (one recording each)

  const chId = (new URLSearchParams(location.search).get('ch') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  let CH = (window.BodyChapters || {})[chId];             // (the "Remember" round borrows other chapters' questions)
  const PLAIN = ['outside', 'care'];   // chapters about the outside of the body: the figure in shorts
  const SCENES = (window.BodyScenes || {})[chId] || {};

  /* ---------- the picture box for each view: wide enough for labels on both sides ---------- */
  // Puzzles with labels get room for them on both sides; every other puzzle shows the picture as big as it fits.
  const LABEL_KINDS = ['label', 'missing', 'wrong', 'place'];
  function viewBox(view, kind) {
    const b = A.box(view);
    if (kind && LABEL_KINDS.indexOf(kind) < 0) return b.slice();
    // at least 1.9 times as wide; wider still when the screen has the room (the labels then sit clear of the body)
    const f = fig(), room = f && f.clientHeight ? f.clientWidth / f.clientHeight : 0;
    // (a wide picture, like the arm from the side, needs less: its labels sit beside a short picture)
    const w = b[2] > b[3] ? b[2] * 1.6 : Math.max(b[2] * 1.9, Math.min(b[2] * 3, b[3] * room * 0.98)), x = b[0] - (w - b[2]) / 2;
    return [x, b[1], w, b[3]];
  }
  const U = (view) => A.box(view)[3] / 900;   // one "unit" of size in this view (front view = 1); the height never changes with the labels

  /* ---------- which parts are near each other (kept apart in early steps) ---------- */
  const GROUP = { arm: 'arm', hand: 'arm', elbow: 'arm', shoulder: 'arm', wrist: 'arm', leg: 'leg', knee: 'leg', foot: 'leg', thigh: 'leg', shin: 'leg', ankle: 'leg', hip: 'leg', calf: 'leg', heel: 'leg',
    head: 'head', neck: 'head', ear: 'head', chest: 'body', tummy: 'body', back: 'body', bottom: 'body',
    eye: 'top', eyebrow: 'top', eyelash: 'top', forehead: 'top', nose: 'mid', cheek: 'mid', mouth: 'low', lips: 'low', teeth: 'low', chin: 'low',
    finger: 'tip', nail: 'tip', thumb: 'side', knuckle: 'mid', palm: 'mid', toe: 'front', toenail: 'front', sole: 'under', heel2: 'back', ankle2: 'back',
    gums: 'inmouth', tongue: 'tongue', incisor: 'front', canine: 'corner', premolar: 'cheek', molar: 'cheek',
    oesophagus: 'oesophagus', stomach: 'stomach', liver: 'liver', smallIntestine: 'small', largeIntestine: 'large', rectum: 'end', anus: 'end',
    villus: 'villus', bloodVessel: 'blood',
    skull: 'skull', jaw: 'skull', backbone: 'spine', vertebrae: 'spine', ribs: 'ribs', sternum: 'ribs', breastbone: 'ribs', collarbone: 'shoulderB', clavicle: 'shoulderB', scapula: 'shoulderB',
    upperArmBone: 'armB', humerus: 'armB', forearmBones: 'armB', radius: 'armB', ulna: 'armB', handBones: 'handB', pelvis: 'hipB',
    thighBone: 'legB', femur: 'legB', kneecap: 'legB', shinBones: 'legB', tibia: 'legB', fibula: 'legB', footBones: 'footB',
    shoulderMuscle: 'armM', biceps: 'armM', triceps: 'armM', forearmMuscles: 'armM', chestMuscle: 'bodyM', tummyMuscles: 'bodyM', backMuscles: 'bodyM',
    bottomMuscle: 'hipM', thighMuscle: 'legM', quadriceps: 'legM', hamstrings: 'legM', shinMuscle: 'legM', calfMuscle: 'legM', tendon: 'armM',
    heart: 'heart', lungs: 'lungs', arteries: 'artery', veins: 'vein', bodyBox: 'bodyBox', rightSide: 'rightH', leftSide: 'leftH',
    rightAtrium: 'rightH', rightVentricle: 'rightH', leftAtrium: 'leftH', leftVentricle: 'leftH', aorta: 'artery', pulmonaryArtery: 'artery', venaCava: 'vein', pulmonaryVein: 'vein', valves: 'valve',
    redBloodCell: 'red', whiteBloodCell: 'white', platelet: 'platelet', plasma: 'plasma',
    windpipe: 'airway', bronchi: 'airway', bronchiole: 'airway', diaphragm: 'diaphragm', airSacs: 'sacs', alveoli: 'sacs', capillaries: 'blood',
    jar: 'jar', tube: 'tube', yTube: 'tube', balloons: 'balloons', sheet: 'sheet',
    eyelid: 'lid', eyeWhite: 'white', iris: 'iris', pupil: 'pupil', lamp: 'lamp', ball: 'ball', cornea: 'front', lens: 'lens', retina: 'back', opticNerve: 'nerve',
    outerEar: 'outer', earCanal: 'canal', eardrum: 'drum', earBones: 'middle', cochlea: 'inner', hearingNerve: 'nerve',
    cellMembrane: 'edge', cytoplasm: 'jelly', nucleus: 'nucleus', mitochondria: 'mito', nerveCell: 'nerveC', muscleCell: 'muscleC', ciliatedCell: 'ciliaC',
    cellL: 'L1', tissue: 'L2', organL: 'L3', system: 'L4', organism: 'L5',
    brain: 'brain', apple: 'thing', drum: 'thing',
    baby: 'age1', toddler: 'age2', child: 'age3', teenager: 'age4', adult: 'age5', olderAdult: 'age6' };

  // A part's area in its view (small parts are checked first when a tap could be two parts).
  function areaOf(view, id) {
    return (A.hits(view)[id] || []).reduce((t, sh) => {
      if (sh.c) return t + Math.PI * sh.r * sh.r;
      let a = 0; const p = sh.p; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]);
      return t + Math.abs(a / 2);
    }, 0) / Math.max(1, (A.hits(view)[id] || []).length);
  }
  // Two parts overlap in a picture (a finger and its nail, a leg and its knee): never offered side by side,
  // so a glow never sits on top of another glow.
  const centreOf = (sh) => sh.c ? sh.c : [sh.p.reduce((t, q) => t + q[0], 0) / sh.p.length, sh.p.reduce((t, q) => t + q[1], 0) / sh.p.length];
  function overlaps(view, a, b) {
    const H = A.hits(view), sa = H[a] || [], sb = H[b] || [];
    return sa.some((x) => sb.some((y) => A.inShape(y, centreOf(x)[0], centreOf(x)[1]) || A.inShape(x, centreOf(y)[0], centreOf(y)[1])));
  }
  const bySize = (view, ids) => ids.slice().sort((a, b) => areaOf(view, a) - areaOf(view, b));
  const inView = (view, ids) => ids.filter((id) => A.hits(view)[id] && AT.BY[id]);

  /* ======================================================================
     THE FRONT PAGE (no chapter in the address)
     ====================================================================== */
  const R = window.BodyRoute, CHAPTERS = window.BodyChapters || {};
  // The route on the saved record (kit/route.js). A chapter a grown-up has hidden or retired (Parent Report) is left out.
  // Progress from before the rebuild is brought over first, and he meets the lessons he never had (oldsaves.js).
  const OLD = window.BodyOldSaves;
  Object.keys(CHAPTERS).forEach((ch) => {
    let all = {}; try { all = Kit.rawStore().settings || {}; } catch (e) { return; }
    const d = R.savedOf(all, ch), now = OLD.bring(d, ch, CHAPTERS[ch].STAGES, R.YEARS);
    if (!d) return;
    if (now !== d) { const rec = all[R.keyOf(ch)]; try { Kit.setting(R.keyOf(ch), rec.data ? Object.assign({}, rec, { data: now }) : now); } catch (e) { /* not saved: next time */ } }
    CHAPTERS[ch].STAGES = OLD.order(CHAPTERS[ch].STAGES, now.metBefore, R.YEARS);
  });
  const route = R.live(CHAPTERS), settings = route.settings, program = route.program, saveProgram = route.save, isShown = route.shown;
  // One lesson a grown-up can leave out: medicines, smoke, vapes and alcohol. It is the last in its chapter, so no other lesson moves.
  const LEAVE = 'medicines', leftOut = () => (program().leaveOut || []).includes(LEAVE);
  if (leftOut() && CHAPTERS.care) { const L = CHAPTERS.care.STAGES; if (L[L.length - 1].id === LEAVE) L.pop(); }
  const shows = {};   // front page: how many times each layer's scenes have been watched on this visit
  if (!CH) { home(); return; }

  /* ======================================================================
     A CHAPTER ON THE LADDER
     ====================================================================== */
  // The route says how many of this chapter's stages are open (route.js); the ladder is given only those, and the
  // record it loads and saves goes through the route, so a chapter can wait for a later school year.
  const ALL = CH.STAGES;
  /* ---------- one fact at a time (autism first: no paragraph before a puzzle) ----------
     A stage's line is its teaching. The stage card shows only its first sentence or two, plus any sentence no
     puzzle in the stage leads to. Every other sentence is taught where it is needed: the first time a puzzle
     needs it, it shows above the question ("📖 ...") and is read out first; that puzzle counts as prompted.
     After a miss the same sentence comes back as "Remember: ...". Met sentences are saved with the chapter. */
  function words(t) {
    const STOP = ['what', 'which', 'does', 'this', 'that', 'they', 'them', 'there', 'with', 'from', 'into', 'your', 'have', 'when', 'where', 'look', 'part', 'parts', 'body', 'the', 'and', 'are', 'you', 'can', 'its', 'for', 'has', 'not', 'but', 'all', 'one', 'out', 'how', 'who', 'why', 'was', 'very', 'some', 'more', 'than', 'then', 'each', 'like', 'make', 'makes', 'only', 'also', 'both', 'it'];
    return String(t).toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && STOP.indexOf(w) < 0).map((w) => w.replace(/([^su])s$/, '$1').replace(/e$/, ''));
  }
  const sentencesOf = (line) => (String(line || '').match(/[^.!?]+[.!?]/g) || []).map((x) => x.trim());
  // The sentence (this stage's line first, then the stages before it) that holds a word of the answer; the
  // question's words break ties. Never a sentence without the answer in it.
  function bestSentence(stageNo, answerWord, question) {
    let cand = [];
    for (let n = stageNo; n >= 1; n--) cand = cand.concat(sentencesOf(STG[n] && STG[n].full));
    const ans = words(answerWord), qw = words(question || '');
    let best = '', score = 0;
    cand.forEach((x) => {
      // (a note about the picture, or a "use everything" line, never answers a question)
      if (/^Use everything/.test(x) || /\bin (the|these) pictures?\b/i.test(x)) return;
      const w = words(x), a = ans.filter((k) => w.indexOf(k) >= 0).length;
      const n = a ? a * 2 + qw.filter((k) => w.indexOf(k) >= 0).length : 0;
      if (n > score) { score = n; best = x; }
    });
    return best;
  }
  // What a puzzle's answer is, in words (for finding the sentence that teaches it).
  function partWord(id, withJob) { const p = AT.BY[id]; return p ? p.name + (withJob && p.job ? ' ' + p.job : '') : ''; }
  function answersOf(spec, stageNo) {
    if (spec.k === 'choose') return ((CH.BANKS || {})[spec.bank] || []).map((q) => [optionWord(q.a), q.q]);
    if (['tap', 'name', 'job', 'jobTap', 'label', 'place', 'missing'].indexOf(spec.k) >= 0) return (spec.pool || []).map((id) => [partWord(id, spec.k === 'job' || spec.k === 'jobTap'), '']);
    return [];
  }
  function optionWord(id) { return (CH.OPTS && CH.OPTS[id] && CH.OPTS[id].word) || (id === 'out' ? 'out of the body, when you go to the toilet' : AT.word(id)); }
  // The card: the lead (first sentence, then more while it stays short) and any sentence no puzzle reaches.
  function cardOf(st, stageNo) {
    const all = sentencesOf(st.line);
    if (all.join(' ').length <= 150) return st.line;
    const lead = [all[0]];
    for (let i = 1; i < all.length && (lead.join(' ') + ' ' + all[i]).length <= 150; i++) lead.push(all[i]);
    const reached = new Set();
    st.steps.forEach((sp) => sp.mix.forEach((m) => answersOf(m, stageNo).forEach(([a, q]) => { const b = bestSentence(stageNo, a, q); if (b) reached.add(b); })));
    return all.filter((x) => lead.indexOf(x) >= 0 || !reached.has(x)).join(' ');
  }
  const MET = {};
  const keyOf = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  // The sentence to teach before this puzzle, the first time it is needed ('' when nothing new is needed).
  function learnFirst(it) {
    let cands = [];
    if (it.kind === 'choose') cands = [[optionWord(it.q.a), it.q.q]];
    else if (['tap', 'name', 'job', 'jobTap'].indexOf(it.kind) >= 0 && it.target) cands = [[partWord(it.target, it.kind === 'job' || it.kind === 'jobTap'), '']];
    else if ((it.kind === 'label' || it.kind === 'place') && it.labels) cands = it.labels.map((l) => [partWord(l.id), '']);
    else if (it.kind === 'missing' && it.gap) cands = [[partWord(it.gap), '']];
    // a sentence already on this stage's card, or an earlier stage's card, has been taught
    const cards = STG.slice(1, it.stage + 1).map((x) => x.line).join(' ');
    for (const [a, q] of cands) {
      const b = bestSentence(it.stage, a, q);
      if (!b || cards.indexOf(b) >= 0 || MET[keyOf(b)]) continue;
      MET[keyOf(b)] = 1;
      return b;
    }
    return '';
  }

  const practice = BodyPractice.create();
  const STAGES = route.open(chId).map(st => BodyPractice.stage(chId, st)), TOP = STAGES.length;
  let STG = [null].concat(STAGES.map((st) => Object.assign({}, st, { full: st.line })));
  const sceneOf = (n) => (!round && STG[n] && SCENES[STG[n].id]) || null;   // the stage's scene (scenes.js), if it has one
  STAGES.forEach((st, i) => { STG[i + 1].line = cardOf(STG[i + 1], i + 1); });
  let metBefore = [], ladder = null;   // (metBefore: finished before the rebuild, oldsaves.js; skipped: still to come, for the Parent Report)
  ladder = Ladder.create({ stages: STAGES, rules: { warmups: 0 }, words: CH.words, storage: route.storage(chId), keep: {
    save: () => ({ ...practice.save(), met: Object.keys(MET), rebuilt: 1, metBefore, skipped: metBefore.length ? ALL.slice(ladder ? ladder.stage : 0).map((s) => s.id) : [] }),
    load: (d) => { practice.load(d); metBefore = (d && d.metBefore) || []; (d && Array.isArray(d.met) ? d.met : []).forEach((k) => { MET[k] = 1; }); },
  } });
  const S = {
    plan: null, item: null, missed: false, misses: 0, solved: false, paused: true, started: false,
    support: 'none', nextTimer: 0, warmups: [], lastTarget: '', tone: 0, picked: null, demo: false
  };
  const coach = Coach.create({
    ladder: () => ladder, stages: STG, top: TOP, shell: '.app-shell',
    words: { items: CH.words.items, expert: CH.words.expert, expertLine: CH.words.expertLine },
    onPause: () => { S.paused = true; clearTimers(); },
    onStart: () => { S.started = true; route.arrive(chId); coach.hideAllCards(); startRound(); S.warmups = practice.warmups(ladder, !!round); next(); },
    turn: { curtain: '#617359', top: '#EBD9B8' },      // the paper stage and the hand, in this app's sage and sand (kit/turn.js)
    onTurn: () => takeTurn(),
    onKeepGoing: () => { const to = moveOn(); if (to) { location.href = '?ch=' + encodeURIComponent(to.ch); return; } coach.hideAllCards(); next(); },
    canNext: () => S.solved && !S.paused && !coach.demo.running,
    onNext: () => next(),
    onRestart: () => { practice.returning(null); S.warmups = []; S.after = S.held = S.back = null; pacing.reset(); endRound(); if (!S.started) return; if (window.Theatre) Theatre.stop(); coach.stopDemo(); coach.hideAllCards(); coach.hideBanner(); $('turnBtn').classList.remove('visible'); next(); },
    onShowHow: (n) => { clearTimers(); S.warmups = []; S.held = S.back = null; S.started = true; endRound(); if (window.Theatre) Theatre.stop(); runDemo({ stage: n, step: 0 }, makeItem({ stage: n, step: 0 }, true), true); },
    onStopDemo: () => { S.demo = false; S.hand = S.first = null; },
  });
  document.title = 'My Body: ' + CH.title;
  $('chapterTitle').textContent = CH.title;
  $('startTitle').textContent = CH.title;

  const pacing = BodyPacing.create(coach, S, pulseChoices, idleClue);
  const strip = BodyFeel.strip(S);
  function clearTimers() { pacing.stop(); clearTimeout(S.nextTimer); }
  // May the ladder offer a try at the next stage? (practice.js: not after two easy answers alone.)
  function previewRules() { STAGES.forEach((st) => { st.noJump = !BodyPractice.mayTry(st, ladder); }); }
  previewRules();
  // An old save may have been in the middle of a preview that now requires teaching.
  if (ladder.state.chal && ladder.S(ladder.state.chal.to).noJump) ladder.state.chal = null;

  /* ---------- what comes next ---------- */
  function next() {
    clearTimers();
    strip.clear();
    coach.hideBanner();
    if (round) { askRound(); return; }
    if (S.back) { comeBack(); return; }                 // the puzzle he was on when he asked Ollie to show one again
    const held = S.held; S.held = null;                 // …or the one Ollie's example came before
    const plan = held || S.warmups.shift() || practice.next(ladder);
    if (!plan.card && !plan.review && !plan.warm && !plan.peek && S.plan?.review) plan.returning = true;
    coach.updatePanel();
    if (plan.card && window.Theatre) Theatre.leave();
    if (plan.card === 'end') { S.paused = true; coach.endSitting(); return; }
    if (plan.card === 'expert') { S.paused = true; partDone(); return; }
    if (plan.card) {
      pacing.reset();
      if (sceneOf(plan.stage) && window.Theatre) playScene(plan); else kindCard(plan);
      return;
    }
    S.plan = plan;
    if (playBefore(plan)) return;
    const it = makeItem(plan);
    // a way of answering he has not met: Ollie shows this one first, and his own first go is the same one
    if (!plan.review && !plan.warm && !knows(W.wayOf(it.kind))) { S.held = plan; runDemo(plan, short(it)); return; }
    if (window.Theatre && Theatre.playing) {            // the scene has just ended: its last words, then the question
      const tok = coach.demo.token;
      S.paused = true;
      Theatre.finish().then((ok) => { if (ok && tok === coach.demo.token) show(it, false); });
      return;
    }
    show(it, false);
  }

  /* ---------- the ways of answering he has met (watch.js), kept with the program ----------
     Someone who was already playing has met the two that every stage uses. */
  if (!program().ways) saveProgram({ ways: route.begun() ? ['tap', 'card'] : [] });
  const knows = (way) => (program().ways || []).indexOf(way) >= 0;
  function met(way) { if (way && !knows(way)) saveProgram({ ways: (program().ways || []).concat(way) }); }
  // Ollie's example is a small one.
  function short(it) { if (it.labels && it.labels.length > 3 && (it.kind === 'label' || it.kind === 'place')) it.labels = it.labels.slice(0, 3); return it; }

  /* ---------- the daily "Remember" round ----------
     The first chapter opened each day starts with three short questions from the OTHER chapters he has finished stages
     in (route.js chooses which), then "Touch your own knee", then today's chapter. While it runs, CH and STG are the
     other chapter's, so the same question makers are used; the answer is kept in that chapter's own record. */
  const QUICK = ['tap', 'name', 'job', 'jobTap', 'choose', 'side'];
  const quickMix = (st) => st.steps.map((sp) => sp.mix.filter((m) => QUICK.indexOf(m.k) >= 0)).filter((m) => m.length).pop() || null;
  // Only lessons he has been shown: one that was put in, or made new, is taught before it is asked about.
  const wasShown = (st) => { const ch = Object.keys(CHAPTERS).find((c) => CHAPTERS[c].STAGES.includes(st)), d = ch && R.savedOf(settings(), ch); return !!d && (d.seen || []).includes(st.id); };
  const OWN = { CH, STG };
  let round = null;   // { list, i, body } while it runs
  function startRound() {
    const list = route.remember(chId, (st) => quickMix(st) && wasShown(st));
    if (!list.length) return;
    round = { list, i: 0 };
    document.body.classList.add('is-remember');
  }
  function endRound() {
    if (!round) return;
    round = null; CH = OWN.CH; STG = OWN.STG;
    document.body.classList.remove('is-remember');
    $('remember').hidden = true;
  }
  function askRound() {
    const x = round.list[round.i];
    S.paused = false;
    $('remember').hidden = false;
    $('rememberDots').innerHTML = round.list.map((_, i) => '<i class="' + (i < round.i ? 'is-done' : i === round.i ? 'is-now' : '') + '"></i>').join('');
    if (!x) { touchYourOwn(); return; }
    $('rememberWhat').textContent = CHAPTERS[x.ch].title;
    CH = CHAPTERS[x.ch];
    STG = [null].concat(CH.STAGES.map((st) => Object.assign({ full: st.line }, st)));
    S.plan = { stage: x.stage + 1, step: 0, review: true };
    let it = null;
    try { it = round.item && round.item.of === x ? round.item.it : (round.item = { of: x, it: lookItem(x) || quickItem(x) }).it; }
    catch (e) { console.warn('Remember:', x.ch, x.id, e); round.i++; askRound(); return; }   // one question less; he is never left waiting
    show(it, false);
  }
  function quickItem(x) {
    const st = CH.STAGES[x.stage], mix = pick(quickMix(st)), was = STG[x.stage + 1];
    STG[x.stage + 1] = Object.assign({}, was, { steps: [{ mix: [mix] }] });
    const it = makeItem({ stage: x.stage + 1, step: 0, review: true });
    delete it.turnKey;   // daily recall has its own chapter, separate from the local rotation
    STG[x.stage + 1] = was;
    return it;
  }
  /* The same idea in a different picture: the part on its own, cut out of the body. "What is this?" or "Which one is
     the heart?" Only parts that can be told apart on their own (never one arm bone and another). */
  const LOOKS = [['skull', 'ribs', 'backbone', 'pelvis', 'kneecap', 'footBones'], ['stomach', 'smallIntestine', 'largeIntestine', 'liver', 'heart', 'lungs', 'brain'],
    ['canine', 'molar', 'incisor'], ['eye', 'nose', 'mouth', 'ear', 'hand', 'foot'], ['baby', 'child', 'olderAdult']];
  // (the atlas says where a part is on the body, which is no help when it is shown on its own)
  const CLUE = { eye: 'Think: I see with it.', ear: 'Think: I hear with it.', nose: 'Think: I smell with it.', mouth: 'Think: I eat and talk with it.', hand: 'Think: it is at the end of an arm.',
    foot: 'Think: it is at the end of a leg.', baby: 'Think: the smallest person.', child: 'Think: bigger than a baby, smaller than an adult.', olderAdult: 'Think: a person who has lived a long time.' };
  function lookItem(x) {
    if (!window.Theatre || CH.STAGES[x.stage].another) return null;   // (it has its own pictures for another day)
    const st = CH.STAGES[x.stage], met = {};
    CH.STAGES.slice(0, x.stage + 1).forEach((s) => s.steps.forEach((sp) => sp.mix.forEach((m) => (m.pool || m.path || (m.goes || []).map((g) => g.id)).forEach((id) => { met[id] = 1; }))));
    const pool = {}; quickMix(st).forEach((m) => (m.pool || []).forEach((id) => { pool[id] = 1; }));
    const sets = LOOKS.map((L) => ({ here: L.filter((id) => pool[id] && Theatre.picture(id)), all: L.filter((id) => met[id] && Theatre.picture(id)) })).filter((q) => q.here.length && q.all.length >= 3);
    if (!sets.length || Math.random() < 0.35) return null;   // the picture he learned it in still comes too
    const set = pick(sets), a = pick(set.here), p = AT.BY[a], many = !p.teeth && AT.plural(a), opts = [a].concat(shuffle(set.all.filter((id) => id !== a)).slice(0, 2));
    const nameOf = (id) => AT.BY[id].teeth ? AT.BY[id].name : AT.word(id);
    const who = LOOKS[4].indexOf(a) >= 0;
    const the = p.teeth ? (/^[aeiou]/.test(p.name) ? 'an ' : 'a ') + p.name : AT.phrase(a);
    const naming = Math.random() < 0.5;
    const it = { spec: { k: 'choose' }, stage: x.stage + 1, kind: 'choose', tone: S.tone, look: naming ? 'name' : 'find', options: shuffle(opts) };
    it.q = { a, opts, names: {}, prop: naming ? a : '', tip: CLUE[a] || (p.job ? 'Think: ' + (p.teeth || many ? 'they ' : 'it ') + p.job + '.' : p.where), after: (many ? 'These are ' : 'This is ') + the + '.',
      q: naming ? (p.teeth ? 'What kind of tooth is this?' : who ? 'Who is this?' : many ? 'What are these?' : 'What is this?') : 'Which picture shows ' + the + '?' };
    opts.forEach((id) => { it.q.names[id] = nameOf(id); });
    return it;
  }
  // The names go on cards beside the picture; "Which one is the heart?" is three big pictures and no words (a name would
  // give it away: it comes with the answer).
  function lookCards(it) {
    const q = it.q, find = it.look === 'find', row = document.createElement('div');
    row.className = 'look-row' + (it.options.length === 2 ? ' is-two' : '');
    it.options.forEach((id, i) => {
      const b = addCard({ word: q.names[id], pic: find ? Theatre.picture(id) : '', id, onTap: () => answerCard(id === q.a, id) });
      if (find) { b.classList.add('look-pic'); b.setAttribute('aria-label', 'Picture ' + (i + 1)); row.appendChild(b); }
    });
    if (find) { fig().innerHTML = ''; fig().appendChild(row); return { text: q.q }; }
    return { text: q.q, options: it.options.map((id) => asLine(q.names[id])) };
  }
  // After the questions: a small movement with his own body. No answer to get wrong, no star.
  const TOUCH = ['knee', 'nose', 'elbow', 'ear', 'shoulder', 'chin', 'tummy', 'foot'];
  function touchYourOwn() {
    const id = TOUCH[Math.floor(Date.now() / 864e5) % TOUCH.length], it = { spec: {}, stage: 1, kind: 'touch', view: A.hits('front')[id] ? 'front' : 'face', target: id, tone: S.tone };
    current = it; S.item = it; S.solved = false; S.missed = false; S.misses = 0;
    $('hearQuestion').hidden = !coach.voiceOn();
    $('rememberWhat').textContent = 'Your body';
    $('cards').innerHTML = ''; $('cards').className = 'cards'; $('tip').textContent = ''; $('learnLine').hidden = true;
    document.querySelector('.app-shell').classList.remove('no-cards');
    drawFigure(it); showWhere(it, false); shownView = '';
    glow(id, 'target');
    const line = 'Now you. Touch your own ' + AT.BY[id].name + '.';
    setPrompt(line, ''); hisTurn(true);
    addCard({ word: 'I did it', id: 'did', onTap: () => {
      S.solved = true; S.paused = true; pacing.stop();
      endRound();
      const to = 'Now: ' + CH.title + '.';
      hisTurn(false); $('tip').textContent = to; BodyPacing.say(['Good.', to]);
      strip.right('Good.');
      S.go = () => { S.paused = false; next(); };
      S.nextTimer = setTimeout(S.go, 5000);
    } });
    pacing.begin(it, { text: line, voice: ['Now you.', 'Touch your own ' + AT.BY[id].name + '.'] });
  }
  // An answer in the round: the star as always, and the other chapter's own record (its ladder is not running).
  function roundAnswer(res) {
    const x = round.list[round.i], st = CH.STAGES[x.stage], key = R.keyOf(x.ch), rec = settings()[key];
    if (!S.missed) Stars.win(CH.title + ': ' + st.skill, null, { band: st.band, mode: 'review', support: S.support, impulsive: !!res.impulsive, ms: res.ms, hints: res.hints, prompt: $('promptText').textContent });
    try {
      if (rec && rec.data && !res.impulsive) {
        const history = BodyPractice.create();
        history.load(rec.data);
        current.stageId = x.id;
        history.finish(current, !S.missed, S.support);
        const data = S.missed || S.support === 'none' ? R.reviewed(rec.data, x.id, !S.missed) : { ...rec.data };
        Kit.setting(key, { ...rec, savedAt: new Date().toISOString(), data: { ...data, ...history.save() } });
      }
    } catch (e) { /* not saved: carry on */ }
    saveProgram({ remembered: R.isoDay() });
    round.i++;
  }
  // Where the route goes next (null: stay here): after a few stages, or when this chapter has to wait or step aside.
  const moveOn = () => route.onward(chId);
  function partDone() {
    const to = moveOn();
    if (TOP === ALL.length && !to) { coach.endCard('expert'); return; }
    const said = (to ? ['Next: ' + CHAPTERS[to.ch].title + '.'] : []).concat('Shall we keep going?');
    coach.hideBanner();
    $('endTitle').textContent = 'You finished this part! \u{1F3C6}';
    $('endLine').textContent = said.join(' ');
    BodyPacing.say(['You finished this part!'].concat(said));
    coach.showCard('endCard');
  }

  /* ---------- the hands-on puzzles and the games (games.js): this file's own tools, handed over ---------- */
  const GAMES = window.BodyGames ? BodyGames.create({ A, AT, get CH() { return CH; }, S, $, pick, shuffle, esc, coach, bySize, tip, sound, wobble, pacing, evidence, motorRetry, prioritise, canTap, glow, glowFor, svgPoint, choiceAt, screenAt, said: (ids) => ids.map((id) => asLine(AT.word(id))), addCard, setPrompt, right, answerCard,
    optPic: (o) => optPic(o, S.tone), fig: () => fig(), svgEl: () => svgEl(), layer: (n) => layer(n), cardFor: (id) => cardFor(id), motionOK: () => motionOK(), current: () => current, redraw: (it) => drawFigure(it, true), miss: missed }) : {};
  const gameOf = (it) => GAMES[it.kind];

  /* ---------- making a puzzle from the stage's step ---------- */
  // Just after a scene: what its last beat was about (scenes.js: first, firstSide), until one question has asked it.
  const firstOf = (stageN) => (S.after && S.after.stage === stageN ? S.after.scene : null);
  function prioritise(it, list, key) {
    return round || it.demo ? shuffle(list) : practice.rank(it.stageId, shuffle(list), key);
  }
  function evidence(it, id, clean) {
    if (round || S.demo || S.copy || it !== current) return;
    practice.result(it, id, clean && !it.clues.has(id));
    if (clean) pacing.progress();
  }
  // Another day: a lesson that comes back, in the ladder's reviews, the warm-up or the daily round, uses its own goes.
  const anotherDay = (plan) => (plan.review || (plan.warm && plan.stage !== ladder.stage)) && STG[plan.stage].another;
  function specFor(plan, stepN, turn) {
    const stageN = plan.stage, day = anotherDay(plan);
    if (day) return { ...day[turn % day.length] };
    const st = STG[stageN], step = st.steps[Math.min(stepN, st.steps.length - 1)];
    if (firstOf(stageN)) {   // straight after the scene: the last thing he saw
      const f = firstOf(stageN), m = step.mix.find((x) => (x.pool && x.pool.indexOf(f.first) >= 0) || (x.goes && x.goes.some((g) => g.id === f.first)));
      if (m) return Object.assign({}, m);
    }
    return { ...step.mix[turn % step.mix.length] };
  }
  function makeItem(plan, forDemo, only) {   // only: one kind of puzzle (Ollie's example, when he is asked to show it again)
    const stageId = STG[plan.stage].id, step = forDemo ? 0 : plan.step;
    const turnKey = stageId + ':' + step + (plan.warm || plan.review ? ':review' : plan.peek ? ':peek' : '');
    const turn = practice.turn(turnKey);
    const spec = only ? { ...only } : specFor(plan, step, turn);
    const first = firstOf(plan.stage);
    if (first && !forDemo) S.after = null;
    // Keep the first two complementary boards, then check individual parts.
    // Each shorter follow-up is a real question with its own first attempt.
    const ordinary = !round && !forDemo && !plan.review && !plan.warm && !plan.peek;
    if (['label', 'place'].includes(spec.k)) {
      if ((plan.review || plan.warm) && !spec.all) spec.n = Math.min(3, spec.n);
      if (ordinary && step === ladder.topStep(plan.stage) && spec.n >= 4) {
        const st = ladder.state;
        if (chId === 'outside' && stageId === 'label' && st.topCount >= 2) {
          spec.pool = [...new Set(STG[plan.stage].steps[2].mix.flatMap(m => m.pool))];
          spec.n = 2;
          if (st.topCount % 3 === 0) { spec.k = 'name'; spec.n = 3; }
        } else if (st.topCount >= 2 && st.topCount % 3 !== 1) spec.n = 3;
      }
    }
    const it = { spec, stageId, turnKey, turn, demo: !!forDemo, stage: plan.stage, kind: spec.k, tone: S.tone };
    const view = it.view = pick(spec.views || ['front']);
    if (GAMES[spec.k]) return GAMES[spec.k].make(it);
    if (spec.k === 'choose') return makeChoose(it);
    if (spec.k === 'next') return makeNext(it);
    if (spec.k === 'order') { it.seq = spec.path.slice(0, spec.n || spec.path.length); it.done = 0; it.stepMisses = 0; return it; }
    if (spec.goes) return makeGo(it, first && first.first);
    let pool = inView(view, spec.pool);
    if (spec.k === 'side') {
      const available = pool.filter(p => p !== S.lastTarget);
      it.target = prioritise(it, available.length ? available : pool)[0];
      it.side = pick(['left', 'right']);
      if (first) { it.target = first.first; it.side = first.firstSide; }
      S.lastTarget = it.target;
      return it;
    }
    if (spec.k === 'label' || spec.k === 'missing' || spec.k === 'wrong' || spec.k === 'place') return makeLabels(it, pool);
    const others = pool.filter((p) => p !== S.lastTarget);
    it.target = first && pool.indexOf(first.first) >= 0 ? first.first : prioritise(it, others.length ? others : pool)[0];
    S.lastTarget = it.target;
    if (spec.n > 0) {
      let rest = pool.filter((p) => p !== it.target);
      if (spec.far) { const far = rest.filter((p) => GROUP[p] !== GROUP[it.target]); if (far.length >= spec.n - 1) rest = far; }
      if (spec.near) { const near = rest.filter((p) => GROUP[p] === GROUP[it.target]); rest = shuffle(near).concat(shuffle(rest.filter((p) => near.indexOf(p) < 0))); }
      else rest = shuffle(rest);
      const chosen = [it.target];
      // jobs: every choice has a different job ("crush and grind" is the job of two kinds of teeth)
      const jobOK = (p) => !(it.kind === 'job' || it.kind === 'jobTap') || (AT.BY[p].job && chosen.every((c) => AT.BY[c].job !== AT.BY[p].job));
      if (it.kind === 'job' || it.kind === 'jobTap') rest = rest.filter((p) => AT.BY[p].job);
      for (const p of rest) { if (chosen.length >= spec.n) break; if (jobOK(p) && ((it.kind !== 'tap' && it.kind !== 'jobTap') || chosen.every((c) => !overlaps(view, c, p)))) chosen.push(p); }
      if (it.kind === 'job' || it.kind === 'jobTap') rest = rest.filter(jobOK);
      for (const p of rest) { if (chosen.length >= spec.n) break; if (chosen.indexOf(p) < 0) chosen.push(p); }
      it.choices = shuffle(chosen);
    } else it.choices = pool.slice();
    return it;
  }
  // A question the lesson plan wrote out: its own words, wrong answers, clue, and what the person does when he is right.
  function makeGo(it, first) {
    const list = it.spec.goes, key = (g) => g.id + '|' + (g.view || ''), others = list.filter((g) => key(g) !== S.lastTarget);
    const g = (first && list.find((x) => x.id === first)) || prioritise(it, others.length ? others : list, (x) => x.id)[0];
    S.lastTarget = key(g);
    if (g.view) it.view = g.view;   // on this person
    it.pic = g.pic || '';
    const said = g.ask.match(/[^.?!]+[.?!]/g); if (said.length > 1) it.askSaid = said.map((x) => x.trim());   // said a sentence at a time
    it.target = g.id; it.ask = g.ask; it.hint = g.clue; it.does = g.do; it.then = g.then;
    it.spec = { ...it.spec, n: it.spec.n === 0 ? 0 : g.with.length + 1 };
    it.choices = it.spec.n ? shuffle([g.id].concat(g.with)) : [...new Set(list.map((x) => x.id))];
    return it;
  }
  // A question from the chapter's question bank (CH.BANKS): a picture, a question, 2 to 4 answers.
  function makeChoose(it) {
    const bank = CH.BANKS[it.spec.bank];
    const others = bank.filter((q) => q.q !== S.lastTarget);
    const q = prioritise(it, others.length ? others : bank, q => q.q)[0];
    S.lastTarget = q.q;
    it.q = q; it.does = q.do;
    if (q.look) it.look = q.look;
    const n = Math.min(it.spec.n || q.opts.length, q.opts.length);
    it.options = shuffle([q.a].concat(shuffle(q.opts.filter((o) => o !== q.a)).slice(0, n - 1)));
    return it;
  }
  // Where does the food go next? The food is in one part; the answer is the next part on the path.
  function makeNext(it) {
    const path = it.spec.path, last = path.length - 2;
    const starts = []; for (let i = 0; i <= last; i++) if (path[i] !== S.lastTarget) starts.push(i);
    const i = prioritise(it, starts.length ? starts : [0], n => path[n + 1])[0];
    it.cur = path[i]; it.target = path[i + 1]; S.lastTarget = it.cur;
    const rest = shuffle(path.filter((p) => p !== it.cur && p !== it.target));
    it.options = shuffle([it.target].concat(rest.slice(0, (it.spec.n || 2) - 1)));
    return it;
  }
  // The words and small pictures for an answer: a part of the body, 'out', or one of the chapter's own (CH.OPTS).
  function optionInfo(id) {
    if (CH.OPTS && CH.OPTS[id]) return CH.OPTS[id];
    if (id === 'out') return { word: 'out of the body, when you go to the toilet' };
    return { word: AT.word(id), crop: AT.CROPS[id] ? id : null };
  }
  const optPic = (o, tone) => o.crop ? cropSvg(o.crop, tone) : o.prop ? Theatre.picture(o.prop) : (o.pic ? '<span class="emoji-pic small" aria-hidden="true">' + o.pic + '</span>' : '');

  // Pick parts for labels whose label dots are far enough apart to tap.
  function spread(view, pool, n) {
    const minD = 64 * U(view);
    const out = [];
    for (const id of pool) {
      const a = A.anchor(view, id); if (!a) continue;
      if (out.every((o) => Math.hypot(o.at[0] - a[0], o.at[1] - a[1]) >= minD)) out.push({ id, at: a.slice() });
      if (out.length >= n) break;
    }
    // Paired parts: put some on the other side so the labels are spread on both sides.
    const mid = view === 'foot' ? 1e9 : (view === 'hand' || view === 'palm' ? 210 : 250);
    let left = out.filter((o) => o.at[0] < mid).length;
    out.forEach((o) => {
      const pair = (A.hits(view)[o.id] || []).length === 2;
      if (pair && o.at[0] >= mid && left < out.length / 2) {
        const m = [2 * mid - o.at[0], o.at[1]];
        if (out.every((q) => q === o || Math.hypot(q.at[0] - m[0], q.at[1] - m[1]) >= minD)) { o.at = m; left++; }
      }
    });
    return out;
  }
  function makeLabels(it, pool) {
    const spec = it.spec;
    it.labels = spread(it.view, prioritise(it, pool), spec.n);
    if (spec.k === 'missing') {
      it.gap = prioritise(it, it.labels, l => l.id)[0].id;
      const shown = it.labels.map((l) => l.id);
      const others = shuffle(pool.filter((p) => shown.indexOf(p) < 0));
      it.options = shuffle([it.gap].concat(others.slice(0, 2)).concat(others.length < 2 ? shuffle(shown.filter((p) => p !== it.gap)).slice(0, 2 - others.length) : []));
    }
    if (spec.k === 'wrong') {
      it.wrongAt = prioritise(it, it.labels, l => l.id)[0].id;
      const shown = it.labels.map((l) => l.id);
      const others = pool.filter((p) => shown.indexOf(p) < 0 && GROUP[p] !== GROUP[it.wrongAt]);
      // the wrong word is another part of the same picture (never a word from somewhere else on the body)
      const samePic = Object.keys(A.hits(it.view)).filter((p) => AT.BY[p] && shown.indexOf(p) < 0 && AT.BY[p].band === AT.BY[it.wrongAt].band);
      // last of all: a part of the same school year from elsewhere (never 'head' on a picture of a cell)
      const sameBand = AT.PARTS.filter((p) => shown.indexOf(p.id) < 0 && p.band === AT.BY[it.wrongAt].band && GROUP[p.id] !== GROUP[it.wrongAt]).map((p) => p.id);
      it.wrongWord = others.length ? pick(others) : samePic.length ? pick(samePic) : sameBand.length ? pick(sameBand) : pick(AT.PARTS.filter((p) => shown.indexOf(p.id) < 0)).id;
    }
    return it;
  }

  /* ======================================================================
     SHOWING A PUZZLE
     ====================================================================== */
  const fig = () => $('figure');
  const svgEl = () => fig().querySelector('svg');
  let current = null;   // the puzzle on screen

  // copy: his first go at Ollie's own example. No star, nothing saved, and the level doesn't move.
  function show(it, demo, copy) {
    pacing.stop();
    if (!demo) S.raw = W.twin(it);   // as it was made, so it can come back after Ollie has shown one again
    S.copy = !!copy;
    it.clues = new Set(); it.attempts = {}; it.slips = 0;
    $('hearQuestion').hidden = !!demo || !coach.voiceOn();
    if (!round) {
      const recall = !demo && !copy && (S.plan?.review || S.plan?.warm);
      $('remember').hidden = !!demo || !!copy || (!recall && !S.plan?.returning);
      $('remember').querySelector('b').textContent = recall ? 'Remember' : 'Back to';
      $('rememberWhat').textContent = STG[it.stage].short;
      $('rememberDots').innerHTML = '';
    }
    current = it; S.item = it; S.missed = false; S.misses = 0; S.solved = false; S.support = 'none'; S.picked = null;
    S.paused = false; S.demo = !!demo;
    $('sceneBtn').hidden = !!demo || !!copy || !sceneOf(it.stage);
    document.body.classList.remove('is-answered');
    hisTurn(!demo);
    showOllie(!demo && !round && !['tap', 'card'].includes(W.wayOf(it.kind)));
    $('cards').innerHTML = ''; $('cards').className = 'cards';
    $('tip').textContent = '';
    drawFigure(it);
    const say = gameOf(it) ? gameOf(it).show(it) : { tap: tapItem, name: nameItem, label: labelItem, missing: missingItem, wrong: wrongItem, side: sideItem,
      job: jobItem, jobTap: jobTapItem, next: nextItem, order: orderItem, place: labelItem, choose: chooseItem }[it.kind](it);
    document.querySelector('.app-shell').classList.toggle('no-cards', !$('cards').children.length);
    const view = pictureOf(it);
    showWhere(it, view !== shownView);
    shownView = view;
    setPrompt(say.text, say.pic);
    // (not on a harder one: that is there to see what he knows already)
    const learn = demo || copy || round || S.plan?.peek ? '' : learnFirst(it);
    $('learnLine').hidden = !learn;
    $('learnLine').textContent = learn ? '\u{1F4D6} ' + learn : '';
    if (learn) {
      S.support = 'prompted';
      for (const l of it.labels || []) if (learn.toLowerCase().includes(partWord(l.id).toLowerCase())) it.clues.add(l.id);
    }
    if (!demo) {
      if (coach.guard) coach.guard.startItem();
      pacing.begin(it, say, learn);
    }
    coach.updatePanel();
  }
  function setPrompt(text, pic) {
    $('promptText').textContent = text;
    $('promptPic').innerHTML = pic || '';
    $('promptPic').hidden = !pic;
  }
  /* A close-up in a question says where it comes from: a small whole body in the corner with a ring round the place. When
     the picture changes, the new one grows out of that ring. */
  let shownView = '';
  function showWhere(it, fresh) {
    const grow = placeWhere(it);
    if (it.kind === 'name') nameTag(it, '?', 'gap');   // after the corner picture (never on top of it), before anything moves
    if (fresh && grow && motionOK()) grow();
  }
  function placeWhere(it) {
    const view = pictureOf(it), P = view && A.where(view);
    if (!P) return null;
    const small = P.r < 40 && P.at[1] < 130;             // an eye, an ear, a mouth: the corner shows the head, so the ring can be seen
    const b = small ? [160, 0, 180, 210] : A.box('front'), d = document.createElement('div');
    d.className = 'where'; d.setAttribute('aria-hidden', 'true');
    if (small) d.classList.add('is-head');
    d.innerHTML = A.svg('front', { tone: 0 }).replace(/viewBox="[^"]*"/, 'viewBox="' + b.join(' ') + '"').replace('</svg>', '<circle class="where-ring" cx="' + P.at[0] + '" cy="' + P.at[1] + '" r="' + (small ? P.r : Math.max(P.r, 62)) + '"/></svg>');
    fig().appendChild(d);
    // In a corner where no name goes. A wide picture (an arm, an ear, a lamp and a head) has something at its top left, and Ollie can be there too.
    const wide = A.box(view)[2] > A.box(view)[3] * 1.3, m = svgEl() && svgEl().getScreenCTM(), named = it.labels && it.kind !== 'place';
    if (m && (named || wide)) {
      const f = fig().getBoundingClientRect(), w = d.offsetWidth + 14, h = d.offsetHeight + 34;
      const tags = named ? it.labels.map((l) => [l.side, l.ty * m.d + m.f - f.top]) : [];
      const corners = [['', 'L', 0], ['is-right', 'R', 0], ['is-low', 'L', 1], ['is-right is-low', 'R', 1]];
      const free = (/^arm/.test(view) ? [3, 2, 1, 0] : wide ? [2, 3, 1, 0] : [0, 1, 2, 3]).map((i) => corners[i]).find(([, side, low]) => w && !tags.some((t) => t[0] === side && (low ? t[1] > f.height - h : t[1] < h)));
      if (free && free[0]) d.className += ' ' + free[0];
    }
    const pic = fig().querySelector('svg:not(.where svg), .big-pic');
    if (!pic || !pic.animate) return null;
    return () => {
      d.classList.add('is-new');
      const a = d.getBoundingClientRect(), q = pic.getBoundingClientRect();
      const x = a.left + a.width * (P.at[0] - b[0]) / b[2] - (q.left + q.width / 2), y = a.top + a.height * (P.at[1] - b[1]) / b[3] - (q.top + q.height / 2);
      pic.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.06)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 750, easing: 'cubic-bezier(.3,.1,.2,1)' });
    };
  }
  const pictureOf = (it) => (it.kind === 'choose' ? (it.q.crop && it.q.crop.view) || it.q.view : fig().querySelector('svg.body-svg') ? it.view : '');
  function drawFigure(it, plain) {
    paintFigure(it, plain);
    if (plain) showWhere(it, false);
  }
  function paintFigure(it, plain) {
    fig().className = '';
    if (!plain && gameOf(it) && gameOf(it).draw) { gameOf(it).draw(it); return; }
    if (it.kind === 'choose') {
      const q = it.q;
      fig().className = 'is-quiet';
      fig().innerHTML = '<div class="big-pic" aria-hidden="true">' + (q.crop ? cropSvg(q.crop, it.tone).replace('class="crop-svg"', 'class="crop-svg wide"')
        : q.view ? A.svg(q.view, Object.assign({ tone: it.tone }, q.art || {})).replace('class="body-svg"', 'class="crop-svg wide"')
          // a part the question is about can glow in the picture ("Look at the biceps…")
          .replace('<g class="glows"></g>', '<g class="glows">' + (q.glow || []).map((id) => '<g class="glow target">' + A.shapeSvg(q.view, id, 'vector-effect="non-scaling-stroke"') + '</g>').join('') + '</g>')
          : q.prop ? Theatre.picture(q.prop) : '<span class="big-emoji">' + (q.pic || '') + '</span>') + '</div>';
      if (window.BodyPerson) BodyPerson.of(fig());   // (a pose of its own is put on)
      return;
    }
    const vb = viewBox(it.view, it.kind);
    const opts = { tone: it.tone };
    if (it.kind === 'place') opts.hide = it.labels.map((l) => l.id);
    if (it.spec.build) opts.hide = it.seq;   // each one appears in its place when it is tapped
    if (it.kind === 'next' && A.foodAt) opts.food = A.foodAt[it.cur];
    fig().innerHTML = A.svg(it.view, opts);
    const svg = svgEl();
    svg.setAttribute('viewBox', vb.join(' '));
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.addEventListener('pointerdown', onFigureTap);
    if (window.BodyPerson) BodyPerson.of(fig());   // (a pose of its own is put on)
    P.light(svg);
  }
  // A layer of the picture (a spare one when the puzzle has no body picture, like the senses).
  const layer = (name) => { const svg = svgEl(); return (svg && svg.querySelector('.' + name)) || document.createElementNS(NS, 'g'); };
  function glow(id, cls, side) {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'glow ' + (cls || ''));
    g.dataset.part = id;
    const ring = A.shapeSvg(current.view, id, 'vector-effect="non-scaling-stroke"', side);
    g.innerHTML = '<g class="edge" transform="translate(0 ' + 4 / (svgEl().getScreenCTM()?.a || 1) + ')">' + ring + '</g>' + ring;   // a card ring with its cut edge below, like the keys
    layer('glows').appendChild(g);
    return g;
  }
  function glowFor(id) { return layer('glows').querySelector('[data-part="' + id + '"]'); }
  function svgPoint(e) {
    const svg = svgEl(), pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  /* ---------- the kinds ---------- */
  function tapItem(it) {
    if (it.spec.n > 0) it.choices.forEach((id) => glow(id, 'choice'));
    const t = it.ask || 'Tap ' + AT.phrase(it.target) + '.';
    return { text: t, voice: it.askSaid, pic: it.pic && Theatre.picture(it.pic) };
  }
  function sideItem(it) {
    glow(it.target, 'choice');
    const t = 'Tap my ' + it.side + ' ' + AT.BY[it.target].name + '.';
    return { text: t };
  }
  function nameItem(it) {
    glow(it.target, 'target');
    const teeth = AT.BY[it.target].teeth;
    const w = (id) => teeth ? AT.word(id) : AT.BY[id].name;
    it.choices.forEach((id) => addCard({ word: w(id), id, onTap: () => answerCard(id === it.target, id) }));
    const p = AT.BY[it.target], noun = p.noun || 'part';
    const q = it.ask ? it.ask : p.nameAsk ? p.nameAsk : teeth ? 'What are these teeth called?' : p.many ? 'What are these ' + noun + 's called?' : 'What is this ' + noun + ' called?';
    return { text: q, options: it.choices.map((id) => asLine(w(id))) };
  }
  // What does it do? The part glows; the cards are jobs.
  function jobItem(it) {
    glow(it.target, 'target');
    it.choices.forEach((id) => addCard({ word: AT.jobWord(id), id, onTap: () => answerCard(id === it.target, id) }));
    $('cards').classList.add('is-long');
    const q = AT.jobAsk(it.target);
    return { text: q, options: it.choices.map((id) => asLine(AT.jobWord(id))) };
  }
  // Which part does this job? Tap it.
  function jobTapItem(it) {
    if (it.spec.n > 0) it.choices.forEach((id) => glow(id, 'choice'));
    const p = AT.BY[it.target];
    if (it.spec.ask) return { text: it.spec.ask };
    const said = [AT.jobQuestion(it.target), p.teeth ? 'Tap one of them.' : p.many ? 'Tap them.' : 'Tap it.'];
    return { text: said.join(' '), voice: said };
  }
  function nextItem(it) {
    glow(it.cur, 'found');
    it.options.forEach((id) => addCard({ word: optionInfo(id).word, id, onTap: () => answerCard(id === it.target, id) }));
    if (it.options.indexOf('out') >= 0) $('cards').classList.add('is-long');
    const said = ['My food is in ' + AT.phrase(it.cur) + '.', 'Where does it go next?'];
    return { text: said.join(' '), voice: said, options: it.options.map((id) => asLine(optionInfo(id).word)) };
  }
  const WHOSE = { food: 'my food', blood: 'my blood', air: 'the air', message: 'the message', light: 'the light', sound: 'the sound' };
  function orderItem(it) {
    shuffle(it.seq).forEach((id) => addCard({ word: optionInfo(id).word, pic: it.spec.pics ? Theatre.picture(it.spec.pics[id]) : it.spec.build ? optPic(optionInfo(id), it.tone) : '', id, order: true, onTap: (b) => orderTap(id, b) }));
    if (it.seq.indexOf('out') >= 0) $('cards').classList.add('is-long');
    $('cards').classList.toggle('is-order', !!it.spec.pics && it.seq.length > 3);
    if (it.spec.ask) return { text: it.spec.ask };   // an order that is not a journey (smallest to biggest)
    const said = ['Put ' + WHOSE[it.spec.thing || 'food'] + '\u2019s journey in order.', 'Tap the parts, first to last.'];
    return { text: said.join(' '), voice: said };
  }
  function chooseItem(it) {
    const q = it.q;
    if (it.look) return lookCards(it);
    it.options.forEach((id) => { const o = optionInfo(id); addCard({ word: o.word, pic: optPic(o, it.tone), id, onTap: () => answerCard(id === q.a, id) }); });
    if (it.options.some((id) => optionInfo(id).word.length > 22)) $('cards').classList.add('is-long');
    return { text: q.q, voice: q.say || q.q, options: it.options.map((id) => asLine(optionInfo(id).word)) };
  }
  function cropSvg(part, tone) {
    const c = typeof part === 'string' ? AT.CROPS[part] : part;
    return A.svg(c.view, { tone }).replace(/viewBox="[^"]*"/, 'viewBox="' + c.box.join(' ') + '"').replace('class="body-svg"', 'class="crop-svg' + (c.box[3] > c.box[2] * 1.6 ? ' tall' : '') + '"');
  }

  /* ---------- labels: dots on the body, words to put on them ---------- */
  // One label "unit" so that a label's word is 16 to 22 pixels high on this screen, whatever the picture's size.
  function labelUnit() {
    const m = svgEl() && svgEl().getScreenCTM();
    const a = m ? m.a : 1;   // pixels per picture unit
    const fontPx = Math.max(16, Math.min(22, fig().clientWidth / 34));
    return fontPx / (26 * a);
  }
  // Where the tags go and how they look is paper.js; every tag in a question is as wide as its longest word.
  function labelGeometry(it) {
    const u = labelUnit(), words = it.labels.map((l) => AT.BY[l.id].name);
    if (it.wrongWord) words.push(AT.BY[it.wrongWord].name);
    if (it.kind === 'missing') it.options.forEach((id) => words.push(AT.BY[id].name));
    it.tagW = P.place(it.labels, words, viewBox(it.view, it.kind), A.box(it.view), u);
    it.u = u;
    return u;
  }
  const tagSvg = (l, word, u, cls) => P.tag(l, word, u, current && current.tagW, cls);
  const dotSvg = P.pin;
  // One name beside the part he was asked about: empty while he picks ("name"), filled in once he is right.
  function nameTag(it, word, cls) {
    const u = labelUnit() * 1.06, at = A.anchor(it.view, it.target);
    const s = at && P.single(svgEl(), fig(), it.target, at, A.box(it.view), u, AT.BY[it.target].name);
    if (!s) return null;
    layer('marks').innerHTML = P.tag(s.l, word, u, s.w, cls) + P.pin(s.l, u, 'still');
    return layer('marks').querySelector('.tag');
  }

  function labelItem(it) {
    const u = labelGeometry(it);
    it.placed = {};
    let s = '';
    it.labels.forEach((l) => {
      if (it.kind === 'place') { s += dotSvg(l, u); return; }   // the part's place: its ghost and a dot on it
      if (it.spec.guide) s += '<g class="guide">' + tagSvg(l, AT.BY[l.id].name, u) + '</g>';
      else s += P.slot(l, u, it.tagW);
      s += dotSvg(l, u);
    });
    layer('marks').innerHTML = s;
    const piece = (id) => (it.kind === 'place' && window.Theatre && A.piece && A.piece(id) ? Theatre.picture(id) : '');
    shuffle(it.labels).forEach((l) => addCard({ word: AT.BY[l.id].name, pic: piece(l.id), id: l.id, label: true, onTap: (btn) => pickLabel(l.id, btn) }));
    $('cards').classList.add('is-labels');
    return { text: it.kind === 'place' ? it.spec.ask || 'Put each part in its place.' : 'Put the names on the picture.' };
  }
  function missingItem(it) {
    const u = labelGeometry(it);
    let s = '';
    it.labels.forEach((l) => {
      if (l.id === it.gap) s += tagSvg(l, '?', u, 'gap') + dotSvg(l, u, 'gap');
      else s += tagSvg(l, AT.BY[l.id].name, u) + dotSvg(l, u, 'still');
    });
    layer('marks').innerHTML = s;
    it.options.forEach((id) => addCard({ word: AT.BY[id].name, id, onTap: () => answerCard(id === it.gap, id) }));
    return { text: 'One name is missing. Which word goes there?', voice: ['One name is missing.', 'Which word goes there?'], options: it.options.map((id) => asLine(AT.BY[id].name)) };
  }
  function wrongItem(it) {
    const u = labelGeometry(it);
    let s = '';
    it.labels.forEach((l) => {
      const word = l.id === it.wrongAt ? AT.BY[it.wrongWord].name : AT.BY[l.id].name;
      s += tagSvg(l, word, u, 'pickable') + dotSvg(l, u, 'still');
    });
    layer('marks').innerHTML = s;
    layer('marks').querySelectorAll('.tag.pickable').forEach((g) => {
      g.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (!canTap('w' + g.dataset.part)) return; answerWrongTag(g); });
    });
    return { text: 'One name is wrong. Tap it.' };
  }

  /* ---------- cards ---------- */
  function addCard(c) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lh-btn lh-btn--card answer-card' + (c.pic ? ' has-pic' : '');
    b.dataset.id = c.id;
    b.innerHTML = (c.pic ? '<span class="card-pic">' + c.pic + '</span>' : '') + '<span class="card-word">' + esc(c.word) + '</span>';
    // Picking up a name to place is not an answer, so the tap guard only watches where it is put (the dot).
    b.addEventListener('click', () => {
      if (S.demo && !c.fromDemo) return;
      if ((c.label || c.order) ? (S.paused || S.solved || S.demo || current?.busy) : !canTap('c' + c.id)) return;
      c.onTap(b);
    });
    if (c.label && !c.noDrag) dragLabel(b, c.id);
    $('cards').appendChild(b);
    return b;
  }
  // A name can be dragged straight onto its dot (as well as tapped, then its dot tapped).
  function dragLabel(b, id) {
    let d = null;
    b.addEventListener('pointerdown', (e) => { if (S.paused || S.solved || S.demo || current?.busy || b.disabled) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; b.setPointerCapture(e.pointerId); });   // held from the start: a quick flick leaves the card at once
    b.addEventListener('pointermove', (e) => {
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.hypot(dx, dy) < 10) return;
        d.on = true; b.classList.add('is-dragging');
        d.tag = current.kind === 'label' ? handTag(current, b) : null;
        if (S.picked !== id) { S.picked = null; pickLabel(id, b); }
      }
      const over = overPlace(svgPoint(e));
      if (d.tag) d.tag.to(over || [e.clientX, e.clientY], !!over);
      else b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    });
    const drop = (e) => {
      if (!d || e.pointerId !== d.id) return;
      const was = d.on; d.tag?.remove(); d = null;
      if (!was) return;
      b.classList.remove('is-dragging', 'is-lifted'); b.style.transform = '';
      overPlace(null);
      const noClick = (ev) => ev.stopImmediatePropagation();   // the drop is not also a tap on the name
      b.addEventListener('click', noClick, true);
      setTimeout(() => b.removeEventListener('click', noClick, true), 50);
      if (S.solved || S.paused || S.demo || S.picked !== id) return;
      const it = current;
      const best = e.type === 'pointercancel' ? null : labelDestination(it, svgPoint(e), true);
      if (best) placeLabel(best);
      else {
        S.picked = null;
        b.classList.remove('is-picked');
        layer('marks').querySelectorAll('.ready').forEach(d => d.classList.remove('ready'));
        if (e.type !== 'pointercancel') motorRetry(it);
      }
    };
    b.addEventListener('pointerup', drop);
    b.addEventListener('pointercancel', drop);
  }
  // A name in the hand is a tag of the size of the empty places, so that it can be seen to fit. Its key stays behind, empty.
  function handTag(it, b) {
    const k = svgEl().getScreenCTM().a, el = document.createElement('div');
    el.className = 'hand-tag'; el.textContent = b.textContent; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'width:' + it.tagW * k + 'px;height:' + 48 * it.u * k + 'px;font-size:' + 27 * it.u * k + 'px';
    document.body.appendChild(el); b.classList.add('is-lifted');
    let was = false;
    return {
      to(at, held) {
        el.classList.toggle('is-in', held); el.style.left = at[0] + 'px'; el.style.top = at[1] + 'px';
        if (held && !was) BodyFeel.press();
        was = held;
      },
      remove() { el.remove(); },
    };
  }
  /* The empty place under the piece in his hand lights up, and draws a name into it: any place, right or not, so it gives
     nothing away. The distances are those of BodyPractice.destination, so a name that is drawn in always counts when he
     lets go. Gives back the middle of the place on the screen, when a name is in it. */
  function overPlace(p) {
    const it = current, m = svgEl().getScreenCTM(), names = it.kind === 'label';
    const all = !p ? [] : it.labels.filter((l) => !it.placed[l.id]).map((l) => {
      const pin = Math.hypot(l.at[0] - p.x, l.at[1] - p.y) * m.a;
      if (!names) return { l, far: pin };
      const [x, y] = P.slotAt(l, it.tagW), edge = m.a * Math.hypot(Math.max(0, Math.abs(x - p.x) - it.tagW / 2), Math.max(0, Math.abs(y - p.y) - 22 * it.u));
      return { l, far: Math.min(pin, edge), at: edge <= 18 && [x * m.a + m.e, y * m.d + m.f] };
    }).sort((a, b) => a.far - b.far);
    const best = all[0] && all[0].far <= 18 && !(all[1] && all[1].far - all[0].far < 7) ? all[0] : null;
    layer('marks').querySelectorAll('.slot, .dot').forEach((g) => g.classList.toggle('is-over', !!best && g.dataset.part === best.l.id));
    return best && best.at;
  }
  function motorRetry(it, idle) {
    if (it.retryShown || (!idle && ++it.slips < 2)) return;
    it.retryShown = true;
    tip(it.kind === 'label' ? 'Tap the name, then tap the dot.' : 'Tap the piece, then tap where it goes.');
  }
  function labelDestination(it, p, drag) {
    const scale = svgEl().getScreenCTM().a;
    const points = it.labels.filter(l => !it.placed[l.id]).map(l => {
      let distance = Math.hypot(l.at[0] - p.x, l.at[1] - p.y);
      if (drag && it.kind === 'label') {
        const [x, y] = P.slotAt(l, it.tagW);
        const edge = Math.hypot(Math.max(0, Math.abs(x - p.x) - it.tagW / 2), Math.max(0, Math.abs(y - p.y) - 22 * it.u));
        distance = Math.min(distance, edge);
      }
      return { id: l.id, distance: distance * scale };
    });
    return BodyPractice.destination(points, S.picked, drag ? 52 : 30, 18);
  }
  const cardFor = (id) => $('cards').querySelector('[data-id="' + id + '"]') || fig().querySelector('.look-pic[data-id="' + id + '"]');

  /* ======================================================================
     ANSWERS
     ====================================================================== */
  function canTap(slot) {
    if (S.paused || S.solved || current?.busy) return false;
    if (S.demo) return false;
    if (coach.guard) { const g = coach.guard.checkTap(slot); if (!g.allow) return false; }
    return true;
  }
  // A knee is part of the leg: asked for a leg, a tap on the knee is right.
  const WITHIN = { knee: 'leg', thigh: 'leg', shin: 'leg', calf: 'leg', elbow: 'arm' };
  // How far a tap is from a part, in screen pixels (0: inside it).
  function pxFrom(view, id, p, scale) {
    let d = 1e9;
    for (const sh of A.hits(view)[id] || []) {
      if (A.inShape(sh, p.x, p.y)) return 0;
      if (sh.c) { d = Math.min(d, Math.hypot(sh.c[0] - p.x, sh.c[1] - p.y) - sh.r); continue; }
      sh.p.forEach((a, i) => {
        const b = sh.p[(i + 1) % sh.p.length], w = b[0] - a[0], h = b[1] - a[1];
        const k = Math.max(0, Math.min(1, ((p.x - a[0]) * w + (p.y - a[1]) * h) / (w * w + h * h || 1)));
        d = Math.min(d, Math.hypot(a[0] + w * k - p.x, a[1] + h * k - p.y));
      });
    }
    return d * scale;
  }
  /* Which part did he mean? A finger that lands just beside the right part, or just over its edge onto the next one, is
     not a mistake: beside it counts, and on the edge he is asked once to tap again. Only a clear tap on another part is. */
  const NEAR = 16, BESIDE = 24;
  function choiceAt(it, p) {
    const scale = svgEl().getScreenCTM().a, id = A.partAt(it.view, p.x, p.y, bySize(it.view, it.choices));
    if (id === it.target || WITHIN[id] === it.target) return it.target;
    const off = pxFrom(it.view, it.target, p, scale);
    if (id) {
      if (off > NEAR || it.edge === it.target) return id;
      it.edge = it.target;
      tapAgain();
      return '';
    }
    if (off > BESIDE) return '';
    const next = Math.min(1e9, ...it.choices.filter((x) => x !== it.target && WITHIN[x] !== it.target).map((x) => pxFrom(it.view, x, p, scale)));
    if (next - off >= 7) return it.target;
    tapAgain();
    return '';
  }
  function tapAgain() { tip('Tap again, in the middle of the part.'); }
  function onFigureTap(e) {
    if (!current || S.solved || S.paused) return;
    if (S.demo) return;
    const p = svgPoint(e), it = current;
    if (gameOf(it)) { if (gameOf(it).tap) gameOf(it).tap(it, p); return; }
    if (it.kind === 'tap' || it.kind === 'jobTap') {
      const id = choiceAt(it, p);
      if (!id) return;   // a tap on nothing we asked about: nothing happens
      if (!canTap('p' + id)) return;
      BodyFeel.press();
      if (id === it.target) right({ x: p.x, y: p.y }); else wrongPart(id);
    } else if (it.kind === 'side') {
      const id = A.partAt(it.view, p.x, p.y, [it.target]);
      if (!id) return;
      if (Math.abs(p.x - 250) * svgEl().getScreenCTM().a < 10) { tapAgain(); return; }   // between the two: it could be either
      const side = A.sideOf(it.view, p.x);
      if (!canTap('s' + side)) return;
      if (side === it.side) right({ x: p.x, y: p.y }); else wrongSide(side);
    } else if (it.kind === 'label' || it.kind === 'place') {
      const dot = e.target.closest && (e.target.closest('.dot') || e.target.closest('.slot, .guide .tag') || e.target.closest('.organ.ghost'));
      if (!dot || !S.picked) return;
      const id = dot.classList.contains('dot') ? labelDestination(it, p, false) : dot.dataset.part || dot.dataset.organ;
      if (id) placeLabel(id);
    }
  }

  function scored(it, res) {
    const meta = coach.metaFor(it.stage, { support: S.support, impulsive: !!res.impulsive, ms: res.ms, hints: res.hints, step: S.plan.step,
      prompt: $('promptText').textContent, mode: S.plan.review ? 'review' : (S.plan.warm ? 'warm' : '') });
    if (!res.impulsive) practice.finish(it, !S.missed, S.support);
    if (S.plan.returning && !res.impulsive) practice.returning(null);
    if (S.plan.peek && !res.impulsive && (S.missed || S.support !== 'none')) practice.returning(ladder.id(ladder.stage));
    previewRules();
    if (!S.missed) Stars.win(STG[it.stage].skill, null, meta);
    return ladder.result(S.plan, !S.missed, { support: S.support, impulsive: !!res.impulsive });
  }
  // Right first time (or right after help): the star, a few words, then on.
  // My skeleton is whole: it stands up on its own feet and dances, and it dances with his hand.
  function boneDance(it) {
    it.then = 'I am ready! Pull my hand, and I dance.';
    setTimeout(() => {
      if (current !== it) return;
      const svg = svgEl(), g = document.createElementNS(NS, 'g'); g.innerHTML = BodyPerson.svg('body', ['skin', 'bones']);
      svg.innerHTML = ''; svg.appendChild(g); it.M = BodyPerson.of(g); GAMES.mend.dance(it);
    }, motionOK() ? 900 : 0);
  }
  function right(at) {
    if (S.solved || (S.paused && !S.demo)) return;
    S.solved = true;
    // the hand and the speaker leave their places empty, so that the question and the answers don't move
    document.body.classList.toggle('is-answered', !S.demo);
    if (S.demo) $('hearQuestion').hidden = true;
    $('sceneBtn').hidden = true;
    hisTurn(false); showOllie(false);
    pacing.stop();
    const it = current;
    if (it.kind === 'tap' || it.kind === 'side' || it.kind === 'jobTap') {
      const g = glowFor(it.target); if (g) g.setAttribute('class', 'glow found');
      if (it.kind === 'side') {
        layer('glows').innerHTML = '';
        const gg = glow(it.target, 'found', it.side);
        if (gg) gg.setAttribute('class', 'glow found');
      }
      nudgePart(it.target);
    }
    if (it.kind === 'name' || it.kind === 'missing' || it.kind === 'job') { const g = glowFor(it.target); if (g) g.setAttribute('class', 'glow found'); }
    if (it.kind === 'next') moveFood(it.target);
    putName(it);
    if (gameOf(it) && gameOf(it).done) gameOf(it).done(it);
    if (it.does && window.BodyPerson) { const P = BodyPerson.of(fig()); if (P) { layer('glows').innerHTML = ''; P.play(it.does); } }   // the answer is the reward: the part he found moves
    if (it.spec.dance && !S.demo) boneDance(it);
    const moving = it.kind === 'label' && it.spec.moves ? theyMove(it) : 0;
    if (it.after) it.after(it);   // "press and watch": what happens next is the answer
    if (S.demo) return;
    const res = coach.guard ? coach.guard.finishItem(!S.missed) : { ms: null, impulsive: false };
    const out = S.copy ? null : round ? roundAnswer(res) : scored(it, res);
    sound(S.copy ? 'tick' : 'right');
    const words = S.missed ? 'That\u2019s it.' : pick(['Well done!', 'That\u2019s it.', 'Yes!']);
    $('tip').textContent = (out && out.note) ? out.note : words;
    // what it was, in his picture's words ("Yes!" and "My heel."), unless the question has its own sentence for it
    if (['tap', 'name', 'job', 'jobTap', 'missing'].includes(it.kind) && AT.BY[it.target] && !(out && out.note)) $('tip').textContent = cap(AT.phrase(it.target)) + '.';
    const own = it.then || it.said || (gameOf(it) && gameOf(it).said && gameOf(it).said(it));
    if (it.kind === 'choose' && it.q.after) $('tip').textContent = it.q.after;
    if (own) $('tip').textContent = own;
    strip.right(words);
    pacing.success(own || it.q?.after, words);
    coach.updatePanel();
    const advance = () => {
      if (S.paused || current !== it) return;
      if (window.Kit?.isSpeaking() && Date.now() - ended < 12000 || it.held) S.nextTimer = setTimeout(advance, 200);
      else next();
    };
    const ended = Date.now();
    // Next is there straight away; left alone, it moves on by itself
    S.go = () => { if (!S.paused && current === it) { pacing.stop(); BodyPacing.hush(); next(); } };
    S.nextTimer = setTimeout(advance, own ? 6000 : 5000 + moving);
  }
  // All the names are on: up to three of the parts he named move, one after another. Gives back the extra time that takes.
  const NAMED = { elbow: 'elbows', knee: 'knees', hand: 'wave', neck: 'tip', head: 'nod', shoulder: 'swing', arm: 'lift', foot: 'stamp', leg: 'legs', tummy: 'pat' };
  function theyMove(it) {
    const P = window.BodyPerson && BodyPerson.of(fig()), list = Object.keys(NAMED).filter((id) => it.labels.some((l) => l.id === id)).slice(0, 3);
    if (!P || !list.length) return 0;
    (async () => { for (const id of list) if (current !== it || !await P.play(NAMED[id])) return; })();
    return list.length * 900;
  }
  function firstMiss(what) {
    if (S.missed) return;
    S.missed = true;
    if (S.copy) return;
    const it = current, st = STG[it.stage];
    if (round) Stars.miss(CH.title + ': ' + st.skill, null, { band: st.band, mode: 'review', support: S.support, prompt: $('promptText').textContent, errorType: what });
    else if (!S.demo) Stars.miss(st.skill, null, coach.metaFor(it.stage, { support: S.support, step: S.plan.step, prompt: $('promptText').textContent, errorType: what }));
  }
  // A miss: a soft sound, and the strip says to have another look (the clue that follows is written on it).
  function slip() { sound('soft'); strip.miss(); }
  // A miss in one of the games: recorded the same way as every other.
  function missed(what, slot) {
    if (coach.guard) coach.guard.recordMiss(slot);
    firstMiss(what);
    S.misses++;
    slip();
  }
  // A wrong part: it greys out, a soft sound, then help that steps up.
  function wrongPart(id) {
    if (coach.guard) coach.guard.recordMiss('p' + id);
    firstMiss('chose ' + id);
    S.misses++;
    slip();
    const g = glowFor(id) || glow(id, 'choice');
    g.setAttribute('class', 'glow greyed');
    if (current.spec.n === 0) g.classList.add('fade');
    helpAfterMiss();
  }
  function wrongSide(side) {
    if (coach.guard) coach.guard.recordMiss('s' + side);
    firstMiss('chose ' + side);
    S.misses++;
    slip();
    const g = glow(current.target, 'greyed', side); if (g) g.setAttribute('class', 'glow greyed');
    helpAfterMiss();
  }
  function answerCard(ok, id) {
    const it = current;
    if (ok) { const b = cardFor(id); if (b) b.classList.add('is-right'); if (it.kind === 'name') it.target = id; right(); return; }
    if (coach.guard) coach.guard.recordMiss('c' + id);
    firstMiss('chose ' + id);
    S.misses++;
    slip();
    const b = cardFor(id); if (b) { b.classList.add('is-greyed'); b.disabled = true; wobble(b); }
    helpAfterMiss();
  }
  function answerWrongTag(g) {
    const it = current;
    if (g.dataset.part === it.wrongAt) {
      // the answer is the reward: the label puts itself right
      const t = g.querySelector('text'); if (t) t.textContent = AT.BY[it.wrongAt].name;
      g.setAttribute('class', 'tag fixed');
      it.target = it.wrongAt;
      right();
      return;
    }
    if (coach.guard) coach.guard.recordMiss('w' + g.dataset.part);
    firstMiss('chose label ' + g.dataset.part);
    S.misses++;
    slip();
    g.setAttribute('class', 'tag greyed');
    helpAfterMiss();
  }

  /* ---------- labelling: tap a word, then its dot (or drag it there) ---------- */
  function pickLabel(id, btn) {
    $('cards').querySelectorAll('.answer-card').forEach((b) => b.classList.remove('is-picked'));
    if (S.picked === id) { S.picked = null; return; }
    S.picked = id;
    btn.classList.add('is-picked');
    layer('marks').querySelectorAll('.dot:not(.done)').forEach((d) => d.classList.add('ready'));
  }
  function placeLabel(dotId, assisted) {
    const it = current, id = S.picked;
    if (!id || it.placed[dotId]) return;
    if (!assisted && !canTap('d' + dotId)) return;
    evidence(it, id, dotId === id && !assisted);
    const btn = cardFor(id);
    if (dotId === id) {
      it.placed[id] = true;
      sound('tick');
      const l = it.labels.find((x) => x.id === id), u = it.u;
      if (it.kind === 'place') unGhost(id);
      if (it.kind !== 'place' || it.spec.names) {   // (names: a part that goes back in gets its name hung on it)
        const g = document.createElementNS(NS, 'g'); g.innerHTML = tagSvg(l, AT.BY[id].name, u, 'placed'); layer('marks').appendChild(g.firstChild); }
      const d = layer('marks').querySelector('.dot[data-part="' + id + '"]'); if (d) d.classList.add('done');
      clearSlot(id);
      if (btn) { btn.classList.add('is-used'); btn.disabled = true; }   // its place stays: the other names don't move
      S.picked = null; $('tip').textContent = '';
      layer('marks').querySelectorAll('.dot').forEach((x) => x.classList.remove('ready', 'hint'));
      if (Object.keys(it.placed).length === it.labels.length) right();
      return;
    }
    if (coach.guard) coach.guard.recordMiss('d' + dotId);
    firstMiss(id + ' on ' + dotId);
    S.misses++;
    it.attempts[id] = (it.attempts[id] || 0) + 1;
    slip();
    if (btn) wobble(btn);
    const d = layer('marks').querySelector('.dot[data-part="' + dotId + '"]'); if (d) { d.classList.add('nope'); setTimeout(() => d.classList.remove('nope'), 900); }
    helpAfterMiss(id);
  }

  function clearSlot(id) { layer('marks').querySelectorAll('.guide [data-part="' + id + '"], .slot[data-part="' + id + '"]').forEach((g) => (g.closest('.guide') || g).remove()); }
  function unGhost(id) { if (svgEl()) svgEl().querySelectorAll('.organ[data-organ="' + id + '"], .organ[data-part="' + id + '"]').forEach((o) => o.setAttribute('class', 'organ placed-organ')); }
  // The food moves on to the next part (or leaves the body): the answer is the reward.
  function moveFood(to) {
    const dot = svgEl() && svgEl().querySelector('.food-dot circle'); if (!dot) return;
    const at = A.foodAt[to];
    if (!at) { dot.parentNode.classList.add('gone'); return; }
    dot.parentNode.style.transform = 'translate(' + (at[0] - dot.cx.baseVal.value) + 'px,' + (at[1] - dot.cy.baseVal.value) + 'px)';
    const g = glowFor(current.cur); if (g) g.remove();
    glow(to, 'found');
  }
  // Put it in order: each right tap numbers the card and lights the part on the body.
  function orderTap(id, btn) {
    const it = current;
    evidence(it, it.seq[it.done], id === it.seq[it.done]);
    if (id === it.seq[it.done]) {
      it.done++; it.stepMisses = 0;
      btn.classList.add('is-right'); btn.disabled = true;
      btn.insertAdjacentHTML('afterbegin', '<span class="order-no">' + it.done + '</span>');
      $('cards').querySelectorAll('.answer-card').forEach((b) => b.classList.remove('is-hint'));
      sound('tick');
      if (it.spec.build) unGhost(id); else if (A.hits(it.view)[id]) glow(id, 'found');
      $('tip').textContent = '';
      if (it.done === it.seq.length) right();
      return;
    }
    if (coach.guard) coach.guard.recordMiss('o' + id);
    firstMiss('order: ' + id + ' at ' + (it.done + 1));
    S.misses++; it.stepMisses++;
    slip(); wobble(btn);
    const last = it.seq[it.done - 1], prev = it.done ? (AT.BY[last] && !(CH.OPTS && CH.OPTS[last]) ? AT.phrase(last) : optionInfo(last).word) : '';
    const th = it.spec.thing || 'food';
    if (it.stepMisses === 1) {
      if (it.spec.ask) { const said = it.done ? ['What comes after ' + prev + '?'].concat(it.spec.askHint || []) : [it.spec.askFirst || 'Which comes first?']; tip(said.join(' '), said); }
      else tip(it.done ? 'What comes after ' + prev + '?' : th === 'food' ? 'Where does my food go in first?' : 'Where does ' + WHOSE[th] + ' go first?');
    }
    else if (it.stepMisses === 2) { const b = cardFor(it.seq[it.done]); if (b) b.classList.add('is-hint'); tip('Look at the name that glows.'); }
    else { S.support = 'assisted'; const b = cardFor(it.seq[it.done]); if (b) orderTap(it.seq[it.done], b); }
  }
  // The id of the right card, for the help and the demo.
  function answerId(it) {
    if (it.kind === 'name' || it.kind === 'job' || it.kind === 'next') return it.target;
    if (it.kind === 'missing') return it.gap;
    return it.kind === 'choose' ? it.q.a : null;
  }

  /* After a miss on a fact question, teach it again: the sentence of the stage's own line that fits the
     question best ("Remember: ..."). Nothing new is said, only what the stage card taught. */
  function teachHint(it, answerWord) {
    return bestSentence(it.stage, answerWord, it.q ? it.q.q : '');
  }

  /* ---------- help that steps up (never the answer first) ---------- */
  function helpAfterMiss(labelId) {
    const it = current, m = S.misses;
    if (gameOf(it)) {
      if (m >= 3 && ['cause', 'who'].includes(it.kind)) {
        S.support = 'assisted'; answerCard(true, it.target);
      } else gameOf(it).help(it, m);
      return;
    }
    const where = it.target && AT.BY[it.target] ? AT.whereIn(it.target, it.view) : '';
    if (it.kind === 'label' || it.kind === 'place') {
      const count = it.attempts[labelId];
      const own = it.spec.clues && it.spec.clues[labelId], first = own && own.match(/[^.]+\./g).map((x) => x.trim());   // (the lesson's own clue comes at once)
      if (count === 1) { if (own) tip(own, first.length > 1 ? first : undefined); return; }
      if (count === 2) { tip(AT.whereIn(labelId, it.view)); return; }
      const dot = layer('marks').querySelector('.dot[data-part="' + labelId + '"]');
      dot?.classList.add('hint');
      if (count === 3) { tip('Look at the dot that glows.'); return; }
      S.support = 'assisted';
      it.busy = true;
      strip.clear();
      const tok = coach.demo.token;
      helpHand(dot?.querySelector('.dot-mark') || dot).then(() => {
        if (it !== current || tok !== coach.demo.token || S.paused) return;
        it.busy = false;
        S.picked = labelId;
        placeLabel(labelId, true);
      });
      return;
    }
    if (it.kind === 'side') {
      if (m === 1) tip('You see my back. My left is on your left.');
      else showAnswer();
      return;
    }
    if (it.kind === 'next') {
      if (m === 1) tip('Follow the tube down from ' + AT.phrase(it.cur) + '.');
      else if (m === 2) { const b = cardFor(it.target); if (b) b.classList.add('is-hint'); tip('Look at the card that glows.'); }
      else showAnswer();
      return;
    }
    if (it.kind === 'choose') {
      if (m === 1) { if (it.q.tip) tip(it.q.tip); else remind(teachHint(it, optionInfo(it.q.a).word), 'Read the question again, slowly.'); }
      else if (m === 2) { const b = cardFor(it.q.a); if (b) b.classList.add('is-hint'); tip('Look at the card that glows.'); }
      else showAnswer();
      return;
    }
    if (it.kind === 'missing') {
      if (m === 1) tip(AT.whereIn(it.gap, it.view));
      else if (m === 2) { const b = cardFor(it.gap); if (b) b.classList.add('is-hint'); glow(it.gap, 'hint'); tip('Look at the part that glows.'); }
      else showAnswer();
      return;
    }
    if (it.kind === 'wrong') {
      if (m >= 3) {
        S.support = 'assisted';
        answerWrongTag(layer('marks').querySelector('.tag[data-part="' + it.wrongAt + '"]'));
        return;
      }
      if (m === 1) tip('Look where each line goes.');
      else { const g = layer('marks').querySelector('.tag[data-part="' + it.wrongAt + '"]'); if (g) g.classList.add('hint'); tip('Look at the name that glows.'); }
      return;
    }
    // tap and name
    if (m === 1) { if (it.hint) tip(it.hint); else remind(it.kind === 'job' && teachHint(it, AT.BY[it.target].name + ' ' + (AT.BY[it.target].job || '')), where); }
    else if (m === 2) {
      if (it.kind === 'name' || it.kind === 'job') { const b = cardFor(it.target); if (b) b.classList.add('is-hint'); tip('Look at the card that glows.'); }
      else { const g = glowFor(it.target) || glow(it.target, 'choice'); g.setAttribute('class', 'glow hint'); tip('Look at the part that glows.'); }
    } else showAnswer();
  }
  function tip(text, voice) { $('tip').textContent = text; pacing.feedback(voice || text); }
  function remind(line, or) { if (line) tip('Remember: ' + line, ['Remember.', line]); else tip(or); }
  // The paper hand comes and shows him the place, on his own puzzle (never the curtains: that is Ollie's go).
  // to: an element, or a function that gives a point on the screen.
  async function helpHand(to) {
    const at = pointOf(to)(), h = document.createElement('div');
    h.className = 'help-hand'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = '<img src="../kit/art/turn/hand.webp" alt="">';
    h.style.left = at[0] + 'px'; h.style.top = at[1] + 'px';
    document.body.appendChild(h);
    const go = (frames, ms) => h.animate(frames, { duration: motionOK() ? ms : 60, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }).finished.catch(() => {});
    await go([{ transform: 'translate(90px,170px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 800);
    await go([{ transform: 'none' }, { transform: 'scale(.86)' }, { transform: 'none' }], 420);
    go([{ opacity: 1 }, { opacity: 0 }], 350).then(() => h.remove());
  }
  // After 3 misses it is done for him, and play carries on (recorded as help).
  function showAnswer() {
    strip.clear();
    S.support = 'assisted';
    const it = current;
    const cardId = answerId(it);
    const tok = coach.demo.token;
    it.busy = true;
    const assist = action => {
      if (it !== current || S.paused || S.solved || tok !== coach.demo.token) return;
      it.busy = false; action();
    };
    if (cardId) {
      const id = cardId;
      const b = cardFor(id);
      if (b) { b.classList.add('is-hint'); helpHand(b).then(() => assist(() => answerCard(true, id))); }
      return;
    }
    const g = it.kind === 'side' ? glow(it.target, 'hint', it.side) : (glowFor(it.target) || glow(it.target, 'hint'));
    if (g) { g.setAttribute('class', 'glow hint'); helpHand(() => screenAt(it.target, it.kind === 'side' ? it.side : '')).then(() => assist(right)); }
  }
  // A visual reminder highlights all available choices equally. Only a
  // subsequent clue that actually supplies information is scored as help.
  function pulseChoices() {
    const glows = layer('glows').querySelectorAll('.glow.choice');
    if (glows.length) glows.forEach(g => { g.classList.remove('pulse'); void g.getBBox(); g.classList.add('pulse'); });
    else $('cards').querySelectorAll('.answer-card:not(.is-greyed):not(:disabled)').forEach(b => coach.pulse(b));
  }
  function idleClue(it) {
    if (it !== current || it.kind === 'touch') return;
    const id = it.labels ? S.picked || it.gap || it.wrongAt : it.target;
    if (it.kind === 'label' || it.kind === 'place') {
      motorRetry(it, true); return;
    }
    const hint = it.q?.tip || it.hint || (id && AT.BY[id] && ['tap', 'missing', 'jobTap'].includes(it.kind) && AT.whereIn(id, it.view));
    if (!hint) { pulseChoices(); return; }
    if (id) it.clues.add(id);
    else for (const a of it.answers || []) it.clues.add(a);
    if (S.support === 'none') S.support = 'prompted';
    coach.guard?.noteHint();
    tip(hint);
  }

  /* ---------- small reactions ---------- */
  function wobble(el) { el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble'); }
  // The part that was found moves a little (the answer is the reward); calm and once.
  function nudgePart(id) {
    if (!motionOK()) return;
    const g = glowFor(id); if (g) { g.classList.add('nudge'); }
  }
  // The answer is the reward: the name goes to its place on the body. A picked word glides there from its card; a
  // tapped part gets its name beside it.
  function putName(it) {
    if (it.kind === 'missing') it.target = it.gap;
    else if (it.kind === 'tap' && AT.BY[it.target] && !it.ask) { nameTag(it, AT.BY[it.target].name, 'placed'); return; }
    else if (it.kind !== 'name') return;
    const g = layer('marks').querySelector('.tag.gap'); if (!g) return;
    const fill = () => { g.querySelector('text').textContent = AT.BY[it.target].name; g.setAttribute('class', 'tag set'); sound('tick'); };
    if (motionOK()) P.glide(cardFor(it.target), g.querySelector('.tag-box')).then(fill); else fill();
  }
  const motionOK = () => !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  let actx = null;
  function sound(kind) {
    if (!coach.soundsOn()) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const tone = (f, t0, len, vol, type) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + t0;
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + len + 0.05);
      };
      if (kind === 'soft') tone(233, 0, 0.25, 0.05, 'triangle');
      else if (kind === 'tick') BodyFeel.snap();
      // 'right': the hub's star chimes (kit/stars.js), so nothing of our own
    } catch (e) { /* no sound: carry on */ }
  }

  // A stage with no scene of its own (the games): a card with its name and its line, then on.
  async function kindCard(plan) {
    coach.stopDemo();
    const tok = coach.demo.token, st = STG[plan.stage], again = plan.card === 'again';
    const ollie = again || !knows(W.wayOf(st.steps[0].mix[0].k));      // is Ollie going to show one?
    coach.kindCard(plan.stage, again ? 'again' : st.same ? 'next' : plan.card === 'challenge' ? 'challenge' : 'new');
    if (!ollie) $('newKindSmall').textContent = 'Stage ' + plan.stage + ' of ' + TOP + '.';
    coach.showCard('newKindCard');
    if (again) { await coach.wait(1800, tok); runDemo(plan, makeItem({ stage: plan.stage, step: 0 }, true), true); return; }
    await coach.tell(st.same ? 'Next stage!' : 'Here’s a new puzzle.', tok);
    if (!ollie) for (const line of sentencesOf(st.line)) await coach.tell(line, tok);
    await coach.wait(ollie ? 1400 : 700, tok);
    ladder.shown(plan);
    if (!ollie) coach.hideCard('newKindCard');
    next();
  }

  /* ======================================================================
     THE SCENE: the stage's teaching, played by itself before its questions
     ====================================================================== */
  async function playScene(plan) {
    coach.stopDemo();
    clearTimers();
    const tok = coach.demo.token;
    S.paused = true;
    coach.hideAllCards(); coach.hideBanner();
    $('turnBtn').classList.remove('visible');
    $('sceneBtn').hidden = true; showOllie(false);
    if (plan.card === 'challenge') {
      coach.kindCard(plan.stage, 'challenge');
      $('newKindBadge').textContent = '\u2B06\uFE0F Let\u2019s try a harder one';
      $('newKindSmall').textContent = 'Watch first. Then have a go.';
      coach.showCard('newKindCard');
      await coach.tell('Let’s try a harder one.', tok);
      await coach.wait(700, tok);
    }
    const scene = sceneOf(plan.stage), playing = Theatre.play(scene, { clothed: PLAIN.includes(chId), keep: true, knows, did: met, demo: ollieInScene });
    coach.hideAllCards();
    const ok = await playing;
    if (!ok || tok !== coach.demo.token) return;
    // The child just placed a name in the scene. Keep the next instruction
    // visible and replayable without immediately repeating it aloud.
    if (scene.beats.some(b => b.dragTag && b.ask)) pacing.demonstrated('label');
    S.after = scene.first ? { stage: plan.stage, scene } : null;
    ladder.shown(plan); S.paused = false; next();
  }
  /* New things in a later step are taught just before it: the stage's scene can have before: { 1: { beats }, 2: { beats } }. Each plays once,
     the first time he comes to that step (not in a review, a warm-up or a try at a harder one). */
  function playBefore(plan) {
    const scene = !plan.review && !plan.warm && !plan.peek && sceneOf(plan.stage), lead = scene && scene.before && scene.before[plan.step], key = STG[plan.stage].id + ':' + plan.step;
    if (!lead || !window.Theatre || (S.led = S.led || {})[key] || practice.turn(key) > 1) return false;
    coach.stopDemo(); clearTimers();
    const tok = coach.demo.token;
    S.led[key] = true; S.held = plan; S.paused = true;
    $('sceneBtn').hidden = true; showOllie(false); hisTurn(false);
    Theatre.play(lead, { clothed: PLAIN.includes(chId), keep: true, knows, did: met, demo: ollieInScene }).then((ok) => { if (!ok || tok !== coach.demo.token) return; S.paused = false; next(); });
    return true;
  }
  // "Watch again": the scene once more, then the same kind of question
  function replayScene() {
    if (!S.plan || S.paused || S.solved || current?.busy || coach.demo.running || !sceneOf(S.plan.stage)) return;
    const plan = S.plan, tok = coach.demo.token;
    const previous = current;
    clearTimers(); S.paused = true;
    $('sceneBtn').hidden = true;
    Theatre.play(sceneOf(plan.stage), { clothed: PLAIN.includes(chId) }).then((ok) => {
      if (!ok || tok !== coach.demo.token) return;
      // A requested demonstration is support. Never erase an earlier miss
      // or manufacture a second first attempt for the same board.
      if (current !== previous) return;
      S.paused = false; $('sceneBtn').hidden = false;
      if (S.support === 'none') S.support = 'prompted';
      for (const l of current.labels || []) if (!current.placed?.[l.id]) current.clues.add(l.id);
      coach.guard?.noteHint();
      pacing.begin(current, { text: $('promptText').textContent });
    });
  }

  /* ======================================================================
     WATCH ME (RULES.md §5): the curtains close, Ollie does one with the paper hand, and then the hand is the child's
     ====================================================================== */
  // The middle of a part on the screen (side: the body's own left or right).
  function screenAt(id, side) {
    const v = current.view, list = (A.hits(v)[id] || []).filter((sh) => !side || A.sideOf(v, centreOf(sh)[0]) === side);
    const by = !side && A.anchor(v, id), fits = list.filter((q) => A.inShape(q, ...centreOf(q)));
    const sh = (by && fits.find((q) => A.inShape(q, by[0], by[1]))) || fits[0], at = sh ? centreOf(sh) : A.anchor(v, id), m = svgEl().getScreenCTM();
    return [at[0] * m.a + m.e, at[1] * m.d + m.f];
  }
  // Where the fingertip goes: an element (a little below its middle, so its words can be read), or a point on the screen.
  const pointOf = (t) => (typeof t === 'function' ? t : () => { const r = t.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * (r.height > 40 ? 0.72 : 0.5)]; });
  // What Ollie can do. If the demo is stopped, none of these ever goes on.
  function ollie(tok) {
    const live = async (p) => { const v = await p; return tok === coach.demo.token ? v : new Promise(() => {}); };
    const o = {
      say: (line) => live(coach.tell(line, tok)),
      wait: (ms) => live(coach.wait(ms, tok)),
      press: () => live(coach.press(tok)),
      bead: () => { if (tok === coach.demo.token) coach.bead(); },
      go(t, ms, move) {   // move(x, y), in screen points, follows the hand: something it carries
        const at = pointOf(t), s = coach.shellRect();
        return live(coach.fingerTo(() => { const p = at(); return { x: p[0] - s.left, y: p[1] - s.top }; }, ms || 750, tok, move && ((x, y) => move(x + s.left, y + s.top))));
      },
      async tap(t, ms) { await o.go(t, ms); await o.press(); },
      async carry(card, to) {
        await o.tap(card);
        const x0 = coach.demo.fx, y0 = coach.demo.fy, s = coach.shellRect();
        coach.holdFinger(true); card.classList.add('is-dragging');
        await o.go(to, 1000, (x, y) => { card.style.transform = 'translate(' + (x - s.left - x0) + 'px,' + (y - s.top - y0) + 'px)'; });
        coach.holdFinger(false); card.classList.remove('is-dragging'); card.style.transform = '';
      },
    };
    return o;
  }
  // The example itself, kind by kind.
  async function actOut(it, o) {
    const lines = W.doing(it.kind);
    await o.say(lines[0]);
    if (gameOf(it)) { await gameOf(it).demo(it, o, lines); return; }
    if (it.kind === 'tap' || it.kind === 'side' || it.kind === 'jobTap') {
      o.bead();
      await o.go(() => screenAt(it.target, it.side)); await o.say(lines[1]); await o.press();
      right(); o.bead();
      await o.wait(it.after || it.does ? 1500 : 800);
    } else if (it.kind === 'order') {
      for (const id of it.seq) { const b = cardFor(id); await o.tap(b); orderTapDemo(id, b); o.bead(); await o.wait(350); }
    } else if (it.kind === 'label' || it.kind === 'place') {
      for (const l of it.labels) {
        const b = cardFor(l.id);
        await o.carry(b, layer('marks').querySelector('.dot[data-part="' + l.id + '"] .dot-mark'));
        placeLabelDemo(l.id); o.bead();
        await o.say(asLine(AT.BY[l.id].name));
      }
    } else if (it.kind === 'wrong') {
      o.bead();
      const g = layer('marks').querySelector('.tag[data-part="' + it.wrongAt + '"]');
      await o.go(g); await o.say(lines[1]); await o.press();
      const t = g.querySelector('text'); if (t) t.textContent = AT.BY[it.wrongAt].name;
      g.setAttribute('class', 'tag fixed'); o.bead();
      await o.wait(900);
    } else {
      const id = answerId(it), b = cardFor(id);
      o.bead();
      await o.go(b); await o.say(lines[1]); await o.press();
      b.classList.add('is-right');
      putName(it);
      if (it.kind === 'next') moveFood(it.target);
      else { const g = it.target && glowFor(it.target); if (g) g.setAttribute('class', 'glow found'); }
      o.bead();
      await o.wait(900);
    }
  }
  async function runDemo(plan, raw, again) {
    const card = coach.cardShowing('newKindCard');
    coach.stopDemo();
    if (card) coach.showCard('newKindCard');      // it stays up until the curtains have closed over it
    clearTimers();
    const tok = coach.demo.token;
    coach.demo.running = true; S.paused = true;
    await coach.stageIn(tok);
    if (window.Theatre) Theatre.leave();
    coach.hideAllCards();
    const it = W.twin(raw), o = ollie(tok);
    show(it, true);
    await coach.stageOpen(W.beads(it), tok, again);
    await actOut(it, o);
    await o.say('All done.');
    met(W.wayOf(it.kind));
    pacing.demonstrated(it.kind);
    S.first = { plan, raw };
    await coach.handOver(tok);         // calls takeTurn() when the child takes the hand
  }
  // The same thing inside a scene: theatre.js says where things are, and gets its own turn card ready for him.
  async function ollieInScene(d) {
    const tok = coach.demo.token, o = ollie(tok);
    coach.demo.running = true;
    await coach.stageIn(tok);
    await coach.stageOpen(2, tok);
    await o.say(d.line); o.bead();
    await o.tap(d.at);
    if (d.to) { coach.holdFinger(true); await o.go(d.to, 1200, d.move); coach.holdFinger(false); }
    d.done(); o.bead();
    await o.wait(900);
    await o.say('All done.');
    met(d.way);
    return new Promise((go) => { S.hand = () => { if (d.yours) d.yours(); go(); }; coach.handOver(tok); });
  }
  // The child has pressed the pad: the hand is his.
  function takeTurn() {
    S.demo = false;
    const hand = S.hand, f = S.first; S.hand = S.first = null;
    if (hand) { hand(); return; }
    if (f) { S.plan = f.plan; show(W.twin(f.raw), false, true); return; }
    next();
  }
  // Ollie waits in the corner for the puzzles that are done by hand: a tap on him shows one like it again, then the same puzzle comes back.
  let owl = null;
  function showOllie(on) {
    if (!owl && on && coach.turn) owl = coach.turn.againButton(document.querySelector('.app-shell'), showMeAgain);
    if (owl) owl.hidden = !on;
  }
  function showMeAgain() {
    if (S.paused || S.solved || S.demo || round || current?.busy || coach.demo.running) return;
    if (S.copy) { runDemo(S.plan, S.raw, true); return; }
    const it = current, like = STG[it.stage].steps.flatMap((sp) => sp.mix).find((m) => m.k === it.spec.k) || it.spec;
    // a miss he has already made stays made: this is help, not a second first try
    S.back = { plan: S.plan, raw: S.raw, missed: S.missed, evidence: it.evidence };
    runDemo(S.plan, short(makeItem({ stage: it.stage, step: 0 }, true, like)), true);
  }
  function comeBack() {
    const b = S.back; S.back = null;
    S.plan = b.plan;
    show(W.twin(b.raw), false);
    S.missed = b.missed; current.evidence = b.evidence;
    if (S.support === 'none') S.support = 'prompted';
    for (const l of current.labels || []) current.clues.add(l.id);
    coach.guard?.noteHint();
  }
  // The question card carries the paper hand while it is his turn, as the scenes do.
  function hisTurn(on) { document.body.classList.toggle('his-turn', !!on); }

  // The same as a right tap in the order, without stars (the demo).
  function orderTapDemo(id, btn) {
    const it = current; it.done++;
    btn.classList.add('is-right'); btn.disabled = true;
    btn.insertAdjacentHTML('afterbegin', '<span class="order-no">' + it.done + '</span>');
    if (it.spec.build) unGhost(id); else if (A.hits(it.view)[id]) glow(id, 'found');
  }
  // The same as placing a label, without stars (the demo).
  function placeLabelDemo(id) {
    const it = current, l = it.labels.find((x) => x.id === id), u = it.u;
    it.placed[id] = true;
    if (it.kind === 'place') unGhost(id);
    else { const g = document.createElementNS(NS, 'g'); g.innerHTML = tagSvg(l, AT.BY[id].name, u, 'placed'); layer('marks').appendChild(g.firstChild); }
    const d = layer('marks').querySelector('.dot[data-part="' + id + '"]'); if (d) d.classList.add('done');
    clearSlot(id);
    const b = cardFor(id); if (b) { b.classList.add('is-used'); b.disabled = true; }
    S.picked = null;
  }

  /* ---------- start ---------- */
  $('hearQuestion').addEventListener('click', pacing.replay);
  for (const id of ['soundBtn', 'gpVoice']) $(id).addEventListener('click', () => {
    queueMicrotask(() => { $('hearQuestion').hidden = S.demo || S.solved || !coach.voiceOn(); });
  });
  $('gpReset').addEventListener('click', () => {
    if (!$('gpReset').classList.contains('armed')) return;
    practice.load(); metBefore = []; Object.keys(MET).forEach(k => delete MET[k]);
  });
  $('sceneBtn').addEventListener('click', replayScene);
  if (window.Kit && Kit.loadVoicePack) Kit.loadVoicePack('human-body/audio');   // Ollie's recordings (VOICE.md); the device's voice says a line that has none yet
  coach.bind();
  coach.updatePanel();
  $('startCard').classList.add('show');
  // test hook
  window.myBodyGame = { ladder, coach, S, knows, showMeAgain, playScene, helpAfterMiss, right, gameOf, asLine, sentencesOf, idleClue, get current() { return current; }, makeItem, next, show, askAgain: (ch, stage) => { round = { list: [{ ch, stage, id: CHAPTERS[ch].STAGES[stage].id }], i: 0 }; askRound(); }, canRemember: quickMix, STAGES, STG, MET, get round() { return round; }, lookItem };

  /* ======================================================================
     THE FRONT PAGE: one job (Kas, 21 and 22 Dec 2026). A big "Carry on" that follows the route, and nothing else to
     choose. Grown-ups (press and hold): "Start around", and one topic to work on.
     ====================================================================== */
  function home() {
    document.body.classList.add('is-home');
    const go = route.next();
    const carry = $('carryOn');
    if (go) {
      const c = CHAPTERS[go.ch], begun = route.begun();
      carry.href = '?ch=' + encodeURIComponent(go.ch);
      carry.innerHTML = '<span class="carry-small">' + (begun ? 'Carry on' : 'Start') + '</span><span class="carry-title">' + esc(c.title) + '</span><span class="carry-go" aria-hidden="true"></span>';
    }
    carry.hidden = !go;
    bodySoFar();

    homePanel();
  }
  /* "The body remembers": each finished chapter is a paper layer on the figure (remembers.js). A new one lands the first
     time he comes back here. A tap on a layer watches that chapter's scenes again, one after another. */
  function bodySoFar() {
    const done = R.ORDER.filter((ch) => CHAPTERS[ch] && isShown(ch) && R.isDone(CHAPTERS[ch].STAGES, R.savedOf(settings(), ch)));
    const seen = program().layers || [], fresh = done.find((ch) => seen.indexOf(ch) < 0), pic = $('homePic'), line = $('homeNew');
    pic.innerHTML = window.BodyRemembers ? BodyRemembers.svg(done, fresh) : A.svg('front', { tone: 0 });
    line.hidden = !fresh;
    if (fresh) { line.textContent = 'You finished \u201C' + CHAPTERS[fresh].title + '\u201D. Now it is on the body.'; saveProgram({ layers: seen.concat(fresh) }); }
    pic.querySelectorAll('.mem').forEach((g) => {
      const ch = g.dataset.ch, d = R.savedOf(settings(), ch), n = R.doneCount(CHAPTERS[ch].STAGES, d);
      const all = CHAPTERS[ch].STAGES.slice(0, n).map((s) => ((window.BodyScenes || {})[ch] || {})[s.id]).filter(Boolean);
      const play = () => { if (all.length && window.Theatre) watchAgain(all[(shows[ch] = (shows[ch] == null ? 0 : shows[ch] + 1)) % all.length], ch); };
      g.onclick = play;
      g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } };
    });
  }
  function watchAgain(scene, ch) {
    const back = $('homeBack'), end = () => { back.hidden = true; document.body.classList.remove('is-watching'); };
    document.body.classList.add('is-watching');
    back.hidden = false;
    back.onclick = () => { Theatre.stop(); end(); };
    Theatre.play(scene, { clothed: PLAIN.includes(ch) }).then(end, end);
  }
  // "Try this at home": the tip of the last lesson he finished in each topic (kit/curriculum.js), with a tick for "He showed me".
  // Kept with the program as home: { 'care/germs': the day }.
  function homeTips() {
    const list = $('gpHomeList'), games = (window.Curriculum || {}).GAMES || {}, shown = program().home || {};
    list.innerHTML = '';
    R.ORDER.filter((ch) => CHAPTERS[ch] && isShown(ch)).forEach((ch) => {
      const d = R.savedOf(settings(), ch), seen = (d && d.seen) || [], tips = (games['science/human-body/' + ch + '.html'] || {}).stages || [];
      const st = CHAPTERS[ch].STAGES.slice(0, R.doneCount(CHAPTERS[ch].STAGES, d)).filter((s) => seen.includes(s.id)).reverse().find((s) => tips.some((t) => t.id === s.id && t.homeTip));
      if (!st) return;
      const key = ch + '/' + st.id, li = document.createElement('li'), b = document.createElement('button'), text = document.createElement('span');
      text.innerHTML = '<b>' + esc(CHAPTERS[ch].title + ': ' + st.name) + '</b>' + esc(tips.find((t) => t.id === st.id).homeTip);
      b.type = 'button';
      const draw = (on) => { b.className = 'gp-btn' + (on ? ' active' : ''); b.setAttribute('aria-pressed', String(on)); b.textContent = (on ? '\u2713 ' : '') + 'He showed me'; };
      draw(!!shown[key]);
      b.onclick = () => {
        const now = Object.assign({}, program().home), on = !now[key];
        if (on) now[key] = R.isoDay(); else delete now[key];
        saveProgram({ home: now }); draw(on);
      };
      li.append(text, b); list.appendChild(li);
    });
    $('gpHome').hidden = !list.children.length;
  }
  // The front page's own grown-ups corner (press and hold, kit.js).
  function homePanel() {
    const dock = $('homeDock'), open = $('homeGrownups'), row = $('startAround'), now = program().startAt || 'eyfs';
    row.innerHTML = '';
    R.STARTS.forEach((st) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gp-btn' + (st.id === now ? ' active' : '');
      b.setAttribute('aria-pressed', String(st.id === now));
      b.textContent = st.name;
      b.onclick = () => { route.startAround(st.id); home(); };
      row.appendChild(b);
    });
    // One topic to work on: "Carry on" goes there until its stages of that school year are done, then the path goes on.
    const topics = $('gpTopics'), list = route.topics();
    const topic = (words, on, pickIt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gp-btn' + (on ? ' active' : '');
      b.setAttribute('aria-pressed', String(on));
      b.textContent = words;
      b.onclick = () => { pickIt(); home(); };
      topics.appendChild(b);
    };
    topics.innerHTML = '';
    topic('Let the app choose', !list.some((t) => t.chosen), () => route.choose(''));
    list.forEach((t) => {
      if (t.year != null) topic(t.title + ' (' + Route.yearName(t.year) + ', ' + t.stage + ' of ' + t.of + ' done)', t.chosen, () => route.choose(t.ch));
      else topic(t.title + ' (all done: practise again)', false, () => { location.href = '?ch=' + encodeURIComponent(t.ch); });
    });
    const keep = $('gpLeave'), choice = (words, out) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gp-btn' + (out === leftOut() ? ' active' : '');
      b.setAttribute('aria-pressed', String(out === leftOut()));
      b.textContent = words;
      b.onclick = () => { if (out !== leftOut()) { saveProgram({ leaveOut: out ? [LEAVE] : [] }); location.reload(); } };
      keep.appendChild(b);
    };
    keep.innerHTML = '';
    choice('Teach it', false); choice('Leave it out', true);
    homeTips();
    const show = (on) => { dock.classList.toggle('open', on); open.setAttribute('aria-expanded', String(on)); };
    open.onclick = (e) => { e.stopPropagation(); show(!dock.classList.contains('open')); };
    document.onclick = (e) => { if (document.contains(e.target) && !dock.contains(e.target)) show(false); };
  }
})();
