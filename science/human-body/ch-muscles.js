/* My Body – chapter: my muscles (ch-muscles.js). 11 stages, Year 3 to Year 7.
   Year 3 (National Curriculum, Animals including humans): "identify that humans and some other animals have
   skeletons and muscles for support, protection and movement". KS3: "the function of muscles and examples of
   antagonistic muscles" and "biomechanics: the interaction between skeleton and muscles, including the measurement
   of force exerted by different muscles".
   The big idea is shown, not told: the same arm straight and bent, so the child sees the biceps get short and fat.
   He taps the biceps and the arm bends (games.js: press).
   Stage ids never change (kit/curriculum.js "science/human-body/muscles.html").
   Pictures: 'muscles' (front), 'musclesBack' (back), 'arm' and 'armBent' (one arm from the side), 'inside';
   for Year 7 (y7-art.js) 'leg' and 'legBent', 'armCup' and 'seesaw' (levers), 'meter-…' (the force meter). */
(function () {
  'use strict';

  const ARM = ['arm', 'armBent'];
  const FRONT = ['shoulderMuscle', 'chestMuscle', 'tummyMuscles', 'thighMuscle'];
  const BACK = ['backMuscles', 'bottomMuscle', 'calfMuscle'];
  const LEG = ['leg', 'legBent'], LEVER = ['pivot', 'load', 'effort'];

  const STAGES = [
    { id: 'move', name: 'Muscles move bones', short: 'Muscles move', band: 'y3', skill: 'Muscles',
      line: 'A muscle pulls my bone, and I move. My biceps bends my arm. Then it is short and fat.',
      steps: [
        { note: 'The biceps or the bone?', mix: [{ k: 'tap', pool: ['biceps', 'upperArmBone'], n: 2, views: ARM }] },
        { note: 'Tap the muscle and watch the arm bend', mix: [{ k: 'press', bank: 'bend', n: 2 }, { k: 'tap', pool: ['biceps', 'upperArmBone'], n: 2, views: ARM }] },
        { note: 'No glows', mix: [{ k: 'press', bank: 'bend', n: 2 }, { k: 'tap', pool: ['biceps', 'upperArmBone'], n: 0, views: ARM }] },
      ] },
    { id: 'pull', name: 'Muscles pull', short: 'Muscles pull', band: 'y3', skill: 'How muscles work', same: true,
      line: 'Muscles only pull. They never push. My biceps bends my arm. My triceps pulls it straight. A tendon joins muscle to bone.',
      steps: [
        { note: 'Which one straightens it?', mix: [{ k: 'tap', pool: ['triceps', 'biceps'], n: 2, views: ARM }] },
        { note: 'Bend it, straighten it', mix: [{ k: 'press', bank: 'both', n: 2 }, { k: 'tap', pool: ['tendon', 'triceps', 'biceps'], n: 3, views: ARM }] },
        { note: 'Which part does this job?', mix: [{ k: 'press', bank: 'both', n: 2 }, { k: 'jobTap', pool: ['tendon', 'biceps', 'triceps'], n: 3, views: ARM }] },
      ] },
    { id: 'label', name: 'Muscles at my front', short: 'Front muscles', band: 'y3', skill: 'Labelling the muscles', same: true,
      line: 'At my front I have shoulder muscles, chest muscles, tummy muscles and thigh muscles.',
      steps: [
        { note: '2 muscles glow', mix: [{ k: 'tap', pool: FRONT, n: 2, views: ['muscles'] }] },
        { note: '4 muscles glow', mix: [{ k: 'tap', pool: FRONT, n: 4, views: ['muscles'] }] },
        { note: '4 labels', mix: [{ k: 'label', pool: FRONT, n: 4, views: ['muscles'] }, { k: 'tap', pool: FRONT, n: 0, views: ['muscles'] }] },
      ] },
    { id: 'back', name: 'Muscles at my back', short: 'Back muscles', band: 'y3', skill: 'Labelling the muscles', same: true,
      line: 'At my back I have back muscles, a bottom muscle, and calf muscles in my legs.',
      steps: [
        { note: '2 muscles glow', mix: [{ k: 'tap', pool: BACK, n: 2, views: ['musclesBack'] }] },
        { note: '3 muscles glow', mix: [{ k: 'tap', pool: BACK, n: 3, views: ['musclesBack'] }] },
        { note: '3 labels, and the front again', mix: [{ k: 'label', pool: BACK, n: 3, views: ['musclesBack'] }, { k: 'tap', pool: FRONT, n: 4, views: ['muscles'] }] },
      ] },
    { id: 'brain', name: 'My brain tells my muscles', short: 'Brain and muscles', band: 'y3', skill: 'The brain and the muscles',
      line: 'My brain sends a message to my muscles. The message tells them to pull.',
      steps: [
        { note: 'Follow the message, 2 parts glow', mix: [{ k: 'follow', path: ['brain', 'arm', 'hand'], thing: 'message', n: 2, views: ['signals'], ask: 'I want to wave. Where does the message go next?', others: ['mouth', 'tummy'] }] },
        { note: 'Where does the message start?', mix: [{ k: 'jobTap', pool: ['brain'], n: 0, views: ['signals'] }, { k: 'follow', path: ['brain', 'arm', 'hand'], thing: 'message', n: 3, views: ['signals'], ask: 'I want to wave. Where does the message go next?', others: ['mouth', 'tummy'] }] },
      ] },
    { id: 'byself', name: 'Muscles that work by themselves', short: 'By themselves', band: 'y4', skill: 'Muscles inside the body',
      line: 'Some muscles work by themselves, even when I sleep: my heart, my stomach and my oesophagus.',
      steps: [
        { note: '3 to sort', mix: [{ k: 'sort', bank: 'byself', n: 3 }] },
        { note: '4 to sort', mix: [{ k: 'sort', bank: 'byself', n: 4 }] },
        { note: '6 to sort', mix: [{ k: 'sort', bank: 'byself', n: 6 }] },
      ] },
    // ---------- KS3 ----------
    { id: 'pairs', name: 'Muscle pairs', short: 'Pairs', band: 'y7', skill: 'Antagonistic muscles', noJump: true,
      line: 'When a muscle contracts, it gets shorter and pulls. When it relaxes, it gets longer. My biceps and triceps work as a pair: one contracts while the other relaxes. This is called an antagonistic pair.',
      steps: [
        { note: 'Which muscle contracts?', mix: [{ k: 'press', bank: 'contract' }] },
        { note: 'Which contracts? Which relaxes?', mix: [{ k: 'press', bank: 'contract' }, { k: 'press', bank: 'relax' }] },
        { note: 'Which relaxes?', mix: [{ k: 'press', bank: 'relax' }, { k: 'press', bank: 'contract' }] },
      ] },
    { id: 'thigh', name: 'The pair in my thigh', short: 'Thigh pair', band: 'y7', skill: 'Muscle pairs in the leg',
      line: 'My thigh has a pair too. The hamstrings are at the back. They bend my knee. The quadriceps is at the front. It straightens my knee.',
      steps: [
        { note: 'Find them', mix: [{ k: 'tap', pool: ['quadriceps', 'hamstrings'], n: 2, views: LEG }, { k: 'press', bank: 'kick' }] },
        { note: 'Kick and bend', mix: [{ k: 'press', bank: 'kick' }, { k: 'jobTap', pool: ['quadriceps', 'hamstrings'], n: 2, views: LEG }] },
        { note: 'Which one relaxes?', mix: [{ k: 'press', bank: 'kickRelax' }, { k: 'press', bank: 'kick' }, { k: 'press', bank: 'relax' }] },
      ] },
    { id: 'levers', name: 'My arm is a lever', short: 'Levers', band: 'y7', skill: 'Muscles and levers',
      line: 'My arm works like a lever. The load is the thing I lift. The effort is the pull of my biceps. The pivot is the place that turns: my elbow.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: LEVER, n: 2, views: ['armCup'] }] },
        { note: 'On my arm: names with faint guides', mix: [{ k: 'tap', pool: LEVER, n: 3, views: ['armCup'] }, { k: 'label', pool: LEVER, n: 3, guide: true, views: ['armCup'] }] },
        { note: 'On my arm, then on a seesaw', mix: [{ k: 'label', pool: LEVER, n: 3, views: ['armCup'] }, { k: 'label', pool: LEVER, n: 3, views: ['seesaw'] }, { k: 'tap', pool: LEVER, n: 3, views: ['seesaw'] }] },
      ] },
    { id: 'force', name: 'How hard do muscles pull?', short: 'Force', band: 'y7', skill: 'Measuring force',
      line: 'A pull is a force. A force meter measures it, in newtons. We write N for newtons.',
      steps: [
        { note: 'Read the pointer: 2 answers', mix: [{ k: 'choose', bank: 'read', n: 2 }] },
        { note: '3 answers; which muscle pulled harder?', mix: [{ k: 'choose', bank: 'read', n: 3 }, { k: 'press', bank: 'harder' }] },
        { note: 'Compare two muscles', mix: [{ k: 'press', bank: 'harder' }, { k: 'choose', bank: 'read', n: 3 }] },
      ] },
    { id: 'gamePull', name: 'Game: Be the brain (muscle pairs)', short: 'Be the brain 2', band: 'y7', skill: 'Which muscle must contract', noJump: true, sidetrackable: true, gateNeed: 6,
      line: 'You are my brain! Tell the right muscle to contract.',
      steps: [
        { note: 'My arm', mix: [{ k: 'brain', bank: 'arm', n: 2 }] },
        { note: 'My arm and my leg', mix: [{ k: 'brain', bank: 'both', n: 2 }] },
      ] },
  ];

  // Reading the force meter: the pointer stops at one of its marks.
  const N = (n) => n + ' newtons (' + n + ' N)';
  const OPTS = [20, 40, 60, 80].reduce((o, n) => { o['n' + n] = { word: N(n) }; return o; }, {});
  const read = (who, n) => ({ q: 'How hard does my ' + who + ' pull?', view: 'meter-' + who + n, a: 'n' + n, opts: ['n20', 'n40', 'n60', 'n80'], tip: 'Look at the number by the red pointer.' });
  const BANKS = { read: [read('arm', 20), read('leg', 80), read('arm', 60), read('leg', 40), read('arm', 40), read('leg', 60)] };

  // Sort it (games.js): which muscles does he choose to move?
  const SORTS = {
    byself: { ask: 'Do I move it, or does it work by itself?', groups: [
      { id: 'me', word: 'I move it', of: ['biceps', 'thighMuscle', 'tummyMuscles'], tip: 'I choose when this muscle pulls.' },
      { id: 'self', word: 'works by itself', of: ['heart', 'stomach', 'oesophagus'], tip: 'This one works even when I sleep.' },
    ] },
  };
  // Press and watch (games.js): the muscle he taps moves the arm.
  const PAIR = ['biceps', 'triceps'], THIGH = ['quadriceps', 'hamstrings'], TWO = ['biceps', 'quadriceps'];
  const PRESS = {
    bend: [{ view: 'arm', ask: 'Make my arm bend. What pulls the bone?', a: 'biceps', from: ['biceps', 'upperArmBone'], to: 'armBent', tip: 'A muscle pulls. It is at the top of my arm.', then: 'My biceps pulls, and my arm bends.' }],
    both: [
      { view: 'arm', ask: 'Bend my arm. Tap the muscle that pulls.', a: 'biceps', from: ['biceps', 'triceps'], to: 'armBent', tip: 'It is on top of the bone.', then: 'My biceps bends it.' },
      { view: 'armBent', ask: 'Make my arm straight. Tap the muscle that pulls.', a: 'triceps', from: ['biceps', 'triceps'], to: 'arm', tip: 'It is under the bone.', then: 'My triceps pulls it straight.' },
    ],
    contract: [
      { view: 'armBent', ask: 'Straighten my arm. Tap the muscle that contracts.', a: 'triceps', from: PAIR, to: 'arm', tip: 'It is under the bone.', then: 'My triceps contracts. My biceps relaxes.' },
      { view: 'arm', ask: 'Bend my arm. Tap the muscle that contracts.', a: 'biceps', from: PAIR, to: 'armBent', tip: 'It is on top of the bone.', then: 'My biceps contracts. My triceps relaxes.' },
    ],
    relax: [
      { view: 'arm', ask: 'My arm is going to bend. Tap the muscle that relaxes.', a: 'triceps', from: PAIR, to: 'armBent', tip: 'My biceps contracts to bend it. The other one relaxes.', then: 'My triceps relaxes. It gets longer.' },
      { view: 'armBent', ask: 'My arm is going to straighten. Tap the muscle that relaxes.', a: 'biceps', from: PAIR, to: 'arm', tip: 'My triceps contracts to straighten it. The other one relaxes.', then: 'My biceps relaxes. It gets longer.' },
    ],
    kick: [
      { view: 'legBent', ask: 'Kick! Tap the muscle that straightens my knee.', a: 'quadriceps', from: THIGH, to: 'leg', tip: 'It is on top, at the front of my thigh.', then: 'My quadriceps contracts, and I kick.' },
      { view: 'leg', ask: 'Bend my knee. Tap the muscle that contracts.', a: 'hamstrings', from: THIGH, to: 'legBent', tip: 'It is underneath, at the back of my thigh.', then: 'My hamstrings contract, and my knee bends.' },
    ],
    kickRelax: [
      { view: 'legBent', ask: 'I am going to kick. Tap the muscle that relaxes.', a: 'hamstrings', from: THIGH, to: 'leg', tip: 'My quadriceps contracts to kick. The other one relaxes.', then: 'My hamstrings relax. They get longer.' },
      { view: 'leg', ask: 'My knee is going to bend. Tap the muscle that relaxes.', a: 'quadriceps', from: THIGH, to: 'legBent', tip: 'My hamstrings contract to bend it. The other one relaxes.', then: 'My quadriceps relaxes. It gets longer.' },
    ],
    harder: [
      { view: 'meters-40-80', ask: 'Which muscle pulled harder?', a: 'quadriceps', from: TWO, tip: 'Look for the bigger number.', then: '80 newtons is more than 40 newtons.' },
      { view: 'meters-60-20', ask: 'Which muscle pulled harder this time?', a: 'biceps', from: TWO, tip: 'Look for the bigger number.', then: '60 newtons is more than 20 newtons.' },
      { view: 'meters-20-60', ask: 'Which muscle pulled with 60 newtons?', a: 'quadriceps', from: TWO, tip: 'Look at the numbers by the red pointers.', then: 'My quadriceps pulled with 60 newtons.' },
      { view: 'meters-80-40', ask: 'Which muscle pulled with 80 newtons?', a: 'biceps', from: TWO, tip: 'Look at the numbers by the red pointers.', then: 'My biceps pulled with 80 newtons.' },
    ],
  };

  // Be the brain (games.js): what I want to do, and the muscle that must contract.
  const o = (say, view, part, from, to, then) => ({ say, view, part, from, to, then });
  const ARMS = [
    o('I want to lift my cup.', 'arm', 'biceps', PAIR, 'armBent', 'My biceps contracts. Up it goes!'),
    o('I want to push the door shut.', 'armBent', 'triceps', PAIR, 'arm', 'My triceps contracts. The door shuts.'),
    o('I want to touch my nose.', 'arm', 'biceps', PAIR, 'armBent', 'My biceps contracts. My arm bends.'),
    o('I want to reach for a book.', 'armBent', 'triceps', PAIR, 'arm', 'My triceps contracts. My arm is straight.'),
  ];
  const ORDERS = { arm: ARMS, both: ARMS.concat([
    o('I want to kick the ball.', 'legBent', 'quadriceps', THIGH, 'leg', 'My quadriceps contracts. What a kick!'),
    o('I want to bend my knee.', 'leg', 'hamstrings', THIGH, 'legBent', 'My hamstrings contract. My knee bends.'),
  ]) };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.muscles = {
    id: 'muscles', title: 'My muscles', short: 'Muscles', emoji: '💪', STAGES, BANKS, OPTS, SORTS, PRESS, ORDERS,
    words: { item: 'question', items: 'questions', expert: 'Muscle expert', expertLine: 'You know the muscles, how they pull in pairs, and how the arm works as a lever.' },
  };
})();
