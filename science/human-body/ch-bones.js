/* My Body – chapter: my bones (ch-bones.js). 9 stages, Year 3 to KS3.
   Year 3 (National Curriculum, Animals including humans): "identify that humans and some other animals have
   skeletons and muscles for support, protection and movement". KS3: "the structure and functions of the human
   skeleton, to include support, protection, movement and making blood cells".
   Plain names first (skull, ribs, backbone, thigh bone…); the science names (humerus, femur, sternum…) come only at
   KS3, as their own stage, on the same picture, so the bone a child already knows simply gets a second name.
   Stage ids never change (kit/curriculum.js "science/human-body/bones.html").
   Pictures: 'skeleton' (the whole skeleton inside the faded body) and 'arm' (one arm from the side). */
(function () {
  'use strict';

  const SK = ['skeleton'];
  const TRUNK = ['skull', 'ribs', 'pelvis', 'thighBone'], LIMBS = ['upperArmBone', 'forearmBones', 'shinBones', 'kneecap'];
  const LEGB = ['pelvis', 'thighBone', 'kneecap', 'shinBones', 'footBones'], ARMB = ['upperArmBone', 'forearmBones', 'handBones'];
  const MIX = ['skull', 'ribs', 'pelvis', 'thighBone', 'upperArmBone', 'handBones', 'footBones', 'shinBones'];
  const KS3 = ['humerus', 'femur', 'sternum', 'clavicle', 'scapula', 'vertebrae', 'tibia', 'fibula'];
  const KS3TAP = ['humerus', 'femur', 'sternum', 'clavicle', 'vertebrae'];   // big enough to tap on the whole skeleton (the tibia and fibula are labelled, not tapped)
  const KS3ARM = ['humerus', 'radius', 'ulna', 'scapula'];
  const SK_PIC = { view: 'skeleton', box: [70, 8, 360, 900] };

  const go = (id, wrong, ask, clue, then, act) => ({ id, with: wrong, ask, clue, then, do: act });
  const GUARDS = [go('skull', ['ribs'], 'What protects my brain?', 'It is in my head.', 'My skull protects my brain.'), go('ribs', ['skull'], 'What protects my heart?', 'They go round my chest.', 'My ribs protect my heart.'), go('backbone', ['ribs'], 'Tap my backbone.', 'It goes down my back.', 'This is my backbone.')];
  const FINDS = [go('skull', ['ribs', 'backbone'], 'Tap my skull.', 'It is in my head.', 'This is my skull.'), go('ribs', ['skull', 'backbone'], 'Tap my ribs.', 'They go round my chest.', 'These are my ribs.'), go('backbone', ['skull', 'ribs'], 'Tap my backbone.', 'It goes down my back.', 'This is my backbone.')];
  const DOG = [go('skull', ['ribs', 'legBones'], 'This is a dog’s skeleton. Which bone protects its brain?', 'It is in its head.', 'Its skull protects its brain.'), go('ribs', ['skull', 'legBones'], 'This is a dog’s skeleton. Which bones protect its heart?', 'They go round its chest.', 'Its ribs protect its heart.')];
  // where each bone goes, said when he puts it somewhere else
  const HOMES = { skull: 'It goes in my head.', ribs: 'They go round my chest.', pelvis: 'It is wide. My legs join on to it.', thighBone: 'It is at the top of my leg.', backbone: 'It goes down my back.', upperArmBone: 'One long bone, above my elbow.', forearmBones: 'Two thin bones, below my elbow.', shinBones: 'Two bones, below my knee.', kneecap: 'It is small and round, on my knee.', handBones: 'Lots of little bones, at the end of my arm.', footBones: 'Lots of little bones, at the end of my leg.' };
  const MIDLEG = 'It is in the middle of my leg.', TOPLEG = 'It is at the top of my leg.', TOPARM = 'It is at the top of my arm.';
  const BENDS = [go('knee', ['elbow'], 'Bend my leg. Which joint?', MIDLEG, 'My knee bends.', 'bendKnee'), go('elbow', ['hip'], 'Bend my arm. Which joint?', 'It is in the middle of my arm.', 'My elbow bends.', 'bendElbow')];
  const LIFTS = [go('hip', ['knee', 'elbow'], 'Lift my whole leg. Which joint?', TOPLEG, 'My hip lifts my whole leg.', 'hipLifts'), go('shoulder', ['elbow', 'knee'], 'Swing my whole arm. Which joint?', TOPARM, 'My shoulder swings my whole arm.', 'armRound')];
  const ROUND = go('shoulder', ['knee'], 'Which joint goes round and round?', 'The knee bends one way, like a door.', 'My shoulder goes round and round.', 'armRound');
  const CLIMB = [go('knee', ['elbow'], 'I climb the steps. What bends in the middle of my leg?', MIDLEG, 'My knee bends.', 'stepUp'), go('hip', ['knee'], 'I climb the steps. What lifts my whole leg?', TOPLEG, 'My hip lifts my whole leg.', 'stepUp')];

  const STAGES = [
    { id: 'jobs', name: 'What if I had no bones?', short: 'No bones?', band: 'y3', skill: 'What bones do',
      line: 'My bones hold me up. Without them I would flop. Bones are inside me, all the way down.',
      steps: [
        { note: 'Which one has bones? What holds me up?', mix: [{ k: 'choose', bank: 'holdUp' }] },
        { note: 'The poles in a tent', mix: [{ k: 'choose', bank: 'tent' }] },
        { note: 'Where my bones are', mix: [{ k: 'choose', bank: 'whereBones' }] },
      ],
      another: [{ k: 'choose', bank: 'umbrella' }] },
    { id: 'feel', name: 'Bones protect me', short: 'Bones protect', band: 'y3', skill: 'Bones that protect',
      line: 'My skull protects my brain. My ribs protect my heart and lungs. My backbone goes down my back.',
      steps: [
        { note: 'Which bone protects it? 2 glow', mix: [{ k: 'tap', goes: GUARDS, views: SK }] },
        { note: 'What do my ribs protect?', mix: [{ k: 'choose', bank: 'ribs' }] },
        { note: 'My helmet; no glows', mix: [{ k: 'choose', bank: 'bike' }, { k: 'tap', goes: FINDS, n: 0, views: SK }] },
      ],
      another: [{ k: 'tap', goes: DOG, views: ['dogBones'] }] },
    { id: 'build', name: 'Build my skeleton', short: 'Build it', band: 'y3', skill: 'Where the bones are', noJump: true,
      line: 'Every bone has its own place. My thigh bone is my longest bone.',
      steps: [
        { note: '4 bones', mix: [{ k: 'place', pool: TRUNK, n: 4, views: SK, clues: HOMES, dance: true, ask: 'Put each bone in its place.' }] },
        { note: '6 bones, with the thin ones', mix: [{ k: 'place', pool: LIMBS.concat('skull', 'pelvis'), n: 6, views: SK, clues: HOMES, dance: true, ask: 'Put each bone in its place.' }] },
        { note: '6 bones, with hands and feet; then 6 names', mix: [{ k: 'place', pool: ['handBones', 'footBones', 'skull', 'upperArmBone', 'shinBones', 'thighBone'], n: 6, views: SK, clues: HOMES, dance: true, ask: 'Put each bone in its place.' }, { k: 'label', pool: TRUNK.concat('backbone', 'upperArmBone', 'shinBones', 'handBones', 'footBones'), n: 6, views: SK, clues: HOMES }] },
      ],
      another: [{ k: 'place', pool: LEGB, n: 5, all: true, views: SK, clues: HOMES, dance: true, ask: 'Build my leg.' }, { k: 'place', pool: ARMB, n: 3, all: true, views: SK, clues: HOMES, dance: true, ask: 'Build my arm.' }] },
    { id: 'joints', name: 'Joints', short: 'Joints', band: 'y3', skill: 'Joints',
      line: 'A joint is where two bones meet. It lets me bend. My shoulder, elbow, hip and knee are joints.',
      steps: [
        { note: '2 joints glow', mix: [{ k: 'tap', goes: BENDS, views: ['legSide'] }] },
        { note: '3 joints glow', mix: [{ k: 'tap', goes: LIFTS, views: ['legSide'] }] },
        { note: 'Round and round; where a joint is', mix: [{ k: 'tap', goes: [ROUND], views: ['legSide'] }, { k: 'choose', bank: 'joint' }] },
      ],
      another: [{ k: 'tap', goes: CLIMB, views: ['climbSide'] }] },
    { id: 'animals', name: 'Bones inside, outside or none', short: 'Animal skeletons', band: 'y3', skill: 'Animal skeletons',
      line: 'Some animals have bones inside, like me. Some have a hard outside. Some have no bones.',
      steps: [
        { note: '2 groups', mix: [{ k: 'sort', bank: 'skeletons', zones: ['inside', 'outside'], n: 3 }] },
        { note: '3 groups', mix: [{ k: 'sort', bank: 'skeletons', n: 3 }] },
        { note: '3 groups, 5 animals', mix: [{ k: 'sort', bank: 'skeletons', n: 5 }] },
      ] },
    { id: 'gameMixed', name: 'Game: Mixed-up body', short: 'Mixed-up body', band: 'y3', skill: 'Where the bones are', noJump: true, sidetrackable: true, gateNeed: 6,
      line: 'Oh no! My bones are mixed up. Drag each one home.',
      steps: [
        { note: '2 bones', mix: [{ k: 'mixed', pool: ['skull', 'ribs', 'pelvis', 'footBones'], n: 2 }] },
        { note: '3 bones', mix: [{ k: 'mixed', pool: MIX, n: 3 }] },
        { note: '4 bones', mix: [{ k: 'mixed', pool: MIX, n: 4 }] },
      ] },
    // ---------- KS3 ----------
    { id: 'science', name: 'The science names', short: 'Science names', band: 'y7', skill: 'Science names of the bones', noJump: true, fluent: true,
      line: 'Each bone has a science name. The thigh bone is the femur. The upper arm bone is the humerus. The breastbone is the sternum. The collarbone is the clavicle, and the shoulder blade is the scapula. The backbone is made of vertebrae. The shin bones are the tibia and the fibula. The forearm bones are the radius and the ulna.',
      steps: [
        { note: '3 science names, with faint guides', mix: [{ k: 'label', pool: ['humerus', 'femur', 'sternum'], n: 3, guide: true, views: SK }] },
        { note: 'Tap it by its science name', mix: [{ k: 'tap', pool: KS3TAP, n: 3, views: SK }, { k: 'label', pool: KS3, n: 4, views: SK }] },
        { note: 'The arm: humerus, radius, ulna', mix: [{ k: 'label', pool: KS3ARM, n: 4, guide: true, views: ['arm'] }, { k: 'tap', pool: KS3TAP, n: 4, views: SK }] },
        { note: '6 science names', mix: [{ k: 'label', pool: KS3, n: 6, views: SK }, { k: 'label', pool: KS3ARM, n: 4, views: ['arm'] }] },
      ] },
    { id: 'blood', name: 'Bones make blood', short: 'Bones make blood', band: 'y7', skill: 'The four jobs of the skeleton', noJump: true,
      line: 'Bones have four jobs: support, protection, movement and making blood cells. New blood cells are made in the bone marrow, inside some bones. The vertebrae protect the spinal cord. The femur is the longest bone.',
      steps: [
        { note: 'Jobs and marrow', mix: [{ k: 'choose', bank: 'ks3', n: 3 }, { k: 'jobTap', pool: ['ribs', 'skull'], n: 2, views: SK }] },
        { note: 'Missing label', mix: [{ k: 'choose', bank: 'ks3', n: 3 }, { k: 'missing', pool: KS3, n: 5, views: SK }] },
      ] },
    { id: 'jointKinds', name: 'Kinds of joint', short: 'Kinds of joint', band: 'y7', skill: 'Kinds of joint', fluent: true,
      line: 'The shoulder and the hip are ball and socket joints: they can move round in a circle. The elbow and the knee are hinge joints: they bend one way, like a door. Ligaments hold the bones together at a joint. Cartilage stops the bones rubbing.',
      steps: [
        { note: 'Ball and socket, or hinge', mix: [{ k: 'choose', bank: 'jointKinds', n: 3 }] },
        { note: 'Joints, and the wrong label', mix: [{ k: 'choose', bank: 'jointKinds', n: 3 }, { k: 'choose', bank: 'ks3', n: 3 }, { k: 'wrong', pool: KS3, n: 5, views: SK }] },
      ] },
  ];

  // Answers that are not parts of the body.
  const O = (word, pic) => ({ word, pic });
  const P = (word, prop) => ({ word, prop });
  const OPTS = {
    bones: P('bones', 'my-bones'), skin: { word: 'skin', crop: { view: 'skinArm', box: [0, 0, 300, 190] } }, hair: P('hair', 'head-child'), poles: P('poles', 'tent-poles'), cloth: P('cloth', 'tent-cloth'), rods: P('metal rods', 'metal-rods'), redCloth: P('cloth', 'red-cloth'),
    allOver: P('all through my body', 'bones-all'), onlyLegs: P('only in my legs', 'bones-legs'), heartLungs: P('heart and lungs', 'heart-lungs'), brain: P('brain', 'brain'), knees: { word: 'knees', crop: { view: 'front', box: [160, 590, 180, 130] } },
    helmet: P('helmet', 'helmet'), gloves: P('gloves', 'gloves'), sunhat: P('sunhat', 'sunhat'), meet: P('where two bones meet', 'ring-joint'), middle: P('in the middle of one bone', 'ring-bone'),
    fourJobs: O('support, protection, movement and making blood cells'), fourWrong: O('breathing, digesting, seeing and hearing'), fourWarm: O('keeping warm, growing hair, tasting and smelling'),
    marrow: O('in the bone marrow, inside some bones'), heartBlood: O('in the heart, when it beats'), skinBlood: O('in the skin, near the surface'),
    ballSocket: O('a ball and socket joint'), hinge: O('a hinge joint'), fixed: O('a joint that cannot move'),
    ligament: O('hold the bones together at a joint'), tendonJob: O('join a muscle to a bone'), bloodJob: O('carry blood round the body'),
    cartilage: O('stops the bones rubbing together'), colour: O('makes the bones white'), heavy: O('makes the bones heavier'),
  };
  const ask = (q, a, wrong, tip, after, o) => Object.assign({ q, a, opts: [a].concat(wrong), tip, after }, q.split(/(?<=[.?!]) /).length > 1 ? { say: q.split(/(?<=[.?!]) /) } : {}, o);
  const which = (a, b) => ask('Which one has bones inside?', a, [b], 'Bones hold me up.', 'Bones hold me up.', { look: 'find', names: { [a]: 'this one', [b]: 'this one' } });
  const BANKS = {
    holdUp: [which('me-stands', 'me-flops'), ask('What holds me up?', 'bones', ['skin'], 'They are hard.', 'My bones hold me up.', { view: 'standsMe', do: 'showBones' })],
    tent: [ask('What holds the tent up?', 'poles', ['cloth'], 'The cloth is soft. It would flop.', 'The poles hold it up.', { view: 'tentUp', do: 'showPoles' }), ask('What in me is like the poles?', 'bones', ['hair', 'skin'], 'They are hard and long.', 'My bones hold me up, like poles.', { view: 'tentPoles' })],
    whereBones: [ask('Where are my bones?', 'allOver', ['onlyLegs'], 'The lens found bones in my arm too.', 'My bones are all through my body.', { view: 'standsMe', do: 'showBones' })],
    umbrella: [ask('This is an umbrella. Which part is like my bones?', 'rods', ['redCloth'], 'Which part is hard?', 'The rods hold it up, like bones.', { view: 'umbrellaUp', do: 'showRods' }), which('kid-stands', 'kid-flops')],
    ribs: [ask('What do my ribs protect?', 'heartLungs', ['brain', 'knees'], 'Look in my chest.', 'My ribs protect my heart and lungs.', { view: 'ribShut', do: 'reveal' })],
    bike: [ask('I ride my bike. What helps my skull?', 'helmet', ['gloves', 'sunhat'], 'It is hard, and it goes on my head.', 'My helmet helps my skull.', { view: 'skullShut', do: 'helmetOn' })],
    joint: [ask('Where is a joint?', 'meet', ['middle'], 'The middle of a bone can’t bend.', 'A joint is where two bones meet.', { view: 'legSide', do: 'bendKnee' })],
    ks3: [
      { q: 'Bones have four jobs. Which list is right?', crop: SK_PIC, a: 'fourJobs', opts: ['fourJobs', 'fourWrong', 'fourWarm'] },
      { q: 'Where are new blood cells made?', crop: SK_PIC, a: 'marrow', opts: ['marrow', 'heartBlood', 'skinBlood'] },
      { q: 'Which bones protect the spinal cord?', crop: SK_PIC, a: 'vertebrae', opts: ['vertebrae', 'sternum', 'femur'] },
      { q: 'Which bone is the longest in the body?', crop: SK_PIC, a: 'femur', opts: ['femur', 'humerus', 'tibia'] },
    ],
    jointKinds: [
      { q: 'The shoulder can move round in a circle. What kind of joint is it?', crop: SK_PIC, a: 'ballSocket', opts: ['ballSocket', 'hinge', 'fixed'] },
      { q: 'The elbow and the knee bend one way only, like the hinge of a door. What kind of joint are they?', crop: SK_PIC, a: 'hinge', opts: ['hinge', 'ballSocket', 'fixed'] },
      { q: 'What do ligaments do?', crop: SK_PIC, a: 'ligament', opts: ['ligament', 'tendonJob', 'bloodJob'], tip: 'Tendons join muscles to bones. Ligaments are different.' },
      { q: 'What does the cartilage at the ends of the bones do?', crop: SK_PIC, a: 'cartilage', opts: ['cartilage', 'colour', 'heavy'] },
      { q: 'The hip can move round in a circle. What kind of joint is it?', crop: SK_PIC, a: 'ballSocket', opts: ['ballSocket', 'hinge', 'fixed'] },
    ],
  };

  // Sort it (games.js): the groups, what goes in each, and what to say after a miss.
  const SORTS = {
    skeletons: { ask: 'Drag each animal to its group.', groups: [
      { id: 'inside', word: 'bones inside', of: ['fish', 'dog', 'bird'], tip: 'It has bones inside, like me.' },
      { id: 'outside', word: 'hard outside', of: ['crab', 'beetle'], tip: 'Knock, knock! It is hard on the outside.' },
      { id: 'none', word: 'no bones', of: ['worm', 'jellyfish'], tip: 'It is soft all over.' },
    ] },
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.bones = {
    id: 'bones', title: 'My bones', short: 'Bones', emoji: '🦴', STAGES, BANKS, OPTS, SORTS,
    words: { item: 'question', items: 'questions', expert: 'Skeleton expert', expertLine: 'You know the bones by their plain names and their science names, and what they do.' },
  };
})();
