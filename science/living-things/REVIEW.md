> Historical review of an earlier design. Use the [garden plan](LESSON-PLAN.md) and [current scripts](SCRIPT.md) for new work.

# Living Things: Claude's review of the lesson plan

23 December 2026. A review of `LESSON-PLAN.md` (commit 70db408), read in full, before anything is built. The script for stages 1 to 3 is in `SCRIPT.md`.

`LEARNED.md` below is `science/living-earth/LEARNED.md`.

**The plan has not been changed.** Sections 3 to 5 are proposals. Kas decides.

## 1. The verdict

**The science is sound and the coverage is good. Build from it, but fix six things first.** It covers the plant and animal half of England's science curriculum from Reception to Year 9, keeps pictures varied, separates evidence from guessing, and treats sensitive topics gently. I checked its sums and tables (stages 39, 68, 83, 84, 105, 114, 119 and the scale bar in Year 7). They are right.

It is weaker as an app than as a lesson plan. It says what to show and what to ask. It hardly ever says what the child *does*, and that is what made Living Earth work.

**The six things**

1. **The route plays the stages in the wrong order.** Stage 1 is in Plants, 2 and 3 are in Animals, 4 is in Plants, and 5 and 6 are in Habitats. The hub stays in one chapter for up to three stages, so he would get 1, 4, 2, 3, 5, 6. The ladybird on the leaf would no longer follow the leaf. **Put all six Reception stages in one chapter, "First look".** The other chapters start in Year 1.
2. **Too much picking, too little finding out.** Of the 84 sample questions up to Year 6, 56 start with "Which" and one starts with "Why". There is no list of hand movements. Section 5 gives one.
3. **Some of the "games" have no aim.** "Neither activity has a right order." My Body's free explorer was dropped because it had no clear purpose. Every game needs a job to do and an end he can see.
4. **Some stages teach three things at once**, mostly in Year 3 and Year 6 (section 3).
5. **Green gives the answer away in stage 1.** Every leaf is green and the wrong choice is a brown twig, so "tap the green thing" wins. That is mistake 4 in `science/living-earth/LEARNED.md`.
6. **World habitats are only an optional extra.** Desert, Arctic, rainforest and reef sit in a resources page near the end, not in a stage. The old Habitats app has desert and Arctic cards, so its replacement would teach less than it does.

## 2. Is the curriculum covered?

Checked against the current science programmes of study and the Natural World goal for Reception, through a text reader rather than the PDF itself.

| Years | Result |
|---|---|
| Reception | Covered, with one gap. The goal says "making observations and drawing pictures of animals and plants". The app only asks him to tap names. `SCRIPT.md` adds a looking glass and an unfinished drawing to complete |
| Year 1 | Covered. **Fruit and seeds as parts of a plant are missing** from stages 10 and 11. The guidance names both |
| Year 2 | Covered. Small animals such as worms, beetles and slugs are never taught by name. They turn up first in a key in Year 4 |
| Year 3 | Covered. Carbon dioxide (36, 37) goes further than needed: "air" is enough |
| Year 4 | Covered. Backbones are left to Year 6, though the Year 4 guidance uses them for grouping |
| Year 5 | Covered. The pollen tube and ovule (65) go further than needed and come back in 102 |
| Year 6 | Covered. Classification is thorough. Evolution is rushed |
| Years 7 to 9 | The plant, ecosystem and genetics parts are covered |

**Still missing from the whole hub**, and right to keep out of this app: healthy eating, exercise and washing (Year 2), the effects of diet, exercise and drugs (Year 6), and human reproduction, diet and drugs (Years 7 to 9). The plan says so itself, which is right. Nobody should call the hub's science complete until they have a home.

**A new curriculum is coming, and the plan doesn't mention it.** The government published a draft on 30 November 2026. The consultation closes on 7 February 2027, the final version is due in summer 2027, and schools start teaching it in September 2028. I couldn't open the official science draft. Two publishers' summaries agree on these changes:

| Draft | What it means here |
|---|---|
| Small animals without backbones in Year 2 | Add a stage (we want one anyway) |
| Soil, and dead things feeding it, in Year 3 | Nothing in the plan teaches decay. Add a stage |
| Pollination and seed dispersal move from Year 3 to Year 4 | Move later. No work is lost |
| Backbones in Year 3; keys, flowering and non-flowering plants in Year 5 | The same |
| Biodiversity in Year 5, extinction in Year 6 | Both are in the plan's Year 9. They may need to come down |
| Year 7 to 9 drops some detail, such as the word stomata | Stage 96 may shrink. Another reason not to script those years yet |

