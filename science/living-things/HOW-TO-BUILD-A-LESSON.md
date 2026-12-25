# Living Things: how every lesson is made

Read this before you write, build, paint or change any lesson. `lessons/seed.js` (lesson 1, "A seed grows") is the finished example: Kas played it on 24 Dec 2026 and this is the way he wants it. If a script and this page disagree, this page wins. The hub's `RULES.md` and `PAPER-LOOK.md` still apply.

**The bar (Kas):** "We are building a professional studio quality app, so everything we do has to be amazing. It's a little thing, the water animation, but it goes a long way."

## 1. What went wrong before

| Before | Now |
|---|---|
| A voice talked and he couldn't tell when it was his turn | Ollie shows it behind his curtain. Curtain closed, green hand: his turn |
| Animal after animal, one long list of names | One question in a lesson, three new words at most |
| "Who went away?" "Who is new?" | Never. It tests memory and teaches nothing about living things |
| The can was hidden in the picture | Things he uses wait in the tray, outside the picture |
| Words with nowhere to go | An empty name tag hangs where the word belongs |
| Plant, animals, plant again | One story is finished before the next one starts |
| "Tap the leaf", again and again | At most half of the questions in a step are tapping. The rest he does with his hands |
| A flat yellow Sun, water that didn't move | What happens in nature is shown properly, every time (section 5) |
| Three presses to go on | One press on Next and the next lesson starts |
| A thing he had to name was hidden, half out of the picture, or gone | He can see it, whole and big enough, at the moment he needs it |
| Fish on land, things floating in front of a wall | Everything is where it lives, or stands on something |
| A wrong place gave the clue for another place | Every wrong choice has its own clue (`byPlace` for places) |
| White patches between legs and twigs | Every gap in a picture is cut out |
| An old picture wasn't what its name said | Look at it with `check-pictures.mjs` before you use it |
| Cards in order lay over each other, or flew off somewhere else | `Book.row` puts whole pictures in order |
| A pond, a patch of soil or a wall looked pasted on | A place fits the picture round it, with soft or cut edges, and stands on the ground |
| A leg he had bent went straight again by itself | What he has done stays done until the next question |
| A sign could be taken for something else | A sign's picture can't be mistaken, and is never also in the tray |
| Animals were gone from the garden and from the end scene | `check-garden.mjs` plays them with everything done |

## 2. The lesson's idea

1. **One question he can answer at the end,** such as "What comes out of a seed?" Every picture, line and question serves it. If one doesn't, take it out.
2. **It starts where the last lesson stopped,** with the same plant in the same place.
3. **Three new words at most.** Later, one more may arrive in step 2 and one in step 3.
4. **He names every new thing himself,** by hanging up its word, in his first go or in the first questions. Never let something important go by without its name: Kas noticed at once that the seed had none.
5. **What he does is the real cause.** He waters it, so it grows. He puts the Sun in the sky, so the leaves open. If his hand doesn't cause anything true, it is only decoration.
6. **We say how, not what for.** "It holds on with its feet." Plants and animals don't talk, want or feel.

## 3. How a lesson runs

1. **Front page:** his garden with one Start key.
2. **Ollie's turn** (30 to 60 seconds). The curtains open. He does the whole thing with his paper hand: takes it from the tray, puts it in place, hangs up the name. One bead for each thing he does, five at most. Lines are short and say what is happening now. Then the curtains close.
3. **The child's first go:** the same things in the same order, two to four of them. It can't go wrong and it isn't marked. It ends with something lovely.
4. **Practice,** three steps. The first questions are about what he has just done.
5. **Something new in step 2 or 3** comes with the curtain again: Ollie shows it with one or two beads, in under 15 seconds, and the next question lets him hang up its name. The curtain is only for something new, never before an ordinary question.
6. **Nine questions,** then one press on Next starts the next sitting or the next lesson.

## 4. The screen

`board.js` and `board.css` make it. Never build another screen for a lesson.

- Picture on the left; what to do now at the top right; the tray under it. All edges line up. On a phone the same three go from top to bottom.
- **Ollie in the top left corner** is "Show me again", as in every app. No other help button.
- **The key word stands on yellow paper** in every instruction: "Hang up the word *root*." One or two key words, never more.
- **Tray:** four things at most, and nothing else to choose from on the screen. He can drag, or tap the thing and then the place, or use the keyboard.
- **A place he can use** has a dashed ring, a pale outline of the missing part, a numbered card or an empty tag. He never has to guess where something goes.
- All tags in a lesson are the same width, so their length gives nothing away.
- 12 words at most in a line. Everything on the screen can be heard, and he never has to read or speak.
- Help is built in: 12 quiet seconds, the question again; 12 more, the answer glows; 12 more, the paper hand does it. A wrong thing goes back to the tray with a clue that says what it is ("That is a stone. A stone does not grow."). Never write other help for one lesson.

## 5. What happens must be beautiful and true

