// Living Earth – topic: the seasons. 6 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 6, id: 'summer-winter', name: 'Summer and winter', skill: 'The seasons', band: 'eyfs',
      line: 'See the same tree in summer and winter.', sidetrackable: true, parts: 11, example: 'winter', opening: 'summer',
      steps: [{ note: 'Two trees' }, { note: 'The words, and what I wear' }, { note: 'Warmest and coldest too' }] },
    { n: 8, id: 'spring-autumn', name: 'Spring and autumn', skill: 'The seasons', band: 'y1',
      line: 'Two more seasons for the same tree.', sidetrackable: true, parts: 8, example: 'autumn', opening: 'spring',
      steps: [{ note: '2 trees, spring or autumn is always the answer' }, { note: '3 pictures, or 3 words' }, { note: 'All 4 pictures, or 4 words' }] },
    { n: 9, id: 'round-year', name: 'Round the year', skill: 'The order of the seasons', band: 'y1',
      line: 'The seasons go round and round.', noJump: true, sidetrackable: true, parts: 9, example: 'spring', opening: 'summer',
      steps: [{ note: '1 gap, 2 trees' }, { note: '1 gap, 3 pictures' }, { note: '2 gaps, 3 pictures, no words on the ring' }] },
    { n: 10, id: 'season-weather', name: 'Weather in each season', skill: 'The seasons', band: 'y1',
      line: 'What is the weather like in each season?', sidetrackable: true, parts: 7, example: 'snow', opening: 'snow',
      steps: [{ note: '2 gardens' }, { note: '3 gardens, and yes or no' }, { note: '4 gardens, and yes or no' }] },
    { n: 11, id: 'long-short-days', name: 'Long days and short days', skill: 'Day and night', band: 'y1',
      line: 'Is it light or dark in the evening?', sidetrackable: true, parts: 10, example: 'dark', opening: 'light',
      steps: [{ note: 'Light or dark, then watch the Sun' }, { note: 'The words long and short' }, { note: 'No garden to help: only light or dark' }] },
    { n: 12, id: 'season-fix', name: 'What is wrong?', skill: 'The seasons', band: 'y1',
      line: 'One thing is in the wrong season. Find it.', noJump: true, sidetrackable: true, parts: 5, example: 'summer-tree', opening: 'winter-hat',
      steps: [{ note: '2 things stay bright' }, { note: '3 things stay bright, all four seasons' }, { note: 'The whole picture' }] }
  ];
  Topics.add('seasons', { title: 'The seasons', icon: 'tree-autumn-big', STAGES });
})();
