# Living Earth, script 5: Year 5 (stages 42 to 52 and two games)

Claude wrote this. ChatGPT paints it, builds it and tests it. Read `LEARNED.md` first: every numbered mistake in it has already happened once. This script is built on it. Then keep to `SCRIPT-MOVEMENT.md` for how things move and `SCRIPT-4.md` for how questions, picture lists and tags work.

- **Phase 9, the Earth in space:** stages 42 to 46 and the game Space controller.
- **Phase 10, how rivers change the land:** stages 47 to 52 and the game Build a river.

Do them in this order without stopping in between. Commit and push after each.

## 1. The job

- Change only `science/living-earth.html` and files inside `science/living-earth/`. Claude adds the stages to `kit/curriculum.js` at the final check.
- Add the stages to `stages.js` in order, all with `band: 'y5'` and `sidetrackable: true`, and `noJump: true` where written. New questions, scenes and pictures go in new files, none past about 400 lines. Load a stage's pictures only when it is near.
- Tables read as before: **Step** is the first step a question belongs to. **Others** are the wrong choices: one in step 1, two in step 2, all in step 3. The line for a shown answer is the "Right" line without "Yes!".
- **Picture lists:** a different picture each time, never the one used last.
- **Makes:** never more than two "make it" questions in a row, in any step. Each stage says which question comes after them.
- Lines with "·" between them go in the same order as the cards or answers they belong to.

## 2. Truth rules for space

- **Everything in space is seen from above the North Pole.** From there the Earth turns **anticlockwise**, the Moon goes round the Earth anticlockwise, and the Earth goes round the Sun anticlockwise. One view for all five stages, so his house never goes out of sight.
- **Never flip or mirror a space picture.** That would turn the Earth the wrong way. For variety, put the Sun on the left, on the right or at the top instead.
- **The dark half of the Earth always faces away from the Sun,** also while the Earth goes round it. The same is true of the Moon, but nothing is said about the Moon's shape. That comes in Year 7.
- With the Sun on the left, the house is at midday on the left, evening at the bottom, midnight on the right and morning at the top. When the Sun is somewhere else, turn all four with it.
- **From the ground nothing changes.** We still say "The Sun comes up." Stages 5, 11 and 32 stay as they are. In stage 44 he learns that it only looks as if the Sun moves.
- Never say that the Moon makes it night, or that the Moon is only out at night.
- Never say or show that the seasons come from being nearer to the Sun. The Earth's ring is a true circle with the Sun in the middle.
- Sizes and distances can't be true in a picture. We say so once, in stage 42.
- "I never look straight at the Sun" is said in stages 42 and 44.
- The word "day" means two things, daylight and 24 hours. They are shown side by side in stage 45. Before that, only "day" for daylight, and "one whole turn".
- No faces, rockets, people or other planets.

## 3. Truth rules for rivers and rock

- **Weathering** breaks rock up where it is. **Erosion** wears the land away and carries the bits off. Never use one word for the other.
- Rock wears away very slowly. Every such change uses the time bar and says how long.
- Hard and soft rock are never told apart by colour. Hard rock always has big solid blocks. Soft rock always has thin crumbly layers. Use both colour sets in section 19 equally often.
- Not every river has a waterfall. We say "often" and "can".
- A flood is shown calmly: brown-blue water over fields. The house stands dry on a hill. The voice says that he keeps out of flood water.

## 4. Hand movements

| Stage | His hands | He finds out |
|---|---|---|
| 42, 49, 50 | None. He taps what he thinks will happen, then sees it | |
| 43 Day and night | **New: turn.** He turns the Earth like a dial, and his house goes from light to dark | The Earth turning makes day and night |
| 44 The Sun seems to move | Known: turn. The view from the ground moves with it | The Sun comes up because the Earth turns |
| 45 One year | Known: follow. He moves the Earth along its ring | Once round is a year |
| 46 The Moon | Known: follow. He moves the Moon along its ring | Once round is about four weeks |
| 47 Ice breaks rock | Known: turn. He turns a small Earth to night, and it gets cold | Ice pushes the rock apart |
| 48 The river carries | Known: carry. He puts sand into the river | Fast water carries. Slow water drops |
| 51 Flood | Known: carry. He brings the rain cloud | Lots of rain fills the river |
| 52 The river's story | Known: carry. He puts pieces back | What often comes where |

**How to turn.** The Earth follows his finger, but only the true way round. If he pulls the other way it stays still, and the curved arrow beside it pulses once. No sound, not a miss. Soft rings show where the house can stop. When he lets go, the house glides on to the next ring, and that is his answer. If he has gone just past a ring, that ring counts. **A tap on a ring does the same:** the Earth turns until the house is there. The rings have no words.

Shown first by Ollie, never scored by itself, always possible by tap, as before.

| Stage | Ollie, in the scene | His card | What he hears after |
|---|---|---|---|
| 43 | "I turn the Earth." | "Turn the Earth." | "Now it is night at our house." |
| 44 | "I turn the Earth." | "Turn the Earth." | "The Sun comes up." |
| 45 | "I move the Earth round the Sun." | "Move the Earth round the Sun." | "One year has gone by." |
| 46 | "I move the Moon round the Earth." | "Move the Moon round the Earth." | "About four weeks have gone by." |
| 47 | "I turn the Earth to night." | "Make it night." | "The water freezes. It pushes the rock." |
| 48 | "I put sand in the river." | "Put the sand in the river." | "The water carries it. Then it drops it." |
| 51 | "I bring a rain cloud." | "Bring the rain cloud." | "The river fills up." |

## 5. New places

- **`space`:** plain dark blue paper, a little lighter in the middle, with small round cream dots for stars. No star shapes here, because stars are balls too. The dots stay still and never lie behind a tag.
- **The way in:** `world` shrinks to a small tile and lands on `globe` where the UK is, as in stage 23. The little red-roofed house stays there as a pin. Then the globe tips forward until we look down on its top. In stages 43 to 46, start from the last picture if he comes straight from another space stage. Don't play the way in again.
- **`earth-top`:** the Earth seen from above the North Pole. It is one flat round picture that the app turns. The dark half is a separate layer on top that does **not** turn with it.
- `high-rock`, `slope`, `falls`, `meadow-above`, `flood-land`, `flood-wood`, `long-river`, `long-river-2`: see section 19. Rivers open out of `world` or from the last river picture, never from space.

