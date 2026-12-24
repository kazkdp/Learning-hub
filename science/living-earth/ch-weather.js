// Living Earth – topic: the weather. 8 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 1, id: 'sun-cloud-rain', name: 'Sun, cloud, rain', skill: 'Finding the weather', band: 'eyfs',
      line: 'Find the Sun, the cloud and the rain.', parts: 9,
      steps: [{ note: '2 things stay bright, far apart' }, { note: '3 things stay bright' }, { note: 'The whole picture' }] },
    { n: 2, id: 'wind-snow', name: 'Wind and snow', skill: 'Making the weather', skills: { find: 'Finding the weather' }, band: 'eyfs',
      line: 'Now you make the weather.', noJump: true, parts: 11,
      steps: [{ note: '2 to choose from' }, { note: '3 to choose from' }, { note: 'The whole picture, and 4 pieces' }] },
    { n: 3, id: 'weather-words', name: 'What is the weather?', skill: 'Weather words', band: 'eyfs',
      line: 'Say what the weather is like.', noJump: true, parts: 7,
      steps: [{ note: '2 words, read out straight away' }, { note: '3 words, read out after a pause' }, { note: '3 words, in the hill and sea places' }] },
    { n: 4, id: 'hot-cold', name: 'Hot and cold', skill: 'Hot and cold', band: 'eyfs',
      line: 'Find out what is hot and what is cold.', noJump: true, sidetrackable: true, parts: 9, example: 'melt', opening: 'melt',
      steps: [{ note: 'Hot or cold, with real things' }, { note: 'More things, and keeping ice cold' }, { note: 'The ice melting, in order' }] },
    { n: 7, id: 'fog-rainbow-storm', name: 'Fog, rainbow and storm', skill: 'More weather', band: 'y1',
      line: 'Meet three new kinds of weather.', sidetrackable: true, parts: 10, example: 'press', opening: 'storm',
      steps: [{ note: 'Find the new weather, 2 bright' }, { note: '3 bright, and make a rainbow from 3 pieces' }, { note: 'The whole picture, and 4 pieces' }] },
    { n: 20, id: 'weather-signs', name: 'Weather signs', skill: 'Weather maps', line: 'Each weather has its own sign.', band: 'y2',
      sidetrackable: true, parts: 6, example: 'put-rain', opening: 'put-sun',
      steps: [{ note: '2 signs or words' }, { note: '3 signs or words' }, { note: 'Reading the whole map' }] },
    { n: 21, id: 'weather-week', name: 'A week of weather', skill: 'Weather maps', line: 'The weather changes from day to day.', band: 'y2',
      sidetrackable: true, parts: 7, example: 'day', opening: 'day',
      steps: [{ note: '3 days' }, { note: '5 days, and what each day was like' }, { note: 'Counting days' }] },
    { n: 22, id: 'measure-weather', name: 'Measure the weather', skill: 'Measuring the weather', line: 'Two tools that measure the weather.', noJump: true, band: 'y2',
      sidetrackable: true, parts: 6, example: 'up', opening: 'fill',
      steps: [{ note: 'Make the tools move' }, { note: 'Read the tools' }, { note: 'Name the tools' }] }
  ];
  Topics.add('weather', { title: 'The weather', icon: 'sun', STAGES });
})();
