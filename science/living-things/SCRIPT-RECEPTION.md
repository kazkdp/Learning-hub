# Living Things: Reception, lessons 2 to 6

Written by Claude, 24 Dec 2026, for ChatGPT to paint, build and test. It replaces every earlier script for these lessons. Read `HOW-TO-BUILD-A-LESSON.md` first, and play lesson 1.

**The story:** his seed has become a root and a shoot (lesson 1). Now it gets leaves and a flower (2). The flower becomes a pod with new seeds, and he plants one (3). That story is finished. Then he meets who lives in the garden (4), looks closely at one of them (5), and goes from the garden's pond to the seashore (6).

| Lesson | Stage id | The one question | New words | Later |
|---|---|---|---|---|
| 1 A seed grows | `new-leaf` | What comes out of a seed? | seed, root, shoot | done |
| 2 Leaves, then a flower | `leaf-flower` | What comes after the shoot? | leaf, flower, bee | |
| 3 From flower to seed | `apple-branch` | Where do new seeds come from? | petal, pod | step 2: pip |
| 4 Who lives here? | `garden-animals` | Where does it live? | snail, worm, ladybird | |
| 5 Look closely at a bird | `bird-close` | What does it do with each part? | wing, feet, beak | step 2: duck; step 3: heron |
| 6 The pond and the seashore | `pond-shore` | Which place is its home? | pond, seashore, crab | |

## 1. What the board has to learn first

Add these to `board.js` once, plainly, with nothing about beans or birds in them. **Lesson 1 must look and play exactly as it does now** after every change. Describe each one in the comment at the top of the file, as the others are.

1. **`view` and `painting` on a question,** not only on the lesson. The camera glides when the view changes. Going to another place (the seashore, later the greenhouse and the wood) is a big paper page that turns, and turns back.
2. **`known`** on a lesson: words from earlier lessons that may hang on tags too. `words` stays for the new ones (three at most). **`later: { 2: [...], 3: [...] }`** for a word that arrives in a step (one each at most).
3. **`arrive: { 2: show, 3: show }`:** a short turn for Ollie, made like `show`, with one or two beads and under 15 seconds. It plays once, before the first question of that step, with the curtain and the green hand. The next question is the `tag` for the new word. "Show me again" plays the last thing Ollie showed.
4. **`open` questions,** made with `moves.js`: `open: { leaf: { move: 'flap', ... } }`. The cream thumb tab works by dragging, by one tap and by keyboard. With one handle, opening it is the answer. With two or three, he opens until he finds the thing; opening an empty one is not a miss, he sees what is there and the line says it ("Only soil here."). Ollie can do it too: `ollie.open('leaf')`.
5. **`sort`:** a place may hold several things (`holds: 3`). They stand side by side where he put them. The question is one win if all went right first time.
6. **Two windows:** a picture area made of two paper windows side by side, each with its own painting (`painting: ['pond', 'shore']`). On a narrow phone they are one above the other. Each is a place.
7. **`actors.js`,** beside `nature.js`: the small true movements of animals, used by all lessons. Each has `arrive`, `rest` (a slow breath or a small movement while it waits) and `do`. The movements needed are in the lessons below.
8. **`Nature.days(w, speed, { from })`:** when he has put the Sun in the sky himself, the day goes on from where he put it. It never jumps.
9. **`check-board.mjs`** checks all of this as well: the words of `arrive`, three kinds in every step, a `tag` in the first two questions after an arrival, `actors.js` and `nature.js` pictures counted in the weight, and that nothing is asked before it has been shown.

**His plant in parts.** The old lessons swap one whole painted garden for another (`climbing`, `flowering`, 865 KB). Stop that. Paint one stem that winds up the cane (`vine`, from the soil to the top) and one leaf in three parts (`trio`), and use the flower, bud, leaf and hanging pod we have. The stem grows upward along its own line, the leaves unfold from it one after another from the bottom up, and each has a tiny delay so the plant looks alive. The seed stays in the soil, the root gets a little bigger.

New windows: `plant` [100, 40, 1140, 760], the whole plant from the seed to the sky; `low` [400, 520, 720, 480], the foot of the plant, the big low leaf and the soil.