---

# Phase 9: the Earth in space

## 6. Stage 42: Sun, Earth and Moon

`{ id: 'sun-earth-moon', name: 'Sun, Earth and Moon', skill: 'Earth and space', line: 'Leave the ground and look at the Earth from space.' }`

**Picture list:** three layouts with the Sun on the left, on the right and at the top. The Sun is the biggest in each, then the Earth, then the Moon near the Earth.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | `world` shrinks and lands on the globe. The house pin stays | "This is the Earth. We live here." |
| 2 | The globe tips a little and back, so it looks round | "The Earth is shaped like a ball." |
| 3 | The Moon glides in. Tag "Moon" | "This is the Moon. It is a ball of rock, smaller than the Earth." |
| 4 | The Sun glides in, partly off the page at first, then all of it. Tag "Sun" | "This is the Sun. The Sun is a star. It is a ball too." |
| 5 | Small paper Earths line up across the Sun, quickly | "The Sun is much, much bigger. About 100 Earths fit across it." |
| 6 | The row goes. The Sun, Earth and Moon drift a little apart | "They are really very far apart. A picture can't show that." |
| 7 | From the ground: `world` in daylight, the Sun high | "I never look straight at the Sun. It can hurt my eyes." |
| 8 | Back in space. Ollie's hand taps the Earth | "I tap the Earth." |

**First go:** "Tap the Earth." "Yes! We live on the Earth."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s42-find` | 1 | find it | Tap the Sun. · Tap the Moon. · Tap the Earth. | that one | the other two | "It is the biggest." · "It is grey and near the Earth." · "It is blue and green." | "Yes! The Sun." · "Yes! The Moon." · "Yes! The Earth." |
| `s42-shape` | 1 | pick a picture | What shape is the Earth? | a ball | a flat plate, a box | "Think of the globe. It is round on every side." | "Yes! The Earth is like a ball." |
| `s42-star` | 2 | pick a picture, all the same size | Which one is a star? | Sun | Earth, Moon | "It gives us light." | "Yes! The Sun is a star." |
| `s42-size` | 2 | pick a picture, all the same size | Which is really the biggest? · Which is really the smallest? | Sun · Moon | the other two | "About 100 Earths fit across it." · "It is smaller than the Earth." | "Yes! The Sun is the biggest." · "Yes! The Moon is the smallest." |
| `s42-label` | 3 | label it | What is this called? | its name | the other two | the tip from `s42-find` | "Yes! The Moon." (and so on) |
| `s42-order` | 3 | put in order, all the same size | Put them in order. Start with the smallest. | Moon, Earth, Sun | | "Start with the Moon." | "Yes! Moon, Earth, Sun." |

In `s42-size` and `s42-order` the cards are the same size on purpose, so he has to know it. **After the answer the three change to small, bigger and biggest,** so he sees why. Notes: 1 "Find them, and the Earth's shape" · 2 "The star, the biggest and the smallest" · 3 "Names and order". First question: `s42-find` with the Sun.

## 7. Stage 43: Day and night

`{ id: 'earth-turns', name: 'Why we have day and night', skill: 'Earth and space', line: 'Turn the Earth and make it night.', noJump: true }`

**Picture list:** the Sun on the left, on the right or at the top, so "left" never means day.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The globe with the house pin. It tips until we look down on its top | "Now we look down on the top of the Earth. Here is our house." |
| 2 | The Sun comes in at the left. Soft paper rays reach the Earth. The near half is light, the far half goes dark | "The Sun shines on one side. The other side is dark." |
| 3 | The house is in the light. A small round window opens beside it: `world` by day | "Our house is in the light. It is day." |
| 4 | Ollie's hand turns the Earth. The house goes into the dark. The window goes dark with it | "I turn the Earth. Now our house is in the dark. It is night." |
| 5 | The Earth turns on. The house comes back into the light. A curved arrow draws round the Earth | "The Earth turns all the time. It never stops." |
| 6 | One whole turn. A clock beside it runs through 24 hours | "One whole turn takes 24 hours." |
| 7 | A second pin, a small blue tent, on the far side, in the dark. It stands on land in the far east of Asia, not in the sea | "It is day here. On the other side of the Earth, it is night." |
| 8 | The tent goes. The hand turns the house into the dark | "I want night. I turn our house away from the Sun." |

**First go:** the house in the light. "Turn the Earth. Make it night at our house." "Yes! Now it is night."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s43-night` | 1 | make it: turn | Make it night at our house. | the house in the dark | in the light | "Turn it away from the Sun." | "Yes! Away from the Sun, it is night." |
| `s43-day` | 1 | make it: turn | Make it day at our house. | the house in the light | in the dark | "Turn it to the Sun." | "Yes! It faces the Sun. It is day." |
| `s43-which` | 1 | say its name; the Earth stands still, the house anywhere well inside the light or the dark, no window | Is it day or night at our house? | day · night | the other | "Is the house in the light?" | "Yes! It is day." · "Yes! It is night." |
| `s43-window` | 2 | pick a picture: small round windows from the ground | What do we see from our house now? | `world` by day · by night | the other; from step 2 also `world` at sunrise only when the house is at midday or midnight | "Look where the house is." | "Yes! It is day at our house." · "Yes! It is night at our house." |
| `s43-turn` | 2 | say its name | How long does one whole turn take? | 24 hours | 1 hour, 1 week | "The clock goes all the way round, two times." | "Yes! 24 hours." |
| `s43-other` | 3 | say its name; house and tent on opposite sides, far from the edge of the dark | It is day at our house. What is it at the tent? · It is night at our house. What is it at the tent? | night · day | the other | "It is on the other side." | "Yes! It is night there." · "Yes! It is day there." |
| `s43-why` | 3 | say its name | Why does it get dark at our house? | Our side has turned away from the Sun. | The Sun has gone out. · The Moon has come. | "Think of turning the Earth." | "Yes! Our side turned away from the Sun." |

