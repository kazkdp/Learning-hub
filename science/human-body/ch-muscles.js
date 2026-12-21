/* My Body – chapter: my muscles (ch-muscles.js). 6 stages, Year 3 to KS3.
   Year 3 (National Curriculum, Animals including humans): "identify that humans and some other animals have
   skeletons and muscles for support, protection and movement". KS3: "the function of muscles and examples of
   antagonistic muscles" and "biomechanics: the interaction between skeleton and muscles, including the measurement
   of force exerted by different muscles".
   The big idea is shown, not told: the same arm straight and bent, so the child sees the biceps get short and fat.
   (The moving arm comes later, with the animations: Kas, 21 Dec 2026.)
   Stage ids never change (kit/curriculum.js "science/human-body/muscles.html").
   Pictures: 'muscles' (front), 'musclesBack' (back), 'arm' and 'armBent' (one arm from the side), 'inside'. */
(function () {
  'use strict';

  const ARM = ['arm', 'armBent'];
  const FRONT = ['shoulderMuscle', 'chestMuscle', 'biceps', 'tummyMuscles', 'thighMuscle', 'shinMuscle'];
  const BACK = ['backMuscles', 'triceps', 'bottomMuscle', 'calfMuscle'];
  const FIRST = ['biceps', 'tummyMuscles', 'thighMuscle'];
  const KS3F = ['biceps', 'quadriceps', 'chestMuscle', 'tummyMuscles'];
  const STRAIGHT = { view: 'arm' }, BENT = { view: 'armBent' };

  const STAGES = [
    { id: 'move', name: 'Muscles move bones', short: 'Muscles move', band: 'y3', skill: 'Muscles',
      line: 'Muscles are joined to the bones. When a muscle gets shorter, it pulls a bone and the body moves. The biceps bends the arm: it gets short and fat. When the arm is straight, the biceps is long and thin. The triceps straightens the arm.',
      steps: [
        { note: 'The biceps or the bone?', mix: [{ k: 'tap', pool: ['biceps', 'upperArmBone'], n: 2, views: ARM }] },
        { note: 'Straight arm, bent arm', mix: [{ k: 'choose', bank: 'shape', n: 2 }, { k: 'tap', pool: ['biceps', 'triceps', 'upperArmBone'], n: 3, views: ARM }] },
        { note: 'What moves the bones?', mix: [{ k: 'choose', bank: 'shape', n: 2 }, { k: 'choose', bank: 'move', n: 3 }] },
      ] },
    { id: 'label', name: 'Label the muscles', short: 'Labels', band: 'y3', skill: 'Labelling the muscles',
      line: 'Put the names of the muscles on the body: from the front, and from behind.',
      steps: [
        { note: '3 labels, with faint guides', mix: [{ k: 'label', pool: FIRST, n: 3, guide: true, views: ['muscles'] }] },
        { note: 'Find them, front and back', mix: [{ k: 'tap', pool: FRONT, n: 3, views: ['muscles'] }, { k: 'tap', pool: BACK, n: 3, views: ['musclesBack'] }] },
        { note: '4 labels, front and back', mix: [{ k: 'label', pool: FRONT, n: 4, views: ['muscles'] }, { k: 'label', pool: BACK, n: 3, views: ['musclesBack'] }] },
        { note: '6 labels', mix: [{ k: 'label', pool: FRONT, n: 6, views: ['muscles'] }, { k: 'label', pool: BACK, n: 4, views: ['musclesBack'] }] },
      ] },
    { id: 'pull', name: 'Muscles pull', short: 'Muscles pull', band: 'y3', skill: 'How muscles work',
      line: 'A tendon joins a muscle to a bone. Muscles can only pull. They cannot push.',
      steps: [
        { note: 'Find the tendon', mix: [{ k: 'tap', pool: ['tendon', 'triceps', 'upperArmBone'], n: 3, views: ARM }, { k: 'choose', bank: 'pull', n: 3 }] },
        { note: 'Pull, not push', mix: [{ k: 'choose', bank: 'pull', n: 3 }, { k: 'jobTap', pool: ['tendon', 'biceps', 'triceps'], n: 3, views: ARM }] },
      ] },
    { id: 'byself', name: 'Muscles that work by themselves', short: 'By themselves', band: 'y4', skill: 'Muscles inside the body', same: true,
      line: 'Some muscles work by themselves, without you thinking about it. The heart is a muscle. The stomach and the oesophagus have muscles too: the stomach\u2019s muscles churn the food, and the oesophagus squeezes it down.',
      steps: [
        { note: 'Which muscles work by themselves?', mix: [{ k: 'choose', bank: 'byself', n: 3 }, { k: 'tap', pool: ['stomach', 'oesophagus'], n: 2, views: ['inside'] }] },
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
    shortFat: O('short and fat'), longThin: O('long and thin'),
    musclesPull: O('muscles pulling on them'), skinPush: O('the skin pushing them'), bloodMove: O('the blood flowing past them'),
    onlyPull: O('No. Muscles can only pull.'), push: O('Yes. Muscles push and pull.'),
    pullsUp: O('It gets shorter and pulls the forearm up.'), pushesUp: O('It gets longer and pushes the forearm up.'),
    toBone: O('the bones'), toSkin: O('the hair'), toNothing: O('nothing: they float'),
    heart: O('the heart', '🫀'), thinkBiceps: O('the biceps'), thinkThigh: O('a thigh muscle'),
    churn: O('They churn the food.'), kick: O('They kick a ball.'), wave: O('They wave hello.'),
    relaxT: O('They relax and get longer.'), contractT: O('They contract too.'), pushT: O('They push the leg straight.'),
    relaxes: O('It relaxes and gets longer.'), contractsToo: O('It contracts too.'), breaks: O('It pushes the forearm down.'),
    shorter: O('It gets shorter and pulls.'), longer: O('It gets longer and pushes.'), still: O('It stays the same.'),
    antagonistic: O('antagonistic muscles'), twin: O('twin muscles'), helper: O('helper muscles'),
    elbowPivot: O('the elbow, where it bends'), bicepsEffort: O('the biceps, when it pulls'), cupLoad: O('the cup in the hand', '☕'),
    forceMeter: O('pull on a force meter (newton meter)'), ruler: O('measure the arm with a ruler'), thermo: O('measure how warm it is with a thermometer'),
    newtons: O('newtons'), metres: O('metres'), litres: O('litres'),
  };
  const BANKS = {
    shape: [
      { q: 'This arm is bent. Look at the biceps. Is it short and fat, or long and thin?', view: 'armBent', glow: ['biceps'], a: 'shortFat', opts: ['shortFat', 'longThin'] },
      { q: 'This arm is straight. Look at the biceps. Is it short and fat, or long and thin?', view: 'arm', glow: ['biceps'], a: 'longThin', opts: ['longThin', 'shortFat'] },
    ],
    move: [
      { q: 'What makes the bones move?', view: 'armBent', a: 'musclesPull', opts: ['musclesPull', 'skinPush', 'bloodMove'] },
      { q: 'Muscles are joined to…', view: 'arm', a: 'toBone', opts: ['toBone', 'toSkin', 'toNothing'] },
      { q: 'Which muscle bends the arm?', view: 'armBent', a: 'biceps', opts: ['biceps', 'triceps', 'thighMuscle'] },
    ],
    pull: [
      { q: 'What joins a muscle to a bone?', view: 'arm', a: 'tendon', opts: ['tendon', 'elbow', 'triceps'] },
      { q: 'Can a muscle push?', view: 'armBent', a: 'onlyPull', opts: ['onlyPull', 'push'] },
      { q: 'What does the biceps do to bend the arm?', view: 'armBent', glow: ['biceps'], a: 'pullsUp', opts: ['pullsUp', 'pushesUp'] },
    ],
    byself: [
      { q: 'Which muscle works by itself, all the time, without you thinking about it?', pic: '🫀', a: 'heart', opts: ['heart', 'thinkBiceps', 'thinkThigh'] },
      { q: 'The stomach has strong muscles. What do they do by themselves?', crop: { view: 'inside', box: [136, 12, 228, 496] }, a: 'churn', opts: ['churn', 'kick', 'wave'] },
      { q: 'You choose to move this muscle when you lift your arm. Which muscle is it?', view: 'armBent', a: 'thinkBiceps', opts: ['thinkBiceps', 'heart'] },
    ],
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

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.muscles = {
    id: 'muscles', title: 'My muscles', short: 'Muscles', emoji: '💪', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Muscle expert', expertLine: 'You know the muscles, how they pull in pairs, and how the arm works as a lever.' },
  };
})();
