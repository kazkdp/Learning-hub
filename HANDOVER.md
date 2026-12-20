# Learning Hub – AI Handover & Grand Plan

Read this alongside `BACKBONE-SPEC.md`, `AGENTS.md`, and `DESIGN-RULES.md` before proposing features or building new chapters. This captures the mission, architecture, and product decisions already agreed with Kas so we pick up seamlessly instead of re-deciding them.

Last updated: 20 Dec 2026 (Phase 3 Backbone Alignment & Phase 3.5 Guided Session Runner complete).

---

## 1. The Mission

- **Built for autistic and SEND learners** — starting with Kas's son and designed to serve other SEND children and classrooms later. This is not a commercial/monetised app; learning quality, calm dignity, and genuine curriculum depth are the only priorities.
- **100% static GitHub Pages** (`https://kazkdp.github.io/Learning-hub/`, published from `main`): plain HTML, CSS, and JS with zero backend, zero runtime API keys, and zero personal data leaving the device.
- **Autism/SEND visual & pedagogical discipline** (full rules in `DESIGN-RULES.md`; 🔒 rules require Kas's permission before changing):
  - Calm minimal colour palette, generous whitespace, one clear instruction at a time, big touch targets ($\ge 52\text{px}$).
  - Zero buzzers, red crosses, timers, countdowns, or child-facing scores/percentages.
  - Concrete visual models first, gradual prompt fading, fluency across days before abstract tasks, and non-punitive anti-rapid-tap pauses (`kit/guard.js`).
  - Chromebook (`1366×650`) first, also clean without horizontal overflow on tablets and phones (`390×844`).

---

## 2. Confirmed Product Decisions (Already Agreed with Kas)

1. **Keep the GCSE (KS4) curriculum ceiling** (`Pre-KS → EYFS → Y1–Y6 → KS3 → GCSE F/H`) using richer visual models (Base-10 blocks, Singapore bar models, visual fraction bars, algebra balance scales) and the calmer **Older-Learner Studio** look (`body.studio-mode`) for Y2+ chapters.
2. **Parent-controlled retirement (no auto-hiding, no child Completed shelf)**: the hub never auto-hides a mastered or superseded game. Instead, Parent Report surfaces a calm **"Ready to retire"** suggestion once multi-day mastery (0 open Focus Areas) or a superseding chapter milestone is met (e.g., `Addition` Stage 8+ for `More or Less`). Only when a parent clicks **Retire** is the chapter completely hidden from the child — full history stays preserved and restorable in Parent Report (see `BACKBONE-SPEC.md`).
3. **Auto-unlock harder chapters + Parent override**: unstarted chapters with unmet prerequisites stay completely hidden from the child until unlocked (e.g., `Place Value & Bar Models` unlocks at `Addition` Stage 6+), and grown-ups can override any chapter (`Auto`, `Keep active`, `Retired (hidden from child)`, `Locked (hidden from child)`) in `parent-report.html`.
4. **Optional Guided Session Runner ("Now & Next" + Weekly Schedule + Focus Lock)**: grown-ups can set 1–6 active chapters in `parent-report.html` for today or on a recurring weekly schedule, with a parent-only time budget (`15m`/`20m`/`30m`/`45m`) that calculates finite work units (never showing timers or minutes to the child). Optional **Focus Lock** shows a strict-order runway on `index.html`, guards off-plan games/sections calmly, triggers full-screen handoffs on `Stars.done()`, and unlocks Free Choice on **"All done for today!"**. **When empty, it stays completely hidden** so the child has free choice whenever parents are busy.
5. **Defer special-interest themes**: preserve the calm minimal colour palette for now; focus effort on curriculum depth, visual manipulatives, and SEND usability.
6. **Pre-baked offline voice architecture**: zero runtime TTS costs. One shared British (`en-GB`, voice `Kore`) hub voice pack (`kit/audio/`) plus compact per-section packs (`science/audio/`, `geography/audio/`, `maths/audio/`) baked offline at build time via `tools/bake-shared-voice.mjs` and `tools/bake-game-voices.mjs`.
7. **Publish gate**: edits happen in Google AI Studio; Kas reviews in preview and publishes to `main` manually.

---

## 3. Shared Platform Architecture (What Exists Today)

| Module | Role |
|---|---|
| `kit/store.js?v=1` | **Sole Synchronous Storage Owner (`window.Store`)**: owns `learninghub:v1` (`read`, `write`, `transact`), compaction (`MAX_RESULTS = 1500`, `KEEP_ITEMS = 600`, `stars:bank`), single `starSummary()`, in-memory testing overlay (`learninghub:testing`), `removeResult()` with `analytics:v1` rebuild, multi-device `exportData`/`importData`, and silent `navigator.storage.persist()` protection. |
| `kit/stars.js` (unversioned) | **Universal Balanced Star Economy & Guided Handoff**: effort-point charge meter (`100` pts = `1 ⭐`, subtle golden charge bar) with fair full completion bonuses for `5`/`8`/`10`-item sittings. Routes persistence through `window.Store` on hub pages, silently stamps step start times, ticks multi-unit Guided Session plans on `Stars.done()`, and renders calm full-screen Focus Lock / Step Handoff / All Done overlays inside Shadow DOM. |
| `kit/ladder.js?v=5` | **Adaptive Mastery Engine v4 (5 Clear Rules)**: micro-step scaffolding & Behavioural Momentum, 80% mastery gates, 1-stage-ahead quiet placement peeks, settled-placement Baseline, explicit Stairs (`sidetrackable: false` -> coaching alert) vs. Side-by-Side (`sidetrackable: true` -> background review loop), Leitner spaced repetition + 14-day FIRe-lite `encompasses` refresh, 3-level `support` tracking, plus `Ladder.createDeck()`. |
| `kit/guard.js?v=1` | Calm input guard: settling window, rapid-tap burst detection ("Slow down — let's look together"), position-habit detection. Impulsive taps never advance stages or corrupt accuracy. |
| `kit/curriculum.js?v=7` | **Dual-Layer UK Curriculum & Autism (AET) Spine** (`CURRICULUM-BLUEPRINT.md`): 12 UK academic bands (`Pre-KS 1–6 → EYFS → Y1–Y6 → Entry/Functional → KS3 → GCSE F/H`), verified DfE/NCETM objective codes, 8 AET Autism branches with neuro-affirming sensory access reporting, Stuck-Stair Coaching Alerts & Prompt-Dependency notes, cross-chapter progression graph, and single-source-of-truth `chapterVisibility` (parent-controlled retirement). Verified 1-to-1 by `tools/check-curriculum.mjs`. |
| `kit/hub-core.js` | Pure Node+browser module for **Sensory Profile** (`voiceRate: 0.85|1.0`, `sittingLength: 5|8|10`, `calmVisuals`, `spaciousText`, `readingRuler`), **Guided Session Runner** (`autoSizePlan`, `normalizeWeekly`, `resolveTodayPlan`, multi-unit + soft-time `tickPlanStep`, `checkPlanAccess`), **Device Sync Codes** (`LH1-<fnv1a>-<base64url>` offline transfer), and **Kitchen Table** 2-minute off-screen tips. |
| `kit/kit.js` & `kit/kit.css` | Shared top bar, press-and-hold `data-grownups` lock, voice sprite player + `en-GB` fallback, `renderNowNext` & `getWeeklyPlan`/`setWeeklyPlan`/`clearTodayPlan`, `renderSection` (hides locked & parent-retired chapters and enforces Focus Lock redirect cards), Sensory Profile DOM hooks, and `body.studio-mode` tokens. Delegates persistence to `window.Store`. |
| `parent-report.html` | **Two-Tier Grown-Ups Dashboard**: Tier 1 Everyday Parent View (KPIs, gentle Backup Nudge, Learning Story, Ready-to-Retire suggestions, Guided Session Plan & Weekly Schedule Builder with Time-to-Work auto-sizer & Focus Lock, Sensory Profile, Primary Pre-KS→KS2 overview, Kitchen Table tips, Chapter Visibility, Backup/Sync) + Tier 2 collapsible **School / SENCO / EHCP Summary** (full 12-band spine, statutory DfE/NCETM codes, 8-branch AET profile — auto-opens on print; child's name is print-only and never stored). |
| `kit/audio/`, `maths/audio/`, `science/audio/`, `geography/audio/` | Pre-baked 64kbps mono MP3 Audio Sprites (`v2` manifests, warm `en-GB` Kore voice). |

### Live Chapters Today (All Phase 3 Backbone-Aligned)
- **Maths (8 Ladder + 2 Standalone)**: Addition (12 stages), Taking Away (11), More or Less (7, graduates at Addition Stage 8), **Place Value & Bar Models** (6, Studio mode, Base-10 + Singapore Bar Models, unlocks at Addition Stage 6), Time Studio (15), **UK Coins & Shopping** (6, authentic UK SVG coins + shop tray), **Patterns** (honest `eyfs..y3` per-puzzle bands, `Guard`, dynamic 5/8/10 sittings), **Tallies & Bar Charts** (honest `y1..y3` per-puzzle bands, `Guard`, dynamic 5/8/10 sittings). All 8 Ladder games wire idle-pulse `support: 'prompted'` tracking, dynamic `Kit.sittingLength()`, and uniform `Stars.done({ kind: 'sitting', fullSitting: true })`.
- **English & Reading (2 Ladder + 3 Comprehension)**: Sentence Studio (9), Describing Studio (12), Reading Detective (100 stories `y1..y4` + Reading Ruler support), Story Time (24 stories `eyfs..y2`), School Work (Crayons books `y1..y3`), Read Along (Google link — 🔒 keep on).
- **Science (Knowledge Decks)**: Solar System Explorer (10 cards), **Living Things & Habitats** (12 cards, custom SVG nature scenes + food chains).
- **Geography (Knowledge Deck)**: World Explorer (19 cards: 7 continents + 12 countries/flags + interactive world map).

---

## 4. The Grand Plan: What to Build Next

Wait for Kas's feedback after real playtesting first, then build in small, verifiable stages:

1. **Bug fixes & polish from real playtesting** (adjust pacing, voice clips, or tricky stages based on how Kas's son actually uses the hub).
2. **Next Maths chapters (KS2 → KS3 Studio mode)**:
   - **Multiplication & Division Visual Arrays** (equal groups → arrays → times tables → inverse division, unlocking after Addition/Place Value readiness).
   - **Fractions, Decimals & Percentages** (interactive fraction wall / shaded bars → equivalence → simple percentages).
   - **Pre-Algebra & Equations** (visual balance scales → missing unknowns → KS3/GCSE linear equations).
3. **Next English chapters (KS2 → KS3)**:
   - **Clauses & Punctuation Studio** (conjunctions, fronted adverbials, inverted commas, complex sentences).
   - **Reading Inference & Evidence** (bridging Reading Detective into Y4–Y6/KS3 retrieval and inference).
4. **Next Science & Geography Knowledge Decks**:
   - **Forces, Materials & States of Matter** (Y2–Y6 Science).
   - **UK & World Physical Geography** (rivers, mountains, climate zones, maps).
5. **Per-game voice pack expansion**: add compact pre-baked clips for any remaining high-frequency game prompts (`writing/`, `reading/`) as needed, reusing `tools/bake-game-voices.mjs`.
6. **Much later (when ready)**: optional parent cloud accounts — every game already talks strictly through `Stars.*` / `Ladder`, so cloud sync only needs changes in `kit/stars.js`, `kit/kit.js`, and `my-stars.html` (`DESIGN-RULES.md` §10).

---

## 5. Verification Checklist Before Any Publish

```bash
node tools/bump-versions.mjs [kit/<changed-file>]
node --test tools/test-core.mjs
node tools/check-curriculum.mjs
node tools/check-game.mjs <changed-game.html>
node tools/check-all.mjs
```

Always check modified pages in headless Chromium on **1366×650** (Chromebook) and **390×844** (phone) with zero console errors and zero 404s, use `node tools/bump-versions.mjs kit/<file>` (backed by `tools/kit-versions.json`) whenever a shared `kit/` file changes (`kit/stars.js` stays unversioned), and ask Kas before pushing to `main`.