Two rings in the makes, one in the light and one in the dark. After two makes comes `s43-which`, in every step. In `s43-other` cover the tent's half with a small paper cloud until he has answered. Then lift it, so he sees it. Notes: 1 "Turn it to day and to night" · 2 "What we see, and how long" · 3 "The other side, and why". First question: `s43-night`.

## 8. Stage 44: The Sun seems to move

`{ id: 'sun-seems', name: 'The Sun seems to move', skill: 'Earth and space', line: 'Find out what is really moving.', noJump: true }`

**Two pictures side by side that move as one:** on the left the view from the ground (place `hill`), on the right the Earth from above with the house. One drag moves both. The Sun in the ground picture goes over from left to right, as in stage 32. Don't flip it.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The paper boat on the river, very close, with trees on the bank. The trees glide past | "I am in the boat. The trees seem to go past." |
| 2 | The view draws back. The trees stand still and the boat moves | "But the trees stay still. The boat is moving." |
| 3 | The hill at night on the left, the Earth from above on the right, the house in the dark | "Now look from the ground, and from space." |
| 4 | Ollie's hand turns the Earth. The house comes into the light. In the ground picture the Sun comes up | "I turn the Earth. The Sun comes up." |
| 5 | The house faces the Sun. On the ground the Sun is high | "Now the Sun looks high. I still never look straight at it." |
| 6 | The house goes into the dark. On the ground the Sun goes down | "Now the Sun goes down." |
| 7 | An arrow glows round the Earth | "The Sun seems to move. Really, the Earth is turning." |
| 8 | The house in the dark. The hand turns it into the light | "I want the Sun to come up. I turn the Earth." |

**First go:** the house in the dark. "Turn the Earth. Make the Sun come up." "Yes! The Earth turns, and the Sun comes up."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s44-up` | 1 | make it: turn, from night | Make the Sun come up. | morning ring | a ring still in the dark, then the evening ring | "Turn our house just into the light." | "Yes! The Sun comes up." |
| `s44-high` | 1 | make it: turn, from night or morning | Make the Sun high. | midday ring | evening ring, night ring | "Our house must face the Sun." | "Yes! It is midday." |
| `s44-down` | 1 | make it: turn, from morning | Make the Sun go down. | evening ring | midday ring, then the morning ring | "Turn our house to the edge of the dark." | "Yes! The Sun goes down." |
| `s44-really` | 1 | say its name; the picture moves once and can be played again | What is really moving? | on the hill: the Earth · in the boat: the boat | the Sun · the trees | "We are on it." | "Yes! The Earth is turning." · "Yes! The boat is moving." |
| `s44-seems` | 2 | say its name; same pictures | What only seems to move? | on the hill: the Sun · in the boat: the trees | the Earth · the boat | "It looks like it moves. It doesn't." | "Yes! The Sun only seems to move." · "Yes! The trees only seem to move." |
| `s44-match` | 2 | pick a picture: small ground views; the Earth stands still | What do we see from our house now? | Sun high · dark | Sun just up, and the other of the two | "Look where the house is." | "Yes! The Sun is high." · "Yes! It is dark." |
| `s44-when` | 3 | say its name; the Earth turns slowly for a moment, then stops at the edge of the dark | Is it morning or evening at our house? | morning · evening | the other | "It is turning into the light." · "It is turning into the dark." | "Yes! It is morning." · "Yes! It is evening." |

**Never offer the midday ring in `s44-up` or the night ring in `s44-down`:** there the Sun has come up, or gone down, too. While he makes something, the ground picture is covered with a paper cloud that lifts when he lets go. So he has to think with the Earth, and then sees the Sun. After two makes comes `s44-really`, and from step 2 `s44-really` and `s44-seems` in turn. For "The Sun only seems to move" we mean across our sky. Say no more about it. Notes: 1 "Make the Sun come up and go down" · 2 "What moves, and what only seems to" · 3 "Morning or evening". First question: `s44-up`.

## 9. Stage 45: One day and one year

`{ id: 'one-year', name: 'One day, one year', skill: 'Earth and space', line: 'Take the Earth all the way round the Sun.' }`

**The picture:** the Sun in the middle, a thin dotted ring round it, the Earth on the ring with its house. Two arrows, both bright cream: a small curved one close round the Earth, and a big one along the ring. The dark half always faces away from the Sun. A strip of 12 months lies under the picture.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The Sun in the middle. The ring draws itself. The Earth sits on it | "The Earth goes round the Sun." |
| 2 | Ollie's hand moves the Earth along the ring, once round. The 12 months fill one by one | "I move the Earth round the Sun. January, February, March …" and so on to "December." |
| 3 | It is back at the start. The full strip glows. Tag "one year" on the big arrow | "Once round the Sun takes one year. That is 12 months." |
| 4 | The Earth stands still on the ring and turns once. Tag "one day" on the small arrow | "The Earth turns too. One whole turn takes one day." |
| 5 | Two cards side by side: `world` in daylight, and a clock running through 24 hours with light and dark | "Day can mean two things. The light part, or all 24 hours." |
| 6 | The cards go. The Earth goes round and turns at the same time | "It turns about 365 times on its way round. One year is about 365 days." |
| 7 | The hand taps the big arrow | "I want one year. I send the Earth round the Sun." |

**First go:** "Make one year go by." "Yes! Once round the Sun is one year."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s45-year` | 1 | make it: use one of the two arrows, by drag or tap | Make one year go by. | the big arrow | the small arrow | "It goes all the way round the Sun." | "Yes! One year has gone by." |
| `s45-day` | 1 | make it: the same | Make one whole day go by. | the small arrow | the big arrow | "The Earth turns once." | "Yes! One day has gone by." |
| `s45-long` | 1 | say its name; the movement plays once and can be played again, with no tags or strip | How long does this take? | once round the Sun: one year · one turn: one day | the other, then one week | "It goes all the way round the Sun." · "It turns once." | "Yes! One year." · "Yes! One day." |
| `s45-sort` | 2 | sort it, trays "one day" and "one year" | How long does it take? | one day: from one sunrise to the next, a clock going through 24 hours, one turn of the Earth · one year: from one spring to the next, all 12 months, once round the Sun | the other tray | "Think of one turn of the Earth." · "Think of once round the Sun." | "Yes! One day." · "Yes! One year." |
| `s45-middle` | 2 | say its name, no picture of the ring | What does the Earth go round? | the Sun | the Moon, the stars | "It is in the middle." | "Yes! The Earth goes round the Sun." |
| `s45-months` | 3 | say its name | How many months are in one year? | 12 | 7, 24 | "January is the first. December is the last." | "Yes! 12 months." |
| `s45-days` | 3 | say its name | About how many days are in one year? | 365 | 24, 12 | "It is a big number." | "Yes! About 365 days." |

