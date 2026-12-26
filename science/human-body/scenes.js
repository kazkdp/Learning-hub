/* My Body – the scenes (scenes.js). Every line the figure says is here, in one list per chapter, so one voice
   can be recorded for all of them later (Kas, 21 Dec 2026: the browser voice for now). theatre.js plays them.

   A scene is { beats: [...], keyed by stage id, and
     end:   what the figure says after his turn in the scene ("Yes! Now you find them.")
     turn:  for a scene with no turn of his own: said with the chime at the end
     first: what the first question afterwards is about: the last thing he saw (a part, or a sense) }
   Beats (one thing at a time):
     { enter: view }                      the figure arrives (front, back)
     { say }                              the figure speaks (12 words or fewer)
     { label: id | [ids], say, side, place, tag, on }   a pencil line and a paper tag to a part (side: the
                                          body's own left/right; place: put the tag left/right of the picture)
     { move: 'Wave your hands!' }         the figure asks the child to move his own body; then a big key, "I did it". No timer
     { enter: 'me' }                      the paper person that can move (person.js); 'kid' is the child
     { guest: 'kidFace', set, say }        somebody else's picture comes in on its own card (set: the numbers it starts with)
     { does: 'nod', who }                 with a label, a move or a line: the person does it (BodyPerson.MOVES)
     { close: view, from: id, say }       a close-up lifts off the body and glides across; a pencil ring stays where it came from
                                             (BodyArt.where), so he always knows what it is (Kas)
     { prop: name, out: id }                 an organ on its own comes out of that part (or out of a thing on the page)
     { enter: view, out: [things] }          the picture comes out of those things
     { back: id | true }                  the close-up goes back into the body
     { turn: view, which: 'body', say }   turn over (front to back, hand to palm)
     { prop, to: id, off: [x, y], flip, say }   a paper prop (flip: mirrored) glides to beside a part; { act: ring | bite | sniff | land | shine }
     { stand: [across, size], tall }     the figure stands somewhere else, or smaller, on the same ground
     { fix: id, tag, say }                a label's word changes
     { person: name, at: 0 to 1, say }    a person walks on to that place on the page, or moves to it
     { air: [ids], say }                  a pencil arrow for the air, through those parts
     { glow: id }, { clear: true | 'all' }, { pause: ms }, { pose: name }
   His turn (with ask: the words on the amber card; then: what the figure says after):
     { tap: id, side }, { touch: prop, act, at }, { words: [..], answer }, { tapTag: id }, { dragTag: id },
     { putBack: id, say }, { journey: [ids], tap: true }
   His hand moves it, with a paper tag and the paper hand showing the way once (hands.js; more in theatre.js):
     { pull: 'armUp', tag: 'lift', ask, then }        the person: BodyPerson.PULLS
     { slide: thing, to: place, tag, ask, then }, { twist: thing, to: degrees, tag, ask, then }     things on the page
     { brush: thing, on: part or thing, rub: thing, tag, ask, then }                                 over a place, stroke by stroke (own: 'comb': the figure's own way of changing where he has been; putAway: the tool goes)
     { dragTag: id, word, tie: true, does, who, start }    a word he hangs on one of several people ('three'), who then moves
   Moves added for Years 3 and 4 (scenes-y34.js):
     { become: view, which: 'body' }      the figure (or close-up) turns into another picture of itself: its skeleton
                                          shows, its arm bends. { tap: id, becomes: view }: he does it by tapping
     { lift: id, to, h }, { home: id }    a part lifts out of the picture, and goes back (with ask: he drags it back)
     { send: name, to, h, front }         a thing on the page glides to a place ([x, y], a part, or another thing)
     { touch: name, over: name, h }       he taps a thing and it glides over another
     { shake: id } { squeeze: id }        a part of the picture shakes, or squeezes
     { act, on: name }                    beat, grind, tear, knock, wiggle: what a loose thing does; { swap: name, with }
     { zones: [[id, words]] }, { sort: name, zone: id }   paper mats, and a thing put on one (with ask: he drags it)
   With watch: true as well, Ollie shows it first (say: his line, about himself), and then it is the child's turn with the
   same one. Only when he has not met that way of answering; after that the beat is left out (theatre.js).
   What a scene teaches is what the stage's questions ask, in the same order (Kas's lesson plan). */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};

  S.outside = {
    big: { beats: [
      { enter: 'me' },
      { say: 'Hello! This is my body.' },
      { label: 'head', does: 'nod', say: 'This is my head.' },
      { clear: true },
      { label: 'arm', does: 'lift', side: 'right', place: 'left', say: 'These are my arms.' },
      { clear: true },
      { label: 'hand', does: 'hands', say: 'These are my hands.' },
      { clear: true },
      { label: 'tummy', place: 'left', say: 'This is my tummy.' },
      { clear: true },
      { label: 'leg', does: 'legs', side: 'right', place: 'left', say: 'These are my legs.' },
      { label: 'foot', say: 'These are my feet.' },
      { clear: true },
      { pull: 'armUp', tag: 'lift', ask: 'Lift my arm.', then: 'My arm goes up!' },
      { pull: 'headTip', tag: 'move', ask: 'Move my head.', then: 'My head moves.' },
      { pull: 'footOut', tag: 'stamp', ask: 'Pull my foot, then let go.', then: 'Stamp! My foot.' },
      { move: 'Now you. Put your arms up.', does: 'lift' },
    ], end: 'Now you find more.', first: 'foot' },

    face: { beats: [
      { enter: 'me' },
      { close: 'myFace', from: 'head', say: 'Let’s look closely at my face.' },
      { label: 'eye', does: 'blink', say: 'These are my eyes.' },
      { label: 'nose', does: 'nose', place: 'left', say: 'This is my nose.' },
      { label: 'mouth', does: 'open', say: 'This is my mouth.' },
      { label: 'ear', does: 'ears', say: 'These are my ears.' },
      { clear: true },
      { pull: 'eyelids', tag: 'pull', ask: 'Pull my eyes shut.', then: 'My eyes close.' },
      { pull: 'chin', tag: 'pull', ask: 'Pull my chin down.', then: 'My mouth opens wide.' },
      { move: 'Now you. Shut your eyes, then open them.', does: 'shut' },
      { guest: 'kidFace', set: { messy: 1 }, say: 'I have no hair on my head. This child has hair.' },
      { label: 'hair', place: 'left' },
      { clear: true },
      { prop: 'hairbrush', to: 'hair', off: [1.3, 0.2], h: 210 },
      { brush: 'hairbrush', on: 'hair', own: 'comb', w: 380, h: 150, r: 95, need: 0.6, putAway: true, tag: 'brush', ask: 'Brush the child’s hair.', then: 'Now the hair is smooth.' },
    ], end: 'Now you find more.', first: 'ear' },

    name: { beats: [
      { enter: 'three' },
      { does: 'wave', who: 'me', say: 'This is my hand.' },
      { does: 'wave', who: 'babe', say: 'This is a baby’s hand. It is small.' },
      { does: 'wave', who: 'elder', say: 'This is an older person’s hand. It has wrinkles.' },
      { say: 'They are all hands.' },
      { dragTag: 'hand', word: 'hand', does: 'wave', who: 'me', tie: true, start: [[0.94, 0.36], [0.8, 0.25]], ask: 'Hang the word on my hand.', then: 'This is a hand.' },
      { dragTag: 'handBabe', word: 'hand', does: 'wave', who: 'babe', tie: true, start: [[0.94, 0.36], [0.8, 0.25]], ask: 'Hang it on the baby’s hand.', then: 'This is a hand too.' },
      { dragTag: 'handElder', word: 'hand', does: 'wave', who: 'elder', tie: true, start: [[0.94, 0.36], [0.8, 0.25]], ask: 'Hang it on the older person’s hand.', then: 'This is a hand too.' },
      { does: 'wave', who: 'all', say: 'Big or small, they are all hands.' },
    ], end: 'Now you name more.', first: 'hand' },

    useit: { beats: [
      { enter: 'me' },
      { stand: [0.5, 0.86] },   // room to jump: the head stays on the page
      { does: 'punt', say: 'My foot kicks.' },
      { does: 'clap', say: 'My hands clap.' },
      { does: 'jump', say: 'My legs jump.' },
      { does: 'eat', say: 'My mouth eats.' },
      { does: 'wave', say: 'My hand waves.' },
      { does: 'hug', say: 'My arms hug.' },
      { become: 'side', which: 'body' },
      { pull: 'kickBall', tag: 'pull', ask: 'Pull my foot back, then let go.', then: 'My foot kicks the ball.' },
      { become: 'me', which: 'body' },
      { stand: [0.5, 0.86] },
      { pull: 'handsIn', tag: 'push', ask: 'Push my hands together.', then: 'My hands clap.' },
      { pull: 'down', tag: 'pull', ask: 'Pull me down, then let go.', then: 'My legs jump!' },
      { move: 'Now you. Clap your hands.', does: 'clap' },
    ], end: 'Now you find more.', first: 'leg' },

    more: { beats: [
      { enter: 'me' },
      { say: 'Some parts of me bend.' },
      { label: 'elbow', does: 'elbows', say: 'This is my elbow. It bends my arm.' },
      { clear: true },
      { label: 'knee', does: 'knees', say: 'This is my knee. It bends my leg.' },
      { clear: true },
      { label: 'neck', does: 'tip', place: 'left', say: 'This is my neck. It moves my head.' },
      { clear: true },
      { label: 'shoulder', does: 'swing', side: 'right', place: 'left', say: 'This is my shoulder. It moves my whole arm.' },
      { clear: true },
      { label: 'chest', place: 'left', say: 'This is my chest. It does not bend.' },
      { become: 'side', which: 'body' },
      { pull: 'bendArm', tag: 'bend', ask: 'Pull my hand to my shoulder.', then: 'My elbow bends.' },
      { pull: 'bendLeg', tag: 'bend', ask: 'Pull my heel back.', then: 'My knee bends.' },
      { stand: [0.42, 0.7], tall: [0.5, 0.72] },
      { pull: 'swingArm', tag: 'swing', ask: 'Swing my whole arm round.', then: 'My shoulder moves my whole arm.' },
      { stand: [0.5, 1] },
      { become: 'me', which: 'body' },
      { pull: 'headTip', tag: 'tip', ask: 'Tip my head.', then: 'My neck bends.' },
      { move: 'Now you. Bend your elbows.', does: 'elbows' },
    ], end: 'Now you find more.', first: 'neck' },

    handsfeet: { beats: [
      { enter: 'me' },
      { close: 'myHand', from: 'hand', say: 'This is my hand.' },
      { label: 'finger', say: 'These are my fingers.' },
      { label: 'thumb', say: 'This is my thumb.' },
      { turn: 'myPalm', say: 'I turn my hand over.' },
      { label: 'palm', say: 'This is my palm.' },
      { turn: 'myHand' },
      { label: 'nail', place: 'left', say: 'These are my nails. They protect my fingertips.' },
      { clear: true },
      { label: 'wrist', does: 'bend', say: 'My wrist bends my hand.' },
      { clear: true },
      { close: 'grip', from: 'hand', say: 'Here is a cup.' },
      { pull: 'liftCup', tag: 'lift', rest: false, ask: 'My thumb is tucked in. Lift the cup.', then: 'No thumb. It slips!' },
      { does: 'down' },
      { pull: 'thumbRound', tag: 'round', rest: false, ask: 'Pull my thumb round the cup.', then: 'My thumb holds on.' },
      { pull: 'liftHeld', tag: 'lift', rest: false, ask: 'Lift the cup again.', then: 'Now I can lift it.' },
      { clear: true },
      { close: 'myHand', from: 'hand' },
      { pull: 'turnOver', tag: 'turn', ask: 'Turn my hand over.', then: 'This side is my palm.' },
      { move: 'Now you. Pick something up, and look at your thumb.' },
    ], end: 'Now you find more.', first: 'thumb' },

    feet: { beats: [
      { enter: 'side' },
      { close: 'myFoot', from: 'foot', say: 'This is my foot.' },
      { label: 'heel', say: 'My heel is at the back.' },
      { label: 'toe', dx: -120, say: 'My toes are at the front.' },
      { clear: true },
      { label: 'ankle', does: 'flex', say: 'My ankle bends my foot.' },
      { label: 'sole', say: 'The sole is underneath.' },
      { clear: true },
      { pull: 'footDown', tag: 'step', rest: false, ask: 'Pull my foot forward, and down.', then: 'My heel lands first.' },
      { pull: 'footPush', tag: 'push', ask: 'Now pull my heel up.', then: 'My toes push me on.' },
      { clear: true },
      { back: 'foot' },
      { stand: [0.3, 1], tall: [0.3, 0.9] },
      { pull: 'walk', tag: 'walk', rest: false, ask: 'Pull me along. Three more steps.', then: 'I am walking!' },
      { move: 'Now you. Take one slow step.' },
    ], end: 'Now you find more.', first: 'heel' },

    label: { beats: [
      { enter: 'me' },
      { say: 'A science book puts names on pictures.' },
      { label: ['shoulder', 'elbow', 'hand', 'knee', 'foot'] },
      { say: 'Each name points to its part.' },
      { clear: true },
      { dragTag: 'knee', watch: true, say: 'I drag the name to the knee.', ask: 'Drag the name to my knee.', then: 'Yes! Knee.' },
      { clear: true },
      { dragTag: 'head', ask: 'Drag the name to my head.', then: 'Yes! Head.' },
      { clear: true },
    ], end: 'Now you put the names on.' },

    senses: { beats: [
      { enter: 'me' },
      { close: 'senseSee', from: 'head' },
      { label: 'eye', does: 'blinkNow', say: 'I see with my eyes.' },
      { label: 'ear', does: 'earsNow', say: 'I hear with my ears.' },
      { clear: true },
      { pull: 'lids', tag: 'pull', rest: false, ask: 'Pull my eyes shut.', then: 'My eyes are shut. I can’t see.' },
      { pull: 'lidsOpen', tag: 'open', rest: false, ask: 'Now let them open.', then: 'Now I see the ball.' },
      { does: 'toBell' },
      { pull: 'ribbon', tag: 'ring', ask: 'Pull the ribbon, then let go.', then: 'I hear the bell.' },
      { does: 'handsUp' },
      { pull: 'cover', tag: 'push', rest: false, ask: 'Push my hands over my ears.', then: 'My ears are covered.' },
      { pull: 'ribbon', tag: 'ring', ask: 'Ring the bell again.', then: 'It is quiet.' },
      { does: 'handsOff' },
      { move: 'Now you. Cover your ears, then let go.', does: 'cover' },
    ], end: 'Now you find more.', first: 'ear' },

    smelltaste: { beats: [
      { enter: 'me' },
      { close: 'sensePot', from: 'head' },
      { label: 'nose', does: 'noseNow', say: 'I smell with my nose.' },
      { become: 'senseTongueOnly' },
      { label: 'tongue', say: 'I taste with my tongue.' },
      { become: 'sensePot' },
      { pull: 'lidUp', tag: 'lift', rest: false, ask: 'Lift the lid.', then: 'Mmm. I smell soup.' },
      { pull: 'lidBack', tag: 'put back', rest: false, ask: 'Put the lid back.', then: 'Now I can’t smell it.' },
      { become: 'senseTongueOnly' },
      { pull: 'taste', food: 'strawberry', tag: 'taste', ask: 'Bring the strawberry to my tongue.', then: 'It is sweet.' },
      { does: 'tongueOut' },
      { pull: 'taste', food: 'lemon', tag: 'taste', ask: 'Now the lemon.', then: 'It is sour!' },
      { does: 'tongueOut' },
      { pull: 'taste', food: 'crisps', tag: 'taste', ask: 'Now a crisp.', then: 'It is salty.' },
    ], end: 'Now you find more.', first: 'tongue' },

    skin: { beats: [
      { enter: 'me' },
      { does: 'armFelt', say: 'I feel with my skin.' },
      { does: 'allFelt', say: 'My skin covers all of me.' },
      { prop: 'feather', at: [0.7, 0.42], h: 150 },
      { brush: 'feather', on: 'arm', own: 'feel', does: 'armMoves', w: 70, h: 170, r: 56, need: 0.6, tag: 'brush', ask: 'Brush the feather on my arm.', then: 'Soft! My arm feels it.' },
      { brush: 'feather', on: 'foot', own: 'feel', does: 'footMoves', w: 110, h: 60, r: 56, need: 0.6, tag: 'brush', ask: 'Now brush my foot.', then: 'My foot feels it too.' },
      { brush: 'feather', on: 'tummy', own: 'feel', does: 'nod', w: 130, h: 80, r: 56, need: 0.6, tag: 'brush', ask: 'Now brush my tummy.', then: 'My tummy feels it too.' },
      { brush: 'feather', on: 'cheek', own: 'feel', does: 'cheekMoves', w: 70, h: 40, r: 50, need: 0.6, putAway: true, tag: 'brush', ask: 'Now brush my cheek.', then: 'My cheek feels it too.' },
      { close: 'feelHand', from: 'hand', say: 'Now my hand.' },
      { pull: 'touch', thing: 'ice', tag: 'touch', ask: 'Touch the ice to my hand.', then: 'Cold!' },
      { pull: 'touch', thing: 'stone', tag: 'touch', ask: 'Touch the stone to my hand.', then: 'Hard.' },
      { pull: 'touch', thing: 'bark', tag: 'touch', body: 'no', ask: 'Touch the bark to my hand.', then: 'Rough. I don’t like that one. I can stop.' },
    ], end: 'Now you find more.' },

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
      { clear: true },
      { tap: 'chin', ask: 'Tap my chin.', then: 'Yes! My chin.' },
    ], end: 'Now you find more.', first: 'chin' },

    back: { beats: [
      { enter: 'front' },
      { say: 'Now I turn around.' },
      { turn: 'back', which: 'body' },
      { label: 'bottom', say: 'This is my bottom.' },
      { label: 'calf', say: 'These are my calves.' },
      { label: 'heel', place: 'left', side: 'left', say: 'These are my heels.' },
      { label: 'back', place: 'left', say: 'This is my back.' },
      { clear: true },
      { tap: 'back', ask: 'Tap my back.', then: 'Yes! My back.' },
    ], end: 'Now you find more.', first: 'back' },

    every: { beats: [
      { enter: 'front' },
      { label: 'thigh', place: 'left', say: 'These are my thighs.' },
      { label: 'shin', say: 'These are my shins.' },
      { label: 'ankle', place: 'left', say: 'These are my ankles.' },
      { label: 'wrist', say: 'These are my wrists.' },
      { label: 'hip', place: 'left', say: 'These are my hips.' },
      { move: 'Put your hands on your hips!' },
      { clear: true },
      { tap: 'hip', ask: 'Tap my hips.', then: 'Yes! My hips.' },
    ], end: 'Now you find more.', first: 'hip' },

    sides: { beats: [
      { enter: 'front' },
      { say: 'I turn around, so we face the same way.' },
      { turn: 'back', which: 'body' },
      { label: 'hand', side: 'left', tag: 'left hand', say: 'This is my left hand.' },
      { move: 'Hold up your left hand!' },
      { label: 'hand', side: 'right', tag: 'right hand', say: 'This is my right hand.' },
      { move: 'Hold up your right hand!' },
      { tap: 'foot', side: 'left', ask: 'Tap my left foot.', then: 'Yes! My left foot.' },
      { clear: true },
      { tap: 'foot', side: 'right', ask: 'Tap my right foot.', then: 'Yes! My right foot.' },
    ], end: 'Now you find more.', first: 'foot', firstSide: 'right' },

    scenes: { beats: [
      { enter: 'me' },
      { close: 'boxShut', from: 'head', say: 'What is in my box?' },
      { say: 'It is shut, so I can’t see.' },
      { does: 'boxRing', say: 'I can listen.' },
      { label: 'ear', does: 'earsNow', say: 'My ears tell me. It is a bell!' },
      { clear: true },
      { pull: 'shakeBox', tag: 'shake', ask: 'Shake the box.', then: 'Something rings.' },
      { pull: 'handIn', tag: 'put in', ask: 'Put my hand in the hole.', then: 'It is hard and cold.' },
      { pull: 'lidOff', tag: 'open', rest: false, ask: 'Open the lid.', then: 'Now I see it. A bell!' },
    ], end: 'Now you tell me which part.' },

    missing: { beats: [
      { enter: 'front' },
      { label: ['shoulder', 'elbow', 'knee'], say: 'Here are some names.' },
      { label: 'hand', tag: '?', say: 'Oh! One name is missing.' },
      { words: ['hand', 'neck'], answer: 'hand', watch: true, say: 'I pick the missing name.', ask: 'Which word is missing?' },
      { fix: 'hand', tag: 'hand', say: 'Hand!' },
      { clear: true },
      { label: ['shoulder', 'hand', 'knee'], glow: false },
      { label: 'foot', tag: '?', place: 'left', say: 'One name is missing.' },
      { words: ['chest', 'foot'], answer: 'foot', ask: 'Which word is missing?' },
      { fix: 'foot', tag: 'foot', say: 'Yes! Foot.' },
      { clear: true },
    ], end: 'Now you find more.' },

    wrong: { beats: [
      { enter: 'front' },
      { label: ['shoulder', 'knee'], say: 'Here are some names.' },
      { label: 'hand', tag: 'foot', say: 'Oops! Is this my foot?' },
      { tapTag: 'hand', watch: true, say: 'This one is wrong. I tap it.', ask: 'One name is wrong. Tap it.' },
      { fix: 'hand', tag: 'hand', say: 'It is my hand.' },
      { clear: true },
      { label: ['shoulder', 'hand'], glow: false },
      { label: 'foot', place: 'left', glow: false },
      { label: 'elbow', tag: 'head', glow: false },
      { tapTag: 'elbow', ask: 'One name is wrong. Tap it.' },
      { fix: 'elbow', tag: 'elbow', say: 'Yes! It is my elbow.' },
      { clear: true },
    ], end: 'Now you find more.' },
  };

  S.teeth = {
    mouth: { beats: [
      { enter: 'front' },
      { close: 'mouth', from: 'mouth', say: 'Let’s look inside my mouth.' },
      { label: 'teeth', place: 'left', say: 'My teeth chew my food.' },
      { move: 'Show me your teeth!' },
      { label: 'tongue', say: 'My tongue tastes it and moves it round.' },
      { move: 'Stick out your tongue!' },
      { label: 'lips', say: 'My lips keep it in.' },
      { label: 'gums', place: 'left', say: 'My teeth grow out of my gums.' },
      { clear: true },
      { tap: 'tongue', ask: 'Tap my tongue.', then: 'Yes! My tongue.' },
    ], end: 'Now you find more.', first: 'tongue' },
  };

  S.growing = {
    grow: { beats: [
      { person: 'baby', at: 0.2, say: 'I was a baby once.' },
      { person: 'child', at: 0.5, say: 'Then I grew into a child.' },
      { person: 'adult', at: 0.8, say: 'Now I am an adult.' },
      { say: 'Every adult was once a baby.' },
      { touch: 'baby', ask: 'Tap the baby.', then: 'Yes! The baby.' },
    ], end: 'Now you find more.', first: 'baby' },

    order: { beats: [
      { person: 'child', at: 0.2 },
      { person: 'adult', at: 0.5 },
      { person: 'baby', at: 0.8, say: 'Oh! We are all mixed up.' },
      { person: 'baby', at: 0.09, say: 'The baby is first.' },
      { person: 'child', at: 0.3, say: 'Then the child.' },
      { person: 'adult', at: 0.6, say: 'Then the adult.' },
      { say: 'Mixed up again!' },
      { person: 'baby', at: 0.88 },
      { person: 'adult', at: 0.3 },
      { person: 'child', at: 0.62 },
      { touch: 'baby', at: 0.1, ask: 'Who comes first? Tap the youngest.', then: 'Yes! The baby is first.' },
      { person: 'child', at: 0.42, say: 'Then the child.' },
      { person: 'adult', at: 0.8, say: 'Then the adult.' },
    ], end: 'Now you put them in order.' },
  };

  S.breathing = {
    air: { beats: [
      { enter: 'front' },
      { move: 'Take a big breath in!' },
      { close: 'chest', from: 'chest', say: 'I breathe in air. Where does it go?' },
      { label: 'nose', say: 'In through my nose.' },
      { label: 'mouth', place: 'left', say: 'Or in through my mouth.' },
      { clear: true },
      { air: ['nose', 'windpipe', 'lungs'], say: 'Down it goes, into my lungs.' },
      { label: 'lungs', place: 'left', say: 'These are my lungs.' },
      { back: 'chest' },
      { prop: 'asleep', at: [0.8, 0.62], say: 'Even asleep, I still breathe.' },
      { clear: 'all' },
      { close: 'chest', from: 'chest' },
      { tap: 'lungs', ask: 'Tap my lungs.', then: 'Yes! My lungs.' },
    ], end: 'Now you find more.', first: 'lungs' },
  };
})();

