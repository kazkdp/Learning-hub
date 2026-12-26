# Living Earth, script 6: Year 6 (stages 53 to 63, two games and the ending)

Claude wrote this. ChatGPT paints it, builds it and tests it. Read `LEARNED.md` first: every numbered mistake in it has already happened once. This script is built on it. Then keep to `SCRIPT-MOVEMENT.md` for how things move and `SCRIPT-4.md` for how questions, picture lists and tags work.

- **Phase 11, inside the Earth:** stages 53 to 60 and the game Earth explorer.
- **Phase 12, climate:** stages 61 to 63, the game What is it? The whole world, and the ending.

Do them in this order without stopping in between. Commit and push after each. This is the last part of Living Earth.

## 1. The job

- Change only `science/living-earth.html` and files inside `science/living-earth/`. Claude adds the stages to `kit/curriculum.js` at the final check.
- Add the stages to `stages.js` in order, all with `band: 'y6'` and `sidetrackable: true`, and `noJump: true` where written. New questions, scenes and pictures go in new files, none past about 400 lines. Load a stage's pictures only when it is near.
- Tables read as before: **Step** is the first step a question belongs to. **Others** are the wrong choices: one in step 1, two in step 2, all in step 3. The line for a shown answer is the "Right" line without "Yes!".
- **Picture lists:** a different picture each time, never the one used last.
- **Makes:** never more than two "make it" questions in a row, in any step. Each stage with makes says what comes after them.
- Lines with "·" between them go in the same order as the cards or answers they belong to.

## 2. Truth rules for the Earth

- **The mantle is solid rock.** It is very hot and creeps very slowly. Never call it liquid, lava or magma, and never let it look runny. Only the outer core is liquid.
- **Magma doesn't come from the core.** It comes from near the top of the mantle or from the crust, and only in some places. Never draw a volcano's vent going down to the middle of the Earth.
- **Magma is under the ground. Lava is the same melted rock once it has come out.**
- The big pieces are called plates. We say "the outside of the Earth is broken into plates", never "the crust is broken", because a plate is the crust and the top of the mantle together. Never say that plates float on liquid.
- A plate can carry land and sea. Plates move a few centimetres a year, about as fast as fingernails grow.
- Say "most" and "often" for earthquakes, volcanoes and plate edges. Some are far from an edge.
- In the UK about 200 to 300 earthquakes are recorded in a year, and people feel only about 20 to 30 of them. Nearly all are small. There are no active volcanoes in the UK.
- Not every mountain is a volcano.
- Slow things use the time bar and say how long.
- **Calm, not frightening:** no sudden flash or bang, nothing falls down, no house near a volcano or on a plate edge. The one shake in stage 59 is small and under 2 seconds, and moves the picture inside its frame, never the page. In calm mode nothing shakes: rings spread instead.

## 3. Truth rules for climate

- **Weather** is one day or a few days. **Climate** is what a place is usually like over many years.
- Four zones: **tropical**, **dry**, **temperate**, **polar**. High mountains are cold too, and are shown with a white mountain mark, not as a fifth zone.
- A zone is never told apart by colour alone. Each has its own paper pattern: leaves, sand dots, wavy lines, small flakes.
- The UK is temperate. Don't use the inside of Canada or Russia, or the middle of Asia, for a temperate question: their winters are very cold.
- Antarctica and the far north are polar. Never ask whether they are dry.
- Don't say anything about climate change, or why the zones are where they are. Don't add countries, animals or people.

## 4. Hand movements

| Stage | His hands | He finds out |
|---|---|---|
| 53 Inside the Earth | Known: carry. He lifts a slice out of the paper Earth | There are layers inside |
| 54 What the layers are made of | Known: carry. He puts the inner core back | It goes right in the middle |
| 55 The Earth's plates | Known: press. He lets time go by | Plates move, very slowly |
| 56 Making mountains | **New: push.** He pushes one plate against the other, and the rock folds | Pushing makes mountains |
| 57 Inside a volcano | Known: carry. He lifts the front half off the volcano | What is inside |
| 58 A volcano erupts | Known: press. He lets the next thing happen | The order it happens in |
| 59 Earthquakes | Known: push. He pushes until the plates slip | The slip shakes the ground |
| 60, 61 | None. He taps. In 61 the scene lets the days go by | |
| 62 Climate zones | Known: carry. He carries the thermometer | Hot near the Equator, cold at the Poles |
| 63 What grows where | Known: carry. He gives the land a climate, and plants grow | The climate decides what grows |

**How to push.** Two thick paper plates stand side by side, each with a soft handle on its outer end. He drags a handle. The plate follows his finger, but slowly and heavily. Halfway it needs no more help: let go, and it glides to the end. **A tap on a handle pushes it, too.** He can pull a plate away as well, and then what really happens is shown.

Shown first by Ollie, never scored by itself unless the table says "make it", always possible by tap.

| Stage | Ollie, in the scene | His card | What he hears after |
|---|---|---|---|
| 53 | "I lift out a slice." | "Lift out the slice." | "Now we can see inside the Earth." |
| 54 | "I put the inner core back." | "Put the inner core back." | "It is right in the middle." |
| 55 | "I let time go by." | "Let time go by." | "The plates have moved a little." |
| 56 | "I push the plates together." | "Push the plates together." | "The rock folds up. It makes mountains." |
| 57 | "I open the volcano." | "Open the volcano." | "Now we can see inside." |
| 58 | "I let the magma rise." | "Let the magma rise." | "It rises up the vent." |
| 59 | "I push. The plates are stuck. I push more." | "Push until they slip." | "They slipped. The ground shook." |
| 62 | "I carry the thermometer to the Pole." | "Carry the thermometer to the Pole." | "It is very cold here." |
| 63 | "I give the land lots of rain and heat." | "Give the land a hot, rainy climate." | "A rainforest grows." |

## 5. New places

- **The cut Earth:** `earth-cut` and `earth-half`. They open out of `globe`. In stage 53 `world` shrinks onto the globe first, as in stage 42. Coming straight from stage 53, stage 54 starts from the last picture.
- **`earth-flat`:** the whole Earth opened out flat, as a wide map with rounded sides. The globe melts into it. It is used in stages 55, 60, 62 and 63 and never mirrored. Layers on top, each its own file or drawn by the app: plate edges, earthquake dots, volcano marks, zones, the Equator, the house pin on the UK.
- **`block`:** two thick slices of ground that meet in the middle, drawn by the app from the painted rock layers. Used in stages 56 and 59.
- `volcano-a`, `volcano-b`, `grassland`, `tundra` and the others: see section 20. Volcanoes open out of the block or from the last volcano picture.
- The house pin stands on every map and globe that shows the UK.

