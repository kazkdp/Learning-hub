# How a lesson is made

The bar (Kas): a professional, studio-quality app. `example/` is that bar. If a new lesson moves less well than the example, it isn't finished.

## 1. How everything moves

This is the most important part. In `example/game.js`, the whole plant is worked out again for every frame from a few numbers (`S`): how long the stem is, how far the root has come, how open the flower is. Nothing is a finished picture that fades in or is swapped for another.

| Do this | Where to see it in `example/game.js` |
|---|---|
| One small set of numbers is the truth. Draw everything from it | `fresh()`, `paint()` |
| Every part is its own cut-out with one joint, and grows out of that joint | `drawLeaves()`, `drawFlower()` |
| A new pair of leaves starts at the tip, then the stem below it stretches | `PAIRS`, `stemLine()` |
| Petals and bud leaves are folded in first, then flip out from the rim like paper, one after another | `drawFlower()` |
| Roots grow from their ends, thin first and thicker later | `roots`, `drawRoots()` |
| His hand drives it. The plant grows exactly as far as he pulls the Sun, and never shrinks if he pulls back | `pull()` |
| Everything speeds up, slows down and settles. Nothing slides at one speed | `tween()`, `mix(… Math.exp …)`, `pop()` |
| The view follows what matters, slowly | `look()`, `moveCam()` |
| Near paper moves more than far paper | `drawLayer()` |
| What is touched answers: soil goes dark, crumbs jump, drops splash and sink | `drawWet()`, `moveBits()`, `crumb()` |
| Things breathe very slightly while they wait | `breathe` in `drawLeaves()` |
| Shadows are made once when it loads, so it runs smoothly on a Chromebook | `cutout()`, `layer()` |

Never:

- fade a new part in, or swap one whole picture for another
- let a part float away from its joint, stick out sideways or sit on a stick
- jump the view, empty the picture or start again between two steps
- put more than one new thing on the screen at a time
- fill the sky, the grass or a wall with one flat colour, or show shade as a grey box. Every practice go is a real place in paper layers, as good as his first go
- put an animal where it couldn’t be: a tortoise on the side of a wall, a robin under water. If animals from different places are side by side, each one is on its own cream paper card
- fill a picture up. Most of it is empty paper. If something needs more room, it gets its own place

## 1b. Animals, and what his hand does (Kas, 26 Dec 2026)

`example-animal/` is the bar: a heron that eats a fish. Open `example-animal/index.html`, feed it, then read `page.html`.

**His hand**

- What his hand does must be the thing he is learning. If we could take the movement away and he would learn just as much, it goes.
- Nothing is brushed, lifted, opened or pulled only to show what is behind it. It is simply there, or it opens by itself.
- Good: he brings the Sun and the lizard warms up. He gives the heron a fish and it eats.

**Animals**

1. **An animal never turns round.** It faces one way for the whole scene. No mirroring while it is on the screen. If it must leave, it goes the way it faces.
2. **Never cut or fold a finished painting.** Paint the head, neck, body, tail and leg alone, with every joint hidden under the next part.
3. **A neck or a tail is one straight painted strip laid along a curve** (`neckLine()` and the slices in `heron()`). Its length never changes.
4. **Poses, not steps.** A few poses, each a short list of angles (`POSE`). Every part follows on its own spring (`SPEED`, `follow()`): the shoulder leads, the head arrives last.
5. **Feet stay where they are.** The body leans, and the legs don't stretch or slant.
6. **Small and alive:** breathing, a blink now and then, eyes that follow his hand. One small movement at a time.
7. **If it can't look good, it stays still.** A beautiful still animal is better than a bad moving one.

**Few new animals**

- Only these make a big movement: the robin flies, the frog hops, the snail slides, the lizard runs, the goldfish swims, the heron eats. No others without asking Kas.
- Every other animal we have stays in use for dragging, sorting and homes. It keeps still, or breathes, blinks, nods its head or moves its tail a little.
- Paint a new animal only when the script's list names it.

## 2. The code

Take the example apart into parts that every lesson can use, in `scene/`. Don't copy `game.js` into each lesson.

| File | What it holds |
|---|---|
| `scene/world.js` | Paper, layers, cut-outs, camera, soil, water, sky, small moving bits, sounds, time |
| `scene/plant.js` | One plant from a list: its parts, joints, height and colours. A sunflower, a marigold and a poppy are three lists, not three programs |
| `scene/play.js` | Things to pick up, words on threads, photos and cards in a row, clues, the quiet reminder, dragging, tapping and the keyboard |
| `scene/animals.js` | One animal from a list of parts and joints: how it flaps, hops, walks and slides. A robin and a heron are two lists, not two programs. Its shadow is drawn from the same parts |
| `scene/places.js` | The animals' own places, in paper layers, and looking around them |
| `scene/lessons/<stage id>.js` | One lesson: its front picture (`cover`), Ollie's part, his go, the practice and the "Another day" goes. `new-leaf.js` is the finished model |

**The app around it stays.** Stars, saving, levels, Ollie's curtain and the grown-ups' panel already work in `reception.js`. It only asks the board for three things, so give `scene/play.js` the same three and let `reception.js` choose by lesson:

- `show(lesson, { demo, again, yours })`: Ollie's part, then calls `yours()`
- `question(q, { free, done, again })`: one go. Call `q.record(clean, info)` once it is answered, as `board.js` does, then `done()`
- `stop()`: everything off at once

