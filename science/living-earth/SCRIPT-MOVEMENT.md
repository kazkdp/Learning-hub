# Living Earth: the script for how it moves

For the AI that builds this app (Kas has chosen ChatGPT). Claude wrote this script and checks the result. Kas played the demo and said: "That's it. However, don't build everything into one. Make it so it comes out naturally, and use it as a teaching technique and fun."

This changes **how the world moves**. Every question, answer, tip, stage id, step, score and truth rule in `SCRIPT.md`, `SCRIPT-2.md` and `SCRIPT-3.md` stays, apart from the lines this script replaces by name. Where they disagree about movement, this script wins.

## 1. The three rules

1. **The movement is the lesson.** He never moves something just for fun and then learns something else. He carries the cloud and the rain comes from it: that is the fact.
2. **One new movement in a stage, at most.** Some stages have none, on purpose. Never add a movement that isn't in the table in section 5, and never put two new ones together.
3. **The same movement always means the same thing.** Once he has learned that a swipe makes wind, it makes wind everywhere, and nothing else. That is how the app grows without new instructions.

## 2. What is wrong today

After every answer, `play()` empties the picture, slides it sideways as one flat sheet, then puts the weather and the faded wash back all at once. It resets instead of moving. After this job, **nothing is ever emptied and put back between questions.**

## 3. The world, in layers

`art/layers/` holds the paper layers, ready to use: `sky`, then `far`, `mountain`, `middle` and `front` for each season. `spring`, `autumn` and `winter` use `mountain-summer`. Snow uses the `-snow` set. All are 1536 × 1024 and line up with `world`. `art-brief/movement/cut-layers.py` makes them again if a world picture changes.

`art-brief/movement/demo.html` is the demo's source, to read and take from. (Its pictures aren't in it, so it doesn't run by itself.) Take its springs, camera, layers and lift. Don't copy its order of events: it shows every movement in one go, which is exactly what Kas doesn't want.

| Layer | Depth |
|---|---|
| sky, Sun, Moon, stars, rainbow | .55 |
| far | .8 |
| mountain | .9 |
| middle, boat | 1 |
| clouds, rain, snow, fog, wind | 1.05 |
| front, tree, washing | 1.14 |

- **Everything glides on springs** to where it should be. Nothing jumps, and nothing is put there.
- **The camera** moves over the layers, and near paper moves more than far paper. No edge or gap may ever show: make the sky half as big again, and mirror the far hills past their left and right edges, as the demo does.
- **Tap areas and name tags follow the paper.** Work them out from the same camera and the layer's depth, on every frame while it moves. The traced outlines belong to these layers: mountain to `mountain`, cliff to `middle`, house to `front`.
- **One loop** draws the world. It rests when nothing moves, and stops when the page is hidden. Aim for 60 frames a second, and never under 30 on a school Chromebook. Move things with `transform` and `opacity` only.

## 4. From one question to the next

1. He answers. The world shows what happened, as now.
2. **What isn't needed leaves the way it would in real life.** Clouds are blown away. The Sun sinks or slides behind a cloud. Rain stops first, then its cloud goes. Snow melts away. What the next question also needs **stays where it is**.
3. **The view travels with something.** If the next place is different, the camera follows a thing that is really going there: the cloud to the sea, the boat to the coast, the river down to the beach. If the place is the same, the camera stays still. It never goes back to the whole picture in between.
4. What the next question needs comes in by itself. Then the faded wash comes up gently, over half a second.
5. **Then the world is still, and the question is asked.** Never ask while the camera is moving.

All of this takes 1 to 2.5 seconds. Change place only when the script's rule needs it.

**The world opens like a pop-up book** (as in the demo) once, when he starts a sitting. Not for each stage, and not again after a question.

**In a scored question the things to choose from keep still.** They may sway or bob by a few pixels. A child who knows the answer must never miss it because it moved.

## 5. Which movement teaches what

**His hands** says what he does. **He finds out** is the reason it is there. "Known" means he has met it before, so it needs no new showing.

