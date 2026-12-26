# Living Earth: the script for phases 4, 5 and 6

For the AI that builds this app (Kas has chosen ChatGPT). Claude wrote this script and checks the result. It carries on from `SCRIPT.md` and `SCRIPT-2.md`: the world, help, truth rules, sounds, calm mode and kinds of question there still hold.

- **Phase 4, Year 2, the land:** stages 13 to 19 and the game Mixed-up world.
- **Phase 5, Year 2, weather and places:** stages 20 to 24 and the game Weather reporter.
- **Phase 6, Year 3, under my feet and shadows:** stages 25 to 32 and the game Fossil hunter.

Finish one phase, check it, commit, push, and go straight on to the next. Each phase must work by itself, so Claude can publish it even if the next one isn't done. **Build exactly this and no more.** If something can't work, say so in your reply.

**Read `SCRIPT-MOVEMENT.md` too.** It says how the world moves, and which hand movement goes in which of these stages. Where the two disagree about movement, that one wins.

## 1. The job

- Change only `science/living-earth.html` and files inside `science/living-earth/`.
- **Stages 1 to 12 have been checked. Don't change them here** (`SCRIPT-MOVEMENT.md` changes how they move). Claude has moved every stage into one plain list, `stages.js`. Add the new stages there, in order, with the ids below. Their questions go in new files, one or two for each phase, so no file grows past about 400 lines.
- `sidetrackable: true` on every new stage. `noJump: true` where written. Stages 13 to 24 are `band: 'y2'`, stages 25 to 32 `band: 'y3'`.
- Take the number of beads from the number of lines in each scene.
- Load the pictures of a stage when that stage is near, not all at the start.
- Raise the `?v=` number in the page for every file you change.

## 2. How to read the tables

- **Shown line:** the "Right" line without "Yes!".
- **Step** is the first step a question belongs to. It stays in for the later steps.
- **Others** are the wrong choices. Step 1 uses one, step 2 uses two, step 3 uses all of them. In find it, step 3 fades nothing.
- Every "first go" is the example Ollie has just done.
- The rules about order, repeats and moving the right answer round are the ones already built.

## 3. New kinds of question

| Kind | How it works |
|---|---|
| **Label it** | One place in the picture has an empty tag on a thread. Name cards lie in the tray. He taps or drags one, and it is pinned to the tag |
| **Put it back** | One piece lies in the tray. Round pencil rings, all the same size, mark some places in the picture. He taps a ring, or drags the piece there. The piece grows into its place |
| **Test it** | He presses something first and watches what it does. Then the question comes. The press is never scored |

Find it, make it, say its name, pick a picture, sort it, put in order and fix it are used as before.

---

# Phase 4: the land (Year 2)

## 4. Places in the picture

Positions are on the 1536 × 1024 picture. Trace the outlines on `world`, as you did for the snow.

| Name | Where it is |
|---|---|
| mountain | the grey-brown peaks on the left |
| hill | the green front hill, the far green hills, and the green hill above the cliff. **Any of them is right** |
| forest | the row of trees at the foot of the mountain |
| valley | the low green land beside the river, between the hills. River and valley are never choices in the same question |
| river · lake · sea | the water, each with its own outline |
| cliff · beach · island | as painted |

New place to look from: `coast`, window 696, 464, 840, 560. It shows the cliff, the beach, the island and the sea.

The single tree, washing line and boat stay in the picture but are never an answer in this phase. The boat isn't shown when he has to tap the sea.

## 5. Stage 13: High land and low land

`{ id: 'land-words', name: 'High land and low land', skill: 'Land words', line: 'Find the hill, the mountain, the valley and the forest.' }`

**Scene** (place `world`). Each part lifts a little and its tag draws on.

| # | What moves | Voice |
|---|---|---|
| 1 | Front hill lifts | "This is a hill. It is high land." |
| 2 | Mountain lifts | "This is a mountain. It is much higher than a hill." |
| 3 | The low land by the river glows softly | "This is a valley. It is low land between hills." |
| 4 | Forest lifts | "This is a forest. It has lots of trees." |
| 5 | Ollie's hand presses the mountain | "I tap the mountain." |

**First go:** "Tap the mountain."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s13-mountain` | 1 | find it | Tap the mountain. | mountain | forest, lake, sea | "It is the highest land." | "Yes! The mountain." |
| `s13-hill` | 1 | find it | Tap a hill. | any hill | mountain, sea, forest | "It is green and round on top." | "Yes! A hill." |
| `s13-forest` | 1 | find it | Tap the forest. | forest | mountain, sea, lake | "It has lots of trees." | "Yes! The forest." |
| `s13-valley` | 2 | find it | Tap the valley. | valley | mountain, forest, sea | "It is low land between hills." | "Yes! The valley." |
| `s13-high` | 2 | say its name | Which is higher? | mountain | hill | "Look at the top of the picture." | "Yes! A mountain is higher than a hill." |

Step notes: 1 "2 things stay bright" · 2 "3 things stay bright, and the valley" · 3 "The whole picture". First question after the scene: `s13-forest`.

## 6. Stage 14: River, lake and sea

`{ id: 'water-words', name: 'River, lake and sea', skill: 'Land words', line: 'Find three kinds of water.' }`

**Scene** (place `world`)

| # | What moves | Voice |
|---|---|---|
| 1 | Small paper ripples run down the river. Tag "river" | "This is a river. The water runs downhill." |
| 2 | The ripples reach the sea | "The river runs into the sea." |
| 3 | Tag "sea". Two slow waves | "The sea is very big. Its water is salty." |
| 4 | The lake glows. Tag "lake" | "This is a lake. It has land all round it." |
| 5 | Ollie's hand presses the lake | "I tap the lake." |

**First go:** "Tap the lake."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s14-river` | 1 | find it | Tap the river. | river | lake, forest, mountain | "It is long, and it bends." | "Yes! The river." |
| `s14-lake` | 1 | find it | Tap the lake. | lake | sea, river, forest | "It has land all round it." | "Yes! The lake." |
| `s14-sea` | 1 | find it | Tap the sea. | sea | lake, river, mountain | "It is the biggest water." | "Yes! The sea." |
| `s14-salty` | 2 | say its name | Which water is salty? | sea | river, lake | "It is very big." | "Yes! The sea is salty." |
| `s14-downhill` | 2 | say its name | Which water runs downhill? | river | lake, sea | "It starts near the mountain." | "Yes! A river runs downhill." |
| `s14-round` | 3 | say its name | Which water has land all round it? | lake | river, sea | "It is in the meadow." | "Yes! A lake has land all round it." |

