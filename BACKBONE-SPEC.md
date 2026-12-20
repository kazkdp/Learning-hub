# Learning Hub – Backbone Specification (v2)

This document records the locked v2 platform backbone decisions for the Learning Hub. Read it alongside `AGENTS.md`, `HANDOVER.md`, `DESIGN-RULES.md`, `CURRICULUM-BLUEPRINT.md`, and `AI-INSTRUCTIONS.md`.

---

## 1. Workflow & Static Hosting Contract

- **Direct editing workflow**: Edits happen directly in Google AI Studio against the latest synced repository. Kas reviews in preview and publishes to GitHub `main` manually.
- **100% static GitHub Pages**: The live site (`https://kazkdp.github.io/Learning-hub/`) is plain HTML, CSS, and JavaScript with zero server dependency, zero build step, and zero data leaving the device. `server.js`, `package.json`, `bun.lock`, and `metadata.json` exist strictly for local/AI Studio preview and must never be depended on by any game.
- **Plain synchronous `<script>` tags**: Shared modules load via standard synchronous `<script src="...kit/<module>.js?v=N"></script>` tags (never a dynamic async script loader). Cache-busting versions (`?v=N`) are managed from a single source of truth (`tools/kit-versions.json`), synced across every HTML page via `node tools/bump-versions.mjs [kit/<file>]`, and enforced by `tools/check-all.mjs`. `kit/stars.js` intentionally carries **no** `?v=N`.

---

## 2. Guiding Principle

**Keep the invisible backbone simple, uniform, and rock-solid while keeping individual games freely craftable.**

- Shared modules (`kit/store.js`, `kit/stars.js`, `kit/hub-core.js`, `kit/kit.js`, `kit/guard.js`, `kit/ladder.js`, `kit/curriculum.js`) own storage, star fairness, sensory accommodations, input protection, adaptive progression, and curriculum reporting.
- `kit/store.js` (`window.Store`) is the sole synchronous owner of `learninghub:v1` (atomic `transact`, compaction, `stars:bank`, testing overlay, `removeResult` with `analytics:v1` rebuild, import/export, and silent `navigator.storage.persist()` protection). `kit/kit.js` and `kit/stars.js` delegate to `window.Store` on hub pages while `kit/stars.js` keeps a lightweight fallback for standalone external previews.
- There is **no heavy monolithic UI shell** — each game stays free to craft the best visual model, layout, and interaction for its subject (clocks, Base-10 blocks, UK coins, world maps, Colourful Semantics, story pages).
- **Clean folder & per-game asset isolation** (enforced automatically by `tools/check-all.mjs`):
  - Shared code → `kit/`
  - Shared artwork/characters used by 2+ games → `kit/art/` (`cast.js`, `things.js`, `friends.js`, section illustrations)
  - Shared hub voice → `kit/audio/`
  - Every new game → `<section>/<slug>.html` + one private folder `<section>/<slug>/` holding all its own data, scripts, images, and audio so deleting a game only touches that HTML file, its private folder, `list.txt`, and `kit/curriculum.js`.
  - Existing game HTML URLs stay unchanged so saved `localStorage` progress keys are never broken.

---

## 3. Three Standard App Archetypes

Every activity on the hub fits one of three clear archetypes:

1. **Progressive Mastery Ladder (`kind: 'ladder'`)**
   - Sequential conceptual stages (`Ladder.create`) registered 1-to-1 with permanent stage IDs in `kit/curriculum.js` (`stageSource` verified by `tools/check-curriculum.mjs`).
   - Higher chapters use a **Short Bridge** (1–2 concrete ramp stages introducing the new visual model) + **Natural Embed** (earlier skills woven naturally inside harder tasks) rather than long lower-Key-Stage revision drills.
2. **Standalone Knowledge Deck (`kind: 'deck'`)**
   - Topic-based explorers using spaced recall (`Ladder.createDeck`), UK Key Stage tagged in `kit/curriculum.js`, with **no retirement chain** unless a parent explicitly retires them.
   - Examples: Solar System Explorer, Living Things & Habitats, World Explorer.
