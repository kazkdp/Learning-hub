# Living Things: Plants, lessons 7 to 12b

Written by Claude, 24 Dec 2026, for ChatGPT to build and test. It replaces the first version of this file, which was written before the board, Ollie's curtain and the tray existed. Read `HOW-TO-BUILD-A-LESSON.md` first. What the board has to learn is in `SCRIPT-RECEPTION.md` section 1; the tables work the same way as there.

**Most pictures and the seven paper moves are already there** (`art/plants/`, `moves.js`), and they are good. The lessons around them are new. The old `plants/` lessons go.

| Lesson | Stage id | The one question | New words | Later | Move |
|---|---|---|---|---|---|
| 7 Wild flowers nearby | `wild-flowers` | When do these flowers open? | daisy, dandelion | step 3: buttercup | `tab`, the Sun |
| 8 Flowers people grow | `garden-flowers` | Who planted it? | greenhouse, lavender | step 2: rose | `doors` |
| 9 Names of trees | `tree-names` | Which tree is it from? | oak, acorn | step 2: horse chestnut; step 3: holly | `swing` |
| 10 Roots and stems | `roots-stems` | What holds a plant up, and what holds it down? | stem, roots | step 3: poppy | `flap` |
| 11 Flowers, leaves and trunks | `plant-tree` | Is a tree a plant too? | trunk, branch | step 2: blossom | `path` |
| 11b Fruit, seeds and parts we eat | `food-parts` | What is inside a fruit? | tomato, fruit | step 2: peas; step 3: carrot | `halves` |
| 12 Trees through the year | `tree-year` | What happens to a tree in one year? | year | step 2: evergreen; step 3: deciduous | `wheel` |
| 12b Living or not living | `living-or-not` | How do we know it is living? | living, not living | | he sorts |

## 1. Rules for these lessons

- **New for `board.js`:** `turn`, the wheel. He turns it (drag, tap or keys), and then puts a tag on or taps the tree he sees. Turning is never a mistake. Two trees on one wheel are always at the same time of the year.
- **One new paper move in a lesson,** and Ollie shows it first. A move that has come back is used without a new explanation.
- **Trays for sorting** (`tray`, `tray2`) stand in the picture as two places. Each has a small picture sign and a word that can be heard. A thing that lands does something true: the tomato opens, the oak loses its leaves, the snail comes out.
- **Views:** `lawn`, `house`, `patch`, `wood`, `veg` and `pots` are paintings that exist. The camera goes there from the garden, or the page turns, and comes back at the end. Each of these is over 330 KB: only one of them in a lesson, plus the garden.
- Days, months and seasons are never named to him. The Grown-ups page may name them.
- Everybody's hands are a grown-up's when something is cut: "A grown-up cut this one." No knife is shown.

**True facts (keep to these)**

- Daisy: white petals round a yellow middle, spoon-shaped leaves flat on the ground. Dandelion: yellow all over, bare hollow stalk, zigzag leaves flat on the ground. Both close in the evening and open in the light. Dandelion seeds fly, each on its own parachute. Buttercup: five shiny yellow petals.
- Lavender: thin upright stems, tiny purple flowers. Rose: thorns on a woody stem.
- Oak: wavy, rounded leaf edges, acorns in cups. Horse chestnut: one leaf has five long parts that meet at one stalk; conkers in a green case with short spikes. Holly: thick leaves with sharp points, red berries close to the twig; the berries are not food for people.
- An acorn stays in the soil. The root comes first.
- Dandelion: one long thick root. Sunflower: many side roots. Poppy: thin hairy stem, four red petals. A bean stem winds; the cane is not a part of the plant.
- A tree has roots, a trunk, branches, leaves and flowers. The trunk is its stem.
- A tomato and a pea pod are fruits; the peas are seeds, joined along one side. A carrot is a root. Lettuce is leaves.
- Oak and birch lose all their leaves every year. Holly and pine are green all year; they do drop old leaves, so never say "never loses a leaf". Pine leaves are needles.
- A bare tree is living. A still snail is living. A toy that moves is not. No wood, shells, picked flowers, dry leaves or loose seeds in "living or not": they come in Year 2.

---

## 2. Lesson 7 · `wild-flowers` · Wild flowers nearby

**He finds out:** daisies and dandelions close when it gets dark and open in the light. **Starts:** he knows the Sun opens leaves (lesson 2). Now he moves the Sun himself, up from behind the hill.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The camera goes to `lawn`. One daisy among the grass moves a little in the wind. He hangs up *daisy* | "These flowers grow by themselves." "A *daisy*." |
| 2 | A dandelion beside it. He hangs up *dandelion* | "It is yellow all over." "A *dandelion*." |
| 3 | He pulls the tab down. The Sun sinks behind the hill with a warm glow, it gets dim, the petals fold up one by one | "The Sun goes *down*. They close." |
| 4 | He pulls it up. The light comes across the grass, and they open again | "The Sun comes *up*. They open." |