Step notes: 1 "2 things stay bright" · 2 "3 things stay bright, and what each water is like" · 3 "The whole picture". First question: `s14-river`.

## 7. Stage 15: Where the land meets the sea

`{ id: 'coast', name: 'Where the land meets the sea', skill: 'Land words', line: 'Find the beach, the cliff and the island.' }`

**Scene.** The view glides from `world` to `coast`.

| # | What moves | Voice |
|---|---|---|
| 1 | A soft line of light runs along the edge of the land | "This is the coast. The land meets the sea here." |
| 2 | Waves reach the beach. Tag "beach" | "This is a beach. It has sand." |
| 3 | Cliff lifts. Tag "cliff" | "This is a cliff. It is high and steep." |
| 4 | Island lifts. Tag "island" | "This is an island. It has water all round it." |
| 5 | Ollie's hand presses the cliff | "I tap the cliff." |

**First go:** "Tap the cliff."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s15-beach` | 1 | find it | Tap the beach. | beach | island, cliff, sea | "It has sand." | "Yes! The beach." |
| `s15-cliff` | 1 | find it | Tap the cliff. | cliff | island, beach, sea | "It is high and steep." | "Yes! The cliff." |
| `s15-island` | 1 | find it | Tap the island. | island | beach, cliff | "It has water all round it." | "Yes! The island." |
| `s15-water` | 2 | say its name | What has water all round it? | island | beach, cliff | "It is out in the sea." | "Yes! An island." |
| `s15-coast` | 2 | say its name | Where does the land meet the sea? | coast | forest, valley | "Think of the beach." | "Yes! At the coast." |

Step notes: 1 "2 things stay bright" · 2 "3 things stay bright, and what each one is like" · 3 "The whole picture". First question: `s15-island`.

## 8. Stage 16: Label the land

`{ id: 'label-land', name: 'Label the land', skill: 'Labelling the land', line: 'Put the names on the picture.', noJump: true }`

**Scene** (place `world`)

| # | What moves | Voice |
|---|---|---|
| 1 | Tags draw on by themselves: mountain, lake, sea | "A name goes on each place." |
| 2 | The three tags stay. An empty tag draws on by the river | "This one has no name." |
| 3 | Cards "river" and "forest" lie in the tray | "It is long, and the water runs downhill." |
| 4 | Ollie's hand takes "river" to the tag | "I put river here." |

**First go:** the same tag. Card: "What is this called?"

**Practice, label it.** Card: "What is this called?" Ids `s16-mountain`, `s16-hill`, `s16-forest`, `s16-river`, `s16-lake`, `s16-sea`, `s16-beach`, `s16-cliff`, `s16-island`. Tips are the ones from stages 13 to 15. Right: "Yes! The river." (and so on; "Yes! A hill.") Names already found in this sitting stay on the picture, at most 4 at a time.

| Step | Note | What it asks |
|---|---|---|
| 1 | 2 names to choose from | mountain, river, lake, sea, forest |
| 2 | 3 names | All nine |
| 3 | 4 names | All nine |

`coast` is used for beach, cliff and island. The hill tag is always on the front hill. First question: `s16-lake`.

## 9. Stage 17: Put the land back

`{ id: 'land-back', name: 'Put the land back', skill: 'Where things belong', line: 'Every place has its spot.', noJump: true }`

The pieces are mountain, forest, lake, island and house. The picture is `world-empty` with every other piece on top.

**Scene** (place `world`)

| # | What moves | Voice |
|---|---|---|
| 1 | The mountain lifts out and glides to the tray. Its empty place shows | "The mountain is out." |
| 2 | Two rings draw on: one at its place, one in the sea | "Where does it belong?" |
| 3 | Ollie's hand carries it back | "It belongs on the land, behind the lake." |
| 4 | The picture is whole again | "Now it is back." |

**First go:** the same. Card: "Put the mountain back."

| Id | Card says | First-miss tip | Right |
|---|---|---|---|
| `s17-mountain` | Put the mountain back. | "It is on the land, behind the lake." | "Yes! The mountain is back." |
| `s17-forest` | Put the forest back. | "It is near the mountain." | "Yes! The forest is back." |
| `s17-lake` | Put the lake back. | "It has land all round it." | "Yes! The lake is back." |
| `s17-island` | Put the island back. | "It has water all round it." | "Yes! The island is back." |
| `s17-house` | Put the house back. | "It is on the front hill." | "Yes! The house is back." |

The wrong rings are in places where that piece can't be: the sky, the sea (for land things), the meadow (for the island), or another missing piece's place.

| Step | Note | What it asks |
|---|---|---|
| 1 | 2 rings, one piece out | All five |
| 2 | 3 rings, one piece out | All five |
| 3 | 3 pieces out, 4 rings | He puts back the one that is asked for. The other two go back by themselves |

First question: `s17-island`.

## 10. Stage 18: From the side and from above

`{ id: 'from-above', name: 'From the side and from above', skill: 'Looking from above', line: 'See the world like a bird.', noJump: true }`

**Bird's view.** A paper handle on a short track lies under the picture. As it moves from "side" to "above", `world` tips back (a CSS 3D turn, about 70 degrees) and fades, while `world-above` comes up flat. In calm mode one simply fades into the other. The two words are always on the track.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `world` | "I see the land from the side." |
| 2 | Ollie's hand slides the handle | "Now I go up, like a bird." |
| 3 | `world-above` | "I see the same land from above." |
| 4 | Tag "house" | "This is the roof of the house." |
| 5 | Tag "mountain" | "This is the mountain from above." |
| 6 | The handle goes back, then up again | "The side. And above." |

**First go:** card "Slide the handle. Look from above." "Yes! You are looking from above."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s18-lake` · `s18-river` · `s18-sea` · `s18-island` | 1 | find it, above | Tap the lake. (and so on) | that place | mountain, forest, house | the tip from stage 14 or 15 | "Yes! The lake from above." |
| `s18-house` · `s18-forest` · `s18-mountain` | 2 | find it, above | Tap the house. (and so on) | that place | lake, island, sea | "You can see its red roof." · "You can see the tops of the trees." · "It is grey and brown." | "Yes! The house from above." |
| `s18-view` | 2 | say its name | Where are we looking from? | from the side, or from above | the other one | side: "I can see the sky." · above: "I can see the tops of things." | "Yes! From above." |

