# Living Things: Year 2, part 2 (lessons 25 to 29)

Written by Claude, 25 Dec 2026, for ChatGPT to build and test. Read `HOW-TO-BUILD-A-LESSON.md` first. The tables work the same way as in `SCRIPT-YEAR-2-PART-1.md`: *tray* is what waits outside the picture, the right things are **bold** with where they go, words between stars are the yellow key words, and a tip that belongs to one thing has the thing in front of it.

## 1. At a glance

These five lessons finish Year 2. In 22 to 24 he found out what a home gives. Now he finds out who eats whom, why an animal can live in a faraway place, what every animal needs, and how young ones grow up. In every lesson he tries something himself and sees what happens.

| # | Chapter | Stage id | Name | The one question | New words | Later | Move |
|---|---|---|---|---|---|---|---|
| 25 | Habitats | `food-chains` | Who eats what | Where does its food come from? | caterpillar, blue tit, food chain | | `chain`, new |
| 26 | Habitats | `hot-cold` | Hot and cold places | Why can it live there? | desert, camel, Arctic | step 2: polar bear; step 3: cactus | `popup`, new; `lens`, halves (known) |
| 27 | Habitats | `wet-places` | The rainforest and the ocean | Why can it live there? | rainforest, sloth, ocean | step 2: clownfish (and its anemone); step 3: turtle | `popup`, `swing` (known) |
| 28 | Animals | `animal-needs` | What animals need | What does every animal need? | food, water, air | | none: he looks after a cat |
| 29 | Animals | `babies-grow` | Babies grow up | What does it grow into? | chick, hen, adult | step 2: chrysalis; step 3: butterfly | `hatch`, new |

How people grow up, washing hands and exercise stay in My Body. Lesson 28 does say that people need food, water and air too.

**The garden fills up.** Look at the front page with every lesson done: it must stay calm. Change something small rather than pile things up, and never show more than three animals at a time.

- **25:** the blue tit in the apple tree.
- **26 and 27:** faraway places don't belong in the garden. They come as four small paper postcards on a string along the fence: desert, Arctic, rainforest, ocean.
- **28:** a stone bird bath with water in it.
- **29:** the hen with two chicks on the lawn, and the butterfly on a flower.

`keepsakes.js` already adds each finished Year 2 lesson's `cover()` to his whole garden. Add the new ids to the `year2` lists there, and an `animals` list. The Animals end scene now comes after lesson 29; the hen and the butterfly join it.

## 2. New for the board

Build each once, in `moves.js` or `board.js`, with nothing about one lesson in it, and add it to the comment at the top of the file.

1. **`chain` (25):** a chain of paper rings along the bottom of the picture, like a party chain. A card hangs from each ring, and there is a paper arrow between two cards. The arrow always points to the one that eats. A thumb tab pulls the chain: the first card moves, then the next, one at a time. A card can also be taken off: the cards after it swing loose, then hang still. `order` questions can use the chain as their numbered places, with arrows between them (three or four cards).
2. **`popup` (26, 27):** a closed paper page lies flat. He pulls its tab up, and a place stands up in three layers, like a pop-up book: the back first, then the middle, then the front, each with a small soft bounce. Pushed down, it folds flat again. In calm mode the layers melt in one after the other.
3. **`hatch` (29):** a crack that runs along a shell as he pulls the tab, in small steps. At the end the two parts open. Used for the egg, and again for the chrysalis.
4. **Two windows** (already there: `view` with a pair) for the questions that show two places at once.
5. **Signs for sorting** with a small picture and a word that can be heard: starts it (a leaf), eats (an open beak) · desert (sand), Arctic (ice), rainforest (a big wet leaf), ocean (a wave) · needs it (a bowl), for fun (a ball) · eats food (an open beak), uses light (the Sun) · looks like it (two cats, big and small), looks different (a tadpole and a frog).

**From Claude's check of lessons 19 to 24, so it doesn't come back:**
- When a wrong *place* has its own tip, use `byPlace` in the question. Tips by thing can't tell two places apart.
- A piece that has moved away from where the scene put it must lose its `sign` (`delete el.dataset.sign`), or the next question's name tag points at nothing.
- Look at the drop places on their background: nothing may float over a cupboard or a door.
- A sign's picture has to show the idea without the word.

