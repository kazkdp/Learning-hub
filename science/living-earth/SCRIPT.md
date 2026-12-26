# Living Earth: the script for the first three stages

For the AI that builds this app (Kas has chosen ChatGPT). Claude wrote this script and checks the result. Kas agreed the plan it comes from on 22 Dec 2026: https://claude.ai/artifact/GEDktUaEgw5iBVTyfqhvtH

**Stages 1 to 3 are built and Claude has checked them (23 Dec 2026). The next stages are in `SCRIPT-2.md`.** This file covers chapter 1 (Weather), stages 1 to 3, all Reception (`eyfs`), and the rules every later stage follows. If something here is unclear or can't work, say so in your reply. Don't make up new questions, facts or stages.

## 1. The job

- Files: `science/living-earth.html` and the folder `science/living-earth/` only. Nothing else in the repository changes. Claude registers the app and Kas says when it goes live.
- Read first: `AGENTS.md`, `RULES.md`, `PAPER-LOOK.md`, `AI-INSTRUCTIONS.md`, and the notes at the top of `kit/ladder.js`, `kit/turn.js`, `kit/guard.js` and `kit/paper.js`. You may read `science/human-body/` to see how My Body does things, but never load its files.
- Use the hub's own parts: `Ladder.create` for moving on, `Stars.*` for stars and saving, `Guard.create` for the tap guard, `Turn.show` for the Watch me, `Kit.speak` for the voice, `Paper.label` and `Paper.glide` for names and movement. Don't write your own version of any of them.
- Hub rules that are easy to miss: no timer, no score, no buzzer, no red cross, no confetti, no links off the site, no text inside a picture.
- Page: `data-paper="sky"`, `data-weave="linen"`. Section Science, title "Living Earth". Test hook: `window.livingEarthGame = { ladder }`.

## 2. The world

There is one picture of a paper world. It fills the left 60% of the screen and stays there the whole time. The question card is at the top right and the answers are under it (`PAPER-LOOK.md` section 3).

Positions below are on a picture 1536 wide and 1024 high. Claude has checked them against the picture Kas approved on 23 Dec 2026, `art-brief/world-approved.jpg`. The app never shows that file; it is the reference for every picture.

**Three places to look at the same world.** Each is a window onto the one picture, so nothing extra is painted. The window glides from one to another in about a second. The question comes after it has stopped.

| Place | Window (x, y, width, height) | Sun at | Cloud at |
|---|---|---|---|
| `world` | 0, 0, 1536, 1024 | 1330, 150 or 560, 160 | 700, 190 or 1130, 190 |
| `hill` | 0, 170, 960, 640 | 84% across, 20% down | 56% across, 22% down |
| `sea` | 576, 190, 960, 640 | 14% across, 20% down | 60% across, 22% down |

In `world`, Sun 1330 goes with cloud 700, and Sun 560 goes with cloud 1130, so they are never close together.

**Loose pieces and where they stand**

| Piece | Place and size | What it does |
|---|---|---|
| Sun | about 190 wide | Glides in from the side. When found, its ring of rays turns a little, once |
| Rain cloud | about 300 wide | Glides in. Rain falls from its underside |
| Rain | a band under the cloud, 260 wide, down to the ground | Paper drops fall slowly. Drawn by the app from one painted drop |
| White clouds A and B | about 280 and 340 wide | Used for "cloudy" and as the snow cloud |
| Snow | falls from white cloud A | Paper flakes drift slowly, and the plain world fades into the snowy world |
| Tree | stands on the front hill at 330, 762, about 190 high | Still, or bent by the wind |
| Washing line | on the front hill between the tree and the house, its feet at 475, 800, about 120 wide | Still, or blown out sideways |
| Sailing boat | on the sea at 1370, 818, clear of the island, about 150 wide | Still, or leaning with a full sail |
| Leaves | 4 or 5 blow past from left to right | Only when it is windy |
| Wind piece | a curl of paper ribbon | Only used to make wind. It is a piece to pick, not something that is really in the sky |

**The world must tell the truth**

- When the wind blows, the tree, the washing and the boat all move. The house, the mountain and the cliff never do.
- Rain and snow never fall together, and there is never snow on the ground while it rains.
- "Sunny" has the Sun and no cloud. "Cloudy" has clouds A and B and the rain cloud with no rain, and no Sun. "Rainy" has the rain cloud, rain and no Sun. "Windy" has no Sun and no cloud. "Snowy" has cloud A, snow, white ground and no Sun.
- Nothing in the world talks or has a face. The voice says "This is a cloud", never "I am a cloud".
- Never say "Look at the Sun". Children must not learn to look at the real one.

