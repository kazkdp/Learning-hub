# Living Things: Plants, Year 1 (lessons 7 to 12b)

Written by Claude, 24 Dec 2026, for ChatGPT to paint, build and test. It replaces `YEAR-1.md` and every earlier script for the Plants chapter. `SCRIPT-RECEPTION.md` sections 2 (how we teach) and 5 (how every lesson runs) are the rules here too. Read them first: this file only says what is new.

**The idea in one line:** he does more with his own hands. He pulls the Sun up, opens the greenhouse, lifts the soil, opens a tomato, turns the year and sorts things into trays.

## 1. The job

1. Build the paper moves (section 3) and the new kinds of question (section 4) as parts that any lesson can use.
2. Build the eight lessons exactly as written.
3. Use the same garden, the same lesson player and the same look as lessons 1 to 6. Those six lessons must keep working exactly as they do now.
4. Put Plants on the route. The old Animals lessons stay hidden until they are written again: in `game.js` leave `animals` out of the chapters and the route order, and set `parked: 'y2'`. Keep `ch-animals.js`, because the curriculum file reads it.
5. Tidy up. `reception.js` becomes the page for any chapter. Lessons are found by their stage id, not by a number. The two lists of Reception question ids inside `player.js` (`largeCards`, `tagPlaces`) become `large` and `tagAt` on the questions themselves.
6. Then delete what nothing loads any more: `workshop.js`, `year-one.js`, `year-one.css`, `field-art.js`, `YEAR-1.md`, `check-year-one.mjs`, and the old pictures in `art/` that no page or script uses.

`ch-plants.js` is already up to date, with the new stage `living-or-not`. Don't change its ids or names.

Change only `science/living-things.html` and files inside `science/living-things/`.

## 2. Places

Everything grows out of the garden and goes back into it. Two places are reached by turning a big paper page, the way we go to the shore: the greenhouse and the wood.

| View | What it is | Used in |
|---|---|---|
| `garden`, `top`, `ground`, `grass`, `tree`, `bed`, `pot` | as in lessons 1 to 6 | all |
| `lawn` | new painting, grows out of `grass`: short grass in front, a low green hill behind, a good strip of sky for the Sun | 7 |
| `house` | new painting: a small white paper greenhouse with two sliding doors, one shelf inside with room for three pots | 8 |
| `patch` | new painting, grows out of `bed`: a strip of ground with a closed front of grass and soil (the flap), room for one tall plant | 10 |
| `wood` | new painting: a path through a gate, an oak at the left, a horse chestnut in the middle, a holly at the right, all in late summer | 9, 12 |
| `oak`, `chestnut`, `holly` | one big branch of that tree, close, growing out of the tree in `wood` | 9 |
| `branches` | three branches hanging side by side on one thread, with space between | 9 |
| `apple` | window in the garden painting that shows the whole apple tree, down to its foot | 11 |
| `blossom` | an apple branch with open flowers and young leaves, close | 11 |
| `veg` | new painting, grows out of the garden: a vegetable patch with a wooden bench in front | 11b |
| `year` | the oak on a round paper wheel; later two trees side by side with one wheel under them | 12 |
| `pots` | two cut-open pots side by side on the bench, made like the cut-open pot in lesson 4 | 12b |

The garden itself is always summer. Only `year` shows other times of year. `blossom` is a close picture on its own, so it says nothing about the garden.

## 3. The paper moves

Kas's three pictures in `art-brief/paper-moves/` show the style: thick cream card, clean cut edges, brass pins, soft real shadows. Copy the way they are *made*. Leave out the printed words and arrows ("PULL", "TWIST TO OPEN"), because he shouldn't need to read.

**One new move in a lesson, and each one is used because the movement itself shows the idea.**

| Move | Lesson | What it shows |
|---|---|---|
| `tab`: a paper tab in a slot | 7 | the Sun comes up and the flowers open |
| `doors`: two doors slide apart | 8 | what grows inside a greenhouse |
| `swing`: a branch swings aside on a brass pin | 9 | what grows behind the leaves |
| `flap`: a front of soil folds down | 10, and again in 11 | what is under the ground |
| `path`: a small thing goes along a line, part by part | 11 | how trunk, branch and leaf are joined |
| `halves`: two halves slide apart | 11b | what is inside a fruit |
| `wheel`: a round wheel with a scalloped edge | 12 | one year goes round and starts again |

Build them once in `moves.js`, as plain parts with nothing about daisies or oaks in them.

**The same for every move**

- **One handle he learns once:** a cream paper tab with a half-moon cut out for the thumb. It looks the same everywhere. The wheel has it on its edge.
- **Two ways, always:** drag it, or just tap it. A tap moves it to the next stop. Enter and Space do the same.
- The paper follows his finger with no delay, then settles on the nearest stop with the soft click from `kit/feel.js`. It never needs speed or exactness.
- The handle is at least 64 pixels each way, never under the strip and never at the screen's edge.
- It can go back as well as forward, unless the script says the thing can't (seeds that have flown).
- Real layers: the piece behind is painted whole, the front casts a shadow on it, and nothing fades in from nowhere.
- Ollie always shows it once before he does it, with the same handle.
- Moving a handle to look is never a mistake. Only an answer can be a miss.
- **Calm mode:** no sliding. A tap melts one still picture into the next.

## 4. New kinds of question

The kinds from lessons 1 to 6 stay: `find`, `tag`, `make`, `cards`, `next`, `new`, `gone`. These are new:

