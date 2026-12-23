# Living Earth handover for Claude

## Year 6

**Claude's final check (23 Dec 2026):** registered 53 to 63 in `kit/curriculum.js`. Rock now fills the space under the folds, and the folded cards are centred. The year strip on the climate tiles is in two rows and about twice as big. Antarctica and Greenland are white on the maps (`art-brief/ice.py`, run after `atlas.py`). Looked at questions in all 11 stages, 10 of the 11 opening scenes (not 54), both games and the ending.

Branch `living-earth-year-6` starts at `6c4c31e` on `claude/project-thread-8fns2v`. Phase 11 (`0525c33`) adds 53–60 and Earth explorer. Phase 12 adds 61–63, What is it? The whole world and the ending. Claude still needs to register 53–63 in `kit/curriculum.js`. Neither phase is live.

### What passed

- Read LEARNED before SCRIPT-6. Checked the running app against sections 1–21. Compared the stage definitions, steps, all 57 question IDs and all 88 scene lines with the tables. Opened 53–63 through Grown-ups with sound and reading off and an empty voice list. Watched the scene pictures, accepted the handover and checked the example and the first scored question for each stage.
- Checked all 57 questions at 1366×650 and 390×844 in Chromium. Inspected the pictures on their backgrounds, labels, answers and misses. Tried a wrong choice for each kind and exhausted the wrong choices in each stage. The page stayed within the viewport. Checked all four labels in 53, 57 and 62 on the phone layout and clicked the crust, vent and crater. All nine practice actions finished. Tried both push handles, a halfway release and pulling apart.
- Checked the five LEARNED prompts and went through the wrong choices individually. Rendered the wrong statements with local speech synthesis. A separate 7,590 selections across the three steps checked choice sets, tips, map positions, make limits and the restricted climate tile pair.
- Inspected twelve consecutive joins apiece in 54, 58 and 63. Frame sampling found no gap between sheets. Calm mode used dissolves for the folds and lava and rings for the slip. Under 4× CPU slowdown the last run averaged about 27 fps for the fold, 52 for the lava and 49 for the earthquake map.
- Both games finished once by tap and once by drag. Earth explorer asked on the return trip in the second game. The ending ran about 30 seconds, with one award after it and no additional award on replay or skip. A simulated saved game at 52 advanced to 53. Checked one question each in 23, 24, 42 and 52 and one round of the original What is it?
- Both phases passed `node tools/check-game.mjs science/living-earth.html`. Ran `node tools/check-all.mjs` in a disposable copy to keep generated reports out of the repo. Only the expected curriculum ID mismatch was reported.

### Changes and fixes

- The atlas generator and sources are in `art-brief/atlas.py` and `art-brief/CREDITS.md`. The flat and globe maps use the same projection functions for the ink and the targets. Checked the UK pin, near and far rings and the four zone samples in the Amazon, Sahara, UK and Antarctica. Moved two far targets, separated the visible rings from the larger tap areas and gave the painted zone priority on a boundary. Used visible, separated locations from the supplied lists on each view. The continents now touch at the start of the drift.
- Fixed the plate seam, grip travel, the pause before lava continues down the slope and an extra calm-mode frame. Corrected a hidden UK pin and lifted plate. Kept Year 6 word answers in their tray so they cannot cover a map, arrow or year strip. Cleared the old layer rings when the material window opens.
- Fixed a plant answer that revealed the place but failed to advance, separated the grassland and rainforest tiles before step 3 and used the complete waterfall in the meander round. Reused the stage 41 game with its own deck for each version.

### Limits and points to review

- The section 4 summaries and the detailed scripts differ for Ollie's spoken actions, especially in 57–59 and 63. Used the eight verbatim scene rows for each stage, and section 4 for the practice instructions and responses.
- In 57, tapping the pipe counts for magma as well as for vent. In 58 a real volcano could go quiet after magma rises. The supplied question asks about the specific eruption shown. In 62 the mountain could be volcanic, but that does not explain the snow. In 63 the pictured thick-stemmed desert cactus matters, as some other cacti grow in wet places. Several first clues in the whole-world game fit more than one card. The later clues distinguish them. Kept the supplied wording.
- Browser tests used simulated input. Some used in-memory hooks to select questions, speed up waits, stub Ollie's hand or inspect scoring. I did not listen to voice recordings or verify audio quality, test physical phones or Chromebooks, other browsers, a child's play, every random combination, a continuous 52–63 promotion run or the live site.