3. **Story & Comprehension Activity (`kind: 'comprehension'`)**
   - **Two-Axis Reading Model**:
     - *Axis 1 — Text Band*: every story carries an explicit UK text band bounded by the chapter's curriculum ceiling (e.g. `y1`–`y4` in Reading Detective, verified by `tools/check-curriculum.mjs`), logged permanently into `analytics:v1[act].bands`.
     - *Axis 2 — Question Depth*: every question logs one of five standardised comprehension skill tags (`literal`, `sequence`, `feelings`, `why`, `evidence`) alongside independent vs. `prompted`/`assisted` support and anti-impulsive `Guard` checks.
   - **Child choice preserved**: stories are never locked behind a rigid Maths-style stage ladder, and year-group labels or scores never appear on the child's screen.
   - **Never infer top-of-range mastery from easy stories** — `workingBand` and `highestSecureBand` are computed strictly from bands actually played (`>= 6` independent items at `>= 80%` to count as secure).

---

## 4. Simplified 5-Rule Ladder v4 (`kit/ladder.js`, Implemented in Phase 2)

A calm, transparent, autism-friendly adaptive engine:

1. **1-stage-ahead quiet placement peeks**: Gently check readiness one stage ahead without jarring leaps. Remove 2-stage leaps, multi-stage skips, `stepBack`, and `undoJump`.
2. **Settled-placement Baseline**: Never lock a chapter's Baseline on Question 1. Wait until initial placement settles before freezing the starting point for "Started vs Now" comparisons.
3. **Explicit Stairs vs. Side-by-Side skills**:
   - **Stairs (`sidetrackable: false`)**: Foundational prerequisite skills that later stages truly depend on. Hold on the stage, scaffold down cleanly, give an easy confidence win, and surface a plain-English Parent Report coaching alert.
   - **Side-by-Side (`sidetrackable: true`)**: Parallel or independent skills where getting stuck causes frustration without blocking the next concept. Move sideways after 6–8 sticky items and weave the tricky skill into a gentle background review loop.
4. **Optional same-branch `encompasses` (FIRe-lite)**: Mastering a higher stage in the same conceptual branch gives a lightweight 14-day refresh to encompassed lower stages so the learner isn't nagged by redundant reviews.
5. **Optional 3-level `support` tracking**: Items may record `support: 'none' | 'prompted' | 'assisted'` so independent recall vs. visual/hinted success stays clear for parents and SENCOs.

---

## 5. Chapter Visibility & Parent-Controlled Retirement

- **Single source of truth**: `Curriculum.chapterVisibility(activity, store)` in `kit/curriculum.js` governs chapter visibility everywhere (section pages and Parent Report). No hardcoded per-game visibility rules live in `kit/kit.js`.
- **Never auto-hide or auto-retire a mastered game**:
  - The system keeps `autoStatus: 'active'` even once mastered or superseded.
  - Instead, it sets `readyToRetire: true` with a plain-English `retireReason` when:
    - a ladder game has `expert === true`, confirmed across `>= 2` active days, with `0` active Focus Areas; OR
    - a knowledge deck has all cards mastered; OR
    - a superseding chapter reaches its handoff stage (e.g., Addition Stage 8+ for More or Less).
  - Parent Report surfaces a calm **"Ready to retire"** suggestion box with one-click **Retire (hide from child)** and **Keep active** actions.
- **Retired = Completely Hidden from the child**:
  - `status: 'retired'` occurs **only** when the parent explicitly selects Retire (any legacy saved `'completed'` override is treated cleanly as `'retired'`).
  - There is **no child-facing `Completed` shelf** on section pages. Retired chapters have zero child access so the child's menu stays focused and uncluttered, while full history and progress remain preserved and restorable anytime in Parent Report.
- **Prerequisites (`locked`)**:
  - Unstarted chapters with unmet `prereqs` stay completely hidden from the child (`status: 'locked'`) until prerequisites are met or overridden to `Keep active` by a parent.

---

## 6. Fairness, Sensory Ethics & Two-Tier Parent Report

