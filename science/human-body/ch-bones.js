/* My Body – chapter: my bones (ch-bones.js). 14 stages, Year 3 and Year 7.
   Year 3 (National Curriculum, Animals including humans): "identify that humans and some other animals have
   skeletons and muscles for support, protection and movement". KS3: "the structure and functions of the human
   skeleton, to include support, protection, movement and making blood cells".
   Plain names first (skull, ribs, backbone, thigh bone…); the science names (humerus, femur, sternum…) come only at
   KS3, as their own stage, on the same picture, so the bone a child already knows simply gets a second name.
   Stage ids never change (kit/curriculum.js "science/human-body/bones.html").
   Pictures: 'skeleton' (the whole skeleton inside the faded body), 'arm' (one arm from the side), and for Year 7 (y7-art.js)
   'skeletonLegs', 'skeletonChest', 'boneOpen' (a thigh bone cut open) and 'jointKinds'. */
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
  const SARM = ['humerus', 'radius', 'ulna'], SLEG = ['femur', 'tibia', 'fibula'], SCHEST = ['sternum', 'clavicle', 'scapula', 'vertebrae'];

  const STAGES = [
    { id: 'feel', name: 'Feel my bones', short: 'Skull, ribs, backbone', band: 'y3', skill: 'Bones',
      line: 'I have hard bones inside me. My skull is in my head. My ribs go round my chest. My backbone goes down my back.',
      steps: [
        { note: '2 bones glow, far apart', mix: [{ k: 'tap', pool: FIRST, n: 2, far: true, views: SK }] },
        { note: '3 bones glow', mix: [{ k: 'tap', pool: FIRST, n: 3, views: SK }] },
        { note: 'No glows', mix: [{ k: 'tap', pool: FIRST, n: 0, views: SK }] },
      ] },
    { id: 'armbones', name: 'The bones in my arm', short: 'Arm bones', band: 'y3', skill: 'Bones of the arm', same: true,
      line: 'My arm has a collarbone at the top, an upper arm bone, two forearm bones, and hand bones.',
      steps: [
        { note: '2 bones glow', mix: [{ k: 'tap', pool: ARMB, n: 2, views: SK }] },
        { note: '4 bones glow', mix: [{ k: 'tap', pool: ARMB, n: 4, views: SK }] },
        { note: 'Mixed with the skull, ribs and backbone', mix: [{ k: 'tap', pool: ARMB, n: 0, views: SK }, { k: 'tap', pool: FIRST.concat(ARMB), n: 5, views: SK }] },
      ] },
    { id: 'legbones', name: 'The bones in my leg', short: 'Leg bones', band: 'y3', skill: 'Bones of the leg', same: true,
      line: 'My pelvis is at my hips. Below it are my thigh bone, my kneecap, my shin bones and my foot bones.',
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
      line: 'My bones hold me up, protect my soft parts, and help me move. My skull protects my brain. My ribs protect my heart and lungs.',
      steps: [
        { note: 'Which bone does this job? 2 glow', mix: [{ k: 'jobTap', pool: JOBS3, n: 2, views: SK }] },
        { note: '3 glow', mix: [{ k: 'jobTap', pool: JOBS3, n: 3, views: SK }] },
        { note: 'No glows', mix: [{ k: 'jobTap', pool: JOBS3, n: 0, views: SK }] },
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
    { id: 'science', name: 'Science names: the arm', short: 'Arm names', band: 'y7', skill: 'Science names of the arm bones', noJump: true, sidetrackable: true,
      line: 'Every bone has a science name too. The radius is the forearm bone on the thumb side. The ulna is the other forearm bone. The upper arm bone is the humerus.',
      steps: [
        { note: '2 bones glow', mix: [{ k: 'tap', pool: SARM, n: 2, views: ['armNames'] }] },
        { note: '3 bones glow; names with faint guides', mix: [{ k: 'tap', pool: SARM, n: 3, views: ['armNames'] }, { k: 'label', pool: SARM, n: 3, guide: true, views: ['armNames'] }] },
        { note: '3 names', mix: [{ k: 'label', pool: SARM, n: 3, views: ['armNames'] }, { k: 'tap', pool: SARM, n: 0, views: ['armNames'] }] },
      ] },
    { id: 'scienceLeg', name: 'Science names: the leg', short: 'Leg names', band: 'y7', skill: 'Science names of the leg bones', noJump: true, sidetrackable: true,
      line: 'The tibia is the thick shin bone. The fibula is the thin one. The thigh bone is the femur, the longest bone in my body.',
      steps: [
        { note: '2 bones glow', mix: [{ k: 'tap', pool: SLEG, n: 2, views: ['skeletonLegs'] }] },
        { note: '3 bones glow; names with faint guides', mix: [{ k: 'tap', pool: SLEG, n: 3, views: ['skeletonLegs'] }, { k: 'label', pool: SLEG, n: 3, guide: true, views: ['skeletonLegs'] }] },
        { note: '3 names; the arm again', mix: [{ k: 'label', pool: SLEG, n: 3, views: ['skeletonLegs'] }, { k: 'tap', pool: SARM, n: 3, views: ['armNames'] }] },
      ] },
    { id: 'scienceChest', name: 'Science names: chest and back', short: 'Chest names', band: 'y7', skill: 'Science names of the chest and back bones', noJump: true, sidetrackable: true,
      line: 'The collarbone is the clavicle. The shoulder blade is the scapula. The backbone is made of small bones called vertebrae. The breastbone is the sternum.',
      steps: [
        { note: '2 bones glow', mix: [{ k: 'tap', pool: SCHEST, n: 2, views: ['skeletonChest'] }] },
        { note: '4 bones glow; names with faint guides', mix: [{ k: 'tap', pool: SCHEST, n: 4, views: ['skeletonChest'] }, { k: 'label', pool: SCHEST, n: 4, guide: true, views: ['skeletonChest'] }] },
        { note: '4 names; the leg again', mix: [{ k: 'label', pool: SCHEST, n: 4, views: ['skeletonChest'] }, { k: 'tap', pool: SLEG, n: 3, views: ['skeletonLegs'] }] },
      ] },
    { id: 'blood', name: 'Bones make blood', short: 'Bones make blood', band: 'y7', skill: 'The four jobs of the skeleton', noJump: true,
      line: 'My skeleton has four jobs. It supports me, protects my soft parts, and helps me move. Some bones make blood too: new blood cells are made in the marrow.',
      steps: [
        { note: 'Find the marrow', mix: [{ k: 'tap', pool: ['marrow', 'hardBone'], n: 2, views: ['boneOpen'] }] },
        { note: '3 jobs to sort', mix: [{ k: 'sort', bank: 'four', zones: ['protect', 'move', 'blood'], n: 3 }, { k: 'jobTap', pool: ['marrow', 'hardBone'], n: 2, views: ['boneOpen'] }] },
        { note: 'All 4 jobs', mix: [{ k: 'sort', bank: 'four', n: 4 }, { k: 'tap', pool: ['marrow', 'hardBone'], n: 0, views: ['boneOpen'] }] },
      ] },
    { id: 'jointKinds', name: 'Kinds of joint', short: 'Kinds of joint', band: 'y7', skill: 'Kinds of joint',
      line: 'My shoulder is a ball and socket joint. It can go round. Ligaments hold the bones together. Cartilage stops them rubbing. My elbow is a hinge joint. It bends one way, like a door.',
      steps: [
        { note: 'Which joint? 2 glow', mix: [{ k: 'tap', pool: ['hingeJoint', 'ballSocket'], n: 2, views: ['jointKinds'] }, { k: 'press', bank: 'kinds', n: 2 }] },
        { note: 'Find the cartilage and the ligament; sort 3 joints', mix: [{ k: 'tap', pool: ['cartilage', 'ligament'], n: 2, views: ['jointKinds'] }, { k: 'sort', bank: 'kinds', n: 3 }] },
        { note: '4 joints; which part does this job?', mix: [{ k: 'sort', bank: 'kinds', n: 4 }, { k: 'jobTap', pool: ['cartilage', 'ligament'], n: 2, views: ['jointKinds'] }, { k: 'press', bank: 'kinds', n: 4 }] },
      ] },
  ];

  // Sort it (games.js): the groups, what goes in each, and what to say after a miss.
  const SORTS = {
    skeletons: { ask: 'Drag each animal to its group.', groups: [
      { id: 'inside', word: 'bones inside', of: ['fish', 'dog', 'bird'], tip: 'It has bones inside, like me.' },
      { id: 'outside', word: 'hard outside', of: ['crab', 'beetle'], tip: 'Knock, knock! It is hard on the outside.' },
      { id: 'none', word: 'no bones', of: ['worm', 'jellyfish'], tip: 'It is soft all over.' },
    ] },
    four: { ask: 'What job does it do?', groups: [
      { id: 'support', word: 'holds me up', of: ['backbone'], tip: 'It goes down the middle of me, like a pole.' },
      { id: 'protect', word: 'protects soft parts', of: ['skull', 'ribs'], tip: 'There is something soft inside it.' },
      { id: 'move', word: 'lets me move', of: ['joint-elbow', 'joint-knee'], tip: 'Two bones meet here, and it bends.' },
      { id: 'blood', word: 'makes blood cells', of: ['marrow'], tip: 'It is soft and red, inside a bone.' },
    ] },
    kinds: { ask: 'Which kind of joint is it?', groups: [
      { id: 'ball', word: 'ball and socket', of: ['joint-shoulder', 'joint-hip'], tip: 'This one can go round in a circle.' },
      { id: 'hinge', word: 'hinge', of: ['joint-elbow', 'joint-knee'], tip: 'This one bends one way, like a door.' },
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
    // (two hinges or two ball joints are never offered together with only one right: the ask names the limb)
    kinds: [
      { view: 'skeleton', ask: 'Bend the hinge joint in my arm.', a: 'elbow', from: ['elbow', 'shoulder'], tip: 'A hinge bends one way, like a door.', then: 'My elbow is a hinge joint.' },
      { view: 'skeleton', ask: 'Bend the hinge joint in my leg.', a: 'knee', from: ['knee', 'hip'], tip: 'A hinge bends one way, like a door.', then: 'My knee is a hinge joint.' },
      { view: 'skeleton', ask: 'Move the ball and socket joint in my arm.', a: 'shoulder', from: ['elbow', 'shoulder'], tip: 'It is where my whole arm can go round.', then: 'My shoulder is a ball and socket joint.' },
      { view: 'skeleton', ask: 'Move the ball and socket joint in my leg.', a: 'hip', from: ['knee', 'hip'], tip: 'It is where my whole leg can go round.', then: 'My hip is a ball and socket joint.' },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.bones = {
    id: 'bones', title: 'My bones', short: 'Bones', emoji: '🦴', STAGES, SORTS, PRESS,
    words: { item: 'question', items: 'questions', expert: 'Skeleton expert', expertLine: 'You know the bones by their plain names and their science names, and what they do.' },
  };
})();