After two makes comes `s45-long`, in every step. The wrong arrow still does what it does: "That was one day." or "That was one year." Then the tip. Once he has pulled the Earth a short way along the ring, it goes on round by itself. "From one spring to the next" uses the four gardens if he has met them, otherwise the four trees. **Say nothing about why there are seasons.** Notes: 1 "One day or one year" · 2 "Days and years in other pictures" · 3 "Months and days in a year". First question: `s45-long` with one turn.

## 10. Stage 46: The Moon

`{ id: 'moon-round', name: 'The Moon goes round the Earth', skill: 'Earth and space', line: 'Send the Moon round the Earth.', noJump: true }`

**The Moon by day.** From the ground it is never a full Moon next to the Sun: that can't happen. Show **half a Moon**, pale, high in a blue sky, a long way from the Sun, with its bright side towards the Sun. The app makes it from `moon` by covering half.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The Earth in the middle of the picture, the Moon on a dotted ring. The Sun far away at the side | "The Moon goes round the Earth." |
| 2 | Ollie's hand moves the Moon once round. Four week strips of 7 days fill | "I move the Moon round the Earth. One week, two weeks, three weeks, four weeks." |
| 3 | Tag "about four weeks" on the ring | "Once round takes about four weeks." |
| 4 | Soft rays go from the Sun to the Moon, and on to the Earth | "The Moon has no light of its own. The Sun shines on it." |
| 5 | From the ground, night: the Moon | "Sometimes I see the Moon at night." |
| 6 | From the ground, a blue day: the pale half Moon | "Sometimes I see the Moon in the day." |
| 7 | Space, drawn back: the Moon goes round the Earth while the Earth goes round the Sun | "The Moon goes round the Earth. The Earth goes round the Sun." |
| 8 | Everything stops. The hand taps the Moon | "What goes round the Earth? The Moon." |

**First go:** "Tap what goes round the Earth." "Yes! The Moon goes round the Earth."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s46-round` | 1 | find it; nothing moves, no rings | Tap what goes round the Earth. · Tap what the Earth goes round. | Moon · Sun | the other two | "It is the smallest." · "It is a star." | "Yes! The Moon goes round the Earth." · "Yes! The Earth goes round the Sun." |
| `s46-long` | 1 | say its name | How long does the Moon take to go round the Earth? | about four weeks | one day, one year | "The weeks filled up, one by one." | "Yes! About four weeks." |
| `s46-light` | 1 | say its name | Where does the Moon's light come from? | the Sun | the Moon, the Earth | "The Moon has no light of its own." | "Yes! The Sun shines on the Moon." |
| `s46-see` | 2 | say its name; a plain sky, the Moon not shown | When can we see the Moon? | at night, and sometimes in the day | only at night, only in the day | "Think of the blue sky." | "Yes! Sometimes in the day too." |
| `s46-times` | 3 | label it: three empty tags, on the small arrow, the Moon's ring and the Earth's ring | How long does it take? | one day · about four weeks · one year | the other two | "The Earth turns once." · "The Moon goes round the Earth." · "The Earth goes round the Sun." | "Yes! One day." · "Yes! About four weeks." · "Yes! One year." |

Never ask "What does the Moon go round?", because it goes round the Sun with the Earth too. After `s46-round` the thing goes round once, so he sees that it is true. After `s46-see` the day sky and the night sky open with the Moon in both. Tags keep clear of the rings and arrows: check it on the phone. Notes: 1 "What goes round what, and its light" · 2 "When we see it" · 3 "One day, four weeks, one year". First question: `s46-round` with the Moon.

## 11. The game: Space controller

After stage 46. A treat: no timer, no score, nothing sent to `Stars` or the ladder. He has the Sun, the Earth and the Moon on one big table of dark paper, and three things he can move: turn the Earth, the Moon on its ring, the Earth on its ring.

1. Six jobs, one at a time, in a mixed order: "Make it night at our house." · "Make the Sun come up." · "Make one day go by." · "Make four weeks go by." · "Make one year go by." · "Make it day at our house."
2. If he moves something else, it does what it really does, and the voice says so: "That was one day." · "That was about four weeks." · "That was one year." Then the job is said again. There is no wrong sound.
3. After two other moves, the right thing glows.
4. At the end everything moves together, slowly. "The Earth turns. The Moon goes round the Earth. The Earth goes round the Sun. You did it all. Well done." Then "Home" and "Next".

A small round window shows his house from the ground all the time: light, dark, Sun up. If he does nothing for 12 seconds, the job is said again.

**Phase 9 ends here.** Do section 20, commit, push, and go on.

---

# Phase 10: how rivers change the land

## 12. Stage 47: Ice breaks rock

`{ id: 'weathering', name: 'Ice breaks rock', skill: 'How rivers change the land', line: 'Find out how water can break a rock.' }`

**Picture list, rocks:** a round boulder, a rocky ledge, a block on a mountain top. The app draws the crack on top: dry and dark, filled with blue water, filled with white ice, wider, and at last the rock in two parts along the crack. Each rock is at least a third of its card.

**The cold comes from the night.** A small Earth with its house sits in the corner with a thermometer beside it. He turns the house into the dark, the red goes down to 0, and the water freezes. Turned back into the light, it goes up a little and the ice melts.

**Scene** (place `high-rock`)

| # | What moves | Voice |
|---|---|---|
| 1 | A boulder with a thin crack. Rain falls. The crack fills | "Rain runs into the crack." |
| 2 | Ollie's hand turns the small Earth to night. The red goes down to 0 | "I turn the Earth to night. It is a cold winter night." |
| 3 | The water turns white and gets a little wider | "The water freezes. Ice needs more room than water." |
| 4 | The crack opens a little | "The ice pushes the rock apart." |
| 5 | Day, night, day, night, quickly. The crack grows each time. The time bar fills | "This happens again and again, for many winters." |
| 6 | The rock comes apart along the crack | "In the end the rock breaks." |
| 7 | Tag "weathering" | "Rain and ice slowly break rock into bits. This is called weathering." |
| 8 | A rock with water in its crack and a rock with no crack. The hand taps the first | "Which one will the ice break? The one with water in it." |

**First go:** the same two rocks. "Which rock will the ice break?" "Yes! The water in the crack freezes." Then he sees it happen.

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s47-which` | 1 | pick a picture | It is a freezing night. Which rock will the ice break? | crack with water | no crack, dry crack | "Look for the water." | "Yes! The water freezes and pushes." |
| `s47-crack` | 1 | pick a picture; first he sees water in the crack | The water freezes. What happens to the crack? | the same rock, wider crack | the same crack, no crack at all | "Ice needs more room." | "Yes! The crack gets wider." |
| `s47-order` | 2 | put in order, 3 pictures | What happens first? | water in the crack, ice in a wider crack, rock in two parts | | "First, rain runs in." | "Yes! Water, ice, broken rock." |
| `s47-time` | 2 | say its name | How long does it take to break a big rock? | many winters | one night, one week | "The crack grows a little each time." | "Yes! Many winters." |
| `s47-why` | 3 | say its name | Why did the rock break? | The ice pushed it apart. | The rain made it soft. · The wind blew it over. | "Think of the crack." | "Yes! The ice pushed it apart." |
| `s47-word` | 3 | say its name, no picture | Rain and ice slowly break rock. What is this called? | weathering | evaporation, condensation | "It sounds like weather." | "Yes! Weathering." |

