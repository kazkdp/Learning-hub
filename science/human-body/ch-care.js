/* My Body – chapter: keeping my body well (ch-care.js). Reception so far: clean hands, food and water. More comes in Years 2, 3 and 6.
   The basics only (Kas, 25 Dec 2026): Self-care and Food will be their own apps. No food is ever good, bad or healthy here, and one good
   wash is enough. Stage ids never change (kit/curriculum.js "science/human-body/care.html"). The hands are wash.js, the person person.js;
   a right answer makes the thing happen in the picture (do). */
(function () {
  'use strict';
  const next = (q, view, a, wrong, tip, after, act) => ({ q: q + ' What comes next?', view, a, opts: [a, wrong], tip, after, do: act });
  const steps = (who) => [
    next('My hands are wet.', who + 'Wet', 'soap', 'towel', 'The towel is for the end.', 'Now soap.', 'soap'),
    next('I rubbed with soap.', who + 'Soapy', 'water', 'soap', 'Wash the bubbles off.', 'Away they go.', 'rinse'),
    next('The bubbles are gone.', who + 'Rinsed', 'towel', 'soap', 'My hands are still wet.', 'My hands are clean and dry.', 'dry')];
  const LENS = { q: 'Look with the lens. Which hand needs a wash?', look: 'find', a: 'lens-germs', opts: ['lens-germs', 'lens-clean'], names: { 'lens-germs': 'this hand', 'lens-clean': 'this hand' }, tip: 'Look for the tiny dots.', after: 'This hand has germs on it.' };
  const thirsty = (q, view, tip, ...wrong) => ({ q, view, a: 'water', opts: ['water'].concat(wrong), tip, after: 'Water! I needed that.', do: 'sip' });
  const hungry = (q, view, tip, ...wrong) => ({ q, view, a: 'sandwich', opts: ['sandwich'].concat(wrong), tip, after: 'Yum! I needed that.', do: 'munch' });
  const energy = (view) => ({ q: 'What gives me energy to run?', view, a: 'banana', opts: ['banana', 'ball'], tip: 'Energy comes from what I eat.', after: 'Food gives me energy.', do: 'perk' });

  const BANKS = {
    next: steps('wash'),
    when: [
      { q: 'I am going to eat. What do I do first?', view: 'washDirty', a: 'wash', opts: ['wash', 'eatApple'], tip: 'Look, there are germs on my hands.', after: 'I wash before I eat.', do: 'soap' },
      { q: 'I have been to the toilet. What now?', prop: 'toilet', a: 'wash', opts: ['wash', 'playBall'], tip: 'Hands need a wash after the toilet.', after: 'I wash after the toilet.' },
      LENS,
    ],
    paint: steps('paint').concat(LENS),
    need: [thirsty('I am thirsty. What do I need?', 'seated', 'Thirsty means I need a drink.', 'bread'), hungry('I am hungry. What do I need?', 'seated', 'Hungry means I need to eat.', 'hat'), energy('side')],
    feel: [thirsty('My mouth is dry. What do I need?', 'seated', 'Dry means I need a drink.', 'sandwich', 'shoe'), hungry('My tummy rumbles. What do I need?', 'seated', 'My tummy is empty.', 'umbrella', 'ball')],
    inside: [
      { q: 'I have food. Where does it go in?', view: 'side', a: 'mouth', opts: ['mouth', 'ear', 'tummy'], tip: 'I chew it first.', after: 'Food goes in at my mouth.', do: 'munch' },
      { q: 'I ate my lunch. How do I feel?', view: 'side', a: 'full', opts: ['full', 'hungry'], tip: 'The food is inside me now.', after: 'Food gives me energy.', do: 'perk' },
    ],
    picnic: [thirsty('I am thirsty. What do I need?', 'kid', 'Thirsty means I need a drink.', 'bread'), hungry('I am hungry. What do I need?', 'kid', 'Hungry means I need to eat.', 'hat'), energy('kidRoom')],
  };
  const P = (word, prop) => ({ word, prop });
  const OPTS = {
    soap: P('soap', 'soap'), towel: P('towel', 'towel'), water: P('water', 'glass-water'), wash: P('wash my hands', 'clean-hands'), eatApple: P('eat the apple', 'apple'), playBall: P('play with the ball', 'ball'),
    wetIt: P('wet', 'step-wet'), soapIt: P('soap', 'step-soap'), rinseIt: P('rinse', 'step-rinse'), towelIt: P('towel', 'step-towel'),
    bread: P('bread', 'bread'), sandwich: P('sandwich', 'sandwich'), hat: P('hat', 'sunhat'), banana: P('banana', 'banana'), ball: P('ball', 'ball'), shoe: P('shoe', 'shoe'), umbrella: P('umbrella', 'umbrella'),
    tummy: { word: 'tummy', crop: { view: 'front', box: [150, 300, 200, 145] } },
    full: P('full of energy', 'full-of-energy'), hungry: P('still hungry', 'still-hungry'),
  };
  const WASH = ['wetIt', 'soapIt', 'rinseIt', 'towelIt'];

  const STAGES = [
    { id: 'cleanhands', name: 'Clean hands', short: 'Clean hands', band: 'eyfs', skill: 'Washing hands',
      line: 'Water, soap, rub, rinse, dry. I wash before I eat, and after the toilet.',
      steps: [
        { note: 'What comes next? 2 pictures', mix: [{ k: 'choose', bank: 'next' }] },
        { note: 'When do hands need a wash?', mix: [{ k: 'choose', bank: 'when' }] },
        { note: 'The four steps in order', mix: [{ k: 'order', path: WASH, views: ['washSteps'], build: true, ask: 'Put them in order. Tap the first.', askFirst: 'First, make the hands wet. Last, dry them.', askHint: 'First, make the hands wet. Last, dry them.' }] },
      ],
      another: [{ k: 'choose', bank: 'paint' }] },
    { id: 'foodwater', name: 'Food and water', short: 'Food and water', band: 'eyfs', skill: 'What my body needs',
      line: 'Water stops me being thirsty. Food gives me energy.',
      steps: [
        { note: 'What do I need? 2 pictures', mix: [{ k: 'choose', bank: 'need' }] },
        { note: '3 pictures', mix: [{ k: 'choose', bank: 'feel' }] },
        { note: 'Where it goes in, and how I feel', mix: [{ k: 'choose', bank: 'inside' }] },
      ],
      another: [{ k: 'choose', bank: 'picnic' }] },
  ];
  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.care = {
    id: 'care', title: 'Keeping my body well', short: 'Keeping well', emoji: '🧼', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Body-care expert', expertLine: 'You know how to look after your body.' },
  };
})();
