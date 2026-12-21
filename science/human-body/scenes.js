/* My Body – the scenes (scenes.js). Every line the figure says is here, in one list per chapter, so one voice
   can be recorded for all of them later (Kas, 21 Dec 2026: the browser voice for now). theatre.js plays them.

   A scene is { beats: [...], keyed by stage id, and
     end:   what the figure says after his turn in the scene ("Yes! Now you find them.")
     turn:  for a scene with no turn of his own: said with the chime at the end
     first: what the first question afterwards is about: the last thing he saw (a part, or a sense) }
   Beats (one thing at a time):
     { enter: view }                      the figure arrives (front, back)
     { say }                              the figure speaks (12 words or fewer)
     { label: id | [ids], say, side, place, tag, on }   a pencil line and a paper tag to a part (side: the
                                          body's own left/right; place: put the tag left/right of the picture)
     { move: 'Wave your hands!' }         the figure asks the child to move: a moment to copy it
     { close: view, from: id, say }       a close-up lifts off the body at that part and glides across
     { back: id | true }                  the close-up goes back into the body
     { turn: view, which: 'body', say }   turn over (front to back, hand to palm)
     { prop, to: id, off: [x, y], flip, say }   a paper prop (flip: mirrored) glides to beside a part; { act: ring | bite | sniff | land | shine }
     { fix: id, tag, say }                a label's word changes
     { person: name, at: 0 to 1, say }    a person walks on to that place on the page, or moves to it
     { air: [ids], say }                  a pencil arrow for the air, through those parts
     { glow: id }, { clear: true | 'all' }, { pause: ms }, { pose: name }
   His turn (with ask: the words on the amber card; then: what the figure says after):
     { tap: id, side }, { touch: prop, act, at }, { words: [..], answer }, { tapTag: id }, { dragTag: id },
     { putBack: id, say }, { journey: [ids], tap: true }
   With watch: true and say, the pretend finger does it instead ("Watch me"): for a kind of puzzle he hasn't met.
   What a scene teaches is what the stage's questions ask, in the same order (Kas's lesson plan). */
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
      { clear: true },
      { pose: 'wave' },
      { move: 'Wave your hands!' },
      { pose: 'rest' },
      { label: 'tummy', place: 'left', say: 'This is my tummy.' },
      { label: 'leg', side: 'right', place: 'left', say: 'These are my legs.' },
      { label: 'foot', say: 'These are my feet.' },
      { move: 'Stamp your feet!' },
      { clear: true },
      { tap: 'head', watch: true, say: 'Watch me. I tap my head.' },
      { clear: true },
      { tap: 'foot', ask: 'Tap my feet.', then: 'Yes! My feet.' },
    ], end: 'Now you find more.', first: 'foot' },

    face: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'Let’s look closely at my face.' },
      { label: 'eye', say: 'These are my eyes.' },
      { move: 'Blink your eyes!' },
      { label: 'nose', place: 'left', say: 'This is my nose.' },
      { label: 'mouth', say: 'This is my mouth.' },
      { label: 'ear', say: 'These are my ears.' },
      { clear: true },
      { tap: 'ear', ask: 'Tap my ears.', then: 'Yes! My ears.' },
    ], end: 'Now you find more.', first: 'ear' },

    name: { beats: [
      { enter: 'front' },
      { say: 'When a part glows, I say its name.' },
      { glow: 'head', say: 'Head!' },
      { words: ['head', 'foot'], answer: 'head', watch: true, say: 'Watch me. I pick its name.' },
      { clear: true },
      { glow: 'leg', side: 'left', say: 'Leg!' },
      { words: ['arm', 'leg'], answer: 'leg', ask: 'What is it called?', then: 'Yes! Leg.' },
      { clear: true },
    ], end: 'Now you name more.', first: 'leg' },

    more: { beats: [
      { enter: 'front' },
      { label: 'neck', place: 'left', say: 'This is my neck.' },
      { label: 'shoulder', say: 'These are my shoulders.' },
      { label: 'chest', place: 'left', say: 'This is my chest.' },
      { label: 'elbow', say: 'These are my elbows.' },
      { move: 'Bend your elbows!' },
      { label: 'knee', say: 'These are my knees.' },
      { move: 'Bend your knees!' },
      { clear: true },
      { tap: 'knee', ask: 'Tap my knees.', then: 'Yes! My knees.' },
    ], end: 'Now you find more.', first: 'knee' },

    senses: { beats: [
      { enter: 'front' },
      { prop: 'feather', to: 'hand', off: [1, 0] },
      { act: 'land', say: 'Soft! I feel with my skin.' },
      { clear: 'all' },
      { close: 'face', from: 'head' },
      { prop: 'lamp-off', to: 'eye', off: [1, -0.6], flip: true },
      { act: 'shine' },
      { label: 'eye', place: 'left', say: 'I see with my eyes.' },
      { clear: 'all' },
      { pose: 'nose' },
      { prop: 'flower', to: 'nose', off: [1, 0.5] },
      { act: 'sniff', say: 'I smell with my nose.' },
      { label: 'nose', place: 'left' },
      { clear: 'all' },
      { pose: 'mouth' },
      { prop: 'apple', to: 'mouth', off: [1, 0.3] },
      { act: 'bite', say: 'Yum! I taste with my tongue, in my mouth.' },
      { label: 'mouth', place: 'left' },
      { clear: 'all' },
      { pose: 'ear' },
      { prop: 'bell', to: 'ear', off: [1, 0] },
      { touch: 'bell', act: 'ring', ask: 'Tap the bell.', then: 'Ding! I hear with my ears.' },
      { label: 'ear', place: 'left' },
      { clear: 'all' },
      { pose: 'rest' },
      { tap: 'ear', ask: 'Tap the part I hear with.', then: 'Yes! I hear with my ears.' },
    ], end: 'Now you find more.', first: 'hear' },

    label: { beats: [
      { enter: 'front' },
      { say: 'A science book puts names on pictures.' },
      { label: ['shoulder', 'elbow', 'hand', 'knee', 'foot'] },
      { say: 'Each name points to its part.' },
      { clear: true },
      { dragTag: 'knee', watch: true, say: 'Watch me. I drag the name to my knee.' },
      { clear: true },
      { dragTag: 'head', ask: 'Drag the name to my head.', then: 'Yes! Head.' },
      { clear: true },
    ], end: 'Now you put the names on.' },

    handsfeet: { beats: [
      { enter: 'front' },
      { close: 'hand', from: 'hand', say: 'Let’s look closely at my hand.' },
      { label: 'finger', say: 'These are my fingers.' },
      { move: 'Wiggle your fingers!' },
      { label: 'nail', place: 'left', say: 'These are my nails.' },
      { label: 'knuckle', place: 'left', say: 'These are my knuckles.' },
      { label: 'wrist', say: 'This is my wrist.' },
      { turn: 'palm', say: 'Now the other side.' },
      { label: 'palm', say: 'This is my palm.' },
      { turn: 'hand', say: 'And back again.' },
      { label: 'thumb', say: 'This is my thumb.' },
      { clear: true },
      { tap: 'thumb', ask: 'Tap my thumb.', then: 'Yes! My thumb.' },
    ], end: 'Now you find more.', first: 'thumb' },

    feet: { beats: [
      { enter: 'front' },
      { close: 'foot', from: 'foot', say: 'Let’s look closely at my foot.' },
      { label: 'toe', say: 'These are my toes.' },
      { move: 'Wiggle your toes!' },
      { label: 'toenail', say: 'These are my toenails.' },
      { label: 'ankle', say: 'This is my ankle.' },
      { label: 'sole', say: 'The sole is underneath.' },
      { label: 'heel', say: 'This is my heel, at the back.' },
      { clear: true },
      { tap: 'heel', ask: 'Tap my heel.', then: 'Yes! My heel.' },
    ], end: 'Now you find more.', first: 'heel' },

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
      { clear: true },
      { tap: 'chin', ask: 'Tap my chin.', then: 'Yes! My chin.' },
    ], end: 'Now you find more.', first: 'chin' },

    back: { beats: [
      { enter: 'front' },
      { say: 'Now I turn around.' },
      { turn: 'back', which: 'body' },
      { label: 'bottom', say: 'This is my bottom.' },
      { label: 'calf', say: 'These are my calves.' },
      { label: 'heel', place: 'left', side: 'left', say: 'These are my heels.' },
      { label: 'back', place: 'left', say: 'This is my back.' },
      { clear: true },
      { tap: 'back', ask: 'Tap my back.', then: 'Yes! My back.' },
    ], end: 'Now you find more.', first: 'back' },

    every: { beats: [
      { enter: 'front' },
      { label: 'thigh', place: 'left', say: 'These are my thighs.' },
      { label: 'shin', say: 'These are my shins.' },
      { label: 'ankle', place: 'left', say: 'These are my ankles.' },
      { label: 'wrist', say: 'These are my wrists.' },
      { label: 'hip', place: 'left', say: 'These are my hips.' },
      { move: 'Put your hands on your hips!' },
      { clear: true },
      { tap: 'hip', ask: 'Tap my hips.', then: 'Yes! My hips.' },
    ], end: 'Now you find more.', first: 'hip' },

    sides: { beats: [
      { enter: 'front' },
      { say: 'I turn around, so we face the same way.' },
      { turn: 'back', which: 'body' },
      { label: 'hand', side: 'left', tag: 'left hand', say: 'This is my left hand.' },
      { move: 'Hold up your left hand!', hold: 2200 },
      { label: 'hand', side: 'right', tag: 'right hand', say: 'This is my right hand.' },
      { move: 'Hold up your right hand!', hold: 2200 },
      { tap: 'foot', side: 'left', watch: true, say: 'Watch me. I tap my left foot.' },
      { clear: true },
      { tap: 'foot', side: 'right', ask: 'Tap my right foot.', then: 'Yes! My right foot.' },
    ], end: 'Now you find more.', first: 'foot', firstSide: 'right' },

    scenes: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'Something happens. Which part tells me?' },
      { prop: 'apple', to: 'mouth', off: [1, 0.3] },
      { act: 'bite', say: 'The apple is sweet.' },
      { glow: 'mouth', say: 'My mouth tells me. I taste it.' },
      { clear: 'all' },
      { prop: 'bell', to: 'ear', off: [1, 0] },
      { touch: 'bell', act: 'ring', ask: 'Tap the bell.', then: 'The bell rings.' },
      { tap: 'ear', ask: 'Tap the part that heard the bell.', then: 'Yes! My ears heard it.' },
      { clear: 'all' },
    ], end: 'Now you find more.', first: 'hear' },

    missing: { beats: [
      { enter: 'front' },
      { label: ['shoulder', 'elbow', 'knee'], say: 'Here are some names.' },
      { label: 'hand', tag: '?', say: 'Oh! One name is missing.' },
      { words: ['hand', 'neck'], answer: 'hand', watch: true, say: 'Watch me. Which word goes there?' },
      { fix: 'hand', tag: 'hand', say: 'Hand!' },
      { clear: true },
      { label: ['shoulder', 'hand', 'knee'], glow: false },
      { label: 'foot', tag: '?', place: 'left', say: 'One name is missing.' },
      { words: ['chest', 'foot'], answer: 'foot', ask: 'Which word is missing?' },
      { fix: 'foot', tag: 'foot', say: 'Yes! Foot.' },
      { clear: true },
    ], end: 'Now you find more.' },

    wrong: { beats: [
      { enter: 'front' },
      { label: ['shoulder', 'knee'], say: 'Here are some names.' },
      { label: 'hand', tag: 'foot', say: 'Oops! Is this my foot?' },
      { tapTag: 'hand', watch: true, say: 'Watch me. I tap the wrong one.' },
      { fix: 'hand', tag: 'hand', say: 'It is my hand.' },
      { clear: true },
      { label: ['shoulder', 'hand'], glow: false },
      { label: 'foot', place: 'left', glow: false },
      { label: 'elbow', tag: 'head', glow: false },
      { tapTag: 'elbow', ask: 'One name is wrong. Tap it.' },
      { fix: 'elbow', tag: 'elbow', say: 'Yes! It is my elbow.' },
      { clear: true },
    ], end: 'Now you find more.' },
  };

  S.teeth = {
    mouth: { beats: [
      { enter: 'front' },
      { close: 'mouth', from: 'head', say: 'Let’s look inside my mouth.' },
      { label: 'lips', say: 'These are my lips.' },
      { label: 'teeth', place: 'left', say: 'These are my teeth.' },
      { move: 'Show me your teeth!' },
      { label: 'gums', place: 'left', say: 'My teeth grow out of my gums.' },
      { label: 'tongue', say: 'This is my tongue.' },
      { move: 'Stick out your tongue!' },
      { clear: true },
      { tap: 'tongue', ask: 'Tap my tongue.', then: 'Yes! My tongue.' },
    ], end: 'Now you find more.', first: 'tongue' },
  };

  S.growing = {
    grow: { beats: [
      { person: 'baby', at: 0.2, say: 'I was a baby once.' },
      { person: 'child', at: 0.5, say: 'Then I grew into a child.' },
      { person: 'adult', at: 0.8, say: 'Now I am an adult.' },
      { say: 'Every adult was once a baby.' },
      { touch: 'baby', ask: 'Tap the baby.', then: 'Yes! The baby.' },
    ], end: 'Now you find more.', first: 'baby' },

    order: { beats: [
      { person: 'child', at: 0.2 },
      { person: 'adult', at: 0.5 },
      { person: 'baby', at: 0.8, say: 'Oh! We are all mixed up.' },
      { touch: 'baby', watch: true, at: 0.09, say: 'Watch me. I tap the youngest first.', then: 'The baby is first.' },
      { person: 'child', at: 0.3, say: 'Then the child.' },
      { person: 'adult', at: 0.6, say: 'Then the adult.' },
      { say: 'Mixed up again!' },
      { person: 'baby', at: 0.88 },
      { person: 'adult', at: 0.3 },
      { person: 'child', at: 0.62 },
      { touch: 'baby', at: 0.1, ask: 'Who comes first? Tap the youngest.', then: 'Yes! The baby is first.' },
      { person: 'child', at: 0.42, say: 'Then the child.' },
      { person: 'adult', at: 0.8, say: 'Then the adult.' },
    ], end: 'Now you put them in order.' },
  };

  S.breathing = {
    air: { beats: [
      { enter: 'front' },
      { move: 'Take a big breath in!', hold: 2600 },
      { close: 'chest', from: 'chest', say: 'I breathe in air. Where does it go?' },
      { label: 'nose', say: 'In through my nose.' },
      { label: 'mouth', place: 'left', say: 'Or in through my mouth.' },
      { clear: true },
      { air: ['nose', 'windpipe', 'lungs'], say: 'Down it goes, into my lungs.' },
      { label: 'lungs', place: 'left', say: 'These are my lungs.' },
      { back: 'chest' },
      { prop: 'asleep', at: [0.8, 0.62], say: 'Even asleep, I still breathe.' },
      { clear: 'all' },
      { close: 'chest', from: 'chest' },
      { tap: 'lungs', ask: 'Tap my lungs.', then: 'Yes! My lungs.' },
    ], end: 'Now you find more.', first: 'lungs' },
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
