# Learning Hub – the rules

The one rulebook for how every page on the hub looks, teaches, helps, rewards and saves. It covers what the child and the grown-ups see. The code for building a game (scripts, calls, file layout) is in `AI-INSTRUCTIONS.md`; how agents work in the repo is in `AGENTS.md`.

- 🔒 = Kas's own rule. Don't change it or work around it without asking him.
- Everything else is how the hub works today. To change a rule, change it here (and the code), never in just one game.
- Where this file and the code disagree, the code is wrong or this file is out of date: fix one of them in the same commit.
- The research behind these rules is in Kas's project notes (`claude/research.md`). Don't research autism, SEND or learning design again unless it isn't covered there.

Last updated: 26 Dec 2026.

## 1. Who it's for

Built for autistic and SEND learners: Kas's son first (10, Chromebook), then his class and other children, and 🔒 a paid product one day (Kas, 20 Dec 2026). Children play the games on a Chromebook, laptop or tablet; the hub pages, the Library and Story Time also work on a phone (§3). School order, UK curriculum, British English.

🔒 **The hub ends at Year 9**, the end of Key Stage 3 (Kas, 21 Dec 2026). Its school bands run from below Reception to Year 9 (`kit/curriculum.js`); there is no Entry Level, Functional Skills or GCSE, and no page is built above Year 9.

## 2. The frame: the same in every game

A child who has played one game already knows how every other game starts, shows, helps, rewards and ends.

1. **Top bar.** One bar, the same in every game (`kit/topbar.css`, 20 Dec 2026): 🏠 Home, the section, the game's name with a short stage line under it ("Stage 4 of 12: One more"), 🔔 Sound, 👪 Grown-ups, then ⭐ and the gold charge bar (added by `kit/stars.js`). Nothing else goes in the bar (no story numbers, menus or extra buttons), and nothing else is fixed to the top of the screen.
2. **The same flow.** Start card → for a new kind of puzzle, the New-kind card and a Watch-me demo → one item at a time → at the end of a sitting, `Stars.done()` and the end card → Home or Next.
3. **The same words.** Copy these exactly:
   - Start card: one big **Start** button (it also lets sound and voice play).
   - New kind: **✨ New kind of puzzle!**, the stage name, one line saying what's new, then "Stage N of *[number of stages]*. Watch me do the first one."
   - Demo banner: **👀 Watch me – this is a demo** / "You don't need to press anything yet".
   - After the demo: "That's how you do it. Now it's your turn!" and a big **Your turn →** button.
   - Harder version of a kind already learned: **⬆️ Next stage!** and one line saying what's new.
   - End of sitting: "That's *[N] [sums / questions / sentences]*! 🎉 Shall we keep going?" with two buttons, **🏠 Home** and **Next**, and no others 🔒 (Kas, 22 Dec 2026).
   - Top of the game: one "*[Name]* expert! 🏆" card with the same question and the same two buttons.
