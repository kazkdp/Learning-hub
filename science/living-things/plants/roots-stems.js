PlantBook.add("roots-stems", [
  "Here is your plant.",
  "This is the stem.",
  "It goes up to the leaves and flowers.",
  "Here is a sunflower.",
  "I open the soil.",
  "These are the roots.",
  "The roots hold the plant in the soil."
], ["Open the soil.", "Yes! There are the roots."], [
  {"id": "r-roots", "step": 1, "kind": "find", "view": "patch", "choices": ["roots", "leaf"], "ask": "Tap the roots.", "tip": "They are under the soil.", "yes": "Yes! The roots.", "needs": [], "place": "patch-roots"},
  {"id": "r-stem", "step": 1, "kind": "find", "view": "patch", "choices": ["stem", "flower"], "ask": "Tap the stem.", "tip": "It holds the flower up.", "yes": "Yes! The stem.", "needs": [], "place": "patch-stem"},
  {"id": "r-build", "step": 1, "kind": "build", "view": "patch", "choices": ["roots", "stem", "flower"], "ask": "Put the sunflower together.", "tip": "The roots go in the soil.", "yes": "Yes! Roots, stem and flower.", "needs": [], "place": "patch-roots", "plant": "sunPlant"},
  {"id": "r-tag-stem", "step": 1, "kind": "tag", "view": "patch", "choices": ["stem", "roots"], "ask": "Hang up the word: stem.", "tip": "It goes up from the soil.", "yes": "Yes! Stem.", "needs": [], "place": "patch-stem", "word": "stem"},
  {"id": "r-bean-stem", "step": 2, "kind": "find", "view": "ground", "choices": ["stem", "cane", "leaf"], "ask": "Tap the stem.", "tip": "It winds round the cane.", "yes": "Yes! The stem winds round the cane.", "needs": [], "place": "ground-stem"},
  {"id": "r-long", "step": 2, "kind": "cards", "view": "cards", "choices": ["dandyRoots", "sunPlantRoots", "beanRoots"], "ask": "Which root is from the dandelion?", "tip": "It is one long root.", "yes": "Yes! One long root.", "needs": ["dandy"], "place": "cards-dandyRoots", "cards": true, "large": true},
  {"id": "r-find-roots", "step": 2, "kind": "make", "view": "patch", "choices": ["soil", "leaf", "flower"], "ask": "Show me the dandelion's roots.", "tip": "They are under the soil.", "yes": "Yes! There is the long root.", "needs": ["dandy"], "place": "patch-soil"},
  {"id": "r-build-dandelion", "step": 2, "kind": "build", "view": "patch", "choices": ["roots", "leaves", "flower"], "ask": "Put the dandelion together.", "tip": "The root goes in the soil.", "yes": "Yes! Root, leaves and flower.", "needs": ["dandy"], "place": "patch-roots", "plant": "dandy"},
  {"id": "r-tag-roots", "step": 2, "kind": "tag", "view": "patch", "choices": ["roots", "stem", "leaf"], "ask": "Hang up the word: roots.", "tip": "They are under the soil.", "yes": "Yes! Roots.", "needs": [], "place": "patch-roots", "word": "roots"},
  {"id": "r-poppy-stem", "step": 3, "kind": "find", "view": "patch", "choices": ["stem", "roots", "flower"], "ask": "Tap the poppy's stem.", "tip": "It is thin and hairy.", "yes": "Yes! The poppy's stem.", "needs": ["poppy"], "place": "patch-stem"},
  {"id": "r-hold", "step": 3, "kind": "find", "view": "patch", "choices": ["roots", "stem", "flower"], "ask": "Which part holds the plant in the soil?", "tip": "It is under the ground.", "yes": "Yes! The roots hold it.", "needs": ["poppy"], "place": "patch-roots"},
  {"id": "r-missing", "step": 3, "kind": "cards", "view": "cards", "choices": ["sunPlantRoots", "leaf", "sunPlantTop"], "ask": "One part is missing. Which one?", "tip": "Look under the soil.", "yes": "Yes! Now it has roots.", "needs": [], "place": "cards-sunPlantRoots", "small": "yes", "cards": true},
  {"id": "r-sort", "step": 3, "kind": "sort", "view": "sort", "choices": ["left", "right"], "ask": "Where does each part grow?", "tip": "Is it under the ground?", "yes": "Yes! Roots below. The rest above.", "needs": ["dandy", "rSort"], "place": "sort-left"},
  {"id": "r-build-poppy", "step": 3, "kind": "build", "view": "patch", "choices": ["roots", "stem", "flower"], "ask": "Put the poppy together.", "tip": "The roots go in the soil.", "yes": "Yes! Roots, stem and flower.", "needs": ["poppy"], "place": "patch-roots", "plant": "poppy"},
]);
(() => {
  const {
    put,
    place,
    row,
    card,
    layout,
    arrival,
    showSort,
    operate
  } = PlantBook;
  const {
    motion,
    wait
  } = Garden;
  // Original widths, heights and two horizontal knife cuts in the master painting.
  const register = {
    sunPlant: [332, 605, 203, 406],
    poppy: [216, 592, 176, 422],
    dandy: [400, 599, 154, 337],
    appleTree: [385, 603, 287, 412]
  };

  function cuts(key, x) {
    const [width, height, a, b] = register[key], scale = Math.min(348 / b, 217 / (height - b));
    const whole = [x, 371 + (height / 2 - b) * scale, width * scale, height * scale];
    return ['Roots', 'Middle', 'Top'].map((suffix, i) => {
      const [top, bottom] = [
        [b, height],
        [a, b],
        [0, a]
      ][i];
      return {
        key: key + suffix,
        whole,
        to: [x, 371 + ((top + bottom) / 2 - b) * scale, width * scale, (bottom - top) * scale + 1]
      }
    })
  }

  function specimen(w, key, x = 450) {
    const parts = cuts(key, x);
    parts.forEach(({
      key,
      to
    }, i) => {
      const el = put(w, ['roots', 'stem', 'flower'][i], to, key);
      el.className = 'panel'
    });
    return parts;
  }

  function flap(w, x = 450) {
    const el = put(w, 'soil', [x, 483, 554, 245]);
    el.className = 'panel';
    return Moves.mount(w, 'flap', {
      layers: [el],
      rail: [
        [x + 159, 392],
        [x + 159, 506]
      ],
      label: 'soil'
    });
  }
  async function bend(w) {
    const stem = w.get('stem'),
      top = w.get('flower');
    if (!stem) return;
    const frames = [{
      rotate: '0deg'
    }, {
      rotate: '12deg'
    }, {
      rotate: '-4deg'
    }, {
      rotate: '0deg'
    }];
    stem.style.transformOrigin = '50% 100%';
    if (top) top.style.transformOrigin = '50% ' + (100 + 100 * parseFloat(stem.style.height) / parseFloat(
      top.style.height)) + '%';
    await Promise.all([motion(stem, frames, 1450), motion(top, frames, 1450)]);
  }
  PlantBook.kinds.build = async (w, q) => {
    await place(w, 'patch');
    const order = [
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1]
    ][q.variant % 4];
    const parts = cuts(q.plant, 567).map((part, i) => {
      const h = part.to[3],
        size = Math.min(1, 156 / h, 228 / part.to[2]);
      return {
        ...part,
        id: q.choices[i],
        from: [167, 112 + 185 * order[i], part.to[2] * size, h * size]
      };
    });
    return PlantBook.assemble(w, q, parts);
  };

  function shine(w, rect) {
    const light = Garden.box(document.createElement('div'), rect);
    light.className = 'shine';
    w.pieces.append(light);
    return motion(light, [{
      opacity: 0
    }, {
      opacity: 1
    }], 500);
  }
  Object.assign(PlantBook, {
    flap,
    specimen,
    shine
  });
  let door;
  const beats = [{
    act: w => place(w, 'garden')
  }, {
    act: async w => {
      await place(w, 'ground');
      await shine(w, [395, 160, 52, 241]);
      w.pieces.replaceChildren();
      await w.look('top');
      await shine(w, [420, 335, 57, 324])
    },
    tag: ['stem', [428, 308]]
  }, {
    act: async w => {
      await shine(w, [277, 248, 171, 141]);
      await shine(w, [545, 267, 119])
    }
  }, {
    act: async w => {
      await place(w, 'patch');
      specimen(w, 'sunPlant');
      door = flap(w);
      door.button.disabled = true
    }
  }, {
    act: () => door.demo(1)
  }, {
    tag: ['roots', [454, 463],
      [688, 344]
    ]
  }, {
    act: bend
  }];
  const sort = showSort('rSort', {
    labels: ['Under the soil', 'Above the soil'],
    signs: ['sunPlantRoots', 'leaf'],
    groups: [
      ['sunPlantRoots', 'dandyRoots'],
      ['leaf', 'sunPlantTop']
    ],
    names: {
      sunPlantRoots: 'Sunflower roots',
      dandyRoots: 'Dandelion root',
      sunPlantTop: 'Flower'
    },
    bg: 'patch',
    centers: [
      [200, 472],
      [694, 229]
    ],
    from: [450, 295, 171, 189]
  }, ['Roots grow under the soil.', 'Leaves grow above the soil.']);
  async function setup(w, q) {
    if (q.id === 'r-bean-stem') {
      await place(w, 'ground');
      const zones = {
        stem: [356, 139, 67, 109],
        cane: [393, 306, 73, 89],
        leaf: [229, 69, 150, 115]
      };
      return {
        zones,
        win: () => shine(w, zones.stem)
      }
    }
    await place(w, 'patch');
    const key = q.id === 'r-find-roots' ? 'dandy' : q.id === 'r-poppy-stem' ? 'poppy' : 'sunPlant';
    const [roots, stem, flower] = specimen(w, key);
    const zones = {
      roots: roots.to,
      stem: [450, stem.to[1], 88, stem.to[3]],
      flower: flower.to,
      leaf: [554, stem.to[1], 109, 122],
      soil: [450, 424, 298, 156]
    };
    if (q.free || key === 'dandy') return operate(q, zones, flap(w));
    if (q.id === 'r-missing') {
      w.remove('roots');
      return {
        card,
        win: () => Lessons.grow(put(w, 'roots', roots.to, roots.key), 810, 'top')
      };
    }
    return {
      zones,
      win: () => q.id === 'r-hold' ? bend(w) : shine(w, zones[q.choices[0]])
    }
  }
  PlantBook.pages['roots-stems'] = {
    choices: ['soil'],
    beats,
    setup,
    sort: () => sort
  };
  for (const [id, line, word] of [
      ['dandy', 'This is a dandelion. It has one long root.', 'root'],
      ['poppy', 'This is a poppy. Its stem is thin and hairy.', 'poppy']
    ]) {
    const pin = id === 'dandy' ? [450, 469] : [449, 104];
    arrival(id, line, async w => {
      await place(w, 'patch');
      specimen(w, id);
      await shine(w, pin.concat(125))
    }, word, pin)
  }
})();
