# Living Earth: the seasons without leaning on the tree

For the AI that builds this app (Kas has chosen ChatGPT). Read `LEARNED.md` first. This script changes stages 6 and 8 to 12, and mends one fault. Where it disagrees with `SCRIPT-2.md` or `SCRIPT-MOVEMENT.md`, this one wins. Everything it doesn't name stays exactly as it is: stage ids, names, steps, scoring, levelling, movement.

## 0. Where the app is now (this part wins over the rest)

Checked on 23 December after the Worlds work: **nothing in sections 1 to 9 has been built yet.** There is no garden, stage 11 still asks him to drag a tree to make the evening light or dark, and the page still grows wider when the wind blows (2666 pixels wide in a 2033 window on the hill).

Since this script was written, the playtest fixes added a guided tree to dress in stages 6, 8, 9 and 10, snow and a longer scene in stage 6, and dressed trees in the pictures. **Keep all of that.** It is how the tree teaches the season first. The garden comes after it. So:

- **Don't make the scenes of stages 6 and 8 any longer.** Leave out the pool, gloves and garden rows that sections 2 and 3 add to them. He meets each of those things, and the garden, just before the first question that needs them, as "Meet it first" in section 1 says. The first time a garden opens in a season, the line is "This is the garden in summer." (and so on).
- Never the guided tree and a "Meet it first" straight after each other. A scored question comes in between.
- Winter can have snow or not in the big world, as now. The winter garden has frost only.
- Where a tree picture is used, use the dressed one the app has now.
- Stage 11 changes completely, as in section 6. Its old way of putting a tree in the evening picture goes.

## 1. The idea

The tree still teaches each season first. Then he meets the same season in a **garden**, with things that belong only to that season. By the end he can name a season with no tree in the picture.

**The garden** is behind the little red-roofed house. It comes out of the house and goes back into it, like every close-up. It is the same garden all year; only the season changes.

| Season | The garden | The things the app lays in it |
|---|---|---|
| spring | fresh pale green grass, soft blue sky | daffodils by the fence |
| summer | rich green grass, bright blue sky | paddling pool on the grass, sun hat on the fence post |
| autumn | yellower grass, pale sky | heap of fallen leaves on the grass, conkers on the step |
| winter | white frost on the grass and the fence, pale grey sky | woolly hat on the fence post, gloves on the step |

- **No tree in or behind the garden.** No snow either: frost is enough.
- A **garden card** is the garden with its things in it. Each thing is at least a quarter of the card's width.
- Don't add raincoats, wellies, umbrellas or ice lollies. They aren't only for one season.

**Meet it first.** Some children have already passed stages 6 and 8, so they won't see the new scenes. The first time a thing or a garden is about to be used in a question, and he has never seen it in a scene, show it first: it glides in, its line below is said once, and then the question comes. Keep a list of what he has met in the game's own save. At most two introductions before one question, and never ask with a garden he hasn't met. So:

- **A whole garden is one introduction:** it opens, "This is the garden in summer.", then one line about its main clue (daffodils, paddling pool, conkers or frost). Its other things get their own introduction only when a question is about them.
- **More than two gardens still unmet?** Introduce two, the right answer first. If the question has a tree version, ask that this time. If it only has gardens, ask it with just the gardens he has met, never fewer than two. Introduce the rest before later questions. Once he has met all the gardens in a question, ask it in full.

| Thing | Line |
|---|---|
| sun hat · paddling pool | "A sun hat is for warm days." · "A paddling pool is for warm days." |
| woolly hat · gloves | "A woolly hat is for cold days." · "Gloves are for cold days." |
| daffodils | "Daffodils grow in spring." |
| conkers · fallen leaves | "Conkers fall in autumn." · "Leaves fall in autumn." |
| frost | "Frost is ice on cold grass." |

**How often.** Step 1 of stages 6 and 8 may use only trees. In every other step of stages 6 and 8 to 12, at least half the season pictures have no tree. Never mix a tree card and a garden card in one question.

## 2. Stage 6: Summer and winter

**Scene:** keep it. After "I wear a sun hat." the paddling pool glides in: "I play in a paddling pool." After "I wear a woolly hat." the gloves glide in: "I wear gloves." Then, after the tree goes back, the view goes to the house and the garden opens: "This is the garden in summer." It turns to winter: "This is the garden in winter. There is frost." Then the two tree cards as now. Count the beads again.

