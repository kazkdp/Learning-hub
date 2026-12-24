PlantBook.add("tree-names", [
  "Here are two big trees.",
  "This is an oak.",
  "Its leaves have wavy edges.",
  "I move the leaves.",
  "This is an acorn. It grows on the oak.",
  "This is a horse chestnut.",
  "One leaf has five long parts."
], ["Move the leaves.", "Yes! There is an acorn."], [
  {"id": "t-acorn", "step": 1, "kind": "find", "view": "oak", "choices": ["acorn", "oakLeaf"], "ask": "Tap the acorn.", "tip": "It sits in a little cup.", "yes": "Yes! The acorn.", "needs": [], "place": "oak-acorn"},
  {"id": "t-oak-leaf", "step": 1, "kind": "cards", "view": "cards", "choices": ["oakLeaf", "chestnutLeaf"], "ask": "Which leaf is from the oak?", "tip": "It has wavy edges.", "yes": "Yes! The oak leaf.", "needs": [], "place": "cards-oakLeaf", "cards": true, "large": true},
  {"id": "t-chestnut-leaf", "step": 1, "kind": "cards", "view": "cards", "choices": ["chestnutLeaf", "oakLeaf"], "ask": "Which leaf is from the horse chestnut?", "tip": "It has five long parts.", "yes": "Yes! The horse chestnut leaf.", "needs": [], "place": "cards-chestnutLeaf", "cards": true, "large": true},
  {"id": "t-oak-home", "step": 1, "kind": "make", "view": "branches", "choices": ["oakBranch", "chestnutBranch"], "ask": "Put the leaf back on its tree.", "tip": "Look for more wavy edges.", "yes": "Yes! It is from the oak.", "needs": [], "place": "branches-oakBranch", "source": "oakLeaf"},
  {"id": "t-tag-oak", "step": 1, "kind": "tag", "view": "branches", "choices": ["oakBranch", "chestnutBranch"], "ask": "Hang up the word: oak.", "tip": "Look for the wavy leaves.", "yes": "Yes! Oak.", "needs": [], "place": "branches-oakBranch", "word": "oak"},
  {"id": "t-conker", "step": 2, "kind": "look", "view": "branches", "choices": ["conker", "acorn", "apple"], "ask": "Find the conker. Move the leaves.", "tip": "It is shiny and brown.", "yes": "Yes! You found the conker.", "needs": ["conker"], "place": "branches-conker"},
  {"id": "t-conker-home", "step": 2, "kind": "make", "view": "branches", "choices": ["chestnutBranch", "oakBranch", "appleBranch"], "ask": "Where did the conker grow?", "tip": "Look for the leaf with five parts.", "yes": "Yes! On the horse chestnut.", "needs": ["conker"], "place": "branches-chestnutBranch", "source": "conker"},
  {"id": "t-five", "step": 2, "kind": "cards", "view": "cards", "choices": ["chestnutLeaf", "oakLeaf", "appleLeaf"], "ask": "Which leaf has five long parts?", "tip": "Count the long parts.", "yes": "Yes! The horse chestnut leaf.", "needs": [], "place": "cards-chestnutLeaf", "cards": true, "large": true},
  {"id": "t-acorn-next", "step": 2, "kind": "next", "view": "ground", "choices": ["oakShoot", "oak", "conker"], "ask": "The acorn is in the soil. What comes next?", "tip": "It grows a little bit first.", "yes": "Yes! A tiny oak is growing.", "needs": ["conker"], "place": "ground-oakShoot", "cards": true},
  {"id": "t-holly", "step": 3, "kind": "find", "view": "branches", "choices": ["hollyBranch", "oakBranch", "chestnutBranch"], "ask": "Tap the holly.", "tip": "Its leaves have sharp points.", "yes": "Yes! The holly.", "needs": ["holly"], "place": "branches-hollyBranch"},
  {"id": "t-holly-home", "step": 3, "kind": "make", "view": "branches", "choices": ["hollyBranch", "oakBranch", "chestnutBranch"], "ask": "Put the leaf back on its tree.", "tip": "Look for the sharp points.", "yes": "Yes! It is from the holly.", "needs": ["holly"], "place": "branches-hollyBranch", "source": "hollyLeaf"},
  {"id": "t-sort", "step": 3, "kind": "sort", "view": "sort", "choices": ["left", "right"], "ask": "Which tree is it from?", "tip": "Look at the branch on the tray.", "yes": "Yes! Now they are all sorted.", "needs": ["holly", "tSort"], "place": "sort-left"},
  {"id": "t-tag-holly", "step": 3, "kind": "tag", "view": "branches", "choices": ["hollyBranch", "oakBranch", "chestnutBranch"], "ask": "Hang up the word: holly.", "tip": "Its leaves have sharp points.", "yes": "Yes! Holly.", "needs": ["holly"], "place": "branches-hollyBranch", "word": "holly"},
  {"id": "t-gone", "step": 3, "kind": "gone", "view": "branches", "choices": ["oakBranch", "chestnutBranch", "hollyBranch"], "ask": "Which one has gone?", "tip": "Look at the space.", "yes": "Yes! The [name] has gone.", "needs": ["holly"], "place": "branches-oakBranch", "cards": true},
]);
(() => {
  const {
    put,
    place,
    card,
    row,
    layout,
    arrival,
    memory,
    showSort,
    reveal,
    operate,
    pulse
  } = PlantBook;
  const {
    lift,
    grow
  } = Lessons;
  const fruit = {
    oak: 'acorn',
    chestnut: 'conker',
    apple: 'apple',
    holly: 'berries'
  };
  const points = [
    [14, 48],
    [28, 28],
    [50, 16],
    [70, 30],
    [85, 49]
  ];

  function branch(w, key, x, size, open = 0) {
    const y = size > 300 ? 253 : 213;
    const item = fruit[key],
      leaf = key + 'Leaf';
    const scale = size / 400;
    put(w, key + 'Branch', [x - 35 * scale, y - 57 * scale, size, size * .65]);
    const target = [x + 10 * scale, y + 105 * scale, size * .42, size * .41];
    put(w, item, target);
    const front = put(w, leaf, [x, y + 69 * scale, size * .97, size * .86]);
    const pivot = x - size * .405;
    put(w, key + 'Pin', [pivot, y + 69 * scale, Math.max(27, 44 * scale)], 'rivet');
    PlantBook.joint(w, [w.get(key + 'Branch'), w.get(item), front, w.get(key + 'Pin')]);
    const ctrl = Moves.mount(w, 'swing', {
      rail: [
        [x + 70 * scale, y + 164 * scale],
        [x + 99 * scale, y - 100 * scale]
      ],
      layers: [front],
      start: open,
      angle: -68,
      label: 'leaves'
    });
    ctrl.subject = w.get(item);
    return {
      ctrl,
      target
    };
  }
  async function close(w, key, opened = 0) {
    await place(w, 'branch');
    return branch(w, key, 441, 401, opened);
  }
  let oak;
  const beats = [{
    act: async w => {
      await place(w, 'wood');
      w.land.style.opacity = '.99';
      const mask = document.createElement('div');
      mask.style.cssText =
        'inset:0 0 28% 67%;background:linear-gradient(90deg,transparent,#fbf6e5ab 25%)';
      w.pieces.append(mask)
    }
  }, {
    act: async w => {
      oak = (await close(w, 'oak')).ctrl;
      oak.button.disabled = true;
      await grow(w.pieces, 950, '24% 60%')
    },
    tag: ['oak', [329, 228]]
  }, {
    act: w => lift(w.get('oakLeaf'))
  }, {
    act: () => oak.demo(1)
  }, {
    tag: ['acorn', [448, 350]]
  }, {
    act: async w => {
      await place(w, 'branch');
      put(w, 'chestnutBranch', [365, 195, 494, 269]);
      await grow(put(w, 'chestnutLeaf', [480, 338, 400, 403]))
    },
    tag: ['horse chestnut', [525, 253],
      [250, 89]
    ]
  }, {
    act: w => pulse(w.get('chestnutLeaf'), 5, points)
  }];

  function thread(w) {
    const s = document.createElement('span');
    s.className = 'thread';
    w.pieces.append(s);
  }
  async function setup(w, q) {
    if (q.free) {
      const {
        ctrl,
        target
      } = await close(w, 'oak');
      return operate(q, {
        acorn: target
      }, ctrl)
    }
    if (q.id === 't-acorn') {
      await place(w, 'branch');
      put(w, 'oakBranch', [331, 189, 463, 295]);
      return layout(w, q, [
        [299, 353, 196],
        [593, 329, 266]
      ], {}, ['acorn', 'oakLeaf']);
    }
    if (q.kind === 'next') {
      await place(w, 'ground');
      put(w, 'acorn', [211, 355, 146]);
      return {
        card,
        win: async () => {
          w.remove('acorn');
          await grow(put(w, 'oakShoot', [211, 309, 244]))
        }
      };
    }
    await place(w, 'branches');
    thread(w);
    const slots = row(q.choices.length, 238, 254, 290);
    if (q.kind === 'gone') return memory(w, q, slots);
    if (q.kind === 'look') {
      const zones = {},
        ctrls = {};
      ['chestnut', 'apple', 'oak'].forEach((key, i) => {
        const {
          target,
          ctrl
        } = branch(w, key, slots[(i + q.variant) % 3][0], 250);
        zones[fruit[key]] = target;
        ctrls[fruit[key]] = ctrl;
      });
      return reveal(q, zones, ctrls)
    }
    const task = layout(w, q, slots);
    if (q.source) {
      task.source = [450, 491, 140];
      put(w, q.source, task.source);
      task.win = () => w.move(q.source, [task.zones[q.choices[0]][0], 316, 108]);
    }
    return task
  }
  const sort = showSort('tSort', {
    labels: ['Oak', 'Holly'],
    signs: ['oakBranch', 'hollyBranch'],
    groups: [
      ['oakLeaf', 'acorn'],
      ['hollyLeaf', 'berries']
    ],
    names: {
      berries: 'Red berries'
    }
  }, ['The oak leaf goes here.', 'The holly leaf goes here.']);
  PlantBook.pages['tree-names'] = {
    choices: ['acorn'],
    beats,
    setup,
    sort: () => sort,
    cards: q => q.id === 't-five' ? {
      card,
      win: b => pulse(b.firstChild, 5, points)
    } : null
  };
  arrival('conker', 'This is a conker. It grows on the horse chestnut.', async w => {
    const {
      ctrl
    } = await close(w, 'chestnut'), im = w.get('conker');
    im.src = Garden.url('@case');
    await ctrl.demo(1);
    im.src = Garden.url('@openCase');
    await lift(im);
  }, 'conker', [458, 368]);
  arrival('holly', 'This is a holly. Its leaves have sharp points.', async w => {
    await place(w, 'branch');
    await lift(put(w, 'hollyBranch', [430, 267, 508, 410]))
  }, 'holly', [450, 220], [{
    line: 'The red berries are not food for people.',
    act: w => lift(put(w, 'berries', [450, 377, 172]))
  }]);
})();
