# The paper look – how to design any app for the hub

This is the hub's design language, in enough detail to make a new app, or redesign an old one, without asking how it should look. 🔒 Kas chose it (22 Dec 2026): **premium, minimal, everything made of paper, with paper cut-outs.** My Body is the app that gets it right. 🔒 Kas, 23 Dec 2026: mix the paper with soft pastel, Montessori-style colours, like the hub's front page (section 5), and make every press and answer feel like My Body and Living Earth (section 7).

Look first, then read:
- the live sample page, https://kazkdp.github.io/Learning-hub/kit/paper-kit.html (whole screens, single pieces, every colour);
- My Body, https://kazkdp.github.io/Learning-hub/science/human-body.html: play three questions in "The outside of my body" and three in "The food's journey".

How apps teach, help and reward is in `RULES.md`. This file is only how they look, move and are laid out.

## 1. The idea

Picture a beautiful handmade paper book opened flat on a table. A grown-up cut every picture out of coloured paper, laid it down in layers and moves the pieces by hand. The light comes from a window at the top left. There is a lot of empty page, and one lovely thing to look at.

Two kinds of paper work together:

| | What it is for | Looks like |
|---|---|---|
| **Cut-outs** | Everything the child is learning about: the body, a tree, a shop, the sun, a coin purse | Coloured paper shapes in layers, a thin pale die-cut edge round each, a real shadow under each |
| **Card** | Words and things to press: the question, answers, names, keys | Thick linen card with a cut edge, one strong colour and one light one |

An app with only card is half done: it looks like nice buttons. **The cut-outs are what make it a paper world.** Every screen has at least one real cut-out picture as its main thing.

## 2. Paper cut-outs

**Build a picture the way you would with scissors.**

1. Break it into separate pieces, back to front: far layer, middle layer, the main thing, small parts on top. A tree is a trunk, a crown and five apples, not one drawing. Three to five layers are enough.
2. Each piece is one simple, clean shape in one flat colour, with at most one or two lines of a slightly darker shade for a fold or vein. No outlines in black, no gradients, no shine.
3. Each piece gets its own pale edge and shadow, so you can see it lies on top of the one below. Far layers have a faint shadow; the piece at the front has the biggest.
4. Pieces that matter can really move, because they are separate: an apple comes off the tree, an organ lifts out of the chest, a clock hand turns on its brass pin.

**What cut-outs can do** (use these before inventing something else; all are in My Body):

- **Lift out and grow.** The heart rises out of the chest and becomes big. A close-up always comes out of the whole picture, so the child knows what it is.
- **Go back in its place.** A pencil outline or a hole of the same shape waits for it.
- **Leave a shadow behind.** A piece already used, or a person who has not come yet, is only a faint shape.
- **Travel along a path.** An apple goes along a dotted line from the mouth to the stomach.
- **Stand on a strip of ground.** Six people in a row on one piece of green card.
- **Carry its name.** A card tag on a thread, tied to a brass pin on the part.
- **Swap one piece.** Open mouth for closed mouth, day sky for night sky. The rest stays still.
- **Die-cut close-up.** A small detail (an ear) is cut out as a circle with a pale edge.

**Where the pictures come from**

- *Drawn in code:* one `<svg class="pp-cut">` for each piece, flat colours. The kit adds the edge and shadow. Put the class on the whole svg, never on a `<g>` inside it (iPads ignore it there). Use at most about 12 on a screen, and don't use it on a piece that moves all the time.
- *Painted:* ask Kas for paintings from ChatGPT when the thing must look real or beautiful (people, animals, food, organs). Write the request so that each piece comes separately on flat green. Start from this prompt and add the pieces:

> A specimen sheet of separate paper cut-outs, in the style of an artisanal paper-relief picture book: heavy linen-textured card, matte gouache and watercolour washes, crisp slightly off-white die-cut edges that show the card's thickness, subtle embossing. Lay them out in a grid, one cut-out in the middle of each cell, well apart and not touching: [the pieces]. Flat, straight-on view from above. The background is flat plain #00FF00 green everywhere, with no shadows or texture on it. No gloss, no glow, no 3D-render look, no cartoon faces. ABSOLUTELY NO text, letters or numbers.

  Attach a finished picture as the style reference every time. A cut painting is an `<img class="pp-piece">`. Until it arrives, draw a simple cut-out in code and go live with that.

**Real things stay real.** Coins, notes and photographs are not turned into paper. They lie on the paper, in the same light.