---

# Phase 11: inside the Earth

## 6. Stage 53: Inside the Earth

`{ id: 'inside-earth', name: 'Inside the Earth', skill: 'Inside the Earth', line: 'Lift out a slice and look inside.' }`

**Picture list:** `earth-cut` (a slice is gone), `earth-half` (half a ball), and the slice alone, lying down. Each in **two colour sets**, used equally often. So he learns where a layer is, not its colour.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `world` shrinks and lands on the globe | "This is the Earth. What is inside?" |
| 2 | Ollie's hand lifts a slice out | "This is a paper Earth. I lift out a slice." |
| 3 | The thin outside glows. Tag "crust" | "We live on the crust. It is thin, hard rock." |
| 4 | The next layer glows. Tag "mantle" | "Under the crust is the mantle. It is the thickest layer." |
| 5 | The next. Tag "outer core" | "Then comes the outer core." |
| 6 | The middle. Tag "inner core" | "In the middle is the inner core." |
| 7 | A glow travels from the crust to the middle and gets stronger | "The deeper you go, the hotter it gets." |
| 8 | The tags go. The hand taps the crust | "I tap the crust, on the outside." |

**First go:** crust or inner core. "Tap the crust." "Yes! We live on the crust."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s53-find` | 1 | find it | Tap the crust. · Tap the mantle. · Tap the outer core. · Tap the inner core. | that layer | the other layers; step 1 only crust, mantle, inner core, and the wrong one never lies next to it | "It is the thin outside." · "It is the thickest layer." · "It goes round the inner core." · "It is right in the middle." | "Yes! The crust." · "Yes! The mantle." · "Yes! The outer core." · "Yes! The inner core." |
| `s53-live` | 1 | say its name; the house pin stands on the outside | Which layer do we live on? | the crust | the mantle, the inner core | "It is on the outside." | "Yes! We live on the crust." |
| `s53-hot` | 2 | pick a place: two or three rings at clearly different depths, no glow | Which place is the hottest? | the deepest ring | rings higher up | "It gets hotter as you go down." | "Yes! Deeper is hotter." |
| `s53-next` | 2 | say its name; an arrow goes down out of one layer | What comes next, going down? | under the crust: the mantle · under the mantle: the outer core · under the outer core: the inner core | the other names, never the layer the arrow starts in | "It is the thickest layer." · "It goes round the middle." · "It is right in the middle." | "Yes! The mantle." · "Yes! The outer core." · "Yes! The inner core." |
| `s53-label` | 3 | label it, four tags | Put the names on. | each on its layer | the rest | the tip from `s53-find` | "Yes! The mantle." (and so on) |

The crust is really even thinner than we can draw. Its tap area is wider than the picture, towards the outside. `s53-label` counts as one question. Notes: 1 "Find the layers" · 2 "All four, and where it is hottest" · 3 "Put the names on". First question: `s53-find` with the crust.

## 7. Stage 54: What the layers are made of

`{ id: 'layers-made-of', name: 'What the layers are made of', skill: 'Inside the Earth', line: 'Find out what is solid and what is liquid.', noJump: true }`

**Picture list:** as in stage 53. Beside it a round window shows the layer very close: crust, hard grey rock · mantle, solid glowing rock with no gaps · outer core, shiny liquid metal that slowly swirls · inner core, one solid shiny metal ball.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The crust lifts out. Its window opens | "The crust is solid rock." |
| 2 | The mantle's window | "The mantle is rock too. It is very hot, but it is solid." |
| 3 | A time bar, "millions of years". The rock in the window creeps a little | "It creeps very, very slowly." |
| 4 | The outer core's window. The metal swirls | "The outer core is metal. It is so hot that it is liquid." |
| 5 | The inner core's window | "The inner core is metal too. It is solid." |
| 6 | Soft arrows press in on the inner core from all sides | "It is even hotter, but it is squeezed so hard that it stays solid." |
| 7 | The inner core lifts out. The hand puts it back | "I put the inner core back." |
| 8 | Two trays, "rock" and "metal". The hand puts the crust's window in "rock" | "What is the crust made of? Rock." |

**First go:** the crust's window. "Is it rock or metal?" "Yes! The crust is rock."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s54-sort` | 1 | sort it, trays "rock" and "metal"; the layer glows in the cut Earth, no window until he has answered | What is this layer made of? | crust, mantle: rock · outer core, inner core: metal | the other tray | "It is one of the two outside layers." · "It is part of the core." | "Yes! The crust is rock." · "Yes! The mantle is rock." · "Yes! The outer core is metal." · "Yes! The inner core is metal." |
| `s54-liquid` | 1 | find it | Tap the layer that is liquid. | outer core | crust, then inner core, then mantle | "It goes round the inner core." | "Yes! The outer core is liquid metal." |
| `s54-solid` | 2 | say its name; the layer glows | Is this layer solid or liquid? | mantle, inner core, crust: solid · outer core: liquid | the other | "It is hot, but it only creeps." · "It is squeezed very hard." · "We stand on it." · "It swirls." | "Yes! The mantle is solid rock." · "Yes! The inner core is solid metal." · "Yes! The crust is solid rock." · "Yes! The outer core is liquid metal." |
| `s54-what` | 3 | say its name; the layer glows | What is this layer like? | mantle: hot, solid rock · outer core: hot, liquid metal · inner core: hot, solid metal | the other two | the tip from `s54-solid` | "Yes! Hot, solid rock." · "Yes! Hot, liquid metal." · "Yes! Hot, solid metal." |

In `s54-solid` ask for the outer core about as often as for the other three together, so "solid" isn't always right. After each answer the window opens, so he sees why. Notes: 1 "Rock or metal, and the liquid one" · 2 "Solid or liquid" · 3 "All about each layer". First question: `s54-sort` with the inner core.

## 8. Stage 55: The Earth's plates

`{ id: 'plates', name: "The Earth's plates", skill: 'Inside the Earth', line: 'The outside of the Earth is a giant jigsaw.' }`