| Id | Step | What changes |
|---|---|---|
| `s6-winter` · `s6-summer` | 1 | Nothing. Trees |
| `s6-garden-winter` · `s6-garden-summer` | 2 | New, pick a picture, two garden cards. "Tap winter." · "Tap summer." Tips "Look for the frost." · "Look for the paddling pool." Right "Yes! Winter." · "Yes! Summer." |
| `s6-word-summer` · `s6-word-winter` | 2 | The big picture is the garden half the time. Tips there: "I can see a paddling pool." · "I can see frost." |
| `s6-sunhat` · `s6-woolly` | 2 | Nothing |
| `s6-gloves` · `s6-pool` | 2 | New, sort it. "When do I wear these?" winter, "Gloves are for cold days.", "Yes! In winter." · "When do I play in this?" summer, "A paddling pool is for warm days.", "Yes! In summer." |
| `s6-cold` · `s6-warm` | 3 | **Garden cards, never trees.** Tips "Look for the frost." · "Look for the sun hat." |

## 3. Stage 8: Spring and autumn

**Scene:** keep it up to "The leaves fall down." Then the tree goes back, the garden opens in spring and the daffodils come up: "Daffodils grow in spring." It turns to autumn, conkers drop softly on to the step: "Conkers fall in autumn." Then the two tree cards as now.

| Id | Step | What changes |
|---|---|---|
| `s8-spring` · `s8-autumn` | 1 | Nothing. Trees |
| `s8-summer` · `s8-winter`, and the four `s8-word-…` | 2 | Trees half the time, gardens half the time. With garden cards the card says "Tap spring." (and so on). Garden tips: "I can see daffodils." · "I can see a paddling pool." · "I can see conkers." · "I can see frost." |
| `s8-daffodils` · `s8-conkers` | 3 | New, say its name, with only the thing itself in the big picture. "When do I see daffodils?" spring · "When do I see conkers?" autumn. Tips "It is after winter." · "It is after summer." Right "Yes! In spring." · "Yes! In autumn." Words: all four seasons |

## 4. Stage 9: Round the year

The ring holds four trees in step 1. In steps 2 and 3 it holds four gardens half the time, never a mix. Garden tips: to summer "Next come the warmest days." · to autumn "Next, conkers fall." · to winter "Next come the coldest days." · to spring "Next, daffodils grow." The scene doesn't change.

## 5. Stage 10: Weather in each season

`s10-snow`, `s10-cold` and `s10-warm` always use **garden cards**, in the scene and in his first go too. Tips: `s10-snow` stays "Snow needs cold weather." · `s10-cold` "Look for the frost." · `s10-warm` "Look for the paddling pool." The yes and no questions keep the big world, and show the garden half the time.

## 6. Stage 11: Long days and short days

A tree can't make the evening dark, so **he never puts a tree on the picture here.** He says what he thinks, and then the Sun shows him.

**The day runs.** The clock starts at 12 o'clock, in daylight. After his right answer the hands glide round to 7 while the Sun crosses the sky on its pencil arc, about 4 seconds in all.

- **Summer:** the arc is long and high. At 7 the Sun is lower, but still up, and it is light.
- **Winter:** the arc is short and low. The Sun goes down when the clock says about 4, and the sky is dark well before 7.

The season's word is on a tag. The hat for that season is on the hill, as in stage 6.

**Scene:** rows 1 to 5 of `SCRIPT-2.md` and Ollie's "I pull the Sun across." stay. In place of rows 6 and 7:

| # | What moves | Voice |
|---|---|---|
| 6 | Winter world, clock at 12, daylight. The card asks | "It is winter. Is 7 o'clock light or dark?" |
| 7 | Two cards: the same house with a light sky, "light", and with a dark sky, "dark". Ollie's hand taps dark | "I pick dark." |
| 8 | The day runs | "The Sun goes down early. It is dark." |

**First go:** the same question. "Yes! It is dark."

