# Living Earth: the script for Year 4, water and rivers

For the AI that builds this app (Kas has chosen ChatGPT). **Read `LEARNED.md` first.** It says what works with Kas's son and what went wrong, and this script is built on it. The world, help, truth rules, sounds, calm mode, kinds of question and movement in the earlier scripts still hold.

**Start only when `SCRIPT-SEASONS.md` is built.** The three worlds of `SCRIPT-WORLDS.md` are in the app already.

- **Phase 7, water:** stages 33 to 39 and the game The drop's adventure.
- **Phase 8, rivers:** stages 40 and 41 and the game What is it?

Finish phase 7, check it, commit, push, and go straight on. **Build exactly this and no more.** If something can't work, say so instead of guessing.

## 1. The job

- Change only `science/living-earth.html` and files inside `science/living-earth/`. Claude adds the stages to `kit/curriculum.js` at the final check.
- Add the stages to `stages.js` in order, all with `band: 'y4'` and `sidetrackable: true`, and `noJump: true` where written. New questions, scenes and pictures go in new files, none past about 400 lines. Load a stage's pictures when it is near.
- Tables read as in `SCRIPT-3.md` section 2: **Step** is the first step a question belongs to, **Others** are the wrong choices (one in step 1, two in step 2, all in step 3), the line for a shown answer is the "Right" line without "Yes!", and beads come from the number of scene rows.
- Take the pictures for a question from its **picture list**, a different one each time, and never the one used last. A list is there so he learns the idea, not one picture. Every choice in one question comes from different lists.

## 2. Truth rules for water

- **Water vapour can't be seen.** The app shows it as small, pale, slowly drifting dots with a dashed edge. They only ever stand for vapour or air, never for rain or mist.
- **Never call steam, mist, fog or a cloud "water vapour".** They are tiny drops of water. No kettle, pan or steam anywhere in these stages.
- **A puddle dries on the stone path**, never on grass, because some water would soak into the ground.
- No sand, sugar, jelly, honey, sponge or cloth as a solid or a liquid. They confuse even adults.
- The thermometer shows only the marks 0, 10, 20 and 30, with "degrees" said aloud. No minus numbers.
- One drop's journey is "this drop". Not every drop goes the same way.
- Slow things use the time bar and say how long.
- The voice never speaks as the thing. "This is a cloud", never "I am a cloud."
- No faces on drops.

## 3. Hand movements

| Stage | His hands | He finds out |
|---|---|---|
| 33, 39 | None | |
| 34 Solid, liquid, gas | **New: tip.** He tips the jug, and the juice pours into the bowl | A liquid pours |
| 35 Melting and freezing | Known: carry. This is the question itself, so there is no extra turn | The freezer freezes it. The warm window melts it |
| 36 Drying up | Known: carry. He moves the cloud away from the Sun, and the puddle dries | Warmth dries the puddle |
| 37 Drops on a cold glass | Known: carry. He takes the cold glass out of the fridge, and drops form | The drops come out of the air |
| 38 The drop's journey | Known: follow. He draws the drop round with his finger, and the view goes with it | The same water goes round |
| 40 From start to sea | Known: carry. He takes a drop to the top and lets it go | Water runs downhill |
| 41 Parts of a river | Known: follow. The paper boat goes down the small river into the big one | A tributary joins a bigger river |

Each comes back after a right answer, as in `SCRIPT-MOVEMENT.md` section 6. Never scored, always possible by tap.

| Stage | Ollie, in the scene | His card | What he hears after |
|---|---|---|---|
| 34 | "I tip the jug." | "Tip the jug." | "A liquid pours." |
| 36 | "I move the cloud away." | "Move the cloud away." | "The Sun warms the puddle. It dries." |
| 37 | "I take the glass out." | "Take the glass out." | "Drops form on the cold glass." |
| 38 | "I follow the drop." | "Follow the drop." | "The same water goes round." |
| 40 | "I let the drop go." | "Take the drop to the top." then "Let it go." | "Water runs downhill." |
| 41 | "I follow the small river." | "Follow the small river." | "It joins the big river." |

## 4. New places

