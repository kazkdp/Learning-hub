(() => {
  const {
    beat,
    turn,
    lift,
    carry,
    card,
    liftPart
  } = Lessons;
  // All three standing poses grip the bark at the same two points.
  const poses = {
    robin: [418, 321, 519, 452],
    wings: [436, 287, 431, 520],
    bend: [408, 298, 546, 484],
    flight: [409, 302, 659, 564]
  };
  const berry = [765, 439, 73],
    spot = [134, 474, 70];
  const parts = {
    beak: [203, 137, 120, 74],
    feet: [351, 492, 256, 118],
    wing: [443, 271, 233, 139]
  };

  function robinClose(w) {
    w.frame.classList.add('robinClose');
    const log = w.piece('log', [450, 300, 900, 600], 'close');
    log.style.clipPath = 'polygon(0 84%,5% 82%,13% 85%,20% 89%,26% 87%,37% 87%,46% 86%,58% 84%,66% 86%,75% 85%,85% 87%,94% 85%,100% 84%,100% 100%,0 100%)';
    return pose(w, 'robin');
  }
  function pose(w, name) {
    return w.piece('pose', poses[name], name);
  }
  async function fly(w) {
    const el = pose(w, 'flight');
    await Garden.motion(el, [
      {translate: '0 0'}, {translate: '-8% -2%'},
      {translate: '10% -1%'}, {translate: '0 0'}
    ], 1800);
    pose(w, 'robin');
  }
  async function eat(w) {
    pose(w, 'bend');
    await w.move('berry', [165, 480, 52], 500);
    w.remove('berry');
    await Garden.wait(450);
    pose(w, 'robin');
  }
  const duck = [492, 209, 442, 294],
    heron = [286, 235, 268, 386];
  const duckZones = {
    beak: [323, 129, 112, 70],
    wing: [542, 211, 218, 107],
    feet: [522, 322, 265, 79]
  };
  const heronZones = {
    beak: [223, 82, 150, 68],
    wing: [377, 215, 153, 185],
    feet: [327, 370, 154, 85]
  };

  function waterBird(w, id) {
    const el = w.piece(id, id === 'duck' ? duck : heron);
    if (id === 'duck') el.classList.add('swimming');
    return el;
  }
  async function action(w, id) {
    if (id === 'heron') {
      w.piece(id, [286, 253, 350, 350], 'dip');
      await Garden.wait(1150);
      waterBird(w, id);
    } else await w.move('duck', [402, 209, 442, 294], 1250);
  }
  const who = {
    robin: 'Yes! It is the robin.',
    duck: 'Yes! It is the duck.',
    heron: 'Yes! It is the heron.'
  };
  Lessons.lessons['bird-close'] = {
    beats: [
      beat('Here comes the robin.', 'garden', async w => {
        w.piece('robin', [373, 50, 87], 'flight');
        await w.move('robin', [549, 335, 104], 1200);
        w.piece('robin', [549, 335, 104]);
      }, null, 'flowering'),
      beat('This is its wing.', 'log', async w => {
        robinClose(w);
        await Garden.wait(980);
        pose(w, 'wings');
      }, ['wing', [553, 168],
        [114, 291]
      ]),
      beat('It flies with its wings.', null, fly),
      beat('These are its feet.', null, w => liftPart(w, parts.feet), ['feet', [323, 490],
        [698, 424]
      ]),
      beat('It holds on with its feet.', null, w => liftPart(w, parts.feet)),
      beat('This is its beak.', null, w => liftPart(w, parts.beak), ['beak', parts.beak, [583,
        79
      ]]),
      beat('I put a berry here.', null, w => {
        w.piece('berry', berry);
        return carry(w, 'berry', berry, spot)
      }),
      beat('It eats with its beak.', null, eat)
    ],
    turn: {
      ...turn('Give the robin a berry.', 'Yes! It eats with its beak.', ['log'], 'berry'),
      view: 'log'
    },
    async setup(w, q) {
      w.clear();
      w.pieces.style.background = '';
      await w.look(q.view, 'flowering');
      if (q.view === 'log') {
        robinClose(w);
        if (q.source) w.piece('berry', berry);
        if (q.id === 'l3-eat') w.piece('berry', spot);
        return {
          zones: {
            ...parts,
            log: [115, 508, 221, 127]
          },
          source: q.source && berry,
          win: async () => {
            if (q.source) {
              await w.move('berry', q.free ? spot : [173, 137, 60]);
              if (!q.free) {
                w.remove('berry');
                return liftPart(w, parts.beak)
              }
            }
            if (q.free || q.id === 'l3-eat') return eat(w);
            if (q.id === 'l3-fly') return fly(w);
            await liftPart(w, parts[q.choices[0]]);
          }
        };
      }
      if (q.cards) {
        if (q.id === 'l3-who') {
          const id = Object.keys(who)[q.variant % 3];
          const swap = k => k === id ? 'duck' : k === 'duck' ? id : k;
          q.choices = q.choices.map(swap);
          q.order = q.order.map(swap);
          q.yes = who[id];
          const rect = {
            heron: [475, 277, 315, 454],
            duck: [513, 224, 429, 291],
            robin: [511, 248, 402, 350]
          }[id];
          const bird = w.piece('hiddenBird', rect, id);
          bird.style.clipPath = {
            heron: 'inset(0 46% 77% 0)',
            duck: 'ellipse(23% 23% at 17% 20%)',
            robin: 'ellipse(23% 23% at 17% 20%)'
          }[id];
          w.piece('reeds', [565, 184, 303, 388]);
          w.piece('veil', [491, 211, 255, 317], 'reeds');
          w.piece('fringe', [415, 268, 221, 210], 'reeds');
          return {
            card,
            win: () => {
              w.remove('reeds');
              w.remove('veil');
              w.remove('fringe');
              bird.style.clipPath = '';
              return lift(bird)
            }
          };
        }
        return {
          card,
          win: b => lift(b)
        };
      }
      const id = q.id.includes('heron') ? 'heron' : 'duck';
      waterBird(w, id);
      return {
        zones: id === 'duck' ? duckZones : heronZones,
        win: () => q.kind === 'tag' ? null : action(w, id)
      };
    }
  };
  for (const [id, line, r] of [
      ['duck', 'This is a duck. It pushes the water with its feet.', duck],
      ['heron', 'This is a heron. It catches fish with its beak.', heron]
    ]) {
    Lessons.arrivals[id] = [beat(line, 'pond', w => {
      waterBird(w, id);
      return action(w, id)
    }, [id, id === 'duck' ? [402, 209] : r, [682, 100]], 'flowering')];
  }
})();