Step notes: 1 "2 things stay bright" · 2 "3 things stay bright, and where we look from" · 3 "The whole picture". Before every second find it question, the picture starts from the side and he slides the handle himself. That is not scored. First question: `s18-house` with the lake.

## 11. Stage 19: Fix the label

`{ id: 'land-fix', name: 'Fix the label', skill: 'Labelling the land', line: 'One name is in the wrong place. Find it.', noJump: true }`

**Scene** (place `world`)

| # | What moves | Voice |
|---|---|---|
| 1 | Tags: mountain, lake, and "sea" on the front hill | "One name is wrong." |
| 2 | Ollie's hand presses "sea" | "This is not the sea. It is a hill." |
| 3 | The tag comes off. Cards "hill" and "river" are in the tray. The hand puts "hill" on | "I put hill here." |

**First go:** the same. Card: "One name is wrong. Tap it." Then "Put it right."

| Id | Step | Wrong tag, and where it is | Cards to put it right | First-miss tip | After the tap | When it is right |
|---|---|---|---|---|---|---|
| `s19-lake` | 1 | "lake" on the forest | forest, river | "Look at the trees." | "Yes! That is not a lake." | "Yes! It is a forest." |
| `s19-river` | 1 | "river" on the mountain | mountain, valley | "Look at the highest land." | "Yes! That is not a river." | "Yes! It is a mountain." |
| `s19-forest` | 1 | "forest" on the lake | lake, hill | "Look at the water in the meadow." | "Yes! That is not a forest." | "Yes! It is a lake." |
| `s19-mountain` | 2 | "mountain" on the sea | sea, lake | "Look at the biggest water." | "Yes! That is not a mountain." | "Yes! It is the sea." |
| `s19-beach` | 2 | "beach" on the cliff (`coast`) | cliff, island | "Look at the high, steep land." | "Yes! That is not a beach." | "Yes! It is a cliff." |
| `s19-island` | 2 | "island" on the beach (`coast`) | beach, cliff | "Look at the sand." | "Yes! That is not an island." | "Yes! It is a beach." |

Step 1 shows 2 tags, step 2 shows 3, step 3 shows 4. Only the first tap is scored. Notes: "2 names" · "3 names" · "4 names". First question: `s19-forest`.

## 12. Game: Mixed-up world

Rules as for Dress the tree: no timer, no score, nothing sent to `Stars` or the ladder. Offered once stage 17 is passed. **When more than one game is open, the end card offers just one of them, in turn.** The Grown-ups panel lists them all.

- `world-empty`, with the five pieces in silly places: the lake in the sky, the house on the sea, the island on the mountain slope, the forest on the beach, the mountain (small) on the sea.
- Card: "Everything is mixed up. Put it all back." Each piece's own ring is in the picture. He picks up any piece and drops it on its ring, or taps the piece and then the ring.
- A piece on the wrong ring glides back to its silly place. "The lake doesn't go there." After two of those for one piece, its ring turns amber.
- When all five are home, the ripples run down the river and the boat sails past. "The world is back. Well done." Then "Home" and "Next".

---

# Phase 5: weather and places (Year 2)

## 13. Stage 20: Weather signs

`{ id: 'weather-signs', name: 'Weather signs', skill: 'Weather maps', line: 'Each weather has its own sign.' }`

**The weather map** is `world-above` on a sheet of paper, with three places: the **mountain**, the **house** and the **island**. **A sign** is a round cream card with the app's own piece on it: Sun, white cloud, rain cloud with drops, white cloud with flakes, wind piece.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The map | "This is a weather map." |
| 2 | The rain sign lands on the mountain. A few drops fall there | "This sign means rain." |
| 3 | The Sun sign lands on the house | "This sign means sunny." |
| 4 | The wind sign lands on the island | "This sign means windy." |
| 5 | The signs go. Rain and Sun signs lie in the tray | "It is raining at the house." |
| 6 | Ollie's hand puts the rain sign on the house | "I put the rain sign there." |