- **`table`:** a wooden table under a window, inside the red-roofed house. The view goes in through the house's door and comes back out the same way. On the left stands a small fridge with a freezer at the top; on the right a sunny window sill. Used in stages 34, 35 and 37.
- **`path`:** the flat stone path in front of the house, in place `hill`. The puddles of stage 36 lie on it.
- `lakes` and `palms`: two other landscapes, for stage 39.
- `waters` and `forest-river`: two rivers with a tributary, for stages 40 and 41. `waters` is already painted and traced (see `SCRIPT-WORLDS.md` and `worlds.js`), so add only the outlines for its source, mouth, tributary and banks. Each may be flipped left to right, which makes four. Add the new places to `worlds.js`.

---

# Phase 7: water

## 5. Stage 33: Ice, water and vapour

`{ id: 'three-waters', name: 'Ice, water and vapour', skill: 'Ice, water and vapour', line: 'Water can be three things.' }`

**Scene** (place `hill`, then `path`)

| # | What moves | Voice |
|---|---|---|
| 1 | The ice cube glides on to the path. Tag "ice" | "This is ice. It is frozen water." |
| 2 | The Sun comes out. The ice melts to a puddle. Tag "water" | "The ice melts. Now it is water." |
| 3 | The time bar fills. The puddle shrinks and pale dots rise | "The puddle dries. The water goes into the air." |
| 4 | The dots drift. Tag "water vapour" | "This is water vapour. It is water in the air." |
| 5 | The dots fade away | "The dots help me. Really, I can't see water vapour." |
| 6 | Three cards: ice, water, vapour. Ollie's hand taps ice | "I tap the ice." |

**First go:** "Tap the ice." "Yes! Ice."

**Picture lists.** Ice: an ice cube · icicles on the roof edge · a frozen puddle. Water: a puddle · the river · a glass of water · rain falling. Vapour, always as dots: above a drying puddle · above the sea · above the washing line.

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s33-vapour` | 1 | pick a picture | Tap the water vapour. | vapour | ice, water | "The dots show it in the air." | "Yes! Water vapour." |
| `s33-ice` | 1 | pick a picture | Tap the ice. | ice | water, vapour | "It is hard and cold." | "Yes! Ice." |
| `s33-water` | 1 | pick a picture | Tap the water. | water | vapour, ice | "It is wet." | "Yes! Water." |
| `s33-word` | 2 | say its name | What is this? | ice, water or water vapour, in turn | the other two | the tip above for it | "Yes! It is ice." (and so on) |
| `s33-melt` | 2 | say its name; the picture shows ice melting | The ice melts. What is it now? | water | ice, water vapour | "It is wet." | "Yes! It is water." |
| `s33-dry` | 3 | say its name; the picture shows a puddle nearly dry, with dots | The puddle dries. What is it now? | water vapour | ice, water | "It went into the air." | "Yes! It is water vapour." |
| `s33-see` | 3 | say its name, plain world | Which one can't I see? | water vapour | ice, water | "It is in the air." | "Yes! I can't see water vapour." |

Step notes: 1 "Pictures of all three" · 2 "The names, and ice melting" · 3 "The puddle drying, and what I can't see". First question: `s33-vapour`.

## 6. Stage 34: Solid, liquid, gas

`{ id: 'solid-liquid-gas', name: 'Solid, liquid, gas', skill: 'Solid, liquid, gas', line: 'Some things pour. Some keep their shape. Some spread out.' }`

**Scene** (place `table`)

| # | What moves | Voice |
|---|---|---|
| 1 | A stone slides from one side of the table to the other | "A stone is solid. A solid keeps its shape." |
| 2 | Ollie's hand tips the jug. Orange juice pours into a wide bowl | "I tip the jug. Juice is a liquid. A liquid pours." |
| 3 | The juice settles, wide and flat | "Now the juice is the shape of the bowl." |
| 4 | A balloon, full of dots | "There is air in the balloon. Air is a gas." |
| 5 | The balloon goes down slowly. The dots spread through the whole room and fade. **No pop, no noise** | "The air spreads out. A gas spreads out." |
| 6 | Ice, a glass of water, and dots glide in, one at a time | "Ice is a solid. Water is a liquid. Water vapour is a gas." |
| 7 | Stone, juice, balloon. Ollie's hand taps the juice | "I tap the one that pours." |

**First go:** "Tap the one that pours." "Yes! Juice pours."

**Picture lists.** Solid: a stone · a wooden brick · a metal spoon · an ice cube. Liquid: orange juice · milk · water, each in a different glass or jug, tipped and pouring a little. Gas, always as dots: the air in a balloon · the air in a ball · water vapour above a puddle. The card for a gas always shows the dots getting out, so he doesn't sort the balloon itself.

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s34-shape` | 1 | pick a picture | Which one keeps its shape? | solid | liquid, gas | "It is hard." | "Yes! A solid keeps its shape." |
| `s34-pours` | 1 | pick a picture | Which one pours? | liquid | solid, gas | "It can fill a cup." | "Yes! A liquid pours." |
| `s34-spreads` | 1 | pick a picture | Which one spreads out? | gas | solid, liquid | "Look for the dots." | "Yes! A gas spreads out." |
| `s34-sort` | 2 | sort it, trays "solid", "liquid", "gas" | What is it? (for a gas: What is the air?) | by its list | the other trays | "It keeps its shape." · "It pours." · "It spreads out." | "Yes! It is a solid." (and so on) |
| `s34-ice` | 3 | say its name; an ice cube, a glass of water or vapour | What is ice? · What is water? · What is water vapour? | a solid · a liquid · a gas | the other two | the three tips above | "Yes! Ice is a solid." (and so on) |