**His go:** (it is dim) "Pull the *Sun* up." · "Hang up its name: *daisy*." · "Hang up its name: *dandelion*." It ends: a bee comes to the open daisy.

**Arrival, step 3:** a buttercup, its petals shine as the light crosses. "This is a *buttercup*. It has five shiny petals."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `w-tag-dandelion` | 1 | tag | Hang up the word *dandelion*. | **dandelion → dandelion** · empty tags: daisy, dandelion | It is yellow all over. | Yes! That is the dandelion. |
| `w-open` | 1 | open | It is dark. Make the flowers *open*. | the Sun's tab | Pull the Sun up. | Yes! They open in the light. |
| `w-tag-daisy` | 1 | tag | Hang up the word *daisy*. | **daisy → daisy** · empty tags: daisy, dandelion | It has white petals. | Yes! That is the daisy. |
| `w-night` | 1 | put | It is getting dark. Which daisy is it *now*? | **closed daisy → ring in the grass** · open daisy | That one is open. It opens in the light. | Yes! It closes in the dark. |
| `w-white` | 1 | tap | Tap the flower with *white* petals. | **daisy** · dandelion | The dandelion is yellow all over. | Yes! The daisy has white petals. |
| `w-seeds` | 2 | tap | Which one has *seeds* that fly? | **seed ball** · dandelion flower · daisy | Look for the white, round, fluffy one. | Yes! The seeds fly away. |
| `w-land` | 2 | put | Where can this *seed* grow? | **flying seed → soil** · other places: stone, leaf | A seed grows in the soil. | Yes! It can grow in the soil. |
| `w-next` | 2 | next | The seed is in the soil. What comes *next*? | **tiny zigzag leaves → ring** · flower · seed ball | flower: The leaves come first. seed ball: That comes last of all. | Yes! A new dandelion grows. |
| `w-leaf` | 2 | put | Which *leaf* is from the dandelion? | **zigzag leaf → its outline** · daisy leaf · blade of grass | daisy leaf: That one is round, like a spoon. blade of grass: That is grass. | Yes! It has a zigzag edge. |
| `w-order` | 2 | order | Put them in *order*. | cards: **flower 1**, **seed ball 2**, **flying seed 3** | First the flower. Then it makes seeds. | Yes! Flower, seeds, and away. |
| `w-tag-buttercup` | 3 | tag | Hang up the word *buttercup*. | **buttercup → buttercup** · empty tags: buttercup, dandelion | It has five shiny petals. | Yes! That is the buttercup. |
| `w-five` | 3 | put | Which one has *five* petals? | **buttercup → the ring** · dandelion · daisy, all seen from above | Count the petals. | Yes! One, two, three, four, five. |
| `w-look` | 3 | open | Look in the long grass. Find the *daisy*. | tabs on three tufts; one hides the **daisy** | Pull a tab and look. | Yes! It was in the long grass. |
| `w-tag-all` | 3 | tag | Hang up all three *names*. | **daisy**, **dandelion**, **buttercup**, each → its own | daisy: It has white petals. dandelion: It is yellow all over. buttercup: It has five petals. | Yes! You know them all. |
| `w-both` | 3 | sort | Put them where they belong: *day* and *night*. | **open daisy → light side**, **open dandelion → light side**, **closed daisy → dark side**, **closed dandelion → dark side** | Open in the light. Closed in the dark. | Yes! Open by day, closed by night. |

`w-both`: the lawn is one picture; the left half is in sunlight, the right half in moonlight.

## 3. Lesson 8 · `garden-flowers` · Flowers people grow

**He finds out:** some plants grow by themselves, and some are planted and looked after by people. **Known:** dandelion, daisy, sunflower.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The page turns to `house`. He slides the doors apart; warm light, pots inside. He hangs up *greenhouse* | "I open the *greenhouse*." "People grow plants in here." |
| 2 | The lavender sways, a bee is on it. He hangs up *lavender* | "This is *lavender*." |
| 3 | Back to the flower bed. The lavender with its roots is in the tray. He puts it in the hole, the soil closes, crumbs jump | "I *plant* it in the garden." |
| 4 | He waters it. It stands up straighter | "I give it *water*." |

**His go:** "Open the *greenhouse*." · "Hang up its name: *lavender*." · "*Plant* the lavender." · "Give it *water*." It ends: "You *planted* it."

