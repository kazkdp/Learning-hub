# Living Earth: three more worlds

For the AI that paints and builds this app (Kas has chosen ChatGPT). Read `LEARNED.md` first.

**Why.** Kas played stage 16 and saw that one picture can't teach every land word. The hills run into the flat land, the valley hardly shows, the river is thin, the beach is a strip and the island is tiny. A child who only ever sees one river can learn "the wiggly bit under the mountain". So our world stays as **home**, and three new worlds each show their own words clearly.

**Two parts, with a stop between them.** Part 1: paint the three worlds and show them to Kas. **Stop.** Part 2 only after Kas says he approves them.

---

# Part 1: paint the worlds

Change nothing in the app in this part. Follow the flat layout for where things are and how big they are, and turn it into beautiful real papercraft. Match `art-brief/world-approved.jpg` for paper, light and colour, so it is clearly the same book.

| World | Layout | What must be clear at once |
|---|---|---|
| `uplands` | `art-brief/worlds/layout-uplands.png` | One very high mountain with a little snow on top. Two big round green hills, much lower than the mountain. A deep valley between them with a flat, pale green floor. A river along the valley floor. A forest of separate trees on the right-hand hill |
| `waters` | `art-brief/worlds/layout-waters.png` | A wide river with big bends. It starts thin at the foot of the mountain, gets wider, and runs into the sea on the left. One small river joins it. A large lake at the front with land all the way round it. A small forest. One small hill at the back |
| `shore` | `art-brief/worlds/layout-shore.png` | A big sandy beach at the front. Tall, steep, bare cliffs with grass on top, standing in the sea. A large green island with sea all the way round it, touching nothing. Open sea. A green hill behind the cliffs |

**For every world**

- Landscape 3:2, at least 1536 × 1024. The sky is empty: no Sun, clouds or birds. The app adds those.
- No people, animals, faces, words, letters, numbers, arrows, boats, houses, border or frame.
- **Each named thing has its own clear edge:** a pale cut-paper rim and a soft shadow against whatever is behind it. Two greens that touch are clearly different greens.
- River, lake and sea are all natural blues. He must tell them apart by shape and size, not by a colour code.
- The river never crosses itself. The lake touches no other water.
- Make it a different place from home, not a copy of home with things moved about.

**Check each one yourself before you show it.** Shrink it to 400 pixels wide. Can you still point at every thing in its row in one second? If not, paint it again.

Save them as `art-brief/worlds/uplands.png`, `waters.png` and `shore.png`. Show Kas all three in the chat, with one line on anything you aren't sure about. If he wants a change, change that one thing and keep the rest. **Then stop and wait.**

---

# Part 2: put them into the app

Only after Kas has approved the three pictures. Where this disagrees with `SCRIPT-3.md` or `SCRIPT-MOVEMENT.md`, this one wins. Stage ids, question ids, names, steps, scoring and levelling don't change.

## 1. What changes and what doesn't

| Stages | |
|---|---|
| 13, 14, 15, 16, 19 | Change, as below |
| 17 Put the land back, 18 From above, the game Mixed-up world | Stay at home. They are about knowing one place well |
| Everything else | Doesn't change |

## 2. Each world and its words

| World | He can be asked for |
|---|---|
| home (`world`, and `coast` for the last three) | mountain, hill (the front hill), forest, river, lake, sea, beach, cliff, island. **No longer the valley** |
| `uplands` | mountain, hill, valley, forest, river |
| `waters` | mountain, forest, river, lake, sea |
| `shore` | hill, beach, cliff, island, sea |

- Each new world can also be **flipped** left to right, so left and right never give the answer. Turn the picture, the outlines and the pins. Never turn the words.
- Trace one outline and one pin for each word on each **finished** picture, not from the layout. Keep each world's outlines, pins and tag places together in one new file, `worlds.js`, that `land.js` reads. Year 4 will use the same file.
- **Picture choices:** the places he can tap, the tags, and the name cards in stage 16 always come from the same world's row.
- **Word cards** ("Which water is salty?", "Where does the land meet the sea?") and the two cards that put a label right in stage 19 keep the choices written in `SCRIPT-3.md`. A wrong word doesn't have to be in the picture. But the right answer always is, and when the question compares things, all of them are: `s13-high` uses home and `uplands`, the three water questions use home and `waters`, `s15-water` uses `coast` and `shore`, and `s15-coast` uses `shore` and the **whole** home picture, not the close-up.
- In `waters`, the narrow sand and the small hill aren't asked for and aren't choices.
- Where one thing lies on another, the tap goes to the front thing that is a choice. In `uplands`, both green hills are right for "Tap a hill.", and when he is asked for the valley, a tap on its river is right too.
- A tag never covers the thing it names, or any other thing that can be tapped.

