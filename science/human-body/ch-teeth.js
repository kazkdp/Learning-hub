/* My Body – chapter: my teeth (ch-teeth.js). 6 stages, Year 1 to Year 4.
   Year 1: the parts inside the mouth. Year 4 (National Curriculum, Animals including humans): "identify the
   different types of teeth in humans and their simple functions" and the teeth of meat-eaters and plant-eaters.
   The last stage is the basics of looking after teeth (Kas, 25 Dec 2026); the brushing routine belongs to the Self-care app.
   Stage ids never change (saved progress and kit/curriculum.js "science/human-body/teeth.html" use them).
   Pictures: 'mouth', 'teeth' (the bottom teeth from above), 'toothkinds' (one of each kind from the side) and those
   in eat.js (teeth at work, a tooth to brush). Kinds as in ch-outside.js, plus sort (games.js, with SORTS below). */
(function () {
  'use strict';

  const MOUTH = ['lips', 'tongue', 'gums', 'teeth'];
  const KINDS4 = ['incisor', 'canine', 'premolar', 'molar'];

  // what each part of the mouth does
  const JOB = {
    chew: { id: 'teeth', with: ['lips', 'tongue'], ask: 'What chews the apple?', pic: 'apple', clue: 'They are hard.', then: 'My teeth chew my food.' },
    keep: { id: 'lips', with: ['gums', 'teeth'], ask: 'What keeps the food in?', clue: 'They close at the front.', then: 'My lips keep it in.' },
    taste: { id: 'tongue', with: ['teeth', 'gums'], ask: 'What tells me the apple is sweet?', pic: 'apple', clue: 'It is soft and it can lick.', then: 'My tongue tastes it.' },
  };
  // which tooth does it: the food comes down on to that tooth when he is right (eat.js)
  const go = (id, wrong, ask, clue, then, act, pic) => ({ id, with: wrong, ask, clue, then, do: act, pic });
  const FLAT = 'It has a flat, thin edge.', WIDE = 'It is wide on top.', POINT = 'It has a point.';
  const CUT = go('incisor', ['molar'], 'Cut the carrot. Which tooth?', FLAT, 'The incisor cuts it.', 'eat-carrot', 'carrot'), GRIND = go('molar', ['incisor'], 'Grind the nuts. Which tooth?', WIDE, 'The molar grinds them.', 'eat-nuts', 'nuts'), TEAR = go('canine', ['molar'], 'Tear the chicken. Which tooth?', POINT, 'The canine tears it.', 'eat-chicken', 'chicken');
  const OTHER = go('premolar', ['canine', 'incisor'], 'Molars grind. Which other tooth grinds?', 'It is next to the molars, and it is wide.', 'Premolars grind too.', 'eat-nutsP', 'nuts');
  const BITES = [go('incisor', ['molar'], 'Bite a piece of cheese. Which tooth?', FLAT, 'The incisor cuts it.', 'eat-cheese', 'cheese'), go('incisor', ['molar'], 'Bite the corn off the cob. Which tooth?', FLAT, 'The incisor cuts it.', 'eat-corn', 'corn'), go('molar', ['canine'], 'Crush the seeds. Which tooth?', WIDE, 'The molar grinds them.', 'eat-seeds', 'seeds'), TEAR];
  const did = (what, prop, a, wrong, tip, after) => ({ q: what + ' Which tooth did it?', say: [what, 'Which tooth did it?'], prop, a, opts: [a].concat(wrong), tip, after });
  const HOW = 'Is it bitten off, torn or crushed?', find = (q, a, b, c, tip, after) => ({ q, a, opts: [a, b, c], look: 'find', names: { [a]: 'this one', [b]: 'this one', [c]: 'this one' }, tip, after });
  const MORE = {
    didIt: [did('Look at this carrot.', 'carrot-cut', 'incisor', ['canine', 'molar'], 'The edge is straight.', 'The incisor cut it.'), did('Look at these nuts.', 'nuts-ground', 'molar', ['incisor', 'canine'], 'Something wide crushed them.', 'The molar ground them.')],
    didToo: [did('Corn is bitten off the cob.', 'corn', 'incisor', ['molar'], HOW, 'The incisor bites it off.'), did('Look at this chicken.', 'chicken-torn', 'canine', ['incisor'], HOW, 'The canine tore it.'), did('Look at these seeds.', 'seeds-crushed', 'molar', ['incisor'], HOW, 'The molar crushed them.')],
    film: [{ q: 'What takes the film off?', view: 'filmTooth', do: 'brushIt', a: 'toothbrush', opts: ['toothbrush', 'spoon'], tip: 'It has bristles.', after: 'The toothbrush takes the film off.' }, { q: 'What do the germs use to make acid?', view: 'germTooth', do: 'acidIt', a: 'sugar', opts: ['sugar', 'water'], tip: 'It is the sweet part.', after: 'Germs use sugar to make acid.' }],
    often: [{ q: 'How often do I brush?', view: 'filmTooth', do: 'brushIt', a: 'twice', opts: ['twice', 'weekly'], tip: 'Germs come back every day.', after: 'I brush twice a day.' }, find('Which tooth needs more brushing?', 'tooth-film', 'tooth-clean', 'tooth-clean-b', 'Look near the gum.', 'There is still film near the gum.')],
    drink: [{ q: 'Which drink leaves no sugar on my teeth?', view: 'cleanTooth', do: 'shines', a: 'water', opts: ['water', 'cola', 'juice'], tip: 'It isn\u2019t sweet.', after: 'Water has no sugar in it.' }],
    bedtime: [{ q: 'It is bedtime. What takes the film off this child\u2019s teeth?', say: ['It is bedtime.', 'What takes the film off this child\u2019s teeth?'], view: 'kidTeeth', do: 'brushIt', a: 'toothbrush', opts: ['toothbrush', 'spoon'], tip: 'It has bristles.', after: 'The toothbrush takes the film off.' }, find('Which teeth still have film?', 'kid-film', 'kid-clean', 'kid-clean-b', 'Look near the gum.', 'There is still film near the gum.')],
  };
  const BANKS = { ...MORE, gap: [{ q: 'This is a child’s mouth. What came out here?', view: 'mouthChild', glow: ['gap'], a: 'oneTooth', opts: ['oneTooth', 'aTongue'], tip: 'Look at the ones beside the gap.', after: 'A tooth came out. A new one will grow.' }] };
  const OPTS = { oneTooth: { word: 'a tooth', prop: 'incisor' }, aTongue: { word: 'the tongue', prop: 'head-tongue' },
    toothbrush: { word: 'toothbrush', prop: 'toothbrush' }, spoon: { word: 'spoon', prop: 'spoon' }, sugar: { word: 'sugar', prop: 'sugar' }, water: { word: 'water', prop: 'glass-water' }, cola: { word: 'cola', prop: 'cola' }, juice: { word: 'orange juice', prop: 'juice' },
    twice: { word: 'twice a day', prop: 'twice-a-day' }, weekly: { word: 'once a week', prop: 'once-a-week' }, pasteOn: { word: 'toothpaste on', prop: 'paste-on' }, brushing: { word: 'brush', prop: 'brushing' }, spitOut: { word: 'spit', prop: 'spit-out' } };

  const STAGES = [
    { id: 'mouth', name: 'Inside my mouth', short: 'My mouth', band: 'y1', skill: 'Parts of the mouth', same: true,
      line: 'My teeth chew my food. My tongue tastes it and moves it round. My lips keep it in.',
      steps: [
        { note: '2 parts glow, far apart', mix: [{ k: 'tap', pool: MOUTH, n: 2, far: true, views: ['mouth'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', pool: MOUTH, n: 3, views: ['mouth'] }, { k: 'tap', goes: [JOB.chew, JOB.keep], views: ['mouth'] }] },
        { note: 'What does it do? Name it from 3; the whole mouth', mix: [{ k: 'tap', goes: [JOB.taste], views: ['mouth'] }, { k: 'name', pool: MOUTH, n: 3, views: ['mouth'] }, { k: 'tap', pool: MOUTH, n: 0, views: ['mouth'] }] },
      ],
      // another day: a child’s mouth
      another: [{ k: 'choose', bank: 'gap' }, { k: 'tap', goes: ['teeth', 'lips'].map((id) => ({ id, view: 'mouthChild', with: [id === 'teeth' ? 'lips' : 'teeth'], ask: 'This is a child’s mouth. Find the ' + id + '.', clue: id === 'teeth' ? 'They are hard and white.' : 'They go round the outside.', then: 'These are the ' + id + '.' })) }] },
    { id: 'kinds', name: 'Kinds of teeth', short: 'Kinds of teeth', band: 'y4', skill: 'Kinds of teeth', noJump: true,
      line: 'My incisors are at the front. Next to them are my pointed canines. Then my premolars. My big molars are at the back.',
      steps: [
        { note: '2 kinds glow', mix: [{ k: 'tap', pool: ['incisor', 'molar'], n: 2, views: ['teeth'] }] },
        { note: '4 kinds glow', mix: [{ k: 'tap', pool: KINDS4, n: 4, views: ['teeth'] }, { k: 'tap', pool: KINDS4, n: 4, views: ['toothkinds'] }] },
        { note: '4 labels', mix: [{ k: 'label', pool: KINDS4, n: 4, views: ['teeth'] }, { k: 'tap', pool: KINDS4, n: 0, views: ['teeth'] }] },
      ] },
    { id: 'jobs', name: 'What teeth do', short: 'What teeth do', band: 'y4', skill: 'What teeth do',
      line: 'My incisors cut. My canines tear. My molars and premolars grind.',
      steps: [
        { note: 'Cut, grind, tear: 2 glow', mix: [{ k: 'tap', goes: [CUT, GRIND, TEAR], views: ['toothJobs'] }] },
        { note: 'Which tooth did this?', mix: [{ k: 'choose', bank: 'didIt' }] },
        { note: 'Which other tooth grinds?', mix: [{ k: 'tap', goes: [OTHER], views: ['toothJobs'] }] },
      ],
      another: [{ k: 'choose', bank: 'didToo' }] },
    { id: 'food', name: 'Which teeth for this food?', short: 'Teeth and food', band: 'y4', skill: 'Which teeth for this food',
      line: 'I cut an apple with my incisors. I tear meat with my canines. I grind nuts with my molars.',
      steps: [
        { note: 'Cut or grind', mix: [{ k: 'sort', bank: 'food', zones: ['cut', 'grind'], n: 2 }] },
        { note: 'Cut, tear or grind', mix: [{ k: 'sort', bank: 'food', n: 3 }] },
        { note: '5 foods', mix: [{ k: 'sort', bank: 'food', n: 5 }] },
      ],
      another: [{ k: 'tap', goes: BITES, views: ['toothJobs'] }] },
    { id: 'animals', name: 'Meat-eaters and plant-eaters', short: 'Animal teeth', band: 'y4', skill: 'Animal teeth', same: true,
      line: 'Animals that eat meat have sharp, pointed teeth. Animals that eat plants have flat back teeth for grinding.',
      steps: [
        { note: '2 animals', mix: [{ k: 'sort', bank: 'jaws', n: 2 }] },
        { note: '4 animals', mix: [{ k: 'sort', bank: 'jaws', n: 4 }] },
      ] },
    { id: 'brush', name: 'Keep my teeth strong', short: 'Strong teeth', band: 'y4', skill: 'Looking after teeth',
      line: 'Germs use sugar to make acid. Acid can make a hole. I brush twice a day, for two minutes.',
      steps: [
        { note: 'What takes the film off? What do germs use?', mix: [{ k: 'choose', bank: 'film' }] },
        { note: 'How often? Which tooth needs more?', mix: [{ k: 'choose', bank: 'often' }] },
        { note: 'A drink with no sugar; the steps in order', mix: [{ k: 'choose', bank: 'drink' }, { k: 'order', path: ['pasteOn', 'brushing', 'spitOut'], views: ['brushSteps'], build: true, ask: 'Put them in order. Tap the first.', askFirst: 'The paste goes on first.', askHint: 'Spitting comes last.' }] },
      ],
      another: [{ k: 'choose', bank: 'bedtime' }] },
  ];

  // Sort it (games.js): the groups, what goes in each, and what to say after a miss.
  const SORTS = {
    food: { ask: 'Drag each food to the teeth that do that job.', groups: [
      { id: 'cut', word: 'incisors cut', pic: { prop: 'incisor' }, of: ['apple', 'carrot'], tip: 'I bite a piece off with my front teeth.' },
      { id: 'tear', word: 'canines tear', pic: { prop: 'canine' }, of: ['meat', 'chicken'], tip: 'This is chewy. I tear it with pointed teeth.' },
      { id: 'grind', word: 'molars grind', pic: { prop: 'molar' }, of: ['nuts', 'cereal'], tip: 'This is hard. I grind it with my big back teeth.' },
    ] },
    jaws: { ask: 'Drag each animal to its teeth.', groups: [
      { id: 'meat', word: 'sharp teeth', pic: { crop: 'meat' }, of: ['lion', 'wolf'], tip: 'It eats meat. It needs teeth that tear.' },
      { id: 'plant', word: 'flat teeth', pic: { crop: 'plant' }, of: ['sheep', 'cow'], tip: 'It eats grass. It needs teeth that grind.' },
    ] },
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.teeth = {
    id: 'teeth', title: 'My teeth', short: 'Teeth', emoji: '🦷', STAGES, SORTS,
    BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Teeth expert', expertLine: 'You know every kind of tooth and its job.' },
  };
})();
