# My Body handover

These notes cover the changes in `ee33683` and their regression tests in `57a2dc2`. They apply to `science/human-body.html` and this directory only. The shared ladder, its pass criteria, other games and chapter unlocks are unchanged.

## What changed and why

- **Speech.** The old idle prompts could repeat while a child was thinking or dragging. `pacing.js` controls speech and inactivity during questions and interactive teaching scenes. Where choices are read, they are spoken once after five quiet seconds following the question. Movement restarts the wait and holding a pointer suspends it. Repeated instructions are shortened or skipped. The speaker button replays the question. Reading choices and giving motor guidance do not count as answer hints.
- **Teaching and reviews.** The shared ladder can offer a preview before the next stage. `practice.js` restricts My Body previews to familiar tasks whose prerequisite lessons have been seen. New stages default to teaching first. After a failed preview the child gets a question at their current step before a due review. In Outside, Stage 6 now leads into the hand lesson, including the wrist, before the first scored thumb question.
- **Progress.** The old warm-up called `moveTo`, which resets the current step. `game.js` now supplies warm-ups for this chapter without moving the ladder. Keep stage IDs stable. The chapter save adds `practice` for part history and question rotation, and `returnTo` for returning after a preview. Existing saves without these fields still load. Previously lost results cannot be recovered.
- **Repetition.** Stage 6 still covers all 11 labels in rounds of five and six on the final step. Shorter checks follow. Selection favours unfamiliar or difficult items after a gap. Each completed puzzle sends one result to the ladder. A clear error can affect that result while independently correct parts remain recorded for future practice.
- **Input.** `game.js`, `games.js` and `theatre.js` handle drags and tap alternatives. Cancelled, empty and ambiguous drops are neutral. A clear wrong target can still count. Help escalates for the individual item.
- **Content.** The first cells lesson leaves identification of cell parts to the lesson that teaches them. The gas exchange introduction explains bronchioles and capillaries. Outside stage descriptions reflect the new pacing.

## Checking future edits

From the repository root run `node --test science/human-body/tests/practice.cjs`. Serve the Hub locally with `python3 -m http.server 8765 --bind 127.0.0.1`. In a second terminal with Playwright and Chromium available, run the following.

```sh
node science/human-body/tests/play.cjs
node science/human-body/tests/scenes.cjs
node science/human-body/tests/formats.cjs
node science/human-body/tests/render.cjs
```

Set `CHROMIUM` if the executable is outside `/usr/bin/chromium`. The tests use synthetic progress and simulated speech. The format and rendering checks expose future years only inside their test browsers. Listen on a real device to judge voice quality and pacing.
