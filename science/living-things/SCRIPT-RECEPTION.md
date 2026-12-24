# Living Things: the new start and Reception (lessons 1 to 6)

Written by Claude, 24 Dec 2026, for ChatGPT to paint, build and test. This replaces `RECEPTION.md` and every earlier script for lessons 1 to 6. The hub's rules (`RULES.md`, `PAPER-LOOK.md`) still apply, and so do the 28 mistakes and five checks in `science/living-earth/LEARNED.md`.

**The idea in one line:** he plants a seed, it becomes *his* plant, and everything he learns happens on it or beside it.

## 1. The job

1. Build the opening and six lessons exactly as written here.
2. Build **one lesson player** that plays any lesson from a list, the way `science/human-body/theatre.js` plays `scenes.js`. Every later lesson will use it, so nothing about beans or robins belongs in the player.
3. Keep: `kit/route.js`, the three chapters, the ladder, the stage ids, the Grown-ups page, saving, stars, the yellow and green strips.
4. Set `parked: 'y1'` in `game.js` while the old Year 1 lessons wait to be rewritten. Leave their files and pictures alone.

Change only `science/living-things.html` and files inside `science/living-things/`.

Suggested files: `player.js` (plays beats and questions), `garden.js` (the garden, its layers, views and pieces), `lessons/first-look.js` (all words, scenes and questions below, as data), `lesson.css`. When the new lessons work, remove `garden-journeys.js`, `garden-practice.js`, `garden-world.js`, `garden-world.css`, `fieldwork.js`, `paper-art.js` and `check-reception.mjs` if nothing loads them any more, and write a new `check-reception.mjs` for the rules in section 13.

## 2. How we teach here

These come before everything else in this script. If two things clash, these win.

1. **One place.** The garden is home. A close-up grows out of the garden and goes back into it.
2. **At most three new things in a scene,** each with a paper name tag at the moment it is named.
3. **At most nine short lines** before his turn. One idea in a line. The thing named moves; nothing else does.
4. **His hand makes something really happen.** What he moves must be the true cause.
5. **The first question is about the last thing he saw.**
6. **New plants and animals arrive later, one at a time,** in steps 2 and 3. They never crowd the scene.
7. **The place stays, the job changes.** Questions change what he *does*, not the scenery.
8. **We say how, not what for.** "It holds on with its feet." Never "It has feet to help it." Plants and animals don't talk, want or feel.
9. **No reading needed, no speaking needed.** Every word on the screen can be heard. Every question can be answered by a tap.

## 3. The garden

One painting, `garden.webp`, 1536 × 1024 units (paint it larger if you can). The layout is `art-brief/garden-2/garden-layout.png`. All positions below are in these units.

**It is always summer.** So no apple blossom, tulips or bare trees in the garden. Time can run on only where this script says so.

| Thing | Where | Notes |
|---|---|---|
| Soil, cut open like a slice of cake | from y 700 down, x 0 to 1070 | roots, seeds and worms can be seen in it |
| Bean cane | x 640, y 96 to 796 | always there, also before the plant |
| Seed place A (his plant) | 640, 770 | beside the cane |
| Seed place B (second seed) | 540, 770 | lessons 4 and 5 |
| Clay pot | 332 to 468, rim y 592 | the daisy grows here |
| Apple tree | trunk x 215, crown centre 215, 290 | green leaves, small green apples |
| Log | 842 to 1000, top y 642 | the robin lands here |
| Big low leaf | base 800, 700 | a loose piece: the snail is under it |
| Wall and flower bed | 980 to 1400, y 396 to 536 | the rose grows here |
| Pond, cut open | from x 1075, water line y 722 | |
| Reeds | x 1425 to 1520 | a loose piece |

**Views.** The picture area shows one of these windows (x, y, width, height). See `garden-windows.png`.

| View | Window | Used for |
|---|---|---|
| `garden` | 4, 4, 1528, 1016 | the start and end of a scene, the front page |
| `top` | 330, 60, 660, 440 | leaves, flowers and pods of the bean |
| `ground` | 340, 560, 690, 460 | seeds, soil, low leaf, log |
| `log` | 760, 520, 320, 213 | the robin |
| `grass` | 60, 400, 660, 440 | the daisy, the rabbit |
| `tree` | 10, 120, 480, 320 | apple tree |
| `bed` | 960, 380, 450, 300 | the rose |
| `pond` | 900, 520, 636, 424 | the pond |

