# Living Things: Year 2, part 1 (lessons 19 to 24)

Written by Claude, 25 Dec 2026, for ChatGPT to build and test. Read `HOW-TO-BUILD-A-LESSON.md` first. The tables work the same way as in `SCRIPT-ANIMALS-1.md`: *tray* is what waits outside the picture, the right things are **bold** with where they go, words between stars are the yellow key words, and a tip that belongs to one thing has the thing in front of it.

## 1. Year 2 at a glance

Year 2 asks *why*. In Year 1 he learned names. Now he finds out what a plant needs, what a home gives an animal, and who eats what. Every Year 2 lesson has a small test he runs himself: he changes one thing, and sees what happens.

| # | Chapter | Stage id | Name | The one question | New words | Move |
|---|---|---|---|---|---|---|
| 19 | Plants | `seeds-bulbs` | Seeds and bulbs | What grows from a bulb? | bulb, tulip (step 3: daffodil, onion) | `flap` (known): the side of the pot |
| 20 | Plants | `plant-needs` | What a plant needs | What does a plant need to grow? | water, light, warm | `doors` (known): the cupboard |
| 21 | Plants | `grow-big` | From seed to grown plant | How does a seed become a big plant? | seedling, grown | `cane`, new |
| 22 | Habitats | `alive-dead` | Alive, dead, never alive | Was it ever alive? | dead, never alive | `rewind`, new |
| 23 | Habitats | `home-fits` | A home that fits | Why does it live here? | habitat, damp, shelter | `roll`, new |
| 24 | Habitats | `tiny-homes` | Tiny homes | Who lives under there? | centipede, beetle, leaf pile | `roll` (known), `flap` (known) |
| 25 | Habitats | `food-chains` | Who eats what | Where does its food come from? | food chain | part 2 |
| 26 | Habitats | `hot-cold` | Hot and cold places | Why can it live there? | desert, Arctic | part 2, `popup` |
| 27 | Habitats | `wet-places` | The rainforest and the sea | Why can it live there? | rainforest, ocean | part 2 |
| 28 | Animals | `animal-needs` | What animals need | What does every animal need? | food, water, air | part 2 |
| 29 | Animals | `babies-grow` | Babies grow up | What does it grow into? | young, adult | part 2 |

Lessons 25 to 29 are written after Kas's son has played 19 to 24. Growing up, washing hands and exercise for people stay in My Body.

**Order:** the plant story first again (19, 20, 21), then the habitats (22, 23, 24). He comes back to his own bean plant in 20 and 21: it is the plant he grew in Reception.

**The garden fills up:** 19 tulips by the gate · 20 his bean plant, tall and green, in the light · 21 a sunflower taller than the fence · 22 a stone and a fallen log at the edge of the lawn · 23 the log with woodlice under it, a leaf pile under the hedge · 24 a stone with a centipede under it. Three living things at a time on the front page, as before.

## 2. New for the board

Build these once, in `moves.js` or `board.js`, with nothing about one lesson in them, and add them to the comment at the top of the file.

1. **`cane`:** a tall garden cane beside a plant, with five marks on it. He pulls the thumb tab up the cane, one mark at a time, and the plant grows to that mark (the days go by first: the light goes, night, the light comes back, then it grows). It can be pushed back down, and the plant goes back.
2. **`rewind`:** a paper strip along the bottom of the picture, like a film, with a thumb tab. Pulling it to the left goes back in time: the thing in the middle changes into what it was before. A fallen leaf goes back up to its branch and turns green. A stone stays a stone, all the way back. Pulling it to the right comes back to now.
3. **`roll`:** a log or a stone that he rolls over with the thumb tab, so its underside and the ground underneath show. When the question is over it rolls back gently by itself, and the animals are under it again. This teaches him to put things back.
4. **Places for sorting** with a sign and a word that can be heard: alive, dead, never alive (a green leaf, a brown leaf, a grey pebble); damp and dry (a drop, a sun); dark and light (a moon, a sun).
5. **Days that pass in one place:** the same garden, with the light going, a night, and the light coming back. Use `nature.js` (sun and night) for it. It is used in 19, 20 and 21.

## 3. True facts (keep to these)