## Year 5

`living-earth-year-5` starts at `8fead1f` on `claude/project-thread-8fns2v`. Phase 9 adds stages 42–46 and Space controller. Phase 10 adds 47–52 and Build a river. Claude's final check, 23 Dec 2026: stages 42–52 are registered in `kit/curriculum.js`. `s46-light` now asks "What makes the Moon's light?" and `s50-wear` asks which side of the bend wears away or gets the sand, so the limits below on moonlight and straight reaches no longer apply. The order cards in 48 and the prediction cards in 49 show the part that changes larger, and answer cards in 43 and 44 hang clear of the arrow.

### What passed

- I read LEARNED first and checked the running lessons against SCRIPT-5, including all 86 scene lines, the examples and the first scored questions. I inspected every stage at 1366×650 and 390×844 and looked at the new pictures and cut edges on their actual backgrounds. I checked the five prompts from LEARNED, including whether a child could justify each wrong choice. See the qualifications below.
- Local Chromium with simulated input. Most runs used accelerated clocks and in-memory test hooks to select the item, stop after feedback and inspect the score. I also reopened the ordinary page at stage 43, muted, with zero speech voices. All 65 question IDs appeared on both sizes. Tested misses by kind and full sets of misses in every stage, including sequences. A separate 3,960 selections checked the question lists, make limits and excluded river pairs.
- Both games completed by tap and by drag. Tested other moves in Space controller and both sets of river pieces. The seven follow-up activities finished unscored. In 52 I filled the five gaps in different orders, checked the score changed once, and tried ambiguous pairs without a miss. Also dragged each single piece into its own gap.
- Tested the three Sun layouts, morning and evening, backwards pulls, a little past a stop, and the direction of the shadow around the orbit. Checked calm turns and the four stills for a year. Twelve consecutive questions each in 44, 48 and 52 kept the picture in place through the joins. Both viewport widths held on the final question runs.
- With Chromium CPU throttled 4× at ordinary speed, Earth averaged about 46 fps and the flood about 40 fps. Their 95th percentile frame times were 33 and 50 ms. A simulated stage 41 save reloaded and advanced to 42. Answered one older question each in 5, 11, 32 and 41.
- `node tools/check-game.mjs science/living-earth.html` passed in each phase. I ran `node tools/check-all.mjs` in a disposable copy to keep its generated report out of the repo. The only failure was the expected list of stages missing from the curriculum.

### Changes and fixes

- Kas approved “the other stars” for 45 and “Over many years” where a slow change lacked a duration. The time bar accompanies river and wave erosion in 48, the overhang in 49 and the outer bank in 50. The monthly line names January through December.
- `art-brief/polar.py` uses Natural Earth 1:50m public-domain land outlines. The UK sits about 60% of the way out from the pole. Used the permitted dissolve between globe views. Corrected the split view, tent cover, Moon lighting, turn stops, short pulls, and spacing between time tags and arrows.
- Fixed the hard-rock layer style, made low and full rivers easier to distinguish and combined foreground cut-outs per valley to keep the flood moving smoothly. Adjusted the river joins, traced the leaf route, moved a straight-reach target, and fixed a single-gap drop. Kept the Stars counter's bounce inside the page on phones.

### Limits and points to review

- I checked each wrong answer in words against the picture. I could not literally read them aloud or assess recorded speech in this environment. I did not test physical phones or Chromebooks, other browsers, a child's play, an uninterrupted 41–52 promotion run, every possible river design, or the live site.
- The script uses the Sun as the source of moonlight in `s46-light`. Earth can also reflect sunlight onto the Moon. In `s50-wear`, a straight reach can erode or collect sand too. The lesson models the fast outer edge and slow inner edge of this bend. I kept the supplied questions and answers. The long times in 47 and 49 describe the gradual processes shown. A rock already near failure can break much sooner.
- The space diagrams compress sizes, distances and the number of turns shown during a year. The two long rivers are examples. The waterfall and meander sequences model the particular rocks and currents pictured.

## Year 4

### Phase 7 · Water

Stages 33–39 and The drop's adventure are on `living-earth-seasons-year4`. Claude still needs to sync the curriculum before publishing. Only the game and its entry page changed. The previous fixes and Seasons are included.

