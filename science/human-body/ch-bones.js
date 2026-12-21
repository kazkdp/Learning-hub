/* My Body – chapter: my bones (ch-bones.js). 8 stages, Year 3 to KS3.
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
  const SIX = ['skull', 'ribs', 'backbone', 'pelvis', 'thighBone', 'kneecap'];
  const PLAIN = ['skull', 'jaw', 'backbone', 'ribs', 'collarbone', 'pelvis', 'upperArmBone', 'forearmBones', 'handBones', 'thighBone', 'kneecap', 'shinBones', 'footBones'];
  const JOBS3 = ['skull', 'ribs', 'backbone'];
  const JOBS = ['skull', 'ribs', 'backbone', 'kneecap', 'thighBone'];
  const BUILD = ['skull', 'ribs', 'pelvis', 'thighBone', 'upperArmBone', 'shinBones', 'backbone', 'collarbone'];
  const JOINTS = ['shoulder', 'elbow', 'hip', 'knee'];
  const KS3 = ['humerus', 'femur', 'sternum', 'clavicle', 'scapula', 'vertebrae', 'tibia', 'fibula'];
  const KS3TAP = ['humerus', 'femur', 'sternum', 'clavicle', 'vertebrae'];   // big enough to tap on the whole skeleton (the tibia and fibula are labelled, not tapped)
  const KS3ARM = ['humerus', 'radius', 'ulna', 'scapula'];
  const SK_PIC = { view: 'skeleton', box: [70, 8, 360, 900] };

  const STAGES = [
    { id: 'feel', name: 'Feel your bones', short: 'Find the bones', band: 'y3', skill: 'Bones',
      line: 'Inside your body there are hard bones. All the bones together are called the skeleton. Press gently on your head: that hard part is your skull. Your ribs go round your chest, and your backbone goes down your back.',
      steps: [
        { note: '2 bones glow, far apart', mix: [{ k: 'tap', pool: FIRST, n: 2, far: true, views: SK }] },
        { note: '3 bones glow', mix: [{ k: 'tap', pool: FIRST, n: 3, views: SK }] },
        { note: 'More bones: the pelvis and the kneecap', mix: [{ k: 'tap', pool: SIX, n: 3, views: SK }] },
        { note: 'Name it from 3', mix: [{ k: 'name', pool: SIX, n: 3, views: SK }, { k: 'tap', pool: SIX, n: 4, views: SK }] },
      ] },
    { id: 'label', name: 'Label the skeleton', short: 'Labels', band: 'y3', skill: 'Labelling the skeleton',
      line: 'Put the names of the bones on the skeleton. Some bones are new: the jaw, the collarbone, the upper arm bone, the forearm bones, the hand bones, the shin bones and the foot bones.',
      steps: [
        { note: '3 labels, with faint guides', mix: [{ k: 'label', pool: FIRST, n: 3, guide: true, views: SK }] },
        { note: '4 labels', mix: [{ k: 'label', pool: SIX, n: 4, views: SK }, { k: 'tap', pool: PLAIN, n: 3, views: SK }] },
        { note: '6 labels, arm and leg bones too', mix: [{ k: 'label', pool: PLAIN, n: 6, views: SK }, { k: 'tap', pool: PLAIN, n: 4, views: SK }] },
      ] },
    { id: 'jobs', name: 'What bones do', short: 'What bones do', band: 'y3', skill: 'What bones do',
      line: 'Bones hold the body up, protect the soft parts inside, and help us move. The skull protects the brain. The ribs protect the heart and lungs. The kneecap protects the front of the knee. The backbone and the thigh bone hold the body up.',
      steps: [
        { note: 'Pick its job from 2', mix: [{ k: 'job', pool: JOBS3, n: 2, views: SK }] },
        { note: 'Pick its job from 3', mix: [{ k: 'job', pool: JOBS, n: 3, views: SK }, { k: 'choose', bank: 'bonesDo', n: 3 }] },
        { note: 'The other way round: which bone does this job?', mix: [{ k: 'jobTap', pool: JOBS3, n: 3, views: SK }, { k: 'job', pool: JOBS, n: 3, views: SK }, { k: 'choose', bank: 'bonesDo', n: 3 }] },
      ] },
    { id: 'build', name: 'Build the skeleton', short: 'Build it', band: 'y3', skill: 'Where the bones are', noJump: true,
      line: 'Some bones are missing from the skeleton. Put each one back in its place.',
      steps: [
        { note: '2 bones', mix: [{ k: 'place', pool: ['skull', 'ribs', 'pelvis', 'thighBone'], n: 2, views: SK }] },
        { note: '3 bones', mix: [{ k: 'place', pool: BUILD, n: 3, views: SK }] },
        { note: '5 bones', mix: [{ k: 'place', pool: BUILD, n: 5, views: SK }] },
      ] },
    { id: 'joints', name: 'Joints', short: 'Joints', band: 'y3', skill: 'Joints',
      line: 'A joint is where two bones meet. The body bends at its joints: the shoulder, the elbow, the hip and the knee.',
      steps: [
        { note: '2 joints glow', mix: [{ k: 'tap', pool: JOINTS, n: 2, far: true, views: SK }] },
        { note: '4 joints glow; which joint is it?', mix: [{ k: 'tap', pool: JOINTS, n: 4, views: SK }, { k: 'choose', bank: 'joints', n: 3 }] },
        { note: 'No glows', mix: [{ k: 'tap', pool: JOINTS, n: 0, views: SK }, { k: 'choose', bank: 'joints', n: 4 }] },
      ] },
    { id: 'animals', name: 'With or without a skeleton', short: 'Animal skeletons', band: 'y3', skill: 'Animal skeletons', same: true,
      line: 'People have a skeleton inside the body. Many animals do too, like dogs, fish, birds and frogs. Some animals, like crabs and beetles, have a hard skeleton on the outside. Some animals, like worms and octopuses, have no bones at all.',
      steps: [
        { note: 'Which animal has a skeleton inside?', mix: [{ k: 'choose', bank: 'animals', n: 3 }] },
        { note: 'Inside, outside or none', mix: [{ k: 'choose', bank: 'animals', n: 3 }, { k: 'choose', bank: 'outside', n: 3 }] },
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
    threeJobs: O('to hold us up, protect us and help us move'), breathe: O('to help us breathe, see and hear'), warm: O('to keep us warm and make us grow hair'),
    cantStand: O('We could not stand up or move about.'), noChange: O('Nothing would change at all.'), taller: O('We would all be much taller.'),
    dog: O('dog', '🐕'), fish: O('fish', '🐟'), bird: O('bird', '🐦'), frog: O('frog', '🐸'), cat: O('cat', '🐈'),
    worm: O('worm', '🪱'), octopus: O('octopus', '🐙'), spider: O('spider', '🕷️'), crab: O('crab', '🦀'), beetle: O('beetle', '🪲'),
    inside: O('inside the body'), outsideS: O('on the outside of the body'), noneS: O('there is no skeleton'),
    fourJobs: O('support, protection, movement and making blood cells'), fourWrong: O('breathing, digesting, seeing and hearing'), fourWarm: O('keeping warm, growing hair, tasting and smelling'),
    marrow: O('in the bone marrow, inside some bones'), heartBlood: O('in the heart, when it beats'), skinBlood: O('in the skin, near the surface'),
    ballSocket: O('a ball and socket joint'), hinge: O('a hinge joint'), fixed: O('a joint that cannot move'),
    ligament: O('hold the bones together at a joint'), tendonJob: O('join a muscle to a bone'), bloodJob: O('carry blood round the body'),
    cartilage: O('stops the bones rubbing together'), colour: O('makes the bones white'), heavy: O('makes the bones heavier'),
  };
  const BANKS = {
    bonesDo: [
      { q: 'What are bones for?', crop: SK_PIC, a: 'threeJobs', opts: ['threeJobs', 'breathe', 'warm'] },
      { q: 'What would happen if we had no bones?', crop: SK_PIC, a: 'cantStand', opts: ['cantStand', 'noChange', 'taller'], tip: 'Bones hold the body up.' },
      { q: 'Which bone protects the brain?', crop: SK_PIC, a: 'skull', opts: ['skull', 'ribs', 'pelvis'] },
      { q: 'Which bones protect the heart and lungs?', crop: SK_PIC, a: 'ribs', opts: ['ribs', 'skull', 'kneecap'] },
    ],
    joints: [
      { q: 'Which joint is in the middle of the arm?', crop: SK_PIC, a: 'elbow', opts: ['elbow', 'knee', 'hip', 'shoulder'] },
      { q: 'Which joint is in the middle of the leg?', crop: SK_PIC, a: 'knee', opts: ['knee', 'elbow', 'shoulder', 'hip'] },
      { q: 'Which joint joins the arm to the body?', crop: SK_PIC, a: 'shoulder', opts: ['shoulder', 'hip', 'knee', 'elbow'] },
      { q: 'Which joint joins the leg to the body?', crop: SK_PIC, a: 'hip', opts: ['hip', 'shoulder', 'elbow', 'knee'] },
      { q: 'You bring a cup up to your mouth. Which joint bends in the middle of your arm?', pic: '☕', a: 'elbow', opts: ['elbow', 'knee', 'hip', 'shoulder'] },
    ],
    animals: [
      { q: 'Which animal has a skeleton inside its body?', pic: '🦴', a: 'dog', opts: ['dog', 'worm', 'octopus', 'spider'] },
      { q: 'Which animal has a skeleton inside its body?', pic: '🦴', a: 'fish', opts: ['fish', 'octopus', 'worm', 'spider'] },
      { q: 'Which animal has a skeleton inside its body?', pic: '🦴', a: 'bird', opts: ['bird', 'worm', 'spider', 'octopus'] },
      { q: 'Which animal has a skeleton inside its body?', pic: '🦴', a: 'frog', opts: ['frog', 'worm', 'octopus', 'spider'] },
      { q: 'Which animal has no bones at all?', pic: '🦴', a: 'worm', opts: ['worm', 'dog', 'cat', 'fish'] },
      { q: 'Which animal has no bones at all?', pic: '🦴', a: 'octopus', opts: ['octopus', 'fish', 'bird', 'frog'] },
    ],
    outside: [
      { q: 'Where is your skeleton?', crop: SK_PIC, a: 'inside', opts: ['inside', 'outsideS', 'noneS'] },
      { q: 'A crab has a hard shell all over its body. Where is its skeleton?', pic: '🦀', a: 'outsideS', opts: ['outsideS', 'inside', 'noneS'] },
      { q: 'A beetle has a hard case all over its body. Where is its skeleton?', pic: '🪲', a: 'outsideS', opts: ['outsideS', 'inside', 'noneS'] },
      { q: 'A worm is soft all the way through. Where is its skeleton?', pic: '🪱', a: 'noneS', opts: ['noneS', 'inside', 'outsideS'] },
      { q: 'A dog has bones inside its legs and back. Where is its skeleton?', pic: '🐕', a: 'inside', opts: ['inside', 'outsideS', 'noneS'] },
    ],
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

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.bones = {
    id: 'bones', title: 'My bones', short: 'Bones', emoji: '🦴', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Skeleton expert', expertLine: 'You know the bones by their plain names and their science names, and what they do.' },
  };
})();
