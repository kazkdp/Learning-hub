/* My Body – chapter: growing up (ch-growing.js). 4 stages, Year 2 to Year 5.
   Year 2 (National Curriculum, Animals including humans): "notice that animals, including humans, have offspring
   which grow into adults". Year 5: "describe the changes as humans develop to old age".
   Life stages only (Kas, 21 Dec 2026): puberty and reproduction are left out, and so is looking after a baby (care is
   taught elsewhere in the hub). The changes taught are only what the body does: bones grow, teeth change, and in
   old age the skin wrinkles and the bones and muscles get weaker.
   Stage ids never change (kit/curriculum.js "science/human-body/growing.html").
   Pictures: 'lifeStages' (in order, youngest on the left) and 'lifeMixed' (mixed up, for putting in order). */
(function () {
  'use strict';

  const LS = ['lifeStages'];
  const MIX = ['lifeMixed'];
  const THREE = ['baby', 'child', 'adult'];
  const L3 = ['lifeThree'];
  const ALL = ['baby', 'toddler', 'child', 'teenager', 'adult', 'olderAdult'];
  const ORDER = { ask: 'Put them in order, from the youngest to the oldest. Tap the words.', askFirst: 'Start with the youngest.', askHint: 'It is a little older.' };
  const ord = (path, n) => Object.assign({ k: 'order', path, n, views: MIX }, ORDER);

  const line3 = { k: 'order', path: THREE, n: 3, views: L3, build: true, ask: 'Who comes first? Tap the youngest first.', askFirst: 'Look for the smallest one.', askHint: 'It is a little older.' };

  const STAGES = [
    { id: 'grow', name: 'Babies grow up', short: 'Growing', band: 'y2', skill: 'Growing up', same: true,
      line: 'Every person starts as a baby. A baby grows into a child, and a child grows into an adult.',
      steps: [
        { note: '2 of them glow', mix: [{ k: 'tap', pool: THREE, n: 2, views: L3 }] },
        { note: 'Baby, child, adult', mix: [{ k: 'tap', pool: THREE, n: 0, views: L3 }, { k: 'choose', bank: 'grow', n: 2 }] },
      ] },
    { id: 'order', name: 'From baby to adult', short: 'In order', band: 'y2', skill: 'Growing up in order',
      line: 'Put the people in order: the youngest first, the oldest last.',
      steps: [
        // the pictures are the choices; each one stands on the line when it is tapped
        { note: '3 people', mix: [line3] },
        { note: '3 people, and what comes next', mix: [line3, { k: 'choose', bank: 'grow', n: 2 }] },
      ] },
    { id: 'stages', name: 'The stages of life', short: 'Life stages', band: 'y5', skill: 'The stages of a human life',
      line: 'People go through stages as they grow up and grow old: baby, toddler, child, teenager, adult and older adult.',
      steps: [
        // (no labels here: six people side by side are too small for six name tags on a phone)
        { note: 'Find them: 3 glow', mix: [{ k: 'tap', pool: ALL, n: 3, views: LS }] },
        { note: 'Name the stage; find it', mix: [{ k: 'name', pool: ALL, n: 3, views: LS }, { k: 'tap', pool: ALL, n: 0, views: LS }] },
        { note: 'All 6, in order', mix: [ord(ALL, 6), { k: 'choose', bank: 'next', n: 3 }] },
      ] },
    { id: 'changes', name: 'How the body changes', short: 'Changes', band: 'y5', skill: 'How the body changes with age', same: true,
      line: 'As a child grows, the bones grow longer and the baby teeth are replaced by adult teeth. In old age, the skin gets wrinkles, and the bones and muscles often get weaker.',
      steps: [
        { note: 'Growing', mix: [{ k: 'choose', bank: 'changes', n: 3 }] },
        { note: 'Growing and growing old', mix: [{ k: 'choose', bank: 'changes', n: 3 }, { k: 'choose', bank: 'next', n: 2 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    yes: O('Yes'), no: O('No'),
    longer: O('They grow longer.'), shorter: O('They get shorter.'), sameBones: O('They stay the same.'),
    adultTeeth: O('Adult teeth grow in their place.'), noTeeth: O('No more teeth grow.'), backAgain: O('The same baby teeth grow back.'),
    wrinkles: O('It gets wrinkles.'), green: O('It turns green.'), smoother: O('It gets thicker and smoother.'),
    weaker: O('weaker'), stronger: O('stronger'), longerOld: O('longer'),
  };
  const BANKS = {
    grow: [
      { q: 'What does a baby grow into?', prop: 'baby', a: 'child', opts: ['child', 'baby'], after: 'A baby grows into a child.' },
      { q: 'What does a child grow into?', prop: 'child', a: 'adult', opts: ['adult', 'baby'], after: 'A child grows into an adult.' },
      { q: 'Was every adult once a baby?', prop: 'adult', a: 'yes', opts: ['yes', 'no'], after: 'Every adult was once a baby.' },
    ],
    next: [
      { q: 'Which stage comes after being a child?', view: 'lifeStages', a: 'teenager', opts: ['teenager', 'toddler', 'baby'] },
      { q: 'Which stage comes after being a baby?', view: 'lifeStages', a: 'toddler', opts: ['toddler', 'adult', 'olderAdult'] },
      { q: 'Which stage comes after being an adult?', view: 'lifeStages', a: 'olderAdult', opts: ['olderAdult', 'teenager', 'child'] },
    ],
    changes: [
      { q: 'As a child grows, what happens to the bones?', view: 'lifeStages', a: 'longer', opts: ['longer', 'shorter', 'sameBones'] },
      { q: 'A child\u2019s baby teeth fall out. What happens next?', pic: '\uD83E\uDDB7', a: 'adultTeeth', opts: ['adultTeeth', 'noTeeth', 'backAgain'] },
      { q: 'In old age, what often happens to the skin?', view: 'lifeStages', glow: ['olderAdult'], a: 'wrinkles', opts: ['wrinkles', 'green', 'smoother'] },
      { q: 'In old age, the bones and muscles often get…', view: 'lifeStages', glow: ['olderAdult'], a: 'weaker', opts: ['weaker', 'stronger', 'longerOld'] },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.growing = {
    id: 'growing', title: 'Growing up', short: 'Growing', emoji: '\uD83C\uDF31', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Growing-up expert', expertLine: 'You know the stages of a life, from a baby to an older adult, and how the body changes.' },
  };
})();
