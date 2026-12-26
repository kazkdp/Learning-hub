# My Body rebuild: the 10 sections

**This is the only list of where the work is.** One session does one section, then stops. Kas agreed this way of working on 26 Dec 2026: the main chat starts the next section as soon as one is finished, and again when usage comes back.

🔒 **No phones** (Kas, 26 Dec 2026): never design for or test a phone size. Check 1366 x 650 and a tablet both ways (1024 x 768, 768 x 1024).

**No calm mode** (Kas, 26 Dec 2026): it is gone from the whole hub, and `tools/check-docs.mjs` fails if it comes back.

**Years 7 to 9:** a new plan was written on 26 Dec 2026 (`PLAN-YEARS-7-9.md`, with sections 11 to 20). Nothing is built, and it waits for Kas's yes.

## Every session

1. Start from the branch of the last finished section (it is in the table), and merge `origin/main` if it has moved. Work on your own session's branch, push it, and write its name in the table when you are done.
2. Read this file, `HOW-LESSONS-RUN.md`, `../CLAUDE.md` and only your lessons in the lesson plans.
3. Look for new pictures: `git fetch origin chatgpt-art`, copy what is new from `science/human-body/art-brief/inbox/` to `art-brief/incoming/`, run `prepare.py <name>`, and look once at each review sheet. Don't merge that branch: the big files stay out of the repo.
4. Build the lessons one at a time. Commit and push after each one, so that nothing is lost if usage runs out in the middle.
5. Check each new lesson once in a real browser at 1366 x 650: play the scene and the "He does" part with a real mouse, answer each question once right and once wrong, look at a few stills, and see no errors. Then run the My Body tests once at the end of the section, and `node tools/check-all.mjs`.
6. Update the table below: what is done, stand-in pictures, faults you know about. Push.
7. Say in the thread, in a few lines, what is new and what to look at. **Never publish.** `main` changes only when Kas says publish.

If usage runs out in the middle: the next session starts at the first line that isn't done.

## The sections

| # | Section | Lessons | State |
|---|---|---|---|
| 1 | **The moving person.** Cut the figure, its skeleton and muscles into pieces. The beats to pull, turn, slide and brush, with tags and the paper hand. "I did it" in place of the short pause. Real soft sounds: bell, drum, clap, water, heartbeat. "Another day" goes. Lesson 1 finished as the model | 1 | **done** 26 Dec, branch `claude/project-thread-d2tqka` |
| 2 | **Reception** | 2 to 6. Starts the new chapter `care` | **done** 26 Dec, branch `claude/project-thread-6g4n6i` |
| 3 | **Year 1, parts** | 7 to 11, with the side view | **done** 26 Dec, branch `claude/project-thread-39o0oc` |
| | **Fresh check of sections 1 to 3** | 1 to 11, every scene and question played | **done** 26 Dec, branch `claude/project-thread-w27a7j`. Section 4 starts here |
| 4 | **Year 1, senses** | 12 to 15 | **done** 26 Dec, branch `claude/project-thread-vdusqp` |
| 5 | **Year 2, growing and breathing** | 16, 18 to 21, and take out `facesmall`, `every`, `wrong` | **done** 26 Dec, branch `claude/project-thread-g49bps` |
| 6 | **Year 2, keeping well** | 22 to 26 | **done** 26 Dec, branch `claude/project-thread-ua9jlm` |
| | **Fresh check of sections 4 to 6** | 12 to 26, every scene and question played | **done** 26 Dec, branch `claude/project-thread-6lfb1r`. Section 7 starts here |
| 7 | **Year 3** | 27 to 30, 35, 37, 40 to 42, and take out `armbones`, `legbones`, bones `label`, muscles `back` | **done** 26 Dec, branch `claude/project-thread-96vemu`. Section 8 starts here |
| 8 | **Year 4** | 45, 46, 51, 52, 54, and take out food `label` and `check` | **done** 26 Dec, branch `claude/project-thread-2zun8t`. Section 9 starts here |
| 9 | **Years 5 and 6** | 58 to 60, 63, 67, 71 to 74 | **done** 26 Dec, branch `claude/project-thread-e5wgh0` |
| | **Fresh check of sections 7 to 9** | 27 to 74 where rebuilt, every scene and question played | **done** 26 Dec, branch `claude/project-thread-9upsp9`. Section 10 starts here |
| 10 | **Finish.** Old saves, the whole route played once from Reception to Year 6, the lessons that were kept checked again, Try this at home with He showed me, the review's seven faults, notes | all | **done** 26 Dec, branch `claude/project-thread-3sfltd`. **All ten sections are done. Not live: Kas says publish** |

