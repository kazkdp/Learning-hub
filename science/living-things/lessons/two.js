(() => {
  const {
    beat,
    turn,
    lift,
    show,
    carry,
    card
  } = Lessons;
  const low = [552, 149, 264],
    bug = [301, 268, 94],
    snail = [555, 171, 137],
    robin = [435, 86, 187, 171];
  const ground = {
    snail,
    ladybird: [306, 137, 104],
    worm: [592, 407, 162],
    robin: [748, 54, 118]
  };
  const pond = {
    frog: [206, 217, 169],
    snail: [77, 196, 98],
    butterfly: [549, 130, 170]
  };
  const lawn = {
    rabbit: [280, 306, 166],
    ladybird: [661, 284, 82],
    robin: [488, 193, 154]
  };
  const garden = {
    butterfly: [184, 163, 146],
    robin: [554, 309, 134],
    snail: [254, 379, 106],
    frog: [666, 395, 116]
  };
  const trail = {
    left: [134, 167, 225],
    low: [456, 158, 248],
    right: [739, 157, 227]
  };

  function uncover(w, id = 'low') {
    const el = w.get(id);
    el.style.transformOrigin = 'left';
    el.style.rotate = '-40deg';
    return Garden.motion(el, [{
      rotate: '0deg'
    }, {
      rotate: '-40deg'
    }], 950);
  }

  function hide(w) {
    w.piece('snail', snail, 'tucked').style.visibility = 'hidden';
    w.piece('low', low);
  }

  function shine(w) {
    const line = document.createElement('span');
    line.className = 'trail';
    w.pieces.append(line);
  }
  const changes = {
    snail: ['Yes! The snail came.', 'Yes! The snail went away.'],
    ladybird: ['Yes! The ladybird came.', 'Yes! The ladybird went away.'],
    robin: ['Yes! The robin came.', 'Yes! The robin went away.'],
    worm: ['Yes! The worm came.', 'Yes! The worm went away.']
  };
  async function change(w, q, zones, lines) {
    const names = Object.keys(lines),
      i = q.variant % names.length;
    const list = [0, 1, 2].map(j => names[(i + j) % names.length]);
    const gone = q.kind === 'gone',
      target = list[0];
    q.yes = lines[target][Number(gone)];
    q.choices = list;
    q.order = q.order.map((_, j) => list[(j + 3 - Number(q.place.at(-1))) % 3]);
    if (!gone) q.order = list;
    const draw = after => {
      list.forEach(id => {
        if (id !== target || after !== gone) w.piece(id, zones[id]);
        else w.remove(id)
      });
    };
    async function repeat() {
      w.frame.inert = true;
      draw(false);
      await Garden.wait(2200);
      await w.sheet(() => draw(true));
      w.frame.inert = false;
    }
    await repeat();
    return {
      zones,
      card,
      repeat,
      win: () => lift(w.get(target))
    };
  }
  Lessons.change = change;
  Lessons.pond = pond;
  Lessons.lessons['garden-animals'] = {
    beats: [
      beat('Animals live in the garden, too.', 'garden', null, null, 'flowering'),
      beat('This is a ladybird.', 'top', w => {
        w.piece('ladybird', [253, 324, 86]);
        return w.move('ladybird', bug)
      }, ['ladybird', bug]),
      beat('It can fly.', null, async w => {
        w.piece('ladybird', bug, 'flying');
        await w.move('ladybird', [260, 490, 102]);
        w.piece('ladybird', [260, 490, 88])
      }),
      beat('This is a robin.', null, async w => {
        w.piece('robin', [862, 102, 156], 'flight');
        await w.move('robin', robin);
        w.piece('robin', robin)
      }, ['robin', robin, [747, 124]]),
      beat('Something is under this leaf.', 'ground', w => {
        hide(w);
        return lift(w.get('low'))
      }),
      beat('I lift the leaf.', null, async w => {
        await Garden.wait(2000);
        w.piece('hand', [653, 240, 122]);
        w.get('snail').style.visibility = '';
        await Promise.all([uncover(w), w.move('hand', [607, 64, 125])]);
        w.remove('hand')
      }),
      beat('This is a snail.', null, null, ['snail', snail]),
      beat('It has a shell.', null, w => {
        w.piece('snail', [573, 171, 88]);
        return w.move('snail', snail, 1100)
      })
    ],
    turn: {
      ...turn('Lift the leaf.', 'Yes! You found the snail.', ['low']),
      view: 'ground'
    },
    async setup(w, q) {
      await show(w, q);
      if (q.free) {
        hide(w);
        return {
          zones: {
            low
          },
          swipe: true,
          win: async () => {
            w.get('snail').style.visibility = '';
            await uncover(w);
            w.piece('snail', snail)
          }
        }
      }
      if (['new', 'gone'].includes(q.kind)) return change(w, q, ground, changes);
      if (q.id === 'l2-trail') {
        w.piece('soilLeft', [134, 202, 221, 99], 'wet');
        w.piece('soilRight', [739, 199, 220, 100], 'wet');
        shine(w);
        Object.entries(trail).forEach(([id, r]) => w.piece(id, r));
        return {
          zones: trail,
          swipe: true,
          wrong: id => uncover(w, id),
          win: async () => {
            await uncover(w);
            w.piece('snail', [472, 174, 136])
          }
        };
      }
      const zones = {
        garden,
        pond,
        grass: lawn,
        ground,
        top: {
          ladybird: bug,
          robin
        }
      } [q.view];
      if (!q.cards) {
        if (q.view === 'ground' && q.choices.includes('ladybird')) w.piece('low', [298, 152, 196]);
        q.choices.forEach(id => w.piece(id, zones[id]));
      }
      const source = q.source && [96, 335, 125];
      if (source) w.piece('grass', source);
      return {
        zones,
        source,
        card,
        win: async () => {
          if (source) {
            await w.move('grass', [221, 323, 81]);
            w.remove('grass')
          }
          const id = q.choices[0];
          if (id === 'butterfly') {
            if (q.cards) w.piece(id, garden.butterfly, 'folded');
            w.get(id).src = Garden.url('butterfly');
            await w.move(id, [492, 100, 143])
          } else await lift(w.get(id));
        }
      };
    }
  };
  for (const [id, line, view, r] of [
      ['trail', 'A snail leaves a shiny trail.', 'ground', [456, 185, 146]],
      ['worm', 'This is a worm. It lives in the soil.', 'ground', ground.worm],
      ['rabbit', 'This is a rabbit. It eats grass.', 'grass', lawn.rabbit],
      ['butterfly', 'This is a butterfly. It can fly.', 'garden', garden.butterfly],
      ['frog', 'This is a frog. It lives by the pond.', 'pond', pond.frog]
    ]) {
    Lessons.arrivals[id] = [beat(line, view, w => {
      if (id === 'trail') shine(w);
      const el = w.piece(id, r, id === 'trail' ? 'snail' : id);
      if (id === 'worm') return w.move(id, [525, 421, 162], 1500);
      return lift(el);
    }, [id, id === 'worm' ? [525, 421] : r], 'flowering')];
  }
})();
