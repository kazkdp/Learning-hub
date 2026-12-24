# Library pictures: what to paint now

For ChatGPT, Antigravity, or any AI that paints for the Library. **This file is always the current request.** The words and the picture list for each book are in its `books/<slug>/story.json`.

Painting is step 4 of `books/HOW-TO-MAKE-A-BOOK.md`, which has the rest: the voice, the build and the checks. If Kas asked you **only for pictures**, change nothing in the repository and give him one zip instead.

Paint with your built-in image generation (in Antigravity, Nano Banana). Don't draw the pictures with code. If you can't make images, stop and say so. Don't make a stand-in.

## Every picture costs Kas credits (his rules, 22 Dec 2026)

1. **Keep going until the book is finished.** If the image tool is busy, times out or gives an error, wait a minute and ask again. If one picture keeps failing, carry on with the others and come back to it. If the credits run out, do everything that needs no pictures, then tell Kas which ones are left.
   If a finished picture is plainly wrong (it doesn't match the words, or a character has changed), paint it once more. If it is still wrong, use the better one, carry on, and tell Kas at the end.
2. **No separate cover.** The front cover is made from one of the pages ("Designing the cover" in `HOW-TO-MAKE-A-BOOK.md`), so paint at least one page with the main character big, whole and clear on plain cream.
3. **One character sheet for a whole series.** Save it as `raw/hero.png` in the first book. `bake` keeps a small copy, `hero.webp`, in git, so use that in every later book with the same characters.
4. **Four pages in one picture** (Antigravity), to save credits. Ask for one landscape picture, as large as your tool makes, holding four separate 4:3 scenes in a 2×2 layout: equal sizes, meeting exactly at the middle lines, with no borders, gaps or labels, and nothing crossing from one scene into the next. Save it as `raw/grid-1.png` and cut it with `python3 tools/bake-book.py split <slug> grid-1.png p01 p02 p03 p04`. If the tool says a scene is too small, paint those pages one at a time. ChatGPT paints one page at a time anyway.
   **Use grids for the small layouts only** (`inset`, `inset-right`, `classic`): a quarter of a grid is too small to fill an opening without blurring. Paint each page with a larger layout on its own.

## How to paint a book

1. **Read all of `story.json`:** the pages, `look` (the style and who everyone is) `pictures` (what each picture shows) and `layouts` (where the words will go: see "Choosing a layout" in `HOW-TO-MAKE-A-BOOK.md`).
2. **New characters: paint `hero.png` first.** Everyone in the book side by side on plain cream, whole bodies, in the clothes they wear all the way through. Skip this if the series already has a `hero.webp`.
3. **Paint the pages.** Give `hero.png` and the closest finished pictures as references every time. In the request, describe the scene in full, what must stay the same, and which part stays plain for the words.
4. **Look at each picture next to its words.** Then carry on: there is no need to stop and ask Kas between pictures.

## Mistakes to avoid (they happened in the first book)

- The words said "coat" and the picture showed a jumper. Paint only what the words and the picture list say.
- The mitten was bigger on page 1 than on page 2. Everything keeps the same size, beside Pip, on every page.
- The words said "fingers" and the mittens hid them. If the words name it, the child must be able to see it.

## Every picture

- Landscape 4:3, PNG. Paint as large as your tool makes: `bake` sets the size for the site.
- Soft watercolour and pencil on warm cream paper. Calm, muted colours, soft light, and a real storybook quality: hand-painted, never glossy, never 3D, never cartoon clip art.
- Few things in it and plenty of empty space. One clear thing to look at.
- Faces and hands show the feeling quietly. Nothing frightening.
- The reader softens the edges into the paper, so keep everything that matters away from all four edges. Make the background fade to plain warm cream (about #FBF1DE) towards them.
- **Leave the words their space**, as plain cream or very pale: for `right` the left edge, for `left` the right edge, for `corner-right` the top left, for `corner-left` the top right, for `centre` both sides, for `sky` the top third.
- In `centre` and `sky` the fold of the book runs down the middle: keep a face or a small clue a little to one side of it.
- **No letters, words or numbers anywhere**, not even on signs, books or clothes.

## Which book now

The one you took from `books/WAITING-LIST.md`, from its own `story.json`.

**One repair, when there are credits to spare:** page 1 of Pip's Little Red Mitten. Paint it the same as `books/pips-little-red-mitten/art/p01.webp` in every way, but with the mitten as small as it is in `p02.webp`, just big enough for Pip's paw. Save it as `books/pips-little-red-mitten/raw/p01.png`, then bake and publish that book again: only the picture changes.