**Arrival, step 2:** a rose in the greenhouse. The light runs up the stem and stops at each thorn. "This is a *rose*. It has sharp thorns."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `g-tag-lavender` | 1 | tag | Hang up the word *lavender*. | **lavender → lavender** · empty tags: lavender, sunflower (no word) | It has lots of tiny purple flowers. | Yes! That is lavender. |
| `g-open` | 1 | open | Look for the *plants*. Open the doors. | the tab on the doors | Pull the tab. | Yes! They grow in the greenhouse. |
| `g-plant` | 1 | put | *Plant* the lavender. Where does it go? | **lavender → hole in the soil** · other place: on the wall | Its roots grow in the soil. | Yes! Its roots are in the soil. |
| `g-water` | 1 | care | You planted it. What does it *need* now? | **can → soil** · stone | A stone does not help it. | Yes! It needs water. |
| `g-tag-house` | 1 | tag | Hang up the word *greenhouse*. | **greenhouse → greenhouse** · empty tags: greenhouse, tree (no word) | It is made of glass. | Yes! That is the greenhouse. |
| `g-tag-rose` | 2 | tag | Hang up the word *rose*. | **rose → rose** · empty tags: rose, lavender | It has thorns. | Yes! That is the rose. |
| `g-stem` | 2 | put | Which stem is from the *rose*? | **rose stem → under the rose flower** · sunflower stem · lavender stem | sunflower stem: This one is smooth. lavender stem: Those are thin, with purple flowers. | Yes! The rose has thorns. |
| `g-order` | 2 | order | How do we *plant* it? Put them in order. | cards: **hole 1**, **plant in the hole 2**, **watered 3** | First make a hole. Then the plant. | Yes! Hole, plant, water. |
| `g-dry` | 2 | care | The rose hangs its head. What does it *need*? | **can → soil** · Sun · stone | Sun: The Sun is out. Look at the soil. stone: A stone does not help it. | Yes! Now it stands up. |
| `g-find` | 2 | open | Find the *rose*. Look inside. | tabs on: **greenhouse**, a big pot turned over, long grass | Pull a tab and look. | Yes! There is the rose. |
| `g-wild` | 3 | tap | We did not plant this one. Which one grew by *itself*? | **dandelion** · lavender · rose | lavender: We planted the lavender. rose: We planted the rose. | Yes! Its seed flew here. |
| `g-how` | 3 | put | How did the *dandelion* get here? | **flying seed → the dandelion** · can · pot | can: Nobody planted it. pot: It did not come in a pot. | Yes! Its seed flew here. |
| `g-sort` | 3 | sort | Who *planted* it? | **lavender → people**, **rose → people**, **dandelion → by itself**, **daisy → by itself** | lavender: You planted it. rose: It came from the greenhouse. dandelion: Its seed flew here. daisy: It grows in the grass. | Yes! People plant some. Some just grow. |
| `g-two` | 3 | build | Plant the flower bed. Put *both* in. | **lavender → hole**, **rose → hole** · stone | A stone does not grow. | Yes! What a good garden. |
| `g-tag-all` | 3 | tag | Hang up both *names*. | **rose → rose**, **lavender → lavender** | rose: It has thorns. lavender: It has tiny purple flowers. | Yes! Rose and lavender. |

Before `g-wild` a seed floats in over the wall, lands in the bed, and a dandelion comes up. **At the end, not marked:** "Choose one for *your* garden." He plants lavender, sunflower or rose in one of three places in the bed, and it stays there.

## 4. Lesson 9 · `tree-names` · Names of trees

**He finds out:** each tree has its own leaves and its own seeds. **Two trees only until step 3.**

**Ollie's turn, 3 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The page turns to `wood`. The oak comes near; a branch comes out of it, close. The light runs along one leaf's wavy edge. He hangs up *oak* | "This is an *oak*." "Its leaves have *wavy* edges." |
| 2 | He swings the leafy twig aside on its brass pin. An acorn hangs there, still swinging. He hangs up *acorn* | "I move the leaves." "An *acorn*." |
| 3 | The acorn falls, rolls and lies still. It goes into the tray and he plants it. A root, a shoot, two leaves | "I *plant* it." "A tiny oak!" |

**His go:** "Move the *leaves*." · "Hang up its name: *acorn*." · "*Plant* the acorn." It ends: "Your own little *oak*."