Notes: 1 "What each one does" · 2 "Sorting many things" · 3 "Ice, water and vapour too". First question: `s34-spreads`.

## 7. Stage 35: Melting and freezing

`{ id: 'melt-freeze', name: 'Melting and freezing', skill: 'Melting and freezing', line: 'Make ice, then melt it.', noJump: true }`

**He makes it happen with the real thing:** the freezer makes it cold, the sunny window sill makes it warm. A thermometer stands beside the cup and moves with it.

**Scene** (place `table`)

| # | What moves | Voice |
|---|---|---|
| 1 | A clear cup of water on the table. The thermometer shows 20 | "This is water. The room is warm." |
| 2 | Ollie's hand carries the cup into the freezer | "I put it in the freezer." |
| 3 | The red goes down to 0. The time bar fills | "It gets colder and colder. It takes a few hours." |
| 4 | The water turns white and hard. Tag "freeze" | "At 0 degrees, water freezes. Now it is ice." |
| 5 | The hand carries the cup to the sunny sill. The red goes up | "I put it in the Sun. It gets warmer." |
| 6 | The ice melts. Tag "melt" | "The ice melts. Now it is water again." |
| 7 | The cup goes back to the table. The hand carries it to the freezer | "I want ice. I pick the freezer." |

**First go:** the cup of water on the table, rings on the freezer and the sill. "Make the water freeze." "Yes! It freezes into ice."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s35-melt` | 1 | make it: carry the cup to a ring | Make the ice melt. | sunny sill | freezer | "It needs to be warm." | "Yes! It melts into water." |
| `s35-freeze` | 1 | make it: carry the cup to a ring | Make the water freeze. | freezer | sunny sill | "It needs to be very cold." | "Yes! It freezes into ice." |
| `s35-word` | 2 | say its name; the picture moves once from start to end, and can be played again | Is it melting or freezing? | melting: an ice lolly in the Sun, a snowball indoors, icicles dripping · freezing: a puddle on a cold night, water in an ice tray, a cup of water in the freezer | the other word | "It is getting warmer." · "It is getting colder." | "Yes! It is melting." · "Yes! It is freezing." |
| `s35-zero` | 3 | pick a picture: thermometers at 0, 20 and 30, each beside the same covered cup | Which cup will freeze? | 0 | 20, 30 | "Water freezes at 0 degrees." | "Yes! Water freezes at 0 degrees." |
| `s35-next` | 3 | say its name | Water gets colder and colder. What does it do? | it freezes | it melts, it dries up | "Think of the freezer." | "Yes! It freezes into ice." |

A cup put in the wrong place still does what really happens there: "It is ice already. It stays ice." or "It is water already. It stays water." Then the tip. Notes: 1 "Freezer or sunny window" · 2 "Melting or freezing, in other places" · 3 "0 degrees". First question: `s35-melt`. Never more than two makes in a row, in any step. In step 1, `s35-word` comes after every two makes. There it shows only the cup from the scene, freezing in the freezer or melting on the sill, chosen at random, and it counts as a step 1 question. Its other places start in step 2.

## 8. Stage 36: Drying up

`{ id: 'drying-up', name: 'Drying up', skill: 'The water cycle', line: 'Where does a puddle go?' }`

**Scene** (place `path`, then `coast`)

| # | What moves | Voice |
|---|---|---|
| 1 | A puddle on the stone path. A cloud covers the Sun. Ollie's hand moves it away | "I move the cloud away." |
| 2 | The Sun shines. Dots rise, and the puddle shrinks. The time bar fills | "The Sun warms the puddle. The water goes into the air." |
| 3 | The path is dry. The dots drift up | "The water isn't gone. It is water vapour now." |
| 4 | Tag "evaporation" | "This is called evaporation." |
| 5 | Two new puddles the same size: one in the Sun, one in the shade of the house. The sunny one dries, the other is still there | "The warm one dries first." |
| 6 | The view goes with the dots to the sea. Dots rise. A few white grains stay in the water | "Sea water evaporates too. The salt stays behind." |
| 7 | Back to two puddles. Ollie's hand taps the sunny one | "I tap the one that dries first." |

**First go:** "Which puddle dries first?" "Yes! The warm one."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s36-first` | 1 | pick a picture | Which dries first? | in the Sun: a puddle, wet washing, wet footprints on the path | the same thing in the shade, or on a cold, cloudy day | "Warm water dries faster." | "Yes! The warm one." |
| `s36-faster` | 1 | make it: Sun or cloud, laid on the sky | Make the puddle dry faster. | Sun | cloud | "It needs to be warmer." | "Yes! The Sun dries it." |
| `s36-where` | 2 | say its name; a dry path with a pencil line where the puddle was | Where is the water now? | in the air | gone for ever, in the Sun | "Think of the dots." | "Yes! It is in the air." |
| `s36-word` | 2 | say its name; a puddle, the washing or the sea, with dots rising | What is this called? | evaporation | melting, freezing | "Water is going into the air." | "Yes! Evaporation." |
| `s36-salt` | 3 | say its name; the sea with dots rising | What stays in the sea? | the salt | the vapour, the cloud | "The sea is salty." | "Yes! The salt stays behind." |

