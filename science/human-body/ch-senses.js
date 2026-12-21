/* My Body – chapter: seeing and hearing (ch-senses.js). 8 stages, Year 3 to KS3.
   (The five senses and their body parts are in "the outside of my body", Year 1.)
   Year 3 (Light): "recognise that they need light in order to see things". Year 6 (Light): "objects are seen
   because they give out or reflect light into the eye"; "light appears to travel in straight lines".
   Year 4 (Sound): "sounds are made by something vibrating"; "vibrations from sounds travel through a medium to the
   ear"; "sounds get fainter as the distance from the sound source increases".
   KS3 (Light and Sound): "the human eye", "light focused by a lens onto the retina", "the human ear: eardrum and
   inner ear", "auditory range of humans and animals".
   Body only (Kas, 21 Dec 2026): nothing on looking after eyes or ears; that is taught elsewhere in the hub.
   Stage ids never change (kit/curriculum.js "science/human-body/senses.html").
   Pictures: 'eye' / 'eyeBright' / 'eyeDim' (one eye, big), 'seeing' (lamp, ball, face), 'eyeSection',
   'earSection'. */
(function () {
  'use strict';

  const EYE = ['eye'];
  const PUP = ['eyeBright', 'eyeDim'];
  const OUT = ['pupil', 'iris', 'eyelid', 'eyebrow', 'eyeWhite'];
  const SEE = ['seeing'];
  const ES = ['eyeSection'];
  const EAR = ['earSection'];
  const EYE_IN = ['cornea', 'iris', 'pupil', 'lens', 'retina', 'opticNerve'];
  const EAR_IN = ['outerEar', 'earCanal', 'eardrum', 'earBones', 'cochlea', 'hearingNerve'];
  const NO_LIGHT = { light: false };

  const STAGES = [
    { id: 'myeye', name: 'Your eye', short: 'The eye', band: 'y3', skill: 'The eye',
      line: 'Look at an eye up close. The black circle in the middle is the pupil. The coloured ring round it is the iris. The white part is the white of the eye. The skin that closes over the eye is the eyelid. The line of hair above the eye is the eyebrow.',
      steps: [
        { note: '2 parts glow, far apart', mix: [{ k: 'tap', pool: ['pupil', 'iris', 'eyebrow'], n: 2, far: true, views: EYE }] },
        { note: '3 parts glow', mix: [{ k: 'tap', pool: OUT, n: 3, views: EYE }, { k: 'label', pool: ['pupil', 'iris', 'eyebrow'], n: 3, guide: true, views: EYE }] },
        { note: '5 labels; name it', mix: [{ k: 'label', pool: OUT, n: 5, views: EYE }, { k: 'name', pool: OUT, n: 3, views: EYE }] },
      ] },
    { id: 'hear', name: 'How you hear', short: 'Hearing', band: 'y4', skill: 'How we hear',
      line: 'A sound is made when something vibrates (shakes very fast). The vibrations travel through the air into your ear. The outer ear is the part of the ear you can see. The ear canal takes them to the eardrum.',
      steps: [
        { note: 'Sounds and the ear', mix: [{ k: 'choose', bank: 'hear', n: 2 }, { k: 'tap', pool: ['outerEar', 'earCanal', 'eardrum'], n: 2, views: EAR }] },
        { note: '3 labels; the sound\u2019s journey', mix: [{ k: 'label', pool: ['outerEar', 'earCanal', 'eardrum'], n: 3, guide: true, views: EAR }, { k: 'order', path: ['outerEar', 'earCanal', 'eardrum'], n: 3, thing: 'sound', views: EAR }, { k: 'choose', bank: 'hear', n: 2 }] },
      ] },
    { id: 'see', name: 'How you see', short: 'Seeing', band: 'y6', skill: 'How we see',
      line: 'You need light to see. Light comes from a lamp or the Sun. It travels in straight lines. It bounces off things and goes into your eye, and then you see them.',
      steps: [
        { note: 'You need light', mix: [{ k: 'choose', bank: 'see', n: 2 }] },
        { note: 'The light\u2019s journey', mix: [{ k: 'order', path: ['lamp', 'ball', 'eye'], n: 3, thing: 'light', views: SEE }, { k: 'choose', bank: 'see', n: 3 }] },
      ] },
    { id: 'pupil', name: 'Bright and dim', short: 'Pupils', band: 'y6', skill: 'The pupil',
      line: 'The pupil is a hole that lets light into the eye. In bright light, the pupil gets small. In dim light, it gets big, to let more light in. The iris makes it bigger or smaller.',
      steps: [
        { note: 'Big pupil, small pupil', mix: [{ k: 'choose', bank: 'pupil', n: 2 }, { k: 'tap', pool: ['pupil', 'iris'], n: 2, views: PUP }] },
        { note: 'Why?', mix: [{ k: 'choose', bank: 'pupil', n: 3 }, { k: 'job', pool: ['pupil', 'iris', 'eyelid'], n: 3, views: EYE }] },
      ] },
    // ---------- KS3 ----------
    { id: 'eyeInside', name: 'Inside the eye', short: 'Inside the eye', band: 'y8', skill: 'The parts of the eye', noJump: true, fluent: true,
      line: 'Light goes in through the cornea and the pupil. The lens bends it to make a sharp picture on the retina, at the back. The optic nerve takes the messages to the brain.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: ['lens', 'retina', 'cornea'], n: 2, views: ES }] },
        { note: '4 labels, with faint guides', mix: [{ k: 'label', pool: ['cornea', 'lens', 'retina', 'opticNerve'], n: 4, guide: true, views: ES }] },
        { note: '5 labels; their jobs', mix: [{ k: 'label', pool: EYE_IN, n: 5, views: ES }, { k: 'job', pool: ['cornea', 'lens', 'retina', 'opticNerve'], n: 3, views: ES }] },
        { note: 'The light\u2019s journey through the eye', mix: [{ k: 'order', path: ['cornea', 'pupil', 'lens', 'retina'], n: 4, thing: 'light', views: ES }, { k: 'choose', bank: 'eyeIn', n: 2 }] },
      ] },
    { id: 'earInside', name: 'Inside the ear', short: 'Inside the ear', band: 'y8', skill: 'The parts of the ear', noJump: true,
      line: 'The eardrum vibrates. Three tiny ear bones pass the vibrations to the cochlea. The cochlea turns them into messages, and the hearing nerve takes them to the brain.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: ['earBones', 'cochlea', 'eardrum'], n: 2, views: EAR }] },
        { note: '4 labels, with faint guides', mix: [{ k: 'label', pool: ['eardrum', 'earBones', 'cochlea', 'hearingNerve'], n: 4, guide: true, views: EAR }] },
        { note: '5 labels; their jobs', mix: [{ k: 'label', pool: EAR_IN, n: 5, views: EAR }, { k: 'job', pool: ['earCanal', 'eardrum', 'earBones', 'cochlea'], n: 3, views: EAR }] },
        { note: 'The sound\u2019s journey: 5 steps', mix: [{ k: 'order', path: ['outerEar', 'earCanal', 'eardrum', 'earBones', 'cochlea'], n: 5, thing: 'sound', views: EAR }, { k: 'jobTap', pool: ['eardrum', 'earBones', 'cochlea'], n: 3, views: EAR }] },
      ] },
    { id: 'range', name: 'High and low sounds', short: 'Hearing range', band: 'y8', skill: 'Auditory range', same: true,
      line: 'How high or low a sound is, is called its pitch. It is measured in hertz. People can hear from about 20 to 20,000 hertz. Some animals, like bats and dogs, can hear much higher sounds than people.',
      steps: [
        { note: 'Hertz and hearing ranges', mix: [{ k: 'choose', bank: 'range', n: 3 }] },
      ] },
    { id: 'check', name: 'Seeing and hearing: check', short: 'Check', band: 'y8', skill: 'Seeing and hearing: everything', fluent: true,
      line: 'Use everything you know about the eye and the ear.',
      steps: [
        { note: 'Missing or wrong label', mix: [{ k: 'missing', pool: EYE_IN, n: 5, views: ES }, { k: 'wrong', pool: EAR_IN, n: 5, views: EAR }, { k: 'choose', bank: 'eyeIn', n: 2 }] },
        { note: 'Everything', mix: [{ k: 'missing', pool: EAR_IN, n: 5, views: EAR }, { k: 'wrong', pool: EYE_IN, n: 5, views: ES }, { k: 'choose', bank: 'range', n: 2 }, { k: 'choose', bank: 'pupil', n: 2 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    noLight: O('No. You need light to see.'), seeDark: O('Yes. Eyes can see in the dark.'),
    straight: O('in straight lines'), curly: O('in curly lines'), corners: O('round corners'),
    bounces: O('It bounces off the ball, into your eye.'), stops: O('It goes inside the ball and stays there.'),
    bright: O('in bright light'), dim: O('in dim light'),
    moreLight: O('to let more light in'), keepWarm: O('to keep the eye warm'), seeColours: O('to make the colours brighter'),
    vibrates: O('Something vibrates (shakes very fast).'), cold: O('Something gets very cold and hard.'), colour: O('Something changes to a new colour.'),
    throughAir: O('The vibrations travel through the air.'), jumps: O('The drum jumps into your ear.'), light: O('The light carries it.'),
    quieter: O('It sounds quieter.'), louder: O('It sounds louder.'), sameSound: O('It sounds the same.'),
    sharp: O('It bends the light to make a sharp picture.'), wet: O('It keeps the front of the eye wet.'), decides: O('It chooses what colour things are.'),
    hertz: O('hertz'), newtons: O('newtons'), metres: O('metres'),
    bat: O('a bat', '\uD83E\uDD87'), goldfish: O('a goldfish', '\uD83D\uDC20'),
    range: O('20 to 20,000 hertz'), tooLow: O('1 to 10 hertz'), tooHigh: O('1 million to 2 million hertz'),
    stillSound: O('Yes. Something is still vibrating.'), notSound: O('No. It is not a sound any more.'),
  };
  const BANKS = {
    see: [
      { q: 'The room is dark. There is no light at all. Can you see the ball?', view: 'seeing', art: NO_LIGHT, a: 'noLight', opts: ['noLight', 'seeDark'] },
      { q: 'Where does the light start?', view: 'seeing', a: 'lamp', opts: ['lamp', 'ball', 'eye'] },
      { q: 'The light from the lamp hits the ball. What happens next?', view: 'seeing', a: 'bounces', opts: ['bounces', 'stops'] },
      { q: 'How does light travel?', view: 'seeing', a: 'straight', opts: ['straight', 'curly', 'corners'] },
    ],
    pupil: [
      { q: 'Look at the pupil. It is very small. Is this eye in bright light or in dim light?', view: 'eyeBright', a: 'bright', opts: ['bright', 'dim'] },
      { q: 'Look at the pupil. It is very big. Is this eye in bright light or in dim light?', view: 'eyeDim', a: 'dim', opts: ['dim', 'bright'] },
      { q: 'Why does the pupil get bigger in dim light?', view: 'eyeDim', a: 'moreLight', opts: ['moreLight', 'keepWarm', 'seeColours'] },
      { q: 'Which part makes the pupil bigger or smaller?', view: 'eye', a: 'iris', opts: ['iris', 'eyelid', 'eyebrow'] },
    ],
    hear: [
      { q: 'How is a sound made?', pic: '\uD83E\uDD41', a: 'vibrates', opts: ['vibrates', 'cold', 'colour'] },
      { q: 'How does the sound of a drum get to your ear?', pic: '\uD83E\uDD41', a: 'throughAir', opts: ['throughAir', 'jumps', 'light'] },
      { q: 'You walk further away from the drum. What happens to the sound?', pic: '\uD83E\uDD41', a: 'quieter', opts: ['quieter', 'louder', 'sameSound'] },
    ],
    eyeIn: [
      { q: 'Where is the sharp picture made, at the back of the eye?', view: 'eyeSection', a: 'retina', opts: ['retina', 'lens', 'cornea'] },
      { q: 'What does the lens do?', view: 'eyeSection', glow: ['lens'], a: 'sharp', opts: ['sharp', 'wet', 'decides'] },
      { q: 'The retina sends messages to the brain. Which part carries them?', view: 'eyeSection', a: 'opticNerve', opts: ['opticNerve', 'lens', 'iris'] },
    ],
    range: [
      { q: 'Pitch (how high or low a sound is) is measured in…', pic: '\uD83C\uDFB5', a: 'hertz', opts: ['hertz', 'newtons', 'metres'] },
      { q: 'Which animal can hear very high sounds that people cannot hear?', pic: '\uD83D\uDC42', a: 'bat', opts: ['bat', 'goldfish'] },
      { q: 'People can hear sounds from about…', pic: '\uD83D\uDC42', a: 'range', opts: ['range', 'tooLow', 'tooHigh'] },
      { q: 'A dog can hear a whistle that you cannot hear. Is it still a sound?', pic: '\uD83D\uDC15', a: 'stillSound', opts: ['stillSound', 'notSound'] },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.senses = {
    id: 'senses', title: 'Seeing and hearing', short: 'Senses', emoji: '\uD83D\uDC41\uFE0F', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Eye and ear expert', expertLine: 'You know the parts of the eye and the ear, and how light and sound get to them.' },
  };
})();
