# Library Rules — Native Picture Books Contract

This file locks the permanent rules for every custom picture book in the Learning Hub **Library** (`library/index.html`, `library/reader.html`, and `books/`). Every rule here holds from Book 1 onward so adding a new book never requires editing HTML, works 100% offline on Chromebook, Android, and iPad, integrates cleanly with `kit/store.js`, `kit/stars.js`, `kit/curriculum.js`, `parent-report.html`, and the Guided Session Runner, and stays ready for a future live-mic Read-Along layer without rebuilding any book.

---

## 1. Folder Layout

```text
books/
├── LIBRARY-RULES.md          # This locked contract
├── catalog.json              # Single shelf index read by library/index.html
├── series.json               # The characters and worlds that have more than one book
├── STORY-PLAN.md             # What each book is about, and the rules for a good story
├── _words/
│   ├── words-map.json        # Shared deduplicated single-word phonics + audio dictionary
│   └── audio/
│       └── <word>.mp3        # Reusable British Chirp 3: HD single-word clips
└── <slug>/
    ├── book.json             # Book metadata, page text, and word-level timestamps
    ├── front.webp            # The printed front cover on the shelf: title and owl (made by the tool, 640x800)
    ├── cover.webp            # The text-free picture on the title page
    ├── hero.webp             # The character sheet, in the first book of a series (for painting, never shown)
    ├── art/
    │   ├── p01.webp          # Clean, text-free page illustrations
    │   └── ...
    ├── audio/
    │   ├── p01.mp3           # Full-page warm British narration (Chirp 3: HD)
    │   └── ...
    └── raw/                  # GITIGNORED local master files (hero.png, raw PNGs)
```

### Adding a new book
1. Create `books/<slug>/` with `book.json`, `front.webp`, `cover.webp`, `art/p01.webp`…`pNN.webp`, and `audio/p01.mp3`…`pNN.mp3`.
2. Add any new single-word clips to `books/_words/audio/` and register them in `books/_words/words-map.json`.
3. Append one entry to `books/catalog.json`.
4. Every page has a layout, chosen in `story.json` and written into `book.json` by the tool. The names are in `HOW-TO-MAKE-A-BOOK.md`.
5. **Never edit anything in `library/`, `index.html`, or `list.txt` to add a book.**

### Small files (`node tools/check-library.mjs` refuses anything bigger)

| File | Made as | At most |
|---|---|---|
| Picture | WebP, 1152×864 | 200 KB (the tool aims for under 150) |
| Front cover | WebP, 640×800 (not counted in the whole book) | 200 KB |
| Page recording | MP3, one channel, 64 kbps | 400 KB |
| Word recording | the same | 40 KB |
| Whole book | | 4 MB (most are about 1.5) |

`tools/bake-book.py` does all of this. The big PNGs stay in the book's raw folder, on the maker's computer, and never go into git.

---

## 2. Strict Visual & Prose Rules (SEND & Autism Design)

1. **Never bake text into illustrations.** Every `art/p01.webp`…`pNN.webp` is a clean picture with no words in it. The reader prints the words itself, as real word buttons, so letter size, spacing, the Reading Ruler and word taps work on every screen. There is one look, with nothing to choose (Kas, 22 Dec 2026): the words stand in the quiet part of the painting, and the words never cover a face, an action or a clue, and always stand out clearly.
2. **Upfront predictability (`RULES.md` §3).** Always display the exact page position (`Page 1 of N`) from the first page. Never add surprise scored quizzes, timers, countdowns, or UK year-group badges (`EYFS`, `Year 1`, etc.) on the child's Library shelf or reader screen.
3. **Literal-first, concrete British English.** Use UK spelling (*colour*, *favourite*, *mum*, *lorry*, *biscuit*), concrete literal descriptions, and calm, predictable sentence structures matched explicitly to one UK curriculum band (`eyfs`, `y1` … `y6`). The worlds may be as strange as you like; the words for them stay plain. What the band means, and what makes a good story: `STORY-PLAN.md`.
4. **Default = Read Myself (NO Echo Mode).** Every page opens calm and silent so the child reads at their own pace.
   - Tapping any word once plays its single-word British clip and silently logs it as a word tapped for help (grown-ups only).
   - Tapping the same word a second time reveals a calm phonics breakdown (`as · tro · naut`) directly beside/above the word and gently replays the clip.
   - **Read it to me** is always an explicit, separate button that plays the full-page narration with live word highlighting.
5. **The ladder guides, it never locks.** Every book sits on one band, and any child may open any book.
6. **One book, one set of words** (Kas, 22 Dec 2026). No easier or shorter version of the same book. A child who needs easier words picks an easier book.
7. 🔒 **Nothing comes after The End** (Kas, 24 Dec 2026). No questions, no quiz and no mini-game, in any book: the last page, then the end screen. This replaces "Talk about it".
8. **Old tales** are retold in our own words from an out-of-copyright version, with our own characters. Nothing from a film, and no modern retelling.
9. 🔒 **Every book has a proper cover** (Kas, 24 Dec 2026): it must look like a real published book, with a big title, one strong picture on a strong colour, and the owl mark. **No author's name**: never invent one. The AI that makes the book designs its cover too, from the pictures the book already has. How: `HOW-TO-MAKE-A-BOOK.md`, "Designing the cover".
    - **The title page matches the cover** (Kas, 24 Dec 2026). The reader takes the cover's colour and the colour of its title for the boards and the title page, by itself.
    - **The end screen shows a picture from the story** (Kas, 24 Dec 2026), melting into the page beside The End: the maker chooses it with `endPage`.
