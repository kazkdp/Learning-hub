# My Body pictures: what to paint now

For ChatGPT (Codex), or any AI that paints pictures for My Body. **This file is always the current request.** It holds everything you need: you don't have to read any other file in the repository. (Kas, 21 Dec 2026: ChatGPT paints the pictures now.)

These are pictures for a children's science app about the human body, all in one paper-craft style.

## What you may touch

- Read this repository, branch `claude/project-thread-lwbwv7`. **Do not commit a change to any file that is already in it.** Never push to `main` and never open or merge a pull request.
- Give the pictures back in ONE of these two ways:
  - **A zip (the usual way):** `my-body-delivery-3.zip`, for Kas to download.
  - **Upload, only if Kas asks for it:** make a new branch called `chatgpt-art` from `claude/project-thread-lwbwv7`, add your new files in `science/human-body/art-brief/inbox/` and nowhere else, and push that branch only. Claude takes pictures from that folder and nothing else.
- Paint with your built-in image generation. Don't draw the pictures with code, and don't use an API key. If you can't make images here, stop and say so. Don't make a stand-in.

## The style (every picture)

Attach the reference picture each time: it sets the style, the skin and the face. Paths below start from `science/human-body/art-brief/`.

Physical paper-relief papercraft: heavy linen-textured card in layers, matte watercolour washes, crisp off-white cut edges showing the card's thickness, soft natural shadows from one layer to the next, on a plain cream paper page (#F6F0E4). Calm, muted colours. Nothing glossy, no blood, nothing scary. **No text, letters, numbers, labels or arrows.**

**Green copies.** Where it says "+ green copy", straight after the picture edit that same picture with this, and save it with `-green` on the name:

> Make an exact copy of this picture with nothing changed except the paper page: replace the whole page, including the shadows on it, with flat plain #00FF00 green. Keep everything else exactly the same, in exactly the same place and size.

**Sheets** are the other way round: many separate cut-outs on flat green, and no cream version.

## Part 3

(Parts 1 and 2 are done and in the app. Thank you, they are lovely.)

Paint picture 1 first, show it to Kas, then do the rest and hand it over.

### 1. `sheet-animals` (3:2 wide, no cream version)
Reference: `refs/figure-front-original.jpg` (style only).

> A specimen sheet of separate paper cut-outs of animals, in the same physical paper-relief papercraft style as the reference picture. Lay them out in a grid of 4 across and 2 down, one cut-out in the middle of each cell, well apart and not touching, all seen from the side and facing left unless it says otherwise. Top row, left to right: a simple blue-grey fish; the SAME fish, exactly the same shape and size, but pale, with its cream backbone, ribs and tail bones laid on it; a friendly brown dog standing; the SAME dog, exactly the same shape and size, but pale, with its cream skull, backbone, ribs and leg bones laid on it. Bottom row, left to right: an orange-red crab seen from the front with two claws; a round grey-blue beetle seen from above; a pink-brown earthworm in a soft curve; a soft lilac jellyfish. Calm, friendly and simple, like a good children's nature book. Nothing scary. No green animals. The background is flat plain #00FF00 green everywhere, with no shadows, texture or paper on it. ABSOLUTELY NO text.

### 2. `sheet-faces` (3:2 wide, no cream version)
Reference: your finished `sheet-animals`, for the style.

> A specimen sheet of separate paper cut-outs in the same physical paper-relief papercraft style as the reference picture. Lay them out in a grid of 4 across and 2 down, one cut-out in the middle of each cell, well apart and not touching. Top row, left to right, four calm animal faces seen from the front with closed mouths: a lion with a brown paper mane; a grey wolf; a white woolly sheep; a brown and white cow. Bottom row, left to right: a small blue bird standing, seen from the side; a red toy drum with two wooden drumsticks resting on it; a soft pink-grey brain seen from the front, its two halves side by side; the last cell empty. No green things. The background is flat plain #00FF00 green everywhere, with no shadows, texture or paper on it. ABSOLUTELY NO text.

### 3. `sheet-food` (3:2 wide, no cream version)
Reference: your finished `sheet-animals`, for the style.

> A specimen sheet of separate paper cut-outs of food, in the same physical paper-relief papercraft style as the reference picture. Lay them out in a grid of 3 across and 2 down, one cut-out in the middle of each cell, well apart and not touching. Top row, left to right: one orange carrot lying on its side, with short brown-yellow stalks and no leaves; one cooked brown steak with a small round bone in it; one cooked chicken drumstick. Bottom row, left to right: four nuts in their shells in a small pile, touching each other; one pale blue bowl of crunchy cereal hoops; the last cell empty. No green things. The background is flat plain #00FF00 green everywhere, with no shadows, texture or paper on it. ABSOLUTELY NO text.

### 4. `head-side` (3:2 wide) + green copy
References: `refs/figure-front-original.jpg` first, `guides/head-side.png` second.

> Paint the head and neck of the person in the first picture seen from the side, facing left, in exactly the same physical paper-relief papercraft style, skin, calm face and cream paper page. Follow the second picture exactly for the outline, size and place of everything: the head is on the right of the page and the left of the page is empty paper. The head is completely bald. The eye is open and calm, with a warm brown iris. On the head lies a soft pink-grey paper brain, and a thin yellow paper nerve runs from the back of the eye to the brain. Each part is its own layer, easy to tell apart. ABSOLUTELY NO text.

### 5. `jaws` (3:2 wide) + green copy
References: `refs/figure-front-original.jpg` (style only), `guides/jaws.png` (exact shapes).

> Paint two animals' bottom jaw bones seen from the side, in the same physical paper-relief papercraft style as the first picture, on the same cream paper page. Follow the second picture exactly for the shape, size and place of everything. The left jaw is from a meat-eater: a small front tooth, one long pointed tooth and a row of sharp jagged teeth. The right jaw is from a plant-eater: one flat front tooth, a gap, and three wide flat grinding teeth. Cream bone and off-white teeth. Clean and calm. ABSOLUTELY NO text.

### 6. `eye` again (3:2 wide) + green copy
References: your finished `eye` first, `guides/eye.png` second.

> Edit this picture. Change ONLY the eyelashes: they now grow out from the edge of the upper lid, short, soft and slightly curved, pointing up and away from the eye, close together, in warm dark brown paper. They must not cross the lid like stitches. The skin, eyebrow, lid, white of the eye, brown iris, round black pupil and small highlight stay exactly the same, in exactly the same place. ABSOLUTELY NO text.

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
- Use exactly the names above, all files side by side with no folders, plus `notes.txt` saying what worked and what didn't. Name the zip `my-body-delivery-3.zip`.
