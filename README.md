# Learning Hub

Learning pages and games for Kas's son first, then his class and other autistic and SEND learners.
Live at https://kazkdp.github.io/Learning-hub/ (GitHub Pages from `main`; plain files, no build step, no server).

This file is a map. Rules live in the files it points to.

## The rule files

| File | What it holds |
|---|---|
| `AGENTS.md` | Start here if you are an AI: who looks after what, branches, publishing. |
| `RULES.md` | How every page looks, teaches, helps, rewards and saves. 🔒 = Kas's own rule. |
| `AI-INSTRUCTIONS.md` | How to build a game: page skeleton, shared scripts, `Stars`, `Ladder`, `Guard`, what to hand back. |
| `CURRICULUM-BLUEPRINT.md` | The UK curriculum and autism (AET) map, and how to register a game in it. |
| `ROADMAP.md` | Where the hub is going, what's decided, known gaps. |
| `story-time/AI-INSTRUCTIONS.md` | Story Time production, ten questions, replay and release. |
| `books/LIBRARY-RULES.md` | The Library book format. |
| `books/HOW-TO-MAKE-A-BOOK.md` | How ChatGPT/Codex makes a Library book, step by step. |
| `books/STORY-PLAN.md` | What each of the 100 books is about, who lives in each world, and the rules for a good story. |

## The shared parts (`kit/`)

Each file's header explains its functions.

| File | What it does |
|---|---|
| `store.js` | The only owner of the saved record (`learninghub:v1` in the browser): read, write, testing mode, backups and sync, star bank. |
| `stars.js` | The top bar, effort-point stars and charge bar, `Stars.win / miss / done / save / load / total`, Today's Plan ticking and Focus Lock cards. Loaded with no `?v=` so a change reaches every game. |
| `ladder.js` | The one levelling engine (`Ladder.create`) and topic decks (`Ladder.createDeck`). |
| `curriculum.js` | Every game's place in the UK curriculum (bands, codes, autism branches), unlocking and retiring, and the Parent Report's summaries. |
| `guard.js` | The tap guard: settling time, rapid-tap pause, same-position habit. |
| `hub-core.js` | Sensory Profile, Today's Plan, Sync Codes, kitchen-table tips (no screen code; also runs in tests). |
| `kit.js` | Voice (`Kit.speak`), settings, section pages, the press-and-hold 👪 lock, testing mode. |
| `turn.js`, `turn.css`, `art/turn/` | The new Watch me: paper stage, Ollie and the hand that shows whose turn it is (used through `coach.js`; Addition only so far). Art is drawn by `tools/make-turn-art/`. |
| `coach.js` | Cards, demo finger, banners and 👪 panel for ladder games (Addition, Taking Away, More or Less). |
| `ollie.js`, `art/` | Ollie the owl and the cast (Leo, Maya, Milo, Rex), drawn once. Section pictures. |
| `topbar.css` | The one top bar every game uses (Home, section, name and stage line, Sound, Grown-ups, ⭐). |
| `ui.css`, `ui-kit.html` | The shared UI kit (`.lh-*` classes) and its showcase. |
| `keypad.js`, `keypad.css`, `calc.js` | A calculator to put in any app: keys, screen, the green look. Never uses the tap guard (🔒 Kas). |
| `paper.css`, `paper.js`, `paper-kit.html`, `art/paper-linen.webp` | The paper look every app starts from (`PAPER-LOOK.md`), and a page showing whole screens, every piece and all the colours. |
| `kit.css`, `nightsky.css` | The older game look, and the night-sky look of Addition, Taking Away and More or Less. |
| `audio/` | The older pre-recorded hub voice; `audio/ollie/` is Ollie's own voice, which replaces it app by app (RULES.md §2.7). |

## Pages

- `index.html` (home), the section pages (`<section>/index.html`), `my-stars.html`, `parent-report.html`, `read-along.html` (opens Google's Read Along: Kas's one exception to the no-links rule).
- Every game is one line in `list.txt`, which builds the home and section pages, and one entry in `kit/curriculum.js`. Its files are listed in `AGENTS.md`; its kind (ladder, deck, comprehension, standalone, reading) in `kit/curriculum.js`.

## Tools (`tools/`)

| Command | What it does |
|---|---|
| `node tools/check-all.mjs` | Everything before publishing: every page, game, story, link, curriculum entry, the Library, the rule files and the unit tests. |
| `node tools/check-game.mjs <page>` | One game against `AI-INSTRUCTIONS.md`. |
| `python3 tools/bake-story.py list` | Show the Story Time queue shared by both makers. |
| `node tools/check-story.mjs <file>` | One Story Time file. |
| `node tools/check-curriculum.mjs` | Games and `kit/curriculum.js` in step. |
| `node tools/check-library.mjs` | The Library books. |
| `node tools/check-docs.mjs` | Rule files only name files that exist. |
| `node --test tools/test-core.mjs` | Unit tests for the shared parts. |
| `node tools/bump-versions.mjs [kit/<file>]` | Raise a shared file's `?v=` number (kept in `tools/kit-versions.json`) and set it on every page. |
| `python3 tools/bake-book.py check <slug>` | A Library book: `check` lists what is missing and which words are new; `bake` records the Google voice and builds it; `cover` prints its front cover (`tools/make_cover.py`); `publish` puts it live. |
| `tools/bake-*.mjs` | Record voices and pictures in advance (need a Google key in the environment; never commit keys). `bake-lines.mjs` records Ollie's lines from `tools/voice-lines/` (only the new ones), and `tools/check-voice.mjs` notes any that are missing in `VOICE-TO-RECORD.md`. Guide: `VOICE.md`. |

`server.js`, `package.json`, `bun.lock` and `metadata.json` only run a preview in other tools (Google AI Studio). Nothing on the live site uses them.

## Testing on a child's device

Grown-ups › Backup & devices › 🧪 Start testing: for 3 hours nothing is saved and the bar says "Testing". A sitting that slipped through can be removed there.
