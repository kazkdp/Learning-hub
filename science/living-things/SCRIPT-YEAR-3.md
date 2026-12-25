# Living Things: Year 3 (lessons 30 to 37)

Written by Claude, 25 Dec 2026, for ChatGPT to build and test. Read `HOW-TO-BUILD-A-LESSON.md` first. The tables work as in the Year 2 scripts: *tray* is what waits outside the picture, the right things are **bold** with where they go, words between stars are the yellow key words, and a tip that belongs to one thing or one place has it in front.

**Two jobs, two chats.** Part 1: lessons 30 to 33. Part 2: lessons 34 to 37.

## 1. At a glance

In Years 1 and 2 he learned the names of the parts, and what a plant or an animal needs. Year 3 is about **what each part does**. In every lesson something is hidden, he opens it or makes it work, and he sees the cause himself.

| # | Chapter | Stage id | Name | The one question | New words | Later | Move |
|---|---|---|---|---|---|---|---|
| 30 | Plants | `water-up` | Water goes up | How does water get to the flower? | root hairs, tube | step 3: vein | `rise`, new; `flap`, `lens` |
| 31 | Plants | `leaf-food` | A leaf makes food | Where does a plant get its food? | sunlight, sugar | | `flap`, `lens` (known) |
| 32 | Plants | `room-grow` | Room to grow | Why does one grow big and one stay small? | crowded, nutrients | step 2: shade | pull tab (known) |
| 33 | Plants | `pollen-travels` | Pollen travels | How does a flower make an apple? | nectar, pollen | step 2: pollination | `dust`, new; halves |
| 34 | Plants | `seeds-travel` | Seeds travel | How does a seed get to a new place? | parachute, sycamore | step 2: hook | `gust`, new; `lens` |
| 35 | Animals | `right-food` | The right food | What does it need to eat, and how much? | diet, energy | | none |
| 36 | Animals | `bones-inside` | Bones inside | What holds an animal up? | skeleton, skull, ribs | step 2: backbone | `see-inside`, new |
| 37 | Animals | `muscles-move` | Muscles pull | What makes an animal move? | muscle, joint | | `pull`, new; `see-inside` |

**They are one story.** Water goes up (30) into the leaf, which makes food with it (31). A plant needs room for that (32). Its flower needs pollen to make seeds (33), and the seeds travel to a place with room (34). An animal can't make food, so it has to eat (35). Food gives it energy to move, and its bones and muscles do the moving (36, 37). Use the line from the lesson before when a lesson starts.

**What stays in the other apps:** the names of the bones and muscles of the human body are in My Body; rocks, soil layers and fossils are in Living Earth. Here a child's body is only shown once or twice, next to an animal's.

**His garden is full.** Every lesson leaves something, but as a small swap, never another layer. Each lesson only needs its own `cover(w)`: `keepsakes.js` finds it by itself. At most three animals in sight.

| Lesson | What stays in the garden |
|---|---|
| 30 | a small glass jar on the log, with one blue flower |
| 31 | two more big leaves at the top of his bean |
| 32 | three carrots in the soil, bottom left, with their leaves above the grass |
| 33 | the green apples on the tree turn red |
| 34 | one dandelion becomes a seed ball, and one parachute floats by (in calm mode it hangs still) |
| 35 | a bird feeder with seeds, hanging from the apple tree |
| 36 | a small card with the cat's skeleton, leaning on the plant pot |
| 37 | a thin, shiny trail behind the snail on the tree |

## 2. New for the board

Build each once, in `moves.js` or `board.js`, with nothing about one lesson in it. Add it to the comment at the top of the file.