| Kind | What he does |
|---|---|
| `look` | Something is hidden. He opens or moves things until he finds it, then taps it. Opening the "wrong" one is fine: he sees what is there and goes on looking. Only tapping a wrong thing is a miss |
| `build` | Three parts lie beside a faint paper outline. He puts each one where it goes (drag, or tap the part and then the place). When the last one is in, the plant stands up whole |
| `sort` | Two paper trays. Four things come one at a time, and he puts each into a tray |
| `order` | Three cards and three places on a path. He puts them in order. The first card is already there |
| `turn` | He turns the wheel and taps the tree when it looks the way the card says |

**`sort`, exactly**

- Each tray has a picture sign and a short label. Tapping a tray's sign says its label.
- One thing at a time stands in the middle, big. Its name is said once: "Snail."
- Right: it slides into the tray with a soft click and stays there to be seen. Wrong: the yellow strip gives the tip and the thing goes back to the middle. After a second miss on the same thing the right tray gets the amber ring.
- The whole round is one question: a win if all four went right first time.
- The four things come in a new order each time, never more than two in a row for the same tray.
- **Before the very first sort of a lesson Ollie puts two things in, one for each tray,** and says the lines in the arrivals table. Those two may come back in the round.
- End: both trays are shown full for two quiet seconds, then the right line.

**`build` and `order`:** a wrong place gives the tip and the part goes back. The whole thing is one question. A part that is right stays.

**Two choices only** are allowed in steps 2 and 3 when the picture has just two trees side by side (lesson 12), and nowhere else.

**Help** is the same everywhere: after 12 quiet seconds the question is said again and all the choices pulse alike. The amber ring comes only after another 12 seconds, or after a second miss.

## 5. True facts (keep to these)

- Daisy: white petals round a yellow middle, small spoon-shaped leaves flat on the ground. Dandelion: yellow all over, a bare hollow stalk, leaves with a zigzag edge flat on the ground. Both close in the evening and open in the light.
- Dandelion seeds form a white fluffy ball. Each seed has its own little parachute.
- Meadow buttercup: five shiny yellow petals, thin branching stalks.
- Lavender: many thin upright stems with small purple flowers, narrow grey-green leaves. Sunflower: one thick stem, wide leaves, a big brown middle with yellow petals round it. Rose: thorns on a woody stem.
- English oak: leaves with wavy, rounded edges. Acorns sit in small cups on long stalks. Horse chestnut: one leaf has five long parts that meet at one stalk. Conkers are shiny brown and grow in a green case with short spikes. Holly: thick dark green leaves with sharp points, red berries in small bunches close to the twig.
- An acorn stays in the soil. The root comes first, then the shoot.
- Dandelion: one long thick root. Sunflower: a main root with many side roots. Poppy: a thin hairy stem, four red petals.
- A tree has roots, a trunk, branches, leaves and flowers. The trunk is its stem.
- A tomato is a fruit with small flat seeds inside. A pea pod is a fruit and the peas are its seeds, all joined along one side. A carrot is a root. Lettuce is leaves.
- Oak and birch lose all their leaves every year. Holly and Scots pine keep green leaves all year; they do drop old ones, so never say "never loses a leaf". Pine leaves are needles, in pairs. A birch has white bark with dark marks.
- A bare tree is living. A still snail is living. A toy that moves is not.
- Don't use wood, shells, picked flowers, dry leaves or a loose seed in the living and not living questions. They were living once, and that comes in Year 2.

---

## 6. Lesson 7 · `wild-flowers` · Wild flowers nearby

