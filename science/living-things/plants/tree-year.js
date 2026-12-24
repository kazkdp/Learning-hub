PlantBook.add("tree-year", [
  "Here is the oak. Its leaves are green.",
  "This wheel shows one year.",
  "The leaves go brown and fall.",
  "Now the oak has no leaves.",
  "New leaves grow.",
  "It is green again. That was one year."
], ["Turn the wheel all the way round.", "Yes! That was one year."], [
  {"id": "y-bare", "step": 1, "kind": "cards", "view": "cards", "choices": ["oakBare", "oak"], "ask": "Which oak has no leaves?", "tip": "Look at the branches.", "yes": "Yes! It has no leaves.", "needs": [], "place": "cards-oakBare", "cards": true, "large": true},
  {"id": "y-turn-bare", "step": 1, "kind": "turn", "view": "year", "choices": ["oakBare", "oakBrown"], "ask": "Turn the wheel. Tap the oak with no leaves.", "tip": "Keep turning. Look at the branches.", "yes": "Yes! No leaves now.", "needs": [], "place": "year-oakBare"},
  {"id": "y-next-bare", "step": 1, "kind": "next", "view": "year", "choices": ["oakBare", "oak"], "ask": "The leaves are falling. What comes next?", "tip": "All the leaves fall.", "yes": "Yes! Now it has no leaves.", "needs": [], "place": "year-oakBare", "cards": true},
  {"id": "y-next-new", "step": 1, "kind": "next", "view": "year", "choices": ["oakNew", "oakBrown"], "ask": "The oak has no leaves. What comes next?", "tip": "They are small and light green.", "yes": "Yes! New leaves grow.", "needs": [], "place": "year-oakNew", "cards": true},
  {"id": "y-kept", "step": 2, "kind": "find", "view": "year", "choices": ["holly", "oak"], "ask": "Which tree still has its leaves?", "tip": "Look for the green one.", "yes": "Yes! The holly is still green.", "needs": ["yHolly"], "place": "year-holly"},
  {"id": "y-order", "step": 2, "kind": "order", "view": "order", "choices": ["oak", "oakBrown", "oakBare"], "ask": "What happens to the oak? Put them in order.", "tip": "The leaves go brown before they fall.", "yes": "Yes! Green, brown, no leaves.", "needs": ["yOak"], "place": "order-oak"},
  {"id": "y-evergreen", "step": 2, "kind": "turn", "view": "year", "choices": ["holly", "oak"], "ask": "Turn the wheel. Tap the evergreen tree.", "tip": "It stays green all year.", "yes": "Yes! The holly is evergreen.", "needs": ["yHolly"], "place": "year-holly"},
  {"id": "y-tag-evergreen", "step": 2, "kind": "tag", "view": "year", "choices": ["holly", "oak"], "ask": "Hang up the word: evergreen.", "tip": "It is green all year.", "yes": "Yes! Evergreen.", "needs": ["yHolly"], "place": "year-holly", "word": "evergreen"},
  {"id": "y-pine", "step": 3, "kind": "turn", "view": "year", "choices": ["pine", "birch"], "ask": "Turn the wheel. Which tree is evergreen?", "tip": "Look when the birch is bare.", "yes": "Yes! The pine is evergreen.", "needs": ["birch", "pine", "yHolly"], "place": "year-pine"},
  {"id": "y-birch", "step": 3, "kind": "turn", "view": "year", "choices": ["birch", "pine"], "ask": "Turn the wheel. Which tree loses its leaves?", "tip": "Look for bare branches.", "yes": "Yes! The birch is deciduous.", "needs": ["birch", "pine", "yOak"], "place": "year-birch"},
  {"id": "y-order-new", "step": 3, "kind": "order", "view": "order", "choices": ["oakBare", "oakNew", "oak"], "ask": "What happens next? Put them in order.", "tip": "New leaves are small at first.", "yes": "Yes! The leaves grew again.", "needs": ["birch"], "place": "order-oakBare"},
  {"id": "y-tag-deciduous", "step": 3, "kind": "tag", "view": "year", "choices": ["birch", "pine"], "ask": "Hang up the word: deciduous.", "tip": "It loses all its leaves.", "yes": "Yes! Deciduous.", "needs": ["birch", "pine", "yOak"], "place": "year-birch", "word": "deciduous"},
  {"id": "y-sort", "step": 3, "kind": "sort", "view": "sort", "choices": ["left", "right"], "ask": "Does it stay green all year?", "tip": "Think. Did it lose its leaves?", "yes": "Yes! Some stay green. Some lose their leaves.", "needs": ["yHolly", "yOak", "birch", "pine", "ySort"], "place": "sort-left"},
]);
(() => {
  const {
    place,
    put,
    card,
    art,
    arrival,
    showSort,
    operate,
    assemble
  } = PlantBook;
  const {
    motion
  } = Garden;
  const stops = ['', 'Brown', 'Bare', 'New'];
  const season = (key, i) => ['oak', 'birch'].includes(key) ? key + stops[i] : key;

  function wheel(w, trees, start = 0) {
    const pair = trees.length === 2,
      center = pair ? [450, 450] : [450, 298],
      diameter = pair ? 266 : 563;
    const r = [...center, diameter],
      rim = put(w, 'wheel', r);
    const face = put(w, 'face', r, 'wheel');
    face.style.clipPath = 'circle(46%)';
    const zones = {};
    trees.forEach((id, i) => {
      const rect = pair ? [243 + 414 * i, 212, 338, 343] : [450, 288, 441, 453];
      zones[id] = rect;
      const crown = put(w, id, rect, season(id, start));
      if (id === 'oak' || id === 'birch') {
        const split = id === 'oak' ? 71 : 72;
        crown.style.clipPath = 'inset(0 0 ' + (100 - split) + '% 0)';
        put(w, id + 'Base', rect, id + 'Bare').style.clipPath = 'inset(' + split + '% 0 0 0)';
        for (const suffix of stops) card(id + suffix).decode().catch(() => {});
      }
    });
    put(w, 'hub', [...center, 33], 'rivet');
    let shown = start;
    const ctrl = Moves.mount(w, 'wheel', {
      layers: [rim],
      center,
      radius: diameter * .465,
      start,
      paint(t) {
        const at = Math.round(t) % 4;
        face.style.filter = 'brightness(' + [1, .94, .87, 1.05][at] + ')';
        if (shown === at) return;
        for (const id of trees) w.get(id).src = Garden.url(art(season(id, at)));
        shown = at;
      }
    });
    return {
      ctrl,
      zones
    }
  }
  let model;
  const beats = [{
      act: async w => {
        await place(w, 'wood');
        await Garden.wait(650);
        await place(w, 'year');
        model = wheel(w, ['oak']).ctrl;
        model.button.disabled = true;
        await motion(w.get('wheel'), [{
          translate: '0 90%'
        }, {
          translate: '0 0'
        }])
      }
    }, {
      act: w => motion(w.get('wheel'), [{
        filter: 'brightness(1)'
      }, {
        filter: 'brightness(1.45)'
      }, {
        filter: 'brightness(1)'
      }]),
      tag: ['one year', [678, 149],
        [765, 73]
      ]
    },
    ...[1, 2, 3, 4].map(i => ({
      act: async w => {
        await model.demo(i);
        if (i === 1) {
          const leaf = put(w, 'fall', [590, 290, 41], 'oakLeaf');
          leaf.style.filter = 'sepia(1) saturate(2)';
          await w.move('fall', [617, 458, 37], 700);
          leaf.remove();
        }
      }
    }))
  ];
  PlantBook.kinds.order = async (w, q) => {
    await place(w, 'order');
    const path = put(w, 'path', [450, 238, 831, 290]);
    path.className = 'panel';
    const flip = q.variant % 2;
    const parts = q.choices.map((id, i) => ({
      id,
      key: id,
      to: [137 + i * 313, i === 1 ? 147 : 275, 178],
      from: [315 + ((i + flip) % 2) * 278, 477, 180]
    }));
    for (let i = 1; i < 3; i++) {
      const slot = Garden.box(document.createElement('div'), parts[i].to);
      slot.className = 'stop';
      w.pieces.append(slot);
    }
    const task = assemble(w, q, parts, 1);
    for (const p of parts) w.get(p.id).classList.add("orderCard");
    return task;
  };
  async function setup(w, q) {
    await place(w, 'year');
    if (q.free) {
      const {
        ctrl,
        zones
      } = wheel(w, ['oak']);
      const task = operate(q, zones, ctrl, 0);
      const bind = task.bind;
      task.bind = a => {
        bind(a);
        const visited = new Set([0]);
        const next = ctrl.onChange;
        ctrl.onChange = i => {
          visited.add(i);
          a.arm();
          if (visited.size === 4) next(i)
        };
      };
      task.win = async () => {
        if (ctrl.stop !== 0) await ctrl.go(4)
      };
      return task
    }
    if (q.kind === 'next') {
      const start = q.id === 'y-next-new' ? 2 : 1;
      const {
        ctrl
      } = wheel(w, ['oak'], start);
      ctrl.button.disabled = true;
      return {
        card,
        win: async () => {
          w.targets.append(ctrl.button);
          await ctrl.next();
          ctrl.button.remove()
        }
      }
    }
    const bare = q.id === 'y-turn-bare';
    const keys = bare ? ['oak'] : q.choices.slice();
    if (q.variant % 2) keys.reverse();
    const {
      ctrl,
      zones
    } = wheel(w, keys, q.kind === 'turn' ? 0 : 2);
    if (q.kind !== 'turn') {
      ctrl.button.remove();
      return {
        zones,
        win: () => Lessons.lift(w.get(q.choices[0]))
      }
    }
    if (bare) {
      zones.oakBare = zones.oak;
      zones.oakBrown = zones.oak;
      return {
        zones,
        bind({
          arm,
          choice
        }) {
          choice('oakBrown').hidden = true;
          ctrl.onChange = () => arm()
        },
        attempt: () => ctrl.stop === 2,
        guide: () => ctrl.stop === 2 ? null : ctrl.button,
        win: async () => {
          await ctrl.go(2);
          await Lessons.lift(w.get('oak'))
        }
      }
    }
    return {
      zones,
      bind: ({
        arm
      }) => ctrl.onChange = arm,
      win: () => Lessons.lift(w.get(q.choices[0]))
    }
  }
  const sort = showSort('ySort', {
    labels: ['Evergreen', 'Deciduous'],
    signs: ['holly', 'oakBare'],
    groups: [
      ['holly', 'pine'],
      ['oak', 'birch']
    ],
    open: {
      oak: 'oakBare',
      birch: 'birchBare'
    }
  }, ['The holly goes here. It is evergreen.', 'The oak goes here. It is deciduous.']);
  PlantBook.pages['tree-year'] = {
    choices: ['oak'],
    setup,
    beats,
    sort: () => sort
  };
  arrival('yHolly', 'The oak has no leaves. The holly is still green.', async w => {
    await place(w, 'year');
    const {
      ctrl
    } = wheel(w, ['oak', 'holly']);
    await ctrl.demo(2)
  }, null, null, [{
    line: 'It is green all year. It is evergreen.',
    tag: ['evergreen', [654, 211]]
  }]);
  arrival('yOak', 'The oak loses all its leaves every year.', async w => {
    await place(w, 'year');
    const {
      ctrl
    } = wheel(w, ['oak']);
    await ctrl.demo(2)
  }, null, null, [{
    line: 'It is called deciduous.',
    tag: ['deciduous', [389, 252]]
  }]);
  arrival('birch', 'This is a birch. Its trunk is white.', async w => {
    await place(w, 'year');
    await Lessons.lift(put(w, 'birch', [438, 288, 390, 495]))
  }, 'birch', [474, 369]);
  arrival('pine', 'This is a pine. Its leaves are thin needles.', async w => {
    await place(w, 'year');
    put(w, 'pine', [311, 309, 387, 471]);
    await Lessons.lift(put(w, 'pinePair', [678, 242, 181]))
  }, 'pine', [327, 315]);
})();
