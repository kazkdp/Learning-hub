/* My Body – the scenes for Years 3 and 4 (scenes-y34.js): bones, muscles, the eye, teeth, food, the ear.
   The same rules and beats as scenes.js (its first lines list them), and the same one place for every line said.
   Each scene teaches what its stage asks, in the same order, and ends on what the first question is about
   (Kas's lesson plan, stages 20 to 47). Where something makes something else happen, he does the one thing that
   does it: he taps the elbow and the arm bends. */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};

  /* ======================================================================
     MY BONES (Year 3)
     ====================================================================== */
  S.bones = {
    jobs: { beats: [
      { enter: 'flop' }, { stand: [0.36, 1], tall: [0.5, 1] },
      { say: 'What if I had no bones?' },
      { does: 'flops', say: 'I flop! I can\u2019t stand.' },
      { does: 'skeletonComes', say: 'Here are my bones.' },
      { pull: 'bonesIn', tag: 'slide', rest: false, ask: 'Slide my bones into me.', then: 'My bones hold me up!' },
      { pull: 'bonesOut', tag: 'slide', rest: false, ask: 'Slide them out again.', then: 'No bones. I flop!' },
      { pull: 'bonesIn', tag: 'slide', rest: false, ask: 'And back in.', then: 'Bones! Now I can stand.' },
      { does: 'lensComes', say: 'This lens looks inside me.' },
      { pull: 'lensArm', tag: 'look', rest: false, ask: 'Hold the lens over my arm.', then: 'There are bones in my arm.' },
      { pull: 'lensLeg', tag: 'look', rest: false, ask: 'Now hold it over my leg.', then: 'Bones are inside me, all the way down.' },
      { does: 'lensAway' },
      { move: 'Now you. Press your arm gently. Feel the hard part.' },
    ], end: 'Now you tell me about my bones.', before: { 1: { beats: [
      { enter: 'tentUp', say: 'This is a tent.' },
      { does: 'showPoles', say: 'It has long, hard poles.' },
      { say: 'The cloth is soft. The poles hold it up.' },
    ], end: 'Now you tell me.' } } },

    feel: { beats: [
      { enter: 'front' },
      { close: 'skullCase', from: 'head', say: 'This is my brain. It is soft.' },
      { say: 'My skull goes round it.' },
      { pull: 'shutSkull', tag: 'close', rest: false, ask: 'Close my skull round my brain.', then: 'Now my brain is safe.' },
      { does: 'leafComes' },
      { pull: 'leafDown', tag: 'drop', rest: false, ask: 'Drop the leaf on my head.', then: 'My skull is in the way. My brain is safe.' },
      { say: 'My skull is hard, but I still look after my head.' },
      { back: 'head' },
      { close: 'ribCase', from: 'chest', say: 'My heart and lungs are soft too.' },
      { say: 'My ribs go round them.' },
      { pull: 'shutRibs', tag: 'close', rest: false, ask: 'Close my ribs round them.', then: 'My ribs keep them safe.' },
      { back: 'chest' },
      { move: 'Now you. Feel your ribs, at the sides of your chest.' },
      { become: 'skeleton', which: 'body' },
      { label: 'backbone', place: 'left', say: 'This is my backbone, down my back.' },
      { clear: true },
    ], end: 'Now you tell me what they protect.', first: 'backbone' },

    build: { beats: [
      { enter: 'skeleton' },
      { say: 'Let\u2019s build my skeleton.' },
      { label: 'skull', say: 'My skull is in my head.' },
      { label: 'ribs', say: 'My ribs go round my chest.' },
      { label: 'pelvis', place: 'left', say: 'My pelvis is wide. My legs join on to it.' },
      { label: 'thighBone', say: 'This is my thigh bone. It is my longest bone.' },
      { clear: true },
      { lift: 'pelvis', to: [0.8, 0.45], say: 'My pelvis comes out.' },
      { home: 'pelvis', watch: true, say: 'I drag it back to its place.', ask: 'Put my pelvis back.', then: 'Yes! Just right.' },
      { lift: 'ribs', to: [0.8, 0.45], say: 'Now my ribs come out.' },
      { home: 'ribs', ask: 'Put my ribs back.', then: 'Yes! Just right.' },
    ], end: 'Now you build me.', before: { 1: { beats: [
      { enter: 'skeleton', say: 'Now some more bones.' },
      { label: 'upperArmBone', say: 'My upper arm bone is above my elbow.' },
      { label: 'forearmBones', say: 'Two thin forearm bones are below my elbow.' },
      { label: 'kneecap', place: 'left', side: 'right', say: 'My kneecap is small and round.' },
      { label: 'shinBones', say: 'My shin bones are below my knee.' },
      { clear: true },
    ], end: 'Now you build me again.' }, 2: { beats: [
      { enter: 'skeleton', say: 'Two more places have lots of little bones.' },
      { label: 'handBones', say: 'These are my hand bones.' },
      { label: 'footBones', say: 'These are my foot bones.' },
      { clear: true },
    ], end: 'Now you build me again.' } } },

    joints: { beats: [
      { enter: 'stiffSide' }, { stand: [0.42, 1], tall: [0.45, 1] },
      { say: 'What if my leg had only one long bone?' },
      { pull: 'stiffHeel', tag: 'pull', ask: 'Pull my heel back.', then: 'It is stiff. I can\u2019t bend.' },
      { does: 'jointWaits', say: 'My leg needs a joint.' },
      { pull: 'jointIn', tag: 'slide', ask: 'Put the joint in my knee.', then: 'Now two bones meet. That is a joint.' },
      { pull: 'bendLeg', tag: 'pull', ask: 'Pull my heel again.', then: 'It bends!' },
      { guest: 'hingeDoor' }, { does: 'swings', say: 'My knee bends one way, like a door.' }, { back: true },
      { stand: [0.42, 1], tall: [0.45, 1] },
      { pull: 'liftLeg', tag: 'lift', ask: 'Lift my whole leg.', then: 'My hip lifts my whole leg.' },
      { pull: 'swingArm', tag: 'swing', ask: 'Swing my arm all the way round.', then: 'My shoulder goes round and round.' },
      { label: 'elbow', does: 'bendElbow', say: 'My elbow bends my arm.' },
      { clear: true },
      { label: 'knee', does: 'bendKnee', say: 'And my knee bends my leg.' },
      { clear: true },
    ], end: 'Now you tell me which joint.', first: 'knee' },

    animals: { beats: [
      { say: 'Do animals have bones? Let\u2019s look.' },
      { zones: [['inside', 'bones inside'], ['outside', 'hard outside'], ['none', 'no bones']] },
      { prop: 'fish', at: [0.5, 0.34], h: 190, say: 'This is a fish.' },
      { swap: 'fish', with: 'fish-bones', say: 'It has bones inside, like me.' },
      { sort: 'fish', zone: 'inside', watch: true, say: 'I put it with bones inside.', ask: 'Put the fish with bones inside.', then: 'Yes! Bones inside.', tell: 'It goes with bones inside.' },
      { prop: 'worm', at: [0.5, 0.34], h: 150, say: 'This is a worm.' },
      { act: 'wiggle', on: 'worm', say: 'It is soft all over. It has no bones.' },
      { sort: 'worm', zone: 'none' },
      { prop: 'crab', at: [0.5, 0.34], h: 210, say: 'This is a crab.' },
      { act: 'knock', on: 'crab', say: 'Knock, knock! It is hard on the outside.' },
      { sort: 'crab', zone: 'outside', ask: 'Put the crab with its group.', then: 'Yes! It is hard on the outside.' },
    ], end: 'Now you sort more animals.' },
  };

  /* ======================================================================
     MY MUSCLES (Year 3, and one stage in Year 4)
     ====================================================================== */
  S.muscles = {
    move: { beats: [
      { enter: 'front' },
      { move: 'Bend your arm. Feel the top.' },
      { close: 'arm', from: 'arm', say: 'This is inside my arm.' },
      { label: 'upperArmBone', place: 'left', say: 'Here is my bone.' },
      { label: 'biceps', say: 'This is a muscle. It is called the biceps.' },
      { clear: true },
      { tap: 'biceps', becomes: 'armBent', ask: 'Tap my biceps.', then: 'It pulls my bone, and my arm bends!' },
      { glow: 'biceps', say: 'Look. Now my biceps is short and fat.' },
      { clear: true },
      { tap: 'biceps', ask: 'Tap my biceps again.', then: 'Yes! The biceps.' },
    ], end: 'Muscles move my bones. Now you try.', first: 'biceps' },

    pull: { beats: [
      { enter: 'front' },
      { close: 'arm', from: 'arm', say: 'Muscles only pull. They never push.' },
      { label: 'tendon', say: 'A tendon joins my muscle to my bone.' },
      { clear: true },
      { glow: 'biceps', say: 'My biceps pulls my arm up.' },
      { become: 'armBent' },
      { say: 'Now it must come down. The biceps can\u2019t push it.' },
      { label: 'triceps', say: 'So the triceps pulls it straight.' },
      { become: 'arm' },
      { say: 'Two muscles. One bends, one straightens.' },
      { tap: 'triceps', ask: 'Tap the muscle that makes it straight.', then: 'Yes! The triceps.' },
    ], end: 'Now you move the arm.', first: 'triceps' },

    label: { beats: [
      { enter: 'muscleMe' }, { stand: [0.4, 1], tall: [0.5, 1] },
      { label: 'shoulderMuscle', say: 'This is my shoulder muscle.' }, { clear: true },
      { pull: 'armOut', tag: 'lift', ask: 'Lift my arm out to the side.', then: 'My shoulder muscle lifts my arm.' },
      { enter: 'muscleSquat' }, { stand: [0.36, 1], tall: [0.45, 1] },
      { label: 'thighMuscle', say: 'This is my thigh muscle.' }, { clear: true },
      { pull: 'upFromSquat', tag: 'pull up', ask: 'Pull me up.', then: 'My thigh muscles straighten my legs.' },
      { enter: 'muscleMat' },
      { label: 'tummyMuscles', say: 'These are my tummy muscles.' }, { clear: true },
      { pull: 'sitUp', tag: 'pull up', ask: 'Pull me up again.', then: 'My tummy muscles sit me up.' },
      { enter: 'muscleSide' }, { stand: [0.4, 0.94], tall: [0.45, 0.94] },
      { label: 'calfMuscle', say: 'This is my calf muscle.' }, { clear: true },
      { pull: 'toTiptoe', tag: 'pull up', ask: 'Pull me up on my toes.', then: 'My calf muscle lifts my heel.' },
      { move: 'Now you. Stand on your toes. Feel your calf.', does: 'tiptoe' },
    ], end: 'Now you tell me which muscle.', first: 'calfMuscle', before: { 2: { beats: [
      { enter: 'muscleStairs' }, { stand: [0.42, 1], tall: [0.5, 1] },
      { label: 'bottomMuscle', say: 'This is my bottom muscle.' }, { clear: true },
      { does: 'stepUp', say: 'It pushes me up the stairs.' },
      { enter: 'muscleSide' }, { stand: [0.42, 0.94], tall: [0.45, 0.94] },
      { label: 'backMuscles', say: 'These are my back muscles.' }, { clear: true },
      { does: 'upStraight', say: 'They hold me up straight.' },
      { label: 'chestMuscle', say: 'This is my chest muscle.' }, { clear: true },
      { does: 'pushes', say: 'It helps me push a door.' },
      { enter: 'musclesBack', say: 'This is me from behind.' },
      { label: 'backMuscles', place: 'left', say: 'My back muscles.' },
      { label: 'bottomMuscle', say: 'My bottom muscle.' },
      { label: 'calfMuscle', say: 'My calf muscle.' }, { clear: true },
    ], end: 'Now you tell me which muscle.' } } },

    brain: { beats: [
      { enter: 'front' },
      { say: 'How do my muscles know when to pull?' },
      { become: 'signals', which: 'body' },
      { label: 'brain', say: 'My brain tells them. It is in my head.' },
      { say: 'It sends a message.' },
      { clear: true },
      { tap: 'brain', ask: 'Tap my brain.', then: 'Off goes the message!' },
      { journey: ['brain', 'neck', 'arm', 'hand'], prop: 'spark', says: { arm: 'Down my arm.', hand: 'To my hand.' } },
      { clear: 'all' },
      { pose: 'wave', say: 'And my muscles pull. Hello!' },
      { move: 'Wave your hand!' },
      { pose: 'rest' },
      { tap: 'brain', ask: 'Tap the part that sends the message.', then: 'Yes! My brain.' },
    ], end: 'Now you send a message.' },

    byself: { beats: [
      { prop: 'asleep', at: [0.5, 0.78], h: 190, say: 'Shh. I am asleep.' },
      { prop: 'heart', out: 'asleep', at: [0.32, 0.4], h: 260, say: 'My heart is a muscle. It still beats.' },
      { act: 'beat', on: 'heart' },
      { prop: 'stomach', out: 'asleep', at: [0.68, 0.4], h: 260, say: 'My stomach has muscles. They still churn my food.' },
      { act: 'wiggle', on: 'stomach' },
      { say: 'They work by themselves. I don\u2019t have to think.' },
      { touch: 'heart', act: 'beat', ask: 'Tap my heart. Is it still working?', then: 'Yes! It works by itself.' },
      { clear: 'all' },
      { zones: [['me', 'I move it'], ['self', 'works by itself']] },
      { prop: 'biceps', at: [0.5, 0.34], h: 130, say: 'I choose when my biceps pulls.' },
      { sort: 'biceps', zone: 'me', watch: true, say: 'I put it with its group.', ask: 'Put my biceps with its group.', then: 'Yes! I move it.', tell: 'It goes with the ones I move.' },
      { prop: 'heart', at: [0.5, 0.34], h: 190 },
      { sort: 'heart', zone: 'self', ask: 'Put my heart with its group.', then: 'Yes! It works by itself.' },
    ], end: 'Now you sort more.' },
  };

  /* ======================================================================
     SEEING AND HEARING (the eye in Year 3, the ear in Year 4)
     ====================================================================== */
  S.senses = {
    myeye: { beats: [
      { enter: 'front' },
      { close: 'eyeBlink', from: 'eye', say: 'Let\u2019s look closely at my eye.' },
      { label: 'iris', place: 'left', say: 'The coloured ring is called the iris.' },
      { label: 'eyeWhite', say: 'This is the white of my eye.' },
      { label: 'eyelid', say: 'This is my eyelid.' },
      { clear: true },
      { does: 'dusty', say: 'Look, a tiny bit of dust.' },
      { pull: 'lidDown', tag: 'pull', rest: false, ask: 'Pull my eyelid down.' },
      { pull: 'lidUp', tag: 'pull', rest: false, ask: 'Now pull it up.', then: 'The dust has gone.' },
      { say: 'Blinking keeps my eye clean and wet.' },
      { move: 'Now you. Close your eyelids. Now open them.' },
      { label: 'pupil', place: 'left', say: 'The black circle is my pupil. It lets light in.' },
      { clear: true },
      { tap: 'pupil', ask: 'Tap my pupil.', then: 'Yes! My pupil.' },
    ], end: 'Now you find more.', first: 'pupil' },

    eyebrain: { beats: [
      { enter: 'front' },
      { close: 'eyeBrain', from: 'head', say: 'This is my head, from the side.' },
      { label: 'apple', say: 'Here is an apple.' },
      { label: 'eye', say: 'My eye looks at it.' },
      { clear: true },
      { journey: ['apple', 'eye', 'brain'], prop: 'spark', says: { eye: 'My eye makes a message.', brain: 'The message goes to my brain.' } },
      { clear: 'all' },
      { prop: 'apple', to: 'brain', off: [0, 0], h: 120, say: 'My brain tells me: it\u2019s an apple!' },
      { clear: 'all' },
      { tap: 'brain', ask: 'Tap where the message goes.', then: 'Yes! To my brain.' },
    ], end: 'Now you send the message.' },

    light: { beats: [
      { enter: 'lightRoom' },
      { say: 'The lamp gives light. I see the ball.' },
      { pull: 'lampDown', tag: 'turn', rest: false, ask: 'Turn the lamp down.', then: 'No light. I can\u2019t see the ball.' },
      { say: 'Dark means there is no light.' },
      { pull: 'lampUp', tag: 'turn', rest: false, ask: 'Turn it up again.', then: 'The ball was there all the time.' },
      { pull: 'lampDown', tag: 'turn', rest: false, ask: 'And down once more.' },
      { does: 'torchComes', say: 'A torch gives light too.' },
      { pull: 'torchFind', tag: 'move', rest: false, ask: 'Move the light. Find my shoe.', then: 'There is my shoe!' },
      { say: 'I see only what the light touches.' },
    ], end: 'Now you tell me about light.', before: { 1: { beats: [
      { prop: 'sun', at: [0.3, 0.44], tallAt: [0.3, 0.36], h: 260, say: 'The Sun gives light.' },
      { prop: 'candle', at: [0.7, 0.44], tallAt: [0.7, 0.36], h: 260, say: 'A candle gives light too.' },
      { clear: 'all' },
      { prop: 'ball', at: [0.3, 0.44], tallAt: [0.3, 0.36], h: 220, say: 'A ball does not give light.' },
      { prop: 'book', at: [0.7, 0.44], tallAt: [0.7, 0.36], h: 220, say: 'A book does not. They need light to be seen.' },
      { clear: 'all' },
    ], end: 'Now you tell me.' } } },

    hear: { beats: [
      { enter: 'front' },
      { close: 'earSound', from: 'ear', say: 'This is my ear, from the inside.' },
      { label: 'drum', say: 'And here is a drum.' },
      { clear: true },
      { tap: 'drum', ask: 'Tap the drum.', then: 'Boom! The drum shakes. That shake is a vibration.' },
      { shake: 'drum', say: 'The vibration goes through the air.' },
      { label: 'outerEar', say: 'In at my outer ear.' },
      { label: 'earCanal', say: 'Down my ear canal.' },
      { label: 'eardrum', say: 'To my eardrum.' },
      { shake: 'eardrum', say: 'And my eardrum shakes too!' },
      { clear: true },
      { tap: 'eardrum', ask: 'Tap my eardrum.', then: 'Yes! My eardrum.' },
    ], end: 'Now you move the sound.' },
  };

  /* ======================================================================
     MY TEETH (Year 4; the mouth, Year 1, is in scenes.js)
     ====================================================================== */
  Object.assign(S.teeth = S.teeth || {}, {
    kinds: { beats: [
      { enter: 'front' },
      { close: 'teeth', from: 'mouth', say: 'These are my bottom teeth, from above.' },
      { label: 'incisor', place: 'left', say: 'At the front: incisors.' },
      { move: 'Feel your front teeth.' },
      { label: 'canine', say: 'Next to them: pointed canines.' },
      { label: 'premolar', place: 'left', say: 'Then premolars.' },
      { label: 'molar', say: 'At the back: big molars.' },
      { clear: true },
      { tap: 'molar', ask: 'Tap a molar.', then: 'Yes! A molar.' },
    ], end: 'Now you find more.', first: 'molar' },

    jobs: { beats: [
      { enter: 'front' },
      { close: 'toothkinds', from: 'mouth', say: 'Each kind of tooth has a job.' },
      { prop: 'meat', to: 'canine', off: [0, 1.5], h: 150 },
      { act: 'tear' },
      { label: 'canine', place: 'left', say: 'Canines tear. They are pointed.' },
      { clear: 'all' },
      { prop: 'nuts', to: 'molar', off: [0, 1.7], h: 130 },
      { act: 'grind' },
      { label: 'molar', say: 'Molars and premolars grind. They are wide.' },
      { clear: 'all' },
      { prop: 'apple', to: 'incisor', off: [0, 1.2], h: 180 },
      { act: 'bite' },
      { label: 'incisor', place: 'left', say: 'Incisors cut. They have a flat edge.' },
      { clear: 'all' },
      { tap: 'incisor', ask: 'Tap the tooth that cuts.', then: 'Yes! The incisor cuts.' },
    ], end: 'Now you find more.', first: 'incisor' },

    food: { beats: [
      { enter: 'front' },
      { close: 'teeth', from: 'mouth', say: 'Let\u2019s eat an apple.' },
      { prop: 'apple', to: 'incisor', off: [1, -0.1], h: 150 },
      { tap: 'incisor', ask: 'Tap the teeth that bite it.' },
      { act: 'bite', say: 'Crunch! My incisors cut a piece.' },
      { clear: 'all' },
      { prop: 'nuts', to: 'molar', off: [1, 0.2], h: 90, say: 'Nuts are hard. They need grinding.' },
      { tap: 'molar', ask: 'Tap the teeth that grind them.' },
      { act: 'grind', say: 'My molars grind them up.' },
      { clear: 'all' },
      { prop: 'meat', to: 'canine', off: [1, 0], h: 110, say: 'Meat is chewy.' },
      { glow: 'canine', say: 'My canines tear it.' },
      { act: 'tear' },
      { clear: 'all' },
    ], end: 'Now you give the food to the teeth.' },

    animals: { beats: [
      { prop: 'lion', at: [0.27, 0.27], h: 260, say: 'A lion eats meat.' },
      { prop: 'sheep', at: [0.73, 0.27], h: 250, say: 'A sheep eats grass.' },
      { enter: 'jaws', out: ['lion', 'sheep'] },
      { glow: 'meat', say: 'The lion\u2019s teeth are sharp and pointed. They tear.' },
      { glow: 'plant', say: 'The sheep\u2019s back teeth are flat. They grind.' },
      { clear: true },
      { tap: 'plant', ask: 'Tap the teeth that eat grass.', then: 'Yes! Flat teeth grind grass.' },
    ], end: 'Now you match more animals.' },
  });

  /* ======================================================================
     THE FOOD'S JOURNEY (Year 4)
     ====================================================================== */
  const GUT = ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine'];
  Object.assign(S.food = S.food || {}, {
    inout: { beats: [
      { enter: 'front' },
      { pose: 'mouth' },
      { prop: 'apple', to: 'mouth', off: [1, 0.3], h: 130 },
      { act: 'bite', say: 'Yum! In it goes, at my mouth.' },
      { clear: 'all' },
      { pose: 'rest' },
      { close: 'inside', from: 'tummy', say: 'Look inside me.' },
      { label: 'mouth', say: 'Food goes in at my mouth.' },
      { journey: ['mouth', 'oesophagus', 'stomach'], says: { stomach: 'It goes down to my stomach.' } },
      { label: 'stomach', place: 'left' },
      { say: 'What I don\u2019t use leaves when I go to the toilet.' },
      { clear: 'all' },
      { tap: 'stomach', ask: 'Tap my stomach.', then: 'Yes! My stomach.' },
    ], end: 'Now you find more.', first: 'stomach' },

    journey: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Let\u2019s follow my food.' },
      { journey: GUT, says: {
        mouth: 'I chew it in my mouth.',
        oesophagus: 'It goes down a tube, my oesophagus.',
        stomach: 'Into my stomach.',
        smallIntestine: 'Then into my small intestine.',
        largeIntestine: 'Then into my large intestine.',
      }, out: 'The rest leaves when I go to the toilet.' },
      { clear: 'all' },
      { say: 'Now another piece.' },
      { journey: ['mouth', 'oesophagus'], tap: true, ask: 'Tap where it goes next.', says: { oesophagus: 'Yes! Down my oesophagus.' } },
      { clear: 'all' },
    ], end: 'Now you move my food.' },

    label: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Here are the parts we know.' },
      { label: ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine'], glow: false },
      { label: 'liver', place: 'left', say: 'This one is new. It is my liver.' },
      { glow: 'liver', say: 'It is big, and it sits next to my stomach.' },
      { clear: true },
      { dragTag: 'liver', ask: 'Drag the name to my liver.', then: 'Yes! Liver.' },
      { clear: true },
    ], end: 'Now you put the names on.' },

    place: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Every part has its own place.' },
      { glow: 'liver', say: 'My liver is high up, under my ribs.' },
      { glow: 'smallIntestine', say: 'My small intestine is in the middle.' },
      { glow: 'largeIntestine', say: 'My large intestine goes round it.' },
      { clear: true },
      { lift: 'stomach', to: [0.9, 0.5], say: 'My stomach comes out!' },
      { home: 'stomach', ask: 'Put my stomach back.', then: 'Yes! Next to my liver.' },
    ], end: 'Now you put more back.' },

    jobs: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Each part has a job.' },
      { glow: 'mouth', say: 'My mouth chews the food.' },
      { squeeze: 'oesophagus', say: 'My oesophagus squeezes it down.' },
      { glow: 'smallIntestine', say: 'My small intestine takes the goodness into my blood.' },
      { glow: 'largeIntestine', say: 'My large intestine takes the water back.' },
      { glow: 'stomach' },
      { squeeze: 'stomach', say: 'And my stomach churns the food, round and round.' },
      { clear: true },
      { tap: 'stomach', ask: 'Tap the part that churns.', then: 'Yes! My stomach.' },
    ], end: 'Now you find more.', first: 'stomach' },

    order: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Now you move my food all the way.' },
      { journey: GUT, tap: true, ask: 'Tap where my food goes next.', says: {
        mouth: 'It starts in my mouth.',
        oesophagus: 'Oesophagus!', stomach: 'Stomach!', smallIntestine: 'Small intestine!', largeIntestine: 'Large intestine!',
      }, out: 'And out when I go to the toilet.' },
      { clear: 'all' },
    ], end: 'Well done! Now put them in order.' },

    check: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Look at these names. One is wrong.' },
      { label: ['mouth', 'oesophagus', 'smallIntestine'], glow: false },
      { label: 'stomach', tag: 'liver', place: 'left', glow: false },
      { tapTag: 'stomach', ask: 'One name is wrong. Tap it.' },
      { fix: 'stomach', tag: 'stomach', say: 'Yes! That is my stomach.' },
      { clear: true },
    ], end: 'Now you find more.' },
  });
})();
