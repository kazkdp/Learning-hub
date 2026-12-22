/* My Body – chapter: growing up (ch-growing.js). 4 stages, Year 2 to Year 5.
   Year 2 (National Curriculum, Animals including humans): "notice that animals, including humans, have offspring
   which grow into adults". Year 5: "describe the changes as humans develop to old age".
   Life stages only (Kas, 21 Dec 2026): puberty and reproduction are left out, and so is looking after a baby (care is
   taught elsewhere in the hub). The changes taught are only what the body does: bones grow, teeth change, and in
   old age the skin wrinkles and the bones and muscles get weaker.
   Stage ids never change (kit/curriculum.js "science/human-body/growing.html").
   Pictures: 'lifeStages' and 'lifeThree' (in order, youngest on the left). */
(function () {
  'use strict';

  const LS = ['lifeStages'];
  const THREE = ['baby', 'child', 'adult'];
  const L3 = ['lifeThree'];
  const ALL = ['baby', 'toddler', 'child', 'teenager', 'adult', 'olderAdult'];
  // The pictures are the cards; each person stands in its place on the line when it is tapped.
  const line6 = (n) => ({ k: 'order', path: ALL, n, views: LS, build: true, ask: 'Put them in order. Tap the youngest first.', askFirst: 'Look for the youngest one.', askHint: 'It is a little older.' });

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

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    yes: O('Yes'), no: O('No'),
    longerBones: { word: 'They get longer.', prop: 'bones-longer' }, shorterBones: { word: 'They get shorter.', prop: 'bones-shorter' },
    adultTeeth: { word: 'adult teeth', prop: 'teeth-adult' }, noTeeth: { word: 'no more teeth', prop: 'teeth-child' },
    oldSkin: { word: 'It gets wrinkles.', prop: 'hand-old' }, youngSkin: { word: 'It gets smoother.', prop: 'hand-young' },
    weaker: { word: 'They often get weaker.', prop: 'muscle-weak' }, stronger: { word: 'They get stronger.', prop: 'muscle-strong' },
  };
  const BANKS = {
    grow: [
      { q: 'What does a baby grow into?', prop: 'baby', a: 'child', opts: ['child', 'baby'], after: 'A baby grows into a child.' },
      { q: 'What does a child grow into?', prop: 'child', a: 'adult', opts: ['adult', 'baby'], after: 'A child grows into an adult.' },
      { q: 'Was every adult once a baby?', prop: 'adult', a: 'yes', opts: ['yes', 'no'], after: 'Every adult was once a baby.' },
    ],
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
    words: { item: 'question', items: 'questions', expert: 'Growing-up expert', expertLine: 'You know the stages of a life, from a baby to an older adult, and how the body changes.' },
  };
})();
