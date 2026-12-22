# How to make a Library book (for ChatGPT / Codex)

You can make a whole book from here: the story, the pictures and the Google voice. `books/LIBRARY-RULES.md` says what a finished book must be; this page is how to get there. Work only in `books/`, on your own branch named after the book.

## Before the first book (Kas, once)

- **Google key.** In Google Cloud, turn on the Cloud Text-to-Speech API and make an API key limited to that API. In the Codex environment's settings, add it as an HTTP secret called `GOOGLE_TTS_KEY`, allowed domain `texttospeech.googleapis.com`. Never put the key in a file, a commit or a chat: this repo is public.
- **Set-up command** for the environment: `pip install pocketsphinx`, and `ffmpeg` if it isn't there.

## The steps

1. **Get the latest `main`** and start a branch, such as `library-pips-cosy-basket`.
2. **Write the story** in `books/<slug>/story.json` (format below). Kas agrees the story before any picture is painted. Some stories are already written: look for a `story.json` with no `book.json` beside it.
3. **See which words are new:** `python3 tools/bake-book.py check <slug>`. It lists the words already recorded and the new ones. Where a recorded word says the same thing just as well, use it: the child meets it again, and nothing needs recording. Never bend a sentence out of shape to save a word.
4. **Paint the pictures.** `books/ART-REQUEST.md` says what to paint now and how. If you are only painting, stop after that file: Kas passes your zip to Claude, who does the rest. If you are making the whole book, put the pictures in `books/<slug>/raw/`: `cover.png`, `p01.png`, `p02.png` and so on. Landscape 4:3, at least 1152×864.
   - Paint the character on their own first and keep that picture as the reference for every page. For a character who already has a book, use that book's pictures as the reference.
   - No letters, words or numbers in any picture, the cover included.
   - The cover needs a plain top third, because the title is printed there.
   - Keep the important part away from the edges: some screens trim a little off the sides.
   - Few things in each picture, on a plain background. Show exactly what the words say, because the child checks one against the other: the right number of things, the right colour, the right hand.
   - Look at every picture next to its page before going on. Paint it again if the character's clothes, colours or size have changed.
5. **Record and build:** `python3 tools/bake-book.py bake <slug>`. It makes the pictures web-sized, records each page, records only the new words, times every word for the highlighting, and writes `book.json`, the word bank and the catalogue. To record a page again: `--again 3`.
6. **Check** it against the five questions in `LIBRARY-RULES.md` §2, then run `node tools/check-library.mjs`. Then open `library/reader.html?book=<slug>` through a local web server, turn every page, play every page, and tap every new word. If it has easier words, do the same with those.
7. **Commit** `books/<slug>/`, `books/_words/` and `books/catalog.json`, and push the branch. Tell Kas it is not live yet. Claude checks it, and Kas says publish.

Make one book at a time, so the shared word bank never has two versions.

## `story.json`

```json
{
  "id": "when-plans-change",
  "title": "When Plans Change",
  "band": "y2",
  "topic": "Feelings and new places",
  "cloth": "teal",
  "voice": "en-GB-Chirp3-HD-Sulafat",
  "pages": ["It was a cold night.", "He read{read-past} the note.\n\"Oh,\" said Dad."],
  "easyPages": ["It was cold.", "He read{read-past} the note."],
  "talk": { "order": [2, 6, 10], "ask": ["What stayed the same?", "What helped Nia feel better?"] },
  "newWords": {
    "night": { "phonics": ["n", "igh", "t"] },
    "read-past": { "phonics": ["r", "ea", "d"], "say": "red" }
  },
  "look": "How every picture should look.",
  "pictures": { "cover": "What the cover shows.", "p01": "What page 1 shows." }
}
```

- `topic` is the shelf and `cloth` is the colour of the cover: `LIBRARY-RULES.md` §3 lists both.
- `pages`: one string for each page. Write numbers as words. `\n` starts a new line, such as when someone else speaks. Up to Year 2 the reader puts every sentence on its own line by itself.
- `easyPages` (Year 2 and up): the same story in fewer, easier words, one for each page, because both share the pictures.
- `talk`: three pages whose pictures tell the story in order, and two questions.
- **A play:** add `"voices": { "Owl": "en-GB-Chirp3-HD-Algenib", "Frog": "en-GB-Chirp3-HD-Puck" }` and write each line as `Owl: Is it long?`, with `\n` between lines. The name is shown, not read out.
- `source` (retold tales): the old, out-of-copyright version it was retold from.
- `newWords`: only the words `check` calls new. `phonics` is the word cut into sounds (short words) or syllables (long ones), and the parts must join up to spell the word. Write a split sound as one part: gave is `g`, `a-e`, `v`.
- **Words said two ways** (read, lead, wind, tear, live, close, bow and a few more): the word bank holds one recording for each spelling, so mark which one you mean with `{…}`. The braces never show in the book. `say` is what the voice should be given so that it comes out right.
- `voice`: the page narrator, any `en-GB-Chirp3-HD-…` voice. Single words are always recorded by Sulafat, so a shared word sounds the same in every book.
