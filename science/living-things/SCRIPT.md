# Living Things: the script for the first three stages

For the AI that paints and builds this app (Kas has chosen ChatGPT). Claude wrote it on 23 December 2026 after reviewing the plan (`REVIEW.md`). Kas has not approved it yet.

**Do only what Kas's prompt asks for.** The first job is painting (section 12). Nothing is built until Kas says so. If something here is unclear or can't work, say so. Don't make up new questions, facts or stages.

It covers stages 1 to 3, all Reception (`eyfs`), and the rules later stages follow.

## 1. What changed from the lesson plan, and why

| Plan | Here | Why |
|---|---|---|
| 1 A leaf on the tree | **A leaf and a flower** | With one word there is only one question, so he can win by remembering a place. Leaf and flower are each other's wrong answer. Leaves are also red, yellow and purple, so "green" isn't the answer |
| Wrong choice: a brown twig | A flower, a stone and a twig, often in the leaf's own colour | He must know what a leaf is, not match a colour |
| 2 An animal on the leaf, "Look for the little legs" | **Animals in the garden** | A snail has no legs. Seven animals, so "animal" doesn't come to mean "ladybird" |
| 3 A closer look at a bird: beak and feet | **Look closely at a bird:** beak, wings, feet, what they are for, and finishing a drawing | The Reception goal is observing and drawing, not only naming |
| Photograph of mint | Left out for now | Never a made picture as a "real" photo. Real ones come later if Kas wants them |
| Opens on a branch, no home | Opens on one garden, and close-ups come out of it | A close-up always grows out of the whole picture (🔒 Kas) |
| Chapters: Plants, Animals, Habitats | One chapter for Reception, **First look** | Otherwise the route plays 1, 4, 2, 3 |

## 2. The job, when it is time to build

- Files: `science/living-things.html` and the folder `science/living-things/` only. Claude registers the app. Kas says when it goes live. Never push to `main`.
- Read first: `AGENTS.md`, `RULES.md`, `PAPER-LOOK.md`, `AI-INSTRUCTIONS.md`, `VOICE.md`, `science/living-earth/LEARNED.md`, and sections 1, 4, 6 and 8 of `science/living-earth/SCRIPT-MOVEMENT.md`. Read My Body and Living Earth to see how things are done, but **never load their files or use their pictures**.
- Use the hub's own parts: `Ladder.create`, `Stars.*`, `Guard.create`, `Turn.show`, `Kit.speak`, `Paper.label`, `Paper.glide`. Don't write your own version of any of them.
- Page: section Science, title "Living Things", `data-paper="brick"`, `data-weave="linen"`. The question card is brick red, so it never hints at a leaf. Curtains in the same brick red. Test hook: `window.livingThingsGame = { ladder }`.
- It is a program with chapters (`RULES.md` §9). For now there is one chapter, **First look**, with its own ladder, saved as `science/living-things/first-look.html`, the way My Body's chapters are. Its stages go in `science/living-things/ch-first-look.js`. The front page is one big "Carry on".

## 3. The garden

One paper garden is home. It is small and close, with an old wall round it, as if he were standing in it. It must not look like Living Earth's wide world with its hills and sea. It fills the left 60% of the screen. The question card is at the top right.

Positions are on a picture 1536 wide and 1024 high. They are a guide for the painting. Trace the real ones when it is finished.

| Thing | Where | About how big |
|---|---|---|
| Pale sky | along the top, down to y 250 | |
| Old stone wall, flat on top | right across, y 250 to 560 | Bare: nothing grows on it |
| Oak branch with big green leaves | from the left edge to x 560, y 90 to 330 | 460 wide |
| Beech branch with dark purple leaves | from the right edge to x 1080, y 90 to 300 | 440 wide |
| Clay pot with a mallow plant | middle at x 330, standing at y 760 | 380 high |
| Wooden bench, empty | x 620 to 960, y 500 to 690 | 340 wide |
| Red tulips by the wall | x 1130 to 1330, standing at y 640 | 230 high |
| Yellow primroses in the grass | x 540 to 720, y 810 to 910 | 180 wide |
| Small round pond, one white water lily | x 900 to 1470, y 760 to 980 | 570 wide |
| Short grass | everything else | |

**Close-ups.** Each is a simple background with one big thing in it. It opens out of its own spot in the garden.

| Place | Background | Big thing in it | Opens from |
|---|---|---|---|
| `pot` | `near-wall` | the mallow in its pot | the pot |
| `oak` | `near-sky` | the oak branch | the oak branch |
| `beech` | `near-sky` | the beech branch | the beech branch |
| `tulips` | `near-wall` | three tulips | the tulips |
| `primroses` | `near-grass` | one primrose plant | the primroses |
| `pond` | `near-pond` | the water lily | the pond |
| `bench` | `near-bench` | up to three loose things, side by side | the bench |
| `wall` | `near-wall` | a bird or a snail on top of the wall | the middle of the wall |
| `grass` | `near-grass` | a rabbit, a worm, a duck, a heron or a hen | the grass at the front left |

