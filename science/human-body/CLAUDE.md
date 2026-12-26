# My Body handover

How `science/human-body.html` and this directory work, and why. The hub's ladder (`kit/ladder.js`) and other games are not changed for it.

## Who decides what (Kas, 22 Dec 2026)

- **The ladder decides when he moves on**, as in every other app. Its two ways past a stage are on for every stage: a stage he is stuck on steps aside (`sidetrackable`), and two right in a row can bring a try at a harder one. `practice.js` (`mayTry`) only waits until he is past a stage's easiest step, because two right with two parts glowing can be luck.
- **My Body decides what he sees.** A new stage's scene always plays first, also before a harder one. One miss never moves him down. Don't add a second placement or scoring system here: if the ladder's rule is wrong, improve it for every app.
- **`route.js` decides which chapter comes next:** lowest school year first, up to three stages of one chapter at a time, a stuck chapter rests until the day after tomorrow, and a game waits for what the other chapters teach (`after`).
- 🔒 **No topic list for the child.** A grown-up chooses a topic, or the start year, in the press-and-hold panel on the front page.

## Try this at home

The Grown-ups corner on the front page has one card for each topic: the home tip (`kit/curriculum.js`) of the last lesson he finished, with a **He showed me** tick (`homeTips` in `game.js`).

## Teaching, Watch me and turns

- The figure talks about its own body ("This is my knee."). Ollie does Watch me, and talks only about himself. One of them talks at a time.
- Sand card: telling. Sage card with the paper hand: asking, his turn.
- `watch.js`: Ollie shows each WAY of answering once (tap, pick a card, put names on…), the first time it comes up, inside the scene if there is one. The ways he has met are kept with the program (`ways`). His first go is Ollie's example again: no star, no record. A tap on Ollie in the corner shows one again, then the same puzzle comes back.
- Help steps up: a clue, then a glow, then the paper hand does it with him.

## The rebuild (26 Dec 2026)