**The tables.** *Tray* is what waits outside the picture; the right things are **bold** with where they go. Words between stars are the yellow key words. Where a tip belongs to one thing, the thing stands in front of it.

---

## 2. Lesson 2 · `leaf-flower` · Leaves, then a flower

**He finds out:** a shoot in the light gets leaves, then it climbs, then a flower opens. A bee comes to drink.
**It starts** with the root and shoot from lesson 1, in the same place.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | `plant`. The light is soft and grey. The Sun is in the tray. He puts it in the sky: the light warms, the rays turn, the day goes over (from there), the camera comes to `ground` | "This plant has a shoot." "I put the *Sun* in the sky." |
| 2 | The shoot straightens and two leaves unfold slowly. He hangs up *leaf* | "The *leaves* open." "*Leaf*." |
| 3 | The days go by. The stem winds up the cane, leaves in threes open from the bottom up, the camera climbs with it to `top`. A bud opens petal by petal. He hangs up *flower* | "It climbs up the cane." "A *flower* opens." "*Flower*." |
| 4 | The bee is in the tray. He takes it near the flower; it flies the last bit itself in a small curve, lands, the stem dips, it drinks. He hangs up *bee* | "This is a *bee*." "It drinks from the flower." |

**His go:** "Put the *Sun* in the sky." (leaves open) · "Hang up its name: *leaf*." (then it climbs and the flower opens by itself) · "Hang up its name: *flower*." · "Take the *bee* to the flower." It ends: "Your plant has a *flower*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `l2-tag-bee` | 1 | tag | Hang up the word *bee*. | **bee → bee** · empty tags: bee, flower | It has wings. It can fly. | Yes! That is the bee. |
| `l2-tag-leaf` | 1 | tag | Hang up the word *leaf*. | **leaf → leaf** · empty tags: leaf, flower | A leaf is flat and green. | Yes! That is a leaf. |
| `l2-sun` | 1 | care | Help the *leaves* open. | **Sun → sky** · stone | That is a stone. Leaves open in the light. | Yes! The leaves opened in the light. |
| `l2-bee` | 1 | put | Here is the bee. Where does it *drink*? | **bee → flower** · other place: leaf | It drinks from a flower. | Yes! It drinks from the flower. |
| `l2-tag-flower` | 1 | tag | Hang up the word *flower*. | **flower → flower** · empty tags: leaf, flower | The bee drinks from it. | Yes! That is the flower. |
| `l2-tap-leaf` | 1 | tap | Tap a *leaf*. | **leaf** · flower · cane | It is flat and green. | Yes! That is a leaf. |
| `l2-next-leaves` | 2 | next | Here is a shoot. What comes *next*? | **two leaves → ring on the shoot** · flower · seed | flower: The flower comes later. seed: The seed came first. | Yes! Now it has leaves. |
| `l2-dry` | 2 | care | The soil is dry. What does it *need*? | **can → soil** · Sun · stone | Sun: It has light. Look at the soil. stone: A stone does not help it. | Yes! It needed water. |
| `l2-dark` | 2 | care | It is dark here. What does it *need*? | **Sun → sky** · can · stone | can: It has water. Look how dark it is. stone: A stone does not help it. | Yes! It needed light. |
| `l2-build` | 2 | build | Put the *leaf* and the *flower* in place. | **leaf → its outline**, **flower → its outline** | leaf: Leaves grow all the way up the stem. flower: The flower is near the top. | Yes! Leaves and a flower. |
| `l2-next-flower` | 2 | next | It has lots of leaves. What comes *next*? | **flower → ring at the top** · seed · shoot | seed: The seed came first. shoot: The shoot came before the leaves. | Yes! Now a flower opens. |
| `l2-order` | 3 | order | Put them in *order*. | cards: **shoot 1**, **leaves 2**, **flower 3** | First the shoot, then leaves, then the flower. | Yes! Shoot, leaves, flower. |
| `l2-daisy` | 3 | tag | This is a daisy. Hang up *leaf* and *flower*. | **leaf → leaf**, **flower → flower** | leaf: The leaves are down low. flower: The flower has petals. | Yes! A daisy has them too. |
| `l2-sunflower` | 3 | care | This is a sunflower shoot. Help it get *leaves*. | **Sun → sky** · stone · flower | stone: A stone does not help it. flower: The flower comes later. | Yes! Leaves open in the light. |
| `l2-rose` | 3 | tap | Tap a *red leaf*. | **red leaf** · red flower · green leaf | red flower: That is the flower. A leaf is flat. green leaf: That leaf is green. | Yes! A leaf can be red. |
| `l2-tag-all` | 3 | tag | Hang up all three *words*. | **root → root**, **leaf → leaf**, **flower → flower** | root: It is in the soil. leaf: It is flat and green. flower: The bee drinks from it. | Yes! Root, leaf and flower. |

