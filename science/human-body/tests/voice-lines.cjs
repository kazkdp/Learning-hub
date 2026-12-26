/* Every line My Body says, Reception to Year 6, for the recordings (VOICE.md). Run it after changing any words, with the
   hub served from the repository root:
     node voice-lines.cjs           writes tools/voice-lines/human-body.json (lines no longer said are dropped)
     node voice-lines.cjs --check   changes nothing; fails if the app says a line that is not in the list
   It opens each chapter, makes many puzzles of every kind, misses each one on purpose so that all the help is said, and
   adds the scenes, Ollie's demos and the cards. Then: node tools/check-voice.mjs. */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const url = process.env.BODY_URL || 'http://127.0.0.1:8765/science/human-body.html';
const root = path.join(__dirname, '../../..'), LIST = path.join(root, 'tools/voice-lines/human-body.json');
const check = process.argv.includes('--check');
const norm = (t) => String(t).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase();

async function chapter(browser, ch) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 650 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.stack.slice(0, 300)));
  await page.goto(url + '?ch=' + ch);
  const out = await page.evaluate(async (ch) => {
    const said = new Set(), errors = [], add = (t) => { if (typeof t === 'string' && /[a-z]/i.test(t)) said.add(t.trim()); };
    Kit.isSpeaking = () => false; Kit.stopSpeaking = () => {};
    Kit.speak = (t, o) => { add(t); o?.onend?.(); };
    Kit.speakThen = async (t) => { add(t); };
    const R = BodyRoute, W = BodyWatch, AT = BodyAtlas, g = myBodyGame, S = g.S, CH = BodyChapters[ch];
    const on = CH.STAGES.filter((s) => R.yearOf(s) < R.YEARS.indexOf(R.PARKED));   // (a chapter whose years are all parked says nothing yet)
    if (!on.length) return { said: [], errors: [], made: 0 };
    const settle = async () => { for (let i = 0; i < 40; i++) await null; };
    g.coach.hideAllCards(); g.coach.guard = null; S.started = true;

    // Fixed lines: Ollie's, the cards, the scenes, what each stage teaches
    W.LINES.forEach(add);
    ['Good.', 'Now you.', 'Now: ' + CH.title + '.', 'Next: ' + CH.title + '.', 'You finished this part!', 'Shall we keep going?', 'Yes!', 'Well done!', 'That’s it.',
      'Let’s do another one.', 'Your turn.', 'That’s ten ' + (CH.words.items || 'questions') + '! Well done.', 'Now the other gap.'].forEach(add);
    if (on.length === CH.STAGES.length) add((CH.words.expert || 'Expert') + '! ' + (CH.words.expertLine || ''));   // said when nothing is left to open
    ['knee', 'nose', 'elbow', 'ear', 'shoulder', 'chin', 'tummy', 'foot'].forEach((id) => add('Touch your own ' + AT.BY[id].name + '.'));
    on.forEach((st) => g.sentencesOf(st.line).forEach(add));
    on.forEach((st) => st.steps.flatMap((s) => s.mix).concat(st.another || []).forEach((m) => (m.goes || []).forEach((q) => [q.ask, q.clue, q.then].forEach(add))));
    // the questions kept for another day are not in the steps below
    on.forEach((st) => (st.another || []).forEach((m) => (m.bank && m.k !== 'sort' ? CH.BANKS[m.bank] : []).forEach((q) => { [].concat(q.say || q.q, q.tip, q.after).forEach(add); q.opts.forEach((id) => add(g.asLine(((CH.OPTS || {})[id] || { word: AT.word(id) }).word))); })));
    on.forEach((st) => (st.another || []).filter((m) => m.k === 'sort').forEach((m) => { const b = CH.SORTS[m.bank]; add(b.ask); Object.values(b.tips || {}).forEach(add); b.groups.forEach((x) => { add(x.tip); x.of.forEach((id) => add(g.asLine(AT.word(id)))); }); }));
    const scenes = Object.fromEntries(Object.entries(BodyScenes[ch] || {}).filter(([id]) => on.some((s) => s.id === id)));
    Theatre.lines({ [ch]: scenes }).forEach(add);

    // Every kind of puzzle in every stage, made again and again until nothing new is said
    const byId = (id) => g.STAGES.findIndex((s) => s.id === id) + 1;
    const help = async (it, label) => { for (let m = 1; m <= 2; m++) { S.misses = m; g.helpAfterMiss(label); await settle(); } };
    async function through(it) {
      const G = g.gameOf(it);
      (it.labels || []).concat(it.pieces || []).forEach((l) => { const p = AT.BY[l.id || l]; if (p) add(g.asLine(p.name)); });
      if (it.choices || it.options) await settle();
      if (it.kind === 'label' || it.kind === 'place') {
        for (const l of it.labels) { for (let n = 1; n <= 3; n++) { it.attempts[l.id] = n; g.helpAfterMiss(l.id); await settle(); } }
        g.idleClue(it); await settle();
      } else if (it.kind === 'order') {
        for (let k = 0; k < it.seq.length - 1; k++) for (let n = 0; n < 2; n++) {
          it.done = k; it.stepMisses = n;
          document.querySelector('#cards [data-id="' + it.seq[k + 1] + '"]').click(); await settle();
        }
      } else if (it.kind === 'gap') {
        for (const n of it.answers.keys()) for (let m = 1; m <= 2; m++) { G.help(it, m, n); await settle(); }
      } else if (it.kind === 'who') { it.q.clues.forEach(add); await help(it);
      } else if (it.kind === 'sort') { for (const p of it.pieces) { it.stuck = p.id || p; await help(it); }
      } else if (it.kind === 'mend') {
        for (const p of it.pieces) { it.stuck = p; await help(it); }
        ['arm', 'leg'].forEach((k) => add('My ' + k + ' goes on first.'));
      } else if (it.kind === 'years') { for (const y of [1, 3, 15, 20]) { it.Q.set({ years: y }); G.help(it, 1); await settle(); }
      } else if (it.kind === 'mixed') { for (const p of it.pieces) { it.pieces.forEach((x) => { x.done = x !== p; }); await help(it); }
      } else if (it.kind === 'follow' || it.kind === 'feed') {
        await help(it);
        if (it.kind === 'feed') { G.down(it); await settle(); }
        const n = it.path.length;
        for (let k = 1; k < n; k++) { it.done = k; it.target = it.path[k]; await help(it); }
      } else {
        if (it.kind === 'brain') { await help(it); G.wake(it); await settle(); }
        await help(it);
        g.idleClue(it); await settle();
      }
      if (G && G.said) add(G.said(it));
      add(it.said); add(it.q && it.q.after); add(it.q && it.q.tip);
    }
    let made = 0;
    for (const st of on) {
      const n = byId(st.id);
      if (!n) { errors.push('not open: ' + st.id); continue; }
      for (let step = 0; step < st.steps.length; step++) {
        const block = g.STG[n].steps[step], mix = block.mix;
        for (const spec of mix) {
          block.mix = [spec];
          for (let i = 0, quiet = 0; i < 160 && quiet < 35; i++) {
            const before = said.size;
            try {
              S.paused = false; S.demo = false; S.copy = false; S.held = S.back = null;
              S.plan = { stage: n, step };
              clearTimeout(S.nextTimer);
              const it = g.makeItem(S.plan);
              g.show(it, false); made++; await settle();
              for (const line of [].concat(options(it) || [])) add(line);
              await through(it);
            } catch (e) { errors.push(st.id + '/' + step + '/' + spec.k + ': ' + e.stack.slice(0, 200)); break; }
            quiet = said.size > before ? 0 : quiet + 1;
            if (i % 8 === 7) await new Promise((go) => setTimeout(go, 0));
          }
          block.mix = mix;
        }
      }
    }
    // The names on the cards, as they are read out after five quiet seconds.
    function options(it) {
      if (it.labels && it.kind !== 'missing') return [];
      return [...document.querySelectorAll('#cards .answer-card .card-word')].map((x) => g.asLine(x.textContent));
    }
    return { said: [...said], errors, made };
  }, ch);
  await page.close();
  return { ch, ...out, errors: out.errors.concat(errors) };
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try {
    const page = await browser.newPage();
    await page.goto(url);
    const chapters = await page.evaluate(() => BodyRoute.ORDER.filter((c) => BodyChapters[c]));
    await page.close();
    // Every stage is open here, whatever the route says.
    const real = browser.newPage.bind(browser);
    browser.newPage = async (o) => {
      const p = await real(o);
      await p.route('**/game.js?*', async (r) => { const f = await r.fetch(); await r.fulfill({ response: f, body: 'BodyRoute.openStages = (all, s, ch) => all[ch].STAGES.length;\n' + await f.text() }); });
      return p;
    };
    const all = [];
    for (let i = 0; i < chapters.length; i += 4) all.push(...await Promise.all(chapters.slice(i, i + 4).map((c) => chapter(browser, c))));
    const errors = all.flatMap((x) => x.errors.map((e) => x.ch + ' ' + e));
    const shared = new Set(JSON.parse(fs.readFileSync(path.join(root, 'tools/voice-lines/ollie.json'), 'utf8')).lines.map(norm));
    const lines = [], seen = new Set();
    for (const x of all) for (const t of x.said) { const k = norm(t); if (!seen.has(k) && !shared.has(k)) { seen.add(k); lines.push(t); } }
    console.log(all.map((x) => x.ch + ' ' + x.made + ' puzzles').join(', '));
    if (check) {
      const have = new Set(JSON.parse(fs.readFileSync(LIST, 'utf8')).lines.map(norm)), missing = lines.filter((t) => !have.has(norm(t)));
      console.log(missing.length ? 'Not in the list:\n  ' + missing.join('\n  ') : 'OK: all ' + lines.length + ' lines are in the list');
      if (missing.length) process.exitCode = 1;
    } else {
      fs.writeFileSync(LIST, JSON.stringify({ voice: 'en-GB-Chirp3-HD-Iapetus', out: 'science/human-body/audio',
        about: 'Everything My Body says (science/human-body.html), Reception to Year 6, that isn\'t in ollie.json. Written by science/human-body/tests/voice-lines.cjs: run that again after changing words.',
        lines }, null, 1) + '\n');
      console.log(lines.length + ' lines, ' + lines.join('').length + ' characters');
    }
    if (errors.length) { console.error(errors.slice(0, 30).join('\n')); process.exitCode = 1; }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
