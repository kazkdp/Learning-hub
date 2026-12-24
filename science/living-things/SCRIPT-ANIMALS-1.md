# Living Things: Animals, Year 1 (lessons 13 to 18)

Written by Claude, 24 Dec 2026, for ChatGPT to build and test. Read `HOW-TO-BUILD-A-LESSON.md` first, and play lessons 1 and 2. The tables work the same way as in `SCRIPT-RECEPTION.md`: *tray* is what waits outside the picture, the right things are **bold** with where they go, words between stars are the yellow key words, and a tip that belongs to one thing has the thing in front of it.

**The idea in one line:** each lesson follows one animal he already knows, or one new one, through the garden, and asks one question about it. By the end he can tell a bird, a fish, an amphibian, a reptile and a mammal apart by looking at the body, and say what each one eats.

**No animal after animal.** A lesson has one main animal and, at most, one new one in step 2 and one in step 3. Everything else is an animal he has met before.

**The thread through the chapter is the body's coat:** feathers, scales, smooth wet skin, dry scales, fur. He finds one in each lesson, with the lens or by looking closely, and in lesson 16 he uses them to tell which group an animal is in.

## 1. The chapter

The order changes, so that he goes from the water, to the edge of the water, to the warm wall, to under the ground, and then puts it all together. The stage ids stay the same (`ch-animals.js` and `kit/curriculum.js` are already changed on Claude's branch).

| # | Stage id | Name | The one question | New words | Later | Move |
|---|---|---|---|---|---|---|
| 13 | `fish-birds` | Above and under the water | How does each one move in the water? | fish, fin, feathers | step 2: scales; step 3: bird | `tab` on the water's surface |
| 15 | `amphibians` | A frog grows up | How does a frog grow up? | frogspawn, tadpole, amphibian | step 3: newt | `fold`, a concertina |
| 15b | `reptiles` | The lizard on the wall | Why does the lizard lie in the Sun? | lizard, reptile | step 3: tortoise | `lens` |
| 14 | `mammals` | Fur and milk | What makes it a mammal? | fur, milk, mammal | step 2: pet; step 3: hair | `flap` (known) |
| 16 | `animal-parts` | What is it covered in? | How can we tell which group it is in? | tail | | `peep`, a card with a round hole |
| 17 | `two-diets` | Plant eaters and meat eaters | What does it eat? | herbivore, carnivore | | none: he feeds them |
| 18 | `mixed-diet` | Eating both | Who eats plants and animals? | omnivore | step 3: badger | none |

**The garden fills up:** 13 a goldfish and a stickleback under the pond · 15 tadpoles in the pond, the frog on its stone · 15b the lizard on the wall · 14 the rabbit by its burrow · 16 the cat on the wall · 17 the heron by the reeds · 18 the robin and the badger's tracks on the lawn. Three animals at a time on the front page, as before.

## 2. New for the board

Build these once, in `moves.js` or `board.js`, with nothing about one animal in them, and add them to the comment at the top of the file.

1. **`fold`:** a strip of paper folded like a concertina under the picture. Each fold he pulls open is one step of growing, and the picture changes with it (the days go by, then the change happens). It can be closed again, and then it goes back.
2. **`lens`:** a round paper lens on a short brass handle, with a thumb tab. He drags it over the picture. Under the lens he sees a painted close-up of that place (a separate, larger painting, clipped to the circle), not the same picture made bigger. Looking is never a mistake. A tap moves the lens to the next thing worth seeing.
3. **`peep`:** a cream card with a round hole lies over the picture, so only a patch shows. He hangs a group's name on the card first; then the card lifts by itself and the animal is there. If the name was wrong, the card lifts, the clue is said, and the card comes down again for another try.
4. **Food that is turned down:** in a `care` question, a wrong food goes to the animal, which turns its head away; then the food goes back to the tray with the tip. This is a true answer, not a punishment.
5. **Places for sorting** with a sign and a word that can be heard: groups (bird, fish, amphibian, reptile, mammal), foods (plants, animals), legs (two, four, none). The signs are small pictures: a feather, a fin, a frog's foot, a scale, a tuft of fur, a leaf, a worm, two little feet, four little feet, a fish with no feet.

## 3. True facts (keep to these)

- **Fish** live in water, swim with fins, and most have scales. A goldfish is orange. A stickleback is small and greenish brown, with spines on its back. Never take a fish out of the water.
- **Birds** have feathers, two wings, two legs and a beak. Water runs off a duck's feathers. A pigeon is grey with a shiny green and purple neck.
- **Frogs:** frogspawn is jelly with eggs in it, in the water. A tadpole comes out and swims with its tail. Back legs grow first, then front legs, and the tail gets shorter. The little frog climbs out. A frog lives in water and on land, and its skin is smooth and must stay wet. A smooth newt keeps its tail; its young has a tail and soft frilly gills.
- **Reptiles** have dry skin with scales. A common lizard lies on warm stones to get warm, and when it is warm it moves fast. A tortoise is a reptile with a shell and scales on its legs and head. Don't say that a reptile lays eggs: the common lizard doesn't.
- **Mammals** have fur or hair, and the mothers feed their babies milk. Rabbit babies are in a nest in a burrow. A cat and a kitten, a dog and a puppy, and people are mammals.
- **A herbivore** eats only plants: the rabbit (grass, dandelion leaves), the snail. **A carnivore** eats only animals: the heron (fish), the ladybird (greenfly), the cat (meat). **An omnivore** eats both: the robin (worms, insects, berries, seeds), the badger (worms, blackberries).
- Nothing is ever hurt on the screen. An animal that is food is picked up and carried off, never eaten in front of him.

---

## 4. Lesson 13 · `fish-birds` · Above and under the water

**He finds out:** a fish lives under the water and swims with its fins; a duck floats on top and paddles with its feet. Fish have scales, birds have feathers.
**Place:** the garden pond. The water's surface is a separate shiny paper panel that hides what is underneath; he slides it down with the thumb tab.
**Actors:** *goldfish* swims by swinging its tail fin from side to side, the small fins keep it steady, it turns and its mouth opens at food. *Stickleback* darts and stops. *Duck* paddles one foot then the other, rings spread, it shakes and the drops roll off its back.

**Ollie's turn, 3 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The duck floats. He slides the surface down: a goldfish and a stickleback. He hangs up *fish* | "What is under the *water*?" "A goldfish and a stickleback." "*Fish*." |
| 2 | Fish food is in the tray. He sprinkles it; it floats, then sinks slowly. The goldfish comes up, tail fin swinging, and eats. He hangs up *fin* | "I give them *food*." "It swims with its *fins*." |
| 3 | The duck shakes. Drops roll off its back. He hangs up *feathers* | "The duck has *feathers*." "The water runs off." |

**His go:** "Look under the *water*." · "Give them *food*." · "Hang up its name: *fin*." It ends: the two fish swim round once, the duck paddles past above them.

**Arrival, step 2:** the goldfish swims close and the light catches the little plates on its side. "Look closely. A fish has *scales*." **Arrival, step 3:** a pigeon lands on the wall beside the robin. "A pigeon and a robin. They have feathers too." "They are *birds*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `fb-tag-fin` | 1 | tag | Hang up the word *fin*. | **fin → fin** · empty tags: fin, feathers | The fish swims with it. | Yes! That is a fin. |
| `fb-look` | 1 | open | Find the *fish*. Look under the water. | the tab on the surface | Pull the tab down. | Yes! Fish live under the water. |
| `fb-tag-feathers` | 1 | tag | Hang up the word *feathers*. | **feathers → feathers** · empty tags: feathers, fin | The duck has them. | Yes! The duck has feathers. |
| `fb-feed` | 1 | care | The fish are *hungry*. Give them food. | **fish food → water** · stone | A fish does not eat stones. | Yes! They swim up to eat. |
| `fb-home` | 1 | put | Where does the *fish* live? | **goldfish → under the water** · other place: on the grass | It swims with fins, under the water. | Yes! It lives under the water. |
| `fb-tag-scales` | 2 | tag | Hang up the word *scales*. | **scales → scales** · empty tags: scales, feathers | Look at the fish's side. | Yes! A fish has scales. |
| `fb-paddle` | 2 | put | What does the *duck* push the water with? | **duck's feet → under the duck** · fin | The fish has fins. The duck has feet. | Yes! It paddles with its feet. |
| `fb-swim` | 2 | tap | What does the fish *swim* with? | **tail fin** · eye · mouth | It swings from side to side. | Yes! Its fins push it along. |
| `fb-build` | 2 | build | Put the *fins* on the fish. | **tail fin**, **back fin**, **side fin**, each → its outline | tail fin: It goes at the back. back fin: It goes on top. side fin: It goes near the head. | Yes! Now it can swim. |
| `fb-coat` | 2 | sort | What is it *covered* in? | **duck → feathers**, **robin → feathers**, **goldfish → scales**, **stickleback → scales** | duck, robin: Birds have feathers. goldfish, stickleback: Fish have scales. | Yes! Feathers and scales. |
| `fb-tag-bird` | 3 | tag | Hang up the word *bird*. | **bird → pigeon** · empty tags: bird, fish | It has feathers and wings. | Yes! A pigeon is a bird. |
| `fb-sort` | 3 | sort | Is it a *bird* or a *fish*? | **pigeon → bird**, **duck → bird**, **goldfish → fish**, **stickleback → fish** | pigeon, duck: It has feathers. goldfish, stickleback: It has fins. | Yes! Birds and fish. |
| `fb-odd` | 3 | tap | Which one is *not* a bird? | **stickleback** · pigeon · duck | It has fins, not wings. | Yes! It is a fish. |
| `fb-wing-fin` | 3 | build | Put the *wing* and the *fin* on. | **wing → pigeon's outline**, **fin → goldfish's outline** | wing: Birds have wings. fin: Fish have fins. | Yes! Wings to fly. Fins to swim. |
| `fb-tag-all` | 3 | tag | Hang up all three *words*. | **fin**, **feathers**, **scales**, each → its own | fin: The fish swims with it. feathers: The duck has them. scales: They cover the fish. | Yes! Fins, feathers and scales. |

## 5. Lesson 15 · `amphibians` · A frog grows up

**He finds out:** a frog starts as frogspawn in the water, becomes a tadpole, grows legs, and climbs out. It lives in water and on land.
**Place:** the pond, close. **Move:** `fold`, five panels: frogspawn, tadpoles, back legs, four legs and a short tail, a little frog on a stone.
**Actors:** *frogspawn* wobbles; the black dots stretch and wriggle. *Tadpole* swims with a fast, wavy tail. *Little frog* climbs onto the stone, sits, blinks, its throat moves. *Frog* jumps in a true curve, splash, rings, two eyes come up.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The frog he knows slips into the water. A clump of jelly lies among the reeds. He hangs up *frogspawn* | "This is *frogspawn*." "There are eggs in the jelly." |
| 2 | He opens the first fold. The days go by. The dots wriggle out. He hangs up *tadpole* | "A *tadpole* comes out." "It swims with its tail." |
| 3 | The next fold: back legs. The next: front legs, the tail gets shorter | "*Legs* grow." "The tail gets shorter." |
| 4 | The last fold: a little frog climbs onto the stone | "Now it is a little *frog*." |
| 5 | It jumps back into the water and comes out again. He hangs up *amphibian* | "It lives in water and on land." "An *amphibian*." |

**His go:** "Open the *folds*." (no words at the folds, so he can look) · "Hang up its name: *tadpole*." · "Help the little frog *out* of the water." It ends: the frog jumps in and comes up again.

**Arrival, step 3:** a smooth newt walks out from under a stone at the water's edge. "This is a *newt*. It is an amphibian too." "It keeps its tail."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `am-tag-spawn` | 1 | tag | Hang up the word *frogspawn*. | **frogspawn → frogspawn** · empty tags: frogspawn, tadpole | It is jelly with eggs in it. | Yes! That is frogspawn. |
| `am-fold` | 1 | open | Help the frogspawn *grow*. Open the fold. | the tab on the fold | Pull the tab. | Yes! Tadpoles came out. |
| `am-tag-tadpole` | 1 | tag | Hang up the word *tadpole*. | **tadpole → tadpole** · empty tags: tadpole, frogspawn | It swims with its tail. | Yes! That is a tadpole. |
| `am-home` | 1 | put | Where does the *tadpole* live? | **tadpole → water** · other place: on the stone | It swims. It needs water. | Yes! It lives in the water. |
| `am-tail` | 1 | tap | What does the tadpole *swim* with? | **tail** · eye · head | It swings from side to side. | Yes! It swims with its tail. |
| `am-next-legs` | 2 | next | The tadpole is big. What comes *next*? | **back legs → ring on the tadpole** · little frog · frogspawn | little frog: That comes later. frogspawn: That came first. | Yes! Back legs grow first. |
| `am-next-frog` | 2 | next | It has four legs. What comes *next*? | **little frog → ring on the stone** · frogspawn · tadpole | frogspawn: That came first. tadpole: It was a tadpole before. | Yes! A little frog! |
| `am-order` | 2 | order | Put them in *order*. | cards: **frogspawn 1**, **tadpole 2**, **frog 3** | First the jelly, then a tail, then legs. | Yes! Frogspawn, tadpole, frog. |
| `am-tag-amph` | 2 | tag | Hang up the word *amphibian*. | **amphibian → frog** · empty tags: amphibian, duck (no word) | It lives in water and on land. | Yes! A frog is an amphibian. |
| `am-wet` | 2 | put | Its skin must stay *wet*. Where does the frog go? | **frog → the wet stones by the pond** · other place: the hot, dry path | The path is hot and dry. | Yes! Its skin stays wet here. |
| `am-tag-newt` | 3 | tag | Hang up the word *newt*. | **newt → newt** · empty tags: newt, frog | It has a long tail. | Yes! That is a newt. |
| `am-newt-next` | 3 | next | A young newt grows up. Does it keep its *tail*? | **newt with its tail → ring** · frog · tadpole | frog: A newt grows up differently. tadpole: That is a young frog. | Yes! A newt keeps its tail. |
| `am-young` | 3 | sort | Who grows up to be *who*? | **tadpole → frog**, **young newt → newt** | tadpole: It loses its tail. young newt: It keeps its tail. | Yes! Each one to its grown-up. |
| `am-sort` | 3 | sort | Which *group* is it in? | **frog → amphibian**, **newt → amphibian**, **goldfish → fish**, **duck → bird** | frog, newt: Smooth skin, water and land. goldfish: It has fins. duck: It has feathers. | Yes! Two amphibians, a fish and a bird. |
| `am-tag-all` | 3 | tag | Hang up all three *words*. | **frogspawn**, **tadpole**, **amphibian**, each → its own | frogspawn: It is jelly. tadpole: It has a tail. amphibian: It lives in water and on land. | Yes! You know how a frog grows. |

## 6. Lesson 15b · `reptiles` · The lizard on the wall

**He finds out:** a lizard is slow when it is cold and lies in the Sun to get warm; its skin is dry, with scales. That makes it a reptile, and different from a newt.
**Place:** the garden wall, early in the morning, grey light. **Move:** `lens`, used here for the first time.
**Actors:** *lizard* lies flat and very still, then turns its body towards the Sun, then runs along the wall in quick little dashes and stops; its throat moves. *Tortoise* lifts its head slowly out of its shell and blinks, then walks a few slow steps.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The wall in grey light. A lizard lies still on the stones. He hangs up *lizard* | "This is a *lizard*." "It is cold. It is very slow." |
| 2 | The Sun is in the tray. He puts it in the sky. Warm light comes across the wall. The lizard lies flat, then runs | "I put the *Sun* in the sky." "Now it is warm. It is quick!" |
| 3 | He moves the lens over its back: small, dry scales, close | "I look *closely*." "Dry skin with little *scales*." |
| 4 | He hangs up *reptile* | "Dry scales. It is a *reptile*." |

**His go:** "Put the *Sun* in the sky." · "Look closely with the *lens*." · "Hang up the word *reptile*." It ends: the lizard runs into a crack in the wall.

**Arrival, step 3:** a pet tortoise in the grass. The lens shows the scales on its legs. "This *tortoise* is a pet." "It is a reptile too."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `re-tag-lizard` | 1 | tag | Hang up the word *lizard*. | **lizard → lizard** · empty tags: lizard, newt | Its skin is dry. | Yes! That is the lizard. |
| `re-sun` | 1 | care | The lizard is *cold*. What does it need? | **Sun → sky** · can · leaf | can: Water does not warm it. leaf: It needs to get warm. | Yes! The Sun warms it up. |
| `re-lens` | 1 | open | Look *closely* at its skin. | the lens | Move the lens over its back. | Yes! Little dry scales. |
| `re-tag-reptile` | 1 | tag | Hang up the word *reptile*. | **reptile → lizard** · empty tags: reptile, amphibian | It has dry skin with scales. | Yes! A lizard is a reptile. |
| `re-fast` | 1 | tap | Which lizard can run *fast*? | **lizard in the Sun** · lizard in the shade | It has to be warm first. | Yes! It is warm in the Sun. |
| `re-skin` | 2 | open | Look closely. Which one has *dry* skin? | the lens over the lizard and the newt, then tap **lizard** | Move the lens. Look for scales. | Yes! The lizard's skin is dry. |
| `re-patch` | 2 | put | Which skin is from the *lizard*? | **dry scales → lizard's back** · smooth wet skin · feathers | smooth wet skin: That is like a frog. feathers: Birds have feathers. | Yes! Dry scales. |
| `re-home` | 2 | sort | Take them *home*. | **lizard → the warm wall**, **newt → the pond** | lizard: It likes warm, dry stones. newt: Its skin must stay wet. | Yes! Warm for one, wet for the other. |
| `re-order` | 2 | order | Put them in *order*. | cards: **cold and still 1**, **in the Sun 2**, **running 3** | First it gets warm. | Yes! Cold, warm, quick. |
| `re-sort` | 2 | sort | *Reptile* or amphibian? | **lizard → reptile**, **newt → amphibian**, **frog → amphibian** | lizard: Dry skin with scales. newt, frog: Smooth, wet skin. | Yes! Dry, or smooth and wet. |
| `re-tag-tortoise` | 3 | tag | Hang up the word *tortoise*. | **tortoise → tortoise** · empty tags: tortoise, lizard | It has a shell. | Yes! That is the tortoise. |
| `re-legs` | 3 | open | Look closely at the tortoise's *legs*. | the lens | Move the lens over its legs. | Yes! Scales, like the lizard. |
| `re-slow` | 3 | care | The tortoise is cold and *slow*. Help it. | **Sun → sky** · lettuce · can | lettuce: It is cold, not hungry. can: Water does not warm it. | Yes! Now it is warm. |
| `re-groups` | 3 | sort | Which *group* is it in? | **tortoise → reptile**, **lizard → reptile**, **newt → amphibian**, **goldfish → fish** | tortoise, lizard: Dry scales. newt: Smooth, wet skin. goldfish: It has fins. | Yes! You sorted them all. |
| `re-tag-all` | 3 | tag | Hang up all three *words*. | **lizard**, **tortoise**, **reptile**, each → its own | lizard: It runs on the wall. tortoise: It has a shell. reptile: Dry skin with scales. | Yes! Two reptiles. |

## 7. Lesson 14 · `mammals` · Fur and milk

**He finds out:** a rabbit has fur and its babies drink their mother's milk. That makes it a mammal, like a cat, and like him.
**Place:** the grass and, under it, the rabbit's burrow. **Move:** `flap`, which he knows: the front of the soil folds down.
**Actors:** *rabbit* nibbles, its nose and ears move, its fur ripples in the wind; it hops in two slow hops. *Baby rabbits* wriggle close and drink, then lie still in a heap. *Cat* walks along the wall, sits, washes a paw; *kitten* follows and drinks.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The rabbit eats grass. The wind moves its fur. He hangs up *fur* | "This rabbit has soft *fur*." "*Fur*." |
| 2 | He folds the soil down. A burrow, a nest, three babies. The mother goes down to them | "I open the *burrow*." "Baby rabbits!" |
| 3 | The babies drink. He hangs up *milk* by them | "They drink their mother's *milk*." |
| 4 | He hangs up *mammal* on the mother | "Fur, and milk for the babies." "A *mammal*." |

**His go:** "Open the *burrow*." · "Take the baby to its *mother*." · "Hang up the word *mammal*." It ends: the babies snuggle, the mother's ears go down.

**Arrival, step 2:** a cat walks along the wall, a kitten behind it. "This cat is a *pet*." "It has fur. It is a mammal too." **Arrival, step 3:** a paper child, seen from behind, looks at the rabbit. "You have *hair*." "You are a mammal too."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `ma-tag-fur` | 1 | tag | Hang up the word *fur*. | **fur → fur** · empty tags: fur, milk | It is soft, all over the rabbit. | Yes! The rabbit has fur. |
| `ma-burrow` | 1 | open | Find the *babies*. Open the burrow. | the tab on the soil | Pull the tab. | Yes! They live in the burrow. |
| `ma-mother` | 1 | put | Take the baby to its *mother*. | **baby rabbit → rabbit** · other place: duck | Look for the one with fur. | Yes! It drinks her milk. |
| `ma-tag-mammal` | 1 | tag | Hang up the word *mammal*. | **mammal → rabbit** · empty tags: mammal, bird | It has fur. Its babies drink milk. | Yes! A rabbit is a mammal. |
| `ma-milk` | 1 | tap | Who feeds her babies *milk*? | **rabbit** · duck | The duck's babies don't drink milk. | Yes! The rabbit gives milk. |
| `ma-tag-pet` | 2 | tag | Hang up the word *pet*. | **pet → cat** · empty tags: pet, rabbit (no word) | It lives with people. | Yes! The cat is a pet. |
| `ma-families` | 2 | sort | Take each baby to its *mother*. | **kitten → cat**, **baby rabbit → rabbit**, **duckling → duck** | kitten: It has fur like the cat. baby rabbit: Look for long ears. duckling: Look for feathers. | Yes! Everybody found its mother. |
| `ma-coat` | 2 | put | What is the *cat* covered in? | **fur → cat** · feathers · scales | feathers: Birds have feathers. scales: Fish have scales. | Yes! Fur, like the rabbit. |
| `ma-sort` | 2 | sort | Is it a *mammal* or a bird? | **cat → mammal**, **rabbit → mammal**, **duck → bird**, **robin → bird** | cat, rabbit: It has fur. duck, robin: It has feathers. | Yes! Fur for mammals, feathers for birds. |
| `ma-odd` | 2 | tap | Which one is *not* a mammal? | **robin** · cat · rabbit | It has feathers. | Yes! The robin is a bird. |
| `ma-tag-hair` | 3 | tag | Hang up the word *hair*. | **hair → the child's hair** · empty tags: hair, fur | People have hair. | Yes! You have hair. |
| `ma-you` | 3 | put | Which *group* are you in? | **child → mammal** · other places: bird, fish | You have hair, not feathers or fins. | Yes! You are a mammal. |
| `ma-groups` | 3 | sort | Which *group* is it in? | **cat → mammal**, **rabbit → mammal**, **goldfish → fish**, **robin → bird** | cat, rabbit: It has fur. goldfish: It has fins. robin: It has feathers. | Yes! You know four groups. |
| `ma-fur` | 3 | tap | Tap the animal with *fur*. | **cat** · lizard · goldfish | lizard: It has dry scales. goldfish: It has wet scales. | Yes! The cat has fur. |
| `ma-tag-all` | 3 | tag | Hang up all three *words*. | **fur**, **milk**, **mammal**, each → its own | fur: It is soft. milk: The babies drink it. mammal: Fur and milk. | Yes! The rabbit is a mammal. |

## 8. Lesson 16 · `animal-parts` · What is it covered in?

**He finds out:** he can tell an animal's group from its body, even when he sees only a bit of it. Two animals can have some parts the same and some different.
**Move:** `peep`, a card with a round hole. **Actors:** all he has met. When a card lifts, the animal does its own small movement.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | A card with a round hole. Through it: feathers. He hangs *bird* on the card. It lifts: the robin | "I can see *feathers*." "It is a bird!" |
| 2 | A card: smooth, wet, green skin. He hangs *amphibian*. It lifts: the frog | "Smooth, wet skin." "An *amphibian*!" |
| 3 | The cat and the lizard side by side. Light runs along both tails. He hangs up *tail* | "They both have a *tail*." "That is the same." |
| 4 | The lens over fur, then over scales | "Fur here. Scales there." "That is *different*." |

**His go:** "Fur! Hang up its *group*." (he hangs *mammal* on the card; it lifts: the rabbit) · "Hang up the word *tail*." It ends: the rabbit hops away.

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `ap-peep-fur` | 1 | tag | Fur! Hang up its *group*. | **mammal → the card** · bird | Fur means a mammal. | Yes! It is the rabbit. |
| `ap-peep-fin` | 1 | tag | A fin! Hang up its *group*. | **fish → the card** · bird | Fins are for swimming. | Yes! It is the goldfish. |
| `ap-tag-tail` | 1 | tag | Hang up the word *tail*. | **tail → the cat's tail** · empty tags: tail, fur | It is at the back. | Yes! That is a tail. |
| `ap-coat` | 1 | build | Put each *coat* on. | **feathers → robin**, **fur → rabbit**, **scales → goldfish**, each on its outline | feathers: Birds have feathers. fur: Mammals have fur. scales: Fish have scales. | Yes! Feathers, fur and scales. |
| `ap-wings` | 1 | tap | Which one has *wings*? | **robin** · goldfish | Wings are for flying. | Yes! Birds have wings. |
| `ap-same` | 2 | tap | The cat and the lizard. What is the *same*? | **a tail** · the cat's fur · the lizard's scales | The cat has fur. The lizard has scales. | Yes! They both have a tail. |
| `ap-legs` | 2 | sort | How many *legs*? | **robin → two**, **cat → four**, **lizard → four**, **goldfish → none** | robin: Count them. cat: Count them. lizard: Count them. goldfish: It has fins, not legs. | Yes! Two, four, four and none. |
| `ap-fix-duck` | 2 | put | Something is wrong! Fix the *duck*. | **wing → the gap on the duck** · fin · fur | fin: Fish have fins. fur: Mammals have fur. | Yes! A bird has wings. |
| `ap-peep-dry` | 2 | tag | Dry scales! Hang up its *group*. | **reptile → the card** · amphibian | Dry scales mean a reptile. | Yes! It is the lizard. |
| `ap-fix-fish` | 2 | put | Something is wrong! Fix the *fish*. | **fin → the gap on the fish** · leg · wing | leg: Fish have no legs. wing: Birds have wings. | Yes! Fins to swim. |
| `ap-peep-ollie` | 3 | tag | Feathers again! Hang up its *group*. | **bird → the card** · mammal | Feathers mean a bird. | Yes! It is Ollie! He is a bird. |
| `ap-sort-a` | 3 | sort | Which *group* is it in? | **robin → bird**, **cat → mammal**, **lizard → reptile**, **tortoise → reptile** | robin: Feathers. cat: Fur. lizard, tortoise: Dry scales. | Yes! Bird, mammal, reptiles. |
| `ap-sort-b` | 3 | sort | Which *group* is it in? | **goldfish → fish**, **frog → amphibian**, **newt → amphibian**, **duck → bird** | goldfish: Fins. frog, newt: Smooth, wet skin. duck: Feathers. | Yes! Fish, amphibians and a bird. |
| `ap-tails` | 3 | build | Put the *tails* on. | **cat's tail → cat**, **lizard's tail → lizard**, **tail fin → goldfish**, each on its outline | cat's tail: It is furry. lizard's tail: It has scales. tail fin: It is a fin. | Yes! Three different tails. |
| `ap-tag-groups` | 3 | tag | Hang up three *group* names. | **bird → robin**, **mammal → cat**, **fish → goldfish** | bird: Feathers. mammal: Fur. fish: Fins. | Yes! You can tell them apart. |

In `ap-peep-ollie` the card lifts and Ollie himself is behind it, blinking. That is the one joke in the chapter; keep it.

## 9. Lesson 17 · `two-diets` · Plant eaters and meat eaters

**He finds out:** some animals eat only plants, and some eat only other animals. He finds out by feeding them: an animal turns away from food it doesn't eat.
**Places:** the grass and the pond. No new move.
**Actors:** *rabbit* nibbles grass in little quick bites. *Heron* stands still, then takes the fish in one quick dip and lifts its head. *Snail* eats a leaf; a small round bite appears. *Ladybird* eats greenfly. *Cat* eats from its bowl and licks its face. Any animal turns its head away from food it doesn't eat.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | Grass and a small fish are in the tray. He gives the rabbit the grass. It nibbles | "The rabbit eats *plants*." |
| 2 | He gives the heron the fish. It takes it with its beak | "The heron eats *animals*." "It eats fish." |
| 3 | He hangs *herbivore* on the rabbit | "It eats only plants." "A *herbivore*." |
| 4 | He hangs *carnivore* on the heron | "It eats only animals." "A *carnivore*." |

**His go:** "Feed the *rabbit*." · "Feed the *heron*." · "Hang up the word *herbivore*." It ends: both are full and rest.

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `di-rabbit` | 1 | care | Feed the *rabbit*. | **grass → rabbit** · fish | It turns away. It eats plants. | Yes! It eats plants. |
| `di-tag-herb` | 1 | tag | Hang up the word *herbivore*. | **herbivore → rabbit** · empty tags: herbivore, carnivore | It eats only plants. | Yes! The rabbit is a herbivore. |
| `di-heron` | 1 | care | Feed the *heron*. | **fish → heron** · grass | It turns away. It eats fish. | Yes! It eats animals. |
| `di-tag-carn` | 1 | tag | Hang up the word *carnivore*. | **carnivore → heron** · empty tags: herbivore, carnivore | It eats only animals. | Yes! The heron is a carnivore. |
| `di-plants` | 1 | tap | Who eats *plants*? | **rabbit** · heron | The heron eats fish. | Yes! The rabbit eats plants. |
| `di-snail` | 2 | care | Feed the *snail*. | **leaf → snail** · greenfly | It turns away. It eats leaves. | Yes! The snail is a herbivore. |
| `di-ladybird` | 2 | care | Feed the *ladybird*. | **greenfly → ladybird** · leaf | It turns away. It eats greenfly. | Yes! The ladybird is a carnivore. |
| `di-food` | 2 | sort | Is it a *plant* or an animal? | **grass → plant**, **leaf → plant**, **fish → animal**, **greenfly → animal** | grass, leaf: It grows in the soil. fish: It swims. greenfly: Greenfly are tiny animals. | Yes! Two plants, two animals. |
| `di-dinner` | 2 | build | Make the rabbit's *dinner*. | **grass → plate**, **dandelion leaf → plate** · fish | fish: The rabbit eats only plants. | Yes! Only plants. |
| `di-sort` | 2 | sort | *Herbivore* or carnivore? | **rabbit → herbivore**, **snail → herbivore**, **heron → carnivore**, **ladybird → carnivore** | rabbit, snail: It eats plants. heron, ladybird: It eats animals. | Yes! Plant eaters and meat eaters. |
| `di-cat` | 3 | care | Feed the *cat*. | **cat food → bowl** · grass | It turns away. A cat eats meat. | Yes! A cat is a carnivore. |
| `di-tag-both` | 3 | tag | Hang up both *words*. | **herbivore → snail**, **carnivore → cat** | herbivore: It eats only plants. carnivore: It eats only animals. | Yes! Now you know both. |
| `di-who` | 3 | tap | Who is a *herbivore*? | **rabbit** · cat · heron | The cat and the heron eat animals. | Yes! The rabbit eats plants. |
| `di-find` | 3 | open | Who eats this *fish*? Look behind the reeds. | tabs on: **reeds**, the log, the low leaf | Look for a long beak. | Yes! The heron eats fish. |
| `di-sort-big` | 3 | sort | *Herbivore* or carnivore? | **snail → herbivore**, **rabbit → herbivore**, **cat → carnivore**, **ladybird → carnivore** | snail, rabbit: It eats plants. cat, ladybird: It eats animals. | Yes! You sorted them all. |

## 10. Lesson 18 · `mixed-diet` · Eating both

**He finds out:** some animals eat plants and animals. The robin he fed a berry in lesson 5 eats worms too.
**Places:** the lawn and the hedge. **Actors:** *robin* hops, stops, tilts its head, picks up the worm and flies to the hedge; later eats a berry. *Badger* comes out at dusk, sniffs, digs with its front paws, finds a worm and carries it off; reaches up for blackberries.

**Ollie's turn, 3 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | A worm is in the tray. He puts it on the lawn. The robin hops over and takes it away | "The robin eats *worms*." |
| 2 | Berries are in the tray. He puts them on the hedge. The robin eats one | "It eats *berries* too." |
| 3 | He hangs *omnivore* on the robin | "Plants and animals." "An *omnivore*." |

**His go:** "Give the robin a *worm*." · "Give it a *berry*." · "Hang up the word *omnivore*." It ends: the robin sings on the hedge.

**Arrival, step 3:** dusk. A badger comes out from under the hedge and digs. "This is a *badger*." "It eats worms and blackberries."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `mx-worm` | 1 | care | Give the robin a *worm*. | **worm → lawn** · stone | A robin does not eat stones. | Yes! It eats worms. |
| `mx-berry` | 1 | care | Now give it a *berry*. | **berry → hedge** · stone | A robin does not eat stones. | Yes! It eats berries too. |
| `mx-tag` | 1 | tag | Hang up the word *omnivore*. | **omnivore → robin** · empty tags: omnivore, herbivore | It eats plants and animals. | Yes! The robin is an omnivore. |
| `mx-both` | 1 | sort | What does the robin *eat*? | **berry → plants**, **seed → plants**, **worm → animals**, **beetle → animals** | berry, seed: It grew on a plant. worm, beetle: It is a small animal. | Yes! It eats both kinds. |
| `mx-who` | 1 | tap | Who eats *both*? | **robin** · rabbit | The rabbit eats only plants. | Yes! The robin eats both. |
| `mx-three` | 2 | sort | Which *word* is it? | **rabbit → herbivore**, **heron → carnivore**, **robin → omnivore** | rabbit: Only plants. heron: Only animals. robin: Both. | Yes! Three ways to eat. |
| `mx-rabbit` | 2 | care | Feed the *rabbit*. | **grass → rabbit** · worm | It turns away. It eats only plants. | Yes! A herbivore. |
| `mx-heron` | 2 | care | Feed the *heron*. | **fish → heron** · berry | It turns away. It eats only animals. | Yes! A carnivore. |
| `mx-dinner` | 2 | build | Make the robin's *dinner*. | **worm → plate**, **berry → plate** · stone | stone: Nobody eats stones. | Yes! Plants and animals. |
| `mx-tag-all` | 2 | tag | Hang up all three *words*. | **herbivore → rabbit**, **carnivore → heron**, **omnivore → robin** | herbivore: Only plants. carnivore: Only animals. omnivore: Both. | Yes! You know all three. |
| `mx-tag-badger` | 3 | tag | Hang up the word *badger*. | **badger → badger** · empty tags: badger, rabbit (no word) | It has a black and white face. | Yes! That is the badger. |
| `mx-find` | 3 | open | The badger is hungry. Where are the *worms*? | tabs on: **the soil of the lawn**, the path | Pull a tab and look. | Yes! Worms in the soil. |
| `mx-badger` | 3 | build | Make the badger's *dinner*. | **worm → plate**, **blackberry → plate** · stone | stone: Nobody eats stones. | Yes! It is an omnivore too. |
| `mx-only` | 3 | tap | Who eats *only* plants? | **rabbit** · robin · badger | robin, badger: It eats animals too. | Yes! The rabbit is a herbivore. |
| `mx-sort-big` | 3 | sort | Which *word* is it? | **rabbit → herbivore**, **cat → carnivore**, **robin → omnivore**, **badger → omnivore** | rabbit: Only plants. cat: Only meat. robin, badger: Both. | Yes! You sorted them all. |

**The end of the chapter:** the garden at the end of the day, wide. Each animal he has met moves once, one after another, near its home: fish, duck, frog, lizard, rabbit, cat, heron, robin, badger. "Every animal needs *food* and a *home*." Then one press on Next.

---

## 11. Pictures

**We have and keep:** duck, duck's feet, robin and its poses, heron, frog, jump, snail, ladybird, worm, rabbit, berry, stone, can, leaf, grass, reeds, lettuce, the pond and garden paintings, the soil front with its fold (from lesson 4), greenfly and the small fish (from lessons 4 and 5), zigzag leaf, plate, Ollie.

**Paint new**, in the garden's paper style, each loose piece under 60 KB:

| Group | Pieces |
|---|---|
| Fish and birds | goldfish (two poses); stickleback; fish food; the pond's surface panel; pigeon; loose fins (tail, back, side) and a loose wing that fit their outlines |
| Frogs and newts | frogspawn; tadpole; tadpole with back legs; tadpole with four legs; little frog; the five folds of the concertina; newt; young newt |
| Reptiles | lizard (still, running); tortoise (head in, head out); the lens; close-ups under the lens: lizard scales, newt skin, tortoise leg, rabbit fur, cat fur |
| Mammals | three baby rabbits in a nest; the burrow behind the soil front; cat (walking, sitting); kitten; duckling; a paper child seen from behind |
| Comparing | the peep card; skin patches: feathers, fur, fish scales, dry scales, smooth wet skin; cat's tail, lizard's tail; a duck with a gap where the wing goes; a fish with a gap where the fin goes; a leg |
| Food | bunch of grass; cat food in a bowl; beetle; seed; blackberries; badger (walking, digging); the hedge |
| Signs | feather, fin, frog's foot, scale, tuft of fur, leaf, worm, two feet, four feet, a fish |

Never show an animal being eaten, hurt or caught in its mouth for more than a moment.