- **A bulb** is a short, fat bud under the ground, full of food for the new plant. It is planted with the pointy end up. Roots grow down from the flat bottom, and a shoot grows up from the tip. A tulip and a daffodil grow from bulbs. An onion is a bulb we eat. Bulbs are planted when it is cold and flower when it gets warm.
- **A seed** has a tiny plant and a little food inside. A sunflower seed grows into a *seedling* with two small round leaves first, then true leaves, then a tall stem, then a big flower head. The flower head makes lots of new seeds. A grown sunflower is taller than a grown-up.
- **What a plant needs:** water, light and the right warmth. With no water, its leaves droop, and after watering they lift again. In the dark, a plant grows thin and pale yellow and leans to find light, and back in the light it turns green again over some days. When it is too cold, it stops growing, and frost can hurt its leaves. A fair test changes only one thing: the plants are the same, the pots are the same, and only one thing is different.
- **Alive, dead, never alive:** a leaf on a tree is alive. A leaf that fell and dried is dead: it was alive once. A log was a tree, so it is dead, not never alive. A stone, a metal spoon and a glass marble were never alive. A wooden spoon was made from a tree, so it was once alive. Don't use plastic, paper or shells as examples in Year 2.
- **A habitat** is the place where an animal or plant lives. It gives it what it needs: food, water, and shelter. A home *fits* the animal that lives there.
- **Woodlice** need damp, dark places, or they dry out. They live under logs, stones and dead leaves, and eat dead leaves and rotting wood. When a log is lifted they hurry away into the dark. Always put the log back.
- **A hedgehog** shelters in a pile of leaves under a hedge in the day, and comes out at night to find beetles, worms and slugs.
- **A worm** lives in damp soil. It comes up when the soil is wet.
- **A centipede** lives under stones and logs. It is long and flat, with one pair of legs on each part of its body, and runs fast. It hunts tiny animals at night. Don't say it has a hundred legs.
- **A ground beetle** lives in the leaf pile, is black and shiny, and hunts at night.
- Nothing is ever hurt on the screen. Animals are always put back.

---

## 4. Lesson 19 · `seeds-bulbs` · Seeds and bulbs

**He finds out:** some plants grow from a bulb, not a seed. Roots grow down, the shoot grows up, and it flowers.
**Place:** the garden bed by the gate, in a cut-away pot: the front of the pot opens like a door (`flap`) so he sees the soil inside.
**Actors:** *bulb* sits round and brown with a papery skin; white roots creep out of its flat bottom, then a green tip pushes out of the top. *Tulip* rises, leaves unroll, a closed bud, then the petals open into a red cup. *Daffodil* opens yellow, with a trumpet.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | A round brown thing lies in the tray. He holds it up to the light. He hangs up *bulb* | "This is a *bulb*." "It is not a seed." |
| 2 | He plants it, pointy end up, and covers it. He opens the side of the pot. | "The *pointy* end goes up." |
| 3 | Days go by. Roots creep down, the shoot pushes up through the soil | "Roots grow *down*." "The shoot grows *up*." |
| 4 | Leaves, a bud, and the flower opens. He hangs up *tulip* | "It is a *tulip*." |

**His go:** "Plant the *bulb*. Pointy end up." · "Open the side of the *pot*." · "Hang up its name: *tulip*." It ends: the tulip opens fully, and the bee he knows comes to it.

