# My Body: art brief for Antigravity

You paint and prepare the pictures for **My Body**, the Learning Hub's human body app (`science/human-body.html`). You are a delivery system: you make pictures and put them in one folder. You never change the app.

Read first: `../../../AGENTS.md` (how this repo works), then `STYLE.md` (the look), then `pieces.json` (what to make).

## What you may touch

| You may | Never |
|---|---|
| Write `science/human-body/art/*.webp`, `art/manifest.js`, `art/manifest.json`, all **only through `prepare.py`** | Edit any other file: the app's code, `kit/`, `tools/`, any page, any rule file, `pieces.json`, `STYLE.md`, this brief, the guides |
| Write `science/human-body/art-brief/review/*.jpg` (made by `prepare.py`) | Commit `art-brief/incoming/` (raw pictures stay on your computer; git ignores them) |
| Work on your own branch, `my-body-art-batch-<n>` | Push to `main`, force-push, or merge anything |

If something in the brief is wrong or missing, stop and say so. Don't work round it.

## How to make one batch

1. `git fetch origin` and start your branch from `origin/main`. Until My Body is published, it is only on `origin/claude/project-thread-ua5cy4`: start from that instead.
2. `pip install pillow numpy` (once).
3. **Test plate first.** In a new batch, make only the piece named `testFirst` in `pieces.json` (batch 1: `body-front`, and its green copy). Deliver it (steps 4 to 8) and **stop**. Claude checks it in the app and Kas approves the look before you make the rest.
4. For each piece: give Nano Banana 3 the prompt from `STYLE.md`, the piece's guide from `guides/`, the "shows" text from `pieces.json`, and (once it exists) the approved `../art/body-front.webp` as the style reference. Ask for the **same aspect ratio as the guide** (the `canvas` in `pieces.json`: 9:16 body, 3:4 face and hands, 3:2 foot; all are ratios Nano Banana offers).
5. Save the result as `art-brief/incoming/<file>.png` (the `file` name from `pieces.json`). For a **plate** (the body on its paper page), also make the green copy described in `STYLE.md` and save it as `art-brief/incoming/<file>-green.png`. Organs and flaps (pieces) are painted on green or transparent, so they need no copy.
6. Run `python3 science/human-body/art-brief/prepare.py <file>`.
   - **OK** means it's in. **WARN** means look at `review/<file>.jpg` before you go on.
   - **FAIL** means the picture can't be used, and it says why (often: the body isn't the guide's adult shape, or the green copy changed the figure). Paint it again with that fixed. After 3 failed tries on one piece, stop and report.
7. Look at `review/<file>.jpg`: the guide, your piece over the guide's outline (pink), and your piece. Then check every line of the piece's `check` list in `pieces.json` yourself (count the fingers and toes). Paint it again if any line fails.
8. When the pieces you were asked for are done, run `python3 science/human-body/art-brief/prepare.py --check` (it must print no FAIL). Commit only `science/human-body/art/` and `science/human-body/art-brief/review/`, with a message starting `My Body art:` (for example `My Body art: batch 1 test plate, body-front`). Push your branch.
9. Tell Kas: the branch name, what you made, and anything that was hard. Say plainly: **"this is NOT live yet"**. Claude checks it in the app and Kas says publish.

## Good to know

- The app works on laptops and iPads first (Kas, 21 Dec 2026), so the pictures are made big enough to stay sharp on an iPad's screen. Don't make them smaller.
- `prepare.py` does all the cutting, lining up, edges, sizes and positions. Never crop, resize, move or rename a finished picture by hand: positions come from the guides, and a hand-made change breaks the tap areas.
- The repo is public. Never put names, photos of real people, keys or passwords in it.
