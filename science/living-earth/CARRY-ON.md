# Living Earth: where it stands and how to carry on

Start here when work on Living Earth begins again. Written 23 December 2026.

## Where it stands

- **The whole lesson plan is built:** 63 stages, Reception to Year 6, with 10 games and a short ending. The plan: https://claude.ai/artifact/GEDktUaEgw5iBVTyfqhvtH
- **Nine topics on one route, like My Body** (Kas, 23 December 2026): weather, sky, seasons, land, places, ground, water, rivers, earth. Each has its own file of stages (`ch-*.js`), its own ladder and saved progress (`science/living-earth.html?ch=water`), and its own entry in `kit/curriculum.js`. `topics.js` puts them on the hub's shared route (`kit/route.js`), which picks the next one in school-year order. The older scripts here say `stages.js` and one ladder: that is history.
- **A stage has two numbers.** `n`, 1 to 63, is its lesson number: the lesson files use it (`q.stage`, tasks, pictures) and it never changes. Its place in its topic is what the ladder counts; only `game.js` turns one into the other.
- A game opens when its lesson and the ones it asks about are passed (`stage` and `needs` in `Field.games`).
- `main` is the source of truth. The old `living-earth-…` branches are finished work: don't build on them.

## Pressing and answering

Kas chose this on 23 December 2026, the same as My Body. It is shared code, `kit/feel.js` and `kit/feel.css`; `feel.js` here only joins it to this app. It gives keys that go down with a knock, pieces that are drawn into a place and click in, and the strip along the bottom. The strip holds `#feedback`, so a lesson only calls `feedback(text)`: the tip turns it yellow with Try again, the "Yes!" line green with Next (it moves on after 5 seconds), anything else is plain card. Place pieces with `Paper.glide` or `Boards.carry` and they click by themselves. Keep the bottom 88 pixels free.

## What is still to do, in this order

1. **Children play it.** Note what is too easy, too hard or confusing, and which words to change.
2. **Try it on a real tablet and a real Chromebook.** Watch the rain, the folding rock and the flood for stutter. This was only tested in a browser on a computer.
3. **Record Ollie's voice** for every line, once Kas is happy with the words. Until then the device's own voice speaks. Read `VOICE.md`. The lines are listed in `VOICE-TO-RECORD.md`.
4. **Years 7 to 9,** later. See below.

## Years 7 to 9: not started

On 23 December 2026 we stopped at Year 6 on purpose, so that playing it can shape what comes next. Come back when a child gets near the Year 5 and 6 stages. The new national curriculum is due to be final in summer 2027, so compare with it first.

Ideas, not a plan yet. Kas agrees a lesson plan before anything is written:

- the rock cycle: igneous, sedimentary and metamorphic rock
- why we have seasons: the Earth's tilt
- why the Moon seems to change shape
- the kinds of plate edge, and what each one makes
- how the coast is worn away and built up
- how the climate is changing, and how we know

## How it was made, and what worked

1. Claude writes an exact script (`SCRIPT-6.md` is the best example) and a prompt to paste.
2. ChatGPT paints, builds and tests it on its own branch, and adds to `HANDOVER.md`.
3. Kas passes on ChatGPT's questions.
4. Claude does one final check, registers the stages and publishes when Kas says "publish".

## What to read

| File | For |
|---|---|
| `LEARNED.md` | Every mistake so far, and five checks for each question. Read it first, and add to it |
| `SCRIPT-6.md`, `SCRIPT-5.md` | How a script is written |
| `SCRIPT-MOVEMENT.md` | How things move |
| `HANDOVER.md` | What was tested and what wasn't, newest first |
| `art-brief/` | The approved look, and the scripts that make the maps |