10. 🔒 **The shelves hold only books** (Kas, 24 Dec 2026): no ornaments, characters or icons. A book opens straight on its title page.
11. **Six questions before a book is finished.** Would you pick it off the shelf by its cover? Would a child ask for it again? Did Kas agree the story? Does every picture match its words? Is every character the same on every page? Does it sound right, all the way through?

---

## 3. Locked Schemas

### `books/catalog.json`
```json
{
  "version": 1,
  "books": [
    {
      "id": "book-slug",
      "title": "Book Title",
      "band": "y1",
      "pageCount": 8,
      "topic": "Everyday stories",
      "cloth": "clay",
      "ground": "#A33B34",
      "ink": "#FFF1D2",
      "endPage": 5,
      "cover": "books/book-slug/cover.webp",
      "book": "books/book-slug/book.json"
    }
  ]
}
```
- `id`: lowercase URL-safe slug matching `books/<slug>/` (`^[a-z0-9-]+$`).
- `band`: one of `"eyfs"`, `"y1"` … `"y6"` (used strictly in `kit/curriculum.js` and `parent-report.html`, never shown on child screens).
- `pageCount`: positive integer matching `book.json`'s `pages.length`.
- `topic`: the shelf, and the shape of the paper window on the title page (a doorway, a tunnel, a magnifying glass, a castle window, a cloud, a stage or a splat). The reader makes the title page by itself from `cover.webp`. One of `Everyday stories`, `Tales everyone knows`, `The real world`, `Feelings and new places`, `Mysteries`, `Poems and plays`, `Strange and funny` (our own made-up worlds).
- `series` (in `story.json` and `catalog.json`), only when the book belongs to someone we meet again: one of the names in `books/series.json`, such as `Pip`. Two or more books with the same one stand together in the bookcase, under that name. For a new character or world, add its name to `series.json`.
- `ground`, `ink`: the cover's colour and its title's colour, for the title page. `endPage`: the page whose picture is on the end screen. The tool writes all three from `story.json`; never type them here.
- `cloth`: the book's colour family, for the headings on its pages. One of `clay`, `blue`, `sage`, `gold`, `teal`, `lavender`.

### `books/_words/words-map.json`
```json
{
  "astronaut": {
    "phonics": ["as", "tro", "naut"],
    "audio": "books/_words/audio/astronaut.mp3",
    "accept": []
  }
}
```
- Keys are lowercase normalised word keys matching `words[].k` in `book.json`.
- `phonics`: ordered array of child-friendly decodable chunks (rendered as `as · tro · naut`).
- `audio`: root-relative path to the pre-baked British MP3 clip.
- `accept`: optional array of acceptable pronunciation/ASR variants reserved for future live-mic Read-Along.

### `books/<slug>/book.json`
```json
{
  "id": "book-slug",
  "title": "Book Title",
  "band": "y1",
  "pageCount": 8,
  "topic": "Everyday stories",
  "cloth": "clay",
  "voice": "en-GB-Chirp3-HD-Enceladus",
  "pages": [
    {
      "page": 1,
      "image": "art/p01.webp",
      "layout": "right",
      "audio": "audio/p01.mp3",
      "text": "Full sentence text.",
      "words": [
        { "t": "Full", "k": "full", "s": 0, "e": 310 }
      ]
    }
  ]
}
```
- `pages[i].page`: 1-based sequential integer (`1..pageCount`).
- `pages[i].image`: path relative to `books/<slug>/` (e.g. `art/p01.webp`).
- `pages[i].layout`: how the reader sets the page: `left`, `right`, `inset`, `inset-right`, `corner-left`, `corner-right`, `centre`, `sky` or `classic`. On every page or on none; a book with none takes turns, picture left and picture right.
- `pages[i].audio`: path relative to `books/<slug>/` (e.g. `audio/p01.mp3`).
- `pages[i].words[]`:
  - `t`: display token including punctuation (e.g. `"rocket."`).
  - `k`: lowercase lookup key into `books/_words/words-map.json` (e.g. `"rocket"`).
  - `s`: start timestamp in milliseconds (`>= 0`).
  - `e`: end timestamp in milliseconds (`>= s`).
- **Optional:**
  - `words[].br: true` starts a new line. `words[].by: "Owl"` starts a speaker's line in a play, and the book then has `voices`.

---

## 4. Web Audio API & Future Read-Along Contract

1. **Zero HTML5 `<audio>` elements in `library/reader.html` and `library/reader.js`.** All narration MP3s and single-word clips must be fetched as `ArrayBuffer`, decoded via `AudioContext.decodeAudioData()`, cached in memory, and played through `AudioBufferSourceNode`. This avoids iPad Safari / WebKit audio-session interruptions when a live microphone (`getUserMedia`) is active in future Read-Along mode.
2. **Sensory Profile voice rate.** Narration `AudioBufferSourceNode.playbackRate.value` must match `Kit.sensory().voiceRate` (`0.85` calm slow or `1.0` natural), and word-highlight timing must scale by `playbackRate` (`elapsedMs = (ctx.currentTime - startTime) * 1000 * playbackRate`).
3. **Word-span state hooks.** Every word renders as a button with `data-word-idx="<i>"` and `data-word-key="<k>"`, supporting three clean visual states:
   - `.is-active` — currently spoken word (narration or future live-mic pointer)
   - `.is-spoken` — words already passed on the current page
   - `.is-help` — word currently showing its calm phonics breakdown pill
4. **Equal calm reward.** Completing a book via **Read Myself** or **Read it to me** earns the exact same calm completion star via `Stars.done({ kind: 'story', storyId: book.id, tried: book.pageCount, fullSitting: true })`. Reading mode (`self` vs `listen`) and tapped words are logged silently via `Stars.save()` for `parent-report.html` only.