**Arrival, step 2:** the other big tree. The five parts of one leaf light up one after another. "This is a *horse chestnut*." "One leaf has five parts." **Arrival, step 3:** "This is a *holly*. Its leaves have sharp points."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `t-tag-acorn` | 1 | tag | Hang up the word *acorn*. | **acorn → acorn** · empty tags: acorn, oak | It sits in a little cup. | Yes! That is an acorn. |
| `t-look` | 1 | open | Find the *acorn*. Move the leaves. | the tab on the twig | Pull the tab. | Yes! It grows on the oak. |
| `t-tag-oak` | 1 | tag | Hang up the word *oak*. | **oak → oak** · empty tags: oak, acorn | The oak is the big tree. | Yes! That is the oak. |
| `t-edge` | 1 | put | Which *leaf* is from the oak? | **oak leaf → its outline on the twig** · apple leaf | Look for the wavy edge. | Yes! It has a wavy edge. |
| `t-plant` | 1 | care | Grow a new *oak*. What goes in the soil? | **acorn → hole** · oak leaf | A leaf does not grow into a tree. | Yes! A tiny oak is growing. |
| `t-tag-chestnut` | 2 | tag | Hang up the words *horse chestnut*. | **horse chestnut → horse chestnut** · empty tags: oak, horse chestnut | One leaf has five long parts. | Yes! That is the horse chestnut. |
| `t-conker` | 2 | open | Find the *conker*. Open the green case. | tabs on: **the case**, the oak twig | Pull a tab and look. | Yes! A shiny brown conker. |
| `t-home` | 2 | sort | Which tree is it *from*? | **oak leaf → oak**, **acorn → oak**, **big leaf → horse chestnut**, **conker → horse chestnut** | oak leaf: It has wavy edges. acorn: It grows on the oak. big leaf: It has five parts. conker: It was in the green case. | Yes! All back on their trees. |
| `t-next` | 2 | next | The acorn has a root. What comes *next*? | **small shoot → ring** · big oak · conker | big oak: That takes many, many years. conker: That is from the other tree. | Yes! It grows up slowly. |
| `t-five` | 2 | put | Which leaf has *five* parts? | **horse chestnut leaf → its outline** · oak leaf · apple leaf | Count the long parts. | Yes! One, two, three, four, five. |
| `t-tag-holly` | 3 | tag | Hang up the word *holly*. | **holly → holly** · empty tags: holly, oak | Its leaves have sharp points. | Yes! That is the holly. |
| `t-leaves` | 3 | sort | Put each *leaf* back on its tree. | **oak leaf → oak**, **big leaf → horse chestnut**, **holly leaf → holly** | oak leaf: It has wavy edges. big leaf: It has five parts. holly leaf: It has sharp points. | Yes! Three trees, three leaves. |
| `t-seed` | 3 | put | What grows on the *holly*? | **red berries → ring on the branch** · acorn · conker | acorn: That grows on the oak. conker: That grows on the horse chestnut. | Yes! Red berries. They are not for eating. |
| `t-shadow` | 3 | tap | Which leaf has *sharp points*? | **holly leaf** · oak leaf · apple leaf | oak leaf: Its edges are round and wavy. apple leaf: That one is smooth. | Yes! The holly leaf. |
| `t-tag-all` | 3 | tag | Hang up all three *names*. | **oak**, **horse chestnut**, **holly**, each → its own | oak: Look for wavy leaves. horse chestnut: Look for five parts. holly: Look for sharp points. | Yes! You know three trees. |

## 5. Lesson 10 · `roots-stems` · Roots and stems

**He finds out:** the stem holds the plant up, and the roots hold it in the soil. **Known:** root, leaf, flower. View `patch`.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | His bean plant. Light runs up its stem from the soil to the top. He hangs up *stem* | "This is the *stem*." "It holds the leaves up." |
| 2 | `patch`: a sunflower, the soil is closed. He folds the soil down. He hangs up *roots* | "I open the *soil*." "The *roots*." |
| 3 | The wind blows. The flower leans far over and comes back; the roots do not move | "The wind *blows*." "The roots hold on." |
| 4 | Three parts lie in the tray. He puts roots, stem and flower on their outlines; it stands up whole | "I put it *together*." |

**His go:** "Open the *soil*." · "Hang up its name: *roots*." · "Put it *together*." (roots, stem, flower) It ends: the wind blows, and his plant holds.

