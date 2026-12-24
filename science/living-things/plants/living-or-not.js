PlantBook.add("living-or-not", [
  "Here is a seed. Here is a stone.",
  "I give them both water.",
  "The days go by.",
  "The plant grew.",
  "The stone did not grow.",
  "A plant is living.",
  "A stone is not living."
], ["Give them both water.", "Yes! Only the plant grew."], [
  {"id": "v-stone", "step": 1, "kind": "find", "view": "pots", "choices": ["rock", "seedling"], "ask": "Which one is not living?", "tip": "It did not grow.", "yes": "Yes! The stone is not living.", "needs": [], "place": "pots-rock"},
  {"id": "v-plant", "step": 1, "kind": "find", "view": "pots", "choices": ["seedling", "rock"], "ask": "Which one is living?", "tip": "It grew.", "yes": "Yes! The plant is living.", "needs": [], "place": "pots-seedling"},
  {"id": "v-water", "step": 1, "kind": "make", "view": "pots", "choices": ["seedling", "rock"], "ask": "Water the one that will grow.", "tip": "A stone does not grow.", "yes": "Yes! The plant is growing.", "needs": [], "place": "pots-seedling", "source": "can"},
  {"id": "v-tag-living", "step": 1, "kind": "tag", "view": "pots", "choices": ["seedling", "rock"], "ask": "Hang up the word: living.", "tip": "It grew.", "yes": "Yes! Living.", "needs": [], "place": "pots-seedling", "word": "living"},
  {"id": "v-snail", "step": 2, "kind": "cards", "view": "cards", "choices": ["snail", "rock", "car"], "ask": "Which one is living?", "tip": "It eats and it grows.", "yes": "Yes! The snail is living.", "needs": ["vSnail", "vCar"], "place": "cards-snail", "cards": true, "large": true},
  {"id": "v-car", "step": 2, "kind": "cards", "view": "cards", "choices": ["car", "snail", "daisy"], "ask": "Which one is not living?", "tip": "It does not eat or grow.", "yes": "Yes! The toy car is not living.", "needs": ["vSnail", "vCar"], "place": "cards-car", "cards": true, "large": true},
  {"id": "v-eats", "step": 2, "kind": "make", "view": "ground", "choices": ["snail", "rock", "car"], "ask": "Who eats the leaf?", "tip": "Living things need food.", "yes": "Yes! The snail eats it.", "needs": ["vSnail", "vCar"], "place": "ground-snail", "source": "leaf"},
  {"id": "v-sort", "step": 2, "kind": "sort", "view": "sort", "choices": ["left", "right"], "ask": "Is it living?", "tip": "Does it grow?", "yes": "Yes! Living things grow.", "needs": ["vSnail", "vCar", "vSort"], "place": "sort-left"},
  {"id": "v-oak", "step": 3, "kind": "cards", "view": "cards", "choices": ["oakBare", "can", "car"], "ask": "Which one is living?", "tip": "New leaves will grow on it.", "yes": "Yes! The oak is living.", "needs": ["vCar", "vOak"], "place": "cards-oakBare", "cards": true, "large": true},
  {"id": "v-robin", "step": 3, "kind": "cards", "view": "cards", "choices": ["robin", "tin", "plastic"], "ask": "Which robin is living?", "tip": "A living robin eats and grows.", "yes": "Yes! This robin is living.", "needs": [], "place": "cards-robin", "cards": true, "large": true},
  {"id": "v-find", "step": 3, "kind": "find", "view": "ground", "choices": ["can", "snail", "sunflower"], "ask": "Find something that is not living.", "tip": "It does not eat or grow.", "yes": "Yes! The watering can is not living.", "needs": ["vSnail"], "place": "ground-can"},
  {"id": "v-tag-not", "step": 3, "kind": "tag", "view": "ground", "choices": ["car", "ladybird", "seedling"], "ask": "Hang up the words: not living.", "tip": "It does not eat or grow.", "yes": "Yes! Not living.", "needs": ["vCar"], "place": "ground-car", "word": "not living"},
  {"id": "v-sort-big", "step": 3, "kind": "sort", "view": "sort", "choices": ["left", "right"], "ask": "Is it living?", "tip": "Does it eat or grow?", "yes": "Yes! You sorted them all.", "needs": ["vOak", "vSort", "vCar"], "place": "sort-left", "after": "v-robin"},
]);
(() => {
  const {
    place,
    put,
    layout,
    row,
    arrival,
    shine,
    showSort,
    art
  } = PlantBook;
  const {
    motion,
    wait
  } = Garden, {
    lift,
    carry,
    grow,
    days
  } = Lessons;
  const can = [448, 159, 165];

  function pots(w, flip = false, grown = false) {
    const x = flip ? 660 : 240,
      y = 900 - x;
    put(w, 'rock', [y, 414, 93]);
    if (grown) {
      put(w, 'root', [x, 440, 100, 101], 'root');
      put(w, 'seedling', [x, 291, 182, 202]);
    }
    put(w, 'seed', [x, 404, 70]);
    return {
      seedling: [x, grown ? 325 : 401, 201, grown ? 277 : 155],
      rock: [y, 409, 195, 160]
    }
  }
  async function bean(w, x = 240) {
    await grow(put(w, 'root', [x, 445, 103, 95], 'root'), 1130, 'top');
    await grow(put(w, 'shoot', [x, 330, 69, 134]));
    w.remove('shoot');
    await grow(put(w, 'seedling', [x, 300, 203, 192]));
  }
  async function water(w, x, demo = false) {
    const r = [x + 74, 271, 174];
    if (demo) await carry(w, 'can', can, r);
    else await w.move('can', r, 620);
    w.get('can').src = Garden.url('pour');
    await wait(670);
    const wet = put(w, 'wet' + x, [x, 397, 130, 46], 'wet');
    w.pieces.prepend(wet);
    wet.style.filter = 'brightness(.55)';
    w.get('can').src = Garden.url('can');
    await w.move('can', can, 500)
  }
  async function eat(w, r) {
    await w.move('leaf', [r[0] - 57, r[1] + 22, 95]);
    await lift(w.get('snail'));
    await w.move('leaf', [r[0] - 41, r[1] + 25, 4]);
  }
  const beats = [{
    act: async w => {
      await place(w, 'pots');
      for (const [id, x] of [
          ['seed', 240],
          ['rock', 660]
        ]) {
        put(w, id, [x, 115, 85]);
        await w.move(id, [x, 407, id === 'seed' ? 70 : 93])
      }
    }
  }, {
    act: async w => {
      put(w, 'can', can);
      await water(w, 240, true);
      await water(w, 660, true);
      w.remove('can')
    }
  }, {
    act: w => days(w, 3)
  }, {
    act: w => bean(w)
  }, {
    act: async w => {
      await shine(w, [660, 404, 214, 181]);
      await wait(2000);
      w.pieces.querySelector('.shine').remove()
    }
  }, {
    tag: ['living', [244, 272],
      [429, 148]
    ]
  }, {
    tag: ['not living', [659, 406],
      [695, 188]
    ]
  }];
  async function setup(w, q) {
    if (!q.free && q.view !== 'pots') {
      await place(w, 'ground');
      const task = layout(w, q, row(3, 226, 193, 212));
      if (q.source) {
        task.source = [456, 467, 128];
        put(w, q.source, task.source);
        task.win = () => eat(w, task.zones.snail)
      }
      return task;
    }
    await place(w, 'pots');
    const zones = pots(w, !q.free && q.variant % 2, q.kind !== 'make');
    if (q.kind !== 'make') return {
      zones,
      win: () => shine(w, zones[q.choices[0]])
    };
    put(w, 'can', can);
    const task = {
      zones,
      source: can,
      win: async () => {
        if (!q.free) await water(w, zones.seedling[0]);
        w.remove('can');
        await days(w, 3);
        await bean(w, zones.seedling[0])
      }
    };
    if (q.free) {
      const watered = new Set();
      let api;
      task.bind = a => api = a;
      task.guide = () => api.choice(watered.has('seedling') ? 'rock' : 'seedling');
      task.attempt = async id => {
        await water(w, zones[id][0]);
        watered.add(id);
        api.choice(id).hidden = true;
        if (watered.size === 2) return true
      };
      const win = task.win;
      task.win = async () => {
        for (const id of q.choices)
          if (!watered.has(id)) await water(w, zones[id][0], true);
        await win()
      };
    }
    return task;
  }
  const sort = showSort('vSort', {
    labels: ['Living', 'Not living'],
    signs: ['seedling', 'rock'],
    groups: [
      ['seedling', 'snail'],
      ['rock', 'car']
    ],
    names: {
      seedling: 'Bean plant',
      rock: 'Stone',
      car: 'Toy car',
      oakBare: 'Bare oak',
      tin: 'Tin robin',
      can: 'Watering can',
      pot: 'Clay pot'
    },
    move: async (w, id, side) => {
      if (!side) await lift(w.get(id))
    }
  }, ['The plant is living. It goes here.', 'The stone is not living. It goes here.']);

  function trays(q) {
    if (q.id === 'v-sort') return sort;
    const seen = q.known || [];
    return {
      ...sort,
      groups: [
        ['robin', 'oakBare', ...['daisy', 'ladybird', 'frog'].filter(id => seen.includes(id))],
        ['tin', 'can', 'rock', 'car', ...(seen.includes('pot') ? ['pot'] : [])]
      ]
    }
  }
  PlantBook.pages['living-or-not'] = {
    choices: ['seedling', 'rock'],
    turn: {
      source: 'can'
    },
    setup,
    beats,
    sort: trays
  };
  arrival('vSnail', 'This snail is very still. It is living.', async w => {
    await place(w, 'ground');
    put(w, 'snail', [464, 270, 210], 'tucked');
    await wait(1300)
  }, 'snail', [432, 255], [{
    line: 'It eats and it grows.',
    act: async w => {
      put(w, 'snail', [419, 270, 326]);
      put(w, 'leaf', [126, 298, 117]);
      await eat(w, [350, 266])
    }
  }]);
  arrival('vCar', 'This car moves when I push it.', async w => {
    await place(w, 'ground');
    const from = [181, 221, 216];
    put(w, 'car', from);
    await carry(w, 'car', from, [621, 221, 216])
  }, 'toy car', [619, 219], [{
    line: 'It does not eat or grow. It is not living.'
  }]);
  arrival('vOak', 'This oak has no leaves now. It is living.', async w => {
    await place(w, 'year');
    put(w, 'oakBare', [450, 300, 487])
  }, 'oak', [465, 252], [{
    line: 'New leaves will grow.',
    act: w => lift(put(w, 'oakBare', [450, 300, 487], 'oakNew'))
  }]);
})();
