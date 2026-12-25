# Living Things: Year 4 (lessons 38 to 45)

Written by Claude, 25 Dec 2026, for ChatGPT to build and test. Read `HOW-TO-BUILD-A-LESSON.md` first. The tables work as in the Year 3 script: *tray* is what waits outside the picture, the right things are **bold** with where they go, words between stars are the yellow key words, and a tip that belongs to one thing or one place has it in front.

**Two jobs, two chats.** Part 1: lessons 38 to 41. Part 2: lessons 42 to 45.

## 1. At a glance

In Year 3 he found out what each part does. Year 4 has two stories. **Part 1: how do I find out what something is?** He looks, asks a yes or no question, and finds the name. **Part 2: what happens when something changes?** He changes one thing himself and sees what happens to the others.

| # | Chapter | Stage id | Name | The one question | New words | Later | Move |
|---|---|---|---|---|---|---|---|
| 38 | Animals | `with-backbone` | With or without a backbone | Does it have a backbone? | vertebrate, invertebrate | | `see-inside` (known); `regroup`, new |
| 39 | Animals | `count-legs` | Count the legs | What kind of small animal is it? | insect, antennae, spider | | `legs`, new |
| 40 | Animals | `yes-no-key` | Yes or no | How can I find its name? | key, slow worm | step 2: slug | `key`, new |
| 41 | Plants | `no-flowers` | Plants with no flowers | Where do new plants come from without flowers? | fern, spores, moss | step 2: cone | `flap`, `dust`, `key` (known) |
| 42 | Habitats | `hunters` | Hunters and hunted | Who hunts, and who is hunted? | producer, predator, prey | step 3: owl | `stepped`, new; `chain` (known) |
| 43 | Habitats | `one-goes` | When one goes away | What happens to the others? | more, fewer | | `crowd`, new |
| 44 | Habitats | `place-changes` | When a place changes | What do animals do when it changes? | swallow, migrate, hibernate | | wheel (known) |
| 45 | Habitats | `people-help` | People can help | How do people change a place? | litter, pollution | step 2: gap; step 3: nature reserve | none new |

**They are one story.** With a backbone or without (38). Those without one: count their legs (39). Two questions one after the other make a key (40), and a key works for plants too (41). The living things he can name now need each other (42), so if one goes, the others change (43). The seasons change a place (44), and so do people, who can also help (45). Use a line from the lesson before when a lesson starts.

**The order.** Lesson 41 needs the key from lesson 40, but the Plants chapter comes first in each year. So its stage has `after: ['animals/yes-no-key']`, and lesson 42 has `after: ['plants/no-flowers']`: the route then goes from 38 to 45 in order. Don't take those out.

**What stays in the other apps:** people's teeth and digestion are Year 4 too, but My Body teaches them in full, with animal teeth. Seasons and weather are in Living Earth: here only what animals and plants do about them.

**His garden is full.** Every lesson leaves something, but as a small swap, never another layer. At most three animals in sight (the hen and her chicks count as one), so almost everything here is a thing, not an animal. Give each piece its own name, not one that another lesson uses. Look at the front page with everything done before you choose the place: nothing may cover his plants.

| Lesson | What stays in the garden |
|---|---|
| 38 | the little card on the plant pot now shows the fish's backbone (`@fishCard`) instead of the cat's skeleton |
| 39 | a small, empty web between the wall and the cane, with a few drops on it |
| 40 | a small folded paper key leaning on the wall |
| 41 | a small fern beside the log, and moss on top of the log |
| 42 | a wooden owl box in the apple tree, with a round hole |
| 43 | a patch of small wild flowers under the apple tree |
| 44 | one tiny swallow, high in the sky |
| 45 | a little arch cut in the bottom of the hedge |

## 2. New for the board

Build each once, in `moves.js` or `board.js`, with nothing about one lesson in it. Add it to the comment at the top of the file.

**Part 1**
1. **`regroup` (38):** the signs of a sorting question turn over, like the leaves of a calendar, and show a new question. The animals go back to the tray by themselves, one after the other. He sees that they are the same animals. In calm mode the signs melt from one to the other.
2. **`legs` (39):** small legs folded under a body. He pulls the tab, and they come out pair by pair, front to back, each pair with a soft click. A big paper number beside it counts along: 2, 4, 6. The body stays still. Legs turn at the place where they join the body.
3. **`key` (40, again in 41):** a paper path that forks. A question card stands at each fork, with a picture and words he can hear. **"yes" is always left with a tick, "no" always right with a plain round dot.** Never a cross, never red and green: "no" is a good answer here, not a mistake. A card moves along the path to a fork. At the end of each path hangs a card, face down; it turns over when the animal gets there. `Board.key({question, yes, no})` can have a second question in place of an end, so there are one or two forks, never more. On a phone the whole key stays in the picture.

**Part 2**

4. **`stepped` (42):** three paper pages, one behind the other, each one a step taller, like an index. He lifts the first page and sees who eats it, then the second. Every page lifts from its bottom edge and stays up.
5. **`crowd` (43):** the number of one small animal goes up or down with his tab, a few at a time, and something else answers because of it. `Board.crowd({from, to, places, answer})`: `places` is a list of points where each one stands, so they never overlap. New ones walk or fly in from the side; the ones that leave walk or fly out. Nothing pops up from nowhere, and nothing dies.