In `l2-dry` the Sun is in the sky, the soil is pale and the leaves hang a little; after water they lift. In `l2-dark` the soil is dark and wet and the garden is in evening light. These two are the heart of the lesson: he has to look before he chooses.

## 3. Lesson 3 · `apple-branch` · From flower to seed

**He finds out:** a flower becomes a pod, seeds are inside, and a seed can be planted again. That closes the story he began himself.
**Move:** the pod opens with the thumb tab along its edge. Known words: seed, flower, bee.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | `top`, his plant in flower. He takes the bee to the flower. It drinks and flies on | "The *bee* comes to the flower." |
| 2 | The petals fall one by one, turning as paper does, and lie still. He hangs *petal* on one | "The *petals* fall." "*Petal*." |
| 3 | A tiny pod is where the flower was. A day goes by, and it grows long. He hangs up *pod* | "A *pod* grows." "*Pod*." |
| 4 | The pod comes close and big. He pulls the tab. It opens along its edge: a row of pink seeds, each in its own soft place | "I *open* the pod." "There are *seeds* inside." |
| 5 | One seed goes into the tray and the camera goes down to `ground`. He plants it. Root, shoot, leaves come quickly | "I plant a *seed*." "A new plant!" |

**His go:** "Take the *bee* to the flower." (petals fall, the pod grows) · "Hang up its name: *pod*." · "Open the *pod*." · "Plant a new *seed*." It ends with two plants, the big one and the new little one: "Your plant made a *new plant*."

**Arrival, step 2:** a red apple comes close. "This is an apple." He slides the halves apart. "A seed in an apple is a *pip*." The next question is `l3-tag-pip`.

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `l3-tag-pod` | 1 | tag | Hang up the word *pod*. | **pod → pod** · empty tags: pod, flower | It is long and green. | Yes! That is the pod. |
| `l3-open` | 1 | open | Find the *seeds*. Open the pod. | the tab on the pod | Pull the tab. | Yes! The seeds are inside. |
| `l3-tag-petal` | 1 | tag | Hang up the word *petal*. | **petal → petal** · empty tags: petal, pod | It is red. It fell from the flower. | Yes! That is a petal. |
| `l3-bee` | 1 | care | Help a *pod* grow. | **bee → flower** · stone | A stone does not help. First the bee comes. | Yes! The bee came. A pod grew. |
| `l3-tap-seed` | 1 | tap | Tap a *seed*. | **any seed** · the green pod | The seeds lie in a row. | Yes! That is a seed. |
| `l3-tag-pip` | 2 | tag | Hang up the word *pip*. | **pip → pip** · empty tags: pip, apple's stalk (no word) | It is small and brown, in the middle. | Yes! A pip is a seed. |
| `l3-next-pod` | 2 | next | The petals fell. What comes *next*? | **tiny pod → where the flower was** · seed · flower | seed: The seeds grow inside the pod. flower: The flower was here before. | Yes! A tiny pod. |
| `l3-gap` | 2 | put | One is missing. What goes *inside* the pod? | **bean seed → the gap** · pip · petal | pip: A pip is from an apple. petal: Petals are on the flower. | Yes! A bean seed. |
| `l3-apple-gap` | 2 | put | One is missing. What goes *inside* the apple? | **pip → the gap** · bean seed · petal | bean seed: That seed is from the pod. petal: Petals are on the flower. | Yes! A pip. |
| `l3-look` | 2 | open | Look for *seeds*. What can you open? | tabs on: **pod**, **apple** | Pull a tab. | Yes! Seeds in both. |
| `l3-order` | 3 | order | Put them in *order*. | cards: **flower 1**, **tiny pod 2**, **long pod 3** | First the flower, then the pod grows. | Yes! The flower became a pod. |
| `l3-order-new` | 3 | order | What happens after that? Put them in *order*. | cards: **open pod 1**, **seed in soil 2**, **shoot 3** | First open the pod. Then plant the seed. | Yes! Pod, seed, new plant. |
| `l3-plant` | 3 | care | Grow a *new plant*. What goes in the soil? | **seed → hole** · petal · empty pod | petal: A petal does not grow. empty pod: There is no seed in it. | Yes! A seed grows into a plant. |
| `l3-from` | 3 | put | What did this *apple* grow from? | **blossom → ring on the twig** · leaf · pod | leaf: The pod did not grow from a leaf. pod: A pod is from the bean plant. | Yes! From a flower, like the pod. |
| `l3-tag-all` | 3 | tag | Hang up all three *words*. | **flower → flower**, **pod → pod**, **seed → seed** | flower: The bee drinks here. pod: It is long and green. seed: It is inside the pod. | Yes! Flower, pod and seed. |

