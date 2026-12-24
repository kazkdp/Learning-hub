// Reference numbers follow the lesson plan. Saves follow stable stage IDs.
const Plants = (() => {
  'use strict';
  const STAGES = [{
    id: 'wild-flowers', band: 'y1', ref: '7', name: 'Wild flowers nearby',
    line: 'Open the flowers', skill: 'Naming wild flowers',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Meet the daisy and dandelion' },
      { note: 'Recognise them in grass' },
      { note: 'Compare a buttercup with two other wild flowers' }
    ]
  }, {
    id: 'garden-flowers', band: 'y1', ref: '8', name: 'Flowers people grow',
    line: 'Fit a flower to its plant', skill: 'Garden flowers',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Distinguish a tulip from a sunflower' },
      { note: 'Fit a flower in a pot' },
      { note: 'Find a rose, tulip or sunflower in a bed' }
    ]
  }, {
    id: 'tree-names', band: 'y1', ref: '9', name: 'Names of trees',
    line: 'Match leaves to branches', skill: 'Naming trees',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Match an oak or horse chestnut leaf' },
      { note: 'Name a tree from a leaf' },
      { note: 'Identify holly and compare branches without fruit' }
    ]
  }, {
    id: 'roots-stems', band: 'y1', ref: '10', name: 'Roots and stems',
    line: 'Open a window in the soil', skill: 'Plant parts',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find the roots of a bean plant' },
      { note: 'Trace roots and stem on a sunflower' },
      { note: 'Find both parts on another plant' }
    ]
  }, {
    id: 'plant-tree', band: 'y1', ref: '11', name: 'Flowers, leaves and trunks',
    line: 'Follow a stem up a plant', skill: 'Comparing plants',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find a flower and leaf on a strawberry plant' },
      { note: 'Find blossom on a tree' },
      { note: 'Compare a stem and a trunk' }
    ]
  }, {
    id: 'food-parts', band: 'y1', ref: '11b', name: 'Fruit, seeds and parts we eat',
    line: 'Open a fruit', skill: 'Edible plant parts',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find seeds in a tomato' },
      { note: 'Find seeds in a pea pod' },
      { note: 'Match a food to its plant part' }
    ]
  }, {
    id: 'tree-year', band: 'y1', ref: '12', name: 'Trees through the year',
    line: 'Turn summer into winter', skill: 'Deciduous and evergreen trees',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Compare dates for an oak' },
      { note: 'Find the tree that kept leaves' },
      { note: 'Compare birch and Scots pine' }
    ]
  }];
  return { title: 'Plants', STAGES };
})();