**Arrival, step 2:** his sunflower seed lies in the tray beside the bulb. "A *seed* and a *bulb*." "Both grow into plants." **Arrival, step 3:** daffodils open next to the tulips. "A *daffodil* grows from a bulb too." An onion is in the vegetable bed. "An *onion* is a bulb we eat."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `sb-tag-bulb` | 1 | tag | Hang up the word *bulb*. | **bulb → bulb** · empty tags: bulb, seed | It is round and brown. | Yes! That is a bulb. |
| `sb-plant` | 1 | put | Plant the *bulb*, pointy end up. | **bulb, pointy end up → the hole** · bulb upside down | upside down: The shoot comes out of the point. | Yes! Pointy end up. |
| `sb-open` | 1 | open | What is happening under the *soil*? | the tab on the side of the pot | Pull the tab. | Yes! Roots and a shoot. |
| `sb-roots` | 1 | put | Where do the *roots* grow? | **roots → under the bulb** · on top of the bulb | on top: The shoot grows there. | Yes! Roots grow down. |
| `sb-tag-tulip` | 1 | tag | Hang up the word *tulip*. | **tulip → tulip** · empty tags: tulip, bulb | It grew from the bulb. | Yes! That is a tulip. |
| `sb-next` | 2 | next | The shoot is up. What comes *next*? | **leaves and bud → ring** · flower · bulb | flower: Leaves come before the flower. bulb: That was first. | Yes! Leaves, then a bud. |
| `sb-order` | 2 | order | Put them in *order*. | cards: **bulb 1**, **shoot 2**, **tulip 3** | First the bulb, then the shoot, then the flower. | Yes! Bulb, shoot, tulip. |
| `sb-which` | 2 | sort | Seed or *bulb*? | **sunflower seed → seed**, **bean → seed**, **tulip bulb → bulb**, **daffodil bulb → bulb** | seed: It is small and flat. bulb: It is round, with a point. | Yes! Two seeds and two bulbs. |
| `sb-from` | 2 | put | What did the *tulip* grow from? | **bulb → ring under the tulip** · seed | seed: The sunflower grew from a seed. | Yes! A tulip grows from a bulb. |
| `sb-need-soil` | 2 | tap | Where does the bulb *grow*? | **in the soil** · on the path · in the pond | path: It is hard. pond: It is wet water, not soil. | Yes! In the soil. |
| `sb-tag-daffodil` | 3 | tag | Hang up the word *daffodil*. | **daffodil → daffodil** · empty tags: daffodil, tulip | It is yellow, with a trumpet. | Yes! That is a daffodil. |
| `sb-daff-from` | 3 | put | What did the *daffodil* grow from? | **bulb → ring** · seed | It is like the tulip. | Yes! A bulb. |
| `sb-tag-onion` | 3 | tag | Hang up the word *onion*. | **onion → onion** · empty tags: onion, tulip | We eat it. | Yes! An onion is a bulb. |
| `sb-sort` | 3 | sort | What does it grow *from*? | **tulip → bulb**, **daffodil → bulb**, **sunflower → seed**, **bean plant → seed** | tulip, daffodil: They grow from bulbs. sunflower, bean plant: They grow from seeds. | Yes! Bulbs and seeds. |
| `sb-tag-all` | 3 | tag | Hang up all three *words*. | **bulb**, **tulip**, **daffodil**, each → its own | bulb: It is round, with a point. tulip: It is a red cup. daffodil: It has a trumpet. | Yes! You know bulbs. |

## 5. Lesson 20 · `plant-needs` · What a plant needs

**He finds out:** a plant needs water, light and warmth to grow and stay healthy. He finds it out with a fair test: three bean plants the same, with one thing different for each.
**Place:** the potting shed, with a shelf by the window, a cupboard with two doors (`doors`, known), and the cold step outside the door. His own bean plant is on the shelf.
**Actors:** *dry bean plant* droops, leaves hanging; after water, the water soaks down, and the leaves lift slowly. *Dark bean plant* in the cupboard is thin, pale yellow and leaning; in the light, it turns green over the days that pass, and stands up straight. *Cold bean plant* on the frosty step is small and still, with frost on its leaves; in the warm, the frost melts and it grows a new leaf.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | Three bean plants, the same, in the same pots. "I change just *one* thing." | "Three bean plants. All the *same*." |
| 2 | One gets no water. Days go by. It droops. He gives it water. It lifts. He hangs up *water* | "No water. It *droops*." "It needs *water*." |
| 3 | One goes in the cupboard. Days go by. He opens the doors: thin and yellow. He puts it on the shelf in the light. It turns green. He hangs up *light* | "In the dark, it goes *yellow*." "It needs *light*." |
| 4 | One goes on the cold step. Frost. He brings it inside. It grows. He hangs up *warm* | "Too cold. It cannot *grow*." "It needs to be *warm*." |
| 5 | All three stand together, green and growing | "Water, light, and warm." |

**His go:** "This one is *dry*. Help it." · "Open the *cupboard*." · "This one is *cold*. Bring it in." It ends: his own bean plant on the shelf grows a new leaf.