## 3. Which world a question uses

| Step | World |
|---|---|
| 1 | The world the stage was taught in |
| 2 | That world and home |
| 3 | Every world that has the word, flipped half the time |

The valley uses `uplands` in every step, and is flipped from step 2.

- **Stay in one world for at least three questions** when the ladder allows it. Then change.
- **How it changes:** the last picture stays until the next is ready, then one melts into the other. Never go through home in between.
- **The first time ever that he meets a world,** in a scene or a question, the view goes from home into the matching place (the mountain, the river or the coast), and the new world opens from there like a page in a pop-up book. The voice says "This is another place." Remember this in the game's own save. A child who is already past stage 16 gets it too, before his first review question in that world.
- In calm mode it simply fades.

## 4. The scenes

The lines stay as they are now, except where written. Each scene starts at home and opens its world as in section 3. Count the beads again.

**Stage 13, in `uplands`.** He pulls up the left hill, then the mountain, as now. For this, paint `uplands-back`, the approved picture without the left hill and the mountain and with nothing else moved, and cut those two out as pieces. Then the valley floor glows, and then the forest lifts. First go: the mountain.

**Stage 14, in `waters`.** The paper boat starts on the thin end of the big river and he draws it down to the sea, as now. The view goes with it. Then the lake. First go: the lake.

**Stage 15, in `shore`.** The line of light runs along the edge of the land, and he follows it, as now. Then beach, cliff, island. First go: the cliff.

**Stage 16.** The scene stays at home. In step 1 the questions use home and the world that shows the word best: mountain, forest `uplands`; river, lake, sea `waters`. Steps 2 and 3 follow section 3, with beach, cliff and island in `shore` too. Names he has found stay on the picture only while he stays in that world.

**Stage 19.** The scene stays at home. The questions use:

| Id | Worlds |
|---|---|
| `s19-lake` · `s19-forest` · `s19-mountain` | home, `waters` |
| `s19-river` | home, `uplands`, `waters` |
| `s19-beach` · `s19-island` | `coast`, `shore` |

The other tags in the picture are always right, and come from that world's row.

## 5. Tips that were only true at home

| Id | New first-miss tip |
|---|---|
| `s14-downhill` | "It is long, and it bends." |
| `s14-round` | "I could walk all the way round it." |
| `s19-forest` | "Look at the water with land all round it." |

Look for any other line in these five stages that is only true of the home picture, and tell Claude about it in the handover.

## 6. The pictures in the app

`uplands`, `uplands-back`, `waters` and `shore` as `.webp` in `art/`, 1536 × 1024, under 400 KB each. The two pieces under 80 KB, with clean transparent edges. Load a world when its stage is near, not at the start.

Bring them alive in a small way, as home is: the app's clouds drift in the sky, and there are small ripples on the water. Keep still anything he is being asked about.

## 7. Before you hand it back

- Change only `science/living-earth.html` and files inside `science/living-earth/`. Raise `?v=` for every file you change. Never push to `main`.
- `check-game` and `check-all` pass.
- **Every word tapped once in every world that has it,** normal and flipped, at the middle of the thing and near its edge. Every tag looked at once in every world.
- Twelve questions in a row in stages 14 and 16, watching only the joins. No flash of home, no blank.
- Stages 13 to 16 and 19 looked at with your own eyes at 1366×650 and 820×1180, with the four checks in `LEARNED.md`.
- One old save that is already past stage 19, and one play in calm mode.
- The page is never wider than the window.
- Don't test the rest again. Play one question in stages 1, 12, 17, 18 and 25 to see they still open.
- Add a part called "Worlds" to `HANDOVER.md`: what you tested, what you didn't, and anything different from this script. No screenshots.
