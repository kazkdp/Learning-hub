(() => {
  const {
    beat,
    turn,
    lift,
    grow,
    show,
    card,
    sow,
    days,
    can,
    water,
    sprout
  } = Lessons;
  const x = 261,
    seed = [x, 274, 72],
    root = [x, 408, 242],
    shoot = [x, 193, 80, 165],
    leaves = [x, 156, 280, 232],
    soil = [x, 260, 180, 141];

  function dry(w) {
    w.piece('dry', [x, 273, 187, 98]);
    w.piece('seed', seed);
  }

  function start(w) {
    w.land.style.opacity = '.58';
    dry(w);
    w.piece('can', can);
  }

  function stem(w) {
    sow(w, x);
    w.piece('root', root);
    w.piece('shoot', shoot);
  }
  async function open(w) {
    w.remove('shoot');
    await grow(w.piece('seedling', leaves));
  }
  async function give(w) {
    await water(w, x);
    w.remove('dry');
    await days(w);
    await sprout(w, x);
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
  Lessons.lessons[4] = {
    beats: [
      beat('Here is a new seed.', 'ground', w => {
        w.land.style.opacity = '.58';
        w.piece('dry', [x, 273, 187, 98]);
        w.piece('seed', [x, 45, 72]);
        return w.move('seed', seed);
      }, ['seed', seed], 'flowering'),
      beat('I give it water.', null, async w => {
        w.piece('can', can);
        w.piece('hand', [756, 203, 126]);
        await Promise.all([water(w, x), w.move('hand', [423, 198, 126])]);
        w.remove('dry');
        w.remove('hand');
      }),
      beat('The days go by.', null, w => days(w)), {
        ...beat('This is a shoot.', null, w => grow(w.piece('shoot', shoot)), ['shoot', shoot, [665,
          236]]),
        before: w => grow(w.piece('root', root), 1300, 'top')
      },
      beat('Now it has leaves.', null, open, ['leaves', [158, 96],
        [538, 65]
      ])
    ],
    turn: {
      ...turn('Give the seed water.', 'Yes! It had water. It grew.', ['soil'], 'can'),
      view: 'ground'
    },
    async setup(w, q) {
      if (q.free) await w.sheet(() => {
        w.clear();
        start(w)
      }, 200);
      else {
        await show(w, q);
        w.land.style.opacity = '.58'
      }
      const zones = {
        soil,
        stone: [692, 462, 140],
        seed,
        shoot: [x, 195, 96, 93],
        root,
        leaves: [x, 107, 280, 129]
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
          sow(w, x);
          break;
        case 'l4-sun-next':
          w.piece('sunShoot', [x, 179, 126, 197]);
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
            return sprout(w, x, 'shoot')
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
  Lessons.arrivals.root = [beat('This is a root. It grows down.', 'ground', w => {
    sow(w, x);
    return grow(w.piece('root', root), 1200, 'top')
  }, ['root', root], 'flowering')];
  Lessons.arrivals.sunflower = [beat('This is a sunflower seed. It grows bit by bit, too.', 'ground', w =>
    lift(w.piece('striped', [x, 275, 128])), ['sunflower seed', seed, [620, 186]], 'flowering')];
  Lessons.picture = picture;
})();