**First go:** card "It is raining at the house. Put the sign on." "Yes! Rain at the house."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s20-sunny` · `-cloudy` · `-rainy` · `-windy` · `-snowy` | 1 | say its name, one big sign on the page | What does this sign mean? | its word | as in `SCRIPT.md` section 6 | "It shows the Sun." · "It shows a plain cloud." · "It shows drops." · "It shows the wind." · "It shows snow." | "Yes! It means rainy." |
| `s20-put-rain` · `-sun` · `-snow` · `-wind` | 1 | make it, the place is ringed | It is raining on the mountain. Put the sign on. (sunny, snowing, windy; any place) | that sign | the other signs | "Find the sign with drops." · "with the Sun." · "with snow." · "with the wind." | "Yes! Rain on the mountain." |
| `s20-where` | 3 | find it, a map with 3 signs | Where is it snowing? (or raining, sunny, windy) | that place | the other places | "Look for the snow sign." | "Yes! On the mountain." |

Say "at the house", "on the mountain", "on the island". Step notes: 1 "2 signs or words" · 2 "3 signs or words" · 3 "Reading the whole map". First question: `s20-put-sun`.

## 14. Stage 21: A week of weather

`{ id: 'weather-week', name: 'A week of weather', skill: 'Weather maps', line: 'The weather changes from day to day.' }`

**The week** is a strip of five cards, Monday to Friday, each with its name and a sign. The app makes a new week for each question.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | Monday's card slides in with the Sun sign | "On Monday it was sunny." |
| 2 | Tuesday, rain | "On Tuesday it was rainy." |
| 3 | Wednesday, wind | "On Wednesday it was windy." |
| 4 | Thursday, cloud | "On Thursday it was cloudy." |
| 5 | Friday, rain | "On Friday it was rainy." |
| 6 | Nothing | "The weather changes from day to day." |
| 7 | Ollie's hand presses Wednesday | "Which day was windy? Wednesday." |

**First go:** the same week. "Which day was windy?" "Yes! Wednesday was windy."

| Id | Step | Kind | Card says | Right | First-miss tip | Right |
|---|---|---|---|---|---|---|
| `s21-day` | 1 | find it on the strip | Which day was rainy? (any weather that is there once) | that day | "Look for the rain sign." (that sign) | "Yes! Tuesday was rainy." |
| `s21-like` | 2 | say its name | What was it like on Tuesday? | its word | "Find Tuesday. Look at its sign." | "Yes! It was rainy." |
| `s21-count` | 3 | say its name: 1, 2 or 3 | How many days were rainy? | the number | "Count the rain signs." | "Yes! 2 days were rainy." |

Step 1 shows 3 days, steps 2 and 3 show 5. Notes: "3 days" · "5 days, and what each day was like" · "Counting days". "Cloudy" and "rainy" may be on the same strip, but are never both word choices. First question: `s21-day`, asking for sunny.

## 15. Stage 22: Measure the weather

`{ id: 'measure-weather', name: 'Measure the weather', skill: 'Measuring the weather', line: 'Two tools that measure the weather.', noJump: true }`

**The tools,** drawn by the app as paper (SVG): a **thermometer** with a red column, and a **rain gauge**, a clear jar with marks. They stand large in front of the front hill. No numbers.

**Scene** (place `hill`, faded behind the tools)

| # | What moves | Voice |
|---|---|---|
| 1 | The thermometer glides in. Its tag draws on | "This is a thermometer. It shows how hot or cold it is." |
| 2 | The Sun comes. The red goes up | "It gets warmer. The red goes up." |
| 3 | The Sun goes and it snows. The red goes down | "It gets colder. The red goes down." |
| 4 | The rain gauge glides in. Its tag draws on | "This is a rain gauge. It shows how much rain fell." |
| 5 | It rains. The gauge fills | "It rains. The water goes up." |
| 6 | The Sun and the snow cloud are in the tray. Ollie's hand puts up the Sun | "I want the red to go up. I pick the Sun." |

**First go:** "Make the red go up." "Yes! It is warmer."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s22-up` | 1 | make it | Make the red go up. | Sun | snow cloud | "Make it warmer." | "Yes! It is warmer." |
| `s22-down` | 1 | make it | Make the red go down. | snow cloud | Sun | "Make it colder." | "Yes! It is colder." |
| `s22-fill` | 1 | make it | Fill the rain gauge. | rain cloud | Sun, wind piece | "It needs rain." | "Yes! The rain gauge fills." |
| `s22-hot` · `s22-cold` | 2 | pick a picture: 2 thermometers | Which shows a hot day? · a cold day? | high red · low red | the other | "Hot goes up." · "Cold goes down." | "Yes! It is hot." · "Yes! It is cold." |
| `s22-more` | 2 | pick a picture: 2 or 3 gauges | Which shows the most rain? | fullest | the others | "Look for the most water." | "Yes! That is the most rain." |
| `s22-tool-heat` | 3 | say its name | What shows how hot or cold it is? | thermometer | rain gauge | "It has a red line." | "Yes! A thermometer." |
| `s22-tool-rain` | 3 | say its name | What shows how much rain fell? | rain gauge | thermometer | "The rain falls into it." | "Yes! A rain gauge." |

Step notes: 1 "Make the tools move" · 2 "Read the tools" · 3 "Name the tools". First question: `s22-fill` with the Sun.

## 16. Game: Weather reporter

Offered once stage 22 is passed. Rules as for the other games.

- The weather map and four signs in the tray. The card says one line at a time: "It will be sunny at the house." "It will rain on the mountain." "It will be windy on the island." The app picks three different kinds of weather. Snow is only ever on the mountain.
- He puts each sign on its place. That place is ringed. Another sign glides back: "Find the sign with drops." (or the tip that fits)
- After the third sign, he presses a big paper button, "Show the weather". The map tips to `world`, and the weather comes to each place in turn, 3 seconds each: the Sun over the house, rain or snow over the mountain, the boat leaning by the island.
- "That is the weather. Well done." Then "Home" and "Next".

## 17. Stage 23: The Equator and the Poles

