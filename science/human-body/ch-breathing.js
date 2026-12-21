/* My Body – chapter: breathing (ch-breathing.js). 8 stages, Year 2 to KS3.
   Year 2 (National Curriculum, Animals including humans): "find out about and describe the basic needs of animals,
   including humans, for survival (water, food and air)". Year 6 names the lungs and windpipe with the circulation.
   KS3: "the structure and functions of the gas exchange system in humans, including adaptations to function; the
   mechanism of breathing to move air in and out of the lungs, using a pressure model to explain the movement of
   gases; the impact of exercise, asthma and smoking on the human gas exchange system".
   Body only (Kas, 21 Dec 2026): exercise and asthma are taught as what happens in the body; smoking is left to the
   hub's health pages.
   The chest picture shows the air as an arrow only when a question needs it (q.art = { air: true }).
   Stage ids never change (kit/curriculum.js "science/human-body/breathing.html").
   Pictures: 'chest' (breathing out) and 'chestIn' (breathing in), 'alveoli' (the air sacs), 'belljar' and
   'belljarIn' (the bell-jar model). */
(function () {
  'use strict';

  const CH = ['chest'];
  const BOTH = ['chest', 'chestIn'];
  const AV = ['alveoli'];
  const JAR = ['belljar'];
  const PARTS = ['windpipe', 'bronchi', 'lungs', 'diaphragm'];
  const ALL = ['windpipe', 'bronchi', 'lungs', 'diaphragm', 'ribs', 'heart'];
  const AIR = ['nose', 'windpipe', 'lungs'];
  const AIR_KS3 = ['nose', 'windpipe', 'bronchi', 'lungs', 'alveoli'];
  const CHEST_PIC = { view: 'chest', box: [150, 180, 200, 180] };
  const IN = { air: true };

  const STAGES = [
    { id: 'air', name: 'You breathe air', short: 'Air', band: 'y2', skill: 'Breathing',
      line: 'You breathe air in through your nose and your mouth. The air goes down into your lungs. Your body needs air all the time.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', pool: ['nose', 'mouth', 'lungs'], n: 2, far: true, views: CH }] },
        { note: '3 parts glow', mix: [{ k: 'tap', pool: ['nose', 'mouth', 'lungs'], n: 3, views: CH }, { k: 'choose', bank: 'air', n: 2 }] },
        { note: 'What do you need?', mix: [{ k: 'choose', bank: 'air', n: 3 }, { k: 'tap', pool: ['nose', 'mouth', 'lungs', 'heart'], n: 3, views: CH }] },
      ] },
    { id: 'airway', name: 'Where the air goes', short: 'The airway', band: 'y6', skill: 'The air\u2019s journey',
      line: 'Air goes in through your nose, down a tube in your neck called the windpipe, and into your lungs.',
      steps: [
        { note: '3 labels, with faint guides', mix: [{ k: 'label', pool: ['windpipe', 'lungs', 'heart'], n: 3, guide: true, views: CH }] },
        { note: 'The air\u2019s journey: 3 steps', mix: [{ k: 'order', path: AIR, n: 3, thing: 'air', views: CH }, { k: 'tap', pool: ['windpipe', 'lungs', 'heart', 'ribs'], n: 3, views: CH }] },
      ] },
    // ---------- KS3 ----------
    { id: 'label', name: 'The parts for breathing', short: 'Labels', band: 'y7', skill: 'The gas exchange system', noJump: true, fluent: true,
      line: 'The windpipe splits into two tubes called bronchi, one for each lung. Under the lungs is a curved sheet of muscle called the diaphragm.',
      steps: [
        { note: 'Bronchi and diaphragm: 2 glow', mix: [{ k: 'tap', pool: ['bronchi', 'diaphragm', 'windpipe'], n: 2, views: CH }] },
        { note: '4 labels, with faint guides', mix: [{ k: 'label', pool: PARTS, n: 4, guide: true, views: CH }] },
        { note: '5 labels; their jobs', mix: [{ k: 'label', pool: ALL, n: 5, views: CH }, { k: 'job', pool: PARTS, n: 3, views: CH }] },
        { note: 'The air\u2019s journey: 4 steps', mix: [{ k: 'order', path: ['nose', 'windpipe', 'bronchi', 'lungs'], n: 4, thing: 'air', views: CH }, { k: 'jobTap', pool: PARTS, n: 3, views: CH }] },
      ] },
    { id: 'how', name: 'Breathing in and out', short: 'In and out', band: 'y7', skill: 'How breathing works',
      line: 'To breathe in, the diaphragm pulls down and the ribs move up and out. The chest gets bigger, and air comes in. To breathe out, they go back. The chest gets smaller, and air is pushed out.',
      steps: [
        { note: 'In or out?', mix: [{ k: 'choose', bank: 'inOut', n: 2 }] },
        { note: 'The diaphragm and the ribs', mix: [{ k: 'choose', bank: 'inOut', n: 2 }, { k: 'choose', bank: 'how', n: 3 }, { k: 'tap', pool: ['diaphragm', 'ribs', 'lungs'], n: 3, views: BOTH }] },
      ] },
    { id: 'gas', name: 'Swapping gases', short: 'Gases', band: 'y7', skill: 'Gas exchange', noJump: true,
      line: 'At the end of the smallest air tubes are tiny air sacs called alveoli. Oxygen goes from the air into the blood. Carbon dioxide goes from the blood into the air, and you breathe it out. The walls of the air sacs are very thin, only one cell thick, so the gases pass through easily.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: ['bronchiole', 'alveoli', 'capillaries'], n: 2, views: AV }] },
        { note: '3 labels, with faint guides', mix: [{ k: 'label', pool: ['bronchiole', 'alveoli', 'capillaries'], n: 3, guide: true, views: AV }, { k: 'choose', bank: 'gas', n: 2 }] },
        { note: 'Oxygen in, carbon dioxide out', mix: [{ k: 'choose', bank: 'gas', n: 3 }, { k: 'job', pool: ['bronchiole', 'alveoli', 'capillaries'], n: 3, views: AV }] },
      ] },
    { id: 'exercise', name: 'Exercise and asthma', short: 'Exercise', band: 'y8', skill: 'Exercise and asthma', same: true,
      line: 'When you exercise, you breathe faster and deeper, because your muscles need more oxygen. In asthma, the small air tubes get narrow, so it is harder to breathe. An inhaler helps to open them.',
      steps: [
        { note: 'Exercise', mix: [{ k: 'choose', bank: 'exercise', n: 3 }] },
        { note: 'Exercise and asthma', mix: [{ k: 'choose', bank: 'exercise', n: 2 }, { k: 'choose', bank: 'asthma', n: 2 }] },
      ] },
    { id: 'model', name: 'The bell-jar model', short: 'Model', band: 'y8', skill: 'A model of breathing', fluent: true,
      line: 'Scientists use a model to show how breathing works. The jar is like the chest. The balloons are like the lungs. The glass tube is like the windpipe. The rubber sheet is like the diaphragm. Pull the sheet down: the space inside gets bigger and the pressure drops. Air always moves from high pressure to low pressure, so air rushes into the balloons.',
      steps: [
        { note: 'The parts of the model', mix: [{ k: 'label', pool: ['jar', 'tube', 'balloons', 'sheet'], n: 4, guide: true, views: JAR }, { k: 'choose', bank: 'model', n: 3 }] },
        { note: 'What is it like? Pressure', mix: [{ k: 'choose', bank: 'model', n: 3 }, { k: 'choose', bank: 'pressure', n: 2 }] },
      ] },
    { id: 'check', name: 'Breathing: check', short: 'Check', band: 'y8', skill: 'Breathing: everything', fluent: true,
      line: 'Use everything you know about breathing: the parts, the air\u2019s journey, and how the chest moves.',
      steps: [
        { note: 'Missing or wrong label', mix: [{ k: 'missing', pool: ALL, n: 5, views: CH }, { k: 'wrong', pool: ALL, n: 5, views: CH }, { k: 'choose', bank: 'how', n: 2 }] },
        { note: 'Everything', mix: [{ k: 'order', path: AIR_KS3, n: 5, thing: 'air', views: CH }, { k: 'choose', bank: 'gas', n: 2 }, { k: 'choose', bank: 'model', n: 2 }, { k: 'choose', bank: 'how', n: 2 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    air: O('air', '\uD83C\uDF2C\uFE0F'), water: O('water', '\uD83D\uDCA7'), food: O('food', '\uD83C\uDF4E'),
    noseMouth: O('the nose and the mouth'), earsEyes: O('the ears and the eyes'), handsFeet: O('the hands and the feet'),
    allDay: O('Yes. You breathe all day and all night.'), onlyAwake: O('No. You only breathe when you run.'),
    breathIn: O('breathing in'), breathOut: O('breathing out'),
    pullsDown: O('It pulls down and gets flatter.'), domesUp: O('It goes up into a dome.'), staysStill: O('It stays still.'),
    bigger: O('It gets bigger.'), smaller: O('It gets smaller.'), sameSize: O('It stays the same size.'),
    downIn: O('They move down and in.'), upOut: O('They move up and out.'),
    chestBigger: O('the chest gets bigger'), heartPulls: O('the heart pulls it in'), stomachPushes: O('the stomach pushes it in'),
    oxygen: O('oxygen'), carbonDioxide: O('carbon dioxide'), nitrogen: O('nitrogen'),
    bigSurface: O('to make a big surface for gases to pass through'), keepWarm: O('to keep the air inside them warm and wet'), storeFood: O('to store spare food until it is needed'),
    thinWall: O('very thin: one cell thick'), thickWall: O('thick and hard, like bone'), hairWall: O('covered in long hairs'),
    fasterDeeper: O('You breathe faster and deeper.'), slower: O('You breathe more slowly.'), sameBreath: O('It stays the same.'),
    needOxygen: O('Your muscles need more oxygen.'), lungsCold: O('Your lungs are getting cold.'), bonesAir: O('Your bones need air.'),
    narrow: O('They get narrow, so less air gets through.'), wider: O('They get wider, so more air gets through.'), fillFood: O('They fill up with food.'),
    opensTubes: O('It helps to open the air tubes.'), cleansTeeth: O('It cleans the teeth.'), slowsHeart: O('It makes the heart beat slower.'),
    fillUp: O('They fill with air and get bigger.'), getSmaller: O('They let the air out and get smaller.'), staySame: O('They stay the same size as before.'),
    pressureDown: O('It goes down, so air comes in.'), pressureUp: O('It goes up, so air goes out.'),
    chestW: O('chest'),
    highToLow: O('from high pressure to low pressure'), lowToHigh: O('from low pressure to high pressure'),
  };
  const BANKS = {
    air: [
      { q: 'What do you breathe in?', view: 'chestIn', art: IN, a: 'air', opts: ['air', 'water', 'food'] },
      { q: 'Where does the air go when you breathe in?', crop: CHEST_PIC, a: 'lungs', opts: ['lungs', 'stomach', 'heart'] },
      { q: 'Which parts can the air come in through?', view: 'chestIn', art: IN, a: 'noseMouth', opts: ['noseMouth', 'earsEyes', 'handsFeet'] },
      { q: 'Does your body need air all the time?', pic: '\uD83C\uDF2C\uFE0F', a: 'allDay', opts: ['allDay', 'onlyAwake'] },
    ],
    // the picture shows the arrow, and the child looks at what the diaphragm and lungs do
    inOut: [
      { q: 'Look at the arrow by the nose. Is this body breathing in or breathing out?', view: 'chestIn', art: IN, a: 'breathIn', opts: ['breathIn', 'breathOut'] },
      { q: 'Look at the arrow by the nose. Is this body breathing in or breathing out?', view: 'chest', art: IN, a: 'breathOut', opts: ['breathOut', 'breathIn'] },
      { q: 'This body is breathing in. What does the diaphragm do?', view: 'chestIn', art: IN, glow: ['diaphragm'], a: 'pullsDown', opts: ['pullsDown', 'domesUp', 'staysStill'] },
    ],
    how: [
      { q: 'When you breathe in, what happens to the chest?', view: 'chestIn', art: IN, a: 'bigger', opts: ['bigger', 'smaller', 'sameSize'] },
      { q: 'When you breathe out, what do the ribs do?', view: 'chest', art: IN, glow: ['ribs'], a: 'downIn', opts: ['downIn', 'upOut'] },
      { q: 'When you breathe in, what do the ribs do?', view: 'chestIn', art: IN, glow: ['ribs'], a: 'upOut', opts: ['upOut', 'downIn'] },
      { q: 'Air comes into the lungs because…', view: 'chestIn', art: IN, a: 'chestBigger', opts: ['chestBigger', 'heartPulls', 'stomachPushes'] },
    ],
    gas: [
      { q: 'Which gas goes from the air into the blood?', view: 'alveoli', a: 'oxygen', opts: ['oxygen', 'carbonDioxide', 'nitrogen'] },
      { q: 'Which gas goes from the blood into the air, to be breathed out?', view: 'alveoli', a: 'carbonDioxide', opts: ['carbonDioxide', 'oxygen', 'nitrogen'] },
      { q: 'Why do the lungs have so many tiny air sacs?', view: 'alveoli', glow: ['alveoli'], a: 'bigSurface', opts: ['bigSurface', 'keepWarm', 'storeFood'] },
      { q: 'The walls of the air sacs are…', view: 'alveoli', glow: ['alveoli'], a: 'thinWall', opts: ['thinWall', 'thickWall', 'hairWall'] },
    ],
    exercise: [
      { q: 'You run for a long time. What happens to your breathing?', pic: '\uD83C\uDFC3', a: 'fasterDeeper', opts: ['fasterDeeper', 'slower', 'sameBreath'] },
      { q: 'Why do you breathe faster when you exercise?', pic: '\uD83C\uDFC3', a: 'needOxygen', opts: ['needOxygen', 'lungsCold', 'bonesAir'] },
      { q: 'Your muscles use oxygen. Which gas do they make, that you breathe out?', pic: '\uD83C\uDFC3', a: 'carbonDioxide', opts: ['carbonDioxide', 'oxygen', 'nitrogen'] },
    ],
    asthma: [
      { q: 'In asthma, what happens to the small air tubes?', view: 'alveoli', glow: ['bronchiole'], a: 'narrow', opts: ['narrow', 'wider', 'fillFood'] },
      { q: 'What does an asthma inhaler do?', view: 'alveoli', glow: ['bronchiole'], a: 'opensTubes', opts: ['opensTubes', 'cleansTeeth', 'slowsHeart'] },
    ],
    model: [
      { q: 'In the model, what are the balloons like?', view: 'belljar', glow: ['balloons'], a: 'lungs', opts: ['lungs', 'heart', 'stomach'] },
      { q: 'In the model, what is the rubber sheet like?', view: 'belljar', glow: ['sheet'], a: 'diaphragm', opts: ['diaphragm', 'lungs', 'heart'] },
      { q: 'In the model, what is the glass tube like?', view: 'belljar', glow: ['tube'], a: 'windpipe', opts: ['windpipe', 'oesophagus', 'diaphragm'] },
      { q: 'In the model, what is the jar like?', view: 'belljar', glow: ['jar'], a: 'chestW', opts: ['chestW', 'stomach', 'heart'] },
      { q: 'The sheet is pulled down. What happens to the balloons?', view: 'belljarIn', glow: ['sheet'], a: 'fillUp', opts: ['fillUp', 'getSmaller', 'staySame'] },
    ],
    pressure: [
      { q: 'Pulling the sheet down makes the space inside the jar bigger. What happens to the pressure inside?', view: 'belljarIn', a: 'pressureDown', opts: ['pressureDown', 'pressureUp'] },
      { q: 'Air always moves…', view: 'belljarIn', a: 'highToLow', opts: ['highToLow', 'lowToHigh'] },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.breathing = {
    // The KS3 stages build on the blood carrying oxygen and food (the heart chapter, up to stage 3).
    ks3Needs: { heart: 4 },
    id: 'breathing', title: 'Breathing', short: 'Breathing', emoji: '\uD83C\uDF2C\uFE0F', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Breathing expert', expertLine: 'You know the parts for breathing, how the chest moves, and how the gases swap in the lungs.' },
  };
})();
