/* My Body – chapter: cells (ch-cells.js). 8 stages: Year 7 (cells, diffusion, special cells, a game) and Year 9 (respiration).
   KS3 (Structure and function of living organisms: cells and organisation): "cells as the fundamental unit of
   living organisms, including how to observe, interpret and record cell structure using a light microscope";
   "the functions of the cell wall, cell membrane, cytoplasm, nucleus, vacuole, mitochondria and chloroplasts";
   "the hierarchical organisation of multicellular organisms: from cells to tissues to organs to systems to
   organisms". Cellular respiration: "aerobic and anaerobic respiration in living organisms".
   Body only (Kas, 21 Dec 2026): human cells only, so the plant parts (cell wall, vacuole, chloroplasts) are left out.
   Respiration is here, as what the cells do, not as a lesson on food or diet.
   Stage ids never change (kit/curriculum.js "science/human-body/cells.html").
   Pictures (y7-art.js, cells-art.js): 'cell', 'cellBlur' and 'cellSharp' (the microscope), 'cellGas' (oxygen spreading in),
   'waterNear' (colour spreading), 'special' (four special cells), 'levels' (cell to organism). */
(function () {
  'use strict';

  const CV = ['cell'];
  const SP = ['special'];
  const PARTS = ['cellMembrane', 'cytoplasm', 'nucleus', 'mitochondria'];
  const SPECIAL = ['redBloodCell', 'nerveCell', 'muscleCell', 'ciliatedCell'];
  const LEVELS = ['cellL', 'tissue', 'organL', 'system', 'organism'];
  const SCOPE = ['microscope', 'cells', 'wheel'];
  const ORDER = { k: 'order', path: LEVELS, n: 5, ask: 'Put them in order, from the smallest to the biggest.', askFirst: 'Start with the smallest.', askHint: 'It is a little bigger.', views: ['levels'] };

  const STAGES = [
    { id: 'tiny', name: 'Made of cells', short: 'Cells', band: 'y7', skill: 'Cells',
      line: 'My whole body is made of cells. They are too small to see. A microscope makes them look big.',
      steps: [
        { note: 'Turn the wheel, and see the cells', mix: [{ k: 'press', bank: 'focus' }, { k: 'tap', pool: SCOPE, n: 2, views: ['cellSharp'] }] },
        { note: 'Can I see it, or do I need a microscope?', mix: [{ k: 'sort', bank: 'see', n: 3 }, { k: 'press', bank: 'focus' }] },
        { note: '5 to sort', mix: [{ k: 'sort', bank: 'see', n: 5 }, { k: 'tap', pool: SCOPE, n: 0, views: ['cellSharp'] }] },
      ] },
    { id: 'parts', name: 'The parts of a cell', short: 'Parts', band: 'y7', skill: 'The parts of a cell',
      line: 'The cell membrane goes all round the cell. The cytoplasm fills it. The mitochondria are the small shapes. The nucleus is the big round part.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: PARTS, n: 2, views: CV }] },
        { note: '4 glow; put the parts back', mix: [{ k: 'tap', pool: PARTS, n: 4, views: CV }, { k: 'place', pool: ['nucleus', 'mitochondria'], n: 2, views: CV }] },
        { note: '4 labels', mix: [{ k: 'label', pool: PARTS, n: 4, guide: true, views: CV }, { k: 'label', pool: PARTS, n: 4, views: CV }] },
      ] },
    { id: 'jobs', name: 'What the parts do', short: 'Jobs', band: 'y7', skill: 'What the parts of a cell do',
      line: 'The nucleus controls the cell. The cell membrane lets things in and out. Chemical reactions happen in the cytoplasm. The mitochondria release energy.',
      steps: [
        { note: 'Which part does this job? 2 glow', mix: [{ k: 'jobTap', pool: PARTS, n: 2, views: CV }] },
        { note: '4 glow; fill the gap', mix: [{ k: 'jobTap', pool: PARTS, n: 4, views: CV }, { k: 'gap', bank: 'cell', level: 'far', extra: 1 }] },
        { note: 'No glows; fill the gap from 3', mix: [{ k: 'jobTap', pool: PARTS, n: 0, views: CV }, { k: 'gap', bank: 'cell', level: 'far', extra: 2 }] },
      ] },
    { id: 'spread', name: 'How oxygen gets into cells', short: 'Diffusion', band: 'y7', skill: 'Diffusion',
      line: 'Tiny bits called particles move about and spread out. They spread from where there are lots to where there are few. This is called diffusion. It is how oxygen gets into my cells.',
      steps: [
        { note: 'Tap where most of it will spread, and watch', mix: [{ k: 'press', bank: 'spreadWater' }, { k: 'press', bank: 'spreadCell' }] },
        { note: 'What makes the water change?', mix: [{ k: 'press', bank: 'spreadCell' }, { k: 'cause', bank: 'colour', n: 3 }] },
        { note: 'Where are there lots? Where does it spread to?', mix: [{ k: 'press', bank: 'lots' }, { k: 'press', bank: 'spreadCell' }] },
      ] },
    { id: 'special', name: 'Special cells', short: 'Special cells', band: 'y7', skill: 'Specialised cells',
      line: 'Cells have different shapes, for different jobs. A red blood cell carries oxygen. A muscle cell gets shorter. A ciliated cell has tiny hairs that sweep out dirt. A nerve cell is long, to carry messages.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: SPECIAL, n: 2, views: SP }] },
        { note: 'Which cell does this job?', mix: [{ k: 'jobTap', pool: SPECIAL, n: 3, views: SP }, { k: 'sort', bank: 'works', zones: ['nerves', 'windpipe', 'blood'], n: 3 }] },
        { note: 'Put them where they work; why that shape?', mix: [{ k: 'sort', bank: 'works', n: 4 }, { k: 'choose', bank: 'special', n: 3 }] },
      ] },
    { id: 'levels', name: 'From cells to a person', short: 'Cells to a person', band: 'y7', skill: 'Cells, tissues, organs and systems',
      line: 'Cells of the same kind make a tissue. Tissues make an organ, like my heart. Organs work together in an organ system. All my systems make one organism: me.',
      steps: [
        { note: 'Which is which? 2 glow', mix: [{ k: 'tap', pool: LEVELS, n: 2, views: ['levels'] }] },
        { note: '5 glow; put them in order', mix: [{ k: 'tap', pool: LEVELS, n: 5, views: ['levels'] }, ORDER] },
        { note: 'In order; no glows', mix: [ORDER, { k: 'tap', pool: LEVELS, n: 0, views: ['levels'] }] },
      ] },
    { id: 'check', name: 'Game: Who am I? (cells)', short: 'Who am I?', band: 'y7', skill: 'Cells and their parts', noJump: true, sidetrackable: true, gateNeed: 6,
      line: 'I am hiding! Listen to my clues, then pick who I am.',
      steps: [
        { note: '3 to choose from', mix: [{ k: 'who', bank: 'cells', n: 3 }] },
        { note: '4 to choose from', mix: [{ k: 'who', bank: 'cells', n: 4 }] },
      ] },
    { id: 'respire', name: 'Respiration', short: 'Respiration', band: 'y9', skill: 'Respiration', noJump: true,
      line: 'Every cell needs energy. In the mitochondria, glucose (sugar from food) and oxygen react. This releases energy, and makes carbon dioxide and water. It is called aerobic respiration. When muscles work very hard and run short of oxygen, they use anaerobic respiration. It releases less energy and makes lactic acid. Breathing is not the same thing as respiration.',
      steps: [
        { note: 'Where and what', mix: [{ k: 'jobTap', pool: ['mitochondria'], n: 0, views: CV }, { k: 'choose', bank: 'respire', n: 3 }] },
        { note: 'With and without oxygen', mix: [{ k: 'choose', bank: 'respire', n: 2 }, { k: 'choose', bank: 'anaerobic', n: 2 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    longCarry: O('to reach far and carry messages'), longFloat: O('to float in the blood'), longGrow: O('to grow into a new bone'),
    noNucleus: O('to make more room for oxygen'), noNucleusHeavy: O('to make the cell heavier'), noNucleusHard: O('to make the cell hard'),
    sweep: O('They sweep dirt and germs out of the windpipe.'), warm: O('They keep the windpipe warm, like a coat.'), taste: O('They taste the air.'),
    mitoWhere: O('in the mitochondria'), nucleusWhere: O('in the nucleus'), membraneWhere: O('in the cell membrane'),
    glucoseOxygen: O('glucose and oxygen'), waterSalt: O('water and salt'), co2Water: O('carbon dioxide and water'),
    energy: O('to release energy'), toCool: O('to keep the cell cool'), toSee: O('to make the cell easier to see'),
    lactic: O('lactic acid'), oxygenMade: O('more oxygen'), glucoseMade: O('more glucose'),
    noOxygen: O('when there is not enough oxygen, in a sprint'), sleeping: O('only when you are fast asleep in bed at night'), eating: O('only while you are eating your dinner'),
    lessEnergy: O('less energy'), moreEnergy: O('more energy'),
  };
  const BANKS = {
    special: [
      { q: 'Why is a nerve cell so long?', view: 'special', glow: ['nerveCell'], a: 'longCarry', opts: ['longCarry', 'longFloat', 'longGrow'] },
      { q: 'Why does a red blood cell have no nucleus?', view: 'special', glow: ['redBloodCell'], a: 'noNucleus', opts: ['noNucleus', 'noNucleusHeavy', 'noNucleusHard'] },
      { q: 'What do the tiny hairs (cilia) on a ciliated cell do?', view: 'special', glow: ['ciliatedCell'], a: 'sweep', opts: ['sweep', 'warm', 'taste'] },
    ],
    respire: [
      { q: 'Where in the cell does respiration happen?', view: 'cell', a: 'mitoWhere', opts: ['mitoWhere', 'nucleusWhere', 'membraneWhere'] },
      { q: 'What does aerobic respiration use?', view: 'cell', a: 'glucoseOxygen', opts: ['glucoseOxygen', 'waterSalt', 'co2Water'] },
      { q: 'What does aerobic respiration make, as well as energy?', view: 'cell', a: 'co2Water', opts: ['co2Water', 'glucoseOxygen', 'waterSalt'] },
      { q: 'Why do cells respire?', view: 'cell', a: 'energy', opts: ['energy', 'toCool', 'toSee'] },
    ],
    anaerobic: [
      { q: 'When do muscle cells respire without oxygen (anaerobic respiration)?', pic: '\uD83C\uDFC3', a: 'noOxygen', opts: ['noOxygen', 'sleeping', 'eating'] },
      { q: 'Anaerobic respiration in muscles makes…', pic: '\uD83C\uDFC3', a: 'lactic', opts: ['lactic', 'oxygenMade', 'glucoseMade'] },
      { q: 'Compared with aerobic respiration, anaerobic respiration releases…', pic: '\uD83C\uDFC3', a: 'lessEnergy', opts: ['lessEnergy', 'moreEnergy'] },
    ],
  };

  // Sort it, fill the gap, press and watch, what makes it happen, who am I (games.js).
  const SORTS = {
    see: { ask: 'Can I see it with just my eyes?', groups: [
      { id: 'eyes', word: 'I can see it', of: ['bone-adult', 'teeth-adult', 'hand-young'], tip: 'This is big enough to see.' },
      { id: 'scope', word: 'I need a microscope', of: ['skin-cells', 'cell-red', 'cell-muscle'], tip: 'Cells are too small to see with just my eyes.' },
    ] },
    works: { ask: 'Drag each cell to where it works.', groups: [
      { id: 'blood', word: 'in my blood', of: ['redBloodCell'], tip: 'It is small, round and red.' },
      { id: 'nerves', word: 'in my nerves', of: ['nerveCell'], tip: 'It is long, to carry messages.' },
      { id: 'muscles', word: 'in my muscles', of: ['muscleCell'], tip: 'It can get shorter, and pull.' },
      { id: 'windpipe', word: 'in my windpipe', of: ['ciliatedCell'], tip: 'Its tiny hairs sweep out dirt.' },
    ] },
  };
  const gap = (s, a, tip) => ({ s, a, far: PARTS.filter((x) => x !== a), tip });
  const GAPS = {
    cell: [
      gap(['The', 'controls the cell.'], 'nucleus', 'It is the big round part.'),
      gap(['The', 'release energy.'], 'mitochondria', 'There are lots of them, and they are small.'),
      gap(['The', 'lets things in and out.'], 'cellMembrane', 'It is at the edge of the cell.'),
      gap(['Chemical reactions happen in the', ''], 'cytoplasm', 'It is the jelly that fills the cell.'),
    ],
  };
  const GLASS = ['dropSpot', 'restWater'], CELL = ['outsideCell', 'insideCell'];
  const PRESS = {
    focus: [
      { view: 'cellBlur', ask: 'Make the cells sharp. What do I turn?', a: 'wheel', from: SCOPE, to: 'cellSharp', tip: 'It is on the side of the microscope.', then: 'Now I can see the cells.' },
      { view: 'cellBlur', ask: 'It is all blurry! Tap the part that makes it sharp.', a: 'wheel', from: SCOPE, to: 'cellSharp', tip: 'Look for something round that turns.', then: 'The wheel makes it sharp.' },
    ],
    spreadWater: [
      { view: 'waterNear', ask: 'Where will the colour spread to? Tap it.', a: 'restWater', from: GLASS, to: 'waterFar', tip: 'It spreads to where there is only a little.', then: 'It spreads all through the water. This is diffusion.' },
    ],
    spreadCell: [
      { view: 'cellGas', ask: 'Where will most of the oxygen spread to?', a: 'insideCell', from: CELL, to: 'cellGasIn', tip: 'It spreads to where there is only a little.', then: 'Oxygen spreads into the cell. This is diffusion.' },
      { view: 'cellGasR', ask: 'Oxygen is about to spread. Tap where it goes.', a: 'insideCell', from: CELL, to: 'cellGasRIn', tip: 'It spreads to where there is only a little.', then: 'It goes from lots to few, into the cell.' },
    ],
    lots: [
      { view: 'cellGas', ask: 'Tap where there is lots of oxygen.', a: 'outsideCell', from: CELL, to: 'cellGasIn', tip: 'Look for lots of blue shapes, close together.', then: 'Lots outside, so it spreads in.' },
      { view: 'cellGasR', ask: 'Tap where there is only a little oxygen.', a: 'insideCell', from: CELL, to: 'cellGasRIn', tip: 'Look for the place with no blue shapes.', then: 'Only a little inside, so oxygen spreads in.' },
      { view: 'waterNear', ask: 'Tap where there is lots of colour.', a: 'dropSpot', from: GLASS, to: 'waterFar', tip: 'Look where the dots are close together.', then: 'From there it spreads out.' },
    ],
  };
  const CAUSE = {
    colour: [
      { ask: 'What makes the water change colour?', now: { pic: 'water-clear' }, then: { pic: 'water-far' }, a: 'dropper', of: ['mug', 'ball-red'], said: 'A drop of colour spreads through the water.', tip: 'It holds drops of colour.' },
    ],
  };
  const CLUES = {
    cells: [
      { a: 'nucleus', clues: ['I am inside the cell.', 'I am big and round.', 'I control the cell.'] },
      { a: 'mitochondria', clues: ['We are inside the cell.', 'We are small, and there are lots of us.', 'We release energy.'] },
      { a: 'cellMembrane', clues: ['I am part of a cell.', 'I am at the edge.', 'I let things in and out.'] },
      { a: 'redBloodCell', clues: ['I am a special cell.', 'I am round.', 'I carry oxygen in the blood.'] },
      { a: 'nerveCell', clues: ['I am a special cell.', 'I am long, with branches.', 'I carry messages.'] },
      { a: 'muscleCell', clues: ['I am a special cell.', 'I have stripes.', 'I get shorter, and pull.'] },
      { a: 'ciliatedCell', clues: ['I am a special cell.', 'I have tiny hairs.', 'I sweep dirt out of the windpipe.'] },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.cells = {
    id: 'cells', title: 'Cells', short: 'Cells', emoji: '\uD83D\uDD2C', STAGES, BANKS, OPTS, SORTS, GAPS, PRESS, CAUSE, CLUES,
    words: { item: 'question', items: 'questions', expert: 'Cell expert', expertLine: 'You know the parts of a cell, special cells, how cells make a person, and respiration.' },
  };
})();