- The view glides from window to window in 1.4 seconds, always across the garden, never by a cut.
- When a view enlarges the painting so far that it looks soft, use a separately painted larger piece there. Nothing may look blurred at 1366 × 650 or 1024 × 768 on a screen with double sharpness.
- On a phone the picture is on top and the same windows are used.
- **One other place:** the seashore (lesson 6), its own painting `shore.webp`. We go there by turning a big paper page, and turn it back again.

**His plant** is made of separate states in the same place: `seed`, `root`, `shoot`, `seedling` (one pair of simple heart-shaped leaves), `climbing` (leaves in threes), `flowering`, `with pods`. Each grows into the next: the new part unfolds from where it is joined on. Never fade a whole new plant in.

**The garden fills up.** After a lesson is finished, something stays in the garden and on the front page:

| Finished | What stays |
|---|---|
| The opening | his bean plant, climbing, with leaves |
| 1 | flowers on it, and the bee |
| 2 | the ladybird, the snail and a butterfly |
| 3 | the robin |
| 4 | a sunflower at the left of the cane, x 540 |
| 5 | green pods among the flowers |
| 6 | the frog by the pond |

They rest quietly. At most one moves at a time, a little, every 8 to 12 seconds. In a lesson, anything that is not in the lesson and not part of the painting is taken away, so there are never more than 6 loose things in view.

**The front page** is this garden, his own plant in the middle, with one Carry on key.

## 4. True facts (keep to these)

- A runner bean's seed stays **under** the soil. The shoot comes up; the seed never lifts out. The root comes first and grows down.
- The first two leaves are simple and heart-shaped. All later ones are in threes.
- The stem winds up the cane. From the front it goes up from lower left to upper right.
- Flowers are red, in upright bunches. Pods are long and green. Ripe seeds are pink-purple with black marks. A pod holds about 6 to 10.
- Bees visit the flowers. A pod grows from a flower.
- Days must pass before a plant grows. Show the Sun crossing the sky each time.
- Robin: brown back, orange-red breast and face, thin beak, thin legs. It eats insects, worms and fruit, and mostly feeds on the ground.
- Mallard: wide webbed feet. Heron: tall, grey, long pointed beak, no webbed feet.
- A young rose leaf can be dark red. (Lesson 1, step 3 uses this.)
- Ladybird: red with black spots, six legs. Worm: no face, no eyes. Frog: smooth, by fresh water. Shore crab: greenish, ten legs counting the claws.
- Apple pips are brown and lie in the core.

## 5. How every lesson runs

1. **Start card:** the lesson's name, a picture, one Start key.
2. **The scene** (20 to 45 seconds). Ollie talks. When there is something to do, he does it with the paper hand and says what he does: "I lift the leaf."
3. **His first go:** the pad "Your turn", the hand goes to him, and he does **the same thing**. No star, not scored.
4. **Practice:** one question at a time, chosen by the ladder.
5. **End card,** then the garden with the new thing in it.

**Screen:** picture on the left (about 60%), question card at the top right, answers under it, the strip along the bottom in its own empty space.

**Scene marks used below.** *Tag* = the paper name tag comes on a thread, stays for that line and the next, then goes. *Lines* are spoken and shown. The next beat starts only when the line has ended, with a rest of 0.6 seconds.

**Arrivals.** Before the first question about a new thing in step 2 or 3, that thing arrives: one or two lines, its tag, no question. Only one arrival before a question. Remember what he has met; never ask about anything he hasn't met.

**Kinds of question**

| Kind | What he does |
|---|---|
| `find` | taps the thing in the picture |
| `tag` | hears a word on a tag and hangs it on the thing (drag, or tap the tag and then the thing) |
| `make` | makes it happen (drag, or tap one and then the other) |
| `cards` | taps one of two or three picture cards |
| `next` | sees what is there now, taps the card that comes next, and then it really happens |
| `new` | the picture is covered by a paper sheet for 2 seconds; one thing is new; he taps it |
| `gone` | the same sheet; one thing has left; he taps its picture card |

- Never the same question twice running. Never the same **kind** three times running. The right answer changes place each time; it is never in the same place three times running.
- Stay in the same view when the next question allows it. The last picture stays until the next is ready.
- In step 1, two things to choose from stay bright, the rest fades towards the page. In step 2, three. In step 3 nothing fades.
- `new` and `gone` are only in step 3, and only from lesson 2. If he asks for help, the sheet closes and opens again.
- Tapping something that isn't a choice does nothing. Every tap area is at least 56 pixels across.