So: build to today's curriculum, never put a school year in a stage id, and check again in summer 2027 before Years 3 to 6 are final. Reception and Year 1 are safe to build now.

## 3. Stages I would change

The primary course goes from 84 stages to 85: six out, seven in.

**Take out or join**

| Stage | Why |
|---|---|
| 45 Muscles, into 44 | My Body already has six muscle stages. Here one stage is enough: other animals have skeletons and muscles, too |
| 50 A key beyond the garden, into 49 | The same skill in another place. That is a harder step, not a new stage |
| 67 Two ways to reproduce, into 66 | It compares the runner he has just met with a seed |
| 69 Testing a prediction, into 68 | The same strawberry records |
| 75 Defend a grouping, into 74 | The same question with new animals |
| 76 Young of the same kind, into 23 and 77 | "What will this kitten grow into?" is a Year 2 question |

**Put in**

| New stage | Where | Why |
|---|---|---|
| Fruit and seeds, and the parts we eat | Year 1, after 11 | The gap in section 2 |
| Reptiles and amphibians as two stages | Year 1, 15 | Four animals and two groups at once. Newt against lizard is hard even for adults |
| Small animals without bones | Year 2, before 26 | Worm, slug, beetle, spider, woodlouse. He needs them for the keys |
| Growing conditions as two stages | Year 2, 33 | Water and light, then warmth |
| Hot, cold and wet places | Year 2, after 27 | Desert, Arctic, rainforest, and what helps something live there |
| What happens to dead leaves | Year 3, after 42 | Decay, and the soil that feeds new plants |
| Natural selection as two stages | Year 6, 83 | Differences first. Which ones leave more young comes next |

**Change**

| Stage | Change |
|---|---|
| 1 | Teach **leaf and flower** together. With one word there is only one question to ask, and only the place on the screen to learn. See `SCRIPT.md` |
| 2 | Don't use legs as the clue. A snail has none. Young children often leave small creatures out when they think of animals, so use worms and fish, too |
| 3 | Add finishing a drawing, and what each part is for |
| 4 | **The plants are wrong for this.** A bean's first two real leaves open together, a cress seedling's first "leaves" are seed leaves, and one pea leaf is made of several small ones. Use a courgette plant: after its two seed leaves, one new leaf opens at a time |
| 5 | Living Earth already teaches the four seasons in six stages. Follow one apple branch instead: bud, flower, small apple, big apple |
| 6 | "Which picture shows a crab?" only tests the word crab. Ask what is the same and what is different: "Which one lives in salty water?" |
| 14 | "Remember which mother made milk" is a memory test. Show the milk, and hair, in the picture |
| 28 | The bee should fly to a flower on **another** apple tree. Most apple trees can't make fruit with their own pollen |
| 37 | Three ideas. Keep room to grow here. Put air into 36 and minerals into 34 |
| 41 | It uses the word fertilisation, which is first taught in 64. Say "after pollination" |
| 65 | Stop at: pollen arrives, two cells join, a seed forms |
| 71 | Three new living things and one that belongs to two groups. Make "yeast is both" the last step, and drop the pond one until Year 7 |
| 72 | Flowering and not flowering is enough. Keep cones and spores as examples |
| 73 | Move to Year 4, before stage 48 |

**One for Kas.** Stage 64 shows an egg cell and a sperm cell joining, in frogs and hens. Reproduction in some animals is a Year 5 requirement, but Kas left reproduction out of My Body. I would keep it, with animals only. It needs his yes before it is written.

**Years 7 to 9** are fine as a sketch. My Body already has seven cell stages, including respiration, so 85 to 93 and 106 to 108 should teach only what is new: plant cells, single-celled life and yeast.

## 4. The learning route, and learners like his son

**What is right:** two new things at most before a question, no eye contact, talking or reading asked for, a tap for every drag, a break never counted as a mistake, and calm previews before insects or death.

**What I would change**