The lessons were rebuilt from `plan/`, Reception to Year 6. To change one, start with `plan/PLAN.md` (what is done, what comes next, Years 7 to 9) and `plan/HOW-LESSONS-RUN.md`. New here: `person.js` (the paper person that moves), `hands.js` (pull, slide, turn, brush), `sounds.js`, `face.js` (faces that move), `wash.js` (washing hands), `mend.js` (the paper person in pieces), `grow.js` (one person from baby to adult, and a family), `breath.js` (breathing in and out), `close.js` (hands, feet and a mouth that move, close up), `sense.js` (the senses and the mystery box), `well.js` (food's jobs, running, germs and sleep), `moving.js` (tools for drawings that move), `frame.js` (skeleton, joints and big muscles at work), `light.js` (lamp, torch and the Sun), `plate.js` (the plate and its three jars), `eat.js` (food’s journey close up, teeth at work, brushing), `ages.js` (my whole life, marks on a door, a lens that ages), `blood.js` (what blood carries, plate to toe), `weeks.js` (weeks, nights and years; medicines and things that harm), the chapter `care` (`ch-care.js`, `scenes-care.js`), `oldsaves.js` (progress from before the rebuild), `tests/hands.cjs` and `tests/reception.cjs`. "I did it" has no timer: he moves his own body for as long as he likes.

## Only movement that teaches (Kas, 26 Dec 2026)

- 🔒 Every movement shows something, and every tap or pull teaches something. "Clicking for the sake of clicking is not a thing we should do." If it could go and he would learn just as much, it goes.
- The six rules, and what comes out of each lesson: `plan/MOVE-THE-LESSONS.md`. They hold for every new lesson too, Years 7 to 9 included, and win over an older plan or lesson file that asks for more movement.

## The person who bends (`soft.js`, 26 Dec 2026)

- 🔒 Kas: "Simple, slow, tiny movements that add so much more." This is how every person moves from now on. `person.js` turned stiff pieces cut from a painting, which showed as rings at the joints and a shoulder that nothing moved with.
- A view with `Soft` at the end is the same view as one whole painting with a net over it: `meSoft`, `kidSoft`, `kidRoomSoft`, `babeSoft`, `elderSoft`, `threeSoft`. It takes the same numbers, moves, pulls, points and things to hold as the view without `Soft`, so a lesson moves over by naming that view, in its scene and in its questions. **Lesson 1 (`big`) is the example.** Every front-facing person in Reception to Year 6 has moved over, and so have the whole skeleton and the whole muscles when they are only named (`boneMeSoft`, `muscleMeSoft`). How to move one: `plan/MOVE-THE-LESSONS.md`.
- In a drawing of your own: `BodyPerson.svg(who, layers, set, true)`. Every front-facing person has a painting (`body`, `child`, `toddler`, `baby`, `teen`, `grown`, `older`), and `bones` and `muscles` lie over the body; `BodyPerson.of(el).layer('bones', 0 to 1)` fades them in.
- Still stiff pieces: the side view (`side`), `chairKid`, the close-ups, and any drawing that takes the pieces apart or fixes things to one piece (`breath.js`, `blood.js`, `grow.js`, `mend.js`, `light.js`, `weeks.js`, `well.js`, `frame.js`). The stiff person is also what shows before the painting has loaded and where WebGL is missing. In Safari a person with other things round them (`babeSoft`, `threeSoft`) stays in pieces too.
- The nets: `art-brief/soft-net.py` makes `soft-art.js` and `art/soft/` from `art-brief/arms-out/`. Run it again after changing a painting, then look at every person with an arm up, a leg out and the head tipped.

## Pressing and answering (Kas, 23 Dec 2026)

- 🔒 Answers and buttons are thick sand or sage keys that go down with a small knock; never a different colour for each answer. A dragged piece clicks into a place cut into the page. A part to choose on the picture has a raised card ring.
- 🔒 How it went is on the strip along the bottom: yellow, "Have another look." and a clue with **Try again**; green, a tick and **Next**. Its place is always kept free. He may press another answer without pressing Try again, and it moves on by itself after five seconds.
- `feel.js` has the sounds and the strip; `#tip` sits on the strip, so anything written there shows on it. The looks are at the end of `paper.css`.

## Fair answers

- `choiceAt` in `game.js`: a tap just beside the right part counts, a tap just over its edge asks him to tap again, and only a clear tap on another part is a miss. Empty, cancelled and too-close drops are neutral. `kit/guard.js` holds back rushed taps.
- `pacing.js`: being slow is never a mistake. The names are read once after five quiet seconds, the choices pulse at ten, and a clue comes about twelve seconds later. A harder one gives twice as long.
- `practice.js` remembers each part by itself, asks the shaky ones sooner, and keeps the parts he got right in a puzzle with one miss.

## Words and voice

- Everything said is a whole line of 12 words or fewer a sentence, so that it can be recorded (`VOICE.md`). After changing any words run `node science/human-body/tests/voice-lines.cjs`, which writes `tools/voice-lines/human-body.json`, then `node tools/check-voice.mjs`.

## Saved progress

Keep stage ids as they are. The chapter save adds `practice` (part history) and `returnTo`; the program setting holds `startAt`, `last`, `from`, `topic`, `topicYear`, `remembered`, `layers`, `ways`, `leaveOut` and `home` (the days a grown-up ticked "He showed me"). Saves without them still load.

**Saves from before the rebuild** (`oldsaves.js`): a chapter save without `rebuilt` is brought over once. What he finished stays finished by lesson id (`metBefore`), and his place is the first lesson he has never had. For him, the finished lessons then come first in the chapter. `seen` is emptied, so every scene plays before its questions, and the daily Remember round asks only about lessons whose scene he has seen. `skipped` tells the Parent Report which lessons are still to come.

## Checking future edits

From the repository root run `node --test science/human-body/tests/practice.cjs science/human-body/tests/oldsaves.cjs`. Serve the hub with `python3 -m http.server 8765 --bind 127.0.0.1`, then run these (they can run at the same time):

```sh
node science/human-body/tests/play.cjs
node science/human-body/tests/scenes.cjs
node science/human-body/tests/formats.cjs
node science/human-body/tests/render.cjs
node science/human-body/tests/watch.cjs
node science/human-body/tests/hands.cjs
node science/human-body/tests/reception.cjs
node science/human-body/tests/oldsaves.cjs browser
node science/human-body/tests/remember.cjs
node science/human-body/tests/voice-lines.cjs --check
```

For a change to a few lessons, play only those: `node science/human-body/tests/reception.cjs sleep weeks` and `ONLY=sleep,weeks node science/human-body/tests/scenes.cjs` (Kas, 26 Dec 2026).

Set `CHROMIUM` if the browser is not at `/usr/bin/chromium`. The tests use made-up progress and silent speech, and open the later years only inside their own browser. Listen on a real device to judge the voice and the pace.