Any close-up can be **mirrored**, so left and right never give the answer away. Mirror pictures and tap areas, never words.

**The garden must tell the truth**

- Animals only appear where they really live. The fish is always in the pond. It is never on the bench.
- Nothing talks and nothing has a cartoon face. The voice says "This is a snail", never "I am a snail".
- Never say "all animals move", or "it moves, so it is an animal". Say what **this** animal can do.
- Nobody picks a flower, pulls off a leaf, or touches an animal. The leaves and flowers on the bench have fallen.
- A lifted leaf is always put back.
- Real sizes differ, so each close-up shows one thing big. Never put a giant ladybird next to a tiny rabbit in one picture.

## 4. How every stage runs

1. **Start card** (first visit only), then "✨ New kind of puzzle!" with the stage name and its line.
2. **Ollie shows it** with `Turn.show`: the curtains open, the scene plays, then he does one example with the paper hand. Early taps get the hub's own answer, "Watch me, then it's your turn."
3. **His first go is the same example.** No star, and it doesn't move the level.
4. **Practice**, one question at a time, chosen by the ladder.
5. **End card** after a sitting, as in every app. The garden stays as he left it behind the card.

Ollie talks only about himself ("I tap the leaf"). While he has the hand, he gives no instruction and asks the child nothing.

**Meet it first.** A thing marked "Meet" is shown before the first question that uses it, as a right answer or as a wrong one. It comes in slowly, its line is said once, and it stays still. The app remembers in its own save what he has met. At most **one** Meet before a question, never two questions with a Meet in a row, and never one that counts as an answer.

**Choosing the next question**

- Never the same question with the same picture twice in a row. Never the same right answer three times in a row.
- Stay in one place for two or three questions if the rules allow it. Then change.
- From step 2, at least half of the questions leave out the picture the stage was taught with (the pot in stage 1, the ladybird in stage 2, the robin in stage 3).
- The right answer moves about: over ten questions, no side has more than half of the right answers. Shuffle the order on the bench every time.

**From one question to the next.** The last picture stays until the next one is ready, then one melts into the other. **Never back to the whole garden in between.** The one exception: the first time ever that he visits a place, the view draws back a little, glides along the garden to that spot, and goes in. Ask only when everything is still.

**What can be tapped.** In steps 1 and 2 the choices stay bright and the rest fades towards the page. In step 3 nothing fades. Only the choices in a question's table count. A tap anywhere else does nothing and is never a miss.

- A tap on the edge of the right thing, or up to 24 pixels beside it, is right.
- A leaf's own little stalk is part of the leaf.
- When two choices are closer than 24 pixels, a tap between them does nothing.
- Every tap area is at least 56 pixels across on every screen. Everything he chooses between is at least a quarter as wide as the picture. The parts of a bird are smaller, so there the bird fills the picture from top to bottom, no beak is shorter than 45 pixels, and each part's tap area is at least 90 pixels across.

**Help, the same in all three stages**

| When | What happens |
|---|---|
| 12 quiet seconds | The question is said once more, and the picture pulses gently once. This counts as `prompted`. Being slow is never a mistake |
| First miss | That choice fades. The yellow strip says "Have another look." with **Try again**. The voice says what he tapped, then the tip |
| Second miss | The right answer gets the amber ring. The tip again |
| Third miss, or 12 more quiet seconds with the amber ring | The right answer gets the green ring, the voice says the "Shown" line, and play carries on |
| Only two choices | After the first miss the right one is the only one left. It gets the amber ring after five quiet seconds, and he taps it himself |
| Three questions missed in a row | The ladder plays Ollie's example again, once in a sitting, then gives an easy one |

He may tap another answer without pressing Try again. **Right:** the green strip with a tick, the "Right" line and **Next**. It moves on by itself after five seconds. Keep the strip's place free at the bottom at all times. The looks are the ones Kas chose on 23 December: keys that go down with a small knock, and pieces that click into place. See `science/living-earth/feel.js` on `main`, and make this app's own copy.

The first try decides the result: one `Stars.win` or `Stars.miss` for each question, with `stageId`, `band: 'eyfs'`, `support`, `ms` and `impulsive`.

## 5. What his hands do

At most one new movement in a stage. It is never scored on its own, and a tap always does it too.

| Stage | His hands | He finds out |
|---|---|---|
| 1 | **New: the looking glass.** He moves a paper magnifying glass over a thing, and it is big inside the glass | Close up, you see more |
| 2 | **New: lift.** He lifts a leaf by its end. It bends up, and an animal is under it. He lets go, and it lies down again | Small animals live under leaves |
| 3 | **New: put it on.** He puts the missing part on a drawing. This one is a question, so it is scored | What a bird is made of |
| 3 | Known: the looking glass | Birds' beaks are different |

