# UK Curriculum & Autism (AET) Blueprint

This is the single source of truth for how every Learning Hub chapter connects to official **UK statutory education frameworks** and **autism / SEND progression**.

Read this **before designing or coding any new chapter**. Every live game is verified automatically against `kit/curriculum.js` by `node tools/check-curriculum.mjs` (also run by `node tools/check-all.mjs`).

---

## 1. Why a Dual-Layer Blueprint? (The Spiky Profile)

Autistic learners rarely progress in a straight, age-based line. A child can be secure at Year 4 in Maths or Science while needing Pre-Key Stage or Year 1 scaffolding in writing, transitions, or social communication.

Therefore, the Learning Hub never flattens a child into one "overall year group". Every chapter and stage maps onto **two official UK layers side by side**:

### Layer 1 — Official UK Academic Staircase (11 Bands)

The hub ends at Year 9, the end of Key Stage 3 (`RULES.md` §1): no Entry Level, Functional Skills or GCSE bands.

| Band ID | Label | Official UK Framework |
|---|---|---|
| `pre-ks` | **Pre-Key Stage (Std 1–4)** | DfE Pre-Key Stage Standards 1–4 (subject-specific foundations below KS1) |
| `eyfs` | **Reception (EYFS)** | DfE Early Learning Goals + Pre-KS Standard 4–5 bridge |
| `y1` | **Year 1** | DfE National Curriculum KS1 + NCETM Ready-to-Progress (`1NPV`, `1NF`, `1AS`) |
| `y2` | **Year 2** | End of KS1 / **Pre-KS Standard 6** equivalent + NCETM (`2NPV`, `2AS`) |
| `y3` | **Year 3** | Lower KS2 + NCETM (`3NPV`, `3AS`, `3NF`) |
| `y4` | **Year 4** | End of Lower KS2 + NCETM (`4NPV`, `4AS`, `4MD`) |
| `y5` | **Year 5** | Upper KS2 + NCETM (`5NPV`, `5F`) |
| `y6` | **Year 6** | End of KS2 SATs mastery + NCETM (`6AS/MD`, `6F`) |
| `y7` | **Year 7** | Start of KS3: DfE Key Stage 3 Programmes of Study |
| `y8` | **Year 8** | Middle of KS3: DfE Key Stage 3 Programmes of Study |
| `y9` | **Year 9** | End of KS3, the top of the hub: DfE Key Stage 3 Programmes of Study |

*(Learners working below Pre-KS Standard 1 are recognised under the DfE **Engagement Model**: Exploration, Realisation, Anticipation, Persistence, Initiation.)*

### Layer 2 — Autism Education Trust (AET) 8 Progression Branches + PfA
Mapped alongside the 4 statutory **Preparing for Adulthood (PfA)** pillars (*Independent Living, Community Inclusion, Good Health, Employment & Study*):

| Branch ID | AET Branch | PfA Pillar | How the Hub Tracks & Builds It |
|---|---|---|---|
| `aet-comm` | **Social Communication** | Community Inclusion | *Sentence Studio*, *Describing Studio*, *Story Time* |
| `aet-social` | **Social Interaction & Perspective** | Community Inclusion | *Reading Detective* (feelings/motives), *Story Time*, *School Work* |
| `aet-flex` | **Flexibility & Information Processing** | Employment & Study | *Today's Plan* visual schedule, mixed-rule switching (*More or Less*, *Patterns*, *Time Studio* quarter-to/elapsed) |
| `aet-reg` | **Emotional Regulation & Pacing** | Good Health | Calm pacing metrics & non-punitive anti-rapid-tap pauses (`kit/guard.js`) across all games |
| `aet-sensory` | **Sensory Processing & Access** | Good Health | *Sensory Profile* adjustments (0.85× voice, extra-calm visuals, shorter sittings, spacious text, Reading Ruler) |
| `aet-indep` | **Independence & Community Life** | Independent Living | *UK Coins & Shopping*, *Time Studio* (analogue, digital, 24h), exact fetching/counting |
| `aet-pfa` | **Preparing for Adulthood (Functional)** | Employment & Study | Functional money, time duration, data reading, reading evidence & world knowledge |
| `aet-learn` | **Learning & Cognition (Access)** | Employment & Study | Multi-step visual models (*Place Value*, *Bar Models*), editing, spaced retention across days |

