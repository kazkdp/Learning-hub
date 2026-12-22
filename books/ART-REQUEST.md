# Library pictures: what to paint now

For ChatGPT, Antigravity, or any AI that paints for the Library. **This file is always the current request.** The words and the picture list for each book are in its `books/<slug>/story.json`.

Painting is step 4 of `books/HOW-TO-MAKE-A-BOOK.md`, which has the rest: the voice, the build and the checks. If Kas asked you **only for pictures**, change nothing in the repository and give him one zip instead.

Paint with your built-in image generation (in Antigravity, Nano Banana). Don't draw the pictures with code. If you can't make images, stop and say so. Don't make a stand-in.

## Every picture costs Kas credits (his rules, 22 Dec 2026)

1. **One try each.** Never paint anything a second time on your own, even if it failed or looks wrong. Finish what you were asked for, tell Kas exactly what is wrong and in which picture, and wait for his yes.
2. **No separate cover.** `coverPage` in `story.json` says which page is the cover too.
3. **One character sheet for a whole series.** Save it as `raw/hero.png` in the first book. `bake` keeps a small copy, `hero.webp`, in git, so use that in every later book with the same characters.
4. **Four pages in one picture** (Antigravity). If your pictures come out smaller than 1800 wide, as ChatGPT's may, paint one page at a time instead. Ask for one landscape 4:3 picture, at the largest size you can (at least 1800 wide), holding four separate scenes in a 2×2 layout: equal sizes, meeting exactly at the middle lines, with no borders, gaps or labels, and nothing crossing from one scene into the next. Save it as `raw/grid-1.png` and cut it with `python3 tools/bake-book.py split <slug> grid-1.png p01 p02 p03 p04`. If the tool says it is too small or the wrong shape, stop and tell Kas.

## How to paint a book

1. **Read all of `story.json`:** the pages, `look` (the style and who everyone is) and `pictures` (what each picture shows).
2. **New characters: paint `hero.png` first.** Everyone in the book side by side on plain cream, whole bodies, in the clothes they wear all the way through. Show Kas and wait for a yes. Skip this if the series already has a `hero.webp`.
3. **Paint the first grid.** Give `hero.png` and the closest finished pictures as references. In the request, describe each scene in full, and say what must stay the same in all four.
4. **Cut it, look at each picture next to its words, and show Kas.** Wait for a yes before the next grid.
5. **Paint the other grids**, giving `hero.png` and the grid before as references every time.

## Mistakes to avoid (they happened in the first book)

- The words said "coat" and the picture showed a jumper. Paint only what the words and the picture list say.
- The mitten was bigger on page 1 than on page 2. Everything keeps the same size, beside Pip, on every page.
- The words said "fingers" and the mittens hid them. If the words name it, the child must be able to see it.

## Every picture

- Landscape 4:3, PNG. A page painted on its own is at least 1152×864.
- Soft watercolour and pencil on warm cream paper. Calm, muted colours, soft light, and a real storybook quality: hand-painted, never glossy, never 3D, never cartoon clip art.
- Few things in it and plenty of empty space. One clear thing to look at.
- Faces and hands show the feeling quietly. Nothing frightening.
- Keep everything that matters away from the left and right edges: a laptop trims a little off both sides.
- The page that is also the cover keeps its top third plain, because the title is printed there.
- **No letters, words or numbers anywhere**, not even on signs, books or clothes.

## Now: Pip's Cosy Basket (3 grids)

The references are `hero.webp` in `books/pips-little-red-mitten/`, or `raw/hero.png` there if only your computer has it, and the finished pictures in `books/pips-little-red-mitten/art/`.

| Picture | Top left | Top right | Bottom left | Bottom right |
|---|---|---|---|---|
| `grid-1.png` | p01 | p02 | p03 | p04 |
| `grid-2.png` | p05 | p06 | p07 | p08 |
| `grid-3.png` | p09 | p10 | `mitten-p01` | plain cream paper, cut with `-` |

The voice for this book is already recorded and timed (22 Dec 2026), so `bake` only adds the pictures: no Google key and no pocketsphinx needed.

`mitten-p01` repairs the first book: the same as `books/pips-little-red-mitten/art/p01.webp` in every way, but with the mitten as small as it is in `p02.webp`, just big enough for Pip's paw. If Kas says yes to it, save it as `books/pips-little-red-mitten/raw/p01.png` and bake that book again: only the picture changes.

## Next, in this order

`the-three-little-pigs`, `who-ate-the-cake`, `how-trains-stay-on-the-track`, `when-plans-change`, `frog-and-owl-share-a-tree`, `the-lighthouse-code`. One book at a time: Kas says when to start each one.
