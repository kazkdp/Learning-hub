/* My Body – chapter: growing up (ch-growing.js). 4 stages, Year 2 to Year 5.
   Year 2 (National Curriculum, Animals including humans): "notice that animals, including humans, have offspring
   which grow into adults". Year 5: "describe the changes as humans develop to old age".
   Life stages only (Kas, 21 Dec 2026): puberty and reproduction are left out, and so is looking after a baby (care is
   taught elsewhere in the hub). The changes taught are only what the body does: bones grow, teeth change, and in
   old age the skin wrinkles and the bones and muscles get weaker.
   Stage ids never change (kit/curriculum.js "science/human-body/growing.html").
   Pictures: 'lifeStages' and 'lifeFour' (in order, youngest on the left); grow.js for Year 2. */
(function () {
  'use strict';

  const LS = ['lifeStages'];
  const THREE = ['baby', 'child', 'adult'], FOUR = ['baby', 'toddler', 'child', 'adult'];
  const ALL = ['baby', 'toddler', 'child', 'teenager', 'adult', 'olderAdult'];
  // The pictures are the cards; each person stands in its place on the line when it is tapped.
  const line6 = (n) => ({ k: 'order', path: ALL, n, views: LS, build: true, ask: 'Put them in order. Tap the youngest first.', askFirst: 'Look for the youngest one.', askHint: 'It is a little older.' });

  /* Year 2 (rebuilt 26 Dec 2026, plan/): one person grows from a baby to an adult (grow.js), and a family shows what each can do. */
  const PEOPLE = { baby: 'person-baby', toddler: 'person-toddler', child: 'person-child', adult: 'person-adult' }, OTHERS = { baby: 'baby', toddler: 'toddler', child: 'child', adult: 'adult' };
  const LITTLE = 'A toddler is between a baby and a child.';
  const line = (path, views, pics, askHint) => ({ k: 'order', path, n: path.length, views, pics, build: true, ask: 'Who comes first? Tap the youngest first.', askFirst: 'Start with the smallest.', askHint });
  const who = (id, wrong, ask, clue, act, then) => ({ id, view: 'family', with: wrong, ask, clue, do: act, then });
  const MILK = who('baby', ['child'], 'Who drinks only milk?', 'The youngest one drinks only milk.', 'milk', 'The baby drinks only milk.');
  const CAR = who('adult', ['child', 'toddler'], 'Who drives the car?', 'You must be grown up.', 'drive', 'The adult drives the car.');
  const WALK = who('toddler', ['child', 'adult'], 'Who is learning to walk?', 'They are only a little older than a baby.', 'walk', 'The toddler is learning to walk.');
  const CARE = who('adult', ['toddler', 'child'], 'Who looks after the baby?', 'It has to be a grown-up.', 'hold', 'The adult looks after the baby.');

  const STAGES = [
    { id: 'grow', name: 'Babies grow up', short: 'Growing', band: 'y2', skill: 'Growing up', same: true,
      line: 'I was a baby. Then I was a child. Now I am an adult. I grew little by little.',
      steps: [
        { note: 'Before and next: 2 pictures', mix: [{ k: 'choose', bank: 'grow' }] },
        { note: 'Pull the years; was the adult a baby?', mix: [{ k: 'years', from: [0, 20] }, { k: 'choose', bank: 'once' }] },
        { note: 'Which photo is missing?', mix: [{ k: 'choose', bank: 'between' }] },
      ],
      another: [{ k: 'choose', bank: 'growDay' }] },
    { id: 'order', name: 'From baby to adult', short: 'In order', band: 'y2', skill: 'Growing up in order', same: true,
      line: 'A baby drinks milk. A toddler learns to walk. A child learns to read. An adult can drive a car.',
      steps: [
        // the pictures are the choices; each one stands on the line when it is tapped
        { note: '3 people in order; who drinks milk?', mix: [line(THREE, ['growThree'], PEOPLE, 'A child is between a baby and an adult.'), { k: 'tap', goes: [MILK] }] },
        { note: '4 people in order; who can do it?', mix: [line(FOUR, ['growFour'], PEOPLE, LITTLE), { k: 'tap', goes: [CAR, WALK] }] },
        { note: 'Who looks after the baby? One year older', mix: [{ k: 'tap', goes: [CARE] }, { k: 'choose', bank: 'older' }] },
      ],
      // another day: a different family
      another: [line(FOUR, ['lifeFour'], OTHERS, LITTLE), { k: 'tap', goes: [MILK, CAR, WALK, CARE].map((g) => ({ ...g, view: 'lifeFour', do: undefined })) }] },
    { id: 'stages', name: 'The stages of life', short: 'Life stages', band: 'y5', skill: 'The stages of a human life',
      line: 'I go through stages: baby, toddler, child, teenager, adult, then older adult.',
      steps: [
        // (no labels here: six people side by side are too small for six name tags)
        { note: 'Find them: 3 glow', mix: [{ k: 'tap', pool: ALL, n: 3, views: LS }] },
        { note: 'Find them: all 6', mix: [{ k: 'tap', pool: ALL, n: 0, views: LS }, line6(4)] },
        { note: 'All 6, in order', mix: [line6(6), { k: 'slide', pool: ALL }] },
      ] },
    { id: 'changes', name: 'How my body changes', short: 'Changes', band: 'y5', skill: 'How the body changes with age',
      line: 'Growing up: my bones get longer and I get adult teeth. Growing old: my skin wrinkles, and muscles and bones often get weaker.',
      steps: [
        { note: 'Slide along my life', mix: [{ k: 'slide', pool: ALL }] },
        { note: 'Growing up or growing old? 3 pieces', mix: [{ k: 'sort', bank: 'age', n: 3 }, { k: 'slide', pool: ALL }] },
        { note: 'Sort 4; what changes', mix: [{ k: 'sort', bank: 'age', n: 4 }, { k: 'choose', bank: 'changes', n: 2 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic }), P = (word, prop) => ({ word, prop });
  const OPTS = {
    yes: O('Yes'), no: O('No'),
    aBaby: P('baby', 'person-baby'), aToddler: P('toddler', 'person-toddler'), aChild: P('child', 'person-child'), anAdult: P('adult', 'person-adult'), anOlder: P('older adult', 'person-older'), aPuppy: P('puppy', 'dog'),
    cardBaby: P('baby', 'baby'), cardChild: P('child', 'child'), cardAdult: P('adult', 'adult'),
    longerBones: { word: 'They get longer.', prop: 'bones-longer' }, shorterBones: { word: 'They get shorter.', prop: 'bones-shorter' },
    adultTeeth: { word: 'adult teeth', prop: 'teeth-adult' }, noTeeth: { word: 'no more teeth', prop: 'teeth-none' },
    oldSkin: { word: 'It gets wrinkles.', prop: 'hand-old' }, youngSkin: { word: 'It gets smoother.', prop: 'hand-young' },
    weaker: { word: 'They often get weaker.', prop: 'muscle-weak' }, stronger: { word: 'They get stronger.', prop: 'muscle-strong' },
  };
  const BANKS = {
    grow: [
      { q: 'What was this child before?', prop: 'photo-child', a: 'aBaby', opts: ['aBaby', 'anAdult'], tip: 'Before means younger.', after: 'This child was a baby before.' },
      { q: 'What will this child grow into?', prop: 'photo-child', a: 'anAdult', opts: ['anAdult', 'aBaby'], tip: 'People grow bigger, not smaller.', after: 'A child grows into an adult.' },
      { q: 'What will this baby be next?', prop: 'photo-baby', a: 'aChild', opts: ['aChild', 'anAdult'], tip: 'A baby is a child before an adult.', after: 'A baby grows into a child.' },
    ],
    once: [{ q: 'Was this adult once a baby?', view: 'flipBookEnd', a: 'yes', opts: ['yes', 'no'], tip: 'Slide the book back to the start.', after: 'Yes. Every adult was a baby once.', do: 'toBaby' }],
    between: [
      { q: 'One photo is missing. Who is in it?', say: ['One photo is missing.', 'Who is in it?'], view: 'photos', a: 'aChild', opts: ['aChild', 'anOlder'], tip: 'Who comes between them?', after: 'The child comes between them.' },
      { q: 'A baby grows into a\u2026', prop: 'photo-baby', a: 'aChild', opts: ['aChild', 'aPuppy'], tip: 'A puppy grows into a dog.', after: 'A baby grows into a child.' },
    ],
    growDay: [
      { q: 'What was this child before?', prop: 'child', a: 'cardBaby', opts: ['cardBaby', 'cardAdult'], tip: 'Before means younger.', after: 'This child was a baby before.' },
      { q: 'What will this child grow into?', prop: 'child', a: 'cardAdult', opts: ['cardAdult', 'cardBaby'], tip: 'People grow bigger, not smaller.', after: 'A child grows into an adult.' },
      { q: 'What will this baby be next?', prop: 'baby', a: 'cardChild', opts: ['cardChild', 'cardAdult'], tip: 'A baby is a child before an adult.', after: 'A baby grows into a child.' },
    ],
    older: [{ q: 'The baby is one year older. Who is it now?', say: ['The baby is one year older.', 'Who is it now?'], prop: 'photo-baby', a: 'aToddler', opts: ['aToddler', 'anAdult'], tip: 'One year is only a little growing.', after: 'Now the baby is a toddler.' }],
    changes: [
      { q: 'I am a child. What happens to my bones as I grow up?', prop: 'child', a: 'longerBones', opts: ['longerBones', 'shorterBones'], tip: 'Think: do I get taller, or smaller?', after: 'My bones get longer.' },
      { q: 'My baby teeth fall out. What grows in their place?', prop: 'child', a: 'adultTeeth', opts: ['adultTeeth', 'noTeeth'], tip: 'Think of a grown-up\u2019s mouth.', after: 'Adult teeth grow in their place.' },
      { q: 'I am old now. What happens to my skin?', prop: 'olderAdult', a: 'oldSkin', opts: ['oldSkin', 'youngSkin'], tip: 'Think of an older person\u2019s hands.', after: 'My skin gets wrinkles.' },
      { q: 'I am old now. What happens to my muscles?', prop: 'olderAdult', a: 'weaker', opts: ['weaker', 'stronger'], tip: 'Is it easier or harder to lift things now?', after: 'My muscles often get weaker.' },
    ],
  };
  const SORTS = {
    age: { ask: 'Growing up, or growing old? Drag each one.', groups: [
      { id: 'up', word: 'growing up', of: ['bones-longer', 'teeth-adult'], tip: 'This happens to a child who is growing.' },
      { id: 'old', word: 'growing old', of: ['hand-old', 'muscle-weak'], tip: 'This often happens to an older adult.' },
    ] },
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.growing = {
    id: 'growing', title: 'Growing up', short: 'Growing', emoji: '\uD83C\uDF31', STAGES, BANKS, OPTS, SORTS,
    words: { item: 'question', items: 'questions', expert: 'Growing-up expert', expertLine: 'You know every stage of a life.' },
  };
})();