| Id | Step | Kind | Card says | Right | First-miss tip | Right |
|---|---|---|---|---|---|---|
| `s11-dark` | 1 | pick a picture: light or dark | It is winter. Is 7 o'clock light or dark? | dark | "Winter days are short." | the day runs, then "Yes! It is dark." |
| `s11-light` | 1 | pick a picture: light or dark | It is summer. Is 7 o'clock light or dark? | light | "Summer days are long." | the day runs, then "Yes! It is still light." |
| `s11-winter` · `s11-summer` | 1 | pick a picture | as now | as now | as now | Steps 1 and 2: the winter garden in the dark, the summer garden in the light. Step 3 as now |
| `s11-long` · `s11-short` | 2 | say its name | as now | as now | as now | as now |

- The light and dark cards are the same house and the same green world. Only the sky is different, so nothing else gives it away. Swap their sides.
- The first question after the scene is `s11-light`.
- Step notes: 1 "Light or dark, then watch the Sun" · 2 "The words long and short" · 3 "No garden to help: only light or dark".
- Take out the old trees in the tray, "Make the evening light." and "Make the evening dark." "Pull the Sun across." stays as the hand movement after a right answer, but not straight after the day has run by itself.

## 7. Stage 12: What is wrong?

Keep the six questions there now. Add four, in the garden. The tag, "Put it right." and "Yes! Now it is all …" work as before. The season's other thing is in the garden and is right.

| Id | Step | Season | The wrong thing | What puts it right (and the other piece) | First-miss tip | After the right tap |
|---|---|---|---|---|---|---|
| `s12-summer-garden` | 1 | summer, sun hat there | gloves | paddling pool (gloves) | "What is for cold days?" | "Yes! Those are for winter." |
| `s12-winter-garden` | 1 | winter, woolly hat there | paddling pool | gloves (paddling pool) | "What is for warm days?" | "Yes! That is for summer." |
| `s12-autumn-garden` | 2 | autumn, fallen leaves there | daffodils | conkers (daffodils) | "Daffodils grow in spring." | "Yes! Those are for spring." |
| `s12-spring-garden` | 2 | spring, new grass only | conkers | daffodils (conkers) | "Conkers fall in autumn." | "Yes! Those are for autumn." |

The other things he can tap in the garden are the fence, the step, and the thing that is right.

Dress the tree doesn't change. It is about the tree.

## 8. The sideways scroll bar

Kas saw a scroll bar along the bottom at 2560×1440 with Windows at 125%. Claude found why. In `motion.js` the `wind-leaf` pieces end their flight past the right edge and stay there, unseen, for the rest of the visit. With the view on the hill the page grows about 610 pixels wider. `clip-path` hides them but doesn't stop the page growing. Bring each leaf back inside the picture when its flight ends, and make sure nothing in `.over-frame` can ever widen or lengthen the page. Then swipe the wind in every place at 2033×1002 and 1366×650: the page must be exactly as wide as the window.

## 9. The pictures

The rules in `SCRIPT-2.md` section 14 hold: no text, faces, people or animals, pieces under 80 KB, bigger pictures under 400 KB, `.webp` in `art/`. Match `art-brief/world-approved.jpg`.

- **`garden-summer`** (3:2): "A small back garden made of layered paper, seen from the back of a little cream house with a red roof. At the left edge, a bit of the cream wall and one wide stone step. Across the middle, a low wooden fence with one thick post near the right. A big empty lawn in front. Bright blue sky above. No tree, no bush, no flowers, no people, nothing on the lawn, the step or the post."
- **`garden-spring`, `garden-autumn`, `garden-winter`**: exact copies of `garden-summer` with only the grass, the frost and the sky changed as in section 1. Lay each one over the summer picture and check nothing has moved.
- **`sheet-garden`**, 5 across: a clump of yellow daffodils · a round blue paddling pool with water in it · a small heap of orange and brown fallen leaves · three shiny brown conkers, one still in its green spiky case · a pair of red woolly gloves.

## 10. Before you hand it back

- Change only `science/living-earth.html` and files inside `science/living-earth/`. Raise `?v=` for every file you change. Never push to `main`.
- `check-game` and `check-all` pass.
- Every changed or new question has been seen once, with one wrong answer for each kind. Every "Meet it first" line has been heard once on an old save that is already at stage 11.
- Stages 6 and 8 to 12 have been looked at with your own eyes at 1366×650 and 820×1180, using the four checks in `LEARNED.md`.
- Don't test the rest of the app again. Play one question in stages 1, 7, 13 and 25 to see they still open.
- Add a short part to `HANDOVER.md` called "Seasons": what you tested, what you didn't, and anything different from this script. No screenshots.