**Picture list:** `earth-flat` with the plate edges; the globe with the plate edges; one plate lifted a little out of the map.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The globe. Plate edges draw themselves on it | "The outside of the Earth is broken into huge pieces." |
| 2 | It opens out into `earth-flat`. Tag "plate" on a big plate | "It is like a jigsaw. The pieces are called plates." |
| 3 | One plate with land and sea lifts a little and lies down again | "A plate can have land and sea on it." |
| 4 | An edge glows. Tag "plate edge" | "This is a plate edge. Two plates meet here." |
| 5 | A paper hand with a nail that grows, and beside it a plate that moves as far. Time bar, "1 year" | "Plates move as slowly as your fingernails grow." |
| 6 | A ruler beside both | "That is only a few centimetres in a year." |
| 7 | Time bar, "millions of years". South America and Africa lie together, then drift apart | "But in millions of years, they move a very long way." |
| 8 | The hand presses "let time go by" | "I let time go by. The plates move a little." |

**First go:** `earth-flat`. "Tap a plate edge." "Yes! Two plates meet here."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s55-edge` | 1 | find it: rings on the map | Tap a plate edge. | a ring on an edge | rings in the middle of a plate, one of them on a coast from step 2 | "Two plates meet there." | "Yes! Two plates meet here." |
| `s55-name` | 1 | say its name; one piece lifted | What is this piece called? | a plate | a layer, a zone | "The Earth's outside is broken into these." | "Yes! A plate." |
| `s55-fast` | 1 | pick a picture | How fast do plates move? | a fingernail growing | a leaf blowing in the wind, a car driving | "They are very, very slow." | "Yes! As slow as a fingernail grows." |
| `s55-year` | 2 | say its name | How far does a plate move in one year? | a few centimetres | a few metres, a few kilometres | "Think of a fingernail." | "Yes! Only a few centimetres." |
| `s55-on` | 2 | say its name; a plate with both is lifted | What is on this plate? | land and sea | only land, only sea | "Look at the whole piece." | "Yes! Land and sea." |
| `s55-order` | 3 | put in order: joined, a narrow sea, a wide sea | Put them in order. Start with the oldest. | joined, narrow sea, wide sea | | "Long ago the two lands were together." | "Yes! They moved apart." |

A coast is not a plate edge just because it is a coast: that is what the wrong ring is for. Use only coasts far from an edge, such as the east of South America, the UK and the west of Africa. Notes: 1 "Plates and their edges" · 2 "How far, and what is on them" · 3 "Millions of years". First question: `s55-edge`.

## 9. Stage 56: Making mountains

`{ id: 'fold-mountains', name: 'Making mountains', skill: 'Inside the Earth', line: 'Push two plates together and see what the rock does.' }`

**Picture list:** three blocks with different layer colours: grey and cream, red and sand, dark and green-grey. For real mountains: `uplands`, `high-rock`, `fold-range`.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `earth-flat`. An edge glows, the view goes in, and the block opens | "Here two plates meet. Each has layers of rock." |
| 2 | The hand pushes the right plate. The layers bend a little | "I push the plates together." |
| 3 | The layers fold and rise. Time bar, "millions of years" | "The rock can't go on. It folds up." |
| 4 | High folded mountains with snow | "Now there are high mountains." |
| 5 | The view goes close to the folded layers | "You can see the folds in the rock." |
| 6 | A shell fossil near the top lifts out and goes back | "This rock was once under the sea. It was pushed up here." |
| 7 | The block is flat again. The hand pulls the plates apart. A gap opens | "If they move apart, no mountains fold up." |
| 8 | The hand pushes them together | "I want fold mountains. I push them together." |

**First go:** a flat block. "Make mountains." "Yes! The rock folded up."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s56-make` | 1 | make it: push | Make the rock fold. | plates pushed together | pulled apart | "Push them against each other." | "Yes! The rock folded up." |
| `s56-folded` | 1 | pick a picture: close-ups of layered rock | Which rock was pushed and folded? | bent layers | flat layers, one solid rock with no layers | "Look for the bends." | "Yes! These layers are folded." |
| `s56-order` | 2 | put in order | Put them in order. Start at the beginning. | flat layers, small folds, high mountains | | "First the layers are flat." | "Yes! The rock folded higher and higher." |
| `s56-how` | 2 | say its name; `fold-range` | How were these mountains made? | Two plates pushed together. | Two plates moved apart. · The wind blew. | "Look at the folds." | "Yes! Two plates pushed together." |
| `s56-long` | 2 | say its name | How long does it take to make mountains like these? | millions of years | one year, one hundred years | "Plates are as slow as fingernails." | "Yes! Millions of years." |
| `s56-shell` | 3 | say its name; the fossil at the top of a mountain | Why is there a seashell fossil up here? | The rock was once under the sea. | Seashells grow on mountains. · The wind made it. | "The rock was pushed up." | "Yes! It was once under the sea." |

In `s56-make` the two plates start together, and he moves the right one or the left one, changing each time. After every make comes `s56-folded`, in every step, because two makes in a row could be answered without looking. Never use layers that only slope as a wrong answer: they have been pushed too. Notes: 1 "Push, and find the folds" · 2 "How, and how long" · 3 "The shell on the mountain". First question: `s56-make`.

## 10. Stage 57: Inside a volcano

`{ id: 'volcano-inside', name: 'Inside a volcano', skill: 'Volcanoes and earthquakes', line: 'Open a volcano and look inside.' }`

**Picture list:** `volcano-a`, steep and pointed; `volcano-b`, wide and low; both closed and open, and `volcano-b` also flipped. The crater is empty in all of them, so no lava lies in it. In the open ones the magma lies in a space under the ground and never reaches the bottom edge of the picture.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `volcano-a`, closed and still | "This is a volcano." |
| 2 | The hand lifts the front half off. It stays beside it, then fades | "I open it. Now we can see inside." |
| 3 | The space under the ground glows. Tag "magma" | "Deep down is magma. Magma is hot, melted rock." |
| 4 | The pipe glows. Tag "vent" | "The magma comes up the vent." |
| 5 | The bowl at the top glows. Tag "crater" | "The hole at the top is the crater." |
| 6 | A slow red stream on the side glows. Tag "lava" | "When it comes out, we call it lava." |
| 7 | The cut Earth, small. A spot near the top of the mantle glows. The core stays dark | "Magma comes from near the top of the mantle, not from the core." |
| 8 | The volcano again. The hand taps the magma | "Melted rock under the ground. I tap the magma." |