**Calm mode** (`Paper.calm()`): things are simply in their place. Rain and snow are shown as still drops and flakes. The bent tree, blown washing and leaning boat are shown without moving, and that is still enough to answer every question.

## 3. How every stage runs

1. **Start card** (first visit only), then the hub's card for this stage: "✨ New kind of puzzle!" with the stage name and its line. All three stages are new kinds.
2. **Ollie shows it**, with `Turn.show`. The curtains open on the world. The scene plays, then Ollie does one example with the paper hand. Then the hand goes to the child.
3. **His first go is the same example.** No star, and it doesn't move the level.
4. **Practice**, one question at a time, chosen by the ladder.
5. **End card** after a sitting, as in every app.

Ollie is the hub's usual helper and only appears in step 2. He talks about himself ("I tap the cloud"), and never gives the child an instruction or a question while he has the hand.

**The first practice question of a new stage** is fixed below, because it is about the last thing the child saw.

**Choosing the place:** use `hill` or `sea` only when every choice in the question can be seen there. The boat is only in `sea` and `world`, and the tree and washing only in `hill` and `world`.

**Choosing the next question:** never the same thing twice running, never the same thing in the same place within four questions, and change the place at least every third question.

**What can be tapped.** In steps 1 and 2 the things to choose from stay bright and the rest of the picture fades towards the page. In step 3 nothing fades. Tapping empty sky, grass or sea is not a mistake: nothing happens. Tapping another thing that has a name in this script is a miss. Every tap area is at least 56 pixels across on the screen.

**Help, the same in all three stages**

| When | What happens |
|---|---|
| 12 seconds with no tap | The question is said once more and the picture pulses gently. This counts as `prompted` |
| First miss | That choice fades. The voice says the tip from the table |
| Second miss | The right answer gets the amber ring |
| Fourth miss, or no choices left | The right answer gets the green ring, the voice says the "shown" line, and play carries on |

The first try decides the result: send one `Stars.win` or `Stars.miss` for each question, and nothing for later tries. Finding questions use the skill name "Finding the weather", making questions "Making the weather" and word questions "Weather words". Pass `stageId`, `band: 'eyfs'`, `support`, `ms` and `impulsive`.

## 4. Stage 1: Sun, cloud, rain

`{ id: 'sun-cloud-rain', name: 'Sun, cloud, rain', skill: 'Finding the weather', line: 'Find the Sun, the cloud and the rain.' }`

**He learns:** the Sun, a cloud, rain, and that rain falls from a cloud.

