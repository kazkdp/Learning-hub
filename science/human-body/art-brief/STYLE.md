# My Body: the look

One look for every picture in the app: **linen-textured paper and artisanal paper relief** (Kas, 21 Dec 2026). Paste the prompt below into every Nano Banana 3 request, and attach the piece's guide. Once one plate is approved, attach `../art/body-front.webp` too as the style reference. Style drift across many pieces is the biggest risk, and one fixed reference is what stops it.

## The prompt (plates: the body on its paper page)

> Repaint the attached guide as physical 3D papercraft: an artisanal paper-relief figure made from heavy, fibrous linen-textured paper, handmade cotton paper and multi-tiered watercolour cardstock.
>
> MATERIALS: visible tactile cross-hatch linen texture and natural paper-fibre grain; matte, dry-brushed gouache and watercolour washes. No digital airbrushing, no smooth plastic or vector gradients, no glow, no gloss, no 3D-render look. Every surface is real, matte paper card.
>
> CONSTRUCTION: stacked cardstock layers with visible paper thickness (2–3 mm a layer) giving genuine depth. Clean, crisp, slightly off-white die-cut edges (#FAF8F4) round every separate piece, showing the card's thickness. Subtle blind-embossed crease lines only where the body really bends. Soft, natural shadows cast by the paper layers onto the page beneath them. No split-pins, no stitching, no fold lines across the body.
>
> FIGURE: trace the guide's outline exactly (its thin inner lines only show where parts are; don't paint them as strips, discs or stickers): the same pose, outline, proportions, size and position on the canvas. One calm ADULT with realistic adult proportions (about seven heads tall, as in the guide), standing straight, arms relaxed slightly out, palms forward, both bare feet on the page, looking straight at the viewer. Completely gender-neutral: neither man nor woman. Unclothed and smooth like a science-book figure: no clothes, no nipples, no private parts, no body hair, and a smooth completely bald head. Quiet, calm, neutral face with calm open eyes, eyebrows, eyelashes and a natural mouth (closed, except on the face close-up, where the top teeth just show). No rosy cheeks, no blush, no make-up, no big smile.
>
> COLOURS: warm natural sand skin (#E9CDB1), clearly a little darker and warmer than the page, so the body stands out. Off-white paper edges (#FAF8F4). Shading only through paper-pigment washes and the real shadows of the layers.
>
> PAGE AND FRAMING: flat, straight-on overhead view. The figure lies on one clean, warm, light cream textured paper page (#F6F0E4), evenly lit, filling the whole picture, with generous empty margins. No desk, no scissors, no hands, nothing else.
>
> ABSOLUTELY NO text, letters, numbers, labels, arrows or symbols anywhere.

## The green copy (for measuring only)

Straight after each plate, in the same Nano Banana chat, ask:

> Make an exact copy of this picture with nothing changed except the paper page: replace the whole page, including the shadows on it, with flat plain #00FF00 green. Keep the figure exactly the same, in exactly the same place and size.

The app never shows the green copy. `prepare.py` uses it to find the body's outline, line it up with the tap areas, and check the two pictures match.

## The rules behind it

- **Trace the guide.** The app's tap areas fit the guide's adult body. A child's proportions, another pose or a bigger head won't line up, and `prepare.py` will refuse it.
- **One adult, one skin tone, no hair, no private parts, gender-neutral** (Kas, 21 Dec 2026). The app never asks about hair.
- **The body (Kas's final choice, 21 Dec 2026): `body-front-clothed` is THE figure in every chapter.** A calm, gender-neutral adult with the top half bare and plain sage shorts (#8A957E) on the lower half, palms forward. The bare top lets the inside (heart, lungs, food) be shown on it. Attach `../art/body-front-clothed.webp` as the reference for every new picture of the body; its guide is `guides/body-front-v2.png` (made from it). Still to paint: `body-back-clothed`, the same figure from behind in the same shorts. The older unclothed `body-front` is kept aside, unused.
- **The body must stand out from the page.** The children are autistic: a figure that is nearly the page's colour is harder to find. The skin is a little darker and warmer than the page, and the layers' shadows make the outline clear.
- **No text, ever.** All words in the app are real text, read aloud.
- **Easy to tell apart.** Each part is clearly its own shape and colour, with a clear edge between neighbours. Nothing busy or decorative that isn't part of the body.
- **The quality bar is high:** the best printed paper-craft anatomy books. If it looks like clip art, a cartoon or a smooth digital painting, try again.

## Batch 2: clothes, poses and cut-out sheets

**The back** (`body-back-clothed`): attach `../art/body-front-clothed.webp` and `guides/body-back.png`, choose 9:16, and ask:

> Paint this exact figure seen from behind, in the same paper style, page, size and place: the same head, body, arms and legs, the same plain sage shorts, top half bare, standing the same way with arms slightly out. Back of the head smooth and bald, no hair. ABSOLUTELY NO text.

Then the green copy, as above.

**Poses** (`pose-wave`, `pose-nose`, `pose-mouth`, `pose-ear`, `pose-feel`): attach the approved `body-front-clothed` picture and ask:

> Make an exact copy of this picture, changing ONLY the figure's right arm (on the viewer's left): [the piece's "shows" text]. The head, face, body, clothes, the other arm, the legs and feet, the page and the shadows stay exactly the same, in exactly the same place and size. The moved arm is the same paper card, with the same edge and a soft shadow; it keeps 4 fingers and 1 thumb. ABSOLUTELY NO text.

No green copy: `prepare.py` lines a pose up with the finished standing plate. Each pose is its own picture: the app swaps one for another, like stop-motion, so they must match.

**Sheets** (`sheet-face`, `sheet-senses`): 3:2, and ask:

> A specimen sheet of separate paper cut-outs in the same physical paper-relief style as the attached reference: heavy linen-textured card, matte watercolour and gouache washes, crisp slightly off-white die-cut edges showing the card's thickness, subtle embossing. Lay them out in a grid of [columns] across and [rows] down, one cut-out in the middle of each cell, well apart and not touching: [the cells, row by row, from the piece's "grid" and "shows"]. Flat, straight-on overhead view. The background is flat plain #00FF00 green everywhere, with no shadows, texture or paper on it. ABSOLUTELY NO text, letters, numbers or labels.

For `sheet-face`, attach the new `face` plate as the reference and add: "Paint the mouths and the eye at exactly the size, skin and lip colour of the attached face." For `sheet-senses`, attach `../art/body-front.webp`.

## Inside the body (batch 4 and later)

Organs and flaps sit **on the body**, not on the page, so each one is its own cut-out piece: painted alone on flat #00FF00 green (or a transparent background), where it sits, so the app can move it later (a beating heart, lungs breathing). Same paper style, same edges. Colours stay the same everywhere, and neighbours differ clearly in colour **and** lightness:

| Part | Colour |
|---|---|
| Brain | soft pink-lilac, light |
| Windpipe | pale blue-grey with cream rings |
| Lungs | pale blush pink, light |
| Heart | muted brick red, mid-dark |
| Liver | earthy chestnut brown, dark |
| Stomach | warm ochre, light-mid |
| Small intestine | light coral-tan |
| Large intestine | terracotta, mid |
| Bones | warm cream |
| Arteries / veins | red / muted blue (the app says blue is only a key) |

No permanent open flaps in lessons: the inside is shown as clean recessed layers. A peel is only for the first reveal and in the Explorer.
