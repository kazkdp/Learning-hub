# My Body pictures: what to paint now

For ChatGPT (Codex), or any AI that paints pictures for My Body. **This file is always the current request.** It holds everything you need: you don't have to read any other file in the repository. (Kas, 21 Dec 2026: ChatGPT paints the pictures now.)

These are pictures for a children's science app about the human body, all in one paper-craft style.

## What you may touch

- Read this repository, branch `main` (or the branch that the part names). **Do not commit a change to any file that is already in it.** Never push to `main` and never open or merge a pull request.
- Give the pictures back in ONE of these two ways:
  - **A zip (the usual way):** `my-body-delivery-<part number>.zip`, for Kas to download.
  - **Upload, only if Kas asks for it:** make a new branch called `chatgpt-art` from `main`, add your new files in `science/human-body/art-brief/inbox/` and nowhere else, and push that branch only. Claude takes pictures from that folder and nothing else.
- Paint with your built-in image generation. Don't draw the pictures with code, and don't use an API key. If you can't make images here, stop and say so. Don't make a stand-in.

## The style (every picture)

Attach the reference picture each time: it sets the style, the skin and the face. Paths below start from `science/human-body/art-brief/`.

Physical paper-relief papercraft: heavy linen-textured card in layers, matte watercolour washes, crisp off-white cut edges showing the card's thickness, soft natural shadows from one layer to the next, on a plain cream paper page (#F6F0E4). Calm, muted colours. Nothing glossy, no blood, nothing scary. **No text, letters, numbers, labels or arrows.**

**Green copies.** Where it says "+ green copy", straight after the picture edit that same picture with this, and save it with `-green` on the name:

> Make an exact copy of this picture with nothing changed except the paper page: replace the whole page, including the shadows on it, with flat plain #00FF00 green. Keep everything else exactly the same, in exactly the same place and size.

**Sheets** are the other way round: many separate cut-outs on flat green, and no cream version.

## Nothing to paint now

All parts are done (26 Dec 2026). Part 7 stays here as the example for the next request.

## Part 7 (done): the same people with their arms held out (8 pictures)

Parts 1 to 4 and part 6 are done too. This part is on the branch **`claude/project-thread-it42fa`** (it isn't on `main` yet), so read this file and the pictures below from that branch.

**Why:** the people in the app now bend like paper, with no cuts. That needs one whole painting of each person with the arms held out. The main body is done and is your example of the pose: **`arms-out/body.webp`**. Open it first.

**Every picture in this part:**

- **Square, 2048 by 2048** (or the biggest square you can make), on **flat plain magenta, #FF00FF**. No shadow, texture or paper on the magenta, and no cream version or green copy. (Magenta because the clothes are green.)
- **Only the arms change.** Both arms are held out to the sides, straight, sloping gently down, the hands level with the middle of the chest, exactly like `arms-out/body.webp`. Palms face us, fingers together, thumbs up. Left and right match.
- **Everything else is the same person:** the same face, hair, clothes, colours, legs, feet and proportions as the picture you attach. Don't make them older, younger, slimmer or bigger.
- **Clothes:** the sleeve goes out with the arm, and the shirt pulls a little at the armpit, as cloth does. The armpit is one clear simple fold.
- **Two clear gaps:** magenta shows between the arms and the body, and between the two legs right up to the shorts.
- The whole person is in the picture, standing straight in the middle, with a little magenta all round. Head near the top, feet near the bottom, nothing cut off.

| Save as | Attach these two pictures | What it is |
|---|---|---|
| `child.webp` | `../art/person-child.webp`, `arms-out/body.webp` | the child |
| `toddler.webp` | `../art/person-toddler.webp`, `arms-out/body.webp` | the toddler |
| `baby.webp` | `../art/person-baby.webp`, `arms-out/body.webp` | the baby (its legs stay as they are) |
| `teen.webp` | `../art/person-teenager.webp`, `arms-out/body.webp` | the teenager |
| `grown.webp` | `../art/person-adult.webp`, `arms-out/body.webp` | the grown-up in a shirt |
| `older.webp` | `../art/person-older.webp`, `arms-out/body.webp` | the older person |
| `bones.webp` | `arms-out/body.webp`, `../art/skeleton.webp` | the main body as the skeleton |
| `muscles.webp` | `arms-out/body.webp`, `../art/muscles-front.webp` | the main body as the muscles |

Ask for a **person** like this (put the person's name in):

> Edit the first picture. Change ONLY the pose of the two arms, to the pose of the second picture: both arms held out to the sides, straight, sloping gently downwards so that the hands are level with the middle of the chest. Palms face us, fingers together, thumbs up, left and right the same. Show the shoulders, the sleeves and the armpits as they really look with the arms held out: smooth rounded shoulders and one clear simple fold at each armpit. Everything else stays exactly the same: the same person, face, hair, shirt, shorts, legs, feet, proportions, paper-relief material and soft light. The arms are as long and as thick as before. The whole person is in the picture. Square picture. Flat plain magenta #FF00FF background everywhere, with no shadow on it. No text.

Ask for the **skeleton** and the **muscles** like this. These two are laid exactly on top of the main body, so the pose, the size and the place must be the same as `arms-out/body.webp`:

> Edit the first picture. Keep the body's outline, pose, size and place exactly as they are, to the edge. Change only what is inside the outline: show the [skeleton lying on the plain body shape / big muscles], painted exactly as in the second picture: the same paper-relief material, colours, number of parts and level of detail. Each part follows the arm or leg it belongs to, so the bones [muscles] of the arms go straight out along the arms, and the shoulder parts sit in the shoulders. Square picture. Flat plain magenta #FF00FF background everywhere, with no shadow on it. No text.

**Test them:** put the pictures in `arms-out/` in your own copy (never committed) and run `python3 science/human-body/art-brief/check-arms-out.py`. It takes the place of `prepare.py` for this part. Paint a FAIL again, up to 3 tries. Then look at each one beside its first picture: is it still the same person?

## Check each picture before you save it

- It looks like real cut paper, the same as the reference, and has no text.
- Pictures with an outline (not part 7): the shapes and places match the outline.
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
