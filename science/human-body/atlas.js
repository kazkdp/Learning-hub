/* My Body – the atlas (atlas.js): every part the app teaches, once.
   The pictures (body-art.js), the puzzles, the voice and the Body Explorer all read from here, so a better
   drawing can replace a worse one later as long as the ids stay the same.

   Each part: id, name (the one word used for it, always the same: RULES.md and the plan's "One name per part"),
   art ('the' or 'a': "Tap the nose." / "Tap a hand." for parts we have two of), views it can be seen in,
   where (the tip after a miss: where to look, never the answer), and the year it first comes in.
   Words with two meanings (back, palm, calf, chest, pupil) come later and always with the picture. */
(function () {
  'use strict';

  const P = (id, name, art, views, where, band, extra) => Object.assign({ id, name, art, views, where, band }, extra || {});

  const PARTS = [
    // the big parts (Reception)
    P('head', 'head', 'the', ['front', 'back'], 'Look at the very top of the body.', 'eyfs'),
    P('arm', 'arm', 'an', ['front', 'back'], 'Look at the sides of the body, between the shoulder and the hand.', 'eyfs'),
    P('hand', 'hand', 'a', ['front', 'back'], 'Look at the end of an arm.', 'eyfs'),
    P('leg', 'leg', 'a', ['front', 'back'], 'Look at the bottom half of the body.', 'eyfs'),
    P('foot', 'foot', 'a', ['front', 'back'], 'Look at the very bottom of the body.', 'eyfs'),
    P('tummy', 'tummy', 'the', ['front'], 'Look at the middle of the body, at the front.', 'eyfs'),
    // the face (Reception)
    P('eye', 'eye', 'an', ['face'], 'Look at the top half of the face.', 'eyfs'),
    P('nose', 'nose', 'the', ['face'], 'Look at the middle of the face.', 'eyfs'),
    P('ear', 'ear', 'an', ['face', 'front', 'back'], 'Look at the sides of the head.', 'eyfs'),
    // Year 1 (the National Curriculum's own list: neck, elbows, knees, teeth…)
    P('neck', 'neck', 'the', ['front', 'back', 'face'], 'Look between the head and the shoulders.', 'y1'),
    P('shoulder', 'shoulder', 'a', ['front', 'back', 'skeleton'], 'Look at the top of an arm.', 'y1'),
    P('elbow', 'elbow', 'an', ['front', 'back', 'skeleton', 'arm', 'armBent'], 'Look half-way down an arm, where it bends.', 'y1'),
    P('knee', 'knee', 'a', ['front', 'back', 'skeleton'], 'Look half-way down a leg, where it bends.', 'y1'),
    P('chest', 'chest', 'the', ['front'], 'Look at the top of the body, below the neck.', 'y1'),
    P('teeth', 'teeth', 'the', ['face', 'mouth'], 'Look inside the mouth.', 'y1', { job: 'bite and chew food' }),
    P('back', 'back', 'the', ['back'], 'This is the body from behind. Look at the middle.', 'y1'),
    // hands and feet (Year 1)
    P('finger', 'finger', 'a', ['hand', 'palm'], 'Look at the long thin parts at the top of the hand.', 'y1'),
    P('thumb', 'thumb', 'the', ['hand', 'palm'], 'Look at the short, thick finger at the side.', 'y1'),
    P('nail', 'nail', 'a', ['hand'], 'Look at the very ends of the fingers.', 'y1'),
    P('knuckle', 'knuckle', 'a', ['hand'], 'Look where the fingers join the hand.', 'y1'),
    P('palm', 'palm', 'the', ['palm'], 'Look at the middle of the inside of the hand.', 'y1'),
    P('wrist', 'wrist', 'the', ['hand', 'palm', 'front'], 'Look where the hand joins the arm.', 'y1'),
    P('toe', 'toe', 'a', ['foot'], 'Look at the front end of the foot.', 'y1'),
    P('toenail', 'toenail', 'a', ['foot'], 'Look at the very end of the big toe.', 'y1'),
    P('heel', 'heel', 'the', ['foot', 'back'], 'Look at the back of the foot.', 'y1'),
    P('ankle', 'ankle', 'the', ['foot', 'front'], 'Look where the foot joins the leg.', 'y1'),
    P('sole', 'sole', 'the', ['foot'], 'Look at the bottom of the foot, the part you stand on.', 'y1'),
    // the whole face (Year 2)
    P('chin', 'chin', 'the', ['face'], 'Look at the very bottom of the face.', 'y2'),
    P('cheek', 'cheek', 'a', ['face'], 'Look at the sides of the face, below the eyes.', 'y2'),
    P('forehead', 'forehead', 'the', ['face'], 'Look above the eyes.', 'y2'),
    P('eyebrow', 'eyebrow', 'an', ['face'], 'Look just above the eyes.', 'y2'),
    P('eyelash', 'eyelashes', 'the', ['face'], 'Look at the edge of the eye.', 'y2'),
    P('lips', 'lips', 'the', ['face', 'mouth'], 'Look round the edge of the mouth.', 'y2'),
    // more of the body (Year 2)
    P('bottom', 'bottom', 'the', ['back'], 'This is the body from behind. Look just above the legs.', 'y2'),
    P('calf', 'calf', 'a', ['back'], 'This is the body from behind. Look at the back of a leg, below the knee.', 'y2'),
    P('hip', 'hip', 'a', ['front', 'skeleton'], 'Look at the sides of the body, at the top of the legs.', 'y2'),
    P('thigh', 'thigh', 'a', ['front'], 'Look at the top part of a leg.', 'y2'),
    P('shin', 'shin', 'a', ['front'], 'Look at the front of a leg, below the knee.', 'y2'),
    // inside the mouth (Year 1) and the kinds of teeth (Year 4). Teeth jobs are said as "these teeth …".
    P('tongue', 'tongue', 'the', ['mouth'], 'Look inside the mouth, behind the teeth.', 'y1', { job: 'moves the food round and helps you swallow' }),
    P('gums', 'gums', 'the', ['mouth'], 'Look where the teeth grow out of.', 'y1'),
    P('incisor', 'incisor', 'an', ['teeth', 'toothkinds'], 'Look at the very front of the mouth.', 'y4', { plural: 'incisors', job: 'cut and bite food', teeth: true }),
    P('canine', 'canine', 'a', ['teeth', 'toothkinds'], 'Look at the pointed teeth, next to the front teeth.', 'y4', { plural: 'canines', job: 'tear food', teeth: true }),
    P('premolar', 'premolar', 'a', ['teeth', 'toothkinds'], 'Look between the pointed teeth and the big back teeth.', 'y4', { plural: 'premolars', job: 'crush and grind food', teeth: true }),
    P('molar', 'molar', 'a', ['teeth', 'toothkinds'], 'Look at the big teeth at the very back.', 'y4', { plural: 'molars', job: 'crush and grind food', teeth: true }),
    // the food's journey (Year 4); one name for each part, always the same (oesophagus is the food pipe)
    P('mouth', 'mouth', 'the', ['face', 'inside'], 'Look at the bottom half of the face.', 'eyfs', { job: 'chews the food and makes it wet with spit' }),
    P('oesophagus', 'oesophagus', 'the', ['inside'], 'Look at the thin tube that goes down from the mouth. It is the food pipe.', 'y4', { job: 'squeezes the food down to the stomach' }),
    P('stomach', 'stomach', 'the', ['inside'], 'Look at the bag on the right of the picture, under the ribs.', 'y4', { job: 'churns the food and mixes it with juices' }),
    P('liver', 'liver', 'the', ['inside'], 'Look at the big dark part on the left of the picture, under the ribs.', 'y4', { job: 'makes bile, which helps to break down fat' }),
    P('smallIntestine', 'small intestine', 'the', ['inside'], 'Look at the long, coiled tube in the middle of the tummy.', 'y4', { job: 'takes the goodness from the food into the blood' }),
    P('largeIntestine', 'large intestine', 'the', ['inside'], 'Look at the wide tube that goes round the edge, like a frame.', 'y4', { job: 'takes water back out of what is left' }),
    P('rectum', 'rectum', 'the', ['inside'], 'Look near the end of the tube, at the bottom.', 'y7', { job: 'holds the waste until you go to the toilet' }),
    P('anus', 'anus', 'the', ['inside'], 'Look at the very end of the tube.', 'y7', { job: 'lets the waste out of the body when you go to the toilet' }),
    // the lining of the small intestine (KS3)
    P('villus', 'villus', 'a', ['villi'], 'Look at one of the finger shapes.', 'y8', { plural: 'villi' }),
    P('bloodVessel', 'blood vessel', 'the', ['villi'], 'Look at the red tube along the bottom.', 'y8'),
    // the skeleton (Year 3): plain names first. noun 'bone' makes the questions "Which bone…?"
    P('skull', 'skull', 'the', ['skeleton'], 'Look at the very top of the skeleton.', 'y3', { noun: 'bone', job: 'protects the brain', jobCard: 'protecting the brain' }),
    P('jaw', 'jaw', 'the', ['skeleton'], 'Look at the bottom of the skull, where the bottom teeth are.', 'y3', { noun: 'bone', job: 'holds the bottom teeth and moves when you chew', jobCard: 'holding the bottom teeth' }),
    P('backbone', 'backbone', 'the', ['skeleton'], 'Look down the middle, below the ribs.', 'y3', { noun: 'bone', job: 'holds the body up', jobCard: 'holding the body up' }),
    P('ribs', 'ribs', 'the', ['skeleton'], 'Look at the curved bones round the chest.', 'y3', { noun: 'bone', many: true, job: 'protect the heart and lungs', jobCard: 'protecting the heart and lungs' }),
    P('collarbone', 'collarbone', 'a', ['skeleton'], 'Look at the top of the chest, going out to the shoulder.', 'y3', { noun: 'bone' }),
    P('pelvis', 'pelvis', 'the', ['skeleton'], 'Look at the wide bones at the hips.', 'y3', { noun: 'bone', job: 'holds up the top of the body and joins the legs to it', jobCard: 'joining the legs to the body' }),
    P('upperArmBone', 'upper arm bone', 'an', ['skeleton', 'arm', 'armBent'], 'Look between the shoulder and the elbow.', 'y3', { noun: 'bone' }),
    P('forearmBones', 'forearm bones', 'the', ['skeleton', 'arm', 'armBent'], 'Look between the elbow and the wrist.', 'y3', { noun: 'bone', many: true }),
    P('handBones', 'hand bones', 'the', ['skeleton'], 'Look at the end of an arm.', 'y3', { noun: 'bone', many: true }),
    P('thighBone', 'thigh bone', 'a', ['skeleton'], 'Look between the hip and the knee. It is the longest bone.', 'y3', { noun: 'bone', job: 'holds up the weight of the body', jobCard: 'holding up the weight of the body' }),
    P('kneecap', 'kneecap', 'a', ['skeleton'], 'Look at the small round bone at the front of the knee.', 'y3', { noun: 'bone', job: 'protects the front of the knee', jobCard: 'protecting the front of the knee' }),
    P('shinBones', 'shin bones', 'the', ['skeleton'], 'Look between the knee and the ankle.', 'y3', { noun: 'bone', many: true }),
    P('footBones', 'foot bones', 'the', ['skeleton'], 'Look at the very bottom of the skeleton.', 'y3', { noun: 'bone', many: true }),
    // the science names of the bones (KS3)
    P('humerus', 'humerus', 'a', ['skeleton', 'arm', 'armBent'], 'Look between the shoulder and the elbow.', 'y7', { noun: 'bone' }),
    P('radius', 'radius', 'the', ['arm', 'armBent'], 'Look at the forearm bone on the thumb side, where the biceps joins it.', 'y7', { noun: 'bone' }),
    P('ulna', 'ulna', 'the', ['arm', 'armBent'], 'Look at the forearm bone that makes the point of the elbow.', 'y7', { noun: 'bone' }),
    P('femur', 'femur', 'a', ['skeleton'], 'Look between the hip and the knee.', 'y7', { noun: 'bone' }),
    P('tibia', 'tibia', 'a', ['skeleton'], 'Look at the thick bone between the knee and the ankle, on the inside.', 'y7', { noun: 'bone' }),
    P('fibula', 'fibula', 'a', ['skeleton'], 'Look at the thin bone between the knee and the ankle, on the outside.', 'y7', { noun: 'bone' }),
    P('sternum', 'sternum', 'the', ['skeleton'], 'Look down the middle of the chest, where the ribs join.', 'y7', { noun: 'bone' }),
    P('clavicle', 'clavicle', 'a', ['skeleton'], 'Look at the top of the chest, going out to the shoulder.', 'y7', { noun: 'bone' }),
    P('scapula', 'scapula', 'a', ['skeleton', 'arm', 'armBent'], 'Look at the flat bone behind the top of the ribs, by the shoulder.', 'y7', { noun: 'bone' }),
    P('vertebrae', 'vertebrae', 'the', ['skeleton'], 'Look at the small bones down the middle.', 'y7', { noun: 'bone', many: true }),
    // the muscles (Year 3; the pairs and the science names at KS3)
    P('shoulderMuscle', 'shoulder muscle', 'a', ['muscles'], 'Look at the top of an arm.', 'y3', { noun: 'muscle' }),
    P('chestMuscle', 'chest muscle', 'a', ['muscles'], 'Look at the top of the body, below the neck.', 'y3', { noun: 'muscle' }),
    P('biceps', 'biceps', 'the', ['muscles', 'arm', 'armBent'], 'Look at the front of the upper arm, on top of the bone.', 'y3', { noun: 'muscle', job: 'bends the arm', jobCard: 'bending the arm' }),
    P('triceps', 'triceps', 'the', ['musclesBack', 'arm', 'armBent'], 'Look at the back of the upper arm, under the bone.', 'y3', { noun: 'muscle', job: 'straightens the arm', jobCard: 'straightening the arm' }),
    P('tummyMuscles', 'tummy muscles', 'the', ['muscles'], 'Look at the middle of the body, at the front.', 'y3', { noun: 'muscle', many: true }),
    P('thighMuscle', 'thigh muscle', 'a', ['muscles'], 'Look at the top half of a leg, at the front.', 'y3', { noun: 'muscle' }),
    P('shinMuscle', 'shin muscle', 'a', ['muscles'], 'Look at the front of a leg, below the knee.', 'y3', { noun: 'muscle' }),
    P('backMuscles', 'back muscles', 'the', ['musclesBack'], 'This is the body from behind. Look at the middle of the back.', 'y3', { noun: 'muscle', many: true }),
    P('bottomMuscle', 'bottom muscle', 'a', ['musclesBack'], 'This is the body from behind. Look just above the legs.', 'y3', { noun: 'muscle' }),
    P('calfMuscle', 'calf muscle', 'a', ['musclesBack'], 'This is the body from behind. Look at the back of a leg, below the knee.', 'y3', { noun: 'muscle' }),
    P('forearmMuscles', 'forearm muscles', 'the', ['muscles'], 'Look between the elbow and the wrist.', 'y3', { noun: 'muscle', many: true }),
    P('tendon', 'tendon', 'a', ['arm', 'armBent'], 'Look at the white strip at the end of the biceps, by the elbow.', 'y3', { job: 'joins a muscle to a bone', jobCard: 'joining a muscle to a bone' }),
    P('quadriceps', 'quadriceps', 'the', ['muscles'], 'Look at the front of a thigh.', 'y7', { noun: 'muscle', job: 'straightens the leg at the knee', jobCard: 'straightening the leg' }),
    P('hamstrings', 'hamstrings', 'the', ['musclesBack'], 'This is the body from behind. Look at the back of a thigh.', 'y7', { noun: 'muscle', many: true, job: 'bend the leg at the knee', jobCard: 'bending the leg' }),
  ];
  const BY = {}; PARTS.forEach(p => { BY[p.id] = p; });

  // "the nose", "a hand", "an elbow" (an instruction is always "Tap …")
  const phrase = id => { const p = BY[id]; return (p.art === 'a' || p.art === 'an') ? p.art + ' ' + p.name : 'the ' + p.name; };
  // Is the word a plural one ("the teeth are", "the lips")?
  const plural = id => !!BY[id].many || ['teeth', 'lips', 'eyelashes', 'gums'].indexOf(BY[id].name) >= 0;
  // The word for a card: "incisors" for kinds of teeth, the part's name for everything else.
  const word = id => (BY[id] && (BY[id].plural || BY[id].name)) || id;
  // "Which part churns the food…?" / "Which teeth tear food?"
  const jobQuestion = id => { const p = BY[id]; return 'Which ' + (p.teeth ? 'teeth' : (p.noun || 'part') + (p.many ? 's' : '')) + ' ' + p.job + '?'; };
  // "What do these teeth do?" / "What does this part do?"; for bones and muscles, whose jobs mix one and many,
  // "What is the job of this bone?" with the jobs as -ing words on the cards, so the grammar never gives the answer away
  const jobWord = id => BY[id].jobCard || BY[id].job;
  const jobAsk = id => { const p = BY[id]; if (p.jobCard) return 'What is the job of ' + (p.many ? 'these ' + p.noun + 's' : 'this ' + (p.noun || 'part')) + '?'; return p.teeth ? 'What do these teeth do?' : p.many ? 'What do these ' + (p.noun || 'part') + 's do?' : 'What does this ' + (p.noun || 'part') + ' do?'; };

  /* The senses (Year 1): which part, and a picture for each. Plain words only. */
  const SENSES = [
    { id: 'see', verb: 'see', part: 'eye', thing: 'the rainbow', pic: '🌈', partWord: 'eyes' },
    { id: 'hear', verb: 'hear', part: 'ear', thing: 'the bell', pic: '🔔', partWord: 'ears' },
    { id: 'smell', verb: 'smell', part: 'nose', thing: 'the flower', pic: '🌸', partWord: 'nose' },
    { id: 'taste', verb: 'taste', part: 'mouth', thing: 'the lemon', pic: '🍋', partWord: 'mouth' },
    { id: 'touch', verb: 'feel', part: 'hand', thing: 'the soft teddy', pic: '🧸', partWord: 'hands' },
  ];
  // Things that happen, for "Which sense?" (Year 2): each needs one sense only.
  const SCENES = [
    { text: 'The music is loud.', sense: 'hear', pic: '🎵' }, { text: 'The dog is barking.', sense: 'hear', pic: '🐕' },
    { text: 'The bread smells nice.', sense: 'smell', pic: '🍞' }, { text: 'The soap smells of flowers.', sense: 'smell', pic: '🧼' },
    { text: 'The sky is blue.', sense: 'see', pic: '☁️' }, { text: 'The red car is far away.', sense: 'see', pic: '🚗' },
    { text: 'The orange is sweet.', sense: 'taste', pic: '🍊' }, { text: 'The crisps are salty.', sense: 'taste', pic: '🥔' },
    { text: 'The ice is cold.', sense: 'touch', pic: '🧊' }, { text: 'The cat\u2019s fur is soft.', sense: 'touch', pic: '🐈' },
  ];
  // Close-up crops of the face and hand for the senses cards (viewBox in body-art.js coordinates).
  const CROPS = {
    eye: { view: 'face', box: [214, 66, 72, 40] }, ear: { view: 'face', box: [278, 62, 46, 56] },
    nose: { view: 'face', box: [228, 86, 44, 34] }, mouth: { view: 'face', box: [226, 110, 48, 28] },
    hand: { view: 'palm', box: [40, 30, 340, 440] },
    incisor: { view: 'toothkinds', box: [5, 26, 90, 66] }, canine: { view: 'toothkinds', box: [105, 24, 90, 66] },
    premolar: { view: 'toothkinds', box: [205, 30, 90, 66] }, molar: { view: 'toothkinds', box: [305, 30, 90, 66] },
    meat: { view: 'jaws', box: [0, 30, 215, 130] }, plant: { view: 'jaws', box: [210, 30, 215, 130] },
  };

  window.BodyAtlas = { PARTS, BY, phrase, plural, word, jobQuestion, jobAsk, jobWord, SENSES, SCENES, CROPS, part: id => BY[id] };
})();