After every right answer in step 1 the picture plays on, so he sees what he chose. His turn with the small Earth comes back after a right answer, never as the question. Long word: the card "weathering" glows at once the first time, and after 5 seconds from then on. Notes: 1 "What the ice does" · 2 "In order, and how long" · 3 "Why, and the word". First question: `s47-crack`.

## 13. Stage 48: The river carries the bits

`{ id: 'erosion', name: 'The river carries the bits', skill: 'How rivers change the land', line: 'Put sand in the river and see where it goes.', noJump: true }`

**Place `slope`:** the river cut open from the side. It runs down a steep part, then along a flat part. Fast water has long, quick, close lines. Slow water has few, slow ones. Flip it for half the questions, so the steep part is on the left and on the right.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | Water runs down the steep part. Bits of the bank come loose | "On steep land the water runs fast. It wears the land away." |
| 2 | Sand and stones roll along with it. Tag "erosion" | "It carries the bits with it. This is called erosion." |
| 3 | The view goes along to the flat part. The lines get slower. Sand sinks to the bottom | "On flat land the water runs slowly. It drops the bits." |
| 4 | Ollie's hand puts sand in the steep part. It goes along and sinks in the flat part | "I put sand in the river. The fast water carries it. The slow water drops it." |
| 5 | Mud, a small stone and a big rock in the river. The mud goes far, the stone a short way, the rock hardly moves | "Small bits go a long way. Big rocks hardly move." |
| 6 | `shore`: waves at the foot of the cliff. Bits fall and are washed away | "Waves wear the land away too. That is erosion." |
| 7 | Two cards: ice in a cracked rock, and the river carrying stones | "Weathering breaks the rock. Erosion carries it away." |
| 8 | Back at the slope. The hand taps the flat part | "Where does the sand stop? Here, in the slow water." |

