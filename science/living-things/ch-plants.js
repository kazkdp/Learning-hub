// Reference numbers follow the lesson plan. Saves follow stable stage IDs.
const Plants = (() => {
  'use strict';
  const STAGES = [{
    id: 'wild-flowers', band: 'y1', ref: '7', name: 'Wild flowers nearby',
    line: 'Pull the Sun up', skill: 'Naming wild flowers',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Meet the daisy and the dandelion' },
      { note: 'Dandelion seeds and leaves' },
      { note: 'Meet the buttercup' }
    ]
  }, {
    id: 'garden-flowers', band: 'y1', ref: '8', name: 'Flowers people grow',
    line: 'Open the greenhouse', skill: 'Garden flowers',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Meet lavender and plant it' },
      { note: 'Meet the rose' },
      { note: 'What people plant and what grows by itself' }
    ]
  }, {
    id: 'tree-names', band: 'y1', ref: '9', name: 'Names of trees',
    line: 'Look behind the leaves', skill: 'Naming trees',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Oak and horse chestnut leaves' },
      { note: 'Acorns and conkers' },
      { note: 'Meet the holly' }
    ]
  }, {
    id: 'roots-stems', band: 'y1', ref: '10', name: 'Roots and stems',
    line: 'Open the soil', skill: 'Plant parts',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Roots and stem of a sunflower' },
      { note: 'Dandelion root and bean stem' },
      { note: 'Meet the poppy' }
    ]
  }, {
    id: 'plant-tree', band: 'y1', ref: '11', name: 'Flowers, leaves and trunks',
    line: 'Climb a tree with the snail', skill: 'Comparing plants',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Trunk and branches' },
      { note: 'Tree roots and blossom' },
      { note: 'Compare a stem and a trunk' }
    ]
  }, {
    id: 'food-parts', band: 'y1', ref: '11b', name: 'Fruit, seeds and parts we eat',
    line: 'Open a tomato', skill: 'Edible plant parts',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Seeds inside a tomato' },
      { note: 'Peas in a pod' },
      { note: 'Roots and leaves we eat' }
    ]
  }, {
    id: 'tree-year', band: 'y1', ref: '12', name: 'Trees through the year',
    line: 'Turn the wheel of the year', skill: 'Deciduous and evergreen trees',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'An oak through one year' },
      { note: 'A tree that stays green' },
      { note: 'Evergreen and deciduous trees' }
    ]
  }, {
    id: 'living-or-not', band: 'y1', ref: '12b', name: 'Living or not living',
    line: 'Sort living things', skill: 'Living and not living',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A plant grows and a stone does not' },
      { note: 'A still snail and a toy car' },
      { note: 'Sort living and not living things' }
    ]
  }, {
    id: 'seeds-bulbs', band: 'y2', ref: '19', name: 'Seeds and bulbs',
    line: 'Open the side of the pot', skill: 'Plants from bulbs',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Plant a bulb and watch a tulip grow' },
      { note: 'Seeds and bulbs' },
      { note: 'Daffodils and onions' }
    ]
  }, {
    id: 'plant-needs', band: 'y2', ref: '20', name: 'What a plant needs',
    line: 'Open the cupboard', skill: 'What plants need',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Water, light and warmth' },
      { note: 'Find what each plant needs' },
      { note: 'Every plant needs them' }
    ]
  }, {
    id: 'grow-big', band: 'y2', ref: '21', name: 'From seed to grown plant',
    line: 'Pull it up the cane', skill: 'How a plant grows up',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A sunflower grows from a seed' },
      { note: 'Young and grown plants' },
      { note: 'Round and round again' }
    ]
  }];
  return { title: 'Plants', STAGES };
})();
