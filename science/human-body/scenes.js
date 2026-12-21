/* My Body – the scenes (scenes.js). Every line the figure says is here, in one list per chapter, so one voice
   can be recorded for all of them later (Kas, 21 Dec 2026: the browser voice for now). theatre.js plays them.

   A scene is { beats: [...], turn: 'what the figure says when it is the child's turn' }, keyed by stage id.
   Beats (one thing at a time):
     { enter: view }                      the figure arrives (front, back)
     { say }                              the figure speaks (12 words or fewer)
     { label: id | [ids], say, side, place, tag, on }   a pencil line and a paper tag to a part (side: the
                                          body's own left/right; place: put the tag left/right of the picture)
     { move: 'Wave your hands!' }         the figure asks the child to move: a moment to copy it
     { close: view, from: id, say }       a close-up lifts off the body at that part and glides across
     { back: id | true }                  the close-up goes back into the body
     { turn: view, which: 'body', say }   turn over (front to back, hand to palm)
     { prop, to: id, off: [x, y], say }   a paper prop glides to beside a part; { act: ring | bite | sniff | land | shine }
     { fix: id, tag, say }                a label's word changes
     { putBack: id, say }                 his turn inside the scene: drag the close-up back to that part
     { glow: id }, { clear: true | 'all' }, { pause: ms }, { pose: name }
   What a scene teaches is what the stage's questions ask (the same names and the same senses as atlas.js). */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};

  S.outside = {
    big: { beats: [
      { enter: 'front' },
      { say: 'Hello! This is my body.' },
      { label: 'head', say: 'This is my head.' },
      { label: 'arm', side: 'right', place: 'left', say: 'These are my arms.' },
      { label: 'hand', say: 'These are my hands.' },
      { move: 'Wave your hands!' },
      { label: 'tummy', place: 'left', say: 'This is my tummy.' },
      { label: 'leg', side: 'right', place: 'left', say: 'These are my legs.' },
      { label: 'foot', say: 'These are my feet.' },
      { move: 'Stamp your feet!' },
      { clear: true },
    ], turn: 'Now you find them. Your turn!' },

    face: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'Let\u2019s look closely at my face.' },
      { label: 'eye', say: 'These are my eyes.' },
      { label: 'nose', place: 'left', say: 'This is my nose.' },
      { label: 'mouth', say: 'This is my mouth.' },
      { label: 'ear', say: 'These are my ears.' },
      { move: 'Blink your eyes!' },
    ], turn: 'Now you find them. Your turn!' },

    name: { beats: [
      { enter: 'front' },
      { say: 'When a part glows, I say its name.' },
      { glow: 'leg', side: 'left' },
      { label: 'leg', side: 'left', glow: false, say: 'Leg!' },
      { clear: true },
      { glow: 'head' },
      { label: 'head', glow: false, say: 'Head!' },
      { clear: true },
    ], turn: 'Your turn. Say its name, then pick it.' },

    more: { beats: [
      { enter: 'front' },
      { label: 'neck', place: 'left', say: 'This is my neck.' },
      { label: 'shoulder', say: 'These are my shoulders.' },
      { label: 'elbow', say: 'These are my elbows.' },
      { move: 'Bend your elbows!' },
      { label: 'chest', place: 'left', say: 'This is my chest.' },
      { label: 'knee', say: 'These are my knees.' },
      { move: 'Bend your knees!' },
      { close: 'face', from: 'head' },
      { label: 'teeth', say: 'These are my teeth.' },
    ], turn: 'Now you find them. Your turn!' },

    senses: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'My body tells me about the world.' },
      { prop: 'lamp-off', to: 'eye', off: [1, -0.6] },
      { act: 'shine' },
      { label: 'eye', place: 'left', say: 'I see with my eyes.' },
      { clear: 'all' },
      { prop: 'bell', to: 'ear', off: [1, 0] },
      { act: 'ring', say: 'Ding! I hear with my ears.' },
      { label: 'ear', place: 'left' },
      { clear: 'all' },
      { prop: 'flower', to: 'nose', off: [1, 0.5] },
      { act: 'sniff', say: 'I smell with my nose.' },
      { label: 'nose', place: 'left' },
      { clear: 'all' },
      { prop: 'apple', to: 'mouth', off: [1, 0.3] },
      { act: 'bite', say: 'Yum! I taste with my tongue, in my mouth.' },
      { label: 'mouth', place: 'left' },
      { clear: 'all' },
      { back: 'head' },
      { prop: 'feather', to: 'hand', off: [1, 0] },
      { act: 'land', say: 'Soft! I feel with my hands.' },
      { label: 'hand', place: 'left', side: 'left' },
      { clear: 'all' },
    ], turn: 'Your turn. Which part helps?' },

    label: { beats: [
      { enter: 'front' },
      { say: 'Scientists put names on pictures, like this.' },
      { label: ['head', 'shoulder', 'elbow', 'hand', 'knee', 'foot'] },
      { say: 'Each name points to its part.' },
      { clear: true },
    ], turn: 'Now you put the names on. Your turn!' },

    handsfeet: { beats: [
      { enter: 'front' },
      { close: 'hand', from: 'hand', say: 'Let\u2019s look closely at my hand.' },
      { label: 'finger', say: 'These are my fingers.' },
      { label: 'thumb', say: 'This is my thumb.' },
      { label: 'nail', place: 'left', say: 'These are my nails.' },
      { label: 'knuckle', place: 'left', say: 'These are my knuckles.' },
      { label: 'wrist', say: 'This is my wrist.' },
      { move: 'Wiggle your fingers!' },
      { turn: 'palm', say: 'Now the other side.' },
      { label: 'palm', say: 'This is my palm.' },
      { back: 'hand' },
      { close: 'foot', from: 'foot', say: 'Now my foot.' },
      { label: 'toe', say: 'These are my toes.' },
      { label: 'toenail', say: 'These are my toenails.' },
      { label: 'heel', say: 'This is my heel.' },
      { label: 'ankle', say: 'This is my ankle.' },
      { label: 'sole', say: 'The sole is underneath.' },
      { move: 'Wiggle your toes!' },
    ], turn: 'Now you find them. Your turn!' },

    facesmall: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'More parts of my face.' },
      { label: 'forehead', say: 'This is my forehead.' },
      { label: 'eyebrow', place: 'left', say: 'These are my eyebrows.' },
      { label: 'eyelash', say: 'These are my eyelashes.' },
      { label: 'cheek', say: 'These are my cheeks.' },
      { label: 'lips', place: 'left', say: 'These are my lips.' },
      { label: 'chin', say: 'This is my chin.' },
      { move: 'Touch your chin!' },
    ], turn: 'Now you find them. Your turn!' },

    back: { beats: [
      { enter: 'front' },
      { say: 'Now I turn around.' },
      { turn: 'back', which: 'body' },
      { label: 'back', place: 'left', say: 'This is my back.' },
      { label: 'bottom', say: 'This is my bottom.' },
      { label: 'calf', say: 'These are my calves.' },
      { label: 'heel', place: 'left', side: 'left', say: 'These are my heels.' },
    ], turn: 'Now you find them. Your turn!' },

    every: { beats: [
      { enter: 'front' },
      { label: 'hip', say: 'These are my hips.' },
      { move: 'Put your hands on your hips!' },
      { label: 'thigh', place: 'left', say: 'These are my thighs.' },
      { label: 'shin', say: 'These are my shins.' },
      { label: 'ankle', place: 'left', say: 'These are my ankles.' },
      { label: 'wrist', say: 'These are my wrists.' },
    ], turn: 'Now you find them. Your turn!' },

    sides: { beats: [
      { enter: 'front' },
      { label: 'hand', side: 'left', tag: 'left hand', say: 'This is my left hand.' },
      { say: 'I face you, so it is on your right.' },
      { label: 'hand', side: 'right', tag: 'right hand', say: 'This is my right hand.' },
      { move: 'Hold up your own left hand!' },
      { clear: true },
      { say: 'Now I turn around.' },
      { turn: 'back', which: 'body' },
      { label: 'hand', side: 'left', tag: 'left hand', say: 'Now my left hand is on your left.' },
    ], turn: 'Your turn. Left or right?' },

    scenes: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'Something happens. Which sense tells me?' },
      { prop: 'bell', to: 'ear', off: [1, 0] },
      { act: 'ring', say: 'The bell rings. I hear it.' },
      { clear: 'all' },
      { prop: 'apple', to: 'mouth', off: [1, 0.3] },
      { act: 'bite', say: 'The apple is sweet. I taste it.' },
      { clear: 'all' },
    ], turn: 'Your turn. Which sense tells you?' },

    missing: { beats: [
      { enter: 'front' },
      { label: ['head', 'elbow', 'knee'], say: 'Here are some names.' },
      { label: 'hand', tag: '?', say: 'Oh! One name is missing.' },
      { fix: 'hand', tag: 'hand', say: 'It is hand!' },
      { clear: true },
    ], turn: 'Your turn. Which word is missing?' },

    wrong: { beats: [
      { enter: 'front' },
      { label: ['head', 'knee'], say: 'Here are some names.' },
      { label: 'hand', tag: 'foot', say: 'Oops! Is this my foot?' },
      { fix: 'hand', tag: 'hand', say: 'No! It is my hand.' },
      { clear: true },
    ], turn: 'Your turn. Find the wrong one.' },
  };
})();

