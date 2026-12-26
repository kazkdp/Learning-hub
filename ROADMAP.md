# Learning Hub – roadmap

Where the hub is going, what is decided, and what is known to need fixing. Rules are in `RULES.md`; this file is for direction and status only.

Last updated: 26 Dec 2026.

## Where it's going

1. **Now:** Kas's son, at home, on a Chromebook.
2. **Next:** his class and other SEND children, by link.
3. **Later:** parent accounts (progress saved online, friends using it), then 🔒 a paid product (Kas, 20 Dec 2026).

Before other families use it: a privacy notice and the UK Children's Code. Before selling: leave GitHub Pages (its terms don't allow commercial sites), own domain, payments, fonts and anything else loaded from other sites hosted by the hub itself, and replace or license content Kas doesn't own (the Crayons books' pictures and letters). Accounts need only `kit/store.js`, `kit/stars.js`, `kit/kit.js` and the grown-ups pages to change (`RULES.md` §11).

## Decided (Kas)

- The backbone (Dec 2026): one saved record (`kit/store.js`), effort-point stars (`kit/stars.js`), one ladder (`kit/ladder.js`), the curriculum map from below Reception to Year 9 (`kit/curriculum.js`), the Parent Report, Today's Plan with Focus Lock, the Sensory Profile, the shared UI kit.
- Effort-point stars, because one star per right answer gave thousands of stars a week (20 Dec 2026).
- The hub ends at Year 9, the end of Key Stage 3, with no Entry Level or GCSE (21 Dec 2026, `RULES.md` §1). KS3 chapters get a calmer look for older learners.
- The hub never hides a game by itself; grown-ups retire games from the Parent Report.
- Voices are recorded in advance (one warm en-GB voice), never generated while a child plays.
- Claude leads the hub (shared files, rules, checks, publishing) as one ongoing thread, with Kas (20 Dec 2026). Usually Claude builds a game's first version and registers it, then Google AI Studio fills it out inside that game's files (`AGENTS.md`).
- Keep it simple: no build step or publishing gate for now. A GitHub check that stops a broken change going live is one setting away, for the day other families use the hub.
- Old progress doesn't need keeping while only his son uses the hub; rebuilt games needn't convert old saves.
- Special-interest themes (his interests as worlds and topics): later, not now (20 Dec 2026).
- 🔒 Games are no longer designed for or tested on phones (390×844, 844×390): My Body, Living Earth, Living Things and all the Maths and English games target the Chromebook or laptop (1366×650) and tablets, sideways and upright. The hub and section pages, `parent-report.html`, `my-stars.html`, the Library (`library/`) and Story Time (`story-time/`) keep normal phone support. Phone styles already in the games stay as they are, and there is no phone warning screen for now (Kas, 25 and 26 Dec 2026, `RULES.md` §3).
- Solar System, Living Things & Habitats and World Explorer are Kas's unfinished tests, worked on separately: leave them alone until then (20 Dec 2026).

## Next to build

Wait for Kas's feedback from real play first, then in small steps:

1. Fixes from real playtesting.
2. Maths: Multiplication & Division (equal groups → arrays → times tables → division); Fractions, Decimals & Percentages; Pre-algebra (balance scales → missing numbers → equations). Sequences & Rules for older learners, from the hardest Patterns puzzles kept in `maths/patterns/worlds.js` (rules for any step, shape grids, “this changes to that”).
3. English: Clauses & Punctuation; Reading Inference & Evidence (after Reading Detective).
4. Science and Geography decks: Forces, Materials & States of Matter; UK & World Physical Geography.
5. The first Library books.
6. Pre-recorded voice for the remaining high-use prompts in Writing and Reading.

## Known gaps to fix

Found 20 Dec 2026. Each is a small job; tick it off here when done.

**Games that don't yet follow `RULES.md`:**
- Living Earth: all 63 stages (Reception to Year 6) are built, in nine topics on one route like My Body. Still to do: play it on a real tablet and Chromebook, record Ollie's voice, and later Years 7 to 9. How to carry on: `science/living-earth/CARRY-ON.md`.
- My Body: all 74 lessons, Reception to Year 6, were rebuilt and went live on 26 Dec 2026, with softer movement the same evening. Kas plays it and reports back before anything new is built. Years 7 to 9 are planned, not built: `science/human-body/plan/PLAN.md`.
- Describing Studio's demo banner uses its own words (§2).
- Games still use `kit/kit.css`, not the shared UI kit (§3).
- My Body, Living Earth, Calculator Studio, UK Coins, Sentence Studio and Time Studio have the paper look (§3). The others move over when they are next worked on; My Body still has its own copy of the styles (`science/human-body/paper.css`).
- `kit/stars.js` gives warm-ups and reviews 0.85 of the points when a game passes `mode` (Addition, Taking Away, Time Studio, Describing Studio and others still do), but §7 says they earn the same.

**Bugs:**
- The Library tile shows on the home page with no books yet (Kas: leave it for now).

**Tidying:**
- Each ladder game's stages are written twice (in the game and in `kit/curriculum.js`); the check keeps them in step, but one copy would be simpler.
- Fonts load from Google; host them in `kit/` before other families use the hub (Kas: not yet).
- Old merged branches on GitHub can be deleted (Kas): `hub-ladder-cleanup`, `review-fixes`, `sentence-studio`, `sentence-studio-calm`, `sentence-studio-friends`, `sentence-studio-ladder`, `sentence-studio-level`, `taking-away`.
