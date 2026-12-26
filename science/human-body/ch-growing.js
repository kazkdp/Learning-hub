/* My Body – chapter: growing up (ch-growing.js). 5 stages, Year 2 to Year 5.
   Year 2 (National Curriculum, Animals including humans): "notice that animals, including humans, have offspring
   which grow into adults". Year 5: "describe the changes as humans develop to old age".
   Life stages only (Kas, 21 Dec 2026): puberty and reproduction are left out, and so is looking after a baby (care is
   taught elsewhere in the hub). The changes taught are only what the body does: bones grow, teeth change, and in
   old age the skin wrinkles and the bones and muscles get weaker.
   Stage ids never change (kit/curriculum.js "science/human-body/growing.html").
   Pictures: 'lifeStages' and 'lifeFour' (in order, youngest on the left); grow.js for Year 2, ages.js for Year 5. */
(function () {
  'use strict';

  const LS = ['lifeStages'], SIX = ['lifeSix'];
  const THREE = ['baby', 'child', 'adult'], FOUR = ['baby', 'toddler', 'child', 'adult'];
  const ALL = ['baby', 'toddler', 'child', 'teenager', 'adult', 'olderAdult'];
  // The pictures are the cards; each person stands in its place on the line when it is tapped.
  const pics = (window.BodyAges || {}).SIX;
  const line6 = (n) => ({ k: 'order', path: ALL, n, views: SIX, pics, build: true, ask: 'Put them in order. Tap the youngest first.', askFirst: 'Look for the youngest one.', askHint: 'It is a little older.' });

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
        { note: 'Find them: 3 glow', mix: [{ k: 'tap', pool: ALL, n: 3, views: SIX }] },
        { note: 'Find them: all 6', mix: [{ k: 'tap', pool: ALL, n: 0, views: SIX }, line6(4)] },
        { note: 'All 6, in order', mix: [line6(6), { k: 'slide', pool: ALL, pics }] },
      ],
      // another day: the person made of card
      another: [{ k: 'name', pool: ALL, n: 3, views: LS }] },
    { id: 'fast', name: 'How fast do I grow?', short: 'How fast', band: 'y5', skill: 'How fast people grow',
      line: 'I grow fastest as a baby. Then I grow a little each year. As a teenager I grow quickly again. Then I stop.',
      steps: [
        { note: 'The biggest gap; when it stops', mix: [{ k: 'choose', bank: 'gap' }] },
        { note: 'Two marks; two gaps; quickly again', mix: [{ k: 'choose', bank: 'marks' }] },
        { note: 'Two friends; the missing mark', mix: [{ k: 'choose', bank: 'friends' }] },
      ],
      another: [{ k: 'choose', bank: 'doorDay' }] },
    { id: 'changes', name: 'How my body changes', short: 'Changes', band: 'y5', skill: 'How the body changes with age',
      line: 'Growing up: my bones get longer and I get adult teeth. Growing old: my skin wrinkles and my muscles often get weaker. My eyes stay the same colour.',
      steps: [
        { note: 'My bones; my skin', mix: [{ k: 'choose', bank: 'changes' }] },
        { note: 'Growing up or growing old? What stays?', mix: [{ k: 'sort', bank: 'age', n: 4 }, { k: 'choose', bank: 'stays' }] },
        { note: 'The oldest hand; what helps', mix: [{ k: 'choose', bank: 'oldest' }] },
      ],
      another: [{ k: 'choose', bank: 'photos' }] },
  ];

  const O = (word, pic) => ({ word, pic }), P = (word, prop) => ({ word, prop });
  const OPTS = {
    yes: O('Yes'), no: O('No'),
    zeroOne: O('0 to 1'), sevenEight: O('7 to 8'), zeroTwo: O('0 to 2'), eightTen: O('8 to 10'), nineTen: O('9 to 10'), sameHeight: P('same height', 'same-height'), muchTaller: P('much taller', 'much-taller'),
    lowerOne: P('the lower one', 'mark-low'), higherOne: P('the higher one', 'mark-high'), asTeen: P('as a teenager', 'person-teenager'), at30: P('at 30', 'person-adult'), asAdult: P('as an adult', 'adult'), asChild: P('as a child', 'child'),
    betweenThem: P('between them', 'mark-between'), above8: P('above 8', 'mark-above'),
    eyeColour: P('my eye colour', 'eye-colour'), myHeight: P('my height', 'my-height'), mySkin: P('my skin', 'hand-old'), walking: P('walking and moving', 'older-walks'), sitting: P('sitting all day', 'sitting-day'),
    theHeight: P('the height', 'my-height'), theEyes: P('the eye colour', 'eye-colour'), theSkin: P('the skin', 'hand-old'),
    aBaby: P('baby', 'person-baby'), aToddler: P('toddler', 'person-toddler'), aChild: P('child', 'person-child'), anAdult: P('adult', 'person-adult'), anOlder: P('older adult', 'person-older'), aPuppy: P('puppy', 'dog'),
    cardBaby: P('baby', 'baby'), cardChild: P('child', 'child'), cardAdult: P('adult', 'adult'),
    longerBones: { word: 'They get longer.', prop: 'bones-longer' }, shorterBones: { word: 'They get shorter.', prop: 'bones-shorter' },
    oldSkin: { word: 'It gets wrinkles.', prop: 'hand-old' }, youngSkin: { word: 'It gets smoother.', prop: 'hand-young' },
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
    // how fast I grow (the marks on the door are real heights, ages.js)
    gap: [
      { q: 'When did I grow most in one year?', view: 'doorGapOne', a: 'zeroOne', opts: ['zeroOne', 'sevenEight'], tip: 'Look for the biggest gap.', after: 'I grew most before I was one.' },
      { q: 'I am 18, then 30. What happened?', say: ['I am 18, then 30.', 'What happened?'], view: 'doorAll', a: 'sameHeight', opts: ['sameHeight', 'muchTaller'], tip: 'Look at the two marks.', after: 'The same height. I stopped growing.' },
    ],
    marks: [
      { q: 'One mark is age 2. One is age 6. Which is age 2?', say: ['One mark is age 2.', 'One is age 6.', 'Which is age 2?'], view: 'doorTwo', a: 'lowerOne', opts: ['lowerOne', 'higherOne'], tip: 'I was smaller then.', after: 'The lower one. I was smaller then.', do: 'nameTwo' },
      { q: 'Which has the bigger gap?', view: 'doorGapTwo', a: 'zeroTwo', opts: ['zeroTwo', 'eightTen'], tip: 'Babies grow very fast.', after: '0 to 2. Babies grow very fast.' },
      { q: 'When do I grow quickly again?', view: 'doorAll', a: 'asTeen', opts: ['asTeen', 'at30'], tip: 'Look for bigger gaps near the top.', after: 'As a teenager I grow quickly again.' },
    ],
    friends: [
      { q: 'Two friends are both 9. One is taller. Is that OK?', say: ['Two friends are both 9.', 'One is taller.', 'Is that OK?'], view: 'twoFriends', a: 'yes', opts: ['yes', 'no'], tip: 'Everybody grows at their own speed.', after: 'Yes. Everybody grows at their own speed.' },
      { q: 'The mark for 7 is missing. Where does it go?', say: ['The mark for 7 is missing.', 'Where does it go?'], view: 'doorMissing', a: 'betweenThem', opts: ['betweenThem', 'above8'], tip: 'Seven comes between.', after: 'Seven goes between six and eight.', do: 'sevenComes' },
    ],
    doorDay: [
      { q: 'This is another person. When did they grow most in one year?', say: ['This is another person.', 'When did they grow most in one year?'], view: 'doorOther', a: 'zeroOne', opts: ['zeroOne', 'nineTen'], tip: 'Look for the biggest gap.', after: 'They grew most before they were one.' },
      { q: 'This is another person. When did they stop growing?', say: ['This is another person.', 'When did they stop growing?'], view: 'doorOtherEnd', a: 'asAdult', opts: ['asAdult', 'asChild'], tip: 'Look at the marks for 18 and 30.', after: 'They stopped growing as an adult.' },
    ],
    // how my body changes
    changes: [
      { q: 'I am a child. What happens to my bones?', say: ['I am a child.', 'What happens to my bones?'], prop: 'person-child', a: 'longerBones', opts: ['longerBones', 'shorterBones'], tip: 'Do I get taller, or smaller?', after: 'My bones get longer.' },
      { q: 'I am old now. What happens to my skin?', say: ['I am old now.', 'What happens to my skin?'], prop: 'person-older', a: 'oldSkin', opts: ['oldSkin', 'youngSkin'], tip: 'Look at the older hand.', after: 'My skin gets wrinkles.' },
    ],
    stays: [{ q: 'What has stayed the same since I was a child?', view: 'lifeStay', a: 'eyeColour', opts: ['eyeColour', 'myHeight', 'mySkin'], tip: 'Slide the years and watch each one.', after: 'My eyes are the same colour. I am still me.' }],
    oldest: [
      { q: 'Which hand is the oldest?', look: 'find', a: 'hand-three', opts: ['hand-three', 'hand-two', 'hand-one'], names: { 'hand-one': 'this hand', 'hand-two': 'this hand', 'hand-three': 'this hand' }, tip: 'Look for the wrinkles.', after: 'This hand has the most wrinkles.' },
      { q: 'What helps older muscles stay stronger?', prop: 'person-older', a: 'walking', opts: ['walking', 'sitting'], tip: 'Muscles get stronger when I use them.', after: 'Walking and moving help muscles stay stronger.' },
    ],
    photos: [
      { q: 'Here are three photos of one person. What changed?', say: ['Here are three photos of one person.', 'What changed?'], prop: 'three-photos', a: 'theHeight', opts: ['theHeight', 'theEyes'], tip: 'Look at the child, then the adult.', after: 'The person got taller.' },
      { q: 'Here are three photos of one person. What stayed the same?', say: ['Here are three photos of one person.', 'What stayed the same?'], prop: 'three-photos', a: 'theEyes', opts: ['theEyes', 'theSkin', 'theHeight'], tip: 'Look in the little lenses.', after: 'The eyes are the same colour.' },
    ],
  };
  const SORTS = {
    age: { ask: 'Growing up, or growing old? Drag each one.', groups: [
      { id: 'up', word: 'growing up', of: ['bones-longer', 'teeth-adult'], tip: 'Is this a child, or an older adult?' },
      { id: 'old', word: 'growing old', of: ['hand-old', 'muscle-weak'], tip: 'Is this a child, or an older adult?' },
    ] },
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.growing = {
    id: 'growing', title: 'Growing up', short: 'Growing', emoji: '\uD83C\uDF31', STAGES, BANKS, OPTS, SORTS,
    words: { item: 'question', items: 'questions', expert: 'Growing-up expert', expertLine: 'You know every stage of a life.' },
  };
})();
