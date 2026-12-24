// The chapter owns the teaching sequence. Each ID is stable across future insertions.
const FirstLook = (() => {
  'use strict';
  const STAGES = [{
    id: 'leaf-flower', band: 'eyfs', name: 'A leaf and a flower',
    line: 'A flower print and a leaf print.', skill: 'Recognising plant parts',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find a leaf and a flower on a plant' },
      { note: 'Compare leaves and flowers of the same colour' },
      { note: 'Find a part on another plant or branch' }
    ]
  }, {
    id: 'garden-animals', band: 'eyfs', name: 'Animals in the garden',
    line: 'Three animal portraits', skill: 'Recognising animals',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Recognise an animal beside a plant part' },
      { note: 'Find a named animal among animals' },
      { note: 'Recognise animals with and without legs' }
    ]
  }, {
    id: 'bird-close', band: 'eyfs', name: 'Look closely at a bird',
    line: 'A finished bird drawing', skill: 'Bird parts and their uses',
    branch: 'aet-comm', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Find the beak, wing and feet' },
      { note: 'Match each part to its action' },
      { note: 'Complete a drawing and recognise parts on other birds' }
    ]
  }, {
    id: 'new-leaf', band: 'eyfs', name: 'A new leaf',
    line: 'Two visits to one plant', skill: 'Comparing plant growth',
    branch: 'aet-learn', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Identify the extra leaf' },
      { note: 'Match old leaves before finding a new leaf' },
      { note: 'Compare observations with and without new growth' }
    ]
  }, {
    id: 'apple-branch', band: 'eyfs', name: 'One apple branch through the seasons',
    line: 'Four visits to an apple tree', skill: 'Seasonal changes in an apple tree',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Recognise blossom and buds' },
      { note: 'Order the small and larger apple' },
      { note: 'Compare spring and summer on another branch' }
    ]
  }, {
    id: 'pond-shore', band: 'eyfs', name: 'Our pond and the shore',
    line: 'Two places with water', skill: 'Comparing environments',
    branch: 'aet-flex', noJump: true, gateNeed: 9,
    steps: [
      { note: 'Locate water in each place' },
      { note: 'Match fresh and salty samples' },
      { note: 'Compare new views using the sample records' }
    ]
  }];

  // Hit areas follow the actual paintings, as percentages of a single frame.
  // Each tuple describes the centre and the outline width and height.
  const plates = {
    pot: { name: 'Potted nasturtium', leaf: [24,35,44,63], flower: [72,33,47,64] },
    red: { name: 'Maple and tulip', tile: [0,0], colour: 'red', leaf: [28,47,48,55], flower: [75,51,42,46] },
    yellow: { name: 'Birch and primrose', tile: [1,0], colour: 'yellow', leaf: [25,48,42,60], flower: [72,52,48,47] },
    purple: { name: 'Beech and mallow', tile: [2,0], colour: 'purple', leaf: [24,45,41,60], flower: [72,51,52,52] },
    second: { name: 'Another nasturtium', tile: [0,1], leaf: [74,35,47,48], flower: [27,36,49,49] },
    primrose: { name: 'Primrose', tile: [1,1], leaf: [24,37,38,53], flower: [69,36,50,49] },
    apple: { name: 'Apple blossom', tile: [2,1], leaf: [77,37,39,51], flower: [30,36,52,52] }
  };

  const prompts = {
    plant: {
      leaf: ['Tap the leaf.', 'Tap the leaf with veins.', 'Yes! This is the leaf.', 'Here is the leaf.'],
      flower: ['Tap the flower.', 'Tap the flower with petals.', 'Yes! This flower has petals.', 'Here is the flower.']
    },
    bench: {
      leaf: ['Tap the leaf.', 'Tap the leaf with veins.', 'Yes! A leaf.', 'This is the leaf.'],
      flower: ['Tap the flower.', 'Tap the flower with petals.', 'Yes! A flower.', 'This is the flower.']
    },
    branch: {
      leaf: ['Tap the leaf on this branch.', 'Tap the leaf with veins.', 'Yes! This is a leaf.', 'Here is the leaf on the branch.'],
      flower: ['Tap the flower on this branch.', 'Tap the flower with petals.', 'Yes! This is blossom.', 'Here is the flower on the branch.']
    }
  };

  function choose(plan, job) {
    const { recent, seen } = job;
    const last = recent.at(-1);
    const count = job.answered;
    const step = plan.step;
    const opposite = part => part === 'leaf' ? 'flower' : 'leaf';
    const random = list => list[Math.floor(Math.random() * list.length)];
    const opening = step === 0 && count < 2;
    const bench = ['red','yellow','purple'];
    // Revisit a colour match between fresh whole plants. This keeps all three
    // colours available even if two first-time answers moved the ladder up.
    const pool = step === 0 ? ['pot','second','primrose'] :
      step === 1 || (step === 2 && count % 4 === 2) ? bench : ['apple','primrose','second'];
    const familiar = pool.filter(id => seen.includes(id));
    const fresh = pool.filter(id => !seen.includes(id));
    const candidates = last?.met && familiar.length ? familiar : fresh.length ? fresh : pool;
    const leastUsed = candidates.filter(id => !recent.slice(-2).some(r => r.id === id));
    const others = candidates.filter(id => id !== last?.id);
    const id = opening ? 'pot' : random(leastUsed.length ? leastUsed : others.length ? others : candidates);
    const plate = plates[id];
    const kind = plate.colour ? 'bench' : id === 'apple' ? 'branch' : 'plant';
    // Avoid predictable alternation. Never ask the same thing twice on the
    // same pair. Each ten-turn block has five answers on each side.
    const streak = recent.length >= 2 && recent.at(-2).target === last.target;
    const target = opening ? (count ? 'leaf' : 'flower') :
      streak || last?.id === id ? opposite(last.target) : random(['leaf','flower']);
    const n = count % 10;
    const block = n ? recent.slice(-n) : [];
    const left = block.filter(r => r.left).length;
    const wantLeft = Math.random() < (5-left)/(10-n);
    const flip = opening ? false : (plate[target][0] < 50) !== wantLeft;
    const [line,hint,yes,shown] = prompts[kind][target];
    return { id, kind, target, flip, line, hint, yes, shown, plan,
      left: (plate[target][0] < 50) !== flip, met: !seen.includes(id) };
  }

  return { title: 'First look', STAGES, plates, choose };
})();