| Stage | His hands | He finds out |
|---|---|---|
| 1 Sun, cloud, rain | **New: catch and carry.** He catches the slow cloud. It lifts out of the picture. He takes it to the tree, and it rains | Rain falls from a cloud |
| 2 Wind and snow | **New: swipe.** He swipes, and the tree, washing and boat move. Leaves fly out of the picture | Wind moves things |
| 3 What is the weather? | None. The weather itself comes and goes well, and the words get all his attention | |
| 4 Hot and cold | Known: carry. A cloud is in front of the Sun. He moves it away, warm light falls on the ice, and it melts | The Sun warms the ice |
| 5 Day and night | **New: pull the Sun** down behind the sea, or up out of it. The sky gets darker or lighter with his finger | When the Sun goes down, it is night |
| 6 Summer and winter | **New: the paper tab.** He pulls a tab under the tree, and the same tree goes from summer to winter and back. The "It takes a long time" bar fills with it | It is the same tree |
| 7 Fog, rainbow and storm | **New: wipe.** He wipes the fog, and the mountain shows where his finger went | Fog hides things that are far away |
| 8 Spring and autumn | Known: swipe. In autumn the leaves fall and some fly out of the picture. In spring only petals move | Leaves fall in autumn |
| 9 Round the year | **New: go round.** He pulls a small paper marker round the ring, from tree to tree, always the way the arrows point. The ring itself stays still. The world behind it changes to the season he reaches | The seasons go round, in order |
| 10 Weather in each season | None | |
| 11 Long and short days | Known: pull the Sun, now along a pencil arc. In summer the arc is long and high. In winter it is short and low, and the clock still says 7 when it is dark | Summer days are long |
| 12 What is wrong? | None new. The wrong thing lifts out of the picture when he finds it, and the right one takes its place | |

**Stages 13 to 32**

| Stage | His hands | He finds out |
|---|---|---|
| 13 High and low land | **New: pull up.** He pulls the hill up like a pop-up page, then the mountain, which goes much higher | A mountain is higher than a hill |
| 14 River, lake and sea | **New: follow.** A paper boat waits on the river. He draws it down the water with his finger, and the view goes with it to the sea | A river runs into the sea |
| 15 Coast | Known: follow, along the edge of the land | The coast is where land meets sea |
| 16 Label the land | None | |
| 17 Put the land back | None new. A piece grows out of his hand into its place | |
| 18 Side and above | **New: tip the world.** The handle folds the layers down flat, one behind another, until he looks from above | It is the same land |
| 19 Fix the label · 20 Weather signs · 21 A week of weather | None | |
| 22 Measure the weather | Known: carry. The nearer the rain cloud is to the gauge, the more goes in | More rain, more water in the gauge |
| 23 Equator and Poles | **New: spin the globe.** It turns slowly to the right place and settles. The Poles stay at the top and bottom | The Earth is round |
| 24 Hot and cold lands | None new. The view travels from the globe into each land | |
| 25 Dig down | **New: peel.** He peels back the grass, then the soil. Each layer lifts out towards him | Soil is under grass, and rock is under soil |
| 26 Soil | None. The handful comes out of the picture | |
| 27 Four rocks | None. The magnifying glass is already his | |
| 28 Testing rocks | None. The drop and the coin are already his | |
| 29 How a fossil is made | Known: peel, backwards. He lays the mud on, layer by layer | Mud covers the shell |
| 30 The fossil's story | None | |
| 31 Shadows | Known: pull the Sun, from side to side. The shadow swings as he moves it | A shadow is on the other side from the Sun |
| 32 Shadows through the day | Known: pull the Sun along its arc. This is the slider the script asks for | High Sun, short shadow |

The games use only movements he already knows.

## 6. When he gets to do it

A movement appears in three places, and it feels like part of the story, never like an extra button.

1. **Ollie shows it**, in the scene, with the paper hand. He always sees a new movement before it is asked for.
2. **His first go**, when that stage's first go is the same movement. No star, as now.
3. **After a right answer about that same fact**, now and then. The world stays as it is, and the card gives one short line, such as "Take the cloud to the tree." He does it, he hears the one line it teaches, and the next question grows out of what he just made. After swiping, for example, the cloud blows to the sea, and the next question is there.

How often: after his first right answer about the fact in a sitting, then never within five questions of the last one, and at most three times in a sitting. Never after a miss.

**It is never scored.** No star, no miss, no `Stars` call, no ladder call. There is no wrong way to do it.

**Things come out of the picture** only when they matter: a cloud he has caught, leaves in the wind, the Sun when he pulls it up, a peeled layer, the thing he has found. One thing at a time (the leaves count as one). It lifts, its shadow grows, it comes over the frame, then it goes back to its place or blows away.

## 7. The lines

