# Living Things: carry on from here

For the next Claude thread. Written 26 Dec 2026.

## Where it stands

**Paused (Kas, 26 Dec 2026, evening).** Nothing is half done and nothing waits on a branch. Don’t build anything until Kas says to start again.

- The app is being rebuilt from Reception up. The old lessons were crowded, looked less like paper than Living Earth, and gave him things to do that taught nothing.
- **Live and new:** all six Reception lessons and all fourteen Year 1 lessons. “Living or not living” is out of Year 1, because Year 2 teaches it. Its old code is still in `lessons/living.js`, and nothing shows it.
- **Live and old:** Years 2 to 4. They stay until their new ones are ready. No new old-style lessons, and no Years 5 and 6 yet.
- **Better movement (26 Dec):** Kas found the animals flat (folded paintings, turning round) and too much brushing and hiding. Every new lesson follows `HOW-TO-BUILD-A-LESSON.md`, section 1b, with the heron in `example-animal/`. `FIX-MOVEMENT.md` lists what changed.

## When we start again

1. Ask Kas what they found when they played Reception and Year 1. Fix that first.
2. Show Kas `PLAN-YEAR-2.md`. It is a first draft and not agreed. Change it until Kas says yes.
3. Write the Year 2 scripts, then follow “How a batch goes”.
4. After Year 2, Years 3 and 4 the same way. Then decide about Years 5 and 6.

**Never tested:** a real Chromebook, a real tablet with a finger, and how smooth the movement looks there. Claude judged it from still pictures.

## How a batch goes

1. Claude writes the script for a batch of lessons, in the same shape as the ones before. Check every go: a real wrong answer, every choice named, a clue that points to the right one, true facts, everything shown before it is asked, and pictures that exist.
2. Kas reads it and says yes.
3. Claude puts the script on `main` and gives Kas one prompt for ChatGPT.
4. ChatGPT paints, builds, tests, fixes and hands over its list.
5. Claude merges its branch with the newest `main`, compares the words with the script, runs `check-play.mjs <ids>` and looks at the movement sheet and the `--goes` sheet of each new lesson, runs `check-all`, and asks Kas. Faults go back as one short list.
6. Kas says publish. Claude pushes to `main`, checks the live page, and updates this file and the top of the script.

Kas plays the lessons later. Don’t wait for that before the next batch.

Ollie’s lines are not recorded for now: the device’s voice says them. When there is usage, another model adds them to `tools/voice-lines/living-things.json` and records them (`VOICE.md`). Ollie is recorded for Reception lessons 1 to 3 only.

## Learned in the checks

- The movement sheet hides weak practice pictures. Always look at the `--goes` sheets.
- Shade on grass is dark green. Blue shade looks like a pond.
- When code changes a painted picture’s colour, keep its light and its lines. A flat colour on top makes a flat shape.
- A long name needs room in its tag, and its thread must meet the tag.
- `check-play` can click faster than a person and set off “Slow down”. That is the test, not the lesson.

- Animals are painted pictures, never shapes drawn in code. ChatGPT drew a cat and a rabbit’s head that way, and they looked flat beside the painted animals. Say so in every prompt. The cat in `scene/lessons/mammals.js` (`LivingScene.tabby`) shows how it’s done.

- **Prompts for ChatGPT:** say “start with these, then read whatever you need, and don’t stop to ask”. “Read only these” made it stop and ask twice. Cap the testing: `check-play --no-film` once for each lesson, and about five pictures in all. A new chat for each batch.
- After a batch that changed shared files, play every lesson that uses them.

## Can be deleted one day

The old Reception and Year 1 lessons in `lessons/`, and their pictures. Check first that no old Year 2 to 4 lesson uses the picture, and ask Kas.
