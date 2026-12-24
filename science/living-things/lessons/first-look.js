const Lessons = (() => {
  const {
    motion,
    wait,
    url
  } = Garden;
  const questions = {},
    lessons = {},
    arrivals = {};
  const beat = (line, view, act, tag, paint) => ({
    line,
    view,
    act,
    tag,
    paint
  });
  const turn = (ask, yes, choices, source) => ({
    ask,
    yes,
    choices,
    source,
    free: true,
    kind: 'make'
  });
  const lift = el => motion(el, [{
    translate: '0 0'
  }, {
    translate: '0 -8%',
    rotate: '-6deg'
  }, {
    translate: '0 0'
  }], 850);

  function grow(el, ms = 850, origin = 'bottom') {
    el.style.transformOrigin = origin;
    return motion(el, [{
      scale: '.15 0'
    }, {
      scale: '1 1'
    }], ms);
  }
  async function days(w, n = 2) {
    for (let i = 0; i < n; i++) {
      const sun = w.piece('sun', [65, 90, 92]);
      await w.move('sun', [830, 90, 92], 1500);
      sun.remove();
      await motion(w.frame, [{
        filter: 'brightness(1)'
      }, {
        filter: 'brightness(.73)'
      }, {
        filter: 'brightness(1)'
      }], 650);
    }
  }
  async function carry(w, id, from, to) {
    w.piece('hand', [from[0] + 36, from[1] + 75, 124]);
    await Promise.all([w.move(id, to, 1150), w.move('hand', [to[0] + 36, to[1] + 75, 124], 1150)]);
    w.remove('hand');
  }
  const can = [668, 113, 177],
    hole = [391, 274, 122, 90],
    offer = [370, 110, 122],
    soil = [390, 252, 190, 124];

  function sow(w, x) {
    w.piece('wet', [x, 251, 146, 60]).style.opacity = '.75';
    w.piece('seed', [x, 274, 70]);
  }
  async function water(w, x) {
    await w.move('can', [x + 90, 134, 210]);
    w.piece('can', [x + 90, 134, 210], 'pour');
    await wait(650);
    const dirt = w.piece('wet', [x, 272, 202, 108]);
    w.pieces.prepend(dirt);
    await motion(dirt, [{
      opacity: 0
    }, {
      opacity: 1
    }]);
    w.remove('can');
  }
  async function sprout(w, x, end = 'leaves') {
    await grow(w.piece('root', [x, 408, 242, 242]), 1250, 'top');
    await grow(w.piece('shoot', [x, 193, 80, 165]), 1050);
    if (end === 'leaves') {
      w.remove('shoot');
      await grow(w.piece('seedling', [x, 156, 280, 232]), 1100);
    }
  }
  async function climb(w, x = 391) {
    await sprout(w, x);
    const im = new Image();
    im.src = url('climbing');
    await im.decode();
    im.className = 'base';
    w.land.append(im);
    // Once growth begins, the painted roots take over from the loose seedling.
    const fading = motion(w.pieces, [{opacity: 1}, {opacity: 0}], 450).then(() => w.clear());
    await Promise.all([fading, motion(im, [{
      clipPath: 'inset(69% 0 0)'
    }, {
      clipPath: 'inset(0 0 0)'
    }], 4300), w.look('top', null, 4300)]);
    await w.look('top', 'climbing');
    im.remove();
  }
  const opening = [
    beat('This is a garden.', 'garden', null, null, 'garden'),
    beat('This is a seed.', 'ground', async w => {
      const from = [800, 135, 130];
      w.piece('seed', from);
      await carry(w, 'seed', from, [560, 155, 135]);
    }, ['seed', [560, 155],
      [270, 110]
    ]),
    beat('Put the seed in the soil.', null, async w => {
      w.piece('wet', hole);
      await carry(w, 'seed', [560, 155], offer);
    }),
    beat('The days go by.', 'ground', w => days(w)),
    beat('It is growing!', 'ground', w => {
      return climb(w)
    }),
    beat('This is your plant.', 'garden')
  ];
  const planting = turn('Put the seed in the soil.', 'The seed is in the soil.', ['soil'], 'seed');
  planting.offered = true;
  const watering = turn('Give it water.', '', ['soil'], 'can');

  function plantTask(w, q) {
    if (q.source === 'seed') return {
      source: offer,
      zones: {
        soil: hole
      },
      win: async () => {
        await w.move('seed', [391, 274, 70]);
        sow(w, 391);
        await lift(w.get('wet'));
      }
    };
    const el = w.piece('can', can);
    motion(el, [{
      translate: '160% 0'
    }, {
      translate: '0 0'
    }]);
    return {
      source: can,
      zones: {
        soil
      },
      win: () => water(w, 391)
    };
  }

  function card(id) {
    const im = new Image();
    im.src = url(id);
    im.alt = '';
    return im;
  }
  async function show(w, q) {
    w.clear();
    await w.look(q.view, q.paint || 'flowering');
  }
  return {
    questions,
    lessons,
    arrivals,
    beat,
    turn,
    lift,
    grow,
    days,
    carry,
    can,
    sow,
    water,
    sprout,
    climb,
    opening,
    planting,
    watering,
    plantTask,
    card,
    show
  };
})();
