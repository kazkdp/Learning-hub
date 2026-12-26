// Reference numbers follow the lesson plan. Saves follow stable stage IDs.
const Plants = (() => {
  'use strict';
  const STAGES = [{
    id: 'wild-flowers', band: 'y1', ref: '7', name: 'My flower book',
    line: 'Find wild flowers for your own book.', skill: 'Naming wild flowers',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find a daisy, a dandelion and a buttercup' },
      { note: 'Tell them apart by their petals' },
      { note: 'Find them by a wall, from the side or closed' }
    ]
  }, {
    id: 'garden-flowers', band: 'y1', ref: '8', name: 'A bunch of flowers',
    line: 'Make a bunch in the flower shop.', skill: 'Garden flowers',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find a tulip, a daffodil and a rose' },
      { note: 'Make a bunch, and tell flowers of one colour apart' },
      { note: 'Find the same flowers in new colours' }
    ]
  }, {
    id: 'plant-tree', band: 'y1', ref: '11', name: 'Hide and seek in a tree',
    line: 'Find the squirrel in the tree.', skill: 'Parts of a tree',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find the trunk, a branch, the leaves and the roots' },
      { note: 'Say how a trunk is different from a thin stem, and build a tree' },
      { note: 'Find the same parts on a birch' }
    ]
  }, {
    id: 'tree-names', band: 'y1', ref: '9', name: 'Leaf rubbing',
    line: 'Find the leaf that fits.', skill: 'Naming trees',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find an oak, a holly and a horse chestnut leaf' },
      { note: 'Tell a leaf from its rubbing' },
      { note: 'Know the leaves when they are brown, small or upside down' }
    ]
  }, {
    id: 'tree-year', band: 'y1', ref: '12', name: 'Who keeps their leaves?',
    line: 'Turn the year for two trees.', skill: 'Deciduous and evergreen trees',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'See which tree is green in winter' },
      { note: 'Follow both trees through the year' },
      { note: 'Tell other trees apart in winter' }
    ]
  }, {
    id: 'roots-stems', band: 'y1', ref: '10', name: 'From flower to fruit',
    line: 'Watch a flower turn into an apple.', skill: 'Flowers, fruit and seeds',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find a petal, a fruit and its seeds' },
      { note: 'Put a flower and its fruit in order' },
      { note: 'Do the same with a pear' }
    ]
  }, {
    id: 'food-parts', band: 'y1', ref: '11b', name: 'Make a picnic',
    line: 'Pull, pick and open food for a picnic.', skill: 'Parts of plants we eat',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Choose between two parts of a plant' },
      { note: 'Put a picnic on its four cards' },
      { note: 'Do the same with new foods' }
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
