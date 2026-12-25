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
  }];
  return { title: 'Habitats', STAGES };
})();
