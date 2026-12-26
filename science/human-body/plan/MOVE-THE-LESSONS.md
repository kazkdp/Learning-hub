# Better movement in My Body: what changes in each lesson

**Done and live, 26 Dec 2026: parts A, B and C.** The rules below hold for every lesson from now on. The lists show what was changed, and are the example for the next time.

Claude went through every lesson from Reception to Year 6. This is the whole list. What is not listed stayed as it was.

## The rules (Kas, 26 Dec 2026)

🔒 **"Simple, slow, tiny movements that add so much more."**
🔒 **Every movement is there to show something, and every tap or pull is there to learn something.** "Clicking for the sake of clicking is not a thing we should do."

1. **His hand:** if we could take the tap or the pull away and he would learn just as much, it goes. Good: he bends the knee that has no joint, and it won't bend. Not good: he presses a camera.
2. **Once is enough.** He doesn't do the same thing again to hear the same thing. Doing it a second time is right only when something is different (with soap and without, a thumb and no thumb).
3. **Not shown and then done.** If his hand is about to do it, the person doesn't do it first.
4. **Nothing is opened, lifted or pulled only to get to the next step.** It is already there, or it happens by itself.
5. **The person moves only when the words are about that move.** The rest of the time they stand still, breathe and blink. No waving, nodding, jumping or dancing as a decoration or a reward.
6. **If a move can't look good, there is no move.** A beautiful still person is better than a badly moving one.

## Job 1: take out what doesn't teach

If a step you take out had a sentence the lesson needs, the person just says it.

### Part A: the outside of my body

| Lesson | What changes |
|---|---|
| `big` | Nothing. It is the example |
| `face` | No hairbrush and no brushing. The child with hair still comes in, and the hair still gets its name |
| `name` | Each hand waves once, when it is named. No wave after he hangs a word, and no wave from everybody at the end |
| `useit` | The person shows only eating, waving and hugging. Kicking, clapping and jumping are his to do, so they are not shown first |
| `more` | Elbow, knee, neck and shoulder get their names while the person stands still. He then makes each one bend |
| `handsfeet` | He doesn't turn the hand over at the end: it has already been turned to show the palm |
| `feet` | No walk at the end. Heel first and toes push already showed it. "Take one slow step" with his own body stays |
| `skin` | The feather goes on two places, not four: the arm and the foot. Ice, stone and bark stay |
| `missing` | No dance, in the scene and in the game. When the last piece is on, the person stands whole, breathes and blinks |
| `label`, `senses`, `smelltaste`, `scenes`, `back`, `sides` | Nothing to take out of the scenes |
| All labelling (`moves: true`) | When the last name is on, the parts stay still |

### Part B: keeping well, growing up, breathing

| Lesson | What changes |
|---|---|
| `foodwater` | One bite, not three. The person stands up by themselves |
| `needs` | One breath in and one out, not two. Nobody waves at the end |
| `moving` | The person doesn't run first. He pulls, and the heart gets faster because of him |
| `sleep` | He pulls the Moon across the night once: that is where the mending shows. Night comes and the Sun rises by themselves. No stretch and no jump in the morning |
| `weeks` | The cast comes off by itself. He pulls the weeks |
| `habits` | The person eats the cake without his help. He pulls the nights |
| `grow` | No camera to press: the photos take themselves. No book to slide. Pulling the years and putting the child in the middle stay |
| `order` | The people don't do their thing before he brings it. He brings the milk, and then the baby drinks |
| `air` | The person doesn't breathe big before he does it. He pulls the air in and lets it out, then breathes along once, not three times |
| `cleanhands`, `foodjobs`, `germs`, `suncare`, `plate`, `medicines`, `stages`, `fast`, `changes`, `airway` | Nothing |

### Part C: inside my body

| Lesson | What changes |
|---|---|
| `teeth/jobs` | He grinds with the molar. The premolar next to it then grinds by itself |
| `food/jobs` | He chews once, not twice |
| `bones/jobs` | He slides the bones in, then out. They go back in by themselves |
| `bones/build` | No dancing skeleton, in every step. When the last bone is in, it stands whole |
| `bones/joints` | At the end, the elbow and the knee get their names and stay still: he has already bent them |
| `senses/myeye` | He pulls the eyelid down. It opens by itself, and the dust has gone |
| `senses/light` | He turns the lamp down and up once. For the torch, it goes dark by itself |
| Everything else in teeth, food, heart, bones, muscles and senses up to Year 6 | Nothing |

Leave every lesson for Years 7 to 9 alone.

## Job 2: the person who bends

Lesson 1, `big`, is the example: its scene in `scenes.js`, its questions in `ch-outside.js`, its moves near the end of `soft.js` (`MOVES`, `PULLS`). How it works: `CLAUDE.md`, "The person who bends". Take the needless moves out first (job 1), so that you don't make moves nobody needs.

1. In a scene, `enter: 'me'` becomes `enter: 'meSoft'` (also `become`). The same for `kid`, `kidRoom`, `babe`, `elder` and `three`. In `threeSoft` the names of the three people (`who: 'me'`, `'babe'`, `'elder'`) stay as they are.
2. In its questions, change `view` or `views` in the same way. `USE` in `ch-outside.js` is shared by several lessons.
3. A move that isn't in `BodySoft.MOVES` yet runs at the old speed and is probably too fast or too big. Add a slower, smaller one there under the same name. The same for pulls in `BodySoft.PULLS`.
4. Check: raised hands stay inside the picture; names and strings sit on the arm (the arms hang a little further out than before); a thing in the hand stays in the hand; the hand reaches what it touches.
5. If it can't look as good as lesson 1, leave out the move, or leave that lesson on the old view, and write it in your list.

| Part | Where |
|---|---|
| A | Scenes `face`, `name`, `useit`, `more`, `handsfeet`, `label`, `senses`, `smelltaste`, `skin`, `scenes`. Questions in `ch-outside.js` that show `me`, `kid`, `babe` or `elder` |
| B | Scenes `cleanhands`, `needs`, `sleep`, `medicines`, `air`. Questions in `ch-care.js` that show `me` or `kid` |
| C | `boneMe` and `muscleMe` in `frame.js`: make `boneMeSoft` and `muscleMeSoft` beside them, with `BodyPerson.svg('body', ['skin', 'bones'], null, true)` and `['skin', 'muscles']`. Turn their taps and names out to where the painted arms hang (`softView` in `person.js` does this for the people). A lesson that moves or lights one bone or one muscle by itself stays as it is |

Leave alone: the side view (`side` and everything built on it), `chairKid`, the close-ups, and how `breath.js`, `blood.js`, `grow.js`, `mend.js`, `light.js`, `weeks.js`, `well.js` and `eat.js` draw their people.

## Always

Never change a stage id, what a question asks, its choices or its clues. No new words. If lines are no longer said, run `tests/voice-lines.cjs` once at the end of the part, so that the list of words is right. Where a test looks for a step that is gone on purpose, change that test to match and say so.
