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
| 38-41 | Year 4: with or without a backbone, count the legs, yes or no (keys), plants with no flowers | Built by ChatGPT, checked and fixed 25 Dec 2026 on `claude/project-thread-wn0ai1`; waiting for Kas to say publish |
| 42-45 | Year 4: hunters and hunted, when one goes away, when a place changes, people can help | The same; prompt K2 |
| Years 5-6 | | Only the grand plan (six big ideas) in the plan doc. The new national curriculum is final in summer 2027; the draft moves pollination and food chains to Year 4 |

Year 3 is on `main`. Year 4 is finished on `claude/project-thread-wn0ai1` and is not live yet. ChatGPT built it on `living-things-year-4`; the fixes are only on Claude's branch.

Prompts are in the project files: `/mnt/project-files/next-app/living-things/new-plan/` (K1 and K2 for Year 4, J1 and J2 for Year 3, and the old ones).

## Planning the next year
1. Read the plan doc's big ideas, the current curriculum for that year and the draft one (nationalcurriculum.uk/subjects/biology/by-keystage/year4 opens, and so on). The draft Year 4 has keys, food chains with producer, predator and prey, and changes in a habitat: all three are in lessons 38 to 45.
2. Check what My Body and Living Earth already teach, and leave that there.
3. Copy the shape of `SCRIPT-YEAR-4.md`. 15 questions a lesson. Run `check-script.mjs` on it while you write.
4. Look at every old picture you name with `check-pictures.mjs <names>`; names mislead.
5. Register the stages on a branch. If one lesson needs another chapter's lesson first, give it `after`, and play the route through in Node to see the order.
6. Write two prompts like K1 and K2. Start from `main`.

## Register a stage before ChatGPT builds it
ChatGPT may not touch `kit/`. Claude adds the stage to its `ch-*.js` and to `kit/curriculum.js` on a branch, and that branch only goes to main once the lessons exist.

## How Claude checks (cheap, all by script)
`node science/living-things/check-play.mjs <id> <id>` plays Ollie's turn and all questions with a real mouse, compares every clue with the script, and makes two small sheets for each lesson. `check-pictures.mjs` finds white patches. `check-board.mjs` checks the lesson rules. `check-script.mjs` compares the words with the script. `check-garden.mjs` plays the front page and the end scenes with everything done. Then look at the sheets once (section 8 of the guide has the questions to ask), and at the front page with everything done.

## Faults to look for in ChatGPT's work (found in lessons 19 to 29)
- White patches left inside a cut-out (between legs, in a bag's strap). Look at each new picture on a coloured background.
- An old picture with a misleading file name (`@ball` is a dandelion clock; the toy is `@toyBall`).
- A handle's `swing` only turns its first layer; any other layer needs `paint`.
- A lesson's `drop` also fires in its order questions, so give those their own `land`.
- Keepsakes must be drawn in the original world, not the one that swaps in small garden pictures.

- A sign with a small round picture (fur looked like a coconut). Signs need a picture nobody can mistake.
- `babies-grow`'s `cover` clears earlier visitors one step after `Keepsakes.draw`: anything drawn after it must wait for that.
- Backgrounds pasted in as a block (a wall, a pond) that don't stand on the ground.
- **Year 4 (lessons 38 to 45):** something that opens turned inwards and crossed over (the ladybird's wing cases); bones drawn over the front of a child, across his mouth; a word tag or its pin on top of the thing or the print it names, worst on a phone where tags are bigger; tags still pointing after their things had gone; prey too small to see. Look at the sheets for exactly these.
- **Look at who is in the Ollie sheet.** Lessons with `after:` stay locked on an empty record. `check-play` used to press Start and film the wrong lesson without saying so; it now shows the lesson directly.

## Small things noticed, not fixed
- After a drop, the board ignores taps for about 2 s while the piece lands.
- Dropping a word on the wrong empty tag sometimes gives no tip.
