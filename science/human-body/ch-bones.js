/* My Body – chapter: my bones (ch-bones.js). 12 stages, Year 3 to KS3.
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
  const FIRST = ['skull', 'ribs', 'backbone'];
  const ARMB = ['collarbone', 'upperArmBone', 'forearmBones', 'handBones'];
  const LEGB = ['pelvis', 'thighBone', 'kneecap', 'shinBones', 'footBones'];
  const PLAIN = FIRST.concat(ARMB, LEGB);
  const JOBS3 = ['skull', 'ribs', 'backbone'];
  const BUILD = ['skull', 'ribs', 'pelvis', 'thighBone', 'upperArmBone', 'shinBones', 'backbone', 'collarbone'];
  const MIX = ['skull', 'ribs', 'pelvis', 'thighBone', 'upperArmBone', 'handBones', 'footBones', 'shinBones'];
  const JOINTS = ['shoulder', 'elbow', 'hip', 'knee'];
  const KS3 = ['humerus', 'femur', 'sternum', 'clavicle', 'scapula', 'vertebrae', 'tibia', 'fibula'];
  const KS3TAP = ['humerus', 'femur', 'sternum', 'clavicle', 'vertebrae'];   // big enough to tap on the whole skeleton (the tibia and fibula are labelled, not tapped)
  const KS3ARM = ['humerus', 'radius', 'ulna', 'scapula'];
  const SK_PIC = { view: 'skeleton', box: [70, 8, 360, 900] };

  const STAGES = [
    { id: 'feel', name: 'Feel my bones', short: 'Skull, ribs, backbone', band: 'y3', skill: 'Bones',
      line: 'I have hard bones inside me. My skull is in my head. My ribs go round my chest. My backbone goes down my back.',
      steps: [
        { note: '2 bones glow, far apart', mix: [{ k: 'tap', pool: FIRST, n: 2, far: true, views: SK }] },
        { note: '3 bones glow', mix: [{ k: 'tap', pool: FIRST, n: 3, views: SK }] },
        { note: 'No glows', mix: [{ k: 'tap', pool: FIRST, n: 0, views: SK }, { k: 'name', pool: FIRST, n: 3, views: SK }] },
      ] },
    { id: 'armbones', name: 'The bones in my arm', short: 'Arm bones', band: 'y3', skill: 'Bones of the arm', same: true,
      line: 'My collarbone is at the top. Then my upper arm bone. Then two forearm bones. Then my hand bones.',
      steps: [
        { note: '2 bones glow', mix: [{ k: 'tap', pool: ARMB, n: 2, views: SK }] },
        { note: '4 bones glow', mix: [{ k: 'tap', pool: ARMB, n: 4, views: SK }] },
        { note: 'Mixed with the skull, ribs and backbone', mix: [{ k: 'tap', pool: ARMB, n: 0, views: SK }, { k: 'tap', pool: FIRST.concat(ARMB), n: 5, views: SK }] },
      ] },
    { id: 'legbones', name: 'The bones in my leg', short: 'Leg bones', band: 'y3', skill: 'Bones of the leg', same: true,
      line: 'My pelvis is at my hips. Below it is my thigh bone. Then my kneecap, my shin bones and my foot bones.',
      steps: [
        { note: '2 bones glow', mix: [{ k: 'tap', pool: LEGB, n: 2, views: SK }] },
        { note: '5 bones glow', mix: [{ k: 'tap', pool: LEGB, n: 5, views: SK }] },
        { note: 'The whole skeleton', mix: [{ k: 'tap', pool: LEGB, n: 0, views: SK }, { k: 'tap', pool: PLAIN, n: 6, views: SK }] },
      ] },
    { id: 'label', name: 'Label the skeleton', short: 'Labels', band: 'y3', skill: 'Labelling the skeleton',
      line: 'Every bone has a name. Put the names on the skeleton.',
      steps: [
        { note: '3 labels, with faint guides', mix: [{ k: 'label', pool: FIRST, n: 3, guide: true, views: SK }] },
        { note: '4 labels', mix: [{ k: 'label', pool: PLAIN, n: 4, views: SK }] },
        { note: '6 labels', mix: [{ k: 'label', pool: PLAIN, n: 6, views: SK }] },
      ] },
    { id: 'build', name: 'Build the skeleton', short: 'Build it', band: 'y3', skill: 'Where the bones are', noJump: true,
      line: 'Every bone has its own place. Put each one back.',
      steps: [
        { note: '2 bones', mix: [{ k: 'place', pool: ['skull', 'ribs', 'pelvis', 'thighBone'], n: 2, views: SK }] },
        { note: '4 bones', mix: [{ k: 'place', pool: BUILD, n: 4, views: SK }] },
        { note: '6 bones', mix: [{ k: 'place', pool: BUILD, n: 6, views: SK }] },
      ] },
    { id: 'jobs', name: 'What bones do', short: 'What bones do', band: 'y3', skill: 'What bones do', same: true,
      line: 'My bones hold me up. They protect my soft parts. They help me move. My skull protects my brain. My ribs protect my heart and lungs.',
      steps: [
        { note: 'Which bone does this job? 2 glow', mix: [{ k: 'jobTap', pool: JOBS3, n: 2, views: SK }] },
        { note: '3 glow', mix: [{ k: 'jobTap', pool: JOBS3, n: 3, views: SK }] },
        { note: 'No glows; pick its job', mix: [{ k: 'jobTap', pool: JOBS3, n: 0, views: SK }, { k: 'job', pool: JOBS3, n: 3, views: SK }] },
      ] },
    { id: 'joints', name: 'Joints', short: 'Joints', band: 'y3', skill: 'Joints',
      line: 'A joint is where two bones meet. It lets me bend. My shoulder, elbow, hip and knee are joints.',
      steps: [
        { note: '2 joints glow', mix: [{ k: 'tap', pool: JOINTS, n: 2, far: true, views: SK }] },
        { note: 'Tap a joint and watch it bend', mix: [{ k: 'press', bank: 'bend', n: 2 }, { k: 'tap', pool: JOINTS, n: 4, views: SK }] },
        { note: '4 joints', mix: [{ k: 'press', bank: 'bend', n: 4 }, { k: 'tap', pool: JOINTS, n: 0, views: SK }] },
      ] },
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
  const OPTS = {
    fourJobs: O('support, protection, movement and making blood cells'), fourWrong: O('breathing, digesting, seeing and hearing'), fourWarm: O('keeping warm, growing hair, tasting and smelling'),
    marrow: O('in the bone marrow, inside some bones'), heartBlood: O('in the heart, when it beats'), skinBlood: O('in the skin, near the surface'),
    ballSocket: O('a ball and socket joint'), hinge: O('a hinge joint'), fixed: O('a joint that cannot move'),
    ligament: O('hold the bones together at a joint'), tendonJob: O('join a muscle to a bone'), bloodJob: O('carry blood round the body'),
    cartilage: O('stops the bones rubbing together'), colour: O('makes the bones white'), heavy: O('makes the bones heavier'),
  };
  const BANKS = {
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
  // Press and watch (games.js): the joint he taps bends.
  const PRESS = {
    bend: [
      { view: 'skeleton', ask: 'Bend my arm. Which joint?', a: 'elbow', from: JOINTS, tip: 'It is in the middle of my arm.', then: 'My elbow bends.' },
      { view: 'skeleton', ask: 'Bend my leg. Which joint?', a: 'knee', from: JOINTS, tip: 'It is in the middle of my leg.', then: 'My knee bends.' },
      { view: 'skeleton', ask: 'Lift my whole arm. Which joint?', a: 'shoulder', from: JOINTS, tip: 'It is at the top of my arm.', then: 'My shoulder moves my whole arm.' },
      { view: 'skeleton', ask: 'Lift my whole leg. Which joint?', a: 'hip', from: JOINTS, tip: 'It is at the top of my leg.', then: 'My hip moves my whole leg.' },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.bones = {
    id: 'bones', title: 'My bones', short: 'Bones', emoji: '🦴', STAGES, BANKS, OPTS, SORTS, PRESS,
    words: { item: 'question', items: 'questions', expert: 'Skeleton expert', expertLine: 'You know the bones by their plain names and their science names, and what they do.' },
  };
})();