Sections 1 and 7 are the biggest. If one is too big for a sitting, push what is done, write the exact next step here, and stop.

## Pictures

**All 29 of ChatGPT's pictures are in** (26 Dec): cut, in `art/`, and listed in `art/manifest.json`. No section needs a stand-in for them, and there is nothing to fetch from `chatgpt-art` unless a new request is made. The request list comes from `pictures.py`; ChatGPT's own notes are in `art-brief/inbox/notes.txt` on that branch.

Look at these five when you first use them:

| Sheet | What to check |
|---|---|
| `sheet-side` | the leg bones line up with the leg (lessons 7 to 11, Year 3) |
| `sheet-hands` | the grip fits round the cup |
| `sheet-drinks` | the pot's lid is too wide: start at 86% |
| `sheet-box` | the lid faces open side up, 452 px wide for a 414 px box |
| `sheet-hold-up` | the tent is 486 px wide and its poles 459 px |

**Section 3, two pictures that don't exist:** no baby holds a finger, so "another day" for the hand uses the child's hand and an older person's hand. The child's mouth shows no clear tongue, so "another day" there finds the teeth and the lips.

**Section 5, small changes from the plan:** in lesson 19 the baby's and the adult's photos go into the album by themselves, and he puts the child's photo between them. In lesson 21 the lungs get their name first and the yawn is shown, because both are asked later. The bottle of milk is drawn in code (`baby-bottle` in `grow.js`).

**Section 6, small changes from the plan:** the sleeper is the child, because only a child's bones grow. The "which two do I need" questions are sorts (in my bag or leave at home, must take or leave at home). A few teaching lines were added so that everything asked is shown first, such as "I breathe faster too." and "Dim light helps me get sleepy."

**Section 7, small changes from the plan:** on another day the stairs and the tiptoes use the grown-up from the side, because the child has no side view. The sunny football match is two questions, not one "choose two". `build` puts six bones in (hands and feet too), then asks the six names. The door for the chest muscles is seen from its edge.

**Section 8, small changes from the plan:** chewing is two pulls of the jaw (letting go closes it). "Which part did this?" and "Which tooth did it?" show one big picture with the answers as cards. In `brush` the hole never mends: he pulls the days back to before it, and the person says that a dentist mends holes. The drinks, and toothpaste, brush, spit, are taught in a short scene just before step 3.

**Section 9, small changes from the plan:** the heights in lesson 59 are the middle line of the UK charts for boys, rounded, 0 to 18 (`HEIGHT` in `ages.js`). Long lessons teach in two or three parts: the later part comes just before the step that asks it (`before`). In lesson 72 the arm is asked before the stairs, and the leg muscle is said but not drawn. In lesson 73 the cake comes first and the teeth and jars come before steps 2 and 3. In lesson 74 the vape, and sweets that may be medicine, are taught in a line each, because both are asked. Gran's tablets are shown on the table without Gran. The Grown-ups corner has "Teach it" and "Leave it out" for lesson 74: it must stay the last lesson in `care`, because leaving it out must not move any other.

**Section 10:**

- **Stand-ins:** none is left where a painting exists. Every loose thing drawn in code was looked at on one sheet: what is left is put together from the paintings, or is a simple sign (an arrow, a drop, a mark on a door). A lamp, a tap handle or a table drawn in code is meant to be.
- **Old saves** (`oldsaves.js`): the plan only asked that they load. But the route counts everything before his place as done, so a child half way through would never have met `useit`, `smelltaste`, `skin`, `light`, `fast`, `brush` or `platetotoe`. Now Carry on goes to the first lesson he has not had, and what he had stays done.
- **He showed me:** it is in My Body's own Grown-ups corner, saved with the program (`home`). Showing it in the Parent Report too would need `kit/curriculum.js` and `parent-report.html`: ask Kas first.
- **The whole route** was played by a script that presses only what can be seen, from an empty save: Reception to Year 2 and Years 3 and 4 at 1366 x 650, Years 5 and 6 at 1366 x 650 and 768 x 1024. It found one fault that stopped the page: a sorting question from another chapter in the daily Remember round. `tests/remember.cjs` now asks every lesson there.
- **The lessons that were kept** (26 of them) were looked at step by step on both sizes: the small corner body no longer covers a name, an apple or a drum, and the stomach has its picture beside the mouth.
- **The review's seven faults** are gone: food on the gums, shoe and spoon in the blood sort, senses in words only, touch asked as a hand, no food in what each part does, the 1.4 second pause, wrinkles too small.