Never say "life cycle". He sees it. In `l3-look` both must be opened. After `l3-plant` the days go by and the plant really grows.

## 4. Lesson 4 · `garden-animals` · Who lives here?

**He finds out:** each animal has its own place: under the leaf, in the soil, on the plant.
**Only three animals.** No rabbit, no butterfly, no frog, no robin until `l4-hide`. View `low`; the plant's lowest leaves are in it.
**Moves:** the big low leaf lifts; the front of the soil folds down; a bean leaf swings aside. Behind the soil front is a real little tunnel, painted.

**Actors:** *snail* comes slowly out of its shell, first the head, then the two long feelers; goes along in one slow stretch and leaves a shiny line that stays; goes in when touched. *Worm* gets long and thin, then short and thick, and so moves along; pulls an old leaf into its tunnel. *Ladybird* walks with six legs along the edge of a leaf, stops, opens its red wing covers, flies a short way; eats a greenfly in three small bites.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He lifts the low leaf. A snail, still in its shell; then it comes out. He hangs up *snail* | "Who is under the *leaf*?" "A *snail*." |
| 2 | He folds the soil down. A worm moves along its tunnel. He hangs up *worm* | "Who is in the *soil*?" "A *worm*." |
| 3 | He swings a bean leaf aside. A ladybird walks there among tiny greenfly. He hangs up *ladybird* | "Who is on the *plant*?" "A *ladybird*." |
| 4 | The Sun is strong. The snail is in the tray. He puts it under the leaf; it settles and pulls its head in | "The Sun is hot. I take the snail *home*." |

