// Living Earth – topic: rivers. 8 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 40, id: 'river-start', name: 'From start to sea', skill: 'Rivers', line: 'Follow a river from its start to its end.', band: 'y4',
      sidetrackable: true, parts: 6, example: 'source', opening: 'mouth',
      steps: [{ note: "Start and end, on many rivers" }, { note: "Which way the water runs" }, { note: "The words, without the picture" }] },
    { n: 41, id: 'river-parts', name: 'Parts of a river', skill: 'Rivers', line: 'Two more river words, then label it all.', noJump: true, band: 'y4',
      sidetrackable: true, parts: 6, example: 'bank', opening: 'tributary',
      steps: [{ note: "Two new words" }, { note: "One name at a time" }, { note: "All four names" }] },
    { n: 47, id: 'weathering', name: 'Ice breaks rock', skill: 'How rivers change the land', line: 'Find out how water can break a rock.', band: 'y5',
      sidetrackable: true, parts: 8, example: 'which', opening: 'crack',
      steps: [{ note: "What the ice does" }, { note: "In order, and how long" }, { note: "Why, and the word" }] },
    { n: 48, id: 'erosion', name: 'The river carries the bits', skill: 'How rivers change the land', line: 'Put sand in the river and see where it goes.', noJump: true, band: 'y5',
      sidetrackable: true, parts: 8, example: 'stop', opening: 'stop',
      steps: [{ note: "Fast water, slow water" }, { note: "In order, and which is which" }, { note: "The word, without the picture" }] },
    { n: 49, id: 'waterfall', name: 'How a waterfall is made', skill: 'How rivers change the land', line: 'Watch a river make a waterfall.', band: 'y5',
      sidetrackable: true, parts: 8, example: 'faster', opening: 'faster',
      steps: [{ note: "Hard and soft rock" }, { note: "What happens next" }, { note: "Which river, and how long" }] },
    { n: 50, id: 'meander', name: 'Bends in a river', skill: 'How rivers change the land', line: 'Watch a bend grow.', noJump: true, band: 'y5',
      sidetrackable: true, parts: 8, example: 'side', opening: 'side',
      steps: [{ note: "Find the bend and its two sides" }, { note: "What the water does there" }, { note: "The word, without the picture" }] },
    { n: 51, id: 'flood', name: 'When a river floods', skill: 'How rivers change the land', line: 'See what happens after lots of rain.', band: 'y5',
      sidetrackable: true, parts: 8, example: 'make', opening: 'is',
      steps: [{ note: "What a flood is" }, { note: "In order, and why" }, { note: "What happens after" }] },
    { n: 52, id: 'river-story', name: "The river's whole story", skill: 'How rivers change the land', line: 'Travel the whole river, from start to sea.', noJump: true, band: 'y5',
      sidetrackable: true, parts: 7, example: 'put', opening: 'high',
      steps: [{ note: "One piece, and high or low land" }, { note: "How it was made" }, { note: "The whole river" }] }
  ];
  Topics.add('rivers', { title: 'Rivers', icon: 'long-river', STAGES });
})();