**Arrival, step 3:** "This is a *poppy*. Its stem is thin and hairy."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `r-tag-stem` | 1 | tag | Hang up the word *stem*. | **stem → stem** · empty tags: stem, roots | It holds the leaves up. | Yes! That is the stem. |
| `r-find` | 1 | open | Find the *roots*. | the tab on the soil | Pull the tab. | Yes! Roots grow in the soil. |
| `r-tag-roots` | 1 | tag | Hang up the word *roots*. | **roots → roots** · empty tags: stem, roots | They are in the soil. | Yes! Those are the roots. |
| `r-build` | 1 | build | Put the sunflower *together*. | **roots**, **stem**, **flower**, each → its outline | roots: They go in the soil. stem: It goes in the middle. flower: It goes at the top. | Yes! Roots, stem and flower. |
| `r-hold` | 1 | tap | The wind blows. Which part *holds on* in the soil? | **roots** · flower | The flower moves in the wind. | Yes! The roots hold on. |
| `r-falls` | 2 | care | This plant falls over. What is *missing*? | **roots → under the stem** · leaf · flower | leaf: It has leaves. Look under the soil. flower: It has a flower. Look under the soil. | Yes! Now it stands. |
| `r-long` | 2 | put | The dandelion has one *long root*. Which one? | **long root → its outline** · sunflower roots | Those are lots of thin roots. | Yes! One long root. |
| `r-build-dandy` | 2 | build | Put the dandelion *together*. | **root**, **leaves**, **flower**, each → its outline | root: It goes in the soil. leaves: They lie on the ground. flower: It goes at the top. | Yes! Root, leaves and flower. |
| `r-bean` | 2 | tag | Hang up the word *stem*. | **stem → stem** · empty tags: stem, cane (no word) | The stem winds round the cane. | Yes! The stem winds round. |
| `r-where` | 2 | sort | Where does it *grow*? | **roots → in the soil**, **long root → in the soil**, **leaf → above**, **flower → above** | Roots grow in the soil. The rest grows above. | Yes! Roots below, the rest above. |
| `r-tag-poppy` | 3 | tag | Hang up the word *poppy*. | **poppy → poppy** · empty tags: poppy, sunflower (no word) | It has red petals. | Yes! That is the poppy. |
| `r-build-poppy` | 3 | build | Put the poppy *together*. | **roots**, **stem**, **flower**, each → its outline | roots: They go in the soil. stem: It goes in the middle. flower: It goes at the top. | Yes! Every part is in place. |
| `r-tops` | 3 | sort | Which *root* is from which plant? | **long root → dandelion**, **many roots → sunflower** | long root: The dandelion has one long root. many roots: The sunflower has lots of roots. | Yes! Every plant has its roots. |
| `r-look` | 3 | open | One plant has one *long root*. Look for it. | tabs on the soil of: sunflower, poppy, **dandelion** | Pull a tab and look. | Yes! One long root. |
| `r-tag-all` | 3 | tag | Hang up all three *words*. | **stem**, **roots**, **flower**, each → its own | stem: It holds the leaves up. roots: They hold on in the soil. flower: It is at the top. | Yes! You know the parts. |

In `r-falls` the wind really tips the plant; when the roots are there, the same wind comes again and it stands.

## 6. Lesson 11 · `plant-tree` · Flowers, leaves and trunks

**He finds out:** a tree is a plant too. It has roots, a stem (called a trunk), branches, leaves and flowers. **Known:** roots, stem, leaf, and the snail.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The apple tree in the garden. The light runs up the trunk. He hangs up *trunk* | "This is the *trunk*." "It is the stem of a tree." |
| 2 | The light runs out along a branch, small leaves move. He hangs up *branch* | "This is a *branch*." |
| 3 | He folds the soil down: big roots | "A tree has *roots* too." |
| 4 | The snail is in the tray. He puts it at the foot and it goes up along the path: trunk, branch, leaf. Slowly, with its trail | "Up the *trunk*, along the *branch*." "It finds a leaf." |

**His go:** "Hang up its name: *trunk*." · "Hang up its name: *branch*." · "Take the *snail* up to a leaf." It ends: the snail eats a small bite.

**Arrival, step 2:** a branch with flowers comes close. "Flowers on a tree are called *blossom*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `p-tag-trunk` | 1 | tag | Hang up the word *trunk*. | **trunk → trunk** · empty tags: trunk, branch | It goes up from the ground. | Yes! That is the trunk. |
| `p-snail` | 1 | open | Take the *snail* up to a leaf. | the tab with the snail, along the path | Go up the trunk first. | Yes! Trunk, branch, leaf. |
| `p-tag-branch` | 1 | tag | Hang up the word *branch*. | **branch → branch** · empty tags: trunk, branch | It grows out of the trunk. | Yes! That is a branch. |
| `p-leaf` | 1 | put | Where does this *leaf* grow? | **leaf → branch** · other place: trunk | Leaves grow on the branches. | Yes! On a branch. |
| `p-thick` | 1 | tap | Tap the *thickest* part. | **trunk** · branch | A branch is thinner. | Yes! The trunk is thick and strong. |
| `p-tag-blossom` | 2 | tag | Hang up the word *blossom*. | **blossom → blossom** · empty tags: blossom, leaf | It is the flower of a tree. | Yes! That is blossom. |
| `p-bee` | 2 | care | An apple can *grow* here. Who helps? | **bee → blossom** · snail | The snail eats leaves. | Yes! The bee came. An apple grew. |
| `p-build` | 2 | build | Put the *tree* together. | **roots**, **trunk**, **branches**, each → its outline | roots: They go in the soil. trunk: It goes in the middle. branches: They go at the top. | Yes! Roots, trunk and branches. |
| `p-roots` | 2 | open | Does a tree have *roots*? Look. | the tab on the soil | Pull the tab. | Yes! Big, strong roots. |
| `p-same` | 2 | sort | Match the *same* parts. | **tree roots → flower's roots**, **trunk → flower's stem**, **blossom → flower** | tree roots: They grow in the soil. trunk: It is the stem of a tree. blossom: It is the flower of a tree. | Yes! A tree is a plant too. |
| `p-wind` | 3 | tap | The wind blows. Which one *bends*? | **sunflower stem** · apple tree's trunk | The trunk is thick. It stays still. | Yes! A thin stem bends. |
| `p-sort` | 3 | sort | Does it have a *trunk*? | **apple tree → trunk**, **oak → trunk**, **daisy → no trunk**, **sunflower → no trunk** | apple tree: It is a tree. oak: It is a tree. daisy: It has a small, thin stem. sunflower: It has a green stem. | Yes! Trees have a trunk. |
| `p-build-two` | 3 | build | Two plants! Put the *stem* and the *trunk* in. | **trunk → tree**, **stem → sunflower** | trunk: It is for the tree. stem: It is for the flower. | Yes! A trunk and a stem. |
| `p-order` | 3 | order | Put the *apple* story in order. | cards: **blossom 1**, **little apple 2**, **red apple 3** | First the flower, like the bean. | Yes! Blossom, then an apple. |
| `p-tag-all` | 3 | tag | Hang up all three *words*. | **roots**, **trunk**, **branch**, each → its own | roots: They are in the soil. trunk: It goes up from the ground. branch: It grows out of the trunk. | Yes! You know the parts of a tree. |