1. **`rise` (30, again in 31):** drops or colour that travel along a thin path inside a plant, from one end to the other, slowly and evenly, at the speed of his tab or by themselves. The path is a list of points. The part it has passed keeps a soft colour, so he sees how far it has got. It runs both ways: water goes up, sugar goes down.
2. **`dust` (33):** yellow grains that stick to what touches them (the bee's fur), travel with it, and rub off, a few at a time, on the next thing it touches. The grains must be big enough to see on a phone.
3. **`gust` (34):** he pulls a tab along the sky and the wind follows it: first the grass bends, then the seeds let go. The further he pulls, the stronger it is. Each kind of seed moves in its own way: a parachute floats, a sycamore seed spins, an acorn drops straight down.
4. **`see-inside` (36, 37):** a paper frame that he slides over an animal. Inside the frame he sees the bones, in exactly the right place under the skin; outside the frame he sees the animal as always. Animal and skeleton are two pictures of the same size and the same pose, one over the other. The frame is a hole that shows the second one. It is not a close-up like `lens`.
5. **`pull` (37):** two bones that turn round a joint, with a muscle between them. When he pulls the tab, the muscle gets shorter and fatter, and the bone moves because of it. Let go, and the other muscle pulls it back.
6. **Signs for sorting** with a small picture and a word that can be heard. Each picture has to show the idea without the word. takes in water (a root with drops), carries it up (a stem with an arrow up) · makes food (a leaf in the Sun), must eat (`@openBeak`) · makes food (a green leaf), can't (a grey leaf) · Sun, shade (a dark patch under a tree) · a little water (one drop), a lot (a pond) · bee, wind (bent grass) · wind, fur, bird, water · hay, meat, grain · gives energy (a running child), helps you grow (a child by a height chart) · cat, bird · bones inside (a fish with its bones), shell outside (`crab`), no bones (`worm`) · bone, muscle · jumps, flies, slides.

## 3. True facts (keep to these)

- **Roots** hold the plant in the soil and take in water. The water goes in through tiny **root hairs**. It goes up through very thin **tubes** in the stem, and along the **veins** into the leaves and petals. It always goes up, and never in through the petals. A cut flower has no roots, but the tubes in its stem still work, so coloured water goes up into the petals. That takes about a day.
- **Leaves make the plant's food.** It is a kind of **sugar**. They use sunlight, water, and air that goes in through tiny holes, most of them under the leaf. The green parts do it. Some of the sugar goes to the roots; a carrot keeps a lot of it there. A cactus has spines instead of flat leaves, and its green stem makes the food.
- **Soil is not food.** It gives water and **nutrients**. Never say "plant food" for what is in the soil.
- **Crowded plants stay small,** because they share the light, the water and the nutrients. Old leaves rot, and that puts nutrients back into the soil.
- **Not every plant needs the same.** A sunflower and lavender need a lot of Sun. A fern and ivy grow well in the shade. A cactus needs little water. A water lily and reeds need a lot.
- **Pollination:** a bee comes for the sweet **nectar**. **Pollen** sticks to its fur and rubs off on the next flower. An apple blossom needs pollen from *another apple tree*, not from a daisy. After that the petals fall, and a tiny apple grows with seeds inside. Without pollen there is no apple. Hazel and grass have no bright petals: the wind carries their pollen.
- **Seeds travel:** dandelion (parachute) and sycamore (a wing that spins) with the wind; a burr with tiny hooks on an animal's fur; a blackberry inside a bird, and its seeds come out in the droppings; a coconut floats on the sea. A squirrel buries acorns and forgets some. Far from the big plant, a seed has more room and light.
- **Food:** animals can't make their own. A rabbit eats mostly hay and grass; a carrot is only a small treat. A cat needs meat. The right *amount* matters as well as the right kind. An empty dish is always filled at once. **People:** bread and rice give energy; eggs and beans help you grow; fruit and vegetables help keep you well.
- **Food is never good or bad here, and nobody is told to eat anything.** Many autistic children eat only a few foods. No "healthy", no "naughty", no "you must".
- **Skeletons:** a cat, a bird, a fish, a frog, a snake and a person all have a skeleton inside, with a skull, ribs and a **backbone**. (A frog's ribs are tiny: don't use a frog for ribs.) A crab has its hard part on the outside. A beetle too. A worm has no bones.
- **The skeleton is always inside a living animal,** through the see-inside frame. Never bones lying about, never an animal without its skin outside the frame. Paint it clean and friendly, in warm cream paper, with a closed, calm mouth.
- **Muscles only pull, they never push.** A muscle gets shorter and fatter when it pulls. Bones can't bend: the leg bends at the joint. One muscle bends it, another one pulls it straight. A bird's big wing muscles are in its chest. A snail has no bones: it slides on one big muscle, its foot. A worm squeezes itself long and thin, then short and fat.

## 4. Faults that must not come back

Claude found all of these in lessons 19 to 29, after everything had been reported as finished. The first group is now checked by the computer. The second you can only see with your eyes, on the two small sheets that `check-play.mjs` makes for each lesson.

**The computer stops these**

| What went wrong | What stops it |
|---|---|
| A swinging branch left its leaf behind, so he had to name a sloth he couldn't see | `check-board`: a handle that moves two layers needs a `paint` |
| A row of cards overlapped, and the hen flew off to her nest instead of place 3 | `Book.row` for whole pictures in order; `check-board` and `check-play` |
| White patches between legs, in a bag's strap, between twigs | `node science/living-things/check-pictures.mjs` |
| A wrong place gave the clue for another place | `check-play` compares every clue with the script; use `byPlace` for places |
| A missing file, a button under another one, a question that never ends | `check-play`, with a real mouse |
| New things were missing from his garden | `keepsakes.js` finds each `cover(w)` by itself |

**Look for these on the sheets**

- **Can he see the thing he has to name,** at the moment he names it? Nothing in front of it, big enough, not half out of the picture.
- **Is it where it lives?** All of a fish in the water, feet on the ground, nothing floating in front of a wall or a cupboard.
- **Is it what its name says?** An old file called `ball` was a dandelion, and `running` is a lizard, not a running cat. Before you use an old picture, look at it: `node science/living-things/check-pictures.mjs name name` shows them with their names.
- **Can he still see what he has just put somewhere?** The lunch went into the bag and was gone.
- **Is a wrong thing a real, whole thing?** One was only a square piece of skin.
- **Do two things in the picture cover each other** that he has to compare?
- **Has a piece moved?** Then `delete el.dataset.sign`, or the next name tag points at nothing.

---

# Part 1

## 5. Lesson 30 · `water-up` · Water goes up

**He finds out:** roots take water in, and the stem carries it up to every leaf and petal.
**Place:** his bean, with the soil cut open so the roots can be seen. In step 2, a white flower in a glass jar on the doorstep. **Move:** `rise`.
**Actors:** *bean* droops a little when the soil is dry; when the water arrives the leaves lift one after the other, the lowest first. *White flower*: the colour comes up the stem, then along the lines in the petals, from the middle to the edge.

**Ollie's turn, 3 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He waters the dry soil. Drops sink to the roots. The lens goes over a root: tiny hairs, and the drops go in. He hangs up *root hairs* | "Roots hold it in the *soil*." "The *root hairs* take in water." |
| 2 | He opens a little paper door in the stem. Thin tubes, and drops going up. He hangs up *tube* | "Water goes up this *tube*." |
| 3 | The leaves lift, one after the other | "It goes to every *leaf*." |

**His go:** "Water the *soil*." · "Open the *stem*." · "Hang up the word *tube*." It ends: all the leaves lift, and a new flower bud opens.

**Arrival, step 2:** a white flower in an empty jar. He pours in blue water; the light changes to evening and back to morning; the petals are blue. "A white flower, in *blue* water." "The water went *up*." **Arrival, step 3:** the lens over a big leaf. "Look closely at the *leaf*." "A *vein*. It carries water too."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `wu-water` | 1 | care | The soil is *dry*. Help the plant. | **watering can → soil** · Sun | The Sun makes the soil drier. | Yes! The roots take in the water. |
| `wu-tag-hairs` | 1 | tag | Hang up the words *root hairs*. | **root hairs → root hairs** (the root shown big) · empty tags: root hairs, tube | They are tiny, on the root. | Yes! They take in water. |
| `wu-stem` | 1 | open | What is *inside* the stem? | the little door in the stem | Open the little door. | Yes! Thin tubes. |
| `wu-tag-tube` | 1 | tag | Hang up the word *tube*. | **tube → tube** (the door is open) · empty tags: tube, root hairs | It is long and thin, inside the stem. | Yes! Water goes up it. |
| `wu-way` | 1 | order | Which *way* does the water go? | `row`: **roots 1**, **stem 2**, **leaf 3** | It starts under the ground. | Yes! Roots, stem, leaf. |
| `wu-jar` | 2 | care | Turn the white flower *blue*. | **jug of blue water → jar** · jug of clear water | Clear water has no colour. | Yes! The blue water went up. |
| `wu-red` | 2 | next | This one is in *red* water. What comes next? | **red flower → ring** · white flower · blue flower | white flower: The red water goes up to it. blue flower: There is no blue water here. | Yes! The red water went up. |
| `wu-wind` | 2 | tap | The wind blows. Which one *stays*? | **the plant with roots** · the flower with no roots | It has no roots. It falls over. | Yes! Its roots hold on. |
| `wu-where` | 2 | put | Where does the water go *in*? | **drop → roots** · flower | flower: Water runs off the petals. | Yes! In through the roots. |
| `wu-job` | 2 | sort | What does it *do*? | **root hairs → takes in water**, **root → takes in water**, **stem → carries it up**, **tube → carries it up** | root hairs, root: It is down in the soil. stem, tube: The water is on its way up. | Yes! In, then up. |
| `wu-tag-vein` | 3 | tag | Hang up the word *vein*. | **vein → vein** (one big leaf) · empty tags: vein, tube | It is a thin line in the leaf. | Yes! Water goes along it. |
| `wu-petal` | 3 | open | Find the *veins* in the petal. | the lens on one big petal | Move the lens over the petal. | Yes! Petals have them too. |
| `wu-tree` | 3 | put | Water for the tall *tree*. Where does it go in? | **watering can → soil by the roots** · top of the tree | top of the tree: Its roots are down in the soil. | Yes! Up the trunk, to every leaf. |
| `wu-slow` | 3 | order | Put the flower's day in *order*. | `row`: **white in blue water 1**, **half blue 2**, **all blue 3** | The blue goes up slowly. | Yes! A little at a time. |
| `wu-tag-all` | 3 | tag | Hang up all three *words*. | **root hairs**, **tube**, **vein**, each → its own | root hairs: They take the water in. tube: It is inside the stem. vein: It is in the leaf. | Yes! You know how water goes up. |

In `wu-wind` the flower with no roots tips over gently, and he sees that its stem ends in the air. It isn't broken.

## 6. Lesson 31 · `leaf-food` · A leaf makes food

**He finds out:** a plant doesn't eat. Its leaves make its food, with sunlight, water and air.
**Place:** one very big leaf of his bean, with the Sun above it. There is a little paper door in the leaf. **Moves:** `flap`, `lens`, and `rise` for the water and the sugar.
**Actors:** *light* falls on the leaf in soft, wide bands and the leaf gets a warmer green. *Water* comes along the veins. *Air* goes in under the leaf as small pale bubbles. Behind the door the three come together, turn round each other once, and a small white grain of sugar is there. Three or four grains, one at a time.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He puts the Sun in the sky. Light falls on the leaf. He hangs up *sunlight* | "The leaf takes in *sunlight*." |
| 2 | Water comes up the stem and along the veins | "Water comes up from the *roots*." |
| 3 | The lens under the leaf: tiny holes, and air going in | "Air goes in through tiny *holes*." |
| 4 | He opens the door in the leaf. The three come together: grains of sugar. He hangs up *sugar* | "Now the leaf makes *sugar*." "It is the plant's *food*." |

**His go:** "Put the *Sun* in the sky." · "Open the *leaf*." · "Hang up the word *sugar*." It ends: the sugar goes along the vein and down the stem, and a small new leaf opens.

**Arrival, step 2:** a carrot, with the soil cut open; sugar goes down into the root. "The carrot's leaves make *sugar*." "Its big root *keeps* some." **Arrival, step 3:** a cactus in the sun. "A cactus has no flat *leaves*." "Its green *stem* makes the food."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `lf-sun` | 1 | care | The leaf has water and air. What is *missing*? | **Sun → sky** · Moon | The Moon's light is too weak. | Yes! It needs sunlight. |
| `lf-tag-light` | 1 | tag | Hang up the word *sunlight*. | **sunlight → the light on the leaf** · empty tags: sunlight, sugar | It comes down from the Sun. | Yes! That is sunlight. |
| `lf-holes` | 1 | open | Where does the *air* go in? | the lens under the leaf | Look closely under the leaf. | Yes! Through tiny holes. |
| `lf-tag-sugar` | 1 | tag | Hang up the word *sugar*. | **sugar → the grains** (the door is open) · empty tags: sugar, sunlight | The leaf makes it. It is food. | Yes! The leaf makes sugar. |
| `lf-three` | 1 | build | Give the leaf all *three* things. | **sunlight → above the leaf**, **water → stem**, **air → under the leaf** | sunlight: It shines on the top of the leaf. water: It comes up the stem. air: It goes in under the leaf. | Yes! Now it makes sugar. |
| `lf-carrot` | 2 | open | Where does the carrot *keep* its food? | fold the soil down | Look under the soil. | Yes! In its big root. |
| `lf-way` | 2 | order | Which way does the *sugar* go? | `row`: **leaf 1**, **stem 2**, **root 3** | The leaf makes it first. | Yes! From the leaf, down to the root. |
| `lf-dark` | 2 | tap | Which plant can't make *food* here? | **the bean in the dark cupboard** · the bean on the window sill | It stands in the sunlight. | Yes! It is too dark there. |
| `lf-who` | 2 | sort | *Who* makes its own food? | **oak → makes food**, **grass → makes food**, **snail → must eat**, **child → must eat** | oak, grass: It is a plant. It has leaves. snail: It is an animal. It eats leaves. child: People have to eat. | Yes! Plants make their own food. |
| `lf-where` | 2 | put | Where is the plant's *food* made? | **sugar → leaf** · soil | soil: Soil gives water, not food. | Yes! In the leaf. |
| `lf-cactus` | 3 | tap | Which part of the cactus makes *food*? | **the green stem** · spines · roots | spines: They are dry and sharp. roots: It is dark down there. | Yes! The green stem. |
| `lf-green` | 3 | sort | Can this part make *food*? | **bean leaf → makes food**, **cactus stem → makes food**, **carrot root → can't**, **petal → can't** | bean leaf, cactus stem: It is green. carrot root, petal: It isn't green. | Yes! The green parts make food. |
| `lf-light` | 3 | open | A big leaf is in the way. Let the *light* in. | the tab on the big leaf (`swing`) | Swing the big leaf away. | Yes! Now both leaves get light. |
| `lf-next` | 3 | next | Sunlight, water, air. What comes *next*? | **sugar → in the leaf** · seed | The flower makes seeds, later. | Yes! The leaf makes sugar. |
| `lf-tag-all` | 3 | tag | Hang up all three *words*. | **sunlight**, **sugar**, **vein** (he knows it from lesson 30), each → its own | sunlight: It comes from the Sun. sugar: It is the plant's food. vein: It is a line in the leaf. | Yes! You know how a leaf makes food. |

After `lf-dark` the cupboard door opens and the light falls in, as in lesson 20.

## 7. Lesson 32 · `room-grow` · Room to grow

**He finds out:** plants also need room and nutrients, and not every plant needs the same.
**Place:** the vegetable bed, with the soil cut open. Left: a row of carrots very close together. Right: carrots with room. In step 2, the shade under the oak. No new move.
**Actors:** *carrots* grow on both sides **at the same time**, at the same speed at first; then the leaves on the left touch and get thin, and the ones on the right spread out. *Old leaves* go brown, soft and small, and the soil under them gets darker.

This is his first fair test. The only thing that differs is the room, and he hears that.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He sows: many seeds close together on the left, two seeds far apart on the right | "These are close together." "These have *room*." |
| 2 | Days go by, over both sides at once | "The same water, and the same *light*." |
| 3 | He pulls one carrot from each side: a thin one and a big one. He hangs up *crowded* | "These were *crowded*. They stayed small." |
| 4 | He puts old leaves on the soil. Days go by, and they rot. He hangs up *nutrients* | "Old leaves *rot*." "Now the soil has more *nutrients*." |

**His go:** "Sow a seed where it has *room*." · "Pull up the *big* carrot." · "Hang up the word *crowded*." It ends: the rabbit looks at the big carrot top and nibbles a leaf.

**Arrival, step 2:** under the oak, a fern. A sunflower stands out in the Sun. "It is cool and dark under the *tree*." "The fern grows in the *shade*." **Arrival, step 3:** two windows, a dry place and the pond. "This plant needs only a *little* water." "A water lily grows *in* the water."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `rg-sow` | 1 | put | Give this seed *room* to grow. | **seed → empty soil** · in the crowded row | in the crowded row: It has no room there. | Yes! Now it has room. |
| `rg-tag-crowded` | 1 | tag | Hang up the word *crowded*. | **crowded → the close row** · empty tags: crowded, nutrients | They stand too close together. | Yes! They are crowded. |
| `rg-pull` | 1 | open | Pull them up. Which one grew *big*? | a tab on one carrot in each row | Pull up the one with more room. | Yes! The one with room. |
| `rg-tag-nut` | 1 | tag | Hang up the word *nutrients*. | **nutrients → the dark soil** · empty tags: nutrients, crowded | They are in the dark soil. | Yes! They help plants grow. |
| `rg-leaves` | 1 | care | Give the soil more *nutrients*. | **old leaves → soil** · stone | A stone does not rot. | Yes! The leaves rot into the soil. |
| `rg-tag-shade` | 2 | tag | Hang up the word *shade*. | **shade → under the oak** · empty tags: shade, sunlight (he knows it from lesson 31) | It is darker there, under the tree. | Yes! That is shade. |
| `rg-fern` | 2 | put | Where does the *fern* grow well? | **fern → shade under the oak** · hot, dry wall | hot, dry wall: It is too hot and dry there. | Yes! In the cool shade. |
| `rg-light` | 2 | sort | Sun or *shade*? | **sunflower → Sun**, **lavender → Sun**, **fern → shade**, **ivy → shade** | sunflower, lavender: It needs a lot of Sun. fern, ivy: It grows well where it is darker. | Yes! Two and two. |
| `rg-why` | 2 | tap | They had the same water and light. Why are these *small*? | **the crowded row** · watering can · Sun | watering can: Both rows had the same water. Sun: Both rows had the same light. | Yes! They were crowded. |
| `rg-move` | 2 | put | They are crowded. Give one a new *place*. | **little plant → empty bed** · back in the row | back in the row: It is still crowded there. | Yes! Now they all have more room. |
| `rg-lily` | 3 | put | Where does the *water lily* grow? | **water lily → pond** · dry sand | dry sand: It dries out there. | Yes! In the pond. |
| `rg-drink` | 3 | sort | A little water, or a *lot*? | **cactus → a little**, **lavender → a little**, **water lily → a lot**, **reeds → a lot** | cactus: It keeps water inside. lavender: It grows in dry soil. water lily, reeds: It grows in the pond. | Yes! Plants are not all the same. |
| `rg-needs` | 3 | build | Give this plant what it *needs*. | **Sun → sky**, **watering can → soil**, **old leaves → on the soil** | Sun: It gives light from the sky. watering can: The roots take the water in. old leaves: They rot into the soil. | Yes! Light, water and nutrients. |
| `rg-pots` | 3 | tap | Which plant has the most *room*? | **one plant in a big pot** · one plant in a tiny pot · six plants in a big pot | one plant in a tiny pot: Its roots have no more room. six plants in a big pot: They are crowded. | Yes! It can grow big. |
| `rg-tag-all` | 3 | tag | Hang up all three *words*. | **crowded**, **nutrients**, **shade**, each → its own | crowded: Too close together. nutrients: They are in the soil. shade: Away from the Sun. | Yes! You know what helps plants grow. |

In `rg-pull` pulling up the thin carrot is not a mistake: it comes up, he sees it, and he can go on to the other one.

## 8. Lesson 33 · `pollen-travels` · Pollen travels

**He finds out:** a flower needs pollen from another flower before it can make a fruit with seeds.
**Place:** two apple trees in blossom, one branch from the left and one from the right, with sky between them. **Move:** `dust`. The bee flies along `path` (known), and the apple opens with halves (known).
**Actors:** *bee* lands, the blossom dips a little under it; its tongue goes in; when it backs out there are yellow grains on its fur. *Blossom* loses its petals one by one, a small green ball swells behind them, and it grows into an apple from where it hangs.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The bee lands in a blossom and drinks. He hangs up *nectar* | "The bee drinks sweet *nectar*." |
| 2 | Yellow grains stick to its fur. He hangs up *pollen* | "Yellow *pollen* sticks to its fur." |
| 3 | He takes the bee to a blossom on the other tree. Some grains rub off | "Some rubs off on *this* flower." |
| 4 | Petals fall, a tiny apple, a bigger one. He opens it: seeds | "Now it can make an *apple*." "There are *seeds* inside." |

**His go:** "Take the *bee* to a flower." · "Take the pollen to the *other* tree." · "Hang up the word *pollen*." It ends: the petals fall like snow, and a tiny apple is there.

**Arrival, step 2:** two branches of one tree. One has a fine net over it. A bee comes to the open one. Days go by. "The *net* keeps the bees out." "This branch had *pollination*. It has apples." **Arrival, step 3:** a hazel twig with hanging yellow catkins, early in spring. "Hazel has no bright *petals*." "The *wind* carries its pollen."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `pt-bee` | 1 | care | Help the bee find *nectar*. | **bee → blossom** · leaf | leaf: There is no nectar on a leaf. | Yes! It drinks from the flower. |
| `pt-tag-nectar` | 1 | tag | Hang up the word *nectar*. | the blossom shown big. **nectar → deep in the flower** · empty tags: nectar, pollen | It is sweet. The bee drinks it. | Yes! That is nectar. |
| `pt-tag-pollen` | 1 | tag | Hang up the word *pollen*. | **pollen → the yellow grains** · empty tags: pollen, nectar | It is yellow dust. | Yes! It sticks to the bee. |
| `pt-carry` | 1 | put | The bee has apple *pollen*. Where does it go? | **bee → blossom on the other apple tree** · daisy | daisy: A daisy can't use apple pollen. | Yes! Some pollen rubs off. |
| `pt-order` | 1 | order | Put them in *order*. | `row`: **blossom with a bee 1**, **tiny apple 2**, **big apple 3** | First the flower. Last the big apple. | Yes! Flower, tiny apple, big apple. |
| `pt-tag-pollination` | 2 | tag | Hang up the word *pollination*. | the bee between two blossoms. **pollination → the blossom that gets pollen** · empty tags: pollination, nectar | Pollen goes from flower to flower. | Yes! That is pollination. |
| `pt-net` | 2 | open | No bee can get in. *Help* this branch. | the tab on the net | Pull the net off. | Yes! Now the bees can come. |
| `pt-which` | 2 | tap | Which flower can make an *apple*? | two blossoms shown big. **the one with pollen on it** · the one without | No pollen came here. | Yes! It has pollen. |
| `pt-next` | 2 | next | The petals fall. What comes *next*? | **tiny apple → ring** · big apple · blossom | big apple: It must grow more first. blossom: That came first. | Yes! A tiny apple. |
| `pt-inside` | 2 | open | What did the flower *make*? Look inside. | the tab on the apple (halves) | Pull the apple open. | Yes! New seeds. |
| `pt-wind` | 3 | care | Hazel pollen must travel. What *helps*? | **wind → catkins** · can | Water doesn't carry hazel pollen. | Yes! The wind blows it away. |
| `pt-how` | 3 | sort | Bee or *wind*? | **apple blossom → bee**, **rose → bee**, **catkins → wind**, **grass flower → wind** | apple blossom, rose: It has bright petals. Bees come. catkins, grass flower: It has no bright petals. | Yes! Two for bees, two for the wind. |
| `pt-same` | 3 | put | This bee has *poppy* pollen. Which flower can use it? | **bee → poppy** · rose | rose: A rose can't use poppy pollen. | Yes! From poppy to poppy. |
| `pt-story` | 3 | order | Tell the apple's *story*. | `row`: **petals fall 1**, **tiny apple 2**, **cut apple with seeds 3** | The petals fall first. | Yes! Now there are new seeds. |
| `pt-tag-all` | 3 | tag | Hang up all three *words*. | **nectar**, **pollen**, **pollination**, each → its own | nectar: The bee drinks it. pollen: It is yellow dust. pollination: Pollen comes to a new flower. | Yes! You know how pollen travels. |

---

# Part 2

## 9. Lesson 34 · `seeds-travel` · Seeds travel

**He finds out:** seeds have ways to get far from the big plant, to a place with room.
**Place:** a green hill with a dandelion seed ball in front and a sycamore tree on the left. **Move:** `gust`. The `lens` is known.
**Actors:** *parachutes* let go one by one, rise, tilt and float. *Sycamore seed* spins round its heavy end and comes down at a slant. *Badger* walks past a burr plant, and a burr stays on its fur. *Robin* eats a blackberry. *Squirrel* digs with quick little movements, drops the acorn in and pats the soil.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He pulls the wind along the sky. The grass bends, and the seeds fly. He hangs up *parachute* | "The *wind* blows." "Each seed has a *parachute*." |
| 2 | He pulls again. Seeds spin down from the tree. He hangs up *sycamore* | "A *sycamore* seed has a wing." |
| 3 | An acorn drops straight down under its tree. The sycamore seed lands far away | "This one falls straight *down*." "This one goes *far*." |
| 4 | Days go by. A small tree grows out in the open | "Here it has *room* to grow." |

**His go:** "Pull the *wind*." · "Let the *sycamore* seed go." · "Hang up the word *parachute*." It ends: one parachute comes down slowly, close to him, and lands in the soil.

**Arrival, step 2:** a burr plant, and a badger that walks past. "This seed has a tiny *hook*." "It rides on the badger's *fur*." **Arrival, step 3:** a robin at a blackberry. It eats, flies to a post, and a small dropping falls. "The robin eats the seeds *too*." "They come out in its *droppings*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `st-wind` | 1 | open | Make the seeds *fly*. | the wind tab | Pull the wind along. | Yes! The wind carries them. |
| `st-tag-para` | 1 | tag | Hang up the word *parachute*. | one dandelion seed and one sycamore seed, shown big. **parachute → parachute** · empty tags: parachute, sycamore | It is soft and white, and it floats. | Yes! That is a parachute. |
| `st-tag-syc` | 1 | tag | Hang up the word *sycamore*. | as before. **sycamore → sycamore seed** · empty tags: sycamore, parachute | Its seed has a wing. | Yes! That is a sycamore seed. |
| `st-far` | 1 | put | Which one flies *far* in the wind? | **sycamore seed → ring in the wind** · acorn | It is heavy. It falls straight down. | Yes! Its wing carries it. |
| `st-room` | 1 | tap | Which little tree has *room* to grow? | **the one in the open** · the one under the big tree | The big tree takes its light. | Yes! It has room and light. |
| `st-tag-hook` | 2 | tag | Hang up the word *hook*. | the burr shown big, next to a parachute. **hook → hook** · empty tags: hook, parachute | It is small and bent, and it holds on. | Yes! That is a hook. |
| `st-burr` | 2 | put | What can the burr *hold on* to? | **burr → badger's fur** · smooth stone | smooth stone: A hook can't hold on to a stone. | Yes! It rides on the fur. |
| `st-look` | 2 | open | How does it *hold on*? Look closely. | the lens on the burr | Move the lens over the burr. | Yes! With tiny hooks. |
| `st-acorn` | 2 | care | The squirrel hides an *acorn*. Where? | **acorn → soil** · pond | pond: It can't dig there. | Yes! It forgets some, and they grow. |
| `st-ride` | 2 | sort | Wind or *fur*? | **dandelion seed → wind**, **sycamore seed → wind**, **burr → fur**, **goosegrass seed → fur** | dandelion seed: It has a parachute. sycamore seed: It has a wing. burr, goosegrass seed: It has tiny hooks. | Yes! Two fly, two ride. |
| `st-berry` | 3 | care | Feed the *robin*. | **blackberry → robin** · burr | It turns away. The burr is dry and hooked. | Yes! It eats the seeds too. |
| `st-next` | 3 | next | A seed fell here. What comes *next*? | **small bramble plant → ring** · big bramble bush | It must grow more first. | Yes! A new plant, far away. |
| `st-coconut` | 3 | put | How can the *coconut* travel? | **coconut → sea** · dry sand | dry sand: It stays where it is. | Yes! It floats far away. |
| `st-how` | 3 | sort | How does each one *travel*? | **dandelion seed → wind**, **burr → fur**, **blackberry → bird**, **coconut → water** | dandelion seed: It has a parachute. burr: It has hooks. blackberry: A robin eats it. coconut: It floats. | Yes! Four ways to travel. |
| `st-tag-all` | 3 | tag | Hang up all three *words*. | **parachute**, **sycamore**, **hook**, each → its own | parachute: It floats. sycamore: Its seed spins. hook: It holds on to fur. | Yes! You know how seeds travel. |

Lesson 34 closes the Plants chapter for now: at the end the wind goes once over his whole garden, and a few parachutes land in it.

## 10. Lesson 35 · `right-food` · The right food

**He finds out:** animals can't make their food. Each one needs its own kind, and the right amount.
**Place:** the lawn by the rabbit's run on the left and the cat's doorstep on the right. In step 3, a kitchen table. No new move: he looks after them.
**Actors:** *rabbit* pulls a stalk out of the hay and chews, the stalk getting shorter. *Cat* eats as in lesson 28, then runs and jumps on the wall. *Child* at the table, from the front, calm face.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He gives the rabbit hay. It chews | "A rabbit eats mostly *hay* and grass." |
| 2 | He gives the cat meat. He hangs up *diet* on the cat's dish | "A cat needs *meat*." "What it eats is its *diet*." |
| 3 | One level scoop goes in the dish; a line on the scoop shows how much | "One scoop is the right *amount*." |
| 4 | The cat runs and jumps on the wall. He hangs up *energy* | "Food gives it *energy*." |

**His go:** "Give the rabbit *hay*." · "Give the cat one *scoop*." · "Hang up the word *energy*." It ends: the rabbit jumps, turns in the air and lands.

**Arrival, step 2:** the bean in the Sun, and the rabbit beside it. "A plant *makes* its food." "An animal has to *eat*." **Arrival, step 3:** a child at a table with a plate. "People eat many *different* foods." "Each one helps in its own *way*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `rf-rabbit` | 1 | care | Feed the *rabbit*. | **hay → rabbit** · cat food | It turns away. It eats plants. | Yes! It eats hay and grass. |
| `rf-cat` | 1 | care | Feed the *cat*. | **cat food → dish** · hay | It turns away. It needs meat. | Yes! It eats meat. |
| `rf-tag-diet` | 1 | tag | Hang up the word *diet*. | **diet → the full dish** · empty tags: diet, energy (at the cat's running legs) | It is what an animal eats. | Yes! That is its diet. |
| `rf-scoop` | 1 | put | Give the cat the right *amount*. | **one scoop → dish** · a big heap | That is far too much for one cat. | Yes! Just enough. |
| `rf-tag-energy` | 1 | tag | Hang up the word *energy*. | **energy → the running cat** · empty tags: energy, diet | It gets it from food, and runs. | Yes! Food gives it energy. |
| `rf-match` | 2 | sort | Which *diet* fits? | **rabbit → hay**, **cat → meat**, **hen → grain** | rabbit: It eats only plants. cat: It needs meat. hen: It picks up seeds with its beak. | Yes! Each one has its own diet. |
| `rf-from` | 2 | order | Where does the rabbit's *energy* come from? | `row`: **Sun 1**, **grass 2**, **rabbit 3** | It starts with the Sun. | Yes! Sun, grass, rabbit. |
| `rf-uses` | 2 | tap | Which cat uses the most *energy*? | **the running cat** · the sitting cat · the sleeping cat | It is resting. | Yes! Running uses a lot. |
| `rf-most` | 2 | put | What does a rabbit eat *most*? | **hay → the big rack** · carrot | A carrot is only a small treat. | Yes! Mostly hay and grass. |
| `rf-kitten` | 2 | care | The *kitten* is small. How much does it need? | **small scoop → its dish** · big scoop | That is too much for a small tummy. | Yes! A small meal for a small cat. |
| `rf-plate` | 3 | build | Make a *meal*. | **bread → plate**, **egg → plate**, **tomato → plate**, each on its own outline | bread: It gives energy. egg: It helps you grow. tomato: It helps keep you well. | Yes! Three foods, three jobs. |
| `rf-jobs` | 3 | sort | What does it *do* for you? | **bread → gives energy**, **rice → gives energy**, **egg → helps you grow**, **beans → helps you grow** | bread, rice: You run and play with it. egg, beans: Your body grows with it. | Yes! Two and two. |
| `rf-glass` | 3 | care | The *glass* is empty. What goes in it? | **jug of water → glass** · bread | Bread goes on the plate. | Yes! You need water every day. |
| `rf-makes` | 3 | tap | Who makes its *own* food? | **bean plant** · rabbit · child | rabbit: It is an animal. It has to eat. child: People have to eat. | Yes! Only the plant. |
| `rf-tag-all` | 3 | tag | Hang up both *words*. | the cat, once eating and once running. **diet**, **energy**, each → its own | diet: What it eats. energy: It runs with it. | Yes! You know about food. |

The egg on the plate is a boiled egg, cut in half. In lesson 29 an egg had a chick inside: the grown-up's tip says that the eggs we eat have no chick in them.

## 11. Lesson 36 · `bones-inside` · Bones inside

**He finds out:** many animals have a skeleton inside. It holds them up and keeps the soft parts safe.
**Place:** the doorstep with the cat, side view. **Move:** `see-inside`.
**Actors:** *cat* stands still and breathes; only its tail moves, and the frame shows the tail bones moving the same way. *Cloth toy cat*, same size, folds up softly when it is let go. It is clearly a toy: stitches, button eyes.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He slides the frame over the cat. Bones, exactly where they are. He hangs up *skeleton* | "Inside the cat is a *skeleton*." |
| 2 | The frame stops at the head. He hangs up *skull* | "The *skull* keeps its brain safe." |
| 3 | The frame stops at the chest. He hangs up *ribs* | "The *ribs* keep its heart safe." |
| 4 | He stands the cloth toy up: it folds. The cat stands | "A toy has no bones. It *flops*." "Bones hold the cat *up*." |

**His go:** "Slide the *frame* over the cat." · "Hang up the word *skull*." · "Stand the *toy* up." It ends: the toy flops, and the cat lies down beside it.

**Arrival, step 2:** the frame over a fish, then over a robin. "A fish has a *backbone*." "A bird has one *too*." **Arrival, step 3:** the frame over a crab, then a worm: nothing inside but soft paper. "The crab's *hard* part is outside." "A worm has no bones at *all*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `bi-frame` | 1 | open | What is *inside* the cat? | the frame | Slide the frame over the cat. | Yes! A skeleton. |
| `bi-tag-skeleton` | 1 | tag | Hang up the word *skeleton*. | the frame stands over the whole cat. **skeleton → all the bones** · empty tags: skeleton, skull | It is all the bones together. | Yes! That is a skeleton. |
| `bi-tag-skull` | 1 | tag | Hang up the word *skull*. | **skull → skull** · empty tags: skull, ribs | It is the bone in the head. | Yes! That is the skull. |
| `bi-tag-ribs` | 1 | tag | Hang up the word *ribs*. | **ribs → ribs** · empty tags: ribs, skull | They are thin, curved bones in the chest. | Yes! Those are the ribs. |
| `bi-brain` | 1 | put | What keeps the *brain* safe? | the brain shown in the head. **skull → pale outline round the brain** · ribs | Ribs go round the heart. | Yes! The skull goes round it. |
| `bi-tag-back` | 2 | tag | Hang up the word *backbone*. | the frame over the fish. **backbone → backbone** · empty tags: backbone, skull | It is long, all along its back. | Yes! That is the backbone. |
| `bi-whose` | 2 | put | Whose *skeleton* is this? | a bird's skeleton in the frame. **robin → ring** · cat · fish | cat: A cat has four legs. fish: A fish has no legs. | Yes! It is the robin's. |
| `bi-you` | 2 | build | You have these *bones* too. | a child's body, standing. **skull → head**, **ribs → chest**, **backbone → back** | skull: It goes in the head. ribs: They go in the chest. backbone: It goes down the back. | Yes! The same bones, a different shape. |
| `bi-wing` | 2 | tap | Which bones are in its *wing*? | the robin's skeleton, wing open. **wing bones** · leg bones · skull | leg bones: It stands on these. skull: That is in its head. | Yes! It flies with them. |
| `bi-cat-bird` | 2 | sort | Cat or *bird*? | **skull with teeth → cat**, **paw bones → cat**, **skull with a beak → bird**, **wing bones → bird** | skull with teeth: A bird has no teeth. paw bones: They are for walking. skull with a beak: A cat has no beak. wing bones: They are for flying. | Yes! Their bones fit how they live. |
| `bi-crab` | 3 | open | Does the crab have *bones* inside? | the frame over the crab | Slide the frame over the crab. | Yes! No bones. Its shell is hard. |
| `bi-snake` | 3 | open | A snake has no legs. Does it have *bones*? | the frame over a snake | Slide the frame over the snake. | Yes! A long backbone, and many ribs. |
| `bi-none` | 3 | tap | Which one has no *skeleton* inside? | **worm** · robin · snake | robin: It has bones in its wings. snake: It has a long backbone. | Yes! The worm is soft all over. |
| `bi-where` | 3 | sort | Where is its *hard* part? | **fish → bones inside**, **crab → shell outside**, **beetle → shell outside**, **worm → no bones** | fish: It has a backbone. crab: Its shell is hard. beetle: Its back is hard. worm: It is soft all over. | Yes! Inside, outside, or none. |
| `bi-tag-all` | 3 | tag | Hang up all three *words*. | the cat, with the frame over all of it. **skull**, **ribs**, **backbone**, each → its own | skull: In the head. ribs: In the chest. backbone: Along the back. | Yes! You know the bones inside. |

`bi-crab` says "Yes!" because he looked and found out. The line that follows tells him the answer.

## 12. Lesson 37 · `muscles-move` · Muscles pull

**He finds out:** bones can't move by themselves. Muscles pull them, and the leg bends at a joint.
**Place:** the pond's edge, with a frog on a flat stone. The see-inside frame stands over its back leg, shown big. **Moves:** `pull` and `see-inside`.
**Actors:** *frog* sits with folded legs, then its legs go straight, it flies in an arc and lands softly; rings on the water. *Muscle* is warm red paper with fine lines along it; short and fat when it pulls, long and thin when it rests.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The frame over the leg: two bones and a muscle. He hangs up *muscle* | "A *muscle* is joined to the bones." |
| 2 | He pulls the tab. The muscle gets short and fat, and the leg bends | "It gets short and fat. It *pulls*." |
| 3 | The place where it bends lights up. He hangs up *joint* | "The leg bends at a *joint*." |
| 4 | The other muscle pulls. The leg goes straight, and the frog jumps | "Another muscle pulls it *straight*." |

**His go:** "Pull the *muscle*." · "Make the frog *jump*." · "Hang up the word *joint*." It ends: the frog jumps into the pond, and rings spread on the water.

**Arrival, step 2:** the robin with the frame over its chest. "Big *muscles* move its wings." "They are in its *chest*." **Arrival, step 3:** a snail on a leaf, seen from the side, with waves going along its foot. "A snail has no *bones*." "Its foot is one big *muscle*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `mm-bend` | 1 | open | Make the leg *bend*. | the tab on the muscle | Pull the muscle. | Yes! The muscle pulls the bone. |
| `mm-tag-muscle` | 1 | tag | Hang up the word *muscle*. | **muscle → muscle** · empty tags: muscle, joint | It is red, and it pulls. | Yes! That is a muscle. |
| `mm-tag-joint` | 1 | tag | Hang up the word *joint*. | **joint → joint** · empty tags: joint, muscle | It is where two bones meet. | Yes! The leg bends there. |
| `mm-which` | 1 | tap | Which muscle is *pulling*? | two legs, shown big. **the short, fat one** · the long, thin one | It is long and thin. It is resting. | Yes! It is short and fat. |
| `mm-jump` | 1 | order | Put the *jump* in order. | `row`: **frog sitting 1**, **frog in the air 2**, **frog in the water 3** | First its legs are bent. | Yes! Bend, jump, splash. |
| `mm-wings` | 2 | open | Make the wings *beat*. | the tab on the chest muscle | Pull the big muscle. | Yes! It pulls the wings down. |
| `mm-where` | 2 | put | Where are the big *wing* muscles? | **muscle → chest** · foot | foot: Its feet don't move its wings. | Yes! In its chest. |
| `mm-make` | 2 | build | Build a *leg* that can move. | **top bone**, **bottom bone**, **muscle**, each → its own outline | top bone: It goes at the top. bottom bone: It goes below the joint. muscle: It goes along the bones. | Yes! Now it can bend. |
| `mm-knee` | 2 | tap | Where can the cat's leg *bend*? | the leg in the frame. **the joint** · the middle of a bone | A bone is hard. It can't bend. | Yes! At the joint. |
| `mm-kind` | 2 | sort | *Bone* or muscle? | **skull → bone**, **ribs → bone**, **leg muscle → muscle**, **wing muscle → muscle** | skull, ribs: It is hard. leg muscle, wing muscle: It is soft, and it pulls. | Yes! Bones hold up. Muscles pull. |
| `mm-snail` | 3 | care | Help the snail move *along*. | **lettuce → in front of it** · stone | It turns away. It doesn't eat stones. | Yes! Its foot slides along. |
| `mm-worm` | 3 | open | Make the worm *squeeze*. | the tab on the worm | Pull the tab along. | Yes! Long and thin, then short and fat. |
| `mm-how` | 3 | sort | *How* does it move? | **frog → jumps**, **robin → flies**, **snail → slides** | frog: It has long back legs. robin: It has wings. snail: It has one big foot. | Yes! They all use muscles. |
| `mm-you` | 3 | put | You jump too. Where are your big *jumping* muscles? | a child's body, standing. **muscle → leg** · hand | hand: You pick things up with your hand. | Yes! In your legs. |
| `mm-tag-all` | 3 | tag | Hang up all three *words*. | the cat's leg in the frame. **muscle**, **joint**, **skeleton** (he knows it from lesson 36), each → its own | muscle: It pulls. joint: The leg bends here. skeleton: All the bones together. | Yes! You know how animals move. |

Lesson 37 closes the Animals chapter and Year 3. Move the end scene to it: as it is now, and then the cat on the wall stretches, jumps down and walks along the path. Its line is the one there is now.

---

## 13. Pictures

Paint only these, to match `garden.webp`. Look at the old ones first with `check-pictures.mjs` and their names. Cut out every gap: between legs, twigs, bones and under handles.

**Already there (use them):** `can`, `drop`, `sun`, `rays`, `moon`, `wet`, `dry`, `stone`, `cat`, `walkingCat`, `kitten`, `child` (from behind), `rabbit`, `robin`, `flight`, `snail`, `worm`, `frog` (sitting), `jump` (in the air), `crab`, `beetle`, `badger`, `goldfish`, `bee`, `drink`, `blossom`, `apple`, `blackberry`, `catFood` (a full dish), `reeds`, `pond`, `@hen`, `@carrot`, `@veg`, `@oak`, `@oakBranch`, `@acorn`, `@rose`, `@poppy`, `@daisy`, `@lavender`, `@sunflower`, `@cactus`, `@mesa`, `@seedBall`, `@parachute`, `@blossomBranch`, `@appleTree`, `@appleInside`, `@autumnLeaf`, `@leafPile`, `@jug`, `@foodDish`, `@plate`, `@milkGlass`, `@tomato`, `@lettuce`, `@doorstep`, `@pots`, `@pot`.

**Names that fool you:** `running` is a lizard, `hind` is a tadpole, `berry` is a red berry from the hedge, `rays` is only the edge of the Sun, `pond` is a piece of background.

**Part 1**
- **30:** a root shown big with fine hairs; the bean's stem with a little door, open and closed, and the tubes behind it; one big leaf with clear veins; one white flower with a long stem and big petals, and the same flower half blue, blue and red (one shape, so the colour can grow in it); an empty glass jar; a jug of blue water.
- **31:** the very big leaf from the side with a little door; the leaf's underside with tiny holes for the lens; soft bands of sunlight; a small air bubble; a grain of sugar; the cactus roots; a bean on a window sill.
- **32:** a thin carrot and a big carrot with leaves; carrot seedlings; a fern; a sprig of ivy; a water lily; brown, half-rotted leaves; a tiny pot full of roots; six seedlings in a pot.
- **33:** an apple branch from the left and one from the right, with blossom as separate pieces; one blossom shown big, with nectar and pollen; single petals; a tiny green apple; an apple cut in half with seeds, if `@appleInside` doesn't fit; a fine net; a bee with pollen on its fur; a hazel twig with catkins; a grass flower; a red apple for the garden.

**Part 2**
- **34:** a green hill; a sycamore tree and its seed with one wing; a burr plant, one burr and its hooks for the lens; a sprig of goosegrass with seeds; a squirrel (sitting, digging); a small bramble plant and a big one; a coconut; a beach with the sea; a small bird dropping.
- **35:** the same cat running and sleeping; the child from the front, sitting at the table; hay, a hay rack, the rabbit's run; a scoop with a line, one scoopful, a small scoopful and a heap; grain; a kitchen table; slices of bread, a bowl of rice, a boiled egg cut in half, beans; a bird feeder.
- **36:** a cat standing, side view, and its skeleton in *exactly* the same pose and size; the same pair for a robin (wing open), a fish and a snake; a child's body from the front, in a plain vest and shorts, with skull, ribs and backbone as pieces; a cat's brain; skulls of a cat and a bird, paw bones, wing bones; a cloth toy cat, standing and flopped; the paper frame.
- **37:** the snail's shiny trail; a frog's back leg shown big: two bones, a joint, two muscles (each short and fat, and long and thin); the same for the cat's leg; a robin's chest muscle; a frog in the air and in the water, if the old ones don't fit; a snail's foot from the side.

**For a pair (animal and skeleton):** paint the animal first. Then paint the skeleton on top of the same picture, and take the animal away. Lay them over each other at half strength: every bone has to lie inside the body.