**Independence Scale (AET & EHCP Language):**
Instead of only reporting right/wrong percentages, the report classifies independence across 4 AET levels:
- **Not started** → **Emerging (with visual support)** → **Developing (light prompts)** → **Achieved (independent across days)**

---

## 2. Mandatory Workflow for Adding Any New Chapter

Whenever a new chapter (EYFS, KS1, KS2 or KS3 up to Year 9) is designed:

1. **Verify statutory objectives first (never guess from memory):**
   - Look up the exact DfE Programme of Study statement, **NCETM Ready-to-Progress** code (Maths), Pre-KS Standard 1–6, or Key Stage 3 Programme of Study statement.
   - Add any new official codes to `OBJECTIVES` in `kit/curriculum.js`.
2. **Design SEND Concrete → Pictorial → Abstract (CPA) steps:**
   - One calm visual model per stage, gradual prompt fading, zero timers or buzzers (`RULES.md`).
   - For **KS3 chapters (Y7–Y9)**, go beyond simple multiple choice where appropriate: include calm scaffolded **constructed responses** (number/expression keypad, plotting on axes, balance-scale steps, matching method steps).
3. **Wire the chapter into `kit/curriculum.js`:**
   - Add it to `PATHWAYS` (`live: true`) and `GAMES` with:
     - `kind`: `ladder`, `deck`, `comprehension`, `program` or `reading` (`RULES.md` §9)
     - `stageSource` (for ladder games) or `deckSource` + `deckTotal` (for knowledge decks)
     - `ukCode` and `aet` tags on every stage (or card for decks)
     - `prereqs` (it stays hidden from the child until these are met), `supersededBy` (the Parent Report suggests retiring it once a later game reaches this stage; only a grown-up retires it), and `feedsInto` (which next chapters it prepares for).
   - Claude adds the entry when registering a game (template below).
4. **Bump `?v=N` on `kit/curriculum.js`** (`node tools/bump-versions.mjs kit/curriculum.js`) and run `node tools/check-all.mjs`, which includes the curriculum check and the unit tests.

---

### Entry template (`GAMES` in `kit/curriculum.js`)

```js
'section/slug.html': {
  title: 'Name of the Game', emoji: '🧮', section: 'Maths',
  pathway: 'maths-number',   // maths-number, maths-measure-data, english-writing, english-reading, science, geography
  kind: 'ladder',            // ladder, deck, comprehension, program or reading (RULES.md §9)
  stageSource: 'section/slug.html',          // ladder: the file with STAGE_LIST
  range: ['eyfs', 'y2'],
  aet: ['aet-learn'],        // aet-comm, aet-social, aet-flex, aet-reg, aet-sensory, aet-indep, aet-pfa, aet-learn
  summary: 'One sentence for grown-ups.',
  stages: [                  // ladder only: the same ids, in the same order, as STAGE_LIST
    { id: 'small', name: 'Small numbers', skill: 'Adding up', band: 'eyfs', ukCode: 'EYFS-N1', aet: ['aet-learn'], branch: 'adding',
      homeTip: 'One off-screen thing a parent can do at home.',
      can: 'pay for one thing by giving the next pound' }   // optional: finishes “He can …” in the Parent Report once the stage is passed
  ]
}
```

`ukCode` must be in `OBJECTIVES`; add a new official code there first (never invent one).

---

## 3. Automated Sync Guarantee (`tools/check-curriculum.mjs`)

To prevent games and the curriculum map from ever drifting out of sync, `tools/check-curriculum.mjs` automatically verifies:
1. Every live game in `list.txt` is registered in `kit/curriculum.js`.
2. Every ladder game's `STAGE_LIST` / `STAGES` IDs match `kit/curriculum.js` **1-to-1 in exact order**.
3. Every Knowledge Deck's `deckTotal` matches the actual item count in its data file.
4. Every `band`, `ukCode`, `aet` branch, `pathway`, and cross-chapter `prereqs` / `supersededBy` / `feedsInto` link is valid and cycle-free.
5. Every HTML page loading `kit/curriculum.js` uses the current cache-busting `?v=N`.