**When.** Ollie does it first, in the scene. Then the child gets a turn after a right answer about the same thing: after his first right answer in a sitting, then never within five questions of the last one, and at most three times in a sitting. Never after a miss.

**If he does nothing** for 12 seconds, the line is said once more. After 12 more it happens by itself, he hears the line, and play goes on. Nobody mentions it. If he lets go halfway, it stays there and he can pick it up again.

| | Ollie, in the scene | His card | What he hears after |
|---|---|---|---|
| Glass, a leaf | "I look closely." | "Look closely at the leaf." | "I can see lines on the leaf." |
| Glass, a flower | "I look closely." | "Look closely at the flower." | "I can see the petals." |
| Lift | "I lift the leaf." | "Lift the leaf." | "A ladybird is under the leaf." or "A snail is under the leaf." |
| Glass, a beak | "I look closely." | "Look closely at the beak." | The bird's beak line in section 8 |

The leaf can only be lifted at `pot`, and only an animal he has met is under it.

---

## 6. Stage 1: A leaf and a flower

`{ id: 'leaf-flower', name: 'A leaf and a flower', skill: 'Leaves and flowers', band: 'eyfs', line: 'Find the leaves and the flowers.' }`

**He learns:** what a leaf is and what a flower is, on different plants and in different colours. A leaf is flat. A flower has petals.

**Curriculum:** Reception, The Natural World: observing plants. It leads to Year 1, the parts of flowering plants and trees.

**The scene** (about 35 seconds)

| # | What moves | What the voice says |
|---|---|---|
| 1 | The garden opens like a pop-up book, then is still | "This is a garden made of paper." |
| 2 | The view glides to the pot and goes in. The plant stands there, big | "This is a plant." |
| 3 | One leaf lifts a little. Its tag "leaf" draws on | "This is a leaf." |
| 4 | The leaf tilts, so its thin edge shows, and lies back | "A leaf is flat." |
| 5 | The tag goes. The flower lifts a little. Its tag "flower" draws on | "This is a flower." |
| 6 | The tag goes. Ollie's hand brings the looking glass over the flower | "I look closely." |
| 7 | Inside the glass, each petal lifts a tiny bit, one after the other | "A flower has petals." |
| 8 | The glass leaves. Everything is still. The hand taps the leaf | "I tap the leaf." |
| 9 | The leaf lifts and settles | "It is a leaf." |

**His first go:** the same plant, leaf and flower bright. Card: "Tap the leaf." Right: "Yes! A leaf."

**First question after it:** `s1-flower` at `pot`.

**The questions**

| Id | The card says | Right answer | Shown |
|---|---|---|---|
| `s1-leaf` | Tap the leaf. | any leaf that is bright, or any leaf in step 3 | "This is a leaf." |
| `s1-flower` | Tap the flower. | any flower | "This is a flower." |

When more than one leaf or flower can be right, the card says "Tap a leaf." or "Tap a flower."

**What he hears after a miss:** the name of what he tapped, then the tip.

| He tapped | First line |
|---|---|
| flower | "That is a flower." |
| leaf | "That is a leaf." |
| branch | "That is the branch." |
| pot | "That is the pot." |
| stone | "That is a stone." |
| twig | "That is a twig." |

| The question | The tip |
|---|---|
| leaf, and a flower is a choice | "A leaf is flat. It has no petals." |
| leaf, on the oak or the beech | "A leaf is flat and thin." |
| flower | "Look for the petals." |

**When he is right**

| | Line |
|---|---|
| green leaf · flower | "Yes! A leaf." · "Yes! A flower." |
| red · yellow · purple leaf | "Yes! This leaf is red." · "Yes! This leaf is yellow." · "Yes! This leaf is purple." |

The thing lifts, turns a little and settles, once.

**The pictures and their choices**

| Place | Can be asked | Choices | Why the wrong ones are wrong |
|---|---|---|---|
| `pot` | leaf, flower | leaf, flower, the pot | The pot is a pot. The stem isn't a choice |
| `tulips` | leaf, flower | long leaf, red flower, a grey stone on the ground | A stone is not part of the plant |
| `primroses` | leaf, flower | crinkly leaf, yellow flower, a brown stone | The same |
| `pond` | leaf, flower | round leaf on the water, white flower, a grey stone at the edge | The same |
| `oak` | leaf | leaf, the bare part of the branch | No flowers or acorns are painted |
| `beech` | leaf | purple leaf, the bare part of the branch | The same |
| `bench` | leaf, flower | one of the sets below | One leaf, one flower, and one thing that is neither |

| Set for the bench | Leaf | Flower | The third thing |
|---|---|---|---|
| A | oak, green | water lily, white | twig |
| B | maple, **red** | tulip, **red** | grey stone |
| C | birch, **yellow** | primrose, **yellow** | twig |
| D | beech, **purple** | mallow, **purple** | brown stone |