/* Chapter: the heart and blood (Year 6 to Year 8). The heart lifts out of the chest, beats, and goes back. */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};
  S.heart = {
    myheart: { beats: [
      { enter: 'front' },
      { move: 'Put your hand on your chest. Can you feel a beat?', hold: 2200 },
      { close: 'chestIn', from: 'chest', say: 'Inside my chest are my lungs and my heart.' },
      { label: 'lungs', place: 'left', say: 'These are my lungs.' },
      { label: 'heart', say: 'This is my heart, between my lungs.' },
      { label: 'ribs', say: 'My ribs keep them safe.' },
      { label: 'windpipe', place: 'left' },
      { back: 'chest' },
      { close: 'heart', from: 'chest', bare: true, say: 'My heart is a muscle.' },
      { act: 'beat', say: 'It pumps blood all the time.' },
      { act: 'beat', say: 'Even when I am asleep.' },
      { putBack: 'chest', say: 'Put my heart back in my chest.' },
    ], turn: 'Well done! Now the questions.' },

    vessels: { beats: [
      { enter: 'front' },
      { close: 'loops', from: 'chest', say: 'Blood moves round me in tubes.' },
      { say: 'They are called blood vessels.' },
      { label: 'heart', say: 'Here is my heart.' },
      { label: 'arteries', say: 'Arteries take blood away from my heart.' },
      { label: 'veins', place: 'left', say: 'Veins bring blood back to my heart.' },
      { say: 'Red and blue are only a key. Real blood is red.' },
    ], turn: 'Your turn. Arteries or veins?' },

    carries: { beats: [
      { enter: 'front' },
      { close: 'loops', from: 'chest' },
      { label: 'heart', say: 'My heart pumps the blood.' },
      { label: 'lungs', say: 'Blood picks up oxygen in my lungs.' },
      { label: 'bodyBox', tag: 'body', say: 'It carries oxygen, food and water everywhere.' },
    ], turn: 'Your turn!' },

    journey: { beats: [
      { enter: 'front' },
      { close: 'loops', from: 'chest', say: 'Let\u2019s follow my blood round.' },
      { glow: 'heart', say: 'My heart pumps it.' },
      { glow: 'arteries', say: 'Into the arteries.' },
      { glow: 'bodyBox', say: 'Out to my body.' },
      { glow: 'veins', say: 'The veins bring it back.' },
      { glow: 'heart', say: 'Back to my heart. Round and round!' },
    ], turn: 'Your turn. What comes next?' },

    pulse: { beats: [
      { enter: 'front' },
      { label: 'wrist', tag: 'pulse', say: 'Each heartbeat makes a beat in my wrist.' },
      { label: 'neck', tag: 'pulse', place: 'left', say: 'And in my neck. That beat is my pulse.' },
      { move: 'Find the pulse in your own wrist!', hold: 3000 },
      { say: 'When I run, my heart beats faster.' },
      { say: 'My muscles need more oxygen.' },
    ], turn: 'Your turn!' },

    blood: { beats: [
      { enter: 'front' },
      { close: 'blood', from: 'arm', say: 'This is a drop of my blood, very big.' },
      { label: 'redBloodCell', say: 'Red blood cells carry oxygen.' },
      { label: 'whiteBloodCell', say: 'White blood cells fight germs.' },
      { label: 'platelet', place: 'left', say: 'Platelets help a cut stop bleeding.' },
      { label: 'plasma', place: 'left', say: 'Plasma is the yellow liquid they float in.' },
    ], turn: 'Your turn!' },

    inside: { beats: [
      { enter: 'front' },
      { close: 'heart', from: 'chest', bare: true, say: 'My heart has four rooms called chambers.' },
      { label: 'rightAtrium', place: 'left', say: 'Right atrium: blood from my body comes in.' },
      { label: 'leftAtrium', say: 'Left atrium: blood from my lungs comes in.' },
      { label: 'rightVentricle', place: 'left', say: 'Right ventricle: it pumps blood to my lungs.' },
      { label: 'leftVentricle', say: 'Left ventricle: it pumps blood to my body.' },
      { say: 'My heart faces you, so its right is on your left.' },
    ], turn: 'Your turn!' },

    tubes: { beats: [
      { enter: 'front' },
      { close: 'heart', from: 'chest', bare: true, say: 'Four big tubes join my heart.' },
      { label: 'venaCava', place: 'left', say: 'The vena cava brings blood from my body.' },
      { label: 'pulmonaryArtery', place: 'left', say: 'The pulmonary artery takes it to my lungs.' },
      { label: 'pulmonaryVein', say: 'The pulmonary vein brings it back.' },
      { label: 'aorta', say: 'The aorta takes it out to my body.' },
      { label: 'valves', say: 'Valves stop blood going backwards.' },
    ], turn: 'Your turn!' },

    loops: { beats: [
      { enter: 'front' },
      { close: 'loops', from: 'chest', say: 'My blood goes round two loops.' },
      { glow: 'rightSide', say: 'My right side pumps blood to my lungs.' },
      { glow: 'lungs', say: 'It picks up oxygen there.' },
      { glow: 'leftSide', say: 'My left side pumps it round my body.' },
      { glow: 'bodyBox' },
    ], turn: 'Your turn!' },
  };

  /* ---------- Food's journey: a piece of food travels through the inside; in "order" he moves it along ---------- */
  const GUT = ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine'];
  S.food = {
    inout: { beats: [
      { enter: 'front' },
      { move: 'Rub your tummy!', hold: 1800 },
      { close: 'inside', from: 'tummy', say: 'Inside me, food goes on a journey.' },
      { label: 'mouth', say: 'Food goes in at my mouth.' },
      { journey: ['mouth', 'oesophagus', 'stomach'], says: { stomach: 'It goes down to my stomach.' } },
      { label: 'stomach', place: 'left' },
      { say: 'What I don\u2019t use leaves when I go to the toilet.' },
    ], turn: 'Your turn!' },

    journey: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Let\u2019s follow my food.' },
      { journey: GUT, says: {
        mouth: 'I chew it in my mouth.',
        oesophagus: 'It goes down my food pipe, the oesophagus.',
        stomach: 'Into my stomach.',
        smallIntestine: 'Then into my small intestine.',
        largeIntestine: 'Then into my large intestine.',
      }, out: 'The rest leaves when I go to the toilet.' },
    ], turn: 'Your turn. Where does it go?' },

    label: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Here are the parts we know.' },
      { label: ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine'], glow: false },
      { label: 'liver', place: 'left', say: 'This one is new. It is my liver.' },
      { glow: 'liver', say: 'It is big, next to my stomach.' },
    ], turn: 'Your turn. Put the names on.' },

    place: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Every part has its own place.' },
      { glow: 'stomach', say: 'My stomach is high up, under my ribs.' },
      { glow: 'liver', say: 'My liver is beside it.' },
      { glow: 'smallIntestine', say: 'My small intestine is in the middle, all folded.' },
      { glow: 'largeIntestine', say: 'My large intestine goes round it.' },
    ], turn: 'Your turn. Put them back.' },

    jobs: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Each part has a job.' },
      { journey: GUT, says: {
        mouth: 'My mouth chews the food.',
        oesophagus: 'My oesophagus squeezes it down.',
        stomach: 'My stomach churns it.',
        smallIntestine: 'My small intestine takes the goodness into my blood.',
        largeIntestine: 'My large intestine takes the water back.',
      } },
    ], turn: 'Your turn. Which part does that job?' },

    order: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Now you move my food along.' },
      { journey: GUT, tap: true, ask: 'Tap where my food goes next.', says: {
        mouth: 'It starts in my mouth.',
        oesophagus: 'Oesophagus!', stomach: 'Stomach!', smallIntestine: 'Small intestine!', largeIntestine: 'Large intestine!',
      }, out: 'And out when I go to the toilet.' },
    ], turn: 'Well done! Now put them in order.' },

    check: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Look at my labels.' },
      { label: ['mouth', 'oesophagus', 'smallIntestine'], glow: false },
      { label: 'stomach', tag: 'liver', place: 'left', say: 'Hmm. Is that right?' },
      { glow: 'stomach', say: 'No! That is my stomach.' },
      { fix: 'stomach', tag: 'stomach', say: 'Now it is right.' },
    ], turn: 'Your turn. Find the wrong one.' },

    broken: { beats: [
      { enter: 'front' },
      { aside: true, say: 'My food is made of big molecules.' },
      { prop: 'chain', at: 'card', say: 'They are like long chains.' },
      { act: 'split', say: 'Digestion breaks them into small ones.' },
      { say: 'Starch breaks into sugars, like glucose.' },
      { say: 'Proteins break into amino acids.' },
      { say: 'Fats break into fatty acids and glycerol.' },
    ], turn: 'Your turn!' },

    enzymes: { beats: [
      { enter: 'front' },
      { aside: true, say: 'Enzymes are like tiny scissors.' },
      { prop: 'chain', at: 'card' },
      { prop: 'scissors', at: 'card', dy: -150 },
      { act: 'cut', say: 'They cut big molecules into small ones.' },
      { act: 'split' },
      { say: 'Amylase cuts starch. It is in my spit.' },
      { say: 'Protease cuts proteins. Lipase cuts fats.' },
      { say: 'My stomach makes acid. My liver makes bile.' },
    ], turn: 'Your turn!' },

    blood: { beats: [
      { enter: 'front' },
      { close: 'villi', from: 'tummy', say: 'This is inside my small intestine, very close up.' },
      { label: 'villus', say: 'These tiny finger shapes are villi.' },
      { label: 'bloodVessel', place: 'left', say: 'Goodness passes through them into my blood.' },
    ], turn: 'Your turn!' },

    bacteria: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy' },
      { glow: 'largeIntestine', say: 'Helpful bacteria live in my large intestine.' },
      { say: 'They break down fibre and make some vitamins.' },
      { say: 'My large intestine takes water back.' },
    ], turn: 'Your turn!' },

    explain: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Every part is just right for its job.' },
      { glow: 'mouth', say: 'Chewing makes small pieces, so enzymes work faster.' },
      { glow: 'stomach', say: 'My stomach acid kills germs.' },
      { glow: 'smallIntestine', say: 'My small intestine is long and folded.' },
      { label: 'rectum', place: 'left', say: 'The end of the tube is my rectum.' },
      { label: 'anus', say: 'The way out is my anus.' },
    ], turn: 'Your turn!' },
  };
})();
