# Living Earth handover for Claude

[`living-earth-final` · latest commit](https://github.com/kazkdp/Learning-hub/commits/living-earth-final/) · Last app commit `28f7e52` · Includes `main` at `f0ea0c9`. Awaiting review and publication.

One integrated pass before the shared voice update, then focused retests. Local headless Chromium, seeded saves, visible controls, state and Stars observers. Accelerated waits except for speed.

- **1 · Passed** check-game and check-all. All 32 IDs match in order, EYFS–Y3.
- **2 · Passed** 198/198 practice IDs with wrong answers, 32 demos and first goes. **Fixed** stage 16 showing nine names instead of four. Four misses reached in 1, 2, 5, 7, 20, 21 and across parts in 12, 19, 30. **Not tested** elsewhere because choices ran out and triggered the scripted reveal.
- **3 · Fixed** early completion for cloud drops, short wind swipes and the evening Sun. Cloud waits for camera arrival. Checked every movement by drag, tap, halfway release and idle.
- **4 · Passed** 60 consecutive questions, 38 right and 22 wrong. No blank sky, edge, stale answers or unsettled zoom detected in 3,275 samples. Heap settled near 4 MB after collection.
- **5–6 · Passed** rapid, two-finger and mid-camera taps, rotation, resize, tab return, panel mid-pull, stage 26 reopen and locally generated live-version saves for stages 1–3.
- **7 · Fixed** stage 2 finding skill. One Stars result per scored question. None extra for hands, first goes or completing all four games.
- **8–9 · Fixed** stage 20 tray overflow. Checked targets at 1366×650, 820×1180, 1180×820 and 390×844. Calm taps, muted play and absent speech API worked.
- **10 · Below target** at 4× CPU despite reducing repainting and fold movement. Rain at sea to hill averaged 51.5 fps, lowest second 28, longest frame 250 ms. **Fixed** eager seasonal loads. Only starter world and weather art fetched at opening.
- **11 · Passed** with no app console errors observed.

**Not tested** on physical devices, with real speech or remote fonts, every settings combination, every transition, pixel alignment, longer leaks or uninterrupted progression from a new save.

**Script differences and review.** Movement guidance takes priority for handle, peel and mud gestures. Taps work. Short swipes lack a halfway pose. Fixed scenes and ordered cards limit randomisation. Check the globe illusion (sliding picture strips keep poles fixed) and the autumn feedback during spring petals. I did not audit every spoken line.

**New hub keys for verified English curriculum statements**

- [KS1 geography](https://www.gov.uk/government/publications/national-curriculum-in-england-geography-programmes-of-study/national-curriculum-in-england-geography-programmes-of-study) — `DfE-KS1-G-Features` (13–17, 19), `DfE-KS1-G-Maps` (18, 20), `DfE-KS1-G-Weather` (21–24, including measuring weather).
- [Year 3 science](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study) — `DfE-Y3-S-Soil` (25–26), `DfE-Y3-S-Rocks` (27–28), `DfE-Y3-S-Fossils` (29–30), `DfE-Y3-S-Shadows` (31), `DfE-Y3-S-ShadowSize` (32).