**First go:** "Tap where the sand will stop." "Yes! The slow water drops it." Then the sand goes there.

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s48-stop` | 1 | find it: round spots in the water | Where will the sand stop? | the flat part | the steep part, the very top | "Slow water drops it." | "Yes! The slow water drops the sand." |
| `s48-fast` | 1 | find it: the same spots | Where is the water fastest? | the steep part | two spots on the flat part | "Look for steep land." | "Yes! It runs fast on steep land." |
| `s48-far` | 1 | pick a picture | Which one will the river carry the farthest? | mud | a big rock, a small stone | "Small bits go a long way." | "Yes! The mud goes the farthest." |
| `s48-order` | 2 | put in order, 3 pictures | What happens first? | bits come loose, the river carries them, the slow water drops them | | "First, the bits come loose." | "Yes! Loose, carried, dropped." |
| `s48-sort` | 2 | sort it, trays "weathering" and "erosion", small moving pictures | Which is it? | weathering: ice in the boulder, ice in the ledge, the mountain block splitting · erosion: the river rolling stones, the river wearing its bank, waves at the cliff | the other tray | "The ice breaks it. The bits stay there." · "The water carries the bits away." | "Yes! Weathering." · "Yes! Erosion." |
| `s48-word` | 3 | say its name, no picture | Water wears the land away and carries the bits. What is this called? | erosion | weathering, evaporation | "It carries the bits away." | "Yes! Erosion." |

In `s48-sort` the weathering bits stay lying beside the rock and there is no moving water in the picture. After `s48-stop` and `s48-far` it happens, so he sees it. Notes: 1 "Fast water, slow water" · 2 "In order, and which is which" · 3 "The word, without the picture". First question: `s48-stop`.

## 14. Stage 49: How a waterfall is made

`{ id: 'waterfall', name: 'How a waterfall is made', skill: 'How rivers change the land', line: 'Watch a river make a waterfall.' }`

**Place `falls`:** the river cut open from the side. A layer of hard rock lies on a layer of soft rock. The app moves the edges of the two layers and the water. **Two colour sets,** used equally often: dark hard rock on pale soft rock, and pale hard rock on dark soft rock. Both flipped too.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The two layers, no water. The coin scrapes the top one. No line | "This rock is hard. The coin can't scratch it." |
| 2 | The coin scrapes the lower one. Crumbs fall | "This rock is soft. It comes off in bits." |
| 3 | The colours change to the other set. The blocks and the thin layers stay | "Rocks can be any colour. Hard rock has big blocks here. Soft rock has thin layers." |
| 4 | The river runs over the hard rock and down on to the soft rock | "The river runs over both." |
| 5 | The soft rock wears back. A step grows. The time bar fills | "The soft rock wears away faster. It takes thousands of years." |
| 6 | The water falls down the step | "Now the water falls. This is a waterfall." |
| 7 | The hard rock sticks out, breaks off and falls into the pool | "The hard rock sticks out. In the end it breaks off." |
| 8 | A new pair of layers. The hand taps the soft one | "Which rock wears away faster? The soft rock." |

**First go:** the other colour set, still dry. "Tap the rock that wears away faster." "Yes! The soft rock." Then the water runs and he sees it.

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s49-rock` | 1 | find it | Tap the hard rock. · Tap the soft rock. | that layer | the other, the water | "It has big blocks." · "It has thin layers." | "Yes! The hard rock." · "Yes! The soft rock." |
| `s49-faster` | 1 | find it, before the water runs | Which rock will wear away faster? | soft | hard | "The coin took bits off it." | "Yes! Watch the soft rock." |
| `s49-order` | 1 | put in order: 2 pictures in step 1, 3 from step 2 | What happens first? | a flat river, (a small step), a tall waterfall | | "First, there is no step." | "Yes! The step gets bigger." |
| `s49-next` | 2 | pick a picture; he sees the hard rock sticking out | What will happen to the hard rock? | it breaks off and falls | the soft rock grows back under it, the hard rock grows longer | "Nothing holds it up." | "Yes! It breaks off." |
| `s49-can` | 3 | pick a picture, three rivers cut open | Which river will make a waterfall like this? | hard rock on soft rock | only hard rock, only soft rock | "It needs both kinds of rock." | "Yes! Hard rock on top of soft rock." |
| `s49-time` | 3 | say its name | How long does it take? | thousands of years | one day, one year | "Rock wears away very slowly." | "Yes! Thousands of years." |

In `s49-rock` nothing runs, and the soft rock is on top half of the time, so "the top one" never means hard. In `s49-faster` the hard rock is always on top. After each prediction the picture plays on. Notes: 1 "Hard and soft rock" · 2 "What happens next" · 3 "Which river, and how long". First question: `s49-faster`.

## 15. Stage 50: Bends in a river

`{ id: 'meander', name: 'Bends in a river', skill: 'How rivers change the land', line: 'Watch a bend grow.', noJump: true }`

**Place `meadow-above`:** a meadow seen straight from above. The app draws the river on it as one wide band of water paper, at least a sixth of the picture's height, so it can change shape. **Picture list:** a bend to the left, a bend to the right, and a river with two bends. For `s50-bend` also `forest-river` and `waters`.

**Scene**

| # | What moves | Voice |
|---|---|---|
| 1 | The river from above, with one small bend | "Now we look down on a river. This is a bend." |
| 2 | Tag "meander" | "A bend in a river is called a meander." |
| 3 | Two cards: the inside of the house, and the inside of the bend shaded | "Inside can mean in the house. Here it is the short way round the bend." |
| 4 | The outer edge glows. Tag "outside". Then the inner edge. Tag "inside" | "This is the outside of the bend. This is the inside." |
| 5 | Quick lines run along the outside. Bits come off the bank | "The water runs fast on the outside. It wears the bank away." |
| 6 | Slow lines on the inside. Sand gathers | "It runs slowly on the inside. It drops sand." |
| 7 | The bend grows. The time bar fills | "Over many years the bend gets bigger." |
| 8 | A new bend the other way. The hand taps the outside | "Where does the river wear the bank away? On the outside." |

