# Living Earth: the script for phases 2 and 3

For the AI that builds this app (Kas has chosen ChatGPT). Claude wrote this script and checks the result. It carries on from `SCRIPT.md`, whose sections 2, 3 and 8 still hold for everything here unless this file says otherwise.

- **Phase 2, the rest of Reception:** stage 4 Hot and cold, stage 5 Day and night, stage 6 Summer and winter.
- **Phase 3, Year 1:** stages 7 to 12, and the game Dress the tree.

Build phase 2, check it, commit and push. Then go straight on to phase 3 without waiting. **Build exactly this and no more.** If something is unclear or can't work, say so in your reply. Don't make up new questions, facts or stages.

## 1. The job

- Change only `science/living-earth.html` and files inside `science/living-earth/`. Claude registers the app and Kas says when it goes live.
- **Stages 1 to 3 have been checked and stay as they are:** the same ids, words, questions and pictures.
- **One ladder, one list.** Add the new stages after stage 3 in the same `Ladder.create`. Claude has tested this: a child who has finished stage 3 keeps his place and goes on to stage 4.
- Some lines of the present code only know about 3 stages. Make them read from the stage list: "Stage n of 3" on the new-puzzle card, the number of beads for each scene, the skill name for each kind of question, and `band: 'eyfs'`. Stages 7 to 12 send `band: 'y1'`.
- When a file grows past about 400 lines, split it by job (questions, scenes, kinds of question), inside this folder.
- Raise the `?v=` number in the page for every file you change.

## 2. New things in the world

### Night, made by the app

Night is not a painting. Lay one flat colour, `rgb(70, 84, 140)`, over the whole world and its loose pieces with `mix-blend-mode: multiply`, and fade it in over 2 seconds. Claude has tried this colour on the picture: it looks like dusk-blue paper and everything can still be seen. The Moon and stars lie above it, so they stay bright.

### Four seasons of the same world

| Season | World picture | The tree |
|---|---|---|
| spring | `world-spring` | `tree-spring`: small new leaves and pink blossom |
| summer | `world` (already made) | `tree` (already made): lots of green leaves |
| autumn | `world-autumn` | `tree-autumn`: orange, red and yellow leaves |
| winter | `world-winter`: bare trees, dull grass, **no snow** | `tree-winter`: bare branches |

One season fades into the next in about 1.5 seconds, as the snow does now. Winter has no snow unless a line says so, because most winter days in Britain have none.

**The big tree.** In the scenes of stages 6 and 8, the tree lifts off its hill, glides to the middle of the picture and grows to about 620 high, while the world behind it fades. A pencil outline waits where it stood. At the end it shrinks and goes back. It must always be seen to come from its own place.

### New loose pieces

| Piece | Place and size on the 1536 × 1024 picture |
|---|---|
| Ice cube, half-melted ice, puddle | On the front hill, feet at 475, 805, about 130 wide. **The washing line isn't shown when the ice is** |
| Moon | 190 wide, where the Sun would be |
| Stars | 9 of them, 26 to 44 wide, spread over the sky, never touching the Moon or the mountain. They don't twinkle |
| Fog | 3 long strips, one above another, over the hills, the forest and the mountain from y 330 to y 690. They glide in slowly from the left |
| Rainbow | Arch about 620 wide, its feet on the far hills and the sea at y 577, centred on x 940. It stands behind the land, so cut it off along the top edge of the hills, the forest and the sea, with a traced outline like the ones in `world.js` |
| Storm cloud | 360 wide, at the cloud's place |
| Lightning | One bolt under the storm cloud, 210 high |
| Woolly hat, sun hat | On the front hill, feet at 475, 805, about 130 wide. No washing line then |

### Truth and safety rules

- **Lightning is one soft flash.** The sky gets a little lighter once and fades back over 0.6 seconds, and the bolt shows for 1.5 seconds. Never two flashes within 4 seconds, never a flicker, never a full white screen. In calm mode the bolt simply appears, with no change in the light.
- **Thunder is a low, soft rumble** made in code, about 2 seconds long, starting 2 seconds after the bolt. It follows the hub's sound switch. When sounds are off, the word "thunder" on its tag stands in for it.
- **A storm never starts by itself.** It waits until Ollie or the child presses the storm cloud.
- With the rainbow, the Sun sits at the far left edge of the picture, half out of it, and the rainbow is on the right. A real rainbow is always on the other side of the sky from the Sun.
- The Sun goes down **behind the sea**: it glides down at x 1100 and is cut off at the horizon, y 577. It never sinks in front of the land or the water.
- Never say that the Moon makes it night, or that the Moon is only out at night. We say "At night I **often** see the Moon."
- Never say "Look at the Sun".

