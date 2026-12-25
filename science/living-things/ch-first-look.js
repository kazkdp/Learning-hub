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
    id: 'garden-animals', band: 'eyfs', name: 'Move like it',
    line: 'Make the animals move.', skill: 'How animals move, and the parts they use',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Say who flies, who hops and who slides, and name a wing and a shell' },
      { note: 'Say who can fly, who slides, and which part is missing' },
      { note: 'Do it again with a heron, a tortoise and a cat' }
    ]
  }, {
    id: 'bird-close', band: 'eyfs', name: 'Whose shadow?',
    line: 'Shine your torch and find out.', skill: 'Telling an animal from one of its parts',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find a beak and a tail, and say whose shadow it is' },
      { note: 'Tell shadows apart by their parts' },
      { note: 'Tell who it is from only a tail or a beak, and find a part two animals share' }
    ]
  }, {
    id: 'pond-shore', band: 'eyfs', name: 'Two places',
    line: 'Look around the garden and the seashore.', skill: 'What lives in a garden and at the seashore',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Take the crab and the ladybird home, and find the seashore' },
      { note: 'Say what is the same in both places, and what is not' },
      { note: 'Do it again with another beach and another garden' }
    ]
  }];

  return {title:'First look', STAGES};
})();
