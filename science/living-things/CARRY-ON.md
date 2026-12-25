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
| 25-29 | Year 2: food chains, hot and cold places, rainforest and ocean, what animals need, babies grow up | scripted (`SCRIPT-YEAR-2-PART-2.md`) and registered on `claude/project-thread-dl3zg5` ONLY (never to main before the lessons exist); ChatGPT builds on `living-things-year-2-end` with prompts H1 (25-27) and H2 (28, 29) |
| Years 3-6 | | only the grand plan (six big ideas) in the plan doc |

Prompts are in the project files: `/mnt/project-files/next-app/living-things/new-plan/` (H1, H2, and the old ones).

## Register a stage before ChatGPT builds it
ChatGPT may not touch `kit/`. Claude adds the stage to its `ch-*.js` and to `kit/curriculum.js` on a branch, and that branch only goes to main once the lessons exist.

## How Claude checked (cheap, all by script)
Play every question with a script through `LivingThingsGame.board.question(q)` (try a wrong answer, then the right one, wait about 2 s between drops), run Ollie's turn with `?ch=<chapter>&move=<n>` until `.turn.is-offer`, and look at one small sheet per batch. To open stages past the first three, set `Kit.setting('program:science/living-things.html', {topic:'<chapter>', topicYear:<year>})`.

## Small things noticed, not fixed
- After a drop, the board ignores taps for about 2 s while the piece lands.
- Dropping a word on the wrong empty tag sometimes gives no tip.