## 3. True facts (keep to these)

- **Food chain:** it shows who eats what, and it starts with a plant. The arrow points to the one that eats. A caterpillar eats oak leaves. A blue tit eats caterpillars, and takes many of them to its nest. Greenfly drink from a rose. Ladybirds eat greenfly. Young tadpoles eat pondweed. A stickleback eats tadpoles. A heron eats sticklebacks.
- **Eating is shown gently,** as in lesson 17: the bird takes the caterpillar in its beak and flies to its nest hole. No biting, no blood, nothing struggling.
- **The oak's caterpillar becomes a moth, not a butterfly.** That is why lesson 29 has a *different* caterpillar, black and spiky, on a nettle: it becomes a peacock butterfly. Never use the oak caterpillar in lesson 29.
- **Desert:** very dry; hot in the day. **A camel** has wide feet that don't sink into the sand, long eyelashes that keep sand out, and a hump full of *fat*, which it uses when there is little food. The hump is not full of water. It eats plants, thorny ones too.
- **Cactus and camel never stand in the same picture.** Camels come from Africa and Asia, cacti from America. Lesson 26 says "another desert, far away". A cactus keeps water inside its thick stem.
- **The Arctic** is cold, with ice and snow. **A polar bear** has thick fur and a layer of fat under it, and wide paws that walk on ice. **Never paint a penguin in the Arctic:** they live at the other end of the Earth.
- **Rainforest:** hot and wet, with very tall trees. **A sloth** hangs under a branch with long curved claws, moves very slowly and eats leaves. Tiny green living things grow in its fur, so it looks green among the leaves.
- **Ocean:** deep and salty. **A clownfish** lives among the arms of an **anemone**. The anemone is an animal, not a plant. It stings other fish, but not the clownfish. **A sea turtle** is a reptile with flippers. It swims under water, and comes up to breathe air.
- **Every animal needs food, water and air.** A cat drinks water; milk can make a cat ill. A fish breathes under water, with its gills. You can't see air, but you can see it move a feather.
- **No animal is ever left without what it needs,** not even for a test. A bowl may be empty, and he fills it. The cat sits quietly beside it.
- **Egg to hen:** the hen keeps the egg warm for about three weeks. The chick cracks the shell from inside. It is wet at first, then dry and fluffy. Then it grows feathers, and becomes a hen. **The eggs we eat have no chick inside** (this is in the grown-up's tip for the lesson, because some children worry about it).
- **Caterpillar to butterfly:** the caterpillar eats and grows, hangs upside down, and its last skin comes off. Under it is the chrysalis. Later the chrysalis splits, and a butterfly comes out with soft, folded wings. The wings open and dry before it flies.

---

## 4. Lesson 25 · `food-chains` · Who eats what

**He finds out:** animals get their food from plants or from other animals, and every food chain starts with a plant.
**Place:** a low branch of the oak, with a nest hole in the trunk. **Move:** `chain`.
**Actors:** *caterpillar* (small, green) walks in loops and munches; a neat round bite grows in the leaf. *Blue tit* lands, turns its head in quick little moves, takes the caterpillar and flies to the hole in the trunk; soft cheeping. *Ladybird*, *greenfly*, *tadpole*, *stickleback* and *heron* as before.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He gives the caterpillar a leaf. It munches. He hangs up *caterpillar* | "A *caterpillar*." "It eats the leaf." |
| 2 | A blue tit lands, takes the caterpillar and flies to its nest. He hangs up *blue tit* | "A *blue tit*." "It eats the caterpillar." |
| 3 | He hangs three cards on the paper chain: leaf, caterpillar, blue tit. The arrows slide in. He hangs up *food chain* | "The arrow points to the one that *eats*." "A *food chain*." |
| 4 | He pulls the tab. The leaf moves, then the caterpillar, then the blue tit. The leaf shines | "It starts with a *plant*." |

**His go:** "Give the caterpillar a *leaf*." · "Pull the *chain*." · "Hang up the words *food chain*." It ends: the blue tit looks out of its hole, and flies off to find more.

**Arrival, step 2:** a rose with greenfly, and a ladybird. "Here is another *food chain*." "It starts with a plant too." **Arrival, step 3:** the pond, with weed, a tadpole, a stickleback and the heron. "This food chain is *longer*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `fc-leaf` | 1 | care | Feed the *caterpillar*. | **oak leaf → caterpillar** · worm | It turns away. It eats leaves. | Yes! It eats the leaf. |
| `fc-tag-cat` | 1 | tag | Hang up the word *caterpillar*. | **caterpillar → caterpillar** · empty tags: caterpillar, blue tit | It is small, green and soft. | Yes! That is a caterpillar. |
| `fc-tag-tit` | 1 | tag | Hang up the words *blue tit*. | **blue tit → blue tit** · empty tags: blue tit, caterpillar | It is a little blue and yellow bird. | Yes! That is a blue tit. |
| `fc-order` | 1 | order | Make the *food chain*. | cards on the chain: **leaf 1**, **caterpillar 2**, **blue tit 3** | Start with the plant. | Yes! Leaf, caterpillar, blue tit. |
| `fc-tag-chain` | 1 | tag | Hang up the words *food chain*. | **food chain → the paper chain** · empty tags: food chain, blue tit | It shows who eats what. | Yes! That is a food chain. |
| `fc-bird` | 2 | care | Feed the *blue tit*. | **caterpillar → blue tit** · oak leaf | It turns away. It eats caterpillars. | Yes! It eats the caterpillar. |
| `fc-rose` | 2 | order | Make this *food chain*. | cards on the chain: **rose 1**, **greenfly 2**, **ladybird 3** | Start with the plant. The ladybird eats greenfly. | Yes! Rose, greenfly, ladybird. |
| `fc-first` | 2 | put | What does this chain *start* with? | chain: empty, caterpillar, blue tit. **oak leaf → first ring** · ladybird | A ladybird is an animal. Start with a plant. | Yes! It starts with a plant. |
| `fc-arrow` | 2 | tap | Who eats the *leaf*? Look at the arrow. | **caterpillar** · blue tit | The arrow goes from the leaf to the next card. | Yes! The caterpillar eats the leaf. |
| `fc-gone` | 2 | open | Take the *leaf* away. What happens? | the tab on the first card | Pull the leaf off the chain. | Yes! Without plants, they have no food. |
| `fc-pond` | 3 | order | Make the pond's *food chain*. | cards on the chain: **weed 1**, **tadpole 2**, **stickleback 3**, **heron 4** | Start with the plant. The big bird is last. | Yes! It starts with a plant. |
| `fc-next` | 3 | next | Who eats the *stickleback*? | **heron → last ring** · ladybird · rabbit | ladybird: It eats tiny greenfly. rabbit: It eats only plants. | Yes! The heron eats the fish. |
| `fc-start-sort` | 3 | sort | Does it *start* a food chain, or eat? | **oak leaf → starts it**, **weed → starts it**, **caterpillar → eats**, **heron → eats** | oak leaf, weed: It is a plant. caterpillar, heron: It is an animal. It eats. | Yes! Plants start it. |
| `fc-who` | 3 | open | Who ate this *leaf*? Look underneath. | tabs on three leaves; one has a round bite | Look under the leaf with a bite. | Yes! The caterpillar. |
| `fc-tag-all` | 3 | tag | Hang up all three *words*. | **caterpillar**, **blue tit**, **food chain**, each → its own | caterpillar: It eats leaves. blue tit: It is a bird. food chain: It shows who eats what. | Yes! You know food chains. |

In `fc-gone` the leaf goes back on by itself afterwards, and the chain moves again: everyone has food.

## 5. Lesson 26 · `hot-cold` · Hot and cold places

**He finds out:** animals and plants have bodies that fit the place they live in. A camel fits the desert. A polar bear fits the Arctic.
**Places:** two pop-up pages: the desert and the Arctic. **Move:** `popup`.
**Actors:** *camel* walks slowly, one wide foot after another, each leaving a shallow print; its long lashes close when sand blows. *Polar bear* walks on the ice, shakes snow off its fur, lies down. *Cactus* stands still; its spines catch the light.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He pulls the page up. Sand hills stand up, layer by layer, under a big Sun. He hangs up *desert* | "This is a *desert*." "It is hot and dry." |
| 2 | A camel walks in. He hangs up *camel* | "A *camel* lives here." |
| 3 | He presses a thin paper foot into the sand: it sinks. Then the camel's wide foot: it stays on top | "This foot *sinks*." "The camel's foot is *wide*." |
| 4 | The page folds down. The next one stands up: ice, snow, a grey sea. He hangs up *Arctic* | "This is the *Arctic*." "It is very cold." |
| 5 | Big round prints go across the snow, out of the picture | "Who *lives* here?" |

**His go:** "Pull the *page* up." · "Put the *wide* foot on the sand." · "Hang up the word *camel*." It ends: the camel walks over the hill, and its prints stay behind.

**Arrival, step 2:** the Arctic page stands up. A polar bear follows the prints in. The lens goes over its coat. "A *polar bear*." "Thick *fur* keeps it warm." **Arrival, step 3:** a new page. "Another desert, *far* away." "A *cactus* grows here."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `hc-popup` | 1 | open | Pull the page up. What *place* is it? | the tab on the page | Pull the tab up. | Yes! It is a desert. |
| `hc-tag-desert` | 1 | tag | Hang up the word *desert*. | two windows, desert and Arctic. **desert → desert** · empty tags: desert, Arctic | It is hot and dry, with sand. | Yes! That is a desert. |
| `hc-tag-camel` | 1 | tag | Hang up the word *camel*. | **camel → camel** · empty tags: camel, desert | It has a hump on its back. | Yes! That is a camel. |
| `hc-feet` | 1 | put | Which *foot* stays on top of the sand? | **wide foot → sand** · thin foot | It is thin. It sinks in. | Yes! A wide foot does not sink. |
| `hc-tag-arctic` | 1 | tag | Hang up the word *Arctic*. | two windows, as before. **Arctic → Arctic** · empty tags: Arctic, desert | It is cold, with ice and snow. | Yes! That is the Arctic. |
| `hc-tag-bear` | 2 | tag | Hang up the words *polar bear*. | **polar bear → polar bear** · empty tags: polar bear, Arctic | It is big, with white fur. | Yes! That is a polar bear. |
| `hc-coat` | 2 | open | What keeps it *warm*? Look closely. | the lens on its coat | Move the lens over its fur. | Yes! Thick fur keeps it warm. |
| `hc-place` | 2 | sort | *Desert* or Arctic? | **camel → desert**, **sand → desert**, **polar bear → Arctic**, **ice → Arctic** | camel: Its wide feet walk on sand. sand: It is hot and dry. polar bear: Its thick fur is for the cold. ice: It is frozen. | Yes! Two hot, two cold. |
| `hc-food` | 2 | care | Feed the *camel*. | **thorny bush → camel** · fish | It turns away. It eats plants. | Yes! It eats dry, thorny plants. |
| `hc-hump` | 2 | tap | Where does the camel keep its *fat*? | **hump** · feet · tail | Look on top of its back. | Yes! In its hump. |
| `hc-tag-cactus` | 3 | tag | Hang up the word *cactus*. | **cactus → cactus** · empty tags: cactus, sand | It is green, with sharp spines. | Yes! That is a cactus. |
| `hc-inside` | 3 | open | What is *inside* the cactus? | the tab on the cactus (halves) | Pull it open. | Yes! It keeps water inside. |
| `hc-dry` | 3 | put | It is very *dry* here. Which plant can grow? | **cactus → sand** · reeds | Reeds grow in wet places. | Yes! A cactus keeps water inside. |
| `hc-build` | 3 | build | Make the *camel* ready for the desert. | **hump → back**, **wide feet → legs**, **long lashes → eye** | hump: It goes on its back. wide feet: They walk on the sand. long lashes: They keep sand out of its eyes. | Yes! It fits the desert. |
| `hc-tag-all` | 3 | tag | Hang up all three *words*. | two windows, the camel in one and the bear in the other. **desert**, **Arctic**, **polar bear**, each → its own | desert: Hot and dry. Arctic: Ice and snow. polar bear: Thick white fur. | Yes! You know hot and cold places. |

## 6. Lesson 27 · `wet-places` · The rainforest and the ocean

**He finds out:** a sloth has claws that fit the trees, a clownfish has a home that keeps it safe, and a turtle has flippers that fit the ocean.
**Places:** two pop-up pages: the rainforest and the ocean. **Moves:** `popup` and `swing` (known).
**Actors:** *sloth* turns its head very slowly, reaches out one arm, hooks on, stops. *Clownfish* swims in and out of the anemone with quick little turns; the *anemone's* soft arms wave. *Turtle* swims with long slow strokes, comes up, breathes, goes down; rings on the water.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He pulls the page up. Very tall trees stand up. Rain falls through the leaves and drips. He hangs up *rainforest* | "This is a *rainforest*." "It is hot and wet." |
| 2 | He swings a branch aside. Something green moves. He hangs up *sloth* | "A *sloth*. It is very slow." |
| 3 | He hangs the sloth under a branch. Its claws hook on, one by one | "Its claws *hook* on." |
| 4 | The next page stands up: deep blue water, light from above. He hangs up *ocean* | "This is the *ocean*." "It is deep and salty." |

**His go:** "Swing the *branch*." · "Hang the sloth on the *branch*." · "Hang up the word *sloth*." It ends: the sloth takes a leaf, very slowly, and eats it.

**Arrival, step 2:** the ocean page, close to the bottom. "A *clownfish*." "It lives in an *anemone*." "The anemone *stings* other fish." **Arrival, step 3:** a turtle swims up to the light, breathes, and goes down. "A *turtle*. It is a reptile." "It comes up to *breathe*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `wp-find` | 1 | open | Who is hiding in the *leaves*? | the tab on the branch | Swing the branch. | Yes! A sloth. |
| `wp-tag-rain` | 1 | tag | Hang up the word *rainforest*. | two windows, rainforest and ocean. **rainforest → rainforest** · empty tags: rainforest, ocean | It has tall trees and lots of rain. | Yes! That is a rainforest. |
| `wp-hang` | 1 | put | Where does the *sloth* hang? | **sloth → branch** · smooth rock | Its claws can't hook on to a rock. | Yes! Its claws hook on. |
| `wp-tag-sloth` | 1 | tag | Hang up the word *sloth*. | **sloth → sloth** · empty tags: sloth, branch | It hangs in the tree. | Yes! That is a sloth. |
| `wp-tag-ocean` | 1 | tag | Hang up the word *ocean*. | two windows, as before. **ocean → ocean** · empty tags: ocean, rainforest | It is deep, salty water. | Yes! That is the ocean. |
| `wp-tag-clown` | 2 | tag | Hang up the word *clownfish*. | **clownfish → clownfish** · empty tags: clownfish, anemone | It is orange, with white stripes. | Yes! That is a clownfish. |
| `wp-tag-anemone` | 2 | tag | Hang up the word *anemone*. | **anemone → anemone** · empty tags: anemone, clownfish | It has lots of soft arms. | Yes! It is an animal too. |
| `wp-hide` | 2 | put | A big fish is coming. *Hide* the clownfish. | **clownfish → anemone** · open water | The big fish can see it there. | Yes! The anemone keeps it safe. |
| `wp-place` | 2 | sort | *Rainforest* or ocean? | **sloth → rainforest**, **tall tree → rainforest**, **clownfish → ocean**, **anemone → ocean** | sloth: It hangs in a tree. tall tree: It grows on land. clownfish: It swims. anemone: It lives under water. | Yes! Two and two. |
| `wp-food` | 2 | care | Feed the *sloth*. | **leaf → sloth** · small fish | It turns away. It eats leaves. | Yes! It eats leaves, very slowly. |
| `wp-tag-turtle` | 3 | tag | Hang up the word *turtle*. | **turtle → turtle** · empty tags: turtle, clownfish | It has a shell and flippers. | Yes! That is a turtle. |
| `wp-air` | 3 | put | The turtle must *breathe*. Where does it go? | **turtle → top of the water** · sea bed | There is no air down there. | Yes! It comes up for air. |
| `wp-flipper` | 3 | put | Which *leg* is for swimming? | **flipper → pale outline on the turtle** · tortoise leg | That is a tortoise's leg. It walks on land. | Yes! A flipper is for swimming. |
| `wp-fit` | 3 | sort | Which place *fits*? | **camel → desert**, **polar bear → Arctic**, **sloth → rainforest**, **turtle → ocean** | camel: Wide feet for sand. polar bear: Thick fur for the cold. sloth: Claws for trees. turtle: Flippers for water. | Yes! Each one fits its place. |
| `wp-tag-all` | 3 | tag | Hang up all three *words*. | two windows. **rainforest**, **sloth**, **ocean**, each → its own | rainforest: Tall trees and rain. sloth: It hangs by its claws. ocean: Deep, salty water. | Yes! You know wet places. |

In `wp-hide` the big fish swims up, stops at the anemone's arms and turns away. It never touches the clownfish. Lesson 27 closes the Habitats chapter for now: at the end all four postcards swing on their string, one after the other.

## 7. Lesson 28 · `animal-needs` · What animals need

**He finds out:** every animal needs food, water and air, and so does he. He finds it out by looking after a cat.
**Place:** the doorstep, with the garden behind: a mat, two bowls, a jug. No new move.
**Actors:** *cat* eats from its bowl; laps water with quick little licks, and rings spread in the bowl; sleeps curled up, its side going slowly up and down. *Feather* in front of its nose: it bends away when the cat breathes out, and comes back when it breathes in. This has to be soft, slow and clear: it is the heart of the lesson.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The cat sits by two empty bowls. He puts food in one. It eats. He hangs up *food* | "The cat needs *food*." |
| 2 | He pours water into the other. It laps. He hangs up *water* | "It needs *water*." |
| 3 | The cat sleeps. He holds a feather by its nose. The feather moves out and in. He hangs up *air* | "The feather *moves*." "The cat breathes *air*." |
| 4 | The three names hang together. The cat wakes and stretches | "Every animal needs food, water and *air*." |

**His go:** "Give the cat *water*." · "Hold the feather by its *nose*." · "Hang up the word *air*." It ends: the cat wakes, stretches, and walks out into the garden.

**Arrival, step 2:** the robin, a goldfish in the pond, and the rabbit. "Every animal *breathes*." "A fish breathes *under* water." **Arrival, step 3:** the paper child sits down on the step beside the cat. "You need food, water and *air* too."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `an-food` | 1 | care | The cat needs to *eat*. Help it. | **cat food → bowl** · ball | A ball is for playing. | Yes! The cat needs food. |
| `an-tag-food` | 1 | tag | Hang up the word *food*. | **food → food bowl** · empty tags: food, water | The cat eats it. | Yes! That is food. |
| `an-water` | 1 | care | What does the cat *drink*? | **water jug → bowl** · milk | Milk can make a cat ill. | Yes! The cat needs water. |
| `an-feather` | 1 | put | Is the cat *breathing*? Hold up the feather. | **feather → by its nose** · by its tail | It breathes with its nose. | Yes! The air moves the feather. |
| `an-tag-air` | 1 | tag | Hang up the word *air*. | **air → by the cat's nose** · empty tags: air, water | You can't see it. It moves the feather. | Yes! The cat breathes air. |
| `an-robin` | 2 | care | The bird bath is *empty*. Help the robin. | **watering can → bird bath** · the Sun | The Sun dries the water up. | Yes! The robin needs water. |
| `an-need` | 2 | sort | Does an animal *need* it? | **food → needs it**, **water → needs it**, **ball → for fun**, **toy car → for fun** | food: It must eat. water: It must drink. ball, toy car: It can live without it. | Yes! Food and water. |
| `an-fish` | 2 | tap | Where does the *fish* breathe? | **the gills behind its head** · tail · top fin | Look for the part that opens and shuts. | Yes! Its gills. |
| `an-missing` | 2 | care | What does the *rabbit* need here? | the rabbit has grass; its bowl is empty. **water jug → bowl** · grass | It has grass. Look at its bowl. | Yes! It needed water. |
| `an-plants` | 2 | sort | Does it *eat*, or use light? | **rabbit → eats food**, **robin → eats food**, **bean plant → uses light**, **sunflower → uses light** | rabbit, robin: It is an animal. bean plant, sunflower: It is a plant. It has no mouth. | Yes! Animals eat. Plants use light. |
| `an-child` | 3 | build | Give the child what they *need*. | **food → plate**, **water → glass**, **air → the open window** | food: It goes on the plate. water: It goes in the glass. air: Open the window. | Yes! Food, water and air. |
| `an-all` | 3 | tap | Which cat has *all* it needs? | **the cat with food and water** · the cat with only food · the cat with only water | Look in both bowls. | Yes! Food and water. |
| `an-bag` | 3 | put | We are going for a *walk*. What do you need? | **water bottle → bag**, **sandwich → bag** · toy car | You can walk without a toy car. | Yes! Food and water. |
| `an-both` | 3 | sort | Who *needs* it? | **water → cat and child**, **air (the feather) → cat and child**, **cat food → only the cat**, **sandwich → only the child** | water, air: Every animal needs it. cat food: It is made for cats. sandwich: It is made for people. | Yes! All animals need water and air. |
| `an-tag-all` | 3 | tag | Hang up all three *words*. | **food**, **water**, **air**, each → its own | food: You eat it. water: You drink it. air: You breathe it. | Yes! You know what animals need. |

In `an-all` the two other cats get what is missing as soon as he has answered.

## 8. Lesson 29 · `babies-grow` · Babies grow up

**He finds out:** young animals grow into adults. Some look like their mother from the start, and some change completely.
**Place:** the grass by a small wooden hen house, with a nest of straw. **Move:** `hatch`.
**Actors:** *hen* sits down on the egg, fluffs her feathers, and later scratches in the grass. *Chick* pushes, stops, pushes again; it is wet and thin, then dry, yellow and round; it runs in quick little steps. *Young hen*: half fluff, half feathers. *Caterpillar* (black, spiky, on a nettle) hangs upside down in a hook shape; its skin slides off. *Butterfly* comes out with small folded wings; the wings fill, open, dry, and beat slowly; then it flies.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | An egg in the straw. The hen sits down on it. Days go by | "This egg has a chick *inside*." "The hen keeps it warm." |
| 2 | He pulls the tab along the crack. The shell opens. A wet chick. It dries and gets fluffy. He hangs up *chick* | "It *hatches*." "A *chick*." |
| 3 | Days go by. Feathers grow in the yellow fluff | "It grows *feathers*." |
| 4 | More days. A brown hen stands there. He hangs up *hen* | "Now it is a *hen*." |
| 5 | He hangs up *adult* on her | "An *adult* is grown up." |

**His go:** "Help the hen sit on the *egg*." · "Open the *egg*." · "Hang up the word *chick*." It ends: the chick runs to the hen and goes under her wing.

**Arrival, step 2:** a caterpillar on a nettle leaf. It hangs upside down, and its skin comes off. "Another *caterpillar*, on a nettle." "Its skin comes off." "A *chrysalis*." **Arrival, step 3:** the same chrysalis, and it moves. It splits, and the butterfly comes out. "A *butterfly* comes out." "Its wings open and *dry*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `bg-hatch` | 1 | open | What is inside the *egg*? | the tab on the crack | Pull the tab along the crack. | Yes! A chick. |
| `bg-tag-chick` | 1 | tag | Hang up the word *chick*. | **chick → chick** · empty tags: chick, hen | It is small, yellow and fluffy. | Yes! That is a chick. |
| `bg-tag-hen` | 1 | tag | Hang up the word *hen*. | **hen → hen** · empty tags: hen, chick | She is big, with brown feathers. | Yes! That is a hen. |
| `bg-order` | 1 | order | Put them in *order*. | cards: **egg 1**, **chick 2**, **hen 3** | First the egg. Last the hen. | Yes! Egg, chick, hen. |
| `bg-tag-adult` | 1 | tag | Hang up the word *adult*. | the cat and her kitten. **adult → the cat** · empty tags: adult, kitten | An adult is grown up. | Yes! The cat is the adult. |
| `bg-tag-chrys` | 2 | tag | Hang up the word *chrysalis*. | **chrysalis → chrysalis** · empty tags: chrysalis, leaf | It hangs from the stem. | Yes! That is a chrysalis. |
| `bg-warm` | 2 | care | What does the *egg* need? | **hen → nest** · watering can | It isn't a seed. It needs to be warm. | Yes! The hen keeps it warm. |
| `bg-pairs` | 2 | sort | What does it grow *into*? | **chick → hen**, **kitten → cat**, **tadpole → frog** | chick: It grows feathers. kitten: It has soft fur. tadpole: It grows legs in the pond. | Yes! Each one grows up. |
| `bg-next` | 2 | next | The chick is fluffy. What comes *next*? | **young hen, half feathers → ring** · hen · egg | hen: It must grow more first. egg: That came first. | Yes! It grows feathers. |
| `bg-adult` | 2 | tap | Which rabbit is the *adult*? | **the big rabbit** · two baby rabbits | An adult is grown up. | Yes! The big rabbit. |
| `bg-tag-fly` | 3 | tag | Hang up the word *butterfly*. | **butterfly → butterfly** · empty tags: butterfly, chrysalis | It has big wings. | Yes! That is a butterfly. |
| `bg-out` | 3 | open | What comes *out*? | the tab on the chrysalis | Pull the tab along the crack. | Yes! A butterfly. |
| `bg-order-2` | 3 | order | Put them in *order*. | cards: **caterpillar 1**, **chrysalis 2**, **butterfly 3** | First it eats. Last it flies. | Yes! It changes a lot. |
| `bg-same` | 3 | sort | Does the baby *look* like the adult? | **kitten → looks like it**, **baby rabbit → looks like it**, **tadpole → looks different**, **caterpillar → looks different** | kitten: It is like a small cat. baby rabbit: It is like a small rabbit. tadpole: A frog has legs. caterpillar: A butterfly has wings. | Yes! Two alike, two different. |
| `bg-tag-all` | 3 | tag | Hang up all three *words*. | **chick**, **hen**, **butterfly**, each → its own | chick: Small and fluffy. hen: She is the adult. butterfly: It has wings. | Yes! You know how they grow up. |

Lesson 29 closes the Animals chapter and Year 2. The end scene is the one that is there now, with the hen, her chicks and the butterfly added.

---

## 9. Pictures

Paint only these, to match `garden.webp` and the pictures already there. Look in `art/` first. Already there: the oak, oak leaf, rose, greenfly, ladybird, pondweed, tadpole, stickleback, goldfish, frog, heron, worm, rabbit, cat, kitten, cat food, tortoise leg, feather, watering can, drop, Sun, reeds, child, plate, ball, toy car, robin, stone, nest.

- **25:** green caterpillar (body in parts, so it can loop), blue tit (standing, flying, with the caterpillar), a leaf with a round bite, a nest hole in the trunk, a paper ring and a paper arrow for the chain.
- **26:** desert in three layers, Arctic in three layers, camel (walking; hump, feet and lashes as parts), a wide foot and a thin foot from the side, polar bear (legs as parts), a close-up of thick fur for the lens, prints in snow, a thorny bush, a different desert with cacti, a cactus and its wet inside.
- **27:** rainforest in three layers, ocean in three layers, sloth (hanging, arms as parts), a branch that swings, a tall tree, clownfish, anemone (arms as parts), a big plain grey fish, sea turtle (flippers as parts).
- **28:** the doorstep with a mat, two bowls (empty, full), a jug of water, a glass of milk, a stone bird bath, a cat asleep if there is none, a sandwich, a water bottle, a small bag.
- **29:** hen (sitting, standing), an egg in straw and the two halves of its shell, a chick (wet, fluffy), a young hen with half feathers, a small hen house, a nettle, a black spiky caterpillar (on the leaf, hanging), a chrysalis (closed, split), a peacock butterfly (wings folded, wings open).
- Four small postcards for the garden, made from the four places. Signs for sorting: section 2.