**He learns:** daisy, dandelion, later buttercup. They open in the light. **New:** daisy (he saw one in a pot), dandelion. **Move:** `tab`, the Sun.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` to `lawn` | The view glides down to the grass | "Here is the grass." |
| 2 | `lawn` | One daisy lifts a little. *Tag* "daisy" | "This is a daisy." |
| 3 | `lawn` | Its petals spread, its middle warms | "White petals and a yellow middle." |
| 4 | `lawn` | A dandelion lifts. *Tag* "dandelion" | "This is a dandelion." |
| 5 | `lawn` | It turns to the light | "It is yellow all over." |
| 6 | `lawn` | The Sun sinks behind the hill. The light dims. Both flowers close, slowly | "The Sun goes down. The flowers close." |
| 7 | `lawn` | Ollie's hand pulls the tab. The Sun comes up, the light comes back, both open | "I pull the Sun up. They open." |

**His go:** it is evening again. "Pull the Sun up." After: "Yes! They open in the light."

**First question:** `w-dandelion`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `w-dandelion` | 1 | find, `lawn` | Tap the dandelion. | dandelion | daisy | "It is yellow all over." | "Yes! The dandelion." |
| `w-daisy` | 1 | find, `lawn` | Tap the daisy. | daisy | dandelion | "It has white petals." | "Yes! The daisy." |
| `w-open` | 1 | make, `lawn` | It is dark. Make the flowers open. | Sun tab | watering can | "They open in the light." | "Yes! The light opens them." |
| `w-closed` | 1 | cards | Which daisy is closed? | closed daisy | open daisy | "Its petals are folded up." | "Yes! It is closed for the night." |
| `w-tag-daisy` | 1 | tag, `lawn` | Hang up the word: daisy. | daisy | dandelion | "It has white petals." | "Yes! Daisy." |
| `w-seeds` | 2 | make, `lawn` | Make the seeds fly. | fluffy seed ball | dandelion flower, daisy | "Look for the white, fluffy one." | "Yes! The seeds fly away." |
| `w-next` | 2 | next, `lawn` | A seed is in the soil. What comes next? | tiny zigzag leaves | fluffy seed ball, yellow flower | "It grows a little bit first." | "Yes! A new dandelion is growing." |
| `w-leaf` | 2 | find, `lawn` | Tap the dandelion leaf. | zigzag leaf | daisy leaf, blade of grass | "It has a zigzag edge." | "Yes! The dandelion leaf." |
| `w-tag-dandelion` | 2 | tag, `lawn` | Hang up the word: dandelion. | dandelion flower | daisy, blade of grass | "It is yellow all over." | "Yes! Dandelion." |
| `w-buttercup` | 3 | find, `lawn` | Tap the buttercup. | buttercup | dandelion, daisy | "It has five shiny petals." | "Yes! The buttercup." |
| `w-five` | 3 | cards | Which one has five petals? | buttercup | dandelion, daisy | "Count the petals." | "Yes! The buttercup has five petals." |
| `w-look` | 3 | look, `lawn` | Find the daisy. Move the grass. | daisy | dandelion, buttercup | "It has white petals." | "Yes! You found the daisy." |
| `w-tag-buttercup` | 3 | tag, `lawn` | Hang up the word: buttercup. | buttercup | dandelion, daisy | "It has five shiny petals." | "Yes! Buttercup." |
| `w-new` | 3 | new, `lawn` | Which one is new? | the new one | two others | "Look at each flower." | "Yes! The [name] is new." |

**Arrivals.** Seed ball: "This dandelion has seeds now." "They fly in the wind." Zigzag leaf: "This is a dandelion leaf. It has a zigzag edge." Buttercup: "This is a buttercup. It has five shiny petals."

After `w-seeds` one seed lands and goes into the soil, so `w-next` can follow it. In `w-five`, the three flowers are painted straight from above, and the five petals light up one by one after a right answer. In `w-look`, three tufts of long grass each hide one flower.

## 7. Lesson 8 · `garden-flowers` · Flowers people grow

**He learns:** people plant flowers. Lavender, sunflower, rose. **New:** greenhouse, lavender. **Move:** `doors`.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | page turns to `house` | The greenhouse, doors closed. *Tag* "greenhouse" | "This is a greenhouse." |
| 2 | `house` | Ollie's hand slides the doors apart | "I open the doors." |
| 3 | `house` | Three pots inside, one still empty | "People grow plants in here." |
| 4 | `house` | The lavender lifts. *Tag* "lavender" | "This is lavender." |
| 5 | `house` | Its small flowers sway | "It has lots of tiny purple flowers." |
| 6 | page turns to `bed` | Ollie's hand lowers the lavender, roots and all, into a hole. The soil closes | "I plant it in the garden." |

**His go:** the hole is open again and the lavender is in its pot. "Plant the lavender." After: "Yes! Now it grows here."

**First question:** `g-lavender`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `g-lavender` | 1 | find, `house` | Tap the lavender. | lavender | sunflower | "It has tiny purple flowers." | "Yes! The lavender." |
| `g-sunflower` | 1 | find, `house` | Tap the sunflower. | sunflower | lavender | "It has a big brown middle." | "Yes! The sunflower." |
| `g-plant-sunflower` | 1 | make, `bed` | Plant the sunflower. | sunflower to the hole | lavender | "It has one big flower." | "Yes! You planted the sunflower." |
| `g-tag-lavender` | 1 | tag, `house` | Hang up the word: lavender. | lavender | sunflower | "It has tiny purple flowers." | "Yes! Lavender." |
| `g-rose` | 2 | look, `house` | Open the doors. Find the rose. | rose | lavender, sunflower | "It has sharp thorns." | "Yes! The rose." |
| `g-thorns` | 2 | cards | Which stem has thorns? | rose stem | sunflower stem, lavender stem | "Thorns are sharp." | "Yes! The rose has thorns." |
| `g-plant-rose` | 2 | make, `bed` | Plant the rose. | rose to the hole | lavender, sunflower | "Look for the thorns." | "Yes! You planted the rose." |
| `g-water` | 2 | make, `bed` | Help the lavender grow. | watering can to the soil | stone, empty pot | "Plants need water." | "Yes! It needs water to grow." |
| `g-sort` | 3 | sort | Did we plant it? | We planted it: lavender, rose; It grew by itself: dandelion, buttercup | | "Think. Did we plant this one?" | "Yes! People plant some. Some grow by themselves." |
| `g-wild` | 3 | find, `bed` | Which one grew by itself? | dandelion | lavender, rose | "We did not plant it." | "Yes! The dandelion grew by itself." |
| `g-middle` | 3 | cards | Which one has a big brown middle? | sunflower | rose, daisy | "It is the biggest flower." | "Yes! The sunflower." |
| `g-tag-rose` | 3 | tag, `bed` | Hang up the word: rose. | rose | lavender, sunflower | "Look for the thorns." | "Yes! Rose." |
| `g-gone` | 3 | gone, `bed` | Which one has gone? | the one that left | two others | "Look at the space." | "Yes! The [name] has gone." |

**Arrivals.** Rose: "This is a rose. Its stem has sharp thorns." Before `g-sort`: "We planted the lavender. It goes here." "The dandelion grew by itself. It goes here." Before `g-wild`, seeds float in and a dandelion grows in the bed: "A seed landed here. We did not plant it."

Tray signs: a hand putting a plant into the soil; a dandelion in the grass with a flying seed.

**At the end, not scored:** "Choose one for your garden." Lavender, sunflower or rose. He plants it where he likes in the bed (three places), and that is where it stays.

## 8. Lesson 9 · `tree-names` · Names of trees

**He learns:** oak, horse chestnut, later holly, by their leaves and what grows on them. **New:** oak, acorn, horse chestnut. **Move:** `swing`.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | page turns to `wood` | The trees. The holly stays faded | "Here are two big trees." |
| 2 | `oak` | A branch comes close, out of the tree. *Tag* "oak" | "This is an oak." |
| 3 | `oak` | One leaf lifts. Light runs along its edge | "Its leaves have wavy edges." |
| 4 | `oak` | Ollie's hand swings the leafy twig aside | "I move the leaves." |
| 5 | `oak` | An acorn hangs there. *Tag* "acorn" | "This is an acorn. It grows on the oak." |
| 6 | `chestnut` | The other tree's branch comes close. *Tag* "horse chestnut" | "This is a horse chestnut." |
| 7 | `chestnut` | The five parts light up one by one | "One leaf has five long parts." |

**His go:** back at the oak, leaves closed. "Move the leaves." After: "Yes! There is an acorn."

**First question:** `t-acorn`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `t-acorn` | 1 | find, `oak` | Tap the acorn. | acorn | oak leaf | "It sits in a little cup." | "Yes! The acorn." |
| `t-oak-leaf` | 1 | cards | Which leaf is from the oak? | oak leaf | horse chestnut leaf | "It has wavy edges." | "Yes! The oak leaf." |
| `t-chestnut-leaf` | 1 | cards | Which leaf is from the horse chestnut? | horse chestnut leaf | oak leaf | "It has five long parts." | "Yes! The horse chestnut leaf." |
| `t-oak-home` | 1 | make, `branches` | Put the leaf back on its tree. | oak leaf to the oak branch | horse chestnut branch | "Look for more wavy edges." | "Yes! It is from the oak." |
| `t-tag-oak` | 1 | tag, `branches` | Hang up the word: oak. | oak branch | horse chestnut branch | "Look for the wavy leaves." | "Yes! Oak." |
| `t-conker` | 2 | look, `branches` | Find the conker. Move the leaves. | conker | acorn, apple | "It is shiny and brown." | "Yes! You found the conker." |
| `t-conker-home` | 2 | make, `branches` | Where did the conker grow? | conker to the horse chestnut branch | oak branch, apple branch | "Look for the leaf with five parts." | "Yes! On the horse chestnut." |
| `t-five` | 2 | cards | Which leaf has five long parts? | horse chestnut leaf | oak leaf, apple leaf | "Count the long parts." | "Yes! The horse chestnut leaf." |
| `t-acorn-next` | 2 | next, `ground` | The acorn is in the soil. What comes next? | small shoot | big oak, conker | "It grows a little bit first." | "Yes! A tiny oak is growing." |
| `t-holly` | 3 | find, `branches` | Tap the holly. | holly branch | oak branch, horse chestnut branch | "Its leaves have sharp points." | "Yes! The holly." |
| `t-holly-home` | 3 | make, `branches` | Put the leaf back on its tree. | holly leaf to the holly branch | oak branch, horse chestnut branch | "Look for the sharp points." | "Yes! It is from the holly." |
| `t-sort` | 3 | sort | Which tree is it from? | Oak: oak leaf, acorn; Holly: holly leaf, red berries | | "Look at the branch on the tray." | "Yes! Now they are all sorted." |
| `t-tag-holly` | 3 | tag, `branches` | Hang up the word: holly. | holly branch | oak branch, horse chestnut branch | "Its leaves have sharp points." | "Yes! Holly." |
| `t-gone` | 3 | gone, `branches` | Which one has gone? | the one that left | two others | "Look at the space." | "Yes! The [name] has gone." |

**Arrivals.** Conker (Ollie swings the leaves and the green case opens): "This is a conker. It grows on the horse chestnut." Holly: "This is a holly. Its leaves have sharp points." Then: "The red berries are not food for people." Before `t-sort`: "The oak leaf goes here." "The holly leaf goes here."

Each tray's sign is a small branch of that tree.

## 9. Lesson 10 · `roots-stems` · Roots and stems

**He learns:** every plant here has roots and a stem. **New:** stem. He met *root* in lesson 4. **Move:** `flap`.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` | His plant | "Here is your plant." |
| 2 | `ground` to `top` | Light runs up the stem from the soil. *Tag* "stem" | "This is the stem." |
| 3 | `top` | The light reaches a leaf and a flower | "It goes up to the leaves and flowers." |
| 4 | `patch` | A sunflower. The soil is closed | "Here is a sunflower." |
| 5 | `patch` | Ollie's hand folds the soil down | "I open the soil." |
| 6 | `patch` | The roots are there. *Tag* "roots" | "These are the roots." |
| 7 | `patch` | Wind. The flower leans over and back, the roots stay still | "The roots hold the plant in the soil." |

