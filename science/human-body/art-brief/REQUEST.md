# My Body pictures: what to paint now

For ChatGPT (Codex), or any AI that paints pictures for My Body. **This file is always the current request.** It holds everything you need: you don't have to read any other file in the repository. (Kas, 21 Dec 2026: ChatGPT paints the pictures now.)

These are pictures for a children's science app about the human body, all in one paper-craft style.

## What you may touch

- Read this repository, branch `claude/project-thread-lwbwv7`. **Do not commit a change to any file that is already in it.** Never push to `main` and never open or merge a pull request.
- Give the pictures back in ONE of these two ways:
  - **A zip (the usual way):** `my-body-delivery-<part number>.zip`, for Kas to download.
  - **Upload, only if Kas asks for it:** make a new branch called `chatgpt-art` from `claude/project-thread-lwbwv7`, add your new files in `science/human-body/art-brief/inbox/` and nowhere else, and push that branch only. Claude takes pictures from that folder and nothing else.
- Paint with your built-in image generation. Don't draw the pictures with code, and don't use an API key. If you can't make images here, stop and say so. Don't make a stand-in.

## The style (every picture)

Attach the reference picture each time: it sets the style, the skin and the face. Paths below start from `science/human-body/art-brief/`.

Physical paper-relief papercraft: heavy linen-textured card in layers, matte watercolour washes, crisp off-white cut edges showing the card's thickness, soft natural shadows from one layer to the next, on a plain cream paper page (#F6F0E4). Calm, muted colours. Nothing glossy, no blood, nothing scary. **No text, letters, numbers, labels or arrows.**

**Green copies.** Where it says "+ green copy", straight after the picture edit that same picture with this, and save it with `-green` on the name:

> Make an exact copy of this picture with nothing changed except the paper page: replace the whole page, including the shadows on it, with flat plain #00FF00 green. Keep everything else exactly the same, in exactly the same place and size.

**Sheets** are the other way round: many separate cut-outs on flat green, and no cream version.

## Nothing to paint now

**Parts 1 to 4 are done, and every picture for Reception to Year 6 is in the app. There is no part 5. Please stop here and tell Kas so.**

The next pictures will be for Years 7 to 9. Claude writes that part here only after Kas has agreed the lesson plan for those years. (Old requests are in this file's git history.)

## Check each picture before you save it

- It looks like real cut paper, the same as the reference, and has no text.
- Pictures with an outline: the shapes and places match the outline.
- Green copies: nothing moved or changed colour except the page.
- Sheets: the right things in the right cells, nothing touching, flat green everywhere else with no shadow on it.
- Wrong or refused? Try again up to 3 times, then go on to the next one and say so.

## Test each picture with the script (this saves everyone a round)

In your own copy of the repository, never committed:

1. `pip install pillow numpy` (once).
2. Put the picture, and its green copy if it has one, in `science/human-body/art-brief/incoming/`.
3. Run `python3 science/human-body/art-brief/prepare.py <name>` (for example `prepare.py sheet-animals`).
   - **OK**: open `science/human-body/art-brief/review/<name>.jpg` and check the picture sits inside the pink outline, or that every cut-out has its box and name.
   - **FAIL**: it says why. Paint the picture again with that fixed, up to 3 tries.
4. Write each result line (OK, WARN or FAIL, with its percentage) in `notes.txt`.

If you can't run the script, say so in `notes.txt` and hand over the pictures anyway. Hand over the pictures as you painted them, not the script's output.

## Handing over

- Keep the full painted size. Don't shrink, crop, stretch or sharpen anything.
- Anything with a green background: **lossless WebP** (or PNG). Everything else: **WebP at quality 92**.
- Use exactly the names above, all files side by side with no folders, plus `notes.txt` saying what worked and what didn't. Name the zip after its part: `my-body-delivery-<part number>.zip`.