**First go:** magma or crater. "Tap the magma." "Yes! Magma is under the ground."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s57-find` | 1 | find it | Tap the magma. · Tap the vent. · Tap the crater. · Tap the lava. | that part | the other parts | "It is under the ground." · "It is the pipe in the middle." · "It is the hole at the top." · "It is outside, on the side." | "Yes! The magma." · "Yes! The vent." · "Yes! The crater." · "Yes! The lava." |
| `s57-inout` | 1 | say its name; the melted rock glows, once inside, once outside | What is the melted rock called here? | magma · lava | the other | "It is still under the ground." · "It has come out." | "Yes! Under the ground it is magma." · "Yes! Outside it is lava." |
| `s57-which` | 2 | pick a picture: mountains cut open | Which one is a volcano? | `volcano-a` or `volcano-b`, open, with no lava on the outside | a mountain with folded layers, a mountain of solid rock | "Look for a vent inside." | "Yes! It has a vent and magma." |
| `s57-from` | 3 | pick a place: rings on the cut Earth | Where does magma come from? | a ring near the top of the mantle | outer core, inner core | "It isn't from the core." | "Yes! Near the top of the mantle." |
| `s57-label` | 3 | label it, four tags | Put the names on. | each on its part | the rest | the tip from `s57-find` | "Yes! The vent." (and so on) |

The magma in the vent is magma too: a tap on it counts for "magma" and for "vent". Where two rings are used, the one for the vent is halfway up, and the one for magma is on the space below. In `s57-which` the right mountain isn't always the pointed one. Notes: 1 "Find the parts" · 2 "Which one is a volcano?" · 3 "The names, and where magma comes from". First question: `s57-find` with the magma.

## 11. Stage 58: A volcano erupts

`{ id: 'eruption', name: 'A volcano erupts', skill: 'Volcanoes and earthquakes', line: 'Let it happen one step at a time.', noJump: true }`

**Picture list:** `volcano-a` and `volcano-b`, open; close-ups of the same moments.

**Nothing moves until he presses,** and each press shows one thing. The lava flows slowly, with one low, soft sound. No red flashes.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The open volcano, quiet | "A volcano can be quiet for hundreds of years." |
| 2 | The hand presses. The magma rises | "First, the magma rises up the vent." |
| 3 | It comes out at the crater and runs down. A grey ash cloud goes up slowly | "Then it comes out. This is an eruption." |
| 4 | The lava runs down slowly | "Now it is lava. It is very hot." |
| 5 | The lava turns dark and stops. Time bar, "days and weeks" | "The lava cools down. It turns into solid rock." |
| 6 | The cut side shows a new layer on the old ones | "The volcano has grown. It is made of layers of old lava and ash." |
| 7 | The map, the UK pin | "There are no active volcanoes in the UK." |
| 8 | Three pictures. The hand puts "magma rises" first | "What comes first? The magma rises." |

**First go:** two pictures, magma rising and lava flowing. "What happens first?" "Yes! First the magma rises."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s58-next` | 1 | pick a picture; the moment before is shown large | quiet: The eruption starts. What happens first? · magma rising: What happens next in this eruption? · lava flowing: The lava stops. What happens to it? | the magma rises · lava comes out · it cools into dark rock | lava flowing, cooled lava · the quiet volcano, cooled lava · the lava runs back up, the lava turns into blue water | "It comes up from below." · "It gets to the top." · "Hot things cool down." | "Yes! The magma rises." · "Yes! Lava comes out." · "Yes! It cools into rock." |
| `s58-word` | 1 | say its name; lava flowing out of the crater | What is this called? | an eruption | an earthquake, a climate | "The volcano erupts." | "Yes! An eruption." |
| `s58-order` | 2 | put in order | Put them in order. Start at the beginning. | magma rises, lava comes out, lava cools into rock | | "It starts under the ground." | "Yes! Up, out, then cool." |
| `s58-cool` | 2 | say its name; the dark, cooled flow | The lava has cooled. What is it now? | solid rock | liquid rock, water | "It has stopped flowing." | "Yes! It is solid rock." |
| `s58-made` | 3 | say its name; the cut side, large | What is this volcano made of? | layers of old lava and ash | layers of folded rock, a heap of sand | "It grew each time it erupted." | "Yes! Old lava and ash." |

The wrong answers in the last one can't happen, on purpose: a real volcano can go quiet or send up more magma, so neither may be offered there. `s58-next` after "lava has cooled" is never asked. A tapped picture plays once, large. Notes: 1 "What happens next" · 2 "The whole order" · 3 "How a volcano grows". First question: `s58-next` after magma rising.

## 12. Stage 59: Earthquakes

`{ id: 'earthquakes', name: 'Earthquakes', skill: 'Volcanoes and earthquakes', line: 'Find out why the ground shakes.' }`

**Picture list:** the block with a stone path across the edge; with a wooden fence across it; with a row of bushes across it. **The path, fence or row shows what the plates are doing:** straight at the start, bent when they are stuck, broken and moved along after the slip. The plates slide past each other here.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The block from a little above. The path goes straight across the edge | "Two plates meet here. A path goes across." |
| 2 | The hand pushes one plate along. The edge stays stuck and the path bends | "The plates push, but the edge is stuck." |
| 3 | The hand pushes more. The path bends more | "The push gets bigger and bigger." |
| 4 | The plates slip. One small shake. The path is broken | "Then they slip. The ground shakes." |
| 5 | Tag "earthquake" | "This is an earthquake." |
| 6 | Rings spread from the place of the slip and get weaker | "It shakes most near the slip." |
| 7 | Still again | "Most earthquakes are too small to feel." |
| 8 | Two pictures, bent and broken. The hand taps the broken one | "Which plates have slipped? These. The path is broken." |

