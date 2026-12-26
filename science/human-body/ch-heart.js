/* My Body – chapter: my heart and blood (ch-heart.js). 11 stages, Year 6 to KS3.
   Year 6 (National Curriculum, Animals including humans): "identify and name the main parts of the human
   circulatory system, and describe the functions of the heart, blood vessels and blood" and "describe the ways in
   which nutrients and water are transported within animals, including humans".
   KS3: the double loop (right side to the lungs, left side to the body), the chambers and valves, and what blood is
   made of (red and white cells, platelets, plasma).
   Body only (Kas, 21 Dec 2026): exercise appears only as what the heart does (it beats faster); nothing on keeping
   the heart healthy, which is taught elsewhere in the hub.
   Literal words: "In pictures, veins are blue so you can tell them apart. Real blood is always red." is taught,
   so the blue in the picture is never mistaken for blue blood.
   Stage ids never change (kit/curriculum.js "science/human-body/heart.html").
   Pictures: 'openChest', 'bloodFig' (the whole body), 'bloodLoop' (once round), 'loops' (the two loops, as a diagram), 'heart' (inside the
   heart), 'blood' (blood under a microscope). */
(function () {
  'use strict';

  const OC = ['openChest'];
  const BL = ['bloodLoop'];
  const LOOPS = ['loops'];
  const HV = ['heart'];
  const BV = ['blood'];
  const CHAMBERS = ['rightAtrium', 'rightVentricle', 'leftAtrium', 'leftVentricle'];
  const TUBES = ['aorta', 'venaCava', 'pulmonaryArtery', 'pulmonaryVein'];
  const HEART_ALL = CHAMBERS.concat(TUBES, ['valves']);
  const BLOOD_PARTS = ['redBloodCell', 'whiteBloodCell', 'platelet', 'plasma'];
  const ROUND = ['heart', 'arteries', 'bodyBox', 'veins', 'heart'];              // one loop (Year 6)
  const follow = (n) => ({ k: 'follow', path: ROUND, thing: 'blood', n, views: BL, ask: 'Where does my blood go next? Tap each part.', hint: 'Follow the arrows.' });
  // from my plate to my toe, in order (Year 6)
  const trip = (n, clue) => ({ k: 'order', path: ['mouth', 'stomach', 'smallIntestine', 'blood', 'muscle'], n, views: ['order' + n], pics: (window.BodyBlood || {}).PLACE, build: true, ask: 'Where does food go? Tap the first place.', askFirst: 'I chew it first.', askHint: clue });
  const TWO_LOOPS = ['rightSide', 'lungs', 'leftSide', 'bodyBox'];               // the double loop (KS3)

  const STAGES = [
    { id: 'myheart', name: 'My heart', short: 'The heart', band: 'y6', skill: 'The heart',
      line: 'My heart is in my chest, between my lungs. It is a muscle. It pumps blood all the time, even when I am asleep.',
      steps: [
        { note: 'Heart or lungs? 2 glow', mix: [{ k: 'tap', pool: ['heart', 'lungs'], n: 2, views: OC }] },
        { note: 'Put them back in my chest', mix: [{ k: 'place', pool: ['heart', 'lungs'], n: 2, views: OC }, { k: 'choose', bank: 'heartIs', n: 2 }] },
        { note: 'What it does', mix: [{ k: 'choose', bank: 'heartIs', n: 3 }, { k: 'place', pool: ['heart', 'lungs'], n: 2, views: OC }] },
      ] },
    { id: 'vessels', name: 'Tubes for my blood', short: 'Blood vessels', band: 'y6', skill: 'The circulatory system',
      line: 'Arteries carry blood away from my heart. Veins carry it back. Red and blue are only a key: real blood is always red.',
      steps: [
        { note: 'Heart, arteries, veins: 2 glow', mix: [{ k: 'tap', pool: ['arteries', 'veins', 'heart'], n: 2, views: BL }] },
        { note: 'All 3 glow', mix: [{ k: 'tap', pool: ['arteries', 'veins', 'heart'], n: 3, views: BL }, { k: 'choose', bank: 'colours', n: 2 }] },
        { note: '3 names on the picture', mix: [{ k: 'label', pool: ['heart', 'arteries', 'veins'], n: 3, views: BL }, { k: 'choose', bank: 'colours', n: 3 }] },
      ] },
    { id: 'carries', name: 'What my blood carries', short: 'Blood carries', band: 'y6', skill: 'What the heart, blood vessels and blood do',
      line: 'My blood carries oxygen, tiny bits of food and water to every part of me. Oxygen gets in at my lungs. Food and water get in at my small intestine.',
      steps: [
        { note: 'Where things get in', mix: [{ k: 'tap', goes: [
          { id: 'lungs', view: 'bloodMap', with: ['stomach'], ask: 'Where does oxygen get into my blood?', clue: 'It comes from the air I breathe.', do: 'oxIn', then: 'Oxygen gets in at my lungs.' },
          { id: 'smallIntestine', view: 'bloodMap', with: ['lungs'], ask: 'Where do tiny bits of food get in?', clue: 'It comes after my stomach.', do: 'foodIn', then: 'Food gets in at my small intestine.' }] }] },
        { note: 'Can it travel in my blood? Sort 4; what pushes it', mix: [{ k: 'sort', bank: 'travel', n: 4 }, { k: 'tap', goes: [{ id: 'heart', view: 'bloodMap', with: ['lungs', 'stomach'], ask: 'What pushes the blood round?', clue: 'It beats.', do: 'pulse', then: 'My heart pushes it.' }] }] },
        { note: 'Sort 6; my legs run', mix: [{ k: 'sort', bank: 'travel6', n: 6 }, { k: 'choose', bank: 'legsRun' }] },
      ],
      another: [{ k: 'choose', bank: 'swim' }] },
    { id: 'journey', name: 'Round and round', short: 'Round', band: 'y6', skill: 'The blood\u2019s journey', fluent: true,
      line: 'My heart pumps blood into my arteries. They take it round my body. My veins bring it back to my heart. Round and round!',
      steps: [
        { note: 'Move the blood: 2 glow', mix: [follow(2)] },
        { note: 'Move the blood on the whole picture', mix: [follow(0), { k: 'label', pool: ['heart', 'arteries', 'veins', 'bodyBox'], n: 4, views: BL }] },
      ] },
    { id: 'pulse', name: 'My pulse', short: 'Pulse', band: 'y6', skill: 'The pulse',
      line: 'My pulse is the beat of my heart. I feel it in my wrist or neck. When I run it gets faster: my muscles need more oxygen.',
      steps: [
        { note: 'Where to feel it', mix: [{ k: 'press', bank: 'feel', n: 2 }] },
        { note: 'Run and rest', mix: [{ k: 'cause', bank: 'pulse', n: 2 }, { k: 'press', bank: 'feel', n: 4 }] },
        { note: 'Why it gets faster', mix: [{ k: 'cause', bank: 'pulse', n: 3 }, { k: 'choose', bank: 'pulse', n: 3 }] },
      ] },
    { id: 'gameFill', name: 'Game: Fill the two gaps', short: 'Fill the gaps', band: 'y6', skill: 'How the parts of the body work together', noJump: true, sidetrackable: true, gateNeed: 6, after: ['breathing/airway', 'senses/eyebrain', 'muscles/move'],
      line: 'Two pieces are missing. Drag each one to its gap.',
      steps: [
        { note: '1 silly one', mix: [{ k: 'gap', bank: 'two', level: 'silly', extra: 1 }] },
        { note: '1 real one that does not fit', mix: [{ k: 'gap', bank: 'two', level: 'far', extra: 1 }] },
        { note: '2 real ones that do not fit', mix: [{ k: 'gap', bank: 'two', level: 'far', extra: 2 }] },
      ] },
    { id: 'platetotoe', name: 'From my plate to my toe', short: 'Plate to toe', band: 'y6', skill: 'How food and water travel in my body',
      line: 'I chew my food. It goes to my stomach, then my small intestine. The goodness goes into my blood. My heart pushes it to my muscles.',
      steps: [
        { note: 'What comes next?', mix: [{ k: 'tap', goes: [
          { id: 'smallIntestine', view: 'soupMap', with: ['mouth'], ask: 'The food is soup now. Where next?', clue: 'It comes after the stomach.', do: 'soupOn', then: 'Next is my small intestine.' },
          { id: 'heart', view: 'goldMap', with: ['stomach'], ask: 'The goodness is in my blood. What pushes it round?', clue: 'It beats.', do: 'beatIt', then: 'My heart pushes it round.' }] }] },
        { note: '4 in order; where water gets in', mix: [trip(4, 'I chew it first.'), { k: 'tap', goes: [{ id: 'smallIntestine', view: 'plateMap', with: ['lungs', 'mouth'], ask: 'I drink water. Where does it get into my blood?', clue: 'It goes down the same way as food.', do: 'foodIn', then: 'It gets in at my intestines.' }] }] },
        { note: '5 in order; what can\u2019t be used', mix: [trip(5, 'The muscle uses it last.'), { k: 'choose', bank: 'cantUse' }] },
      ],
      // another day: a pea goes to a finger, and a glass of water to an arm
      another: [{ k: 'tap', goes: [
        { id: 'smallIntestine', view: 'soupMap', with: ['mouth'], ask: 'I ate one pea. It is soup in my stomach. What comes next?', clue: 'It comes after the stomach.', do: 'soupOn', then: 'Next is my small intestine.' },
        { id: 'heart', view: 'goldMap', with: ['lungs'], ask: 'The pea\u2019s goodness is in my blood. What pushes it to my finger?', clue: 'It beats.', do: 'armIt', then: 'My heart pushes it to my finger.' }] },
      { k: 'tap', goes: [
        { id: 'stomach', view: 'plateMap', with: ['lungs'], ask: 'I drink a glass of water. It leaves my mouth. What comes next?', clue: 'It goes down the same way as food.', then: 'Water goes to my stomach.' },
        { id: 'smallIntestine', view: 'plateMap', with: ['lungs'], ask: 'The water leaves my stomach. What comes next?', clue: 'It comes after the stomach.', do: 'foodIn', then: 'It gets into my blood here.' },
        { id: 'heart', view: 'bloodMap', with: ['stomach'], ask: 'The water is in my blood. What pushes it to my arm?', clue: 'It beats.', do: 'armIt', then: 'My heart pushes it to my arm.' }] }] },
    // ---------- KS3 ----------
    { id: 'blood', name: 'What blood is made of', short: 'Blood', band: 'y7', skill: 'Blood cells', noJump: true, fluent: true,
      line: 'Under a microscope, blood has red blood cells, white blood cells and tiny platelets, floating in a yellow liquid called plasma. Red blood cells carry oxygen. White blood cells fight germs. Platelets help a cut to stop bleeding. Plasma carries the cells, food and water.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: BLOOD_PARTS, n: 2, views: BV }] },
        { note: '4 labels, with faint guides', mix: [{ k: 'label', pool: BLOOD_PARTS, n: 4, guide: true, views: BV }, { k: 'tap', pool: BLOOD_PARTS, n: 3, views: BV }] },
        { note: 'Their jobs', mix: [{ k: 'job', pool: BLOOD_PARTS, n: 3, views: BV }, { k: 'jobTap', pool: BLOOD_PARTS, n: 3, views: BV }, { k: 'choose', bank: 'cells', n: 2 }] },
      ] },
    { id: 'inside', name: 'Inside the heart', short: 'Inside', band: 'y8', skill: 'The heart\u2019s chambers', noJump: true,
      line: 'The heart has four chambers. The two at the top are the atria. The right atrium collects blood from the body, and the left atrium collects blood from the lungs. The two at the bottom are the ventricles. The right ventricle pumps blood to the lungs, and the left ventricle pumps it to the whole body. The heart in the picture faces you, so its right side is on your left.',
      steps: [
        { note: 'Find the chambers: 2 glow', mix: [{ k: 'tap', pool: CHAMBERS, n: 2, views: HV }] },
        { note: '4 chambers, with faint guides', mix: [{ k: 'label', pool: CHAMBERS, n: 4, guide: true, views: HV }] },
        { note: 'Their jobs', mix: [{ k: 'job', pool: CHAMBERS, n: 3, views: HV }, { k: 'tap', pool: CHAMBERS, n: 4, views: HV }] },
      ] },
    { id: 'tubes', name: 'The heart\u2019s tubes and valves', short: 'Tubes and valves', band: 'y8', skill: 'The heart\u2019s blood vessels and valves', noJump: true,
      line: 'Four big blood vessels join the heart. The vena cava brings blood from the body. The pulmonary artery takes it to the lungs. The pulmonary vein brings it back from the lungs. The aorta takes it out to the body. Valves stop the blood flowing backwards.',
      steps: [
        { note: 'The tubes, with faint guides', mix: [{ k: 'label', pool: TUBES, n: 4, guide: true, views: HV }] },
        { note: 'The tubes and the valves', mix: [{ k: 'label', pool: TUBES, n: 4, views: HV }, { k: 'tap', pool: ['valves', 'aorta', 'venaCava', 'pulmonaryArtery'], n: 3, views: HV }] },
        // (the jobs are asked of the chambers and the valves only: "pumping blood to the lungs" and "carrying blood to
        // the lungs" side by side would be two right-sounding answers)
        { note: 'Their jobs', mix: [{ k: 'job', pool: CHAMBERS.concat(['valves']), n: 3, views: HV }, { k: 'choose', bank: 'inside', n: 3 }] },
      ] },
    { id: 'loops', name: 'Two loops', short: 'Two loops', band: 'y8', skill: 'The double circulation', fluent: true,
      line: 'Blood goes round two loops. The right side of the heart pumps it to the lungs, to pick up oxygen. The left side pumps it round the body.',
      steps: [
        { note: 'The two loops, in order', mix: [{ k: 'order', path: TWO_LOOPS, n: 4, thing: 'blood', views: LOOPS }, { k: 'label', pool: ['lungs', 'heart', 'arteries', 'veins', 'bodyBox'], n: 4, views: LOOPS }] },
        { note: 'Missing or wrong label', mix: [{ k: 'missing', pool: HEART_ALL, n: 5, views: HV }, { k: 'wrong', pool: HEART_ALL, n: 5, views: HV }, { k: 'choose', bank: 'inside', n: 3 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    pumps: O('It pumps blood.'), thinks: O('It thinks.'), breathes: O('It fills with air.'),
    allTime: O('Yes. It pumps all the time.'), restsNight: O('No. It stops at night.'),
    muscle: { word: 'muscle', prop: 'muscle-strong' }, bone: { word: 'bone', prop: 'bone-adult' }, skin: { word: 'skin', prop: 'hand-young' },
    red: { word: 'red', prop: 'blood-drop' }, blue: { word: 'blue', prop: 'drop-blue' }, green: { word: 'green', prop: 'drop-green' },
    oxygenFood: { word: 'oxygen and tiny bits of food', prop: 'oxygen-food' }, chewedLumps: { word: 'chewed lumps of bread', prop: 'bread-bits' },
    inLungs: { word: 'lungs', prop: 'lungs-big' }, inStomach: { word: 'stomach', prop: 'stomach' }, theBlood: { word: 'blood', prop: 'blood-drop' }, theBones: { word: 'bones', prop: 'bones-all' },
    outToilet: { word: 'out, when I go to the toilet', prop: 'toilet' }, toToe: { word: 'to my toe', prop: 'foot-card' },
    // the places food goes, in order
    mouth: O('mouth'), stomach: O('stomach'), smallIntestine: O('small intestine'), blood: O('blood'),
    awayHeart: O('away from my heart'), toHeart: O('back to my heart'),
    beat: O('the beat of my heart'), breath: O('the air in my lungs'), rumble: O('my tummy rumbling'),
    needOxygen: O('My muscles need more oxygen.'), bonesLonger: O('My bones are getting longer.'),
    perMinute: O('beats in one minute'), stepsMinute: O('steps in one minute'),
    backwards: O('to stop the blood flowing backwards'), letAir: O('to let air into the heart'), makeRed: O('to make the blood red'),
  };
  // Tap the part, and what comes out of it is named (the same help as any other tap).
  const PRESS = {
    feel: [
      { view: 'front', a: 'wrist', from: ['wrist', 'shoulder', 'tummy', 'shin'], ask: 'Where can I feel my pulse? Tap it.', tip: 'Look where my hand joins my arm.', then: 'I can feel my pulse in my wrist.' },
      { view: 'front', a: 'neck', from: ['neck', 'shoulder', 'tummy', 'shin'], ask: 'Where can I feel my pulse, near my head? Tap it.', tip: 'Look just under my head.', then: 'I can feel my pulse in my neck.' },
    ],
  };
  const SMALL = 'Is it small enough for the tubes?';
  const SORTS = {
    travel: { ask: 'Can this travel in my blood? Drag each one.', groups: [
      { id: 'in', word: 'yes', of: ['oxygen', 'water-drop'], tip: SMALL },
      { id: 'out', word: 'no', of: ['bread-bite', 'bread-bits'], tip: SMALL },
    ] },
    travel6: { ask: 'Can this travel in my blood? Drag each one.', groups: [
      { id: 'in', word: 'yes', of: ['oxygen', 'water-drop', 'tiny-food'], tip: SMALL },
      { id: 'out', word: 'no', of: ['bread-bite', 'bread-bits', 'pea'], tip: SMALL },
    ] },
  };
  const CAUSE = {
    pulse: [
      { ask: 'What makes my heart beat faster?', now: { pic: 'resting', beat: 'slow' }, a: 'running', of: ['asleep', 'resting'], then: { pic: 'running', beat: 'fast' }, tip: 'When do my muscles work hard?', said: 'I run, and my heart beats faster.' },
      { ask: 'What makes my heart slow down again?', now: { pic: 'running', beat: 'fast' }, a: 'resting', of: ['running'], then: { pic: 'resting', beat: 'slow' }, tip: 'When can my muscles have a rest?', said: 'I rest, and my heart slows down.' },
    ],
  };
  // (every wrong piece makes a sentence that is not true; "My heart pumps blood to my\u2026" is true of every part, so only things that are not parts are offered with it)
  const GAPS = {
    two: [
      { s: ['My', 'pumps blood to my', ''], a: ['heart', 'brain'], does: 'beat', silly: ['shoe', 'teapot'], far: ['ball', 'spoon'], tip: 'One of them beats in my chest.' },
      { s: ['I see with my', 'and it tells my', ''], a: ['eye', 'brain'], silly: ['umbrella', 'sock'], far: ['foot', 'stomach', 'kneecap'], tip: 'First, the part on my face.' },
      { s: ['Air goes down my', 'to my', ''], a: ['windpipe', 'lungs'], silly: ['teapot', 'key'], far: ['stomach', 'foot', 'brain'], tip: 'First the tube, then where the air ends up.' },
      { s: ['Food goes from my', 'to my', ''], a: ['mouth', 'stomach'], silly: ['shoe', 'umbrella'], far: ['lungs', 'ear', 'brain'], tip: 'First, where I chew it.' },
      { s: ['My', 'pulls, to bend my', ''], a: ['biceps', 'arm'], silly: ['spoon', 'sock'], far: ['skull', 'stomach', 'ear'], tip: 'First, the muscle.' },
    ],
  };
  const BANKS = {
    heartIs: [
      { q: 'What does my heart do?', prop: 'heart', a: 'pumps', opts: ['pumps', 'thinks', 'breathes'], tip: 'Put your hand on your chest. Can you feel it?', after: 'My heart pumps blood.' },
      { q: 'I am asleep. Is my heart still pumping?', prop: 'asleep', a: 'allTime', opts: ['allTime', 'restsNight'], tip: 'My body needs blood all the time.', after: 'My heart pumps all the time.' },
      { q: 'What is my heart made of?', prop: 'heart', a: 'muscle', opts: ['muscle', 'bone', 'skin'], tip: 'It squeezes, like the part that bends my arm.', after: 'My heart is a muscle.' },
    ],
    colours: [
      { q: 'What colour is real blood?', view: 'bloodLoop', a: 'red', opts: ['red', 'blue', 'green'], tip: 'Red and blue are only a key in this picture. Think of a cut knee.', after: 'Real blood is always red.' },
      { q: 'Arteries carry blood\u2026', view: 'bloodLoop', glow: ['arteries'], a: 'awayHeart', opts: ['awayHeart', 'toHeart'], tip: 'Look at the arrows on the red tube.', after: 'Arteries carry blood away from my heart.' },
      { q: 'Veins carry blood\u2026', view: 'bloodLoop', glow: ['veins'], a: 'toHeart', opts: ['toHeart', 'awayHeart'], tip: 'Look at the arrows on the blue tube.', after: 'Veins carry blood back to my heart.' },
    ],
    legsRun: [{ q: 'My legs run. What do they need more of?', say: ['My legs run.', 'What do they need more of?'], prop: 'running', a: 'oxygenFood', opts: ['oxygenFood', 'chewedLumps'], tip: 'What does the blood bring them?', after: 'My legs need oxygen and tiny bits of food.' }],
    swim: [
      { q: 'The child swims. Where does the oxygen get in?', say: ['The child swims.', 'Where does the oxygen get in?'], prop: 'swimming', a: 'inLungs', opts: ['inLungs', 'inStomach'], tip: 'It comes from the air we breathe.', after: 'Oxygen gets in at the lungs.' },
      { q: 'The child swims. What brings oxygen to the arms?', say: ['The child swims.', 'What brings oxygen to the arms?'], prop: 'swimming', a: 'theBlood', opts: ['theBlood', 'theBones'], tip: 'It goes round in tubes.', after: 'Blood brings it to the arms.' },
    ],
    cantUse: [{ q: 'Some food can\u2019t be used. Where does it go?', say: ['Some food can\u2019t be used.', 'Where does it go?'], view: 'plateMap', a: 'outToilet', opts: ['outToilet', 'toToe'], tip: 'It never gets into the blood.', after: 'It goes out when I go to the toilet.' }],
    pulse: [
      { q: 'What is my pulse?', prop: 'heart', a: 'beat', opts: ['beat', 'breath', 'rumble'], tip: 'I can feel it in my wrist.', after: 'My pulse is the beat of my heart.' },
      { q: 'Why does my heart beat faster when I run?', prop: 'running', a: 'needOxygen', opts: ['needOxygen', 'bonesLonger'], tip: 'My muscles are working hard.', after: 'My muscles need more oxygen.' },
      { q: 'How do I count my pulse?', prop: 'heart', a: 'perMinute', opts: ['perMinute', 'stepsMinute'], tip: 'I feel each beat of my heart.', after: 'I count the beats in one minute.' },
    ],
    cells: [
      { q: 'Which cells carry oxygen?', view: 'blood', a: 'redBloodCell', opts: ['redBloodCell', 'whiteBloodCell', 'platelet'] },
      { q: 'Germs get into a cut. Which cells fight them?', view: 'blood', a: 'whiteBloodCell', opts: ['whiteBloodCell', 'redBloodCell', 'plasma'] },
      { q: 'You cut your finger. What helps the cut to stop bleeding?', view: 'blood', a: 'platelet', opts: ['platelet', 'redBloodCell', 'plasma'] },
    ],
    inside: [
      { q: 'Which side of the heart pumps blood to the lungs?', view: 'loops', a: 'rightSide', opts: ['rightSide', 'leftSide'] },
      { q: 'Why does the heart have valves?', view: 'heart', glow: ['valves'], a: 'backwards', opts: ['backwards', 'letAir', 'makeRed'] },
      { q: 'The blood in the left side of the heart has just come from…', view: 'loops', glow: ['leftSide'], a: 'lungs', opts: ['lungs', 'bodyBox', 'stomach'] },
      { q: 'Which blood vessel carries blood from the heart to the body?', view: 'heart', a: 'aorta', opts: ['aorta', 'venaCava', 'pulmonaryVein'] },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.heart = {
    id: 'heart', title: 'My heart and blood', short: 'Heart', emoji: '\uD83E\uDEC0', STAGES, BANKS, OPTS, PRESS, SORTS, CAUSE, GAPS,
    words: { item: 'question', items: 'questions', expert: 'Heart expert', expertLine: 'You know the heart, the blood vessels, what blood carries, and the two loops.' },
  };
})();