`{ id: 'equator-poles', name: 'The Equator and the Poles', skill: 'Hot and cold places', line: 'Find the hot middle and the cold ends of the Earth.' }`

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `world` shrinks to a tiny tile and lands on the globe | "This is the Earth. It is round, like a ball." |
| 2 | A line draws itself round the middle. Tag "Equator" | "The Equator is a line on maps. You can't see it on the ground." |
| 3 | A soft warm glow along the line | "Most places near the Equator are hot." |
| 4 | The top glows cool white. Tag "North Pole" | "The North Pole is at the top. It is very cold." |
| 5 | The bottom glows. Tag "South Pole" | "The South Pole is at the bottom. It is very cold too." |
| 6 | Ollie's hand presses the North Pole | "I tap a very cold place." |

**First go:** "Tap a very cold place." Either Pole is right. "Yes! It is very cold there."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s23-equator` | 1 | find it | Tap the Equator. | the line, with a wide tap area | the Poles | "It goes round the middle." | "Yes! The Equator." |
| `s23-north` | 1 | find it | Tap the North Pole. | top | South Pole, Equator | "It is at the top." | "Yes! The North Pole." |
| `s23-south` | 1 | find it | Tap the South Pole. | bottom | North Pole, Equator | "It is at the bottom." | "Yes! The South Pole." |
| `s23-like` | 2 | say its name, one place glows | What is it like here? | hot, or very cold | the other | "This is near the Equator." · "This is at a Pole." | "Yes! It is hot here." · "Yes! It is very cold here." |
| `s23-label` | 3 | label it | What is this called? | its name | the other two names | as above | "Yes! The Equator." |

Step notes: 1 "Find the three places" · 2 "Hot or very cold" · 3 "Put the names on". First question: `s23-equator`.

## 18. Stage 24: Hot lands and cold lands

`{ id: 'hot-cold-lands', name: 'Hot lands and cold lands', skill: 'Hot and cold places', line: 'Visit a rainforest, a desert and a land of ice.' }`

**Scene.** Each picture lifts off its spot on the globe, grows, and goes back.

| # | What moves | Voice |
|---|---|---|
| 1 | `land-rainforest`, from the Equator. The app's rain falls | "This is a rainforest. It is hot and wet." |
| 2 | `land-desert`, from north of the Equator | "This is a desert. It is hot and very dry." |
| 3 | `land-ice`, from the South Pole. The app's snow drifts | "This is the South Pole. Ice covers the land." |
| 4 | The three pictures side by side. Ollie's hand presses the desert | "Which is hot and very dry? The desert." |

**First go:** the desert and the ice. "Which place is hot and very dry?" "Yes! The desert."

| Id | Step | Kind | Card says | Right | First-miss tip | Right |
|---|---|---|---|---|---|---|
| `s24-forest` · `s24-desert` · `s24-ice` | 1 | pick a picture | Tap the rainforest. · Tap the desert. · Tap the land of ice. | that picture | "It has lots of tall trees." · "It has lots of sand." · "It is white." | "Yes! The rainforest." |
| `s24-wet` · `s24-dry` | 2 | pick a picture | Which place is hot and wet? · hot and very dry? | rainforest · desert | "Rain falls there nearly every day." · "It hardly ever rains there." | "Yes! The rainforest is hot and wet." · "Yes! The desert is hot and very dry." |
| `s24-like` | 2 | say its name, one picture | What is it like here? | hot and wet · hot and dry · icy cold | the tip for that place | "Yes! It is hot and wet." |
| `s24-where` | 3 | put it back on the globe, 2 rings | Where does the rainforest go? · Where does the ice go? | the Equator · a Pole | "It is hot there." · "It is very cold there." | "Yes! Near the Equator." · "Yes! At the South Pole." |

The desert is never asked in `s24-where`. Never call the land of ice "dry" or "wet". Step notes: 1 "2 pictures" · 2 "3 pictures, and what each is like" · 3 "Where they are on the Earth". First question: `s24-wet` with the ice.

---

# Phase 6: under my feet, and shadows (Year 3)

## 19. Stage 25: Dig down

`{ id: 'dig-down', name: 'Dig down', skill: 'Under the ground', line: 'What is under the grass?' }`

**The digger.** The picture frame shows the tall picture `ground`, starting at the grass. A small spade stands on the grass. Each press digs once: a soft paper scrape, and the picture glides up so the next layer comes into view.

**Scene.** The front hill of `world` lifts, and the frame moves in to the `ground` picture.

| # | What moves | Voice |
|---|---|---|
| 1 | Grass at the top. Tag "grass" | "Grass grows on top." |
| 2 | Down to the soil. Tag "soil" | "Under the grass is soil." |
| 3 | Down to the rock. Tag "rock" | "Under the soil is rock." |
| 4 | Back to the top, slowly | "Grass, soil, rock." |
| 5 | Ollie's hand presses the spade | "I dig down to the soil." |

**First go:** "Dig down to the soil." "Yes! This is soil."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s25-grass` · `s25-soil` · `s25-rock` | 1 | find it, the whole tall picture made small | Tap the grass. · Tap the soil. · Tap the rock. | that layer | the other two | "It is green." · "It is dark brown." · "It is hard and grey." | "Yes! The soil." |
| `s25-under` | 2 | say its name | What is under the grass? · What is under the soil? | soil · rock | the other two | "It is dark brown." · "It is hard and grey." | "Yes! Soil is under the grass." |
| `s25-order` | 3 | put in order, top to bottom | Put the ground in order. Start at the top. | grass, soil, rock | none | "Start with the green one." | "Yes! Grass, soil, rock." |

Step notes: 1 "Find the layers" · 2 "What is under it" · 3 "Build the ground". First question: `s25-rock`.

## 20. Stage 26: What is soil made of?

