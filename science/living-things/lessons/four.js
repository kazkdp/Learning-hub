(() => {
  const {
    beat,
    turn,
    lift,
    grow,
    show,
    card,
    days,
    can
  } = Lessons;
  const x = 532,
    seed = [x, 444, 61],
    root = [x, 513, 132, 119],
    shoot = [x, 360, 83, 170],
    leaves = [x, 306, 332, 277],
    soil = [x, 464, 211, 176];

  function pot(w, wet = true) {
    const el = w.piece('pot', [x, 482, 247, 222], wet ? 'potWet' : 'potDry');
    el.style.objectFit = 'fill';
    w.pieces.prepend(el);
  }
  function sow(w, wet = true) {
    pot(w, wet);
    w.piece('seed', seed);
  }
  function start(w) {
    sow(w, false);
    w.piece('can', can);
  }
  async function water(w) {
    const pour = [x + 76, 288, 210];
    await w.move('can', pour);
    w.piece('can', pour, 'pour');
    await Garden.wait(650);
    pot(w);
    w.remove('can');
  }
  function stem(w) {
    sow(w);
    w.piece('root', root);
    w.piece('shoot', shoot);
  }
  async function sprout(w, end = 'leaves') {
    await grow(w.piece('root', root), 1250, 'top');
    await grow(w.piece('shoot', shoot), 1050);
    if (end === 'leaves') await open(w);
  }
  Lessons.plantPot = {pot, seed, sprout};
  async function open(w) {
    w.remove('shoot');
    await grow(w.piece('seedling', leaves));
  }
  async function give(w) {
    await water(w);
    await days(w);
    await sprout(w);
  }

  function picture(id) {
    const box = document.createElement('span');
    box.className = 'snapshot';
    if (['moist', 'parched', 'dry', 'seed'].includes(id)) {
      const wet = id === 'moist';
      box.classList.add('inSoil');
      box.append(card(wet ? 'wet' : 'dry'), card('seed'));
      if (wet) box.append(card('can'));
    } else box.append(card(id));
    return box;
  }
  async function sequence() {
    const nodes = Array.from(document.querySelectorAll('.option'));
    for (const [i, id] of ['seed', 'seedling', 'tall'].entries()) {
      const el = nodes.find(n => n.dataset.choice === id);
      el.style.order = i;
      el.firstChild.style.scale = .62 + .19 * i;
    }
    for (const id of ['seed', 'seedling', 'tall']) {
      const el = nodes.find(n => n.dataset.choice === id);
      el.classList.add('lit');
      await Garden.wait(750);
      el.classList.remove('lit');
    }
  }
  Lessons.lessons['new-leaf'] = {
    beats: [
      beat('Here is a new seed.', 'pot', w => {
        pot(w, false);
        w.piece('seed', [x, 46, 61]);
        return w.move('seed', seed);
      }, ['seed', seed], 'flowering'),
      beat('I give it water.', null, async w => {
        w.piece('can', can);
        w.piece('hand', [756, 203, 126]);
        await Promise.all([water(w), w.move('hand', [716, 304, 126])]);
        w.remove('hand');
      }),
      beat('The days go by.', null, w => days(w)), {
        ...beat('This is a shoot.', null, w => grow(w.piece('shoot', shoot)), ['shoot', shoot, [306, 267]]),
        before: w => grow(w.piece('root', root), 1300, 'top')
      },
      beat('Now it has leaves.', null, open, ['leaves', [444, 237],
        [215, 147]
      ])
    ],
    turn: {
      ...turn('Give the seed water.', 'Yes! It had water. It grew.', ['soil'], 'can'),
      view: 'pot'
    },
    async setup(w, q) {
      if (q.free) await w.sheet(() => {
        w.clear();
        start(w)
      }, 200);
      else {
        await show(w, {...q, view: 'pot'});
      }
      const zones = {
        soil,
        stone: [139, 508, 138],
        seed,
        shoot: [x, 353, 95, 119],
        root,
        leaves: [x, 243, 330, 155]
      };
      if (q.source) {
        if (!q.free) {
          start(w);
          w.piece('stone', zones.stone)
        }
        return {
          zones,
          source: can,
          win: () => give(w)
        };
      }
      switch (q.id) {
        case 'l4-next-shoot':
          sow(w);
          break;
        case 'l4-sun-next':
          pot(w);
          w.piece('sunShoot', [x, 350, 126, 197]);
          break;
        case 'l4-next-leaves':
        case 'l4-tag-shoot':
          stem(w);
          break;
        case 'l4-root':
        case 'l4-down':
          stem(w);
          w.remove('shoot');
          w.piece('seedling', leaves);
          break;
      }
      return {
        zones,
        card: picture,
        win: async b => {
          if (q.id === 'l4-water') return give(w);
          if (q.id === 'l4-next-shoot') {
            await days(w);
            return sprout(w, 'shoot')
          }
          if (q.id === 'l4-next-leaves') {
            await days(w);
            return open(w)
          }
          if (q.id === 'l4-sun-next') {
            await days(w);
            w.remove('sunShoot');
            return grow(w.piece('sunLeaves', leaves))
          }
          if (q.id === 'l4-dry') {
            await days(w);
            b.replaceChildren(picture('seedling'));
            return grow(b.firstChild)
          }
          if (['l4-first', 'l4-last'].includes(q.id)) return sequence();
          return q.cards ? lift(b) : Lessons.liftPart(w, zones[q.choices[0]]);
        }
      };
    }
  };
  Lessons.arrivals.root = [beat('This is a root. It grows down.', 'pot', w => {
    sow(w);
    return grow(w.piece('root', root), 1200, 'top')
  }, ['root', root], 'flowering')];
  Lessons.arrivals.sunflower = [beat('This is a sunflower seed. It grows bit by bit, too.', 'pot', w =>
    lift(w.piece('striped', [x, 279, 128])), ['sunflower seed', seed, [290, 186]], 'flowering')];
  Lessons.picture = picture;
})();