In sets B, C and D the leaf and the flower are the same colour, so colour can't help him.

**The three steps**

| Step | Note for grown-ups | Pictures | Choices |
|---|---|---|---|
| 1 | "2 things stay bright" | `pot`, `tulips`, `oak` | 2: leaf and flower, or leaf and branch |
| 2 | "New plants, 3 things stay bright" | `pot`, `tulips`, `primroses`, `pond`, `bench` set A | 3 |
| 3 | "Leaves that are not green, and nothing fades" | `beech`, `bench` sets B, C, D, and every place from step 2 | all of them |

In step 3, at least half of the questions use `beech` or sets B, C and D. No Meet lines are needed: every plant is just another place to find a leaf or a flower. When a red, yellow or purple leaf comes for the very first time, the right line is always the one that names its colour.

**For grown-ups.** Home tip: "Point to one leaf, outdoors, through a window or in a book. Then find another one that is a different colour or shape." He can: "tell a leaf from a flower".

---

## 7. Stage 2: Animals in the garden

`{ id: 'garden-animals', name: 'Animals in the garden', skill: 'Finding animals', band: 'eyfs', line: 'Find the animals in the garden.', noJump: true }`

**He learns:** ladybirds and snails are animals. So are worms, butterflies, birds, fish and rabbits. Plants and stones are not.

**Curriculum:** Reception, The Natural World: observing animals. It leads to Year 1, naming common animals.

**Why seven animals.** Young children often think that only furry things with four legs are animals. Here he starts with the small ones.

**The scene** (about 45 seconds)

| # | What moves | What the voice says |
|---|---|---|
| 1 | At `pot`. Nothing moves | "A small animal is under this leaf." |
| 2 | Ollie's hand lifts the big leaf by its end | "I lift the leaf." |
| 3 | The ladybird sits still. Its tag "ladybird" draws on | "This is a ladybird." |
| 4 | The tag goes. The ladybird crawls slowly along the stem, then stops | "It can crawl by itself." |
| 5 | It is still | "A ladybird is an animal." |
| 6 | The leaf lies down. The view goes slowly down to the pot's edge, where a snail is. Its tag "snail" draws on | "This is a snail." |
| 7 | The tag goes. The snail slides forward a little, its feelers out, then stops | "It can crawl, too. A snail is an animal." |
| 8 | The view melts to the `bench`. A brown stone and the snail are on it | "A stone is not an animal." |
| 9 | Ollie's hand taps the snail | "I tap the animal." |
| 10 | The snail's feelers move | "A snail is an animal." |

Row 1 tells him what is coming, so nothing appears by surprise.

**His first go:** the same bench. Card: "Tap the animal." Right: "Yes! A snail is an animal."

**First question after it:** `s2-animal` at `bench` with the ladybird and a green oak leaf.

**The questions**

| Id | The card says | Right answer |
|---|---|---|
| `s2-name` | Tap the ladybird. · Tap the snail. · Tap the butterfly. · Tap the worm. | that animal |
| `s2-animal` | Tap the animal. | the only animal there |

**The animals**

| Animal | From step | Meet line | Tip | Right (`s2-name`) | Right (`s2-animal`) | Shown |
|---|---|---|---|---|---|---|
| ladybird | 1 | in the scene | "It is red, with black spots." for its name · "Look for six little legs." for the animal | "Yes! A ladybird." | "Yes! A ladybird is an animal." | "This is a ladybird. It is an animal." |
| snail | 1 | in the scene | "It has a shell on its back." | "Yes! A snail." | "Yes! A snail is an animal." | "This is a snail. It is an animal." |
| butterfly | 2 | "This is a butterfly. It is an animal." | "Look for its big wings." | "Yes! A butterfly." | "Yes! A butterfly is an animal." | "This is a butterfly. It is an animal." |
| worm | 2 | "This is a worm. It is an animal." | "It is long and soft. It can wriggle." | "Yes! A worm." | "Yes! A worm is an animal." | "This is a worm. It is an animal." |
| robin | 3 | "This is a robin. It can fly." | "Which one can fly by itself?" | | "Yes! A robin is an animal." | "This is a robin. It is an animal." |
| fish | 3 | "This is a fish. It can swim." | "Which one can swim by itself?" | | "Yes! A fish is an animal." | "This is a fish. It is an animal." |
| rabbit | 3 | "This is a rabbit. It can hop." | "Which one can hop by itself?" | | "Yes! A rabbit is an animal." | "This is a rabbit. It is an animal." |

**The last three are the real test.** Their Meet lines don't say that they are animals. If he still finds them, he has the idea and hasn't just remembered a list. That is on purpose. Don't add it.

**After a miss** he first hears what he tapped, and then the tip.

