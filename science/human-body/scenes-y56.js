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
      { enter: 'lifeSixEmpty', say: 'This is my whole life.' },
      { does: 'come-baby', say: 'First I am a baby.' },
      { does: 'come-toddler', say: 'Then a toddler. I learn to walk.' },
      { does: 'come-child', say: 'Then a child.' },
      { does: 'come-teenager', say: 'Then a teenager.' },
      { does: 'come-adult', say: 'Then an adult.' },
      { does: 'come-olderAdult', say: 'And then an older adult.' },
      { tap: 'teenager', ask: 'Tap the teenager.', then: 'Yes! The teenager.' }, { clear: true },
    ], end: 'Now you find more.', first: 'teenager' },

    // (the pictures for the next two are ages.js; the heights are real)
    fast: { beats: [
      { enter: 'doorMarks', say: 'Every birthday, I stand by the door.' }, { say: 'We make a mark.' },
      { pull: 'toOne', tag: 'pull', rest: false, ask: 'Pull the years to my first birthday.', then: 'One year old. Look how much!' },
      { pull: 'toTen', tag: 'pull', rest: false, ask: 'Pull the years on, to 10.', then: 'Now I grow a little each year.' },
      { pull: 'toTeen', tag: 'pull', rest: false, ask: 'Pull the years on, to 18.', then: 'As a teenager I grow quickly again.' },
      { pull: 'toEnd', tag: 'pull', rest: false, ask: 'Pull the years on, to 30.', then: 'I have stopped growing.' },
      { say: 'Everybody grows at their own speed.' },
    ], end: 'Now you look at the marks.' },

    changes: { beats: [
      { enter: 'lifeLens', say: 'Let\u2019s look closely.' },
      { does: 'teeth', say: 'Look at my teeth. I am a child.' },
      { pull: 'years', a: 2, z: 3, tag: 'pull', rest: false, ask: 'Pull the years on.', then: 'My adult teeth grow.' },
      { say: 'My body slowly changes into an adult\u2019s body.' },
      { does: 'to2' }, { does: 'arm', say: 'Look inside my arm. Here is a bone.' },
      { pull: 'years', a: 2, z: 4, tag: 'pull', rest: false, ask: 'Pull the years on. Look at the bone.', then: 'My bones get longer.' },
      { pull: 'years', a: 4, z: 5, tag: 'pull', rest: false, ask: 'Pull me on to old age.', then: 'Older muscles often get weaker.' },
      { does: 'to2' }, { does: 'hands', say: 'Now look at my hand.' },
      { pull: 'years', a: 2, z: 5, tag: 'pull', rest: false, ask: 'Pull the years, and look at my skin.', then: 'My skin gets wrinkles.' },
    ], end: 'Now you tell me what changes.', before: { 1: { beats: [
      { enter: 'lifeLens' }, { does: 'eye', say: 'Now look at my eye.' },
      { pull: 'years', a: 2, z: 5, tag: 'pull', rest: false, ask: 'Pull the years, and look at the colour.', then: 'My eyes are the same colour. I am still me.' },
    ], end: 'Now you tell me.' }, 2: { beats: [
      { enter: 'lifeLens' }, { does: 'arm' }, { does: 'to5', say: 'Older muscles often get weaker.' },
      { say: 'Walking and moving help them stay stronger.' },
    ], end: 'Now you tell me.' } } },
  });

  /* ======================================================================
     MY HEART AND BLOOD (Year 6)
     ====================================================================== */
  add('heart', {
    myheart: { beats: [
      { enter: 'front' },
      { pose: 'chest', say: 'Put your hand on your chest.' },
      { move: 'Can you feel a beat?' },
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

    // (the pictures for this one and for platetotoe are blood.js)
    carries: { beats: [
      { enter: 'bloodRide', say: 'My blood is always moving.' }, { say: 'It carries what my body needs.' },
      { pull: 'pump', tag: 'press', rest: false, ask: 'Press my heart.', then: 'My heart pushes it.' },
      { pull: 'toLungs', tag: 'push', rest: false, ask: 'Push the blood to my lungs.', then: 'Oxygen gets in here, from the air.' },
      { pull: 'toGut', tag: 'push', rest: false, ask: 'Push it to my small intestine.', then: 'Tiny bits of food and water get in here.' },
      { say: 'Only very small things go into my blood.' },
      { pull: 'toFoot', tag: 'push', rest: false, ask: 'Push the blood to my foot.', then: 'My toes use them.' },
      { enter: 'bloodMap' },
      { tap: 'lungs', ask: 'Tap where oxygen gets in.', then: 'Yes! In my lungs.' }, { clear: true },
    ], end: 'Now you find more.', first: 'lungs' },

    platetotoe: { beats: [
      { enter: 'plateTrip', say: 'How does my lunch reach my toe?' }, { say: 'Let\u2019s follow one bite.' },
      { pull: 'lead', tag: 'pull', rest: false, ask: 'Lead the bite down to my small intestine.', then: 'Chewed. Squeezed. Churned.' },
      { pull: 'dotsIn', tag: 'push', rest: false, ask: 'Push the tiny bits through the wall.', then: 'Now it is in my blood.' },
      { pull: 'pump', tag: 'press', rest: false, ask: 'Press my heart.', then: 'Down to my toe.' },
      { pull: 'toe', tag: 'lift', rest: false, ask: 'Lift my toe.', then: 'My lunch moves my toe!' },
      { enter: 'soupMap', say: 'After my stomach, food goes to my small intestine.' },
    ], end: 'Now you tell me what comes next.', first: 'smallIntestine', before: { 1: { beats: [
      { enter: 'plateMap', say: 'Water goes down the same way as food.' }, { does: 'foodIn', say: 'It gets into my blood at my intestines.' },
    ], end: 'Now you tell me.' }, 2: { beats: [
      { enter: 'plateMap', say: 'My muscles use the goodness last.' },
      { prop: 'toilet', off: [0, 0], at: [0.76, 0.5], tallAt: [0.76, 0.5], h: 300, say: 'Food I can\u2019t use goes out, at the toilet.' }, { clear: 'all' },
    ], end: 'Now you tell me.' } } },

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
      { move: 'Find your own pulse!' },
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
      { move: 'Breathe in, slowly.' },
      { close: 'openChest', from: 'chest', say: 'Where does the air go?' },
      { label: 'nose', say: 'In through my nose.' },
      { label: 'windpipe', place: 'left', say: 'Down this tube. It is my windpipe.' },
      { label: 'lungs', say: 'And into my lungs.' },
      { clear: true },
      { breathe: 'lungs', say: 'My lungs fill with air.' },
      { journey: ['nose', 'windpipe', 'lungs'], prop: 'oxygen', size: 0.45, tap: true, ask: 'Tap where the air goes next.' },
    ], end: 'Now you move the air.', before: { 2: { beats: [
      { enter: 'openChest', say: 'Air is in my lungs.' },
      { close: 'lungWindow', from: 'lungs', say: 'Here is my blood, next to my lungs.' },
      { does: 'oxHop', say: 'Oxygen goes from my lungs into my blood.' },
    ], end: 'Now you tell me.' } } },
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
