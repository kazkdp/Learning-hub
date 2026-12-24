// Living Earth – topic: under my feet. 6 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 25, id: 'dig-down', name: 'Dig down', skill: 'Under the ground', line: 'What is under the grass?', band: 'y3',
      sidetrackable: true, parts: 7, example: 'dig', opening: 'rock',
      steps: [{ note: 'Find the layers' }, { note: 'What is under it' }, { note: 'Build the ground' }] },
    { n: 26, id: 'soil', name: 'What is soil made of?', skill: 'Under the ground', line: 'Look closely at a handful of soil.', band: 'y3',
      sidetrackable: true, parts: 6, example: 'stone', opening: 'leaf',
      steps: [{ note: '2 things, very different' }, { note: 'More bits' }, { note: 'Animals too, and what soil is' }] },
    { n: 27, id: 'four-rocks', name: 'Four rocks', skill: 'Rocks', line: 'Meet granite, sandstone, slate and chalk.', band: 'y3',
      sidetrackable: true, parts: 5, example: 'look', opening: 'chalk',
      steps: [{ note: '2 rocks' }, { note: '3 rocks, and their names' }, { note: '4 rocks, close up' }] },
    { n: 28, id: 'test-rocks', name: 'Testing rocks', skill: 'Rocks', line: 'Drip water on them. Scratch them.', noJump: true, band: 'y3',
      sidetrackable: true, parts: 7, example: 'chalk', opening: 'granite',
      steps: [{ note: 'Test first, then answer' }, { note: 'All four rocks, and scratching' }, { note: 'Think first, then test' }] },
    { n: 29, id: 'fossil-made', name: 'How a fossil is made', skill: 'Fossils', line: 'Follow a seashell for a very long time.', band: 'y3',
      sidetrackable: true, parts: 6, example: 'cover', opening: 'find',
      steps: [{ note: 'What happens next' }, { note: 'How long, and what it turns into' }, { note: 'All of it, 3 choices' }] },
    { n: 30, id: 'fossil-story', name: 'The fossil’s story', skill: 'Fossils', line: 'Put the story in order.', noJump: true, band: 'y3',
      sidetrackable: true, parts: 5, example: 'first', opening: 'gap4',
      steps: [{ note: 'One gap, 2 pictures' }, { note: 'Two gaps, 3 pictures' }, { note: 'The whole story, 4 pictures' }] }
  ];
  Topics.add('ground', { title: 'Under my feet', icon: 'fossil', STAGES });
})();