## Kas: play these before publishing

1. **Listen to the sounds** on the Chromebook: https://claude.ai/artifact/QLjFKChjGVxPSLc8MGpQFG
2. Lesson 1, Big parts (Reception), from a fresh start: pulling, tapping, I did it.
3. Clean hands (Reception), Moving (Year 2), What if I had no bones? (Year 3), What each part does (Year 4), My whole life (Year 5), Medicines (Year 6).
4. The Grown-ups corner: Try this at home, and whether Medicines is taught or left out.

## Found by the fresh check: watch for these in new lessons

- **Nothing goes behind the bar at the top.** A person standing at full size has almost no room above the head. Before a jump use `{ stand: [0.5, 0.86] }` in a scene (`become` puts the size back, so say it again after one), and the view `meRoom` or `kidRoom` in a question. An arm straight up needs the same.
- **Look at the end of every move, not only the start.** From the side, a thing in the hand can be hidden by the hand: give it its own place with `side` in `THINGS`.
- **Every place that is truly the answer counts.** A child who taps the bottom teeth has found the teeth.
- **A wrong card must not show something true.** An empty plate for "still hungry" was also right after lunch.
- **His words come with what happens, not before it.** When food has to reach my mouth first, give the pull `late: 1500` (milliseconds), so "It is sour!" comes with the sour face.
- **The thing the clue talks about stays bright** in a tap question (`data-bright`): "Look where the feather is" needs a feather he can see.
- **All the answers are worded alike.** "On the cup" beside "the book" gave the answer away.
- **Five picture answers under a long question** ran under the strip at 1366 x 650. They now stand in one row there; look at any lesson with five or more.
- (7 to 9) Point at every part and say its name before a pull or question uses it (hip and shoulder were not).
- (7 to 9) Look at the pull tag with the paper hand on it: the hand can hide the word. Move the tag with `hang`.
- (7 to 9) A question picture must not show a different problem from the one asked (burnt skin while asking about eyes).
- (7 to 9) When the child is speaking, show the child (`enter: 'kid'`), not the adult figure.
- (7 to 9) Long questions with six cards push "Watch again" off a 1366x650 screen: shorten the question.

## Known faults

- The two hearts at rest (`weeks`) beat one after the other with a sound for each. Nobody has listened to them yet.
- On a tablet held upright, the wide rooms (`nights`, `medRoom`, `glassRoom`) fill the width but leave space above and below.
- `scenes.cjs` doesn't play the short scenes before a later step (`before`). Section 7's were played by hand.
- The heartbeat that speeds up and slows down in `moving` is made in code and nobody has listened to it yet.
- On a tablet held upright the family (`order`) is small, because four people stand side by side.
- While the person grows, one painting fades into the next, so a face looks a little soft half way between two ages. It never rests there by itself.
- The new sounds (`bird`, `phone`, and the bell heard through covered ears) are made in code and nobody has listened to them yet.
- In "Is the crisp salty?" the ring for the hand is on the hand that holds the crisp, so it sits away from the face.
- Running all the tests side by side can make one time out while a page loads (`reception.cjs` did once). Run that one again by itself.
- In step 2 of `mouth` the rings for lips, gums and teeth sit close together. The taps are told apart, but it looks busy.
- On a tablet held sideways the foot to label (`feet`, step 3) is small.
- With both arms high, the round end of the upper arm shows a little below the shoulder.
- `tests/scenes.cjs` plays every scene, so it takes several minutes. Run it in parts side by side: `PART=1/4 node scenes.cjs` to `PART=4/4`.
- On the baby's face the nose and mouth are close: a tap between them says "Tap again, in the middle of the part." It is not a miss.