**After a right answer** he sees it happen: the leaf moves, the bird eats. Then the green strip with the line from the table, and Next.

**Help, the same everywhere**

| When | What happens |
|---|---|
| The first 5 seconds | Quiet. Nothing moves, nobody talks |
| 12 seconds with no touch | The question is said once more, and the choices pulse gently, all of them alike. Counts as `prompted` |
| First miss | Yellow strip with the tip from the table and Try again |
| Second miss | The right one gets the amber ring |
| Fourth miss, or nothing left to choose | It is shown: Ollie's hand does it, the voice says the "Right" line without "Yes!", and play carries on |

One `Stars.win` or `Stars.miss` per question, for the first try. Pass `stageId`, `band: 'eyfs'`, `support`, `ms`, `impulsive`.

**Calm mode:** no gliding and no growing. One still picture melts into the next, all lines and tags stay, and he can still do everything.

## 6. The opening: plant your seed

Once, before lesson 1. Under a minute. Not scored. A grown-up can play it again from the Grown-ups page.

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` | A quiet garden. Bare soil by the cane. No animals | "This is a garden." |
| 2 | `ground` | Ollie's hand brings a big bean seed. *Tag* "seed" | "This is a seed." |
| 3 | `ground` | The hand holds the seed over a small hole at A, then offers it. Pad: "Your turn" | "Put the seed in the soil." |
| | | **He puts it in.** Soil closes over it. It can still be seen in the slice | "The seed is in the soil." |
| 4 | `ground` | The watering can comes in | "Give it water." |
| | | **He waters it.** Drops fall, the soil darkens round the seed | |
| 5 | `garden` | The Sun crosses the sky two times. The light dims softly in between | "The days go by." |
| 6 | `ground` to `top` | Root down, shoot up, two leaves, then it winds up the cane. The view goes up with it. 8 seconds | "It is growing!" |
| 7 | `garden` | The plant stands on its cane, in the middle | "This is your plant." |

If he doesn't touch for 12 seconds in 3 or 4, the line is said again. After 12 more, Ollie's hand does it slowly and the story goes on. He cannot get it wrong. Then the key: "Carry on".

## 7. Lesson 1 · `leaf-flower` · A leaf and a flower

**He learns:** leaf, flower. A bee drinks from a flower. **New:** leaf, flower, bee.

**Scene**

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` | His plant | "Here is your plant." |
| 2 | `top` | One big leaf lifts a little. *Tag* "leaf" | "This is a leaf." |
| 3 | `top` | The leaf turns in the light | "It is flat and green." |
| 4 | `top` | A bud opens slowly. *Tag* "flower" | "This is a flower." |
| 5 | `top` | A bee flies in and stays in the air at the right | "Here comes a bee." |
| 6 | `top` | Ollie's hand takes the bee to the flower | "I take the bee to the flower." |
| 7 | `top` | The bee sits on the flower and dips its head in | "The bee drinks from the flower." |

**His go:** the bee is back in the air. "Take the bee to the flower." After: "Yes! It drinks from the flower."

**First question:** `l1-flower`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `l1-flower` | 1 | find, `top` | Tap the flower. | bean flower | bean leaf | "The bee drinks from it." | "Yes! The flower." |
| `l1-leaf` | 1 | find, `top` | Tap the leaf. | bean leaf | bean flower | "It is flat." | "Yes! The leaf." |
| `l1-bee` | 1 | make, `top` | Where does the bee drink? | bee to the flower | leaf | "Look for the petals. It drinks there." | "Yes! It drinks from the flower." |
| `l1-tag-leaf` | 1 | tag, `top` | Hang up the word: leaf. | bean leaf | flower | "A leaf is flat." | "Yes! Leaf." |
| `l1-daisy-flower` | 2 | find, `grass` | Tap the flower. | daisy flower | daisy leaf, pot | "A bee can drink there." | "Yes! A daisy is a flower, too." |
| `l1-daisy-leaf` | 2 | find, `grass` | Tap a leaf. | any daisy leaf | daisy flower, pot | "Look low down, near the soil." | "Yes! A daisy leaf." |
| `l1-bee-daisy` | 2 | make, `grass` | Where does the bee drink? | bee to the daisy flower | leaf, pot | "It drinks from a flower." | "Yes! From the daisy flower." |
| `l1-tag-flower` | 2 | tag, `top` | Hang up the word: flower. | bean flower | leaf, cane | "A bee drinks from it." | "Yes! Flower." |
| `l1-tree-leaf` | 3 | find, `tree` | Tap a leaf on the tree. | any tree leaf | trunk, green apple | "It is flat and thin." | "Yes! A tree has leaves, too." |
| `l1-rose-flower` | 3 | find, `bed` | Tap the flower. | rose flower | red young leaf, green leaf | "It has lots of petals." | "Yes! The rose flower." |
| `l1-rose-leaf` | 3 | find, `bed` | Tap the red leaf. | red young leaf | rose flower, green leaf | "It is flat, like the green ones." | "Yes! A leaf can be red." |
| `l1-bee-rose` | 3 | make, `bed` | Where does the bee drink? | bee to the rose flower | red leaf, green leaf | "Not from a leaf." | "Yes! From the rose flower." |

