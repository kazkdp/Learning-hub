# Living Things: start here

Living Things is being rebuilt from Reception up (Kas, 25 Dec 2026). The new way replaces every older plan, script and guide. Older ones were taken out on purpose: don't look for them in the history, and don't copy the old lessons.

Read in this order:

1. `HOW-TO-BUILD-A-LESSON.md`: how a lesson is made now, and what to check.
2. `example/`: the working example. Kas played it and wants every lesson to move like this. Build it with `python3 science/living-things/example/build.py`, open `/tmp/sunflower-minute.html` and play it before you write any code.
3. `SCRIPT-RECEPTION.md`: what to build. Read the top, then only the lesson you are building, then "Pictures".

`PLAN.md` says what each lesson teaches and why. `CARRY-ON.md` is for Claude.

## What is new and what is old

| | New | Old |
|---|---|---|
| Lessons | The six in `SCRIPT-RECEPTION.md` | Everything in `lessons/` |
| Code | `scene/` | `board.js`, `book.js`, `nature.js`, `moves.js`, `actors.js`, `parts.js`, `garden.js` |
| Pictures | `art/scene/` | The rest of `art/` (an animal may be used if the script names it) |

The old lessons stay live until the new ones take their place, so don't change or tidy them.

## Rules

- Claude writes the plan and the scripts and makes the last check. ChatGPT paints, builds and tests. Nothing goes live until Kas says so.
- Work only in `science/living-things.html` and `science/living-things/`. If you need something in `kit/`, ask Claude.
- A stage id never changes, because children's progress is saved under it. Claude changes the names in `ch-*.js` and `kit/curriculum.js`.