`{ id: 'soil', name: 'What is soil made of?', skill: 'Under the ground', line: 'Look closely at a handful of soil.' }`

**Scene.** A handful of soil lifts out of the ground, grows, and spreads apart into six bits.

| # | What moves | Voice |
|---|---|---|
| 1 | The handful grows | "This is soil." |
| 2 | The bits move apart. The small stone and the sand grains lift | "Some bits come from rock." |
| 3 | The dead leaf, twig and root lift | "Some bits come from dead plants." |
| 4 | The empty snail shell lifts | "Some bits come from dead animals." |
| 5 | All the bits slide together | "Mixed together, they make soil." |
| 6 | Two trays. Ollie's hand puts the small stone in "rock" | "The stone comes from rock." |

**First go:** sort the small stone. "Where does this come from?" "Yes! It comes from rock."

**Practice, sort it.** Card: "Where does this come from?" Trays "rock" and "living things".

| Id | Step | Piece | Answer | First-miss line | Right |
|---|---|---|---|---|---|
| `s26-stone` | 1 | small stone | rock | "A stone is a bit of rock." | "Yes! It comes from rock." |
| `s26-leaf` | 1 | dead leaf | living things | "A leaf comes from a plant." | "Yes! It comes from a plant." |
| `s26-sand` | 2 | sand grains | rock | "Sand is tiny bits of rock." | "Yes! It comes from rock." |
| `s26-twig` | 2 | twig | living things | "A twig comes from a tree." | "Yes! It comes from a tree." |
| `s26-root` | 2 | bit of root | living things | "A root comes from a plant." | "Yes! It comes from a plant." |
| `s26-shell` | 3 | empty snail shell | living things | "A snail lived in it." | "Yes! It comes from an animal." |

`s26-made`, step 3, say its name: "What is soil made of?" Choices "bits of rock and dead plants" and "only water". Tip: "Think of the stone and the leaf." Right: "Yes! Bits of rock, dead plants and animals." Step notes: 1 "2 things, very different" · 2 "More bits" · 3 "Animals too, and what soil is". First question: `s26-leaf`.

## 21. Stage 27: Four rocks

`{ id: 'four-rocks', name: 'Four rocks', skill: 'Rocks', line: 'Meet granite, sandstone, slate and chalk.' }`

**Scene.** Each rock lifts out of the grey layer and grows. A magnifying glass glides over it and shows its close-up in the round glass.

| # | What moves | Voice |
|---|---|---|
| 1 | Granite, then its close-up | "This is granite. It has crystals you can see." |
| 2 | Sandstone, close-up | "This is sandstone. It is made of grains of sand." |
| 3 | Slate, close-up | "This is slate. It splits into flat sheets." |
| 4 | Chalk, close-up | "This is chalk. It is white and soft." |
| 5 | Slate and chalk lie side by side. Ollie's hand moves the glass over the slate | "I look closely at the slate." |

**First go:** "Look closely at the slate." with slate and chalk. "Yes! Slate has flat sheets."

| Id | Step | Kind | Card says | First-miss tip | Right |
|---|---|---|---|---|---|
| `s27-granite` · `s27-sandstone` · `s27-slate` · `s27-chalk` | 1 | pick a picture | Tap the granite. (and so on) | "It has crystals." · "It has grains of sand." · "It has flat sheets." · "It is white." | "Yes! Granite." |
| `s27-word` | 2 | say its name | Which rock is this? | the same tips | "Yes! It is slate." |
| `s27-close` | 3 | pick a picture, one round close-up shown | Which rock is this, close up? | the same tips | "Yes! It is granite." |

Notes: "2 rocks" · "3 rocks, and their names" · "4 rocks, close up". First question: `s27-chalk`.

## 22. Stage 28: Testing rocks

`{ id: 'test-rocks', name: 'Testing rocks', skill: 'Rocks', line: 'Drip water on them. Scratch them.', noJump: true }`

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | A drop falls on the chalk. It sinks in and leaves a dark mark | "Water soaks into chalk." |
| 2 | On the sandstone, the same | "It soaks into sandstone." |
| 3 | On the granite. It rolls off | "Water runs off granite." |
| 4 | On the slate, the same | "It runs off slate." |
| 5 | A coin scrapes the chalk. A line stays | "A coin scratches chalk. Chalk is soft." |
| 6 | The coin scrapes the granite. No line | "It doesn't scratch granite. Granite is hard." |
| 7 | Chalk. Ollie's hand presses the drop, then picks "soaks in" | "I drip water on the chalk. It soaks in." |

**First go:** press the drop over the chalk, then "Does the water soak in or run off?" "Yes! It soaks in."

| Id | Step | Kind | Card says | Right | First-miss tip | Right |
|---|---|---|---|---|---|---|
| `s28-chalk` · `s28-granite` | 1 | test it, then 2 word cards | Drip water on it. → Does the water soak in or run off? | soaks in · runs off | He sees the drop again, slowly: "Watch the drop." | "Yes! Water soaks into chalk." · "Yes! Water runs off granite." |
| `s28-sandstone` · `s28-slate` | 2 | the same | the same | soaks in · runs off | the same | "Yes! Water soaks into sandstone." · "Yes! Water runs off slate." |
| `s28-soft` · `s28-hard` | 2 | test it: scratch chalk, then granite | Scratch them. → Which rock is soft? · Which rock is hard? | chalk · granite | "Look for the scratch." · "Look for no scratch." | "Yes! Chalk is soft." · "Yes! Granite is hard." |
| `s28-roof` | 3 | pick a picture | Which rock is best for a roof? | slate; other chalk | "Rain must run off a roof." | "Yes! Rain runs off slate." |

Step 3 asks the drip questions **before** the test: he picks, then sees the drop. Notes: "Test first, then answer" · "All four rocks, and scratching" · "Think first, then test". First question: `s28-granite`.

