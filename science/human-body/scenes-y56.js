/* My Body – the scenes for Years 5 and 6 (scenes-y56.js): growing up and growing old, the heart and blood, the air's
   way in, how I see. The same rules and beats as scenes.js, and the same one place for every line said. Each scene
   teaches what its stage asks, in the same order, and ends on what the first question is about (Kas's lesson plan,
   stages 48 to 57). He makes the "why" ones happen himself: he taps the figure and it runs, he dims the lamp. */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};
  const add = (ch, scenes) => { S[ch] = Object.assign(S[ch] || {}, scenes); };
  const LIFE = ['baby', 'toddler', 'child', 'teenager', 'adult', 'olderAdult'];

  /* ======================================================================
     GROWING UP (Year 5)
     ====================================================================== */
  add('growing', {
    stages: { beats: [
      { say: 'This is my whole life.' },
      { person: 'baby', at: 0.07, row: true, say: 'First I am a baby.' },
      { person: 'toddler', at: 0.21, row: true, say: 'Then a toddler. I learn to walk.' },
      { person: 'child', at: 0.36, row: true, say: 'Then a child.' },
      { person: 'teenager', at: 0.53, row: true, say: 'Then a teenager.' },
      { person: 'adult', at: 0.71, row: true, say: 'Then an adult.' },
      { person: 'olderAdult', at: 0.9, row: true, say: 'And then an older adult.' },
      { touch: 'teenager', ask: 'Tap the teenager.', then: 'Yes! The teenager.' },
    ], end: 'Now you find more.', first: 'teenager' },

    changes: { beats: [
      { life: LIFE, start: 'baby', say: 'This line is my whole life.' },
      { slideTo: 'child', say: 'I grow, and grow.' },
      { prop: 'bone-child', at: [0.77, 0.32], h: 150, say: 'This is a child\u2019s bone.' },
      { prop: 'bone-adult', at: [0.9, 0.32], h: 300, say: 'My bones get longer.' },
      { clear: 'all' },
      { prop: 'teeth-child', at: [0.82, 0.3], h: 200, say: 'My baby teeth fall out.' },
      { swap: 'teeth-child', with: 'teeth-adult', say: 'Adult teeth grow in their place.' },
      { clear: 'all' },
      { slideTo: 'adult', say: 'Now I am an adult.' },
      { slideTo: 'olderAdult', ask: 'Slide me to the older adult.', then: 'Now I am old.' },
      { prop: 'hand-young', at: [0.77, 0.3], h: 250 },
      { swap: 'hand-young', with: 'hand-old', say: 'My skin gets wrinkles.' },
      { prop: 'muscle-strong', at: [0.89, 0.62], h: 120 },
      { swap: 'muscle-strong', with: 'muscle-weak', say: 'My muscles and bones often get weaker.' },
    ], end: 'Now you slide me.' },
  });

  /* ======================================================================
     MY HEART AND BLOOD (Year 6)
     ====================================================================== */
  add('heart', {
    myheart: { beats: [
      { enter: 'front' },
      { pose: 'chest', say: 'Put your hand on your chest.' },
      { move: 'Can you feel a beat?', hold: 2200 },
      { pose: 'rest' },
      { close: 'openChest', from: 'chest', say: 'Look inside my chest.' },
      { label: 'lungs', place: 'left', say: 'These are my lungs.' },
      { label: 'heart', say: 'My heart is between my lungs.' },
      { clear: true },
      { lift: 'heart', to: [0.9, 0.42], h: 330, say: 'My heart is a muscle.' },
      { act: 'beat', on: 'heart', say: 'It pumps blood all the time.' },
      { act: 'beat', on: 'heart', say: 'Even when I am asleep.' },
      { home: 'heart', ask: 'Put my heart back.', then: 'Yes! Between my lungs.' },
    ], end: 'Now you find it.', first: 'heart' },

    vessels: { beats: [
      { enter: 'front' },
      { become: 'bloodFig', which: 'body', say: 'My blood goes all round me, in tubes.' },
      { close: 'bloodLoop', from: 'chest', say: 'Here is my heart, and here is my body.' },
      { label: 'veins', say: 'Veins carry blood back to my heart.' },
      { label: 'arteries', say: 'Arteries carry blood away from my heart.' },
      { say: 'Red and blue are only a key.' },
      { say: 'Real blood is always red.' },
      { clear: true },
      { tap: 'arteries', ask: 'Tap an artery. It goes away from my heart.', then: 'Yes! An artery.' },
    ], end: 'Now you find more.', first: 'arteries' },

    carries: { beats: [
      { enter: 'bloodFig' },
      { say: 'My blood carries things to every part of me.' },
      { glow: 'smallIntestine', say: 'This is my small intestine.' },
      { prop: 'food-bit', out: 'smallIntestine', at: [0.7, 0.55], h: 130, say: 'Here my blood picks up tiny bits of food.' },
      { prop: 'water-drop', out: 'smallIntestine', at: [0.81, 0.55], h: 140, say: 'And water.' },
      { glow: 'lungs', say: 'These are my lungs.' },
      { prop: 'oxygen', out: 'lungs', at: [0.75, 0.32], h: 130, say: 'Here my blood picks up oxygen, from the air.' },
      { send: 'oxygen', to: 'head', h: 60, say: 'It takes them to my head.' },
      { send: 'food-bit', to: 'wrist', h: 60 },
      { send: 'water-drop', to: [0.52, 0.86], h: 60, say: 'And to my hands and my feet.' },
      { clear: 'all' },
      { tap: 'lungs', ask: 'Tap where my blood picks up oxygen.', then: 'Yes! In my lungs.' },
    ], end: 'Now you find more.', first: 'lungs' },

    journey: { beats: [
      { enter: 'bloodFig' },
      { close: 'bloodLoop', from: 'chest', say: 'Watch my blood go round.' },
      { journey: ['heart', 'arteries', 'bodyBox', 'veins', 'heart'], prop: 'blood-drop', size: 0.55, says: {
        arteries: 'My heart pumps it into my arteries.', bodyBox: 'They take it to my body.', veins: 'My veins bring it back.' } },
      { say: 'Back to my heart. Round and round!' },
      { clear: 'all' },
      { journey: ['heart', 'arteries', 'bodyBox', 'veins', 'heart'], prop: 'blood-drop', size: 0.55, tap: true, ask: 'Tap where my blood goes next.' },
    ], end: 'Round and round!' },

    pulse: { beats: [
      { enter: 'front' },
      { say: 'Each time my heart beats, I can feel it.' },
      { label: 'wrist', place: 'left', side: 'right', say: 'I can feel it in my wrist.' },
      { label: 'neck', say: 'And in my neck. It is called my pulse.' },
      { clear: true },
      { pose: 'pulse', say: 'Two fingers on my wrist. Like this.' },
      { move: 'Find your own pulse!', hold: 4200 },
      { pose: 'rest' },
      { aside: true },
      { prop: 'resting', at: [0.55, 0.45], tallAt: [0.29, 0.62], h: 420 },
      { prop: 'heart', at: [0.83, 0.42], tallAt: [0.73, 0.6], h: 260, say: 'I am resting. My heart beats slowly.' },
      { act: 'beat', on: 'heart' },
      { touch: 'resting', ask: 'Tap me, and I will run.', with: 'running' },
      { act: 'beat', on: 'heart', fast: true, say: 'I run, and my heart beats faster.' },
      { act: 'beat', on: 'heart', fast: true, say: 'My muscles need more oxygen.' },
    ], end: 'Now you have a go.' },
  });

  /* ======================================================================
     BREATHING (Year 6)
     ====================================================================== */
  add('breathing', {
    airway: { beats: [
      { enter: 'front' },
      { move: 'Breathe in, slowly.', hold: 2600 },
      { close: 'openChest', from: 'chest', say: 'Where does the air go?' },
      { label: 'nose', say: 'In through my nose.' },
      { label: 'windpipe', place: 'left', say: 'Down this tube. It is my windpipe.' },
      { label: 'lungs', say: 'And into my lungs.' },
      { clear: true },
      { breathe: 'lungs', say: 'My lungs fill with air.' },
      { journey: ['nose', 'windpipe', 'lungs'], prop: 'oxygen', size: 0.45, tap: true, ask: 'Tap where the air goes next.' },
    ], end: 'Now you move the air.' },
  });

  /* ======================================================================
     HOW I SEE (Year 6)
     ====================================================================== */
  add('senses', {
    see: { beats: [
      { enter: 'seeingDark', say: 'It is dark. I can\u2019t see the ball.' },
      { tap: 'lamp', ask: 'Tap the lamp.', becomes: 'seeing', then: 'Light! Now I can see.' },
      { journey: ['lamp', 'ball', 'eye'], prop: 'light', size: 0.7, says: {
        lamp: 'Light comes from the lamp.', ball: 'It goes in a straight line to the ball.', eye: 'It bounces off, into my eye.' } },
      { clear: 'all' },
      { journey: ['lamp', 'ball', 'eye'], prop: 'light', size: 0.7, tap: true, ask: 'Tap where the light goes next.' },
    ], end: 'Now I see the ball!' },

    pupil: { beats: [
      { enter: 'front' },
      { close: 'eyeBright', from: 'head' },
      { prop: 'lamp-on', at: [0.9, 0.125], h: 200, say: 'The light is bright.' },
      { label: 'pupil', say: 'My pupil is small.' },
      { clear: true },
      { swap: 'lamp-on', with: 'lamp-off', say: 'Now the light is dim.' },
      { turn: 'eyeDim', say: 'Look! My pupil is big.' },
      { say: 'It lets more light in.' },
      { touch: 'lamp-off', ask: 'Tap the lamp to make it bright.', with: 'lamp-on' },
      { turn: 'eyeBright', say: 'My pupil is small again.' },
    ], end: 'Now you change the light.' },
  });
})();