**His go:** the soil is closed. "Open the soil." After: "Yes! There are the roots."

**First question:** `r-roots`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `r-roots` | 1 | find, `patch` | Tap the roots. | roots | leaf | "They are under the soil." | "Yes! The roots." |
| `r-stem` | 1 | find, `patch` | Tap the stem. | stem | flower | "It holds the flower up." | "Yes! The stem." |
| `r-build` | 1 | build, `patch` | Put the sunflower together. | roots, stem with leaves, flower | | "The roots go in the soil." | "Yes! Roots, stem and flower." |
| `r-tag-stem` | 1 | tag, `patch` | Hang up the word: stem. | stem | roots | "It goes up from the soil." | "Yes! Stem." |
| `r-bean-stem` | 2 | find, `ground` | Tap the stem. | bean stem | cane, leaf | "It winds round the cane." | "Yes! The stem winds round the cane." |
| `r-long` | 2 | cards | Which root is from the dandelion? | one long root | sunflower roots, bean roots | "It is one long root." | "Yes! One long root." |
| `r-find-roots` | 2 | make, `patch` | Show me the dandelion's roots. | soil flap | leaf, flower | "They are under the soil." | "Yes! There is the long root." |
| `r-build-dandelion` | 2 | build, `patch` | Put the dandelion together. | long root, leaves, stalk with flower | | "The root goes in the soil." | "Yes! Root, leaves and flower." |
| `r-tag-roots` | 2 | tag, `patch` | Hang up the word: roots. | roots | stem, leaf | "They are under the soil." | "Yes! Roots." |
| `r-poppy-stem` | 3 | find, `patch` | Tap the poppy's stem. | stem | roots, flower | "It is thin and hairy." | "Yes! The poppy's stem." |
| `r-hold` | 3 | find, `patch` | Which part holds the plant in the soil? | roots | stem, flower | "It is under the ground." | "Yes! The roots hold it." |
| `r-missing` | 3 | cards | One part is missing. Which one? | roots | leaf, flower | "Look under the soil." | "Yes! Now it has roots." |
| `r-sort` | 3 | sort | Where does each part grow? | Under the soil: sunflower roots, dandelion root; Above the soil: leaf, flower | | "Is it under the ground?" | "Yes! Roots below. The rest above." |
| `r-build-poppy` | 3 | build, `patch` | Put the poppy together. | roots, stem with leaves, flower | | "The roots go in the soil." | "Yes! Roots, stem and flower." |