**Arrival, step 2:** the three plants are on the shelf again, each with a new problem, and he has to look to find out which. **Arrival, step 3:** the tulip from lesson 19, and a sunflower seedling. "Every plant needs them."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `pn-water` | 1 | care | This plant is *dry*. Help it. | **watering can → dry plant** · the Sun | It has light. The soil is dry. | Yes! It drinks and lifts up. |
| `pn-tag-water` | 1 | tag | Hang up the word *water*. | **water → water** · empty tags: water, light | It drank it. | Yes! It needs water. |
| `pn-open` | 1 | open | Open the *cupboard*. | the tab on the doors | Pull the tab. | Yes! It is yellow in the dark. |
| `pn-light` | 1 | put | It needs *light*. Where does it go? | **yellow plant → shelf by the window** · back in the cupboard | cupboard: It is dark in there. | Yes! It turns green in the light. |
| `pn-warm` | 1 | put | This one is too *cold*. Where does it go? | **cold plant → inside, by the shelf** · on the step | step: It is frosty there. | Yes! It can grow in the warm. |
| `pn-tag-light` | 1 | tag | Hang up the word *light*. | **light → light** · empty tags: light, water | The window lets it in. | Yes! It needs light. |
| `pn-which` | 2 | care | What does *this* plant need? Look closely. | **watering can → droopy plant** · the Sun · warm blanket | Sun: It has light. It is green. blanket: It is warm in here. The soil is dry. | Yes! It needed water. |
| `pn-which-2` | 2 | care | What does *this* one need? | **the Sun → yellow plant** · watering can | watering can: The soil is wet. It is yellow and thin. | Yes! It needed light. |
| `pn-tag-warm` | 2 | tag | Hang up the word *warm*. | **warm → warm** · empty tags: warm, light | Not too cold. | Yes! It needs to be warm. |
| `pn-fair` | 2 | tap | Which one has *no* water? | **the pot with dry, cracked soil** · two pots with dark, wet soil | Look at the soil. | Yes! That soil is dry. |
| `pn-sort` | 2 | sort | Will it *grow*? | **plant with water, light and warmth → grows**, **plant in the cupboard → won't grow**, **plant on the frosty step → won't grow** | cupboard: It has no light. step: It is too cold. | Yes! Only one has all three. |
| `pn-tulip` | 3 | care | The *tulip* is drooping. Help it. | **watering can → tulip** · the Sun | It is in the Sun. The soil is dry. | Yes! Tulips need water too. |
| `pn-seedling` | 3 | put | The *seedling* is pale. Where does it go? | **seedling → in the light** · in the shade under the shelf | shade: There is not much light there. | Yes! Now it can turn green. |
| `pn-three` | 3 | build | Give the plant *all* it needs. | **water → soil**, **Sun → sky**, **warm (the shed door shut) → door** | water: Into the soil. Sun: In the sky. warm: Shut the cold out. | Yes! Water, light and warm. |
| `pn-tag-all` | 3 | tag | Hang up all three *words*. | **water**, **light**, **warm**, each → its own | water: For the soil. light: From the window. warm: Not on the frosty step. | Yes! You know what a plant needs. |

## 6. Lesson 21 · `grow-big` · From seed to grown plant

**He finds out:** a seed grows into a seedling, then a young plant, then a grown plant that makes new seeds.
**Place:** the sunny bed by the fence, with a tall cane beside the plant. **Move:** `cane`, five marks.
**Actors:** *sunflower seed* in the soil. *Seedling* with two small round leaves. *Young sunflower*, knee high, with big rough leaves. *Grown sunflower*, taller than the fence; the flower head turns towards the light. *Seeds* fill the flower head; one falls, a bird takes another.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He plants a sunflower seed by the cane. Water. He pulls the tab to the first mark. Two round leaves come up. He hangs up *seedling* | "A baby plant. A *seedling*." |
| 2 | Next marks: it grows taller, more leaves | "It grows *taller*." |
| 3 | Top mark: taller than the fence. The flower opens. He hangs up *grown* | "Now it is a *grown* sunflower." |
| 4 | The flower head is full of seeds. One falls into the soil | "It makes new *seeds*." "And it starts again." |

**His go:** "Plant the *seed*." · "Help it grow. Pull it up the *cane*." · "Hang up the word *seedling*." It ends: the seed that fell sends up a new seedling at the foot of the big sunflower.