Notes: 1 "What dries first" · 2 "Where the water goes, and its name" · 3 "The salt stays behind". First question: `s36-first` with the washing.

## 9. Stage 37: Drops on a cold glass

`{ id: 'drops-on-glass', name: 'Drops on a cold glass', skill: 'The water cycle', line: 'Where do the drops come from?' }`

**Scene** (place `table`, then the sky)

| # | What moves | Voice |
|---|---|---|
| 1 | Ollie's hand takes a cold glass of orange juice out of the fridge. It is dry outside | "I take the glass out. It is very cold." |
| 2 | Dots drift in the room | "There is water vapour in the air." |
| 3 | Dots touch the glass. One by one each turns into a clear drop | "It touches the cold glass. It turns into drops." |
| 4 | Tag "condensation" | "This is called condensation." |
| 5 | The window turns cold and blue, and small drops form on the inside | "It happens on a cold window too." |
| 6 | The view goes up with some dots into the sky. They turn into tiny drops, and a cloud grows | "It is cold high up. The vapour turns into tiny drops." |
| 7 | The cloud is whole | "A cloud is made of tiny drops of water." |
| 8 | Two glasses, one with drops outside and one dry. Ollie's hand taps the one with drops | "I tap the cold glass." |

The juice is orange and the drops are clear, so he can see that the drops didn't come from inside.

