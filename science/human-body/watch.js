/* My Body – the new "Watch me" (watch.js): which ways of answering he has met, and what Ollie says while he shows one.
   Whoever has the paper hand has the turn (RULES.md §5, kit/turn.js). Ollie shows each WAY of answering once: the first
   time it comes up, wherever that is, and never again unless he is asked (tap Ollie) or a grown-up asks.
   In a scene he shows it inside the scene; everywhere else game.js runs it just before the puzzle (runDemo).

   A way is not a kind of question: tapping a part is the same thing to do whether the question is its name or its job.
   Ollie talks about himself, in lines of a few words, and never asks or tells the child anything while he has the hand. */
(function () {
  'use strict';
  const TAP = ['tap', 'jobTap', 'side', 'press', 'touch'], CARD = ['name', 'job', 'choose', 'missing', 'next', 'cause', 'plate'];
  const wayOf = (kind) => TAP.indexOf(kind) >= 0 ? 'tap' : CARD.indexOf(kind) >= 0 ? 'card' : kind === 'years' ? 'pull' : kind;
  // [what he is going to do, what he says as he does it]
  const DOING = {
    tap: ['I look for the part.', 'I tap it.'],
    card: ['I look at the picture.', 'I pick this one.'],
    name: ['I look at the part that glows.', 'I pick its name.'],
    label: ['I drag each name to its place.'],
    place: ['I put each part in its place.'],
    sort: ['I put each one with its group.'],
    order: ['I tap them in order, first to last.'],
    follow: ['I move it along, one part at a time.'],
    slide: ['I slide the circle along the line.'],
    wrong: ['I look at each name.', 'This one is wrong. I tap it.'],
    gap: ['I find the piece that fits.'],
    mixed: ['Some bones are in the wrong place.', 'I put them back.'],
    who: ['I listen to the clues.', 'I pick this one.'],
    brain: ['I tap the brain first.', 'Now I tap the part that moves.'],
    mend: ['I put each piece at its joint.'],
    years: ['I pull the years along.'],
    plate: ['I fill all three jars.'],
    feed: ['I pick the teeth.', 'Now I move the food along.'],
  };
  const doing = (kind) => DOING[kind] || DOING[wayOf(kind)] || ['I do this one.'];
  // How many beads: one for each thing he does.
  function beads(it) {
    if (it.labels && (it.kind === 'label' || it.kind === 'place')) return it.labels.length;
    if (it.kind === 'order') return it.seq.length;
    if (it.kind === 'sort' || it.kind === 'mixed' || it.kind === 'mend') return it.pieces.length;
    if (it.kind === 'years') return 1;
    if (it.kind === 'follow') return it.path.length - 1;
    if (it.kind === 'gap') return it.answers.length;
    if (it.kind === 'feed') return 5;
    if (it.kind === 'plate') return 3;
    return 2;
  }
  // The same puzzle again, as it was before it was put on the screen: Ollie's example is also the child's first go.
  function twin(x) {
    if (Array.isArray(x)) return x.map(twin);
    if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) { const o = {}; for (const k in x) o[k] = twin(x[k]); return o; }
    return x;
  }
  // every line, for the voice (tests/voice-lines.cjs)
  const LINES = [].concat(...Object.values(DOING), 'All done.', 'Here\u2019s a new puzzle.', 'Let\u2019s try a harder one.', 'Next stage!');
  window.BodyWatch = { wayOf, doing, beads, twin, LINES };
})();