**Arrivals.** Dandelion: "This is a dandelion. It has one long root." Poppy: "This is a poppy. Its stem is thin and hairy." Before `r-sort`: "Roots grow under the soil." "Leaves grow above the soil."

The two trays of `r-sort` are the ground itself: the upper half of the picture and the opened soil. In `r-missing` the flap is open, the plant stands there without roots, and after a right answer the roots go into place.

## 10. Lesson 11 · `plant-tree` · Flowers, leaves and trunks

**He learns:** a tree is a plant too, with the same parts, only big. **New:** trunk, branch. **Move:** `path`, with the snail he knows.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` to `apple` | The whole apple tree | "A tree is a plant, too." |
| 2 | `apple` | Light runs up the trunk. *Tag* "trunk" | "This is the trunk." |
| 3 | `apple` | The trunk stays lit | "The trunk is the stem of a tree." |
| 4 | `apple` | Light runs along one branch. *Tag* "branch" | "This is a branch." |
| 5 | `apple` | Leaves on it stir | "Leaves grow on the branches." |
| 6 | `apple` | Ollie's hand takes the snail up the trunk, along the branch, to a leaf | "I take the snail up to a leaf." |

**His go:** the snail is at the foot of the tree. "Take the snail up to a leaf." After: "Yes! Trunk, branch, leaf." Each word is said as the snail gets there.

**First question:** `p-branch`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `p-branch` | 1 | find, `apple` | Tap a branch. | any branch | trunk | "It grows out of the trunk." | "Yes! A branch." |
| `p-trunk` | 1 | find, `apple` | Tap the trunk. | trunk | branch | "It is the thickest part." | "Yes! The trunk." |
| `p-snail` | 1 | make, `apple` | Take the snail to a branch. | snail to a branch | trunk | "Go up the trunk first." | "Yes! The snail is on a branch." |
| `p-tag-trunk` | 1 | tag, `apple` | Hang up the word: trunk. | trunk | branch | "It goes up from the ground." | "Yes! Trunk." |
| `p-roots` | 2 | make, `apple` | Show me the tree's roots. | soil flap | trunk, leaves | "They are under the soil." | "Yes! A tree has roots, too." |
| `p-blossom` | 2 | find, `blossom` | Tap the blossom. | blossom | leaf, branch | "Blossom is flowers on a tree." | "Yes! The blossom." |
| `p-bee` | 2 | make, `blossom` | Where does the bee drink? | bee to the blossom | leaf, branch | "It drinks from a flower." | "Yes! It drinks from the blossom." |
| `p-build` | 2 | build, `apple` | Put the tree together. | roots, trunk, branches with leaves | | "The roots go in the soil." | "Yes! Roots, trunk and branches." |
| `p-tree-stem` | 2 | cards | Which one is the stem of a tree? | trunk | branch, tree roots | "It is the thickest part." | "Yes! The trunk is its stem." |
| `p-bend` | 3 | find, `patch` | Which one bends in the wind? | sunflower stem | apple trunk, oak trunk | "It is thin and green." | "Yes! The stem bends." |
| `p-has-trunk` | 3 | cards | Which one has a trunk? | oak | sunflower, bean plant | "It is a tree." | "Yes! The oak has a trunk." |
| `p-sort` | 3 | sort | Does it have a trunk? | Trunk: apple tree, oak; No trunk: daisy, sunflower | | "Is it a tree?" | "Yes! Trees have a trunk." |
| `p-same` | 3 | make, `apple` | Where does this leaf grow? | apple leaf to a branch | trunk, tree roots | "Leaves grow on the branches." | "Yes! On a branch." |
| `p-tag-branch` | 3 | tag, `apple` | Hang up the word: branch. | branch | trunk, leaf | "It grows out of the trunk." | "Yes! Branch." |

**Arrivals.** Tree roots (Ollie folds the soil down): "A tree has roots, too." Blossom: "These are flowers on an apple tree." "They are called blossom." Wind: "The wind blows. This stem bends." "The trunk stays still." Before `p-sort`: "The apple tree has a trunk." "The daisy has no trunk."

In `p-bend` the wind blows again after a right answer. The things in `p-sort` are all painted as whole plants, with nothing cut off.

## 11. Lesson 11b · `food-parts` · Fruit, seeds and parts we eat

**He learns:** a fruit has seeds inside. We also eat roots and leaves. **New:** tomato, fruit. **Move:** `halves`.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` to `veg` | The vegetable patch | "People grow food here." |
| 2 | `veg` | One tomato swings on its plant. *Tag* "tomato" | "This is a tomato." |
| 3 | `veg` | A tomato lies on the bench with a thin cut line | "A grown-up cut this one." |
| 4 | `veg` | Ollie's hand slides the halves apart | "I open it." |
| 5 | `veg` | The seeds light up. *Tag* "seeds" | "There are seeds inside." |
| 6 | `veg` | Both halves rest open. *Tag* "fruit" | "A tomato is a fruit." |