**Signs for sorting** with a small picture and a word that can be heard. The picture shows the idea without the word, **and it is never the same picture as a thing in the tray**. backbone (`@childBack`), no backbone (a card with a jellyfish, no bones) · reptile (`dryScales`), amphibian (`wetSkin`), mammal (`fur`) · none, two, four, six, eight (big paper numbers 0, 2, 4, 6, 8) · in the pond (`pond`), under the ground (`tunnel`) · insect (a paper 6), spider (a paper 8) · yes (a tick), no (a round dot) · flowers (`buttercupHead`), no flowers (a leaf) · seeds (`seed`), spores (the brown dots) · producer (a leaf in the Sun), prey (an animal hiding behind grass), predator (an open owl's claw) · more (many dots), fewer (two dots) · flies away (the Sun over the sea), deep sleep (the Moon over a leaf pile), stays here (`@oakBare`) · litter (a bin), from nature (a tree) · helps (a nest with a bird), harms (a grey, empty stream).

## 3. True facts (keep to these)

- **Vertebrates** have a backbone: fish, amphibians, reptiles, birds and mammals. **Invertebrates** have none: insects, spiders, snails, slugs, worms, crabs, woodlice, centipedes. A shell is not a backbone. People are vertebrates.
- **The same animals can be grouped in many ways.** Legs, home and wings are all good questions. No group is the only right one.
- **Insects** have six legs in three pairs, a body in three parts, and two antennae. The legs are all joined to the *middle* part. Most have wings. **Spiders** have eight legs, a body in two parts, no antennae and no wings: they are not insects. **A woodlouse** has fourteen legs in seven pairs, and is not an insect. **A centipede** has many more.
- **Count the legs in every picture before you use it.** `beetle` and `ladybird` have six. `bee` doesn't show all of its legs, and `@peacock` shows none: never let him count on those two. A caterpillar is a young insect and has extra stumpy legs: don't use it in lesson 39.
- **A slow worm** is not a worm and not a snake. It is a lizard with no legs, smooth and brown, a little longer than a school ruler. It does no harm. **A slug** has two long feelers and two short ones, and no shell that you can see.
- **A key** asks one question at a time, and everything is either yes or no. A good question makes two groups. "Is it big?" is a bad one: people don't agree on it.
- **Ferns and moss never have flowers or seeds.** They have **spores**, much finer than seeds, like dust. A fern's are in brown dots *under* its leaf. Moss has them in tiny cases on thin stalks. They need a damp place. **A pine** has no flowers but makes seeds in its **cones**. A cone opens when it is dry and closes when it is wet. Don't say that oaks or grass have no flowers: they have, very small ones. Mushrooms are not plants: leave them out.
- **A producer** makes its own food: a plant. **A predator** hunts and eats other animals. **Its prey** is the animal it eats. One animal can be both: a stickleback eats tadpoles, and a heron eats sticklebacks. Many hunters have eyes that look forward. A mouse has its eyes at the sides, so that it can see behind it.
- **When one goes, the others change.** Ladybirds eat greenfly. Fewer ladybirds: more greenfly, and the rose droops, because they drink from it. Frogs eat slugs, and slugs eat lettuce. Fewer flowers: fewer bees, less pollen, fewer apples.
- **Swallows** eat insects that they catch in the air. In autumn there are fewer, so the swallows fly to the south of Africa, about six weeks away, and come back in spring. That is **migrating**. **A hedgehog hibernates** in a thick nest of leaves: its body gets cool and its heart slow, so it needs very little food. It is not dead, and it is not an ordinary sleep. Robins stay. So do squirrels: they don't hibernate.
- **A pond can dry up** in a hot summer, and rain fills it again. A newt walks to a damp place. When an old tree falls, light comes in, flowers grow, and beetles and woodlice live in the wood.
- **People** can harm a place (litter, dirty water, hedges cut down) and help it (a bin, clean water, a new hedge, a gap in a fence, a pond, a nature reserve). A gap for a hedgehog is 13 cm wide and high, a little more than a CD. A new pond is best filled with rain water, and needs a sloping side so that animals can climb out. Leaves rot; plastic stays for a very long time.

**Kind, always.** Many children worry about animals, and about the world.
- Nothing dies in this year's lessons, nobody goes hungry, nothing is caught in litter. An animal that has no food here goes somewhere else.
- A hunter looks, glides or stands still. Its prey hides in time. Eating is only shown as a card on the paper chain.
- **Everything that goes wrong in a picture is put right by him in the same question,** or it goes back by itself before the next one.
- People are never "bad". No line says that the Earth is ill, and none says that it is his job to save it.

## 4. Faults that must not come back

**The computer stops these.** Run the checks; they cost nothing.

| What went wrong | What stops it |
|---|---|
| A line was changed, or a clue was left out | `node science/living-things/check-script.mjs SCRIPT-YEAR-4.md`, new: compares every lesson with this script |
| A sign showed the same picture as a thing in the tray | `check-board`, new |
| All the animals were gone from the end scene, and things were missing from his garden | `node science/living-things/check-garden.mjs`, new: plays the front page and the end scenes with everything done |
| White patches, overlapping cards, wrong clues, missing files, a question that never ends | `check-pictures`, `check-board`, `check-play` |

**Look for these on the two small sheets.** Claude found all of them in lessons 30 to 37, after everything had been reported as finished.

- **A sign nobody could read:** the round patch of fur looked just like the coconut next to it. A sign needs a picture that can't be mistaken for anything else.
- **A nose behind a stone.** He can see the *whole* animal, head first.
- **A pond, a patch of soil and a brick wall looked pasted on.** Everything stands on the ground, and a place has soft or cut edges that fit the picture round it. Never a square piece of background.
- **The frog's leg went straight again by itself** after he had bent it. What he has done stays done until the next question.
- And the older ones: can he see the thing he has to name, big enough? Is it where it lives? Is each picture what its name says? Do two things that he has to compare cover each other?

**Names that fool you:** `@clothCat` is a cloth *dog*, `@tin` is a tin toy robin, `@plastic` is a toy bird on wheels, `@bottle` is a drinking bottle (not litter), `@heap` is cat food, `@patch` is a whole landscape, `@path` is a strip of card, `@spiky` is the black caterpillar, `@curled` is the hedgehog, `running` is a lizard, `hind` is a tadpole, `berry` comes from the hedge.

---

# Part 1

## 5. Lesson 38 · `with-backbone` · With or without a backbone

**He finds out:** all animals can be put into two groups: with a backbone and without. And the same animals can be grouped in other ways too.
**Place:** the lawn. Two big paper hoops lie on the grass. **Moves:** `see-inside` with the pairs from lesson 36 (`@tabby`, `@grassSnake`, `@riverFish`, `@wingRobin`), and `regroup`.
**Actors:** when the frame stands over an animal with a backbone, the backbone lights up softly from the head to the tail. Animals walk, slide or crawl into the hoop in their own way. Fish are shown as cards, never lying on the grass.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | The frame goes over the cat. Its backbone lights up. He hangs up *vertebrate* | "The cat has a *backbone*." "It is a *vertebrate*." |
| 2 | The frame goes over the snail: soft paper, no bones. He hangs up *invertebrate* | "The snail has *no* backbone." "It is an *invertebrate*." |
| 3 | The frame goes over the snake. It slides into the cat's hoop | "The snake has a backbone *too*." |
| 4 | A worm crawls into the snail's hoop | "The worm has *none*." |

**His go:** "Slide the *frame* over the cat." · "Hang up the word *vertebrate*." · "Put the *worm* in its group." It ends: the snake and the worm each curl up in their own hoop.

**Arrival, step 2:** five small cards on a string: fish, frog, lizard, robin, rabbit. A thin backbone lights up on each. "These five *groups* have a backbone." "Do you know their *names*?" **Arrival, step 3:** four animals in two trays, and the signs turn over. "The *same* animals." "Now a new *question*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `wb-frame` | 1 | open | Is there a *backbone* inside the snake? | the frame over the snake | Slide the frame over the snake. | Yes! A very long backbone. |
| `wb-tag-vert` | 1 | tag | Hang up the word *vertebrate*. | the cat and the snail, each with a frame over it. **vertebrate → cat** · empty tags: vertebrate, invertebrate | Look for the backbone inside. | Yes! It has a backbone. |
| `wb-tag-invert` | 1 | tag | Hang up the word *invertebrate*. | as before. **invertebrate → snail** · empty tags: invertebrate, vertebrate | Look for the one with no bones. | Yes! It has no backbone. |
| `wb-beetle` | 1 | open | Is there a *backbone* inside the beetle? | the frame over the beetle | Slide the frame over the beetle. | Yes! You looked. No backbone in there. |
| `wb-sort` | 1 | sort | With a *backbone*, or without? | **cat → backbone**, **robin → backbone**, **snail → no backbone**, **worm → no backbone** | cat: It has bones all along its back. robin: It has bones inside, like the cat. snail: Its shell is hard, but it has no bones. worm: It is soft all over. | Yes! Two with, two without. |
| `wb-alike` | 2 | open | They look alike. Which one has a *backbone*? | a snake and a worm, a frame tab on each. The snake is right | Slide the frame over both of them. | Yes! The snake has one. |
| `wb-five` | 2 | sort | Which *group* is it in? | **tortoise → reptile**, **newt → amphibian**, **badger → mammal** | tortoise: It has dry scales. newt: It has smooth, wet skin. badger: It has fur. | Yes! All three have a backbone. |
| `wb-fish` | 2 | put | Which hoop is for the *fish*? | **fish card → vertebrate hoop** · invertebrate hoop | invertebrate hoop: A fish has a backbone, all along its back. | Yes! A fish is a vertebrate. |
| `wb-none` | 2 | tap | Which one has no *backbone*? | **centipede** · frog · hedgehog | frog: It has bones in its long legs. hedgehog: It has bones under its spines. | Yes! A centipede is an invertebrate. |
| `wb-you` | 2 | put | What do you have *inside* you? | a child from behind. **backbone → pale outline along the back** · shell | You have no shell. Feel down your back. | Yes! You are a vertebrate too. |
| `wb-legs` | 3 | sort | The same animals. How many *legs*? | the signs turn over first. **cat → four**, **robin → two**, **snail → none**, **worm → none** | cat: Two at the front, two at the back. robin: Look under its body. snail: It slides on its soft foot. worm: It wriggles along the ground. | Yes! Now they are in new groups. |
| `wb-home` | 3 | sort | Another *question*. Where does it live? | **stickleback → in the pond**, **tadpole → in the pond**, **worm → under the ground**, **baby rabbit → under the ground** | stickleback: It breathes under water. tadpole: It grows up in the pond. worm: It lives in damp soil. baby rabbit: Its nest is in a burrow. | Yes! Pond, or under the ground. |
| `wb-rule` | 3 | put | Who else fits in this *group*? | a hoop with a robin, a bee and a ladybird with open wings. **butterfly → hoop** · lizard | They all have wings. A lizard has none. | Yes! They all have wings. |
| `wb-wrong` | 3 | tap | Which one is in the *wrong* group? | the vertebrate hoop with **a beetle** · cat · robin | cat: It has a backbone. It fits here. robin: It has bones inside. It fits here. | Yes! A beetle has no backbone. |
| `wb-tag-all` | 3 | tag | Hang up all three *words*. | the cat with the frame over it, and the snail. **vertebrate**, **invertebrate**, **backbone** (he knows it from lesson 36), each → its own | vertebrate: The animal with a backbone. invertebrate: The animal without one. backbone: The long row of bones. | Yes! You know the two big groups. |

After `wb-wrong` the beetle walks over to the other hoop by itself. After `wb-legs` nobody is wrong in the old groups: both ways are right.

## 6. Lesson 39 · `count-legs` · Count the legs

**He finds out:** six legs mean an insect, eight mean a spider.
**Place:** the top of the wall, close up, with a big web between two twigs. **Move:** `legs`.
**Actors:** *ladybird* walks with three legs at a time, opens its red cases, unfolds thin wings and flies. *Spider* walks along one thread, and the web gives a little under it. *Ant* walks quickly, and its antennae touch the ground. *Woodlouse*: the legs move like a small wave.

**Ollie's turn, 4 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | He pulls out the ladybird's legs, pair by pair: 2, 4, 6. He hangs up *insect* | "Two, four, *six* legs." "It is an *insect*." |
| 2 | The antennae move and touch a leaf. He hangs up *antennae* | "It feels with its *antennae*." |
| 3 | He pulls out the spider's legs: 2, 4, 6, 8. He hangs up *spider* | "Two, four, six, *eight* legs." "It is a *spider*." |
| 4 | The ladybird flies off. The spider walks along its web | "A spider has no *wings*." |

**His go:** "Pull out the ladybird's *legs*." · "Hang up the word *insect*." · "Pull out the spider's *legs*." It ends: the ladybird opens its red back and flies once round the picture.

**Arrival, step 2:** an ant, shown big; its three parts move a little apart and close again. "An insect has *three* parts." "The legs are on the *middle* one." **Arrival, step 3:** a stone rolls away, and there is a woodlouse. "Is this an *insect*?" "Count the *legs*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `cl-pull` | 1 | open | How many *legs* does the ant have? | the tab on the legs | Pull the legs out and count. | Yes! Two, four, six. |
| `cl-tag-insect` | 1 | tag | Hang up the word *insect*. | ladybird and spider side by side. **insect → ladybird** · empty tags: insect, spider | It has six legs. | Yes! Six legs, so an insect. |
| `cl-tag-ant` | 1 | tag | Hang up the word *antennae*. | the ladybird, shown big. **antennae → antennae** · empty tags: antennae, insect (at its body) | They are thin, and on its head. | Yes! It feels with them. |
| `cl-tag-spider` | 1 | tag | Hang up the word *spider*. | ladybird and spider side by side. **spider → spider** · empty tags: spider, insect | It has eight legs. | Yes! Eight legs, so a spider. |
| `cl-legs` | 1 | build | Give the ladybird its *legs*. | seen from above. **front legs**, **middle legs**, **back legs**, each pair → its own outline | front legs: They go near its head. middle legs: They go between the other two pairs. back legs: They go near its tail end. | Yes! Three pairs. Six legs. |
| `cl-parts` | 2 | build | Build an *insect*. | an ant. **head**, **middle**, **back part**, each → its own outline | head: The antennae are on it. middle: All the legs are on it. back part: It is the biggest part. | Yes! Three parts. |
| `cl-sort` | 2 | sort | *Insect* or spider? | **beetle → insect**, **ant → insect**, **garden spider → spider**, **black spider → spider** | beetle: Count its legs. There are six. ant: It has antennae on its head. garden spider: Count its legs. There are eight. black spider: It has no antennae and no wings. | Yes! Six legs, or eight. |
| `cl-fix` | 2 | put | This beetle needs two more *legs*. Where? | a beetle with only front and back legs. **pair of legs → middle part** · back part | back part: The legs are all on the middle part. | Yes! Now it has six. |
| `cl-wings` | 2 | open | What is *under* the ladybird's red back? | the tab on its wing cases (`doors`) | Open the two red cases. | Yes! Thin wings. Now it can fly. |
| `cl-not` | 2 | tap | Which one is not an *insect*? | **spider** · beetle · ant | beetle: It has six legs. It is an insect. ant: It has antennae. It is an insect. | Yes! A spider has eight legs. |
| `cl-wood` | 3 | open | Is a *woodlouse* an insect? | the tab on its legs, seen from above | Pull the legs out and count. | Yes! You counted fourteen. Not an insect. |
| `cl-how-many` | 3 | sort | How many *legs*? | **slug → none**, **ladybird → six**, **spider → eight** | slug: It slides along. ladybird: Three on each side. spider: Four on each side. | Yes! None, six and eight. |
| `cl-web` | 3 | put | Who made this *web*? | an empty web. **spider → web** · ant | An ant can't make a web. | Yes! A spider makes a web. |
| `cl-fly` | 3 | put | Which hoop is for the *butterfly*? | **butterfly → insect hoop** · spider hoop | spider hoop: It has wings. A spider has none. | Yes! A butterfly is an insect. |
| `cl-tag-all` | 3 | tag | Hang up all three *words*. | ladybird and spider. **insect**, **antennae**, **spider**, each → its own | insect: The one with six legs. antennae: They are on its head. spider: The one with eight legs. | Yes! You can count and tell. |

Black and brown spiders are friendly paper ones, small, seen from above. Nothing drops down or runs at him. In `cl-fix` the beetle isn't hurt: it is a paper beetle that isn't finished yet, with pale outlines.

## 7. Lesson 40 · `yes-no-key` · Yes or no

**He finds out:** with a few yes or no questions he can find the name of an animal he doesn't know.
**Place:** a table of green paper with the key lying on it, and a strip of garden behind. **Move:** `key`. The first question is always "Does it have legs?", the second "Does it have a backbone?". **The four ends:** legs and a backbone: frog. Legs, no backbone: beetle. No legs, a backbone: slow worm. No legs, no backbone: slug.
**Actors:** a card slides along the path, stops at the fork, and waits. The end card turns over slowly, and the real animal comes out of it into the grass. *Slow worm* slides in soft curves. *Slug* stretches, one long feeler after the other.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | A long brown animal lies in the grass. The key folds open. He hangs up *key* | "What is *this*?" "A *key* helps us find its name." |
| 2 | First question. He looks under the animal and moves its card to *no* | "Does it have legs? *No*." |
| 3 | Second question. The frame shows its backbone. He moves the card to *yes* | "Does it have a backbone? *Yes*." |
| 4 | The end card turns over. He hangs up *slow worm* | "It is a *slow worm*." |
| 5 | The slow worm slides out into the grass | "It is a lizard with no *legs*." |

**His go:** "No legs. Take it to *no*." · "It has a backbone. Take it to *yes*." · "Hang up the word *key*." It ends: the card turns over, and the slow worm slides away under the leaves.

**Arrival, step 2:** a soft brown animal on a leaf; its card goes to *no* and then to *no*. "No legs, no *backbone*." "It is a *slug*." **Arrival, step 3:** robin, bee, cat and lizard stand together, and an empty question card. "A good question makes *two* groups." "Yes for some, *no* for the others."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `ky-legs` | 1 | put | Does the newt have *legs*? | the first fork. **newt → yes** · no | no: Look under its body. There are four. | Yes! It has legs. |
| `ky-tag-key` | 1 | tag | Hang up the word *key*. | the whole key, and the slow worm in the grass. **key → key** · empty tags: key, slow worm | It asks questions. Yes or no? | Yes! It helps us find names. |
| `ky-tag-slow` | 1 | tag | Hang up the words *slow worm*. | as before. **slow worm → slow worm** · empty tags: slow worm, key | It is long and smooth, in the grass. | Yes! That is a slow worm. |
| `ky-bone` | 1 | open | Does the slow worm have a *backbone*? | the frame over the slow worm | Slide the frame over it. | Yes! So it isn't a real worm. |
| `ky-order` | 1 | order | How do you use a *key*? | `row`: **an animal and a magnifying glass 1**, **a question card 2**, **a name card 3** | First you look closely. | Yes! Look, ask, find the name. |
| `ky-tag-slug` | 2 | tag | Hang up the word *slug*. | the slug and the slow worm. **slug → slug** · empty tags: slug, slow worm | It is short and soft, with feelers. | Yes! That is a slug. |
| `ky-slug` | 2 | put | Does the slug have a *backbone*? | the second fork, the frame over the slug. **slug → no** · yes | yes: Look in the frame. There are no bones. | Yes! It is soft all through. |
| `ky-end` | 2 | put | It has legs, and no backbone. Where does the *beetle* go? | four ends, face down, each with its path. **beetle → legs, no backbone** · legs, backbone · no legs, backbone · no legs, no backbone | legs, backbone: The path to here says yes to a backbone. no legs, backbone: The path to here says no legs. no legs, no backbone: It has legs. Start at the top again. | Yes! You followed the key. |
| `ky-follow` | 2 | open | Follow the key. *Who* is it? | a card, face down; the tab along yes and yes | Pull the card along the path. | Yes! Legs and a backbone. A frog. |
| `ky-who` | 2 | tap | No legs, but a backbone. *Who* is it? | **slow worm** · slug · frog | slug: It has no backbone. frog: It has four legs. | Yes! The slow worm. |
| `ky-split` | 3 | put | Which *question* makes two groups? | robin, bee, cat, lizard. **"Does it have wings?" → the empty card** · "Is it alive?" | They are all alive. That makes one group. | Yes! Two have wings, two have none. |
| `ky-wings` | 3 | sort | Does it have *wings*? | **robin → yes**, **bee → yes**, **cat → no**, **lizard → no** | robin: It flies with them. bee: Look on its back. cat: It walks and jumps. lizard: It runs along the wall. | Yes! Two and two. |
| `ky-next` | 3 | put | Now only the cat and the lizard. Which *question*? | **"Does it have fur?" → the empty card** · "Does it have four legs?" | They both have four legs. | Yes! Only the cat has fur. |
| `ky-wrong` | 3 | tap | Wings: yes. Who is in the *wrong* place? | **a snail** · robin · bee | robin: It has wings. It fits. bee: It has wings too. It fits. | Yes! A snail has no wings. |
| `ky-tag-all` | 3 | tag | Hang up all three *words*. | the key, the slow worm and the slug. **key**, **slow worm**, **slug**, each → its own | key: It asks yes or no. slow worm: It has a backbone. slug: It has no backbone. | Yes! You can find a name. |

He never has to know the answer from memory: at every fork he can see the legs, or the frame shows the bones. Question cards in the tray carry a picture (a wing, a leaf, fur, four feet) and are read out when he touches them.

Lesson 40 closes the Animals chapter for now. The end scene moves to it by itself, because it plays after the chapter's last stage. Check it with `check-garden.mjs`: all nine animals must be there, and the cat still jumps down and walks along.

## 8. Lesson 41 · `no-flowers` · Plants with no flowers

**He finds out:** ferns and moss never have flowers. New ones grow from spores.
**Place:** the shade under the oak, with a fern, the old log and damp soil. **Moves:** `flap`, `lens`, `dust` and `key`, all known.
**Actors:** *fern*: a young leaf is rolled up like a snail shell, and unrolls from the bottom to the top. *Spores* fall as fine brown dust and drift a little sideways. *Moss* gets fuller and greener when drops land on it. *Cone*: its scales open one after the other in the Sun, and close in the rain.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | A rolled-up leaf unrolls. He hangs up *fern* | "This is a *fern*." "It never has *flowers*." |
| 2 | He turns the leaf over. Brown dots. Fine dust falls. He hangs up *spores* | "Look *under* the leaf." "Tiny *spores* fall out." |
| 3 | They land on damp soil. Days go by. A small green fern | "Now a new fern can *grow*." |
| 4 | The lens over the log: a tiny green forest. He hangs up *moss* | "*Moss* has no flowers." |
| 5 | Tiny cases on thin stalks, and a little dust | "It has spores *too*." |

**His go:** "Turn the *leaf* over." · "Hang up the word *spores*." · "Hang up the word *moss*." It ends: another rolled-up leaf opens.

**Arrival, step 2:** a pine branch with a closed cone; the Sun comes out, and the cone opens. "A pine has no flowers. It has a *cone*." "Its *seeds* are inside." **Arrival, step 3:** the key folds open, with a flower on the first card and a cone on the second. "Here is the *key* again." "It works for *plants* too."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `nf-under` | 1 | open | What is *under* the fern's leaf? | the tab on the leaf (`flap`) | Turn the leaf over. | Yes! Brown dots, full of spores. |
| `nf-tag-fern` | 1 | tag | Hang up the word *fern*. | fern and mossy log. **fern → fern** · empty tags: fern, moss | It has long leaves, like green feathers. | Yes! That is a fern. |
| `nf-tag-spores` | 1 | tag | Hang up the word *spores*. | the leaf turned over, shown big. **spores → brown dots** · empty tags: spores, fern | They are like fine brown dust. | Yes! New ferns come from them. |
| `nf-tag-moss` | 1 | tag | Hang up the word *moss*. | fern and mossy log. **moss → moss** · empty tags: moss, fern | It is short, soft and green, on the log. | Yes! That is moss. |
| `nf-damp` | 1 | put | Where can the *spores* grow? | **spores → damp soil** · hot, dry wall | hot, dry wall: They dry out up there. | Yes! They need a damp place. |
| `nf-tag-cone` | 2 | tag | Hang up the word *cone*. | pine branch and fern. **cone → cone** · empty tags: cone, fern | It is brown and hard, on the pine. | Yes! That is a cone. |
| `nf-open` | 2 | care | The cone is wet and closed. Help it *open*. | **Sun → sky** · watering can | Water makes it close. | Yes! It opens when it is dry. |
| `nf-falls` | 2 | next | The cone is open. What falls *out*? | **pine seed → ring** · spores | Spores come from ferns and moss. | Yes! A seed with a thin wing. |
| `nf-sort` | 2 | sort | *Flowers*, or no flowers? | **poppy → flowers**, **daisy → flowers**, **fern → no flowers**, **moss → no flowers** | poppy: It has big red petals. daisy: It has white petals. fern: It has spores under its leaves. moss: It is tiny, with spores on thin stalks. | Yes! Two and two. |
| `nf-from` | 2 | tap | Where does a new *fern* come from? | **the brown dots** · poppy · cone | poppy: New poppies come from there. cone: New pines come from there. | Yes! From tiny spores. |
| `nf-key-one` | 3 | put | Does the pine have *flowers*? | the first fork. **pine branch → no** · yes | yes: Look closely. Needles and a cone, no petals. | Yes! It has no flowers. |
| `nf-key-two` | 3 | put | No flowers. Does the fern have *cones*? | the second fork. **fern → no** · yes | yes: Look under its leaf. Those are spores. | Yes! It has spores, not cones. |
| `nf-who` | 3 | tap | No flowers, but cones. *Which* plant is it? | **pine** · moss · buttercup | moss: It has no cones. buttercup: It has yellow flowers. | Yes! The pine. |
| `nf-make` | 3 | sort | *Seeds* or spores? | **daisy → seeds**, **pine cone → seeds**, **fern → spores**, **moss → spores** | daisy: It has a flower, and flowers make seeds. pine cone: Something with a wing fell out. fern: Look under its leaf. moss: Look at its thin stalks. | Yes! You know how they start. |
| `nf-tag-all` | 3 | tag | Hang up all three *words*. | **fern**, **moss**, **cone**, each → its own | fern: Long leaves, like feathers. moss: Tiny and soft. cone: Brown and hard, with seeds inside. | Yes! Three plants with no flowers. |

`nf-tag-all` names the fern, the moss, and the pine by its cone: the last line is about the plants. The lens on the moss shows it big, never a square patch laid on the log.

---

# Part 2

## 9. Lesson 42 · `hunters` · Hunters and hunted

**He finds out:** a plant makes its food, a predator hunts, and its prey is the animal it eats.
**Place:** the low oak branch from lesson 25, with the caterpillar and the blue tit he knows. **Moves:** `stepped`; `chain` (known).
**Actors:** *caterpillar* stops moving when the bird lands, and creeps under a leaf. *Blue tit* turns its head in quick little moves, looks, and flies past. *Heron* stands still, with rings round its legs. *Owl* turns its head slowly, opens its wings and glides without a sound. *Mouse* sits up, its nose moves, and it runs into its hole.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | Light falls on the leaf. He hangs up *producer* | "The oak makes its own *food*." "It is a *producer*." |
| 2 | The caterpillar munches the leaf | "The caterpillar eats the *leaf*." |
| 3 | The blue tit lands and looks. He hangs up *predator* | "The blue tit *hunts*." "It is a *predator*." |
| 4 | The caterpillar keeps still. He hangs up *prey* | "The caterpillar is its *prey*." |
| 5 | He lifts the stepped pages: leaf, caterpillar, blue tit | "Producer, prey, *predator*." |

**His go:** "Lift the *pages*, one by one." · "Hang up the word *predator*." · "Hang up the word *prey*." It ends: the caterpillar creeps under a leaf, and the blue tit flies past.

**Arrival, step 2:** the pond: a tadpole, a stickleback and the heron. "The stickleback hunts the *tadpole*." "The heron hunts the *stickleback*." **Arrival, step 3:** evening by the barn. Something on a post turns its head. "An *owl*. It hunts at night." "Its eyes look *forward*."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `hp-tag-producer` | 1 | tag | Hang up the word *producer*. | leaf, caterpillar, blue tit. **producer → leaf** · empty tags: producer, predator | It makes its own food. | Yes! Plants are producers. |
| `hp-tag-predator` | 1 | tag | Hang up the word *predator*. | as before. **predator → blue tit** · empty tags: predator, prey | It hunts other animals. | Yes! The blue tit hunts. |
| `hp-tag-prey` | 1 | tag | Hang up the word *prey*. | as before. **prey → caterpillar** · empty tags: prey, producer | Another animal eats it. | Yes! The blue tit eats it. |
| `hp-pages` | 1 | open | Who eats *whom*? Lift the pages. | the tabs on the stepped pages | Start with the leaf. | Yes! Leaf, caterpillar, blue tit. |
| `hp-hide` | 1 | put | The blue tit is coming. Where can the caterpillar *hide*? | **caterpillar → green leaf** · grey stone | grey stone: It is green. The bird can see it there. | Yes! Green on green is hard to see. |
| `hp-chain` | 2 | order | Make a *food chain*. | cards on the chain: **lettuce 1**, **snail 2**, **hedgehog 3** | Start with the producer. | Yes! The hedgehog is the predator. |
| `hp-roles` | 2 | sort | What *is* it in this food chain? | the chain hangs above. **lettuce → producer**, **snail → prey**, **hedgehog → predator** | lettuce: It is a plant. It makes its food. snail: The hedgehog eats it. hedgehog: It hunts snails at night. | Yes! Producer, prey, predator. |
| `hp-both` | 2 | tap | Which one hunts, and is *hunted* too? | **stickleback** · tadpole · heron | tadpole: It eats weed. It doesn't hunt. heron: It hunts. Nothing in this pond hunts it. | Yes! It is predator and prey. |
| `hp-start` | 2 | put | This chain has no *producer*. Put one in. | chain: empty, greenfly, ladybird. **rose → first ring** · worm | A worm can't make its own food. | Yes! Now the chain can start. |
| `hp-who` | 2 | tag | The ladybird eats greenfly. Who is the *prey*? | **prey → greenfly** · empty tags: prey, predator | It is the one that gets eaten. | Yes! The greenfly is the prey. |
| `hp-tag-owl` | 3 | tag | Hang up the word *owl*. | owl on its post, a mouse by its hole. **owl → owl** · empty tags: owl, prey | It is the bird on the post. | Yes! That is an owl. |
| `hp-eyes` | 3 | tap | Which one has eyes that look *forward*? | two faces shown big. **owl** · mouse | Its eyes are at the sides. It sees behind it. | Yes! That helps it hunt. |
| `hp-hole` | 3 | open | The owl is coming. Take the mouse *home*. | the tab along the path to the hole (`path`) | Pull the mouse to its hole. | Yes! It is safe inside. |
| `hp-sort` | 3 | sort | *Predator* or prey? | **owl → predator**, **heron → predator**, **mouse → prey**, **tadpole → prey** | owl: It hunts at night. heron: It hunts fish. mouse: The owl hunts it. tadpole: The stickleback hunts it. | Yes! Two and two. |
| `hp-tag-all` | 3 | tag | Hang up all three *words*. | wheat, mouse, owl. **producer**, **prey**, **predator**, each → its own | producer: It is a plant. prey: It eats the grain. The owl hunts it. predator: It is the hunter. | Yes! You know who hunts. |

In `hp-hole` he always gets there in time. The owl glides over, lands on its post and looks round.

## 10. Lesson 43 · `one-goes` · When one goes away

**He finds out:** when one kind of animal goes away, the others change too.
**Place:** the rose, shown big, with room for greenfly along its stems. **Move:** `crowd`.
**Actors:** *greenfly* walk slowly up the stem and stand still. *Ladybirds* walk down it, and the greenfly get fewer; they fly off with open wings. *Rose*: its head hangs a little lower and its leaves lose some colour, then it slowly lifts itself again. It never loses its petals.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | A rose with two ladybirds and three greenfly | "Ladybirds eat *greenfly*." |
| 2 | He pulls the tab. The ladybirds fly off. More greenfly walk up the stem. He hangs up *more* | "The ladybirds fly *away*." "Now there are *more* greenfly." |
| 3 | The rose droops | "They drink from the rose. It *droops*." |
| 4 | The ladybirds come back, and the greenfly get fewer. He hangs up *fewer* | "Now there are *fewer*." |
| 5 | The rose lifts its head | "The rose stands *up* again." |

**His go:** "Bring the *ladybirds* back." · "Hang up the word *fewer*." · "Hang up the word *more*." For the last one there are two roses, one with many greenfly and one with few. It ends: the ladybirds come to the second rose too, and it lifts its head.

**Arrival, step 2:** a lettuce bed with slugs and a frog. The frog hops away, and more slugs come. "Frogs eat *slugs*." "No frog, so *more* slugs." **Arrival, step 3:** two apple trees. Flowers grow under one of them, and bees fly there. "Bees come where there are *flowers*." "They bring *pollen* to the tree."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `og-away` | 1 | open | The *ladybirds* fly away. What happens then? | the `crowd` tab | Pull the tab along. | Yes! More and more greenfly. |
| `og-tag-more` | 1 | tag | Hang up the word *more*. | two roses. **more → the one with nine greenfly** · empty tags: more, fewer | Look for a lot of greenfly. | Yes! This rose has more. |
| `og-tag-fewer` | 1 | tag | Hang up the word *fewer*. | as before. **fewer → the one with two greenfly** · empty tags: fewer, more | Look for only a few greenfly. | Yes! This rose has fewer. |
| `og-help` | 1 | care | Help the *rose* stand up again. | **ladybirds → rose** · watering can | Its soil is wet. The greenfly are the problem. | Yes! They eat the greenfly. |
| `og-order` | 1 | order | What happened? Put it in *order*. | `row`: **ladybirds flying off 1**, **a stem full of greenfly 2**, **a drooping rose 3** | First the ladybirds fly away. | Yes! One change makes the next. |
| `og-slugs` | 2 | open | The *frog* hops away. What happens then? | the `crowd` tab | Pull the tab along. | Yes! More slugs, and less lettuce. |
| `og-frog` | 2 | put | Who can help the *lettuce*? | **frog → lettuce bed** · rabbit | A rabbit eats lettuce too. | Yes! The frog eats slugs. |
| `og-sort` | 2 | sort | No frog here. *More* or fewer? | **slugs → more**, **bites in the leaves → more**, **whole lettuces → fewer** | slugs: Nobody eats them now. bites in the leaves: More slugs eat more leaves. whole lettuces: The slugs eat them. | Yes! One goes, and all the others change. |
| `og-tits` | 2 | next | No caterpillars on this tree. What do the *blue tits* do? | **blue tit flying to another tree → ring** · blue tit eating a leaf | A blue tit doesn't eat leaves. | Yes! They find food in another tree. |
| `og-guess` | 2 | tap | Which rose will have *fewer* greenfly? | two roses under paper covers, **ladybirds beside it** · nobody beside it | Nobody eats the greenfly there. | Yes! The ladybirds eat them. |
| `og-sow` | 3 | care | Bring more *bees* to this tree. | **flower seeds → grass** · stones | There is no nectar in a stone. | Yes! More flowers, more bees. |
| `og-tag-bees` | 3 | tag | Where are there *more* bees? | the two trees. **more → the tree with five bees** · empty tags: more, fewer | Count the bees at each tree. | Yes! They come to the flowers. |
| `og-apples` | 3 | tap | Which tree will have more *apples*? | **the tree with bees** · the tree without bees | Nobody brings pollen here. | Yes! Bees bring pollen, and apples grow. |
| `og-story` | 3 | order | What comes *first*? Put it in order. | `row`: **flowers 1**, **bees at the blossom 2**, **red apples 3** | The bees come to the flowers. | Yes! Flowers, bees, apples. |
| `og-tag-all` | 3 | tag | Hang up both *words*. | the two trees with their apples. **more**, **fewer**, each → its own | more: Count the apples. There are a lot. fewer: Count the apples. There are only two. | Yes! You know how one changes another. |

In `og-guess` the covers lift after his answer and he sees whether he was right. After `og-apples` the other tree gets flowers under it too, and bees. **Numbers are easy to see:** "more" is at least three times as many as "fewer", and all of them are in the picture, never half behind a leaf.

## 11. Lesson 44 · `place-changes` · When a place changes

**He finds out:** places change, and animals have ways to live with it: some fly away, some sleep deeply, some stay.
**Place:** the hedge, the leaf pile and a low branch, with hills behind. **Move:** the wheel of the year (known), with four stops, as in lesson 12.
**Actors:** *swallow* catches a fly in the air, lands, and its long tail moves; it flies off over the hills, small and smaller. *Hedgehog* carries leaves, goes in, curls up; its side goes up and down very, very slowly. *Pond* gets smaller from the edge, and the mud at the edge gets a pale rim. *Newt* walks, one slow leg after the other.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | Summer. A swallow catches a fly. He hangs up *swallow* | "A *swallow*. It eats flying insects." |
| 2 | He turns the wheel to autumn. Leaves fall, and there are only a few insects | "It gets cold. There are *fewer* insects." |
| 3 | The swallow flies over the hills and the sea. He hangs up *migrate* | "Swallows *migrate* to a warm place." |
| 4 | Winter. He folds the leaves back: the hedgehog, curled up. He hangs up *hibernate* | "Hedgehogs *hibernate*." "It is a very deep *sleep*." |
| 5 | Spring. The hedgehog walks out, and the swallow comes back | "In spring they *both* come back." |

**His go:** "Turn the wheel to *winter*." · "Hang up the word *hibernate*." · "Help the swallow *migrate*." It ends: he turns the wheel once more, and it is spring.

**Arrival, step 2:** a hot summer, and the pond is small. "It is hot. The *pond* gets smaller." "The newt walks to a *damp* place." **Arrival, step 3:** one tree of a wood lies on the ground, and light falls on the spot. "A big old tree fell *down*." "Now *light* comes in."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `pc-wheel` | 1 | open | Turn the wheel to *winter*. What changes? | the wheel | Turn the wheel until the tree is bare. | Yes! It is cold, with few insects. |
| `pc-tag-swallow` | 1 | tag | Hang up the word *swallow*. | swallow on the branch, hedgehog in its nest. **swallow → swallow** · empty tags: swallow, hibernate | It has a long tail with two points. | Yes! That is a swallow. |
| `pc-tag-migrate` | 1 | tag | Hang up the word *migrate*. | swallows over the sea in one window, the hedgehog's nest in the other. **migrate → swallows** · empty tags: migrate, hibernate | They fly far away for the winter. | Yes! They fly to a warm place. |
| `pc-tag-hib` | 1 | tag | Hang up the word *hibernate*. | as before. **hibernate → hedgehog** · empty tags: hibernate, migrate | It is in a very deep sleep. | Yes! It wakes up in spring. |
| `pc-nest` | 1 | put | Where can the hedgehog *hibernate*? | **hedgehog → leaf pile** · open grass | open grass: It is too cold out there. | Yes! The leaves keep it safe. |
| `pc-rain` | 2 | care | The pond is very *small*. What does it need? | **rain cloud → sky** · Sun | The Sun dries it up even more. | Yes! The rain fills it up. |
| `pc-newt` | 2 | put | The pond is dry. Where can the *newt* go? | **newt → under the damp log** · hot stone | hot stone: Its skin dries out there. | Yes! It is cool and damp there. |
| `pc-winter` | 2 | sort | What does it do in *winter*? | **swallow → flies away**, **hedgehog → deep sleep**, **robin → stays here** | swallow: It eats flying insects. There are few here. hedgehog: It has a thick nest of leaves. robin: It finds berries and seeds here. | Yes! Three ways to live through winter. |
| `pc-dry` | 2 | order | The pond dries up. Put it in *order*. | `row`: **full pond 1**, **half-full pond 2**, **a little water in the mud 3** | First there is a lot of water. | Yes! Then rain fills it again. |
| `pc-feed` | 2 | tap | It is winter. Who comes for our *seeds*? | **robin** · hedgehog in its nest · swallows in a warm place | hedgehog in its nest: It is in a deep sleep. swallows in a warm place: They are far away from here. | Yes! The robin stays all winter. |
| `pc-light` | 3 | next | Now there is light here. What comes *next*? | **small flowers → ring** · big oak | An oak needs many, many years. | Yes! Flowers grow in the light. |
| `pc-bark` | 3 | open | Who lives in the *fallen* tree now? | the tab on the bark (`flap`) | Lift the bark. | Yes! Beetles and woodlice. |
| `pc-fly` | 3 | care | It is spring. Feed the *swallow*. | **flies → swallow** · seeds | It eats flying insects, not seeds. | Yes! It catches them in the air. |
| `pc-year` | 3 | order | Put the swallow's *year* in order. | `row`: **swallow at its nest 1**, **swallows over the sea 2**, **swallows in a warm place 3** | It starts here, in summer. | Yes! And in spring they fly back. |
| `pc-tag-all` | 3 | tag | Hang up all three *words*. | three windows are too many: the hedgehog's nest at the bottom, a swallow on the branch, others far off over the hills. **swallow**, **migrate**, **hibernate**, each → its own | swallow: It is on the branch. migrate: They fly over the hills. hibernate: It is asleep in the leaves. | Yes! You know what they do. |

The hedgehog breathes in every picture of its nest, very slowly, so that he can see it is alive. The names of the seasons are words he knows from Living Earth; they stand on the wheel as pictures, as in lesson 12.

## 12. Lesson 45 · `people-help` · People can help

**He finds out:** people can harm a place, and people can help it.
**Place:** the bank of a stream, with a path, a bin and a bridge. In step 2 a garden fence, in step 3 a meadow with a pond. No new move.
**Actors:** *stream* runs all the time, slowly. The dirty water comes out of a pipe as a grey-brown band, and when the pipe is closed clean water pushes it along and out of the picture. *Stickleback* swims off to the clean side, and comes back. *Hedgehog* sniffs along the fence, finds the gap and walks through.

**Ollie's turn, 5 beads**

| Bead | What happens | Lines |
|---|---|---|
| 1 | A can and a plastic bottle lie in the grass. He hangs up *litter* | "People left *litter* here." |
| 2 | He puts it in the bin. A beetle walks where it was | "It goes in the *bin*." |
| 3 | Brown water runs from a pipe into the stream. The fish swims to the clean side. He hangs up *pollution* | "Dirty water is *pollution*." |
| 4 | He closes the pipe. The stream slowly gets clear | "Now the water gets *clean*." |
| 5 | The fish comes back | "The *fish* comes back." |

**His go:** "Put the *litter* in the bin." · "Close the *pipe*." · "Hang up the word *pollution*." The brown band is still there while he hangs it up, and then runs off. It ends: the fish swims through the clear water, and the heron lands.

**Arrival, step 2:** a hedgehog in front of a long fence. Someone cuts a little arch in the bottom board. "The *fence* is in the way." "Now there is a *gap*." **Arrival, step 3:** a meadow with a pond, a path and a wooden sign with a bird on it. "This place is a *nature reserve*." "People look *after* it."

| Id | Step | Kind | He hears | Tray, or what he can tap | Tip | Yes |
|---|---|---|---|---|---|---|
| `ph-bin` | 1 | put | What goes in the *bin*? | **drink can → bin**, **plastic bottle → bin** · autumn leaf | A leaf rots. It can stay on the grass. | Yes! Now the grass is clean. |
| `ph-tag-litter` | 1 | tag | Hang up the word *litter*. | can and bottle on the grass, the pipe on the right. **litter → can and bottle** · empty tags: litter, pollution | People dropped it here. | Yes! That is litter. |
| `ph-tag-poll` | 1 | tag | Hang up the word *pollution*. | as before. **pollution → brown water** · empty tags: pollution, litter | It makes the stream dirty. | Yes! The water is dirty. |
| `ph-pipe` | 1 | open | *Stop* the dirty water. | the tab on the pipe's lid | Close the pipe. | Yes! The stream gets clean again. |
| `ph-sort` | 1 | sort | *Litter*, or from nature? | **drink can → litter**, **plastic bottle → litter**, **autumn leaf → from nature**, **feather → from nature** | drink can: It is made of metal. plastic bottle: It is made of plastic. autumn leaf: It fell from a tree. feather: It came from a bird. | Yes! People made two of them. |
| `ph-tag-gap` | 2 | tag | Hang up the word *gap*. | the fence with its little arch, and a can on the grass. **gap → arch** · empty tags: gap, litter | It is a small way through the fence. | Yes! That is a gap. |
| `ph-fence` | 2 | open | Help the *hedgehog* get to the next garden. | the tab on a little board in the fence | Slide the little board up. | Yes! Now it can walk through. |
| `ph-hedge` | 2 | care | The hedge is gone. What can we *plant*? | **young bushes → soil** · fence | A fence has no leaves and no berries. | Yes! A new hedge can grow. |
| `ph-pond` | 2 | care | The new *pond* is empty. What goes in? | **rain cloud → sky** · soil | Soil fills the hole up again. | Yes! Rain water is best. |
| `ph-out` | 2 | tap | Where can a hedgehog climb *out* of the pond? | **the side with sloping stones** · the steep side | It is too steep on that side. | Yes! It walks up the stones. |
| `ph-tag-nr` | 3 | tag | Hang up the words *nature reserve*. | the meadow with its sign, a fence with a gap at the side. **nature reserve → sign** · empty tags: nature reserve, gap | People look after plants and animals here. | Yes! That is a nature reserve. |
| `ph-bees` | 3 | build | Make a *home* for wild bees. | **wood with holes**, **hollow stems**, **roof**, each → its own outline | wood with holes: It is the big block at the bottom. hollow stems: They lie on top of the wood. roof: It keeps the rain out. | Yes! Bees can nest in the holes. |
| `ph-path` | 3 | put | Where can people *walk* here? | **child → path** · long grass with a nest | long grass with a nest: A bird has its nest there. | Yes! The nest is left in peace. |
| `ph-help` | 3 | sort | Does it *help* animals, or harm them? | **new hedge → helps**, **bee home → helps**, **litter → harms**, **dirty water → harms** | new hedge: Birds can nest in it. bee home: Bees can nest in it. litter: Animals can't eat it or live in it. dirty water: Fish need clean water. | Yes! People can help a lot. |
| `ph-tag-all` | 3 | tag | Hang up all three *words*. | a stream on the left with a can beside it and a pipe, the reserve's sign on the right. **litter**, **pollution**, **nature reserve**, each → its own | litter: It belongs in the bin. pollution: It is in the water. nature reserve: People look after this place. | Yes! You know how people can help. |

After `ph-tag-all` the pipe closes, the can goes into the bin and the stream runs clear: the last picture of the year is a clean one.

Lesson 45 closes the Habitats chapter and Year 4. Make one short end scene, `Keepsakes.evening`, called for `people-help` in `reception.js`, just as `Keepsakes.breeze` is for `seeds-travel`: evening comes over his whole garden, the hedgehog walks through the arch in the hedge, the owl looks out of its box and turns its head, and the Moon stands over the hill. No new line. In calm mode the pictures melt into each other. At most three animals move, one after the other.

---

## 13. Pictures

Paint only these, to match `garden.webp`. Look at the old ones first with `check-pictures.mjs` and their names. Cut out every gap: between legs, fern leaves, web threads and twigs. No pale glow round a new picture.

**Already there (use them):** `can`, `drop`, `sun`, `rays`, `moon`, `wet`, `dry`, `stone`, `seed`, `cat`, `robin`, `flight`, `rabbit`, `baby` (a baby rabbit), `badger`, `frog`, `jump`, `newt`, `lizard`, `tortoise`, `tadpole`, `stickleback`, `heron`, `snail`, `worm`, `crab`, `beetle`, `ladybird`, `greenfly`, `bee`, `rose`, `weed`, `hedge`, `nest`, `feather`, `shell`, `pond`, `tunnel`, `dryScales`, `wetSkin`, `fur`, `fourFeet`, `wing`, `leaf`, `@tabby` and `@tabbyInside`, `@grassSnake` and `@grassSnakeInside`, `@riverFish` and `@riverFishInside`, `@wingRobin` and `@wingRobinInside`, `@viewFrame`, `@fishCard`, `@childBack`, `@childBackLayer`, `@standingChild`, `@groundBeetle`, `@woodlouse`, `@centipede`, `@hedgehog`, `@curled`, `@peacock`, `@caterpillar`, `@blueTit`, `@titFlight`, `@openBeak`, `@oakLeaf`, `@oakBranch`, `@oakHole`, `@bitten`, `@web` (with a spider in it), `@fern`, `@pine`, `@oldLog`, `@logBack`, `@leafPile`, `@autumnLeaf`, `@oakBare`, `@poppy`, `@daisy`, `@buttercup`, `@buttercupHead`, `@lettuce`, `@grain`, `@hill`, `@lawn`, `@beach`, `@wood`, `@rainCloud`, `@appleTree`, `@ripeApple`, `@blossomBranch`, `@feeder`, `@paperRing`, `@paperArrow`.

**Part 1**
- **38:** two paper hoops; a jellyfish card for the "no backbone" sign, in the same frame as `@fishCard`; paper numbers 0, 2, 4, 6, 8; a ladybird with open wings (use it again in 39).
- **39:** a ladybird from above in pieces: body with its head and antennae, three pairs of legs, two red cases, thin wings; an ant from above in pieces: head with antennae, middle with six legs, back part, and its legs in pairs; a garden spider and a small black spider from above, bodies with four pairs of legs; a woodlouse from above with seven pairs of legs; the beetle's body without its middle legs, and those two legs; an empty web on a clear background; the top of the wall, close up, as one whole background.
- **40:** the paper key: path, forks, question cards with a picture (legs, backbone, wings, leaf, fur, four feet), tick and round dot, face-down cards; a slow worm, and its inside in *exactly* the same pose and size; a slug (also stretched); a magnifying glass; a question card and a name card for the row.
- **41:** a young fern leaf rolled up, half open and open; one big fern leaf from below with brown dots; moss on top of a log, its edge soft and uneven, and moss shown big with tiny cases on stalks for the lens; a small new fern; a pine branch with a cone; the cone closed and open; a pine seed with its wing; a shady place under the oak, as one whole background.

**Part 2**
- **42:** an owl (sitting, gliding, its face from the front) and a wooden owl box for the garden; a mouse (sitting, running, its face from the side); its hole at the foot of the barn; three stepped paper pages; a few stalks of wheat; evening by the barn, as one whole background; an open owl's claw and a card with an animal hiding in grass, for the signs.
- **43:** one long rose stem with its flower, upright and drooping (one shape, so that it can bend); one greenfly from the side; a lettuce bed, whole and nibbled; a paper cover for a rose; seeds of wild flowers; a card with a blue tit in front of a leaf.
- **44:** a swallow (on a branch, flying, at its mud nest); a few small flies; swallows over the sea; swallows over a warm, green place; the hedgehog's nest cut open; the pond full, half full and nearly dry (one shape, so that the edge can move); a fallen tree with bark that lifts; a clearing in a wood, as one whole background; small woodland flowers.
- **45:** a stream with a path, as one whole background; a bin; a drink can and an empty plastic bottle, both without any brand; a pipe with a lid, and brown water as a separate band; a wooden fence with a little board that slides up; young bushes with roots; an empty pond hole with one steep side and one side with sloping stones; a meadow with a path, as one whole background; a wooden sign with a bird on it and no writing; a bee home in three pieces.

**For the slow worm and its inside:** paint the animal first. Then paint the backbone and skull on top of the same picture, and take the animal away. Lay them over each other at half strength: every bone has to lie inside the body.
