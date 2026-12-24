# Living Things · Handover to Claude

**Kas has transferred the project to Claude.** This supersedes the line assigning Codex the lead in the programme plan. Kas stopped the Stage 7 redesign and said “this isn’t working”. He did not specify a failing screen or say whether the issue was the lesson, the implementation, or the way the project was being run. Listen to his latest feedback before committing to a design.

## What is live

Repository [kazkdp/Learning-hub](https://github.com/kazkdp/Learning-hub). The production branch is `main`. [Release e1c63c0](https://github.com/kazkdp/Learning-hub/commit/e1c63c0b44b697ee66d66dc76bfe04a39e6f573c) was the live baseline at handover. Fetch again before starting. The last go-live instruction covered the Reception fixes only. It has been carried out. Kas is playing that version.

| Area | Current state |
|---|---|
| [First look](https://kazkdp.github.io/Learning-hub/science/living-things.html?ch=first-look) | Reception 1–6, live in the paper garden with the latest fixes |
| [Plants](https://kazkdp.github.io/Learning-hub/science/living-things.html?ch=plants) | Existing Year 1 lessons 7–12 including 11b, live. Stage 7 is the first lesson here |
| [Animals](https://kazkdp.github.io/Learning-hub/science/living-things.html?ch=animals) | Existing Year 1 lessons 13–18 including 15b, live |
| Garden redesign for Year 1 | All 14 revised scripts are on a planning branch. No redesigned Year 1 lesson has shipped |

**Stage 7 is playable in its older form.** The replacement stopped during drafting. Two untracked files, `wild-paper.js` and `wild-flowers.js`, remain in the previous local worktree `/workspace/Living-Things-Stage-7/science/living-things/`. The second ends inside the module. Neither is loaded, browser-tested, committed or on GitHub. There is no usable Stage 7 replacement branch to merge. Start from current `main`. The drawings and question ideas in the drafts carry no design approval.

## Read these sources

1. Read the latest `AGENTS.md`, `RULES.md`, `PAPER-LOOK.md`, `AI-INSTRUCTIONS.md`, `science/living-things/AGENTS.md` and `science/living-earth/LEARNED.md` on main. See how `science/human-body/scenes.js` teaches before asking.
2. For the revised teaching plans, use **`living-things-lesson-plan`**, commit `5a5ad9b` at handover. The copies of `RECEPTION.md` and `YEAR-1.md` on main are older. The original three-stage script and early review are historical.
3. Start with the [Year 1 guide and worked Stage 7 returns](https://github.com/kazkdp/Learning-hub/blob/living-things-lesson-plan/science/living-things/YEAR-1.md), the [Stage 7 script](https://github.com/kazkdp/Learning-hub/blob/living-things-lesson-plan/science/living-things/year-1/07.md), and [Reception continuity](https://github.com/kazkdp/Learning-hub/blob/living-things-lesson-plan/science/living-things/RECEPTION.md). Use the [script index](https://github.com/kazkdp/Learning-hub/blob/living-things-lesson-plan/science/living-things/SCRIPT.md) for the other lessons and the [programme plan](https://github.com/kazkdp/Learning-hub/blob/living-things-lesson-plan/science/living-things/LESSON-PLAN.md) for the England curriculum and chapter map. Planning extends to Year 9. The eventual build limit is Year 6.

Read the documents without switching the production checkout to the planning branch.

```sh
git fetch origin main living-things-lesson-plan
git show 5a5ad9b:science/living-things/YEAR-1.md
git show 5a5ad9b:science/living-things/year-1/07.md
```

## What matters to Kas and his son

- “A world and a journey.” Return to the runner bean and travel into a real part of this garden. Keep its geography familiar. Introduce a different setting when it adds evidence. Avoid isolated cards, an obligatory map, the journal and print steps.
- Teach through a quiet 20–45 second scene, then an unscored action with a visible consequence, then questions. Move one thing at a time. Keep the world large and steady across the handover. Follow the voice to the end of each line.
- Design for an autistic child. One short thought at a time. No required reading or speech. Show a new gesture with the paper hand. Offer a press and keyboard equivalent for every drag. Reduced motion must reveal the same evidence.
- “Look” means observing is enough. Make an expected action explicit. Use natural questions once the action is familiar. Avoid repeated “tap”. Keep the narration, highlighted object and feedback on the same subject. Replay the actual arrangement.
- Vary the reasoning as well as the wording. Each rolling ten needs at least four kinds of task, no picture set twice, no line more than twice, changing alternatives and varied answer positions. Avoid questions used in the previous sitting whenever alternatives exist. Save the exact unfinished turn. Check the same step repeatedly, including across reloads.
- Preserve one Carry on and separate progress for First look, Plants and Animals. A parent can choose, skip, revisit, finish or restart topics independently. Keep saved IDs, the shared ladder, help, stars, comfort settings and existing route. No calendar or directional clues in Reception.

## Suggested first job

Play the live garden and the current Stage 7 side by side using a fresh test profile. Give Kas a short independent assessment. If he describes a problem with Reception, investigate that specific screen first. He has not approved another release.

**Stage 7 · Wild flowers nearby** has saved ID `wild-flowers`, reference `7`, and local ladder stage `1` in Plants. The scripted opening follows the bee from the bean to the lawn, with an insect-free alternative. Teach the daisy’s ring and disc and the dandelion’s crowded head and toothed leaves. Let him part hinged grass to expose the same rooted plant. Keep both plants in the first question. On the next step, follow the stalk to its own leaves. Later compare five broad buttercup petals with the many narrow dandelion strips. Both are yellow. Treat the complete plant as evidence, including common daisy leaves in a basal rosette. Check the existing art against that requirement.

An effective first test would be one continuous scene through the first independent question. Check whether he can tell what to do and see why it worked. The later scripts include matching an enlarged detail, rejoining a piece, comparing two clumps and transferring the idea to other specimens.

## Code and checks

Work inside `science/living-things.html` and `science/living-things/` on a new branch from current main. Leave the shared kit, tools, registration and other lessons alone unless Kas expands the scope.

- `game.js` holds chapter selection, save/load, narration, lesson playback, questions, help and adult controls. Reception uses `gardenStory` and `gardenLesson`. Plants currently uses `fieldDemo` and `teachField`. Route by chapter and stable stage ID. Both chapters have a local stage 1.
- `garden-world.js` and its CSS handle the camera, artwork and interaction. `garden-journeys.js` and `garden-practice.js` contain Reception scenes and practice. The existing Year 1 path uses `ch-plants.js`, `year-one.js`, `workshop.js`, `field-art.js` and `year-one.css`. Ensure a replacement reaches Start, Carry on, adult jumps, harder/easier, review and replay.
- Reception retained `leaf-flower`, `garden-animals`, `bird-close`, `new-leaf`, `apple-branch` and `pond-shore`. Stage 5 is called “From flower to seed”. Preserve its old ID.

Run from the repository root.

```sh
node science/living-things/check-reception.mjs
node science/living-things/check-year-one.mjs
node tools/check-game.mjs science/living-things.html
node tools/check-all.mjs
```

All four passed on the released code. The Year 1 checks cover its existing implementation. Extend them to exercise any replacement. Inspect actual questions at 1366×650 and 390×844, with sound, silent and reduced-motion runs. Test wrong choices, replay, cancelled gestures, deliberate pacing, a partial save, two consecutive sittings and direct parent entry. Earlier green tests missed two robin poses on top of each other.

The release was checked against the deployed files and the live first scene started and advanced. The earlier full visual review used screenshot sheets and selected enlarged views. Speech timing included simulated callbacks. Real-device pacing and Kas’s play feedback remain open. Never change a child's saved place for a test. Keep new work off main until Kas explicitly says publish or go live again.
