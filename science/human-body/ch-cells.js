/* My Body – chapter: cells (ch-cells.js). 7 stages, KS3.
   KS3 (Structure and function of living organisms: cells and organisation): "cells as the fundamental unit of
   living organisms, including how to observe, interpret and record cell structure using a light microscope";
   "the functions of the cell wall, cell membrane, cytoplasm, nucleus, vacuole, mitochondria and chloroplasts";
   "the hierarchical organisation of multicellular organisms: from cells to tissues to organs to systems to
   organisms". Cellular respiration: "aerobic and anaerobic respiration in living organisms".
   Body only (Kas, 21 Dec 2026): human cells only, so the plant parts (cell wall, vacuole, chloroplasts) are left out.
   Respiration is here, as what the cells do, not as a lesson on food or diet.
   Stage ids never change (kit/curriculum.js "science/human-body/cells.html").
   Pictures: 'cell', 'special' (four special cells), 'levels' (cell to organism), 'blood'. */
(function () {
  'use strict';

  const CV = ['cell'];
  const SP = ['special'];
  const PARTS = ['cellMembrane', 'cytoplasm', 'nucleus', 'mitochondria'];
  const SPECIAL = ['redBloodCell', 'nerveCell', 'muscleCell', 'ciliatedCell'];
  const LEVELS = ['cellL', 'tissue', 'organL', 'system', 'organism'];
  const ASK = 'Put them in order, from the smallest to the biggest. Tap the words.';

  const STAGES = [
    { id: 'tiny', name: 'Made of cells', short: 'Cells', band: 'y7', skill: 'Cells',
      line: 'Your whole body is made of cells. Cells are very tiny: too small to see with your eyes alone. You need a microscope to see them.',
      steps: [
        { note: 'What is a cell?', mix: [{ k: 'choose', bank: 'tiny', n: 2 }] },
        { note: 'A cell up close', mix: [{ k: 'choose', bank: 'tiny', n: 3 }, { k: 'tap', pool: ['nucleus', 'cellMembrane'], n: 2, views: CV }] },
      ] },
    { id: 'parts', name: 'The parts of a cell', short: 'Parts', band: 'y7', skill: 'The parts of a cell',
      line: 'A human cell has a thin edge called the cell membrane. Inside is a jelly called the cytoplasm. The nucleus controls the cell. The mitochondria release energy.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: ['nucleus', 'mitochondria', 'cellMembrane'], n: 2, views: CV }] },
        { note: '4 labels, with faint guides', mix: [{ k: 'label', pool: PARTS, n: 4, guide: true, views: CV }, { k: 'tap', pool: PARTS, n: 3, views: CV }] },
        { note: '4 labels; name it', mix: [{ k: 'label', pool: PARTS, n: 4, views: CV }, { k: 'name', pool: PARTS, n: 3, views: CV }] },
      ] },
    { id: 'jobs', name: 'What the parts do', short: 'Jobs', band: 'y7', skill: 'What the parts of a cell do',
      line: 'Each part of a cell has a job. The nucleus controls the cell. The cell membrane controls what goes in and out.',
      steps: [
        { note: 'Pick its job from 2', mix: [{ k: 'job', pool: PARTS, n: 2, views: CV }] },
        { note: 'Pick its job from 3; the other way round', mix: [{ k: 'job', pool: PARTS, n: 3, views: CV }, { k: 'jobTap', pool: PARTS, n: 3, views: CV }] },
      ] },
    { id: 'special', name: 'Special cells', short: 'Special cells', band: 'y7', skill: 'Specialised cells',
      line: 'Different cells have different shapes, for different jobs. A nerve cell is long, to carry messages. A red blood cell has no nucleus, to make room for oxygen. A muscle cell can get shorter, to move the body. A ciliated cell has tiny hairs (cilia) that sweep dirt and germs up out of the windpipe.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: SPECIAL, n: 2, views: SP }] },
        { note: 'Name it; its job', mix: [{ k: 'name', pool: SPECIAL, n: 3, views: SP }, { k: 'job', pool: SPECIAL, n: 3, views: SP }] },
        { note: 'Why that shape?', mix: [{ k: 'choose', bank: 'special', n: 3 }, { k: 'jobTap', pool: SPECIAL, n: 3, views: SP }] },
      ] },
    { id: 'levels', name: 'From cells to a person', short: 'Cells to a person', band: 'y7', skill: 'Cells, tissues, organs and systems',
      line: 'Cells of the same kind work together as a tissue. Tissues make an organ, like the stomach. Organs work together as an organ system, like the digestive system. All the systems make an organism: you.',
      steps: [
        { note: 'Which is which?', mix: [{ k: 'tap', pool: LEVELS, n: 2, views: ['levels'] }, { k: 'choose', bank: 'levels', n: 2 }] },
        { note: 'Smallest to biggest', mix: [{ k: 'order', path: LEVELS, n: 5, ask: ASK, askFirst: 'Start with the smallest.', askHint: 'It is a little bigger.', views: CV }, { k: 'choose', bank: 'levels', n: 3 }] },
      ] },
    { id: 'respire', name: 'Respiration', short: 'Respiration', band: 'y8', skill: 'Respiration', noJump: true,
      line: 'Every cell needs energy. In the mitochondria, glucose (sugar from food) and oxygen react. This releases energy, and makes carbon dioxide and water. It is called aerobic respiration. When muscles work very hard and run short of oxygen, they use anaerobic respiration. It releases less energy and makes lactic acid. Breathing is not the same thing as respiration.',
      steps: [
        { note: 'Where and what', mix: [{ k: 'jobTap', pool: ['mitochondria'], n: 0, views: CV }, { k: 'choose', bank: 'respire', n: 3 }] },
        { note: 'With and without oxygen', mix: [{ k: 'choose', bank: 'respire', n: 2 }, { k: 'choose', bank: 'anaerobic', n: 2 }] },
      ] },
    { id: 'check', name: 'Cells: check', short: 'Check', band: 'y8', skill: 'Cells: everything', fluent: true,
      line: 'Use everything you know about cells.',
      steps: [
        { note: 'Missing or wrong label', mix: [{ k: 'missing', pool: PARTS, n: 4, views: CV }, { k: 'wrong', pool: PARTS, n: 3, views: CV }, { k: 'choose', bank: 'special', n: 2 }] },
        { note: 'Everything', mix: [{ k: 'order', path: LEVELS, n: 5, ask: ASK, askFirst: 'Start with the smallest.', askHint: 'It is a little bigger.', views: CV }, { k: 'choose', bank: 'respire', n: 2 }, { k: 'choose', bank: 'anaerobic', n: 2 }, { k: 'missing', pool: SPECIAL, n: 4, views: SP }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    cells: O('tiny cells'), stones: O('tiny stones'), sand: O('tiny grains of sand'),
    microscope: O('a microscope', '\uD83D\uDD2C'), telescope: O('a telescope', '\uD83D\uDD2D'), mirror: O('a mirror', '\uD83E\uDE9E'),
    tooSmall: O('No. They are too small to see.'), canSee: O('Yes. They are as big as peas.'),
    longCarry: O('to reach far and carry messages'), longFloat: O('to float in the blood'), longGrow: O('to grow into a new bone'),
    noNucleus: O('to make more room for oxygen'), noNucleusHeavy: O('to make the cell heavier'), noNucleusHard: O('to make the cell hard'),
    sweep: O('They sweep dirt and germs out of the windpipe.'), warm: O('They keep the windpipe warm, like a coat.'), taste: O('They taste the air.'),
    tissueA: O('a tissue'), organA: O('an organ'), systemA: O('an organ system'),
    sameKind: O('lots of cells of the same kind, together'), oneCell: O('one single cell, all on its own'), wholeBody: O('a whole person, with every organ'),
    mitoWhere: O('in the mitochondria'), nucleusWhere: O('in the nucleus'), membraneWhere: O('in the cell membrane'),
    glucoseOxygen: O('glucose and oxygen'), waterSalt: O('water and salt'), co2Water: O('carbon dioxide and water'),
    energy: O('to release energy'), toCool: O('to keep the cell cool'), toSee: O('to make the cell easier to see'),
    lactic: O('lactic acid'), oxygenMade: O('more oxygen'), glucoseMade: O('more glucose'),
    noOxygen: O('when there is not enough oxygen, in a sprint'), sleeping: O('only when you are fast asleep in bed at night'), eating: O('only while you are eating your dinner'),
    lessEnergy: O('less energy'), moreEnergy: O('more energy'),
  };
  const BANKS = {
    tiny: [
      { q: 'What is your body made of?', view: 'cell', a: 'cells', opts: ['cells', 'stones', 'sand'] },
      { q: 'What do you need to see cells?', view: 'cell', a: 'microscope', opts: ['microscope', 'telescope', 'mirror'] },
      { q: 'Can you see one cell with your eyes alone?', view: 'cell', a: 'tooSmall', opts: ['tooSmall', 'canSee'] },
    ],
    special: [
      { q: 'Why is a nerve cell so long?', view: 'special', glow: ['nerveCell'], a: 'longCarry', opts: ['longCarry', 'longFloat', 'longGrow'] },
      { q: 'Why does a red blood cell have no nucleus?', view: 'special', glow: ['redBloodCell'], a: 'noNucleus', opts: ['noNucleus', 'noNucleusHeavy', 'noNucleusHard'] },
      { q: 'What do the tiny hairs (cilia) on a ciliated cell do?', view: 'special', glow: ['ciliatedCell'], a: 'sweep', opts: ['sweep', 'warm', 'taste'] },
    ],
    levels: [
      { q: 'What is a tissue?', view: 'levels', glow: ['tissue'], a: 'sameKind', opts: ['sameKind', 'oneCell', 'wholeBody'] },
      { q: 'The stomach is…', view: 'levels', a: 'organA', opts: ['organA', 'tissueA', 'systemA'] },
      { q: 'The stomach, the intestines and the oesophagus work together. They are…', view: 'levels', a: 'systemA', opts: ['systemA', 'organA', 'tissueA'] },
      { q: 'Lots of muscle cells working together make…', view: 'levels', a: 'tissueA', opts: ['tissueA', 'systemA', 'organA'] },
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

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.cells = {
    id: 'cells', title: 'Cells', short: 'Cells', emoji: '\uD83D\uDD2C', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Cell expert', expertLine: 'You know the parts of a cell, special cells, how cells make a person, and respiration.' },
  };
})();