## 3. Where things go

One screen, one question, one place to look. The layout is the same in every app, so the child never has to search.

**Laptop and iPad sideways (design this first: 1366×650, then 1024×768)**

```
+--------------------------------+----------------------+
| (Ollie)                        |  the question (card) |
|                                +----------------------+
|     the picture, big           |  the answers         |
|     about 60% of the width     |                      |
|                                |                      |
|                                |  Watch again (small) |
+--------------------------------+----------------------+
|  the strip: how it went              Try again / Next |
+-------------------------------------------------------+
```

- **Ollie** waits in the top left corner in every app, for "Show me again" (🔒 `RULES.md` §5). `kit/turn.js` puts him there; leave `var(--again)` clear for him. "Watch again" in the drawing is for an app that replays a film-like scene.
- The **picture** is on the left and as big as it can be. It is the first thing seen.
- The **question** is on strong card at the top right, with a small point towards the picture, because the picture is asking.
- The **answers** are straight under the question, close to it. Eyes and hand travel a short way.
- The **answer is given on the picture** whenever it can be: tap the part, drag the name to it, put the piece in its place. Answer cards at the side are the second choice.
- **What just happened** is on a strip along the bottom of the screen (section 7). Its place, about 90px, is always kept free, so it never covers the picture or an answer.
- **Empty page is part of the design.** Don't fill the space under the answers.

**iPad upright:** question at the top, picture in the middle, answers at the bottom near the thumbs. Make the picture and pieces bigger when there is room.

**Sizes that work on a laptop**

| Thing | Size |
|---|---|
| Question | 22–30px, weight 600, one or two lines |
| Answer words | 20px or more, on card at least 60px high |
| Names on a picture | 17px or more |
| A piece to choose | 76–130px high |
| A hole or place to drop on | 140–220px |
| Space between picture and side | 30–44px |
| Things on screen at once | 6 at most |

**Names on a picture** go down each side of it, never on top of it. Each has a thread to a brass pin on the exact part. The nearest side wins, threads never cross, and all empty tags in one question are the same width, so the length gives nothing away. `Paper.label` draws them.

**Finding something in a picture:** the parts that can be chosen stay bright and the rest fades towards the page.

## 4. Paper, light and depth

- The light is at the **top left**. Every shadow falls down and to the right, soft and warm brown, never grey or black.
- **Height means something.** Lying on the page: you can pick it up or press it. Cut into the page: it is waiting for something. Printed flat on the page: only to look at. Picked up: higher, with a bigger and softer shadow.
- Card has a visible thick cut edge along the bottom. A key goes down when it is pressed (section 7).
- The linen texture is **felt, not noticed**: clear on card, very faint on the page, and never strong over a face or over words.
- Corners are cut, not blown up: 8–12px on card, 18px on trays. No pill shapes.
- Small brass pins are the only metal. Use them where paper really would be pinned: a name's thread, a clock's hands, a slider.

## 5. Colour

🔒 Kas, 23 Dec 2026: **don't be afraid of pastel. Combine paper with Montessori-style colours, like the ones on the hub's front page.** Look at that page before you choose.

**What that means**

- Big calm areas of soft pastel, and a few small things in a stronger, dusty colour. On the front page a pale blue panel holds a coral, a honey and a sage number.
- The objects look like good wooden toys in colour: matte, simple, rounded, with natural wood and cream beside them. In an app they are paper cut-outs in those colours.
- Few things, lots of space. Pastel is not a reason to add rainbows, patterns or decoration.

| From the front page | Colour | Good for |
|---|---|---|
| Warm page | `#F6F2EA` | the page |
| Sky | `#D9EBFA` | large areas: skies, scenes, trays, layers of paper |
| Aqua | `#C4E2E1` | the same |
| Sage | `#DBEADC` | the same |
| Blush | `#E8D3C6` | the same |
| Honey | `#F0DCAF` | the same |
| Dusty blue, leaf green, honey, wood | `#8FB3CC`, `#7EA48C`, `#E3BC6C`, `#CF9E79` | the small, stronger pieces |

Variety is wanted too: two apps next to each other should not look the same. Start with a pastel; choose a deep colour when the subject asks for it.

