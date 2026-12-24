// Living Earth – topic: day, night and space. 8 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 5, id: 'day-night', name: 'Day and night', skill: 'Day and night', band: 'eyfs',
      line: 'Find out about day and night.', sidetrackable: true, parts: 9, example: 'sun', opening: 'stars',
      steps: [{ note: '2 to choose from, with the Sun, Moon and stars to help' }, { note: 'The words day and night' }, { note: 'An empty sky: only light or dark' }] },
    { n: 31, id: 'shadows', name: 'Shadows', skill: 'Shadows', line: 'What makes a shadow?', band: 'y3',
      sidetrackable: true, parts: 5, example: 'shadow', opening: 'shadow',
      steps: [{ note: 'Find the shadow' }, { note: 'Which side it is on' }, { note: 'Find the Sun from the shadow' }] },
    { n: 32, id: 'shadow-day', name: 'Shadows through the day', skill: 'Shadows', line: 'Watch a shadow change from morning to evening.', noJump: true, band: 'y3',
      sidetrackable: true, parts: 4, example: 'short', opening: 'long',
      steps: [{ note: 'Move the Sun' }, { note: 'Read the shadow' }, { note: 'Say when and why' }] },
    { n: 42, id: 'sun-earth-moon', name: 'Sun, Earth and Moon', skill: 'Earth and space', line: 'Leave the ground and look at the Earth from space.', band: 'y5',
      sidetrackable: true, parts: 8, example: 'find', opening: 'find',
      steps: [{ note: "Find them, and the Earth's shape" }, { note: "The star, the biggest and the smallest" }, { note: "Names and order" }] },
    { n: 43, id: 'earth-turns', name: 'Why we have day and night', skill: 'Earth and space', line: 'Turn the Earth and make it night.', noJump: true, band: 'y5',
      sidetrackable: true, parts: 8, example: 'night', opening: 'night',
      steps: [{ note: "Turn it to day and to night" }, { note: "What we see, and how long" }, { note: "The other side, and why" }] },
    { n: 44, id: 'sun-seems', name: 'The Sun seems to move', skill: 'Earth and space', line: 'Find out what is really moving.', noJump: true, band: 'y5',
      sidetrackable: true, parts: 8, example: 'up', opening: 'up',
      steps: [{ note: "Make the Sun come up and go down" }, { note: "What moves, and what only seems to" }, { note: "Morning or evening" }] },
    { n: 45, id: 'one-year', name: 'One day, one year', skill: 'Earth and space', line: 'Take the Earth all the way round the Sun.', band: 'y5',
      sidetrackable: true, parts: 7, example: 'year', opening: 'long',
      steps: [{ note: "One day or one year" }, { note: "Days and years in other pictures" }, { note: "Months and days in a year" }] },
    { n: 46, id: 'moon-round', name: 'The Moon goes round the Earth', skill: 'Earth and space', line: 'Send the Moon round the Earth.', noJump: true, band: 'y5',
      sidetrackable: true, parts: 8, example: 'round', opening: 'round',
      steps: [{ note: "What goes round what, and its light" }, { note: "When we see it" }, { note: "One day, four weeks, one year" }] }
  ];
  Topics.add('sky', { title: 'Day, night and space', icon: 'moon', STAGES });
})();
