(() => {
  const {
    beat,
    turn,
    lift,
    carry,
    card,
    liftPart
  } = Lessons;
  const close = [450, 300, 900, 600],
    body = [454, 274, 819, 535],
    berry = [765, 439, 73],
    spot = [91, 472, 70];
  const parts = {
    beak: [113, 89, 126, 78],
    feet: [312, 494, 337, 118],
    wing: [444, 225, 304, 182]
  };

  function portrait(w) {
    const el = w.piece('portrait', close, 'close');
    el.style.filter = 'none';
    return el;
  }

  function pose(w, name) {
    const pic = w.get('portrait');
    pic.style.clipPath = 'inset(83% 0 0)';
    w.pieces.style.background = '#fff0da';
    return w.piece('pose', body, name);
  }

  function still(w) {
    w.remove('pose');
    w.pieces.style.background = '';
    portrait(w)
  }
  async function fly(w) {
    const el = pose(w, 'flight');
    await Garden.motion(el, [{
      scale: '.6',
      translate: '0 0'
    }, {
      scale: '.5',
      translate: '-22% -24%'
    }, {
      scale: '.46',
      translate: '18% -18%'
    }, {
      scale: '.62',
      translate: '0 0'
    }], 1800);
    still(w);
  }
  async function eat(w) {
    pose(w, 'bend');
    await w.move('berry', [190, 493, 52], 500);
    w.remove('berry');
    await Garden.wait(450);
    still(w);
  }
  const duck = [492, 209, 442, 294],
    heron = [322, 209, 280, 411];
  const duckZones = {
    beak: [323, 129, 112, 70],
    wing: [542, 211, 218, 107],
    feet: [522, 322, 265, 79]
  };
  const heronZones = {
    beak: [251, 44, 150, 68],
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
      w.piece(id, [404, 245, 379, 374], 'dip');
      await Garden.wait(1150);
      waterBird(w, id);
    } else await w.move('duck', [402, 209, 442, 294], 1250);
  }
  const who = {
    robin: 'Yes! It is the robin.',
    duck: 'Yes! It is the duck.',
    heron: 'Yes! It is the heron.'
  };
  Lessons.lessons[3] = {
    beats: [
      beat('Here comes the robin.', 'garden', async w => {
        w.piece('robin', [373, 50, 87], 'flight');
        await w.move('robin', [549, 335, 104], 1200);
        w.piece('robin', [549, 335, 104]);
      }, null, 'flowering'),
      beat('This is its wing.', 'log', async w => {
        await Garden.motion(portrait(w), [{
          scale: '.25'
        }, {
          scale: '1'
        }], 980);
        await lift(pose(w, 'wings'));
      }, ['wing', [546, 147],
        [174, 260]
      ]),
      beat('It flies with its wings.', null, fly),
      beat('These are its feet.', null, w => liftPart(w, parts.feet), ['feet', [323, 490],
        [698, 424]
      ]),
      beat('It holds on with its feet.', null, w => liftPart(w, parts.feet)),
      beat('This is its beak.', null, w => liftPart(w, [174, 119, 271, 190]), ['beak', parts.beak, [583,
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
        portrait(w);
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
              await w.move('berry', q.free ? spot : [68, 100, 60]);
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
          const bird = w.piece('hiddenBird', [556, 177, 378, 281], id);
          bird.style.clipPath = id === 'heron' ? 'inset(0 60% 69% 0)' : id === 'duck' ? 'inset(0 0 0 0)' :
            'inset(0 0 0 0)';
          if (id !== 'heron') bird.style.clipPath = 'inset(0 76% 57% 0)';
          w.piece('reeds', [540, 156, 260, 370]);
          w.piece('veil', [475, 166, 199, 366], 'reeds');
          return {
            card,
            win: () => {
              w.remove('reeds');
              w.remove('veil');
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
    }, [id, r], 'flowering')];
  }
})();
