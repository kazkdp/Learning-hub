/* My Body – chapter: the whole body (ch-body.js). 3 stages, KS3 (Year 7 to Year 9).
   KS3 (cells and organisation): "the hierarchical organisation of multicellular organisms: from cells to tissues to
   organs to systems to organisms". This chapter brings the other chapters together: which system each organ belongs
   to, and how the systems work together (food and oxygen reach the muscles through the blood).
   It uses the pictures the other chapters already have, so a part always looks the same wherever it is met.
   Body only (Kas, 21 Dec 2026). Reproduction is left out, so there is no reproductive system.
   Stage ids never change (kit/curriculum.js "science/human-body/body.html"). */
(function () {
  'use strict';

  const SYSA = ['digestiveS', 'breathingS', 'circulatoryS'], SYSB = ['skeletalS', 'muscularS', 'nervousS'];
  const STAGES = [
    { id: 'systems', name: 'Organ systems', short: 'Systems', band: 'y7', skill: 'Organ systems',
      line: 'Organs work together in organ systems. My skeletal, muscular and nervous systems move me. My circulatory system moves blood. My breathing system takes in air. My digestive system breaks down food.',
      steps: [
        { note: '3 systems: food, air, blood', mix: [{ k: 'tap', pool: SYSA, n: 3, views: ['systemsA'] }] },
        { note: 'All 6, three at a time; organs into systems', mix: [{ k: 'tap', pool: SYSB, n: 3, views: ['systemsB'] }, { k: 'sort', bank: 'systems', zones: ['digestive', 'breathing', 'circulatory'], n: 3 }] },
        { note: 'Organs into systems', mix: [{ k: 'sort', bank: 'systems', zones: ['skeletal', 'muscular', 'nervous'], n: 3 }, { k: 'sort', bank: 'systems', zones: ['digestive', 'breathing', 'circulatory'], n: 3 }, { k: 'tap', pool: SYSA, n: 3, views: ['systemsA'] }] },
      ] },
    { id: 'together', name: 'Systems working together', short: 'Together', band: 'y9', skill: 'How the systems work together', noJump: true,
      line: 'The systems need each other. The digestive system gives the blood food. The breathing system gives the blood oxygen. The circulatory system takes both to every cell, and the cells respire. The muscles pull on the bones to move you, and the bones hold you up.',
      steps: [
        { note: 'Working together', mix: [{ k: 'choose', bank: 'together', n: 3 }] },
        { note: 'Working together, and which system', mix: [{ k: 'choose', bank: 'together', n: 3 }, { k: 'choose', bank: 'system3', n: 2 }] },
      ] },
    { id: 'check', name: 'The whole body: check', short: 'Check', band: 'y9', skill: 'The whole body', fluent: true,
      line: 'Use everything you know about the body: the parts, where they are, and what they do.',
      steps: [
        { note: 'Find them, inside and out', mix: [{ k: 'label', pool: ['oesophagus', 'stomach', 'liver', 'smallIntestine', 'largeIntestine'], n: 4, views: ['inside'] },
          { k: 'label', pool: ['windpipe', 'bronchi', 'lungs', 'heart', 'diaphragm'], n: 4, views: ['chest'] }, { k: 'choose', bank: 'together', n: 2 }] },
        { note: 'Everything', mix: [{ k: 'jobTap', pool: ['stomach', 'smallIntestine', 'largeIntestine', 'liver'], n: 3, views: ['inside'] },
          { k: 'jobTap', pool: ['lungs', 'heart', 'diaphragm', 'windpipe'], n: 3, views: ['chest'] },
          { k: 'wrong', pool: ['skull', 'ribs', 'backbone', 'pelvis', 'thighBone', 'kneecap'], n: 5, views: ['skeleton'] },
          { k: 'choose', bank: 'system3', n: 2 }, { k: 'choose', bank: 'together', n: 2 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    digestive: O('the digestive system'), circulatory: O('the circulatory system'), breathing: O('the breathing system'),
    skeletal: O('the skeletal system'), muscular: O('the muscular system'), nervous: O('the nervous system'),
    bloodCarries: O('The blood carries it there.'), walks: O('It moves through the bones.'), airCarries: O('The air in the lungs carries it.'),
    breatheHeart: O('the breathing system and the circulatory system'), digestSkeleton: O('the digestive system and the skeletal system'), nervesBones: O('the nervous system and the skeletal system'),
    ribsLungs: O('the skeletal system and the breathing system'), muscleFood: O('the muscular system and the digestive system'), nervesBlood: O('the nervous system and the circulatory system'),
    musclesBones: O('Muscles pull on bones.'), bonesPush: O('Bones push on muscles.'), bloodPulls: O('The blood pulls the bones.'),
    oxygenGlucose: O('oxygen and glucose, for respiration'), co2Only: O('carbon dioxide, to keep them warm'), lacticOnly: O('lactic acid, to make them stronger'),
  };
  const sys = (q, view, glow, a, opts) => ({ q, view, glow: [glow], a, opts });
  const BANKS = {
    system3: [
      sys('Which system is the small intestine part of?', 'inside', 'smallIntestine', 'digestive', ['digestive', 'circulatory', 'breathing']),
      sys('Which system is the diaphragm part of?', 'chest', 'diaphragm', 'breathing', ['breathing', 'digestive', 'skeletal']),
      sys('Which system are the veins part of?', 'loops', 'veins', 'circulatory', ['circulatory', 'breathing', 'nervous']),
      sys('Which system is the optic nerve part of?', 'eyeSection', 'opticNerve', 'nervous', ['nervous', 'circulatory', 'digestive']),
      sys('Which system is the biceps part of?', 'arm', 'biceps', 'muscular', ['muscular', 'skeletal', 'nervous']),
      sys('Which system is the liver part of?', 'inside', 'liver', 'digestive', ['digestive', 'breathing', 'circulatory']),
    ],
    together: [
      { q: 'Glucose from food is needed in a muscle in your leg. How does it get there?', view: 'loops', a: 'bloodCarries', opts: ['bloodCarries', 'walks', 'airCarries'] },
      { q: 'You run. Which two systems work harder to get more oxygen to your muscles?', pic: '\uD83C\uDFC3', a: 'breatheHeart', opts: ['breatheHeart', 'digestSkeleton', 'nervesBones'] },
      { q: 'The ribs protect the lungs. Which two systems work together here?', view: 'chest', glow: ['ribs'], a: 'ribsLungs', opts: ['ribsLungs', 'muscleFood', 'nervesBlood'] },
      { q: 'How do the muscles and the skeleton work together to move you?', view: 'armBent', a: 'musclesBones', opts: ['musclesBones', 'bonesPush', 'bloodPulls'] },
      { q: 'What does the blood bring to every cell?', view: 'cell', a: 'oxygenGlucose', opts: ['oxygenGlucose', 'co2Only', 'lacticOnly'] },
    ],
  };

  const SORTS = {
    systems: { ask: 'Which system is it in?', groups: [
      { id: 'digestive', word: 'digestive', of: ['stomach', 'smallIntestine', 'liver'], tip: 'This one helps to break down food.' },
      { id: 'breathing', word: 'breathing', of: ['lungs', 'windpipe'], tip: 'Air goes into this one.' },
      { id: 'circulatory', word: 'circulatory', of: ['heart', 'blood-drop'], tip: 'This one is about blood.' },
      { id: 'skeletal', word: 'skeletal', of: ['skull', 'ribs', 'pelvis'], tip: 'This is a bone.' },
      { id: 'muscular', word: 'muscular', of: ['biceps', 'thighMuscle'], tip: 'This is a muscle.' },
      { id: 'nervous', word: 'nervous', of: ['brain', 'nerveCell'], tip: 'This one sends messages.' },
    ] },
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.body = {
    id: 'body', title: 'The whole body', short: 'Whole body', emoji: '\uD83E\uDDE9', STAGES, BANKS, OPTS, SORTS,
    words: { item: 'question', items: 'questions', expert: 'Whole-body expert', expertLine: 'You know the organ systems, and how they work together to keep every cell going.' },
  };
})();
