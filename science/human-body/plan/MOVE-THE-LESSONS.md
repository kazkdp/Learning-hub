# Moving the lessons over to the person who bends

For ChatGPT (Codex). Claude built the movement and lesson 1. This is the work that is left.

🔒 Kas, 26 Dec 2026: **"Simple, slow, tiny movements that add so much more."**

## The example

Lesson 1, `big`: its scene in `scenes.js`, its questions in `ch-outside.js`, its moves in `soft.js` (`MOVES` and `PULLS` near the end). Play it before you start. How it works: `CLAUDE.md`, "The person who bends".

## How to move one lesson

1. In its scene, change the person: `enter: 'me'` becomes `enter: 'meSoft'` (also `become`). The same for `kid`, `kidRoom`, `babe`, `elder` and `three`. In `threeSoft` the names of the three people (`who: 'me'`, `'babe'`, `'elder'`) stay as they are.
2. In its questions, change `view` or `views` in the same way. `USE` in `ch-outside.js` is shared by several lessons, so change it once and look at each lesson that uses it.
3. Play each move the lesson names (`does`, `do`) once and look at it. If a move is not in `BodySoft.MOVES` yet, it still runs at the old speed and is probably too fast or too big: add a slower, smaller one there under the same name. The same for pulls in `BodySoft.PULLS`.
4. Check four things: raised hands stay inside the picture; names, rings and strings sit on the arm (the arms hang a little further out than before); a thing in the hand stays in the hand; the hand reaches the face, the tummy or whatever it is meant to touch.
5. If it can't look as good as lesson 1, leave that lesson on the old view and write it in your list. Don't force it.

Never change a stage id, a word that is said or shown, what is asked, or the order of a lesson.

## Part A: my body from the outside

- Scenes in `scenes.js`: `face`, `name` (three people), `useit`, `more`, `handsfeet`, `label`, `senses`, `smelltaste`, `skin`, `scenes`.
- Questions in `ch-outside.js`: every `me`, `kid`, `babe` and `elder`, in `USE`, the `find` and `named` lists and the `label` steps.

## Part B: looking after my body, and air

- Scenes in `scenes-care.js`: `cleanhands`, `needs` (one person, then three), `sleep` (`kidRoom`), `medicines` (three times).
- Scene in `scenes.js`: `air`.
- Questions in `ch-care.js` that show `me` or `kid`.

## Part C: the skeleton and the muscles

- `boneMe` and `muscleMe` in `frame.js` are drawn in pieces. Make `boneMeSoft` and `muscleMeSoft` beside them, with `BodyPerson.svg('body', ['skin', 'bones'], null, true)` and `['skin', 'muscles']`. Their taps and names on the arms have to be turned out to where the painted arms hang: `softView` in `person.js` does this for the people.
- Then move over the lessons that show them, one at a time. A lesson that moves or lights one bone or one muscle by itself stays as it is.

## Leave alone

The side view (`side` and everything built on it), `chairKid`, the close-ups, and drawings that take the pieces apart: `breath.js`, `blood.js`, `grow.js`, `mend.js`, `light.js`, `weeks.js`, `well.js`, `eat.js`.