**Arrival, step 2:** his own bean plant beside the sunflower, with pods. "Your bean plant is *grown* too." **Arrival, step 3:** the tulip and the daffodil come back. "Every plant grows *up* and makes something new."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `gb-plant` | 1 | put | Plant the sunflower *seed*. | **seed → soil by the cane** · on the path | path: It is hard. | Yes! In the soil. |
| `gb-cane` | 1 | open | Help it *grow*. Pull it up the cane. | the tab on the cane | Pull the tab up. | Yes! A seedling. |
| `gb-tag-seedling` | 1 | tag | Hang up the word *seedling*. | **seedling → seedling** · empty tags: seedling, seed | It has two small leaves. | Yes! That is a seedling. |
| `gb-tag-grown` | 1 | tag | Hang up the word *grown*. | **grown → grown** · empty tags: grown, seedling | It is taller than the fence. | Yes! A grown sunflower. |
| `gb-seeds` | 1 | tap | Where are the new *seeds*? | **the flower head** · the leaves · the stem | Look at the big flower. | Yes! In the flower head. |
| `gb-order` | 2 | order | Put them in *order*. | cards: **seed 1**, **seedling 2**, **young plant 3**, **grown 4** | First the seed. Last the big flower. | Yes! From seed to grown plant. |
| `gb-next` | 2 | next | It is a seedling. What comes *next*? | **young plant → ring** · grown sunflower · seed | grown: It must grow more first. seed: That came first. | Yes! It grows taller. |
| `gb-next-2` | 2 | next | The flower is full of seeds. What comes *next*? | **a seed falls → ring on the soil** · a seedling grows in the sky | It falls down to the soil. | Yes! A new seed in the soil. |
| `gb-bean` | 2 | put | Your bean plant is *grown*. What does it make? | **pods → on the bean plant** · flower head | flower head: That is the sunflower's. | Yes! Pods, with beans inside. |
| `gb-sort` | 2 | sort | Young or *grown*? | **seedling → young**, **young sunflower → young**, **grown sunflower → grown**, **bean plant with pods → grown** | young: It is still small. grown: It makes seeds. | Yes! Young and grown. |
| `gb-tulip` | 3 | next | The tulip bulb is in the soil. What comes *next*? | **shoot → ring** · tulip flower · seedling | flower: The shoot comes first. seedling: That is from a seed. | Yes! A shoot comes up. |
| `gb-match` | 3 | sort | What does it grow *into*? | **sunflower seed → sunflower**, **bean → bean plant**, **bulb → tulip** | Each one grows into its own plant. | Yes! The same kind of plant. |
| `gb-tallest` | 3 | tap | Which one is *grown*? | **the sunflower taller than the fence** · the seedling · the seed | It has a flower and seeds. | Yes! It is grown. |
| `gb-circle` | 3 | order | Put them *round* the circle. | cards: **seed**, **seedling**, **grown plant**, **seeds** on a ring of four places | It ends with seeds, and starts again. | Yes! It goes round and round. |
| `gb-tag-all` | 3 | tag | Hang up all three *words*. | **seed**, **seedling**, **grown**, each → its own | seed: It is small. seedling: Two little leaves. grown: Taller than the fence. | Yes! You know how a plant grows. |

---

## 7. Lesson 22 · `alive-dead` · Alive, dead, never alive

**He finds out:** some things are alive, some were alive once and are dead, and some were never alive. He finds out by going back in time.
**Place:** the edge of the lawn by the oak. **Move:** `rewind`, a strip with a thumb tab along the bottom of the picture.
**Actors:** *leaf on the oak* moves in the wind. *Fallen leaf*, brown and dry, curls. Going back: it rises to its branch and turns green. *Log*: going back, it stands up as a young tree with leaves. *Stone*: going back, it stays a stone, and the grass and the seasons change around it. *Snail* stays still, then puts out its eyes.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The oak, its green leaves moving. A brown leaf lies on the grass | "A leaf on the tree is *alive*." |
| 2 | He pulls the strip back. The brown leaf rises to its branch and turns green. He pulls it forward: it falls and dries. He hangs up *dead* | "It was alive once." "Now it is *dead*." |
| 3 | A stone. He pulls the strip back. It stays a stone, all the way. He hangs up *never alive* | "The stone was *never alive*." |
| 4 | Three places on the lawn: alive, dead, never alive. He puts each one in | "Alive. Dead. Never alive." |

**His go:** "Go back in *time*. Pull the strip." · "Hang up the word *dead*." · "Put it in its *place*." It ends: the oak's leaves move, a new green leaf grows.