## 7. Lesson 11b · `food-parts` · Fruit, seeds and parts we eat

**He finds out:** a fruit has seeds inside. We also eat roots and leaves. **Known:** seed, pod, roots, leaf.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The page turns to `veg`. A ripe tomato swings on its plant. He hangs up *tomato* | "People grow *food* here." "A *tomato*." |
| 2 | One lies on the bench with a thin line. He slides the halves apart; the seeds shine | "A grown-up cut this one." "There are *seeds* inside." |
| 3 | He hangs up *fruit* on it | "It has seeds, so it is a *fruit*." |
| 4 | A tomato seed is in the tray. He plants it, the Sun goes over, a small plant comes up | "A new *tomato* plant!" |

**His go:** "*Open* the tomato." · "Hang up its name: *fruit*." · "*Plant* a tomato seed." It ends with a small red tomato on his own plant.

**Arrival, step 2:** a pod opens along its edge. "These are *peas*. They are the seeds." **Arrival, step 3:** a hand pulls green leaves; the soil opens, crumbs fall, and there is a carrot. "This is a *carrot*. It is a root."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `f-tag-tomato` | 1 | tag | Hang up the word *tomato*. | **tomato → tomato** · empty tags: tomato, leaf | It is round and red. | Yes! That is a tomato. |
| `f-open` | 1 | open | Are there *seeds* inside? Look. | the tab on the tomato | Pull the tab. | Yes! Lots of little seeds. |
| `f-tag-fruit` | 1 | tag | Hang up the word *fruit*. | **fruit → the open tomato** · empty tags: fruit, leaf | A fruit has seeds inside. | Yes! A tomato is a fruit. |
| `f-gap` | 1 | put | Where does this *seed* go? | **tomato seed → inside the tomato** · other place: on the leaf | Look for more seeds like it. | Yes! Seeds are inside the fruit. |
| `f-plant` | 1 | care | Grow a new *tomato* plant. | **tomato seed → soil** · tomato leaf | A seed grows into a new plant. | Yes! A new plant is growing. |
| `f-tag-peas` | 2 | tag | Hang up the word *peas*. | **peas → peas** · empty tags: peas, pod | They are round, in a row. | Yes! Those are the peas. |
| `f-look` | 2 | open | Find the *peas*. Open one. | tabs on: **pod**, tomato, apple | Pull a tab and look. | Yes! The peas are in the pod. |
| `f-seeds` | 2 | sort | Put each *seed* back in its fruit. | **pea → pod**, **pip → apple**, **tomato seed → tomato** | pea: It is round and green. pip: It is brown. tomato seed: It is small and flat. | Yes! Every fruit has its seeds. |
| `f-pea-next` | 2 | next | A pea is in the soil. What comes *next*? | **small shoot → ring** · pod · flower | pod: The pod comes much later. flower: The flower comes later. | Yes! A pea is a seed. |
| `f-find-seeds` | 2 | tap | Tap the *seeds*. | **peas** · green pod · leaf | The seeds are inside. They are round. | Yes! Peas are seeds. |
| `f-tag-carrot` | 3 | tag | Hang up the word *carrot*. | **carrot → carrot** · empty tags: carrot, lettuce (no word) | It is long and orange. | Yes! That is a carrot. |
| `f-pull` | 3 | open | We eat this *root*. Pull it up. | tabs on the leaves of: **carrot**, lettuce | Pull and look. Is there a big root? | Yes! A carrot is a root. |
| `f-part` | 3 | sort | Which *part* do we eat? | **carrot → root**, **lettuce → leaves**, **tomato → fruit** | carrot: It grew in the soil. lettuce: It is flat and green. tomato: It has seeds inside. | Yes! Root, leaves and fruit. |
| `f-sort` | 3 | sort | Are there *seeds* inside? | **tomato → seeds**, **pod → seeds**, **carrot → no seeds**, **lettuce → no seeds** | tomato: Remember what was inside. pod: Remember the peas. carrot: It is a root. lettuce: It is leaves. | Yes! Fruits have seeds inside. |
| `f-lunch` | 3 | put | Which one is a *fruit*? Put it on the plate. | **tomato → plate** · carrot · lettuce | carrot: It has no seeds. It is a root. lettuce: It has no seeds. We eat its leaves. | Yes! It has seeds inside. |

