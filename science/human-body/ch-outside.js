/* My Body – chapter 1: the outside of my body (ch-outside.js). 18 stages, Reception to Year 2.
   What each stage teaches, shows and asks is Kas's lesson plan (wave 1, agreed 21 Dec 2026); its scene is in scenes.js.
   Moving on is the hub's shared ladder (kit/ladder.js, RULES.md §4). Stage ids never change: the saved
   progress and kit/curriculum.js ("science/human-body/outside.html") use them.

   Each step lists the puzzles it can give; the app takes them in turn. A puzzle is
     { k: kind, pool: [part ids], n: how many to choose from (0 = the whole picture), views: [...] }
   Kinds: tap (tap the part), name (a part glows: pick its word), label (put the words on the picture), missing (which word is
   missing), wrong (which label is wrong), side (left and right, always seen from behind, the same way round as him).
   A rebuilt lesson writes its questions out (goes) and has its own ones for another day (another).
   At most 6 things to pick or drag at once: a whole body is labelled in two rounds.
   Autism first (the plan): point before name, name before labelling a whole picture; parts that are alike
   or close together are mixed only late; left and right come late and can be skipped by the ladder. */
(function () {
  'use strict';

  const BIG = ['head', 'arm', 'hand', 'leg', 'foot', 'tummy'];
  const FACE = ['eye', 'nose', 'mouth', 'ear'];
  const MORE = ['neck', 'shoulder', 'elbow', 'knee', 'chest'];
  // the first body to label, in two rounds of 5 and 6 (far enough apart to tap)
  const ROUND_A = ['head', 'shoulder', 'elbow', 'tummy', 'knee'];
  const ROUND_B = ['neck', 'chest', 'arm', 'hand', 'leg', 'foot'];
  const LABEL1 = ['head', 'neck', 'shoulder', 'arm', 'elbow', 'hand', 'chest', 'tummy', 'leg', 'knee', 'foot'];
  const HAND = ['finger', 'thumb', 'nail', 'knuckle', 'wrist'];
  const FOOT = ['toe', 'toenail', 'heel', 'ankle', 'sole'];
  const FACE2 = ['chin', 'cheek', 'forehead', 'eyebrow', 'eyelash', 'lips'];
  const BACKV = ['head', 'neck', 'shoulder', 'back', 'elbow', 'bottom', 'knee', 'calf', 'heel', 'hand', 'arm', 'leg'];
  const EVERY = ['hip', 'thigh', 'shin', 'ankle', 'wrist'];
  const PAIRS = ['hand', 'foot', 'arm', 'leg', 'knee', 'elbow', 'shoulder'];

  /* The rebuilt lessons (plan/, 26 Dec 2026) write each question out: { id: the right part, with: the wrong ones, ask, clue,
     do: what the person does when he is right (BodyPerson.MOVES), then: what the person says }. */
  const DO = {
    arm: { ask: 'Lift my arm.', clue: 'My arms are at my sides.', do: 'lift', then: 'My arm goes up!' },
    head: { ask: 'Move my head.', clue: 'My head is at the top.', do: 'tip', then: 'My head moves.' },
    foot: { ask: 'Stamp my foot.', clue: 'My feet are at the bottom.', do: 'stamp', then: 'Stamp! My foot.' },
    tummy: { ask: 'Pat my tummy.', clue: 'My tummy is in the middle.', do: 'pat', then: 'Pat, pat. My tummy.' },
    hand: { ask: 'Wave my hand.', clue: 'My hands are at the ends of my arms.', do: 'wave', then: 'Hello! My hand waves.' },
    leg: { ask: 'Move my leg.', clue: 'My legs go down to my feet.', do: 'kick', then: 'My leg moves.' },
  };
  const go = (id, ...wrong) => ({ id, with: wrong, ...DO[id] });
  const BIG1 = [go('arm', 'leg'), go('head', 'foot'), go('foot', 'hand')];
  const BIG2 = [go('tummy', 'head', 'leg'), go('hand', 'foot', 'head'), go('leg', 'arm', 'tummy')];

  const on = (view, list) => list.map((g) => ({ ...g, view }));
  const FACE1 = [
    { id: 'eye', with: ['mouth'], ask: 'Close my eyes.', clue: 'My eyes are above my nose.', do: 'shut', then: 'My eyes close.' },
    { id: 'mouth', with: ['nose'], ask: 'Open my mouth.', clue: 'My mouth is under my nose.', do: 'open', then: 'My mouth opens wide.' },
    { id: 'ear', with: ['eye'], ask: 'Touch my ears.', clue: 'My ears are at the sides.', do: 'ears', then: 'These are my ears.' }];
  const FACE2A = { id: 'nose', with: ['ear', 'mouth'], ask: 'Touch my nose.', clue: 'My nose is in the middle.', do: 'nose', then: 'This is my nose.' };
  const HAIR = { id: 'hair', with: ['ear', 'nose'], ask: 'Brush the child\u2019s hair.', clue: 'Hair grows on top of the head.', do: 'hair', then: 'Now the hair is smooth.' };
  // the same parts on people of every age: a part glows and he picks its name, or he finds it
  const named = (id, view, clue, ...wrong) => ({ id, view, with: wrong, ask: 'What is this called?', clue, then: 'This is a ' + id + '.' });
  const find = (id, view, ask, clue, ...wrong) => ({ id, view, with: wrong, ask, clue, then: 'This is ' + (/^[aeiou]/.test(id) ? 'an ' : 'a ') + id + '.' });
  // what each part can do; the right answer does it
  const USE = {
    foot: { id: 'foot', view: 'me', with: ['hand'], ask: 'What kicks the ball?', pic: 'ball', clue: 'The ball is on the ground.', do: 'punt', then: 'My foot kicks the ball.' },
    clap: { id: 'hand', view: 'me', with: ['foot'], ask: 'What claps?', clue: 'They are at the ends of my arms.', do: 'clap', then: 'My hands clap.' },
    leg: { id: 'leg', view: 'meRoom', with: ['arm'], ask: 'What jumps?', clue: 'They go down to my feet.', do: 'jump', then: 'My legs jump!' },
    cup: { id: 'hand', view: 'me', with: ['ear', 'foot'], ask: 'What picks up the cup?', pic: 'cup', clue: 'It has fingers to hold with.', do: 'cup', then: 'My hand picks up the cup.' },
    head: { id: 'head', view: 'me', with: ['hand', 'foot'], ask: 'What nods to say yes?', clue: 'It is at the top.', do: 'nod', then: 'My head nods. Yes!' },
    mouth: { id: 'mouth', view: 'myFace', with: ['ear', 'nose'], ask: 'What eats the apple?', pic: 'apple', clue: 'It has teeth inside.', do: 'chew', then: 'My mouth eats the apple.' },
    hug: { id: 'arm', view: 'me', with: ['leg', 'head'], ask: 'What gives a hug?', clue: 'They go round somebody.', do: 'hug', then: 'My arms hug.' },
    wave: { id: 'hand', view: 'me', with: ['foot', 'tummy'], ask: 'What waves goodbye?', clue: 'It is at the end of my arm.', do: 'wave', then: 'My hand waves goodbye.' },
  };
  // the parts that bend, and what they move
  const ELBOW = 'It is in the middle of my arm.', KNEE = 'It is in the middle of my leg.', NECK = 'It is between my head and my shoulders.', SHOULDER = 'It is at the top of my arm.', CHEST = 'It is at the front, above my tummy.';
  const BEND = {
    elbow: { id: 'elbow', view: 'side', with: ['knee'], ask: 'Bend my arm. Which part bends?', clue: ELBOW, do: 'elbows', then: 'My elbow bends.' },
    knee: { id: 'knee', view: 'side', with: ['elbow'], ask: 'Bend my leg. Which part bends?', clue: KNEE, do: 'knees', then: 'My knee bends.' },
    neck: { id: 'neck', view: 'me', with: ['knee'], ask: 'Tip my head. Which part bends?', clue: NECK, do: 'tip', then: 'My neck bends.' },
    shoulder: { id: 'shoulder', view: 'side', with: ['elbow', 'knee'], ask: 'Swing my whole arm. Which part moves it?', clue: SHOULDER, do: 'swing', then: 'My shoulder moves my whole arm.' },
    sit: { id: 'knee', view: 'side', with: ['elbow', 'neck'], ask: 'I want to sit on a chair. What bends?', pic: 'chair', clue: 'They are in the middle of my legs.', do: 'sit', then: 'My knees bend, and I sit.' },
    cup: { id: 'elbow', view: 'side', with: ['knee', 'neck'], ask: 'I bring a cup to my mouth. What bends?', pic: 'cup', clue: ELBOW, do: 'cupUp', then: 'My elbow bends.' },
    chest: { id: 'chest', view: 'me', with: ['elbow', 'knee'], ask: 'Which one does not bend?', clue: 'Try to bend each one on yourself.', then: 'My chest does not bend.' },
  };
  const BEND1 = [BEND.elbow, BEND.knee, BEND.neck];
  const called = (id, clue, act, ...wrong) => ({ id, view: 'me', with: wrong, ask: 'What is this called?', clue, do: act, then: 'This is my ' + id + '.' });
  const BENDNAMES = [called('elbow', ELBOW, 'elbows', 'knee', 'neck'), called('knee', KNEE, 'knees', 'elbow', 'shoulder'), called('neck', NECK, 'tip', 'chest', 'elbow'), called('shoulder', SHOULDER, 'swing', 'knee', 'neck'), called('chest', CHEST, '', 'neck', 'shoulder')];
  // my hand: what each part does (close.js moves it)
  const HAND1 = [
    { id: 'thumb', view: 'gripSlip', with: ['nail'], ask: 'The cup slips. What helps me hold it?', clue: 'It goes round the other side.', do: 'hold', then: 'My thumb holds on.' },
    { id: 'wrist', view: 'myHand', with: ['thumb'], ask: 'Tap my wrist.', clue: 'It joins my hand to my arm.', do: 'bend', then: 'My wrist bends my hand.' },
    { id: 'palm', view: 'myPalm', with: ['finger'], ask: 'Tap my palm.', clue: 'It is the flat middle.', then: 'This is my palm.' }];
  const HEELAT = 'It is at the back of my foot.', TOESAT = 'They are at the front.', ANKLEAT = 'It is above my heel.';
  const STEP1 = [
    { id: 'heel', with: ['toe'], ask: 'I take a step. What lands first?', clue: HEELAT, do: 'land', then: 'My heel lands first.' },
    { id: 'toe', with: ['heel'], ask: 'What pushes me on?', clue: TOESAT, do: 'push', then: 'My toes push me on.' },
    { id: 'ankle', with: ['toe'], ask: 'What joins my foot to my leg?', clue: ANKLEAT, do: 'flex', then: 'My ankle bends my foot.' }];
  const STEP2 = [
    { id: 'sole', with: ['ankle', 'toenail'], ask: 'I stand still. What is flat on the ground?', clue: 'It is underneath.', then: 'My sole is flat on the ground.' },
    { id: 'heel', with: ['toe', 'ankle'], ask: 'Tap my heel.', clue: HEELAT, do: 'land', then: 'This is my heel.' },
    { id: 'toe', with: ['heel', 'ankle'], ask: 'Tap my toes.', clue: TOESAT, do: 'push', then: 'These are my toes.' },
    { id: 'ankle', with: ['heel', 'toe'], ask: 'Tap my ankle.', clue: ANKLEAT, do: 'flex', then: 'This is my ankle.' }];
  const BANKS = { hand: [
    { q: 'What bends to wave my hand?', view: 'myHand', a: 'wrist', opts: ['wrist', 'nail', 'palm'], tip: 'It joins my hand to my arm.', after: 'My wrist bends my hand.', do: 'wave' },
    { q: 'What protects my fingertip?', view: 'myHand', a: 'nail', opts: ['nail', 'palm', 'wrist'], tip: 'It is hard, at the end of my finger.', after: 'My nail protects my fingertip.' },
  ], close: [
    { q: 'Which one is a hand?', look: 'find', a: 'hand-close-old', opts: ['hand-close-old', 'foot', 'ear'], names: { 'hand-close-old': 'hand', foot: 'foot', ear: 'ear' }, tip: 'Look for fingers.', after: 'This is a hand.' },
    { q: 'Which one is a foot?', look: 'find', a: 'foot', opts: ['foot', 'hand-close-young', 'ear'], names: { 'hand-close-young': 'hand', foot: 'foot', ear: 'ear' }, tip: 'Look for toes.', after: 'This is a foot.' },
  ] };

  /* My senses (sense.js moves the pictures). In every question only one part can tell, and the clue says why. */
  const sees = (view, act, ask, clue, then, ...wrong) => ({ id: 'eye', view, with: wrong, ask, clue, do: act, then }), hears = (...a) => ({ ...sees(...a), id: 'ear' }), smells = (...a) => ({ ...sees(...a), id: 'nose' }), tastes = (...a) => ({ ...sees(...a), id: 'tongue' });
  const SILENT = 'It makes no sound. Look.';
  const SEE1 = [sees('senseSee', 'peek', 'What do I see with?', 'When these shut, it goes dark.', 'I see with my eyes.', 'ear'), hears('senseBell', 'ring', 'What do I hear with?', 'When I cover these, it goes quiet.', 'I hear with my ears.', 'eye')];
  const SEE2 = [hears('senseDrum', 'drum', 'My eyes are shut and a drum plays. Which part tells me?', 'My eyes are shut. Listen.', 'My ears hear the drum.', 'eye', 'mouth'), sees('senseKite', 'fly', 'A kite flies past with no sound. Which part tells me?', SILENT, 'My eyes see the kite.', 'ear', 'mouth')];
  const SEE3 = [hears('senseDark', 'ring', 'It is dark. The bell rings. Which part tells me?', 'There is no light to see with.', 'My ears hear the bell.', 'eye'), hears('senseWall', 'sing', 'A bird sings behind a wall. Which part tells me?', 'The wall hides it.', 'My ears hear the bird.', 'eye', 'nose')];
  const SEEDAY = [hears('sensePhone', 'phone', 'A phone rings in a bag. Which part tells me?', 'I can\u2019t see it. Listen.', 'My ears hear the phone.', 'eye', 'nose'), sees('senseRainbow', 'grow', 'A silent rainbow appears. Which part tells me?', SILENT, 'My eyes see the rainbow.', 'ear', 'mouth')];
  const SMELL1 = [smells('senseSoup', 'sniff', 'What do I smell with?', 'The smell goes in when I breathe.', 'I smell with my nose.', 'ear'), tastes('senseTongue', 'sweet', 'What do I taste with?', 'It is inside my mouth.', 'I taste with my tongue.', 'eye')];
  const SMELL2 = [smells('senseRoom', 'dinner', 'Dinner is cooking in the next room. Which part tells me?', 'I can\u2019t see it or eat it yet.', 'My nose smells the dinner.', 'eye', 'tongue'), tastes('senseCrisp', 'salty', 'Is the crisp salty? What do I use?', 'I have to put it in my mouth.', 'My tongue tells me. It is salty.', 'ear', 'hand')];
  const SMELLDAY = [smells('senseOrange', 'orangeHere', 'An orange is peeled behind me. Which part tells me?', 'It is behind me. Breathe in.', 'My nose smells the orange.', 'eye', 'tongue'), tastes('senseLolly', 'lolly', 'An ice lolly is in my mouth. Which part tells me it is sweet?', 'It is in my mouth.', 'My tongue tells me. It is sweet.', 'ear', 'nose')];
  // what I feel, smell and taste: { q, view, a, opts, tip, after, do }
  const feel = (q, a, wrong, tip, after) => ({ q, view: 'feelHand', a, opts: [a].concat(wrong), tip, after, do: 'feel' + a[0].toUpperCase() + a.slice(1) });
  Object.assign(BANKS, {
    smell: [
      { q: 'Which one tastes sour?', view: 'senseTongueOnly', a: 'lemon', opts: ['lemon', 'strawberry', 'bread'], tip: 'It made me screw up my eyes.', after: 'The lemon tastes sour.', do: 'sour' },
      { q: 'Which one can I smell?', look: 'find', a: 'pot-off', opts: ['pot-off', 'pot-on'], names: { 'pot-off': 'lid off', 'pot-on': 'lid on' }, tip: 'Look for the steam.', after: 'The lid is off. I can smell it.' }],
    skin: [{ q: 'What do I feel with?', view: 'meFeather', a: 'skin', opts: ['skin', 'eye'], tip: 'It covers all of me.', after: 'I feel with my skin.', do: 'allFelt' }],
    feel: [feel('Which one feels cold?', 'ice', ['feather', 'mug'], 'It is frozen water.', 'The ice feels cold.'), feel('Which one feels soft?', 'feather', ['stone', 'ice'], 'It bends when I touch it.', 'The feather feels soft.')],
    feelMore: [{ ...feel('My eyes are shut. I feel something hard and warm. Which one is it?', 'mug', ['ice', 'feather'], 'It has a hot drink in it.', 'The mug is hard and warm.'), say: ['My eyes are shut.', 'I feel something hard and warm.', 'Which one is it?'] },
      { q: 'Can my tummy feel the feather?', view: 'tummyFeather', a: 'yes', opts: ['yes', 'no'], tip: 'Skin covers all of me.', after: 'Yes. My tummy has skin too.', do: 'tummyFelt' }],
    feelDay: [feel('Which one is soft?', 'cat', ['bark'], 'Think how it feels to stroke it.', 'The cat is soft.'), feel('Which one is rough?', 'bark', ['cat'], 'Think how it feels to stroke it.', 'The bark is rough.'), feel('Which one is wet?', 'sponge', ['stone', 'feather'], 'Look for the drops of water.', 'The sponge is wet.')],
  });
  // the mystery box: only one part can tell, and then the lid opens and shows if he was right
  const WHICH = 'Which part tells me what it is?', FIVE = ['eye', 'ear', 'nose', 'tongue', 'skin'];
  const inBox = (a, view, act, says, tip, after, ...wrong) => ({ q: says.concat(WHICH).join(' '), say: says.concat(WHICH), view, a, opts: [a].concat(wrong), tip, after, do: act });
  const SHUT = 'I can\u2019t see in. Listen.', SNIFF = 'I can\u2019t see what it is. Sniff the steam.', LOOKIN = 'Look in at the window.', TOUCHING = 'My hand is touching it.', ONTONGUE = 'It is on my tongue.', SPOON = ['My eyes are shut.', 'A spoon is in my mouth.'];
  BANKS.box = [inBox('ear', 'boxRing', 'hearBell', ['The box is shut and it rings.'], SHUT, 'My ears tell me. It is a bell!', 'eye'), inBox('nose', 'boxSteam', 'smellBox', ['The box is shut and steam comes out.'], SNIFF, 'My nose tells me. It is bread!', 'eye'), inBox('eye', 'boxWindow', 'seeBox', ['The box has a window and makes no sound.'], LOOKIN, 'My eyes tell me. It is a ball!', 'ear')];
  BANKS.boxMore = [inBox('skin', 'boxHand', 'feelBox', ['My hand is in the hole.', 'It is soft.'], TOUCHING, 'My skin tells me. It is a feather!', 'nose', 'ear'), inBox('tongue', 'boxSpoon', 'tasteSpoon', SPOON, ONTONGUE, 'My tongue tells me. It is a strawberry!', 'eye', 'ear')];
  BANKS.boxAll = BANKS.box.concat(BANKS.boxMore).map((q) => ({ ...q, opts: FIVE }));
  BANKS.boxDay = [inBox('ear', 'boxDrum', 'hearDrum', ['The box is shut and it goes bang.'], SHUT, 'My ears tell me. It is a drum!', 'eye', 'nose'), inBox('nose', 'boxOrange', 'smellBox', ['The box is shut and steam comes out.'], SNIFF, 'My nose tells me. It is an orange!', 'eye', 'tongue'), inBox('eye', 'boxKite', 'seeBox', ['The box has a window and makes no sound.'], LOOKIN, 'My eyes tell me. It is a kite!', 'ear', 'tongue'),
    inBox('skin', 'boxSponge', 'feelBox', ['My hand is in the hole.', 'It is wet.'], TOUCHING, 'My skin tells me. It is a sponge!', 'nose', 'ear'), inBox('tongue', 'boxSpoon', 'sourSpoon', SPOON, ONTONGUE, 'My tongue tells me. It is a lemon!', 'eye', 'ear')];
  const pic = (word, prop) => ({ word, prop: prop || word });
  const OPTS = { eye: { word: 'eyes', crop: 'eye' }, ear: { word: 'ears', crop: 'ear' }, nose: { word: 'nose', crop: 'nose' }, tongue: { word: 'tongue', crop: { view: 'senseTongueOnly', box: [289, 476, 180, 112] } }, skin: { word: 'skin', crop: { view: 'skinArm', box: [0, 0, 300, 190] } }, yes: { word: 'yes' }, no: { word: 'no' },
    ...Object.fromEntries(['lemon', 'strawberry', 'bread', 'ice', 'feather', 'mug', 'stone', 'cat', 'bark', 'sponge'].map((n) => [n, pic(n)])) };

  const STAGES = [
    { id: 'big', name: 'Big parts', short: 'Big parts', band: 'eyfs', skill: 'Body parts',
      line: 'My big parts: head, arms, hands, legs, feet and tummy.',
      steps: [
        { note: '2 parts glow, far apart', mix: [{ k: 'tap', goes: BIG1, views: ['me'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', goes: BIG2, views: ['me'] }] },
        { note: 'The whole body, nothing glows', mix: [{ k: 'tap', goes: BIG1.concat(BIG2), n: 0, views: ['me'] }] },
      ],
      // another day: the same questions on the child (when the lesson comes back as a review)
      another: [{ k: 'tap', goes: BIG1.concat(BIG2), views: ['kid'] }] },
    { id: 'face', name: 'My face', short: 'My face', band: 'eyfs', skill: 'Parts of the face',
      line: 'My face has eyes, a nose, a mouth and ears. Hair grows on top of the head.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', goes: on('myFace', FACE1) }] },
        { note: '3 parts glow', mix: [{ k: 'tap', goes: on('myFace', [FACE2A]).concat(on('kidFace', [HAIR])) }] },
        { note: 'The whole face, nothing glows', mix: [{ k: 'tap', goes: on('kidFace', FACE1.concat(FACE2A, HAIR)), n: 0 }] },
      ],
      another: [{ k: 'tap', goes: on('babeFace', FACE1.concat(FACE2A)).concat(on('elderFace', FACE1.concat(FACE2A))) }] },
    { id: 'name', name: 'What is it called?', short: 'Names', band: 'eyfs', skill: 'Naming body parts',
      line: 'Big or small, young or old, everybody has the same parts.',
      steps: [
        { note: 'It glows: 2 names', mix: [{ k: 'name', goes: [
          named('foot', 'kid', 'It is at the end of the leg.', 'hand'), named('hand', 'babe', 'It is at the end of the arm.', 'head'), { ...named('mouth', 'myFace', 'I eat with it.', 'ear'), do: 'open', then: 'This is my mouth.' }] }] },
        { note: 'Find it on other people; name it from 3', mix: [
          { k: 'tap', goes: [find('foot', 'babe', 'Find the baby\u2019s foot.', 'Feet are at the ends of legs.', 'hand', 'tummy'), { ...find('ear', 'elderFace', 'Find the older person\u2019s ear.', 'It is at the side of the head.', 'nose', 'mouth'), do: 'ears' }] },
          { k: 'name', goes: [named('leg', 'kid', 'It goes from the body down to the foot.', 'arm', 'foot')] }] },
        { note: 'Three close-ups, no words', mix: [{ k: 'choose', bank: 'close' }] },
      ],
      another: [{ k: 'tap', goes: [find('hand', 'chairKid', 'Find the hand.', 'Hands are at the ends of arms.', 'foot', 'head'), find('foot', 'chairKid', 'Find the foot.', 'Feet are at the ends of legs.', 'hand', 'head'), { ...find('head', 'chairKid', 'Find the head.', 'The head is at the top.', 'hand', 'foot'), then: 'This is the head.' }] }] },
    { id: 'useit', name: 'What my body can do', short: 'What I can do', band: 'eyfs', skill: 'What body parts do',
      line: 'I kick with my foot. I clap with my hands. I jump with my legs. I eat with my mouth.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', goes: [USE.foot, USE.clap, USE.leg] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', goes: [USE.cup, USE.head, USE.mouth] }] },
        { note: 'Hug and wave', mix: [{ k: 'tap', goes: [USE.hug, USE.wave] }] },
      ],
      another: [{ k: 'tap', goes: [{ ...USE.foot, view: 'kid' }, { ...USE.clap, view: 'kid' }, { ...USE.mouth, view: 'kidFace' }, { ...USE.wave, view: 'kid' }] }] },
    { id: 'more', name: 'Parts that bend', short: 'Parts that bend', band: 'y1', skill: 'Body parts', same: true,
      line: 'My elbow bends my arm. My knee bends my leg. My neck moves my head. My shoulder moves my whole arm.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', goes: BEND1 }] },
        { note: '3 parts glow; pick its name from 3', mix: [{ k: 'tap', goes: [BEND.shoulder] }, { k: 'name', goes: BENDNAMES }] },
        { note: 'What bends to sit, or to drink?', mix: [{ k: 'tap', goes: [BEND.sit, BEND.cup, BEND.chest] }] },
      ],
      another: [{ k: 'tap', goes: [
        find('elbow', 'kid', 'Find the elbow.', 'It is in the middle of the arm.', 'knee', 'neck'), find('knee', 'kid', 'Find the knee.', 'It is in the middle of the leg.', 'elbow', 'chest'),
        find('neck', 'kid', 'Find the neck.', 'It is between the head and the shoulders.', 'knee', 'elbow'), find('shoulder', 'kid', 'Find the shoulder.', 'It is at the top of the arm.', 'elbow', 'knee'),
        find('chest', 'kid', 'Find the chest.', 'It is at the front, above the tummy.', 'elbow', 'knee')] }] },
    // (the id 'handsfeet' is from when the hand and the foot were one stage: ids never change)
    { id: 'handsfeet', name: 'My hands', short: 'My hands', band: 'y1', skill: 'Parts of the hand', same: true,
      line: 'My thumb helps my hand hold things. My nails protect my fingertips. My wrist bends my hand.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', goes: HAND1 }] },
        { note: 'What does it do? 3 pictures', mix: [{ k: 'choose', bank: 'hand' }] },
        { note: '4 names', mix: [{ k: 'label', pool: ['finger', 'thumb', 'wrist', 'nail'], n: 4, views: ['myHand'] }] },
      ],
      another: [{ k: 'tap', goes: [
        find('thumb', 'youngHand', 'This is a child\u2019s hand. Find the thumb.', 'It is at the side.', 'wrist'), { ...find('finger', 'youngHand', 'This is a child\u2019s hand. Find a finger.', 'Fingers are long and thin.', 'wrist'), then: 'This is a finger.' },
        find('nail', 'youngHand', 'This is a child\u2019s hand. Find a nail.', 'It is hard, at the end of a finger.', 'wrist'), find('wrist', 'oldHand', 'This is an older person\u2019s hand. Find the wrist.', 'It joins the hand to the arm.', 'finger', 'thumb')] }] },
    { id: 'feet', name: 'My feet', short: 'My feet', band: 'y1', skill: 'Parts of the foot', same: true,
      line: 'My heel lands first. My toes push me on. My ankle bends my foot. The sole is underneath.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', goes: STEP1, views: ['myFoot'] }] },
        { note: '3 parts glow', mix: [{ k: 'tap', goes: STEP2, views: ['myFoot'] }] },
        { note: '4 names', mix: [{ k: 'label', pool: ['toe', 'heel', 'ankle', 'sole'], n: 4, views: ['myFoot'] }] },
      ],
      another: [{ k: 'tap', goes: ['footprint', 'footprintSide', 'footprintDown'].map((view) => ({ id: 'heel', view, with: ['toe'], ask: 'A footprint in the sand. Which end is the heel?', clue: 'Toes make the little dots.', then: 'The heel is the round end.' })) }] },
    { id: 'label', name: 'Label the body', short: 'Labels', band: 'y1', skill: 'Labelling the body',
      line: 'Put the names on the picture, like a science book.',
      steps: [
        { note: '2 labels, with faint guides', mix: [{ k: 'label', pool: LABEL1, n: 2, guide: true, views: ['me'], moves: true }] },
        { note: '4 labels', mix: [{ k: 'label', pool: LABEL1, n: 4, views: ['me'], moves: true }] },
        { note: 'Two rounds of 5 and 6, then shorter checks', mix: [{ k: 'label', pool: ROUND_B, n: 6, views: ['me'], moves: true }, { k: 'label', pool: ROUND_A, n: 5, views: ['me'], moves: true }] },
      ],
      another: [{ k: 'label', pool: ROUND_A, n: 5, all: true, views: ['kid'], moves: true }] },
    { id: 'senses', name: 'I see and I hear', short: 'See and hear', band: 'y1', skill: 'Senses', same: true,
      line: 'I see with my eyes. I hear with my ears.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', goes: SEE1 }] },
        { note: '3 parts glow; the other one cannot help', mix: [{ k: 'tap', goes: SEE2 }] },
        { note: 'In the dark, and behind a wall', mix: [{ k: 'tap', goes: SEE3 }] },
      ],
      another: [{ k: 'tap', goes: SEEDAY }] },
    { id: 'smelltaste', name: 'I smell and I taste', short: 'Smell and taste', band: 'y1', skill: 'Senses', same: true,
      line: 'I smell with my nose. I taste with my tongue.',
      steps: [
        { note: '2 parts glow', mix: [{ k: 'tap', goes: SMELL1 }] },
        { note: '3 parts glow', mix: [{ k: 'tap', goes: SMELL2 }] },
        { note: 'What tastes sour? What can I smell?', mix: [{ k: 'choose', bank: 'smell' }] },
      ],
      another: [{ k: 'tap', goes: SMELLDAY }] },
    { id: 'skin', name: 'I feel with my skin', short: 'My skin', band: 'y1', skill: 'Senses', same: true,
      line: 'I feel with my skin. My skin covers all of me.',
      steps: [
        { note: '2 choices', mix: [{ k: 'choose', bank: 'skin' }, { k: 'tap', goes: [{ id: 'foot', view: 'footFeather', with: ['hand'], ask: 'The feather is on my foot. Tap the place that feels it.', clue: 'Look where the feather is.', do: 'footFelt', then: 'My foot feels it.' }] }] },
        { note: 'Cold or soft? 3 pictures', mix: [{ k: 'choose', bank: 'feel' }] },
        { note: 'Hard and warm; my tummy too', mix: [{ k: 'choose', bank: 'feelMore' }] },
      ],
      another: [{ k: 'choose', bank: 'feelDay' }] },
    { id: 'scenes', name: 'Which sense?', short: 'Which sense?', band: 'y1', skill: 'Senses', same: true,
      line: 'My box is shut. Which part of me tells me what is in it?',
      steps: [
        { note: '2 parts to choose from', mix: [{ k: 'choose', bank: 'box' }] },
        { note: '3 parts', mix: [{ k: 'choose', bank: 'boxMore' }] },
        { note: 'All five parts', mix: [{ k: 'choose', bank: 'boxAll' }] },
      ],
      another: [{ k: 'choose', bank: 'boxDay' }] },
    { id: 'facesmall', name: 'The whole face', short: 'The whole face', band: 'y2', skill: 'Parts of the face', same: true,
      line: 'Smaller parts of my face: chin, cheeks, forehead, eyebrows, eyelashes and lips.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: FACE2, n: 2, far: true, views: ['face'] }] },
        { note: 'Tap it from 3; name it from 3', mix: [{ k: 'tap', pool: FACE2.concat(FACE), n: 3, views: ['face'] }, { k: 'name', pool: FACE2, n: 3, views: ['face'] }] },
        { note: 'Label 4', mix: [{ k: 'label', pool: FACE2.concat(FACE), n: 4, views: ['face'] }, { k: 'name', pool: FACE2.concat(FACE), n: 3, views: ['face'] }] },
      ] },
    { id: 'back', name: 'Front and back', short: 'Front and back', band: 'y2', skill: 'Body parts', same: true,
      line: 'Me from behind: my back, bottom, calves and heels.',
      steps: [
        { note: 'Tap it, 2 parts glow', mix: [{ k: 'tap', pool: BACKV, n: 2, far: true, views: ['back'] }] },
        { note: 'Tap it from 3; name it from 3', mix: [{ k: 'tap', pool: BACKV, n: 3, views: ['back'] }, { k: 'name', pool: BACKV, n: 3, views: ['back'] }] },
        { note: 'Label 4', mix: [{ k: 'label', pool: BACKV, n: 4, views: ['back'] }, { k: 'tap', pool: BACKV, n: 0, views: ['back'] }] },
      ] },
    { id: 'every', name: 'Every part', short: 'Every part', band: 'y2', skill: 'Labelling the body', same: true,
      line: 'My hips, thighs, shins, ankles and wrists.',
      steps: [
        { note: 'Tap it from 3', mix: [{ k: 'tap', pool: EVERY.concat(MORE), n: 3, views: ['front'] }] },
        { note: 'Name it from 3', mix: [{ k: 'name', pool: EVERY.concat(MORE), n: 3, views: ['front'] }, { k: 'tap', pool: EVERY.concat(MORE, BIG), n: 0, views: ['front'] }] },
        { note: 'Label 6', mix: [{ k: 'label', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }] },
        { note: 'The whole body, in two rounds, front and back', mix: [{ k: 'label', pool: EVERY.concat(['head', 'shoulder']), n: 6, views: ['front'] }, { k: 'label', pool: ROUND_B, n: 6, views: ['front'] }, { k: 'label', pool: BACKV, n: 5, views: ['back'] }] },
      ] },
    { id: 'sides', name: 'Left and right', short: 'Left and right', band: 'y2', skill: 'Left and right', fluent: true, sidetrackable: true, gateNeed: 9,
      line: 'My own left and right. You see me from behind, so my left is on your left.',
      steps: [
        { note: 'Hands and feet', mix: [{ k: 'side', pool: ['hand', 'foot'], views: ['back'] }] },
        { note: 'Any pair', mix: [{ k: 'side', pool: PAIRS, views: ['back'] }] },
      ] },
    { id: 'missing', name: 'What is missing?', short: 'What\u2019s missing?', band: 'y2', skill: 'Finding what is missing', fluent: true,
      line: 'One name is missing. Which word goes there?',
      steps: [
        { note: '1 gap in 4 labels', mix: [{ k: 'missing', pool: LABEL1, n: 4, views: ['front'] }, { k: 'missing', pool: FACE.concat(['chin']), n: 4, views: ['face'] }] },
        { note: '1 gap in 6 labels, every picture', mix: [{ k: 'missing', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }, { k: 'missing', pool: HAND, n: 4, views: ['hand'] }, { k: 'missing', pool: BACKV, n: 5, views: ['back'] }, { k: 'missing', pool: FACE2.concat(FACE), n: 6, views: ['face'] }] },
      ] },
    { id: 'wrong', name: 'Spot the wrong label', short: 'Wrong label', band: 'y2', skill: 'Spotting the wrong one', fluent: true,
      line: 'One name is wrong. Can you find it?',
      steps: [
        { note: 'Big parts, 4 labels', mix: [{ k: 'wrong', pool: LABEL1, n: 4, views: ['front'] }, { k: 'wrong', pool: FACE.concat(['chin']), n: 4, views: ['face'] }] },
        { note: 'Small parts, 6 labels', mix: [{ k: 'wrong', pool: EVERY.concat(LABEL1), n: 6, views: ['front'] }, { k: 'wrong', pool: FOOT, n: 4, views: ['foot'] }, { k: 'wrong', pool: FACE2.concat(FACE), n: 5, views: ['face'] }] },
      ] },
  ];

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.outside = {
    id: 'outside', title: 'The outside of my body', short: 'Outside', emoji: '🧍', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Body expert', expertLine: 'You know every part on the outside of the body.' },
  };
})();
