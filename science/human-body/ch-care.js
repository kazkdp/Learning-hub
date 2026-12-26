/* My Body – chapter: keeping my body well (ch-care.js). Reception: clean hands, food and water. Year 2: what I need, food's
   jobs, moving, germs, sleep (pictures: well.js). Year 3: the Sun (light.js) and enough of each food (plate.js). Year 6: weeks of moving, food and sleep over
   time, medicines and things that harm (weeks.js). A grown-up can leave the last one out (game.js, the Grown-ups corner), so it stays the last.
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
    picnic: [thirsty('I am thirsty. What do I need?', 'kidSoft', 'Thirsty means I need a drink.', 'bread'), hungry('I am hungry. What do I need?', 'kidSoft', 'Hungry means I need to eat.', 'hat'), { ...energy('kidRoomSoft'), do: null }],
  };
  // Year 2: a question with its wrong answers, clue and what is said after; o: view or prop, do, say
  const ask = (q, a, wrong, tip, after, o) => Object.assign({ q, a, opts: [a].concat(wrong), tip, after }, q.split(/(?<=[.?!]) /).length > 1 ? { say: q.split(/(?<=[.?!]) /) } : {}, o);
  const NEED_IT = 'Does my body need it, or do I just like it?', FUN = 'Fun things are for playing. My body doesn’t run on them.', FAST = 'My muscles are working hard.';
  const ENERGY = 'Bread, rice, pasta and potato give energy.', MEND = 'Eggs, beans and fish help me mend.', WELL = 'Look for a fruit or a vegetable.';
  const touched = (q, view, a, after) => ask(q, a, ['lamp'], 'What did my hand touch?', after, { view, do: 'left' });
  const soapy = (view) => ask('What takes germs off my hand?', 'soapWater', ['sock'], 'They wash away down the drain.', 'Soap and water take them off.', { view, do: 'washIt' });
  Object.assign(BANKS, {
    // what my body needs
    needNow: [ask('My lips are dry. What do I need?', 'water', ['ball'], 'I need a drink.', 'I needed water.', { view: 'dryFace', do: 'sipIt' }), ask('My tummy rumbles. What do I need?', 'food', ['hat'], 'It is empty.', 'I needed food.', { view: 'side', do: 'munch' })],
    likeIt: [ask('Which one do I like, but not need?', 'drum', ['water', 'food'], 'My body doesn’t need it. It is for fun.', 'I like my drum. My body doesn’t need it.', { view: 'meSoft' })],
    air: [ask('Who needs air?', 'everybody', ['onlyRunners'], 'I breathe when I sleep too.', 'Everybody needs air.', { view: 'asleepBreath', do: 'sleepAir' })],
    // different foods, different jobs
    job: [ask('I want energy to run. Which food?', 'bread', ['orange'], ENERGY, 'Bread gives me energy.', { view: 'side', do: 'perk' }), ask('I want food that helps me mend. Which one?', 'egg', ['pasta'], MEND, 'An egg helps me mend.', { view: 'grazed', do: 'mended' }), ask('What helps keep me well?', 'orange', ['bread'], WELL, 'Oranges help keep me well.', { view: 'side', do: 'lit' })],
    same: [ask('What does the same job as an egg?', 'fish', ['broccoli', 'pasta'], 'It helps me grow and mend.', 'Fish helps me grow and mend too.', { prop: 'egg' })],
    more: [ask('I have only bread. What else does my body need?', 'eggCarrot', ['moreBread'], 'Bread does one job. I need all three.', 'Now I have some of each.', { prop: 'bread' })],
    jobDay: [ask('Rice. Which job does it do?', 'jobEnergy', ['jobMend', 'jobWell'], ENERGY, 'Rice gives me energy.', { prop: 'rice' }), ask('Fish. Which job does it do?', 'jobMend', ['jobEnergy', 'jobWell'], MEND, 'Fish helps me grow and mend.', { prop: 'fish-food' }), ask('A strawberry. Which job does it do?', 'jobWell', ['jobEnergy', 'jobMend'], 'A strawberry is a fruit.', 'Strawberries help keep me well.', { prop: 'strawberry' })],
    // moving makes me strong
    heart: [ask('I am running. How does my heart beat?', 'fast', ['slowly'], FAST, 'My heart beats fast.', { view: 'runnerFast' }), ask('What made my heart slow down?', 'resting', ['running'], 'I sat down.', 'Resting slows my heart down.', { view: 'runnerRests' }), ask('What else gets faster when I run?', 'breathing', ['hairGrows'], 'Look at the air by my nose.', 'I breathe faster too.', { view: 'runnerFast' })],
    which: [ask('Which one gets my heart going?', 'dancing', ['reading'], 'Which one moves my whole body?', 'Dancing makes my heart beat faster.', { prop: 'heart' }), ask('Which one is a rest?', 'reading', ['cycling', 'swimming'], 'My body is still.', 'Reading is a rest. Rest is good too.', { prop: 'heart' })],
    strong: [ask('What does moving often make stronger?', 'muscleHeart', ['eyes'], 'What was working hard?', 'Moving often makes my heart and muscles strong.', { view: 'runner', do: 'runNow' })],
    wheels: [ask('Wheelchair basketball. Is this moving?', 'yes', ['no'], 'Look how fast the arms push.', 'Yes! The heart is going fast.', { prop: 'wheelchair-basketball' }), ask('Which part pushes the wheels?', 'arms', ['legs'], 'Look how fast the arms push.', 'The arms push. They get strong.', { prop: 'wheelchair-basketball' })],
    // germs
    germs: [touched('My hand touched the handle. Where are the germs now?', 'germsTouched', 'handle', 'Some stay on the handle.'), soapy('germsKid')],
    tissue: [ask('I need to sneeze. What do I use?', 'tissue', ['myHand', 'book'], 'It catches the germs, and then it goes in the bin.', 'I catch it in a tissue.', { view: 'sideRoom', do: 'tissue' }), ask('My tissue is used. Where does it go?', 'bin', ['table'], 'Germs are on it.', 'It goes in the bin.', { view: 'tissueUsed', do: 'binIt' })],
    clean: [ask('The hand is washed. Can germs go from it to the apple?', 'no', ['yes'], 'Look for the dots.', 'No. The germs stop here.', { view: 'germsClean', do: 'eatClean' })],
    germsDay: [touched('This is a cup at school. I touched it. Where are the germs?', 'germsCup', 'cup', 'Some stay on the cup.'), soapy('germsCup')].map((g, i) => (i ? g : { ...g, opts: ['cup', 'onBook'] })),
    // sleep
    asleep: [ask('I am asleep. What still works?', 'heart', ['feet'], 'It never stops.', 'My heart still beats.', { view: 'sleepNight', do: 'hearts' }), ask('I slept well. How do I feel?', 'energy', ['tired'], 'Sleep rests my body.', 'I have energy.', { view: 'sleepMorning' })],
    graze: [ask('What happens to my graze while I sleep?', 'mends', ['bigger'], 'My body mends itself.', 'It mends.', { view: 'sleepGraze', do: 'mending' }), ask('I slept only a little. How do I feel?', 'tired', ['energy'], 'My body wanted more rest.', 'I am tired. I need more sleep.', { view: 'sleepLittle', do: 'yawn' })],
    sleepy: [ask('Which helps me get sleepy?', 'dimLight', ['loudDrum', 'running'], 'It is calm and quiet.', 'Dim light helps me get sleepy.', { view: 'sleepEvening', do: 'dim' }), ask('Who needs sleep?', 'everybody', ['onlyBabies'], 'Every body needs rest.', 'Everybody needs sleep.', { view: 'sleepNight' })],
    noon: [ask('The baby is asleep at noon. What is its body doing?', 'growing', ['nothing'], 'Babies grow very fast.', 'The baby is growing.', { view: 'babyNoon', do: 'babyGrow' })],
  });
  const two = (id, word, of, tip) => ({ id, word, of, tip });
  const SORTS = {
    needs: { ask: 'Need it, or like it? Drag each one.', groups: [two('need', 'I need it', ['glass-water', 'need-food'], NEED_IT), two('like', 'I like it', ['ball'], NEED_IT)] },
    needsAir: { ask: 'Need it, or like it? Drag each one.', groups: [two('need', 'I need it', ['glass-water', 'need-food', 'air'], NEED_IT), two('like', 'I like it', ['ball', 'drum'], FUN)] },
    walk: { ask: 'I am packing for a long walk. What do I need?', groups: [two('bag', 'in my bag', ['glass-water', 'sandwich'], 'What does my body need?'), two('home', 'leave at home', ['drum', 'kite'], 'It is for fun. My body doesn’t need it.')] },
    boat: { ask: 'We are going on a boat. What must we take?', groups: [two('boat', 'must take', ['glass-water', 'need-food'], 'What do our bodies need?'), two('home', 'leave at home', ['ball', 'kite'], 'It is for fun. Our bodies don’t need it.')] },
    foods: { ask: 'Which job does each food do? Drag each one.', groups: [two('energy', 'gives me energy', ['bread', 'rice'], 'Is it like bread, or like egg?'), two('grow', 'helps me grow and mend', ['egg', 'beans'], 'Is it like bread, or like egg?')] },
    foods3: { ask: 'Which job does each food do? Drag each one.', groups: [two('energy', 'energy', ['pasta', 'potato'], ENERGY), two('grow', 'grow and mend', ['beans', 'chicken'], 'Eggs, beans, fish and chicken help me grow and mend.'), two('well', 'keep me well', ['carrot', 'broccoli'], 'Carrots and broccoli are vegetables.')] },
    moving: { ask: 'Moving, or resting? Drag each one.', groups: [two('moving', 'moving', ['swimming', 'cycling'], 'Is the heart going fast?'), two('resting', 'resting', ['child-reading', 'asleep'], 'Is the heart going fast?')] },
  };
  const P = (word, prop) => ({ word, prop });
  const OPTS = {
    soap: P('soap', 'soap'), towel: P('towel', 'towel'), water: P('water', 'glass-water'), wash: P('wash my hands', 'clean-hands'), eatApple: P('eat the apple', 'apple'), playBall: P('play with the ball', 'ball'),
    wetIt: P('wet', 'step-wet'), soapIt: P('soap', 'step-soap'), rinseIt: P('rinse', 'step-rinse'), towelIt: P('towel', 'step-towel'), dryHands: P('dry my hands', 'step-towel'),
    bread: P('bread', 'bread'), sandwich: P('sandwich', 'sandwich'), hat: P('hat', 'sunhat'), banana: P('banana', 'banana'), ball: P('ball', 'ball'), shoe: P('shoe', 'shoe'), umbrella: P('umbrella', 'umbrella'),
    tummy: { word: 'tummy', crop: { view: 'front', box: [150, 300, 200, 145] } },
    full: P('full of energy', 'full-of-energy'), hungry: P('still hungry', 'still-hungry'),
    // Year 2
    food: P('food', 'need-food'), drum: P('drum', 'drum'), everybody: P('everybody', 'everybody'), onlyRunners: P('only runners', 'running'), onlyBabies: P('only babies', 'only-babies'),
    orange: P('orange', 'orange'), egg: P('egg', 'egg'), pasta: P('pasta', 'pasta'), fish: P('fish', 'fish-food'), broccoli: P('broccoli', 'broccoli'), eggCarrot: P('egg and carrot', 'egg-carrot'), moreBread: P('more bread', 'more-bread'),
    jobEnergy: P('energy', 'kid-energy'), jobMend: P('grow and mend', 'knee-mended'), jobWell: P('keep me well', 'well-lights'),
    fast: P('fast', 'heart-fast'), slowly: P('slowly', 'heart-slow'), resting: P('resting', 'resting'), running: P('running', 'running'), breathing: P('my breathing', 'air-in'), hairGrows: P('my hair growing', 'head-child'),
    dancing: P('dancing', 'dancing'), reading: P('reading', 'child-reading'), cycling: P('cycling', 'cycling'), swimming: P('swimming', 'swimming'), muscleHeart: P('muscles and heart', 'muscles-heart'), eyes: { word: 'eyes', crop: 'eye' },
    yes: P('Yes'), no: P('No'), arms: { word: 'arms', crop: { view: 'front', box: [70, 170, 120, 380] } }, legs: { word: 'legs', crop: { view: 'front', box: [140, 500, 220, 390] } },
    handle: P('on the handle', 'door-handle'), lamp: P('on the lamp', 'lamp-off'), cup: P('on the cup', 'cup'), book: P('the book', 'book'), onBook: P('on the book', 'book'), soapWater: P('soap and water', 'step-soap'), sock: P('a sock', 'sock'),
    tissue: P('tissue', 'tissue'), myHand: P('my hand', 'hand-young'), bin: P('bin', 'bin'), table: P('table', 'table'),
    heart: P('heart', 'heart'), feet: P('feet', 'foot-card'), energy: P('full of energy', 'kid-energy'), tired: P('tired', 'kid-tired'), mends: P('it mends', 'knee-mended'), bigger: P('it gets bigger', 'knee-bigger'),
    dimLight: P('dim light', 'lamp-dim'), loudDrum: P('loud drum', 'drum'), growing: P('growing', 'grows'), nothing: P('nothing', 'nothing'),
  };
  // ---------- Year 3 (the pictures are light.js and plate.js) ----------
  const which = (q, a, b, names, tip, after) => ask(q, a, [b], tip, after, { look: 'find', names: { [a]: names[0], [b]: names[1] } });
  const jar = (q, a, wrong, tip, after, view, food) => ask(q, a, wrong, tip, after, { view, do: 'add-' + food });
  const NOJAR = 'Which jar is empty?';
  Object.assign(BANKS, {
    offMe: [ask('What keeps the Sun off my face?', 'sunhat', ['oneSock'], 'It goes on my head.', 'My face is in the shade.', { view: 'beachNoon', do: 'hatOn' }), which('It is midday. Where is it safer?', 'in-shade', 'on-sand', ['under the tree', 'on the open sand'], 'Look for the shade.', 'The shade keeps me cool.')],
    eyes: [ask('What helps protect my eyes?', 'sunglasses', ['spoon', 'drum'], 'They go in front of my eyes.', 'Sunglasses help protect my eyes.', { view: 'beachReady', do: 'glassesOn' }), ask('I have sunglasses on. Can I look at the Sun?', 'no', ['yes'], 'Never, not even with sunglasses.', 'No. I never look at the Sun.', { view: 'beachGlasses' })],
    ready: [which('Who is ready for the beach?', 'sun-ready', 'sun-not', ['this one', 'this one'], 'Look what keeps the Sun off.', 'A hat, long sleeves and shade keep the Sun off.')],
    match: [ask('This is a sunny football match. What keeps the Sun off my face?', 'sunhat', ['drum'], 'It goes on my head.', 'My face is in the shade.', { view: 'match', do: 'hatOn' }), ask('This is a sunny football match. What helps protect my legs?', 'suncream', ['oneBook'], 'It goes on my skin.', 'Sun cream helps protect my skin.', { view: 'match', do: 'creamOn' })],
    getFood: [ask('How does my body get its food?', 'eatIt', ['makeIt'], 'Only plants make their own food.', 'I eat it.', { view: 'side', do: 'munch' }), jar('The grow jar is empty. Which food helps me grow?', 'egg', ['bread'], 'Eggs, beans and fish help me grow.', 'An egg helps me grow.', 'noGrow', 'egg'), jar('The energy jar is empty. Which food gives me energy?', 'potato', ['orange'], 'Bread, rice, potatoes and pasta give me energy.', 'A potato gives me energy.', 'noEnergy', 'potato')],
    missing: [jar('My plate has pasta and fish. What is missing?', 'broccoli', ['rice', 'chicken'], NOJAR + ' What keeps me well?', 'Broccoli helps keep me well.', 'noWell', 'broccoli'), ask('Which foods do I need lots of?', 'fruitVeg', ['butter'], 'They fill a big part of the plate.', 'I need lots of fruit and vegetables.', { view: 'plateFull' })],
    lunch: [jar('My lunch has bread and a strawberry. What is missing?', 'cheese', ['pasta', 'orange'], NOJAR + ' What helps me grow?', 'Cheese helps me grow.', 'lunchJars', 'cheese')],
  });
  Object.assign(OPTS, {
    sunhat: P('sunhat', 'sunhat'), oneBook: P('book', 'book'), oneSock: P('sock', 'sock'), sunglasses: P('sunglasses', 'sunglasses'), spoon: P('spoon', 'spoon'), suncream: P('sun cream', 'suncream'), eatIt: P('I eat it', 'need-food'), makeIt: P('I make it from sunlight', 'sun'),
    potato: P('potato', 'potato'), rice: P('rice', 'rice'), chicken: P('chicken', 'chicken'), fruitVeg: P('fruit and vegetables', 'foods-well'), butter: P('butter', 'butter'), cheese: P('cheese', 'cheese'),
  });
  const PLATE = { foods: ['pasta', 'bread', 'egg', 'beans', 'carrot', 'orange'], tips: { energy: 'Which jar is empty? Bread and pasta give me energy.', grow: 'Which jar is empty? Eggs and beans help me grow.', well: 'Which jar is empty? Fruit and vegetables keep me well.' } };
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
    // ---------- Year 2 ----------
    { id: 'needs', name: 'What my body needs', short: 'What I need', band: 'y2', skill: 'Water, food and air',
      line: 'I need water, food and air. Everybody does.',
      steps: [
        { note: 'What do I need? Need it, or like it?', mix: [{ k: 'choose', bank: 'needNow' }, { k: 'sort', bank: 'needs', n: 3 }] },
        { note: 'Sort 5; like, but not need', mix: [{ k: 'sort', bank: 'needsAir', n: 5 }, { k: 'choose', bank: 'likeIt' }] },
        { note: 'Pack for a walk; who needs air?', mix: [{ k: 'sort', bank: 'walk', n: 4 }, { k: 'choose', bank: 'air' }] },
      ],
      another: [{ k: 'sort', bank: 'boat', n: 4 }] },
    { id: 'foodjobs', name: 'Different foods, different jobs', short: 'Food’s jobs', band: 'y2', skill: 'What food does in my body',
      line: 'Some foods give me energy. Some help me grow and mend. Some help keep me well. I need some of each.',
      steps: [
        { note: 'Which food does this job? 2 foods', mix: [{ k: 'choose', bank: 'job' }] },
        { note: 'Sort 4; the same job as an egg', mix: [{ k: 'sort', bank: 'foods', n: 4 }, { k: 'choose', bank: 'same' }] },
        { note: 'Sort 6 into three jobs', mix: [{ k: 'sort', bank: 'foods3', n: 6 }, { k: 'choose', bank: 'more' }] },
      ],
      another: [{ k: 'choose', bank: 'jobDay' }] },
    { id: 'moving', name: 'Moving makes me strong', short: 'Moving', band: 'y2', skill: 'Exercise, heart and breathing',
      line: 'When I move, my heart beats faster and I breathe faster. Moving often makes my heart and muscles strong.',
      steps: [
        { note: 'Fast or slowly?', mix: [{ k: 'choose', bank: 'heart' }] },
        { note: 'Which one moves my body?', mix: [{ k: 'choose', bank: 'which' }] },
        { note: 'Sort 4; what gets stronger', mix: [{ k: 'sort', bank: 'moving', n: 4 }, { k: 'choose', bank: 'strong' }] },
      ],
      another: [{ k: 'choose', bank: 'wheels' }] },
    { id: 'germs', name: 'Germs', short: 'Germs', band: 'y2', skill: 'How germs move, and what stops them',
      line: 'Germs go from my hand to the things I touch. Soap and water take them off. A tissue catches a sneeze.',
      steps: [
        { note: 'Where are the germs now?', mix: [{ k: 'choose', bank: 'germs' }] },
        { note: 'A sneeze, a tissue and the bin', mix: [{ k: 'choose', bank: 'tissue' }] },
        { note: 'Wash, dry, eat in order', mix: [{ k: 'order', path: ['wash', 'dryHands', 'eatApple'], views: ['cleanSteps'], build: true, ask: 'Put them in order. Tap the first.', askFirst: 'Clean hands come before eating.', askHint: 'Clean hands come before eating.' }, { k: 'choose', bank: 'clean' }] },
      ],
      another: [{ k: 'choose', bank: 'germsDay' }] },
    { id: 'sleep', name: 'Sleep', short: 'Sleep', band: 'y2', skill: 'What my body does while I sleep',
      line: 'When I sleep, my heart still beats and I still breathe. My body grows and mends.',
      steps: [
        { note: 'What still works? How do I feel?', mix: [{ k: 'choose', bank: 'asleep' }] },
        { note: 'My graze; only a little sleep', mix: [{ k: 'choose', bank: 'graze' }] },
        { note: 'What helps; who needs sleep?', mix: [{ k: 'choose', bank: 'sleepy' }] },
      ],
      another: [{ k: 'choose', bank: 'noon' }] },
    // ---------- Year 3 ----------
    { id: 'suncare', name: 'Sun and my eyes and skin', short: 'The Sun', band: 'y3', skill: 'Protecting eyes and skin from the Sun',
      line: 'Too much Sun can burn my skin. A hat, long sleeves, sun cream and shade help. I never look at the Sun.',
      steps: [
        { note: 'What keeps the Sun off? Where is it safer?', mix: [{ k: 'choose', bank: 'offMe' }] },
        { note: 'My eyes', mix: [{ k: 'choose', bank: 'eyes' }] },
        { note: 'Who is ready?', mix: [{ k: 'choose', bank: 'ready' }] },
      ],
      another: [{ k: 'choose', bank: 'match' }] },
    { id: 'plate', name: 'Enough of each food', short: 'My plate', band: 'y3', skill: 'Nutrition: different foods in the right amounts',
      line: 'I have to eat. The goodness in food is called nutrition. My body needs different foods, some more than others.',
      steps: [
        { note: 'Which food fills the empty jar?', mix: [{ k: 'choose', bank: 'getFood' }] },
        { note: 'What is missing? What do I need lots of?', mix: [{ k: 'choose', bank: 'missing' }] },
        { note: 'Fill all three jars from 6 foods', mix: [{ k: 'plate', ...PLATE }] },
      ],
      another: [{ k: 'choose', bank: 'lunch' }] },
    // ---------- Year 6 ----------
    { id: 'weeks', name: 'Weeks of moving', short: 'Weeks', band: 'y6', skill: 'What exercise does over time', after: ['heart/platetotoe'],
      line: 'Weeks of moving make my muscles and my heart stronger. If I don\u2019t use a muscle, it gets weaker. It can get strong again.',
      steps: [
        { note: 'The arm in the cast; my heart', mix: [{ k: 'choose', bank: 'weeksOne' }] },
        { note: 'The stairs; one run', mix: [{ k: 'choose', bank: 'weeksTwo' }] },
        { note: 'Strong again; two hearts at rest', mix: [{ k: 'choose', bank: 'weeksThree' }] },
      ],
      another: [{ k: 'choose', bank: 'wheelsDay' }] },
    { id: 'habits', name: 'Food and sleep over time', short: 'Most days', band: 'y6', skill: 'What food and sleep do over time', after: ['heart/platetotoe'],
      line: 'What I do most days adds up. One different day is fine. Sleep, moving and different foods help my body.',
      steps: [
        { note: 'A week of short sleep; one party', mix: [{ k: 'choose', bank: 'habitsOne' }] },
        { note: 'My teeth; thinking at school', mix: [{ k: 'choose', bank: 'habitsTwo' }] },
        { note: 'Which week helps most?', mix: [{ k: 'choose', bank: 'habitsThree' }] },
      ],
      another: [{ k: 'choose', bank: 'teenDay' }] },
    { id: 'medicines', name: 'Medicines and things that harm', short: 'Medicines', band: 'y6', skill: 'What drugs do to the body', after: ['heart/platetotoe'],
      line: 'Medicine helps when a grown-up I trust gives it to me. Smoke, vapes and alcohol can harm my body. I tell a grown-up.',
      steps: [
        { note: 'A tablet; who gives me medicine', mix: [{ k: 'choose', bank: 'medOne' }] },
        { note: 'Smoke, a vape, alcohol', mix: [{ k: 'choose', bank: 'medTwo' }] },
        { note: 'It looks like sweets; medicine can help', mix: [{ k: 'choose', bank: 'medThree' }] },
      ],
      another: [{ k: 'choose', bank: 'medDay' }] },
  ];
  // ---------- Year 6 (the pictures are weeks.js) ----------
  const TELL = 'leaveTell', BEAT = 'A strong heart needs fewer beats.', USE = 'Muscles get stronger when I use them.', NOTMINE = 'It is not mine. Tell a grown-up.';
  Object.assign(BANKS, {
    weeksOne: [which('Which arm was in the cast?', 'arm-thin', 'arm-thick', ['this arm', 'this arm'], 'It wasn\u2019t used for weeks.', 'This arm got thinner in the cast.'), ask('What makes my heart stronger?', 'mostDays', ['sitStill'], USE, 'Moving most days makes my heart stronger.', { prop: 'heart' })],
    weeksTwo: [ask('Who climbs the stairs without puffing?', 'weeksMove', ['weeksSit'], 'Whose heart is stronger?', '8 weeks of moving made my heart stronger.', { view: 'stairsRoom', do: 'goUp' }), ask('I ran once. Are my muscles bigger today?', 'no', ['yes'], 'It takes weeks.', 'No. It takes weeks of moving.', { prop: 'running' })],
    weeksThree: [ask('My arm got weaker. Can it get strong again?', 'yesUse', ['no'], 'Watch the weeks after the cast.', 'Yes. I use it, and it gets strong again.', { view: 'castWeak', do: 'growsBack' }), ask('I am resting. Which heart has had weeks of moving?', 'slowBeat', ['fastBeat'], BEAT, 'The slower, stronger beat. ' + BEAT, { view: 'twoHearts' })],
    wheelsDay: [ask('The child pushes the wheels every day. Which muscles get stronger?', 'arms', ['legs'], 'Which ones do the work?', 'The arm muscles get stronger.', { prop: 'wheelchair-basketball' })],
    habitsOne: [ask('I slept too little for a week. How do I feel?', 'tired', ['energy'], 'My body wanted more rest.', 'I feel tired. It is hard to think.', { view: 'nightsShort' }), ask('I had cake at a party. Did it harm me?', 'no', ['yes'], 'It was only one day.', 'No. One party is fine!', { prop: 'cake' })],
    habitsTwo: [ask('My teeth got holes. What happened most days?', 'sweetDrinks', ['justWater'], 'What leaves sugar on teeth?', 'Sweet drinks leave sugar on my teeth.', { view: 'toothHole' }), ask('What helps me think well at school?', 'goodNight', ['lateNight'], 'Look at the two weeks.', 'A good night\u2019s sleep helps me think.', { prop: 'two-weeks' })],
    habitsThree: [ask('Which week helps my body most?', 'week-all', ['week-sleep', 'week-food'], 'Look for all three.', 'Moving, sleep and different foods all help.', { look: 'find', names: { 'week-all': 'this week', 'week-sleep': 'this week', 'week-food': 'this week' } })],
    teenDay: [ask('The teenager can\u2019t concentrate. What might help first?', 'moreSleep', ['louderDrum'], 'Look at the nights.', 'More sleep might help first.', { view: 'teenNights' })],
    medOne: [ask('I found a tablet. What do I do?', 'tellGrown', ['tasteIt'], 'I don\u2019t know what it is.', 'I don\u2019t touch it. I tell a grown-up.', { view: 'medRoom', do: 'tellThem' }), ask('Who can give me medicine?', 'myGrown', ['aFriend'], 'It has to be the right one, and the right amount.', 'A grown-up who looks after me can.', { prop: 'medicine-bottle' })],
    medTwo: [which('Which lung breathed smoke for years?', 'lung-smoky', 'lung-clean', ['this lung', 'this lung'], 'Smoke leaves dirt behind.', 'Smoke harms my lungs.'), ask('Someone at school offers me a vape. What do I do?', 'sayNo', ['tryIt', 'hideIt'], 'It can harm my lungs.', 'I say no, and I tell a grown-up.', { prop: 'vape' }), ask('Why is alcohol not for children?', 'harmsBody', ['tooCold'], 'Think of what it does inside me.', 'It harms a growing body.', { view: 'glassRoom', do: 'putBack' })],
    medThree: [ask('The bottle looks like sweets. What do I do?', TELL, ['eatOne', 'shareThem'], 'It might be medicine.', 'I leave it, and I tell a grown-up.', { prop: 'sweet-bottle' }), ask('The doctor gave me medicine. Can it help?', 'yesGrown', ['no'], 'The right amount helps.', 'Yes. A grown-up gives me the right amount.', { prop: 'medicine-bottle' })],
    medDay: [ask('Gran\u2019s tablets are on the table. What do I do?', 'leaveTell', ['tasteOne'], NOTMINE, 'I leave them, and I tell a grown-up.', { prop: 'gran-table' }), ask('A drink smells strange at a party. What do I do?', 'leaveTell', ['tryIt'], NOTMINE, 'I leave it, and I tell a grown-up.', { prop: 'strange-drink' })],
  });
  Object.assign(OPTS, {
    mostDays: P('moving most days', 'dancing'), sitStill: P('sitting still every day', 'sitting-day'), weeksMove: P('8 weeks of moving', 'cycling'), weeksSit: P('8 weeks of sitting', 'sitting-day'), yesUse: P('Yes, if I use it'), slowBeat: P('slower, stronger beat', 'heart-slow'), fastBeat: P('faster beat', 'heart-fast'),
    sweetDrinks: P('sweet drinks', 'cola'), justWater: P('water', 'glass-water'), goodNight: P('a good night\u2019s sleep', 'night-long'), lateNight: P('a late night', 'night-short'), moreSleep: P('more sleep', 'bed'), louderDrum: P('a louder drum', 'drum'),
    tellGrown: P('tell a grown-up', 'tell-adult'), tasteIt: P('taste it', 'mouth-child'), myGrown: P('a grown-up who looks after me', 'tell-adult'), aFriend: P('a friend at school', 'school-friend'), sayNo: P('say no and tell a grown-up', 'tell-adult'), tryIt: P('try it', 'mouth-child'), hideIt: P('hide it', 'under-book'),
    harmsBody: P('It harms a growing body', 'person-child'), tooCold: P('It is too cold', 'too-cold'), leaveTell: P('leave it and tell a grown-up', 'tell-adult'), eatOne: P('eat one', 'mouth-child'), shareThem: P('share them', 'school-friend'), tasteOne: P('taste one', 'mouth-child'), yesGrown: P('Yes, if a grown-up gives it to me'),
  });
  window.BodyChapters = window.BodyChapters || {};
  window.BodyChapters.care = {
    id: 'care', title: 'Keeping my body well', short: 'Keeping well', emoji: '🧼', STAGES, BANKS, OPTS, SORTS,
    words: { item: 'question', items: 'questions', expert: 'Body-care expert', expertLine: 'You know how to look after your body.' },
  };
})();