4. **The same feedback.** Right first time: the hub's star or charge flies and chimes (no fanfare of the game's own when the hub plays one). Wrong: a soft sound, a small wobble, and the wrong choice greys out. New and redesigned apps say how it went on the strip along the bottom, yellow or green (🔒 Kas, 23 Dec 2026; `PAPER-LOOK.md` section 7). No buzzer, no "Wrong!", no red crosses.
5. **The same help** (§6).
6. **The same grown-ups button 👪** in a corner away from the play area. It opens only with a press-and-hold of about a second (`data-grownups`), so a child can't change his stage with one tap (22 Nov 2026: that is how Addition's stage 5 was reached). Contents in §10.
7. **The same voice and sound.** One warm en-GB voice (pre-recorded clips, with the browser's en-GB voice as fallback), played through `Kit.speak()` so the Sensory Profile's voice speed applies. Soft sounds; the bar's 🔔 Sound button switches sounds (and voice, where the game has one) on or off through the shared `sounds` / `readAloud` settings; the device's own "reduce motion" setting is respected (§3).
   - 🔒 **Ollie has his own voice in every app** (Kas, 22 Dec 2026): one male Google Chirp 3 HD voice (`en-GB-Chirp3-HD-Iapetus`) says everything in an app; the Library books keep their own reader. 🔒 A line without a recording never stops an app going live: the browser's voice says it, and it is noted in `VOICE-TO-RECORD.md`. The guide is `VOICE.md`.
8. 🔒 **The same characters** (Kas, 28 Nov 2026: one Ollie). Ollie the owl is the guide in every game: he does the demos, introduces new kinds and celebrates at the end. There is one Ollie, drawn once in `kit/ollie.js`; never draw a new one. Leo, Maya, Milo the cat and Rex the dog are the cast for scenes, drawn once in `kit/art/`. 🔒 The cast is for reading and helping around (stories, sentences, scenes); they are never the subject of what is taught (Kas, 21 Dec 2026). An app about a real thing, such as the human body, draws its own proper, accurate pictures (science-book style) in its own folder.
9. **The same saving.** Only through `Stars.*` and the ladder (§11).
10. 🔒 **No links off the site.** No links to YouTube, Storyline Online or anywhere else. The one exception is Read Along on the home page, which opens Google's Read Along (Kas, 15 Dec 2026); don't switch it off, and don't add others. Credits are plain text. Videos play inside the page in the hub's locked player.

**What may differ between games:** the art and setting (within §3), the puzzle mechanics, the number of stages and levels.

## 3. Look and feel

- 🔒 Premium but calm: plain backgrounds, few colours, not much happening at once, and the objects themselves drawn really well. Too bright or busy distracts.
- 🔒 Only one thing on screen telling the child what to do, placed where they are looking.
- 🔒 **There is no calm mode** (Kas, 26 Dec 2026). Everything is calm by default, for every child, so each app has one version only. Never add a calm, extra-calm, quiet or "less motion" mode, switch, setting, script or test, under any name. If something is too busy, make it calmer for everyone. The one thing left is the device's own "reduce motion" setting (`Paper.still()`): the piece just appears in its place. Don't write, draw or test a second version for it. `tools/check-docs.mjs` fails if a calm mode comes back.
- One thing moving at a time. Movement slow and smooth enough to follow; nothing whizzing or flashing.
- 🔒 **Only movement and taps that teach (Kas, 26 Dec 2026).** Something moves when the movement shows something, and he taps, pulls or drags to learn something, never for the sake of clicking. If it could go and he would learn just as much, it goes.
- Big targets: at least 48px; keypads and main buttons 52px or more. Works with touch, mouse and keyboard.
- Chromebook first (1366×650), and it must also work on tablets, upright and sideways. Laptop and tablet fit without scrolling; buttons are never out of reach.
- 🔒 Games are not designed for or tested on phones (Kas, 25 Dec 2026). Only the hub and section pages, `parent-report.html`, `my-stars.html`, the Library (`library/`) and Story Time (`story-time/`) keep normal phone support: held upright, they fit one screen where possible. Leave the phone styles already in a game alone.
- Plain words, British spelling.
- Scores, percentages, school years and skill numbers are for grown-ups only, never on the child's screen.

### The paper look 🔒 (Kas, 22 Dec 2026: the default for every app)

Every app looks like a beautiful handmade paper book: **pictures are paper cut-outs in layers, words and buttons are card**, on a warm page with plenty of space. Premium and minimal. Never white boxes on a web page. The idea is shared; the colours (pastel or deep), the kind of paper, the main object and the pictures are each app's own, so no two apps look the same. Soft pastel, Montessori-style colours like the hub's front page are welcome (Kas, 23 Dec 2026).

**Read `PAPER-LOOK.md` before you design or redesign anything.** It has the cut-outs, the layout and sizes, light, colour, movement, the kit's pieces, the steps for redesigning an old app, and the "Is it premium yet?" list. `kit/paper-kit.html` shows it all. My Body is the best example.

Not paper: the top bar, the grown-ups pages, and real things that must look real (coins, notes, photographs). New apps start with it. Older apps move over when they are next worked on (`ROADMAP.md`).

### The shared UI kit 🔒

- Every hub page, book player, game chrome and grown-ups page loads `kit/ui.css` and sets `<body data-mode="kid">` or `<body data-mode="parent">`.
- Never invent page-local CSS for top bars, buttons, tabs, cards, status chips, toggles or tables: build them from the `.lh-*` classes shown in `kit/ui-kit.html`.
- No `monospace` fonts for badges or progress labels; use `.lh-chip--neutral | sage | sky | amber`.
- A page's own `<style>` is only for its playfield and layout.
- Today the home, section, My Stars, Parent Report and Library pages are on the kit. Games still use `kit/kit.css` and move over when they are next worked on (`ROADMAP.md`).

## 4. Starting and moving on

- 🔒 A very gradual start. A child who has never met the topic must be able to start and succeed from the first screen.
- 🔒 Inside a stage, make it harder through the content (bigger numbers, more colours, longer bits, more pieces), not with new kinds of question.
- 🔒 New kinds of puzzle come slowly, with plenty of levels of each before the next new kind. The harder kinds (what's missing, spot the wrong one, find the mistake) come near the end of the game.
- 🔒 Don't move on until the child is confident. A child who is clearly getting it moves faster.
- 🔒 Aim for about 80% right first time. Every game moves on at about 80% (8 of the last 10; two-choice questions 9 of 10, because guessing alone gets half right). Fluency comes from variety and reviews, not a higher bar.
- 🔒 **Autistic children first: fluency before anything abstract** (Kas, 22 Nov 2026). Follow the school order, but stretch it out: the concrete basics take a long time and must be fluent (right across many different pictures, characters and sittings) before anything harder or more abstract. When a child is ready to move, move *sideways* first (new pictures, characters, places, longer versions of the same thing) before *up*. Topics autistic children find especially hard come very late, one at a time, with the picture showing the meaning. In English: names long before he/she/they, and I/you last; plurals by counting things you can see long before the "belongs to" apostrophe (Rex's bone); tense only when the picture shows the time; mixing look-alikes (dogs / dog's) at the very end. A quick start may skip only what the child already does well; it never jumps into a new, harder kind.
- 🔒 **Harder kinds open by themselves, only when he's fluent** (Kas, 22 Nov 2026). No grown-up switch: when the child is fluent at what comes before, the next harder kind is introduced slowly (its own card and demo, lots of small steps) and he gets plenty of time to become fluent with it before anything else new.
- 🔒 Show the same idea on different things (a pattern on a train, a necklace, tiles…) so the child learns the idea, not one picture.

### The ladder (`kit/ladder.js`)

Every game with stages uses the one ladder, so every game starts, moves on, finds a child's level and comes back the same way. The game draws the puzzles and plays its demo; the ladder decides what comes next and keeps the saved progress. The numbers live in `Ladder.RULES`; a game passes only what differs.

| Rule | What the ladder does |
|---|---|
| Steps | Each stage has 3–4 steps; each step changes one thing (bigger numbers, more parts, less help) |
| Harder step | The first 2 at a step right first time, or 4 of the last 5 |
| Easier step | 2 misses in a row → one step easier; one slip holds steady |
| Next stage | At the top step: the first 5 there all right first time, or 8 of the last 10 and the last one right. A stage can set its own `gateNeed` (two-choice: 9) |
| Finding his level | After the first 2 right at a step, up to 3 "peek" items from the **next stage only**. 3 right → he slides into that stage one step below its top. A missed peek costs nothing, sends him straight back and stops peeks for the rest of the sitting. Never peeks into a stage marked `noJump` or `fluent` |
| Starting point | The ladder records where he started ("Started vs Now" in the Parent Report) only once his place has settled: a missed peek, 2 misses at a stage, or a first full sitting |
| Harder kinds | A stage marked `fluent` opens by itself only when the stage before is passed, 8 of his last 10 reviews are right, he has played the stage before on 3 different days, and nothing is stuck. Until then he keeps practising, with a review every 2nd item |
| Stuck on a foundation | Stages are "stairs" by default: after 8 items below 65% he stays, drops to the easiest step, gets easy wins, and the Parent Report shows a coaching note. The note clears at 75% or when he passes |
| Stuck on a side skill | A stage marked `sidetrackable` (later stages don't depend on it): after 7 items below 65% he moves on and the tricky stage comes back as a priority review every 3rd item, until 4 of 5 right across 2 days |
| Warm-ups | 2 easier items at the start of every visit, never a kind he hasn't been shown |
| Reviews | 1 earlier stage after every 4 items, chosen by spaced repetition (1, 3, 7, 21, 60 days). Passing a higher stage in the same branch (`encompasses`) pushes the lower ones' reviews back 14 days |
| Don't count | Warm-ups and reviews give stars but don't move the level. A right answer after a hint (`prompted`) or with help (`assisted`) is recorded as supported and never moves him up |
| Demo again | After 3 misses in a row (once a sitting), plus one easy win |
| Rapid tapping | Items flagged `impulsive` by the tap guard (§6) never move the level |
| Sitting | The Sensory Profile's length (5, 8 or 10 items; default 10), then `Stars.done()` and the end card |
| Expert | After the last stage: one Expert card, then it carries on with reviews |

### Writing a game's ladder

1. **Stage 1 is the very simplest thing**, which a child who has never met the topic can do from the first screen (How many balls? 1 + 1. "Leo is jumping.").
2. **One new idea per stage**, in school order, stretched out: things to see and move first, then pictures, then numbers and symbols only.
3. **Inside a stage, 3–4 steps**, each changing one thing: bigger numbers, more parts, or less help (coloured → plain, pictures → none, a reminder → none). Give each step a plain `note` for the 👪 panel.
4. **The same idea with bigger numbers** is its own stage marked `same`: the "⬆️ Next stage!" card, no new demo.
5. **A new idea he may not know yet** is marked `noJump`: placement never peeks into it.
6. **The harder, more abstract kinds** come at the end, marked `fluent`.
7. **Stairs or side skill:** leave stages as stairs unless later stages truly don't depend on it; then mark it `sidetrackable`.
8. **Every stage has an id that never changes.** A stage added later slots in without moving anyone. The same ids are registered in `kit/curriculum.js` (§9). A rebuilt game doesn't need to carry old saves over: losing old progress is fine for now (Kas, 20 Dec 2026).
9. **Simulate pretend children before publishing** (always right; 9, 8 and 7 in 10; knows the first few stages; a beginner; one tapping at random): the random tapper stays at the start, a beginner stays at the start, a capable child is placed within about 40–50 items (10–15 minutes), and the harder kinds wait for different days. Keep the scripts outside the repo.

## 5. Showing how (demos)

- 🔒 Every new kind of puzzle gets a big, centred "✨ New kind of puzzle!" card, never tucked at the side.
- 🔒 Then a demo that plays by itself and is obviously a demo: the blue Watch-me banner, a pretend finger (or Ollie) doing a small, easy example, and the voice saying each step. Nothing to press to start it; taps are ignored while it plays.
- Then the green "your turn" banner and the big **Your turn →** button.
- **The new Watch me** (Kas agreed 22 Dec 2026; Addition first, the other apps keep the banner above until they are moved): **whoever has the paper hand has the turn.** Built once in `kit/turn.js`, switched on with `Coach.create({ turn: { curtain, top } })` in the app's own colours.
  - The curtains close, then open on a dimmed stage. Ollie does one small example with the hand; beads show how much is left.
  - Ollie talks only about himself ("I count them"). While he has the hand, never an instruction or a question to the child.
  - A tap while it's his turn gets a kind answer ("Watch me, then it's your turn."), and he carries on.
  - Then the curtains close and the hand goes to a green pad, **Your turn**. Nothing starts until the child presses it.
  - The child's first go is the same example: no star, and it doesn't move the level.
  - 🔒 **"Show me again" is Ollie, in the top left corner just under the bar, the same place and size in every app** (Kas, 24 Dec 2026). He stays there while the child plays. Tapping him plays the last thing he showed, the child copies it, then the same puzzle (or one just like it) comes back, counted as helped.
    - Every app that has a demo has him. Make him with `againButton(playScreen, showMeAgain)` from `kit/turn.js`; it puts him in his place. Never draw another one, move him, resize him, or add a "Show me again" button somewhere else.
    - The corner is his. An app keeps its question, picture and answers clear of it with `var(--again)`, the room he takes (`kit/turn.css`).
- A harder version of a kind already learned (a stage marked `same`) gets only the "⬆️ Next stage!" card.
- The demo plays again after 3 misses in a row, and grown-ups can replay it from the 👪 panel.

## 6. Mistakes, help and the tap guard

- Never punish: no buzzer, no "Wrong!", no red crosses, no lost stars or levels for one slip. Every attempt gets a friendly response.
- The wrong choice greys out or wobbles back, so the same mistake can't be repeated.
- Help comes in steps, and the answer is never the first help:
  1. Nothing tapped for about 9–15 seconds: gently pulse where to look and say the question again (the item is then recorded as `prompted`).
  2. After a miss: a short tip saying where to look.
  3. After 2–3 misses: the right part of the picture, or the right card, glows.
  4. After 3–5 misses on the same thing: it's shown or done for the child, and play carries on.
- Design out guessing: shuffle answer positions; make wrong answers about as long as the right one (the longest answer mustn't be a clue); make "tap everything" fail (in Addition stage 2, one ball too many and they all bounce back out).
- **Next** appears only once it's solved, and play moves on by itself: after about 5 seconds in apps with the strip along the bottom (`PAPER-LOOK.md` section 7), about 2 seconds in the others until they are redesigned.
- **The tap guard** (`kit/guard.js`) on every choice game: taps in the first half-second of a new item and for 0.7 s after a miss are ignored; 3 taps on different choices within 1.4 s, or 3 answers in a row under 0.6 s, pause play calmly ("Slow down — let's look together") and mark the item `impulsive`: no stars, no effect on the level or the grown-ups' figures. 3 misses in a row on the same position (always the left button) signal the game to add a clearer visual cue.

## 7. Stars

🔒 Stars measure effort, not taps (Kas, 20 Dec 2026: one star per right answer gave his son thousands of stars a week).

- Only `kit/stars.js` gives stars. Games make exactly one `Stars.win` (right first time) or `Stars.miss` (wrong first time) per item, and call `Stars.done()` at the end of a sitting or story. No stars, points, coins, streaks or win sounds of the game's own.
- **Effort points:** each right-first-time answer earns points by how hard it is; every 100 points is one ⭐, and the rest waits in the gold charge bar (carried across games and days). Points come from the stage's school band in `kit/curriculum.js`:

| Band | Points per right answer | About |
|---|---|---|
| Below Reception (`pre-ks`), Reception (`eyfs`) | 35–40 | 3 right answers = 1 ⭐ |
| Year 1–2 | 60–75 | 3 right answers = 2 ⭐ |
| Year 3–4 | 100–115 | 1 ⭐ each |
| Year 5–6 | 135–150 | 1½ ⭐ each |
| Year 7–9 (KS3) | 155–175 | 1½ ⭐ each |

- A right answer after a hint earns ×0.75; with full help, or flagged `impulsive` by the tap guard, nothing. Warm-ups, reviews and placement peeks earn the same as any other item.
- **Finishing a sitting** adds a bonus (50–150 points by how hard the work was), the same for a 5-, 8- or 10-item sitting, so a shorter Sensory Profile sitting never earns less. **Finishing a story** adds 100 (150 for 6 or more questions), once a day per story.
- A question from a fixed list carries an id, so it pays once a day.
- More than 30 wins in a minute is a bug, not a child: not counted.
- Skill names: 3–12 per game, one per kind of question, plain words a parent understands. Where two games practise the same skill, use the same name. Names in use are in §14.

## 8. Content

- 🔒 Teach something real. Facts must be true and checked; leave out anything unclear. Keep it at a level a primary-school child understands.
- 🔒 No fun facts after each right answer: they pull the child away from what they are doing (Kas, 22 Nov 2026). After a right answer: the star, the picture reacts, then on to the next. Where finding something out *is* the task, the answer stays: it is the reward.
- 🔒 After a puzzle, only a few words ("Well done!", "That's it."), never an explanation such as "The bit that repeats is…". A short reason shows only when the answer is given after misses (Kas, 15 Dec 2026, Patterns).
- 🔒 Story questions: about 80% right first time, and only things that are definitely in the story. Full rules: `story-time/AI-INSTRUCTIONS.md`.
- 🔒 A class book's page only asks about that book, never another one (School Work, Kas, Nov 2026).
- Choice where it costs nothing: let the child pick the world, the box, the picture.
- Never the same puzzle twice in a row; mix the kinds; easy kinds come back between harder ones.
- Make the answer the reward where possible: the box opens, the scene reacts, the reason fixes the problem.
- Where it fits, end a sitting with something to do in real life.

## 9. Kinds of activity and the curriculum map

Every live page is registered in `kit/curriculum.js` (rules for that in `CURRICULUM-BLUEPRINT.md`). It is one of these kinds:

| Kind | What it is | Moving on | Examples |
|---|---|---|---|
| `ladder` | Stages in school order | `Ladder.create` (§4); stage ids registered 1-to-1 | Addition, Sentence Studio, Time Studio, Tallies and Bar Charts, Patterns |
| `deck` | A topic to explore and remember | `Ladder.createDeck`: spaced repetition, no stages | Solar System, Habitats, World Explorer |
| `comprehension` | Stories with questions | Child picks the story; never locked behind stages | Story Time, Reading Detective, School Work |
| `program` | One app for a big knowledge world: topic chapters, each its own ladder, on one school-year route | One "Carry on" route across the chapters (below) | My Body, Living Earth |
| `reading` | Picture books to read | No questions or scores (`books/LIBRARY-RULES.md`) | Library |

- **Stories:** every story carries a school band, and every question one of five skill tags: `literal`, `sequence`, `feelings`, `why`, `evidence`. A child is only reported secure at a band from stories he has actually read at that band (6 or more independent answers at 80%).
- 🔒 **Programs** (Kas, 21 Dec 2026). A big knowledge world is ONE app that grows with the child from Reception to Year 9, never an app per key stage (a library of pages nobody is guided through is what we are avoiding). Its topics are chapters: each is its own ladder, with its own saved progress, Parent Report line and retiring. The child follows one route in school-year order across the chapters, like a spiral (a topic comes back deeper in a later year):
  - "Carry on" takes, from the chapters he has reached, the next stage with the lowest school year; it skips stages he has finished and side skills he has been moved on from (`sidetrackable`), and stays in the same chapter for up to three stages, then another chapter with work in that year has a turn. A stage he is stuck on steps aside, so the other chapters stay open, and it comes back every other day.
  - A grown-up can set "Start around" once (Reception, Year 3, Year 5); the route never goes below it. Kas (22 Dec 2026): a new topic is always shown first; only its easier questions are skipped, by getting harder ones right, and one wrong answer never moves him down. The hub's ladder decides when he moves on; the app only decides what he sees.
  - The front page is one big "Carry on" and nothing else to choose (🔒 Kas, 22 Dec 2026: no topic list for the child). A grown-up can choose one topic to work on in the press-and-hold panel. Chapters don't unlock each other with `prereqs`: the route does it.
  - It is built in waves by school year (Reception–Year 2, Years 3–4, Years 5–6, Years 7–9); each wave is planned, agreed, painted, built and tried by a child before it goes live.
  - Skill apps (maths, English) stay separate ladders: children's skills are spiky, and Now & Next schedules a single skill.
  - The route is shared code, `kit/route.js`, so every program works the same way (🔒 Kas, 23 Dec 2026: one way, not two). My Body and Living Earth use it; every later big app does too (`kind: 'program'` in `kit/curriculum.js`).
- **Unlocking:** a chapter with `prereqs` stays hidden from the child until he reaches them (Place Value & Bar Models: Addition stage 6).
- **Retiring:** the hub never hides a game by itself. When a game is known ("knows it", §11: ladder, every stage done and the top stage right again on a later day, with nothing stuck; deck, every card mastered) or a later game takes over (More or Less once Addition reaches stage 8), the Parent Report suggests **Ready to retire**. Only a grown-up retires it; a retired or locked game is completely hidden from the child, its history kept and restorable.

## 10. Grown-ups

**The 👪 panel in each game**, in this order:

1. Where the child is, in plain words ("Stage 4 of 12: Take just enough — step 2 of 3: sums up to 8").
2. Right first time in the last 10, and by skill.
3. The moving-on rule with progress ("7 of the last 10 – needs 8") and when the next harder kind will open. Ladder games get 1–3 from `ladder.panel()`.
4. Move to any stage; easier / harder step.
5. Show how to play (replays the demo).
6. Sounds on/off and voice on/off.
7. Start again from stage 1: tap twice; stars are kept.

**Hub-wide, on the grown-ups page** (`parent-report.html`, behind the press-and-hold 👪 button; My Stars › For grown-ups only links to it). One sidebar of sections, one section on screen at a time, and each thing has exactly one home (Kas, 21 Dec 2026: "we don't need that on every page"). Colour means the same everywhere: green secure, amber needs a grown-up, blue information.

- **This week:** a one-line summary, days played, right first time, stages secure, a **Needs you** list (ready to retire, backup due, testing on), newly learned, tricky right now, teach next (one tap adds it to Now & Next).
- **Now & Next** (Today's Plan) controls only the plan, and must stay this simple: tap 1–6 games in order, "Choose for me", and three options: about how long (15, 20, 30 or 45 minutes, which the hub turns into sittings, rounds or stories; the child never sees minutes or timers), **only these games until they're done** (Focus Lock: calm "Next up" cards, then free choice after "All done for today!") and **same plan every week** on chosen days. It ticks off by itself as each sitting finishes. With no plan, nothing shows and the child has free choice.
- **Ideas for home:** kitchen-table tips matched to what he is learning.
- **Progress:** every started game by subject (tap one for its full report: stages, week by week, what comes after), Started vs Now, and the UK curriculum rail to Year 6.
- **School report:** the only page that prints: summary, strong and focus areas, Started vs Now, the full UK rail to Year 9 with codes, and the autism (AET) profile. The child's name is typed for printing only, never stored.
- **Show or hide games:** Automatic, Always show, Retired or Locked for each game (§9).
- **Comfort settings** (Sensory Profile): voice speed (0.85× or 1×), sitting length (5, 8 or 10), spacious text, reading ruler. Supports are reported as access supports, never as a lower level.
- **Backup & devices:** backups, Sync Codes to move progress between devices, 🧪 Testing on this device (3 hours where nothing is saved; the bar says "Testing"), and removing a sitting that slipped through.

## 11. Saving, privacy and later accounts

- Progress is saved in the browser on the device, in one record (`learninghub:v1`) owned by `kit/store.js`. Nothing is sent anywhere.
- 🔒 **Every page keeps the same progress record** (Kas, 20 Dec 2026). Later pages (up to Year 9) are built from it, so for every topic it must say which stages or cards he finished, which were easy (right first time, quick) and which were hard (misses, slow, stuck), how much help he needed, and when he last did each. A page gets this by saving only through the ladder or deck and one `Stars.win` / `Stars.miss` per item with `stageId` (or the card's id), `support`, `ms` and `impulsive` (`AI-INSTRUCTIONS.md` §3); `tools/check-game.mjs` warns when these are missing. No topic chains or carry-over system: when he nears the next Key Stage of a topic, its new page is built from this record.
- 🔒 **"Knows it"** means every stage (or every card) is done **and** he got it right again, without help, on a later day. Only then does the Parent Report suggest Ready to retire; a grown-up retires it or keeps it active (§9).
- Games save only through `Stars.win / miss / done / save / load` (or the ladder). No `localStorage`, cookies or storage of their own.
- Every stage and every fixed question has an id that never changes. Keep page addresses where possible (saved progress is keyed by them). For now old progress doesn't need keeping (Kas, 20 Dec 2026: only his son uses the hub); once other families use it, it must be kept.
- No personal details in games: no names typed in and kept, no photos, no location. Any child-typed notes stay in the 👪 panel.
- Nothing from another site that tracks (§2.10).
- Built so parent accounts and selling access can come later without touching the games: only `kit/store.js`, `kit/stars.js`, `kit/kit.js` and the grown-ups pages change (`ROADMAP.md`).

## 12. Before publishing

- [ ] `node tools/check-all.mjs` passes (it runs every check: pages, games, stories, curriculum, library, rule files, unit tests).
- [ ] A complete beginner can start and gets the first items right.
- [ ] On the ladder with the ladder written as in §4 and simulated; stage ids registered in `kit/curriculum.js`.
- [ ] Every new kind has its card and a demo that plays by itself; the harder kinds come near the end.
- [ ] Wrong answers: no buzzer, greyed out, help steps up, the answer is never the first help; tap guard on.
- [ ] The frame (§2): same words, 👪 panel, end card, `Stars.done()`.
- [ ] Calm by default, with no calm mode (§3): one thing moving, one instruction, no scores on the child's screen.
- [ ] Screen sizes, clicking only what can be seen: 1366×650, 1024×768, 1920×1080, 768×1024. Phone sizes (390×844, 844×390) only for the hub and section pages, `parent-report.html`, `my-stars.html`, the Library and Story Time, not for games. No console errors.
- [ ] Works in practice mode, and works when stars.js can't load.
- [ ] No links off the site; facts checked.
- [ ] One line in `list.txt`; checked live after publishing (the bar shows the section and a star or charge flies).

## 13. Words for the child's screen

Plain, short and kind. Say what to do, not what went wrong. No school years, percentages, "levels failed" or "wrong". Use the exact frame words in §2.3.

## 14. Skill names in use

Reuse these where a new game practises the same thing.

| Game | Skill names |
|---|---|
| Addition | Counting · Putting together · Taking just enough · One more · Counting on · Counting on: bigger numbers · Turned round · Number bonds · Missing number · Missing number: hidden · Adding without balls |
| Taking Away | Counting · Taking away · Crossing out · One less · Counting back · Counting back: bigger numbers · Taking away from 10 · Taking away: missing number · Taking away: hidden · Taking away without balls |
| More or Less | Which has more · More: close numbers · Which has less · Less: close numbers · More or less: mixed · The same · Comparing numbers |
| Place Value & Bar Models | Tens & ones · Building numbers · Comparing to 100 · Hundreds, tens & ones · Bar model: whole · Bar model: missing part |
| Calculator Studio | **Keys & Screen:** Finding the keys · Counting · Clearing the screen · Fixing a slip · Typing longer numbers · **Basic Sums & Sense:** Adding on a calculator · Taking away on a calculator · Multiplying on a calculator · Dividing on a calculator · Fixing a sum · Estimating first · Spotting a wrong answer · Checking with the opposite sum · Choosing head or calculator · Making numbers another way · **Money & Real Life:** Decimals on a calculator · Reading money on the screen · Shopping sums · Rounding money · Left-over parts · **Power Keys (hidden until a grown-up shows it):** Numbers below zero · Testing a calculator · Brackets · Squares and square roots · Percentages |
| Time Studio | Parts of the day · Order of the day · Days of the week · How long things take · Timers and waiting · Digital time · Earlier and later · Time words · am, pm and 24-hour · Time problems · Timetables · Clock hands |
| UK Coins & Shopping | Matching coins · Recognising UK coins · Sorting coins · What coins are worth · Comparing coins · Counting coins · Paying exact amounts · Making the same amount · Making £1 · Counting to £2 · Shopping to £2 · Having enough money · Recognising UK notes · Using a bank card · Paying in pounds · Paying with the next pound · Choosing a note · Giving change · Reading £ and p · Paying for a basket · Adding prices · Keeping to a budget · Paying by card · Money in the bank · What a bank card does · When a card is declined · Using a PIN · Paying with a phone · Buying online · Checking a bank list · Where money comes from · Saving up · Needs and wants · Bills · Spotting money tricks · Better value · Money off · Going shopping |
| Tallies and Bar Charts | Making tallies · Reading bar charts · Drawing bar charts · Adding from charts · Comparing bars |
| Patterns | Copying patterns · What comes next · Carrying on patterns · Bits of three · Size patterns · Tile patterns · Longer patterns · Counting patterns · Growing patterns · Turns and flips · Mirror pictures · Finding what is missing · Spotting the wrong one · Finding the bit that repeats · Far along a pattern · Number machines |
| Describing Studio | Colours · Size and pattern · How things look · Choosing describing words · Opposites · Adjectives in sentences · Spotting adjectives · Stronger adjectives · Comparing things · Expanded noun phrases · Independent describing |
| Sentence Studio | Who and doing · Whole sentences · Adding what · Who does it · Adding where · In, on, under · Joining words · Little words · More than one · Word by word · Asking questions · Saying why · Fixing sentences · Telling a story |
| School Work (the Crayons books) | Finding facts · Problems and fixes · Feelings · Pictures and feelings · Who said it · Putting it together |
| Reading (story skill tags) | Finding facts · Story order · Feelings · Why & how · Proof sentence |
| Solar System | Planets in order · Rocky & gas planets · Space facts |
| Living Things & Habitats | British habitats · World habitats · Adaptations · Food chains |
| World Explorer | Continents · Countries & capitals · Flags · Landmarks |