| He tapped | First line |
|---|---|
| leaf · flower · stone · twig | "That is a leaf." · "That is a flower." · "That is a stone." · "That is a twig." |
| another animal (only in `s2-name`) | "That is a ladybird." · "That is a snail." · "That is a butterfly." · "That is a worm." |

**The pictures and their choices.** `s2-animal` always has exactly one animal. In `s2-name` the others may be animals he has met.

| Animal | Where | Wrong choices in `s2-animal` | The one in its own colour or shape |
|---|---|---|---|
| ladybird | `bench`, `pot`, `tulips` | leaf, flower, stone | the red tulip |
| snail | `bench`, `pot`, `wall` | leaf, stone, twig | the round brown stone |
| butterfly | `bench`, `tulips` | leaf, flower, stone | the red maple leaf |
| worm | `bench`, `grass` | leaf, stone, twig | the twig, just as long and thin |
| robin | `wall` | leaf, stone, twig, lying on the wall | the red maple leaf |
| fish | `pond` | the round leaf, the white flower, a stone at the edge | the yellow birch leaf, floating |
| rabbit | `grass` | the primrose flower, a leaf, a stone | the big grey stone |

**Is any wrong choice also right?** A leaf, a flower and a twig are part of a plant. A stone was never alive. So "Tap the animal." has one answer. Never use as a wrong choice: an empty shell, a feather, an egg, a nest, a web, a toy animal, or a picture of an animal.

**The three steps**

| Step | Note for grown-ups | What it asks | Choices |
|---|---|---|---|
| 1 | "2 things stay bright: the ladybird and the snail" | `s2-name` and `s2-animal`, ladybird and snail | 2 |
| 2 | "The butterfly and the worm too, 3 things stay bright" | both, with four animals. In half of the `s2-animal` questions, one wrong choice is the one in its own colour or shape | 3 |
| 3 | "New animals, and nothing fades" | mostly `s2-animal`, with all seven. The one in its own colour or shape is always there | 3 or 4 |

In step 3, at least half of the questions are about the robin, the fish or the rabbit. In step 1, `s2-name` always has the ladybird **and** the snail as its two choices. `s2-animal` never does.

**Keep still.** While a question waits, every animal is quite still, in all three steps. If it moved, "tap the thing that moves" would win. Nothing ever crawls away from his finger.

**When he is right,** the animal does its own thing once, slowly: crawls a little, opens its wings, swims a short way. That is his reward.

**For grown-ups.** Home tip: "Look for a small animal together, such as a snail or a worm. Watch it without touching. Say: ‘A snail is an animal.’" He can: "find the animal, even a small one".

---

## 8. Stage 3: Look closely at a bird

`{ id: 'bird-close', name: 'Look closely at a bird', skill: 'Parts of a bird', band: 'eyfs', line: 'Find the beak, the wings and the feet.', noJump: true, sidetrackable: true }`

**He learns:** beak, wing, feet, on five very different birds. What each part is for. To notice what is missing.

**Curriculum:** Reception, The Natural World: "making observations and drawing pictures of animals and plants". It leads to Year 1, the structure of common animals.

**The scene** (about 50 seconds)

| # | What moves | What the voice says |
|---|---|---|
| 1 | At `wall`. The robin is already standing there, side on. Nothing moves | "This is a robin. A robin is a bird." |
| 2 | Ollie's hand brings the looking glass over its head | "I look closely." |
| 3 | The glass leaves. The tag "beak" draws on | "This is its beak." |
| 4 | The tag goes. The robin bends and picks up a seed | "The beak picks up food." |
| 5 | It opens one wing, slowly, once, and holds it. The tag "wing" draws on | "This is its wing. Wings help it fly." |
| 6 | The wing folds. The tag "feet" draws on | "These are its feet. It stands on its feet." |
| 7 | A sheet of paper slides in beside the robin. On it is a pencil drawing of the robin without a beak | "I draw the robin. Something is missing." |
| 8 | Two paper pieces lie under it: a beak and feet. Ollie's hand takes the beak | "It needs a beak." |
| 9 | He puts it on. It clicks into place | "I put the beak on." |

The robin never flies at him and never calls out.

**His first go:** the same drawing and pieces. Card: "Something is missing. Put it on." Right: "Yes! It needed a beak."

**First question after it:** `s3-feet` on the robin, with the feet and the beak bright.

**Practice A: find it**

| Id | The card says | Right answer | Tip | Right | Shown |
|---|---|---|---|---|---|
| `s3-beak` | Tap the beak. | beak | "Look at the front of its head." | "Yes! The beak." | "This is the beak." |
| `s3-wing` | Tap the wing. | the folded wing, or either wing if it is open | "Look at its side." | "Yes! The wing." | "This is the wing." |
| `s3-feet` | Tap the feet. | either foot or leg | "Look near the ground." | "Yes! The feet." | "These are the feet." |

**Practice B: what is it for?** Step 3 only.