- **Home.** The plan opens on a branch with no home at all. I agree that he shouldn't travel over a map, but `LEARNED.md` says a familiar home works, and Kas's rule is that a close-up always grows out of the whole picture. So there is **one garden**, new and our own. Close-ups open out of it the first time. After that, one close-up melts into the next, and he never goes back in between.
- **The four maps** at seven stages are a good, small number. Keep them, and use them as teaching pictures, not as a menu.
- **Reading creeps in from Year 2:** dated records, water sample labels, planting calendars, thermometers. Each one needs a version he can use without reading: suns for days, a drop with salt grains, coloured flower strips.
- **Sentences get long and careful.** "Which name fits the animal with five radiating arms here?" is hard because of its words, not its science. Let the picture carry the care, and keep each line under 12 words.
- **"Photograph" comes up often.** Kas has said that the world stays paper, with at most one real photo at the end of a stage. Here a few real photos would help more than they did in Living Earth, because the aim is to know a real leaf when he sees one. The script works without them. Never use a painted picture as a photo.
- **One class investigation for each year** (moisture readings, dyed carnations, strawberry runners) needs a grown-up, real things and several days. Make the carnation, the fair test and the runners into hands-on paper versions in their stages, and give the rest to grown-ups as home tips.
- **Yellow and green strip, Try again, Next, and keys that press down.** Kas chose these on 23 December. They came after the plan, so the script includes them.

**Do the questions teach understanding?** Often, yes: 24 (shelter), 33, 42, 48, 53, 74, 79 and 81 can't be won by knowing a picture. The naming stages can, and so can some later ones, such as 6, 23 and 60. Three habits fix most of them:

1. **Ask about one he hasn't been told.** Name a fish, show it swim, and then ask "Which one is an animal?"
2. **Match the colours.** A red leaf beside a red flower, a worm beside a twig.
3. **Let him cause it.** Then ask what happened, or what will happen next.

## 5. What his hands do

`LEARNED.md` calls this the biggest success of Living Earth, and the plan leaves it out. At most one new movement in a stage. What he moves must be what really makes it happen.

| Stages | His hands | He finds out |
|---|---|---|
| 1 | **Looking glass:** he moves it over a thing | Things look different close up |
| 2 | **Lift** a leaf | Small animals live under leaves |
| 3 | **Put the missing part** on a drawing | What a bird is made of |
| 4, 5, 31, 32 | **Turn the days** on a paper calendar | Growing takes time |
| 10 | **Slide the soil away** | Roots are under the ground |
| 19 to 21 | Known: turn the days | Living things grow. Stones don't |
| 24, 26, 53 | Known: lift. Then **take cover away** | An animal needs shelter |
| 28, 40 | **Be the bee:** he carries it from flower to flower | Pollen travels on the bee |
| 33, 37, 39 | **Water, shade, space:** he changes one thing, then turns the days | What a plant needs |
| 35 | **Colour the water** | Water goes up the stem |
| 42 | **Blow, hook, split** | Three ways seeds travel |
| 47 to 51 | **Walk the animal** along the paths of the key | How a key works |
| 30, 55 to 57 | **Lay the arrow** | Food goes to the eater |
| 83, 84 | **Next year:** he lets one year go by, and the counters change | A group changes. A bird doesn't |

## 6. The old Habitats app

Living Things replaces `science/habitats.html` when it covers the same ground, at the end of Year 2 or later. Until then, leave the old one alone. The two names are nearly the same, so they shouldn't both be on the science page for long. That is Kas's and Claude's job, not the builder's.

## 7. What happens next

1. Kas reads this and says which changes he wants. Then the plan is updated once.
2. ChatGPT paints the garden from `SCRIPT.md`, and stops for Kas.
3. The rest of the pictures, then the build of stages 1 to 3.
4. His son plays them before stage 4 is written.

## Where I checked

- [The current science curriculum](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study)
- [The Natural World goal for Reception](https://help-for-early-years-providers.education.gov.uk/support-for-practitioners/eyfs-profile-assessment-support/natural-world-early-learning-goal)
- [The consultation on the new curriculum](https://www.gov.uk/government/consultations/education-for-all-a-national-curriculum-with-ambition-for-every-child)
- Summaries of the draft: [Outstanding Science](https://www.outstandingscience.co.uk/draft-national-curriculum-science-2026), [Cornerstones](https://cornerstoneseducation.co.uk/new-national-curriculum/science/), [Science Fix](https://www.sciencefix.co.uk/2026/12/new-primary-science-curriculum-2028/)
