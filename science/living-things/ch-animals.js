// Reference numbers follow the lesson plan. Saves follow stable stage IDs.
const Animals = (() => {
  'use strict';
  const STAGES = [{
    id: 'fish-birds', band: 'y1', ref: '13', name: 'Above and below',
    line: 'Look above the water and below it.', skill: 'Fish and birds',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find a feather, a fin and scales' },
      { note: 'Tell a bird from a fish, and say what shows it' },
      { note: 'Tell new birds and fish apart, even a penguin' }
    ]
  }, {
    id: 'amphibians', band: 'y1', ref: '15', name: 'A frog grows up',
    line: 'Open the strip and watch the frog grow.', skill: 'Amphibians',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find the tadpole, and see where a frog starts its life' },
      { note: 'Put a frog’s life in order' },
      { note: 'Find tadpoles in a new pond, and order five pictures' }
    ]
  }, {
    id: 'reptiles', band: 'y1', ref: '15b', name: 'The lizard warms up',
    line: 'Bring the Sun to the lizard.', skill: 'Reptiles',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find dry, scaly skin, and see how a lizard gets warm' },
      { note: 'Tell a reptile from a frog and a fish' },
      { note: 'Find other reptiles, such as a tortoise' }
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
  }, {
    id: 'animal-needs', band: 'y2', ref: '28', name: 'What animals need',
    line: 'Look after the cat', skill: 'What animals need to live',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Food, water and air for the cat' },
      { note: 'What other animals need' },
      { note: 'What people need' }
    ]
  }, {
    id: 'babies-grow', band: 'y2', ref: '29', name: 'Babies grow up',
    line: 'Open the egg', skill: 'Young animals and adults',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Egg, chick, hen' },
      { note: 'A chrysalis on a stem' },
      { note: 'Out comes a butterfly' }
    ]
  }, {
    id: 'right-food', band: 'y3', ref: '35', name: 'The right food',
    line: 'Feed the rabbit and the cat', skill: 'What animals eat, and how much',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'The right food, the right amount' },
      { note: 'Food gives energy' },
      { note: 'What people eat' }
    ]
  }, {
    id: 'bones-inside', band: 'y3', ref: '36', name: 'Bones inside',
    line: 'Slide the frame over the cat', skill: 'Skeletons',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A skeleton holds the cat up' },
      { note: 'Fish and birds have one too' },
      { note: 'A hard shell, or no bones' }
    ]
  }, {
    id: 'muscles-move', band: 'y3', ref: '37', name: 'Muscles pull',
    line: 'Make the frog jump', skill: 'How muscles move bones',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Muscles pull the bones' },
      { note: 'Wings and legs' },
      { note: 'A snail’s big foot' }
    ]
  }, {
    id: 'with-backbone', band: 'y4', ref: '38', name: 'With or without a backbone',
    line: 'Look for the backbone', skill: 'Vertebrates and invertebrates',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Two big groups' },
      { note: 'Five groups have a backbone' },
      { note: 'The same animals, another question' }
    ]
  }, {
    id: 'count-legs', band: 'y4', ref: '39', name: 'Count the legs',
    line: 'Pull out the legs', skill: 'Insects, spiders and others',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Six legs or eight' },
      { note: 'An insect has three parts' },
      { note: 'Is a woodlouse an insect?' }
    ]
  }, {
    id: 'yes-no-key', band: 'y4', ref: '40', name: 'Yes or no',
    line: 'Follow the key to a name', skill: 'Classification keys',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Yes or no, then the name' },
      { note: 'Follow the whole key' },
      { note: 'Choose a good question' }
    ]
  }];
  return { title: 'Animals', STAGES };
})();
