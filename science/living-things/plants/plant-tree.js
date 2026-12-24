PlantBook.add("plant-tree", [
  "A tree is a plant, too.",
  "This is the trunk.",
  "The trunk is the stem of a tree.",
  "This is a branch.",
  "Leaves grow on the branches.",
  "I take the snail up to a leaf."
], ["Take the snail up to a leaf.", "Yes! Trunk, branch, leaf."], [
  {"id": "p-branch", "step": 1, "kind": "find", "view": "apple", "choices": ["branch", "trunk"], "ask": "Tap a branch.", "tip": "It grows out of the trunk.", "yes": "Yes! A branch.", "needs": [], "place": "apple-branch"},
  {"id": "p-trunk", "step": 1, "kind": "find", "view": "apple", "choices": ["trunk", "branch"], "ask": "Tap the trunk.", "tip": "It is the thickest part.", "yes": "Yes! The trunk.", "needs": [], "place": "apple-trunk"},
  {"id": "p-snail", "step": 1, "kind": "make", "view": "apple", "choices": ["branch", "trunk"], "ask": "Take the snail to a branch.", "tip": "Go up the trunk first.", "yes": "Yes! The snail is on a branch.", "needs": [], "place": "apple-branch"},
  {"id": "p-tag-trunk", "step": 1, "kind": "tag", "view": "apple", "choices": ["trunk", "branch"], "ask": "Hang up the word: trunk.", "tip": "It goes up from the ground.", "yes": "Yes! Trunk.", "needs": [], "place": "apple-trunk", "word": "trunk"},
  {"id": "p-roots", "step": 2, "kind": "make", "view": "apple", "choices": ["soil", "trunk", "leaf"], "ask": "Show me the tree's roots.", "tip": "They are under the soil.", "yes": "Yes! A tree has roots, too.", "needs": ["treeRoots"], "place": "apple-soil"},
  {"id": "p-blossom", "step": 2, "kind": "find", "view": "blossom", "choices": ["blossom", "leaf", "branch"], "ask": "Tap the blossom.", "tip": "Blossom is flowers on a tree.", "yes": "Yes! The blossom.", "needs": ["appleBlossom"], "place": "blossom-blossom"},
  {"id": "p-bee", "step": 2, "kind": "make", "view": "blossom", "choices": ["blossom", "leaf", "branch"], "ask": "Where does the bee drink?", "tip": "It drinks from a flower.", "yes": "Yes! It drinks from the blossom.", "needs": ["appleBlossom"], "place": "blossom-blossom", "source": "bee"},
  {"id": "p-build", "step": 2, "kind": "build", "view": "apple", "choices": ["roots", "trunk", "crown"], "ask": "Put the tree together.", "tip": "The roots go in the soil.", "yes": "Yes! Roots, trunk and branches.", "needs": ["treeRoots"], "place": "apple-roots", "plant": "appleTree"},
  {"id": "p-tree-stem", "step": 2, "kind": "cards", "view": "cards", "choices": ["trunk", "branch", "appleTreeRoots"], "ask": "Which one is the stem of a tree?", "tip": "It is the thickest part.", "yes": "Yes! The trunk is its stem.", "needs": ["treeRoots"], "place": "cards-appleTreeMiddle", "cards": true, "large": true},
  {"id": "p-bend", "step": 3, "kind": "find", "view": "patch", "choices": ["sunPlantMiddle", "trunk", "oakTrunk"], "ask": "Which one bends in the wind?", "tip": "It is thin and green.", "yes": "Yes! The stem bends.", "needs": ["wind"], "place": "patch-sunPlantMiddle"},
  {"id": "p-has-trunk", "step": 3, "kind": "cards", "view": "cards", "choices": ["oak", "sunPlant", "seedling"], "ask": "Which one has a trunk?", "tip": "It is a tree.", "yes": "Yes! The oak has a trunk.", "needs": [], "place": "cards-oak", "cards": true, "large": true},
  {"id": "p-sort", "seenStages": [1,3,4], "step": 3, "kind": "sort", "view": "sort", "choices": ["left", "right"], "ask": "Does it have a trunk?", "tip": "Is it a tree?", "yes": "Yes! Trees have a trunk.", "needs": ["pSort"], "place": "sort-left"},
  {"id": "p-same", "step": 3, "kind": "make", "view": "apple", "choices": ["branch", "trunk", "roots"], "ask": "Where does this leaf grow?", "tip": "Leaves grow on the branches.", "yes": "Yes! On a branch.", "needs": ["treeRoots"], "place": "apple-branch", "source": "appleLeaf"},
  {"id": "p-tag-branch", "step": 3, "kind": "tag", "view": "apple", "choices": ["branch", "trunk", "leaf"], "ask": "Hang up the word: branch.", "tip": "It grows out of the trunk.", "yes": "Yes! Branch.", "needs": [], "place": "apple-branch", "word": "branch"},
]);
(() => {
  const {
    place,
    put,
    layout,
    row,
    arrival,
    specimen,
    shine,
    flap,
    operate,
    say,
    showSort
  } = PlantBook;
  const {
    motion
  } = Garden;
  const zones = {
    branch: [
      [388, 160, 97, 116],
      [520, 164, 100, 116]
    ],
    trunk: [450, 300, 85, 131],
    leaf: [556, 86, 123, 105],
    roots: [450, 447, 256, 162],
    soil: [450, 460, 304, 152]
  };
  async function tree(w, cover = false) {
    await place(w, 'patch');
    specimen(w, 'appleTree');
    if (cover) return flap(w)
  }

  function snail(w) {
    const path = [
      [450, 366],
      [450, 261],
      [509, 166],
      [563, 92]
    ];
    const im = put(w, 'snail', [450, 366, 94]);
    const ctrl = Moves.mount(w, 'path', {
      path,
      rail: path.map(([x, y]) => [x + 132, y + 22]),
      layers: [im],
      label: 'snail',
      settle: i => {
        if (i && !ctrl.button.disabled) say(['', 'Trunk.', 'Branch.', 'Leaf.'][i])
      }
    });
    return ctrl
  }
  const beats = [{
    act: async w => {
      await place(w, 'apple');
      await tree(w)
    }
  }, {
    act: w => shine(w, zones.trunk),
    tag: ['trunk', [450, 291]]
  }, {}, {
    act: async w => {
      w.pieces.querySelector('.shine')?.remove();
      await shine(w, zones.branch[1])
    },
    tag: ['branch', [506, 157]]
  }, {
    act: w => motion(w.get('flower'), [{
      rotate: '0deg'
    }, {
      rotate: '2deg'
    }, {
      rotate: '0deg'
    }])
  }, {
    act: async w => {
      w.pieces.querySelector('.shine')?.remove();
      const ctrl = snail(w);
      ctrl.button.disabled = true;
      for (let i = 1; i <= 3; i++) await ctrl.demo(i)
    }
  }];
  async function blossom(w) {
    await place(w, 'blossom');
    put(w, 'blossomBranch', [450, 308, 532, 510]);
    return {
      blossom: [
        [361, 273, 226, 214],
        [558, 183, 113]
      ],
      leaf: [
        [601, 128, 123, 91],
        [621, 350, 127, 115]
      ],
      branch: [270, 467, 126, 120]
    };
  }
  async function wind(w, q) {
    await place(w, 'patch');
    const task = layout(w, q, row(3, 269, 209, 209));
    task.win = () => {
      const el = w.get('sunPlantMiddle');
      el.style.transformOrigin = 'bottom';
      return motion(el, [{
        rotate: '0deg'
      }, {
        rotate: '16deg'
      }, {
        rotate: '0deg'
      }])
    };
    return task
  }
  async function setup(w, q) {
    if (q.id === 'p-bend') return wind(w, q);
    const b = q.view === 'blossom',
      cover = q.id === 'p-roots';
    const spots = b ? await blossom(w) : zones;
    const fold = b ? null : await tree(w, cover);
    if (fold) return operate(q, zones, fold);
    if (q.free || q.id === 'p-snail') {
      const task = operate(q, zones, snail(w), q.free ? 3 : 2);
      if (!q.free) {
        const bind = task.bind;
        task.bind = a => {
          bind(a);
          for (const el of w.targets.querySelectorAll('[data-choice]')) el.hidden = true
        }
      }
      return task;
    }
    const target = spots[q.choices[0]],
      r = Array.isArray(target[0]) ? target[0] : target;
    const task = {
      zones: spots,
      win: () => shine(w, r)
    };
    if (q.source) {
      task.source = [765, 411, 141];
      put(w, q.source, task.source);
      task.win = () => w.move(q.source, [r[0], r[1], 92]);
    }
    return task
  }
  const sort = showSort('pSort', {
    labels: ['Trunk', 'No trunk'],
    signs: ['trunk', 'sunPlantMiddle'],
    groups: [
      ['appleTree', 'oak'],
      ['daisy', 'sunPlant']
    ],
    names: {
      sunPlant: 'Sunflower'
    }
  }, ['The apple tree has a trunk.', 'The daisy has no trunk.']);
  PlantBook.pages['plant-tree'] = {
    choices: ['leaf'],
    setup,
    beats,
    sort: () => sort
  };
  arrival('treeRoots', 'A tree has roots, too.', async w => {
    const ctrl = await tree(w, true);
    await ctrl.demo(1)
  }, 'roots', [440, 443]);
  arrival('appleBlossom', 'These are flowers on an apple tree.', blossom, null, null, [{
    line: 'They are called blossom.',
    tag: ['blossom', [405, 238]]
  }]);
  arrival('wind', 'The wind blows. This stem bends.', async w => {
    const task = await wind(w, {
      choices: ['sunPlantMiddle', 'trunk', 'oakTrunk']
    });
    await task.win()
  }, null, null, [{
    line: 'The trunk stays still.'
  }]);
})();