| Id | The card says | Right answer | Tip | Right | Shown |
|---|---|---|---|---|---|
| `s3-eat` | Which part picks up food? | beak | "Look at its head." | "Yes! The beak picks up food." | "The beak picks up food." |
| `s3-fly` | Which part helps it fly? | wing | "It can open wide." | "Yes! The wings help it fly." | "The wings help it fly." |
| `s3-stand` | Which part does it stand on? | feet | "Look near the ground." | "Yes! It stands on its feet." | "It stands on its feet." |

`s3-fly` is asked about the robin, the pigeon, the duck and the heron. Leave out the hen, because hens hardly fly. A tail helps a bird fly, too, so a tap on the tail does nothing. It is never a miss.

**Practice C: finish the drawing**

| Id | The card says | Right piece | Tip | Right | Shown |
|---|---|---|---|---|---|
| `s3-draw-beak` | Something is missing. Put it on. | beak | "Look at its head." | "Yes! It needed a beak." | "It needs a beak." |
| `s3-draw-wing` | the same | wing | "Look at its side." | "Yes! It needed a wing." | "It needs a wing." |
| `s3-draw-feet` | the same | feet | "Look under its body." | "Yes! It needed feet." | "It needs feet." |

- Exactly one part is missing. **No dotted line shows where**, because then he could just fit a shape in a hole. The dashes appear only with the amber ring, after the second miss.
- The pieces belong to the same bird, and lie in a tray under the card. He taps a piece, or drags it anywhere on to the drawing. It glides to its place and clicks.
- **A wrong piece** glides to the drawing, waits a moment over the part that is already there, and goes back. "It has a beak already." · "It has a wing already." · "It has feet already." Then the tip.
- The whole bird stands beside its drawing in step 1, so he can look and compare. In steps 2 and 3 it doesn't.

**After a miss in A and B** he first hears "That is the beak." · "That is the wing." · "Those are the feet." Then the tip.

**The birds**

| Bird | From step | Where | Meet line | What the looking glass shows |
|---|---|---|---|---|
| robin | 1 | `wall` | in the scene | "This beak is thin." |
| pigeon | 1 | `wall` | "This is a pigeon. It is a bird." | "This beak is short." |
| duck | 2 | `grass` | "This is a duck. It is a bird." | "This beak is wide and flat." |
| hen | 2 | `grass` | "This is a hen. It is a bird." | "This beak is short, too." |
| heron | 3 | `grass`, by the water's edge | "This is a heron. It is a bird." | "This beak is very long." |

Every bird is side on and as big as the picture allows, with its beak, one folded wing and both feet easy to see. Mirror half of them. **No two birds have a beak of the same colour and shape**, and in two of them the beak and feet are the same colour, so "tap the orange part" can't work.

**The three steps**

| Step | Note for grown-ups | What it asks | Choices |
|---|---|---|---|
| 1 | "Two birds, 2 parts stay bright" | A with the robin and pigeon. C with the robin, 2 pieces, its picture beside it | 2 |
| 2 | "New birds, 3 parts stay bright" | A with four birds. C with the robin and duck, 3 pieces | 3 |
| 3 | "What each part is for, and nothing fades" | A and B with all five birds. C with the robin, duck and heron | 3 |

About a third of the questions are C. **Never two C questions in a row.** In step 3 about a third are B. The same bird can stay for two or three questions. Never ask B and then A about the same part straight after each other.

**When he is right in A or B,** the bird answers once: for the beak it tips forward a little, for the wing it opens it, for the feet it only gets the green ring. **In C,** the finished drawing stays a moment. When he has finished three, they lie side by side for two seconds: "I have three drawings." Then play goes on.

**For grown-ups.** Home tip: "Draw a bird together from a picture. Leave one part out and ask what is missing." He can: "point to a bird's beak, wings and feet".

---

## 9. Made for him

- **No reading and no talking.** Every question is spoken. Tapping the speaker on the card says it again, as often as he likes, and never counts as help. Tags with words appear only while something is taught.
- **With the sound off** he needs a grown-up, a partner or his own signs or symbols to pass the question on. A picture on the card would give the answer away. Say this in the grown-ups panel: "These questions are spoken. With the sound off, read them out or sign them."
- **Switch or keyboard:** Tab goes from choice to choice in a fixed order, not with the right one first. Enter picks. The screen reader names are "choice 1", "choice 2" and so on, because the real names would give the answer away.
- **Small animals can be frightening.** They never appear suddenly, never come towards him, and never cover the card. They move slower than 40 pixels a second. The ladybird, the worm and the snail are painted gently, with no close-up of a mouth or eyes.
- **Sound:** paper sounds only, for what he does himself, quiet, and off when the hub's sounds are off. No birdsong, no buzzing, no splash.
- **One thing moves at a time.** Nothing in the background sways while a question waits.
- **Calm mode** (`Paper.calm()`): no crawling, gliding or zooming. The lifted leaf, the open wing and the thing inside the glass are shown as still pictures, and one fades to the next. He can answer every question that way.
- **Colour is never the only sign.** Every question also works in grey.
- **Stopping is fine.** Leaving in the middle of a question records nothing, and the same question is there when he comes back.