**First go:** a bent path and a broken one. "Which plates have slipped?" "Yes! The path is broken here."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s59-slipped` | 1 | pick a picture | Which plates have slipped? | broken | bent, straight | "Look for the break." | "Yes! They have slipped." |
| `s59-stuck` | 1 | pick a picture | Which plates are pushing, but are still stuck? | bent | broken, straight | "Look for the bend." | "Yes! They are pushing, but stuck." |
| `s59-word` | 1 | say its name; the slip plays once | The ground shakes. What is it called? | an earthquake | an eruption, a storm | "Two plates slipped." | "Yes! An earthquake." |
| `s59-order` | 2 | put in order | Put them in order. Start at the beginning. | straight, bent, broken | | "First the path is straight." | "Yes! Push, stick, slip." |
| `s59-why` | 2 | say its name; the slip plays once | Why did the ground shake? | The plates slipped. | It rained a lot. · The wind was strong. | "Look at the broken path." | "Yes! The plates slipped." |
| `s59-most` | 3 | pick a place: rings near the slip and far from it, all the same size | Where does the ground shake the most? | near the slip | halfway, far away | "The rings get weaker as they spread." | "Yes! It shakes most near the slip." |

In `s59-slipped` and `s59-stuck` the pictures come from different lists, a path beside a fence, so he looks at bent or broken and not at the thing. Notes: 1 "Stuck or slipped" · 2 "In order, and why" · 3 "Where it shakes most". First question: `s59-stuck`.

## 13. Stage 60: Where earthquakes and volcanoes are

`{ id: 'where-they-are', name: 'Where earthquakes and volcanoes are', skill: 'Volcanoes and earthquakes', line: 'Find the pattern on the map.', noJump: true }`

**Picture list:** `earth-flat` and the globe turned to two sides. Earthquakes are **round dots**, volcanoes are **small triangles**, plate edges are **lines**. Never colour alone.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `earth-flat`, plain. Dots appear, a few, then many | "Each dot is a big earthquake." |
| 2 | They all stay | "Can you see lines of dots?" |
| 3 | The plate edges draw themselves along the dots | "Here are the plate edges. Most of the dots are near them." |
| 4 | Triangles appear | "The triangles are volcanoes. Most are near an edge too." |
| 5 | One volcano far from an edge glows | "Most, but not all." |
| 6 | The view goes to the UK pin. No dots, no edge near | "The UK is far from a plate edge." |
| 7 | A few very tiny dots on the UK | "It has earthquakes, but nearly all of them are small." |
| 8 | Lines and dots go. Two rings. The hand taps the ring on the edge | "Where are there more big earthquakes? Near the edge." |

**First go:** lines shown, two rings. "Where are there more big earthquakes?" "Yes! Near a plate edge."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s60-more` | 1 | pick a place: rings; lines shown, dots hidden until he has answered | Where are there more big earthquakes? | near list | far list | "Look for a plate edge." | "Yes! Near a plate edge." |
| `s60-near` | 1 | say its name; one ring, lines shown | Is this place near a plate edge? | near list: yes, near an edge · far list: no, far from an edge | the other | "Look for the lines." | "Yes! It is near an edge." · "Yes! It is far from an edge." |
| `s60-hidden` | 2 | pick a place: dots shown, lines hidden | Where is a plate edge? | a ring on a long line of dots | rings with no dots near | "Follow the dots." | "Yes! The dots show the edge." |
| `s60-uk` | 2 | say its name; the UK pin, lines shown | Why does the UK have so few big earthquakes? | It is far from a plate edge. | It is an island. · It rains a lot. | "Look for the nearest line." | "Yes! It is far from a plate edge." |
| `s60-volcano` | 3 | say its name; triangles and lines shown | Where are most volcanoes? | near plate edges | in the middle of plates, near the Poles | "Look at the triangles and the lines." | "Yes! Most are near plate edges." |

| List | Places |
|---|---|
| near | Japan · Iceland · the west coast of South America · New Zealand · Indonesia |
| far | the UK · the middle of Australia · the east of South America · the west of Africa · the middle of Canada |

The names in the list are for you, not for the app. He isn't asked for a country. Notes: 1 "Near or far from an edge" · 2 "Find the hidden edge" · 3 "Volcanoes too". First question: `s60-more`.

## 14. The game: Earth explorer

After stage 60. A treat: no timer, no score, nothing sent to `Stars` or the ladder. A round paper capsule goes down through the Earth.

1. "This is pretend. Nobody can really go there." The capsule stands on the grass by the red-roofed house. The tall picture is `ground` first, then the layers below it.
2. At each layer it stops at a round door with the question "Where are we?" and three names. The right name opens the door. A wrong one wobbles, and after two the right one glows.
3. In each layer he does one small thing by tap or drag, then the capsule goes on:
   - crust: he shines the lamp on a fossil
   - mantle: he presses the time bar, and the rock creeps
   - outer core: he stirs the liquid metal with his finger, and it swirls
   - inner core: he knocks on it. One clear metal note. "It is solid."
4. A thermometer beside the capsule climbs all the way down. It has no numbers.
5. "You went to the middle of the Earth. Now back up." The capsule goes up the same way, past the four names, and out into the sunshine. "Well done." Then "Home" and "Next".

If he does nothing for 12 seconds, the line is said again and the door pulses. A second game asks the names on the way up as well.

**Phase 11 ends here.** Do section 21, commit, push, and go on.

---

# Phase 12: climate

## 15. Stage 61: Weather and climate

`{ id: 'weather-climate', name: 'Weather and climate', skill: 'Climate', line: 'What is today like, and what is it usually like?' }`

**Picture list:** `land-desert`, `land-rainforest`, `land-ice`, `world`, and from section 20 `desert-rock`. **The year strip** is a row of 12 small squares, one for each month. A square shows a sun for a dry month, drops for a rainy month, or flakes for a freezing month.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `world` in the rain | "Today it is raining. That is the weather." |
| 2 | Day cards fall one by one: rain, sun, wind | "The weather can change every day." |
| 3 | `land-desert`. A cloud comes, and it rains for a moment | "Look! Today it rains in the desert." |
| 4 | The cloud goes. Days go by quickly, all dry. The year strip fills with suns | "But nearly every other day is dry." |
| 5 | More year strips pile up behind it | "It is like this year after year." |
| 6 | Tag "climate" on the pile | "What a place is usually like, over many years, is its climate." |
| 7 | One day card beside the pile of strips | "One day is weather. Many years is climate." |
| 8 | Two trays. The hand puts "It is raining today." in "weather" | "It is raining today. That is weather." |

