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
  }, {
    id: 'water-up', band: 'y3', ref: '30', name: 'Water goes up',
    line: 'Pour in blue water', skill: 'How water moves in a plant',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Roots take the water in' },
      { note: 'A white flower turns blue' },
      { note: 'Veins in a leaf' }
    ]
  }, {
    id: 'leaf-food', band: 'y3', ref: '31', name: 'A leaf makes food',
    line: 'Open the leaf', skill: 'How a leaf makes food',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Sunlight, water and air' },
      { note: 'Where the sugar goes' },
      { note: 'The green parts do it' }
    ]
  }, {
    id: 'room-grow', band: 'y3', ref: '32', name: 'Room to grow',
    line: 'Pull up the carrots', skill: 'What different plants need',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Crowded, or with room' },
      { note: 'Sun or shade' },
      { note: 'A little water, or a lot' }
    ]
  }, {
    id: 'pollen-travels', band: 'y3', ref: '33', name: 'Pollen travels',
    line: 'Take the bee to a flower', skill: 'Pollination and fruit',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A bee carries pollen' },
      { note: 'Then an apple can grow' },
      { note: 'The wind can do it too' }
    ]
  }, {
    id: 'seeds-travel', band: 'y3', ref: '34', name: 'Seeds travel',
    line: 'Pull the wind', skill: 'How seeds spread',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Seeds that fly' },
      { note: 'Seeds that ride on fur' },
      { note: 'Birds and water carry them too' }
    ]
  }, {
    id: 'no-flowers', band: 'y4', ref: '41', name: 'Plants with no flowers',
    line: 'Turn the leaf over', skill: 'Plants without flowers',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    after: ['animals/yes-no-key'],
    steps: [
      { note: 'Ferns, moss and spores' },
      { note: 'A pine has cones' },
      { note: 'The key works for plants too' }
    ]
  }];
  return { title: 'Plants', STAGES };
})();