**First go:** "Which glass is cold?" "Yes! It has drops on it."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s37-cold` | 1 | pick a picture | Which one is cold? | with drops outside: a glass, a window, a bottle | the same thing, dry | "Drops form on cold things." | "Yes! It has drops on it." |
| `s37-from` | 1 | say its name; a cold glass of juice with drops | Where did the drops come from? | the air | inside the glass, the rain | "The juice is orange. The drops are clear." | "Yes! From the air." |
| `s37-word` | 2 | say its name; the glass, the window or a growing cloud | What is this called? | condensation | melting, freezing | "Vapour is turning into drops." | "Yes! Condensation." |
| `s37-cloud` | 2 | say its name; a cloud close up | What is a cloud made of? | tiny drops | cotton wool, smoke | "Rain falls from it." | "Yes! Tiny drops of water." |
| `s37-sort` | 3 | sort it, trays "evaporation" and "condensation", with a small moving picture | Which is it? | evaporation: a puddle drying, washing drying, the sea in the Sun · condensation: a cold glass, a cold window, a cloud growing | the other tray | "The water goes into the air." · "Vapour turns into drops." | "Yes! Evaporation." · "Yes! Condensation." |

Notes: 1 "Cold things, and where the drops come from" · 2 "The name, and clouds" · 3 "Evaporation or condensation". First question: `s37-cold` with the window.

## 10. Stage 38: The drop's journey

`{ id: 'drop-journey', name: 'The drop’s journey', skill: 'The water cycle', line: 'Follow one drop all the way round.', noJump: true }`

**The drop** is one clear blue drop with a pale rim, a little bigger than the others. As vapour it is one dot with the same rim, so he can still follow it.

**Scene** (starts at place `sea`; the view goes with the drop and never jumps)

| # | What moves | Voice |
|---|---|---|
| 1 | The drop glints in the sea | "This is one drop of water in the sea." |
| 2 | The Sun shines. The drop turns into a dot and rises | "The Sun warms it. It goes up as water vapour." |
| 3 | High up it turns back into a drop, among many. A cloud grows | "It is cold high up. It is a drop in a cloud." |
| 4 | The wind takes the cloud to the mountain. Drops join together | "Drops join. They get heavy." |
| 5 | It rains on the mountain | "It rains." |
| 6 | Ollie's hand follows the drop down the river to the sea | "I follow the drop. It runs back to the sea." |
| 7 | It rises again. The path of the whole trip is drawn as one ring | "Then it goes round again. It is the same water." |
| 8 | Tag "the water cycle" | "This is called the water cycle." |
| 9 | The drop is in the cloud over the mountain. Two cards, rain and sea. The hand taps rain | "What happens next? It rains." |

**First go:** the same. "What happens next?" "Yes! It rains."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s38-river` | 1 | pick a picture; the drop runs down the river | What happens next? | it reaches the sea | it is in a cloud, it is ice | "The river runs downhill." | "Yes! It is back in the sea." |
| `s38-sea` | 1 | pick a picture; the Sun shines on the sea | What happens next? | it goes up as vapour | it rains, it runs down the river | "The Sun warms it." | "Yes! It goes up into the air." |
| `s38-air` | 1 | pick a picture; the dot is high in the cold sky | What happens next? | it is a drop in a cloud | it is in the sea, it runs down the river | "It is cold high up." | "Yes! It is in a cloud." |
| `s38-cloud` | 1 | pick a picture; the cloud is dark and full | What happens next? | it rains | it is in the sea, it goes up as vapour | "The drops are heavy." | "Yes! It rains." |
| `s38-gap` | 2 | put in order: the ring of five pictures with one empty | Which picture goes here? | the missing one | one or two others | the tip above for it | the right line above for it |
| `s38-again` · `s38-stop` | 2 | yes or no | Can this drop rain again? · Does the water cycle stop? | yes · no | no · yes | "It goes round and round." | "Yes! It is the same water." · "That's right. It goes on and on." |
| `s38-all` | 3 | put in order: 4 pictures, starting from a different place each time | Put the journey in order. | the next in the ring | the rest | the tip for that gap | "Yes! That is the water cycle." |

The ring has no first picture, so `s38-all` always shows where to start: that picture is already in. Notes: 1 "What happens next" · 2 "One gap in the ring" · 3 "The whole journey". First question: `s38-river`.

## 11. Stage 39: The science names

`{ id: 'water-names', name: 'The science names', skill: 'The water cycle', line: 'Put the science names on the journey.', noJump: true }`

