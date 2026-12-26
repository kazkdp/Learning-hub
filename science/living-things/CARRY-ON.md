# Living Things: carry on from here

For the next Claude thread. Written 25 Dec 2026.

## Where it stands

- Kas wants the app rebuilt from Reception up, then Years 1 to 4 again until it is back where it was. The reason: the old lessons were crowded, looked less like paper than Living Earth, and gave him things to do that taught nothing.
- The old lessons (Reception to Year 4) are live and stay live until each one is replaced. No new old-style lessons. No Years 5 and 6 yet.
- `PLAN.md`: how we plan, and the Reception plan. Kas agreed it on 25 Dec.
- `SCRIPT-RECEPTION.md`: the script for all six lessons.
- `example/`: the sunflower minute Kas loves. It shows how everything must move.
- All six Reception lessons are built and checked, and run from `scene/`. Ollie is recorded for lessons 1 to 3; the device's voice says 4 to 6. Year 1 on are still the old lessons.

## What happens next

1. Kas plays lessons 2 to 6.
2. No separate front page is needed: the app opens on the next lesson, with that lesson's own picture. The old garden with the bean only shows from Year 1 on, and goes when Year 1 is rebuilt.
3. The six old Reception lessons, their pictures and `example/` can be deleted (nothing live uses `example/`).
4. Kas agreed the Year 1 plan on 26 Dec (`PLAN-YEAR-1.md`). Claude writes the scripts three lessons at a time in `SCRIPT-YEAR-1.md`. Kas says yes to each batch, and then ChatGPT builds it. We don't wait for his son to play Reception (Kas, 26 Dec).

From lesson 4 on (Kas, 25 Dec): ChatGPT tests, fixes and puts in the names; Claude only reads its list, looks at one sheet, runs `check-all` and publishes. Ollie's lines are not recorded for now: the device's voice says them. When there is usage, another model adds them to `tools/voice-lines/living-things.json` and records them (`VOICE.md`).

## Known faults in the old lessons that are live

- Lesson 5 (`bird-close`) freezes at the berry: `lessons/birds.js` passes `Actors.robin.bend` straight as `land` and `demoDrop`, but `bend` now takes a second argument that isn't the place. Kas hasn't said yet whether to fix it before the new lesson 5 replaces it.
- Lesson 13 says a stickleback has scales. It has bony plates.
- Lesson 15: "It lives in water and on land" is also true of the duck beside it.