## 23. Stage 29: How a fossil is made

`{ id: 'fossil-made', name: 'How a fossil is made', skill: 'Fossils', line: 'Follow a seashell for a very long time.' }`

**Scene.** The view goes from `coast` down under the sea, to `sea-bed`.

| # | What moves | Voice |
|---|---|---|
| 1 | A shell sinks slowly to the sea bed | "An animal in a shell dies. The shell sinks." |
| 2 | Mud drifts down and covers it | "Mud covers the shell." |
| 3 | More layers. The "very long time" bar fills | "More and more mud. It takes millions of years." |
| 4 | The mud turns to grey rock. The shell in it turns to stone colour | "The mud turns to rock. The shell turns to stone." |
| 5 | The rock lifts and splits open | "This is a fossil." |
| 6 | A new shell on the sea bed. Ollie's hand presses the mud | "I cover the shell with mud." |

**First go:** "Cover the shell with mud." "Yes! Mud covers the shell."

**Practice**

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s29-next1` | 1 | pick a picture, the sinking shell shown | What happens next? | mud covers it | the fossil in rock | "It is on the sea bed. Mud falls down." | "Yes! Mud covers the shell." |
| `s29-next2` | 1 | pick a picture, the mud shown | What happens next? | mud turns to rock | the shell sinking | "It takes a very long time." | "Yes! The mud turns to rock." |
| `s29-find` | 1 | find it, the split rock | Tap the fossil. | fossil | the rock | "It has the shape of a shell." | "Yes! The fossil." |
| `s29-time` | 2 | say its name | How long does it take? | millions of years | one day, one week | "It is a very, very long time." | "Yes! Millions of years." |
| `s29-turns` | 2 | say its name | What does the mud turn into? | rock | grass, water | "It gets very hard." | "Yes! Rock." |

Notes: "What happens next" · "How long, and what it turns into" · "All of it, 3 choices". First question: `s29-find`.

## 24. Stage 30: The fossil's story

`{ id: 'fossil-story', name: 'The fossil’s story', skill: 'Fossils', line: 'Put the story in order.', noJump: true }`

The four pictures: the shell sinks · mud covers it · the mud turns to rock · someone finds the fossil (the split rock and a small brush, no person).

**Scene:** the four pictures lie in order and light up in turn, with "First, the shell sinks." "Then mud covers it." "Then the mud turns to rock." "Last, the fossil is found." They mix up. Ollie's hand puts the first one first: "First, the shell sinks."

**First go:** "What came first?" with the shell and the fossil. "Yes! First, the shell sinks."

| Step | Note | What it asks |
|---|---|---|
| 1 | One gap, 2 pictures | `s30-gap1` to `s30-gap4`: "Which picture goes here?" |
| 2 | Two gaps, 3 pictures | `s30-two`: "Fill the gaps in order." |
| 3 | The whole story, 4 pictures | `s30-all`: "Put the story in order." |

First-miss tips, by the gap: "The shell was in the sea." · "The shell is on the sea bed. Mud falls down." · "It takes millions of years." · "The rock is open." Right: "Yes! That is the fossil's story." (gaps: the line from the scene). First question: `s30-gap4`.

## 25. Game: Fossil hunter

Offered once stage 30 is passed. Rules as for the other games.

1. "Dig down to the rock." He presses the spade: grass, soil, rock.
2. "Brush off the mud." Mud covers the fossil in 6 patches. Each tap or stroke takes one away.
3. "Fit the fossil together." The fossil shell is in 4 pieces, with a pencil outline. He drags or taps them in. Any piece finds its own place when it is dropped near it; otherwise it glides back.
4. The fossil glows softly. "You found a fossil! It is millions of years old." Then "Home" and "Next".

## 26. Stage 31: Shadows

`{ id: 'shadows', name: 'Shadows', skill: 'Shadows', line: 'What makes a shadow?' }`

**Shadows are made by the app:** the tree's own shape, dark and see-through (multiply, about 35%), laid along the ground from the foot of its trunk, away from the Sun. In stages 31 and 32 the front hill is bright, and the washing line isn't shown.

**Scene** (place `hill`)

| # | What moves | Voice |
|---|---|---|
| 1 | No Sun, no shadow | "The Sun is behind a cloud. The tree has no clear shadow." |
| 2 | The cloud leaves. The Sun is on the left. Soft paper rays reach the tree | "The Sun shines on the tree." |
| 3 | The shadow draws out on the right. Tag "shadow" | "The tree blocks the light. This is its shadow." |
| 4 | The Sun glides over to the right. The shadow swings to the left | "The shadow is always on the other side from the Sun." |
| 5 | Ollie's hand presses the shadow | "I tap the shadow." |

**First go:** "Tap the shadow."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s31-shadow` | 1 | find it | Tap the shadow. | shadow | tree, Sun, house | "It is dark, on the ground." | "Yes! The shadow." |
| `s31-blocks` | 1 | find it | What blocks the light? | tree | Sun, lake, shadow | "The light can't go through it." | "Yes! The tree blocks the light." |
| `s31-side` | 2 | put it back, rings left and right of the tree | Where does the shadow go? | the side away from the Sun | the side near the Sun | "Find the Sun. Go to the other side." | "Yes! Away from the Sun." |
| `s31-sun` | 3 | put it back: the shadow is there, the Sun is missing, 2 rings in the sky | Where is the Sun? | the side away from the shadow | the shadow's side | "The Sun is on the other side." | "Yes! On the other side." |

The Sun is on the left half the time. Notes: "Find the shadow" · "Which side it is on" · "Find the Sun from the shadow". First question: `s31-shadow`.

## 27. Stage 32: Shadows through the day

