/* My Body – chapter: seeing and hearing (ch-senses.js). 14 stages, Year 3 to KS3.
   (The five senses and their body parts are in "the outside of my body", Year 1.)
   Year 3 (Light): "recognise that they need light in order to see things". Year 6 (Light): "objects are seen
   because they give out or reflect light into the eye"; "light appears to travel in straight lines".
   Year 4 (Sound): "sounds are made by something vibrating"; "vibrations from sounds travel through a medium to the
   ear"; "sounds get fainter as the distance from the sound source increases".
   KS3 (Light and Sound): "the human eye", "light focused by a lens onto the retina", "the human ear: eardrum and
   inner ear", "auditory range of humans and animals".
   Body only (Kas, 21 Dec 2026): nothing on looking after eyes or ears; that is taught elsewhere in the hub.
   Stage ids never change (kit/curriculum.js "science/human-body/senses.html").
   Pictures: 'eye' / 'eyeBright' / 'eyeDim' (one eye, big), 'seeing' and 'seeingDark' (lamp, ball, face), 'eyeSection',
   'earSection'. */
(function () {
  'use strict';

  const EYE = ['eye'];
  const OUT = ['pupil', 'iris', 'eyelid', 'eyeWhite'];
  const EAR3 = ['outerEar', 'earCanal', 'eardrum'];
  const SEE = ['seeing'];
  const ES = ['eyeSection'];
  const EAR = ['earSection'];
  const EYE_IN = ['cornea', 'iris', 'pupil', 'lens', 'retina', 'opticNerve'];
  const EAR_IN = ['outerEar', 'earCanal', 'eardrum', 'earBones', 'cochlea', 'hearingNerve'];
  const light = (n) => ({ k: 'follow', path: ['lamp', 'ball', 'eye'], thing: 'light', n, views: SEE, ask: 'Where does the light go next? Tap each part.', hint: 'Follow the straight line.' });

  const CLEAN = { id: 'eyelid', with: ['pupil', 'iris'], ask: 'What keeps my eye clean?', clue: 'It opens and shuts.', then: 'My eyelid keeps my eye clean and wet.', do: 'blink' };

  const STAGES = [
    { id: 'myeye', name: 'My eye', short: 'The eye', band: 'y3', skill: 'The eye',
      line: 'The black circle is my pupil. The coloured ring is my iris. Round it is the white of my eye. My eyelid closes over it, and keeps it clean and wet.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', pool: OUT, n: 2, views: EYE }] },
        { note: '4 parts glow', mix: [{ k: 'tap', pool: OUT, n: 4, views: EYE }, { k: 'tap', goes: [CLEAN], views: ['eyeBlink'] }] },
        { note: '4 labels', mix: [{ k: 'label', pool: OUT, n: 4, views: EYE }, { k: 'tap', pool: OUT, n: 0, views: EYE }] },
      ] },
    { id: 'eyebrain', name: 'My eye and my brain', short: 'Eye and brain', band: 'y3', skill: 'The eye and the brain',
      line: 'My eyes send messages to my brain. My brain tells me what I see.',
      steps: [
        { note: 'Follow the message', mix: [{ k: 'follow', path: ['apple', 'eye', 'brain'], thing: 'message', n: 2, views: ['eyeBrain'], ask: 'I look at the apple. Where does the message go next?', hint: 'I look with my eye. Then the message goes to my brain.' }] },
        { note: 'Which part tells me what I see?', mix: [{ k: 'jobTap', pool: ['brain'], others: ['apple', 'eye'], n: 0, views: ['eyeBrain'], ask: 'Which part tells me what I see? Tap it.' }, { k: 'follow', path: ['apple', 'eye', 'brain'], thing: 'message', n: 0, views: ['eyeBrain'], ask: 'I look at the apple. Where does the message go next?', hint: 'I look with my eye. Then the message goes to my brain.' }, { k: 'label', pool: ['apple', 'eye', 'brain'], n: 3, views: ['eyeBrain'] }] },
      ] },
    { id: 'gameBrain', name: 'Game: Be the brain', short: 'Be the brain', band: 'y3', skill: 'The brain and the muscles', noJump: true, sidetrackable: true, gateNeed: 6, after: ['muscles/brain'],
      line: 'You are my brain! Send the message to the part that must move.',
      steps: [
        { note: '2 parts to choose from', mix: [{ k: 'brain', n: 2 }] },
        { note: '4 parts to choose from', mix: [{ k: 'brain', n: 4 }] },
      ] },
    { id: 'light', name: 'No light, no seeing', short: 'Light', band: 'y3', skill: 'Light and seeing',
      line: 'I need light to see. Dark means there is no light. A lamp, a torch, a candle and the Sun give light.',
      steps: [
        { note: 'Why can’t I see? What helps?', mix: [{ k: 'choose', bank: 'dark' }] },
        { note: 'What gives light', mix: [{ k: 'choose', bank: 'gives' }] },
        { note: 'Sort 5: gives light, or needs light', mix: [{ k: 'sort', bank: 'light', n: 5 }] },
      ],
      another: [{ k: 'choose', bank: 'den' }] },
    { id: 'hear', name: 'How I hear', short: 'Hearing', band: 'y4', skill: 'How we hear',
      line: 'A sound is a shake called a vibration. It goes in at my outer ear. It goes down my ear canal to my eardrum.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', pool: EAR3, n: 2, views: ['earSound'] }] },
        { note: 'Move the sound', mix: [{ k: 'follow', path: ['drum'].concat(EAR3), thing: 'sound', n: 2, views: ['earSound'] }, { k: 'tap', pool: EAR3, n: 3, views: ['earSound'] }] },
        { note: '3 labels', mix: [{ k: 'label', pool: EAR3, n: 3, views: ['earSection'] }, { k: 'follow', path: ['drum'].concat(EAR3), thing: 'sound', n: 0, views: ['earSound'] }] },
      ] },
    { id: 'gameWho', name: 'Game: Who am I?', short: 'Who am I?', band: 'y4', skill: 'Bones, muscles, teeth and food', noJump: true, sidetrackable: true, gateNeed: 6, after: ['food/label', 'teeth/jobs'],
      line: 'I am hiding! Listen to my clues, then pick who I am.',
      steps: [
        { note: '3 to choose from', mix: [{ k: 'who', bank: 'y34', n: 3 }] },
        { note: '4 to choose from', mix: [{ k: 'who', bank: 'y34', n: 4 }] },
      ] },
    { id: 'see', name: 'How I see', short: 'Seeing', band: 'y6', skill: 'How we see',
      line: 'I need light to see. Light travels in straight lines. It bounces off things and goes into my eye.',
      steps: [
        { note: 'Move the light: 2 glow', mix: [light(2)] },
        { note: 'Move the light; what light does', mix: [light(0), { k: 'choose', bank: 'see', n: 2 }] },
        { note: '3 names; what light does', mix: [{ k: 'label', pool: ['lamp', 'ball', 'eye'], n: 3, views: SEE }, { k: 'choose', bank: 'see', n: 2 }] },
      ] },
    { id: 'pupil', name: 'Bright and dim', short: 'Pupils', band: 'y6', skill: 'The pupil',
      line: 'My pupil lets light into my eye. In bright light it gets small. In dim light it gets big, to let more light in.',
      steps: [
        { note: 'Change the light, and watch', mix: [{ k: 'cause', bank: 'pupil', n: 2 }] },
        { note: 'Bright or dim?', mix: [{ k: 'cause', bank: 'pupil', n: 3 }, { k: 'choose', bank: 'pupil', n: 2 }] },
      ] },
    { id: 'gameWhoAll', name: 'Game: Who am I? (all of me)', short: 'Who am I? 2', band: 'y6', skill: 'All the parts of the body', noJump: true, sidetrackable: true, gateNeed: 6, after: ['heart/myheart', 'breathing/airway'],
      line: 'I am hiding! I can be any part of the body. Listen to my clues, then pick who I am.',
      steps: [
        { note: '3 to choose from', mix: [{ k: 'who', bank: 'all', n: 3 }] },
        { note: '4 to choose from', mix: [{ k: 'who', bank: 'all', n: 4 }] },
      ] },
    // ---------- KS3 ----------
    { id: 'eyeInside', name: 'Inside the eye', short: 'Inside the eye', band: 'y8', skill: 'The parts of the eye', noJump: true, fluent: true,
      line: 'Light goes in through the cornea and the pupil. The lens bends it to make a sharp picture on the retina, at the back. The optic nerve takes the messages to the brain.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: ['lens', 'retina', 'cornea'], n: 2, views: ES }] },
        { note: '4 labels, with faint guides', mix: [{ k: 'label', pool: ['cornea', 'lens', 'retina', 'opticNerve'], n: 4, guide: true, views: ES }] },
        { note: '5 labels; their jobs', mix: [{ k: 'label', pool: EYE_IN, n: 5, views: ES }, { k: 'job', pool: ['cornea', 'lens', 'retina', 'opticNerve'], n: 3, views: ES }] },
        { note: 'The light\u2019s journey through the eye', mix: [{ k: 'order', path: ['cornea', 'pupil', 'lens', 'retina'], n: 4, thing: 'light', views: ES }, { k: 'choose', bank: 'eyeIn', n: 2 }] },
      ] },
    { id: 'earInside', name: 'Inside the ear', short: 'Inside the ear', band: 'y8', skill: 'The parts of the ear', noJump: true,
      line: 'The eardrum vibrates. Three tiny ear bones pass the vibrations to the cochlea. The cochlea turns them into messages, and the hearing nerve takes them to the brain.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: ['earBones', 'cochlea', 'eardrum'], n: 2, views: EAR }] },
        { note: '4 labels, with faint guides', mix: [{ k: 'label', pool: ['eardrum', 'earBones', 'cochlea', 'hearingNerve'], n: 4, guide: true, views: EAR }] },
        { note: '5 labels; their jobs', mix: [{ k: 'label', pool: EAR_IN, n: 5, views: EAR }, { k: 'job', pool: ['earCanal', 'eardrum', 'earBones', 'cochlea'], n: 3, views: EAR }] },
        { note: 'The sound\u2019s journey: 5 steps', mix: [{ k: 'order', path: ['outerEar', 'earCanal', 'eardrum', 'earBones', 'cochlea'], n: 5, thing: 'sound', views: EAR }, { k: 'jobTap', pool: ['eardrum', 'earBones', 'cochlea'], n: 3, views: EAR }] },
      ] },
    { id: 'range', name: 'High and low sounds', short: 'Hearing range', band: 'y8', skill: 'Auditory range', same: true,
      line: 'How high or low a sound is, is called its pitch. It is measured in hertz. People can hear from about 20 to 20,000 hertz. Some animals, like bats and dogs, can hear much higher sounds than people.',
      steps: [
        { note: 'Hertz and hearing ranges', mix: [{ k: 'choose', bank: 'range', n: 3 }] },
      ] },
    { id: 'check', name: 'Seeing and hearing: check', short: 'Check', band: 'y8', skill: 'Seeing and hearing: everything', fluent: true,
      line: 'Use everything you know about the eye and the ear.',
      steps: [
        { note: 'Missing or wrong label', mix: [{ k: 'missing', pool: EYE_IN, n: 5, views: ES }, { k: 'wrong', pool: EAR_IN, n: 5, views: EAR }, { k: 'choose', bank: 'eyeIn', n: 2 }] },
        { note: 'Everything', mix: [{ k: 'missing', pool: EAR_IN, n: 5, views: EAR }, { k: 'wrong', pool: EYE_IN, n: 5, views: ES }, { k: 'choose', bank: 'range', n: 2 }, { k: 'choose', bank: 'pupil', n: 2 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    noLight: O('No. I need light to see.'), seeDark: O('Yes. I can see it in the dark.'),
    straight: { word: 'in straight lines', prop: 'line-straight' }, curly: { word: 'in curly lines', prop: 'line-curly' },
    bounces: O('It bounces off, into my eye.'), stops: O('It stays inside the ball.'),
    bright: { word: 'bright light', prop: 'lamp-on' }, dim: { word: 'dim light', prop: 'lamp-off' },
    moreLight: O('to let more light in'), keepWarm: O('to keep my eye warm'),
    sharp: O('It bends the light to make a sharp picture.'), wet: O('It keeps the front of the eye wet.'), decides: O('It chooses what colour things are.'),
    hertz: O('hertz'), newtons: O('newtons'), metres: O('metres'),
    bat: O('a bat', '\uD83E\uDD87'), goldfish: O('a goldfish', '\uD83D\uDC20'),
    range: O('20 to 20,000 hertz'), tooLow: O('1 to 10 hertz'), tooHigh: O('1 million to 2 million hertz'),
    stillSound: O('Yes. Something is still vibrating.'), notSound: O('No. It is not a sound any more.'),
  };
  const ask = (q, a, wrong, tip, after, o) => Object.assign({ q, a, opts: [a].concat(wrong), tip, after }, q.split(/(?<=[.?!]) /).length > 1 ? { say: q.split(/(?<=[.?!]) /) } : {}, o);
  const card = (word, prop) => ({ word, prop });
  Object.assign(OPTS, { notLit: card('there is no light', 'lamp-off'), ballGone: card('the ball has gone', 'nothing'), torch: card('torch', 'torch'), sock: card('sock', 'sock'), candle: card('candle', 'candle'), aBall: card('ball', 'ball'), book: card('book', 'book'), touched: card('what the light touches', 'den-spot'), allThings: card('everything', 'den-all') });
  const SORTS = { light: { ask: 'Does it give light? Drag each one.', groups: [
    { id: 'gives', word: 'gives light', of: ['desk-lamp', 'torch', 'the-sun'], tip: 'Would it shine in a dark room?' }, { id: 'needs', word: 'needs light', of: ['ball', 'shoe'], tip: 'Would it shine in a dark room?' }] } };
  const BANKS = {
    dark: [ask('Why can’t I see the ball?', 'notLit', ['ballGone'], 'Turn the lamp up and look.', 'There was no light. The ball was there all the time.', { view: 'lightDark', do: 'lampOn' }), ask('It is dark. What will help me see?', 'torch', ['sock'], 'I need something that gives light.', 'A torch gives light. Now I can see.', { view: 'lightDark', do: 'toBall' })],
    gives: [ask('Which one gives light?', 'candle', ['aBall', 'book'], 'It shines by itself.', 'A candle gives light.', { view: 'lightRoom' }), ask('Where is the light on?', 'room-bright', ['room-dark'], 'Where can I see everything?', 'The light is on. I can see everything.', { look: 'find', names: { 'room-bright': 'this room', 'room-dark': 'this room' } })],
    den: [ask('I am under a blanket with a torch. What can I see?', 'touched', ['allThings'], 'Look where the torch points.', 'I see only what the light touches.', { view: 'blanketDen', do: 'moves' })],
    see: [
      { q: 'The room is dark. There is no light at all. Can I see the ball?', view: 'seeingDark', a: 'noLight', opts: ['noLight', 'seeDark'], tip: 'What do I need, to see?', after: 'I need light to see.' },
      { q: 'How does light travel?', view: 'seeing', a: 'straight', opts: ['straight', 'curly'], tip: 'Look at the light in the picture.', after: 'Light travels in straight lines.' },
      { q: 'The light hits the ball. What happens next?', view: 'seeing', glow: ['ball'], a: 'bounces', opts: ['bounces', 'stops'], tip: 'Follow the arrows in the picture.', after: 'It bounces off the ball, into my eye.' },
    ],
    pupil: [
      { q: 'My pupil is very small. Am I in bright light or dim light?', view: 'eyeBright', a: 'bright', opts: ['bright', 'dim'], tip: 'A small pupil lets in only a little light.', after: 'In bright light, my pupil is small.' },
      { q: 'My pupil is very big. Am I in bright light or dim light?', view: 'eyeDim', a: 'dim', opts: ['dim', 'bright'], tip: 'A big pupil lets more light in.', after: 'In dim light, my pupil is big.' },
      { q: 'Why does my pupil get big in dim light?', view: 'eyeDim', a: 'moreLight', opts: ['moreLight', 'keepWarm'], tip: 'What do I need, to see?', after: 'It lets more light in.' },
    ],
    eyeIn: [
      { q: 'Where is the sharp picture made, at the back of the eye?', view: 'eyeSection', a: 'retina', opts: ['retina', 'lens', 'cornea'] },
      { q: 'What does the lens do?', view: 'eyeSection', glow: ['lens'], a: 'sharp', opts: ['sharp', 'wet', 'decides'] },
      { q: 'The retina sends messages to the brain. Which part carries them?', view: 'eyeSection', a: 'opticNerve', opts: ['opticNerve', 'lens', 'iris'] },
    ],
    range: [
      { q: 'Pitch (how high or low a sound is) is measured in…', pic: '\uD83C\uDFB5', a: 'hertz', opts: ['hertz', 'newtons', 'metres'] },
      { q: 'Which animal can hear very high sounds that people cannot hear?', pic: '\uD83D\uDC42', a: 'bat', opts: ['bat', 'goldfish'] },
      { q: 'People can hear sounds from about…', pic: '\uD83D\uDC42', a: 'range', opts: ['range', 'tooLow', 'tooHigh'] },
      { q: 'A dog can hear a whistle that you cannot hear. Is it still a sound?', pic: '\uD83D\uDC15', a: 'stillSound', opts: ['stillSound', 'notSound'] },
    ],
  };

  // Who am I? (games.js): three clues each, the easiest last; everything from Years 3 and 4.
  const CAUSE = {
    pupil: [
      { ask: 'What makes my pupil get bigger?', now: { view: 'eyeBright', with: 'lamp-on' }, a: 'lamp-off', of: ['lamp-on', 'spoon'], then: { view: 'eyeDim', with: 'lamp-off' }, tip: 'It gets bigger to let more light in.', said: 'In dim light, my pupil gets bigger.' },
      { ask: 'What makes my pupil get smaller?', now: { view: 'eyeDim', with: 'lamp-off' }, a: 'lamp-on', of: ['lamp-off', 'spoon'], then: { view: 'eyeBright', with: 'lamp-on' }, tip: 'It gets smaller when there is a lot of light.', said: 'In bright light, my pupil gets smaller.' },
    ],
  };
  const CLUES = {
    // (from every chapter up to Year 6)
    all: [
      { a: 'heart', clues: ['I am a muscle.', 'I am between the lungs.', 'I pump the blood.'] },
      { a: 'lungs', clues: ['We are in the chest.', 'There are two of us.', 'We fill with air.'] },
      { a: 'windpipe', clues: ['I am a tube.', 'I am in the neck.', 'Air goes down me.'] },
      { a: 'smallIntestine', clues: ['I am a long tube.', 'I am in the tummy.', 'I take in the goodness from food.'] },
      { a: 'stomach', clues: ['I am inside the tummy.', 'I am like a bag.', 'I churn the food.'] },
      { a: 'brain', clues: ['I am soft.', 'I am inside the skull.', 'I send messages to the muscles.'] },
      { a: 'skull', clues: ['I am a bone.', 'I am in the head.', 'I protect the brain.'] },
      { a: 'biceps', clues: ['I am a muscle.', 'I am in the arm.', 'I bend the elbow.'] },
      { a: 'pupil', clues: ['I am in the eye.', 'I am a black circle.', 'I get big in dim light.'] },
      { a: 'molar', clues: ['We are in the mouth.', 'We are at the back.', 'We grind the food.'] },
    ],
    y34: [
      { a: 'skull', clues: ['I am a bone.', 'I protect something soft.', 'I am in the head.'] },
      { a: 'ribs', clues: ['We are bones.', 'We protect the heart.', 'We go round the chest.'] },
      { a: 'kneecap', clues: ['I am a bone.', 'I am small and round.', 'I am in the leg.'] },
      { a: 'biceps', clues: ['I am a muscle.', 'I pull a bone.', 'I bend the arm.'] },
      { a: 'stomach', clues: ['I am inside the tummy.', 'I work by myself.', 'I churn the food.'] },
      { a: 'liver', clues: ['I am inside the body.', 'I am big.', 'I sit next to the stomach.'] },
      { a: 'incisor', clues: ['We are in the mouth.', 'We are at the front.', 'We cut the food.'] },
      { a: 'molar', clues: ['We are in the mouth.', 'We are at the back.', 'We grind the food.'] },
      { a: 'eye', clues: ['I am on the face.', 'I send messages to the brain.', 'I have a pupil.'] },
      { a: 'brain', clues: ['I am in the head.', 'I am soft.', 'I send messages to the muscles.'] },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.senses = {
    id: 'senses', title: 'Seeing and hearing', short: 'Senses', emoji: '\uD83D\uDC41\uFE0F', STAGES, BANKS, OPTS, SORTS, CLUES, CAUSE,
    words: { item: 'question', items: 'questions', expert: 'Eye and ear expert', expertLine: 'You know the parts of the eye and the ear, and how light and sound get to them.' },
  };
})();
