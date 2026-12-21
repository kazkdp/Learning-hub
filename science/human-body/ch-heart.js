/* My Body – chapter: my heart and blood (ch-heart.js). 8 stages, Year 6 to KS3.
   Year 6 (National Curriculum, Animals including humans): "identify and name the main parts of the human
   circulatory system, and describe the functions of the heart, blood vessels and blood" and "describe the ways in
   which nutrients and water are transported within animals, including humans".
   KS3: the double loop (right side to the lungs, left side to the body), the chambers and valves, and what blood is
   made of (red and white cells, platelets, plasma).
   Body only (Kas, 21 Dec 2026): exercise appears only as what the heart does (it beats faster); nothing on keeping
   the heart healthy, which is taught elsewhere in the hub.
   Literal words: "In pictures, veins are blue so you can tell them apart. Real blood is always red." is taught,
   so the blue in the picture is never mistaken for blue blood.
   Stage ids never change (kit/curriculum.js "science/human-body/heart.html").
   Pictures: 'chest', 'circulation' (the whole body), 'loops' (the two loops, as a diagram), 'heart' (inside the
   heart), 'blood' (blood under a microscope). */
(function () {
  'use strict';

  const CH = ['chest'];
    const LOOPS = ['loops'];
  const HV = ['heart'];
  const BV = ['blood'];
  const CHAMBERS = ['rightAtrium', 'rightVentricle', 'leftAtrium', 'leftVentricle'];
  const TUBES = ['aorta', 'venaCava', 'pulmonaryArtery', 'pulmonaryVein'];
  const HEART_ALL = CHAMBERS.concat(TUBES, ['valves']);
  const BLOOD_PARTS = ['redBloodCell', 'whiteBloodCell', 'platelet', 'plasma'];
  const ROUND = ['heart', 'arteries', 'bodyBox', 'veins', 'backHeart'];          // one loop (Year 6)
  const TWO_LOOPS = ['rightSide', 'lungs', 'leftSide', 'bodyBox'];               // the double loop (KS3)
  const CHEST_PIC = { view: 'chest', box: [150, 180, 200, 180] };

  const STAGES = [
    { id: 'myheart', name: 'Your heart', short: 'The heart', band: 'y6', skill: 'The heart',
      line: 'Your heart is in your chest, between your lungs. It is a muscle. It pumps blood round your body all the time, even when you are asleep.',
      steps: [
        { note: 'Heart or lungs? 2 glow', mix: [{ k: 'tap', pool: ['heart', 'lungs'], n: 2, views: CH }] },
        { note: 'Heart, lungs, windpipe, ribs', mix: [{ k: 'tap', pool: ['heart', 'lungs', 'windpipe', 'ribs'], n: 3, views: CH }, { k: 'choose', bank: 'heartIs', n: 2 }] },
        { note: 'Put the heart and lungs in the chest', mix: [{ k: 'place', pool: ['heart', 'lungs'], n: 2, views: CH }, { k: 'choose', bank: 'heartIs', n: 3 }] },
      ] },
    { id: 'vessels', name: 'Blood vessels', short: 'Blood vessels', band: 'y6', skill: 'The circulatory system',
      line: 'Blood moves round the body in tubes called blood vessels. Arteries carry blood away from the heart to the body. Veins carry blood back to the heart. In these pictures the arteries are red and the veins are blue, so you can tell them apart. Real blood is always red.',
      steps: [
        { note: 'Heart, arteries, veins', mix: [{ k: 'tap', pool: ['heart', 'arteries', 'veins'], n: 3, views: LOOPS }, { k: 'choose', bank: 'colours', n: 2 }] },
        { note: '3 labels, with faint guides', mix: [{ k: 'label', pool: ['heart', 'arteries', 'veins'], n: 3, guide: true, views: LOOPS }, { k: 'choose', bank: 'colours', n: 2 }] },
        { note: '5 labels; name it', mix: [{ k: 'label', pool: ['heart', 'lungs', 'arteries', 'veins', 'bodyBox'], n: 5, views: LOOPS }, { k: 'name', pool: ['heart', 'lungs', 'arteries', 'veins'], n: 3, views: LOOPS }] },
      ] },
    { id: 'carries', name: 'What the blood carries', short: 'Jobs', band: 'y6', skill: 'What the heart, blood vessels and blood do',
      line: 'The heart pumps the blood. The blood carries oxygen, food and water to every part of the body. It gets oxygen from the lungs and food from the small intestine.',
      steps: [
        { note: 'Pick its job from 2', mix: [{ k: 'job', pool: ['heart', 'arteries', 'veins'], n: 2, views: LOOPS }] },
        { note: 'Pick its job from 3', mix: [{ k: 'job', pool: ['heart', 'lungs', 'arteries', 'veins'], n: 3, views: LOOPS }, { k: 'choose', bank: 'carries', n: 3 }] },
        { note: 'The other way round: which part does this job?', mix: [{ k: 'jobTap', pool: ['heart', 'lungs', 'arteries', 'veins'], n: 3, views: LOOPS }, { k: 'choose', bank: 'carries', n: 3 }] },
      ] },
    { id: 'journey', name: 'Round and round', short: 'Round', band: 'y6', skill: 'The blood\u2019s journey', fluent: true,
      line: 'The heart pumps blood into the arteries. The arteries take it to the body. The veins bring it back to the heart. Then it goes round again.',
      steps: [
        { note: '4 steps', mix: [{ k: 'order', path: ROUND, n: 4, thing: 'blood', views: LOOPS }] },
        { note: '5 steps, back to the start', mix: [{ k: 'order', path: ROUND, n: 5, thing: 'blood', views: LOOPS }, { k: 'choose', bank: 'round', n: 2 }] },
      ] },
    { id: 'pulse', name: 'Your pulse', short: 'Pulse', band: 'y6', skill: 'The pulse', same: true,
      line: 'Every time your heart pumps, you can feel a beat on the inside of your wrist, or on your neck. This is your pulse. We count it in beats per minute. When you run, your heart beats faster, because your muscles need more oxygen.',
      steps: [
        { note: 'What the pulse is', mix: [{ k: 'choose', bank: 'pulse', n: 3 }] },
        { note: 'Running and resting', mix: [{ k: 'choose', bank: 'pulse', n: 3 }, { k: 'choose', bank: 'faster', n: 3 }] },
      ] },
    // ---------- KS3 ----------
    { id: 'blood', name: 'What blood is made of', short: 'Blood', band: 'y7', skill: 'Blood cells', noJump: true, fluent: true,
      line: 'Under a microscope, blood has red blood cells, white blood cells and tiny platelets, floating in a yellow liquid called plasma. Red blood cells carry oxygen. White blood cells fight germs. Platelets help a cut to stop bleeding. Plasma carries the cells, food and water.',
      steps: [
        { note: 'Find them: 2 glow', mix: [{ k: 'tap', pool: BLOOD_PARTS, n: 2, views: BV }] },
        { note: '4 labels, with faint guides', mix: [{ k: 'label', pool: BLOOD_PARTS, n: 4, guide: true, views: BV }, { k: 'tap', pool: BLOOD_PARTS, n: 3, views: BV }] },
        { note: 'Their jobs', mix: [{ k: 'job', pool: BLOOD_PARTS, n: 3, views: BV }, { k: 'jobTap', pool: BLOOD_PARTS, n: 3, views: BV }, { k: 'choose', bank: 'cells', n: 2 }] },
      ] },
    { id: 'inside', name: 'Inside the heart', short: 'Inside', band: 'y8', skill: 'The heart\u2019s chambers', noJump: true,
      line: 'The heart has four chambers. The two at the top are the atria. The right atrium collects blood from the body, and the left atrium collects blood from the lungs. The two at the bottom are the ventricles. The right ventricle pumps blood to the lungs, and the left ventricle pumps it to the whole body. The heart in the picture faces you, so its right side is on your left.',
      steps: [
        { note: 'Find the chambers: 2 glow', mix: [{ k: 'tap', pool: CHAMBERS, n: 2, views: HV }] },
        { note: '4 chambers, with faint guides', mix: [{ k: 'label', pool: CHAMBERS, n: 4, guide: true, views: HV }] },
        { note: 'Their jobs', mix: [{ k: 'job', pool: CHAMBERS, n: 3, views: HV }, { k: 'tap', pool: CHAMBERS, n: 4, views: HV }] },
      ] },
    { id: 'tubes', name: 'The heart\u2019s tubes and valves', short: 'Tubes and valves', band: 'y8', skill: 'The heart\u2019s blood vessels and valves', noJump: true,
      line: 'Four big blood vessels join the heart. The vena cava brings blood from the body. The pulmonary artery takes it to the lungs. The pulmonary vein brings it back from the lungs. The aorta takes it out to the body. Valves stop the blood flowing backwards.',
      steps: [
        { note: 'The tubes, with faint guides', mix: [{ k: 'label', pool: TUBES, n: 4, guide: true, views: HV }] },
        { note: 'The tubes and the valves', mix: [{ k: 'label', pool: TUBES, n: 4, views: HV }, { k: 'tap', pool: ['valves', 'aorta', 'venaCava', 'pulmonaryArtery'], n: 3, views: HV }] },
        // (the jobs are asked of the chambers and the valves only: "pumping blood to the lungs" and "carrying blood to
        // the lungs" side by side would be two right-sounding answers)
        { note: 'Their jobs', mix: [{ k: 'job', pool: CHAMBERS.concat(['valves']), n: 3, views: HV }, { k: 'choose', bank: 'inside', n: 3 }] },
      ] },
    { id: 'loops', name: 'Two loops', short: 'Two loops', band: 'y8', skill: 'The double circulation', fluent: true,
      line: 'Blood goes round two loops. The right side of the heart pumps it to the lungs, to pick up oxygen. The left side pumps it round the body.',
      steps: [
        { note: 'The two loops, in order', mix: [{ k: 'order', path: TWO_LOOPS, n: 4, thing: 'blood', views: LOOPS }, { k: 'label', pool: ['lungs', 'heart', 'arteries', 'veins', 'bodyBox'], n: 4, views: LOOPS }] },
        { note: 'Missing or wrong label', mix: [{ k: 'missing', pool: HEART_ALL, n: 5, views: HV }, { k: 'wrong', pool: HEART_ALL, n: 5, views: HV }, { k: 'choose', bank: 'inside', n: 3 }] },
      ] },
  ];

  const O = (word, pic) => ({ word, pic });
  const OPTS = {
    backHeart: O('back to the heart'),
    pumps: O('It pumps blood round the body.'), thinks: O('It thinks and remembers things.'), breathes: O('It fills up with air when you breathe.'),
    inChest: O('in the chest, between the lungs'), inTummy: O('in the tummy, next to the stomach'), inHead: O('in the head, behind the eyes'),
    allTime: O('No. It pumps all the time.'), restsNight: O('Yes. It rests all night.'),
    muscle: O('muscle'), bone: O('bone'), fat: O('fat'),
    red: O('red'), blue: O('blue'), green: O('green'),
    awayHeart: O('away from the heart'), toHeart: O('back to the heart'), toStomach: O('into the stomach'),
    vessels: O('blood vessels'), airPipes: O('air pipes'), wires: O('wires'),
    ofw: O('oxygen, food and water'), bonesSkin: O('bones, skin and teeth'), hairNails: O('hair, nails and spit'),
    reason: O('to take oxygen and food to every part'), cool: O('to keep the skin and hair clean'), pushAir: O('to push the air out of the lungs'),
    roundAgain: O('No. It goes round and round.'), staysHeart: O('Yes. It stays in the heart.'),
    wrist: O('on the inside of your wrist'), nose: O('on the end of your nose'), knee: O('on the top of your knee'),
    beat: O('the beat of your heart, pumping'), breath: O('the air going into your lungs'), rumble: O('your tummy rumbling'),
    faster: O('It beats faster.'), slower: O('It beats slower.'), sameBeat: O('It stays the same.'),
    slowsDown: O('It slows down again.'), speedsUp: O('It speeds up more and more.'),
    needOxygen: O('Your muscles need more oxygen.'), bonesLonger: O('Your bones are getting longer.'), heartCold: O('Your heart is getting cold.'),
    perMinute: O('beats in one minute'), stepsMinute: O('steps in one minute'), metresMinute: O('metres in one minute'),
    backwards: O('to stop the blood flowing backwards'), letAir: O('to let air into the heart'), makeRed: O('to make the blood red'),
  };
  const BANKS = {
    heartIs: [
      { q: 'What does the heart do?', crop: CHEST_PIC, a: 'pumps', opts: ['pumps', 'thinks', 'breathes'] },
      { q: 'Where is your heart?', pic: '\uD83E\uDEC0', a: 'inChest', opts: ['inChest', 'inTummy', 'inHead'] },
      { q: 'Does your heart stop pumping when you are asleep?', pic: '\uD83E\uDEC0', a: 'allTime', opts: ['allTime', 'restsNight'] },
      { q: 'What is the heart made of?', pic: '\uD83E\uDEC0', a: 'muscle', opts: ['muscle', 'bone', 'fat'] },
    ],
    colours: [
      { q: 'In this picture, the veins are blue. What colour is real blood?', view: 'circulation', a: 'red', opts: ['red', 'blue', 'green'] },
      { q: 'Arteries carry blood…', view: 'loops', a: 'awayHeart', opts: ['awayHeart', 'toHeart', 'toStomach'] },
      { q: 'Veins carry blood…', view: 'loops', a: 'toHeart', opts: ['toHeart', 'awayHeart', 'toStomach'] },
      { q: 'What are the tubes that carry blood called?', view: 'circulation', a: 'vessels', opts: ['vessels', 'airPipes', 'wires'] },
    ],
    carries: [
      { q: 'What does the blood carry to every part of the body?', view: 'circulation', a: 'ofw', opts: ['ofw', 'bonesSkin', 'hairNails'] },
      { q: 'Where does the blood pick up oxygen?', view: 'chest', a: 'lungs', opts: ['lungs', 'stomach', 'heart'] },
      { q: 'Where does the blood pick up the goodness from food?', crop: { view: 'inside', box: [136, 12, 228, 496] }, a: 'smallIntestine', opts: ['smallIntestine', 'largeIntestine', 'lungs'] },
      { q: 'Why does the heart pump blood round the body?', view: 'circulation', a: 'reason', opts: ['reason', 'cool', 'pushAir'] },
    ],
    round: [
      { q: 'The blood has been round the body. Where do the veins take it?', view: 'loops', a: 'toHeart', opts: ['toHeart', 'toStomach', 'awayHeart'] },
      { q: 'The blood gets back to the heart. Does it stop there?', view: 'loops', a: 'roundAgain', opts: ['roundAgain', 'staysHeart'] },
    ],
    pulse: [
      { q: 'Where can you feel your pulse?', pic: '\uD83E\uDEC0', a: 'wrist', opts: ['wrist', 'nose', 'knee'] },
      { q: 'What is your pulse?', pic: '\uD83E\uDEC0', a: 'beat', opts: ['beat', 'breath', 'rumble'] },
      { q: 'A pulse is counted in…', pic: '\u23F1\uFE0F', a: 'perMinute', opts: ['perMinute', 'stepsMinute', 'metresMinute'] },
    ],
    faster: [
      { q: 'You run fast. What happens to your heart?', pic: '\uD83C\uDFC3', a: 'faster', opts: ['faster', 'slower', 'sameBeat'] },
      { q: 'Why does your heart beat faster when you run?', pic: '\uD83C\uDFC3', a: 'needOxygen', opts: ['needOxygen', 'bonesLonger', 'heartCold'] },
      { q: 'You stop running and sit down. What happens to your heart?', pic: '\uD83E\uDE91', a: 'slowsDown', opts: ['slowsDown', 'speedsUp'] },
    ],
    cells: [
      { q: 'Which cells carry oxygen?', view: 'blood', a: 'redBloodCell', opts: ['redBloodCell', 'whiteBloodCell', 'platelet'] },
      { q: 'Germs get into a cut. Which cells fight them?', view: 'blood', a: 'whiteBloodCell', opts: ['whiteBloodCell', 'redBloodCell', 'plasma'] },
      { q: 'You cut your finger. What helps the cut to stop bleeding?', view: 'blood', a: 'platelet', opts: ['platelet', 'redBloodCell', 'plasma'] },
    ],
    inside: [
      { q: 'Which side of the heart pumps blood to the lungs?', view: 'loops', a: 'rightSide', opts: ['rightSide', 'leftSide'] },
      { q: 'Why does the heart have valves?', view: 'heart', glow: ['valves'], a: 'backwards', opts: ['backwards', 'letAir', 'makeRed'] },
      { q: 'The blood in the left side of the heart has just come from…', view: 'loops', glow: ['leftSide'], a: 'lungs', opts: ['lungs', 'bodyBox', 'stomach'] },
      { q: 'Which blood vessel carries blood from the heart to the body?', view: 'heart', a: 'aorta', opts: ['aorta', 'venaCava', 'pulmonaryVein'] },
    ],
  };

  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.heart = {
    id: 'heart', title: 'My heart and blood', short: 'Heart', emoji: '\uD83E\uDEC0', STAGES, BANKS, OPTS,
    words: { item: 'question', items: 'questions', expert: 'Heart expert', expertLine: 'You know the heart, the blood vessels, what blood carries, and the two loops.' },
  };
})();
