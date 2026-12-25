# Living Things: carry on from here

For the next Claude thread. Written 25 Dec 2026.

## Where it stands

- Kas wants the app rebuilt from Reception up, then Years 1 to 4 again until it is back where it was. The reason: the old lessons were crowded, looked less like paper than Living Earth, and gave him things to do that taught nothing.
- The old lessons (Reception to Year 4) are live and stay live until each one is replaced. No new old-style lessons. No Years 5 and 6 yet.
- `PLAN.md`: how we plan, and the Reception plan. Kas agreed it on 25 Dec.
- `SCRIPT-RECEPTION.md`: the script for all six lessons.
- `example/`: the sunflower minute Kas loves. It shows how everything must move.
- ChatGPT builds lesson 1 first, on the branch `living-things-new-reception`. Kas sees it before the other five are built.

## What happens next

1. ChatGPT builds lesson 1. Claude checks it once, Kas plays it.
2. Lessons 2 and 3, then 4 to 6.
3. A new front page to match, once the six are done. The old one still shows a bean on a cane.
4. The six go live together when Kas says so. Then their old lessons, pictures and `example/` can be deleted.
5. Kas’s son plays Reception. Then the Year 1 plan, made the way `PLAN.md` says.

When the lessons go live, Claude changes the names, skills and home tips of the six stages in `ch-first-look.js` and `kit/curriculum.js`. The ids stay.

## Known faults in the old lessons that are live

- Lesson 5 (`bird-close`) freezes at the berry: `lessons/birds.js` passes `Actors.robin.bend` straight as `land` and `demoDrop`, but `bend` now takes a second argument that isn't the place. Kas hasn't said yet whether to fix it before the new lesson 5 replaces it.
- Lesson 13 says a stickleback has scales. It has bony plates.
- Lesson 15: "It lives in water and on land" is also true of the duck beside it.
