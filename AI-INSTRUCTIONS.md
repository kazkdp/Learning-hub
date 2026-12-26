# Learning Hub – how to build a game or page

Give this whole file to any AI that builds a game for the hub, with the idea. It is the technical contract: the page skeleton, the shared scripts, the calls a game makes, and what to hand back. How the game should look, teach, help and reward is in `RULES.md` (the 🔒 rules there are Kas's own; follow them exactly).

The hub is a website of separate pages for an autistic / SEND learner in the UK, on a Chromebook (1366×650) or tablet. Don't design games for phones. The hub already does the top bar, stars, saving, voice, the Sensory Profile, the grown-ups lock, the tap guard and levelling. Your job is only the game itself.

## 1. The page

Plain static HTML, CSS and JavaScript: no build step, no server, nothing to install, no frameworks from other sites. A game lives at `<section>/<slug>.html`; anything else it needs (scripts, data, pictures, sounds) goes in its own folder `<section>/<slug>/`. Never load another game's folder.

```html
<!DOCTYPE html>
<html lang="en-GB" data-root="..">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Name of the Game</title>
  <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../kit/ui.css?v=1">
  <link rel="stylesheet" href="../kit/topbar.css?v=1">
  <link rel="stylesheet" href="../kit/paper.css?v=1">
  <style>/* only this game's playfield and layout */</style>
</head>
<body data-mode="kid" data-paper="ocean" data-weave="linen">
  <header class="topbar" id="topbar">
    <a class="btn-home" href="../index.html"><span aria-hidden="true">🏠</span><span class="bar-label">Home</span></a>
    <a class="btn-tool" href="./"><span aria-hidden="true">🔢</span><span class="bar-label">Maths</span></a>
    <div class="game-id"><h1 class="topbar-title">🧮 Name of the Game</h1><span class="stage-line" id="stageLine"></span></div>
    <button type="button" class="btn-tool" id="soundBtn"><span class="ico">🔔</span><span class="tool-text">Sound on</span></button>
    <button type="button" class="btn-tool" id="gpBtn" data-grownups><span class="ico">👪</span><span class="tool-text">Grown-ups</span></button>
  </header>
  ... the game ...
  <script src="../kit/store.js?v=1"></script>
  <script src="../kit/stars.js"></script>
  <script>window.Stars = window.Stars || { win() {}, miss() {}, done() {}, save() {}, load() { return null; }, total() { return 0; } };</script>
  <script src="../kit/hub-core.js?v=1"></script>
  <script src="../kit/kit.js?v=1"></script>
  <script src="../kit/curriculum.js?v=1"></script>
  <script src="../kit/guard.js?v=1"></script>
  <script src="../kit/ladder.js?v=1"></script>
  <script src="../kit/ollie.js?v=1"></script>
  <script src="<slug>/game.js?v=1"></script>
</body>
</html>
```

- **The look is paper cut-outs and card.** Read `PAPER-LOOK.md` first. Pick the game's own colours with `data-paper` and its kind of paper with `data-weave`, decide what its paper world is, and build from the `.pp-*` pieces shown in `kit/paper-kit.html`. No white boxes.
- Load shared scripts with plain `<script src>` tags in this order (never a dynamic loader). Leave out the ones the game doesn't use (table below).
- `kit/stars.js` never has a `?v=` number. For the others any number is fine: the hub's `node tools/bump-versions.mjs` sets them all to the current ones.
- The line after `stars.js` is the safety line: it keeps the game working if stars.js can't load. Keep it exactly, with every function the game calls.
- Give the game's own script files a `?v=N` and raise it whenever the file changes.

| Script | What it gives you | Load it when |
|---|---|---|
| `kit/store.js` | The saved record (games never call it directly) | Always, first |
| `kit/stars.js` | The top bar, `Stars.*`, saving | Always |
| `kit/hub-core.js` | Sensory Profile and Today's Plan logic | Always |
| `kit/kit.js` | `Kit.speak(text, { onend })`, `Kit.sittingLength()`, `Kit.setting()`, the press-and-hold 👪 lock | Always |
| `kit/curriculum.js` | School bands for each stage (stars use them) | Always |
| `kit/guard.js` | The tap guard (`Guard.create()`) | Any game with choices to tap |
| `kit/ladder.js` | `Ladder.create()` for stages, `Ladder.createDeck()` for a topic deck | Any game with stages or cards |
| `kit/turn.js`, `kit/turn.css` | The new Watch me stage, through `Coach.create({ turn: { curtain, top } })` or `Turn.show()`, and Ollie's "Show me again" in the top left corner, `againButton(playScreen, showMeAgain)` (RULES.md §5) | Any game that shows how to do something |
| `kit/keypad.js` | A working calculator (`Keypad.create()`), with `kit/calc.js` before it and `kit/keypad.css` | When the child needs a calculator in the app |
| `kit/paper.js` | Names on thread (`Paper.label`) and pieces that move like paper (`Paper.glide`), with `kit/paper.css` | When the game has named pictures or pieces that move |
| `kit/feel.js`, `kit/feel.css` | Keys that go down with a knock, pieces that click into place, and the yellow and green answer strip (`PAPER-LOOK.md` §7) | Any app with the paper look |
| `kit/route.js` | `Route.create()`: one "Carry on" across the chapters of a big app (`RULES.md` §9) | Only a program; load it before the app's own files |
| `kit/coach.js` | Cards, demo finger, banners and 👪 panel already built (needs set element ids, see its header) | Optional, for ladder games |
| `kit/ollie.js`, `kit/art/cast.js`, `kit/art/things.js`, `kit/art/friends.js` | Ollie the owl, Leo, Maya, Milo, Rex and things, already drawn | When the game shows them (never draw your own) |

## 2. Don't build these – the hub does them

- The top bar is exactly the one in the skeleton above (`kit/topbar.css`): Home, section, the game's name and stage line, 🔔 Sound, 👪 Grown-ups. `kit/stars.js` adds ⭐. Put the stage label ("Stage 2 of 6: …") in `#stageLine`; nothing else goes in the bar. A full-screen game uses `class="topbar is-fixed"`.
- No star counter, score, points, coins, streaks or reward screen of your own, and no sound for winning a star. A calm "Well done!" is fine.
- Nothing else fixed or sticky at the top of the screen. A full-height layout is `calc(100vh - var(--bar-h))` (the bar's height, kept up to date by stars.js).
- No `localStorage`, `sessionStorage` or cookies: save with `Stars.save()` / `Stars.load()`, small settings with `Kit.setting(name, value)`.
- No voice code of your own: `Kit.speak(text, { onend })` uses the hub voice (pre-recorded clips where they exist) and the Sensory Profile's speed. If you add or change a spoken line, note it in `VOICE-TO-RECORD.md` (the guide is `VOICE.md`): the browser's voice says it until it is recorded, so it never holds an app back.
- No links to other websites, no videos or pictures loaded from other sites, no `alert()`/`confirm()`/`prompt()`.
- The 👪 button must have `data-grownups`; kit.js makes it open only with a press-and-hold.
- Sitting length is `Kit.sittingLength()` (5, 8 or 10), not a number of your own.
- 🔒 No calm mode, and no switch, script or test for one: every game is calm by default (`RULES.md` §3).

## 3. Stars: one call per item

For every question or puzzle, call exactly one of these, once:

```js
Stars.win('Skill name', id, meta);    // right on the first go
Stars.miss('Skill name', id, meta);   // wrong on the first go (even if right later)
```

- `'Skill name'`: plain words a parent understands, 3–12 per game, one per kind of question. Reuse names from `RULES.md` §14 where a skill is the same.
- `id`: for a question from a fixed list, a stable id (`'france'`), so it pays once a day. `null` for freshly made questions.
- `meta`: `{ stageId, band, branch, step, support, hints, impulsive, ms, prompt, errorType }`. Always pass `stageId` (or the card's id), `support`, and `ms` and `impulsive` from the tap guard: they make up the progress record the Parent Report keeps for years (`RULES.md` §11), and `tools/check-game.mjs` warns when they are missing. The rest are optional.
  - `band` decides the effort points (`RULES.md` §7). A ladder game gets it from `kit/curriculum.js` by `stageId`; otherwise pass the school band: `'pre-ks'`, `'eyfs'`, `'y1'` … `'y9'` (the hub ends at Year 9).
  - `support`: `'none'`, `'prompted'` (right after an idle hint) or `'assisted'` (right after being shown).
  - `impulsive`, `ms`: from the tap guard (§5).
  - `prompt`, `errorType`: what was asked and what went wrong, for the Parent Report.
- At the end of a sitting: `Stars.done({ kind: 'sitting', fullSitting: true })`. At the end of a whole story: `Stars.done({ kind: 'story', storyId, tried })`. Never call `Stars.win` for bonuses or level-ups.

## 4. Levelling: `kit/ladder.js`

Never write levelling of your own. Describe the stages (rules for writing them: `RULES.md` §4):

```js
const STAGE_LIST = [
  { id: 'small', name: 'Small numbers', skill: 'Adding up', line: 'Put the two groups together.',
    steps: [{ note: 'up to 5' }, { note: 'up to 10' }, { note: 'up to 20' }] },
  { id: 'tens', name: 'Adding tens', skill: 'Adding tens', line: 'Now whole tens.', noJump: true,
    steps: [{ note: '10 + 20' }, { note: 'any tens' }] },
];
const ladder = Ladder.create({
  stages: STAGE_LIST,
  words: { item: 'sum', items: 'sums', expert: 'Adding expert' },
  // rules: { gateTopNeed: 9 },   // only for two-choice games
});

function nextItem() {
  const plan = ladder.next();
  if (plan.card === 'end')    { Stars.done({ kind: 'sitting', fullSitting: true }); showEndCard(); ladder.newSitting(); return; }
  if (plan.card === 'expert') { showExpertCard(); return; }
  if (plan.card)              { showNewKindCardAndDemo(plan); ladder.shown(plan); return; }  // 'new', 'again', 'review', 'challenge'
  showItem(plan.stage, plan.step, plan);   // plan.warm / plan.review / plan.peek tell you what kind of item it is
}
// when the item is solved:
const out = ladder.result(plan, rightFirstTime, { support, impulsive });
if (out.note) showNote(out.note);         // e.g. "⬆️ Moving up to Stage 3"
```

- Stage options: `same` (bigger version of the stage before: Next-stage card, no demo), `noJump` (placement never peeks into it), `fluent` (opens only when fluent), `sidetrackable` (a side skill), `gateNeed` (its own pass mark), `encompasses: ['id']` (passing it refreshes those), `branch` (its skill family).
- Stage `id`s never change once published.
- The 👪 panel's text comes from `ladder.panel()`; `ladder.moveTo(n)`, `easier()`, `harder()`, `restart()` are its buttons.
- A topic deck (planets, countries) uses `Ladder.createDeck({ items: [{ id, … }], sitting })` with the same `next()` / `result()` pattern.
- Add a test hook: `window.<name>Game = { ladder, … }`.

## 5. The tap guard: `kit/guard.js`

```js
const guard = Guard.create();
guard.startItem();                               // when a new item is ready to tap
if (!guard.checkTap(slot).allow) return;         // before acting on a tap: ignore it when not allowed
guard.recordMiss(slot);                          // after a wrong tap
guard.noteHint();                                // when a hint is shown
const g = guard.finishItem(rightFirstTime);      // when solved: { impulsive, ms, positionBias, hints, misses }
```

Pass `g.impulsive` and `g.ms` into `Stars.win`/`Stars.miss` and `ladder.result`. If `g.positionBias` is true, add a clearer visual cue to the next item.

**A big knowledge world (the body, the Earth) is a program, not a game per topic** (`RULES.md` §9): one page, its topics as chapters (each a ladder with its own `STAGE_LIST` and saved progress), one school-year route across them. The route is `kit/route.js`; never write your own, and never put the whole subject in one long ladder. Give each chapter its own file with its `STAGES`, and put `data-chapter-param="ch"` on `<html>`. Don't start a new program without Kas; ask Claude, who keeps the route and registers it. Living Earth is the shortest example: `science/living-earth/topics.js`, its `ch-*.js` files, and `home()` in its `game.js`.

## 6. What to hand back

1. The page and its own folder. Change nothing outside them.
2. A short note: the section (Maths, Writing, Reading, Science, Geography, School Work, Story Time), the title and emoji, the school years it covers, and its stages (id, name, skill, school year each) or its cards.

Claude then registers it: the hub's contents (`list.txt`), its place in the curriculum map (`kit/curriculum.js`), `AGENTS.md`, the version numbers, the checks and publishing. A game may **read** anything in `kit/` (school bands and codes from `kit/curriculum.js`, the cast, the voice), but never changes those files; if it needs something new there, say what in the note.

## 7. Check it

In the repo: `node tools/check-game.mjs <page>` then `node tools/check-all.mjs`. Without the repo: play it at 1366×650, 1024×768 and 768×1024 with no console errors, and go through the checklist in `RULES.md` §12.

## Smallest possible example

```html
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
    // calm "Well done!" and on to the next question
  }
</script>
```