**First go:** "It is raining today." Trays "weather" and "climate". "Yes! That is weather."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s61-sort` | 1 | sort it, trays "weather" and "climate"; the line is read aloud over its place | the lines below | by its list | the other tray | "This is only a short time." · "This is about many years." | "Yes! That is weather." · "Yes! That is climate." |
| `s61-today` | 2 | say its name; today's picture large, the year strip small under it | It is raining in the desert today. What is the climate here? · The Sun is shining in the rainforest today. What is the climate here? | very dry · hot and wet | hot and wet, icy cold · very dry, icy cold | "Look at the whole year." | "Yes! The desert is very dry." · "Yes! The rainforest is hot and wet." |
| `s61-strip` | 2 | pick a picture: year strips; the place shown large | Which year belongs to this place? | desert: 12 suns, one with a few drops · rainforest: 12 with drops · land of ice: 12 with flakes | the other two | "It hardly ever rains there." · "It rains there all year." · "It is icy all year." | "Yes! Dry nearly all year." · "Yes! Rain all year." · "Yes! Icy all year." |
| `s61-long` | 3 | say its name | How long do we watch the weather to know the climate? | many years | one day, one week | "Climate is what it is usually like." | "Yes! Many years." |

| Step | weather | climate |
|---|---|---|
| 1 | "It is raining today." · "There is a storm this afternoon." | "It hardly ever rains here." · "It is hot here all year, every year." |
| 2 | "It was windy yesterday." · "The fog has gone now." | "The winters here are usually cold." · "It rains here in most months." |
| 3 | "Look, it is snowing!" · "It is very hot this morning." | "The summers here are usually warm." · "Snow lies here all year, every year." |

Each line stands over a place where it is true. Show no strip and no day card with `s61-sort`, because they would give it away. Notes: 1 "One day, or many years" · 2 "Today isn't the climate" · 3 "How long we watch". First question: `s61-sort` with "It hardly ever rains here."

## 16. Stage 62: Climate zones

`{ id: 'climate-zones', name: 'Climate zones', skill: 'Climate', line: 'Carry a thermometer round the Earth.' }`

**Picture list:** `earth-flat` with the four zones; the globe with the zones. Places: `land-rainforest` for tropical, `land-desert` and `desert-rock` for dry, `land-ice` for polar, `world` and `flood-land` for temperate (not `uplands`, because of its snowy mountain).

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The globe opens out into `earth-flat`. The Equator draws itself | "This is the whole Earth, opened out flat." |
| 2 | The tropical zone draws on, with its leaves. Tag | "Near the Equator it is tropical. It is hot all year, and it rains a lot." |
| 3 | The polar zone at the top and bottom, with its flakes. Tag | "Near the Poles it is polar. It is very cold." |
| 4 | The temperate zone, with its wavy lines. Tag. The house pin | "In between it is temperate. We live here. Not too hot, not too cold." |
| 5 | The dry zone, with its dots. Tag | "Some places are very dry. Deserts are here." |
| 6 | A white mountain mark near the Equator. `snow-peak` opens from it | "High mountains are cold too, even near the Equator." |
| 7 | The hand carries the thermometer from the Equator to the North Pole. It falls all the way | "I carry the thermometer to the Pole. It gets colder." |
| 8 | The hand taps the polar zone | "Which zone is very cold? The polar zone." |

**First go:** polar or tropical. "Tap the polar zone." "Yes! It is very cold there."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s62-find` | 1 | find it; step 1 without the dry zone | Tap the tropical zone. · Tap the polar zone. · Tap the temperate zone. · Tap the dry zone. | any part of that zone | the other zones | "It is near the Equator." · "It is near the Poles." · "The UK is in it." · "It has deserts." | "Yes! The tropical zone." (and so on) |
| `s62-carry` | 1 | make it: carry, to a ring | Find a place that is hot all year. · Find a place that is very cold. | a ring in the tropical zone · in the polar zone | a ring in the polar or temperate zone · in the tropical or temperate zone | "Go near the Equator." · "Go near a Pole." | "Yes! It is hot all year here." · "Yes! It is very cold here." |
| `s62-uk` | 1 | say its name; the house pin | Which climate zone is the UK in? | temperate | polar, tropical | "It is not too hot and not too cold." | "Yes! The UK is temperate." |
| `s62-place` | 2 | say its name; a place, large | What is the climate here? | by its picture: tropical · dry · polar · temperate | the other names | "Hot, with lots of rain." · "Hardly any rain." · "Ice all year." · "Not too hot, not too cold." | "Yes! Tropical." · "Yes! Dry." · "Yes! Polar." · "Yes! Temperate." |
| `s62-snow` | 3 | say its name; `snow-peak` with its spot on the map near the Equator | Why is there snow on this mountain? | It is very high. | It is near a Pole. · It is a volcano. | "Look where it is on the map." | "Yes! High places are cold." |
| `s62-label` | 3 | label it, four tags | Put the names on. | each on its zone | the rest | the tip from `s62-find` | "Yes! The dry zone." (and so on) |

The temperate rings are on the UK, New Zealand and the like, never close to the tropical zone. Never put a ring in the dry zone in `s62-carry`: many deserts are hot nearly all year too. The thermometer stays covered by a small paper flap until he lets go. After two makes comes `s62-uk`, and from step 2 `s62-uk` and `s62-place` in turn. The thermometer keeps its marks 0, 10, 20 and 30. At the Poles it sinks below the lowest mark, and no number is said. Notes: 1 "Hot, cold and in between" · 2 "The dry zone, and what each is like" · 3 "The names, and the snowy mountain". First question: `s62-find` with tropical.

## 17. Stage 63: What grows where

`{ id: 'what-grows-where', name: 'What grows where', skill: 'Climate', line: 'Give the land a climate and see what grows.', noJump: true }`

**Picture list:** rainforest: `land-rainforest`, `rainforest-top` · desert: `land-desert`, `desert-rock` · grassland: `grassland`, `prairie` · tundra: `tundra`, `tundra-hills`. Every one also flipped.