**His go:** "Lift the *leaf*." · "Hang up its name: *snail*." · "Take the *snail* home." It ends: "It lives under the *leaf*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `l4-tag-snail` | 1 | tag | Hang up the word *snail*. | **snail → snail** · empty tags: snail, ladybird | It has a shell. | Yes! That is the snail. |
| `l4-find-worm` | 1 | open | Find the *worm*. Open the soil. | the tab on the soil | Pull the tab. | Yes! The worm lives in the soil. |
| `l4-tag-worm` | 1 | tag | Hang up the word *worm*. | **worm → worm** · empty tags: worm, snail | It is long and thin. | Yes! That is the worm. |
| `l4-tag-lady` | 1 | tag | Hang up the word *ladybird*. | **ladybird → ladybird** · empty tags: ladybird, snail | It is small and red, with spots. | Yes! That is the ladybird. |
| `l4-snail-home` | 1 | put | Take the *snail* home. | **snail → under the leaf** · other place: in the soil | It lives where it is cool, under a leaf. | Yes! It lives under the leaf. |
| `l4-worm-home` | 2 | put | Take the *worm* home. | **worm → tunnel** · other places: under the leaf, on the plant | It makes tunnels. | Yes! It lives in the soil. |
| `l4-lady-home` | 2 | put | Take the *ladybird* home. | **ladybird → on the plant** · other places: under the leaf, tunnel | It looks for greenfly on the plant. | Yes! It lives on the plant. |
| `l4-trail` | 2 | open | Follow the *shiny trail*. Find the snail. | tabs on three low leaves; the trail goes to **one** | Look where the shiny line goes. | Yes! The trail goes to the snail. |
| `l4-snail-eats` | 2 | care | What does the snail *eat*? | **leaf → snail** · stone · greenfly | stone: A snail does not eat stones. greenfly: The ladybird eats those. | Yes! The snail eats the leaf. |
| `l4-lady-eats` | 2 | care | What does the ladybird *eat*? | **greenfly → ladybird** · leaf · stone | leaf: The snail eats leaves. stone: A ladybird does not eat stones. | Yes! It eats greenfly. |
| `l4-all-home` | 3 | sort | Take them all *home*. | **snail → leaf**, **worm → tunnel**, **ladybird → plant** | snail: It lives where it is cool. worm: It makes tunnels. ladybird: It looks for greenfly. | Yes! Everybody is home. |
| `l4-tunnel` | 3 | put | Who made this *tunnel*? | **worm → tunnel** · snail · ladybird | snail: The snail leaves a shiny trail. ladybird: The ladybird walks on the plant. | Yes! The worm made it. |
| `l4-hide` | 3 | put | The robin eats worms. *Hide* the worm. | **worm → tunnel** · other places: on the leaf, on the grass | The robin can see it there. | Yes! It is safe in the soil. |
| `l4-tag-all` | 3 | tag | Hang up all three *names*. | **snail**, **worm**, **ladybird**, each → its own | snail: It has a shell. worm: It is long and thin. ladybird: It has spots. | Yes! Snail, worm, ladybird. |
| `l4-who-plant` | 3 | tap | Who lives on the *plant*? | **ladybird** · snail · worm | snail: The snail lives under the leaf. worm: The worm lives in the soil. | Yes! The ladybird. |

In `l4-hide` the robin stands on the log and turns its head. Nothing is ever caught or hurt. After the right answer it hops away. This robin is the start of the next lesson.

## 5. Lesson 5 · `bird-close` · Look closely at a bird

**He finds out:** it flies with its wings, holds on with its feet and eats with its beak. Then he sees that other birds have different ones.
The robin from the garden lands on the log and comes close, big. It is a **paper puppet**: body, wing on a brass pin, legs with feet, head with beak. The joints are hidden under feathers, and it looks whole when it is still.

**Actors:** *robin* blinks, turns its head with quick small stops, never glides; opens the wing on its pin; flies one round (`flight`) and lands with a little dip of the log; bends and picks up a berry (`bend`); in the wind the log rocks and the toes stay closed round it. *Duck* paddles with wide feet, first one, then the other, and rings spread on the water. *Heron* stands quite still, then dips once, fast, and comes up slowly.

**Ollie's turn, 3 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The robin lands. He opens its wing with the tab; it flies a round and lands again. He hangs up *wing* | "This is its *wing*." "It flies with its wings." |
| 2 | Wind. The log rocks, the feet hold on. He hangs up *feet* | "These are its *feet*." "They hold on." |
| 3 | A berry is in the tray. He puts it on the log by the beak; it eats. He hangs up *beak* | "I give it a *berry*." "It eats with its *beak*." |

**His go:** "Open its *wing*." · "Hang up its name: *wing*." · "Give it the *berry*." It ends: the robin sings two soft notes. "It ate your *berry*."