**Arrival, step 2:** the old log by the hedge. Going back, it was a tree. "The log was a *tree*." "It is dead." **Arrival, step 3:** a metal spoon and a wooden spoon on the garden table. Going back: the wooden spoon was a tree; the metal spoon was never alive.

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `ad-rewind` | 1 | open | Was the brown leaf ever *alive*? Go back in time. | the tab on the strip | Pull the strip back. | Yes! It was on the tree. |
| `ad-tag-dead` | 1 | tag | Hang up the word *dead*. | **dead → brown leaf** · empty tags: dead, alive | It was alive once. | Yes! The leaf is dead. |
| `ad-stone` | 1 | open | Was the stone ever *alive*? Go back in time. | the tab on the strip | Pull the strip back. | Yes! It was always a stone. |
| `ad-tag-never` | 1 | tag | Hang up the words *never alive*. | **never alive → stone** · empty tags: never alive, dead | It was always a stone. | Yes! The stone was never alive. |
| `ad-sort-1` | 1 | sort | Put each one in its *place*. | **green leaf → alive**, **brown leaf → dead**, **stone → never alive** | green leaf: It is on the tree. brown leaf: It fell and dried. stone: It was always a stone. | Yes! Alive, dead, never alive. |
| `ad-log` | 2 | open | Was the log ever *alive*? | the tab on the strip | Pull the strip back. | Yes! It was a tree. |
| `ad-log-put` | 2 | put | Where does the *log* go? | **log → dead** · alive · never alive | alive: It has no leaves. It cannot grow. never alive: It was a tree once. | Yes! The log is dead. |
| `ad-snail` | 2 | put | The snail is very *still*. Where does it go? | **snail → alive** · dead | dead: Wait and watch. Its eyes come out. | Yes! It is alive. It was resting. |
| `ad-sort-2` | 2 | sort | Alive, dead or *never alive*? | **robin → alive**, **twig on the ground → dead**, **pebble → never alive**, **oak → alive** | robin, oak: They grow. twig: It fell off the tree. pebble: It was always a stone. | Yes! You sorted them. |
| `ad-odd` | 2 | tap | Which one was *never* alive? | **the marble** · the twig · the dead leaf | twig, leaf: They came from a tree. | Yes! A marble was never alive. |
| `ad-spoons` | 3 | open | Go back in time. Where did the *wooden* spoon come from? | the tab on the strip | Pull the strip back. | Yes! It was a tree. |
| `ad-spoon-put` | 3 | sort | Was it ever *alive*? | **wooden spoon → dead**, **metal spoon → never alive** | wooden spoon: It was made from a tree. metal spoon: It was never alive. | Yes! One was a tree. |
| `ad-living` | 3 | care | Show it is *alive*. Help it grow. | **watering can → the bean seedling** · the pebble | pebble: Water won't make it grow. | Yes! Living things grow. |
| `ad-sort-3` | 3 | sort | Put them *all* away. | **bean plant → alive**, **wooden spoon → dead**, **metal spoon → never alive**, **snail → alive** | bean plant, snail: They grow. wooden spoon: It was a tree. metal spoon: It was never alive. | Yes! All in the right place. |
| `ad-tag-all` | 3 | tag | Hang up all three *words*. | **alive**, **dead**, **never alive**, each → its own | alive: It grows. dead: It was alive once. never alive: Always a stone. | Yes! You know all three. |

## 8. Lesson 23 · `home-fits` · A home that fits

**He finds out:** a habitat gives an animal what it needs. Woodlice need damp and dark. A hedgehog needs shelter. A worm needs damp soil.
**Place:** the bottom of the garden: the old log, a hot dry stone in the sun, the hedge with a leaf pile. **Move:** `roll`, used here for the first time.
**Actors:** *woodlice* walk with many small legs, feelers moving; in the light they hurry to the dark edge; on dry stone they stop and hurry on. *Hedgehog* curls under the leaves, breathing; at dusk it uncurls and snuffles off across the lawn. *Worm* stretches and pulls through wet soil.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He rolls the log over. Woodlice hurry into the dark. | "*Woodlice* live under here." |
| 2 | He touches the ground under the log: dark and damp. He hangs up *damp* | "It is dark. It is *damp*." |
| 3 | He puts a woodlouse on the hot stone. It hurries back to the log. He hangs up *habitat* | "The stone is *dry*. It goes back." "The log is its *habitat*." |
| 4 | He rolls the log back gently | "I put the log *back*." |

**His go:** "Roll the *log* over." · "Hang up the word *damp*." · "Help the woodlouse find its *home*." It ends: the log rolls back, and a woodlouse's feelers peep out at the edge.