## 10. The truth check

Go through this list for each finished picture and question.

1. Hide the words. Does the picture show why the answer is right?
2. Could he win by picking green, red, the biggest, or the one that moves?
3. Say the question to yourself for every wrong choice. Could a clever child defend it?
4. Has he been shown it, or met it?
5. Does the voice match what is on the screen at that moment?

Two easy mistakes: **every painted leaf is one whole leaf on its own stalk.** Never paint rose, ash, strawberry, clover or horse chestnut, because one of their leaves looks like several. And **a painted bud is neither leaf nor flower**, so paint no buds.

## 11. Voice

Every spoken line is in this file, so don't edit `VOICE-TO-RECORD.md`. Claude records the lines when Kas is happy with them, and the browser's voice says them until then. Two lines one after the other ("That is a flower." "Look for the petals.") are two recordings, with a short pause between them. Never join up single words.

## 12. The pictures

**Order.** 1: the garden. **Stop, and show Kas.** 2: everything else, when he says yes.

Follow `PAPER-LOOK.md` section 2: real layered paper, a pale cut edge, soft warm shadows down and to the right, light from the top left. For all of them: no text, letters or numbers, no people, no cartoon faces, no gloss, no neon. Don't attach or copy a Living Earth picture. After Kas has approved the garden, attach it as the style reference every time. Show him PNG files. For the app, save `.webp` in `science/living-things/art/`: backgrounds under 400 KB, pieces under 80 KB, with clean transparent edges and no green or black rim.

**A. The garden** (3:2, at least 1536 × 1024)

> A small old walled garden made of layered handmade paper, like a page in a beautiful pop-up book, seen from a child's eye height. A low, plain, pale stone wall with a flat top runs across the back, with a strip of pale sky above it. From the left edge an oak branch reaches in, with a few large, clear, green lobed leaves. From the right edge a copper beech branch reaches in, with a few large dark purple oval leaves. In front of the wall, from left to right: a clay pot with one tall mallow plant, with broad green leaves and three open purple-pink flowers of five petals; an empty plain wooden bench; a small group of red tulips with long green leaves. In the short green grass at the front: one clump of pale yellow primroses, and a small round pond with one white water lily and two round green leaves lying on the water. Lots of calm empty space between the things. Heavy linen-textured card, matte colours, crisp off-white cut edges, soft warm shadows falling down and to the right. No animals, no birds, no people, no buds, no fruit, nothing on the wall or the bench, no other plants, no hills, no sea, no house, no text.

Use the positions in section 3. Check it at 400 pixels wide: can you still point to each leaf and flower in one second?

**B. Five backgrounds** (3:2, the same garden close up, very plain, with nothing in the middle)

| Name | What it shows |
|---|---|
| `near-wall` | The top of the stone wall across the picture at two thirds of the way down, wide enough to stand on. Pale sky above |
| `near-sky` | Only pale sky with the soft shape of the wall far below |
| `near-grass` | Short grass, with the wall soft behind it. A little water at the far right edge |
| `near-pond` | The pond cut open like a slice, so we see the clear water from the side. The water's surface is a third of the way down. A flat grassy bank on the right |
| `near-bench` | The seat of the bench from the front, big, across the whole picture. Room for three things side by side |

When a leaf or a flower lifts in a scene, the app lifts a copy that it cuts along the traced outline, with the painting still underneath. Only the mallow's big leaf needs its own pictures.

**C. Plants,** each alone and large (longest side 1400), on a plain green background like the specimen prompt in `PAPER-LOOK.md`. For the purple and green plants, use a flat magenta background instead, so that no edge is lost.

1. `mallow`: the pot, the stem, four broad leaves, three open flowers. **Without** the big leaf at the front left
2. `mallow-leaf`: that big leaf alone, lying down · 3. `mallow-leaf-up`: the same leaf, bent up from its stalk. Both at the same size as in the plant
4. `oak-branch`: five leaves, with a clear bare part of the branch
5. `beech-branch`: five purple leaves, with a clear bare part of the branch
6. `tulips`: three red flowers and four long leaves
7. `primrose`: four crinkly leaves and three yellow flowers
8. `water-lily`: one white flower and two round leaves, from the side, made to lie on the surface of `near-pond`

**D. Loose things,** 3 across and 3 down: red maple leaf · yellow birch leaf · purple beech leaf · green oak leaf · red tulip flower · yellow primrose flower · purple mallow flower · white water lily flower · a bare brown twig. And three stones: round and brown with a faint swirl, small and grey, large and grey.

