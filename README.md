# Learning Hub

Learning pages and games for Kas's son first (and his class later), designed for autistic and SEND learners.
Live at https://kazkdp.github.io/Learning-hub/ (GitHub Pages from `main`).

## The master files: one place for each kind of rule

| File | What it holds |
|---|---|
| `AGENTS.md` | Start here if you are an AI working in this repo: how several agents work at once without undoing each other's work. |
| `BACKBONE-SPEC.md` | Locked v2 backbone architecture spec: 3 app archetypes, Ladder v4 (5 rules), single `kit/store.js` persistence owner, parent-controlled retirement, and `bump-versions.mjs`. |
| `HANDOVER.md` | Concise AI handover: the mission, confirmed product decisions, shared architecture, and the next-phase roadmap. |
| `CURRICULUM-BLUEPRINT.md` | UK Curriculum (DfE / NCETM) & Autism Education Trust (AET) progression blueprint. |
| `DESIGN-RULES.md` | How every game looks, starts, moves on, shows how, helps and rewards, and how to write a game's ladder. Change a rule here, never in just one game. |
| `AI-INSTRUCTIONS.md` | What to give another AI that makes a game: the technical contract (stars, saving, the top bar, the ladder). |
| `story-time/AI-INSTRUCTIONS.md` | The format for Story Time question files. |
| `list.txt` | The contents. Every section and activity is one line; the home page and section pages are built from it. |
| `kit/store.js` | Sole synchronous owner of `learninghub:v1`: atomic read/write/transact, compaction (`MAX_RESULTS = 1500`, `KEEP_ITEMS = 600`) & `stars:bank` folding, `starSummary()`, in-memory testing overlay, `removeResult()` with `analytics:v1` rebuild, and multi-device `exportData()`/`importData()`. |
| `kit/ui.css`, `kit/ui-kit.html` | Shared Warm Minimalist Bento UI Kit (`.lh-*` top bars, 6 button variants, segmented tabs, tinted cards, status chips, switches, and clean tables) plus its live interactive reference showcase (`<body data-mode="kid|parent">`, `data-calm="true"`). |
| `kit/kit.css`, `kit/kit.js`, `kit/hub-core.js` | The shared look, warm British voice packs + fallback, Sensory Profile, optional Now & Next strip, child-facing section pages (`Kit.renderSection` — showing only active chapters), Device Sync Codes, testing mode, and the press-and-hold grown-ups lock (`data-grownups`). |
| `kit/stars.js` | Universal Balanced Star Economy (loaded unversioned so updates reach every game): the bar + subtle golden charge meter across the top and `Stars.win / miss / done / save / load`, delegating persistence to `kit/store.js`. |
| `kit/curriculum.js`, `kit/guard.js`, `parent-report.html` | Pre-KS to GCSE curriculum spine, progressive chapter unlocking & parent-controlled retirement (retired/locked chapters stay completely hidden from the child, restorable in Parent Report), calm anti-rapid-tap input guard, and the Two-Tier Grown-ups Parent Report (Now & Next planner, Sensory Profile, Kitchen Table tips, Printable SENCO summary, Sync Codes). |
| `kit/coach.js` | The hub frame for a game on the ladder: Start / New kind / Next stage / end / Expert cards, the Watch-me and Your-turn banners, the pretend finger and demo timing, the 👪 panel from `ladder.panel()`, the voice and Enter/Space. |
| `kit/nightsky.css` | The night-sky look shared by Addition, Taking Away and More or Less. |
| `kit/ollie.js` | Ollie the owl, drawn once (🔒 one Ollie in every game): Sentence Studio rigs him, other games use `Ollie.still()`. |
| `kit/ladder.js` | Simplified 5-rule v4 adaptive engine (`Ladder.create` for Progressive Mastery Ladders, `Ladder.createDeck` for Standalone Knowledge Decks): micro-steps, 80% mastery gate, 1-stage-ahead quiet placement peeks, settled-placement Baseline, Stairs vs. Side-by-Side progression, and FIRe-lite same-branch reviews. |
| `tools/check-game.mjs`, `tools/check-story.mjs` | Check a game or a story file before it goes up. |
| `tools/check-curriculum.mjs`, `tools/test-core.mjs` | Curriculum integrity checks and Node `node:test` unit test suite for `store.js`, `ladder.js`, `curriculum.js`, `stars.js`, and `hub-core.js`. |
| `tools/bump-versions.mjs`, `tools/kit-versions.json` | Single source of truth for shared `?v=N` cache-buster query strings across all HTML files. |
| `tools/check-all.mjs` | Checks the whole hub before publishing: every page in `list.txt`, every story, every linked file, and `kit/store.js` / `kit.js` / `stars.js` consistency. |

## What each page uses