**The climate tiles.** Four round tiles, each with a thermometer and a small year strip, no words: hot, drops in all 12 squares · hot, suns in 11 squares and a few drops in one · warm, drops in 5 squares and suns in 7 · very cold, flakes in 9 squares and suns in 3. **`bare-land`** is empty brown land.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `bare-land` lifts off the map and grows | "This land is empty. What will grow here?" |
| 2 | The hand puts the hot, rainy tile on it. Time bar, "many years". A rainforest grows | "Hot, with rain all year. A rainforest grows." |
| 3 | Empty again. The hot, dry tile | "Hot, with hardly any rain. It is a desert. Only a few plants grow." |
| 4 | The third tile | "Some rain, but not enough for a forest. It is grassland." |
| 5 | The cold tile | "Very cold. This is tundra. It is too cold for most trees." |
| 6 | The desert again. A cactus lifts out and goes back | "This cactus keeps water in its thick stem." |
| 7 | `earth-flat` with the zones. The four pictures land on their places | "Different climates have different plants." |
| 8 | `bare-land`. The hand carries the hot, rainy tile | "I want a rainforest. I choose hot, with lots of rain." |

**First go:** two tiles, hot and rainy, very cold. "Make a rainforest grow." "Yes! Hot, with lots of rain."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s63-make` | 1 | make it: carry a tile | Make a rainforest. · Make a desert. · Make tundra. · Make grassland. (grassland from step 2) | its tile | the other tiles; never the grassland tile beside the rainforest's before step 3 | "It needs lots of rain and heat." · "It hardly ever rains there." · "It is very cold there." · "It needs some rain, not a lot." | "Yes! A rainforest." · "Yes! A desert." · "Yes! Tundra." · "Yes! Grassland." |
| `s63-tap` | 1 | pick a picture | Tap the rainforest. · Tap the desert. · Tap the grassland. · Tap the tundra. | that place | the other places; grassland only from step 2 | "It is full of tall trees." · "It is dry and has few plants." · "It is covered in long grass." · "The plants are low, and it is cold." | "Yes! The rainforest." (and so on) |
| `s63-plant` | 2 | pick a picture: plants, all the same size; the climate tile is shown large, and the place opens only after his answer | Which plant grows in this climate? | rainforest: the tall tree · desert: the cactus · tundra: the low tundra plant | the other two | "It is hot, and it rains all year." · "It hardly ever rains." · "It is very cold nearly all year." | "Yes! The tall tree." · "Yes! The cactus." · "Yes! The low tundra plant." |
| `s63-why` | 3 | say its name | Why do so few trees grow in the tundra? · Why does the cactus keep water in its stem? | It is too cold. · It hardly ever rains. | It is too hot. · It rains too much. — It rains every day. · It is always cold. | "Look at the snow." · "Think of the desert." | "Yes! It is too cold for most trees." · "Yes! It has to save water." |
| `s63-where` | 3 | put it back: rings on `earth-flat` with the zones | Where does the rainforest go? · Where does the desert go? · Where does the tundra go? | a ring near the Equator in the Amazon · in the Sahara · on the far north coast | the other two rings | "It is hot and wet near the Equator." · "Look for the dry zone." · "It is very cold near the Pole." | "Yes! Near the Equator." · "Yes! In the dry zone." · "Yes! In the far north." |

Grassland is never asked in `s63-plant` or `s63-where`, because grass grows in many places. In `s63-plant` the place stays hidden until he has answered: its picture would show the plant, and he would only match shapes. After two makes comes `s63-tap`, and from step 2 `s63-tap` and `s63-plant` in turn. Notes: 1 "Three places" · 2 "Grassland too, and the plants" · 3 "Why, and where on the Earth". First question: `s63-make` with the desert.

## 18. The game: What is it? The whole world

After stage 63. The same game as What is it? in stage 41, with the same rules, code and look (`SCRIPT-4.md` section 15) and a new list. Six rounds, never the same thing twice. "You found them all. Well done."

| It is | Clue 1 | Clue 2 | Clue 3 | Stand beside it |
|---|---|---|---|---|
| the crust | "It is a layer of the Earth." | "It is thin." | "We live on it." | the mantle, the inner core |
| the mantle | "It is a layer of the Earth." | "It is hot, solid rock." | "It is the thickest layer." | the outer core, the inner core |
| the outer core | "It is a layer of the Earth." | "It is metal." | "It is liquid." | the inner core, the mantle |
| lava | "It is very hot." | "It was under the ground." | "It runs down a volcano." | a river, the Sun |
| a fold mountain | "It is very high." | "It took millions of years." | "Two plates pushed it up." | a volcano, a cloud |
| the Moon | "It is a ball." | "It makes no light of its own." | "It goes round the Earth." | the Sun, the Earth |
| a meander | "It is part of a river." | "The outside wears away." | "It is a big bend." | a waterfall, a river mouth |
| a rainforest | "It is hot there." | "It rains there all year." | "It is full of tall trees." | a desert, tundra |
| a desert | "It is a place on the Earth." | "Only a few plants grow there." | "It hardly ever rains there." | a rainforest, grassland |
| tundra | "It is a place on the Earth." | "The plants there are low." | "It is too cold for most trees." | grassland, a rainforest |

The layers glow one at a time in three small cut Earths, so each piece is the same size.

## 19. The ending: the whole Earth

It plays once, the first time stage 63 is finished, before the game is offered. About 30 seconds, no questions, no buttons but "Skip". It uses only pictures that are already in the app, each melting into the next. A "Watch the ending again" button stays on stage 63's page.

| # | What moves | Voice |
|---|---|---|
| 1 | `world`, in sunshine. Rain comes and goes. A rainbow | "You started here, with the Sun, the clouds and the rain." |
| 2 | The four gardens, one after another | "You saw the seasons go by." |
| 3 | A drop goes from the sea to the cloud and down the long river | "You went with the water, all the way round." |
| 4 | The Earth turns in space, the Moon goes round it | "You turned the Earth, and made day and night." |
| 5 | The cut Earth. Then the volcano, quiet | "You looked right inside it." |
| 6 | Back to `world`. The red-roofed house. Evening, then stars | "This is our living Earth. You know it so well now. Well done." |

Then the star he has earned, as after any stage. Nothing extra is sent to `Stars`.

## 20. The pictures

Rules as before: no text, faces, people or animals; places under 400 KB, pieces under 80 KB, `.webp` in `art/`, a flat background colour that no piece on the sheet contains. Match `art-brief/world-approved.jpg`. Reuse first: `globe`, `world`, `ground`, `uplands`, `high-rock`, `land-rainforest`, `land-desert`, `land-ice`, the gardens, `long-river`, `earth-top`, `sun`, `moon`, `fossil`, `house-pin`, thermometer, time bar. **Open every new piece on its real background in the app and look at its edges.**

**Made from real maps, not from imagination,** with a small script in `art-brief/`, as you did for `earth-top`:

- `earth-flat` (2:1, with rounded sides, transparent outside): the whole Earth from Natural Earth's coastlines in a map shape such as Robinson or Natural Earth, with 0° in the middle. Colours, paper texture and shadow like `globe`.
- **Plate edges:** from Peter Bird's plate boundary data (PB2002). Draw the 7 biggest plates and the bigger middle ones. Leave the tiny ones out.
- **Earthquakes and volcanoes:** real positions. Earthquakes of magnitude 6.5 and over from the USGS catalogue, thinned to about 250 dots. About 60 volcanoes from the Smithsonian list, with Hawaii as the one far from an edge.
- **Zones:** from a Köppen-Geiger climate map, made simple and smooth. A is tropical, B is dry, C and D are temperate, E is polar. Fill in tiny spots.
- **South America and Africa** in `s55-order`: their real outlines from the same map, moved together so the coasts fit.
- Write where each came from in `art-brief/CREDITS.md`. If you can't download one of them, tell Kas. Don't draw it from memory.

**Places** (3:2)

- `earth-cut` (1:1, transparent outside): "A paper globe with blue card sea and green land, seen from the front. A quarter of the front is cut out, so four round layers show inside, one round the other: a very thin outside, a very thick second layer, a third layer, and a ball in the middle. Thick card, soft shadows between the layers." In two colour sets for the inside: orange, yellow and cream; and dark red, copper and silver-grey. The second layer always has a rocky paper texture, the core parts a smooth, shiny one.
- `earth-half` (1:1): the same Earth cut in half, seen a little from the side. The same two sets.
- Four round close-ups: hard grey rock · solid glowing rock with no gaps · shiny liquid metal with soft swirls · a solid shiny metal ball.
- `volcano-a`: "A tall pointed volcano of layered dark grey and brown card, green land and a lake far around it, pale sky. A round bowl at the top. Quiet, no smoke. No houses." And the same volcano cut open from the front: layers inside, one pipe from the top down to a round space filled with orange-red, all of it well above the bottom edge.
- `volcano-b`: "A very wide, low volcano like an upturned plate, dark rock, blue sea behind it." Closed and cut open the same way.
- `fold-range`: "High snowy mountains cut open at the front, so big wavy folded rock layers show inside. Grey and cream card. Green hills far below."
- `snow-peak`: "One very high, wide mountain with snow only at the top, standing in warm yellow grassland with a few flat-topped trees. Bright sun."
- `rainforest-top`: "A rainforest seen from a little above: a thick roof of many round green tree tops, a few taller trees, light mist, a brown river far away."
- `desert-rock`: "A dry stony desert with red flat-topped rocks and two tall cactuses. Clear blue sky."
- `grassland`: "Wide golden grassland to the horizon with three single flat-topped trees far apart."
- `prairie`: "Wide green-gold grassland with low rolling hills, long grass in front, no trees."
- `tundra`: "Flat cold land with low red, brown and green plants and moss, small ponds, a few patches of snow, no trees. Pale sky."
- `tundra-hills`: "Low bare hills with snow on top, low plants and grey stones in front, no trees."
- `bare-land`: "Empty flat brown earth to the horizon, a few small stones, nothing growing, plain pale sky."

**Sheets**

- `sheet-blocks`, 3 across: the three sets of rock layers for the block, each a long flat strip of five layers, straight and level. The app bends and folds them.
- `sheet-across`, 3 across: a stone path · a wooden fence · a row of bushes, each long and straight, seen from a little above.
- `sheet-speed`, 2 across: a paper hand, the thumbnail clearly to be seen · a small red car. The leaf is `leaf`.
- `sheet-plants`, 3 across: a very tall rainforest tree with big leaves · a cactus with a thick stem · a low woolly tundra plant with small flowers. The same size on the page.
- `sheet-capsule`, 2 across: a round paper capsule with a window and a lamp · a round door.

The app draws the folds, lava, ash, shake rings, map lines, dots, triangles, zone patterns, tiles, strips, rings, arrows, tags and bars. Lava and folds must follow the shape that is really in each painting.

**Show Kas `earth-cut`, `volcano-a` open, `earth-flat` with its zones, and `tundra` in the chat when they are ready, and carry on without waiting.** If he wants one changed, change it then.

## 21. Before you hand it back

After each phase:

- `check-game` passes. `check-all` will only say that the new stages aren't in `kit/curriculum.js` yet, because Claude adds them.
- Every new question seen once at 1366×650, with one wrong answer for each kind and one full set of misses in each stage. Both games played to the end, once by drag and once by tap. The ending watched once.
- **Twelve questions in a row in stages 54, 58 and 63, watching only the joins.** The last picture stays until the next is ready. Nothing flashes back to the main world.
- **Each stage looked at with your own eyes** at 1366×650 and 820×1180, with the five checks in `LEARNED.md`. Say every wrong answer aloud as if it were right. If it could be, tell Kas.
- **The map:** the UK pin is on the UK. Near rings are on an edge and far rings aren't. Each zone ring lies well inside its zone. The Sahara is dry, the Amazon tropical, the UK temperate, Antarctica polar.
- On an upright tablet the crust, the vent and the crater can be tapped easily, and all four tags fit clear of each other.
- Tags clear of arrows and rings, on both sizes, before and after a tap. The answer card covers nothing he needs, in every picture of the list.
- One play in calm mode: no shake, the folding and the eruption as still pictures that melt. One play with sound off and no speech voice.
- The folding, the lava and the map with all its dots at 4 times slowed CPU: they stay smooth enough to follow.
- The page is never wider than the window.
- A saved game at stage 52 goes on to stage 53. Then one question in stages 23, 24, 42 and 52, and one round of the old What is it? Don't test the older stages again.

At the end, go through this script section by section and check that every part is really in the running app. Add a part called "Year 6" to `HANDOVER.md`: what passed, what you fixed, what you **didn't** test, and any fact, line or picture you aren't sure about. Then hand back your branch name and one line for each section, 6 to 19: built, changed (and how), or not done (and why). No screenshots.