**His go:** the tomato is closed. "Open the tomato." After: "Yes! There are seeds inside."

**First question:** `f-seeds`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `f-seeds` | 1 | find, `veg` | Tap the seeds. | tomato seeds | red skin | "They are small and flat." | "Yes! The seeds." |
| `f-open` | 1 | make, `veg` | Open the fruit. | tomato | tomato leaf | "It is round and red." | "Yes! A fruit has seeds inside." |
| `f-home` | 1 | make, `veg` | Where does this seed go? | seed to inside the tomato | tomato leaf | "Look for more seeds." | "Yes! Inside the fruit." |
| `f-tag-fruit` | 1 | tag, `veg` | Hang up the word: fruit. | tomato | tomato leaf | "It has seeds inside." | "Yes! Fruit." |
| `f-peas` | 2 | find, `veg` | Tap the seeds. | peas | pod, pea leaf | "They are round, in a row." | "Yes! The peas are seeds." |
| `f-look` | 2 | look, `veg` | Find the peas. Open one. | peas | tomato seeds, apple pips | "They are round and green." | "Yes! The peas were in the pod." |
| `f-which-seed` | 2 | cards | Which seed is from the pea pod? | pea | tomato seed, bean seed | "It is round and green." | "Yes! The pea." |
| `f-pea-next` | 2 | next, `ground` | A pea is in the soil. What comes next? | small shoot | pea pod, tall pea plant | "It grows a little bit first." | "Yes! A pea plant is growing." |
| `f-pull` | 3 | make, `veg` | We eat this root. Pull it up. | carrot | lettuce, tomato | "It grows under the soil." | "Yes! A carrot is a root." |
| `f-leaves` | 3 | find, `veg` | Which one has leaves we eat? | lettuce | carrot, tomato | "It has big green leaves." | "Yes! We eat lettuce leaves." |
| `f-sort` | 3 | sort | Are there seeds inside? | Seeds inside: tomato, pea pod; No seeds inside: carrot, lettuce | | "Think. What was inside?" | "Yes! The fruits have seeds inside." |
| `f-root-card` | 3 | cards | Which food is a root? | carrot | tomato, lettuce | "It grows under the soil." | "Yes! The carrot." |
| `f-tag-root` | 3 | tag, `veg` | Hang up the word: root. | carrot root | carrot leaves, lettuce | "It grows under the soil." | "Yes! Root." |

**Arrivals.** Pea pod (Ollie opens it along its seam): "This is a pea pod. It is a fruit." "The peas are its seeds." Carrot (Ollie pulls it up by its leaves): "This is a carrot. We eat the root." Lettuce: "This is lettuce. We eat the leaves." Before `f-sort`, both opened: "The tomato has seeds inside." "The carrot has no seeds inside."

In `f-sort` each thing opens as it lands in its tray, so he can see that it is true. In `f-look`, a closed pod, tomato and apple lie on the bench. Nothing shows a knife.

## 12. Lesson 12 · `tree-year` · Trees through the year

**He learns:** some trees lose all their leaves every year, and some stay green. **New:** the wheel of one year, later evergreen and deciduous. **Move:** `wheel`.

The oak stands on the wheel in the same place, the same size, with the same branches every time. Only its leaves, the grass and the light change. Four stops: green leaves; brown leaves, some falling; no leaves; small new leaves. Then green again.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `wood` to `year` | The oak, green. The wheel slides in under it | "Here is the oak. Its leaves are green." |
| 2 | `year` | The wheel's edge lights up once, all the way round. *Tag* "one year" | "This wheel shows one year." |
| 3 | `year` | Ollie's hand turns it one stop. The leaves go brown, some fall | "The leaves go brown and fall." |
| 4 | `year` | One stop. Bare | "Now the oak has no leaves." |
| 5 | `year` | One stop. Small new leaves open | "New leaves grow." |
| 6 | `year` | One stop. Green | "It is green again. That was one year." |

