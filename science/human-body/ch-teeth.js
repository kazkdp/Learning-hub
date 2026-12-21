/* My Body – chapter: my teeth (ch-teeth.js). 5 stages, Year 1 to Year 4.
   Year 1: the parts inside the mouth. Year 4 (National Curriculum, Animals including humans): "identify the
   different types of teeth in humans and their simple functions" and the teeth of meat-eaters and plant-eaters.
   How to look after teeth is NOT taught here (Kas, 21 Dec 2026: healthy habits are taught elsewhere in the hub).
   Stage ids never change (saved progress and kit/curriculum.js "science/human-body/teeth.html" use them).
   Pictures: 'mouth', 'teeth' (the bottom teeth from above) and 'toothkinds' (one of each kind from the side), so
   the same idea is seen in more than one picture. Kinds as in ch-outside.js, plus job (what does it do?),
   jobTap (which part does this job? tap it) and choose (a question from BANKS, below). */
(function () {
  'use strict';

  const MOUTH = ['lips', 'tongue', 'gums', 'teeth'];
  const KINDS3 = ['incisor', 'canine', 'molar'];
  const KINDS4 = ['incisor', 'canine', 'premolar', 'molar'];

  const STAGES = [
    { id: 'mouth', name: 'Inside my mouth', short: 'My mouth', band: 'y1', skill: 'Parts of the mouth', same: true,
      line: 'Look inside the mouth: lips, tongue, gums and teeth.',
      steps: [
        { note: '2 parts glow, far apart', mix: [{ k: 'tap', pool: MOUTH, n: 2, far: true, views: ['mouth'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', pool: MOUTH, n: 3, views: ['mouth'] }] },
        { note: 'Name it from 3; the whole mouth', mix: [{ k: 'name', pool: MOUTH, n: 3, views: ['mouth'] }, { k: 'tap', pool: MOUTH, n: 0, views: ['mouth'] }] },
      ] },
    { id: 'kinds', name: 'Kinds of teeth', short: 'Kinds of teeth', band: 'y4', skill: 'Kinds of teeth', noJump: true,
      line: 'We have different kinds of teeth: incisors at the front, pointed canines, and big molars at the back. Premolars sit between the canines and the molars.',
      steps: [
        { note: 'Incisors or molars', mix: [{ k: 'tap', pool: ['incisor', 'molar'], n: 2, views: ['teeth'] }, { k: 'tap', pool: ['incisor', 'molar'], n: 2, views: ['toothkinds'] }] },
        { note: 'Incisors, canines or molars', mix: [{ k: 'tap', pool: KINDS3, n: 3, views: ['teeth'] }, { k: 'tap', pool: KINDS3, n: 3, views: ['toothkinds'] }] },
        { note: 'Name them from 3', mix: [{ k: 'name', pool: KINDS3, n: 3, views: ['teeth'] }, { k: 'name', pool: KINDS3, n: 3, views: ['toothkinds'] }, { k: 'tap', pool: KINDS3, n: 0, views: ['teeth'] }] },
        { note: 'Premolars too; label the teeth', mix: [{ k: 'tap', pool: KINDS4, n: 4, views: ['teeth'] }, { k: 'name', pool: KINDS4, n: 4, views: ['toothkinds'] }, { k: 'label', pool: KINDS4, n: 4, views: ['teeth'] }] },
      ] },
    { id: 'jobs', name: 'What teeth do', short: 'What teeth do', band: 'y4', skill: 'What teeth do',
      line: 'Each kind of tooth has a job: incisors cut and bite, canines tear, molars crush and grind.',
      steps: [
        { note: 'Pick its job from 2', mix: [{ k: 'job', pool: KINDS3, n: 2, views: ['toothkinds'] }, { k: 'job', pool: KINDS3, n: 2, views: ['teeth'] }] },
        { note: 'Pick its job from 3', mix: [{ k: 'job', pool: KINDS4, n: 3, views: ['toothkinds', 'teeth'] }] },
        { note: 'The other way round: which teeth do this job?', mix: [{ k: 'jobTap', pool: KINDS3, n: 3, views: ['teeth'] }, { k: 'job', pool: KINDS4, n: 3, views: ['teeth'] }, { k: 'jobTap', pool: KINDS3, n: 3, views: ['toothkinds'] }] },
      ] },
    { id: 'food', name: 'Which teeth for this food?', short: 'Teeth and food', band: 'y4', skill: 'Which teeth for this food', same: true,
      line: 'Here is some food. Which teeth do that job?',
      steps: [
        { note: '2 kinds of teeth to choose from', mix: [{ k: 'choose', bank: 'teethFood', n: 2 }] },
        { note: '3 kinds of teeth', mix: [{ k: 'choose', bank: 'teethFood', n: 3 }] },
      ] },
    { id: 'animals', name: 'Meat-eaters and plant-eaters', short: 'Animal teeth', band: 'y4', skill: 'Animal teeth', fluent: true,
      line: 'Animals that eat meat have sharp, pointed teeth. Animals that eat plants have flat teeth for grinding.',
      steps: [
        { note: 'Which teeth does this animal have?', mix: [{ k: 'choose', bank: 'animals', n: 2 }] },
        { note: 'What does this animal eat? And people?', mix: [{ k: 'choose', bank: 'animals', n: 2 }, { k: 'choose', bank: 'whatEats', n: 2 }, { k: 'choose', bank: 'people', n: 3 }] },
      ] },
  ];

  // Answers that are not parts of the body: their words and a small picture (crops from atlas.js CROPS).
  const OPTS = {
    meat: { word: 'meat-eater\u2019s teeth', crop: 'meat' }, plant: { word: 'plant-eater\u2019s teeth', crop: 'plant' },
    eatsMeat: { word: 'meat', pic: '🍖' }, eatsPlants: { word: 'plants', pic: '🌿' },
    pointed: { word: 'only sharp, pointed teeth' }, flat: { word: 'only flat teeth' }, both: { word: 'some of each kind' },
  };
  // Each question: q (one plain question), a picture (pic: an emoji, or crop: a picture from atlas.js CROPS),
  // a (the right answer), opts (the answers to choose from: part ids or OPTS ids), tip (said after a first miss).
  const BANKS = {
    teethFood: [
      { q: 'Which teeth bite a piece off the apple?', pic: '🍎', a: 'incisor', opts: ['incisor', 'canine', 'molar'], tip: 'Biting and cutting is done at the front of the mouth.' },
      { q: 'Which teeth bite through the carrot?', pic: '🥕', a: 'incisor', opts: ['incisor', 'canine', 'molar'], tip: 'Biting and cutting is done at the front of the mouth.' },
      { q: 'Which teeth bite the corn off the cob?', pic: '🌽', a: 'incisor', opts: ['incisor', 'canine', 'molar'], tip: 'Biting and cutting is done at the front of the mouth.' },
      { q: 'Which teeth tear the chewy meat?', pic: '🥩', a: 'canine', opts: ['canine', 'incisor', 'molar'], tip: 'Tearing needs pointed teeth.' },
      { q: 'Which teeth tear the chicken off the bone?', pic: '🍗', a: 'canine', opts: ['canine', 'incisor', 'molar'], tip: 'Tearing needs pointed teeth.' },
      { q: 'Which teeth crush and grind the nuts?', pic: '🥜', a: 'molar', opts: ['molar', 'incisor', 'canine'], tip: 'Crushing and grinding is done by the big teeth at the back.' },
      { q: 'Which teeth grind the crunchy cereal?', pic: '🥣', a: 'molar', opts: ['molar', 'incisor', 'canine'], tip: 'Crushing and grinding is done by the big teeth at the back.' },
    ],
    animals: [
      { q: 'A lion eats meat. Which teeth does it have?', pic: '🦁', a: 'meat', opts: ['meat', 'plant'], tip: 'Meat is torn with sharp, pointed teeth.' },
      { q: 'A tiger eats meat. Which teeth does it have?', pic: '🐅', a: 'meat', opts: ['meat', 'plant'], tip: 'Meat is torn with sharp, pointed teeth.' },
      { q: 'A wolf eats meat. Which teeth does it have?', pic: '🐺', a: 'meat', opts: ['meat', 'plant'], tip: 'Meat is torn with sharp, pointed teeth.' },
      { q: 'A cow eats grass. Which teeth does it have?', pic: '🐄', a: 'plant', opts: ['meat', 'plant'], tip: 'Grass is ground up with flat teeth.' },
      { q: 'A sheep eats grass. Which teeth does it have?', pic: '🐑', a: 'plant', opts: ['meat', 'plant'], tip: 'Grass is ground up with flat teeth.' },
      { q: 'A horse eats grass and hay. Which teeth does it have?', pic: '🐴', a: 'plant', opts: ['meat', 'plant'], tip: 'Grass and hay are ground up with flat teeth.' },
      { q: 'A rabbit eats plants. Which teeth does it have?', pic: '🐇', a: 'plant', opts: ['meat', 'plant'], tip: 'Plants are ground up with flat teeth.' },
    ],
    whatEats: [
      { q: 'Look at these teeth. What does this animal eat?', crop: 'meat', a: 'eatsMeat', opts: ['eatsMeat', 'eatsPlants'], tip: 'Long, pointed teeth are for tearing.' },
      { q: 'Look at these teeth. What does this animal eat?', crop: 'plant', a: 'eatsPlants', opts: ['eatsMeat', 'eatsPlants'], tip: 'Broad, flat teeth are for grinding.' },
    ],
    people: [
      { q: 'People can eat meat and plants. Which teeth do people have?', pic: '🧑', a: 'both', opts: ['both', 'pointed', 'flat'], tip: 'Think of your own mouth: pointed canines and flat molars.' },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.teeth = {
    id: 'teeth', title: 'My teeth', short: 'Teeth', emoji: '🦷', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Teeth expert', expertLine: 'You know every kind of tooth and its job.' },
  };
})();
