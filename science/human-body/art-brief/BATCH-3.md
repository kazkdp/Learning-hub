# My Body art, batch 3: wave 1 extras (Kas, 21 Dec 2026)

The new pictures that wave 1 of the lesson plan (Reception to Year 2) needs. Paint them after batch 2 (`BATCH-2.md`), in the same way: follow `BRIEF.md` (what you may touch, steps 4 to 9), with the references in `refs/` and the outlines in `guides/`. Each picture's file name, canvas and check list are in `pieces.json`, batch "3".

**Every time:** ask for the ratio given. Save the result as `incoming/<name>.png`. For "+ green copy", straight after the picture, in the same Nano Banana chat, ask:

> Make an exact copy of this picture with nothing changed except the paper page: replace the whole page, including the shadows on it, with flat plain #00FF00 green. Keep everything else exactly the same, in exactly the same place and size.

and save it as `incoming/<name>-green.png`. Then run `python3 science/human-body/art-brief/prepare.py <name>`, look at `review/<name>.jpg` and check every line of its check list. A FAIL says why: paint it again with that fixed. After 3 failed tries on one picture, move on and report it.

## 1. The mouth close-up (4:3, + green copy)

Attach `refs/figure-front-original.jpg` and `guides/mouth.png`, then paste:

> Paint a close-up of the open mouth of the person in the first picture, in exactly the same physical paper-relief papercraft style, skin and cream paper page. Use the second picture (the green outline) for the exact shape and size: a rounded rectangle card of skin that fills the outline, with the mouth open in the middle as if saying "aah". Show the lips, the top and bottom teeth (white, even, calm), the pink gums above and below the teeth, and the tongue resting inside. Natural, calm and friendly: not a scream, no lipstick. ABSOLUTELY NO text, letters or labels.

Save as **`mouth.png`** and **`mouth-green.png`**.

## 2. The chest with the lungs showing (2:3, + green copy)

Attach `refs/figure-front-original.jpg` and `guides/chest.png`, then paste:

> Paint the person in the first picture from the head down to the waist, in exactly the same physical paper-relief papercraft style, skin, calm face and cream paper page. Use the second picture (the green outline) for the exact outline, size and place of the body and of each part inside (ignore its flat cartoon face: use the face from the first picture). The chest is shown as a neat cut-away paper window: the windpipe going down from the neck, two soft pink lungs, the heart in muted brick-red between them (a little to the viewer's right), the ribs as thin cream paper strips over the lungs, and the curved diaphragm under the lungs. Each part is its own layer of card with a soft shadow, easy to tell apart. No blush, no hair. ABSOLUTELY NO text, letters or labels.

Save as **`chest.png`** and **`chest-green.png`**.

## 3. People at every age (3:2, no green copy)

Attach `refs/figure-front-9x16.jpg`, then paste:

> A specimen sheet of separate paper cut-outs of the person in the attached picture at different ages, in exactly the same physical paper-relief papercraft style: heavy linen-textured card, matte watercolour washes, crisp off-white cut edges. Every person is bald, calm, neither clearly a boy nor a girl, top bare and in the same plain sage-green shorts, with the same skin. Lay them out in a grid of 4 across and 2 down, one cut-out in the middle of each cell, well apart and not touching, each one standing and facing the viewer unless said otherwise. Top row, left to right: a baby sitting; a toddler standing; a child; a teenager. Bottom row, left to right: an adult (the same as the attached picture); an older adult, a little stooped, with soft wrinkles, holding a simple walking stick; the adult lying on its back asleep, eyes closed, head on a small paper pillow (this one lies flat, across its cell); the last cell empty. Flat straight-on view. The background is flat plain #00FF00 green everywhere, with no shadows, texture or paper on it. ABSOLUTELY NO text, letters or labels.

Save as **`sheet-life.png`**.

## When you have finished (or stopped)

Run `python3 science/human-body/art-brief/prepare.py --check` (no FAIL). Commit only `science/human-body/art/` and `science/human-body/art-brief/review/`, with a message starting `My Body art:`. Push your branch. Tell Kas which pictures passed, which failed and why, and say plainly **"this is NOT live yet"**. Claude fits them into the app and checks them; Kas says publish.