Red matches red, yellow matches yellow and purple matches purple as closely as you can.

**E. Animals,** in pairs. The two pictures of a pair are the same size with the feet in the same place, because the app swaps one for the other. Real animals, painted accurately and gently.

| Animal | First picture | Second picture |
|---|---|---|
| ladybird, red with seven black spots, from above and a little to the side | six legs, standing | the legs one step on |
| snail with a brown swirly shell, from the side | feelers out | body a little longer, feelers turned |
| small tortoiseshell butterfly | wings open | wings half closed |
| earthworm, pink-brown | nearly straight | gently curved |
| goldfish, from the side | tail straight | tail turned |
| brown rabbit, sitting, from the side | ears up | ears back |

**F. Birds,** from the side, facing right, standing: robin, pigeon, female mallard duck, brown hen, grey heron. Each has its beak, one folded wing and **both feet** clearly to be seen. A second picture of each with its near wing open, and a third of the robin bending down to a seed. Also three small seeds.

**G. Drawings.** Soft pencil lines with a little watercolour, on nothing. Robin, duck and heron, each as **four files of the same size that fit exactly on top of each other**: the bird with no beak, no wing and no legs or feet, with its head, side and tummy finished off neatly, so that no hole or outline gives the place away · the beak · the wing · the legs and feet. And one plain sheet of cream drawing paper.

**H. Tools:** a round paper magnifying glass with a brick-red handle and an empty, see-through middle.

**Check every piece on its real background,** not on white: no box round it, no coloured rim, nothing sticking out behind, and every beak is at least 45 pixels long on a 1366×650 screen. Check that all four drawing files fit.

## 13. Moving on

| | |
|---|---|
| Moving on, warm-ups, reviews | The hub's ladder decides. Don't change its rules |
| Stages 1 and 2 | Stairs: he stays until he is ready, because everything later needs "leaf" and "animal" |
| Stage 3 | A side skill. If it is hard, he moves on and it comes back |
| Trying a harder stage | Stages 2 and 3 are `noJump`, because he must see their scenes first |
| Reviews | Always a picture he didn't have last time |
| What the Parent Report should be able to say | Which leaves, animals and birds he finds, and which kind of question is hard: finding, what it is for, or what is missing. Send the picture's name in `prompt` |

**Codes, for Claude to add at registration:** `EYFS-S-Nature`, "The Natural World: explore the natural world around them, making observations and drawing pictures of animals and plants". Stages 1 and 2: `aet-learn` and `aet-comm`. Stage 3: `aet-learn`.

**What it proves, and what it doesn't.** A child who passes can find these things in pictures he hasn't seen in that order. Reception's goal is wider: real plants, real animals, his own drawings. The home tips are for that.

## 14. Testing

**By the builder, before handing back**

- `node tools/check-game.mjs science/living-things.html` has no errors except that the app isn't registered yet. `node tools/check-all.mjs` shows nothing else new.
- Played in a browser at 1366×650, 1024×768, 768×1024, 390×844 and 844×390, clicking only what can be seen, with no console errors. The page is never wider than the window.
- Every question seen once with each of its pictures. Every wrong choice tapped once, and its own line heard.
- Every thing tapped in the middle and near its edge, normal and mirrored.
- Once with taps only, once by dragging, once with the keyboard, once in calm mode, and once doing nothing at all.
- Twelve questions in a row, watching only the joins: no flash of the garden, nothing blank.
- Pretend children (`RULES.md` §4). One who taps at random stays in stage 1. One who always picks the green thing, one who always picks the red thing, one who always picks the left, and one who knows only the ladybird, snail, butterfly and worm and guesses the rest: **none of them passes the stage where that trick would help.**
- Each stage looked at with your own eyes at 1366×650, using section 10.
- Hand back: the branch name, a short list of anything different from this script and why, and what wasn't tested. No screenshots, unless Kas asks.

**With a child, before stage 4 is written.** Ten quiet minutes, on his own Chromebook and once on a tablet. The grown-up watches and doesn't help.

| Watch for | If it happens |
|---|---|
| He starts without being told what to do | If not, the first card or the hand-over isn't clear enough |
| He taps while Ollie has the hand | Fine once or twice. More means that the scene is too long |
| He finds the red leaf beside the red flower | If not, he is going by colour. More of step 2 before step 3 |
| He finds the fish and the worm | If only the rabbit, "animal" still means furry. Show more small ones |
| He sees that the duck has no feet in the drawing | If he tries the pieces one by one, put the whole bird beside it in step 2, too |
| He turns away from the ladybird or the worm | Stop. Tell Claude. We start with the snail and the rabbit instead |
| He points to a real leaf or bird that day | The best sign of all |

**Ready for stage 4 when** he has played on two different days, starts by himself, gets about 8 in 10 right first time on pictures that weren't in the scene, and wants to go on. One hard day proves nothing.
