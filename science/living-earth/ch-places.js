// Living Earth – topic: hot and cold places. 5 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 23, id: 'equator-poles', name: 'The Equator and the Poles', skill: 'Hot and cold places', line: 'Find the hot middle and the cold ends of the Earth.', band: 'y2',
      sidetrackable: true, parts: 7, example: 'cold', opening: 'equator',
      steps: [{ note: 'Find the three places' }, { note: 'Hot or very cold' }, { note: 'Put the names on' }] },
    { n: 24, id: 'hot-cold-lands', name: 'Hot lands and cold lands', skill: 'Hot and cold places', line: 'Visit a rainforest, a desert and a land of ice.', band: 'y2',
      sidetrackable: true, parts: 4, example: 'dry', opening: 'wet',
      steps: [{ note: '2 pictures' }, { note: '3 pictures, and what each is like' }, { note: 'Where they are on the Earth' }] },
    { n: 61, id: 'weather-climate', name: 'Weather and climate', skill: 'Climate', line: 'What is today like, and what is it usually like?', band: 'y6',
      sidetrackable: true, parts: 8, example: 'sort', opening: 'sort',
      steps: [{ note: "One day, or many years" }, { note: "Today isn't the climate" }, { note: "How long we watch" }] },
    { n: 62, id: 'climate-zones', name: 'Climate zones', skill: 'Climate', line: 'Carry a thermometer round the Earth.', band: 'y6',
      sidetrackable: true, parts: 8, example: 'find', opening: 'find',
      steps: [{ note: "Hot, cold and in between" }, { note: "The dry zone, and what each is like" }, { note: "The names, and the snowy mountain" }] },
    { n: 63, id: 'what-grows-where', name: 'What grows where', skill: 'Climate', line: 'Give the land a climate and see what grows.', noJump: true, band: 'y6',
      sidetrackable: true, parts: 8, example: 'make', opening: 'make',
      steps: [{ note: "Three places" }, { note: "Grassland too, and the plants" }, { note: "Why, and where on the Earth" }] }
  ];
  Topics.add('places', { title: 'Hot and cold places', icon: 'cactus', STAGES });
})();
