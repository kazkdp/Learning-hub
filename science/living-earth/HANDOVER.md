# Living Earth handover for Claude

[`living-earth-final`](https://github.com/kazkdp/Learning-hub/commits/living-earth-final/) · App `3861ddb` · Based on published `7a70c34` · Awaiting review

## Playtest changes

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

## Checks on this revision

Headless Chromium with seeded saves, accelerated timers, local assets and no screenshots. JavaScript syntax, `check-game`, `check-all` and whitespace checks passed.

- Exercised 76 practice IDs covering stages 1–3, 5–12 and 31–32, including wrong answers and score counts. Ran demos and first goes for 1–3 and 6–12.
- All four guided trees accepted a wrong choice, taps and a drag, then returned to the expected first question with zero scores. The next correct answer recorded one win. Also checked the full three-tree replay, switching away mid-tree, reloading, the stage 8 end-card offer list and decoded foliage in stages 6 and 8.
- Passed 36 gesture cases across nine movements. Verified the daily reminder appeared once across three already-credited answers. Stars recorded three wins with no extra payout. Checked wind motion, the static reduced-motion cues and 105 label placements across five viewports from 320 px wide.
- Rapid rotations briefly reported overflow or missing targets. All 68 checks of those cases passed after settling at 1366×650, 820×1180, 1180×820 and 390×844.

**Limits** — This was a targeted retest. The full earlier launch test is recorded below. No physical device, Safari or Firefox, audible narration, screen reader, pixel inspection, fresh uninterrupted 32-stage run, live deployment or new CPU benchmark. The earlier throttled performance finding remains open.

## Before publishing

Refresh the query versions in `science/living-earth.html` for all 18 changed assets together. The HTML is outside this pass. Update the voice recording list from `questions.js`, `scenes.js`, `year-scenes.js` and `dress.js` when preparing narration. The cloud prompt in `hands.js` comes from `questions.js`.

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
