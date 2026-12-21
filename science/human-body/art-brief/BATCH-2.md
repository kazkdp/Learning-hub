# My Body art, batch 2: the job for Antigravity (Kas, 21 Dec 2026)

You paint these pictures with Nano Banana and prepare them with `prepare.py`. Follow `BRIEF.md` for the rules (what you may touch, the steps 4 to 9). Everything you need is in this folder:

- `refs/figure-front-9x16.jpg`: Kas's chosen figure, the body of the whole app, in the 9:16 shape. It is the style and body reference for every picture.
- `refs/figure-front-original.jpg`: the same picture at its painted size (for the face close-up).
- `guides/body-back-v2.png`, `guides/face.png`: the outlines to follow.
- `pieces.json`, batch "2": each picture's file name, canvas and check list.

**Every time:** ask for the ratio given. Save the result as `incoming/<name>.png`. For "+ green copy", straight after the picture, in the same Nano Banana chat, ask:

> Make an exact copy of this picture with nothing changed except the paper page: replace the whole page, including the shadows on it, with flat plain #00FF00 green. Keep the figure exactly the same, in exactly the same place and size.

and save it as `incoming/<name>-green.png`. Then run `python3 science/human-body/art-brief/prepare.py <name>`, look at `review/<name>.jpg`, and check every line of the picture's check list. A FAIL says why: paint it again with that fixed. After 3 failed tries on one picture, move on and report it.

**Order:** 1 first (the back view is the most needed), then 2, 3, 4. If the image quota or the spending cap stops you, commit and push what is done and report where you stopped.

## 1. The back view (9:16, + green copy). Do this first.

Attach `refs/figure-front-9x16.jpg` and `guides/body-back-v2.png`, then paste:

> Paint the person in the first picture seen from directly behind, in exactly the same physical paper-relief papercraft style, paper page, lighting and size. Use the second picture (the green outline) for the exact outline, pose and place: the same arms slightly out, the same legs. Top half bare, the same plain sage-green shorts, bare feet. The back of the head is smooth and completely bald, with no hair. Show the back of the neck, shoulder blades, back, elbows, the backs of the hands, the calves and the heels. ABSOLUTELY NO text, letters or labels.

Save as **`body-back-clothed.png`** and **`body-back-clothed-green.png`**.

## 2. The face close-up (3:4, + green copy)

Attach `refs/figure-front-original.jpg` and `guides/face.png`, then paste:

> Paint a close-up of the face of the person in the first picture, in exactly the same physical paper-relief papercraft style and paper page. Use the second picture (the green outline) for the exact framing and size: head, ears, neck and the top of the bare shoulders, looking straight at the viewer. The same calm, neutral, gender-neutral face, completely bald, both ears showing. Lips gently closed. The head and neck are one paper piece with a normal thin cut edge, with no pale card or thick rim behind the head. No blush, no hair. ABSOLUTELY NO text.

Save as **`face.png`** and **`face-green.png`**.

## 3. Five arm poses (9:16, NO green copy)

For each one, start fresh, attach `refs/figure-front-9x16.jpg` and paste the line below, putting the pose's words in the gap:

> Make an exact copy of this picture, changing ONLY the figure's right arm (the arm on the viewer's left): [POSE]. The head, face, body, shorts, the other arm, the legs and feet, the page and the shadows stay exactly the same, in exactly the same place and size. The moved arm is the same paper card with the same edge and a soft shadow, with 4 fingers and 1 thumb. Nothing in the hand. ABSOLUTELY NO text.

| Save as | [POSE] |
|---|---|
| `pose-wave` | raised in a friendly wave, elbow bent, hand beside the head at ear height, palm facing the viewer, fingers apart |
| `pose-nose` | hand raised to just below the nose, fingers lightly curled as if holding the stalk of a small flower |
| `pose-mouth` | hand raised beside the mouth, fingers curled as if holding a small apple, not covering the mouth |
| `pose-ear` | hand raised and cupped just behind the ear, as if listening |
| `pose-feel` | hand held out in front at waist height, palm up, fingers open and relaxed |

Save each as **`pose-….png`**. A pose needs no green copy: `prepare.py` lines it up with the standing figure by itself.

## 4. The sense props (3:2, no green copy)

Attach `refs/figure-front-9x16.jpg` (for the style only), then paste:

> A specimen sheet of separate paper cut-outs in the same physical paper-relief papercraft style as the attached picture: heavy linen-textured card, matte watercolour washes, crisp off-white cut edges showing the card's thickness. Lay them out in a grid of 4 across and 2 down, one cut-out in the middle of each cell, well apart and not touching. Top row, left to right: a red apple with a leaf; the same apple with one bite taken out of its LEFT side, showing cream flesh and two pips; a simple white daisy with a short stalk and one leaf; a small brass hand bell. Bottom row, left to right: a soft white-grey feather; a small desk lamp switched off; the same lamp switched on, with a few soft pale-yellow paper rays; the last cell empty. Flat straight-on view. The background is flat plain #00FF00 green everywhere, with no shadows, texture or paper on it. ABSOLUTELY NO text, letters or labels.

Save as **`sheet-senses.png`**.

## When you have finished (or stopped)

Run `python3 science/human-body/art-brief/prepare.py --check` (no FAIL). Commit only `science/human-body/art/` and `science/human-body/art-brief/review/`, with a message starting `My Body art:`. Push your branch. Tell Kas: which pictures passed, which failed and why, and say plainly **"this is NOT live yet"**. Claude fits them into the app and checks them; Kas says publish.

The mouth and eye pieces (`sheet-face`) come later, after the new face is approved.
