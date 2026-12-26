# AGENTS.md – start here if you are an AI working in this repo

The Learning Hub is one website made of many separate games, built for autistic and SEND learners.
It is live at https://kazkdp.github.io/Learning-hub/, and **whatever is on `main` is what children use**.
Several AI agents work here at the same time, usually on different games. These rules stop us undoing each other's work.

## The main rules (every AI)

1. **The core is Claude's and Kas's.** Don't change these without Kas saying so in the chat: `kit/`, `tools/`, `index.html`, the section `index.html` pages, `my-stars.html`, `parent-report.html`, `list.txt`, and the rule files (`AGENTS.md`, `RULES.md`, `PAPER-LOOK.md`, `AI-INSTRUCTIONS.md`, `CURRICULUM-BLUEPRINT.md`, `ROADMAP.md`, `README.md`).
2. **Work only in your game's own files** (table below). Read anything in the core (codes, cast, voice), but never change it to suit one game.
3. **Need something in the core?** Say what and why in your reply; Claude adds it.
4. **New game?** Build it in its own folder following `AI-INSTRUCTIONS.md`. Claude registers it (contents, curriculum map, versions) and publishes it.
5. **Follow `RULES.md`.** 🔒 rules are Kas's own.
6. **There is no calm mode (Kas, 26 Dec 2026).** Everything is calm by default. Don't build, script or test one, under any name, even if an older script, handover or chat mentions it (`RULES.md` §3).

**How a game usually comes together (Kas, 20 Dec 2026):** Claude builds the first version from Kas's idea and registers it; Google AI Studio then fills it out and improves it, inside that game's files.

**Library books (Kas, 22 Dec 2026):** **Antigravity is the main maker of the Library's picture books from now on (Kas, 26 Dec 2026)**; ChatGPT/Codex makes one when Kas asks. Before every book, get the latest `main` and read `books/HOW-TO-MAKE-A-BOOK.md`, `books/ART-REQUEST.md` and `books/LIBRARY-RULES.md` again, because they change. **Pictures in Antigravity: always Nano Banana first; when its usage runs out, carry on with OpenAI's `gpt-image-2.6-sunburst` and Kas's API key** (how: `books/ART-REQUEST.md`). It only writes `books/<slug>/`, the shared word bank in `books/_words/` and `books/catalog.json`, and never touches the Library pages (`library/`), `list.txt`, `kit/`, `tools/` or anything else. **A finished book goes straight live** with `python3 tools/bake-book.py publish <slug>`, without waiting for Claude or for Kas to say publish: Kas reads it on the site and says if something needs fixing. The books still to make are in `books/WAITING-LIST.md`: take one with `start` before making it. Only a book under "Story ready", with its whole story written and agreed by Kas, can be taken (Kas, 24 Dec 2026). That tool is the only way it may change `main`.

**Story Time (separate from Library books):** Kas selects finished Library books. ChatGPT/Codex and Antigravity use `tools/bake-story.py` and `story-time/AI-INSTRUCTIONS.md`. The only shared reservation list for these productions is `story-time/WAITING-LIST.md`. Use add on request and start with your own maker name on production day. Only a confirmed claim grants the assignment. For an authorised story release use the tool's publish command, which also updates the Story Time catalogue and its lines in `list.txt`. Never use the Library waiting list for this.

**My Body pictures (Kas, 21 Dec 2026):** ChatGPT (Codex) paints them. Its one job sheet is `science/human-body/art-brief/REQUEST.md`, which always holds the current request. It gives Kas a zip or, only if he asks, uploads to `science/human-body/art-brief/inbox/` on the branch `chatgpt-art`, and changes nothing else in the repo. Claude cuts the pictures (`prepare.py`), fits them into the app and checks them; Kas publishes.

**Starting an AI Studio chat:** begin with "Follow AGENTS.md. Work only in `<the game's files>`." and pull from GitHub into AI Studio first.

**Redesigning an old app:** when Kas says "redesign this app", follow `PAPER-LOOK.md` section 9. Only the look and layout change, never the stages, levelling, saving or stars.

## Read before you change anything