## 3. Kinds of question

Stages 1 to 3 already have **find it**, **make it** and **say its name**. Four new kinds are used here. The help is the same as in `SCRIPT.md` section 3 for all of them, and the first try decides the result.

| Kind | How it works |
|---|---|
| **Sort it** | One loose piece lies on the page. Under the question are two trays, each with its word. He taps a tray, or drags the piece into it. Both words are read out. The piece stays in its tray until the next question |
| **Pick a picture** | 2 to 4 paper cards with a picture and no word. He taps one |
| **Put in order** | Round holes joined by a dotted path with an arrow. The next empty hole is ringed. He taps the piece that goes there, or drags it. A wrong piece glides back and fades |
| **Fix it** | One thing in the picture is wrong. He taps it, and it lifts out. Then two pieces lie in the tray and he picks the one that puts it right. Only the first tap is scored |

Yes or no questions (stage 10) are two word cards, "yes" and "no". As many of them are "no" as "yes".

**When the answer has to be shown,** the voice says the "Right" line without its first word: "Yes! Winter comes after autumn." becomes "Winter comes after autumn." The line "That's right. Winter is the coldest." becomes "Winter is the coldest."

Rules for all stages: never the same answer more than twice running; the right answer changes its position; and the choices never include something that would also be a fair answer.

**From stage 4 on,** give each stage `sidetrackable: true`, so one hard stage never blocks the way. Use `noJump: true` where it is written.

---

# Phase 2: the rest of Reception

## 4. Stage 4: Hot and cold

`{ id: 'hot-cold', name: 'Hot and cold', skill: 'Hot and cold', line: 'Find out what is hot and what is cold.', noJump: true }`

**He learns:** the Sun makes things warm. Snow and ice are cold. Ice melts when it gets warm.

**The scene** (about 45 seconds, place `hill`, no washing line)

| # | What moves | What the voice says |
|---|---|---|
| 1 | The snowy world, with snow falling. The ice cube glides onto the hill. Its tag "ice" draws on | "This is ice." |
| 2 | The tag goes. The ice doesn't change | "It is cold. The ice stays hard." |
| 3 | The snow stops, the ground turns green and the Sun glides in | "The Sun makes it warm." |
| 4 | The ice becomes half-melted ice | "The ice is melting." |
| 5 | It becomes a puddle. Its tag "water" draws on | "Now it is water." |
| 6 | The snowy world again with a new ice cube and no Sun. The tray has the Sun and the snow cloud | "I want to melt the ice." |
| 7 | Ollie's hand takes the Sun up into the sky | "I put the Sun in the sky." |
| 8 | The snow goes and the ice melts to water | "It is warm. The ice melts." |

**His first go:** card "Melt the ice." with the same two pieces. "Yes! The ice melts."

**Practice A: sort it.** The trays are "hot" and "cold". The card says "Is it hot or cold?"

| Id | Piece | Answer | First-miss line | Right |
|---|---|---|---|---|
| `s4-ice` | ice cube | cold | "Ice is cold." | "Yes! Ice is cold." |
| `s4-snowball` | snowball | cold | "Snow is cold." | "Yes! Snow is cold." |
| `s4-lolly` | ice lolly | cold | "An ice lolly is cold." | "Yes! An ice lolly is cold." |
| `s4-fire` | camp fire | hot | "Fire is hot." | "Yes! Fire is hot." |
| `s4-drink` | mug of tea with steam | hot | "The steam shows it is hot." | "Yes! It is hot." |
| `s4-sun` | the Sun | hot | "The Sun is hot." | "Yes! The Sun is hot." |

With only two trays, a miss leaves one choice, so the piece glides into the right tray by itself while the first-miss line is said.

**Practice B: make it**

| Id | The card says | Right piece | First-miss line | Right |
|---|---|---|---|---|
| `s4-melt` | Melt the ice. | Sun | "Make it warm." | "Yes! The ice melts." |
| `s4-keep` | Keep the ice hard. | snow cloud | "Keep it cold." | "Yes! It stays cold and hard." |