**Arrival, step 2:** the duck, half under water. "This is a *duck*. Its feet push the water." Next: `l5-tag-duck`. **Arrival, step 3:** the heron in the reeds. "This is a *heron*. It catches fish with its beak." Next: `l5-tag-heron`.

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `l5-tag-beak` | 1 | tag | Hang up the word *beak*. | **beak → beak** · empty tags: beak, feet | It eats with it. | Yes! That is the beak. |
| `l5-berry` | 1 | put | Give it the *berry*. Where does it go? | **berry → beak** · other place: feet | It eats with its beak. | Yes! It eats with its beak. |
| `l5-tag-feet` | 1 | tag | Hang up the word *feet*. | **feet → feet** · empty tags: feet, wing | They hold on to the log. | Yes! Those are its feet. |
| `l5-fly` | 1 | open | Help it *fly*. Open the wing. | the tab on the wing | Pull the tab. | Yes! It flies with its wings. |
| `l5-hold` | 1 | tap | It is windy. What does it *hold on* with? | **feet** · wing | Look where it touches the log. | Yes! It holds on with its feet. |
| `l5-tag-duck` | 2 | tag | Hang up the word *duck*. | **duck → duck** · empty tags: duck, robin (no word) | It is in the water. | Yes! That is the duck. |
| `l5-build` | 2 | build | Put the robin *together*. | **wing**, **feet**, **beak**, each → its outline | wing: It is on its side. feet: They stand on the log. beak: It is on its head. | Yes! The robin is whole. |
| `l5-duck-feet` | 2 | put | Which *feet* are from the duck? | **duck's feet → under the duck** · robin's feet | Those hold on to a log. The duck has wide feet. | Yes! Wide feet push the water. |
| `l5-duck-eat` | 2 | put | Feed the duck. Where does the *food* go? | **water plant → beak** · other places: feet, wing | It eats with its beak. | Yes! With its beak, like the robin. |
| `l5-tag-parts` | 2 | tag | Hang up *beak* and *wing*. | **beak → beak**, **wing → wing**, on the duck | beak: It eats with it. wing: It is on its side. | Yes! A duck has them too. |
| `l5-tag-heron` | 3 | tag | Hang up the word *heron*. | **heron → heron** · empty tags: heron, duck | It is tall, with long legs. | Yes! That is the heron. |
| `l5-fish` | 3 | put | Give the heron its *fish*. | **fish → beak** · other places: feet, wing | It catches fish with its beak. | Yes! It has a long beak. |
| `l5-beaks` | 3 | sort | Whose *beak* is it? | three close cards: **robin's**, **duck's**, **heron's**, each → its bird | robin's: It is small and thin. duck's: It is wide and flat. heron's: It is long and sharp. | Yes! Three birds, three beaks. |
| `l5-feet` | 3 | sort | Whose *feet* are they? | three close cards: **robin's**, **duck's**, **heron's**, each → its bird | robin's: They hold on to a log. duck's: They are wide, for the water. heron's: They have very long legs. | Yes! Three birds, three pairs of feet. |
| `l5-reeds` | 3 | put | Who is behind the *reeds*? | **heron → reeds** · robin · duck | robin: A robin has short legs. duck: A duck has short legs. | Yes! It is the heron. |

In `l5-beaks` and `l5-feet` a tuft or a wave hides that part of each bird until the right card lands. In `l5-reeds` only two long legs show; then the reeds part.

## 6. Lesson 6 · `pond-shore` · The pond and the seashore

**He finds out:** a pond and the seashore are different places, and each one is home to somebody.
**Move:** the seaweed lifts. **Two windows** for taking things home.

**Actors:** *frog* sits, its throat moves; jumps in a true curve, splash, rings, two eyes come up. *Crab* walks sideways in short quick runs and stops; goes under the seaweed backwards. *Wave* rolls up the sand, thins out and slides back, and the wet sand stays dark for a moment. *Pond* only has small slow rings.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The camera goes across the garden to the water. The hand comes near, the frog jumps in. He hangs up *pond* | "This is the *pond*." "*Pond*." |
| 2 | The garden page turns. A wide beach, one wave. He hangs up *seashore* | "This is the *seashore*." "The sea has *waves*." |
| 3 | He lifts the seaweed. A crab! He hangs up *crab* | "Who is under the *seaweed*?" "A *crab*." |
| 4 | Two windows, pond and seashore. The crab is in the tray. He takes it to the seashore; it runs under the seaweed | "I take the crab *home*." |