**His go:** the oak is green. "Turn the wheel all the way round." After: "Yes! That was one year." There are no lines at the stops, so he can look.

**First question:** `y-bare`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `y-bare` | 1 | cards | Which oak has no leaves? | bare oak | green oak | "Look at the branches." | "Yes! It has no leaves." |
| `y-turn-bare` | 1 | turn, `year` | Turn the wheel. Tap the oak with no leaves. | bare oak | brown oak | "Keep turning. Look at the branches." | "Yes! No leaves now." |
| `y-next-bare` | 1 | next, `year` | The leaves are falling. What comes next? | bare oak | green oak | "All the leaves fall." | "Yes! Now it has no leaves." |
| `y-next-new` | 1 | next, `year` | The oak has no leaves. What comes next? | small new leaves | brown leaves | "They are small and light green." | "Yes! New leaves grow." |
| `y-kept` | 2 | find, `year` | Which tree still has its leaves? | holly | oak | "Look for the green one." | "Yes! The holly is still green." |
| `y-order` | 2 | order | What happens to the oak? Put them in order. | green oak, brown oak, bare oak | | "The leaves go brown before they fall." | "Yes! Green, brown, no leaves." |
| `y-evergreen` | 2 | turn, `year` | Turn the wheel. Tap the evergreen tree. | holly | oak | "It stays green all year." | "Yes! The holly is evergreen." |
| `y-tag-evergreen` | 2 | tag, `year` | Hang up the word: evergreen. | holly | oak | "It is green all year." | "Yes! Evergreen." |
| `y-pine` | 3 | turn, `year` | Turn the wheel. Which tree is evergreen? | pine | birch | "Look when the birch is bare." | "Yes! The pine is evergreen." |
| `y-birch` | 3 | turn, `year` | Turn the wheel. Which tree loses its leaves? | birch | pine | "Look for bare branches." | "Yes! The birch is deciduous." |
| `y-order-new` | 3 | order | What happens next? Put them in order. | bare oak, new leaves, green oak | | "New leaves are small at first." | "Yes! The leaves grew again." |
| `y-tag-deciduous` | 3 | tag, `year` | Hang up the word: deciduous. | birch | pine | "It loses all its leaves." | "Yes! Deciduous." |
| `y-sort` | 3 | sort | Does it stay green all year? | Evergreen: holly, pine; Deciduous: oak, birch | | "Think. Did it lose its leaves?" | "Yes! Some stay green. Some lose their leaves." |

**Arrivals.** Holly, beside the oak on one wheel (Ollie turns to the bare oak): "The oak has no leaves. The holly is still green." "It is green all year. It is evergreen." Oak: "The oak loses all its leaves every year." "It is called deciduous." Birch: "This is a birch. Its trunk is white." Pine: "This is a pine. Its leaves are thin needles." Before `y-sort`: "The holly goes here. It is evergreen." "The oak goes here. It is deciduous."

- Where two trees stand side by side, one wheel turns both, so they are always at the same time of year.
- `y-pine` and `y-birch` start with both trees green, so he has to turn the wheel to find out. If he answers before he has turned it, that counts like any answer.
- In `y-sort` each thing in the middle is the whole tree, green. When it lands in its tray it turns to the bare stop, so he can see.
- Change of day, month or season is never named to him. The Grown-ups page may say spring, summer, autumn and winter.

## 13. Lesson 12b · `living-or-not` · Living or not living

**He learns:** living things grow. A stone, a pot and a toy don't. **New:** living, not living. **Move:** none that is new. He sorts, and he does a real test.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` to `pots` | A bean seed drops into one pot, a stone into the other | "Here is a seed. Here is a stone." |
| 2 | `pots` | Ollie's hand waters one, then the other | "I give them both water." |
| 3 | `pots` | The Sun crosses the sky three times | "The days go by." |
| 4 | `pots` | Root, shoot and two leaves grow. The stone lies there | "The plant grew." |
| 5 | `pots` | The stone's pot is lit, quite still for two seconds | "The stone did not grow." |
| 6 | `pots` | *Tag* "living" on the plant | "A plant is living." |
| 7 | `pots` | *Tag* "not living" on the stone | "A stone is not living." |

**His go:** two new pots, dry. "Give them both water." He waters one, then the other. The days go by. After: "Yes! Only the plant grew."

**First question:** `v-stone`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `v-stone` | 1 | find, `pots` | Which one is not living? | stone | bean plant | "It did not grow." | "Yes! The stone is not living." |
| `v-plant` | 1 | find, `pots` | Which one is living? | bean plant | stone | "It grew." | "Yes! The plant is living." |
| `v-water` | 1 | make, `pots` | Water the one that will grow. | watering can to the seed's pot | the stone's pot | "A stone does not grow." | "Yes! The plant is growing." |
| `v-tag-living` | 1 | tag, `pots` | Hang up the word: living. | bean plant | stone | "It grew." | "Yes! Living." |
| `v-snail` | 2 | cards | Which one is living? | snail | stone, toy car | "It eats and it grows." | "Yes! The snail is living." |
| `v-car` | 2 | cards | Which one is not living? | toy car | snail, daisy | "It does not eat or grow." | "Yes! The toy car is not living." |
| `v-eats` | 2 | make, `ground` | Who eats the leaf? | leaf to the snail | stone, toy car | "Living things need food." | "Yes! The snail eats it." |
| `v-sort` | 2 | sort | Is it living? | Living: bean plant, snail; Not living: stone, toy car | | "Does it grow?" | "Yes! Living things grow." |
| `v-oak` | 3 | cards | Which one is living? | bare oak | watering can, toy car | "New leaves will grow on it." | "Yes! The oak is living." |
| `v-robin` | 3 | cards | Which robin is living? | robin | tin robin with a key, plastic robin | "A living robin eats and grows." | "Yes! This robin is living." |
| `v-find` | 3 | find, `ground` | Find something that is not living. | watering can | snail, sunflower | "It does not eat or grow." | "Yes! The watering can is not living." |
| `v-tag-not` | 3 | tag, `ground` | Hang up the words: not living. | toy car | ladybird, bean plant | "It does not eat or grow." | "Yes! Not living." |
| `v-sort-big` | 3 | sort | Is it living? | Living: robin, bare oak; Not living: tin robin, watering can | | "Does it eat or grow?" | "Yes! You sorted them all." |