**The scene** (about 30 seconds, place `world`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | The world is there. Nothing moves | "This is a world made of paper." |
| 2 | The Sun glides in from the right. Its name tag draws on | "This is the Sun." |
| 3 | The tag goes. The Sun stays | "It is sunny." |
| 4 | The rain cloud glides in from the left. Its tag draws on | "This is a cloud." |
| 5 | The tag goes. Rain falls. The tag "rain" draws on | "This is rain." |
| 6 | The tag goes. The cloud lifts a little while the rain falls | "The rain falls from the cloud." |
| 7 | The rain stops | nothing |
| 8 | Ollie's hand goes to the cloud and presses | "I tap the cloud." |
| 9 | Rain falls for 3 seconds, then stops | "Now it rains." |

**His first go:** card "Tap the cloud. Make it rain." Rain falls. "Yes! It is raining."

**Practice: find it**

| Id | The card says | Right answer | First-miss tip | Shown |
|---|---|---|---|---|
| `s1-sun` | Tap the Sun. | Sun | "It is round and yellow." | "This is the Sun." |
| `s1-cloud` | Tap the cloud. | cloud | "It is up in the sky. It is grey." | "This is the cloud." |
| `s1-rain` | Tap the rain. | rain | "It is lots of drops, falling down." | "This is the rain." |
| `s1-from` | What does the rain fall from? | cloud | "Look at the top of the rain." | "Rain falls from the cloud." |

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | 2 things stay bright, far apart | `s1-sun`, `s1-cloud`, `s1-rain`. The pair is always the Sun with the cloud, or the Sun with the rain. When the pair is the Sun and the cloud, no rain falls |
| 2 | 3 things stay bright | `s1-sun`, `s1-cloud`, `s1-rain`, with all three showing |
| 3 | The whole picture | All four questions |

First question after the scene: `s1-rain`.

**When he is right:** "Yes! The Sun." / "Yes! The cloud." / "Yes! Rain." The Sun's rays turn, the cloud gives a little rain, or the drops make small splashes. Nothing more is said.

## 5. Stage 2: Wind and snow

`{ id: 'wind-snow', name: 'Wind and snow', skill: 'Making the weather', line: 'Now you make the weather.', noJump: true }`

**He learns:** wind moves things. Snow is white and cold. He can make the weather.

**The scene** (about 45 seconds, place `world`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | The tree, washing and boat are still | "Everything is still." |
| 2 | The wind piece glides into the sky and fades away. The tree bends and leaves blow past | "Now it is windy." |
| 3 | The tree keeps moving. Its tag draws on | "The wind moves the tree." |
| 4 | The washing blows. Its tag draws on | "It moves the washing." |
| 5 | The boat leans. Its tag draws on | "It moves the boat." |
| 6 | The wind stops and the tags go | "Now everything is still." |
| 7 | White cloud A glides in and flakes fall. The ground turns white. The tag "snow" draws on | "This is snow." |
| 8 | The snow keeps falling | "Snow is white. Snow is cold." |
| 9 | The snow stops, the ground turns green and the cloud leaves. Two pieces are in the tray: the Sun and the snow cloud | "I want to make it snow." |
| 10 | Ollie's hand takes the snow cloud up into the sky | "I put the snow cloud in the sky." |
| 11 | It snows | "Now it snows." |

**His first go:** card "Make it snow." with the same two pieces. "Yes! You made it snow."

**Practice A: find it**

| Id | The card says | Right answer | First-miss tip | Shown |
|---|---|---|---|---|
| `s2-snow` | Tap the snow. | falling snow or white ground | "It is white." | "This is the snow." |
| `s2-cold` | Tap something cold. | falling snow or white ground | "Snow is cold." | "The snow is cold." |
| `s2-wind` | Tap something the wind is moving. | tree, washing or boat | "Look for something that moves." In calm mode: "Look for something that is leaning." | "The wind moves the tree." (or washing, or boat) |

- With `s2-snow` and `s2-cold`, the other choices are the Sun, then the Sun and the house. This is the one time the Sun shows while it snows. Rain never shows.
- With `s2-wind`, the other choices are the house, the mountain and the cliff, because the wind doesn't move them.

**Practice B: make it.** The pieces lie in a tray under the card. He taps a piece, or drags it to the sky. Both work. It glides up and its weather begins.

| Id | The card says | Right piece | First-miss tip |
|---|---|---|---|
| `s2-make-sun` | Make it sunny. | Sun | "Find the Sun." |
| `s2-make-rain` | Make it rain. | rain cloud with drops | "Find the cloud with drops." |
| `s2-make-snow` | Make it snow. | white cloud with flakes | "Find the cloud with snow." |
| `s2-make-wind` | Make it windy. | wind piece | "Find the curly piece." |

- **A piece that isn't the one asked for still works.** Its weather plays for 2 seconds and the voice says what it did: "That makes it sunny." / "That makes it rain." / "That makes it snow." / "That makes it windy." Then the piece glides back and fades, and the tip is said. It counts as a miss, but the child only sees what that piece does.
- **Shown:** the right piece glides up by itself. "This makes it snow." (or sunny, rain, windy)

| Step | Note for grown-ups | What it asks |
|---|---|---|
| 1 | 2 to choose from | `s2-snow`, `s2-wind` with 2 bright. Make it with 2 pieces, never the two clouds together |
| 2 | 3 to choose from | `s2-snow`, `s2-wind` with 3 bright. Make it with 3 pieces |
| 3 | The whole picture, and 4 pieces | All three find-it questions with nothing faded. Make it with all 4 pieces |

About half the questions are find it and half are make it. First question after the scene: `s2-make-snow` with the Sun and the snow cloud in swapped places.

**When he is right:** "Yes! Snow." / "Yes! Snow is cold." / "Yes! The wind moves it." / "Yes! You made it rain." (or snow, sunny, windy). The weather he made plays for 3 seconds. That is his reward, so don't cut it short.

## 6. Stage 3: Say its name

`{ id: 'weather-words', name: 'What is the weather?', skill: 'Weather words', line: 'Say what the weather is like.', noJump: true }`

**He learns:** the words sunny, cloudy, rainy, windy, snowy.

**The scene** (about 35 seconds, place `world`)

| # | What moves | What the voice says |
|---|---|---|
| 1 | The Sun glides in. The word card "sunny" is laid beside the picture | "It is sunny." |
| 2 | The Sun leaves and three clouds come. Card "cloudy" | "It is cloudy." |
| 3 | The two white clouds leave and rain falls. Card "rainy" | "It is rainy." |
| 4 | The cloud leaves. The wind blows. Card "windy" | "It is windy." |
| 5 | The wind stops. It snows. Card "snowy" | "It is snowy." |
| 6 | It rains again. Two cards lie under the question: "rainy" and "sunny" | "Drops are falling." |
| 7 | Ollie's hand picks "rainy". The card is pinned to the picture | "I pick rainy." |

**His first go:** card "What is the weather?" with the same rain and the same two words. "Yes! It is rainy."

**Practice: say its name.** The card always says "What is the weather?" He picks one word card. The cards have only the word on them, because a picture would give the answer away.

| Id | The world shows | Other words allowed | First-miss tip |
|---|---|---|---|
| `s3-sunny` | the Sun | cloudy, rainy, windy, snowy | "The Sun is out." |
| `s3-cloudy` | three clouds, no rain | sunny, windy, snowy | "The sky is full of clouds." |
| `s3-rainy` | rain | sunny, windy, snowy | "Drops are falling." |
| `s3-windy` | the tree, washing and boat moving | cloudy, rainy, snowy | "The tree is moving." |
| `s3-snowy` | snow and white ground | sunny, rainy, windy | "The ground is white." |

"Cloudy" is never a choice when it rains or snows, because there is a cloud and it would be a fair answer. "Sunny" is never a choice when it is windy, because the sky is clear.

**Shown:** the right card is pinned on by itself. "It is rainy." (or the other word)

| Step | Note for grown-ups | How the words are read |
|---|---|---|
| 1 | 2 words, read out straight away | Straight after the question. Each card lifts as its word is said |
| 2 | 3 words, read out after a pause | After 5 quiet seconds |
| 3 | 3 words, in the `hill` and `sea` places | After 5 quiet seconds |

Reading the words out is not help, so it never counts as `prompted`. Tapping the speaker on the question card says the question and the words again. First question after the scene: `s3-snowy`.

**When he is right:** the card is pinned to the picture and the voice says "Yes! It is sunny." (or the other word).

## 7. The pictures

Kas has approved the picture of the whole world: `art-brief/world-approved.jpg`. Attach it as the style reference every time. Match its paper, light and colours. No text, faces, people or animals in any of them. Save finished pictures as `.webp` in `science/living-earth/art/`, the worlds no bigger than 400 KB each and the pieces no bigger than 80 KB each.

**Two worlds** (3:2, as large as you can)

1. `world`: "Make an exact copy of the attached picture with one change: take away the single tree on the front hill and the soft shadow it throws on the meadow, and finish the hill, the lake's edge, the meadow and the mountain behind it. Everything else stays exactly the same, in the same place and size."
2. `world-snow`, made from your finished `world`, not from the approved picture: "Make an exact copy of the attached picture after snow has fallen: clean white paper snow on the hills, mountain, forest, meadow, cliff top, island, beach and roof. The sky, the sea, the river, the lake and the cut-open ground stay the same. Nothing moves or changes size."

Lay the two over each other. If anything has shifted, paint `world-snow` again, because the app fades from one to the other.

**Two sheets of pieces.** Use the specimen-sheet prompt in `PAPER-LOOK.md` section 2, with these pieces:

- `sheet-sky`, 4 across and 2 down: the Sun's plain round middle · the Sun's ring of short rays, with an empty centre · a soft grey rain cloud · a rounded white cloud · a long white cloud · one blue raindrop · one white snowflake with six simple arms · a curl of pale blue ribbon.
- `sheet-wind`, 4 across and 2 down: the single tree standing straight · the same tree bent to the right by wind · a short washing line between two posts with a towel and two socks hanging down · the same washing line with everything blown to the right · a small sailing boat, upright, its sail loose · the same boat leaning to the right, its sail full · one green leaf · the single tree standing straight with snow on it.

Cut each piece out with a clean transparent background and no green edge. The pairs must be the same size, with their feet in the same place, because the app swaps one for the other. In the snowy world, use the snowy tree and leave out the washing line.

**Real photos** come later, one in a paper frame at the end of a stage. Claude will find them. Leave them out for now, and never use a made picture as a "real" photo.

## 8. Sounds

Rain, wind and snow may have a very quiet sound of 2 or 3 seconds, made in code and off when the hub's sounds are off. No thunder in these stages.

## 9. Before you hand it back

- `node tools/check-game.mjs science/living-earth.html` has no errors except that the app isn't registered yet, which is Claude's job.
- Played from start to finish in a browser at 1366×650, 1024×768 and 820×1180, clicking only what can be seen, with no console errors.
- Each question in this script has been seen at least once, and each wrong choice has been tried.
- One full play in calm mode, and one using only taps, with no dragging.
- A child who taps at random stays in stage 1.
- The screenshots pass the "Is it premium yet?" list in `PAPER-LOOK.md`.
- Hand back: your branch name, screenshots of each stage's scene and each kind of question, and a list of anything you had to change from this script and why.

Every spoken line is in this file, so don't edit `VOICE-TO-RECORD.md`. Claude records the voice once the words are settled, and the browser's voice says them until then.
