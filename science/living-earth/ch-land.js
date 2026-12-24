// Living Earth – topic: the land. 7 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 13, id: 'land-words', name: 'High land and low land', skill: 'Land words', line: 'Find the hill, the mountain, the valley and the forest.', band: 'y2',
      sidetrackable: true, parts: 7, example: 'mountain', opening: 'forest',
      steps: [{ note: '2 things stay bright' }, { note: '3 things stay bright, and the valley' }, { note: 'The whole picture' }] },
    { n: 14, id: 'water-words', name: 'River, lake and sea', skill: 'Land words', line: 'Find three kinds of water.', band: 'y2',
      sidetrackable: true, parts: 6, example: 'lake', opening: 'river',
      steps: [{ note: '2 things stay bright' }, { note: '3 things stay bright, and what each water is like' }, { note: 'The whole picture' }] },
    { n: 15, id: 'coast', name: 'Where the land meets the sea', skill: 'Land words', line: 'Find the beach, the cliff and the island.', band: 'y2',
      sidetrackable: true, parts: 5, example: 'cliff', opening: 'island',
      steps: [{ note: '2 things stay bright' }, { note: '3 things stay bright, and what each one is like' }, { note: 'The whole picture' }] },
    { n: 16, id: 'label-land', name: 'Label the land', skill: 'Labelling the land', line: 'Put the names on the picture.', noJump: true, band: 'y2',
      sidetrackable: true, parts: 4, example: 'river', opening: 'lake',
      steps: [{ note: '2 names to choose from' }, { note: '3 names' }, { note: '4 names' }] },
    { n: 17, id: 'land-back', name: 'Put the land back', skill: 'Where things belong', line: 'Every place has its spot.', noJump: true, band: 'y2',
      sidetrackable: true, parts: 4, example: 'mountain', opening: 'island',
      steps: [{ note: '2 rings, one piece out' }, { note: '3 rings, one piece out' }, { note: '3 pieces out, 4 rings' }] },
    { n: 18, id: 'from-above', name: 'From the side and from above', skill: 'Looking from above', line: 'See the world like a bird.', noJump: true, band: 'y2',
      sidetrackable: true, parts: 6, example: 'slide', opening: 'house',
      steps: [{ note: '2 things stay bright' }, { note: '3 things stay bright, and where we look from' }, { note: 'The whole picture' }] },
    { n: 19, id: 'land-fix', name: 'Fix the label', skill: 'Labelling the land', line: 'One name is in the wrong place. Find it.', noJump: true, band: 'y2',
      sidetrackable: true, parts: 3, example: 'sea', opening: 'forest',
      steps: [{ note: '2 names' }, { note: '3 names' }, { note: '4 names' }] }
  ];
  Topics.add('land', { title: 'The land', icon: 'land-mountain', STAGES });
})();
