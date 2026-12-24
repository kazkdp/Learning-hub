(() => {
  const {
    beat,
    turn,
    lift,
    grow,
    show,
    card,
    days
  } = Lessons;
  const flower = [592, 225, 158, 195],
    tiny = [616, 287, 103, 160],
    pod = [635, 399, 75, 330],
    close = [450, 300, 847, 285];
  const apple = [452, 295, 538],
    half = [449, 300, 495],
    bee = [789, 139, 142];

  function branch(w, id = 'apple') {
    return w.piece('branch', apple, id)
  }

  async function bringForward(w) {
    w.remove('pod');
    const el = w.piece('pod', close);
    await Garden.motion(el, [
      {transform: 'translate(14%,39%) rotate(90deg) scale(.4)'},
      {transform: 'none'}
    ]);
  }

  function front(w) {
    soften(w);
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
    await grow(w.piece('pod', pod, 'hanging'), 1550, 'top');
  }

  function bloom(w) {
    w.piece('flower', flower)
  }
  async function petals(w) {
    await days(w, 1);
    w.remove('flower');
    w.piece('petal', flower);
    await w.move('petal', [587, 710, 93], 1250);
    w.remove('petal');
  }
  const planting = {
    seed: [98, 371, 97],
    petal: [346, 300, 91],
    loose: [342, 494, 117],
    empty: [111, 521, 181]
  };
  // The middle bunch alone gives way to a pod. Keep the other flowering stems.
  function flowers(w) {
    const patch = w.piece('patch', [597, 616, 2095, 1396], 'climbing');
    patch.style.clipPath = 'polygon(43.5% 20%,47% 20%,48% 17%,52% 17%,52% 28%,47.7% 31.8%,44% 31%,43.5% 27%)';
    patch.style.filter = 'none';
    const stalk = document.createElement('span');
    stalk.className = 'podStalk';
    w.pieces.append(stalk);
  }
  function soften(w) {
    w.land.style.opacity = '.28';
    w.get('patch').style.opacity = '.28';
    w.frame.classList.add('podClose');
  }
  Lessons.lessons['apple-branch'] = {
    beats: [
      beat('Here is a flower.', 'top', w => {
        flowers(w);
        bloom(w);
        return grow(w.get('flower'))
      }, null, 'flowering'),
      beat('The bee comes to drink.', null, async w => {
        w.piece('bee', bee);
        await w.move('bee', [642, 175, 110]);
        w.piece('bee', [642, 175, 110], 'drink');
        await Garden.wait(550);
        await w.move('bee', [1010, 194, 112]);
        w.remove('bee');
      }),
      beat('The petals fall off.', null, petals),
      beat('Now there is a tiny pod.', null, w => grow(w.piece('tiny', tiny), 850, 'top'), ['pod', tiny, [779, 160]]),
      beat('The pod grows and grows.', null, long),
      beat('I open the pod.', null, async w => {
        soften(w);
        await bringForward(w);
        await open(w, true)
      }),
      beat('There are seeds inside.', null, null, ['seeds', [452, 369],
        [740, 91]
      ])
    ],
    turn: {
      ...turn('Open the pod.', 'Yes! Seeds are inside.', ['pod']),
      view: 'top'
    },
    async setup(w, q) {
      await show(w, {
        ...q,
        view: q.id === 'l5-plant' ? 'pot' : q.view,
        paint: 'flowering'
      });
      if (q.view === 'top' && q.id !== 'l5-first') flowers(w);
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
        soften(w);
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
        Lessons.plantPot.pot(w);
        Object.entries(planting).forEach(([id, r]) => w.piece(id, r));
        return {
          dragEach: true,
          zones: planting,
          win: async () => {
            await w.move('seed', Lessons.plantPot.seed);
            ['petal', 'loose', 'empty'].forEach(k => w.remove(k));
            await days(w);
            await Lessons.plantPot.sprout(w);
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
        w.piece('pod', pod, 'hanging');
        return {
          zones: {
            pod,
            flower: [490, 102, 122, 163],
            leaf: [287, 254, 177]
          },
          win: async () => {
            if (q.id === 'l5-open') {
              soften(w);
              await bringForward(w);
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
      if (q.id === 'l5-from') w.piece('pod', pod, 'hanging');
      if (q.id === 'l5-apple-from') branch(w);
      return {
        card: id => id === 'seed' ? Lessons.picture(id) : card(id === 'pod' ? 'hanging' : id),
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
