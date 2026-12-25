# Living Things: carry on from here

For the next Claude thread. Written 25 Dec 2026. Read this, then `AGENTS.md`, then `HOW-TO-BUILD-A-LESSON.md`.

## How we work (Kas's rules)
- Claude owns the design: lesson plan, scripts, how it teaches. ChatGPT paints, builds and tests from a paste-in prompt. Claude checks once at the end, then publishes when Kas says so.
- One small job per new ChatGPT chat (three or four lessons). Read only the sections needed, paint only what is listed, never re-save existing pictures, cheap checks only (section 8 of the guide). No fixed picture size limit, just keep it sensible.
- Studio quality: Ollie shows each new thing behind the curtain, the child names every new thing himself, what he does is the true cause, things to use wait in the tray, finish one story before the next.

## Where it stands
| Lessons | What | State |
|---|---|---|
| 1-6 | Reception (First look) | LIVE |
| 7-12b | Year 1 Plants | LIVE |
| 13-18 | Year 1 Animals | LIVE (main 2ce3bf3) |
| 19-21 | Year 2 Plants | LIVE 25 Dec 2026 |
| 22-24 | Year 2 Habitats | LIVE 25 Dec 2026 |
| 25-29 | Year 2: food chains, hot and cold places, rainforest and ocean, what animals need, babies grow up | LIVE 25 Dec 2026 |
| 30-33 | Year 3 Plants: water goes up, a leaf makes food, room to grow, pollen travels | LIVE 25 Dec 2026 |
| 34-37 | Year 3: seeds travel, the right food, bones inside, muscles pull | The same |
| Years 4-6 | | Only the grand plan (six big ideas) in the plan doc. The new national curriculum is final in summer 2027; the draft moves pollination and food chains to Year 4 |

Year 3 is on `main`. Year 4 is next, when Kas asks.

Prompts are in the project files: `/mnt/project-files/next-app/living-things/new-plan/` (J1 and J2 for Year 3, and the old ones).

## Planning the next year (Kas asked for Year 4 on 25 Dec 2026, in two prompts)
1. Read the plan doc's big ideas, the current curriculum for that year and the draft one (nationalcurriculum.uk opens; consult.education.gov.uk is blocked). Draft Year 4 biology: pollination, seed dispersal, animals can't make their own food, food chains. Lessons 25 and 33 to 35 already teach much of that, so go deeper and don't repeat it. The current Year 4 also has grouping living things, classification keys, changing environments, teeth and digestion.
2. Check what My Body (teeth, digestion) and Living Earth already teach, and leave that there.
3. Copy the shape of `SCRIPT-YEAR-3.md`: at a glance, new board parts, true facts, faults that must not come back, lessons, pictures. 15 questions a lesson.
4. Look at every old picture you name with `check-pictures.mjs <names>`; names mislead.
5. Register the stages on a branch, run all checks, then write two prompts like J1 and J2 in the project files (`next-app/living-things/new-plan/`).
6. Start from `main` (it has everything except the last edits of this note).

## Register a stage before ChatGPT builds it
ChatGPT may not touch `kit/`. Claude adds the stage to its `ch-*.js` and to `kit/curriculum.js` on a branch, and that branch only goes to main once the lessons exist.

## How Claude checks (cheap, all by script)
`node science/living-things/check-play.mjs <id> <id>` plays Ollie's turn and all questions with a real mouse, compares every clue with the script, and makes two small sheets for each lesson. `check-pictures.mjs` finds white patches. `check-board.mjs` checks the script rules. Then look at the sheets once (section 8 of the guide has the questions to ask), and at the front page with everything done.

## Faults to look for in ChatGPT's work (found in lessons 19 to 29)
- White patches left inside a cut-out (between legs, in a bag's strap). Look at each new picture on a coloured background.
- An old picture with a misleading file name (`@ball` is a dandelion clock; the toy is `@toyBall`).
- A handle's `swing` only turns its first layer; any other layer needs `paint`.
- A lesson's `drop` also fires in its order questions, so give those their own `land`.
- Keepsakes must be drawn in the original world, not the one that swaps in small garden pictures.

- A sign with a small round picture (fur looked like a coconut). Signs need a picture nobody can mistake.
- `babies-grow`'s `cover` clears earlier visitors one step after `Keepsakes.draw`: anything drawn after it must wait for that.
- Backgrounds pasted in as a block (a wall, a pond) that don't stand on the ground.

## Small things noticed, not fixed
- After a drop, the board ignores taps for about 2 s while the piece lands.
- Dropping a word on the wrong empty tag sometimes gives no tip.
