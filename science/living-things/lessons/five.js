(() => {
  const {
    beat,
    turn,
    lift,
    grow,
    show,
    card,
    days,
    climb
  } = Lessons;
  const flower = [437, 202, 149, 226],
    tiny = [427, 353, 103, 160],
    pod = [615, 319, 384, 92],
    close = [450, 300, 847, 285];
  const apple = [452, 295, 538],
    half = [449, 300, 495],
    bee = [789, 139, 142];

  function branch(w, id = 'apple') {
    return w.piece('branch', apple, id)
  }

  function front(w) {
    w.land.style.opacity = '.28';
    w.piece('pod', close);
  }
  async function open(w, hand = false) {
    if (hand) {
      w.piece('hand', [111, 365, 143]);
      await w.move('hand', [810, 371, 143], 1250);
      w.remove('hand');
    }
    w.remove('pod');
    const el = w.piece('open', close);
    await Garden.motion(el, [{
      clipPath: 'inset(50% 0 0)'
    }, {
      clipPath: 'inset(0 0 0)'
    }], 920);
  }
  async function slice(w) {
    w.remove('branch');
    w.land.style.opacity = '.29';
    await grow(w.piece('half', half), 800, 'center');
  }
  async function long(w) {
    await days(w);
    w.remove('tiny');
    await grow(w.piece('pod', pod), 1550, 'left');
  }

  function bloom(w) {
    w.piece('flower', flower)
  }
  async function petals(w) {
    await days(w, 1);
    w.remove('flower');
    w.piece('petal', flower);
    await w.move('petal', [436, 710, 93], 1250);
    w.remove('petal');
  }
  const planting = {
    seed: [556, 147, 102],
    petal: [237, 149, 98],
    loose: [725, 351, 144],
    empty: [488, 485, 218]
  };
  Lessons.lessons[5] = {
    beats: [
      beat('Here is a flower.', 'top', w => {
        bloom(w);
        return grow(w.get('flower'))
      }, null, 'climbing'),
      beat('The bee comes to drink.', null, async w => {
        w.piece('bee', bee);
        await w.move('bee', [513, 193, 110]);
        w.piece('bee', [513, 193, 110], 'drink');
        await Garden.wait(550);
        await w.move('bee', [1010, 194, 112]);
        w.remove('bee');
      }),
      beat('The petals fall off.', null, petals),
      beat('Now there is a tiny pod.', null, w => grow(w.piece('tiny', tiny), 850, 'top'), ['pod', tiny]),
      beat('The pod grows and grows.', null, long),
      beat('I open the pod.', null, async w => {
        w.land.style.opacity = '.28';
        await w.move('pod', close);
        await open(w, true)
      }),
      beat('There are seeds inside.', null, null, ['seeds', [452, 369],
        [629, 91]
      ])
    ],
    turn: {
      ...turn('Open the pod.', 'Yes! Seeds are inside.', ['pod']),
      view: 'top'
    },
    async setup(w, q) {
      await show(w, {
        ...q,
        paint: q.view === 'tree' ? 'flowering' : 'climbing'
      });
      if (q.free) {
        front(w);
        return {
          zones: {
            pod: close
          },
          swipe: true,
          win: () => open(w)
        }
      }
      if (q.id === 'l5-seeds') {
        w.land.style.opacity = '.28';
        w.piece('open', close);
        const seeds = [188, 285, 381, 479, 576, 675, 770].map(x => [x, 366, 96, 98]);
        return {
          zones: {
            skin: [470, 237, 739, 111],
            seeds
          },
          win: () => lift(w.get('open'))
        };
      }
      if (q.id === 'l5-plant') {
        w.piece('wet', [259, 273, 144, 86]);
        Object.entries(planting).forEach(([id, r]) => w.piece(id, r));
        return {
          dragEach: true,
          zones: planting,
          win: async () => {
            await w.move('seed', [259, 274, 73]);
            ['petal', 'loose', 'empty'].forEach(k => w.remove(k));
            await days(w);
            await Lessons.sprout(w, 259);
          }
        };
      }
      if (q.id === 'l5-apple') {
        w.land.style.opacity = '.33';
        branch(w);
        return {
          zones: {
            apple: [526, 414, 292],
            leaf: [
              [267, 390, 149, 209],
              [569, 132, 236, 182]
            ],
            twig: [399, 253, 139, 77]
          },
          win: () => slice(w)
        };
      }
      if (q.id === 'l5-pip') {
        w.land.style.opacity = '.28';
        w.piece('half', half);
        const pip = [
          [413, 344, 67, 99],
          [489, 344, 66, 99]
        ];
        return {
          zones: {
            pip,
            flesh: [
              [312, 290, 112, 186],
              [601, 290, 112, 186]
            ],
            stalk: [478, 134, 72, 153]
          },
          win: () => Lessons.liftPart(w, [450, 345, 154, 106])
        };
      }
      if (!q.cards) {
        bloom(w);
        w.piece('pod', pod);
        return {
          zones: {
            pod,
            flower: [441, 170, 143, 163],
            leaf: [287, 254, 177]
          },
          win: async () => {
            if (q.id === 'l5-open') {
              w.remove('flower');
              w.land.style.opacity = '.28';
              await w.move('pod', close);
              return open(w)
            }
            return lift(w.get('pod'));
          }
        };
      }
      if (q.id === 'l5-next-big') w.piece('tiny', tiny);
      if (q.id === 'l5-next-pod') {
        bloom(w);
        await petals(w)
      }
      if (q.id === 'l5-from') w.piece('pod', pod);
      if (q.id === 'l5-apple-from') branch(w);
      return {
        card: id => id === 'seed' ? Lessons.picture(id) : card(id),
        win: b => {
          if (q.id === 'l5-next-big') return long(w);
          if (q.id === 'l5-next-pod') return grow(w.piece('tiny', tiny), 800, 'top');
          return lift(b);
        }
      };
    }
  };
  Lessons.arrivals.apple = [beat('An apple grows from a flower, too.', 'tree', async w => {
    w.land.style.opacity = '.3';
    await grow(branch(w, 'blossom'));
    await days(w, 1);
    branch(w, 'little');
    await days(w, 1);
    await grow(branch(w));
  }, ['apple', [516, 394],
    [711, 119]
  ], 'flowering')];
  Lessons.arrivals.pips = [beat('These are pips. A pip is a seed.', 'tree', slice, ['pips', [437, 345],
    [711, 134]
  ], 'flowering')];
})();
