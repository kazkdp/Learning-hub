# Library pictures: what to paint now

For ChatGPT, Antigravity, or any AI that paints for the Library. **This file is always the current request.** The words and the picture list for each book are in its `books/<slug>/story.json`.

Painting is step 4 of `books/HOW-TO-MAKE-A-BOOK.md`, which has the rest: the voice, the build and the checks. If Kas asked you **only for pictures**, change nothing in the repository and give him one zip instead.

## Which image tool to use (Kas, 26 Dec 2026)

**Antigravity**, the main maker of Library books:

1. **Always try Nano Banana first**, at the start of every book.
2. **When Nano Banana's usage runs out, carry on with OpenAI**, using Kas's own API key and the model `gpt-image-2.6-sunburst`. Don't stop to ask: he has agreed to it. Busy or slow is not run out: wait a minute and try again first.
   - Kas has already given you the key. Never write it in a file in this repository, a commit or a chat: the repository is public. Keep any script that calls OpenAI outside the repository too.
   - Give `hero.png` and the closest finished pages as reference pictures (the `v1/images/edits` address takes them), so that the characters and the painting style match the pages Nano Banana made.
   - Ask for `1536x1152`, which is 4:3, and paint one page at a time, not a grid.
3. **If both have run out,** do everything that needs no pictures, then tell Kas which pages are left.

**ChatGPT / Codex:** your built-in image generation.

Never draw the pictures with code (shapes, SVG, canvas), and never make a stand-in. If you can't make images at all, stop and say so.

## Every picture costs Kas credits (his rules, 22 Dec 2026)

1. **Keep going until the book is finished.** If the image tool is busy, times out or gives an error, wait a minute and ask again. If one picture keeps failing, carry on with the others and come back to it. If the usage runs out, see "Which image tool to use" above.
   If a finished picture is plainly wrong (it doesn't match the words, or a character has changed), paint it once more. If it is still wrong, use the better one, carry on, and tell Kas at the end.
2. **No separate cover.** The front cover is made from one of the pages ("Designing the cover" in `HOW-TO-MAKE-A-BOOK.md`), so paint at least one page with the main character big, whole and clear on plain cream.
3. **One character sheet for a whole series.** Save it as `raw/hero.png` in the first book. `bake` keeps a small copy, `hero.webp`, in git, so use that in every later book with the same characters.
4. **Four pages in one picture** (Nano Banana), to save credits. Ask for one landscape picture, as large as your tool makes, holding four separate 4:3 scenes in a 2×2 layout: equal sizes, meeting exactly at the middle lines, with no borders, gaps or labels, and nothing crossing from one scene into the next. Save it as `raw/grid-1.png` and cut it with `python3 tools/bake-book.py split <slug> grid-1.png p01 p02 p03 p04`. If the tool says a scene is too small, paint those pages one at a time. ChatGPT paints one page at a time anyway.
   **Use grids for the small layouts only** (`inset`, `inset-right`, `classic`): a quarter of a grid is too small to fill an opening without blurring. Paint each page with a larger layout on its own.

## How to paint a book

1. **Read all of `story.json`:** the pages, `look` (the style and who everyone is) `pictures` (what each picture shows) and `layouts` (where the words will go: see "Choosing a layout" in `HOW-TO-MAKE-A-BOOK.md`).
2. **New characters: paint `hero.png` first.** Everyone in the book side by side on plain cream, whole bodies, in the clothes they wear all the way through. Skip this if the series already has a `hero.webp`.
3. **Paint the pages.** Give `hero.png` and the closest finished pictures as references every time. In the request, describe the scene in full, what must stay the same, and which part of the scene stays simple, with no face or clue in it ("Every picture" below).
4. **Look at each picture next to its words.** Then carry on: there is no need to stop and ask Kas between pictures.

## Mistakes to avoid (they happened in the first book)

- The words said "coat" and the picture showed a jumper. Paint only what the words and the picture list say.
- The mitten was bigger on page 1 than on page 2. Everything keeps the same size, beside Pip, on every page.
- The words said "fingers" and the mittens hid them. If the words name it, the child must be able to see it.

## Every picture

- Landscape 4:3, PNG. Paint as large as your tool makes: `bake` sets the size for the site.
- Soft watercolour and pencil on warm cream paper. Calm, muted colours, soft light, and a real storybook quality: hand-painted, never glossy, never 3D, never cartoon clip art.
- One clear thing to look at, and few things around it. Calm comes from a simple background, not from a blank one.
- Faces and hands show the feeling quietly. Nothing frightening.
- **Fill the whole picture with the scene** (Kas, 25 Dec 2026). Never leave a blank strip or a blank third for the words. The reader fades the picture into the page by itself, so a blank strip only makes the scene small and leaves a gap. Let the ground, the wall or the sky carry on, simpler and paler, towards the side where the words go.
- **Don't paint an edge of your own:** no frame, no ragged border and no hard line where the scene stops.
- **Keep every face, hand and clue out of the part that fades or sits under the words:**

| Layout | Keep faces and clues out of | What to paint there |
|---|---|---|
| `right` · `left` | The quarter on the words' side: the left for `right`, the right for `left` | The scene carries on, simple and soft |
| `inset-right` · `inset` | A thin band all round, about an eighth | The scene carries on |
| `centre` | The fifth at each side | Very pale and plain: words touch it |
| `sky` | The top quarter, and the bottom tenth, which is cut off | Calm sky or plain pale wall at the top |
| `corner-right` · `corner-left` | The top corner on the words' side (left for `corner-right`, right for `corner-left`): a third of the way across and nearly halfway down | Very pale and plain: words sit on it |
| `classic` | A sixth at each side, which may be cut off | The scene carries on |

- The one page painted for the front cover (rule 2 above) is different: its main character stands on plain cream, so that the tool can lift it off the paper.
- In `centre` and `sky` the fold of the book runs down the middle: keep a face or a small clue a little to one side of it.
- **No letters, words or numbers anywhere**, not even on signs, books or clothes.

## Which book now

The one you took from `books/WAITING-LIST.md`, from its own `story.json`.

**One repair, when there are credits to spare:** page 1 of Pip's Little Red Mitten. Paint it the same as `books/pips-little-red-mitten/art/p01.webp` in every way, but with the mitten as small as it is in `p02.webp`, just big enough for Pip's paw. Save it as `books/pips-little-red-mitten/raw/p01.png`, then bake and publish that book again: only the picture changes.
