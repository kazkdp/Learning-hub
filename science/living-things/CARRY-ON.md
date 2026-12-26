# Living Things: carry on from here

For the next Claude thread. Written 26 Dec 2026.

## Where it stands

- The app is being rebuilt from Reception up, then Years 1 to 4 again. The old lessons were crowded, looked less like paper than Living Earth, and gave him things to do that taught nothing.
- **Live:** all six Reception lessons, and Year 1 lessons 1 to 9. Everything after that is still an old lesson, and stays live until its new one is ready. No new old-style lessons, and no Years 5 and 6 yet.
- **Agreed by Kas on 26 Dec, ChatGPT builds them next:** Year 1 lessons 10 to 12 (Fur and milk, Five drawers, Dinner time), in `SCRIPT-YEAR-1.md`, on the branch `living-things-year-1-lessons-10-12`.
- **Written, waiting for Kas’s yes:** the scripts for lessons 13 and 14 (Make a picnic, Who ate it?), in `SCRIPT-YEAR-1.md`.
- After lesson 14, Year 1 is finished. “Living or not living” (`living-or-not`) then comes out of Year 1, because Year 2 teaches it. Then the Year 2 plan comes next, made the same way.

- **Now (26 Dec, afternoon): better movement first.** Kas found the animals flat (folded paintings, turning round) and too much brushing and hiding. He said yes to the heron in `example-animal/`. `FIX-MOVEMENT.md` lists what changes in every lesson. ChatGPT does it in three parts on `living-things-better-movement`, which starts from its lessons 10 to 12. Those three are not live and wait for this. Lessons 13 and 14 come after.

## How a batch goes

1. Claude writes the script for two or three lessons, in the same shape as the ones before. Check every go: a real wrong answer, every choice named, a clue that points to the right one, true facts, everything shown before it is asked, and pictures that exist.
2. Kas reads it and says yes.
3. Claude puts the script on `main` and gives Kas one prompt for ChatGPT.
4. ChatGPT paints, builds, tests, fixes and hands over its list.
5. Claude merges its branch with the newest `main`, compares the words with the script, runs `check-play.mjs <ids> --goes` and looks at each sheet, runs `check-all`, and asks Kas. Faults go back as one short list.
6. Kas says publish. Claude pushes to `main`, checks the live page, and updates this file and the top of the script.

Kas plays the lessons later. Don’t wait for that before the next batch.

Ollie’s lines are not recorded for now: the device’s voice says them. When there is usage, another model adds them to `tools/voice-lines/living-things.json` and records them (`VOICE.md`). Ollie is recorded for Reception lessons 1 to 3 only.

## Learned in the checks

- The movement sheet hides weak practice pictures. Always look at the `--goes` sheets.
- Shade on grass is dark green. Blue shade looks like a pond.
- When code changes a painted picture’s colour, keep its light and its lines. A flat colour on top makes a flat shape.
- A long name needs room in its tag, and its thread must meet the tag.
- `check-play` can click faster than a person and set off “Slow down”. That is the test, not the lesson.

## Can be deleted one day

The six old Reception lessons and their pictures. Nothing live uses them. Ask Kas first.
