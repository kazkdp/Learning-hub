# Living Things · Stage 1

This is a private working build. Nothing has been registered or published. The [lesson plan](LESSON-PLAN.md) and [teaching script](SCRIPT.md) cover future work as well.

Open [Living Things](../living-things.html) through the Hub web server. The child selects **Carry on**, then **Start** in First look. Use the held **Grown-ups** button for the topic, current stage, difficulty, replay, sound, voice, journal and restart. Only Reception and its first lesson are available.

## Registration details for later

| Field | Value |
| --- | --- |
| Section and title | Science · 🌱 Living Things |
| Programme | `science/living-things.html` · `program` |
| First topic | First look · `first-look` · `science/living-things.html?ch=first-look` |
| Virtual activity for progress and reporting | `science/living-things/first-look.html` |
| Stage and band | `leaf-flower` · A leaf and a flower · Reception · `eyfs` |
| Skill | Recognising plant parts, with separate records for finding leaves, finding flowers and matching plant prints |
| Curriculum | EYFS Understanding the World · The Natural World. Observe plant parts and record a detail. Check the final Hub objective code on registration. |
| Access | `aet-learn` and `aet-comm` · pointing, keyboard, one-tap alternatives, still views, short spoken lines |
| Home activity | Find a leaf and flower through a window or in a book. Show one detail or make a mark for it. |

The new app has its own path. Keep the existing Habitats deck and its history intact. Only stage 1 is implemented. Confirm a second topic’s independent save and the full Parent Report and Now & Next integration after registration. Do not give a child credit for activities that are still in the plan.

## Dependencies

The branch incorporates the Hub team’s topic work at `91c4f08`. Its shared `kit/route.js`, `kit/feel.js` and `kit/feel.css` are required. This app uses them unchanged. For integration after those shared files land, take the Living Things files only. Avoid publishing unrelated branch work.

The Hub handles speech and sounds. New phrases use the Hub’s device voice fallback until a dedicated voice pack is available. The wording is in `ch-first-look.js` and `game.js`. Check the new lines on a device with UK English speech before release.

## What to check when trying it

- First let Ollie show the magnifier. Copy him, make a print, then find the flower on a still plant. The model and copies are unscored.
- Return midway through the print pair. Confirm the first print remains. Turn the loose oak leaf over and advance the tulip a day at a time. They are illustrative paper models.
- Try a same-colour pair by tapping and by dragging. Release over empty space. Look for the exact specimen in the press. Listen to the hint after a miss and check a different plant later.
- Disable the journal halfway through. The two impressions and every investigation still work. The book stores only a completed observation flag. Its separate script and its script tag can be removed together. No progress migration is needed.
- Compare a short and a longer sitting. Try touch, keyboard and extra calm. The normal end card offers Home and Next. Confirm the child can stop without finishing a page.
- Before going live, check the on-device voice, sensory preferences, real-world transfer and what the child can do independently. Get Kas’s explicit instruction before publication.