/* Chapter: the heart and blood (Year 7 and 8; Year 6 is in scenes-y56.js). */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};
  S.heart = {
    blood: { beats: [
      { enter: 'front' },
      { close: 'blood', from: 'arm', say: 'This is a drop of my blood, very big.' },
      { label: 'redBloodCell', say: 'Red blood cells carry oxygen.' },
      { label: 'whiteBloodCell', say: 'White blood cells fight germs.' },
      { label: 'platelet', place: 'left', say: 'Platelets help a cut stop bleeding.' },
      { label: 'plasma', place: 'left', say: 'Plasma is the yellow liquid they float in.' },
    ], turn: 'Your turn!' },

    inside: { beats: [
      { enter: 'front' },
      { close: 'heart', from: 'chest', bare: true, say: 'My heart has four rooms called chambers.' },
      { label: 'rightAtrium', place: 'left', say: 'Right atrium: blood from my body comes in.' },
      { label: 'leftAtrium', say: 'Left atrium: blood from my lungs comes in.' },
      { label: 'rightVentricle', place: 'left', say: 'Right ventricle: it pumps blood to my lungs.' },
      { label: 'leftVentricle', say: 'Left ventricle: it pumps blood to my body.' },
      { say: 'My heart faces you, so its right is on your left.' },
    ], turn: 'Your turn!' },

    tubes: { beats: [
      { enter: 'front' },
      { close: 'heart', from: 'chest', bare: true, say: 'Four big tubes join my heart.' },
      { label: 'venaCava', place: 'left', say: 'The vena cava brings blood from my body.' },
      { label: 'pulmonaryArtery', place: 'left', say: 'The pulmonary artery takes it to my lungs.' },
      { label: 'pulmonaryVein', say: 'The pulmonary vein brings it back.' },
      { label: 'aorta', say: 'The aorta takes it out to my body.' },
      { label: 'valves', say: 'Valves stop blood going backwards.' },
    ], turn: 'Your turn!' },

    loops: { beats: [
      { enter: 'front' },
      { close: 'loops', from: 'chest', say: 'My blood goes round two loops.' },
      { glow: 'rightSide', say: 'My right side pumps blood to my lungs.' },
      { glow: 'lungs', say: 'It picks up oxygen there.' },
      { glow: 'leftSide', say: 'My left side pumps it round my body.' },
      { glow: 'bodyBox' },
    ], turn: 'Your turn!' },
  };

  /* ---------- Food's journey: Years 7 and 8 (Year 4 is in scenes-y34.js) ---------- */
  S.food = {
    broken: { beats: [
      { enter: 'front' },
      { aside: true, say: 'My food is made of big molecules.' },
      { prop: 'chain', at: 'card', say: 'They are like long chains.' },
      { act: 'split', say: 'Digestion breaks them into small ones.' },
      { say: 'Starch breaks into sugars, like glucose.' },
      { say: 'Proteins break into amino acids.' },
      { say: 'Fats break into fatty acids and glycerol.' },
    ], turn: 'Your turn!' },

    enzymes: { beats: [
      { enter: 'front' },
      { aside: true, say: 'Enzymes are like tiny scissors.' },
      { prop: 'chain', at: 'card' },
      { prop: 'scissors', at: 'card', dy: -150 },
      { act: 'cut', say: 'They cut big molecules into small ones.' },
      { act: 'split' },
      { say: 'Amylase cuts starch. It is in my spit.' },
      { say: 'Protease cuts proteins. Lipase cuts fats.' },
      { say: 'My stomach makes acid. My liver makes bile.' },
    ], turn: 'Your turn!' },

    blood: { beats: [
      { enter: 'front' },
      { close: 'villi', from: 'tummy', say: 'This is inside my small intestine, very close up.' },
      { label: 'villus', say: 'These tiny finger shapes are villi.' },
      { label: 'bloodVessel', place: 'left', say: 'Goodness passes through them into my blood.' },
    ], turn: 'Your turn!' },

    bacteria: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy' },
      { glow: 'largeIntestine', say: 'Helpful bacteria live in my large intestine.' },
      { say: 'They break down fibre and make some vitamins.' },
      { say: 'My large intestine takes water back.' },
    ], turn: 'Your turn!' },

    explain: { beats: [
      { enter: 'front' },
      { close: 'inside', from: 'tummy', say: 'Every part is just right for its job.' },
      { glow: 'mouth', say: 'Chewing makes small pieces, so enzymes work faster.' },
      { glow: 'stomach', say: 'My stomach acid kills germs.' },
      { glow: 'smallIntestine', say: 'My small intestine is long and folded.' },
      { label: 'rectum', place: 'left', say: 'The end of the tube is my rectum.' },
      { label: 'anus', say: 'The way out is my anus.' },
    ], turn: 'Your turn!' },
  };
})();
