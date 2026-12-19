# Learning Hub – rules for making a game or page

You are making one learning page (a game, quiz or activity) for the Learning Hub, a website where an autistic / SEND learner in the UK learns at home. The hub already does the stars, the saving, the Home button, the sensory profile, the calm tap guard and the bar across the top. Your job is only the game itself. Follow these rules exactly.

## 1. One file (or clean folder), starting like this

No build step, no server, nothing to install — plain static HTML, CSS and JavaScript that work on GitHub Pages, on a Chromebook (1366×650) and a phone (390×844), with touch and a mouse. Start every game page like this:

    <!DOCTYPE html>
    <html lang="en-GB" data-root="..">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta name="robots" content="noindex, nofollow">
      <title>Name of the Game</title>
      <script src="https://kazkdp.github.io/Learning-hub/kit/stars.js"></script>
      <script>window.Stars = window.Stars || { win() {}, miss() {}, done() {}, save() {}, load() { return null; }, total() { return 0; } };</script>

`kit/stars.js` has **no `?v=N` version number on purpose**. The fallback line keeps the game working in offline previews. Keep both lines intact.

### Shared hub scripts (add the ones your game uses, matching current `?v=N` across the repo)

| Script | Purpose | When to load it |
|---|---|---|
| `kit/stars.js` | Top bar, star economy, saving, analytics & baseline capture | **Every game** (no `?v=N`) |
| `kit/hub-core.js?v=N` | Sensory Profile (`0.85×` voice, calm visuals, sitting length), Now & Next, Sync | Every hub & game page |
| `kit/kit.js?v=N` | Warm British voice packs (`Kit.speak`), press-and-hold `data-grownups`, `Kit.activity()` | Every hub & game page |
| `kit/guard.js?v=N` | Calm tap guard (settling window, rapid-tap pause, position stereotypy) | Interactive multiple-choice / tapping games |
| `kit/ladder.js?v=N` | Progressive stages (`Ladder.create`) OR spaced-repetition knowledge decks (`Ladder.createDeck`) | Ladder games & deck explorers |
| `kit/curriculum.js?v=N` | Official UK curriculum bands (`Pre-KS` → `GCSE H`), DfE/NCETM codes, AET branches, prerequisites | All ladder/deck games, section pages & reports |
| `kit/coach.js?v=N` | Shared Nightsky frame (cards, demo finger, 👪 panel with UK band & Parent Report link) | Nightsky-style ladder games |

## 2. Stars: fair effort-point economy (one call per question)

For every question or puzzle, call **exactly one** of these, once:

- Right on the FIRST go: `Stars.win('Skill name', id, meta)`
- Wrong on the first go (even if right later): `Stars.miss('Skill name', id, meta)`

### How effort points work (`kit/stars.js`)

The hub uses a **fair effort-weighted star economy** (`100 effort points = 1 whole star`), banked smoothly across questions and games in the gold charge bar under the star counter (there is no flat "1 star per right answer" rule):

- Untagged `Stars.win('Skill name')` calls default to `65` effort points (`EFFORT_TIERS.standard`).
- Curriculum games pass optional `meta` so quick early-stage taps (`35–40` pts) and harder multi-step KS2/KS3/GCSE questions (`100–200` pts) stay fair, and so the Parent Report can track UK bands, exact mistake examples, and pacing:

    Stars.win('Count on to 20', null, {
      band: 'y1',          // UK band id from kit/curriculum.js ('pre-ks', 'eyfs', 'y1'..'y6', 'entry', 'ks3', 'gcse-f', 'gcse-h')
      stageId: 'counton20',
      branch: 'counting-on',
      effort: 80,          // optional explicit effort override (otherwise derived from band)
      impulsive: false     // true if kit/guard.js flagged a rapid/impulsive tap (kept out of stars & accuracy)
    });

    Stars.miss('Two adjectives', null, {
      band: 'y2',
      stageId: 'two',
      branch: 'adjective-order',
      errorType: 'word-order',
      prompt: 'the soft little cat',
      impulsive: false
    });