He learned these words one at a time. Now they go on arrows, in three lands: `world`, `lakes` and `palms`. A study of autistic pupils taught the water cycle this way, so **use each land as often as the others.**

**Scene** (place `world`)

| # | What moves | Voice |
|---|---|---|
| 1 | An arrow draws up from the sea. Tag "evaporation" | "Evaporation. Water goes up into the air." |
| 2 | An arrow into the cloud. Tag "condensation" | "Condensation. Vapour turns into drops." |
| 3 | An arrow down to the mountain. Tag "precipitation" | "Precipitation. Water falls from the clouds." |
| 4 | Rain, then snow, sleet and hail fall in turn on the mountain, each with its small word | "Rain, snow, sleet and hail are all precipitation." |
| 5 | The first tag goes empty. Ollie's hand puts "evaporation" back | "Water goes up. I put evaporation here." |

**First go:** the same tag. "What is this called?" "Yes! Evaporation."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s39-evaporation` | 1 | label it | What is this called? | evaporation | condensation, precipitation | "Water goes up into the air." | "Yes! Evaporation." |
| `s39-condensation` | 1 | label it | What is this called? | condensation | precipitation, evaporation | "Vapour turns into drops." | "Yes! Condensation." |
| `s39-precipitation` | 1 | label it | What is this called? | precipitation | evaporation, condensation | "Water falls from the clouds." | "Yes! Precipitation." |
| `s39-falls` | 2 | pick a picture | Which one is precipitation? | rain, snow, sleet or hail | a puddle, a river, the washing drying | "It falls from the clouds." | "Yes! Rain is precipitation." (and so on) |
| `s39-means` | 3 | say its name, with no picture clue: a plain world | Water goes up into the air. · Vapour turns into drops. · Water falls from the clouds. | evaporation · condensation · precipitation | the other two | "Think of a puddle drying." · "Think of the cold glass." · "Think of rain." | "Yes! Evaporation." (and so on) |

**Help with the long words:** the voice reads each card when he presses it for a moment, and all of them once at the start. The first time he labels each word, the right card glows at once. After that the glow waits 5 seconds, and after three right answers it only comes after two misses, as usual. A glowing answer doesn't count as known. Notes: 1 "Names on the arrows, in three lands" · 2 "Rain, snow, sleet and hail" · 3 "The meaning, without the picture". First question: `s39-precipitation`.

## 12. The game: The drop's adventure

After stage 39. A treat: no timer, no score, nothing sent to `Stars` or the ladder. **He makes each thing happen with what really causes it.** The view follows the drop all the way and never goes back to the start.

1. "The drop is in the sea. Warm it." He pulls the Sun up. The drop rises as a dot.
2. "It is cold up high. Make a cloud." He takes the dot up into the cold sky. It turns into a drop, and a cloud grows.
3. "Fill the cloud." He taps or drags five small drops into it. It gets darker and heavier.
4. "Where will it rain?" He takes the cloud to any one of three places. **All are right:**
   - the mountain: it rains, and the drop runs down the river to the sea
   - the lake: it rains, and the drop waits in the lake. "Warm it." He pulls the Sun up, and the drop rises again
   - the high, cold mountain top: it snows. "The snow waits. Warm it." He pulls the Sun up, the snow melts, and the drop runs to the sea
5. Two trips make one game, and the places he hasn't tried come first. Then "The drop goes round again. Well done." with "Home" and "Next".

If he does nothing for 12 seconds, the line is said again and the piece pulses.

**Phase 7 ends here.** Do section 17, commit, push, and go on.

---

# Phase 8: rivers

## 13. Stage 40: From start to sea

`{ id: 'river-start', name: 'From start to sea', skill: 'Rivers', line: 'Follow a river from its start to its end.' }`

**Picture list:** `world` · `world-above` · `waters` and `forest-river`, each also flipped. In the pictures the river runs left to right and right to left equally often, so left never means start.

**Scene** (place `world`)

| # | What moves | Voice |
|---|---|---|
| 1 | The top of the river glows, high by the mountain. Tag "source" | "A river starts on high land. This is its source." |
| 2 | Ollie's hand takes a drop to the top and lets it go. It runs down | "I let the drop go. It runs downhill." |
| 3 | The view follows it. Small streams join, and the river gets wider | "More water joins. The river gets wider." |
| 4 | It reaches the sea. Tag "mouth" | "The river ends here. This is its mouth." |
| 5 | A pair of paper lips and the river's mouth, side by side | "I eat with my mouth. A river's mouth is where it ends." |
| 6 | The lips go away. The hand taps the source | "I tap the source." |

**First go:** "Tap the source." "Yes! The river starts here."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s40-mouth` | 1 | find it: round spots on the river | Tap the mouth of the river. | where it meets the sea | the source, a spot halfway | "It is where the river ends." | "Yes! The mouth." |
| `s40-source` | 1 | find it: round spots on the river | Tap the source. | the highest point | the mouth, a spot halfway | "It is on high land." | "Yes! The source." |
| `s40-way` | 2 | put it back: a paper drop on the hillside, one ring uphill and one downhill | Which way does the water go? | downhill | uphill | "Water can't climb." | "Yes! Water runs downhill." |
| `s40-where` | 2 | say its name | Where does a river start? | on high land | in the sea, on the beach | "Think of the source." | "Yes! On high land." |
| `s40-word` | 3 | say its name, plain world | Where a river starts. What is it called? · Where a river ends. What is it called? | source · mouth | mouth · source, coast | "It is on high land." · "It is often at the sea." | "Yes! The source." · "Yes! The mouth." |

