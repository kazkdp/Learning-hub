# AGENTS.md – start here if you are an AI working in this repo

The Learning Hub is one website made of many separate games, built for autistic and SEND learners.
It is live at https://kazkdp.github.io/Learning-hub/, and **whatever is on `main` is what children use**.
Several AI agents work here at the same time, usually on different games. These rules stop us undoing each other's work.

## Read before you change anything

| For | Read |
|---|---|
| What each file and page is | `README.md` |
| Mission, architecture, confirmed decisions & roadmap | `HANDOVER.md` |
| Locked v2 backbone rules, archetypes & retirement policy | `BACKBONE-SPEC.md` |
| UK Curriculum & Autism (AET) Blueprint (official DfE/NCETM/AET codes) | `CURRICULUM-BLUEPRINT.md` |
| How every game must look, teach, help and reward | `DESIGN-RULES.md` (🔒 = Kas's own rule: ask him before changing it) |
| Stars, saving, the top bar, the ladder | `AI-INSTRUCTIONS.md` |
| Story Time question files | `story-time/AI-INSTRUCTIONS.md` |

Rules live in those files only. Don't copy them here.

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
| Addition · Taking Away · More or Less | `maths/addition.html` · `maths/subtraction.html` · `maths/more-or-less.html` |
| Place Value & Bar Models | `maths/place-value.html`, `maths/place-value-data.js` |
| UK Coins & Shopping | `maths/uk-coins.html`, `maths/coins-data.js` |
| Time Studio | `maths/time-studio.html`, `maths/time/` |
| Patterns | `maths/patterns.html`, `maths/patterns/` |
| Tallies and Bar Charts | `maths/tally-charts.html` |
| Sentence Studio | `writing/sentence-studio.html`, `writing/sentences/` |
| Describing Studio | `writing/describing-studio.html`, `writing/adjectives/` |
| Reading Detective | `reading/reading-detective.html`, `reading/stories.js` |
| Solar System · Living Things & Habitats | `science/planets.html`, `science/planets-data.js` · `science/habitats.html`, `science/habitats-data.js` |
| World Explorer | `geography/world-explorer.html`, `geography/world-data.js` |
| Story Time | `story-time/` |
| School Work (the Crayons books) | `school/` |

Add a row when you add a game.

## Clean folder & asset ownership rules

- **Shared code** → `kit/`
- **Shared artwork / characters used by 2+ games** → `kit/art/` (`kit/art/cast.js`, `kit/art/things.js`, `kit/art/friends.js`, section artwork; `friends.js` needs `kit/ollie.js` loaded before it)
- **Shared hub voice** → `kit/audio/`
- **Every new game** → `<section>/<slug>.html` + one private folder `<section>/<slug>/` holding all of its own data, scripts, images, and audio. Deleting a game should only ever touch that HTML file, its private folder, `list.txt`, and `kit/curriculum.js`.
- **Never cross-import another game's private folder** (enforced automatically by `tools/check-all.mjs`).
- **Existing game HTML URLs stay unchanged** so saved `localStorage` progress keys are never broken.

## Shared files: a change here reaches other games

- `kit/` (including `kit/art/` and `kit/audio/`), `my-stars.html`, `parent-report.html`, `index.html`, the section `index.html` pages, `tools/`.
- `list.txt`: add or change only your own game's line.

When you change a shared file:

1. Put it in its own commit and say in the message which games it touches.
2. Run `node tools/bump-versions.mjs kit/<file>` (e.g. `node tools/bump-versions.mjs kit/art/friends.js`) to bump `tools/kit-versions.json` and sync `?v=N` across all HTML pages. `kit/stars.js` has no number on purpose.
3. Open every one of those games and play a few questions, not only yours.
4. Keep what's already there working. `Stars.win / miss / done / save / load / total` are never renamed or removed, stage ids never change, and `kit/store.js`, `kit/kit.js` and `kit/stars.js` keep the record the same way.

## Before it goes live

- `node tools/check-game.mjs <your page>` and `node tools/check-all.mjs` pass.
- You have looked at screenshots and played it in a browser, clicking only what can be seen (a scripted click can press a button a child can't see), on a Chromebook size (1366×650) and a phone size (390×844), with no errors in the console.
- Kas has said "publish" or "go live". Then push to `main`, wait up to 10 minutes, and check the live page.

## Good to know

- The live site is plain files on GitHub Pages: no build step and no server. `server.js`, `package.json`, `bun.lock` and `metadata.json` only run the hub as a preview in other tools; no game may depend on them.
- The repo and the site are public. Never commit names, photos, school details, passwords or keys.