`{ id: 'shadow-day', name: 'Shadows through the day', skill: 'Shadows', line: 'Watch a shadow change from morning to evening.', noJump: true }`

**The Sun slider.** A curved paper track goes over the picture: low on the left, high in the middle, low on the right. Its three stops are "morning", "midday" and "evening". He slides the Sun along it, or taps a stop. The shadow changes with it all the way: **long** to the right in the morning, **shortest** at midday, **long** to the left in the evening. The Sun is never straight over the tree, and at midday there is still a short shadow.

**Scene** (place `hill`)

| # | What moves | Voice |
|---|---|---|
| 1 | The Sun is low on the left | "It is morning. The Sun is low. The shadow is long." |
| 2 | It climbs to the middle | "It is midday. The Sun is high. The shadow is short." |
| 3 | It goes down on the right | "It is evening. The Sun is low. The shadow is long again." |
| 4 | Ollie's hand slides the Sun to midday | "I want a short shadow. I slide the Sun up high." |

**First go:** "Make the shadow short." "Yes! It is shortest at midday."

| Id | Step | Kind | Card says | Right | First-miss tip | Right |
|---|---|---|---|---|---|---|
| `s32-short` | 1 | make it with the slider | Make the shadow short. | midday | "Slide the Sun up high." | "Yes! It is shortest at midday." |
| `s32-long` | 1 | make it with the slider | Make the shadow long. | morning or evening | "Slide the Sun down low." | "Yes! A low Sun makes a long shadow." |
| `s32-pick` | 2 | pick a picture: 2 or 3 small worlds, no Sun shown | Which is midday? | the shortest shadow | "At midday the shadow is short." | "Yes! It is midday." |
| `s32-when` | 3 | say its name | When is the shadow shortest? | midday; others morning, evening | "The Sun is high then." | "Yes! At midday." |
| `s32-high` | 3 | say its name | The Sun is high. What is the shadow like? | short; other long | "Think of midday." | "Yes! A high Sun makes a short shadow." |

With the slider, his answer counts when he lets go at a stop. It starts as far as it can from the right stop. Notes: "Move the Sun" · "Read the shadow" · "Say when and why". First question: `s32-long`.

---

## 28. The pictures

Rules as before: no text, faces, people or animals; worlds under 400 KB, pieces under 80 KB, `.webp` in `science/living-earth/art/`; a flat background colour that no piece on the sheet contains. Match `world` and the pieces already there. Reuse what exists before you paint anything new.

**Phase 4**

- `world-empty`, made from `world`: "Make an exact copy with only these taken away: the mountain, the row of forest trees, the lake, the island and the house. Finish the hills, sky, meadow and sea behind them. Nothing else moves or changes." Cut the five pieces (`land-mountain`, `land-forest`, `land-lake`, `land-island`, `land-house`) out of `world` itself, so they fit back exactly.
- `world-above` (3:2): "The same paper land seen from straight above, like a map made of layered card. Every place is where it is in the attached picture, from left to right: the lake and the grey-brown mountain on the left, with the mountain at the top; the river winding from the mountain to the sea; a patch of round tree tops near the mountain; one red roof on the lower left; the cliff edge and the sandy beach along the coast; the sea on the right with one small green island. No sky."

**Phase 5**

- `globe` (1:1, transparent outside the ball): "A round paper globe. Blue card sea, green and sand-coloured card land, Africa and Europe facing us in their true shapes, white ice at the very top and bottom. No lines, no stand." Check the shapes of Africa and Europe against a real map before you use it.
- `land-rainforest`, `land-desert`, `land-ice` (3:2), in the same papercraft: tall layered green trees and a river under a warm grey-blue sky · golden sand dunes and a few bare rocks under a clear sky · white ice and snow with low ice cliffs and a cold blue sky.

**Phase 6**

- `ground` (2:3, tall): "The ground cut open, from top to bottom: a thin strip of green grass, a deep band of dark brown soil with a few small stones and thin roots, then thick grey rock down to the bottom. Three clear layers of card."
- `sea-bed` (3:2): "Under the sea: blue-green layered card water, and a flat sandy sea bed along the bottom. Nothing else."
- `sheet-dig`, 4 across and 3 down: a small spade · a handful of dark soil · a small grey stone · a few sand grains · a dead brown leaf · a short twig · a bit of pale root · an empty snail shell · a magnifying glass with an empty see-through middle · a plain copper coin · a small soft brush · a patch of brown mud.
- `sheet-rocks`, 4 across and 2 down. Top: granite (speckled pink, grey and black) · sandstone (warm, sandy, in faint bands) · slate (dark blue-grey, flat layers) · chalk (white, rounded). Bottom, a round close-up of each, in the same order: crystals fitted together · round sand grains · thin flat sheets · smooth fine white.
- `sheet-fossil`, 3 across and 2 down: a ribbed seashell · the same shell half covered in brown mud · a grey rock with layers · the same rock split open with the stone-coloured shell inside · the stone-coloured shell alone · a mound of brown mud. Make the four story pictures from these pieces and `sea-bed`. Cut the fossil for the game out of the fifth piece.

The thermometer, rain gauge, tracks, handles, signs, week strip, shadows and all lines are drawn by the app.

## 29. After each phase

- `node tools/check-game.mjs science/living-earth.html` passes. `check-all` will say that the new stages aren't in `kit/curriculum.js` yet: that one message is expected, because Claude adds them. Nothing else may fail.
- Played in a browser at 1366×650 and 820×1180, clicking only what can be seen, with no console errors. Every new question seen once, with one wrong answer for each kind.
- One play in calm mode, and one with taps only, for each new kind of question and each game.
- Stages 1 to 12 still work.
- Commit and push the phase, then start the next.

At the end, hand back only your branch name and a short list of anything you had to change from this script and why. No screenshots.
