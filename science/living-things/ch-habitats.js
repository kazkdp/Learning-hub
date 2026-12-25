// Reference numbers follow the lesson plan. Saves follow stable stage IDs.
const Habitats = (() => {
  'use strict';
  const STAGES = [{
    id: 'alive-dead', band: 'y2', ref: '22', name: 'Alive, dead, never alive',
    line: 'Go back in time', skill: 'Living, dead and never alive',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A dead leaf and a stone' },
      { note: 'A log and a resting snail' },
      { note: 'A wooden spoon and a metal spoon' }
    ]
  }, {
    id: 'home-fits', band: 'y2', ref: '23', name: 'A home that fits',
    line: 'Roll the log over', skill: 'Habitats',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Woodlice need damp and dark' },
      { note: 'The hedgehog needs shelter' },
      { note: 'The worm needs damp soil' }
    ]
  }, {
    id: 'tiny-homes', band: 'y2', ref: '24', name: 'Tiny homes',
    line: 'Roll the stone', skill: 'Microhabitats',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A centipede and a beetle' },
      { note: 'Each one in its tiny home' },
      { note: 'A crack in the wall' }
    ]
  }, {
    id: 'food-chains', band: 'y2', ref: '25', name: 'Who eats what',
    line: 'Make a paper food chain', skill: 'Food chains',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Leaf, caterpillar, blue tit' },
      { note: 'A second food chain' },
      { note: 'A longer one in the pond' }
    ]
  }, {
    id: 'hot-cold', band: 'y2', ref: '26', name: 'Hot and cold places',
    line: 'Pull the page up', skill: 'Animals and plants that fit their place',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A camel in the desert' },
      { note: 'A polar bear in the Arctic' },
      { note: 'A cactus keeps water inside' }
    ]
  }, {
    id: 'wet-places', band: 'y2', ref: '27', name: 'The rainforest and the ocean',
    line: 'Hang up the sloth', skill: 'Animals and plants that fit their place',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'A sloth in the rainforest' },
      { note: 'A clownfish in its anemone' },
      { note: 'A turtle comes up to breathe' }
    ]
  }];
  return { title: 'Habitats', STAGES };
})();