In `f-sort` each thing opens when it lands, so that he sees it is true.

## 8. Lesson 12 · `tree-year` · Trees through the year

**He finds out:** the oak changes all year and then it starts again; some trees stay green. The oak stands on the paper wheel (`wheel`), with the same trunk and branches in the same place at every stop. Between two stops the leaves really turn colour, let go and fall one by one, or open from buds. The light and the grass change with them.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The oak with green leaves. The wheel slides in under it. He turns one stop: brown, and they fall | "I turn the *wheel*." "The leaves go brown and *fall*." |
| 2 | One stop: bare branches, thin light, a robin sits there | "Now it has *no leaves*." |
| 3 | One stop: small light green leaves open | "*New leaves* grow." |
| 4 | One stop: full and green again. He hangs up *year* on the wheel | "Green again! That was one *year*." |

**His go:** "Turn the *wheel* all the way round." (no words at the stops, he can look) · "Hang up its name: *year*." It ends: "One *year* went by."

**Arrival, step 2:** a holly beside the oak, on one wheel. He turns to the bare oak. "The oak has no leaves. The holly is still *green*." "It is *evergreen*." **Arrival, step 3:** the oak drops its last leaf. "It loses all its leaves. It is *deciduous*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `y-bare` | 1 | turn | Turn the wheel. Stop when it has *no leaves*. | the wheel; stop at the **bare oak** | Keep turning. Look at the branches. | Yes! It has no leaves now. |
| `y-tag-year` | 1 | tag | Hang up the word *year*. | **year → the wheel** · empty tags: year, oak | All the way round is one year. | Yes! One year. |
| `y-next-bare` | 1 | next | The leaves are falling. What comes *next*? | **bare oak → ring** · green oak | All the leaves fall first. | Yes! Now it has no leaves. |
| `y-next-new` | 1 | next | It has no leaves. What comes *next*? | **oak with new leaves → ring** · brown oak | The brown leaves are gone. | Yes! New leaves grow. |
| `y-stop-new` | 1 | turn | Turn the wheel. Stop when *new leaves* grow. | the wheel; stop at the **new leaves** | They are small and light green. | Yes! Small new leaves. |
| `y-tag-evergreen` | 2 | tag | Hang up the word *evergreen*. | **evergreen → holly** · empty tags: evergreen, oak | It stays green all year. | Yes! The holly is evergreen. |
| `y-order` | 2 | order | Put them in *order*. | cards: **green 1**, **brown 2**, **bare 3** | They go brown before they fall. | Yes! Green, brown, no leaves. |
| `y-kept` | 2 | tap | Which tree *still* has its leaves? | **holly** · oak | The oak has no leaves now. | Yes! The holly is still green. |
| `y-leaf` | 2 | put | This brown leaf fell. Which *tree* is it from? | **brown leaf → oak** · other place: holly | Holly leaves have sharp points. | Yes! It fell from the oak. |
| `y-turn-ever` | 2 | turn | Turn the wheel. Which tree is *evergreen*? | the wheel, then tap **holly** · oak | Turn until one of them is bare. | Yes! It stayed green all year. |
| `y-tag-deciduous` | 3 | tag | Hang up the word *deciduous*. | **deciduous → oak** · empty tags: deciduous, evergreen | It loses all its leaves. | Yes! The oak is deciduous. |
| `y-pine` | 3 | turn | Two new trees. Turn the wheel. Which is *evergreen*? | the wheel, then tap **pine** · birch | Turn until one of them is bare. | Yes! The pine is evergreen. |
| `y-order-new` | 3 | order | What happens after that? Put them in *order*. | cards: **bare 1**, **new leaves 2**, **green 3** | New leaves are small at first. | Yes! The leaves grew again. |
| `y-sort` | 3 | sort | Does it stay *green* all year? | **holly → evergreen**, **pine → evergreen**, **oak → deciduous**, **birch → deciduous** | holly: Remember, it stayed green. pine: Remember, it stayed green. oak: It lost its leaves. birch: It lost its leaves. | Yes! Some stay green. Some don't. |
| `y-tag-both` | 3 | tag | Hang up both *words*. | **evergreen → pine**, **deciduous → birch** | evergreen: It is green all year. deciduous: It loses all its leaves. | Yes! Now you know both. |

In `y-sort` each tree turns to the bare stop as it lands: two go bare, two stay green.

## 9. Lesson 12b · `living-or-not` · Living or not living

