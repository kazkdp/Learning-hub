# Living Earth: finish it, test it, hand it over

For the AI that builds this app (Kas has chosen ChatGPT). Do this once every stage from 1 to 32, the four games and all three parts of `SCRIPT-MOVEMENT.md` are built. Claude makes one final check afterwards and won't repeat your tests, so say honestly what you tested and what you didn't.

## 1. Bring it together

1. Make a branch `living-earth-final` from your newest finished Living Earth branch. Merge in `origin/claude/project-thread-i5ms2v` (scripts, and stages 1 to 12 already in the curriculum map), then `origin/main`. Keep other apps' work exactly as it is on `main`.
2. Check nothing was lost: stages 1 to 32 in order in `stages.js`, plus Dress the tree, Mixed-up world, Weather reporter and Fossil hunter.

## 2. Add stages 13 to 32 to the hub

**For this job only, Kas lets you change these core files, and only their Living Earth parts:** `kit/curriculum.js`, `list.txt`, `science/index.html`, `VOICE-TO-RECORD.md`, and the version numbers that `bump-versions` changes. Nothing else outside `science/living-earth.html` and `science/living-earth/`.

- `kit/curriculum.js`: add stages 13 to 32 to the Living Earth entry, with the same ids and order as `stages.js`. Copy the shape of stages 1 to 12, including a `homeTip` for each: one short, safe thing to do away from the screen. Make the range `eyfs` to `y3` in both places it appears.
- Each stage needs a `ukCode`. Look in `OBJECTIVES` first and use a code that is there. If none fits, add one with the wording of the national curriculum for England, checked on gov.uk. Never invent one. They should cover:

| Stages | What the curriculum says |
|---|---|
| 13 to 17, 19 | Geography, key stage 1: words for physical features (beach, cliff, coast, forest, hill, mountain, sea, river, valley) |
| 18, 20 | Geography, key stage 1: plan perspectives, simple maps and symbols in a key |
| 21, 23, 24 | Geography, key stage 1: weather patterns, and hot and cold places in relation to the Equator and the Poles |
| 22 | Science, Year 1 seasonal changes, or the weather patterns above, whichever fits better |
| 25 to 30 | Science, Year 3 rocks: comparing rocks, how fossils form, what soil is made of |
| 31, 32 | Science, Year 3 light: how shadows form and change |

- `list.txt` and `science/index.html`: change the short description only if it no longer fits.
- `VOICE-TO-RECORD.md`: one line saying which files hold every spoken line.
- Run `node tools/bump-versions.mjs kit/curriculum.js`, and raise `?v=` for every Living Earth file you changed.

## 3. Stress test, and fix what you find

Test the finished app once, all together, clicking only what can be seen. Fix what breaks, then test only that part again.

1. `check-game` on the page, and `check-all`.
2. **Every question in every stage** is seen at least once. One wrong answer for each kind of question, and once in each stage go all the way to the fourth miss.
3. **Every hand movement** by drag, by tap, let go halfway, and left alone until the world does it.
4. **Sixty questions in a row** with random right and wrong answers. The world never empties, jumps or shows an edge, nothing is left behind from an earlier question, and memory doesn't keep growing.
5. **Rough use:** fast repeated taps, two fingers, tapping while the camera moves, turning the tablet, resizing, leaving the tab and coming back, opening the grown-ups panel in the middle of a movement.
6. **Saving:** close and reopen in the middle of a stage. He carries on in the right place. Progress saved by the live version (stages 1 to 3) still works.
7. **Scores:** one `Stars` call for each scored question. None for a hand movement, a first go or a game.
8. **Calm mode**, sound off, and no speech voice on the device: the whole app can still be played.
9. **Sizes:** 1366×650, 820×1180, 1180×820 and 390×844. Every tap area sits on its thing.
10. **Speed:** a page slowed to a school Chromebook (4× CPU) stays above 30 frames a second, and pictures load only when their stage is near.
11. No console errors anywhere.

Never change a question, a fact, a stage id or the levelling to make a test pass. Take out pictures and code in this folder that nothing uses. Keep the scripts and `art-brief/`.

## 4. Hand it over

Write `science/living-earth/HANDOVER.md`, one page at most:

- the branch and its last commit
- each test above: passed, fixed (what was wrong), or **not tested**
- everything that is different from the scripts, and why
- anything you are unsure about: a fact, a line, a picture, a movement that doesn't feel right
- the national curriculum codes you added, with their links

Commit and push `living-earth-final`. **Never push to `main`:** Kas publishes after Claude's check. No screenshots.
