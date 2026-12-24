// Living Earth – topic: inside the Earth. 8 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 53, id: 'inside-earth', name: 'Inside the Earth', skill: 'Inside the Earth', line: 'Lift out a slice and look inside.', band: 'y6',
      sidetrackable: true, parts: 8, example: 'find', opening: 'find',
      steps: [{ note: "Find the layers" }, { note: "All four, and where it is hottest" }, { note: "Put the names on" }] },
    { n: 54, id: 'layers-made-of', name: 'What the layers are made of', skill: 'Inside the Earth', line: 'Find out what is solid and what is liquid.', noJump: true, band: 'y6',
      sidetrackable: true, parts: 8, example: 'sort', opening: 'sort',
      steps: [{ note: "Rock or metal, and the liquid one" }, { note: "Solid or liquid" }, { note: "All about each layer" }] },
    { n: 55, id: 'plates', name: "The Earth's plates", skill: 'Inside the Earth', line: 'The outside of the Earth is a giant jigsaw.', band: 'y6',
      sidetrackable: true, parts: 8, example: 'edge', opening: 'edge',
      steps: [{ note: "Plates and their edges" }, { note: "How far, and what is on them" }, { note: "Millions of years" }] },
    { n: 56, id: 'fold-mountains', name: 'Making mountains', skill: 'Inside the Earth', line: 'Push two plates together and see what the rock does.', band: 'y6',
      sidetrackable: true, parts: 8, example: 'make', opening: 'make',
      steps: [{ note: "Push, and find the folds" }, { note: "How, and how long" }, { note: "The shell on the mountain" }] },
    { n: 57, id: 'volcano-inside', name: 'Inside a volcano', skill: 'Volcanoes and earthquakes', line: 'Open a volcano and look inside.', band: 'y6',
      sidetrackable: true, parts: 8, example: 'find', opening: 'find',
      steps: [{ note: "Find the parts" }, { note: "Which one is a volcano?" }, { note: "The names, and where magma comes from" }] },
    { n: 58, id: 'eruption', name: 'A volcano erupts', skill: 'Volcanoes and earthquakes', line: 'Let it happen one step at a time.', noJump: true, band: 'y6',
      sidetrackable: true, parts: 8, example: 'next', opening: 'next',
      steps: [{ note: "What happens next" }, { note: "The whole order" }, { note: "How a volcano grows" }] },
    { n: 59, id: 'earthquakes', name: 'Earthquakes', skill: 'Volcanoes and earthquakes', line: 'Find out why the ground shakes.', band: 'y6',
      sidetrackable: true, parts: 8, example: 'slipped', opening: 'stuck',
      steps: [{ note: "Stuck or slipped" }, { note: "In order, and why" }, { note: "Where it shakes most" }] },
    { n: 60, id: 'where-they-are', name: 'Where earthquakes and volcanoes are', skill: 'Volcanoes and earthquakes', line: 'Find the pattern on the map.', noJump: true, band: 'y6',
      sidetrackable: true, parts: 8, example: 'more', opening: 'more',
      steps: [{ note: "Near or far from an edge" }, { note: "Find the hidden edge" }, { note: "Volcanoes too" }] }
  ];
  Topics.add('earth', { title: 'Inside the Earth', icon: 'volcano-a', STAGES });
})();
