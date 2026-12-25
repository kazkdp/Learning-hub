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
  }, {
    id: 'hunters', band: 'y4', ref: '42', name: 'Hunters and hunted',
    line: 'Lift the pages one by one', skill: 'Producers, predators and prey',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    after: ['plants/no-flowers'],
    steps: [
      { note: 'A plant, a hunter and its prey' },
      { note: 'Hunter and hunted' },
      { note: 'The owl hunts at night' }
    ]
  }, {
    id: 'one-goes', band: 'y4', ref: '43', name: 'When one goes away',
    line: 'See what happens to the others', skill: 'Changes in a food chain',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'The ladybirds fly away' },
      { note: 'The frog hops away' },
      { note: 'More flowers, more bees' }
    ]
  }, {
    id: 'place-changes', band: 'y4', ref: '44', name: 'When a place changes',
    line: 'Turn the wheel to winter', skill: 'How animals live with change',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Fly away or sleep deeply' },
      { note: 'The pond dries up' },
      { note: 'The old tree falls' }
    ]
  }, {
    id: 'people-help', band: 'y4', ref: '45', name: 'People can help',
    line: 'Clean up the stream', skill: 'How people change places',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Litter and dirty water' },
      { note: 'A gap, a hedge and a pond' },
      { note: 'A nature reserve' }
    ]
  }];
  return { title: 'Habitats', STAGES };
})();