**Arrival, step 2:** a hedgehog asleep in the leaf pile under the hedge. "The *hedgehog* sleeps here in the day." "The leaves are its *shelter*." **Arrival, step 3:** rain falls on the lawn, and a worm comes up. "A worm needs damp soil."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `hf-roll` | 1 | open | Who lives under the *log*? | the tab on the log | Roll it over. | Yes! Woodlice. |
| `hf-tag-damp` | 1 | tag | Hang up the word *damp*. | **damp → under the log** · empty tags: damp, dry | It is a little wet. | Yes! It is damp. |
| `hf-home` | 1 | put | Help the woodlouse find its *home*. | **woodlouse → under the log** · on the hot stone | stone: It is dry and sunny. | Yes! Dark and damp. |
| `hf-tag-habitat` | 1 | tag | Hang up the word *habitat*. | **habitat → the log** · empty tags: habitat, stone | It is where it lives. | Yes! The log is its habitat. |
| `hf-back` | 1 | care | Put the log *back*. | the tab on the log | Roll it back gently. | Yes! Now they are safe. |
| `hf-sort` | 2 | sort | Damp or *dry*? | **under the log → damp**, **under the leaf pile → damp**, **the stone in the sun → dry**, **the path → dry** | log, leaf pile: It is dark and wet. stone, path: The sun dries them. | Yes! Two damp, two dry. |
| `hf-tag-shelter` | 2 | tag | Hang up the word *shelter*. | **shelter → leaf pile** · empty tags: shelter, food | It hides it and keeps it warm. | Yes! The leaves are shelter. |
| `hf-hedgehog` | 2 | put | Where does the *hedgehog* sleep in the day? | **hedgehog → leaf pile under the hedge** · on the open lawn | lawn: There is nowhere to hide. | Yes! Under the leaves. |
| `hf-why` | 2 | tap | Why does the woodlouse *hurry* off the stone? | **the hot sun on the stone** · the leaf pile · the log | It is too dry for it. | Yes! It needs damp. |
| `hf-food` | 2 | care | The hedgehog wakes up. What does it *eat*? | **beetle → hedgehog** · leaf | leaf: It eats small animals. | Yes! It finds beetles at night. |
| `hf-worm` | 3 | put | Where does the *worm* live? | **worm → damp soil** · dry path | path: It is hard and dry. | Yes! It needs damp soil. |
| `hf-rain` | 3 | care | Bring the worm *up*. | **rain cloud → sky** · the Sun | Sun: It dries the soil. Worms come up when it rains. | Yes! It comes up in the rain. |
| `hf-match` | 3 | sort | Which home *fits*? | **woodlouse → under the log**, **hedgehog → leaf pile**, **worm → soil** | woodlouse: Dark and damp. hedgehog: A shelter of leaves. worm: Damp soil. | Yes! Each one in its home. |
| `hf-wrong` | 3 | tap | Which animal is in the *wrong* home? | **the worm on the hot stone** · the woodlouse under the log · the hedgehog in the leaves | It needs damp soil. | Yes! Let's take it home. |
| `hf-tag-all` | 3 | tag | Hang up all three *words*. | **habitat**, **damp**, **shelter**, each → its own | habitat: Where it lives. damp: A little wet. shelter: It keeps it safe. | Yes! You know what a home gives. |

## 9. Lesson 24 · `tiny-homes` · Tiny homes

**He finds out:** there are tiny homes all over the garden: under a stone, in a leaf pile, under the log. Each one has its own animals.
**Place:** the same bottom of the garden, closer. **Moves:** `roll` (known) for the stone, `flap` (known) to lift the top leaves of the leaf pile.
**Actors:** *centipede* runs fast and flat, its many legs moving in a wave, and goes under the stone's edge. *Ground beetle* black and shiny, walks, stops, its feelers moving. *Woodlice* as in 23.

**Ollie's turn, 3 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He rolls the stone over. A centipede runs. He hangs up *centipede* | "Under the *stone*." "A *centipede*. It runs fast." |
| 2 | He lifts the top leaves. A beetle. He hangs up *beetle* | "In the *leaf pile*." "A shiny black *beetle*." |
| 3 | He puts the stone back and lays the leaves down again | "Tiny *homes*." "I put them back." |

**His go:** "Roll the *stone*." · "Lift the *leaves*." · "Hang up its name: *beetle*." It ends: the stone and the leaves are back, and a beetle walks along the edge.

