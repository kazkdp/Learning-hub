# How the rebuilt My Body lessons run

**Changed 26 Dec 2026:** only movement that teaches, and nothing done twice for the sake of it. The rules are in `MOVE-THE-LESSONS.md` and win over anything below.

For Claude, building from the lesson plans in this folder. What is done and what comes next: `PLAN.md`. Kas agreed the plan on 26 Dec 2026: https://claude.ai/artifact/V4bqSR3RZifJaRFSSQkWWa. It takes over from the older rule that My Body leaves out healthy habits: the basics are here, and the detail goes in two later apps, Self-care and Food.

## Every lesson

1. **Show.** The person says and does it. Under 30 seconds, one new thing at a time.
2. **He does.** The table called "He does". Nothing is marked. What he moves is the real cause: the arm rises exactly as far as he pulls. It is never a button that plays a film.
3. **Your body.** Where a lesson has it: the line is said, then a big key says **I did it**. No timer. Every older "Bend your knees!" has it too.
4. **Questions.** Three steps, mixed and repeated by the hub's ladder. A right answer makes the thing happen in the picture. A wrong one goes back, with the clue written beside it.
5. **Another day.** When the ladder or the daily round brings the lesson back as a review, it uses only the "Another day" goes, with new pictures.

He knows it when he can find it, say what it does, find it on another person and do it another day, without help. He is never stuck: the ladder steps a hard lesson aside.

## Rules for every line and question

- Use the words in the plan exactly. 12 words or fewer a sentence. The person speaks about their own body; Ollie does Watch me.
- Everything can be heard, and done without reading or speaking.
- Anything he pulls, turns or drags carries a paper tag with that word on it, and the paper hand shows it once. He can also tap it, or use the keyboard.
- Choices are shuffled. Every wrong choice is really offered. Pictures in one question are the same size and kind, so the answer never stands out.
- He can be early, late or rough: a pull stays where he leaves it, and a stop zone is generous.
- Every sound starts soft and lasts under two seconds. Nothing flashes. Dark only comes when he turns it down.
- No calm mode: only the device's own reduce motion setting is followed: the same lesson with no bounce, sway or camera travel (`BodyPerson.lessMotion()`).
- No food is good, bad, healthy, unhealthy or junk. Nothing about weight or looks.
- Laptop, Chromebook and tablet sizes. No phones (Kas, 25 Dec 2026).

- **Teach first.** A question never uses a word or an idea that no Show, He does or earlier lesson has given him.
- **Another day** goes always offer wrong choices too. Where the plan says "the same questions" or "the same clues", keep the wrong choices of the step it repeats.
- A choice that means *skin* is a picture of a bare arm with a feather on it, never a hand, so it can't be mixed up with hands.
- A go that uses sound also shows it (the heart moves, rings leave the bell), so it works with the sound off. Only "what do I hear with" needs the sound itself.
- Two or more science words that are new come a few at a time: show a step's words just before that step.

## The moving person

- It is built (section 1): `person.js` moves it, `art-brief/cut-person.py` cuts it, `person-art.js` and `art/person/` are what comes out. The head of `person.js` lists the numbers. The pictures are `me` (the grown-up, with the taps and labels of `front`; its bones and muscles are layers in the same place) and `kid` (the child).
- **A new person** (`person-child` and the other ages): put its picture in, add its joints to `PEOPLE` in `cut-person.py`, run it, and give it a picture at the end of `person.js`. Standing still it is exactly the painting; the cut edges show only while a joint is bent.
- **A new move** (kick, clap, jump) is one line in `MOVES`; something new to pull is one line in `PULLS`.
- A front view can lift, wave, squat, tip and dance. Walking, running, kicking, sitting down and steps need the side view (`sheet-side`).
- One small set of numbers is the truth (the angles, breath, years, weeks), and everything is drawn from it each frame, as in `science/living-things/HOW-TO-BUILD-A-LESSON.md` section 1. Copy the way that moves. **Never import from or edit Living Things' files:** another AI is working there.
- **Growing:** the six ages have the same pose and joints. Between two ages, both people's pieces are stretched to the size in between and blended piece by piece, so nobody is swapped for somebody else.
- Until a picture has arrived, use a plain paper shape of the same name and size, and list it in `PLAN.md`. A missing picture never stops a section.

## The beats and questions, ready to use

Lesson 1 (`big`) is the model: its scene in `scenes.js`, its questions in `ch-outside.js`.

