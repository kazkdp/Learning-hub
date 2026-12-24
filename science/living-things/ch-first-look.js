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
    id: 'leaf-flower', band: 'eyfs', name: 'A leaf and a flower',
    line: 'Find the leaf and the flower.', skill: 'Recognising plant parts',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find a leaf and a flower on a plant' },
      { note: 'Recognise a leaf and a flower on different plants' },
      { note: 'Use veins and petals to recognise plant parts' }
    ]
  }, {
    id: 'garden-animals', band: 'eyfs', name: 'Animals in the garden',
    line: 'Find the animals in the garden.', skill: 'Recognising animals',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find the ladybird, robin and snail' },
      { note: 'Find a named animal among animals' },
      { note: 'Notice which animal came or went away' }
    ]
  }, {
    id: 'bird-close', band: 'eyfs', name: 'Look closely at a bird',
    line: 'A finished bird drawing', skill: 'Bird parts and their uses',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find the beak, wing and feet' },
      { note: 'Match each part to its action' },
      { note: 'Compare feet and beaks on different birds' }
    ]
  }, {
    id: 'apple-branch', band: 'eyfs', name: 'From flower to seed',
    line: 'Discover the seeds inside.', skill: 'Flowers, fruit and seeds',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Compare pods and apples' },
      { note: 'Discover seeds inside a pod' },
      { note: 'Compare bean seeds and apple pips' }
    ]
  }, {
    id: 'pond-shore', band: 'eyfs', name: 'Our pond and the shore',
    line: 'Two places with water', skill: 'Comparing environments',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Locate water in each place' },
      { note: 'Match the frog and crab to their homes' },
      { note: 'Compare what lives at a pond and at the seashore' }
    ]
  }];

  return {title:'First look', STAGES};
})();