- **Never** call `Stars.win()` for bonuses, streaks, or level-ups.
- `'Skill name'` is a short, plain name (3 to 12 consistent names per game) used in the Parent Report.
- If questions come from a fixed list (same questions every visit), pass a stable `id` (e.g. `'france'`) so each fixed question pays once per day. Leave `id` as `null`/`undefined` for freshly generated questions.
- When a sitting or full story finishes, call `Stars.done({ kind: 'sitting', tried })` (or `Stars.done({ kind: 'story', storyId, tried })` for a complete story). `kit/stars.js` reads the child's configured Sensory Profile `sittingLength` (`5`, `8`, or `10`) automatically so completing 100% of a shorter `5`-item or `8`-item sitting always earns the **full** sitting completion bonus with zero penalty, ticks off matching **Now & Next** steps, and shows a calm toast.

## 3. Don't build these – the hub does them

- No star counter, score, points, coins or reward screen of your own, and no sound for winning a star (the hub plays one). Calm "Correct!" / "Well done!" feedback is fine.
- No Home button and no bar at the top. The hub adds a 56px bar across the top with Home, the section, the game's name (from `<title>`) and the star counter + effort charge bar.
- Nothing fixed or sticky at the top of the screen (it would sit under the hub's bar). Full-height layouts use `height: calc(100vh - 56px)`.
- Don't use `localStorage`, `sessionStorage` or cookies directly — always go through `Stars.save()` / `Stars.load()` or `Kit.setting()`.
- The grown-ups button (`👪`) must open only with a press-and-hold, so a child can't change stages with one tap. Mark the button `data-grownups` and load `kit/kit.js?v=N` — `kit.js` handles the 900ms hold automatically.
- Respect the hub's **Sensory Profile** (`kit/hub-core.js`): use `Kit.sittingLength()` (`5` / `8` / `10`) for sitting length, `Kit.speak()` for read-aloud (which applies `0.85×` calm voice speed and warm British audio packs automatically), and let `data-calm` / `data-spacious` / `data-ruler` work cleanly.
- Never load shared scripts via a dynamic async loader — use plain synchronous `<script src="...">` tags with matching `?v=N` across the repo (`kit/stars.js` stays unversioned). See `BACKBONE-SPEC.md` for the full v2 platform rules.

## 4. Three Standard App Archetypes (`kit/ladder.js` + `kit/curriculum.js`)

Every learning page fits one of the hub's three standard archetypes while staying freely craftable in its visual model and interaction:

### Archetype 1: Progressive Mastery Ladder (`Ladder.create`)

Every game with progressive stages uses `kit/ladder.js` (never hand-roll level progression). Describe stages from the simplest starting point (`Pre-KS` / `EYFS`) upward (one new idea per stage; higher chapters use a **Short Bridge** of 1–2 concrete ramp stages + **Natural Embed** rather than long lower-KS revision drills):

    const ladder = Ladder.create({
      stages: [
        { id: 'small', name: 'Small numbers', skill: 'Adding up', steps: [{ note: 'up to 5' }, { note: 'up to 10' }, { note: 'up to 20' }] },
        { id: 'tens',  name: 'Adding tens',   skill: 'Adding tens', steps: [{ note: '10 + 20' }, { note: '30 + 40' }, { note: 'any tens' }] }
      ],
      words: { items: 'sums', expert: 'Adding expert' }
    });

    function next() {
      const plan = ladder.next();
      if (plan.card === 'end')    { Stars.done(); /* show sitting-end card */ ladder.newSitting(); return; }
      if (plan.card === 'expert') { /* show "Expert! 🏆" once, then carry on */ return; }
      if (plan.card)              { /* "✨ New kind of puzzle!" + short demo of plan.stage */ ladder.shown(plan); return; }
      showQuestion(plan.stage, plan.step, plan);
    }
    // when solved:
    const out = ladder.result(plan, rightFirstTime, { impulsive: isImpulsive });

- Give every stage a permanent `id` that **never changes**, and register the exact same stage IDs in `kit/curriculum.js` (`GAMES['section/page.html']`) with verified UK objective codes (`ukCode`), AET branches (`aet`), and any prerequisite chapters (`prereqs`).
- Run `node tools/check-curriculum.mjs` to confirm stage IDs, UK codes, AET branches and `?v=N` versions stay 100% synced.
- Ladder automatically tracks Leitner spaced-repetition boxes, Focus Areas, baseline snapshots, and per-stage `firstAt`/`passedAt`/`masteredAt` dates for the Parent Report. Chapters are **never auto-retired** — Parent Report surfaces "Ready to retire" once multi-day ceiling retention (0 open Focus Areas) or a superseding chapter milestone is met, and only the parent can hide a chapter.

### Archetype 2: Standalone Knowledge Deck (`Ladder.createDeck`)

For topic-based explorers without a linear stage ladder (e.g. Solar System, World Explorer, Habitats), use `Ladder.createDeck({ items, sitting })` instead of forcing a fake ladder. Register the deck in `kit/curriculum.js` with `kind: 'deck'`, UK Key Stage tags (`range`, `ukCode`, `aet`), and `deckTotal` — with **no retirement chain**.

### Archetype 3: Story & Comprehension Activity

For story and reading activities (e.g. Story Time, Reading Detective, School Work), tag each story with its explicit **per-story UK text band** (`band`) and tag every question with one of the 5 standard comprehension skills: `literal`, `sequence`, `feelings`, `why`, or `evidence`. Never infer top-of-range mastery from easy stories alone.

### Calm tap protection (`kit/guard.js`)

Use `Guard.create()` on choice-based games so accidental double-taps during the settling window are ignored without penalty, and rapid machine-gun tapping triggers a calm non-punitive pause (`impulsive: true` passed to both `Stars.win`/`Stars.miss` and `ladder.result` so rushing never skews levels or accuracy).

## 5. How every game should feel

- Start easy enough for a learner who has never met the topic. Use a clear "New kind of puzzle!" card and a short, obvious self-playing demo before "Your turn".
- Wrong answers: **no buzzer and no "Wrong!"**. Grey out the choice gently and let him try again. Hints show where to look; they never give away the answer.
- Big touch targets (at least 48px tall), plain British English, calm low-stimulus colours, and `DESIGN-RULES.md` (🔒 rules belong to Kas). Where `DESIGN-RULES.md` and this file differ on technical plumbing (`Stars`, `Ladder`, `Curriculum`, top bar), this file and `BACKBONE-SPEC.md` win.

## 6. Check it before finishing

1. Run `node --test tools/test-core.mjs`, `node tools/check-curriculum.mjs`, and `node tools/check-all.mjs`.
2. Play through the game in a real browser on Chromebook (`1366×650`) and phone (`390×844`) sizes with zero console errors.
3. Add only your game's line to `list.txt` (in `Section | Group | Title | section/page.html | emoji` format) and its row to `AGENTS.md` if it is a new game.

## Minimal standalone example

    <p>What is the capital of France?</p>
    <button onclick="answer(this, true)">Paris</button>
    <button onclick="answer(this, false)">Rome</button>
    <script>
      let missed = false;
      function answer(button, right) {
        if (!right) {
          if (!missed) Stars.miss('Capital cities', 'france', { band: 'y2', prompt: 'Capital of France' });
          missed = true;
          button.disabled = true;   // grey it out calmly and let him try again
          return;
        }
        if (!missed) Stars.win('Capital cities', 'france', { band: 'y2' });
        missed = false;
        // calm "Correct!" and move to the next question
      }
    </script>