For both, the world begins still and green with no Sun and a new ice cube. A piece that isn't the one asked for still works: "The Sun melts the ice." / "It is cold. The ice stays hard."

**Practice C: put in order**

`s4-order`: "Put the pictures in order. The ice is melting." Three holes: ice, half-melted, water. The first is already filled in. Tip: "The ice gets smaller." Shown: "Ice, then melting ice, then water." Right: "Yes! Ice melts into water."

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | Hot or cold, with real things | `s4-ice`, `s4-snowball`, `s4-fire`, `s4-sun`, `s4-melt` |
| 2 | More things, and keeping ice cold | All of sort it and make it |
| 3 | The ice melting, in order | Everything, with `s4-order` about one time in three |

First question after the scene: `s4-melt` with the pieces in swapped places.

## 5. Stage 5: Day and night

`{ id: 'day-night', name: 'Day and night', skill: 'Day and night', line: 'Find out about day and night.' }`

**He learns:** in the day the sky is light. At night the sky is dark. At night we often see the Moon and stars.

**The scene** (about 45 seconds, place `world`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | A sunny day. The Sun is high at x 1100 | "It is day. The sky is light." |
| 2 | Nothing moves | "Never look straight at the Sun." |
| 3 | The Sun glides slowly down behind the sea | "The Sun goes down." |
| 4 | Night fades in | "It is night. The sky is dark." |
| 5 | The Moon glides up. Its tag draws on | "At night I often see the Moon." |
| 6 | The stars appear one after another, slowly. The tag "stars" draws on | "And I often see stars." |
| 7 | The tags, Moon and stars go. Day fades in and the Sun rises from behind the sea | "The Sun comes up. It is day again." |
| 8 | Ollie's hand presses the Sun | "I press the Sun. It goes down." |
| 9 | Night, with the Moon and stars | "Now it is night." |

The safety line is spoken in the scene every time and is never a question.

**His first go:** a sunny day. Card "Press the Sun. Make it night." The Sun goes down and night comes. "Yes! Now it is night."

**Practice**

| Id | Kind | The card says | Right | Other choices | First-miss line | Right |
|---|---|---|---|---|---|---|
| `s5-moon` | find it, at night | Tap the Moon. | Moon | stars, house | "It is big and round." | "Yes! The Moon." |
| `s5-stars` | find it, at night | Tap the stars. | any star | Moon, house | "They are small. There are lots." | "Yes! The stars." |
| `s5-night` | pick a picture | Tap night. | the dark picture | the light picture | "At night the sky is dark." | "Yes! It is night." |
| `s5-day` | pick a picture | Tap day. | the light picture | the dark picture | "In the day the sky is light." | "Yes! It is day." |
| `s5-word-day` · `s5-word-night` | say its name | Is it day or night? | day · night | the other word | "The sky is light." · "The sky is dark." | "Yes! It is day." · "Yes! It is night." |

The two pictures for `s5-night` and `s5-day` are the app's own world, small, in the same place, one with the night colour. In steps 1 and 2 the light one has the Sun and the dark one has the Moon and stars. In step 3 both skies are empty, so only light or dark tells them apart.

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | 2 to choose from, with the Sun, Moon and stars to help | `s5-moon`, `s5-stars`, `s5-night`, `s5-day` |
| 2 | The words day and night | Everything |
| 3 | An empty sky: only light or dark | Everything, with empty skies for day and night |

First question after the scene: `s5-stars`. In find it, the night colour stays; the things to choose from are bright and the rest is a little darker, not washed out.

## 6. Stage 6: Summer and winter

`{ id: 'summer-winter', name: 'Summer and winter', skill: 'The seasons', line: 'See the same tree in summer and winter.' }`

**He learns:** summer is the warmest season. Winter is the coldest. This tree has green leaves in summer and bare branches in winter.

**The scene** (about 45 seconds, place `hill`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | Summer. The tree lifts out and grows | "This is a tree." |
| 2 | The tag "summer" draws on | "It is summer. The tree has green leaves." |
| 3 | The Sun glides in. The sun hat glides in beside the tree | "Summer is the warmest season. I wear a sun hat." |
| 4 | The Sun, hat and tag go. The leaves drop off and blow away, and the world turns to winter | "The leaves are gone." |
| 5 | The tag "winter" draws on | "It is winter. The branches are bare." |
| 6 | The woolly hat glides in | "Winter is the coldest season. I wear a woolly hat." |
| 7 | The tree goes back to its place | nothing |
| 8 | Two cards, the summer tree and the winter tree. Ollie's hand picks the winter one | "I tap the winter tree." |

Between 4 and 5 the "very long time" bar fills: a strip of paper with a small Sun moving along it. The voice says "It takes a long time." Use the same bar in stages 8 and 9.

**His first go:** card "Tap the winter tree." with the same two cards. "Yes! The winter tree."

**Practice**

| Id | Kind | The card says | Right | First-miss line | Right |
|---|---|---|---|---|---|
| `s6-winter` | pick a picture | Tap the winter tree. | bare tree | "Its branches are bare." | "Yes! The winter tree." |
| `s6-summer` | pick a picture | Tap the summer tree. | green tree | "It has green leaves." | "Yes! The summer tree." |
| `s6-cold` | pick a picture | Which season is the coldest? | bare tree | "Winter is the coldest." | "Yes! Winter." |
| `s6-warm` | pick a picture | Which season is the warmest? | green tree | "Summer is the warmest." | "Yes! Summer." |
| `s6-word-summer` · `s6-word-winter` | say its name | Is it summer or winter? | summer · winter | "The tree has green leaves." · "The branches are bare." | "Yes! It is summer." · "Yes! It is winter." |
| `s6-sunhat` · `s6-woolly` | sort it, trays "summer" and "winter" | When do I wear this? | summer · winter | "A sun hat is for warm days." · "A woolly hat is for cold days." | "Yes! In summer." · "Yes! In winter." |

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | Two trees | `s6-winter`, `s6-summer` |
| 2 | The words, and what I wear | Step 1, the words and the hats |
| 3 | Warmest and coldest too | Everything |

First question after the scene: `s6-summer`.

**Phase 2 ends here.** Run every check in section 15, commit, push, and go on.

---

# Phase 3: Year 1

## 7. Stage 7: Fog, rainbow and storm

`{ id: 'fog-rainbow-storm', name: 'Fog, rainbow and storm', skill: 'More weather', line: 'Meet three new kinds of weather.' }`

**He learns:** fog makes it hard to see far. Sun and rain together can make a rainbow. In a storm I see lightning, then I hear thunder.

**The scene** (about 60 seconds, place `world`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | The fog glides in over the hills. Its tag draws on | "This is fog." |
| 2 | The mountain and forest are nearly hidden | "I can't see far in fog." |
| 3 | The fog glides away | "Now I can see far." |
| 4 | The Sun is at the left edge. The rain cloud glides in on the right and rain falls | "The Sun is out, and it is raining." |
| 5 | The rainbow draws itself from one foot to the other. Its tag draws on | "Sun and rain can make a rainbow." |
| 6 | All of it goes. The storm cloud glides in. Its tag "storm" draws on | "This is a storm cloud." |
| 7 | Ollie's hand presses the cloud. One soft flash and the bolt. The tag "lightning" draws on | "I press it. First I see lightning." |
| 8 | The rumble. The tag "thunder" draws on by the cloud | "Then I hear thunder." |
| 9 | The storm cloud glides away | "In a storm, I go indoors." |

**His first go:** card "Press the storm cloud." The bolt, then the rumble. "Yes! Lightning, then thunder."

**Practice**

| Id | Kind | The card says | Right | First-miss line | Right |
|---|---|---|---|---|---|
| `s7-fog` | find it | Tap the fog. | fog | "It covers the hills." | "Yes! Fog." |
| `s7-rainbow` | find it | Tap the rainbow. | rainbow | "It has lots of colours." | "Yes! A rainbow." |
| `s7-storm` | find it | Tap the storm cloud. | storm cloud | "It is big and dark." | "Yes! A storm cloud." (then the bolt and the rumble) |
| `s7-far` | say its name | What makes it hard to see far? | fog; others rainbow, lightning | "It covers the hills." | "Yes! Fog." |
| `s7-first` | say its name | He presses the cloud, the storm plays, then: What came first? | lightning; other thunder | "I saw it before the noise." | "Yes! Lightning came first." |
| `s7-make` | make it, two pieces | Make a rainbow. | Sun **and** rain cloud, in either order | "It needs Sun and rain." | "Yes! Sun and rain." |

- `s7-fog`: the other choices are the boat and the house. `s7-rainbow`: the Sun and the rain cloud. `s7-storm`: a white cloud and the house.
- `s7-make`: when the first right piece is up, the voice says "That is the Sun. What else?" or "That is the rain. What else?" The snow cloud and the wind piece still make their own weather and then glide back, as in stage 2. The result counts on the first piece that is wrong, or on the second right one.

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | Find the new weather, 2 bright | `s7-fog`, `s7-rainbow`, `s7-storm` |
| 2 | 3 bright, and make a rainbow from 3 pieces | Step 1, `s7-far`, `s7-make` |
| 3 | The whole picture, and 4 pieces | Everything |

First question after the scene: `s7-storm`.

## 8. Stage 8: Spring and autumn

`{ id: 'spring-autumn', name: 'Spring and autumn', skill: 'The seasons', line: 'Two more seasons for the same tree.' }`

**He learns:** in spring new leaves and blossom grow. In autumn the leaves change colour and fall. There are four seasons.

**The scene** (about 50 seconds, place `hill`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | Winter. The tree lifts out and grows. Tag "winter" | "The tree is bare. It is winter." |
| 2 | The world turns to spring. Small leaves and blossom open one after another. Tag "spring" | "New leaves grow. It is spring." |
| 3 | A tag "blossom" points to the flowers | "These flowers are called blossom." |
| 4 | The tree turns to its summer leaves. Tag "summer" | "Lots of green leaves. It is summer." |
| 5 | The leaves change colour, part by part. Tag "autumn" | "The leaves change colour. It is autumn." |
| 6 | A few leaves fall slowly | "The leaves fall down." |
| 7 | The tree goes back. Two cards: spring and autumn. Ollie's hand picks autumn | "I tap the autumn tree." |

**His first go:** "Tap the autumn tree." with the same two cards. "Yes! The autumn tree."

**Practice:** pick a picture, and say its name. The card says "Tap the spring tree." (and so on) or "Which season is it?"

| Ids | Season | First-miss line | Right |
|---|---|---|---|
| `s8-spring` · `s8-word-spring` | spring | "It has blossom." | "Yes! Spring." |
| `s8-summer` · `s8-word-summer` | summer | "It has lots of green leaves." | "Yes! Summer." |
| `s8-autumn` · `s8-word-autumn` | autumn | "Its leaves are orange and red." | "Yes! Autumn." |
| `s8-winter` · `s8-word-winter` | winter | "Its branches are bare." | "Yes! Winter." |

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | 2 trees, spring or autumn is always the answer | `s8-spring`, `s8-autumn` |
| 2 | 3 trees, or 3 words | Everything |
| 3 | All 4 trees, or 4 words | Everything |

First question after the scene: `s8-spring`.

## 9. Stage 9: Round the year

`{ id: 'round-year', name: 'Round the year', skill: 'The order of the seasons', line: 'The seasons go round and round.', noJump: true }`

**He learns:** the order is spring, summer, autumn, winter, and then spring again.

**The season ring.** The world fades, and four round windows sit in a ring on it, joined by a dotted path with arrows going clockwise: spring at the top, summer on the right, autumn at the bottom, winter on the left. Each window holds its tree. Under each is its word on a small tag.

**The scene** (about 45 seconds)

| # | What moves | What the voice says |
|---|---|---|
| 1 | The spring window lights up | "Spring." |
| 2 | The light moves along the path to summer | "Then summer." |
| 3 | To autumn | "Then autumn." |
| 4 | To winter | "Then winter." |
| 5 | Back to spring | "Then spring again." |
| 6 | The light goes round once more, a little faster | "Spring, summer, autumn, winter." |
| 7 | The summer tree lifts out into the tray, next to the winter tree | "What comes after spring?" |
| 8 | Ollie's hand puts summer back | "Summer comes after spring." |

**His first go:** the same gap with the same two pieces. Card "What comes after spring?" "Yes! Summer comes after spring."

**Practice: put in order**

| Id | The card says | Right piece | First-miss line | Right |
|---|---|---|---|---|
| `s9-spring` | What comes after spring? | summer | "Next come lots of green leaves." | "Yes! Summer comes after spring." |
| `s9-summer` | What comes after summer? | autumn | "Next, the leaves change colour." | "Yes! Autumn comes after summer." |
| `s9-autumn` | What comes after autumn? | winter | "Next, the branches are bare." | "Yes! Winter comes after autumn." |
| `s9-winter` | What comes after winter? | spring | "Next, new leaves grow." | "Yes! Spring comes after winter." |
| `s9-two` | Put the seasons in order. | two gaps side by side, filled in order | the line above for that gap | "Yes! The seasons go round." |

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | 1 gap, 2 trees | `s9-spring` to `s9-winter` |
| 2 | 1 gap, 3 trees | The same |
| 3 | 2 gaps, 3 trees, no words on the ring | `s9-two` with each pair of gaps, and some 1-gap questions |

First question after the scene: `s9-summer`.

## 10. Stage 10: Weather in each season

`{ id: 'season-weather', name: 'Weather in each season', skill: 'The seasons', line: 'What is the weather like in each season?' }`

**He learns:** it is often warm in summer and cold in winter. It can rain in any season. Snow is most likely in winter.

**The scene** (about 45 seconds, place `hill`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | Spring, and rain falls. Tag "spring" | "It can rain in spring." |
| 2 | Summer, and rain falls. Tag "summer" | "It can rain in summer." |
| 3 | Autumn, then winter, with the rain still falling and the tags changing | "It can rain in autumn, and in winter." |
| 4 | The rain stops | "It can rain in any season." |
| 5 | Summer. The Sun glides in | "Summer is often warm." |
| 6 | Winter. White cloud A glides in and it snows | "Winter is cold. Sometimes it snows." |
| 7 | Four tree cards. Ollie's hand picks winter | "Snow is most likely in winter." |

**His first go:** card "When is snow most likely?" with the winter and summer trees. "Yes! In winter."

**Practice**

| Id | Kind | The card says | Right | First-miss line | Right |
|---|---|---|---|---|---|
| `s10-snow` | pick a picture | When is snow most likely? | winter | "Snow needs cold weather." | "Yes! In winter." |
| `s10-cold` | pick a picture | Which season is the coldest? | winter | "The branches are bare." | "Yes! Winter." |
| `s10-warm` | pick a picture | Which season is the warmest? | summer | "It has lots of green leaves." | "Yes! Summer." |
| `s10-rain` | yes or no | Can it rain in summer? (or spring, autumn, winter) | yes | "It can rain in any season." | "Yes! It can rain in any season." |
| `s10-not-warm` | yes or no | Is winter the warmest season? | no | "Winter is the coldest." | "That's right. Winter is the coldest." |
| `s10-not-cold` | yes or no | Is summer the coldest season? | no | "Summer is the warmest." | "That's right. Summer is the warmest." |

For yes and no, the big picture shows the season that is asked about, with no rain and no snow.

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | 2 trees | `s10-snow`, `s10-cold`, `s10-warm`, with summer and winter |
| 2 | 3 trees, and yes or no | Everything |
| 3 | 4 trees, and yes or no | Everything |

First question after the scene: `s10-snow` with 2 trees in swapped places.

## 11. Stage 11: Long days and short days

`{ id: 'long-short-days', name: 'Long days and short days', skill: 'Day and night', line: 'Is it light or dark in the evening?' }`

**He learns:** summer days are long, and it is still light in the evening. Winter days are short, and it gets dark early.

**The clock.** A round paper clock drawn by the app (SVG, plain numbers, two hands) is pinned to the top left corner of the picture. It always shows 7 o'clock. He never has to read it. Spring and autumn are never used in this stage.

**The scene** (about 45 seconds, place `hill`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | Summer, light. The clock is pinned on | "It is 7 o'clock in the evening." |
| 2 | Tag "summer" | "It is summer. It is still light." |
| 3 | Nothing moves | "Summer days are long." |
| 4 | The world turns to winter and night fades in. The clock doesn't change. Tag "winter" | "It is winter. The clock says 7 o'clock too." |
| 5 | Nothing moves | "It is dark. Winter days are short." |
| 6 | The tray has the summer tree and the winter tree. Ollie's hand puts summer on the picture | "I want a light evening. I pick summer." |
| 7 | The world turns to summer and it is light | "Now it is light." |

**His first go:** a winter night. Card "Make the evening light." with the same two trees. "Yes! Summer evenings are light."

**Practice**

| Id | Kind | The card says | Right | First-miss line | Right |
|---|---|---|---|---|---|
| `s11-light` | make it | Make the evening light. | summer tree | "Summer days are long." | "Yes! Summer evenings are light." |
| `s11-dark` | make it | Make the evening dark. | winter tree | "Winter days are short." | "Yes! Winter evenings are dark." |
| `s11-winter` | pick a picture | It is 7 o'clock in the evening. Tap winter. | the dark one | "In winter it gets dark early." | "Yes! Winter." |
| `s11-summer` | pick a picture | It is 7 o'clock in the evening. Tap summer. | the light one | "In summer it is still light." | "Yes! Summer." |
| `s11-long` | say its name | When are the days long? | summer; other winter | "It is still light in the evening." | "Yes! In summer." |
| `s11-short` | say its name | When are the days short? | winter; other summer | "It gets dark early." | "Yes! In winter." |

A piece that isn't the one asked for still works: "Summer evenings are light." / "Winter evenings are dark." Then the tip.

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | The trees help | `s11-light`, `s11-dark`, `s11-winter`, `s11-summer` in place `hill` |
| 2 | The words long and short | Everything |
| 3 | No tree to help: only light or dark | Everything. `s11-winter` and `s11-summer` use place `sea` and the same green world in both pictures |

For `s11-long` and `s11-short` the big picture is an empty, plain daytime world with no clock.

First question after the scene: `s11-dark`.

## 12. Stage 12: What is wrong?

`{ id: 'season-fix', name: 'What is wrong?', skill: 'The seasons', line: 'One thing is in the wrong season. Find it.', noJump: true }`

**He learns:** nothing new. This checks the clues for each season.

**The scene** (about 35 seconds, place `hill`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | Summer, with the sun hat on the hill. The tag "summer" is pinned to the top of the picture | "It is summer." |
| 2 | The tree on the hill is the bare winter tree | "Something is wrong." |
| 3 | Ollie's hand presses the tree. It lifts out | "The tree is bare. That is for winter." |
| 4 | Two trees in the tray, summer and autumn. The hand puts the summer tree on the hill | "I put the summer tree back." |
| 5 | The summer world is right | "Now it is all summer." |

**His first go:** the same picture. Card "It is summer. What is wrong?" Then "Put it right." "Yes! Now it is all summer."

**Practice: fix it.** The season tag stays at the top, and the card says "It is summer. What is wrong?" (or the other season). After the right tap, the card says "Put it right."

| Id | Season | The wrong thing | What puts it right (and the other piece) | First-miss line | After the right tap |
|---|---|---|---|---|---|
| `s12-summer-tree` | summer, sun hat | bare tree | summer tree (autumn tree) | "In summer the tree has green leaves." | "Yes! That is a winter tree." |
| `s12-summer-hat` | summer, summer tree | woolly hat | sun hat (woolly hat) | "What do I wear when it is warm?" | "Yes! That is for winter." |
| `s12-winter-tree` | winter, woolly hat | tree with blossom | winter tree (summer tree) | "In winter the tree is bare." | "Yes! That is a spring tree." |
| `s12-winter-hat` | winter, winter tree | sun hat | woolly hat (sun hat) | "What do I wear when it is cold?" | "Yes! That is for summer." |
| `s12-autumn-tree` | autumn, no hat | tree with blossom | autumn tree (winter tree) | "In autumn the leaves are orange and red." | "Yes! That is a spring tree." |
| `s12-spring-tree` | spring, no hat | tree with orange leaves | spring tree (winter tree) | "In spring the tree has blossom." | "Yes! That is an autumn tree." |

The other things he could tap are the house, the mountain, and the tree or hat that is right. When it is put right: "Yes! Now it is all summer." (or the other season).

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | 2 things stay bright | `s12-summer-tree`, `s12-winter-tree`, `s12-summer-hat`, `s12-winter-hat` |
| 2 | 3 things stay bright, all four seasons | Everything |
| 3 | The whole picture | Everything |

First question after the scene: `s12-winter-hat`.

## 13. The game: Dress the tree

A treat, not a test. No timer, no score, no losing, and it sends nothing to `Stars` or the ladder.

- **When:** once stage 8 is passed, the end card of a sitting has one more button with the small summer tree on it: "Dress the tree". It is never forced. Grown-ups can open it from their panel too.
- **Screen:** the bare tree stands big in the middle of the picture, with 6 pencil rings on its branches. The tray has four pieces: a bunch of green leaves, a bunch of orange leaves, a blossom, and a small heap of snow.
- **Play:** the card says "Make it autumn." Each right tap or drag puts a bunch on the next ring, with a soft paper sound. After the sixth, the world turns to that season, the tree sways once, and the voice says "It is autumn!" In autumn, three leaves fall.

| The card says | Right piece | If he picks another piece |
|---|---|---|
| Make it spring. | blossom | "We need blossom for spring." |
| Make it summer. | green leaves | "We need green leaves for summer." |
| Make it autumn. | orange leaves | "We need orange leaves for autumn." |
| Make it a snowy winter. | snow | "We need snow." |

- The other piece glides up, touches the ring, and glides back. After two of those, the right piece gets the amber ring.
- Three trees make one game, never the same season twice. Then: "The tree is dressed. Well done." and two buttons, "Home" and "Next". Next goes on with the lessons.

## 14. The pictures

Rules from `SCRIPT.md` section 7 still hold: no text, faces, people or animals, worlds under 400 KB, pieces under 80 KB, `.webp` in `science/living-earth/art/`.

**Watch the green.** In the first batch the dark leaves of the tree came out grey, because a green background was taken out of a green piece. Claude has repaired them. For each sheet, use a flat background colour that none of its pieces contain, and look at every cut piece on white and on dark before you use it.

**Three worlds**, each made from your finished `world`, never from each other: "Make an exact copy of the attached picture with only these changes. Nothing moves or changes size. The sky, sea, river, lake, cliff, house, beach and cut-open ground stay the same."

1. `world-spring`: the row of forest trees has small, fresh, pale green leaves and a little pink blossom. The grass is a fresh, light green.
2. `world-autumn`: the row of forest trees has orange, red and golden leaves. The grass is a little yellower.
3. `world-winter`: the row of forest trees has bare brown branches. The grass is a dull grey-green. **No snow.**

Lay each over `world`. If something has shifted, use the way that worked for the snow: keep `world` underneath and show only the changed land through a cut-out shape.

**Three trees**, made from your finished `tree` piece, on the same size of canvas with the trunk in exactly the same place: `tree-spring` (small pale leaves and pink blossom), `tree-autumn` (orange, red and golden leaves), `tree-winter` (the same trunk with bare branches, no snow).
All four trees also show large, up to 620 high on the picture. Paint them at least 900 pixels high, `tree` included, and save a big copy of each as `tree-…-big.webp`.

**Three sheets of pieces**, with the specimen-sheet prompt in `PAPER-LOOK.md` section 2:

- `sheet-hot-cold`, 4 across and 2 down: a clear pale blue ice cube · the same ice cube half melted, smaller and rounded, in a little water · a flat blue puddle · a white snowball · a red ice lolly on a stick · a small camp fire with three flames and two logs · a plain mug with curls of paper steam · a woolly hat.
- `sheet-sky-2`, 4 across and 2 down: a full round Moon, pale cream and grey with a few soft round marks and no face · one small five-pointed cream star · a long soft strip of white fog · a second, different strip of fog · a wide rainbow arch with seven clean bands, red on the outside and violet on the inside · a big dark blue-grey storm cloud · one yellow lightning bolt · a straw sun hat.
- `sheet-dress`, 4 across and 1 down: a bunch of green leaves · a bunch of orange and red leaves · a cluster of pink blossom · a small heap of snow.

The Moon must not look like the Sun: no rays, no yellow. The clock and the "very long time" bar are drawn by the app.

## 15. Before you hand it back

- `node tools/check-game.mjs science/living-earth.html` and `node tools/check-all.mjs` pass.
- Played from stage 1 to the end in a browser at 1366×650, 1024×768 and 390×844, clicking only what can be seen, with no console errors.
- Each question in this script has been seen at least once, and each wrong choice has been tried.
- One full play in calm mode, and one using only taps, with no dragging.
- Stages 1 to 3 look and play as they did before.
- A saved game from the three-stage version opens at the right place and goes on to stage 4.
- A child who taps at random stays in stage 1.
- The storm has been watched at full speed: one soft flash and no flicker.
- The screenshots pass the "Is it premium yet?" list in `PAPER-LOOK.md`.
- Hand back: your branch name, screenshots of each stage's scene and each kind of question, and a list of anything you had to change from this script and why.

Every spoken line is in this file, so don't edit `VOICE-TO-RECORD.md`.
