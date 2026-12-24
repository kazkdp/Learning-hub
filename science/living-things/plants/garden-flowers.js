PlantBook.add("garden-flowers", [
  "This is a greenhouse.",
  "I open the doors.",
  "People grow plants in here.",
  "This is lavender.",
  "It has lots of tiny purple flowers.",
  "I plant it in the garden."
], ["Plant the lavender.", "Yes! Now it grows here."], [
  {"id": "g-lavender", "step": 1, "kind": "find", "view": "house", "choices": ["lavender", "sunflower"], "ask": "Tap the lavender.", "tip": "It has tiny purple flowers.", "yes": "Yes! The lavender.", "needs": [], "place": "house-lavender"},
  {"id": "g-sunflower", "step": 1, "kind": "find", "view": "house", "choices": ["sunflower", "lavender"], "ask": "Tap the sunflower.", "tip": "It has a big brown middle.", "yes": "Yes! The sunflower.", "needs": [], "place": "house-sunflower"},
  {"id": "g-plant-sunflower", "step": 1, "kind": "make", "view": "bed", "choices": ["sunflower", "lavender"], "ask": "Plant the sunflower.", "tip": "It has one big flower.", "yes": "Yes! You planted the sunflower.", "needs": [], "place": "bed-sunflower"},
  {"id": "g-tag-lavender", "step": 1, "kind": "tag", "view": "house", "choices": ["lavender", "sunflower"], "ask": "Hang up the word: lavender.", "tip": "It has tiny purple flowers.", "yes": "Yes! Lavender.", "needs": [], "place": "house-lavender", "word": "lavender"},
  {"id": "g-rose", "step": 2, "kind": "look", "view": "house", "choices": ["rose", "lavender", "sunflower"], "ask": "Open the doors. Find the rose.", "tip": "It has sharp thorns.", "yes": "Yes! The rose.", "needs": ["rose"], "place": "house-rose"},
  {"id": "g-thorns", "step": 2, "kind": "cards", "view": "cards", "choices": ["roseStem", "sunflowerStem", "lavenderStem"], "ask": "Which stem has thorns?", "tip": "Thorns are sharp.", "yes": "Yes! The rose has thorns.", "needs": ["rose"], "place": "cards-roseStem", "cards": true, "large": true},
  {"id": "g-plant-rose", "step": 2, "kind": "make", "view": "bed", "choices": ["rose", "lavender", "sunflower"], "ask": "Plant the rose.", "tip": "Look for the thorns.", "yes": "Yes! You planted the rose.", "needs": ["rose"], "place": "bed-rose"},
  {"id": "g-water", "step": 2, "kind": "make", "view": "bed", "choices": ["can", "stone", "pot"], "ask": "Help the lavender grow.", "tip": "Plants need water.", "yes": "Yes! It needs water to grow.", "needs": [], "place": "bed-can"},
  {"id": "g-sort", "step": 3, "kind": "sort", "view": "sort", "choices": ["left", "right"], "ask": "Did we plant it?", "tip": "Think. Did we plant this one?", "yes": "Yes! People plant some. Some grow by themselves.", "needs": ["rose", "gWild", "buttercup", "gSort"], "place": "sort-left"},
  {"id": "g-wild", "step": 3, "kind": "find", "view": "bed", "choices": ["dandelion", "lavender", "rose"], "ask": "Which one grew by itself?", "tip": "We did not plant it.", "yes": "Yes! The dandelion grew by itself.", "needs": ["rose", "gWild"], "place": "bed-dandelion"},
  {"id": "g-middle", "step": 3, "kind": "cards", "view": "cards", "choices": ["sunflower", "rose", "daisy"], "ask": "Which one has a big brown middle?", "tip": "It is the biggest flower.", "yes": "Yes! The sunflower.", "needs": ["rose"], "place": "cards-sunflower", "cards": true, "large": true},
  {"id": "g-tag-rose", "step": 3, "kind": "tag", "view": "bed", "choices": ["rose", "lavender", "sunflower"], "ask": "Hang up the word: rose.", "tip": "Look for the thorns.", "yes": "Yes! Rose.", "needs": ["rose"], "place": "bed-rose", "word": "rose"},
  {"id": "g-gone", "step": 3, "kind": "gone", "view": "bed", "choices": ["lavender", "sunflower", "rose"], "ask": "Which one has gone?", "tip": "Look at the space.", "yes": "Yes! The [name] has gone.", "needs": ["rose"], "place": "bed-lavender", "cards": true},
]);
(() => {
  const {
    place,
    put,
    layout,
    row,
    arrival,
    delivery,
    showSort,
    memory,
    art,
    reveal
  } = PlantBook;
  const {
    lift,
    carry,
    grow
  } = Lessons;
  const hole = [467, 462, 214, 90];

  function openBed(w, at = hole) {
    const spot = Garden.box(document.createElement('div'), at);
    spot.className = 'darkHole';
    w.pieces.append(spot);
    return spot;
  }

  function greenhouse(w, start, rose = false) {
    const zones = {};
    ['lavender', rose ? 'rose' : 'pot', 'sunflower'].forEach((id, i) => {
      const x = 237 + i * 213;
      zones[id] = [x, 319, 190, 265];
      put(w, id, id === 'pot' ? [x, 408, 108, 88] : zones[id]);
    });
    const layers = [0, 1].map(i => {
      const el = put(w, 'door' + i, [272 + 356 * i, 313, 396, 371], 'door');
      el.className = 'panel';
      return el
    });
    const ctrl = Moves.mount(w, 'doors', {
      rail: [
        [502, 319],
        [800, 319]
      ],
      layers,
      start,
      travel: 103
    });
    ctrl.subject = w.get('rose');
    return {
      ctrl,
      zones
    };
  }
  async function plant(w, id, from, x = 467, model = false) {
    const el = w.get(id);
    el.src = Garden.url(art(id + 'Root'));
    const r = [x, 350, 236, 383];
    if (model) await carry(w, id, from, r);
    else await w.move(id, r);
    el.style.clipPath = 'inset(0 0 28% 0)';
    w.pieces.querySelectorAll('.darkHole').forEach(n => n.remove());
    Feel.snap();
    await lift(el)
  }
  const demo = [182, 220, 198, 275];
  let door;
  const beats = [{
    act: async w => {
      await place(w, 'house');
      door = greenhouse(w, 0).ctrl;
      door.button.disabled = true
    },
    tag: ['greenhouse', [457, 115],
      [245, 71]
    ]
  }, {
    act: () => door.demo(1)
  }, {}, {
    act: w => lift(w.get('lavender')),
    tag: ['lavender', [245, 232],
      [453, 121]
    ]
  }, {
    act: w => Garden.motion(w.get('lavender'), [{
      rotate: '0deg'
    }, {
      rotate: '5deg'
    }, {
      rotate: '-5deg'
    }, {
      rotate: '0deg'
    }])
  }, {
    act: async w => {
      await place(w, 'bed');
      openBed(w);
      put(w, 'lavender', demo);
      await plant(w, 'lavender', demo, 467, true)
    }
  }];
  async function setup(w, q) {
    if (q.view === 'house') {
      await place(w, 'house');
      const look = q.kind === 'look',
        {
          ctrl,
          zones
        } = greenhouse(w, look ? 0 : 1, look);
      if (look) return reveal(q, zones, {
        lavender: ctrl,
        rose: ctrl,
        sunflower: ctrl
      });
      ctrl.button.remove();
      return {
        zones,
        win: () => lift(w.get(q.choices[0]))
      };
    }
    await place(w, 'bed');
    const n = q.choices.length,
      ids = q.choices,
      slots = row(n, 330, 186, 294);
    if (q.kind === 'gone') return memory(w, q, slots);
    if (q.kind !== 'make') return layout(w, q, slots);
    const water = q.id === 'g-water',
      choice = q.choose;
    const goals = choice ? row(3, 458, 195, 92) : [hole];
    if (water) put(w, 'lavender', [467, 389, 151, 220], "lavenderRoot").style.clipPath =
      "inset(0 0 22% 0)";
    else goals.forEach(r => openBed(w, r));
    const {
      zones
    } = layout(w, q, q.free && !choice ? [demo] : row(n, 155, 180, 210));
    let goal, host;
    const task = delivery(w, q, zones, goals, i => goal = goals[i]);
    if (choice) {
      task.attempt = id => {
        host = id;
        return true
      };
    }
    task.win = async () => {
      if (water) {
        await w.move('can', [558, 260, 178]);
        w.get('can').src = Garden.url('pour');
        await Garden.wait(700);
        w.remove('can');
        w.get('lavender').style.clipPath = 'inset(0 0 22% 0)';
        await w.move('lavender', [467, 350, 225, 369]);
      } else {
        const id = host || ids[0],
          x = (goal || hole)[0];
        await plant(w, id, zones[id], x);
        if (choice) q.keep({
          id,
          x
        });
      }
    };
    return task;
  }
  const sort = showSort('gSort', {
    labels: ['We planted it', 'It grew by itself'],
    signs: [
      ['lavenderRoot', 'hand'],
      ['dandelion', 'parachute']
    ],
    groups: [
      ['lavender', 'rose'],
      ['dandelion', 'buttercup']
    ]
  }, ['We planted the lavender. It goes here.', 'The dandelion grew by itself. It goes here.']);
  PlantBook.pages['garden-flowers'] = {
    beats,
    choices: ['lavender'],
    setup,
    sort: () => sort,
    gift: keep => ({
      ...Lessons.turn('Choose one for your garden.', '', ['lavender', 'sunflower', 'rose']),
      choose: true,
      keep
    })
  };
  arrival('rose', 'This is a rose. Its stem has sharp thorns.', async w => {
    await place(w, 'house');
    put(w, 'rose', [450, 289, 290, 345]);
    await lift(put(w, 'roseStem', [690, 275, 165, 275]))
  }, 'rose', [426, 188]);
  arrival('gWild', 'A seed landed here. We did not plant it.', async w => {
    await place(w, 'bed');
    put(w, 'parachute', [134, 78, 75]);
    await w.move('parachute', [438, 450, 10]);
    w.remove('parachute');
    await grow(put(w, 'dandelion', [438, 333, 186, 230]));
  });
})();