- Each app has **one strong colour** (question card, main button), **one light card colour** (what the child handles) and **one warm page** that is never pure white. The pictures bring the other colours.
- Ready to use with `data-paper`. Pastel: `blossom`, `mint`, `sky`, `lilac`, `lemon`, `peach`. Deep: `sage`, `ocean`, `brick`, `plum`, `honey`, `slate`. Pick one that suits the subject and that its neighbours in the section don't use, or set your own `--paper-*` colours.
- Pastel cards have **dark words** on them, deep cards have cream words. The pastels above are too pale for words or for thin lines. Words always have a contrast of 4.5:1 or more.
- Cut-out colours look like dyed or painted paper: a little dusty, never neon. Neighbouring pieces differ in lightness as well as colour.
- **Four colours have a meaning in every app:** green = right, amber = look here, blue ring = picked up, pencil dashes = still empty. Never decorate with them, and never let colour be the only sign. A soft pastel green or honey is fine; keep the strong green and yellow of the strip for answers. Answers in one question all have the same colour: no different colour for each.
- Kind of paper, with `data-weave`: `linen` for pictures and stories, `squared` like a maths book for number work, `smooth` when the picture is busy.

## 6. Words

- Lexend everywhere in the app. Weight 600 for the question and answers, 500 for the rest. No capitals for whole words, no italics.
- Few words. If the picture can say it, take the words away.
- Words sit on card or straight on the page. Never in a white box, and never over a picture except on a name tag.
- No emoji as pictures inside the game. Cut the thing out of paper instead.

## 7. Movement

- Paper is moved by a hand: it **lifts, slides, turns, and settles**. About half a second to one second, easing in and out. `Paper.glide` does it.
- One thing moves at a time, once, and then the screen is still. Nothing loops, unless it is what is being taught (a heart beating).
- The movement explains something: where a piece came from, where it belongs, what happens next. If it explains nothing, leave it out.
- No bounce, spin, glow, confetti, flashing or typing effects. That is how every app is, for everyone: there is no calm mode (`RULES.md` §3). If the device itself asks for reduced motion, things are simply in their place (`Paper.still`).

### Pressing, dragging and answering 🔒 (Kas chose it, 23 Dec 2026)

**Keys.** Every button and answer card is a thick key.

- It stands about 7px high, goes down 6px at once when pressed, and makes a small soft knock.
- A wrong answer sinks into the page and stays there, with grey words that can still be read. The right one stays down and turns green with white words.
- On a laptop, a key doesn't lift or grow when the mouse is over it. At most its colour changes a little.

**Dragging must feel as if the piece fits in.**

- The piece follows the finger, slightly raised. A name becomes a tag the size of its empty place.
- About 18px from a place it is drawn in, and shrinks to fit. This happens at wrong places too, so it gives nothing away.
- When it belongs there it is pushed in with a double click sound and lies flat. When it doesn't, it glides back.
- A tap always does the same as a drag.

**The strip.** It slides up along the bottom, the full width of the screen, and says how it went.

| | Colour | What is on it |
|---|---|---|
| Not yet | Yellow `#F3D48C`, dark words | the paper hand, "Have another look.", the clue, and **Try again** |
| Right | Green `#2E7D50`, white words | a tick, "Yes!" with the answer, and **Next** |
| The app shows the answer, or says something | Plain card | the words, and **Next** if it is the end of the question |

- Never a cross, a buzzer or "Wrong!". He can press another answer without pressing Try again first.
- Next is always there after a right answer, and play goes on by itself after about 5 seconds.
- When only one answer is left and the app shows it itself, the yellow strip has only the clue, without Try again.
- If the device itself asks for reduced motion, the strip is simply there. The sounds follow the 🔔 button.

**To build it,** use `kit/feel.js` with `kit/feel.css`: the knock and click, keys that go down, pieces that are drawn into a place, and the strip. The calls are at the top of `kit/feel.js`, and the strip's HTML is in `science/living-earth.html`. `science/living-earth/feel.js` is a short example of using it. Don't copy it: a change in the kit then reaches every app.

## 8. The kit

```html
<link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../kit/ui.css?v=1">
<link rel="stylesheet" href="../kit/topbar.css?v=1">
<link rel="stylesheet" href="../kit/paper.css?v=1">   <!-- then the app's own styles -->
<body data-mode="kid" data-paper="mint" data-weave="linen">
<script src="../kit/paper.js?v=1"></script>
```

