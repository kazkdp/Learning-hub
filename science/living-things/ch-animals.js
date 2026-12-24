// Reference numbers follow the lesson plan. Saves follow stable stage IDs.
const Animals = (() => {
  'use strict';
  const STAGES = [{
    id: 'fish-birds', band: 'y1', ref: '13', name: 'Above and under the water',
    line: 'Look under the water', skill: 'Fish and birds',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Meet a fish and a duck: fins and feathers' },
      { note: 'Fish have scales, birds have feathers' },
      { note: 'Tell birds and fish apart' }
    ]
  }, {
    id: 'amphibians', band: 'y1', ref: '15', name: 'A frog grows up',
    line: 'Open the folds', skill: 'Amphibians',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'From frogspawn to tadpole' },
      { note: 'Legs grow and the frog climbs out' },
      { note: 'Meet the newt, another amphibian' }
    ]
  }, {
    id: 'reptiles', band: 'y1', ref: '15b', name: 'The lizard on the wall',
    line: 'Warm up the lizard', skill: 'Reptiles',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A lizard warms up in the Sun' },
      { note: 'Dry scales, not smooth wet skin' },
      { note: 'Meet a tortoise, another reptile' }
    ]
  }, {
    id: 'mammals', band: 'y1', ref: '14', name: 'Fur and milk',
    line: 'Open the burrow', skill: 'Mammals',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Fur, and milk for the babies' },
      { note: 'Pets are mammals too' },
      { note: 'People are mammals too' }
    ]
  }, {
    id: 'animal-parts', band: 'y1', ref: '16', name: 'What is it covered in?',
    line: 'Peep through the card', skill: 'Animal body comparison',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Tell the group from the coat' },
      { note: 'Same parts and different parts' },
      { note: 'Sort every group he has met' }
    ]
  }, {
    id: 'two-diets', band: 'y1', ref: '17', name: 'Plant eaters and meat eaters',
    line: 'Feed the animals', skill: 'Herbivores and carnivores',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Feed the rabbit and the heron' },
      { note: 'Garden animals and their food' },
      { note: 'Sort herbivores and carnivores' }
    ]
  }, {
    id: 'mixed-diet', band: 'y1', ref: '18', name: 'Eating both',
    line: 'Feed the robin', skill: 'Omnivores',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'The robin eats worms and berries' },
      { note: 'Herbivore, carnivore or omnivore' },
      { note: 'Meet the badger' }
    ]
  }];
  return { title: 'Animals', STAGES };
})();