| Stage | Ollie, in the scene | His card | What he hears after |
|---|---|---|---|
| 1 | "I catch the cloud." · "I take it to the tree." | "Catch the cloud." then "Take it to the tree." | "Rain falls from the cloud." |
| 2 | "I swipe. Now it is windy." | "Swipe to make wind." | "The wind moves the tree." |
| 4 | "I move the cloud away." | "Move the cloud away." | "The Sun warms the ice. It melts." |
| 5 | "I pull the Sun down." | "Pull the Sun down." or "Pull the Sun up." | "Now it is night." or "Now it is day." |
| 6 | "I pull the tab." | "Pull the tab." | "It is the same tree." |
| 7 | "I wipe the fog." | "Wipe the fog." | "Fog hides things far away." |
| 8 | "I swipe the autumn tree." | "Swipe to make wind." | "The leaves fall in autumn." |
| 9 | "I go round the ring." | "Go round the ring." | The season's name as he reaches each tree |
| 11 | "I pull the Sun across." | "Pull the Sun across." | "Summer days are long." or "Winter days are short." |

- **Stage 1:** scene rows 7 to 9 become "I catch the cloud." · "I take it to the tree." · "Now it rains." His first go is the two cards above, one after the other, then "Yes! It is raining."
- **Stage 2:** the line goes in place of "Now it is windy."
- **Stage 4:** a new row after "The ice is melting." The rest of the scene stays, and so does the Sun he puts in the sky.
- **Stage 5:** the line takes the place of "I press the Sun. It goes down." His first go says "Pull the Sun down. Make it night." The line "Never look straight at the Sun." stays, every time.
- **Stage 6:** the line comes just before "The leaves are gone."
- **Stage 7:** the line comes just before "Now I can see far."
- **Stage 8:** a new row at the end of the autumn part.
- **Stage 9:** a new row after "Then spring again."
- **Stage 11:** a new row after "Summer days are long." and another after "Winter days are short."
- **Stages 13 to 32:** the scenes in `SCRIPT-3.md` keep their lines. Where a new movement needs one, Ollie says "I" and the action ("I pull the mountain up.", "I follow the river.", "I spin the Earth.", "I peel back the grass."). His card says the same without "I".
- Count the beads again wherever a row was added.

## 8. Made for him

- **A tap always does it too.** Tap the cloud and it goes to the tree. Tap the Sun and it goes down. He never has to drag or swipe.
- **Drags are generous.** He may start up to 60 pixels from the thing. If he lets go halfway, it waits there, and he can pick it up again. Nothing springs back or starts again.
- **Moving things wait for him.** The cloud drifts slowly, slows down after 11 seconds and stops at 14.
- **If he does nothing** for 12 seconds, the line is said once more and the thing pulses. After 12 more, the world does it by itself, he hears the line, and play goes on. That is fine and nobody mentions it.
- **One thing moves a lot at a time.** The rest is still, or only sways.
- **No surprises.** Nothing flies at him quickly, nothing flashes, and nothing covers the card or the answers. The lightning rule in `SCRIPT-2.md` stays.
- **Calm mode** (`prefers-reduced-motion`): layers don't slide apart, nothing leaves the frame, and pictures fade gently from one to the next. Every movement still works, by tap.
- **Sound:** soft paper sounds made the way the demo makes them, quiet, and only for what he does himself. They keep to the hub's sound setting.

## 9. The order to work in

**If you are in the middle of `SCRIPT-3.md`**, finish the phase you are on, push it, and stop there. Then do this.

1. **Part 1: the new world, and stages 1 to 3.** Layers, camera, springs, moving from question to question, the pop-up opening, catch and carry, swipe. Commit and push. **Then stop and tell Kas.** He and his son try it before the rest is built.
2. **Part 2: stages 4 to 12** and Dress the tree, when Kas says go.
3. **Part 3:** any stages from 13 on that are already built, then the rest of `SCRIPT-3.md`, made this way from the start.

Until part 2 is done, stages 4 to 12 must still work, on the new layers or on the old picture. Going between stages 3 and 4 must not look broken.

The movement code goes in its own file, `motion.js`, with each hand movement in `hands.js`. No file grows past about 400 lines. Change only `science/living-earth.html` and files inside `science/living-earth/`.

## 10. Before you hand it back

- `node tools/check-game.mjs science/living-earth.html` and `node tools/check-all.mjs` pass.
- Played at 1366×650, 1180×820 and 820×1180 with no console errors: once with drags, once with taps only, once in calm mode, and once doing nothing at all.
- Twelve questions in a row, watching only the joins. The world never empties, never jumps, never goes back to the whole picture in between, and no edge of paper shows.
- Every tap area still sits on its thing, in every place, after the camera has moved.
- Scores are the same as before: one `Stars` call for each question, none for a hand movement.
- Give back only the branch name and a short list of anything different from this script. No screenshots.
