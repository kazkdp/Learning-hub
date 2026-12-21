# My Body: the look

One look for every picture in the app. Paste the **prompt** below at the start of every Nano Banana 3 request, and attach the piece's guide (and, once one is approved, `../art/body-front.webp` as the style reference). Style drift across many pieces is the biggest risk, and one fixed reference is what stops it.

## The prompt

> Repaint the attached guide as a page from a premium children's anatomy book made of layered cut paper. Fine matte gouache on thick cotton cardstock: soft paper grain, gentle recessed depth where one layer sits under another, clean confident shapes, very high craft and fine detail. Keep exactly the same pose, outline, proportions, size and position on the canvas as the guide: trace it, don't redesign it. One calm adult with realistic proportions, about seven heads tall, smooth and unclothed like a science-book figure: no hair on the head, no body hair, no nipples, no private parts, nothing that shows whether they are a man or a woman. A calm, friendly face with open eyes, eyebrows and eyelashes. One warm light skin tone, the same as the guide's. Soft, even light from the front; no dark painted shadows, no cast shadow on the ground, no shine. Nothing gory or medical-photo realistic. Do not paint an outline or white edge round the figure. Absolutely no text, letters, numbers, arrows, labels, pins, bolts or symbols anywhere. Transparent background. If transparency isn't available, a perfectly flat, plain #00FF00 green background with nothing else on it.

## The rules behind it

- **Trace the guide.** The app's tap areas are fixed to the guide. A body that is even a little taller, wider or in another pose won't line up, and `prepare.py` will refuse it.
- **One adult, one skin tone, no hair, no clothes, no private parts** (Kas, 21 Dec 2026). The app never asks about hair. Clothes would cover the chest, tummy, hips and thighs that the app teaches.
- **No text, ever.** All words in the app are real text, read aloud. Painted letters are always wrong.
- **No paper edge, no drop shadow round the figure.** `prepare.py` adds the same exact off-white cut edge to every piece and the app adds one soft shadow, so every piece looks cut from the same card.
- **Nothing that a literal reader could take as a real part.** No split-pins at the joints, no fold lines across the body, no stitching.
- **Easy to tell apart.** The children are autistic. Each part must be clearly its own shape and colour, with a clear edge between neighbours. Nothing busy, nothing decorative that isn't part of the body.
- **The quality bar is high.** Think of the best printed lift-the-flap anatomy books: real craft and fine detail, but calm. If it looks like clip art or a cartoon, try again.

## Inside the body (batch 2 and later)

Every organ is its **own piece**, painted on its own on the full canvas where it sits, so the app can move it later (a beating heart, lungs breathing). Organ colours stay the same everywhere, and neighbours always differ clearly in colour **and** in lightness:

| Part | Colour |
|---|---|
| Brain | soft pink-lilac, light |
| Windpipe | pale blue-grey with cream rings |
| Lungs | light blush pink |
| Heart | muted red, mid-dark |
| Liver | deep chestnut brown, dark |
| Stomach | warm ochre yellow, light-mid |
| Small intestine | light coral |
| Large intestine | terracotta, mid |
| Bones | cream |
| Arteries / veins | red / muted blue (the app says blue is only a key) |

No permanent open flaps in lessons: the inside is shown as clean recessed layers. A peel is only for the first reveal and in the Explorer.