- **He does:** `{ pull }` for the person, `{ slide }`, `{ twist }` and `{ brush }` for things on the page (top of `scenes.js`, `theatre.js` "his hand moves it", `hands.js`). Something else can follow his hand: `drives: 'name'`, with the function in `Theatre.drives`. `rub` is a picture that goes away only where he brushes (foam, mud, messy hair).
- **Your body:** `{ move: 'Now you. …', does: 'lift' }` says it, does it too, and waits for **I did it**.
- **Questions:** `goes: [{ id, with, ask, clue, do, then }]` in a `tap` puzzle writes one out in the plan's words. `another: [ … ]` on the stage holds its goes for another day: reviews, warm-ups of an earlier stage and the daily round then use only those.
- **Sounds:** `BodySounds.play('bell' | 'drum' | 'clap' | 'water' | 'heartbeat' | 'stamp')`, and `BodySounds.level('water', 0 to 1)` for a tap.

**Added in section 2** (models: `scenes.js` `face`, `name`, `useit`; `scenes-care.js`):

- **More people:** pictures `me`, `kid`, `babe`, `elder`, `chairKid`, `seated`, and `three` (elder, me and baby together). `{ guest }` brings somebody in beside the speaker; `{ does, who, say }` makes one of them move.
- **Faces that move** (`face.js`, cut by `cut-face.py`): `myFace`, `kidFace`, `babeFace`, `elderFace`. They blink, shut their eyes, open and chew, and the hair can be brushed.
- **Washing hands** (`wash.js`): tap, pump, soap, foam, towel, a lens with dots, mud and paint, all from one set of numbers. Views `wash…` are the questions' pictures, and the step cards come from there too. Reuse it for `germs`.
- **Pulls:** `kickBall`, `handsIn`, `down`, `tipGlass`, `bite` (`bite: 1` to `3`), `standUp`. A pull can also be a function. **Moves:** `sit`, `tummy`, `muddy`, kick, clap and jump.
- **Questions:** a go can have its own `view` and `pic`; a bank question can have `do`, and `look: 'find'` with `names`. Two choices show as two big pictures.
- **A chapter where the figure wears shorts** goes in `PLAIN` in `game.js`.

**Added in section 3** (models: `scenes.js` `more`, `handsfeet`, `feet`; `ch-outside.js` `label`):

- **From the side:** the person `side` bends an arm or a leg, swings an arm and walks. One number, `walk`, drives the whole walk (0 to 4.3, one step each), with `prints` for footprints in the sand. Pulls: `bendArm`, `bendLeg`, `swingArm`, `walk`. Moves: `elbows`, `knees`, `swing`, `cupUp`.
- **Close-ups that move** (`close.js`, cut by `cut-close.py`): `myHand`, `myPalm`, `grip`, `gripSlip`, `myFoot`, `youngHand`, `oldHand`, `mouthChild` and three footprints. Pulls: `liftCup`, `thumbRound`, `liftHeld`, `turnOver`, `footDown`, `footPush`. Reuse the hand and the foot for `skin` and Year 3.
- **`{ stand: [across, size], tall }`** moves the speaker, or makes it smaller, with its feet on the same ground. Use it before a walk or a wide swing.
- **Labels:** `moves: true` makes up to three named parts move once the picture is labelled. `all: true` keeps every name in a review instead of three.
- **`touch` with `act`:** he taps the thing, then it moves. Until section 3 the tap was left out by mistake.

**Added in section 4** (models: `scenes.js` `senses`, `smelltaste`, `skin`, `scenes`):

- **The senses** (`sense.js`): the grown-up's face with one thing beside it (ball, bell, drum, kite, wall and bird, bag and phone, rainbow, soup, door, orange, lolly) or the mystery box, all from one set of numbers. Views `sense…` and `box…` are the questions' pictures. `feelHand` is a hand that feels things. Pulls: `lids`, `ribbon`, `cover`, `lidUp`, `lidBack`, `shakeBox`, `handIn`, `lidOff`, `touch`, and one that brings food to the tongue.
- **The grown-up's face** can also put its tongue out, lick, smile and look sour (`cut-face.py`).
- **`body: 'no'`** on a pull: the whole figure moves beside the close-up. **`does`** on a brush beat: what the figure does afterwards. **`own: 'feel'`**: rings spread where the feather touches.
- **What the question is about stays bright** in a tap question: `data-bright="x y w h"` in the picture, or `"all"` (`paper.js`). Use it whenever the clue is not one of the parts to tap.
- **`BodySounds.play(name, loud)`**: 0 to 1, for a sound heard through covered ears.
- **Picture answers** for words that are not a part: `OPTS` in `ch-outside.js`. Give a `crop`, so that all the cards are the same size. Skin is always a bare arm with a feather, never a hand.
- A question of two or three sentences is said one sentence at a time.

**Added in section 5** (models: `scenes.js` `back`, `missing`, `grow`, `order`, `air`):

