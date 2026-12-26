/* My Body – the scenes of "Keeping my body well" (scenes-care.js). The kinds of beats are listed at the top of scenes.js. */
(function () {
  'use strict';
  const S = window.BodyScenes = window.BodyScenes || {};
  S.care = {
    cleanhands: { beats: [
      { enter: 'me' },
      { does: 'muddy', say: 'I played outside. My hands are dirty.' },
      { enter: 'wash' },
      { does: 'lens', say: 'Tiny germs are on them too.' },
      { say: 'Some germs can make me ill.' },
      { does: 'away', say: 'Soap and water take them off.' },
      { prop: 'apple', at: [0.91, 0.42], tallAt: [0.3, 0.86], h: 150 },
      { prop: 'toilet', at: [0.91, 0.68], tallAt: [0.7, 0.86], h: 190, say: 'I wash before I eat, and after the toilet.' },
      { clear: 'all' },
      { pull: 'tap', tag: 'turn', ask: 'Turn the tap.', then: 'Water on.' },
      { pull: 'pump', tag: 'press', ask: 'Press the soap.', then: 'Now soap.' },
      { prop: 'foam', to: 'hand', off: [0, -0.9], h: 90 },
      { brush: 'foam', on: 'hand', own: 'rub', w: 300, h: 260, r: 74, need: 0.6, putAway: true, tag: 'rub', ask: 'Rub the soap on my hands.', then: 'Rub, rub. The soap lifts them off.' },
      { pull: 'under', tag: 'pull', ask: 'Pull my hands under the water.', then: 'Away they go.' },
      { pull: 'towel', tag: 'dry', ask: 'Bring the towel to my hands.', then: 'My hands are clean and dry.' },
      { say: 'One good wash is enough.' },
    ], end: 'Now you tell me what comes next.' },

    foodwater: { beats: [
      { enter: 'side' },
      { does: 'sit', say: 'I ran and ran. Now I am tired.' },
      { does: 'nod', say: 'My mouth is dry. I am thirsty.' },
      { does: 'tummy', say: 'My tummy rumbles. I am hungry.' },
      { pull: 'tipGlass', tag: 'drink', ask: 'Bring me the water, and tip it.', then: 'Water! I needed that.' },
      { pull: 'bite', bite: 1, tag: 'eat', rest: false, ask: 'Bring the banana to my mouth.' },
      { pull: 'bite', bite: 2, tag: 'eat', rest: false, ask: 'One more bite.' },
      { pull: 'bite', bite: 3, tag: 'eat', ask: 'And one more.', then: 'Food gives me energy.' },
      { pull: 'standUp', tag: 'pull', ask: 'Pull me up.', then: 'Now I can run again!' },
    ], end: 'Now you tell me what I need.' },

    // ---------- Year 2 (the pictures are well.js) ----------
    needs: { beats: [
      { enter: 'me' }, { stand: [0.3, 1], tall: [0.3, 0.9] },
      { prop: 'ball', off: [0, 0], at: [0.62, 0.46], tallAt: [0.72, 0.36], h: 170 }, { prop: 'drum', off: [0, 0], at: [0.84, 0.46], tallAt: [0.72, 0.56], h: 190, say: 'There are things I like, and things I need.' },
      { clear: 'all' },
      { prop: 'glass-water', off: [0, 0], at: [0.56, 0.5], tallAt: [0.72, 0.3], h: 200, say: 'I need water.' }, { prop: 'need-food', off: [0, 0], at: [0.73, 0.5], tallAt: [0.72, 0.5], h: 170, say: 'I need food.' }, { prop: 'air', off: [0, 0], at: [0.9, 0.5], tallAt: [0.72, 0.68], h: 130, say: 'I need air.' },
      { clear: 'all' }, { stand: [0.5, 1] },
      { close: 'breathe', from: 'chest' }, { does: 'puff', say: 'I ran fast. Now I puff.' },
      { pull: 'airIn', tag: 'in', rest: false, ask: 'Pull the air in.' }, { pull: 'airOut', tag: 'out', ask: 'Let the air out.' },
      { does: 'breath', say: 'Slower now.' },
      { pull: 'airIn', tag: 'in', rest: false, ask: 'Pull it in again.' }, { pull: 'airOut', tag: 'out', ask: 'Let it out slowly.', then: 'I need air, all the time.' },
      { close: 'dryFace', from: 'head', say: 'My lips are dry.' },
      { pull: 'sipWater', tag: 'drink', rest: false, ask: 'Bring me the water.', then: 'I needed water.' },
      { back: 'head' }, { enter: 'side' }, { does: 'tummy', say: 'My tummy rumbles.' },
      { pull: 'feed', food: 'sandwich', gives: 'energy', late: 1200, tag: 'eat', ask: 'Bring me the sandwich.', then: 'I needed food.' },
      { enter: 'three' }, { does: 'wave', who: 'all', say: 'Everybody needs water, food and air.' },
    ], end: 'Now you tell me what I need.' },

    foodjobs: { beats: [
      { enter: 'sideRoom' }, { stand: [0.28, 1], tall: [0.3, 0.8] },
      { say: 'Food does three jobs in me.' },
      { prop: 'foods-energy', off: [0, 0], at: [0.72, 0.52], tallAt: [0.7, 0.45], h: 430, say: 'Bread, rice, pasta and potato give me energy.' }, { clear: 'all' },
      { prop: 'foods-mend', off: [0, 0], at: [0.72, 0.52], tallAt: [0.7, 0.45], h: 430, say: 'Eggs, beans, fish and chicken help me grow and mend.' }, { clear: 'all' },
      { prop: 'foods-well', off: [0, 0], at: [0.72, 0.52], tallAt: [0.7, 0.45], h: 430, say: 'Fruit and vegetables help keep me well.' }, { say: 'Carrots and broccoli are vegetables.' }, { clear: 'all' },
      { stand: [0.45, 1] },
      { pull: 'feed', food: 'bread', gives: 'energy', late: 1500, tag: 'eat', ask: 'Give me the bread.', then: 'Energy!' },
      { does: 'grazed', say: 'I have a small graze on my knee.' },
      { pull: 'feed', food: 'egg', gives: 'mend', late: 1500, tag: 'eat', ask: 'Give me the egg.', then: 'It helps me mend.' },
      { pull: 'feed', food: 'orange', gives: 'well', late: 1500, tag: 'eat', ask: 'Give me the orange.', then: 'It helps keep me well.' },
      { say: 'I need some of each.' },
    ], end: 'Now you tell me the jobs.' },

    moving: { beats: [
      { enter: 'runner' },
      { say: 'I am resting. My heart beats slowly.' },
      { does: 'runNow', say: 'I run. My heart beats faster.' },
      { pull: 'run', tag: 'run', rest: false, ask: 'Pull me along, and look at my heart.', then: 'Boom, boom! Faster.' },
      { say: 'I breathe faster too.' }, { say: 'A fast heart is fine. It is working.' },
      { pull: 'slow', tag: 'slow', rest: false, ask: 'Now pull it back.', then: 'Now it slows down.' },
      { say: 'Moving often makes my heart and muscles strong.' }, { say: 'Rest is good for me too.' },
      { move: 'Now you. March ten steps. Feel your chest.', does: 'march' },
    ], end: 'Now you tell me.' },

    germs: { beats: [
      { enter: 'germsRoom' },
      { say: 'Germs are too small to see.' }, { say: 'These dots show us where they go.' }, { say: 'Most germs don’t hurt me. Some can make me ill.' },
      { pull: 'toHandle', tag: 'touch', rest: false, ask: 'Put my hand on the handle.', then: 'Some stay here.' },
      { does: 'kidComes', say: 'Here is a child’s hand.' },
      { pull: 'toHandle', tag: 'touch', rest: false, ask: 'Put this hand on the handle.', then: 'Now germs are on this hand too.' },
      { pull: 'toApple', tag: 'touch', rest: false, ask: 'Now touch the apple.', then: 'Now they are on the apple.' },
      { does: 'again', say: 'Let’s go back, and wash first.' },
      { pull: 'toTap', tag: 'wash', rest: false, ask: 'Bring the hand to the tap.', then: 'Soap and water take them off.' },
      { pull: 'toApple', tag: 'touch', rest: false, ask: 'Now touch the apple.', then: 'Clean hands. The germs stop here.' },
      { enter: 'sideRoom' }, { does: 'sneeze', say: 'A sneeze has germs too.' },
      { does: 'tissue', say: 'I catch it in a tissue.' }, { does: 'binIt', say: 'Then I bin it, and wash my hands.' },
      { say: 'One good wash is enough.' },
    ], end: 'Now you tell me about germs.' },

    sleep: { beats: [
      { enter: 'sleepRoom' },
      { does: 'yawn', say: 'I am tired. My eyes close.' }, { does: 'dim', say: 'Dim light helps me get sleepy.' },
      { does: 'hearts', say: 'Look at my heart, and my chest.' },
      { pull: 'moonIn', tag: 'pull', rest: false, ask: 'Pull the Moon up.', then: 'Good night.' },
      { say: 'My heart still beats. I still breathe.' },
      { pull: 'nightOn', tag: 'pull', rest: false, ask: 'Pull the Moon on. Look at my knee.', then: 'I am mending. My bones grow a tiny bit.' },
      { say: 'My body grows and mends while I sleep.' },
      { pull: 'sunUp', tag: 'pull', rest: false, ask: 'Pull the Sun up.', then: 'Good morning! I have energy.' },
      { does: 'stretch' },
      { enter: 'kidRoom' }, { does: 'jump' },
      { say: 'If I sleep only a little, I feel tired.' }, { say: 'If I can’t sleep, I rest quietly. That helps too.' }, { say: 'Everybody needs sleep.' },
    ], end: 'Now you tell me about sleep.' },
  };
})();