**Arrival, step 2:** the log from lesson 23, with its woodlice. "Three tiny homes. A different animal in each." **Arrival, step 3:** a crack in the old wall, with a spider at the edge of its web. "A *crack* in the wall is a tiny home too."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `th-roll` | 1 | open | Who lives under the *stone*? | the tab on the stone | Roll it over. | Yes! A centipede. |
| `th-tag-centipede` | 1 | tag | Hang up the word *centipede*. | **centipede → centipede** · empty tags: centipede, woodlouse | It is long, with lots of legs. | Yes! That is a centipede. |
| `th-leaves` | 1 | open | Who lives in the *leaf pile*? | the tab on the top leaves | Lift the leaves. | Yes! A beetle. |
| `th-tag-beetle` | 1 | tag | Hang up the word *beetle*. | **beetle → beetle** · empty tags: beetle, centipede | It is black and shiny. | Yes! That is a beetle. |
| `th-back` | 1 | care | Put their homes *back*. | **stone → its place**, **leaves → the pile** | Gently, on top. | Yes! Now they are safe. |
| `th-home` | 2 | sort | Take them *home*. | **centipede → under the stone**, **beetle → leaf pile**, **woodlouse → under the log** | centipede: It was under the stone. beetle: It was in the leaves. woodlouse: It was under the log. | Yes! Each one in its tiny home. |
| `th-same` | 2 | tap | What is the *same* about all three homes? | **dark and damp** (the drop and moon sign) · hot and dry (the sun sign) | Lift them and feel the ground. | Yes! They are all dark and damp. |
| `th-legs` | 2 | tap | Which one has the *most* legs? | **centipede** · beetle · woodlouse | Look at its long body. | Yes! The centipede. |
| `th-tag-leafpile` | 2 | tag | Hang up the words *leaf pile*. | **leaf pile → leaf pile** · empty tags: leaf pile, stone | Lots of dead leaves. | Yes! A leaf pile. |
| `th-find` | 2 | open | Find the *woodlice*. | tabs on the stone, the leaves and the log | Look under each one. | Yes! Under the log. |
| `th-tag-crack` | 3 | tag | Hang up the word *crack*. | **crack → crack in the wall** · empty tags: crack, stone | It is a thin gap in the wall. | Yes! A crack is a tiny home. |
| `th-spider` | 3 | put | Where does the *spider* live? | **spider → crack in the wall** · in the pond | pond: It is not a water animal. | Yes! In the crack, by its web. |
| `th-sort` | 3 | sort | Where does it *live*? | **spider → wall**, **centipede → stone**, **beetle → leaf pile**, **woodlouse → log** | Remember where you found each one. | Yes! Four tiny homes. |
| `th-dry` | 3 | put | It is hot and *sunny*. Where do they go? | **woodlouse → under the log** · on the sunny path | path: It would dry out. | Yes! Into the dark and damp. |
| `th-tag-all` | 3 | tag | Hang up all three *words*. | **centipede**, **beetle**, **leaf pile**, each → its own | centipede: Lots of legs. beetle: Black and shiny. leaf pile: Dead leaves. | Yes! You found the tiny homes. |

---

## 10. Pictures

Paint only these, to match `garden.webp` and the pictures already there. Use what is already there first: the bean plant, the oak, the hedge, the pond, the watering can, the Sun, the bee and the snail.

- **19:** tulip bulb (also upside down: the same picture turned), roots and shoot growing from a bulb (3 stages), tulip (leaves and bud, open flower), daffodil, daffodil bulb, onion, a cut-away pot with a front that opens.
- **20:** potting shed inside (shelf, window, cupboard with two doors), the frosty step, bean plant drooping, bean plant pale and leaning, bean plant with frost.
- **21:** sunflower seed, seedling, young sunflower, grown sunflower with a flower head (also full of seeds), a cane with five marks.
- **22:** a fallen brown oak leaf, a log (and the young tree it was), a twig, a pebble, a glass marble, a metal spoon, a wooden spoon, a film strip with a thumb tab.
- **23:** the bottom of the garden (log, sunny stone, hedge with leaf pile), the log's underside and the ground under it, woodlice, a hedgehog curled and walking, a worm, a rain cloud.
- **24:** a stone and its underside, a centipede, a ground beetle, a wall with a crack, a garden spider by its web.
- Sorting signs: green leaf, brown leaf, grey pebble, drop, sun, moon.
