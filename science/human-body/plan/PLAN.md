# My Body: the plan, Reception to Year 9

**This is the one place that says what is done and what comes next.** For Kas to read, with every lesson: the document "My Body: the whole plan" (https://claude.ai/artifact/Qn83VGGg1L81wNym8PtgFA).

| Years | Lessons | State |
|---|---|---|
| Reception and Year 1 | 1 to 15 (`LESSONS-RECEPTION-YEAR-1.md`) | **Live** since 26 Dec 2026 |
| Years 2 and 3 | 16 to 42 (`LESSONS-YEAR-2-3.md`) | **Live** since 26 Dec 2026 |
| Years 4, 5 and 6 | 43 to 74 (`LESSONS-YEAR-4-6.md`) | **Live** since 26 Dec 2026 |
| Year 7 | 75 to 91 (`LESSONS-YEAR-7.md`) | Planned. Not built |
| Year 8 | 92 to 110 (`LESSONS-YEAR-8.md`) | Planned. Not built |
| Year 9 | 111 to 122 (`LESSONS-YEAR-9.md`) | Planned. Not built |

**Now (26 Dec 2026, evening): paused.** Kas is playing Reception to Year 6. **Build nothing new until he says so.** The better movement is live in those lessons: movement that taught nothing is gone, and the people seen from the front bend softly (`MOVE-THE-LESSONS.md`; `../CLAUDE.md`, "Only movement that teaches" and "The person who bends").

## When work starts again, in this order

1. **What Kas found while playing.** Put it in one list, and fix it first.
2. **The people who still move stiffly:** seen from the side (kicking, walking, sitting, stairs, squats), the child in the wheelchair, and the close-ups. Start with the side view, as one sample of one move, such as kicking the ball. Kas says yes to the sample before anything else is changed. It needs a new painting of the person from the side, with the arm and leg clear of the body, and a net of its own (`art-brief/soft-net.py` only knows the front).
3. **Years 7 to 9.** First go through `LESSONS-YEAR-7.md`, `-8.md` and `-9.md` with the six rules in `MOVE-THE-LESSONS.md`: they were written before those rules, so some pulls, taps and tags to turn over may have to go. Then a fresh Claude checks the plans, Kas agrees them, and the pictures are asked for (`art-brief/year-7/`).
4. **Ollie's voice** for the lines that aren't recorded (`VOICE-TO-RECORD.md`), once the words have settled.

**Who does what (Kas, 26 Dec 2026):** Claude plans, makes the one example and writes the prompt. ChatGPT paints, moves the lessons over, and tests only the lessons it changed (`reception.cjs <ids>`, `ONLY=<ids> scenes.cjs`). Claude looks once at the end and runs the checks that must pass. Nobody runs the whole app's tests for a change to a few lessons.

`HOW-LESSONS-RUN.md` is how every lesson works, and the ready-made pieces. `../CLAUDE.md` is how the app works.

## How a section is built

1. Start a new branch from `origin/main`. Later sections start from the branch of the last finished section until Kas publishes.
2. Read this file, `HOW-LESSONS-RUN.md`, `../CLAUDE.md` and only your lessons in the lesson plans.
3. Look for new pictures: `git fetch origin chatgpt-art`, copy what is new from `science/human-body/art-brief/inbox/` to `art-brief/incoming/`, run `prepare.py <name>`, and look once at each review sheet. Don't merge that branch: the big files stay out of the repo.
4. Build the lessons one at a time. Commit and push after each one, so that nothing is lost if usage runs out in the middle.
5. Check each new lesson once in a real browser at 1366 x 650: play the scene and the "He does" part with a real mouse, answer each question once right and once wrong, look at a few stills, and see no errors. At the end of the section run the tests for its own lessons, and `node tools/check-all.mjs`.
6. Update this file: what is done, stand-in pictures, faults you know about. Push.
7. Say in the thread, in a few lines, what is new and what to look at. **Never publish.** `main` changes only when Kas says publish.

One session does one section, then stops. Never two at the same time. After every three sections or so, a fresh Claude plays them against the plan. If usage runs out in the middle, the next session starts at the first line that isn't done.

## Known faults

- The new people have not been tried on a real Chromebook or tablet yet. If they are jerky there, look at how often `soft.js` draws (`frame`).
- In Safari, people with other things round them (three people together, the baby on the mat) stay in stiff pieces.
- On a tablet held upright, the wide rooms (`nights`, `medRoom`, `glassRoom`) fill the width but leave space above and below.
- `scenes.cjs` doesn't play the short scenes before a later step (`before`). Section 7's were played by hand.
- On a tablet held upright the family (`order`) is small, because four people stand side by side.
- While the person grows, one painting fades into the next, so a face looks a little soft half way between two ages. It never rests there by itself.
- All the sounds were made louder on 26 Dec, above all the heartbeat, after Kas found them faint. Kas has not said yet whether they are right: https://claude.ai/artifact/QLjFKChjGVxPSLc8MGpQFG
- In "Is the crisp salty?" the ring for the hand is on the hand that holds the crisp, so it sits away from the face.
- Running all the tests side by side can make one time out while a page loads (`reception.cjs` did once). Run that one again by itself.
- In step 2 of `mouth` the rings for lips, gums and teeth sit close together. The taps are told apart, but it looks busy.
- On a tablet held sideways the foot to label (`feet`, step 3) is small.
- With both arms high, the round end of the upper arm shows a little below the shoulder.
- `tests/scenes.cjs` plays every scene, so it takes several minutes. Run it in parts side by side: `PART=1/4 node scenes.cjs` to `PART=4/4`.
- On the baby's face the nose and mouth are close: a tap between them says "Tap again, in the middle of the part." It is not a miss.
- "He showed me" is only in My Body's Grown-ups corner. The Parent Report doesn't show it: that needs `kit/curriculum.js` and `parent-report.html`, so ask Kas first.

## Years 7 to 9

It carries on from lesson 74 with 48 lessons (75 to 122): 43 that teach or gather up, and 5 games. Every lesson is written out the same way as Reception to Year 6: `LESSONS-YEAR-7.md`, `LESSONS-YEAR-8.md`, `LESSONS-YEAR-9.md`.

### What he will know at the end

- **Year 7, what I am made of and how I move:** cells and their parts, diffusion, special cells, organ systems, bones, joints and muscle pairs, levers and force.
- **Year 8, what gets into my blood and how I stay well:** breathing and why air moves, air sacs, asthma and smoke, blood, fighting germs, what food is made of, enzymes, villi and helpful bacteria.
- **Year 9, how it all works together:** the four chambers and two loops, respiration, the inside of the eye and the ear, pitch, drugs, and one whole body.

### The route

| Year | Lessons, in this order |
|---|---|
| 7 (17) | Cells 75 to 80, game 81 · Systems 82 · Bones 83 to 86 · Muscles 87 to 90, game 91 |
| 8 (19) | Breathing 92 to 99, game 100 · Blood and staying well 101, 102 · Food 103 to 109, game 110 |
| 9 (12) | Heart 111 to 113 · Energy 114, 115 · Eye and ear 116 to 118, game 119 · Drugs 120 · Whole body 121, 122 |

Five lessons are side skills, so he can never be held up there: 83, 84, 89, 96, 113.

### How a lesson for this age is different

Everything in `HOW-LESSONS-RUN.md` still holds. Added for Years 7 to 9:

- **An older voice, the same short lines.** No "Well done, superstar". The person speaks to a teenager as an equal.
- **Up to four new science words in a lesson, two at a time.** A tag has the plain word on one side and the science word on the other. He turns it over himself, and can turn it back at any time.
- **Every close-up starts on the body,** and a small map stays in the corner to show where we are.
- **Start from words he already has:** "the goodness" becomes small molecules; "energy, grow, keep well" becomes the names of nutrients.
- **Say it so it never has to be unlearned:** energy is released, not made. Dots move both ways, and most go one way. Blood is always red.
- **No calories, no weight, no looks, no good or bad foods.** 🔒
- **A grown-up can leave out** lessons 74, 99, 104 and 120, one by one, in the Grown-ups corner.

### What the curriculum asks, and where it is

Today's Key Stage 3 lists topics for Years 7 to 9 together. Which year each goes in is our choice.

| Today's curriculum | Lessons |
|---|---|
| Cells, the light microscope, the parts and their jobs | 75, 76, 77 |
| Diffusion | 78, 97 |
| Cells, tissues, organs, systems, organism | 79, 80, 82 |
| Skeleton: support, protection, movement, making blood cells | 85 |
| Skeleton and muscles working together, and measuring force | 86, 89, 90 |
| Pairs of muscles | 87, 88 |
| What a healthy diet contains, and why | 103 |
| When the diet is out of balance | 104, in part |
| Digestion, how its parts are suited to their jobs, enzymes | 105, 106, 107, 109 |
| Helpful bacteria | 108 |
| The breathing system, and a pressure model | 92 to 95, 97 |
| Measuring lung volume | 96 |
| Exercise, asthma and smoking | 98, 99 |
| Recreational drugs | 120 |
| Aerobic and anaerobic respiration | 114, 115 |
| Hearing: the range for people and animals | 117, 118 |
| The eye, and light on the retina | 116 |

**Left out on purpose**

| Topic | Where it goes |
|---|---|
| Reproduction, puberty and periods | The Self-care app, as Kas decided |
| Working out energy for a day, obesity and starvation | The food app, handled with care. Counting food can do harm |
| Plant cells, leaves, photosynthesis, single-celled life, yeast | Living Things |

**Not asked for, and kept:** blood (101) and the inside of the heart (111 to 113). The hub stops at Year 9, so this is his only chance to see them. Kas agreed this on 22 December.

**The new curriculum** is a draft. Comments close on 7 February 2027, the final version is due in summer 2027, and schools start it in September 2028. In the draft for Key Stage 3, cells, breathing, digestion, skeleton, muscles, food and drugs are all there. It adds vaping, how germs spread, and vaccines, so 99 and 102 are ready for it. It doesn't list respiration, and circulation is under Key Stage 4. Nothing here needs to change for it now. Compare again when the final version comes out.

### Pictures

ChatGPT paints one year at a time, only when that year is about to be built.

| Year | New pictures |
|---|---|
| 7 | The seven in `../art-brief/year-7/REQUEST.md` (written, not asked for yet): `cell`, `leg`, `leg-bent`, `joint-kinds`, `bone-open`, `sheet-cells`, `sheet-lab`. Check what each sheet holds first, then add what is missing: rows of skin, muscle and bone cells, a cheek cell, heart and stomach tissue, glucose, a tank, a jar of orange peel, a hair, a seesaw and box, a wheelbarrow, a joystick, dust |
| 8 | A bunch of air sacs and one air sac, wide, narrow, hairy and smoky tubes, an inhaler, the bell jar and bottle model, a syringe and gauge, a litre bottle, a tub and tube, carbon dioxide, a white cell, platelets, plasma, a germ and its key, mucus, jar labels, iron tablets, starch and protein chains, an enzyme in three shapes, the gut wall, villi, gut bacteria, fibre, the rectum |
| 9 | The eye from the side, in pieces, a valve open and shut, ear defenders, an energy drink, a party cup |

### Building it, when Kas says so

One year at a time, one section for each session, in the way described in "How a section is built" above.

| Section | Lessons |
|---|---|
| 11 | Cells: 75 to 81 |
| 12 | Systems, bones: 82 to 86 |
| 13 | Muscles: 87 to 91, then a fresh check of Year 7 |
| 14 | Breathing: 92 to 96 |
| 15 | Air sacs to the game: 97 to 100 |
| 16 | Blood, germs, food basics: 101 to 104 |
| 17 | Digestion: 105 to 110, then a fresh check of Year 8 |
| 18 | Heart and energy: 111 to 115 |
| 19 | Eye and ear: 116 to 119 |
| 20 | Drugs, whole body: 120 to 122, then a fresh check of Year 9 and the whole route |

**Notes for the builder**

- The first Year 7 (branch `claude/project-thread-atgrio`, 22 Dec) was made before the rebuild. Don't merge it: its files are older than ours. Its picture request and guides are in `../art-brief/year-7/`. Look at its `y7-art.js` only if a drawing there helps.
- **Ids stay.** Rebuilt: `tiny`, `parts`, `jobs`, `spread`, `special`, `levels`, `check` (cells) · `systems`, `together`, `check` (body) · `science`, `scienceLeg`, `blood`, `jointKinds` (bones) · `pairs`, `thigh`, `levers`, `force`, `gamePull` (muscles) · `label`, `how`, `model`, `gas`, `exercise`, `check` (breathing) · `blood`, `inside`, `loops`, `tubes` (heart) · `broken`, `enzymes`, `blood`, `bacteria`, `explain` (food) · `respire` (cells) · `eyeInside`, `earInside`, `range`, `check` (senses).
- **New ids:** `pressure`, `volume`, `smoke` (breathing) · `defend`, `drugs` (care) · `nutrients`, `short`, `gameFeed2` (food) · `sprint` (cells).
- The hidden stages have old school years: `respire` moves to Year 9, `broken`, `enzymes` and `blood` (heart) to Year 8, and `inside`, `tubes`, `loops`, `eyeInside`, `earInside`, `range` and `check` (senses) to Year 9.
- The order of chapters is different in these years (cells come first in Year 7, breathing in Year 8). `route.js` has one order for every year, so it needs an order for each year, or `after` lists that give the same result.
- Reuse what moves already: `breath.js` for 92 to 98, `blood.js` for 101 and 112, `eat.js` for 105 to 110, `moving.js` for new drawings, `well.js` for running and germs, `plate.js` for the jars.

### Facts and sources

- [Today's science curriculum](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study) · [the draft for Key Stage 3 biology](https://nationalcurriculum.uk/subjects/biology/by-keystage/ks3) and [Key Stage 4](https://nationalcurriculum.uk/subjects/biology/by-keystage/ks4) · [the consultation dates](https://www.gov.uk/government/consultations/education-for-all-a-national-curriculum-with-ambition-for-every-child).
- Hearing: people about 20 to 20,000 Hz, dogs up to 45,000, cats up to 64,000 ([Seneca](https://senecalearning.com/en-GB/revision-notes/ks3/science/national-curriculum/3-3-14-the-hearing-range-of-humans)).
- Vapes: children and young people should not vape, and most vapes contain nicotine, which is addictive ([NHS](https://www.nhs.uk/better-health/quit-smoking/vaping-to-quit-smoking/young-people-and-vaping/)).
- Smoke damages the tiny hairs, and they become active again after stopping ([Mayo Clinic](https://www.mayoclinic.org/health/quit-smoking/AN01787/)).
- School vaccines: flu every year to Year 11, HPV at 12 to 13, the teenage booster and MenACWY at 14 ([NHS](https://www.nhs.uk/nhs-vaccinations)).
- Alcohol: the advice is none before 18 ([NHS](https://www.nhs.uk/CHQ/Pages/2595.aspx)).
- **Common textbook facts, to check once more before building:** litres in a breath (96), six metres of small intestine (109), what low iron and low vitamin D do (104), a sore arm after a vaccine (102). The newtons in 90 are made-up examples and say so.
