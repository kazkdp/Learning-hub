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
| 19-21 | Year 2 Plants | scripted (`SCRIPT-YEAR-2-PART-1.md`); ChatGPT building with prompt G1 on branch `living-things-year-2` |
| 22-24 | Year 2 Habitats (new chapter) | scripted; prompt G2 waits for G1 |
| 25-29 | Year 2: food chains, hot and cold places, rainforest and sea, what animals need, babies grow up | in the Year 2 table only, not scripted. Write after his son plays 19-24 |
| Years 3-6 | | only the grand plan (six big ideas) in the plan doc |

Prompts are in the project files: `/mnt/project-files/next-app/living-things/new-plan/` (G1, G2, and the old ones).

## Before publishing Year 2
The Year 2 stages are registered on `claude/project-thread-ocroor` (commit 4562137: ch-plants.js, ch-habitats.js, game.js, kit/curriculum.js). Never push that to main before the lessons exist. If G1 is published before G2, park the Habitats chapter first.

## How Claude checked (cheap, all by script)
Play every question with a script through `LivingThingsGame.board.question(q)` (try a wrong answer, then the right one, wait about 2 s between drops), run Ollie's turn with `?ch=<chapter>&move=<n>` until `.turn.is-offer`, and look at one small sheet per batch. To open stages past the first three, set `Kit.setting('program:science/living-things.html', {topic:'<chapter>', topicYear:<year>})`.

## Small things noticed, not fixed
- After a drop, the board ignores taps for about 2 s while the piece lands.
- Dropping a word on the wrong empty tag sometimes gives no tip.
