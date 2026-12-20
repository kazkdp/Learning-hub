# Learning Hub – roadmap

Where the hub is going, what is decided, and what is known to need fixing. Rules are in `RULES.md`; this file is for direction and status only.

Last updated: 20 Dec 2026.

## Where it's going

1. **Now:** Kas's son, at home, on a Chromebook.
2. **Next:** his class and other SEND children, by link.
3. **Later:** parent accounts (progress saved online, friends using it), then 🔒 a paid product (Kas, 20 Dec 2026).

Before other families use it: a privacy notice and the UK Children's Code. Before selling: leave GitHub Pages (its terms don't allow commercial sites), own domain, payments, fonts and anything else loaded from other sites hosted by the hub itself, and replace or license content Kas doesn't own (Storyline Online videos, the Crayons books' pictures and letters). Accounts need only `kit/store.js`, `kit/stars.js`, `kit/kit.js` and the grown-ups pages to change (`RULES.md` §11).

## Decided (Kas)

- The backbone (Dec 2026): one saved record (`kit/store.js`), effort-point stars (`kit/stars.js`), one ladder (`kit/ladder.js`), the curriculum map from below Reception to GCSE (`kit/curriculum.js`), the Parent Report, Today's Plan with Focus Lock, the Sensory Profile, the shared UI kit.
- Effort-point stars, because one star per right answer gave thousands of stars a week (20 Dec 2026).
- The curriculum goes up to GCSE, with a calmer look for older learners' chapters.
- The hub never hides a game by itself; grown-ups retire games from the Parent Report.
- Voices are recorded in advance (one warm en-GB voice), never generated while a child plays.
- Claude leads the hub (shared files, rules, checks, publishing) as one ongoing thread, with Kas (20 Dec 2026). Usually Claude builds a game's first version and registers it, then Google AI Studio fills it out inside that game's files (`AGENTS.md`).
- Keep it simple: no build step or publishing gate for now. A GitHub check that stops a broken change going live is one setting away, for the day other families use the hub.
- Old progress doesn't need keeping while only his son uses the hub; rebuilt games needn't convert old saves.

## Open questions for Kas

- Special-interest themes (his interests as worlds and topics): on hold, or start using them?

## Next to build

Wait for Kas's feedback from real play first, then in small steps:

1. Fixes from real playtesting.
2. Maths: Multiplication & Division (equal groups → arrays → times tables → division); Fractions, Decimals & Percentages; Pre-algebra (balance scales → missing numbers → equations).
3. English: Clauses & Punctuation; Reading Inference & Evidence (after Reading Detective).
4. Science and Geography decks: Forces, Materials & States of Matter; UK & World Physical Geography.
5. The first Library books.
6. Pre-recorded voice for the remaining high-use prompts in Writing and Reading.

## Known gaps to fix

Found 20 Dec 2026. Each is a small job; tick it off here when done.

**Games that don't yet follow `RULES.md`:**
- UK Coins and Place Value make the child press "Watch demo"; the demo must play by itself (🔒 §5).
- The top bar, sound and 👪 buttons sit differently in almost every game, and Describing Studio's demo banner uses its own words (§2).
- Games still use `kit/kit.css`, not the shared UI kit (§3).
- Patterns and Tallies are not on the ladder yet.
- Reading Detective's first round for a new child can include the hardest stories; it shows many buttons at once.
- World Explorer's continents are rough shapes (🔒 objects drawn really well).

**Bugs:**
- Phone held sideways (844×390): the Start button is off the screen and can't be reached in Describing Studio and Time Studio.
- With Focus Lock on, the home page shows "Pick something to do" with nothing under it.
- The Library tile shows on the home page with no books yet.
- `kit/coach.js` sends the stage's own `mode` with each answer, so warm-ups and reviews in Addition, Taking Away and More or Less earn full effort points instead of ×0.85.
- `kit/ui-kit.html` has no `noindex` line.

**Tidying:**
- Each ladder game's stages are written twice (in the game and in `kit/curriculum.js`); the check keeps them in step, but one copy would be simpler.
- Seven unused images in `public/assets/aistudio/` (screenshots from AI Studio, about 5 MB) are on the public site.
- Fonts load from Google; host them in `kit/` before other families use the hub.
- Old merged branches on GitHub can be deleted (Kas): `hub-ladder-cleanup`, `review-fixes`, `sentence-studio`, `sentence-studio-calm`, `sentence-studio-friends`, `sentence-studio-ladder`, `sentence-studio-level`, `taking-away`.