Copy the save and wrong-answer behaviour from `board.js`, not its look. The "Another day" goes have `day: true`. `reception.js` must use only those when the ladder brings a lesson back as a review, and never in ordinary practice.

**His photos are easy this way.** A photo is a saved copy of the numbers and the view, drawn small. The flip book moves the same numbers from the first photo to the last as his thumb slides, so he sees the whole plant grow again, not four pictures.

**Each new lesson keeps the old lesson's stage id:**

| New lesson | Stage id |
|---|---|
| 1. Grow a sunflower | `new-leaf` |
| 2. The ladybird walk | `leaf-flower` |
| 3. Round and round | `apple-branch` |
| 4. Move like it | `garden-animals` |
| 5. Whose shadow? | `bird-close` |
| 6. Two places | `pond-shore` |
| Year 1, 1. My flower book | `wild-flowers` |
| Year 1, 2. A bunch of flowers | `garden-flowers` |
| Year 1, 3. Hide and seek in a tree | `plant-tree` |
| Year 1, 4. Above and below | `fish-birds` |
| Year 1, 5. A frog grows up | `amphibians` |
| Year 1, 6. The lizard warms up | `reptiles` |
| Year 1, 7. Leaf rubbing | `tree-names` |
| Year 1, 8. Who keeps their leaves? | `tree-year` |
| Year 1, 9. From flower to fruit | `roots-stems` |
| Year 1, 10. Fur and milk | `mammals` |
| Year 1, 11. Five drawers | `animal-parts` |
| Year 1, 12. Dinner time | `two-diets` |

## 3. The screen

- The picture is on the left. The instruction card is top right, with the key word in yellow. The tray is under it, and disappears when it is empty.
- Ollie in the top left corner is "Show me again". There is no other help button.
- **He can always see what to do** (Kas, 25 Dec, after getting stuck on the flip book). Anything he pulls, drags, turns or slides carries a paper tag with that one word on it (*drag*, *turn*, *pull*) and an arrow, and it ends at a picture of where it goes. The card says the same thing. The first time, the paper hand moves it a little way and back. A plain slider or a bare handle is never enough. Copy `flip-track` in `scene/scene.css` and `book()` in `scene/play.js`.
- **The hand shows how, never the answer.** In a question, the hand that shows how to drag must not point at the right choice.
- Things he uses wait in the tray. He can drag, or tap the thing and then the place, or use the keyboard.
- When words are to be hung up, all of them are there at once and go in any order. Never two empty tags with one word.
- He can do everything without reading or speaking. Every line can be heard. 12 words at most.
- After a few quiet seconds the question is said again and the thing to use moves a little. Then the answer glows, then the paper hand does it.
- A wrong thing goes back with the clue in the script. Looking, lifting and opening are never wrong.
- Use the script's words exactly.

## 4. Pictures

- Thick layered paper, clean cut edges, soft light from the top left, no outline and no box behind. No felt, fur or heavy texture.
- Paint each part alone, big enough for a sharp screen (about twice the size it is shown), with its joint at one clear end and nothing hidden behind another part.
- No shadow in the picture: the code makes it.
- Cut out every gap. Look at a new picture once on a coloured background.
- Paint only what the script's "Pictures" lists for your lesson. Never repaint or re-save a picture that is fine.

## 5. Checking: ChatGPT tests and fixes, Claude publishes

(Kas, 25 Dec: Claude has little usage, ChatGPT has plenty. So a lesson is finished when ChatGPT hands it over.)

**ChatGPT,** and it fixes what it finds before handing over:

1. `node science/living-things/check-play.mjs <ids>`: every go, right and wrong, and Ollie's part, with a real mouse. If it can't play a new kind of go, extend it. Don't write another tool.
2. One look at each lesson on a tablet, sideways (1024×768) and upright (768×1024): his go and the go with the most things on the screen. Everything must fit, be readable and be easy to reach.
3. Each movement that is new: about 8 small stills on one sheet for each lesson. Look at it once with section 1 beside you.
4. Every practice go: `node science/living-things/check-play.mjs <ids> --goes` makes one sheet for each lesson. Look at it once. Every go must look as good as the first one, make sense as a place, and match its question and its clue.
5. The names in the script's "Names" table.
6. If a shared file in `scene/` changed: `check-play` on the finished lessons that use it, once, at the very end.
7. `node tools/check-game.mjs science/living-things.html` and `node tools/check-all.mjs`, before the last push.

After a fix, play again only what the fix touched.

**Not needed, so don't:** test phone sizes (Kas, 25 Dec: the hub is not made for phones), film a movement you took from the example, play every go again on a tablet, look at a picture again when nothing changed, replay the old lessons, or add anything that isn't in the script.

**Ollie's voice:** don't record anything. The device's own voice says the lines, and another model records them later. `VOICE-TO-RECORD.md` keeps the list.

**Hand back:** the branch name, the last lines `check-play` said, what you saw on a tablet, the movement sheets and the practice sheets, and a short, honest list of what is different from the script, what you couldn't test and what you aren't sure of. A missing line costs more than a fault you admit.

**Claude,** once: reads that list, looks at the sheets, runs `check-all` and publishes when Kas says so. Claude doesn't play it again and doesn't fix it. A fault goes back to ChatGPT as one short list.