- Local Chromium, simulated input, accelerated clocks. Exercised all 40 practice IDs at 1366×650 with misses for each kind and a full miss in each stage, all seven scenes and first goes, calm mode, muted with no speech API. Played two complete adventures, by drag and tap, covering every destination. No score calls in the games or first goes.
- I inspected all seven stages at 1366×650 and 390×844 in the app for clues, shortcuts, causality and prior teaching. Checked all phase 7 pieces, the three room states and both extra landscapes in the app. Corrected a window style collision, moved the Sun clear of an arrow, and fixed the outgoing sheet during the door transition. Twelve consecutive questions each in 35 and 38 then showed no blank or exposed background. No horizontal overflow observed.
- Saved stage 32 at four clean answers passed to 33 on the fifth. One further question each in 1, 11, 20 and 32 passed. check-game passed. check-all reported only the expected curriculum mismatch.
- Kas resolved both script conflicts. In the final branch, after two makes at step 1, s35-word shows just the familiar cup, randomly freezing in the freezer or melting on the sill. It counts at step 1. The other pictures unlock at step 2. The two-make cap holds in every step. The river gap in 38 uses “The river runs downhill.” and “It runs back to the sea.” No new questions. Time bars use only supplied narration. The adventure shows unused destinations first and keeps all three available.
- No live deployment, hardware, native narration, exhaustive image combinations, network failure simulation or wider replay of older stages. The drawings use the supplied visual convention for invisible vapour. “Freezes at 0” is the scripted simplification for water.

### Phase 8 · Rivers

The branch now contains all 41 stages. Claude should register the nine IDs from `stages.js` in order in `kit/curriculum.js` before publishing. The branch has not been merged into main. Older notes describe earlier snapshots.

- Checked the height of each source, the single tributary and absence of crossings in Waters and Forest River before tracing. Inspected stages 40 and 41 in Chromium at both requested sizes using the four LEARNED checks. Viewed the forest, lips and bank building in the app. Strengthened faint empty tag outlines on the phone and checked the filled tags after flipping.
- Exercised all nine new question IDs at 1366×650 including each kind of wrong answer and a complete set of misses per stage. Ran both scenes and examples. Tested the two-part drop movement and boat follow by tap. When the one-label question is on Home there is no small river, so the boat turn opens Waters. Verified the big and small rivers and both banks on both paintings in both orientations. Four tags take one score, with one miss recorded even after correction. Tested word-first, slot-first and drag.
- Played What is it? through six distinct rounds each by tap and by drag, including a wrong answer, next clue and glow. Replayed both routes through The drop's adventure. No scores in either game. Twelve-question runs for 35, 38 and 41 showed no blank or exposed background. No sideways overflow observed. Rechecked saved stage 32 advancing to 33 and one question each in 1, 11, 20 and 32. Calm and muted/no voice played. Same local test limits as phase 7, including no devices or native speech. Random clue draws did not cover every possible sequence.
- Rechecked Kas’s changes in the final code. Both cup directions recorded a step 1 result and a 15-question sequence respected the cap. The missing river gave the approved line. check-game passed. The only check-all problem was the pending curriculum sync. No additional questions, stages or science statements.

## Seasons

On `living-earth-seasons-year4`, after Worlds. Section 0 takes priority. The guided trees, snow and lengths of scenes 6 and 8 stay. Stage 11 now asks for a prediction, then shows the day passing. No tree makes the evening dark.

Kas clarified the old-save rule. Each garden and its main clue count as one introduction, answer first, two introductions at most. Save them in the game's own progress. Fall back to trees or limit garden-only choices to familiar gardens until all are known. Other clues are introduced when needed. The spring and autumn tree prompts in step 1 of stage 8 stay on trees. Their later repeats alternate too, to meet the half-garden rule.

- Ran both repository checks and exercised all 49 practice IDs in 6 and 8–12, including misses, and the demos in 10 and 11. I looked at all six stages in the running app at 1366×650 and 390×844 for visible clues, shortcuts, cause and prior teaching. I compared all three seasonal backgrounds against summer by overlay. Fixed an early tap window during opening, then retested all four garden repairs.
- Loaded old stage 11 progress, exercised the introduction planner, listened to all 12 lines with a test synthesiser and checked persistence across reload. Wind swipes on the hill, whole world and sea stayed exactly 2033 and 1366 pixels wide at the two requested heights. Played one question each in 1, 7, 13 and 25.
- Local Chromium, accelerated timers and simulated input. No physical device, deployed site, native speech or wider replay of old stages. The later notes below describe earlier builds.

