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
    P('shoulder', 'shoulder', 'a', ['front', 'back'], 'Look at the top of an arm.', 'y1'),
    P('elbow', 'elbow', 'an', ['front', 'back'], 'Look half-way down an arm, where it bends.', 'y1'),
    P('knee', 'knee', 'a', ['front', 'back'], 'Look half-way down a leg, where it bends.', 'y1'),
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
    P('hip', 'hip', 'a', ['front'], 'Look at the sides of the body, at the top of the legs.', 'y2'),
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
  ];
  const BY = {}; PARTS.forEach(p => { BY[p.id] = p; });

  // "the nose", "a hand", "an elbow" (an instruction is always "Tap …")
  const phrase = id => { const p = BY[id]; return (p.art === 'a' || p.art === 'an') ? p.art + ' ' + p.name : 'the ' + p.name; };
  // Is the word a plural one ("the teeth are", "the lips")?
  const plural = id => ['teeth', 'lips', 'eyelashes', 'gums'].indexOf(BY[id].name) >= 0;
  // The word for a card: "incisors" for kinds of teeth, the part's name for everything else.
  const word = id => (BY[id] && (BY[id].plural || BY[id].name)) || id;
  // "Which part churns the food…?" / "Which teeth tear food?"
  const jobQuestion = id => (BY[id].teeth ? 'Which teeth ' : 'Which part ') + BY[id].job + '?';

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

  window.BodyAtlas = { PARTS, BY, phrase, plural, word, jobQuestion, SENSES, SCENES, CROPS, part: id => BY[id] };
})();
