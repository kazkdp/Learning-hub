/* UK Coins & Shopping – the shopping trip: what is in the shops, and one whole trip (window.CoinTrip; require() in Node for tests).
   A trip is a list of parts, always in the same order, so he knows what comes next:
     shop    choose a shop                        (free: nothing to get wrong, no star)
     find    find the things on the picture list
     add     add the prices with a calculator     (level 3 up)
     enough  is there enough money in the purse?  (about 3 in 10 times there is not, and he asks for more)
     back    too much: put one thing back         (level 4; the till does the sum again)
     sold    a thing is sold out: choose another  (level 5, free: any choice is right)
     next / find / bytap   pay at the till: the pounds, the next pound, a note, or a card (level 5: the card machine may not work)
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

  /* The family's own list, with the prices they really pay, and how he pays on trips (a grown-up's choices, home.js). It has a shop of its own. */
  var MINE = { id: 'mine', name: 'My shop' }, own = {}, payBy = 'both';
  function setHome(h) { own = {}; (h.own || []).forEach(function (g) { if (GOODS[g.id]) own[g.id] = g.price; }); payBy = h.pay || 'both'; }
  function shopOf(id) { return id === 'mine' ? MINE : SHOPS.filter(function (s) { return s.id === id; })[0]; }
  // level 1 needs whole pounds, level 2 pounds and pence; where the prices are added up, each thing is £6 or less
  function ownFor(sp) { return Object.keys(own).filter(function (id) { var p = own[id]; return sp.whole ? p % 100 === 0 : sp.n > 1 ? p <= 600 : p % 100 > 0; }); }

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
      steps: [{ note: '2 things, a calculator and a note', n: 2, shelf: 6, max: 450, calc: true }, { note: '3 things, a calculator and a note', n: 3, shelf: 6, max: 600, calc: true }] },
    { id: 'trip-budget', name: 'Stay in your money', skill: 'Going shopping', side: 'trip', opens: 'card-pin', noJump: true,
      intro: 'If it costs too much, put one thing back. Then you can pay.', show: ['enough', 'back'],
      steps: [{ note: '2 things, the till adds up, a note or a card', n: 2, shelf: 6, max: 600, budget: true }, { note: '3 things, a calculator, a note or a card', n: 3, shelf: 6, max: 600, calc: true, budget: true }] },
    { id: 'trip-surprise', name: 'When something goes wrong', skill: 'Going shopping', side: 'trip', opens: 'pay-online', noJump: true,
      intro: 'Sometimes shopping does not go to plan. That is OK. There is always another way.', show: ['sold', 'fail'],
      steps: [{ note: 'one surprise: a thing is sold out, or the card machine is not working', n: 2, shelf: 6, max: 500, surprises: 1 }, { note: 'both surprises in one trip', n: 2, shelf: 6, max: 500, surprises: 2 }] }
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

  /* Level 4: what he has to spend, one note or the money in the bank. Two trips in three cost too much, and one thing put back is always enough. */
  function money(list, price, r, over, how) {
    var dear = Math.max.apply(null, list.map(function (g) { return g.price; })), low = price - dear, by = how !== 'both' ? how : rnd(r) < 0.5 ? 'card' : 'cash', have;
    if (over == null) over = rnd(r) < 0.67;
    if (by === 'cash') {
      have = [500, 1000, 2000].filter(function (v) { return over ? v < price && v >= low : v >= price; })[0];
      if (have) return { by: by, have: have, yes: !over };
      if (how === 'cash') return null;
    }
    if (over) { have = 100 * int(Math.ceil(low / 100), Math.ceil(price / 100) - 1, r); if (have < low || have >= price) return null; }
    else have = 100 * (Math.ceil(price / 100) + int(0, 4, r));
    return { by: 'card', have: have, yes: !over };
  }
  // the coins that come back: the ones a grown-up left out stay out, unless a real price needs the pennies
  function changeOf(n) { var out = CD.hidden(); return CD.fewest(n, [1, 2, 5, 10, 20, 50, 100, 200].filter(function (v) { return out.indexOf(v) < 0 || (v < 5 && n % 5 > 0); })); }
  function rnd(r) { return (r || Math.random)(); }

  /* One trip after the shop is chosen. demo = the easiest one, always with enough money. */
  function build(level, step, shop, r, demo) {
    var st = STAGES[level - 1], sp = st.steps[Math.max(0, Math.min(st.steps.length - 1, step | 0))];
    var mine = shop === 'mine' ? shuffle(ownFor(sp), r).slice(0, sp.shelf) : [];
    var stock = shuffle(Object.keys(GOODS).filter(function (id) { return (mine.length ? !own[id] : GOODS[id].shops.indexOf(shop) >= 0) && fits(id, sp); }), r).slice(0, sp.shelf - mine.length);
    var goods = shuffle(mine.map(function (id) { return { id: id, price: own[id] }; }).concat(stock.map(function (id) { return { id: id, price: priceOf(id, sp, r) }; })), r);
    var list = shuffle(goods.filter(function (g) { return !mine.length || mine.indexOf(g.id) >= 0; }), r).slice(0, sp.n);
    if (list.length < sp.n) list = list.concat(shuffle(goods.filter(function (g) { return list.indexOf(g) < 0; }), r).slice(0, sp.n - list.length));
    var price = sum(list.map(function (g) { return g.price; }));
    if (sp.calc && price % 100 === 0 && !mine.length) { list[0].price += 5; price += 5; }
    if (sp.calc && price > 1900) return build(level, step, shop, r, demo);
    if (sp.budget || sp.surprises || (payBy === 'card' && !demo)) return later(st, sp, shop, goods, list, r, demo) || build(level, step, shop, r, demo);
    var got = purse(price, sp, r, demo), all = got.have.concat(got.more), have = sum(got.have), names = list.map(function (g) { return g.id; });
    var base = { look: 'trip', skill: st.skill, stageId: st.id, level: level, shop: shop, list: list, price: price, item: { id: names[0], name: the(names[0]) } };
    var part = function (o) { return Object.assign({}, base, o, { key: [st.id, o.part, price, names.join()].join('|') }); };
    var parts = [part({ part: 'find', kind: 'shelves', goods: goods, answer: names.join(),
      prompt: sp.n === 1 ? 'Find ' + the(names[0]) + '.' : 'Find the ' + sp.n + ' things on your list.', tip: 'Look at the picture on your list. Find the same one.' })];
    if (sp.calc) parts.push(part({ part: 'add', kind: 'calc', answer: price, prompt: 'Add the prices with the calculator.', tip: 'Type a price. Press plus. Type the next price. Then press equals.' }));
    parts.push(part({ part: 'enough', kind: 'enough', coins: got.have, more: got.more, have: have, answer: got.yes ? 1 : 0,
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
    var change = paid - price, coins = changeOf(change);
    parts.push(part({ part: 'take', kind: 'take', free: true, change: coins, back: change, answer: 0, prompt: change ? 'Take your change, your receipt and your bag.' : 'Take your receipt and your bag.', tip: 'Tap each one to take it.' }));
    parts.push(part({ part: 'home', kind: 'home', free: true, answer: 0, prompt: 'You are home. Put your shopping away.', tip: 'Tap your shopping to put it away.' }));
    return parts;
  }
  /* Levels 4 and 5. What he puts back or swaps changes the list, so everything after that is made again (finish). */
  function later(st, sp, shop, goods, list, r, demo) {
    var level = STAGES.indexOf(st) + 1, price = sum(list.map(function (g) { return g.price; })), parts = [], m = null, how = demo ? 'both' : payBy, soldOut = null, fail = false;
    if (!sp.budget && !sp.surprises) {                      // levels 1 to 3 by card: when there is not enough, a grown-up puts more in
      var yes = rnd(r) >= 0.3 || price <= 100, lack = 100 * int(1, 3, r);
      m = { by: 'card', have: 100 * (yes ? Math.ceil(price / 100) + int(0, 6, r) : Math.ceil(price / 100) - 1), yes: yes, more: yes ? 0 : 100 * Math.ceil((lack + 100) / 100) };
    } else if (sp.budget) { m = money(list, price, r, demo ? true : null, how); if (!m || (demo && m.by !== 'cash')) return null; }
    else { fail = how !== 'cash' && (demo || sp.surprises > 1 || rnd(r) < 0.5); soldOut = demo || sp.surprises > 1 || !fail; m = how === 'cash' ? { by: 'cash', have: price <= 500 ? 1000 : 2000, yes: true } : { by: 'card', have: 100 * int(20, 40, r), yes: true }; }
    var base = { look: 'trip', skill: st.skill, stageId: st.id, level: level, shop: shop, goods: goods, money: m, fail: fail, onlyCard: how === 'card', calc: !!sp.calc };
    if (soldOut) parts.push(made(base, list, { part: 'find', tag: 'sold', kind: 'instead', free: true, rest: 2400, sold: list[0].id, answer: 0,
      prompt: 'Sold out: ' + GOODS[list[0].id].name + '. That is OK. Choose something else.', tip: 'Tap another thing. It goes on your list.' }));
    return parts.concat(afterList(base, list));
  }
  function made(base, list, o) {
    var price = sum(list.map(function (g) { return g.price; }));
    return Object.assign({}, base, { list: list, price: price, item: { id: list[0].id, name: the(list[0].id) } }, o, { key: [base.stageId, o.tag || o.part, price, list.map(function (g) { return g.id; }).join()].join('|') });
  }
  // from finding the things to the till
  function afterList(base, list) {
    var p = made(base, list, {}), n = list.length, m = base.money, out = [made(base, list, { part: 'find', kind: 'shelves', answer: list.map(function (g) { return g.id; }).join(),
      prompt: n === 1 ? 'Find ' + the(list[0].id) + '.' : 'Find the ' + n + ' things on your list.', tip: 'Look at the picture on your list. Find the same one.' })];
    if (base.calc) out.push(made(base, list, { part: 'add', kind: 'calc', answer: p.price, prompt: 'Add the prices with the calculator.', tip: 'Type a price. Press plus. Type the next price. Then press equals.' }));
    if (base.stageId !== 'trip-surprise') {
      out.push(made(base, list, { part: 'enough', kind: 'enough', by: m.by, coins: m.by === 'cash' ? [m.have] : [], more: m.more ? [m.more] : [], have: m.have, answer: m.yes ? 1 : 0, prompt: 'It costs ' + fm(p.price) + (m.by === 'card' ? '. Is there enough in the bank?' : '. Have you got enough?'),
        tip: (m.by === 'card' ? 'There is ' + fm(m.have) + ' in the bank. Is that ' : 'You have ' + fm(m.have) + '. Is that ') + fm(p.price) + ' or more?' }));
      if (!m.yes && !m.more) out.push(made(base, list, { part: 'enough', tag: 'back', kind: 'putback', have: m.have, by: m.by, answer: 0, prompt: 'It is too much. Put one thing back.', tip: 'Tap a thing to put it back. The till adds up again.', why: 'Now you have enough.' }));
    }
    return out.concat(finish(base, list));
  }
  // paying, and home. list = what is in the basket now
  function finish(b, list) {
    var base = { look: 'trip', skill: b.skill, stageId: b.stageId, level: b.level, shop: b.shop, goods: b.goods, money: b.money, fail: b.fail, onlyCard: b.onlyCard, calc: b.calc };
    var m = b.money.more ? Object.assign({}, b.money, { have: b.money.have + b.money.more, more: 0 }) : b.money, price = made(base, list, {}).price, out = [], change = 0, note = m.have;
    if (m.by === 'card') out.push(made(base, list, base.fail ? { part: 'pay', tag: 'fail', kind: 'bytap', fail: true, have: m.have, answer: 1, options: [[1, base.onlyCard ? 'Wait, then try once more' : 'Pay with cash'], [2, 'Keep on tapping'], [3, 'Take it without paying']],
      prompt: 'It costs ' + fm(price) + '. Tap the card to pay.', then: 'The card did not work. What can you do?', tip: 'Stay calm. Is there another way to pay?', why: base.onlyCard ? 'That is OK. This happens.' : 'That is OK. This happens. You can pay another way.' }
      : { part: 'pay', kind: 'bytap', free: true, rest: 2800, have: m.have, answer: 0, prompt: 'It costs ' + fm(price) + '. Tap the card to pay.', tip: 'Tap the card.' }));
    if (base.fail && base.onlyCard) out.push(made(base, list, { part: 'pay', kind: 'bytap', free: true, fail: false, rest: 2800, have: m.have, answer: 0, prompt: 'It costs ' + fm(price) + '. Tap the card to pay.', tip: 'Tap the card.' }));
    else if (m.by === 'cash' || base.fail) {
      var notes = m.by === 'cash' ? [m.have] : [500, 1000, 2000];
      note = notes.filter(function (v) { return v >= price; })[0]; change = note - price;
      out.push(made(base, list, { part: 'pay', kind: 'find', coins: notes, face: 'n', answer: note, prompt: notes.length > 1 ? 'It costs ' + fm(price) + '. Which note is just enough?' : 'It costs ' + fm(price) + '. Pay with your note.', tip: notes.length > 1 ? 'Find the smallest note that is more than ' + fm(price) + '.' : 'Tap your note.' }));
    }
    out.push(made(base, list, { part: 'take', kind: 'take', free: true, change: CD.fewest(change, [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]), back: change, answer: 0, prompt: change ? 'Take your change, your receipt and your bag.' : 'Take your receipt and your bag.', tip: 'Tap each one to take it.' }));
    out.push(made(base, list, { part: 'home', kind: 'home', free: true, answer: 0, prompt: 'You are home. Put your shopping away.', tip: 'Tap your shopping to put it away.' }));
    return out;
  }
  // he put one back: is it enough now?
  function without(it, id) { return it.list.filter(function (g) { return g.id !== id; }); }
  function backWorks(it, id) { return sum(without(it, id).map(function (g) { return g.price; })) <= it.have; }
  // he chose something else
  function swapped(it, id) { return it.list.map(function (g) { return g.id === it.sold ? it.goods.filter(function (x) { return x.id === id; })[0] : g; }); }

  /* The first part: which shop? */
  function street(level, step) {
    var st = STAGES[level - 1];
    return { look: 'trip', part: 'shop', kind: 'street', free: true, calc: !!st.steps[step || 0].calc, skill: st.skill, stageId: st.id, level: level, shops: SHOPS.concat(ownFor(st.steps[step || 0]).length ? [MINE] : []), answer: 0, prompt: 'Where shall we go?', tip: 'Tap a shop.', key: 'street' };
  }
  /* The parts on the little plan at the top */
  function plan(level, step) { var sp = STAGES[level - 1].steps[step || 0]; return ['shop', 'find'].concat(sp.calc ? ['add'] : [], sp.surprises ? [] : ['enough'], ['pay', 'take', 'home']); }
  /* What Ollie does in "Watch me" */
  function demo(level, r) {
    var show = STAGES[level - 1].show;
    return build(level, 0, 'corner', r, true).filter(function (p) { return show.indexOf(p.tag || p.part) >= 0; });
  }
  /* Typing the prices: £2.40 and £1.50 are 2 . 4 0 + 1 . 5 0 = */
  function keys(list) {
    return list.map(function (g) { return (g.price % 100 ? (g.price / 100).toFixed(2) : String(g.price / 100)).split(''); }).reduce(function (a, b) { return a.concat(a.length ? ['+'] : [], b); }, []).concat(['=']);
  }

  var api = { GOODS: GOODS, SHOPS: SHOPS, shopOf: shopOf, setHome: setHome, STAGES: STAGES, build: build, street: street, plan: plan, demo: demo, afterList: afterList, finish: finish, without: without, backWorks: backWorks, swapped: swapped, keys: keys, the: the };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CoinTrip = api;
})(typeof window !== 'undefined' ? window : globalThis);
