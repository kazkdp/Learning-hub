// Living Earth – topic: water. 7 stages. How topics work is in topics.js.
(() => {
  const STAGES = [
    { n: 33, id: 'three-waters', name: 'Ice, water and vapour', skill: 'Ice, water and vapour', line: 'Water can be three things.', band: 'y4',
      sidetrackable: true, parts: 6, example: 'ice', opening: 'vapour',
      steps: [{ note: "Pictures of all three" }, { note: "The names, and ice melting" }, { note: "The puddle drying, and what I can't see" }] },
    { n: 34, id: 'solid-liquid-gas', name: 'Solid, liquid, gas', skill: 'Solid, liquid, gas', line: 'Some things pour. Some keep their shape. Some spread out.', band: 'y4',
      sidetrackable: true, parts: 7, example: 'pours', opening: 'spreads',
      steps: [{ note: "What each one does" }, { note: "Sorting many things" }, { note: "Ice, water and vapour too" }] },
    { n: 35, id: 'melt-freeze', name: 'Melting and freezing', skill: 'Melting and freezing', line: 'Make ice, then melt it.', noJump: true, band: 'y4',
      sidetrackable: true, parts: 7, example: 'freeze', opening: 'melt',
      steps: [{ note: "Freezer or sunny window" }, { note: "Melting or freezing, in other places" }, { note: "0 degrees" }] },
    { n: 36, id: 'drying-up', name: 'Drying up', skill: 'The water cycle', line: 'Where does a puddle go?', band: 'y4',
      sidetrackable: true, parts: 7, example: 'first', opening: 'first',
      steps: [{ note: "What dries first" }, { note: "Where the water goes, and its name" }, { note: "The salt stays behind" }] },
    { n: 37, id: 'drops-on-glass', name: 'Drops on a cold glass', skill: 'The water cycle', line: 'Where do the drops come from?', band: 'y4',
      sidetrackable: true, parts: 8, example: 'cold', opening: 'cold',
      steps: [{ note: "Cold things, and where the drops come from" }, { note: "The name, and clouds" }, { note: "Evaporation or condensation" }] },
    { n: 38, id: 'drop-journey', name: 'The drop’s journey', skill: 'The water cycle', line: 'Follow one drop all the way round.', noJump: true, band: 'y4',
      sidetrackable: true, parts: 9, example: 'cloud', opening: 'river',
      steps: [{ note: "What happens next" }, { note: "One gap in the ring" }, { note: "The whole journey" }] },
    { n: 39, id: 'water-names', name: 'The science names', skill: 'The water cycle', line: 'Put the science names on the journey.', noJump: true, band: 'y4',
      sidetrackable: true, parts: 5, example: 'evaporation', opening: 'precipitation',
      steps: [{ note: "Names on the arrows, in three lands" }, { note: "Rain, snow, sleet and hail" }, { note: "The meaning, without the picture" }] }
  ];
  Topics.add('water', { title: 'Water', icon: 'drop', STAGES });
})();
