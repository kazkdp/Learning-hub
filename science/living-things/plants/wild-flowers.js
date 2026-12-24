PlantBook.add("wild-flowers", [
  "Here is the grass.",
  "This is a daisy.",
  "White petals and a yellow middle.",
  "This is a dandelion.",
  "It is yellow all over.",
  "The Sun goes down. The flowers close.",
  "I pull the Sun up. They open."
], ["Pull the Sun up.", "Yes! They open in the light."], [
  {"id": "w-dandelion", "step": 1, "kind": "find", "view": "lawn", "choices": ["dandelion", "daisy"], "ask": "Tap the dandelion.", "tip": "It is yellow all over.", "yes": "Yes! The dandelion.", "needs": [], "place": "lawn-dandelion"},
  {"id": "w-daisy", "step": 1, "kind": "find", "view": "lawn", "choices": ["daisy", "dandelion"], "ask": "Tap the daisy.", "tip": "It has white petals.", "yes": "Yes! The daisy.", "needs": [], "place": "lawn-daisy"},
  {"id": "w-open", "step": 1, "kind": "make", "view": "lawn", "choices": ["disc", "can"], "ask": "It is dark. Make the flowers open.", "tip": "They open in the light.", "yes": "Yes! The light opens them.", "needs": [], "place": "lawn-disc"},
  {"id": "w-closed", "step": 1, "kind": "cards", "view": "cards", "choices": ["daisyClosed", "daisy"], "ask": "Which daisy is closed?", "tip": "Its petals are folded up.", "yes": "Yes! It is closed for the night.", "needs": [], "place": "cards-daisyClosed", "cards": true, "large": true},
  {"id": "w-tag-daisy", "step": 1, "kind": "tag", "view": "lawn", "choices": ["daisy", "dandelion"], "ask": "Hang up the word: daisy.", "tip": "It has white petals.", "yes": "Yes! Daisy.", "needs": [], "place": "lawn-daisy", "word": "daisy"},
  {"id": "w-seeds", "step": 2, "kind": "make", "view": "lawn", "choices": ["ball", "dandelion", "daisy"], "ask": "Make the seeds fly.", "tip": "Look for the white, fluffy one.", "yes": "Yes! The seeds fly away.", "needs": ["ball"], "place": "lawn-ball"},
  {"id": "w-next", "after": "w-seeds", "step": 2, "kind": "next", "view": "lawn", "choices": ["littleD", "ball", "dandelion"], "ask": "A seed is in the soil. What comes next?", "tip": "It grows a little bit first.", "yes": "Yes! A new dandelion is growing.", "needs": ["ball"], "place": "lawn-littleD", "cards": true},
  {"id": "w-leaf", "step": 2, "kind": "find", "view": "lawn", "choices": ["zigzag", "spoon", "blade"], "ask": "Tap the dandelion leaf.", "tip": "It has a zigzag edge.", "yes": "Yes! The dandelion leaf.", "needs": ["zigzag"], "place": "lawn-zigzag"},
  {"id": "w-tag-dandelion", "step": 2, "kind": "tag", "view": "lawn", "choices": ["dandelion", "daisy", "blade"], "ask": "Hang up the word: dandelion.", "tip": "It is yellow all over.", "yes": "Yes! Dandelion.", "needs": [], "place": "lawn-dandelion", "word": "dandelion"},
  {"id": "w-buttercup", "step": 3, "kind": "find", "view": "lawn", "choices": ["buttercup", "dandelion", "daisy"], "ask": "Tap the buttercup.", "tip": "It has five shiny petals.", "yes": "Yes! The buttercup.", "needs": ["buttercup"], "place": "lawn-buttercup"},
  {"id": "w-five", "step": 3, "kind": "cards", "view": "cards", "choices": ["buttercupHead", "dandelionHead", "daisyHead"], "ask": "Which one has five petals?", "tip": "Count the petals.", "yes": "Yes! The buttercup has five petals.", "needs": ["buttercup"], "place": "cards-buttercupHead", "cards": true, "large": true},
  {"id": "w-look", "step": 3, "kind": "look", "view": "lawn", "choices": ["daisy", "dandelion", "buttercup"], "ask": "Find the daisy. Move the grass.", "tip": "It has white petals.", "yes": "Yes! You found the daisy.", "needs": ["buttercup"], "place": "lawn-daisy"},
  {"id": "w-tag-buttercup", "step": 3, "kind": "tag", "view": "lawn", "choices": ["buttercup", "dandelion", "daisy"], "ask": "Hang up the word: buttercup.", "tip": "It has five shiny petals.", "yes": "Yes! Buttercup.", "needs": ["buttercup"], "place": "lawn-buttercup", "word": "buttercup"},
  {"id": "w-new", "step": 3, "kind": "new", "view": "lawn", "choices": ["daisy", "dandelion", "buttercup"], "ask": "Which one is new?", "tip": "Look at each flower.", "yes": "Yes! The [name] is new.", "needs": ["buttercup"], "place": "lawn-daisy"},
]);
(() => {
  const {
    put,
    place,
    row,
    layout,
    arrival,
    operate,
    reveal,
    memory,
    pulse,
    card
  } = PlantBook;
  const {
    lift
  } = Lessons, {
    motion,
    wait
  } = Garden;
  const flowers = {
    daisy: [184, 371, 212, 305],
    dandelion: [471, 371, 238, 305]
  };

  function sunlight(w, start) {
    const disc = put(w, 'disc', [730, 286, 185]);
    const slot = document.createElement('div');
    slot.className = 'sunSlot';
    w.pieces.append(slot);
    for (const [id, r] of Object.entries(flowers)) {
      put(w, id, r);
      put(w, id + 'Closed', r);
    }
    return Moves.mount(w, 'tab', {
      layers: [disc],
      label: 'Sun',
      rail: [
        [731, 488],
        [731, 261]
      ],
      start,
      travel: -105,
      paint(t) {
        disc.style.clipPath = 'inset(0 0 ' + Math.max(0, 111 - 105 * t) + '% 0)';
        w.land.style.filter = 'brightness(' + (0.56 + .44 * t) + ')';
        for (const id of Object.keys(flowers)) {
          const open = w.get(id),
            bud = w.get(id + 'Closed');
          // The stalk stays put while the painted bloom unfolds above it.
          bud.style.visibility = t < .42 ? 'visible' : 'hidden';
          open.style.visibility = t < .42 ? 'hidden' : 'visible';
          open.style.transformOrigin = '50% 82%';
          open.style.transform = 'perspective(800px) rotateX(' + Math.max(0, (1 - t) * 47) + 'deg)';
        }
      }
    });
  }
  let tab;
  const beats = [{
    act: async w => {
      await w.look('grass');
      await place(w, 'lawn');
      tab = sunlight(w, 1);
      tab.button.disabled = true
    }
  }, {
    act: w => lift(w.get('daisy')),
    tag: ['daisy', [187, 285],
      [372, 147]
    ]
  }, {
    act: w => motion(w.get('daisy'), [{
      scale: '.92'
    }, {
      scale: '1.09',
      filter: 'brightness(1.18)'
    }, {
      scale: '1'
    }])
  }, {
    act: w => lift(w.get('dandelion')),
    tag: ['dandelion', [480, 280],
      [418, 135]
    ]
  }, {
    act: w => motion(w.get('dandelion'), [{
      rotate: '0deg'
    }, {
      rotate: '9deg'
    }, {
      rotate: '0deg'
    }])
  }, {
    act: () => tab.go(0)
  }, {
    act: () => tab.demo(1)
  }];
  async function fly(w) {
    const seed = put(w, 'parachute', [160, 260, 67]);
    w.get('ball').src = Garden.url('@bare');
    const x = (parseFloat(w.get('ball').style.left) + parseFloat(w.get('ball').style.width) / 2) * 9;
    for (const end of [956, -65]) {
      Garden.box(seed, [x, 257, 69]);
      await w.move('parachute', [end, 99, 42], 880);
    }
    Garden.box(seed, [x, 257, 75]);
    await w.move('parachute', [420, 104, 85], 1150);
    await w.move('parachute', [578, 515, 26], 1150);
    await w.move('parachute', [578, 534, 1], 440);
  }
  async function setup(w, q) {
    await place(w, 'lawn');
    if (q.free || q.id === 'w-open') {
      const ctrl = sunlight(w, 0),
        zones = {
          disc: [730, 460, 100],
          can: [725, 495, 168]
        };
      if (!q.free) {
        zones.can = [463, 139, 143];
        put(w, 'can', zones.can)
      }
      return operate(q, zones, ctrl);
    }
    const n = q.choices.length,
      slots = row(n, 370, n === 2 ? 255 : 224, 310);
    if (q.kind === 'new') return memory(w, q, slots);
    if (q.kind === 'next') {
      put(w, 'parachute', [450, 483, 74]);
      return {
        card,
        win: async () => {
          w.remove('parachute');
          put(w, 'littleD', [450, 476, 8]);
          await w.move('littleD', [450, 409, 290, 180])
        }
      };
    }
    if (q.kind === 'look') {
      const task = layout(w, q, row(3, 391, 150, 154)),
        controls = {};
      q.choices.forEach((id, i) => {
        const [x] = task.zones[id], front = put(w, 'tuft' + (i + 1), [x, 376, 292, 329]);
        front.style.objectFit = 'fill';
        controls[id] = Moves.mount(w, 'tab', {
          layers: [front],
          rail: [
            [x, 322],
            [x, 508]
          ],
          travel: 62
        });
        controls[id].subject = w.get(id);
      });
      return reveal(q, task.zones, controls);
    }
    const task = layout(w, q, slots);
    if (q.id === 'w-seeds') {
      task.swipe = true;
      task.win = () => fly(w)
    }
    return task;
  }
  PlantBook.pages['wild-flowers'] = {
    beats,
    choices: ['disc'],
    setup
  };
  for (const [id, line, word] of [
      ['ball', 'This dandelion has seeds now.', 'seeds'],
      ['zigzag', 'This is a dandelion leaf. It has a zigzag edge.', 'leaf'],
      ['buttercup', 'This is a buttercup. It has five shiny petals.', 'buttercup']
    ]) {
    arrival(id, line, async w => {
      await place(w, 'lawn');
      await lift(put(w, id, [415, 320, 342, 396]))
    }, word, [425, 207], id === 'ball' ? [{
      line: 'They fly in the wind.',
      act: fly
    }] : []);
  }
  const page = PlantBook.pages['wild-flowers'];
  page.cards = q => q.id === 'w-five' ? {
    card,
    win: b => pulse(b.firstChild, 5, [
      [47, 18],
      [79, 39],
      [66, 78],
      [23, 72],
      [17, 30]
    ])
  } : null;
})();
