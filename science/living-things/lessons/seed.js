// Lesson 1, "A seed grows": he plants his own seed and sees what comes out of it.
// One place, one seed, two new words (root, shoot). Leaves belong to the next lesson.
(() => {
  const X = 500;                    // where his seed goes, beside the cane
  const bed = (x = X) => [x, 286, 190, 112];
  const at = {
    seed: (x = X) => [x, 285, 80],
    root: (x = X) => [x, 420, 242],
    shoot: (x = X) => [x, 186, 98, 205]
  };
  const hole = (x = X) => ({ at: [x, 286, 150, 104], shape: 'ring' });
  const tags = {
    shoot: { shape: 'tag', pin: [X + 2, 140], at: [686, 52] },
    root: { shape: 'tag', pin: [X + 4, 430], at: [716, 386] },
    seed: { shape: 'tag', pin: [X - 26, 286], at: [226, 292] }
  };
  const only = (...ids) => Object.fromEntries(ids.map(id => [id, tags[id]]));
  const grown = { seed: 'seed', wet: true, root: true, shoot: true };
  const wetSeed = { seed: 'seed', wet: true };

  const TOP = 207;                  // where the soil begins
  async function water(b, spot) {
    const [x] = spot.at;
    spot.el.classList.add('is-done');
    await b.water({
      x, top: TOP, to: 285,
      async soak() {
        const dry = b.world.get('bed'), soil = b.add('bed-wet', bed(x), 'wet');
        if (dry) dry.after(soil);
        else b.world.pieces.prepend(soil);
        await Garden.motion(soil, [{ opacity: 0 }, { opacity: 1 }], 1500);
        dry?.remove();
        soil.dataset.piece = 'bed';
      }
    });
  }
  const sow = art => async (b, spot) => {
    const [x] = spot.at, el = b.add('seed' + (x === X ? '' : x), at.seed(x), art);
    b.crumbs(x, 262);
    await Garden.motion(el, [{ translate: '0 -45%', scale: '1.15' }, { translate: '0 0', scale: '1' }], 420);
  };
  async function sprout(b) {
    await b.days(1.5);
    await up(b);
  }
  async function up(b) {
    await b.grow('root', at.root(), { from: 'top' });
    b.crumbs(X, TOP);
    await b.grow('shoot', at.shoot());
  }

  Lessons.board = {};
  Lessons.board['new-leaf'] = {
    view: 'ground',
    painting: 'garden',
    words: ['seed', 'root', 'shoot'],
    sways: ['shoot'],               // it moves a little, because it is alive
    pale: ['root'],                 // too pale for the tray: it gets a patch of soil behind it

    // What a scene is made of. seed: which seed (false = none) · wet · root · shoot · more: other pieces
    scene({ seed, wet, root, shoot, more = [] }) {
      return [
        seed && { id: 'bed', art: wet ? 'wet' : 'dry', at: bed() },
        ...more.filter(p => p.id.startsWith('bed')),
        root && { id: 'root', at: at.root() },
        shoot && { id: 'shoot', at: at.shoot() },
        seed && { id: 'seed', art: seed, at: at.seed() },
        ...more.filter(p => !p.id.startsWith('bed'))
      ].filter(Boolean);
    },
    // Little cards to put in order: [picture, x, y, width, height] in hundredths of the card
    cards: {
      one: [['seed', 50, 60, 26]],
      two: [['root', 50, 82, 40], ['seed', 50, 60, 26]],
      three: [['root', 50, 82, 40], ['shoot', 50, 32, 28, 58], ['seed', 50, 60, 26]]
    },
    drop: { seed: sow('seed'), sunflowerSeed: sow('sunflowerSeed'), can: water },

    show: {
      parts: 5,
      set: b => b.world.look('garden', 'garden', 0),
      async act(ollie, b) {
        await ollie.say('This is a garden.');
        await b.world.look('ground', 'garden');
        b.setTray(['seed']);
        await ollie.say('This is a *seed*.');
        b.setSpots({ bed: hole() });
        const put = ollie.put('seed', 'bed');
        await Promise.all([put, ollie.say('I put it in the soil.')]);
        ollie.bead();
        b.setSpots(only('seed'));
        b.setTray(['seed'], 'tag');
        await ollie.say('I hang up its *name*.');
        await ollie.put('seed', 'seed', 'tag');
        await ollie.say('*Seed*.');
        ollie.bead();
        b.setSpots({ bed: hole() }, true);
        b.setTray(['can']);
        await ollie.say('I give it *water*.');
        await ollie.put('can', 'bed');
        ollie.bead();
        b.clearSpots();
        b.setTray([]);
        await Promise.all([ollie.say('The days go by.'), b.days()]);
        await Promise.all([ollie.say('A *root* grows down.'), b.grow('root', at.root(), { from: 'top', ms: 2400 })]);
        b.hang(only('seed'));
        b.setSpots(only('root'), true);
        b.setTray(['root'], 'tag');
        await ollie.wait(300);
        await ollie.put('root', 'root', 'tag');
        await ollie.say('*Root*.');
        await ollie.rest();
        ollie.bead();
        b.crumbs(X, TOP);
        await Promise.all([ollie.say('A *shoot* grows up.'), b.grow('shoot', at.shoot(), { ms: 2400 })]);
        b.setSpots(only('shoot'), true);
        b.setTray(['shoot'], 'tag');
        await ollie.wait(300);
        await ollie.put('shoot', 'shoot', 'tag');
        await ollie.say('*Shoot*.');
        ollie.bead();
        await ollie.wait(700);
      }
    },

    yours: [
      { ask: 'Put the *seed* in the soil.', scene: {}, tray: ['seed'], put: { seed: 'bed' }, spots: { bed: hole() } },
      { ask: 'Hang up its name: *seed*.', kind: 'tag', tray: ['seed'], put: { seed: 'seed' }, spots: only('seed') },
      {
        ask: 'Give it *water*.', tray: ['can'], put: { can: 'bed' }, spots: { bed: hole() },
        async win(b) {
          b.clearSpots();
          await Promise.all([b.say('The days go by.'), b.days()]);
          await Promise.all([b.say('It is *growing*!'), up(b)]);
          await b.say('This is *your* plant.');
          await b.rest(700);
        }
      }
    ],
    // His plant, small, for the front page and the end of the lesson
    cover(w) {
      const small = ([x, y, a, h = a]) => [423 + (x - X) * .4516, 421 + (y - 205) * .4528, a * .4516, h * .4528];
      w.pieces.prepend(w.piece('bed', small(bed()), 'wet'));
      w.piece('root', small(at.root()));
      w.piece('shoot', small(at.shoot()));
      w.piece('seed', small(at.seed()));
    },

    questions: [
      {
        id: 's1-tag-root', step: 1, kind: 'tag', scene: grown,
        ask: 'Hang up the word *root*.', tray: ['root'], put: { root: 'root' }, spots: only('root', 'shoot'),
        tip: 'The root grows down, in the soil.', yes: 'Yes! That is the root.'
      }, {
        id: 's1-down', step: 1, kind: 'tap', scene: grown,
        ask: 'Tap the part that grows *down*.', right: 'root',
        tap: { root: { at: [X, 425, 200, 210] }, shoot: { at: [X, 150, 130, 160] } },
        tip: 'Down is into the soil.', yes: 'Yes! The root grows down.'
      }, {
        id: 's1-tag-shoot', step: 1, kind: 'tag', scene: grown,
        ask: 'Hang up the word *shoot*.', tray: ['shoot'], put: { shoot: 'shoot' }, spots: only('root', 'shoot'),
        tip: 'The shoot grows up, out of the soil.', yes: 'Yes! That is the shoot.'
      }, {
        id: 's1-up', step: 1, kind: 'tap', scene: grown,
        ask: 'Tap the part that grows *up*.', right: 'shoot',
        tap: { root: { at: [X, 425, 200, 210] }, shoot: { at: [X, 150, 130, 160] } },
        tip: 'Up is out of the soil.', yes: 'Yes! The shoot grows up.'
      }, {
        id: 's1-tag-seed', step: 1, kind: 'tag', scene: grown,
        ask: 'Hang up the word *seed*.', tray: ['seed'], put: { seed: 'seed' }, spots: only('seed', 'root'),
        tip: 'The root grows out of the seed.', yes: 'Yes! That is the seed.'
      }, {
        id: 's1-plant', step: 1, kind: 'plant', scene: {},
        ask: 'Put the *seed* in the soil.', tray: ['seed', 'stone'], put: { seed: 'bed' }, spots: { bed: hole() },
        tip: 'That is a stone. A stone does not grow.', yes: 'Yes! The seed is in the soil.'
      }, {
        id: 's1-water', step: 1, kind: 'care', scene: { seed: 'seed' },
        ask: 'Give the seed *water*.', tray: ['can', 'stone'], put: { can: 'bed' }, spots: { bed: hole() },
        tip: 'That is a stone. The seed needs water.', yes: 'Yes! It had water. It grew.', win: sprout
      },

      {
        id: 's2-next-root', step: 2, kind: 'next', scene: wetSeed,
        ask: 'What comes *next*?', tray: ['root', 'flower', 'stone'], put: { root: 'next' },
        spots: { next: { at: at.root(), shape: 'ring' } },
        tip: { flower: 'A flower comes much later.', stone: 'A seed does not grow a stone.', all: 'A root grows first.' },
        yes: 'Yes! A root grows first.'
      }, {
        id: 's2-next-shoot', step: 2, kind: 'next', scene: { ...wetSeed, root: true },
        ask: 'It has a root. What comes *next*?', tray: ['shoot', 'flower', 'stone'], put: { shoot: 'next' },
        spots: { next: { at: at.shoot(), shape: 'ring' } },
        tip: { flower: 'A flower comes much later.', stone: 'A seed does not grow a stone.', all: 'A shoot grows up.' },
        yes: 'Yes! Now a shoot grows up.'
      }, {
        id: 's2-which', step: 2, kind: 'tap',
        scene: {
          ...wetSeed, more: [
            { id: 'bed-dry', art: 'dry', at: bed(215) }, { id: 'seed-dry', art: 'seed', at: at.seed(215) },
            { id: 'bed-stone', art: 'wet', at: bed(750) }, { id: 'stone', at: [750, 285, 92] }
          ]
        },
        ask: 'Which one will *grow*?', right: 'wetSeed',
        tap: { drySeed: { at: [215, 286, 170, 120] }, wetSeed: { at: [X, 286, 170, 120] }, stone: { at: [750, 286, 170, 120] } },
        tip: { drySeed: 'This soil is dry. A seed needs water.', stone: 'That is a stone. A stone does not grow.' },
        yes: 'Yes! This seed has water.',
        async win(b) {
          b.clearSpots();
          await up(b);
        }
      }, {
        id: 's2-build', step: 2, kind: 'build', scene: wetSeed,
        ask: 'Put the *root* and the *shoot* in place.', tray: ['root', 'shoot'], put: { root: 'low', shoot: 'high' },
        spots: { low: { at: at.root(), shape: 'part', art: 'root' }, high: { at: at.shoot(), shape: 'part', art: 'shoot' } },
        tip: 'The root goes down. The shoot goes up.', yes: 'Yes! Root down, shoot up.'
      }, {
        id: 's2-tag-seed', step: 2, kind: 'tag', scene: grown,
        ask: 'Hang up the word *seed*.', tray: ['seed'], put: { seed: 'seed' }, spots: tags,
        tip: 'The root and the shoot came out of the seed.', yes: 'Yes! That is the seed.'
      }, {
        id: 's2-need', step: 2, kind: 'care', scene: { seed: 'seed' },
        ask: 'This seed did not grow. What does it *need*?', tray: ['can', 'stone', 'flower'], put: { can: 'bed' },
        spots: { bed: hole() }, tip: 'Look at the soil. It is dry.', yes: 'Yes! It needed water.', win: sprout
      },

      {
        id: 's3-order', step: 3, kind: 'order', scene: {},
        ask: 'Put them in *order*.', tray: ['two', 'three', 'one'], put: { one: 'first', two: 'second', three: 'third' },
        spots: {
          first: { at: [175, 330, 236], shape: 'slot', n: 1 }, second: { at: [450, 330, 236], shape: 'slot', n: 2 },
          third: { at: [725, 330, 236], shape: 'slot', n: 3 }
        },
        tip: 'First the seed, then the root, then the shoot.', yes: 'Yes! Seed, root, shoot.'
      }, {
        id: 's3-tag-all', step: 3, kind: 'tag', scene: grown,
        ask: 'Hang up all three *words*.', tray: ['shoot', 'seed', 'root'], put: { seed: 'seed', root: 'root', shoot: 'shoot' },
        spots: tags, tip: { root: 'The root grows down.', shoot: 'The shoot grows up.', seed: 'The seed is in the middle.' },
        yes: 'Yes! Seed, root and shoot.'
      }, {
        id: 's3-sunflower', step: 3, kind: 'care', scene: { seed: 'sunflowerSeed' },
        ask: 'This is a sunflower seed. Help it *grow*.', tray: ['can', 'stone', 'flower'], put: { can: 'bed' },
        spots: { bed: hole() }, tip: 'This seed needs water too.', yes: 'Yes! Every seed needs water.',
        async win(b) {
          await b.days(1.5);
          b.world.remove('seed');
          b.crumbs(X, TOP);
          await b.grow('sunShoot', [X, 192, 130, 210]);
        }
      }, {
        id: 's3-two-seeds', step: 3, kind: 'plant', scene: {},
        ask: 'Plant the two *seeds*.', tray: ['seed', 'stone', 'sunflowerSeed'], put: { seed: '*', sunflowerSeed: '*' },
        spots: { bed: hole(), more: hole(215) }, tip: 'That is a stone, not a seed.', yes: 'Yes! Two seeds are in the soil.'
      }, {
        id: 's3-first', step: 3, kind: 'tap', scene: grown,
        ask: 'Which part grew *first*?', right: 'root',
        tap: { root: { at: [X, 425, 200, 210] }, shoot: { at: [X, 150, 130, 160] } },
        tip: 'The seed goes down before it goes up.', yes: 'Yes! The root grew first.'
      }
    ]
  };
  Lessons.questions['new-leaf'] = Lessons.board['new-leaf'].questions.map(Board.normal);
})();