**First go:** that bend. "Tap the outside of the bend." "Yes! The outside."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s50-bend` | 1 | find it: round spots on the river | Tap a meander. | any clear bend | a straight part, the mouth | "Look for a bend." | "Yes! A meander." |
| `s50-side` | 1 | find it: spots on the two edges | Tap the outside of the bend. · Tap the inside of the bend. | that edge | the other edge, a straight part | "It is the long way round." · "It is the short way round." | "Yes! The outside." · "Yes! The inside." |
| `s50-wear` | 2 | find it: the same spots | Where does the river wear the bank away? · Where does the river drop its sand? | outside · inside | the other edge, a straight part | "The fast water does it." · "The slow water does it." | "Yes! On the outside." · "Yes! On the inside." |
| `s50-later` | 2 | pick a picture | Many years go by. What will the bend look like? | the same bend, bigger | a straight river, the same bend with no water | "The outside wears away." | "Yes! The bend gets bigger." |
| `s50-word` | 3 | say its name, no picture | A bend in a river. What is it called? | meander | tributary, mouth | "Think of the river from above." | "Yes! A meander." |

No sand, quick lines or tags show in `s50-wear` until he has answered. Then they appear, so he sees why. A spot called "straight" lies on a part that is really straight: look at each picture and choose it by eye. Notes: 1 "Find the bend and its two sides" · 2 "What the water does there" · 3 "The word, without the picture". First question: `s50-side` with the outside.

## 16. Stage 51: When a river floods

`{ id: 'flood', name: 'When a river floods', skill: 'How rivers change the land', line: 'See what happens after lots of rain.' }`

**Picture list:** `flood-land` and `flood-wood`, each also flipped. The water is its own layer with three traced shapes: inside its banks, full to the top, and over the fields. The trees and hedges stand in front of it, so they stay in the water. The app grows one shape into the next.

**Scene** (place `flood-land`)

| # | What moves | Voice |
|---|---|---|
| 1 | The river lies low between its banks. The banks glow | "The river is inside its banks." |
| 2 | Ollie's hand brings a rain cloud over the hills. It rains. Small streams run down. The river rises | "I bring a rain cloud. Rain runs into the river." |
| 3 | Another cloud. The river is full to the top | "More rain. Now the river is full." |
| 4 | Another cloud. The water goes over the banks and on to the fields. Tag "flood" | "Still more rain. The water comes over the banks. This is a flood." |
| 5 | The house on its hill glows | "The low fields are under water. The house on the hill is dry." |
| 6 | The view goes near the brown water by a path | "Flood water can be deep and fast. I keep out of it." |
| 7 | The clouds go. The water sinks back. A few days pass on a week strip. Mud lies on the fields | "The rain stops. After some days the water goes down. It leaves mud behind." |
| 8 | The river, full to the top. A rain cloud and a white cloud. The hand takes the rain cloud | "Which one makes a flood? Lots of rain." |

**First go:** the river, full to the top. "Make the river flood." The rain cloud and the white cloud. "Yes! Too much rain."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s51-make` | 1 | make it: carry one over the hills; the river is full to the top | Make the river flood. | the rain cloud | a white cloud, the Sun | "It needs more water." | "Yes! Too much rain." |
| `s51-is` | 1 | pick a picture | Which one is a flood? | water over the fields | the river low, the river full to the top | "The water is over the banks." | "Yes! It is a flood." |
| `s51-first` | 1 | find it, before the flood | Where will the water go first? | the low field by the river | the top of the hill, the mountains far away | "Water runs to low land." | "Yes! The low land floods first." |
| `s51-order` | 2 | put in order, 3 pictures | What happens first? | river low, river full, water over the fields | | "Start with the river low." | "Yes! It gets higher and higher." |
| `s51-why` | 2 | say its name | Why did the river flood? | Lots of rain fell. | The Sun was hot. · The river dried up. | "Think of the clouds." | "Yes! Lots of rain fell." |
| `s51-after` | 3 | say its name | The rain stops. What does the flood do? | It slowly goes down. | It stays for ever. · It turns to rock. | "The river carries the water away." | "Yes! It slowly goes down." |

There is only one make here, so it never comes twice in a row. In `s51-make` the white cloud drifts over and nothing changes: "No rain. The river stays the same." With the Sun: "The Sun shines. The river stays the same." Rain here is a few big drops and streams, not a full sheet, so slow Chromebooks keep up. Notes: 1 "What a flood is" · 2 "In order, and why" · 3 "What happens after". First question: `s51-is`.

## 17. Stage 52: The river's whole story

`{ id: 'river-story', name: "The river's whole story", skill: 'How rivers change the land', line: 'Travel the whole river, from start to sea.', noJump: true }`

**Picture list:** `long-river` and `long-river-2`, each also flipped. Five round pieces are cut out of each finished painting itself, all the same size, so the shape gives nothing away: **the source, the waterfall, the meander, the flat land, the mouth.**

**Scene** (place `long-river`)

| # | What moves | Voice |
|---|---|---|
| 1 | The top of the river. The view goes with a small leaf on the water | "A river starts on high land, at its source." |
| 2 | It runs down steep land and over the waterfall | "The land is steep. The water runs fast. Here is a waterfall." |
| 3 | It goes round the meander | "Lower down, the river bends." |
| 4 | It glides over the flat land | "Then the land is flat. It can flood here." |
| 5 | It reaches the sea. Mud sinks | "The river ends at its mouth. It drops its mud." |
| 6 | The whole river in one view | "Not every river has a waterfall. Many rivers go like this." |
| 7 | The waterfall lifts out. The hand puts it back on the steep land | "The waterfall goes on the steep land." |

**First go:** the same piece and the mouth. "Put it back." with the waterfall's gap. "Yes! On the steep land."

| Id | Step | Kind | Card says | Right | Others | First-miss tip | Right |
|---|---|---|---|---|---|---|---|
| `s52-put` | 1 | put it back: one gap, pieces on a tray | What goes here? | the gap's own piece | as in the table below | as in the table below | as in the table below |
| `s52-high` | 1 | sort it, trays "high land" and "low land" | Where is it? | high land: the source, the waterfall · low land: the flat land, the mouth | the other tray | "It is near the top." · "It is near the sea." | "Yes! On high land." · "Yes! On low land." |
| `s52-made` | 2 | say its name, one piece shown large | How was it made? | waterfall: The soft rock wore away. · meander: The outside of the bend wore away. · flood on the flat land: Too much rain fell. | the other two | "Think of hard and soft rock." · "Think of the fast water." · "Think of the clouds." | "Yes! The soft rock wore away." · "Yes! The outside wore away." · "Yes! Too much rain fell." |
| `s52-all` | 3 | put it back, all five gaps, in any order he likes | Put the river back together. | each in its place | the rest | the tip for the gap he tried | "Yes! From the source to the sea." |

| Gap | Never offer beside it | First-miss tip | Right |
|---|---|---|---|
| source | waterfall | "The river starts here." | "Yes! The source." |
| waterfall | source, meander | "The land is steep here." | "Yes! The waterfall." |
| meander | waterfall, flat land | "The river bends here." | "Yes! The meander." |
| flat land | meander | "The land is flat and wide here." | "Yes! The flat land." |
| mouth | none | "The river ends here." | "Yes! The mouth." |

The second column is there because those pieces could be right too. It is for `s52-put`. In `s52-all` a piece that sits in a gap where it could also belong isn't a miss: it glides back, and he hears the tip. `s52-all` counts as one question. In step 3 mix it with `s52-made`. Notes: 1 "One piece, and high or low land" · 2 "How it was made" · 3 "The whole river". First question: `s52-high` with the mouth.

## 18. The game: Build a river

After stage 52. A treat: no score, nothing sent. **He designs his own river, and there is no wrong one.**

1. An empty land, high on one side and flat at the sea. "Build a river. Start at the top."
2. Five places light up, one at a time, from the top down. At each he picks one of two pieces, and both are right:
   - start: a spring in the rocks, or melting snow
   - steep land: a tall waterfall, or two small ones
   - lower down: one big bend, or two small bends
   - flat land: green fields, or a forest
   - the end: a sandy beach, or cliffs