- **A new file with its own moving picture** joins with `BodyPerson.more.push(find)`: `find(el)` gives back its control, made with `BodyPerson.numbers`. Then `does`, `pull` and a question's `do` work on it. If a person (`.person`) is drawn inside it, add its class to the first line of `of` in `person.js`.
- **What shows before the first move must be right in the drawing itself.** A close-up is on the page before its numbers are set.
- **Turning over** (`meTurn`): pull `turnRound` or `turnFront`, then `become: 'back'`.
- **The paper person in pieces** (`mend.js`), and the game kind `mend`: `{ k: 'mend', kinds: ['arm', 'leg', 'hand', 'foot'], view: 'mendMe' or 'mendKid' }`. Pull `dance`: the whole person dances with his hand.
- **A person of any age** (`grow.js`): `growing` and `flipBook` with the number `years` (0 to 20); the painted toddler, teenager and adult are cut into pieces like the others (`person-art.js`: `toddler`, `teen`, `grown`). Puzzle kind `years`: he stops the ribbon at the child. `family` has a pull, `bring`, that takes a thing to the right person.
- **Breathing** (`breath.js`): one number, `air`, fills the lungs, lifts the chest and moves the blue air. Pulls `airIn`, `airOut`, `breathe`. Use it for lessons 24, 26 and 67. `asleepBreath` is someone asleep, breathing.
- **An order puzzle** can have its own pictures: `pics: { baby: 'person-baby', … }`.

**Added in section 6** (models: `scenes-care.js` `needs` to `sleep`; all in `well.js`):

- **`BodyPerson.EXTRA`**: a file can give a person something extra (a graze, body lights, a sneeze) without changing `person.js`.
- **Food and its jobs:** pull `feed` with `food` and `gives` (`energy`, `mend` or `well`). Moves `grazed`, `mended`, `lit`. Reuse for `plate` and `platetotoe`.
- **Moving:** `runner`, `runnerFast`, `runnerRests`. Pulls `run`, `slow`; moves `runNow`, `march`, `calm`. The heart follows a little behind the legs. Reuse for lesson 67.
- **Germs:** `germsRoom` and its other views. Pulls `toHandle`, `toApple`, `toTap`; moves `sneeze`, `tissue`, `binIt`, `washIt`, `eatClean`.
- **Sleep:** `sleepRoom` and its other views, all from the number `night` (0 to 3). Pulls `moonIn`, `nightOn`, `sunUp`.
- **`late`** on a pull: how long until the person's words come (food first, then "Energy!").
- **A path for a pull must keep moving all the way along.** If it stays in one place for part of the way, his hand gets stuck there.
- **`tests/reception.cjs` also plays `sort` questions**: one piece on the wrong mat, then every piece right. `tests/voice-lines.cjs` reads a sort kept for another day.

**Added in section 7** (models: `scenes-y34.js` `jobs`, `feel`, `joints`, `build`, muscles `label`, `light`; `scenes-care.js` `suncare`, `plate`):

- `moving.js` (`BodyMoving`): the tools for a drawing with numbers that move (`wrap`, `add`, `ready`). Use `ready` so that a picture is true to its numbers before anything moves.
- `frame.js`: the body with and without its frame, the tent, umbrella and door, a skull and ribs that close, joints, and the big muscles at work. `light.js`: the lamp and torch room, the den, the beach. `plate.js`: the plate and three jars.
- `before: { 1: { beats, end } }` on a scene: a short scene played once, just before the first question of that step. Use it when a later step asks something new.
- `clues` on a question set: a lesson's own clue for each part on the first miss. `dance: true`: the finished skeleton dances. Kind `plate`: a food for each jar.
- `data-bright="all"` round a drawing keeps the whole picture bright in a question.
- On a tablet held upright a wide picture in a scene now fills the page's width.

**Added in section 8** (models: `scenes-y34.js` food `place`, `jobs`; teeth `jobs`, `food`, `brush`):

- `eat.js`: chewing, swallowing, the stomach, both intestines, the toilet, the teeth at work, and a tooth over many days.
- `rest: false` on a pull, with `K.base` in its `after`: what he did stays done (the soup stays soup).
- `names` on a `place` question: the part's name is hung on it once it is in. Without it, a part put back has no name.
- After a `tap` in a scene, add `{ clear: true }` before the next thing, or the green ring stays on the old answer.
- Hang a pull's tag away from the paper hand (above it, not below), or the hand covers the word.

**Added in section 9** (models: `scenes-y56.js` `fast`, `changes`, `platetotoe`; `scenes-care.js` `weeks`, `habits`, `medicines`):

