# Better movement: what changes in each lesson

Agreed with Kas on 26 Dec 2026. The rules are in `HOW-TO-BUILD-A-LESSON.md`, section 1b. The words, the “His go” tables and the practice in the two scripts are already changed: build what they say now. This list says where the work is.

What is not listed stays as it is. The questions, the clues and the stage ids stay, except where the script changed.

## The shared code (part A, first)

- Take the heron's method out of `example-animal/page.html` into one shared file in `scene/`: a strip laid along a curve, poses and springs. Every animal that moves uses it.
- In `scene/animals.js`, take out the code that cuts and folds one painting: `wade()`, `catPose()` and `sealPose()`.
- Take out every change of direction on the screen: `a.face = -1` in `lessons/reptiles.js` and `face` in `squirrel.js` and `lessons/plant-tree.js`. An animal that has faced one way since the scene began is fine.
- Walking on four legs is not used in any lesson now, except the lizard's short run.

## Part A: Reception

| Lesson | What changes |
|---|---|
| 1. Grow a sunflower | No camera to press. The photos take themselves |
| 2. The ladybird walk | Nothing to change in his go. Check her against the animal rules |
| 3. Round and round | No tab on the flower. It opens as he pulls the Sun. The same in practice |
| 4. Move like it | Only the robin, the frog, the snail and the heron travel. The others make one small movement. Use the new heron |
| 5. Whose shadow? | The cat and the duck are there when the paper lifts. They don't walk or swim off |
| 6. Two places | Both places side by side from the start. No doors, no sliding, no lifting seaweed |

## Part B: Year 1, lessons 1 to 9

| Lesson | What changes |
|---|---|
| 1. My flower book | No brushing and no press. He matches each flower to its petal on the page |
| 2. A bunch of flowers | The door is open and the ribbon ties itself. Ollie names each flower he picks for his own bunch |
| 3. Hide and seek in a tree | The squirrel faces one way and is never seen running. Finding it stays: he has to know the part |
| 4. Above and below | No window to pull. Both animals are there from the start. The goldfish never turns |
| 5. A frog grows up | The frog climbs onto the stone and stays there |
| 6. The lizard warms up | The lizard runs the way it faces, out of the picture. No turning, in his go or in practice |
| 7. Leaf rubbing | He rubs one leaf. After that, he lays real leaves on rubbings and matches the edges |
| 8. Who keeps their leaves? | The snow slides and the four pictures come by themselves. Turning the wheel stays |
| 9. From flower to fruit | Nothing. Pulling the Sun and opening the fruit are what he learns from |

## Part C: Year 1, lessons 10 to 12

| Lesson | What changes |
|---|---|
| 10. Fur and milk | New “His go”: the cold wind and the fur, then the hungry kitten, calf and duckling. No stroking, blanket, hutch or stall |
| 11. Five drawers | The drawers open and close by themselves |
| 12. Dinner time | Every animal is already there, at its own stone. Nobody walks in or turns away. Use the new heron. On “Another day”, the sheep and the seal keep their bodies still: only the food gets smaller |

## New pictures

| Part | Paint |
|---|---|
| A | Nothing. The heron is in `example-animal/parts/` |
| B | One big close-up petal each for the daisy, the dandelion, the buttercup and the poppy, if we don't have it |
| C | The cat, sitting: body, head, a neck strip and a tail strip, and fur tufts for her outline that can stand up. The rabbit's head alone. One hungry kitten, one calf and one duckling, each alone, if we don't have it |