## Worlds

[`living-earth-worlds`](https://github.com/kazkdp/Learning-hub/commits/living-earth-worlds/) · App `65b0d38` · Based on `living-earth-final` at `787f5e3` with `living-earth-worlds-art` at `f47e559` merged in. The earlier fixes, guided tree and snow are included. The garden and evening predictions arrived later. This branch has not been published to main.

Uplands, Waters and Shore open for stages 13, 14 and 15. The first visits have 8, 7 and 6 beads respectively, including “This is another place.” Replays after that visit have 7, 6 and 5. Stages 16 and 19 teach at home and use the new pictures in practice. Stages 17 and 18 and Mixed-up world stay at home. The stage and question IDs, facts, scoring and ladder are unchanged.

`worlds.js` holds the outlines traced on the approved pictures, pins, tag positions, movement paths and world choices. The app requests the pictures on demand. It saves visited worlds and the next mirror orientation under `worlds` in Living Earth's existing save. The coast close-up counts as home for the three-question rule. Tags clear on a change of view. A first visit starts at home. On later visits the old page remains while the next one loads and fades in.

### Kas's clarification and teaching notes

- The world rows constrain tappable places, tags and stage 16 name cards. Retain the original written choices, including both correction cards in stage 19. A wrong written choice can be absent. The answer and all places in a comparison must be visible.
- `s13-high` uses home and Uplands. `s14-salty`, `s14-downhill` and `s14-round` use home and Waters. `s15-water` uses the home coast close-up and Shore. `s15-coast` uses the whole home picture and Shore.
- Aim for three questions in a world. The follow-up test found that this could give the same puzzle three times, contrary to the hub rule on repeats. Leave early if staying would force a repeat or a third identical answer. This affects the hill on Shore in 13, the sea on Shore and the river in Uplands in 14, and the river tag in Uplands in 19. Forced examples and openings keep their existing IDs.
- Changed the three specified first-miss tips. The river trip and its line “A river runs into the sea.” need a visible mouth. Uplands shows a river but no mouth, so the optional trip runs only at home and in Waters. The two-part pull and height comparison need both a hill and a mountain, available together at home and in Uplands. The home coast gesture zooms in after the wide-view answer. I found no further home-only lines in these stages.
- In stage 19 the wrong word is kept off the other tags when there are enough alternatives. The four-tag home coast question uses all four places. One correctly placed tag can therefore repeat the misplaced word.

### Follow-up bug and logic checks

- In Uplands, stage 13 uses the full valley as a tap target including the river. Stage 14 uses the river separately. Stage 16 draws its name cards from the nine names in that lesson. River and valley no longer compete on one turn. Stage 19 retains both scripted correction cards.
- New world pictures, pop-up pieces and the boat retry a failed download once, then offer a retry button. A missing decorative cloud can be skipped. Simulated one failed picture request, two failures followed by a tap, and switching away while blocked. Recovery kept the same question with a single score. Switching stages removed the retry prompt.
- Generated 7,200 practice turns across 32 stages to check question construction. In a separate 9,000-turn simulation across the five Worlds stages, no consecutive duplicate IDs, third identical answers, missing targets or conflicting river and valley choices were detected.
- In local Chromium, all 31 Worlds practice IDs accepted correction after a miss with one score each. One stage 19 river-tag interaction timed out initially, passed six targeted repeats and passed the complete rerun. Rechecked 10 affected turns after refining Uplands choices. Twelve movement cases covered full and interrupted drags, taps and idle help. Fresh play and a seeded stage 21 review both retained progress after reload.
- Rechecked 12 turns each in stages 14 and 16. Across 297 and 383 monitored frames respectively, neither run showed a blank frame or an intermediate flash of home. Both repository checks passed. Testing used accelerated timing and simulated touch. The all-stage check exercised question generation only. This was not a full playthrough on physical devices or a test of audible narration.

### Original Section 7 checks

- `node tools/check-game.mjs science/living-earth.html` and `node tools/check-all.mjs` passed.
- I looked at stages 13, 14, 15, 16 and 19 in the running app at **1366×650 and 390×844**. I checked the picture without relying on the words, possible colour or shape shortcuts, what the hand actually moves and whether the scene teaches the answer. I also looked at the raised pieces, the boat and coast movement, the flipped views and every tag in each world. The pictures show the landforms and water boundaries. Saltiness still depends on the spoken lesson.
- All 88 centre and near-edge touch probes passed after fixing a phone tap on the home river that went to the forest. These checked the resolved tap target before scoring. They covered home and its coast close-up, both orientations of every new world, both Uplands hills and the small joining river in Waters. The Uplands river lies inside the valley target when the valley is asked for. Rechecked the adjusted phone tags. No page-width overflow appeared in the checked views.
- Watched the joins for 12 consecutive step 3 questions each in 14 and 16. The local harness held each stage for the run to get past the normal ten-question break. Frame checks in the final runs found no blank or home flash in 332 and 425 frames respectively.
- A seeded stage 21 save with no world record got the introduction before a stage 13 valley review in calm mode. The answer scored once and the visited world was saved. Played just one scored question each in 1, 12, 17, 18 and 25. All five opened and accepted the answer.

**Limits.** Local Chromium with accelerated timing, seeded saves, touch emulation and sound off. Visual inspection used in-memory screen-media renders of the live app. No physical device, other browser, audible voice, live deployment, full ladder run, exhaustive question combinations or other game retest. The earlier reports below describe separate passes.

---

[`living-earth-final`](https://github.com/kazkdp/Learning-hub/commits/living-earth-final/) · App `3861ddb` · Based on published `7a70c34` · Awaiting review

## Earlier playtest changes

This pass stays inside `science/living-earth/`. The 32 stage IDs and their order, practice IDs, scoring, ladder, saves, hub and wall are unchanged. These notes supersede the corresponding directions in the original scripts.

**Teaching order** — Watch me → existing unscored example → guided tree in the four lessons below → normal practice. Three taps or drags fill six branches. Wrong choices give help and another try. The lesson records the example as shown once the tree is finished. New lessons keep their original first scored question.

| Stage | What the child does | First practice ID |
|---|---|---|
| 6 · Summer and winter | Adds green leaves for summer | `s6-summer` |
| 8 · Spring and autumn | Adds blossom for spring | `s8-spring` |
| 9 · Round the year | Adds orange leaves for autumn | `s9-summer` |
| 10 · Weather in each season | Adds snow for a snowy winter | `s10-snow` |

The end card no longer offers Dress the tree. The three-tree version remains available through Grown-ups after stage 8. Existing players can replay a lesson there. There is no progress reset or new mid-tree save.

- Stage 1 keeps accessible tap-to-send and drag. The prompt names both. The rain question now asks the child to tap their answer in the picture.
- The windy scene uses stronger sway, repeated leaves and two curls matching the tray piece. Reduced motion keeps a static wind cue. Moving tags allow for the pin and larger phone text. Storm tags sit on the open side of the cloud.
- Stage 6 now has 11 demo beats. The bare hill appears with “Winter can be cold without snow.” Snow then falls with “Sometimes it snows in winter.” Stage 6 uses snow in the winter landscape question. Stage 8 revisits the bare hill aloud before asking children to recognise it.
- The foreground, close-ups, picture cards, season ring and trays use the dressing artwork. The distant forest, bare and snowy trees and projected shadow silhouettes keep their existing art.
- Living Earth shows the daily repeat explanation once per page load. Every scored first answer still reaches Stars. The local filter in `game.js` recognises the specific English notice in the Stars shadow root, including its live announcement. Recheck this if the shared wording or markup changes. A kit option for this message would remove that dependency.

## Checks on the playtest revision

Headless Chromium with seeded saves, accelerated timers, local assets and no screenshots. JavaScript syntax, `check-game`, `check-all` and whitespace checks passed.

- Exercised 76 practice IDs covering stages 1–3, 5–12 and 31–32, including wrong answers and score counts. Ran demos and first goes for 1–3 and 6–12.
- All four guided trees accepted a wrong choice, taps and a drag, then returned to the expected first question with zero scores. The next correct answer recorded one win. Also checked the full three-tree replay, switching away mid-tree, reloading, the stage 8 end-card offer list and decoded foliage in stages 6 and 8.
- Passed 36 gesture cases across nine movements. Verified the daily reminder appeared once across three already-credited answers. Stars recorded three wins with no extra payout. Checked wind motion, the static reduced-motion cues and 105 label placements across five viewports from 320 px wide.
- Rapid rotations briefly reported overflow or missing targets. All 68 checks of those cases passed after settling at 1366×650, 820×1180, 1180×820 and 390×844.

**Limits** — This was a targeted retest. The full earlier launch test is recorded below. No physical device, Safari or Firefox, audible narration, screen reader, pixel inspection, fresh uninterrupted 32-stage run, live deployment or new CPU benchmark. The earlier throttled performance finding remains open.

## Before publishing

The Worlds pass refreshed the query versions in `science/living-earth.html` for the 18 playtest assets below and the new land changes. Update the voice recording list from `questions.js`, `scenes.js`, `year-scenes.js`, `dress.js`, `land.js` and `worlds.js` when preparing narration. The cloud prompt in `hands.js` comes from `questions.js`.

- CSS — `weather`, `lessons`, `motion`
- JS — `boards`, `dress`, `field`, `game`, `hands`, `motion`, `questions`, `scenes`, `seasons`, `shadows`, `skies`, `stages`, `world`, `year-scenes`, `year`

## Earlier launch report for app `6ac1204`

The earlier pass found that reloading during a challenge introduction could skip its demo. Published commit `7a70c34` added a local safeguard for this. That exact challenge reload was outside the new retest.

Fresh Chromium launch via Home → Science, first answer, reload and return passed. Wider tests used seeded saves, visible controls, score observers and accelerated timers.

- **1 · Passed** check-game, check-all, JS syntax and decoding 105 WebP files.
- **2 · Passed** 198 practice IDs with wrong answers, all 32 demonstrations and unscored first goes. 108,600 generated questions checked. Four misses in 1, 2, 5, 7, 20, 21 and across parts in 12, 19, 30. **Not tested** elsewhere because the scripted reveal came first.
- **3 · Passed** 91 gesture cases covering drag, tap, partial release and idle completion across the movements.
- **4 · Passed** 60 questions, 33 wins and 27 misses. Heap settled near 4 MB. One sky warning matched a replay transition where the underlying painting covered the frame. No stale answers.
- **5–6 · Fixed** end-card replay freeze and incomplete weather saves blocking launch. Retested both, stage 1–3 legacy saves, stage 26 reopen, panel controls, rapid and two-finger taps, camera taps, tab return and rotation.
- **7–9 · Passed** one Stars result per scored question. No extra scores for gestures or games. All four games completed by taps and drags. **Fixed** Weather reporter precipitation lingering into wind. Calm, muted and voiceless play worked. Targets checked at 1366×650, 820×1180, 1180×820 and 390×844. Transient overflow cleared after resize.
- **10 · Below target** at 4× CPU. Rain at sea to hill averaged 42.3 fps, slowest second 19, longest frame 283 ms. Seasonal images deferred beyond opening.
- **11 · Passed** no remaining app errors observed. Google Fonts failed in the test network. Fallback text worked.

**Not tested** physical devices, other browsers, audible voice quality, exact visual alignment or uninterrupted browser progression from a new save.

**Earlier fixes** covered stage 2 skill reporting, stages 16 and 20 trays, and early completion on cloud drops, wind swipes and the evening Sun.

**Script notes.** Movement guidance takes priority for handle, peel and mud. Short swipes have no halfway pose. Fixed scenes constrain placement. The publishing pass on main subsequently changed the globe and spring feedback.

**New hub keys for verified English curriculum statements**

- [KS1 geography](https://www.gov.uk/government/publications/national-curriculum-in-england-geography-programmes-of-study/national-curriculum-in-england-geography-programmes-of-study) — `DfE-KS1-G-Features` (13–17, 19), `DfE-KS1-G-Maps` (18, 20), `DfE-KS1-G-Weather` (21–24, including measuring weather).
- [Year 3 science](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study) — `DfE-Y3-S-Soil` (25–26), `DfE-Y3-S-Rocks` (27–28), `DfE-Y3-S-Fossils` (29–30), `DfE-Y3-S-Shadows` (31), `DfE-Y3-S-ShadowSize` (32).
