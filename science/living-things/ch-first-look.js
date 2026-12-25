// The chapter owns the teaching sequence. Each ID is stable across future insertions.
const FirstLook = (() => {
  'use strict';
  const STAGES = [{
    id: 'new-leaf', band: 'eyfs', name: 'Grow a sunflower',
    line: 'Plant a seed and see what grows.', skill: 'How a seed grows into a plant',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Plant a seed, water it, and name the seed and the root' },
      { note: 'Say what comes next, and what came before' },
      { note: 'Do it again with a marigold' }
    ]
  }, {
    id: 'leaf-flower', band: 'eyfs', name: 'The ladybird walk',
    line: 'Take the ladybird up the plant.', skill: 'The parts of a plant, and what holds it up',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Take the ladybird to the stem, a leaf and the flower, and see what roots do' },
      { note: 'Say where she is, and put back a missing part' },
      { note: 'Find the same parts on a marigold' }
    ]
  }, {
    id: 'apple-branch', band: 'eyfs', name: 'Round and round',
    line: 'Turn the wheel from seed to seed.', skill: 'A flower makes new seeds',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find the new seeds in the flower, and plant one' },
      { note: 'Fill the missing pieces of the wheel, and say what comes next' },
      { note: 'Do it again with a marigold' }
    ]
  }, {
    id: 'garden-animals', band: 'eyfs', name: 'Who lives here?',
    line: 'Lift the leaf.', skill: 'Recognising animals',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find the snail, the worm and the ladybird' },
      { note: 'Say where each one lives and what it eats' },
      { note: 'Take every animal home' }
    ]
  }, {
    id: 'bird-close', band: 'eyfs', name: 'Look closely at a bird',
    line: 'Open its wing.', skill: 'Bird parts and their uses',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Name the beak, wing and feet of a robin' },
      { note: 'What each part does, and a duck' },
      { note: 'Compare a robin, a duck and a heron' }
    ]
  }, {
    id: 'pond-shore', band: 'eyfs', name: 'The pond and the seashore',
    line: 'Take the crab home.', skill: 'Comparing environments',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Name the two places, and take the frog and crab home' },
      { note: 'What grows and lives in each place' },
      { note: 'Another pond and another seashore' }
    ]
  }];

  return {title:'First look', STAGES};
})();
