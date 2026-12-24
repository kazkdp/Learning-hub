PlantBook.add("food-parts", [
  "People grow food here.",
  "This is a tomato.",
  "A grown-up cut this one.",
  "I open it.",
  "There are seeds inside.",
  "A tomato is a fruit."
], ["Open the tomato.", "Yes! There are seeds inside."], [
  {"id": "f-seeds", "step": 1, "kind": "find", "view": "veg", "choices": ["seeds", "skin"], "ask": "Tap the seeds.", "tip": "They are small and flat.", "yes": "Yes! The seeds.", "needs": [], "place": "veg-seeds"},
  {"id": "f-open", "step": 1, "kind": "make", "view": "veg", "choices": ["tomato", "tomatoLeaf"], "ask": "Open the fruit.", "tip": "It is round and red.", "yes": "Yes! A fruit has seeds inside.", "needs": [], "place": "veg-tomato"},
  {"id": "f-home", "step": 1, "kind": "make", "view": "veg", "choices": ["seeds", "tomatoLeaf"], "ask": "Where does this seed go?", "tip": "Look for more seeds.", "yes": "Yes! Inside the fruit.", "needs": [], "place": "veg-seeds", "source": "tomatoSeed"},
  {"id": "f-tag-fruit", "step": 1, "kind": "tag", "view": "veg", "choices": ["tomato", "tomatoLeaf"], "ask": "Hang up the word: fruit.", "tip": "It has seeds inside.", "yes": "Yes! Fruit.", "needs": [], "place": "veg-tomato", "word": "fruit"},
  {"id": "f-peas", "step": 2, "kind": "find", "view": "veg", "choices": ["peas", "peaPod", "peaLeaf"], "ask": "Tap the seeds.", "tip": "They are round, in a row.", "yes": "Yes! The peas are seeds.", "needs": ["podFood"], "place": "veg-peas"},
  {"id": "f-look", "step": 2, "kind": "look", "view": "veg", "choices": ["peas", "tomatoInside", "appleInside"], "ask": "Find the peas. Open one.", "tip": "They are round and green.", "yes": "Yes! The peas were in the pod.", "needs": ["podFood"], "place": "veg-peas"},
  {"id": "f-which-seed", "step": 2, "kind": "cards", "view": "cards", "choices": ["pea", "tomatoSeed", "seed"], "ask": "Which seed is from the pea pod?", "tip": "It is round and green.", "yes": "Yes! The pea.", "needs": ["podFood"], "place": "cards-pea", "cards": true, "large": true},
  {"id": "f-pea-next", "step": 2, "kind": "next", "view": "ground", "choices": ["shoot", "peaPod", "peaPlant"], "ask": "A pea is in the soil. What comes next?", "tip": "It grows a little bit first.", "yes": "Yes! A pea plant is growing.", "needs": ["podFood"], "place": "ground-shoot", "cards": true},
  {"id": "f-pull", "step": 3, "kind": "make", "view": "veg", "choices": ["carrot", "lettuce", "tomato"], "ask": "We eat this root. Pull it up.", "tip": "It grows under the soil.", "yes": "Yes! A carrot is a root.", "needs": ["carrot", "lettuce"], "place": "veg-carrot"},
  {"id": "f-leaves", "step": 3, "kind": "find", "view": "veg", "choices": ["lettuce", "carrot", "tomato"], "ask": "Which one has leaves we eat?", "tip": "It has big green leaves.", "yes": "Yes! We eat lettuce leaves.", "needs": ["carrot", "lettuce"], "place": "veg-lettuce"},
  {"id": "f-sort", "step": 3, "kind": "sort", "view": "sort", "choices": ["left", "right"], "ask": "Are there seeds inside?", "tip": "Think. What was inside?", "yes": "Yes! The fruits have seeds inside.", "needs": ["carrot", "lettuce", "podFood", "fSort"], "place": "sort-left"},
  {"id": "f-root-card", "step": 3, "kind": "cards", "view": "cards", "choices": ["carrot", "tomato", "lettuce"], "ask": "Which food is a root?", "tip": "It grows under the soil.", "yes": "Yes! The carrot.", "needs": ["carrot", "lettuce"], "place": "cards-carrot", "cards": true, "large": true},
  {"id": "f-tag-root", "step": 3, "kind": "tag", "view": "veg", "choices": ["root", "leaves", "lettuce"], "ask": "Hang up the word: root.", "tip": "It grows under the soil.", "yes": "Yes! Root.", "needs": ["carrot", "lettuce"], "place": "veg-root", "word": "root"},
]);
(() => {
  const {
    put,
    place,
    row,
    card,
    art,
    layout,
    arrival,
    showSort,
    shine,
    reveal,
    operate
  } = PlantBook;
  const {
    motion,
    wait
  } = Garden, {
    lift,
    grow
  } = Lessons;
  const inside = {
    tomato: 'tomatoInside',
    peaPod: 'peas',
    apple: 'appleInside',
    carrot: 'carrotCut',
    lettuce: 'lettuceCut'
  };

  function cut(w, key, x, y, size) {
    const open = inside[key],
      r = [x, y, size],
      pod = key === 'peaPod';
    const core = put(w, open, r);
    const second = pod ? null : put(w, open + 'B', r, open);
    const layers = [0, 1].map(i => {
      const cover = put(w, key + i, r, key);
      cover.style.clipPath = i ? 'inset(0 0 0 50.6%)' : 'inset(0 50.6% 0 0)';
      return cover
    });
    PlantBook.joint(w, [core, second, ...layers].filter(Boolean));
    const ctrl = Moves.mount(w, 'halves', {
      rail: [
        [x + size * .15, y + size * .22],
        [x + size * .64, y + size * .22]
      ],
      layers,
      travel: 65,
      paint: t => {
        if (pod) {
          core.style.clipPath = 'inset(0 ' + (50 - 50 * t) + '% 0 ' + (50 - 50 * t) + '%)';
        } else {
          [core, second].forEach((im, i) => {
            im.style.scale = .49 + .13 * t;
            im.style.translate = (i ? 1 : -1) * 33 * t + '% 0';
            im.style.clipPath = 'inset(0 ' + (50 - 50 * t) + '% 0 ' + (50 - 50 * t) + '%)'
          })
        }
        for (const el of layers) el.style.visibility = t > .57 ? 'hidden' : '';
      }
    });
    ctrl.subject = core;
    return ctrl
  }
  let fruit;
  const beats = [{
    act: w => place(w, 'veg')
  }, {
    act: w => lift(put(w, 'tomatoPlant', [456, 207, 264, 280])),
    tag: ['tomato', [494, 227]]
  }, {
    act: w => {
      fruit = cut(w, 'tomato', 457, 412, 324);
      fruit.button.disabled = true
    }
  }, {
    act: () => fruit.demo(1)
  }, {
    act: w => shine(w, [345, 423, 115]),
    tag: ['seeds', [352, 432],
      [169, 260]
    ]
  }, {
    act: w => {
      w.pieces.querySelector('.shine')?.remove();
      fruit.button.hidden = true
    },
    tag: ['fruit', [575, 406],
      [732, 252]
    ]
  }];
  async function pull(w, x, model = false) {
    const from = [x, 385, 219, 326],
      to = [x, 204, 207, 295];
    w.get('carrot').src = Garden.url('@carrot');
    if (model) await Lessons.carry(w, 'carrot', from, to);
    else await w.move('carrot', to);
  }
  async function setup(w, q) {
    if (q.kind === 'next') {
      await place(w, 'ground');
      put(w, 'pea', [232, 341, 82]);
      return {
        card,
        win: async () => {
          await grow(put(w, 'shoot', [231, 219, 83, 192]))
        }
      }
    }
    await place(w, 'veg');
    if (q.free || q.id === 'f-open') {
      if (!q.free) put(w, 'tomatoPlant', [221, 194, 253]);
      return operate(q, {
        tomato: [480, 390, 304],
        tomatoLeaf: [175, 118, 157]
      }, cut(w, 'tomato', 472, 393, 310))
    }
    if (q.kind === 'look') {
      const controls = {},
        zones = {};
      ['peaPod', 'apple', 'tomato'].forEach((key, i) => {
        const x = 150 + 300 * ((q.variant + i) % 3),
          id = inside[key];
        controls[id] = cut(w, key, x, 374, 212);
        zones[id] = [x - 40, 375, 145, 181]
      });
      return reveal(q, zones, controls)
    }
    if (q.step === 3) {
      if (q.id === 'f-tag-root') {
        put(w, 'carrot', [334, 290, 314, 442]);
        put(w, 'lettuce', [664, 349, 259]);
        const zones = {
          root: [335, 394, 148, 215],
          leaves: [333, 154, 275, 166],
          lettuce: [664, 349, 259]
        };
        return {
          zones,
          win: () => shine(w, zones.root)
        }
      }
      const task = layout(w, q, row(3, 386, 218, 310), {
        carrot: q.id === 'f-pull' ? 'buried' : 'carrotRoot'
      });
      if (q.id === 'f-pull') {
        task.swipe = true;
        task.win = () => pull(w, task.zones.carrot[0])
      }
      return task
    }
    if (q.id === 'f-peas') {
      put(w, 'peaPlant', [212, 225, 310]);
      put(w, 'peas', [581, 298, 425]);
      const zones = {
        peas: [
          [618, 229, 116, 174],
          [535, 355, 115, 162]
        ],
        peaLeaf: [157, 159, 113],
        peaPod: [704, 195, 85, 195]
      };
      return {
        zones,
        win: () => lift(w.get('peas'))
      }
    }
    const tag = q.kind === 'tag';
    if (q.id !== 'f-seeds') put(w, 'tomatoPlant', [232, 222, 317]);
    const x = q.id === 'f-seeds' ? 450 : 578;
    put(w, 'tomato', [x, 304, 418], tag ? 'tomato' : 'tomatoInside');
    const zones = {
      tomato: [x, 304, 382],
      tomatoLeaf: [164, 119, 139, 110],
      seeds: [
        [x - 76, 306, 138, 221],
        [x + 83, 306, 133, 228]
      ],
      skin: [
        [x, 475, 199, 79],
        [x - 175, 290, 69, 154],
        [x + 181, 290, 67, 165]
      ]
    };
    if (q.source) {
      const source = [194, 478, 105];
      put(w, q.source, source);
      return {
        zones,
        source,
        win: () => w.move(q.source, [x - 101, 293, 39])
      }
    }
    return {
      zones,
      win: () => tag ? lift(w.get('tomato')) : shine(w, zones.seeds[0])
    }
  }
  const sort = showSort('fSort', {
    labels: ['Seeds inside', 'No seeds inside'],
    signs: ['tomatoInside', 'carrotCut'],
    groups: [
      ['tomato', 'peaPod'],
      ['carrot', 'lettuce']
    ],
    open: inside
  }, ['The tomato has seeds inside.', 'The carrot has no seeds inside.']);
  PlantBook.pages['food-parts'] = {
    choices: ['tomato'],
    setup,
    beats,
    sort: () => sort
  };
  arrival('podFood', 'This is a pea pod. It is a fruit.', async w => {
    await place(w, 'veg');
    const pod = cut(w, 'peaPod', 450, 321, 399);
    await pod.demo(1)
  }, 'pea pod', [443, 315], [{
    line: 'The peas are its seeds.',
    act: w => lift(w.get('peas'))
  }]);
  arrival('carrot', 'This is a carrot. We eat the root.', async w => {
    await place(w, 'veg');
    put(w, 'carrot', [450, 385, 219, 326], 'buried');
    await wait(630);
    await pull(w, 450, true)
  }, 'carrot', [444, 244]);
  arrival('lettuce', 'This is lettuce. We eat the leaves.', async w => {
    await place(w, 'veg');
    await lift(put(w, 'lettuce', [444, 342, 377]))
  }, 'lettuce', [459, 310]);
})();