| Class | What it is |
|---|---|
| `pp-cut` (`is-far`, `is-near`) | a cut-out drawn in code; a layer at the back; a piece at the front |
| `pp-scene` | a window cut into the page, holding layers of paper |
| `pp-piece` (`is-die`, `is-gone`, `is-waiting`) | a painted cut-out; cut out round; used; not here yet |
| `pp-ask` (`points-left`) | the question |
| `pp-card` | an answer or a word to pick up |
| `pp-name` | a small name label |
| `pp-key` (`is-lead`, `is-down`) | a key or button that goes down |
| `pp-sheet` | the start card, the new-kind card |
| `pp-tray`, `pp-hole`, `pp-empty` | places cut into the page; a pencil outline |
| `pp-strip`, `pp-slot`, `pp-pin`, `pp-path` | ground to stand on; a slider's slot; a brass pin; a dotted path |
| `is-picked`, `is-right`, `is-hint`, `is-off` | what is happening to it |

`Paper.label({ word, pin, at, size, width, state })` draws a name on a thread. `Paper.glide(piece, place)` moves a piece. Their notes are at the top of `kit/paper.js`.

The kit gives the material. **The main object is yours to design:** a till, a clock, a garden, a train. Build it from the kit's colours, lifts and cuts in the app's own file. If two apps would need the same new piece, ask Claude to add it to the kit.

## 9. Redesigning an old app

When Kas says "redesign this app", this is the job. **Only the look and the layout change.** The stages, their ids, the questions, levelling, stars, saving, voice lines and the words fixed in `RULES.md` stay exactly as they are. If the teaching itself looks wrong, tell Kas; don't change it quietly.

1. **Play it.** Every stage, on 1366×650. Take a screenshot of each kind of screen. Write one line for each: what is the child looking at, and what must they do?
2. **Find the world.** What would this app be if it were a paper book? Choose the main object and the scene: Tallies could be a bird table with paper birds to count, Time a day going past a paper house, Shopping a paper shop with shelves and a till. Choose the colours and the kind of paper.
3. **Take things away.** Remove every box, border, badge, second instruction and decoration that isn't helping with this question.
4. **Lay it out again** as in section 3. Make the picture much bigger than it was.
5. **Turn each picture into cut-outs** (section 2), and each word or button into card. Turn emoji and flat icons into cut-outs.
6. **Decide what moves,** and what each movement explains. Often one good movement for each kind of puzzle is enough.
7. **Build one screen first and look at it.** Put it beside My Body. Fix it until it belongs next to it, then do the rest. Cover the start card, the new-kind card, right, wrong, the hint, the end card and the Watch me.
8. **Check it** with the list below, then show Kas pictures of the real screens. It goes live when he says publish.

## 10. Is it premium yet?

Look at a screenshot and answer honestly. One "no" means it isn't finished.

- [ ] Is there one real paper cut-out picture, in layers, that I'd be proud to see printed?
- [ ] Do I know within a second where to look and what to do?
- [ ] Is the picture the biggest thing, with the question beside it and the answers under the question?
- [ ] Is there no white box, thin grey border, pill button, emoji picture or gradient left?
- [ ] Do all shadows fall the same way, and do things that can be picked up look as if they can?
- [ ] Is anything on screen that could go?
- [ ] Are the pieces big enough to enjoy, not small icons in a big tray?
- [ ] Does it look like its own app, not a copy of another one in new colours?
- [ ] Can every word be read easily, and does it all fit at 1366×650, 1024×768 and 768×1024? (No phone sizes for games: `RULES.md` §3.)
- [ ] Is only one thing moving, and does it stop?
- [ ] Does every key go down and click, does a dragged piece feel as if it fits, and does the strip say how it went?
- [ ] Are the colours soft and warm, and would they look right beside the hub's front page?

**Mistakes already made, so nobody makes them again**

| It looked wrong because | What fixed it |
|---|---|
| White rounded boxes with a border: "Where is the paper style?" (Kas) | Coloured card, loose cut-outs, and places cut into the page |
| A sentence with two square gaps | Two round places joined by a path, and an apple that travels along it |
| People above a row of dots | People standing on a strip of card, the others waiting as shadows |
| Only card and buttons: "it's not just cut from cardboard" (Kas) | Paper cut-out pictures in layers as the main thing |
| Texture over a face looked like scratches | A very faint weave on pictures, the full weave only on card |
| Tiny pictures lost in a tray | Pieces as big as the tray allows |
| Square crops with a visible background | Cut out round, with a pale edge |
| Right and wrong as a plain black line under the question: "I don't think it's very good" (Kas) | The yellow and green strip along the bottom |
| Shiny balls on a paper page | Flat counters punched out of card |
