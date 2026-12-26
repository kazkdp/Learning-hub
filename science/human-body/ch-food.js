/* My Body – chapter: the food's journey (ch-food.js). 12 stages, Year 4 to Year 8.
   Year 4 (National Curriculum): "describe the simple functions of the basic parts of the digestive system in
   humans". KS3: "the tissues and organs of the human digestive system, including adaptations to function and
   how the digestive system digests food (enzymes simply as biological catalysts)" and "the importance of
   bacteria in the human digestive system". Healthy eating and diet are NOT taught here (Kas, 21 Dec 2026).
   The end of the journey (Kas): until KS3 the food "leaves your body when you go to the toilet"; the rectum
   and anus are named only at KS3, and only as labels inside the body.
   Stage ids never change (kit/curriculum.js "science/human-body/food.html"). label and check have gone (26 Dec 2026):
   never use those ids again. The close-ups he works, and the parts at work in the questions, are in eat.js.
   One name for each part, always the same: the oesophagus is called the oesophagus from the start, and the
   card that brings it in says it is the food pipe. */
(function () {
  'use strict';

  const ORGANS = ['mouth', 'oesophagus', 'stomach', 'liver', 'smallIntestine', 'largeIntestine'];
  const TUBE = ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine'];
  const KS3 = ORGANS.concat(['rectum', 'anus']);
  const IN = ['inside'];
  const IN_PIC = { view: 'inside', box: [136, 12, 228, 496] };   // the inside of the body, as a picture for a question

  const BIG4 = ['stomach', 'liver', 'smallIntestine', 'largeIntestine'];
  const HOMES = { stomach: 'It is next to my liver.', liver: 'It is high up, under my ribs.', smallIntestine: 'It is in the middle, all folded.', largeIntestine: 'It goes round my small intestine.', oesophagus: 'It is the tube down from my mouth.' };
  // what each part does, on the picture of the inside; the part does it when he is right (eat.js)
  const go = (id, wrong, ask, clue, then, act, pic) => ({ id, with: wrong, ask, clue, then, do: act, pic });
  const CHEW = (f) => go('mouth', ['stomach'], 'The ' + f + ' is in one big piece. Where is it chewed?', 'I have teeth there.', 'My mouth chews it.', 'chewIt', f === 'bread' ? 'bread-bite' : 'apple-bitten');
  const SQUEEZE = (f) => go('oesophagus', ['largeIntestine'], f === 'it' ? 'What squeezes food down?' : 'What squeezes ' + f + ' down?', 'It is the tube from my mouth to my stomach.', 'My oesophagus squeezes it down.', 'squeezeIt', f === 'it' ? 'bread-bits' : 'apple-bits');
  const CHURN = (f) => go('stomach', ['liver', 'mouth'], f + ' is lumpy. What churns it into soup?', 'It comes after the tube.', 'My stomach churns it into soup.', 'churnIt', f === 'It' ? 'bread-bits' : 'apple-bits');
  const GOOD = go('smallIntestine', ['stomach', 'mouth'], 'Where does the goodness go into my blood?', 'It is long and folded, after my stomach.', 'The goodness goes into my blood.', 'goodnessIt', 'food-goodness');
  const WATER = go('largeIntestine', ['smallIntestine', 'oesophagus'], 'What takes water back?', 'It is the last part.', 'My large intestine takes water back.', 'waterIt', 'water-drop');

  const STAGES = [
    { id: 'inout', name: 'In and out', short: 'In and out', band: 'y4', skill: 'The food\u2019s journey',
      line: 'Food goes in at my mouth and down to my stomach. What I don\u2019t use leaves when I go to the toilet.',
      steps: [
        { note: 'Mouth or stomach (2 glow)', mix: [{ k: 'tap', pool: ['mouth', 'stomach'], n: 2, views: IN }] },
        { note: 'No glows; in, down and out', mix: [{ k: 'tap', pool: ['mouth', 'stomach'], n: 0, views: IN }, { k: 'choose', bank: 'inout', n: 2 }, { k: 'name', pool: ['mouth', 'stomach'], n: 2, views: IN }] },
      ] },
    { id: 'journey', name: 'The food\u2019s journey', short: 'The journey', band: 'y4', skill: 'The food\u2019s journey', noJump: true,
      line: 'My food goes down my oesophagus to my stomach. Then it goes through my small intestine. Last is my large intestine.',
      steps: [
        { note: 'Move the food: 2 parts glow', mix: [{ k: 'follow', path: TUBE, n: 2, views: IN }] },
        { note: '3 parts glow', mix: [{ k: 'follow', path: TUBE, n: 3, views: IN }, { k: 'tap', pool: TUBE, n: 3, views: IN }] },
        { note: 'No glows', mix: [{ k: 'follow', path: TUBE, n: 0, views: IN }, { k: 'tap', pool: TUBE, n: 0, views: IN }] },
      ] },
    { id: 'place', name: 'Put the parts in place', short: 'In place', band: 'y4', skill: 'Where the organs are', same: true,
      line: 'Every part has its own place. My liver is high up, under my ribs.',
      steps: [
        { note: '2 parts', mix: [{ k: 'place', pool: BIG4, n: 2, views: IN, names: true, clues: HOMES }] },
        { note: '3 parts', mix: [{ k: 'place', pool: BIG4.concat('oesophagus'), n: 3, views: IN, names: true, clues: HOMES }] },
        { note: '5 parts; then 4 names', mix: [{ k: 'place', pool: BIG4.concat('oesophagus'), n: 5, views: IN, names: true, clues: HOMES }, { k: 'label', pool: BIG4, n: 4, views: IN, clues: HOMES }] },
      ],
      another: [{ k: 'place', pool: ['stomach', 'liver', 'largeIntestine'], n: 3, all: true, views: ['insideKid'], names: true, clues: HOMES, ask: 'This is the child. Put each part in its place.' }] },
    { id: 'jobs', name: 'What each part does', short: 'Jobs', band: 'y4', skill: 'What each part does',
      line: 'My mouth chews. My oesophagus squeezes. My stomach churns. My small intestine takes in the goodness. My large intestine takes water back.',
      steps: [
        { note: 'What chews it? What squeezes it down? 2 glow', mix: [{ k: 'tap', goes: [CHEW('bread'), SQUEEZE('it')], views: ['gutBread'] }] },
        { note: 'Soup, goodness and water; 3 glow', mix: [{ k: 'tap', goes: [CHURN('It'), GOOD, WATER], views: ['gutBread'] }] },
        { note: 'Before and after: which part did this?', mix: [{ k: 'choose', bank: 'didIt' }] },
      ],
      // another day: an apple
      another: [{ k: 'tap', goes: [CHEW('apple'), SQUEEZE('the apple'), CHURN('The apple'), GOOD, WATER], views: ['gutApple'] }, { k: 'choose', bank: 'didApple' }] },
    { id: 'gameGap', name: 'Game: Fill the gap', short: 'Fill the gap', band: 'y4', skill: 'What each part does', noJump: true, sidetrackable: true, gateNeed: 6, after: ['bones/feel'],
      line: 'A piece of the sentence is missing. Find the part that fits.',
      steps: [
        { note: 'Silly things that can\u2019t fit', mix: [{ k: 'gap', bank: 'parts', level: 'silly' }] },
        { note: 'Parts from far apart', mix: [{ k: 'gap', bank: 'parts', level: 'far' }] },
        { note: 'Parts that are close together', mix: [{ k: 'gap', bank: 'parts', level: 'near' }] },
      ] },
    { id: 'order', name: 'The whole journey in order', short: 'In order', band: 'y4', skill: 'The food\u2019s journey',
      line: 'Put my food\u2019s journey in order. The first part goes first.',
      steps: [
        { note: '3 parts', mix: [{ k: 'order', path: TUBE, n: 3, views: IN }] },
        { note: '5 parts', mix: [{ k: 'order', path: TUBE, n: 5, views: IN }] },
      ] },
    { id: 'gameFeed', name: 'Game: Feed the body', short: 'Feed the body', band: 'y4', skill: 'The food\u2019s journey', noJump: true, sidetrackable: true, gateNeed: 6, after: ['teeth/jobs'],
      line: 'Pick the teeth for my food. Then move it all the way through.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'feed', n: 2 }] },
        { note: '3 parts glow', mix: [{ k: 'feed', n: 3 }] },
      ] },
    // ---------- KS3 ----------
    { id: 'broken', name: 'Big molecules, small molecules', short: 'Small molecules', band: 'y7', skill: 'Digesting food', noJump: true, fluent: true,
      line: 'Food is made of big molecules: carbohydrates, proteins and fats. Digestion breaks them into small molecules. Carbohydrates, like starch, are broken into sugars, such as glucose. Proteins are broken into amino acids. Fats are broken into fatty acids and glycerol.',
      steps: [
        { note: 'Big and small molecules', mix: [{ k: 'choose', bank: 'bigSmall', n: 3 }] },
        { note: 'What each one is broken into', mix: [{ k: 'choose', bank: 'bigSmall', n: 2 }, { k: 'choose', bank: 'brokenInto', n: 4 }] },
      ] },
    { id: 'enzymes', name: 'Enzymes', short: 'Enzymes', band: 'y7', skill: 'Enzymes', noJump: true,
      line: 'Enzymes are like tiny scissors. They cut big food molecules into small ones, so they can pass into the blood. Amylase cuts starch. Protease cuts proteins. Lipase cuts fats. Spit has amylase in it, so digestion starts in the mouth. The stomach makes acid, and the liver makes bile.',
      steps: [
        { note: 'Which enzyme?', mix: [{ k: 'choose', bank: 'enzymes', n: 3 }] },
        { note: 'Where, and why?', mix: [{ k: 'choose', bank: 'enzymes', n: 3 }, { k: 'choose', bank: 'enzymeWhy', n: 3 }] },
      ] },
    { id: 'blood', name: 'Into the blood', short: 'Into the blood', band: 'y8', skill: 'Into the blood',
      line: 'The small intestine is lined with tiny finger shapes called villi. The goodness passes through them into the blood.',
      steps: [
        { note: 'Find the villi and the blood vessel', mix: [{ k: 'tap', pool: ['villus', 'bloodVessel'], n: 2, views: ['villi'] }, { k: 'choose', bank: 'blood', n: 3 }] },
        { note: 'How the villi work', mix: [{ k: 'choose', bank: 'blood', n: 3 }] },
      ] },
    { id: 'bacteria', name: 'The large intestine and gut bacteria', short: 'Gut bacteria', band: 'y8', skill: 'Gut bacteria', same: true,
      line: 'Helpful bacteria live in the large intestine. They break down some fibre and make some vitamins. The large intestine takes water back out of what is left.',
      steps: [
        { note: '3 answers', mix: [{ k: 'choose', bank: 'bacteria', n: 3 }] },
      ] },
    { id: 'explain', name: 'Explain digestion', short: 'Explain it', band: 'y8', skill: 'Explaining digestion', fluent: true,
      line: 'Why is each part the way it is? Chewing makes small pieces, so enzymes work faster. Stomach acid kills germs. The small intestine is long and folded, so it has a big surface. And the last parts of the tube: the rectum and the anus.',
      steps: [
        { note: 'Why? and every label', mix: [{ k: 'choose', bank: 'explain', n: 3 }, { k: 'label', pool: KS3, n: 6, views: IN }] },
        { note: 'Why? and the whole journey', mix: [{ k: 'choose', bank: 'explain', n: 3 }, { k: 'order', path: ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine', 'rectum', 'anus'], n: 7, views: IN }, { k: 'jobTap', pool: KS3, n: 4, views: IN }] },
      ] },
  ];

  // Answers that are not parts of the body.
  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    byMouth: { word: 'mouth', crop: { view: 'face', box: [217, 92, 66, 66] } }, byStomach: { word: 'stomach', prop: 'stomach' }, byLarge: { word: 'large intestine', prop: 'largeIntestine' }, byTube: { word: 'oesophagus', prop: 'oesophagus' },
    leaves: O('It leaves when I go to the toilet.'), staysIn: O('It stays inside me.'),
    toilet: O('It leaves the body when you go to the toilet.'), 
    carb: O('carbohydrate', '🍞'), protein: O('protein', '🥚'), fat: O('fat', '🧈'),
    sugars: O('sugars (glucose)'), aminoAcids: O('amino acids'), fattyAcids: O('fatty acids and glycerol'),
    threeKinds: O('carbohydrates, proteins and fats'), bodyParts: O('bones, muscles and skin'), waterAir: O('water, air and salt'),
    smallMol: O('small molecules'), bigger: O('even bigger molecules'), waterOnly: O('only water'),
    glucoseSmall: O('glucose, a small molecule'), starchBig: O('starch, a big molecule'), big: O('a big molecule'), smallOne: O('a small molecule'),
    amylase: O('amylase'), protease: O('protease'), lipase: O('lipase'),
    small: O('Only small molecules can pass into the blood.'), taste: O('It makes the food taste nicer.'), colour: O('It changes the colour of the food.'),
    villi: O('villi'), alveoli: O('alveoli'), nails: O('nails'),
    molecules: O('small molecules of digested food'), lumps: O('big lumps of food that are not chewed'), fibre: O('fibre, the part we can\u2019t digest'),
    fast: O('to carry the goodness away quickly'), warm: O('to keep the small intestine warm'), red: O('to make the villi a deep red colour'),
    water: O('water'), acid: O('acid'), bile: O('bile'),
    helpBreak: O('They break down some fibre and make some vitamins.'), makeAcid: O('They make the strong acid for the stomach.'), chew: O('They squeeze the food back up the tube.'),
    backUp: O('It goes back up to the stomach again.'), blood: O('It all goes into the blood to be used.'),
    surface: O('It gives a big surface for food to pass into the blood.'), heavy: O('It makes the body heavier, so it stays still.'), store2: O('It keeps the food inside for a few weeks.'),
    smaller: O('It makes smaller pieces, so enzymes work faster.'), cleans: O('It turns the food into water at once.'), warms: O('It warms the food up to body heat.'),
    germs: O('It kills germs and helps the protein enzyme work.'), colourFood: O('It makes the food a different colour.'), sweet: O('It makes the food sweeter.'),
    less: O('Much less digested food would get into the blood.'), more: O('More food would get into the blood.'), same: O('Nothing would change.'),
  };
  const did = (first, last, prop, a, wrong, tip, after) => ({ q: 'First ' + first + ', then ' + last + '. Which part did this?', say: ['First ' + first + ', then ' + last + '.', 'Which part did this?'], prop, a, opts: [a].concat(wrong), tip, after });
  const CHURNED = ['byStomach', ['byMouth', 'byLarge'], 'Something churned it.', 'My stomach churned it into soup.'], CHEWED = ['byMouth', ['byStomach', 'byTube'], 'Something chewed it.', 'My mouth chewed it.'];
  const BANKS = {
    didIt: [did('little bits', 'soup', 'bits-then-soup', ...CHURNED), did('one big bite', 'little bits', 'bite-then-bits', ...CHEWED)],
    didApple: [did('bits of apple', 'soup', 'apple-then-soup', ...CHURNED), did('a big apple', 'little bits', 'apple-then-bits', ...CHEWED)],
    inout: [
      { q: 'Where does my food go in?', crop: IN_PIC, a: 'mouth', opts: ['mouth', 'stomach'], tip: 'I chew it there first.', after: 'My food goes in at my mouth.' },
      { q: 'I swallow my food. Where does it go?', crop: IN_PIC, a: 'byStomach', opts: ['byStomach', 'byMouth'], tip: 'It goes down, inside my tummy.', after: 'My food goes down to my stomach.' },
      { q: 'What happens to the food I don\u2019t use?', crop: IN_PIC, a: 'leaves', opts: ['leaves', 'staysIn'], tip: 'Think: why do I go to the toilet?', after: 'It leaves when I go to the toilet.' },
    ],
    bigSmall: [
      { q: 'Food is made mostly of three kinds of big molecule. Which list is right?', crop: IN_PIC, a: 'threeKinds', opts: ['threeKinds', 'bodyParts', 'waterAir'] },
      { q: 'What does digestion break big food molecules into?', pic: '✂️', a: 'smallMol', opts: ['smallMol', 'bigger', 'waterOnly'] },
      { q: 'Which one can pass from the small intestine into the blood?', pic: '🩸', a: 'glucoseSmall', opts: ['glucoseSmall', 'starchBig'], tip: 'Only very small molecules can get through.' },
      { q: 'Bread has lots of starch in it. Is starch a big molecule or a small one?', pic: '🍞', a: 'big', opts: ['big', 'smallOne'], tip: 'Starch has to be broken down before it can pass into the blood.' },
    ],
    brokenInto: [
      { q: 'Carbohydrates, like starch, are broken down into…', pic: '🍞', a: 'sugars', opts: ['sugars', 'aminoAcids', 'fattyAcids'] },
      { q: 'Proteins are broken down into…', pic: '🥚', a: 'aminoAcids', opts: ['sugars', 'aminoAcids', 'fattyAcids'] },
      { q: 'Fats are broken down into…', pic: '🧈', a: 'fattyAcids', opts: ['sugars', 'aminoAcids', 'fattyAcids'] },
      { q: 'Glucose (a sugar) comes from breaking down…', crop: IN_PIC, a: 'carb', opts: ['carb', 'protein', 'fat'] },
      { q: 'Amino acids come from breaking down…', crop: IN_PIC, a: 'protein', opts: ['carb', 'protein', 'fat'] },
      { q: 'Fatty acids and glycerol come from breaking down…', crop: IN_PIC, a: 'fat', opts: ['carb', 'protein', 'fat'] },
    ],
    enzymes: [
      { q: 'Which enzyme cuts starch into sugars?', pic: '✂️', a: 'amylase', opts: ['amylase', 'protease', 'lipase'], tip: 'Its name is like "amyl-", which means starch.' },
      { q: 'Which enzyme cuts proteins into amino acids?', pic: '✂️', a: 'protease', opts: ['amylase', 'protease', 'lipase'], tip: 'Its name starts like "protein".' },
      { q: 'Which enzyme cuts fats into fatty acids and glycerol?', pic: '✂️', a: 'lipase', opts: ['amylase', 'protease', 'lipase'], tip: '"Lipid" is the science word for fat.' },
      { q: 'Spit (saliva) has an enzyme in it. Where does digestion start?', pic: '👄', a: 'mouth', opts: ['mouth', 'stomach', 'largeIntestine'], tip: 'Digestion starts as soon as you chew.' },
    ],
    enzymeWhy: [
      { q: 'Why must food be cut into small molecules?', crop: IN_PIC, a: 'small', opts: ['small', 'taste', 'colour'] },
      { q: 'The liver makes a juice that breaks fat into small drops. What is it called?', pic: '💧', a: 'bile', opts: ['bile', 'acid', 'water'] },
      { q: 'The stomach makes a strong juice. What is in it?', pic: '💧', a: 'acid', opts: ['acid', 'bile', 'water'] },
    ],
    blood: [
      { q: 'The small intestine is lined with tiny finger shapes. What are they called?', crop: { view: 'villi', box: [0, 60, 400, 200] }, a: 'villi', opts: ['villi', 'alveoli', 'nails'] },
      { q: 'What passes from the small intestine into the blood?', crop: { view: 'villi', box: [0, 0, 400, 260] }, a: 'molecules', opts: ['molecules', 'lumps', 'fibre'], tip: 'Only very small pieces can get through.' },
      { q: 'Each villus has lots of tiny blood vessels. Why?', crop: { view: 'villi', box: [0, 60, 400, 200] }, a: 'fast', opts: ['fast', 'warm', 'red'], tip: 'Think about what the blood does with the goodness.' },
    ],
    bacteria: [
      { q: 'Where do most of the helpful gut bacteria live?', pic: '🦠', a: 'largeIntestine', opts: ['largeIntestine', 'stomach', 'oesophagus'] },
      { q: 'What do helpful bacteria in the large intestine do?', pic: '🦠', a: 'helpBreak', opts: ['helpBreak', 'makeAcid', 'chew'] },
      { q: 'What does the large intestine take back out of what is left?', pic: '💧', a: 'water', opts: ['water', 'acid', 'bile'] },
      { q: 'What happens to what is left after the large intestine?', pic: '🚽', a: 'toilet', opts: ['toilet', 'backUp', 'blood'] },
    ],
    explain: [
      { q: 'Why is the small intestine so long and folded?', crop: IN_PIC, a: 'surface', opts: ['surface', 'heavy', 'store2'], tip: 'Long and folded means a lot of lining.' },
      { q: 'Why do we chew food before we swallow it?', pic: '🦷', a: 'smaller', opts: ['smaller', 'cleans', 'warms'], tip: 'Small pieces have more surface for enzymes.' },
      { q: 'Why does the stomach make acid?', pic: '💧', a: 'germs', opts: ['germs', 'colourFood', 'sweet'] },
      { q: 'What would happen if the small intestine had no villi?', crop: { view: 'villi', box: [0, 60, 400, 200] }, a: 'less', opts: ['less', 'more', 'same'], tip: 'The villi make the surface much bigger.' },
    ],
  };

  // Fill the gap (games.js). s: the sentence, before and after its gap; a: what fits; does: what it does when it drops
  // in. silly: things that can't fit; far: parts from somewhere else; near: parts close by, with other jobs.
  const GAPS = {
    parts: [
      { s: ['My', 'churns my food.'], a: 'stomach', does: 'squeeze', silly: ['shoe', 'teapot'], far: ['foot', 'skull'], near: ['liver', 'smallIntestine', 'oesophagus'], tip: 'It churns food round and round, in my tummy.' },
      { s: ['My', 'chews my food.'], a: 'mouth', silly: ['umbrella', 'sock'], far: ['hand', 'ear'], near: ['stomach', 'oesophagus'], tip: 'Chewing is the first thing that happens.' },
      { s: ['My', 'squeezes food down.'], a: 'oesophagus', does: 'squeeze', silly: ['spoon', 'key'], far: ['foot', 'ear'], near: ['mouth', 'largeIntestine', 'liver'], tip: 'It is the tube from my mouth to my stomach.' },
      { s: ['My', 'takes in the goodness.'], a: 'smallIntestine', silly: ['teapot', 'shoe'], far: ['skull', 'hand'], near: ['largeIntestine', 'stomach'], tip: 'It comes just after my stomach.' },
      { s: ['My', 'takes water back.'], a: 'largeIntestine', silly: ['umbrella', 'ball'], far: ['ribs', 'foot'], near: ['smallIntestine', 'liver'], tip: 'It is the last part of the journey.' },
      { s: ['My', 'protects my brain.'], a: 'skull', silly: ['sock', 'teapot'], far: ['foot', 'stomach'], near: ['ribs', 'pelvis'], tip: 'It is a bone, round my head.' },
      { s: ['My', 'protect my heart and lungs.'], a: 'ribs', silly: ['shoe', 'key'], far: ['footBones', 'ear'], near: ['skull', 'backbone', 'pelvis'], tip: 'They are bones, round my chest.' },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.food = {
    id: 'food', title: 'The food\u2019s journey', short: 'Food', emoji: '🍎', STAGES, BANKS, OPTS, GAPS,
    words: { item: 'question', items: 'questions', expert: 'Digestion expert', expertLine: 'You know the whole journey of the food, and why each part works.' },
  };
})();
