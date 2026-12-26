# How to make a Library book (for Antigravity, or ChatGPT / Codex)

You can make a whole book from here: the story, the pictures and the Google voice. `books/LIBRARY-RULES.md` says what a finished book must be; this page is how to get there. Work only in `books/`.

## Before the first book (Kas, once)

- **Google key.** In Google Cloud, turn on the Cloud Text-to-Speech API and make an API key limited to that API. The tool reads it from the environment as `GOOGLE_TTS_KEY`. Never put the key in a file, a commit or a chat: this repo is public.
  - Antigravity (on Kas's computer): Kas saves it as a user environment variable, then restarts Antigravity.
  - Codex (cloud): in the environment's settings, an HTTP secret for `texttospeech.googleapis.com`.
- **Set-up:** `ffmpeg`, and `pip install pocketsphinx pillow numpy`. On Windows use Python 3.13 or 3.11, which have a ready-made pocketsphinx, and type `python` where these steps say `python3`.

## The steps

1. **Take the next book:** `python3 tools/bake-book.py start --by Antigravity` (or your own name). It takes the first book under "Story ready" on `books/WAITING-LIST.md` and marks it as yours on the live site, so nobody else makes it. If Kas names a book, add it: `start "slow street" --by Antigravity`. **You can only take a book whose whole story is written** (Kas, 24 Dec 2026): the tool refuses the rest. If no story is ready, tell Kas and stop; don't write one so that you have something to make. If you can't finish a book, `drop <slug>` puts it back. Then **get the latest `main`**, before every book: `git switch main`, then `git pull`. If git says your own changes are in the way, `git stash -u` puts them aside safely.
2. **Read the whole story** in `books/<slug>/story.json` before you paint: the words, `look` and `pictures`. The words are agreed, so don't change them. If something seems wrong, ask Kas.
3. **See which words are new:** `python3 tools/bake-book.py check <slug>`. It lists the words already recorded and the new ones. Where a recorded word says the same thing just as well, use it: the child meets it again, and nothing needs recording. Never bend a sentence out of shape to save a word.
4. **Choose a layout for every page, then paint.** Put one layout name for each page in `layouts` in `story.json` (see "Choosing a layout" below), so you know where each picture needs its quiet space. Paint into `books/<slug>/raw/`, exactly as `books/ART-REQUEST.md` says: it also says which image tool to use, and what to do when one runs out. Don't stop between pictures: finish the book. If a finished picture suits another layout better, just change its name in the list.
5. **Record and build:** `python3 tools/bake-book.py bake <slug>`. It makes the pictures web-sized, records each page, records only the new words, times every word for the highlighting, prints the front cover, and writes `book.json`, the word bank and the catalogue. Use only this tool: don't write your own script, and don't record or time anything another way. To record a page again: `--again 3`, only if it came out wrong.
6. **Design the cover and choose the end picture** (`endPage`; see "Designing the cover" below), then `python3 tools/bake-book.py cover <slug>`, and look at `front.webp`. Change it until it could stand in a bookshop. `publish` refuses a book without one.
7. **Check** it against the six questions in `LIBRARY-RULES.md` §2, then run `node tools/check-library.mjs`. Then open `library/reader.html?book=<slug>` through a local web server, turn every page and see that the words sit on a quiet part of the picture, with every face and clue clear (if not, change that page's layout and `bake` again: nothing is recorded again), play every page and tap every new word. Look at the title page and the end screen. Look at the Library page too, with the new cover beside the others.
8. **Put it live:** `python3 tools/bake-book.py publish <slug>`. It takes the latest live site, adds this one book, its new words and its place on the shelf, ticks it off the waiting list, checks the whole Library, and pushes to `main`. It changes nothing else and refuses a book that fails the check. Never push to `main` any other way, and never force it. If it stops, give Kas its message.
9. **Tell Kas** the link it prints, and anything you were unsure about. He reads it on the site and comes back if something needs fixing: put it right, `bake`, and `publish` again.

**A book made in an old copy of the repo** doesn't need moving by hand. From that folder:

```
git fetch origin
git worktree add ../learning-hub-latest origin/main
python3 ../learning-hub-latest/tools/bake-book.py publish <slug> --from .
```

Make one book at a time.

## Writing a story (only when Kas asks you to)

1. Read `books/STORY-PLAN.md`: the idea for the book, whose world it is, and the rules for a story worth asking for again.
2. Write all of `books/<slug>/story.json` (format below): the words, the new words, the layouts, and what every picture shows. `check <slug>` says what is missing; a missing picture is fine at this point.
3. Show Kas the story. When he says yes, `python3 tools/bake-book.py ready <slug>` puts it under "Story ready", and from then on it can be made.

**When Kas has an idea for a book:** `python3 tools/bake-book.py add "A snail who is late for school"`. `list` shows what is being made and what comes next.

## `story.json`

```json
{
  "id": "when-plans-change",
  "title": "When Plans Change",
  "band": "y2",
  "topic": "Feelings and new places",
  "cloth": "teal",
  "coverPage": 2,
  "cover": { "page": 7, "ground": "#5E9BA3", "ink": "#FFFDF0", "title": ["When Plans", "Change"], "letters": "playful", "zoom": 1.6, "x": 0.42, "y": 0.42 },
  "endPage": 9,
  "voice": "en-GB-Chirp3-HD-Sulafat",
  "pages": ["It was a cold night.", "He read{read-past} the note.\n\"Oh,\" said Dad."],
  "layouts": ["right", "sky"],
  "newWords": {
    "night": { "phonics": ["n", "igh", "t"] },
    "read-past": { "phonics": ["r", "ea", "d"], "say": "red" }
  },
  "look": "How every picture should look.",
  "pictures": { "p01": "What page 1 shows." }
}
```

- `topic` is the shelf and `cloth` is the colour of the cover: `LIBRARY-RULES.md` §3 lists both.
- `series`: whose book it is, for a character or world with more than one book. It is the fourth part of the book's line on the waiting list. Leave it out if there isn't one.
- `coverPage`: the page whose picture is on the title page, inside the paper window. Choose one that doesn't give the ending away.
- `cover`: the design of the front cover ("Designing the cover" below). It comes after the pictures, so a story can be ready without it.
- `endPage`: the page whose picture is on the end screen, beside The End. Choose a moment worth remembering, such as the funniest or the kindest. Not the last page, because the child has only just seen it, and best not the cover's page or `coverPage`. Its main thing should sit clear of the side where The End goes: that is the side where the words go on that page. After changing it, run `cover <slug>` again.
- `pages`: one string for each page. Write numbers as words. `\n` starts a new line, such as when someone else speaks. Up to Year 2 the reader puts every sentence on its own line by itself.
- `layouts`: one layout name for each page, in order.
- **A play:** add `"voices": { "Owl": "en-GB-Chirp3-HD-Algenib", "Frog": "en-GB-Chirp3-HD-Puck" }` and write each line as `Owl: Is it long?`, with `\n` between lines. The name is shown, not read out.
- `source` (retold tales): the old, out-of-copyright version it was retold from.
- `newWords`: only the words `check` calls new. `phonics` is the word cut into sounds (short words) or syllables (long ones), and the parts must join up to spell the word. Write a split sound as one part: gave is `g`, `a-e`, `v`.
- **Words said two ways** (read, lead, wind, tear, live, close, bow and a few more): the word bank holds one recording for each spelling, so mark which one you mean with `{…}`. The braces never show in the book. `say` is what the voice should be given so that it comes out right.
- `voice`: the page narrator, any `en-GB-Chirp3-HD-…` voice. Single words are always recorded by Sulafat, so a shared word sounds the same in every book.

## Choosing a layout

The Library shows each opening as one painting with the words in its quiet part. You only choose a name for each page. The reader does all the rest: the paper, soft edges, letters, sizes, phones and tablets. Never write CSS or change a sentence to make a page fit.

| Layout | How the page looks | Good for |
|---|---|---|
| `right` · `left` | A large picture on that side, melting into the page of words | Most pages |
| `inset-right` · `inset` | A smaller picture on the right · on the left, with paper all round it | Quiet pages, and any small picture |
| `corner-right` · `corner-left` | A big picture with the subject on that side, and the words in the clear corner above, on the other side | Someone tall next to something low |
| `centre` | The picture in the middle, a few words on each side | One thing or person facing us, short sentences |
| `sky` | A wide scene with the words above it | Landscapes with calm sky or plain wall at the top; two or three short sentences |
| `classic` | The picture on its own page and the words on the other | A busy picture with no quiet part |

- **Mix them.** Three to five different ones in a book, and not the same one three times running.
- **Long pages:** use `left`, `right` or an inset. `centre` and `sky` have the least room.
- **Small pictures** (under 900 wide, as from a 2×2 grid) are sharp only as `inset`, `inset-right` or `classic`. The tool tells you if one is too small for its layout.
- If the words still don't fit, the reader quietly uses a simpler layout.
- If a page needs a special touch, tell Kas which one. Claude can add it for that page alone.

## Designing the cover

The front cover is what a child sees on the shelf, so it has to look like a real published book. **Nothing new is painted.** You choose one of the book's own pictures and a few settings; the tool lifts the painting off its cream paper, prints it on a strong colour, sets the title, and adds the owl by itself. Look at the covers already in the Library first (`books/*/front.webp`) and their settings (`"cover"` in each `story.json`).

1. **Choose the picture** (`page`) with the strongest single thing in it: one face, one creature, one bus, big and clear. It needn't be `coverPage`. Never one that gives away the ending or answers the mystery.
2. **Choose the colour** (`ground`): one strong, deep colour, or a clear bright one, that makes the main character stand out. Never cream or pale. For a picture with its own sky or night, use that same colour and the painting melts into it. Two colours, `["#2A2F66", "#2C3A2C"]`, are top and bottom. Pick a different one from the books that stand beside it.
3. **Choose the title's colour and letters** (`ink`, `letters`): warm cream or pale gold on dark, deep blue or red on bright.
4. **Look at the title page too:** it turns the same colour as the cover, with the title in `ink`, so the two must read well together. With two `ground` colours it takes the one behind the title.
5. **Print it, open `front.webp`, and look.** Move the picture and print again, as often as you need: it takes a second and costs nothing.

| Setting | What it does |
|---|---|
| `page` | Which page's picture |
| `ground` · `ink` | The colour of the cover · of the words |
| `title` | The title cut into lines, such as `["The Three", "Little Pigs"]`. Each line is made as big as fits, so lines of about the same length look best |
| `letters` | `storybook` round and old-fashioned · `bold` big and friendly · `classic` elegant, for mysteries and older readers · `poster` tall cut-out capitals · `playful` drawn by hand · `bubble` soft and squashy |
| `zoom` | How big the picture is: 1 is as wide as the cover, 1.4 to 1.8 is usual |
| `x` · `y` | Which point of the picture sits in the middle of its space, from 0 to 1. A bigger `y` moves the picture up, a bigger `x` moves it left |
| `place` | `top` (usual) or `bottom`: where the title goes |
| `arch` | `1` bends the title into a gentle arch, for an old tale |
| `line` | A few small words above the title, if there is a reason |

**If the painting doesn't come off its paper cleanly:**
- A pale patch of washed-in background is left behind: add `wash`, from 0.3 to 0.8. Too much, and pale faces and white clothes start to disappear.
- A floor or a road has holes in it: add `floor`, the height in the picture (0 to 1) below which nothing is taken away.
- Cream paper shows in a closed gap, such as inside a handle: add `holes`, a list of points in the picture, `[[0.21, 0.49]]`.
- `"paper": true` leaves the picture as it is, for one that fills its whole page.

**It is finished when** the title can be read from across a room, nothing covers a face, no cream or ragged patches are left, the main character is big and whole, and it looks at home beside the others on the shelf without looking the same as any of them.
