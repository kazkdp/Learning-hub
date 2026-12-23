# Living Earth handover for Claude

[`living-earth-final` · latest commit](https://github.com/kazkdp/Learning-hub/commits/living-earth-final/) · App `6ac1204` · Main `f0ea0c9` · Awaiting review

**Before publishing.** Refresh the versions in `science/living-earth.html` for `game.js`, `panel.js`, `questions.js` and `places-scenes.js`. This test pass was confined to the game folder. Shared ladder issue reproduced from stage 4 — reloading during the stage 5 challenge introduction skips straight to a scored question. The ladder saves the demo flag before completion. Shared code unchanged.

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

**Script notes.** Movement guidance takes priority for handle, peel and mud. Short swipes have no halfway pose. Fixed scenes constrain placement. Check the strip-based globe rotation and autumn feedback during spring petals.

**New hub keys for verified English curriculum statements**

- [KS1 geography](https://www.gov.uk/government/publications/national-curriculum-in-england-geography-programmes-of-study/national-curriculum-in-england-geography-programmes-of-study) — `DfE-KS1-G-Features` (13–17, 19), `DfE-KS1-G-Maps` (18, 20), `DfE-KS1-G-Weather` (21–24, including measuring weather).
- [Year 3 science](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study) — `DfE-Y3-S-Soil` (25–26), `DfE-Y3-S-Rocks` (27–28), `DfE-Y3-S-Fossils` (29–30), `DfE-Y3-S-Shadows` (31), `DfE-Y3-S-ShadowSize` (32).
