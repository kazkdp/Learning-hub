/* My Body – chapter: the food's journey (ch-food.js). 12 stages, Year 4 to Year 8.
   Year 4 (National Curriculum): "describe the simple functions of the basic parts of the digestive system in
   humans". KS3: "the tissues and organs of the human digestive system, including adaptations to function and
   how the digestive system digests food (enzymes simply as biological catalysts)" and "the importance of
   bacteria in the human digestive system". Healthy eating and diet are NOT taught here (Kas, 21 Dec 2026).
   The end of the journey (Kas): until KS3 the food "leaves your body when you go to the toilet"; the rectum
   and anus are named only at KS3, and only as labels inside the body.
   Stage ids never change (kit/curriculum.js "science/human-body/food.html").
   One name for each part, always the same: the oesophagus is called the oesophagus from the start, and the
   card that brings it in says it is the food pipe. */
(function () {
  'use strict';

  const PATH = ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine', 'out'];
  const ORGANS = ['mouth', 'oesophagus', 'stomach', 'liver', 'smallIntestine', 'largeIntestine'];
  const TUBE = ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine'];
  const KS3 = ORGANS.concat(['rectum', 'anus']);
  const IN = ['inside'];
  const IN_PIC = { view: 'inside', box: [136, 12, 228, 496] };   // the inside of the body, as a picture for a question

  const STAGES = [
    { id: 'inout', name: 'In and out', short: 'In and out', band: 'y4', skill: 'The food\u2019s journey',
      line: 'Food goes in at the mouth and down to the stomach. What the body does not use leaves it when you go to the toilet.',
      steps: [
        { note: 'Mouth or stomach (2 glow)', mix: [{ k: 'tap', pool: ['mouth', 'stomach'], n: 2, views: IN }] },
        { note: 'In and out', mix: [{ k: 'tap', pool: ['mouth', 'stomach'], n: 2, views: IN }, { k: 'choose', bank: 'inout', n: 2 }] },
      ] },
    { id: 'journey', name: 'The food\u2019s journey', short: 'The journey', band: 'y4', skill: 'The food\u2019s journey', noJump: true,
      line: 'The food goes from the mouth down the oesophagus (the food pipe), into the stomach, the small intestine and the large intestine.',
      steps: [
        { note: 'Where next? 2 choices', mix: [{ k: 'next', path: PATH, n: 2, views: IN }] },
        { note: 'Where next? 3 choices', mix: [{ k: 'next', path: PATH, n: 3, views: IN }] },
        { note: 'Tap it on the body', mix: [{ k: 'next', path: PATH, n: 3, views: IN }, { k: 'tap', pool: TUBE, n: 3, views: IN }] },
      ] },
    { id: 'label', name: 'Label the inside', short: 'Labels', band: 'y4', skill: 'Labelling the digestive system',
      line: 'Put the names on the picture of the inside of the body. One part is new: the liver. It is the big part next to the stomach.',
      steps: [
        { note: '2 labels, with faint guides', mix: [{ k: 'label', pool: TUBE, n: 2, guide: true, views: IN }] },
        { note: '4 labels', mix: [{ k: 'label', pool: ORGANS, n: 4, views: IN }, { k: 'name', pool: ORGANS, n: 3, views: IN }] },
        { note: '6 labels', mix: [{ k: 'label', pool: ORGANS, n: 6, views: IN }] },
      ] },
    { id: 'place', name: 'Put the parts in place', short: 'In place', band: 'y4', skill: 'Where the organs are',
      line: 'Some parts are missing from the picture. Put each one back in its place.',
      steps: [
        { note: '2 parts', mix: [{ k: 'place', pool: ['stomach', 'liver', 'smallIntestine', 'largeIntestine'], n: 2, views: IN }] },
        { note: '3 parts', mix: [{ k: 'place', pool: ['stomach', 'liver', 'smallIntestine', 'largeIntestine', 'oesophagus'], n: 3, views: IN }] },
        { note: '5 parts', mix: [{ k: 'place', pool: ['stomach', 'liver', 'smallIntestine', 'largeIntestine', 'oesophagus'], n: 5, views: IN }] },
      ] },
    { id: 'jobs', name: 'What each part does', short: 'Jobs', band: 'y4', skill: 'What each part does',
      line: 'Each part has a job. The mouth chews the food. The oesophagus squeezes it down. The stomach churns it. The small intestine takes the goodness into the blood. The large intestine takes water back out.',
      steps: [
        { note: 'Pick its job from 2', mix: [{ k: 'job', pool: TUBE, n: 2, views: IN }] },
        { note: 'Pick its job from 3', mix: [{ k: 'job', pool: TUBE, n: 3, views: IN }] },
        { note: 'Which part does this job? Tap it', mix: [{ k: 'jobTap', pool: TUBE, n: 3, views: IN }, { k: 'job', pool: TUBE, n: 3, views: IN }] },
      ] },
    { id: 'order', name: 'Put it in order', short: 'In order', band: 'y4', skill: 'The food\u2019s journey', fluent: true,
      line: 'Put the food\u2019s journey in order, from the first part to the last.',
      steps: [
        { note: '4 steps', mix: [{ k: 'order', path: PATH, n: 4, views: IN }] },
        { note: '5 steps', mix: [{ k: 'order', path: PATH, n: 5, views: IN }] },
        { note: '6 steps, to the end', mix: [{ k: 'order', path: PATH, n: 6, views: IN }] },
      ] },
    { id: 'check', name: 'What\u2019s missing? Which is wrong?', short: 'Missing or wrong', band: 'y4', skill: 'Spotting the wrong one', fluent: true,
      line: 'One label is missing, or one is wrong. Can you find it?',
      steps: [
        { note: '4 labels', mix: [{ k: 'missing', pool: ORGANS, n: 4, views: IN }, { k: 'wrong', pool: ORGANS, n: 4, views: IN }] },
        { note: '6 labels', mix: [{ k: 'missing', pool: ORGANS, n: 6, views: IN }, { k: 'wrong', pool: ORGANS, n: 5, views: IN }] },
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
    toilet: O('It leaves the body when you go to the toilet.'), stays: O('It stays in the stomach for ever.'), ears: O('It goes out of the ears.'),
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
  const BANKS = {
    inout: [
      { q: 'Where does food go into the body?', pic: '🍎', a: 'mouth', opts: ['mouth', 'stomach'], tip: 'Think about where you put food when you eat.' },
      { q: 'What happens to the food the body does not use?', pic: '🚽', a: 'toilet', opts: ['toilet', 'stays', 'ears'], tip: 'Think about what happens every day.' },
      { q: 'You swallow some bread. Where does it go down to?', pic: '🍞', a: 'stomach', opts: ['stomach', 'mouth'], tip: 'Food goes down, inside the body.' },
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

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.food = {
    // The KS3 stages build on the blood carrying oxygen and food (the heart chapter, up to stage 3).
    ks3Needs: { heart: 4 },
    id: 'food', title: 'The food\u2019s journey', short: 'Food', emoji: '🍎', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Digestion expert', expertLine: 'You know the whole journey of the food, and why each part works.' },
  };
})();