**He finds out:** living things grow and need food or water. A stone and a toy don't. He finds it out with a real test, and then he sorts. Kas asked for this one himself.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | `pots`: two cut-open pots. A bean seed goes in one, a stone in the other | "A seed here. A stone here." |
| 2 | He waters both. The Sun goes over three times | "I give *both* water." "The days go by." |
| 3 | Root, shoot, leaves. He hangs up *living* | "The plant *grew*." "It is *living*." |
| 4 | The stone lies there. Quite still for two seconds. He hangs up *not living* | "The stone did not grow." "It is *not living*." |

**His go:** "Put the *seed* and the *stone* in." · "Give *both* water." · "Hang up the word *living*." It ends: his plant opens its leaves, the stone just lies there.

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `v-tag-not` | 1 | tag | Hang up the words *not living*. | **not living → stone** · empty tags: living, not living | It did not grow. | Yes! A stone is not living. |
| `v-water` | 1 | care | One will *grow*. Give it water. | **can → the seed's pot** · other place: the stone's pot | A stone does not grow. | Yes! The seed is growing. |
| `v-tag-living` | 1 | tag | Hang up the word *living*. | **living → plant** · empty tags: living, not living | It grew. | Yes! The plant is living. |
| `v-next` | 1 | next | Both had water. What does the *seed* look like now? | **seedling → ring in its pot** · seed · stone | seed: It had water. It did not stay the same. stone: A seed does not turn into a stone. | Yes! It grew. |
| `v-grew` | 1 | tap | Which one *grew*? | **plant** · stone | The stone is still the same. | Yes! Living things grow. |
| `v-snail` | 2 | care | Who *eats* the leaf? | **leaf → snail** · other places: stone, toy car | stone: A stone does not eat. toy car: A toy does not eat. | Yes! The snail eats. It is living. |
| `v-car` | 2 | open | Push the car. Does it *move* by itself? | the tab on the toy car | Push it with the tab. | Yes! You pushed it. It is not living. |
| `v-tag-two` | 2 | tag | Hang up *living* and *not living*. | **living → snail**, **not living → toy car** | living: It eats and grows. not living: It does not eat or grow. | Yes! You know why. |
| `v-still` | 2 | tap | They are both still. Which one is *living*? | **snail in its shell** · stone | Wait and watch. Who comes out? | Yes! It was only resting. |
| `v-sort` | 2 | sort | Is it *living*? | **plant → living**, **snail → living**, **stone → not living**, **toy car → not living** | plant: It grows. snail: It eats and grows. stone: It does not grow. toy car: It moves when you push it. | Yes! Living things grow. |
| `v-oak` | 3 | turn | No leaves! Is the oak *living*? Turn the wheel. | the wheel; stop at the **new leaves** | Keep turning and watch the branches. | Yes! New leaves grow. It is living. |
| `v-robins` | 3 | care | Which *robin* eats the berry? | **berry → robin** · other places: tin robin, plastic bird | tin robin: It is made of tin. plastic bird: It is a toy with wheels. | Yes! This robin is living. |
| `v-tag-robins` | 3 | tag | Hang up *living* and *not living*. | **living → robin**, **not living → tin robin** | living: It eats and grows. not living: It has a key. It is a toy. | Yes! One is living. One is a toy. |
| `v-garden` | 3 | tap | Find something *not living* in the garden. | **can** · snail · sunflower | snail: The snail eats and grows. sunflower: The sunflower grows. | Yes! The can is not living. |
| `v-sort-big` | 3 | sort | Is it *living*? | two and two from: **robin, bare oak, daisy, ladybird, frog → living** · **tin robin, can, pot, stone, toy car → not living** | living: It grows. not living: It does not eat or grow. | Yes! You sorted them all. |

When a living thing lands in its tray it moves a little. The others stay quite still. In `v-still` both lie still for two quiet seconds; after the right answer the snail comes out.

**The end of the chapter:** the garden, quiet. Each living thing moves once, one after another. The stone and the can do not. "All of these are *living*."

---

## 10. The garden goes on filling up

7 daisies and dandelions in the grass · 8 the plant he chose, where he planted it · 9 his tiny oak in a pot · 10 three poppies by the wall · 11 the snail, now on the apple tree's trunk · 11b a tomato plant and a row of carrots · 12 a small holly by the wall · 12b the can and the toy car on the path. Plants stay; three animals at a time, others on another day. His bean plant is still the first thing one sees.

## 11. Pictures

Keep what is in `art/plants/`. **Paint new only:** a small glass pane or two for the closed greenhouse if the doors hide everything; a plate; the hole in the flower bed; leaves that can fall one by one (oak green, oak brown); the two tray signs (a hand planting, a flying seed; a green tree, a bare tree). **Make lighter:** `veg` and `wood` (under 400 KB each) and the ten whole trees (under 60 KB each). Delete what no script uses.