**Arrivals.** Snail (quite still in its shell): "This snail is very still. It is living." Then it comes out and eats: "It eats and it grows." Toy car (Ollie pushes it): "This car moves when I push it." "It does not eat or grow. It is not living." Bare oak: "This oak has no leaves now. It is living." "New leaves will grow." Before `v-sort`: "The plant is living. It goes here." "The stone is not living. It goes here."

- Tray signs: the bean plant with two leaves; the stone.
- `v-sort-big` picks two and two from a bigger box each time: robin, bare oak, daisy, ladybird, frog; tin robin, watering can, clay pot, stone, toy car. Only things he has met.
- Toys are plainly toys: tin or plastic, with a key, a seam or wheels. Never wood.
- When he puts a living thing into its tray it moves a little: the robin turns its head, the plant opens a leaf. The others stay still.

**The end of the chapter:** the garden, quiet. Each living thing in it moves a little, one after another: his plant, the snail, the robin, the flowers. The stone and the watering can don't. "All of these are living." Then the usual end card.

---

## 14. The garden goes on filling up

| Finished | What stays |
|---|---|
| 7 | daisies and dandelions in the grass |
| 8 | the plant he chose, where he planted it |
| 9 | a tiny oak in a pot, from the acorn |
| 10 | three poppies at the foot of the wall |
| 11 | the snail, now on the apple trunk |
| 11b | a tomato plant and a row of carrots |
| 12 | a small holly by the wall |
| 12b | the watering can and the toy car, on the path |

Plants stay. The animals take turns: three of them at a time on the front page, a different three on another day. The picture must stay calm: his bean plant is still the first thing one sees.

## 15. Check before you hand it over

**Before you build each question,** use the five checks in `science/living-earth/LEARNED.md`. **By hand, once, with your own eyes, at 1366 × 650 with the sound on:** all eight lessons to the end of step 3. Then one scene, every paper move and one question of each new kind at 1024 × 768, 768 × 1024 and 390 × 844, and once in calm mode. Every paper move: dragged, tapped, with the keyboard, let go halfway, and dragged off the screen.

**By `check-plants.mjs`,** which reads the tables in this file, everything `check-reception.mjs` checks, and also: every lesson has at least one of `look`, `build`, `sort`, `order`, `turn` or `make` in each step (lesson 12, step 1 has `turn`); no `sort` has a thing he hasn't met; an opened flap, door or branch is never counted as a miss. `check-reception.mjs` must still pass.

Also: `node tools/check-game.mjs science/living-things.html` and `node tools/check-all.mjs`; a save from lessons 1 to 6 still opens; leaving in the middle of a sort and coming back.

**Hand over:** the branch name; one screenshot of each scene's last beat, of each paper move half open, and of each new kind of question; and an honest list of anything that is different from this script or not tested.

## 16. Pictures to paint

All new and in the garden's style. Pieces from lessons 1 to 6 may be used again when they are the same thing. Loose pieces have see-through backgrounds, a soft cut edge and no shadow box. Paint what is *behind* a flap, door or branch as its own whole layer.

**Show Kas these first in the chat, then carry on:** `lawn` with the Sun half up; the greenhouse with its doors half open; the oak on its wheel.

| Group | Pieces |
|---|---|
| Places | lawn; greenhouse with separate doors; patch with a separate soil front; wood; vegetable patch with bench; two cut-open pots |
| Paper parts | the thumb tab; the year wheel with a scalloped edge and a brass pin; two sorting trays; the faint outlines for `build`; a path with three places for `order`; two brass pins |
| Wild flowers | daisy open, closed and from above, with leaves; dandelion open, closed and from above, zigzag leaf, seed ball, one flying seed, tiny new plant; buttercup, also from above; three tufts of long grass |
| Garden flowers | lavender, sunflower and rose, each in a pot and with bare roots; the three stems, close; empty pot |
| Trees | oak, horse chestnut, holly and apple branches with a leafy twig that swings; one leaf of each; acorn; conker in its case, closed and open, and alone; red berries; acorn shoot; whole oak, holly, birch and pine at the four stops, trunk and branches exactly the same each time |
| Plant parts | sunflower, dandelion and poppy as roots, stem or leaves, and flower that fit together without a gap; bean roots; apple tree as roots, trunk and crown that fit together; blossom branch |
| Food | tomato plant; tomato closed and as two halves; pea plant; pod closed and open; one pea; one tomato seed; apple as two halves; carrot in the soil and pulled up; lettuce; carrot and lettuce cut open |
| Living or not | stone; toy car; tin robin with a key; plastic robin; plus the robin, snail, ladybird and frog he knows |