`nature.js` holds what every lesson shares. Use it, and add to it when a new thing will come back; never make a second, poorer one inside a lesson.

| Ready now | What it does |
|---|---|
| `b.days()` | The camera moves back to the whole garden. The Sun rises behind the tree and hills with turning rays, crosses, sets in a warm glow; moon and stars; morning; the camera moves in again |
| `b.water()` | The can tips, drops fall and splash, sink through the soil to the seed, and the soil goes dark |
| `b.crumbs()` | Crumbs of soil jump when something goes in or pushes out |
| `b.grow()` | A part grows from where it is joined on, in its true shape |
| `sways` | A living thing moves very slightly while it waits |

**For every movement, ask:**

- Does it have a start, a middle and an end? Things speed up, slow down and settle. Nothing slides at one speed.
- Does what it touches answer? Soil darkens, grass bends, a stem dips when a bee lands, water makes a ring.
- Does it grow or move from where it is joined on? Never fade a new plant in. Never swap one whole picture for another.
- Is it in the true order, and the true way up?
- Is only one thing moving while he has to look at it?
- Is the sound soft, and does it come when things touch?
- In calm mode: do still pictures melt into each other, with every step still there?
- Is there a better one in Living Earth or My Body? Look first. Copy its pictures into our `art/`; never load another app's folder.

## 6. Questions

A question is data (see the top of `board.js`). The kinds:

| Kind | What he does |
|---|---|
| `tag` | hangs a word on its empty tag |
| `put` | takes a thing from the tray to where it belongs |
| `care` | gives what is needed, and sees what it causes |
| `next` | puts what comes next in its place, and it really happens |
| `build` | puts parts on their pale outlines |
| `order` | puts two or three little cards in order |
| `sort` | puts three or four things into two or three places |
| `open` | lifts, slides or turns a piece of paper with the thumb tab to find something |
| `tap` | taps in the picture. Use it least |

- Five or six in a step; three kinds or more in a step; no more than half `tap`.
- Step 1: just what he did. Step 2: he has to think which one, and why. Step 3: the same idea on a different plant, animal or place.
- **A wrong choice must be worth thinking about.** Dry soil and light: water or the Sun? Not a frog and a spoon.
- **Every wrong choice has its own clue,** about that thing.
- No trick that can be answered without knowing: not the only big one, not the only bright one, not always on the left.
- Lifting, opening or turning something to look is never a mistake.

## 7. Pictures

- One style: thick layered paper, clean cut edges, soft light from the top left, real shadows, no outline, no box behind. It has to match `garden.webp`.
- **Use what we have first.** Paint something new when it makes the lesson better, not because we can. Delete a picture when nothing uses it.
- Keep it sensible: use a picture again before painting a new one, and save pictures at a normal web size. There is no fixed limit, so a lesson that needs more can have more. A lesson loads only its own pictures. Never re-save or repaint a picture that is already fine.
- A plant is made of parts (stem, leaves, flower, pod) so that it can grow. Never a new whole garden for every state.
- Things that belong together are painted to the right size for each other, with the joint hidden.

## 8. Before you say it is finished

Pictures cost a lot to look at, so look at few and look well. Never look at the same thing twice unless you changed it.

1. `node science/living-things/check-board.mjs`, `node science/living-things/check-pictures.mjs`, `node tools/check-game.mjs science/living-things.html`, `node tools/check-all.mjs`. These cost nothing: run them as often as you like. From Year 3 on also `node science/living-things/check-script.mjs SCRIPT-YEAR-4.md <id>`: it compares every line, question and clue with the script. `check-pictures` finds white patches; with names behind it (`check-pictures.mjs frog cat`) it makes one sheet of those pictures.
2. **A new movement** (one that `nature.js`, `actors.js` or `moves.js` didn't have before): film it once, about 8 small stills on one sheet, and look at that sheet. A movement that is already used elsewhere is not filmed again.
3. **Each lesson, when it is finished:** `node science/living-things/check-play.mjs <id>`. It plays Ollie's turn and every question with a real mouse, right and wrong, and says in words what is broken. Fix all of that first. It also makes two small sheets (it prints where): one picture after each right answer, and Ollie's turn. **Look at each sheet once** and ask:
   - Can he see the thing he has to name, whole and big enough?
   - Is everything where it lives, or standing on something?
   - Is every picture what its name says? Is a wrong thing a real, whole thing?
   - Can he still see what he has just put somewhere?
   - Does anything lie over something he has to look at?
4. **One question on doing nothing** for 40 seconds, once for each lesson, by script.
5. **Phone size and calm mode:** once for the whole batch, on one lesson: `check-play.mjs <id> --phone` and `--calm`.
6. **The front page and the end scenes** with every lesson done, once for the whole batch: `node science/living-things/check-garden.mjs`. It says what is missing and makes one sheet. It must stay calm.

If `check-play` can't start because there is no Playwright browser, say so clearly in your report. Don't write another tool.

Write down honestly what you didn't do or couldn't test.