- **Fair effort-weighted star economy (`kit/stars.js`)**:
  - `100` effort points = `1 ⭐`, banked across questions and games in the calm charge bar.
  - **Zero penalty for Sensory Profile shorter sittings**: Completing 100% of a configured `5`-item or `8`-item sitting (`settings.sensory.sittingLength`) earns the exact same full sitting completion bonus as a `10`-item sitting.
- **Neuro-affirming sensory reporting (`kit/curriculum.js`)**:
  - Switching on sensory accommodations (`0.85×` calm voice, `5`/`8`-item sittings, extra-calm visuals, spacious text, Reading Ruler) **never downgrades** `aet-sensory` from `Achieved` to `Developing`.
  - Accommodations are reported neutrally as **active access supports** (just like wearing glasses), preserving the child's independence rating once they are using the hub.
- **Two-Tier Parent Report (`parent-report.html`)**:
  - **Tier 1 (On-screen Everyday Parent View)**: Plain English focused on KPIs, a gentle dismissible Backup Nudge (only on Parent Report when `>= 20` stars or `>= 50` items with no backup in `>= 14` days), 5-second Learning Story (Started vs Now, Newly Learned, Tricky Right Now including Stuck-Stair Coaching Alerts & Prompt-Dependency notes, Teach Next), Ready-to-Retire suggestions, Now & Next, Sensory Profile, simplified Primary UK Bands (`Pre-KS → EYFS → KS1 → KS2`), What's Strong / Focus Areas, Kitchen Table tips, Chapter Visibility, and Backup / Device Sync.
  - **Tier 2 (School / SENCO / EHCP Summary)**: Full 12-band `Pre-KS → GCSE` rails, statutory DfE/NCETM/Pre-KS codes, and the 8-branch Autism Education Trust (AET) + PfA independence framework tucked cleanly into a collapsible `<details>` disclosure on screen (plus a `"Show SENCO codes"` toggle on per-game stage tables) that **auto-opens automatically on Print** (`beforeprint`/`afterprint` + `@media print`; child's name is print-only and never stored).

---

## 7. Phase 2 Backbone Status (Complete)

- **Batch 1**: Backbone Spec & doc sync, fair effort-weighted `sittingBonus()` for 5/8/10-item Sensory Profile sittings, neuro-affirming AET sensory reporting, and single-source-of-truth parent-controlled retirement (`Curriculum.chapterVisibility`).
- **Batch 2**: `kit/ladder.js` v4 (5-rule adaptive engine with 1-stage-ahead quiet placement peeks, settled-placement Baseline, Stairs vs. Side-by-Side skills, FIRe-lite 14-day refresh, and 3-level `support` tracking) + `kit/curriculum.js` Stuck-Stair Coaching Alerts & Prompt-Dependency notes.
- **Batch 3**: `kit/store.js` sole synchronous owner of `learninghub:v1` (wired into `kit/kit.js` & `kit/stars.js`), Two-Tier `parent-report.html` with gentle Backup Nudge, and `tools/kit-versions.json` + `tools/bump-versions.mjs` enforced by `tools/check-all.mjs`.

---

## 8. Planned Phase 3.5 — Guided Session Runner (Expanded Now & Next)

Locked design decisions for upgrading the optional Now & Next schedule into a calm, finite Guided Session Runner:

- **One-off Daily Plan or recurring Weekly Schedule**: parents can set a single-day plan or a light weekday routine with a target time budget that acts purely as a **calculator for finite work units** (e.g. number of sittings or stories).
- **Soft elapsed-time check between sittings only**: any session time check runs quietly **only between natural sittings** — never mid-question, never mid-story, and never showing countdown clocks or timers to the child.
- **Optional Focus Lock**:
  - Enforces strict step order and hides off-plan activities on Home so the child sees a calm, uncluttered path.
  - Keeps **book and story pickers accessible inside an active reading step** (e.g. choosing any story in Reading Detective or Story Time) so child agency is preserved inside the scheduled reading block.
  - Replaces the open-ended *"Keep going"* loop with a calm full-screen handoff triggered cleanly via `Stars.done()`.
- **Calm completion & unlock**: completing the final step shows an **"All done for today!"** card celebrating the stars earned in that plan, then unlocks normal free-choice Home automatically.

