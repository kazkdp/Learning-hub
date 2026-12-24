// The chapter owns the teaching sequence. Each ID is stable across future insertions.
const FirstLook = (() => {
  'use strict';
  const STAGES = [{
    id: 'new-leaf', band: 'eyfs', name: 'A seed grows',
    line: 'Plant a seed and see what grows.', skill: 'How a seed grows',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Plant a seed, water it, and name the root and shoot' },
      { note: 'Say what comes next and what a seed needs' },
      { note: 'Put the changes in order, and grow a different seed' }
    ]
  }, {
    id: 'leaf-flower', band: 'eyfs', name: 'Leaves, then a flower',
    line: 'Put the Sun in the sky.', skill: 'Recognising plant parts',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Name the leaf and the flower, and take a bee to drink' },
      { note: 'Say what comes next, and choose water or light' },
      { note: 'Find leaves and flowers on other plants' }
    ]
  }, {
    id: 'apple-branch', band: 'eyfs', name: 'From flower to seed',
    line: 'Open the pod.', skill: 'Flowers, fruit and seeds',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'See a pod grow from a flower, and open it' },
      { note: 'Find the seeds in a pod and in an apple' },
      { note: 'Put the story in order, and plant the new seed' }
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