| For | Read |
|---|---|
| How every page looks, teaches, helps, rewards and saves (🔒 = Kas's own rule: ask him before changing it) | `RULES.md` |
| How every app is designed: paper cut-outs, card, layout, colour, movement. **How to redesign an old app** | `PAPER-LOOK.md` |
| How to build a game: the page, the shared scripts, the calls, what to hand back | `AI-INSTRUCTIONS.md` |
| Where each game sits in the UK curriculum and how to register it | `CURRICULUM-BLUEPRINT.md` |
| Where the hub is going, what's decided, known gaps | `ROADMAP.md` |
| What each file and page is | `README.md` |
| What an app says out loud, recording Ollie's voice, the new "Watch me" | `VOICE.md` · lines waiting: `VOICE-TO-RECORD.md` |
| Story Time question files · Library books | `story-time/AI-INSTRUCTIONS.md` · `books/LIBRARY-RULES.md` and `books/HOW-TO-MAKE-A-BOOK.md` |

Each rule lives in one of those files only. Don't copy rules here or into a game. `node tools/check-docs.mjs` (part of `check-all`) fails if a rule file names a file that doesn't exist.

## AI Studio's GitHub sync

Pull from GitHub into AI Studio before every editing session. If the sync shows "changes in both", don't press Keep on AI Studio's side for a file you didn't change in AI Studio: that replaces the other agent's work.

## Working at the same time as other agents

1. **Get the latest first.** `git fetch origin`, and start from `origin/main`. Fetch again just before you push.
2. **One game, one agent, one branch.** Name the branch after the game (`patterns-calmer-voice`). Look at the recent remote branches before you start: if one is for the same game, ask Kas who has it.
3. **Stay in your game's files** (table below). Don't tidy, reformat or "fix" another game on the way past; tell Kas what you noticed.
4. **Small commits that start with the game's name:** `Patterns: fewer words after each puzzle`.
5. **Never force-push, and never replace the whole repo with your own copy** (an export or upload from another tool does this). If `main` has moved, merge it into your branch and keep both sides' work.
6. **If a merge clashes in a file that isn't yours, keep the other agent's version** and redo your change on top. If you can't tell which is right, ask Kas.
7. **Don't leave finished work on a branch.** Tell Kas plainly "this is NOT live yet", and ask him to say publish.

## Which files belong to which game

| Game | Its files |
|---|---|
| Addition · Taking Away · More or Less | `maths/addition.html`, `maths/addition/` · `maths/subtraction.html`, `maths/subtraction/` · `maths/more-or-less.html`, `maths/more-or-less/` |
| Place Value & Bar Models | `maths/place-value.html`, `maths/place-value-data.js`, `maths/place-value/` |
| Calculator Studio | `maths/calculator.html`, `maths/calculator/` |
| UK Coins & Shopping | `maths/uk-coins.html`, `maths/coins-data.js`, `maths/uk-coins/` |
| Time Studio | `maths/time-studio.html`, `maths/time/` |
| Patterns | `maths/patterns.html`, `maths/patterns/` |
| Tallies and Bar Charts | `maths/tally-charts.html`, `maths/tally-charts/` |
| Sentence Studio | `writing/sentence-studio.html`, `writing/sentences/` |
| Describing Studio | `writing/describing-studio.html`, `writing/adjectives/` |
| Reading Detective | `reading/reading-detective.html`, `reading/stories.js`, `reading/reading-detective/` |
| Solar System · Living Things & Habitats (Kas's unfinished tests: leave alone) | `science/planets.html`, `science/planets-data.js` · `science/habitats.html`, `science/habitats-data.js` |
| World Explorer (Kas's unfinished test: leave alone) | `geography/world-explorer.html`, `geography/world-data.js` |
| My Body (one app, a ladder per chapter) | `science/human-body.html`, `science/human-body/` |
| Living Earth (one app, a ladder per topic; Claude writes the scripts in its folder; ChatGPT paints and builds) | `science/living-earth.html`, `science/living-earth/` |
| Story Time | `story-time/` |
| School Work (the Crayons books) | `school/` |
| Library books (Antigravity; ChatGPT/Codex when Kas asks) | `books/` |
| Library reader | `library/` |

Add a row when you add a game.

## Clean folder & asset ownership rules

- **Shared code** → `kit/`
- **Shared artwork / characters used by 2+ games** → `kit/art/` (`kit/art/cast.js`, `kit/art/things.js`, `kit/art/friends.js`, section artwork; `friends.js` needs `kit/ollie.js` loaded before it)
- **Shared hub voice** → `kit/audio/`
- **Every new game** → `<section>/<slug>.html` + one private folder `<section>/<slug>/` holding all of its own data, scripts, images, and audio. Deleting a game should only ever touch that HTML file, its private folder, `list.txt`, and `kit/curriculum.js`.
- **Never cross-import another game's private folder** (enforced automatically by `tools/check-all.mjs`).
- **Keep a game's page address** where possible (saved progress is keyed by it; losing old progress is fine for now, `RULES.md` §11).

## Shared files: a change here reaches other games

- `kit/` (including `kit/art/` and `kit/audio/`), `my-stars.html`, `parent-report.html`, `index.html`, the section `index.html` pages, `tools/`.
- `list.txt`: add or change only your own game's line.

When you change a shared file:

1. Put it in its own commit and say in the message which games it touches.
2. Run `node tools/bump-versions.mjs kit/<file>` (e.g. `node tools/bump-versions.mjs kit/art/friends.js`) to bump `tools/kit-versions.json` and sync `?v=N` across all HTML pages. `kit/stars.js` has no number on purpose.
3. Open every one of those games and play a few questions, not only yours.
4. Keep what's already there working. `Stars.win / miss / done / save / load / total` are never renamed or removed, stage ids never change, and `kit/store.js`, `kit/kit.js` and `kit/stars.js` keep the record the same way.

## Before it goes live

- `node tools/check-game.mjs <your page>` and `node tools/check-all.mjs` pass (`check-all` runs every check, the unit tests included).
- You have looked at screenshots and played it in a browser, clicking only what can be seen (a scripted click can press a button a child can't see), on a Chromebook size (1366×650) and a tablet both ways (1024×768 and 768×1024), with no errors in the console. Games are not tested on phone sizes; the hub and section pages, `parent-report.html`, `my-stars.html`, the Library and Story Time still are (390×844).
- Kas has said "publish" or "go live" (Library books are the one exception, above). Then push to `main`, wait up to 10 minutes, and check the live page.

## Good to know

- The live site is plain files on GitHub Pages: no build step and no server. `server.js`, `package.json`, `bun.lock` and `metadata.json` only run the hub as a preview in other tools; no game may depend on them.
- The repo and the site are public. Never commit names, photos, school details, passwords or keys.