**Arrivals.** Step 2, daisy in the pot: "This is a daisy. It has leaves and a flower." Step 3, apple tree: "This is an apple tree." Step 3, rose: "This is a rose. Its new leaves are red." Paint the rose open enough to show its yellow middle.

The word *petals* is used in tips only, never asked.

## 8. Lesson 2 · `garden-animals` · Animals in the garden

**He learns:** some animals live here, and where to look for them. **New:** ladybird, robin, snail.

**Scene**

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` | His plant with flowers | "Animals live in the garden, too." |
| 2 | `top` | A ladybird walks up a leaf. *Tag* | "This is a ladybird." |
| 3 | `top` | It opens its wings and flies to the next leaf | "It can fly." |
| 4 | `top` | A robin lands on the top of the cane. *Tag* | "This is a robin." |
| 5 | `ground` | The view goes down. The big low leaf moves a little | "Something is under this leaf." |
| 6 | `ground` | Wait 2 seconds. Ollie's hand lifts the leaf | "I lift the leaf." |
| 7 | `ground` | A snail. *Tag* | "This is a snail." |
| 8 | `ground` | It puts its head out slowly | "It has a shell." |

**His go:** the leaf is down again. "Lift the leaf." After: "Yes! You found the snail."

**First question:** `l2-snail`.

For step 1 the animals sit two at a time in one view: ladybird and robin in `top`; snail and ladybird in `ground` (the ladybird on the low leaf).

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `l2-snail` | 1 | find, `ground` | Tap the snail. | snail | ladybird | "It has a shell." | "Yes! The snail." |
| `l2-ladybird` | 1 | find, `top` or `ground` | Tap the ladybird. | ladybird | robin or snail | "It is very small, with spots." | "Yes! The ladybird." |
| `l2-robin` | 1 | find, `top` | Tap the robin. | robin | ladybird | "It is a bird." | "Yes! The robin." |
| `l2-shell` | 1 | find, `ground` | Which one has a shell? | snail | ladybird | "The shell is round and hard. It sits on its back." | "Yes! The snail has a shell." |
| `l2-tag-snail` | 1 | tag, `ground` | Hang up the word: snail. | snail | ladybird | "It has a shell." | "Yes! Snail." |
| `l2-trail` | 2 | make, `ground` | Find the snail. Lift a leaf. | the leaf at the end of the shiny trail | two other low leaves | "Look for the shiny trail." | "Yes! The trail goes to the snail." |
| `l2-worm` | 2 | find, `ground` | Which one lives in the soil? | worm | snail, robin | "Look down, under the grass." | "Yes! The worm lives in the soil." |
| `l2-rabbit` | 2 | make, `grass` | Who eats grass? | grass to the rabbit | ladybird, robin | "It has long ears." | "Yes! The rabbit eats grass." |
| `l2-tag-worm` | 2 | tag, `ground` | Hang up the word: worm. | worm | snail, ladybird | "It is long and thin." | "Yes! Worm." |
| `l2-butterfly` | 3 | find, `garden` | Tap the butterfly. | butterfly | robin, snail, frog | "It has big, thin wings." | "Yes! The butterfly." |
| `l2-fly` | 3 | cards | Which one can fly? | butterfly | snail, worm | "Look for wings." | "Yes! It flies with its wings." |
| `l2-frog` | 3 | find, `pond` | Tap the frog. | frog | snail, butterfly | "It sits by the water." | "Yes! The frog." |
| `l2-new` | 3 | new, `ground` | Who is new? | the animal that came | the two that were there | "Look at each one. Who came?" | "Yes! The … came." |
| `l2-gone` | 3 | gone, `ground` | Who went away? | the animal that left | the two that stayed | "Look who is still here." | "Yes! The … went away." |

**Arrivals.** Snail trail: "A snail leaves a shiny trail." Worm (moving slowly in the slice): "This is a worm. It lives in the soil." Rabbit: "This is a rabbit. It eats grass." Butterfly: "This is a butterfly. It can fly." Frog: "This is a frog. It lives by the pond."

In `l2-trail` the lift of a wrong leaf shows only soil. For `l2-new` and `l2-gone`, write one whole line for each animal (snail, ladybird, robin, worm); never stitch words together.

## 9. Lesson 3 · `bird-close` · Look closely at a bird

**He learns:** beak, wing, feet, and what a bird does with them. **New:** wing, feet, beak.

The robin lands on the log, then a large painted robin grows out of the small one in the same pose. The log stays under it.

**Scene**

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `garden` | The robin flies from the cane to the log | "Here comes the robin." |
| 2 | `log`, close | It is big now. It opens one wing. *Tag* "wing" | "This is its wing." |
| 3 | `log` | It flies one small round and lands again | "It flies with its wings." |
| 4 | `log`, close | The feet grip the log. *Tag* "feet" | "These are its feet." |
| 5 | `log`, close | The log's bark shows between the toes | "It holds on with its feet." |
| 6 | `log`, close | It turns its head to the side. *Tag* "beak" | "This is its beak." |
| 7 | `log`, close | Ollie's hand puts a red berry on the log | "I put a berry here." |
| 8 | `log`, close | It bends down and picks it up | "It eats with its beak." |

**His go:** "Give the robin a berry." He puts it on the log in front of the bird, and the robin picks it up. After: "Yes! It eats with its beak."

**First question:** `l3-beak`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `l3-beak` | 1 | find, robin | Tap the beak. | beak | feet | "It eats with it." | "Yes! The beak." |
| `l3-wing` | 1 | find, robin | Tap the wing. | wing | feet | "It flies with it." | "Yes! The wing." |
| `l3-feet` | 1 | find, robin | Tap the feet. | feet | beak | "It holds on with them." | "Yes! The feet." |
| `l3-eat` | 1 | find, robin | What does it eat with? | beak (then it eats a berry) | wing | "Look at its head." | "Yes! It eats with its beak." |
| `l3-berry` | 1 | make, robin | Give the robin its berry. Where does it go? | berry to the beak | feet | "It eats with its beak." | "Yes! It eats the berry." |
| `l3-hold` | 2 | find, robin | What does it hold on with? | feet | wing, beak | "Look where it touches the log." | "Yes! It holds on with its feet." |
| `l3-fly` | 2 | find, robin | What does it fly with? | wing (then it flies) | feet, beak | "They open wide." | "Yes! It flies with its wings." |
| `l3-duck-feet` | 2 | find, duck | What does the duck push the water with? | feet | wing, beak | "Look under the water." | "Yes! It pushes with its feet." |
| `l3-tag-beak` | 2 | tag, duck | Hang up the word: beak. | beak | wing, feet | "It eats with it." | "Yes! A duck has a beak, too." |
| `l3-heron-beak` | 3 | find, heron | What does the heron catch fish with? | beak (then it dips) | wing, feet | "It is long and sharp." | "Yes! It catches fish with its beak." |
| `l3-which-feet` | 3 | cards | Which feet push the water best? | duck feet | robin feet, heron feet | "Look for the wide ones." | "Yes! Wide feet push the water." |
| `l3-which-beak` | 3 | cards | Which beak reaches deep into the water? | heron beak | robin beak, duck beak | "Look for the long one." | "Yes! The heron has a long beak." |
| `l3-who` | 3 | cards, `pond` | Who is behind the reeds? | the bird whose beak or feet show | the two other birds | "Look at the part you can see." | "Yes! It is the …" |

**Arrivals.** Duck, seen half under water in `pond`: "This is a duck. It pushes the water with its feet." Heron, at the pond's edge: "This is a heron. It catches fish with its beak."

No cut-off parts: the picture cards for feet and beaks are close views, with the rest of the bird running out of the card. Write one whole line for each bird in `l3-who`.

## 10. Lesson 4 · `new-leaf` · A new leaf

**He learns:** a seed grows bit by bit, and it needs water. **New:** shoot. (He met *seed* in the opening and *leaf* in lesson 1.)

**Scene** (seed place B; his own plant stands behind, a little faded)

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `ground` | A new seed drops into the soil. *Tag* "seed" | "Here is a new seed." |
| 2 | `ground` | Ollie's hand tips the can. The soil darkens | "I give it water." |
| 3 | `ground` | The Sun crosses above, the light dims and comes back, twice | "The days go by." |
| 4 | `ground` | A root goes down (no tag, no line). Then the shoot comes up. *Tag* "shoot" | "This is a shoot." |
| 5 | `ground` | Two leaves open. *Tag* "leaves" | "Now it has leaves." |

**His go:** a page of soil slides over and there is a new, dry seed. "Give the seed water." The days go by, and it grows in 6 seconds. After: "Yes! It had water. It grew."

**First question:** `l4-leaves`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `l4-leaves` | 1 | cards | Which one has leaves? | seedling | seed | "Leaves are flat and green." | "Yes! This one has leaves." |
| `l4-seed` | 1 | cards | Tap the seed. | seed | shoot | "It is in the soil." | "Yes! The seed." |
| `l4-water` | 1 | make, `ground` | Make the seed grow. | watering can to the soil | a stone | "A seed needs water." | "Yes! It had water. It grew." |
| `l4-next-shoot` | 1 | next, `ground` | The seed has water. What comes next? | shoot | tall plant with flowers | "It grows a little bit first." | "Yes! First a shoot." |
| `l4-next-leaves` | 2 | next, `ground` | Here is the shoot. What comes next? | two leaves | seed, flowers | "The shoot gets a bit bigger." | "Yes! Now it has leaves." |
| `l4-root` | 2 | find, `ground` | Tap the root. | root | shoot, leaves | "It is down in the soil." | "Yes! The root." |
| `l4-down` | 2 | find, `ground` | Which part grows down? | root | shoot, leaves | "Look under the grass." | "Yes! The root grows down." |
| `l4-tag-shoot` | 2 | tag, `ground` | Hang up the word: shoot. | shoot | root, seed | "It grows up." | "Yes! Shoot." |
| `l4-dry` | 3 | cards | Which seed will grow? | seed in wet soil, can beside it | two seeds in dry, pale soil | "A seed needs water." | "Yes! This one has water." Then it grows; the dry ones don't |
| `l4-sun-next` | 3 | next, `ground` | Here is a sunflower shoot. What comes next? | two leaves | striped seed, big sunflower | "It grows a little bit first." | "Yes! Now it has leaves." |
| `l4-first` | 3 | cards | Which one came first? | seed | seedling, tall plant | "It all starts in the soil." | "Yes! First the seed." |
| `l4-last` | 3 | cards | Which one came last? | tall plant with flowers | seed, seedling | "It took many days." | "Yes! It is tall now." |

**Arrivals.** Root: "This is a root. It grows down." Sunflower seed: "This is a sunflower seed. It grows bit by bit, too."

After `l4-first` and `l4-last` the three cards line up on a path, each one bigger, and light up in order. The cards themselves are all one size.

On picture cards, a shoot or a plant is shown from the grass up. The bean's seed stays in the soil under it, so a card that showed the soil as well would have a seed on it too, and "Tap the seed" would have two right answers.

## 11. Lesson 5 · `apple-branch` · From flower to seed

**He learns:** a pod grows from a flower, and seeds are inside. **New:** pod. (*Seed* and *flower* come back.)

**Scene**

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `top` | One bunch of flowers comes forward | "Here is a flower." |
| 2 | `top` | The bee visits it and flies on | "The bee comes to drink." |
| 3 | `top` | The Sun crosses. The red petals drop | "The petals fall off." |
| 4 | `top` | A tiny green pod is where the flower was. *Tag* "pod" | "Now there is a tiny pod." |
| 5 | `top` | The Sun crosses twice. The pod gets long | "The pod grows and grows." |
| 6 | `top`, close | The pod comes forward, big. Ollie's hand opens it along its edge | "I open the pod." |
| 7 | close | Seven seeds in a row, each in its own soft place. *Tag* "seeds" | "There are seeds inside." |

**His go:** another closed pod. "Open the pod." He draws his finger along it or taps it. After: "Yes! Seeds are inside."

**First question:** `l5-seeds`.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `l5-seeds` | 1 | find, open pod | Tap a seed. | any seed | the pod's skin | "They lie in a row." | "Yes! A seed." |
| `l5-pod` | 1 | find, `top` | Tap a pod. | pod | flower | "It is long." | "Yes! A pod." |
| `l5-open` | 1 | make, `top` | Find the seeds. What will you open? | pod | leaf | "The seeds are inside something long." | "Yes! They were in the pod." |
| `l5-next-pod` | 1 | next, `top` | The petals fell off. What comes next? | tiny pod | a new seedling in soil | "Look where the flower was." | "Yes! A tiny pod." |
| `l5-from` | 2 | cards | What did the pod grow from? | flower | leaf, root | "The bee came to it." | "Yes! It grew from a flower." |
| `l5-next-big` | 2 | next, `top` | Here is a tiny pod. What comes next? | long pod | flower bud, seed in soil | "It grows and grows." | "Yes! The pod is long now." |
| `l5-apple` | 2 | make, `tree` | Find the apple's seeds. What will you open? | apple | leaf, twig | "They are inside something round." | "Yes! The pips are inside." |
| `l5-pip` | 2 | find, open apple | Tap a pip. | any pip | apple flesh, stalk | "It is small and brown." | "Yes! A pip is a seed." |
| `l5-plant` | 3 | make, `ground` | Grow a new plant. What goes in the soil? | seed | petal, leaf, empty pod | "What did you plant at the start?" | "Yes! A seed grows into a plant." |
| `l5-which-seed` | 3 | cards | Which seed came from the apple? | brown pip | bean seed, sunflower seed | "It is small and brown." | "Yes! The apple pip." |
| `l5-apple-from` | 3 | cards | What did the apple grow from? | apple flower | leaf, bean pod | "The pod grew from one, too." | "Yes! It grew from a flower." |
| `l5-first` | 3 | cards | Which one came first? | flower | tiny pod, long pod | "The bee came to it." | "Yes! First the flower." |

**Arrivals.** Apple (the branch comes forward, and time runs: apple flower, tiny apple, big red apple): "An apple grows from a flower, too." Pips: "These are pips. A pip is a seed."

After `l5-plant` the seed really grows, as in the opening. That closes the circle: seed, plant, flower, pod, seed. Don't say "circle" or "life cycle"; just let him see it.

A leaf or stalk in the soil can sometimes grow with some plants, but a bean leaf doesn't. Use bean leaf, bean petal and bean pod only.

## 12. Lesson 6 · `pond-shore` · Our pond and the shore

**He learns:** a pond and the seashore are different places, and different animals live there. **New:** pond, seashore, crab. (He met the frog in lesson 2.)

**Scene**

| # | View | What moves | Line |
|---|---|---|---|
| 1 | `pond` | The view goes across the garden to the water. *Tag* "pond" | "This is the pond." |
| 2 | `pond` | Ollie's hand comes slowly near the frog. The frog jumps in | "The frog jumps in the pond." |
| 3 | page turn | The garden page turns. A wide beach. *Tag* "seashore" | "This is the seashore." |
| 4 | shore | One wave rolls in and out | "Waves come in from the sea." |
| 5 | shore | Seaweed on the wet sand moves a little | "Something is under the seaweed." |
| 6 | shore | Wait 2 seconds. Ollie's hand lifts the seaweed | "I lift the seaweed." |
| 7 | shore | A crab walks sideways. *Tag* "crab" | "This is a crab." |
| 8 | shore | The hand lays the seaweed back, and the crab goes under | "It lives at the seashore." |

**His go:** "Lift the seaweed." After: "Yes! You found the crab."

**First question:** `l6-crab-home`.

Two places means two cards: a pond card and a seashore card. **There are two ponds and two seashores**: ours, a duck pond in a park, our beach, and a rocky shore. From step 2, at least half the questions use the second ones.

| Id | Step | Kind, view | Card says | Right | Others | First-miss tip | Right line |
|---|---|---|---|---|---|---|---|
| `l6-crab-home` | 1 | make | Where does the crab live? | crab to the seashore card | pond card | "Look for the waves and the sand." | "Yes! At the seashore." |
| `l6-frog-home` | 1 | make | Where does the frog live? | frog to the pond card | seashore card | "Look for the garden." | "Yes! By the pond." |
| `l6-shore` | 1 | cards | Tap the seashore. | seashore | pond | "The sea has waves." | "Yes! The seashore." |
| `l6-pond` | 1 | cards | Tap the pond. | pond | seashore | "It is small, with grass around it." | "Yes! The pond." |
| `l6-jump` | 2 | make, `pond` | Go near the frog. | hand to the frog; it jumps in | snail, butterfly | "It sits by the water." | "Yes! It jumped in." |
| `l6-reeds` | 2 | make | Where do the reeds grow? | reeds to a pond | seashore, apple tree | "Look for still water." | "Yes! At the edge of the pond." |
| `l6-seaweed` | 2 | make | Where does the seaweed grow? | seaweed to a seashore | pond, flower bed | "The crab hides under it." | "Yes! In the sea." |
| `l6-shore-2` | 2 | cards | Tap the seashore. | rocky shore | park pond, garden | "Look for the waves." | "Yes! This is a seashore, too." |
| `l6-wrong-pond` | 3 | find, `pond` | Which one is in the wrong place? | crab | frog, duck, reeds | "Who lives by the sea?" | "Yes! The crab goes home." |
| `l6-wrong-shore` | 3 | find, shore | Which one is in the wrong place? | frog | crab, seaweed, shell | "Who lives by the pond?" | "Yes! The frog goes home." |
| `l6-both` | 3 | cards | What do they both have? (a pond and a seashore are shown) | water | reeds, a crab | "Look at one, then the other." | "Yes! They both have water." |
| `l6-new` | 3 | new, shore | What is new? | the thing that came | the ones that were there | "Look at each one." | "Yes! The … came." |

**Arrivals.** Reeds: "These are reeds. They grow at the edge of the pond." Seaweed: "This is seaweed. It grows in the sea." Park pond: "This is a pond, too." Rocky shore: "This is a seashore, too."

Nothing about salty or fresh water. The frog and the crab always get home. In `l6-new` the things are crab, shell, seaweed, gull; write one whole line for each.

**After lesson 6:** the garden, full. "Look at your garden!" Everything that lives there moves once, one after the other. Then the end card.

## 13. Check before you hand it over

**By hand, once, with your own eyes, at 1366 × 650 with the sound on:** the opening and all six lessons, right to the end of step 3. For every question use the five checks in `LEARNED.md`. Then the opening, one scene and three questions at 1024 × 768, 768 × 1024 and 390 × 844, and once in calm mode.

**By `check-reception.mjs`:**

- no scene has more than 9 lines or 3 tags for new things; no line has more than 12 words
- every question has a tip and a right line; every id is there; every step has at least 4 questions and 2 kinds
- the first question after each scene is the one named above
- nothing is asked that he hasn't met
- the right answer is never in the same place three times running, and no question comes twice running, over 200 simulated sittings
- never more than 6 loose things in view

Also: `node tools/check-game.mjs science/living-things.html` and `node tools/check-all.mjs`. Test sound off, tap only, keyboard only, a miss four times, leaving halfway and coming back, and a save from the old version.

**Hand over:** the branch name, one screenshot of each scene's last beat and one of each kind of question, the list of pictures you painted, and an honest list of anything that is different from this script or that you haven't tested.

## 14. Pictures to paint

All new, in one style, to match the approved garden. Old pictures may be used only if they match it completely; you don't have to use any. Loose pieces have clean see-through backgrounds, a soft cut edge, and no shadow box.

**First, for Kas to approve:** `garden`, `garden with the plant in flower`, `robin close`.

| Group | Pieces |
|---|---|
| Places | garden; shore; park pond card; rocky shore card |
| Bean | seed; root; shoot; seedling; climbing plant; big leaf; bud; flower bunch; flower without petals and tiny pod; long pod closed; long pod open with 7 seeds; empty pod; one petal; loose leaf |
| Other plants | daisy for the pot (bare stalk, leaves flat at the bottom); rose bush with one open flower, green leaves and dark red young leaves; apple branch with flower, tiny apple, red apple; apple cut in half; twig; pip; sunflower seed, shoot, seedling, full plant; reeds; seaweed; tuft of grass |
| Animals | bee (flying, drinking); ladybird (closed, wings open); robin small (standing, flying); robin close (side, wing open, bending to eat) and its feet; snail (in, out); worm; rabbit; butterfly (open, closed); frog (sitting, jumping); duck with feet under water; heron (standing, dipping); crab; gull |
| Things | watering can (upright, tipping); berry; stone; shell; three low leaves; wet and dry soil patches; Sun |
| Close cards | feet of robin, duck, heron; beak of robin, duck, heron |

An animal's moving part (wing, head) is a separate piece only when it can join on without a gap. Otherwise paint the whole animal in each pose, the same size and light.
