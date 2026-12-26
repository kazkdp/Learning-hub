/* My Body – chapter: my muscles (ch-muscles.js). 7 stages, Year 3 to KS3.
   Year 3 (National Curriculum, Animals including humans): "identify that humans and some other animals have
   skeletons and muscles for support, protection and movement". KS3: "the function of muscles and examples of
   antagonistic muscles" and "biomechanics: the interaction between skeleton and muscles, including the measurement
   of force exerted by different muscles".
   The big idea is shown, not told: the same arm straight and bent, so the child sees the biceps get short and fat.
   He taps the biceps and the arm bends (games.js: press).
   Stage ids never change (kit/curriculum.js "science/human-body/muscles.html").
   Pictures: 'muscles' (front), 'musclesBack' (back), 'arm' and 'armBent' (one arm from the side), 'inside'. */
(function () {
  'use strict';

  const ARM = ['arm', 'armBent'];
  const FRONT = ['shoulderMuscle', 'chestMuscle', 'tummyMuscles', 'thighMuscle'];
  const BACK = ['backMuscles', 'bottomMuscle', 'calfMuscle'];
  const KS3F = ['biceps', 'quadriceps', 'chestMuscle', 'tummyMuscles'];

  const go = (id, wrong, view, ask, clue, then, act) => ({ id, with: wrong, view, ask, clue, then, do: act });
  const CALF = 'It is at the back of my leg.', SHOULDER = 'It is at the top of my arm.', THIGH = 'It is the big one above my knee.';
  const TIPTOE = go('calfMuscle', ['shoulderMuscle'], 'muscleSide', 'I stand on my toes. Which muscle pulls?', CALF, 'My calf muscle lifts my heel.', 'tiptoe');
  const ARMOUT = go('shoulderMuscle', ['thighMuscle'], 'muscleMe', 'I lift my arm to the side. Which muscle pulls?', SHOULDER, 'My shoulder muscle lifts my arm.', 'armSide');
  const SITUP = go('tummyMuscles', ['calfMuscle', 'shoulderMuscle'], 'muscleMat', 'I sit up. Which muscles pull?', 'They are at the front, in the middle.', 'My tummy muscles sit me up.', 'sitsUp');
  const STANDUP = go('thighMuscle', ['shoulderMuscle', 'chestMuscle'], 'muscleSquat', 'I stand up. Which muscle pulls?', THIGH, 'My thigh muscles straighten my legs.', 'squatUp');
  const STAIRS = go('bottomMuscle', ['chestMuscle', 'shoulderMuscle'], 'muscleStairs', 'I climb the stairs. Which muscle pushes me up?', 'It is at the back, where I sit.', 'My bottom muscles push me up.', 'stepUp');

  const STAGES = [
    { id: 'move', name: 'Muscles move bones', short: 'Muscles move', band: 'y3', skill: 'Muscles',
      line: 'A muscle pulls my bone, and I move. My biceps bends my arm. Then it is short and fat.',
      steps: [
        { note: 'The biceps or the bone?', mix: [{ k: 'tap', pool: ['biceps', 'upperArmBone'], n: 2, views: ARM }] },
        { note: 'Tap the muscle and watch the arm bend', mix: [{ k: 'press', bank: 'bend', n: 2 }, { k: 'tap', pool: ['biceps', 'upperArmBone'], n: 2, views: ARM }] },
        { note: 'No glows', mix: [{ k: 'press', bank: 'bend', n: 2 }, { k: 'tap', pool: ['biceps', 'upperArmBone'], n: 0, views: ARM }, { k: 'name', pool: ['biceps', 'upperArmBone'], n: 2, views: ARM }] },
      ] },
    { id: 'pull', name: 'Muscles pull', short: 'Muscles pull', band: 'y3', skill: 'How muscles work', same: true,
      line: 'Muscles only pull. They never push. My biceps bends my arm. My triceps pulls it straight. A tendon joins muscle to bone.',
      steps: [
        { note: 'Which one straightens it?', mix: [{ k: 'tap', pool: ['triceps', 'biceps'], n: 2, views: ARM }] },
        { note: 'Bend it, straighten it', mix: [{ k: 'press', bank: 'both', n: 2 }, { k: 'tap', pool: ['tendon', 'triceps', 'biceps'], n: 3, views: ARM }] },
        { note: 'Which part does this job?', mix: [{ k: 'press', bank: 'both', n: 2 }, { k: 'jobTap', pool: ['tendon', 'biceps', 'triceps'], n: 3, views: ARM }] },
      ] },
    { id: 'label', name: 'My big muscles', short: 'Big muscles', band: 'y3', skill: 'Where the big muscles are',
      line: 'My shoulder muscle lifts my arm. My thigh muscles straighten my legs. My tummy muscles sit me up. My calf muscle lifts my heel.',
      steps: [
        { note: 'Which muscle pulls? 2 glow', mix: [{ k: 'tap', goes: [TIPTOE, ARMOUT], views: ['muscleSide'] }] },
        { note: '3 glow', mix: [{ k: 'tap', goes: [SITUP, STANDUP], views: ['muscleMat'] }] },
        { note: 'The stairs; 4 names in front, 3 behind', mix: [{ k: 'tap', goes: [STAIRS], views: ['muscleStairs'] }, { k: 'label', pool: FRONT, n: 4, views: ['muscleMeSoft'] }, { k: 'label', pool: BACK, n: 3, views: ['musclesBack'] }] },
      ],
      another: [{ k: 'choose', bank: 'kidMoves' }] },
    { id: 'brain', name: 'My brain tells my muscles', short: 'Brain and muscles', band: 'y3', skill: 'The brain and the muscles',
      line: 'My brain sends a message to my muscles. The message tells them to pull.',
      steps: [
        { note: 'Follow the message, 2 parts glow', mix: [{ k: 'follow', path: ['brain', 'arm', 'hand'], thing: 'message', n: 2, views: ['signals'], ask: 'I want to wave. Where does the message go next?', others: ['mouth', 'tummy'] }] },
        { note: 'Where does the message start?', mix: [{ k: 'jobTap', pool: ['brain'], others: ['mouth', 'tummy', 'hand'], n: 0, views: ['signals'], ask: 'Which part sends the message? Tap it.' }, { k: 'follow', path: ['brain', 'arm', 'hand'], thing: 'message', n: 3, views: ['signals'], ask: 'I want to wave. Where does the message go next?', others: ['mouth', 'tummy'] }, { k: 'follow', path: ['brain', 'mouth'], thing: 'message', n: 3, views: ['signals'], ask: 'I want to bite an apple. Where does the message go?', others: ['hand', 'tummy'] }] },
      ] },
    { id: 'byself', name: 'Muscles that work by themselves', short: 'By themselves', band: 'y4', skill: 'Muscles inside the body',
      line: 'Some muscles work by themselves, even when I sleep. My heart, stomach and oesophagus do.',
      steps: [
        { note: '3 to sort', mix: [{ k: 'sort', bank: 'byself', n: 3 }] },
        { note: '4 to sort', mix: [{ k: 'sort', bank: 'byself', n: 4 }] },
        { note: '6 to sort', mix: [{ k: 'sort', bank: 'byself', n: 6 }] },
      ] },
    // ---------- KS3 ----------
    { id: 'pairs', name: 'Muscle pairs', short: 'Pairs', band: 'y7', skill: 'Antagonistic muscles', noJump: true, fluent: true,
      line: 'Muscles work in pairs. To bend the arm, the biceps contracts and the triceps relaxes. To straighten it, the triceps contracts and the biceps relaxes. Two muscles that work as a pair like this are called antagonistic muscles. In the thigh, the quadriceps straightens the leg and the hamstrings bend it.',
      steps: [
        { note: 'Which muscle bends the arm? Which straightens it?', mix: [{ k: 'jobTap', pool: ['biceps', 'triceps'], n: 2, views: ARM }, { k: 'choose', bank: 'pairs', n: 2 }] },
        { note: 'Contract and relax', mix: [{ k: 'choose', bank: 'pairs', n: 3 }, { k: 'jobTap', pool: ['biceps', 'triceps'], n: 2, views: ARM }] },
        { note: 'The thigh: quadriceps and hamstrings', mix: [{ k: 'jobTap', pool: ['quadriceps'], n: 0, views: ['muscles'] }, { k: 'jobTap', pool: ['hamstrings'], n: 0, views: ['musclesBack'] }, { k: 'choose', bank: 'thigh', n: 3 }] },
      ] },
    { id: 'levers', name: 'Joints and levers', short: 'Levers', band: 'y7', skill: 'Muscles and levers', fluent: true,
      line: 'The arm is a lever. The elbow is the pivot. The biceps gives the pull (the effort), and the cup in the hand is the load. A force meter (newton meter) measures how hard a muscle pulls. Force is measured in newtons.',
      steps: [
        { note: 'Pivot, effort and load', mix: [{ k: 'choose', bank: 'levers', n: 3 }, { k: 'label', pool: ['biceps', 'triceps', 'elbow', 'upperArmBone'], n: 4, views: ['armBent'] }] },
        { note: 'Measuring force; every label', mix: [{ k: 'choose', bank: 'levers', n: 3 }, { k: 'choose', bank: 'force', n: 3 }, { k: 'label', pool: KS3F, n: 4, views: ['muscles'] }, { k: 'label', pool: ['triceps', 'hamstrings', 'calfMuscle', 'bottomMuscle'], n: 4, views: ['musclesBack'] }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    relaxT: O('They relax and get longer.'), contractT: O('They contract too.'), pushT: O('They push the leg straight.'),
    relaxes: O('It relaxes and gets longer.'), contractsToo: O('It contracts too.'), breaks: O('It pushes the forearm down.'),
    shorter: O('It gets shorter and pulls.'), longer: O('It gets longer and pushes.'), still: O('It stays the same.'),
    antagonistic: O('antagonistic muscles'), twin: O('twin muscles'), helper: O('helper muscles'),
    elbowPivot: O('the elbow, where it bends'), bicepsEffort: O('the biceps, when it pulls'), cupLoad: O('the cup in the hand', '☕'),
    forceMeter: O('pull on a force meter (newton meter)'), ruler: O('measure the arm with a ruler'), thermo: O('measure how warm it is with a thermometer'),
    newtons: O('newtons'), metres: O('metres'), litres: O('litres'),
  };
  const muscle = (word, id) => ({ word, prop: 'card-' + id });
  Object.assign(OPTS, { shoulderM: muscle('shoulder muscle', 'shoulderMuscle'), calfM: muscle('calf muscle', 'calfMuscle'), thighM: muscle('thigh muscle', 'thighMuscle'), chestM: muscle('chest muscle', 'chestMuscle'), tummyM: muscle('tummy muscles', 'tummyMuscles') });
  const pulls = (q, a, wrong, tip, after, o) => Object.assign({ q, say: q.split(/(?<=[.?]) /), a, opts: [a].concat(wrong), tip, after }, o);
  const BANKS = {
    kidMoves: [pulls('I reach up. Which muscle pulls?', 'shoulderM', ['calfM'], SHOULDER, 'My shoulder muscle lifts my arm.', { view: 'kidReach', do: 'nod' }), pulls('I push the pedals. Which muscle pulls?', 'thighM', ['chestM', 'shoulderM'], THIGH, 'My thigh muscles push the pedals.', { prop: 'cycling' }), pulls('I stand on my toes. Which muscle pulls?', 'calfM', ['tummyM'], CALF, 'My calf muscle lifts my heel.', { view: 'tipSide' })],
    pairs: [
      { q: 'To bend the arm, the biceps contracts. What does the triceps do?', view: 'armBent', glow: ['triceps'], a: 'relaxes', opts: ['relaxes', 'contractsToo', 'breaks'] },
      { q: 'What happens to a muscle when it contracts?', view: 'armBent', glow: ['biceps'], a: 'shorter', opts: ['shorter', 'longer', 'still'] },
      { q: 'Two muscles that pull a bone in opposite ways are called…', view: 'arm', glow: ['biceps', 'triceps'], a: 'antagonistic', opts: ['antagonistic', 'twin', 'helper'] },
      { q: 'To straighten the arm, which muscle contracts?', view: 'arm', a: 'triceps', opts: ['triceps', 'biceps'] },
    ],
    thigh: [
      { q: 'Which muscle straightens the leg at the knee?', view: 'muscles', a: 'quadriceps', opts: ['quadriceps', 'hamstrings', 'calfMuscle'] },
      { q: 'Which muscles bend the leg at the knee?', view: 'musclesBack', a: 'hamstrings', opts: ['hamstrings', 'quadriceps', 'shinMuscle'] },
      { q: 'The quadriceps contracts to kick a ball. What do the hamstrings do?', view: 'muscles', glow: ['quadriceps'], a: 'relaxT', opts: ['relaxT', 'contractT', 'pushT'] },
    ],
    levers: [
      { q: 'The arm lifts a cup. What is the pivot?', view: 'armCup', a: 'elbowPivot', opts: ['elbowPivot', 'bicepsEffort', 'cupLoad'] },
      { q: 'The arm lifts a cup. What gives the pull (the effort)?', view: 'armCup', a: 'bicepsEffort', opts: ['bicepsEffort', 'elbowPivot', 'cupLoad'] },
      { q: 'The arm lifts a cup. What is the load?', view: 'armCup', a: 'cupLoad', opts: ['cupLoad', 'elbowPivot', 'bicepsEffort'] },
    ],
    force: [
      { q: 'How can you measure how hard a muscle can pull?', pic: '💪', a: 'forceMeter', opts: ['forceMeter', 'ruler', 'thermo'] },
      { q: 'What is force measured in?', pic: '💪', a: 'newtons', opts: ['newtons', 'metres', 'litres'] },
    ],
  };

  // Sort it (games.js): which muscles does he choose to move?
  const SORTS = {
    byself: { ask: 'Do I move it, or does it work by itself?', groups: [
      { id: 'me', word: 'I move it', of: ['biceps', 'thighMuscle', 'tummyMuscles'], tip: 'I choose when this muscle pulls.' },
      { id: 'self', word: 'works by itself', of: ['heart', 'stomach', 'oesophagus'], tip: 'This one works even when I sleep.' },
    ] },
  };
  // Press and watch (games.js): the muscle he taps moves the arm.
  const PRESS = {
    bend: [{ view: 'arm', ask: 'Make my arm bend. What pulls the bone?', a: 'biceps', from: ['biceps', 'upperArmBone'], to: 'armBent', tip: 'A muscle pulls. It is at the top of my arm.', then: 'My biceps pulls, and my arm bends.' }],
    both: [
      { view: 'arm', ask: 'Bend my arm. Tap the muscle that pulls.', a: 'biceps', from: ['biceps', 'triceps'], to: 'armBent', tip: 'It is on top of the bone.', then: 'My biceps bends it.' },
      { view: 'armBent', ask: 'Make my arm straight. Tap the muscle that pulls.', a: 'triceps', from: ['biceps', 'triceps'], to: 'arm', tip: 'It is under the bone.', then: 'My triceps pulls it straight.' },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.muscles = {
    id: 'muscles', title: 'My muscles', short: 'Muscles', emoji: '💪', STAGES, BANKS, OPTS, SORTS, PRESS,
    words: { item: 'question', items: 'questions', expert: 'Muscle expert', expertLine: 'You know the muscles, how they pull in pairs, and how the arm works as a lever.' },
  };
})();