- `ages.js`: six people, a door with real marks, a lens that ages with me. `blood.js`: a map of me with a round window, for blood and food. `weeks.js`: weeks, nights and years on a ribbon he pulls.
- A pull along a ribbon: hang its tag to the left (`hang: [-1.4, -0.2]`), so it never covers the weeks or the names.
- Leave about 90 units of empty room above a room's tallest thing (`box`), or the question card covers it in the scene.
- `add(cls, control, true)` in `moving.js`: for a picture with other moving pictures inside it.
- Four or more pictures to put in order: keep the question on one or two lines, or the cards run under the strip at 1366 x 650.
- The pictures of every room in a scene are now fetched when it starts.

## Watch for these in new lessons (found by the fresh checks)

- **Nothing goes behind the bar at the top.** A person standing at full size has almost no room above the head. Before a jump use `{ stand: [0.5, 0.86] }` in a scene (`become` puts the size back, so say it again after one), and the view `meRoom` or `kidRoom` in a question. An arm straight up needs the same.
- **Look at the end of every move, not only the start.** From the side, a thing in the hand can be hidden by the hand: give it its own place with `side` in `THINGS`.
- **Every place that is truly the answer counts.** A child who taps the bottom teeth has found the teeth.
- **A wrong card must not show something true.** An empty plate for "still hungry" was also right after lunch.
- **His words come with what happens, not before it.** When food has to reach my mouth first, give the pull `late: 1500` (milliseconds), so "It is sour!" comes with the sour face.
- **The thing the clue talks about stays bright** in a tap question (`data-bright`): "Look where the feather is" needs a feather he can see.
- **All the answers are worded alike.** "On the cup" beside "the book" gave the answer away.
- **Five picture answers under a long question** ran under the strip at 1366 x 650. They now stand in one row there; look at any lesson with five or more.
- Point at every part and say its name before a pull or question uses it (hip and shoulder were not).
- Look at the pull tag with the paper hand on it: the hand can hide the word. Move the tag with `hang`.
- A question picture must not show a different problem from the one asked (burnt skin while asking about eyes).
- When the child is speaking, show the child (`enter: 'kid'`), not the adult figure.
- Long questions with six cards push "Watch again" off a 1366x650 screen: shorten the question.

## How it fits the app

- New scenes stay in the scene lists that `theatre.js` plays. The person and the pulls are new beats in it. Questions use the kinds that `game.js` and `games.js` already have wherever they fit (tap, name, jobTap, choose, sort, order, place, label, press).
- **Stage ids never change.** A rebuilt lesson keeps its id. The nine that go leave the route but their ids are never used again: `facesmall`, `every`, `wrong` (outside), `armbones`, `legbones`, `label` (bones), `back` (muscles), `label`, `check` (food). Old saves that hold them must still load. Look for each id in every `after` list, `games.js`, `practice.js`, `remembers.js` and the tests.
- **New ids:**

| Chapter | New stages |
|---|---|
| Outside (`ch-outside.js`) | `useit`, `smelltaste`, `skin`. `scenes` moves to Year 1, after `skin` |
| Keeping my body well (new: `ch-care.js`, id `care`) | `cleanhands`, `foodwater` (Reception) · `needs`, `foodjobs`, `moving`, `germs`, `sleep` (Year 2) · `suncare`, `plate` (Year 3) · `weeks`, `habits`, `medicines` (Year 6) |
| Seeing and hearing | `light` (Year 3) |
| Teeth | `brush` (Year 4) |
| Growing up | `fast` (Year 5) |
| Heart | `platetotoe` (Year 6) |

- Bones order: `jobs`, `feel`, `build`, `joints`, `animals`, `gameMixed`. `care` goes after `growing` in `route.js`. Order inside a year follows the lesson numbers as closely as the route's rules allow.
- Each section registers its own stages in `kit/curriculum.js` with a home tip (the "At home" line). Kas's yes to this plan covers My Body's lines there and nothing else in `kit/`. Add the three goals the map doesn't have: Reception managing own needs, Year 2 exercise, food and hygiene, Year 6 diet, exercise, drugs and lifestyle.
- **Voice:** no recording for now. New lines use the device's voice. Keep `VOICE-TO-RECORD.md` up to date with the repo's own tool.

## Facts to keep right

- Hands: soap and running water. Teeth: twice a day for about two minutes, spit and don't rinse, a grown-up helps ([NHS](https://www.nhs.uk/live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/)).
- Growing: about 25 cm in the first year, 12 cm in the second and 8 cm in the third ([Infant and Toddler Forum](https://infantandtoddlerforum.org/media/upload/pdf-downloads/3.1_Growth_and_its_Measurement.pdf)). For older ages read the middle line of the [UK-WHO charts](https://www.rcpch.ac.uk/resources/uk-who-growth-charts-2-18-years) before building lesson 59. That hasn't been done yet.
- Food words: the [National Autistic Society](https://www.autism.org.uk/advice-and-guidance/topics/behaviour/eating/all-audiences) says not to sort foods into healthy and unhealthy, or good and bad.