**His go:** "Lift the *seaweed*." · "Hang up its name: *crab*." · "Take the *crab* home." It ends: "It lives at the *seashore*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `l6-tag-shore` | 1 | tag | Hang up the word *seashore*. | **seashore → seashore** · empty tags: pond, seashore | Look for the waves. | Yes! That is the seashore. |
| `l6-crab-home` | 1 | put | Take the *crab* home. | **crab → seashore** · other place: pond | It lives where the waves are. | Yes! The crab lives at the seashore. |
| `l6-tag-pond` | 1 | tag | Hang up the word *pond*. | **pond → pond** · empty tags: pond, seashore | It is small and still, in the garden. | Yes! That is the pond. |
| `l6-frog-home` | 1 | put | Take the *frog* home. | **frog → pond** · other place: seashore | It lives where the water is still. | Yes! The frog lives by the pond. |
| `l6-waves` | 1 | tap | Which one has *waves*? | **seashore** · pond | Watch the water. | Yes! The sea has waves. |
| `l6-reeds` | 2 | put | Where do the *reeds* grow? | **reeds → pond** · other place: seashore | They grow in still water. | Yes! At the edge of the pond. |
| `l6-weed` | 2 | put | Where does the *seaweed* grow? | **seaweed → seashore** · other place: pond | The crab hides under it. | Yes! It grows in the sea. |
| `l6-find` | 2 | open | Find the *crab*. What can you lift? | tabs on: **seaweed**, shell, small rock | Pull a tab and look. | Yes! It was under there. |
| `l6-tag-crab` | 2 | tag | Hang up the word *crab*. | **crab → crab** · empty tags: crab, seaweed (no word) | It has claws. | Yes! That is the crab. |
| `l6-duck` | 2 | put | The duck swims on *still water*. Where does it go? | **duck → pond** · other place: seashore | Waves are not still. | Yes! The pond is still. |
| `l6-park` | 3 | tag | A new place! Hang up its *name*. | **pond → name** · seashore | Look at the water. It is still, with trees. | Yes! This is a pond too. |
| `l6-rocky` | 3 | tag | A new place! Hang up its *name*. | **seashore → name** · pond | Look at the water. It has waves. | Yes! This is a seashore too. |
| `l6-sort` | 3 | sort | Take them all *home*. | **frog → pond**, **reeds → pond**, **crab → seashore**, **seaweed → seashore** | frog: It lives in still water. reeds: They grow at a pond. crab: It hides under seaweed. seaweed: It grows in the sea. | Yes! Everybody is home. |
| `l6-lost` | 3 | tap | Who is *lost* here? | in the pond: **crab** · frog · duck | frog: The frog lives here. duck: The duck lives here. | Yes! The crab goes home now. |
| `l6-make` | 3 | build | Make a *seashore*. | **sea → its outline**, **shell → sand**, **seaweed → sand** · reeds | sea: It goes behind the sand. shell: It lies on the sand. seaweed: It lies on the sand. reeds: Reeds grow at a pond. | Yes! You made a seashore. |

In `l6-park` and `l6-rocky` one empty tag hangs in the picture and both words are in the tray. Say nothing about salt.

**The end of Reception:** the garden, wide. His plant with its pods, the new little plant, and the snail, worm, ladybird, robin and frog, each in its place, move once, one after another. "This is *your* garden." Then one press on Next.

---

## 7. The garden fills up

On the front page, after a lesson: 1 root and shoot · 2 the climbing plant with flowers and the bee · 3 pods, and the new little plant · 4 the snail and the ladybird · 5 the robin on the log · 6 the frog by the pond. At most one moves at a time, a little, every 8 to 12 seconds.

## 8. Pictures

**We have and keep:** bee, drink, berry, bud, flower, leaf, seedling, seed, root, shoot, petal, tiny, hanging, pod, open, empty, apple, half, pip, blossom, twig, daisy, rose, sunflower and its parts, snail, tucked, worm, ladybird, flying, low, left, right, loose, robin, flight, wings, bend, duck, heron, dip, the six close cards of beaks and feet, frog, jump, crab, seaweed, shell, reeds, grass, stone, can, dry, wet, garden, shore, park, rocky, and Sun, rays, moon, star, drop.

**Paint new:** `vine` (the winding stem) and `trio` (one leaf in three parts); the soil front with its fold and the tunnel behind it; a bean leaf that swings; greenfly (a small group); the robin as puppet parts; a small water plant; a small fish; the strip of sea and the strip of sand for `l6-make`.

**Make lighter:** `shore`, `park` and `rocky` for the two windows. **Delete when nothing uses them:** climbing, flowering, tall, tree, close, butterfly, folded, rabbit, gull, striped, bed, pour, potDry, potWet, water, and anything else no script names.
