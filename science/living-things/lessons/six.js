(() => {
  const {
    beat,
    turn,
    pond,
    lift,
    show,
    card,
    carry
  } = Lessons;
  const crab = [462, 451, 144],
    weed = [450, 439, 319],
    hand = [362, 98, 138];
  const beach = {
    crab: [408, 457, 172],
    seaweed: [185, 426, 209],
    shell: [674, 501, 105],
    gull: [724, 308, 178],
    frog: [532, 383, 157]
  };
  const names = {
    crab: ['Yes! The crab came.'],
    shell: ['Yes! The shell came.'],
    seaweed: ['Yes! The seaweed came.'],
    gull: ['Yes! The gull came.']
  };

  function cover(w) {
    w.piece('crab', crab).style.visibility = 'hidden';
    w.piece('seaweed', weed);
  }
  async function uncover(w, demo = false) {
    w.get('crab').style.visibility = '';
    const to = [326, 248, 302];
    if (demo) await carry(w, 'seaweed', weed, to);
    else await w.move('seaweed', to);
  }
  async function jump(w) {
    w.piece('frog', pond.frog, 'jump');
    await w.move('frog', [370, 123, 183], 520);
    await w.move('frog', [509, 357, 135], 570);
    w.piece('frog', [509, 357, 117]).style.opacity = '.64';
  }
  async function wave(w) {
    const el = w.land.firstChild;
    await Garden.motion(el, [{
      scale: '1'
    }, {
      scale: '1.06',
      translate: '0 2.9%'
    }, {
      scale: '1'
    }], 2650);
  }
  const places = {
    pond: 'park',
    shore: 'rocky'
  };
  async function home(w, id) {
    const sea = id === 'crab' || id === 'seaweed';
    w.clear();
    await w.look(sea ? 'garden' : 'pond', sea ? 'shore' : 'flowering');
    await lift(w.piece(id, sea ? beach[id] : id === 'frog' ? pond.frog : [748, 164, 150, 252]));
  }

  function compare(w) {
    w.land.style.opacity = '.17';
    for (const [i, id] of ['park', 'rocky'].entries()) w.piece(id, [229 + 443 * i, 301, 425, 387]);
  }
  Lessons.lessons['pond-shore'] = {
    beats: [
      beat('This is the pond.', 'pond', w => {
        w.piece('frog', pond.frog)
      }, ['pond', [544, 393],
        [322, 461]
      ], 'flowering'),
      beat('The frog jumps in the pond.', null, async w => {
        w.piece('hand', hand);
        await w.move('hand', [270, 250, 134], 1300);
        w.remove('hand');
        await jump(w)
      }),
      beat('This is the seashore.', 'garden', w => cover(w), ['seashore', [567, 296],
        [291, 173]
      ], 'shore'),
      beat('Waves come in from the sea.', null, wave),
      beat('Something is under the seaweed.', null, w => lift(w.get('seaweed'))),
      beat('I lift the seaweed.', null, async w => {
        await Garden.wait(2000);
        await uncover(w, true)
      }),
      beat('This is a crab.', null, w => w.move('crab', [619, 453, 155]), ['crab', [594, 450],
        [723, 297]
      ]),
      beat('It lives at the seashore.', null, async w => {
        await carry(w, 'seaweed', [326, 248], weed);
        await w.move('crab', crab);
        w.get('crab').style.visibility = 'hidden';
      })
    ],
    turn: {
      ...turn('Lift the seaweed.', 'Yes! You found the crab.', ['seaweed']),
      view: 'garden',
      paint: 'shore'
    },
    async setup(w, q) {
      const id = q.id;
      const paint = q.free ? 'shore' : id === 'l6-wrong-shore' || id === 'l6-new' ? 'rocky' : id ===
        'l6-wrong-pond' ? 'park' : 'flowering';
      await show(w, {
        ...q,
        paint,
        view: paint === 'park' ? 'garden' : q.view
      });
      if (q.free) {
        cover(w);
        return {
          zones: {
            seaweed: weed
          },
          swipe: true,
          win: () => uncover(w)
        }
      }
      if (id === 'l6-new') return Lessons.change(w, q, beach, names);
      if (id === 'l6-jump') {
        for (const key of q.choices) w.piece(key, pond[key]);
        w.piece('hand', hand);
        return {
          zones: pond,
          source: hand,
          win: async () => {
            await w.move('hand', [308, 222, 121]);
            w.remove('hand');
            await jump(w)
          }
        };
      }
      if (!q.cards) {
        const zones = id === 'l6-wrong-pond' ? {
          crab: [252, 548, 112],
          frog: [718, 512, 135],
          duck: [436, 383, 199, 135],
          reeds: [151, 413, 108, 210]
        } : beach;
        q.choices.forEach(k => w.piece(k, zones[k]));
        if (id === 'l6-wrong-pond') w.get('duck').style.clipPath = 'inset(0 0 31%)';
        return {
          zones,
          win: () => home(w, q.choices[0])
        };
      }
      if (id === 'l6-both') compare(w);
      const source = q.source && [450, 485, 222, 203];
      if (source) {
        w.land.style.opacity = '.28';
        w.piece(q.source, source)
      }
      return {
        source,
        card: k => card(q.alt && q.alt === places[k] ? q.alt : k),
        win: async b => {
          if (source) {
            const source = w.get(q.source),
              rect = source.getBoundingClientRect();
            const moving = source.cloneNode();
            Object.assign(moving.style, {
              position: 'fixed',
              objectFit: 'contain',
              width: rect.width + 'px',
              height: rect.height + 'px',
              left: rect.x + 'px',
              top: rect.y + 'px',
              zIndex: 400
            });
            document.body.append(moving);
            source.remove();
            await Paper.glide(moving, b, {
              scale: .34
            });
            moving.remove();
            return home(w, q.source);
          }
          await lift(b);
        }
      };
    }
  };
  for (const [name, line, view, paint, r] of [
      ['reeds', 'These are reeds. They grow at the edge of the pond.', 'pond', 'flowering', [809, 134]],
      ['seaweed', 'This is seaweed. It grows in the sea.', 'garden', 'shore', weed],
      ['park', 'This is a pond, too.', 'garden', 'park', [402, 390]],
      ['rocky', 'This is a seashore, too.', 'garden', 'rocky', [371, 347]]
    ]) {
    Lessons.arrivals[name] = [beat(line, view, w => name === 'seaweed' ? lift(w.piece('seaweed', weed)) :
      null, [{
        rocky: 'seashore',
        park: 'pond'
      } [name] || name, r], paint)];
  }

  function fill(w, n) {
    const rows = [
      [1, 'bee', [439, 127, 42]],
      [2, 'ladybird', [319, 233, 28]],
      [2, 'snail', [447, 399, 59]],
      [2, 'butterfly', [161, 183, 68]],
      [3, 'robin', [553, 333, 97]],
      [4, 'sunflower', [232, 246, 126, 210]],
      [5, 'pod', [429, 174, 23, 104]],
      [6, 'frog', [624, 398, 61]]
    ];
    return rows.filter(([level]) => level <= n).map(([, id, r]) => w.piece(id, r, id === 'pod' ? 'hanging' : id));
  }
  Lessons.home = (w, n) => {
    clearInterval(Lessons.idle);
    const items = fill(w, n);
    if (items.length) Lessons.idle = setInterval(() => {
      if (document.hidden || Paper.calm() || !items[0].isConnected) return;
      lift(items[0]);
      items.push(items.shift());
    }, 10000);
  };
  Lessons.finale = async (w, player) => {
    player.stop();
    document.getElementById('line').textContent = '';
    w.clear();
    await w.look('garden', 'flowering');
    const items = fill(w, 6);
    await player.say('Look at your garden!');
    await Lessons.liftPart(w, [380, 207, 206, 406]);
    await Lessons.liftPart(w, [123, 204, 236, 254]);
    for (const el of items) await lift(el);
  };
})();
