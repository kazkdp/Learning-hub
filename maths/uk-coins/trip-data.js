/* UK Coins & Shopping – the shopping trip: what is in the shops, and one whole trip (window.CoinTrip; require() in Node for tests).
   A trip is a list of parts, always in the same order, so he knows what comes next:
     shop    choose a shop                        (free: nothing to get wrong, no star)
     find    find the things on the picture list
     add     add the prices with a calculator     (level 3 up)
     enough  is there enough money in the purse?  (about 3 in 10 times there is not, and he asks for more)
     next / find   pay at the till: the pounds, the next pound, or a note
     take    take the change, the receipt and the bag   (free)
     home    put the shopping away                (free)
   Every part is an item for game.js, with look: 'trip' (trip.js draws it). */
(function (root) {
  'use strict';
  var CD = root.CoinsData || (typeof require === 'function' ? require('../coins-data.js') : null);
  var fm = CD.formatMoney, sum = CD.sum, pick = CD.pick, int = CD.int, shuffle = CD.shuffle;

  /* name · shops that sell it · where it lives at home · pounds = whole prices that make sense · pence = [from, to]. Prices as in UK shops in 2026. */
  var GOODS = {
    milk:     { name: 'milk',     shops: ['corner'],            home: 'fridge',   pounds: [1, 2],    pence: [120, 190] },
    bread:    { name: 'bread',    shops: ['corner', 'bakery'],  home: 'cupboard', pounds: [1, 2, 3], pence: [110, 350] },
    eggs:     { name: 'eggs',     shops: ['corner'],            home: 'fridge',   pounds: [2, 3],    pence: [175, 330] },
    cheese:   { name: 'cheese',   shops: ['corner'],            home: 'fridge',   pounds: [3, 4],    pence: [250, 430] },
    juice:    { name: 'juice',    shops: ['corner'],            home: 'fridge',   pounds: [1, 2, 3], pence: [120, 320] },
    apple:    { name: 'apples',   shops: ['corner'],            home: 'fridge',   pounds: [2],       pence: [160, 260] },
    banana:   { name: 'bananas',  shops: ['corner'],            home: 'cupboard', pounds: [1],       pence: [110, 170] },
    carrot:   { name: 'carrots',  shops: ['corner'],            home: 'fridge',   pounds: [1],       pence: [110, 140] },
    cereal:   { name: 'cereal',   shops: ['corner'],            home: 'cupboard', pounds: [2, 3, 4], pence: [190, 420] },
    soap:     { name: 'soap',     shops: ['corner'],            home: 'cupboard', pounds: [1, 2],    pence: [110, 260] },
    bun:      { name: 'bun',      shops: ['bakery'],            home: 'cupboard', pounds: [1, 2],    pence: [120, 260] },
    doughnut: { name: 'doughnut', shops: ['bakery'],            home: 'cupboard', pounds: [1, 2],    pence: [120, 280] },
    cookie:   { name: 'cookie',   shops: ['bakery'],            home: 'cupboard', pounds: [1, 2],    pence: [120, 260] },
    cake:     { name: 'cake',     shops: ['bakery'],            home: 'fridge',   pounds: [3, 4, 5], pence: [320, 580] },
    pie:      { name: 'pie',      shops: ['bakery'],            home: 'fridge',   pounds: [3, 4],    pence: [280, 480] },
    ball:     { name: 'ball',     shops: ['toys'],              home: 'toybox',   pounds: [2, 3],    pence: [220, 450] },
    car:      { name: 'car',      shops: ['toys'],              home: 'toybox',   pounds: [2, 3, 4], pence: [220, 480] },
    marble:   { name: 'marbles',  shops: ['toys'],              home: 'toybox',   pounds: [1, 2],    pence: [120, 280] },
    book:     { name: 'book',     shops: ['toys'],              home: 'toybox',   pounds: [3, 4, 5], pence: [350, 590] },
    paints:   { name: 'paints',   shops: ['toys'],              home: 'toybox',   pounds: [3, 4],    pence: [320, 580] },
    blocks:   { name: 'blocks',   shops: ['toys'],              home: 'toybox',   pounds: [4, 5],    pence: [420, 590] },
    train:    { name: 'train',    shops: ['toys'],              home: 'toybox',   pounds: [4, 5],    pence: [450, 590] },
    kite:     { name: 'kite',     shops: ['toys'],              home: 'toybox',   pounds: [4, 5],    pence: [450, 590] }
  };
  Object.keys(GOODS).forEach(function (id) { GOODS[id].id = id; });
  var SHOPS = [{ id: 'corner', name: 'Corner shop' }, { id: 'bakery', name: 'Bakery' }, { id: 'toys', name: 'Toy shop' }];

  /* The levels. opens = the main-path stage he has to reach first. show = the parts Ollie does in "Watch me" (then he copies them). */
  var STAGES = [
    { id: 'trip-one', name: 'Go shopping', skill: 'Going shopping', side: 'trip', opens: 'next-pound', noJump: true,
      intro: 'Take your list. Find it, pay for it, bring it home.', show: ['find', 'enough', 'pay'],
      steps: [{ note: 'one thing, up to £3, 4 things on the shelf', n: 1, shelf: 4, whole: true, max: 300 }, { note: 'one thing, up to £5, 6 things on the shelf', n: 1, shelf: 6, whole: true, max: 500 }] },
    { id: 'trip-pence', name: 'Shop with pounds and pence', skill: 'Going shopping', side: 'trip', opens: 'note-enough', noJump: true, same: true,
      intro: 'Now the prices have pence. Give the next pound, and take your change.', show: ['find', 'enough', 'pay'],
      steps: [{ note: 'one thing, prices like £2.40', n: 1, shelf: 6, max: 400 }, { note: 'one thing, up to £6', n: 1, shelf: 6, max: 600 }] },
    { id: 'trip-three', name: 'Shop for more things', skill: 'Going shopping', side: 'trip', opens: 'budget', noJump: true,
      intro: 'Add the prices with a calculator. Then you know if you have enough.', show: ['add'],
      steps: [{ note: '2 things, a calculator and a note', n: 2, shelf: 6, max: 450, calc: true }, { note: '3 things, a calculator and a note', n: 3, shelf: 6, max: 600, calc: true }] }
  ];

  var the = function (id) { return 'the ' + GOODS[id].name; };
  function priceOf(id, sp, r) {
    var g = GOODS[id];
    if (sp.whole) return 100 * pick(g.pounds.filter(function (p) { return p * 100 <= sp.max; }), r);
    var lo = g.pence[0], hi = Math.min(sp.max, g.pence[1]), p;
    do { p = 5 * int(Math.ceil(lo / 5), Math.floor(hi / 5), r); } while (p % 100 === 0);
    return p;
  }
  function fits(id, sp) { var g = GOODS[id]; return sp.whole ? g.pounds[0] * 100 <= sp.max : g.pence[0] + 10 <= sp.max; }

  /* What is in the purse. Coins: one pound coin for each pound. Notes (level 3): each note once. More = what he gets when he asks. */
  function purse(price, sp, r, forceYes) {
    var yes = forceYes || (r || Math.random)() >= 0.3, need, have, more = [];
    if (sp.calc) {
      var notes = [500, 1000, 2000], just = notes.filter(function (v) { return v > price; })[0], at = notes.indexOf(just);
      if (at === 0) yes = true;                             // under £5 the smallest note is always enough
      have = notes.slice(0, yes ? Math.max(2, at + 1) : at);
      if (!yes && sum(have) >= price) { yes = true; have = notes.slice(0, at + 1); }   // £5 and £10 together would do: keep it simple
      if (!yes) more = [just];
      return { have: have, more: more, yes: yes };
    }
    need = Math.ceil(price / 100);
    have = yes ? need + int(0, 2, r) : int(Math.max(1, need - 2), need - 1, r);
    if (need === 1) { yes = true; have = Math.max(1, have); }
    if (!yes) more = Array(need - have).fill(100);
    return { have: Array(have).fill(100), more: more, yes: yes };
  }

  /* One trip after the shop is chosen. demo = the easiest one, always with enough money. */
  function build(level, step, shop, r, demo) {
    var st = STAGES[level - 1], sp = st.steps[Math.max(0, Math.min(st.steps.length - 1, step | 0))];
    var stock = shuffle(Object.keys(GOODS).filter(function (id) { return GOODS[id].shops.indexOf(shop) >= 0 && fits(id, sp); }), r).slice(0, sp.shelf);
    var goods = stock.map(function (id) { return { id: id, price: priceOf(id, sp, r) }; });
    var list = shuffle(goods, r).slice(0, sp.n), price = sum(list.map(function (g) { return g.price; }));
    if (sp.calc && price % 100 === 0) { list[0].price += 5; price += 5; }
    if (sp.calc && price > 1900) return build(level, step, shop, r, demo);
    var own = purse(price, sp, r, demo), all = own.have.concat(own.more), have = sum(own.have), names = list.map(function (g) { return g.id; });
    var base = { look: 'trip', skill: st.skill, stageId: st.id, level: level, shop: shop, list: list, price: price, item: { id: names[0], name: the(names[0]) } };
    var part = function (o) { return Object.assign({}, base, o, { key: [st.id, o.part, price, names.join()].join('|') }); };
    var parts = [part({ part: 'find', kind: 'shelves', goods: goods, answer: names.join(),
      prompt: sp.n === 1 ? 'Find ' + the(names[0]) + '.' : 'Find the ' + sp.n + ' things on your list.', tip: 'Look at the picture on your list. Find the same one.' })];
    if (sp.calc) parts.push(part({ part: 'add', kind: 'calc', answer: price, prompt: 'Add the prices with the calculator.', tip: 'Type a price. Press plus. Type the next price. Then press equals.' }));
    parts.push(part({ part: 'enough', kind: 'enough', coins: own.have, more: own.more, have: have, answer: own.yes ? 1 : 0,
      prompt: 'It costs ' + fm(price) + '. Have you got enough?', tip: 'You have ' + fm(have) + '. Is that ' + fm(price) + ' or more?' }));
    var paid;
    if (sp.calc) {
      paid = all.filter(function (v) { return v > price; })[0];
      parts.push(part({ part: 'pay', kind: 'find', coins: all, face: 'n', answer: paid, prompt: 'It costs ' + fm(price) + '. Which note is just enough?', tip: 'Find the smallest note that is more than ' + fm(price) + '.' }));
    } else {
      paid = Math.ceil(price / 100) * 100;
      parts.push(part({ part: 'pay', kind: 'next', target: paid, answer: paid, whole: !!sp.whole, own: all, trayCoins: [100], start: [], showTotal: true, world: 'shop',
        prompt: 'It costs ' + fm(price) + (sp.whole ? '. Count out the pounds.' : '. Give the next pound.'), tip: sp.whole ? 'Count one coin for each pound. Stop at ' + fm(price) + '.' : 'Count ' + fm(paid - 100) + '. Then give one more pound.' }));
    }
    var change = paid - price, coins = CD.fewest(change, [1, 2, 5, 10, 20, 50, 100, 200]);
    parts.push(part({ part: 'take', kind: 'take', free: true, change: coins, back: change, answer: 0, prompt: change ? 'Take your change, your receipt and your bag.' : 'Take your receipt and your bag.', tip: 'Tap each one to take it.' }));
    parts.push(part({ part: 'home', kind: 'home', free: true, answer: 0, prompt: 'You are home. Put your shopping away.', tip: 'Tap your shopping to put it away.' }));
    return parts;
  }
  /* The first part: which shop? */
  function street(level) {
    var st = STAGES[level - 1];
    return { look: 'trip', part: 'shop', kind: 'street', free: true, skill: st.skill, stageId: st.id, level: level, shops: SHOPS, answer: 0, prompt: 'Where shall we go?', tip: 'Tap a shop.', key: 'street' };
  }
  /* The parts on the little plan at the top */
  function plan(level) { return ['shop', 'find'].concat(STAGES[level - 1].steps[0].calc ? ['add'] : [], ['enough', 'pay', 'take', 'home']); }
  /* What Ollie does in "Watch me" */
  function demo(level, r) {
    var show = STAGES[level - 1].show;
    return build(level, 0, 'corner', r, true).filter(function (p) { return show.indexOf(p.part) >= 0; });
  }
  /* Typing the prices: £2.40 and £1.50 are 2 . 4 0 + 1 . 5 0 = */
  function keys(list) {
    return list.map(function (g) { return (g.price % 100 ? (g.price / 100).toFixed(2) : String(g.price / 100)).split(''); }).reduce(function (a, b) { return a.concat(a.length ? ['+'] : [], b); }, []).concat(['=']);
  }

  var api = { GOODS: GOODS, SHOPS: SHOPS, STAGES: STAGES, build: build, street: street, plan: plan, demo: demo, keys: keys, the: the };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CoinTrip = api;
})(typeof window !== 'undefined' ? window : globalThis);