3. "Let the water go." He carries a drop to the top and lets go. The water runs through what he built, and the view goes with a small leaf all the way to the sea.
4. "Bring the rain cloud." If he does, the flat land floods, then the water goes down again.
5. "That is your river. Well done." Then "Build another", "Home" and "Next". A new game puts the pieces he hasn't tried first.

If he does nothing for 12 seconds, the line is said again and the place pulses.

## 19. The pictures

Rules as before: no text, faces, people or animals; places under 400 KB, pieces under 80 KB, `.webp` in `art/`, a flat background colour that no piece on the sheet contains. Match `art-brief/world-approved.jpg`. Reuse first: `globe`, `sun`, `moon`, `coin`, `drop`, `leaf`, `sand`, `stone`, `mud`, `ball`, `boat`, `tree`, clouds, gardens, thermometer, time bar, clock, `shore`, `waters`, `forest-river`. **Open every new piece on its real background in the app, dark blue for space, and look at its edges.**

**The Earth from above** is made from real maps, not from imagination:

- `earth-top` (1:1, transparent outside the ball): the northern half of the Earth seen from straight above the North Pole. Take the coastlines from a free public map such as Natural Earth, and draw them with a small script. Colour them like `globe`: blue card sea, green and sand-coloured land, white ice over the Arctic Ocean's middle and Greenland, with a little paper texture and shadow. Check: the UK is a little more than halfway from the middle to the edge. When the UK is at the bottom, North America is on the left and Asia on the right.
- `earth-tip`: about 10 small pictures of the same Earth, from `globe`'s view to `earth-top`'s, for the tipping. If it doesn't look right, let one melt into the other instead.

**Places** (3:2)

- `high-rock`: "A bare rocky mountain top made of layered grey-brown card, with a wide flat ledge in front where a rock can stand. Low hills far below, cool pale sky. No plants in front."
- `slope`: "A river valley cut open from the side, like a slice of cake. On the left the ground falls steeply, then it runs flat to the right edge. Brown earth and stones inside the cut, green grass on top. A shallow channel for the river runs along the top, empty. Pale sky."
- `falls`: "The same kind of slice: two wide flat layers of rock, one on the other, and open sky above." The app needs the layers as two paper textures as well: big solid blocks, and thin crumbly layers. Each in dark grey and in pale sand.
- `meadow-above`: "A meadow of layered green card seen from straight above, with a few round tree tops at the edges. The middle is empty. No river."
- `flood-land`: "A wide flat valley seen from a little above. A river runs across the middle between low banks, with flat green fields and hedges on both sides. On the right a round hill with a small red-roofed house at the top. Mountains far away." The front trees and hedges are also cut out as their own layer.
- `flood-wood`: "The same kind of flat valley in another land: a river between low banks, flat grass with single trees on both sides, a rocky hill on the left with a wooden hut at the top. Mountains far away. Autumn colours."
- `long-river`: "One long river in one picture. Top left: a high rocky mountain where it starts. Then steep land with one clear waterfall. In the middle a big clear bend on gentle green land. Then wide flat fields. Bottom right: it runs into the sea at a beach. The water never crosses itself. All five parts are the same size and easy to see."
- `long-river-2`: "The same five parts in the same order in a different land: a snowy mountain, a waterfall between dark rocks, a big bend through a forest, flat yellow fields, the sea with low cliffs."

**Sheets**

- `sheet-space`, 3 across: a small red-roofed paper house with a pin under it · a small blue tent with a pin under it · a plain cream plate seen from the side and a little above.
- `sheet-rock`, 3 across and 1 down: a big round boulder · a thick rocky ledge · a square block of mountain rock. No cracks in them: the app draws the crack.
- `sheet-build`, 5 across and 2 down, for the game: a spring in rocks · a patch of melting snow with a small stream · one tall waterfall · two small waterfalls · one big river bend · two small river bends · flat green fields with a river · a flat forest with a river · a river mouth at a beach · a river mouth between cliffs. All with the river coming in on the left and going out on the right at the same height, so any piece fits the next.

The app draws the rays, rings, arrows, dark halves, cracks, water, ice, sand, quick and slow lines, tags, strips and bars.

**Show Kas `earth-top`, `long-river` and `flood-land` in the chat when they are painted, and carry on without waiting.** If he wants one changed, change it then.

## 20. Before you hand it back

After each phase:

- `check-game` passes. `check-all` will only say that the new stages aren't in `kit/curriculum.js` yet, because Claude adds them.
- Every new question seen once at 1366×650, with one wrong answer for each kind and one full set of misses in each stage. Both games played to the end, once by drag and once by tap.
- **The Earth turns the right way:** in stages 43 to 46 and the game, with the Sun on the left, the right and at the top. Morning is where the house comes out of the dark. The dark half faces away from the Sun at every point of the year.
- **Twelve questions in a row in stages 44, 48 and 52, watching only the joins.** The last picture stays until the next is ready. Nothing flashes back to the main world.
- **Each stage looked at with your own eyes** at 1366×650 and 390×844, with the five checks in `LEARNED.md`. Say every wrong answer aloud as if it were right. If it could be, tell Kas.
- Tags clear of arrows and rings, on both sizes, before and after a tap.
- One play in calm mode: the year as four still pictures, the turn as a melt from light to dark. One play with sound off and no speech voice.
- Turning the Earth and the flood at 4 times slowed CPU: they stay smooth enough to follow.
- The page is never wider than the window.
- A saved game at stage 41 goes on to stage 42. Then one question in stages 5, 11, 32 and 41. Don't test the older stages again.

At the end, go through this script section by section and check that every part is really in the running app. Add a part called "Year 5" to `HANDOVER.md`: what passed, what you fixed, what you **didn't** test, and any fact, line or picture you aren't sure about. Then hand back your branch name and one line for each section, 6 to 19: built, changed (and how), or not done (and why). No screenshots.
