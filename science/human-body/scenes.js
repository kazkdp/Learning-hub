/* My Body – the scenes (scenes.js). Every line the figure says is here, in one list per chapter, so one voice
   can be recorded for all of them later (Kas, 21 Dec 2026: the browser voice for now). theatre.js plays them.

   A scene is { beats: [...], turn: 'what the figure says when it is the child's turn' }, keyed by stage id.
   Beats (one thing at a time):
     { enter: view }                      the figure arrives (front, back)
     { say }                              the figure speaks (12 words or fewer)
     { label: id | [ids], say, side, place, tag, on }   a pencil line and a paper tag to a part (side: the
                                          body's own left/right; place: put the tag left/right of the picture)
     { move: 'Wave your hands!' }         the figure asks the child to move: a moment to copy it
     { close: view, from: id, say }       a close-up lifts off the body at that part and glides across
     { back: id | true }                  the close-up goes back into the body
     { turn: view, which: 'body', say }   turn over (front to back, hand to palm)
     { prop, to: id, off: [x, y], say }   a paper prop glides to beside a part; { act: ring | bite | sniff | land | shine }
     { fix: id, tag, say }                a label's word changes
     { glow: id }, { clear: true | 'all' }, { pause: ms }, { pose: name }
   What a scene teaches is what the stage's questions ask (the same names and the same senses as atlas.js). */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};

  S.outside = {
    big: { beats: [
      { enter: 'front' },
      { say: 'Hello! This is my body.' },
      { label: 'head', say: 'This is my head.' },
      { label: 'arm', side: 'right', place: 'left', say: 'These are my arms.' },
      { label: 'hand', say: 'These are my hands.' },
      { move: 'Wave your hands!' },
      { label: 'tummy', place: 'left', say: 'This is my tummy.' },
      { label: 'leg', side: 'right', place: 'left', say: 'These are my legs.' },
      { label: 'foot', say: 'These are my feet.' },
      { move: 'Stamp your feet!' },
      { clear: true },
    ], turn: 'Now you find them. Your turn!' },

    face: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'Let\u2019s look closely at my face.' },
      { label: 'eye', say: 'These are my eyes.' },
      { label: 'nose', place: 'left', say: 'This is my nose.' },
      { label: 'mouth', say: 'This is my mouth.' },
      { label: 'ear', say: 'These are my ears.' },
      { move: 'Blink your eyes!' },
    ], turn: 'Now you find them. Your turn!' },

    name: { beats: [
      { enter: 'front' },
      { say: 'When a part glows, I say its name.' },
      { glow: 'leg', side: 'left' },
      { label: 'leg', side: 'left', glow: false, say: 'Leg!' },
      { clear: true },
      { glow: 'head' },
      { label: 'head', glow: false, say: 'Head!' },
      { clear: true },
    ], turn: 'Your turn. Say its name, then pick it.' },

    more: { beats: [
      { enter: 'front' },
      { label: 'neck', place: 'left', say: 'This is my neck.' },
      { label: 'shoulder', say: 'These are my shoulders.' },
      { label: 'elbow', say: 'These are my elbows.' },
      { move: 'Bend your elbows!' },
      { label: 'chest', place: 'left', say: 'This is my chest.' },
      { label: 'knee', say: 'These are my knees.' },
      { move: 'Bend your knees!' },
      { close: 'face', from: 'head' },
      { label: 'teeth', say: 'These are my teeth.' },
    ], turn: 'Now you find them. Your turn!' },

    senses: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'My body tells me about the world.' },
      { prop: 'lamp-off', to: 'eye', off: [1, -0.6] },
      { act: 'shine' },
      { label: 'eye', place: 'left', say: 'I see with my eyes.' },
      { clear: 'all' },
      { prop: 'bell', to: 'ear', off: [1, 0] },
      { act: 'ring', say: 'Ding! I hear with my ears.' },
      { label: 'ear', place: 'left' },
      { clear: 'all' },
      { prop: 'flower', to: 'nose', off: [1, 0.5] },
      { act: 'sniff', say: 'I smell with my nose.' },
      { label: 'nose', place: 'left' },
      { clear: 'all' },
      { prop: 'apple', to: 'mouth', off: [1, 0.3] },
      { act: 'bite', say: 'Yum! I taste with my tongue, in my mouth.' },
      { label: 'mouth', place: 'left' },
      { clear: 'all' },
      { back: 'head' },
      { prop: 'feather', to: 'hand', off: [1, 0] },
      { act: 'land', say: 'Soft! I feel with my hands.' },
      { label: 'hand', place: 'left', side: 'left' },
      { clear: 'all' },
    ], turn: 'Your turn. Which part helps?' },

    label: { beats: [
      { enter: 'front' },
      { say: 'Scientists put names on pictures, like this.' },
      { label: ['head', 'shoulder', 'elbow', 'hand', 'knee', 'foot'] },
      { say: 'Each name points to its part.' },
      { clear: true },
    ], turn: 'Now you put the names on. Your turn!' },

    handsfeet: { beats: [
      { enter: 'front' },
      { close: 'hand', from: 'hand', say: 'Let\u2019s look closely at my hand.' },
      { label: 'finger', say: 'These are my fingers.' },
      { label: 'thumb', say: 'This is my thumb.' },
      { label: 'nail', place: 'left', say: 'These are my nails.' },
      { label: 'knuckle', place: 'left', say: 'These are my knuckles.' },
      { label: 'wrist', say: 'This is my wrist.' },
      { move: 'Wiggle your fingers!' },
      { turn: 'palm', say: 'Now the other side.' },
      { label: 'palm', say: 'This is my palm.' },
      { back: 'hand' },
      { close: 'foot', from: 'foot', say: 'Now my foot.' },
      { label: 'toe', say: 'These are my toes.' },
      { label: 'toenail', say: 'These are my toenails.' },
      { label: 'heel', say: 'This is my heel.' },
      { label: 'ankle', say: 'This is my ankle.' },
      { label: 'sole', say: 'The sole is underneath.' },
      { move: 'Wiggle your toes!' },
    ], turn: 'Now you find them. Your turn!' },

    facesmall: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'More parts of my face.' },
      { label: 'forehead', say: 'This is my forehead.' },
      { label: 'eyebrow', place: 'left', say: 'These are my eyebrows.' },
      { label: 'eyelash', say: 'These are my eyelashes.' },
      { label: 'cheek', say: 'These are my cheeks.' },
      { label: 'lips', place: 'left', say: 'These are my lips.' },
      { label: 'chin', say: 'This is my chin.' },
      { move: 'Touch your chin!' },
    ], turn: 'Now you find them. Your turn!' },

    back: { beats: [
      { enter: 'front' },
      { say: 'Now I turn around.' },
      { turn: 'back', which: 'body' },
      { label: 'back', place: 'left', say: 'This is my back.' },
      { label: 'bottom', say: 'This is my bottom.' },
      { label: 'calf', say: 'These are my calves.' },
      { label: 'heel', place: 'left', side: 'left', say: 'These are my heels.' },
    ], turn: 'Now you find them. Your turn!' },

    every: { beats: [
      { enter: 'front' },
      { label: 'hip', say: 'These are my hips.' },
      { move: 'Put your hands on your hips!' },
      { label: 'thigh', place: 'left', say: 'These are my thighs.' },
      { label: 'shin', say: 'These are my shins.' },
      { label: 'ankle', place: 'left', say: 'These are my ankles.' },
      { label: 'wrist', say: 'These are my wrists.' },
    ], turn: 'Now you find them. Your turn!' },

    sides: { beats: [
      { enter: 'front' },
      { label: 'hand', side: 'left', tag: 'left hand', say: 'This is my left hand.' },
      { say: 'I face you, so it is on your right.' },
      { label: 'hand', side: 'right', tag: 'right hand', say: 'This is my right hand.' },
      { move: 'Hold up your own left hand!' },
      { clear: true },
      { say: 'Now I turn around.' },
      { turn: 'back', which: 'body' },
      { label: 'hand', side: 'left', tag: 'left hand', say: 'Now my left hand is on your left.' },
    ], turn: 'Your turn. Left or right?' },

    scenes: { beats: [
      { enter: 'front' },
      { close: 'face', from: 'head', say: 'Something happens. Which sense tells me?' },
      { prop: 'bell', to: 'ear', off: [1, 0] },
      { act: 'ring', say: 'The bell rings. I hear it.' },
      { clear: 'all' },
      { prop: 'apple', to: 'mouth', off: [1, 0.3] },
      { act: 'bite', say: 'The apple is sweet. I taste it.' },
      { clear: 'all' },
    ], turn: 'Your turn. Which sense tells you?' },

    missing: { beats: [
      { enter: 'front' },
      { label: ['head', 'elbow', 'knee'], say: 'Here are some names.' },
      { label: 'hand', tag: '?', say: 'Oh! One name is missing.' },
      { fix: 'hand', tag: 'hand', say: 'It is hand!' },
      { clear: true },
    ], turn: 'Your turn. Which word is missing?' },

    wrong: { beats: [
      { enter: 'front' },
      { label: ['head', 'knee'], say: 'Here are some names.' },
      { label: 'hand', tag: 'foot', say: 'Oops! Is this my foot?' },
      { fix: 'hand', tag: 'hand', say: 'No! It is my hand.' },
      { clear: true },
    ], turn: 'Your turn. Find the wrong one.' },
  };
})();