| Page | Look | Stars | Moving on |
|---|---|---|---|
| `maths/addition.html` – Addition, 12 stages | night sky (`kit/nightsky.css`) + `kit/coach.js` | `stars.js` | `ladder.js` |
| `maths/subtraction.html` – Taking Away, 11 stages (Addition's twin) | night sky + `kit/coach.js` | `stars.js` | `ladder.js` |
| `maths/more-or-less.html` – More or Less, 7 stages (no symbols) | night sky + `kit/coach.js` | `stars.js` | `ladder.js` |
| `maths/place-value.html` – Place Value & Bar Models (data in `maths/place-value-data.js`) | kit | `stars.js` | `ladder.js` |
| `maths/uk-coins.html` – UK Coins & Shopping (data in `maths/coins-data.js`) | kit | `stars.js` | `ladder.js` |
| `maths/time-studio.html` – Time Studio (code in `maths/time/`) | kit | `stars.js` | `ladder.js` |
| `maths/patterns.html` – Patterns (code in `maths/patterns/`) | kit | `stars.js` | its own (planned for `ladder.js`) |
| `maths/tally-charts.html` – Tallies and Bar Charts | kit | `stars.js` | its own (planned for `ladder.js`) |
| `writing/sentence-studio.html` – Sentence Studio, 9 stages (code in `writing/sentences/`) | kit | `stars.js` | `ladder.js` |
| `writing/describing-studio.html` – Describing Studio, 12 stages (code in `writing/adjectives/`; also loads the cast from `writing/sentences/`) | kit | `stars.js` | `ladder.js` |
| `questions/ask-and-find-out.html` – Ask and Find Out (code in `questions/ask/`) | kit | `stars.js` | its own (planned for `ladder.js`) |
| `reading/reading-detective.html` – Reading Detective (100 stories in `reading/stories.js`) | kit | `stars.js` | Story & Comprehension |
| `story-time/story.html` – Story Time (one question file per story in `story-time/stories/`) | kit | `stars.js` | Story & Comprehension |
| `science/planets.html` – Solar System Explorer (data in `science/planets-data.js`) | observatory | `stars.js` | `ladder.js` (`createDeck`) |
| `science/habitats.html` – Living Things & Habitats (data in `science/habitats-data.js`) | kit | `stars.js` | `ladder.js` (`createDeck`) |
| `geography/world-explorer.html` – World Explorer (data in `geography/world-data.js`) | atlas | `stars.js` | `ladder.js` (`createDeck`) |
| `school/` – School Work (the Crayons books; code in `school/crayons/`) | kit | `stars.js` | Story & Comprehension |
| `my-stars.html`, `parent-report.html`, the home and section pages | kit | – | – |

`read-along.html` opens Google's Read Along. It is the one exception to the no-links rule (Kas, 15 Dec 2026).

All live games now run on `kit/stars.js` and share the single `kit/store.js` persistence record (`learninghub:v1`), so My Stars, the Parent Report, and section tiles stay completely in sync.

## Adding things

- **A game made by another AI:** give it the whole of `AI-INSTRUCTIONS.md` with the idea, check the file with `node tools/check-game.mjs <file>`, put it in its section's folder and add the line it gives you to `list.txt`.
- **A story:** `story-time/AI-INSTRUCTIONS.md` for the question file, `node tools/check-story.mjs <file>`, then one line in `list.txt`.
- **A new section:** copy `maths/index.html` into the new folder (change `SECTION`, the title and the wording) and add an `@` line to `list.txt`.

## Versions

Shared `?v=N` cache-buster versions are tracked in `tools/kit-versions.json` (`kit/ui.css?v=1`, `kit/store.js?v=2`, `kit/hub-core.js?v=2`, `kit/kit.js?v=17`, `kit/curriculum.js?v=8`, `kit/ladder.js?v=6`, `kit/coach.js?v=5`, `kit/guard.js?v=1`, `kit/ollie.js?v=1`, `kit/kit.css?v=9`, `kit/nightsky.css?v=1`), and a game's own script files carry their own `?v=N`.
When any shared `kit/` file changes, run `node tools/bump-versions.mjs kit/<file>` (or pass multiple files) to increment `tools/kit-versions.json` and sync every HTML reference automatically.
`kit/stars.js` intentionally stays unversioned (no `?v=N`): a change reaches every game automatically.

Progress is saved locally in the browser on the device being used via `kit/store.js` (with `navigator.storage.persist()` requested silently on Chromium/Chromebooks). Nothing is sent anywhere; My Stars and the Parent Report provide Sync Codes and JSON backups to move progress across devices.
`kit/store.js` keeps the newest 1,500 sittings in full (and raw per-item evidence on the newest 600); older sittings are folded into `stars:bank` so their stars are never lost.

**Testing a game on a child's device:** My Stars › For grown-ups › 🧪 Start testing. For 3 hours all writes stay in an in-memory overlay inside `kit/store.js` without touching saved progress, and the bar says "Testing". A sitting that slipped through can be deleted there too (which also cleanly rebuilds `analytics:v1`).

**Later, accounts:** because games only call `Stars.*` (and `Ladder.*`), moving progress to parent logins means changing `kit/store.js`, `kit/stars.js`, `kit/kit.js` and My Stars, not the games. DESIGN-RULES §10 lists what keeps it that way.
