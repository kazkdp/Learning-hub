# Living Things · Reception build plan

The [programme plan](https://github.com/kazkdp/Learning-hub/blob/living-things-lesson-plan/science/living-things/LESSON-PLAN.md) puts stages 01–06 in First look. Stage 07 starts KS1. Use the same adult stage selector, shared topic route and independent chapter record. No map or prerequisite journal.

| Stage | Ollie and the child's unscored turn | Practice and transfer | At home |
| --- | --- | --- | --- |
| 01 · A leaf and a flower | Magnify the flower, then stamp it on paper. Repeat with the leaf. | Choose a part on a plant, on matching-colour samples and on a new plant. | Point to a leaf and a flower in a book. |
| 02 · Animals in the garden | Preview the visitor, open a paper cover and collect its portrait. Keep the first three together. Offer a route with just robin, fish and rabbit before the first small creature. | Find an animal beside a leaf or stone, distinguish named animals, then recognise animals including ones without legs. | Find an animal in a picture and notice one feature. |
| 03 · Look closely at a bird | Watch the robin pick up a seed, open a wing and grip a twig. Fit each part to a drawing. | Name the part, use what it did, then complete an outline or locate it on another bird. | Draw or point to a bird detail. |
| 04 · A new leaf | Change the date on a courgette. Match the two seed leaves, then mark a new true leaf. | Compare two visits, match older leaves on a second plant, then decide if a new leaf appeared. | Observe the same plant twice. No change is a valid result. |
| 05 · One apple branch through the seasons | Turn dated pages from buds through spring blossom to a young apple and a larger apple. | Find blossom, compare earlier and later fruit, then use seasonal evidence on a different branch. | Compare pictures of a tree at two dates. |
| 06 · Our pond and the shore | Mark water at each site and attach the recorded samples. One site has a pond snail, the other a shore crab. | Identify water, match samples and compare two new views. Both have water. These samples differ in salt content. | Find one similarity and one difference in two outdoor pictures. Never taste samples. |

The date sequences are illustrated examples, not predictions or measurements of a real plant. Only some flowers set fruit. The water labels are supplied evidence. Water colour does not identify salt content.

## Acceptance checks

Use [the instruction rule](AGENTS.md) on every turn. Check a new start, an existing Stage 1 save, each adult jump, returns after partial work, reviews, a correction, supported replay and a full sitting. Play with and without the journal, both animal routes, reduced motion, speech off, keyboard and touch. Observation, matching practice and journalling are unscored. The Hub ladder controls mastery.

## Before release

Run `node science/living-things/check-reception.mjs` for the activity and question checks. Then run `node tools/check-game.mjs science/living-things.html` and `node tools/check-all.mjs` for Hub integration.

The shared register must list the same six stable IDs as `ch-first-look.js`, in order, under the existing First look chapter. All are in `eyfs` under `EYFS-S-Nature`. After the authorised registry update, run `node tools/bump-versions.mjs kit/curriculum.js` and rerun the Hub checks before publishing. No new chapter or Year 1 entry is needed.
