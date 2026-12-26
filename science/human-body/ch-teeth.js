/* My Body – chapter: my teeth (ch-teeth.js). 5 stages, Year 1 to Year 4.
   Year 1: the parts inside the mouth. Year 4 (National Curriculum, Animals including humans): "identify the
   different types of teeth in humans and their simple functions" and the teeth of meat-eaters and plant-eaters.
   How to look after teeth is NOT taught here (Kas, 21 Dec 2026: healthy habits are taught elsewhere in the hub).
   Stage ids never change (saved progress and kit/curriculum.js "science/human-body/teeth.html" use them).
   Pictures: 'mouth', 'teeth' (the bottom teeth from above) and 'toothkinds' (one of each kind from the side), so
   the same idea is seen in more than one picture. Kinds as in ch-outside.js, plus jobTap (which part does this
   job? tap it) and sort (games.js, with SORTS below). */
(function () {
  'use strict';

  const MOUTH = ['lips', 'tongue', 'gums', 'teeth'];
  const KINDS3 = ['incisor', 'canine', 'molar'];
  const KINDS4 = ['incisor', 'canine', 'premolar', 'molar'];

  // what each part of the mouth does
  const JOB = {
    chew: { id: 'teeth', with: ['lips', 'tongue'], ask: 'What chews the apple?', pic: 'apple', clue: 'They are hard.', then: 'My teeth chew my food.' },
    keep: { id: 'lips', with: ['gums', 'teeth'], ask: 'What keeps the food in?', clue: 'They close at the front.', then: 'My lips keep it in.' },
    taste: { id: 'tongue', with: ['teeth', 'gums'], ask: 'What tells me the apple is sweet?', pic: 'apple', clue: 'It is soft and it can lick.', then: 'My tongue tastes it.' },
  };
  const BANKS = { gap: [{ q: 'This is a child’s mouth. What came out here?', view: 'mouthChild', glow: ['gap'], a: 'oneTooth', opts: ['oneTooth', 'aTongue'], tip: 'Look at the ones beside the gap.', after: 'A tooth came out. A new one will grow.' }] };
  const OPTS = { oneTooth: { word: 'a tooth', prop: 'incisor' }, aTongue: { word: 'the tongue', crop: { view: 'mouth', box: [130, 152, 140, 46] } } };

  const STAGES = [
    { id: 'mouth', name: 'Inside my mouth', short: 'My mouth', band: 'y1', skill: 'Parts of the mouth', same: true,
      line: 'My teeth chew my food. My tongue tastes it and moves it round. My lips keep it in.',
      steps: [
        { note: '2 parts glow, far apart', mix: [{ k: 'tap', pool: MOUTH, n: 2, far: true, views: ['mouth'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', pool: MOUTH, n: 3, views: ['mouth'] }, { k: 'tap', goes: [JOB.chew, JOB.keep], views: ['mouth'] }] },
        { note: 'What does it do? Name it from 3; the whole mouth', mix: [{ k: 'tap', goes: [JOB.taste], views: ['mouth'] }, { k: 'name', pool: MOUTH, n: 3, views: ['mouth'] }, { k: 'tap', pool: MOUTH, n: 0, views: ['mouth'] }] },
      ],
      // another day: a child’s mouth
      another: [{ k: 'choose', bank: 'gap' }, { k: 'tap', goes: ['teeth', 'lips'].map((id) => ({ id, view: 'mouthChild', with: [id === 'teeth' ? 'lips' : 'teeth'], ask: 'This is a child’s mouth. Find the ' + id + '.', clue: id === 'teeth' ? 'They are hard and white.' : 'They go round the outside.', then: 'These are the ' + id + '.' })) }] },
    { id: 'kinds', name: 'Kinds of teeth', short: 'Kinds of teeth', band: 'y4', skill: 'Kinds of teeth', noJump: true,
      line: 'My incisors are at the front. Next to them are my pointed canines. Then my premolars. My big molars are at the back.',
      steps: [
        { note: '2 kinds glow', mix: [{ k: 'tap', pool: ['incisor', 'molar'], n: 2, views: ['teeth'] }] },
        { note: '4 kinds glow', mix: [{ k: 'tap', pool: KINDS4, n: 4, views: ['teeth'] }, { k: 'tap', pool: KINDS4, n: 4, views: ['toothkinds'] }] },
        { note: '4 labels', mix: [{ k: 'label', pool: KINDS4, n: 4, views: ['teeth'] }, { k: 'tap', pool: KINDS4, n: 0, views: ['teeth'] }] },
      ] },
    { id: 'jobs', name: 'What teeth do', short: 'What teeth do', band: 'y4', skill: 'What teeth do', same: true,
      line: 'My incisors cut. My canines tear. My molars and premolars grind.',
      steps: [
        { note: '2 kinds glow', mix: [{ k: 'jobTap', pool: KINDS3, n: 2, views: ['toothkinds'] }] },
        { note: '3 kinds glow', mix: [{ k: 'jobTap', pool: KINDS3, n: 3, views: ['toothkinds'] }, { k: 'jobTap', pool: KINDS3, n: 3, views: ['teeth'] }] },
        { note: 'No glows; pick its job', mix: [{ k: 'jobTap', pool: KINDS3, n: 0, views: ['teeth'] }, { k: 'job', pool: KINDS3, n: 3, views: ['toothkinds'] }] },
      ] },
    { id: 'food', name: 'Which teeth for this food?', short: 'Teeth and food', band: 'y4', skill: 'Which teeth for this food',
      line: 'I cut an apple with my incisors. I tear meat with my canines. I grind nuts with my molars.',
      steps: [
        { note: 'Cut or grind', mix: [{ k: 'sort', bank: 'food', zones: ['cut', 'grind'], n: 2 }] },
        { note: 'Cut, tear or grind', mix: [{ k: 'sort', bank: 'food', n: 3 }] },
        { note: '5 foods', mix: [{ k: 'sort', bank: 'food', n: 5 }] },
      ] },
    { id: 'animals', name: 'Meat-eaters and plant-eaters', short: 'Animal teeth', band: 'y4', skill: 'Animal teeth', same: true,
      line: 'Animals that eat meat have sharp, pointed teeth. Animals that eat plants have flat back teeth for grinding.',
      steps: [
        { note: '2 animals', mix: [{ k: 'sort', bank: 'jaws', n: 2 }] },
        { note: '4 animals', mix: [{ k: 'sort', bank: 'jaws', n: 4 }] },
      ] },
  ];

  // Sort it (games.js): the groups, what goes in each, and what to say after a miss.
  const SORTS = {
    food: { ask: 'Drag each food to the teeth that do that job.', groups: [
      { id: 'cut', word: 'incisors cut', pic: { prop: 'incisor' }, of: ['apple', 'carrot'], tip: 'I bite a piece off with my front teeth.' },
      { id: 'tear', word: 'canines tear', pic: { prop: 'canine' }, of: ['meat', 'chicken'], tip: 'This is chewy. I tear it with pointed teeth.' },
      { id: 'grind', word: 'molars grind', pic: { prop: 'molar' }, of: ['nuts', 'cereal'], tip: 'This is hard. I grind it with my big back teeth.' },
    ] },
    jaws: { ask: 'Drag each animal to its teeth.', groups: [
      { id: 'meat', word: 'sharp teeth', pic: { crop: 'meat' }, of: ['lion', 'wolf'], tip: 'It eats meat. It needs teeth that tear.' },
      { id: 'plant', word: 'flat teeth', pic: { crop: 'plant' }, of: ['sheep', 'cow'], tip: 'It eats grass. It needs teeth that grind.' },
    ] },
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.teeth = {
    id: 'teeth', title: 'My teeth', short: 'Teeth', emoji: '🦷', STAGES, SORTS,
    BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Teeth expert', expertLine: 'You know every kind of tooth and its job.' },
  };
})();
