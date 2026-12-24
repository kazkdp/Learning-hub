// Reference numbers follow the lesson plan. Saves follow stable stage IDs.
const Animals = (() => {
  'use strict';
  const STAGES = [{
    id: 'fish-birds', band: 'y1', ref: '13', name: 'Fish and birds',
    line: 'Explore fins and feathers', skill: 'Fish and birds',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Name a robin and a trout' },
      { note: 'Compare a duck and a goldfish' },
      { note: 'Group a carp and a pigeon' }
    ]
  }, {
    id: 'mammals', band: 'y1', ref: '14', name: 'Mammals including pets',
    line: 'Meet the families', skill: 'Mammals',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Recognise a rabbit' },
      { note: 'Link fur and milk with mammals' },
      { note: 'Identify a mammal among birds and fish' }
    ]
  }, {
    id: 'amphibians', band: 'y1', ref: '15', name: 'Amphibians',
    line: 'Meet the pond families', skill: 'Amphibians',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Identify a common frog' },
      { note: 'Pair a newt with its young' },
      { note: 'Recognise an amphibian alongside a bird' }
    ]
  }, {
    id: 'reptiles', band: 'y1', ref: '15b', name: 'Reptiles',
    line: 'Explore skin up close', skill: 'Reptiles',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Meet a reptile' },
      { note: 'Find the lizard beside a frog' },
      { note: 'Compare the lizard and the newt' }
    ]
  }, {
    id: 'animal-parts', band: 'y1', ref: '16', name: 'Comparing animal bodies',
    line: 'Mark the parts animals have', skill: 'Animal body comparison',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Compare fins and wings' },
      { note: 'Find a feature shared by two animals' },
      { note: 'Find a difference between a frog and a bird' }
    ]
  }, {
    id: 'two-diets', band: 'y1', ref: '17', name: 'Plant eaters and meat eaters',
    line: 'Match food to its eater', skill: 'Herbivores and carnivores',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Match rabbit and barn owl food' },
      { note: 'Compare plant and animal foods' },
      { note: 'Use food records to group animals' }
    ]
  }, {
    id: 'mixed-diet', band: 'y1', ref: '18', name: 'Eating both kinds of food',
    line: 'Complete the food records', skill: 'Omnivores',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Discover a blackbird diet' },
      { note: 'Compare the diets of a badger and a rabbit' },
      { note: 'Use a mixed diet to recognise an omnivore' }
    ]
  }];
  return { title: 'Animals', STAGES };
})();
