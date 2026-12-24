(() => {
  const {
    beat,
    turn,
    grow,
    carry,
    lift,
    show
  } = Lessons;
  const bee = [777, 178, 135],
    flower = [545, 267, 135, 130],
    leaf = [277, 248, 184, 178];

  function field(w, view) {
    if (view === 'grass') {
      w.piece('daisy', [458, 152, 230, 236]);
      return {
        flower: [458, 84, 138, 105],
        leaf: [458, 228, 224, 92],
        pot: [455, 350, 178, 144]
      };
    }
    if (view === 'bed') {
      w.piece('rose', [440, 158, 308, 274]);
      return {
        flower: [470, 102, 156],
        red: [338, 165, 98, 106],
        leaf: [540, 216, 123, 115]
      };
    }
    if (view === 'tree') return {
      leaf: [
        [366, 180, 440, 240],
        [420, 414, 420, 200],
        [180, 412, 267, 240],
        [666, 369, 222, 240]
      ],
      trunk: [390, 560, 100, 76],
      apple: [
        [225, 250, 88],
        [316, 518, 82],
        [607, 392, 88],
        [553, 557, 82]
      ]
    };
    return {
      flower: [flower, [251, 142, 130, 167],
        [488, 88, 125, 165],
        [548, 411, 118, 106]
      ],
      leaf: [leaf, [278, 475, 200, 175],
        [550, 551, 114, 86]
      ],
      cane: [418, 365, 49, 320]
    };
  }
  async function drink(w, r, demo = false) {
    const dest = [r[0] + 46, r[1] - 48, 120];
    if (demo) await carry(w, 'bee', bee, dest);
    else await w.move('bee', dest);
    w.piece('bee', dest, 'drink');
    await lift(w.get('bee'));
  }
  Lessons.lessons[1] = {
    beats: [
      beat('Here is your plant.', 'garden', null, null, 'climbing'),
      beat('This is a leaf.', 'top', w => lift(w.piece('leaf', leaf)), ['leaf', leaf]),
      beat('It is flat and green.', null, w => Garden.motion(w.get('leaf'), [{
        rotate: '0deg'
      }, {
        rotate: '14deg',
        filter: 'brightness(1.15)'
      }, {
        rotate: '0deg'
      }])),
      beat('This is a flower.', null, async w => {
        w.remove('leaf');
        w.piece('bud', flower);
        await Garden.wait(500);
        w.remove('bud');
        await grow(w.piece('flower', flower), 1300);
        await w.look('top', 'flowering');
        w.remove('flower');
      }, ['flower', flower]),
      beat('Here comes a bee.', null, w => {
        w.piece('bee', [984, 99, 120]);
        return w.move('bee', bee)
      }, ['bee', bee, [548, 85]]),
      beat('I take the bee to the flower.', null, w => carry(w, 'bee', bee, [598, 213, 120])),
      beat('The bee drinks from the flower.', null, w => lift(w.piece('bee', [598, 213, 120], 'drink')))
    ],
    turn: {
      ...turn('Take the bee to the flower.', 'Yes! It drinks from the flower.', ['flower'], 'bee'),
      view: 'top'
    },
    async setup(w, q) {
      await show(w, q);
      const zones = field(w, q.view);
      if (q.source) w.piece('bee', bee);
      const rect = zones[q.choices[0]],
        r = Array.isArray(rect[0]) ? rect[0] : rect;
      return {
        zones,
        source: q.source && bee,
        win: () => q.source ? drink(w, r) : liftPart(w, r)
      };
    }
  };

  function liftPart(w, [x, y, width, height = width]) {
    const clone = w.frame.cloneNode(true);
    clone.querySelector('.labels').remove();
    clone.querySelector('.targets').remove();
    Object.assign(clone.style, {
      position: 'absolute',
      inset: 0,
      width: '100%',
      clipPath: 'ellipse(' + width / 18 + '% ' + height / 12 + '% at ' + x / 9 + '% ' + y / 6 + '%)'
    });
    w.frame.append(clone);
    return Garden.motion(clone, [{
      translate: '0 0'
    }, {
      translate: '0 -1.4%'
    }, {
      translate: '0 0'
    }]).then(() => clone.remove());
  }
  Lessons.liftPart = liftPart;
  for (const [id, view, line, pin] of [
      ['daisy', 'grass', 'This is a daisy. It has leaves and a flower.', [458, 90]],
      ['tree', 'tree', 'This is an apple tree.', [350, 289]],
      ['rose', 'bed', 'This is a rose. Its new leaves are red.', [461, 93]]
    ]) {
    Lessons.arrivals[id] = [beat(line, view, w => {
      field(w, view);
      return lift(w.get(id))
    }, [id === 'tree' ? 'apple tree' : id, pin], 'flowering')];
  }
})();