Notes: 1 "Start and end, on many rivers" · 2 "Which way the water runs" · 3 "The words, without the picture". First question: `s40-mouth`.

## 14. Stage 41: Parts of a river

`{ id: 'river-parts', name: 'Parts of a river', skill: 'Rivers', line: 'Two more river words, then label it all.', noJump: true }`

**Scene** (place `waters`)

| # | What moves | Voice |
|---|---|---|
| 1 | The big river glows | "This is a big river." |
| 2 | Ollie's hand draws the boat down the small river until the two meet. Tag "tributary" | "I follow the small river. It joins the big one." |
| 3 | The small river glows | "A small river that joins a bigger one is a tributary." |
| 4 | Both sides of the river lift a little. Tag "bank" | "The sides of a river are its banks." |
| 5 | A small paper bank building and the river's bank, side by side | "This bank keeps money. This bank is the side of a river." |
| 6 | The building goes away. The hand taps the bank | "I tap the bank." |

**First go:** "Tap the bank." "Yes! The side of the river."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s41-tributary` | 1 | find it | Tap the tributary. | the small river | the big river, the sea | "It is small. It joins the big river." | "Yes! The tributary." |
| `s41-bank` | 1 | find it | Tap the bank. | either side of either river | the water, the hill | "It is the side of the river." | "Yes! The bank." |
| `s41-label` | 2 | label it, one empty tag, on any river in the list with that part | What is this called? | source, mouth, tributary or bank | the others | "It is where the river starts." · "It is where the river ends." · "It joins a bigger river." · "It is the side of the river." | "Yes! The source." (and so on) |
| `s41-all` | 3 | label it, all four tags empty, filled in any order he likes | Put the names on the river. | each on its place | the rest | the tip for the tag he tried | "Yes! You named the river." |

`s41-all` counts as one question: right when all four go on with no miss. In step 3 mix it with `s41-label`. Notes: 1 "Two new words" · 2 "One name at a time" · 3 "All four names". First question: `s41-tributary`.

## 15. The game: What is it?

After stage 41. A treat: no score, nothing sent. The voice gives up to three clues, one at a time, with 5 seconds between, and three pieces stand in the picture. He can tap after any clue. A wrong piece shakes its edge a little, and the next clue comes. After the third clue the right one glows. When he is right it lifts out, and he hears its name. Six rounds, never the same thing twice, then "You found them all. Well done."

| It is | Clue 1 | Clue 2 | Clue 3 | Stand beside it |
|---|---|---|---|---|
| ice | "It is a solid." | "It is very cold." | "The Sun melts it." | a stone, water |
| a cloud | "It is high up." | "It is made of tiny drops." | "Rain falls from it." | the Sun, the mountain |
| a river | "It is water." | "It runs downhill." | "It has two banks." | a lake, the sea |
| a lake | "It is water." | "It isn't salty." | "It has land all round it." | the sea, a river |
| the sea | "It is water." | "It is very big." | "It is salty." | a lake, a river |
| an island | "It is land." | "It is out in the sea." | "It has water all round it." | the mountain, the cliff |
| chalk | "It is a rock." | "It is white." | "It is soft." | granite, slate |
| slate | "It is a rock." | "Water runs off it." | "It splits into flat sheets." | granite, chalk |
| a fossil | "It is very, very old." | "It is in a rock." | "It has the shape of a shell." | a seashell, granite |
| a shadow | "It is dark." | "It is on the ground." | "It is on the other side from the Sun." | a puddle, the tree |

## 16. The pictures

Rules as before: no text, faces, people or animals; places under 400 KB, pieces under 80 KB, `.webp` in `art/`, a flat background colour that no piece on the sheet contains. Match `art-brief/world-approved.jpg`. Reuse what is there: ice, half-melted ice, puddle, snowball, ice lolly, stone, washing, drop, flake, clouds, Sun, boat. **Open every new piece in the app and look at its edges before you go on.**

**Places** (3:2)

- `table`: "Inside a small paper house: a plain wooden table along the bottom, nothing on it. A sunny window with a wide empty sill on the right. On the left a small cream fridge with a freezer door at the top, both doors shut. Plain warm wall." Also `table-freezer` and `table-fridge`, exact copies with only that door open and nothing inside.
- `lakes`: "Layered paper mountains with snow on top, a big blue lake in the middle with land all round it, dark green hills, open sky above." Its arrows go up from the lake, not from a sea.
- `palms`: "A small hot island: a yellow beach, a few palm trees, one low green hill with a little stream, blue sea all round, open sky above."
- `forest-river`: "A new land, in the same style as `waters`: a river from a high rocky hill through a dark green forest to the sea, with one small river joining it. The river runs left to right. The colours, bends and hills are different from `waters`."

In both river pictures the source is clearly the highest part of the river, there is exactly one small river, and the water never crosses itself. Check that before you trace the outlines.

**Sheets**

- `sheet-states`, 4 across and 2 down: a clear glass jug of orange juice · a wide empty bowl · the same bowl with orange juice in it · a glass of milk · a wooden toy brick · a metal spoon · a red balloon, full · the same balloon, empty and flat.
- `sheet-cold`, 5 across and 3 down, with the last place empty: a clear cup of water · the same cup full of ice · a tall glass of orange juice, dry outside · the same glass with clear drops all over the outside · a small window, clear · the same window with small drops on it · a bottle of water, dry · the same bottle with drops on it · a row of icicles on a strip of red roof · an ice lolly half melted and dripping · an ice tray of water · the same tray full of ice · a puddle frozen hard, white and shiny, the same shape as the puddle in the app · a small pinch of white salt grains.
- `sheet-river`, 4 across: a pair of plain closed lips and nothing else of a face · a small cream bank building with four pillars and one gold coin above the door, no writing · five round white hailstones · a plain red ball.

The app draws the dots, drops, arrows, rings, tags, thermometer, time bar, shade, footprints and sleet (drops and flakes together).

## 17. Before you hand it back

After each phase:

- `check-game` passes. `check-all` will only say that the new stages aren't in `kit/curriculum.js` yet, because Claude adds them.
- Every new question seen once at 1366×650, with one wrong answer for each kind and one full set of misses in each stage. Both games played to the end, once by drag and once by tap.
- **Twelve questions in a row in stages 35, 38 and 41, watching only the joins.** The last picture stays until the next is ready. Nothing flashes back to the main world.
- **Each stage looked at with your own eyes** at 1366×650 and 820×1180, with the four checks in `LEARNED.md`. Automatic tests missed a black square behind the globe and shadows too small to see.
- One play in calm mode, and one with sound off and no speech voice.
- The page is never wider than the window.
- A saved game at stage 32 goes on to stage 33. Then play one question in stages 1, 11, 20 and 32. Don't test the older stages again.

At the end, add a part called "Year 4" to `HANDOVER.md`: what passed, what you fixed, what you **didn't** test, anything different from this script, and any fact, line or picture you aren't sure about. Hand back your branch name. No screenshots.
