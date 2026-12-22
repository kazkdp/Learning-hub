/* ============================================================
   Learning Hub – UK Coins & Shopping: the lesson ladder, the facts and the puzzle makers.
   Pure module (window.CoinsData in the browser, require() in Node). No drawing here:
   pictures are in uk-coins/art.js, the screens in uk-coins/game.js.

   One app that grows with the child, Reception to Year 6. Each stage has:
     intro  one line for its card (spoken too)
     show   3 or 4 short beats that play by themselves before the demo (art.js draws them)
     steps  3 steps; each changes ONE thing
   Money facts: sizes in mm are the real coins' (Royal Mint specifications).
   ============================================================ */
(function (root) {
  'use strict';

  var rnd = function (r) { return (typeof r === 'function' ? r : Math.random)(); };
  function int(a, b, r) { return a + Math.floor(rnd(r) * (b - a + 1)); }
  function pick(a, r) { return a[Math.floor(rnd(r) * a.length)]; }
  function shuffle(a, r) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(r) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }

  var COINS = [
    { value: 1,   label: '1p',  spoken: 'one penny',    mm: 20.3, metal: 'copper', shape: 'round',   desc: 'It is copper, small and round.' },
    { value: 2,   label: '2p',  spoken: 'two pence',    mm: 25.9, metal: 'copper', shape: 'round',   desc: 'It is copper, big and round.' },
    { value: 5,   label: '5p',  spoken: 'five pence',   mm: 18.0, metal: 'silver', shape: 'round',   desc: 'It is silver, round and the smallest.' },
    { value: 10,  label: '10p', spoken: 'ten pence',    mm: 24.5, metal: 'silver', shape: 'round',   desc: 'It is silver, big and round.' },
    { value: 20,  label: '20p', spoken: 'twenty pence', mm: 21.4, metal: 'silver', shape: 'corners', desc: 'It is silver and small, with 7 corners.' },
    { value: 50,  label: '50p', spoken: 'fifty pence',  mm: 27.3, metal: 'silver', shape: 'corners', desc: 'It is silver and big, with 7 corners.' },
    { value: 100, label: '£1',  spoken: 'one pound',    mm: 23.4, metal: 'gold',   shape: 'corners', desc: 'It has a gold edge with 12 sides.' },
    { value: 200, label: '£2',  spoken: 'two pounds',   mm: 28.4, metal: 'gold',   shape: 'round',   desc: 'It has a gold edge, and it is big and round.' }
  ];
  var NOTES = [
    { value: 500,  label: '£5',  spoken: 'five pounds',   colour: 'blue',   mm: 125 },
    { value: 1000, label: '£10', spoken: 'ten pounds',    colour: 'orange', mm: 132 },
    { value: 2000, label: '£20', spoken: 'twenty pounds', colour: 'purple', mm: 139 },
    { value: 5000, label: '£50', spoken: 'fifty pounds',  colour: 'red',    mm: 146 }
  ];
  /* Things to buy, each with a price range that makes sense (pence). art.js draws them by id. */
  var ITEMS = [
    { id: 'sticker', name: 'a sticker', lo: 1, hi: 60 }, { id: 'marble', name: 'a marble', lo: 1, hi: 60 },
    { id: 'button', name: 'a button', lo: 1, hi: 60 }, { id: 'sweet', name: 'a sweet', lo: 1, hi: 60 },
    { id: 'balloon', name: 'a balloon', lo: 5, hi: 100 }, { id: 'rubber', name: 'a rubber', lo: 20, hi: 150 },
    { id: 'pencil', name: 'a pencil', lo: 20, hi: 150 }, { id: 'apple', name: 'an apple', lo: 25, hi: 100 },
    { id: 'banana', name: 'a banana', lo: 20, hi: 95 }, { id: 'cookie', name: 'a cookie', lo: 50, hi: 250 },
    { id: 'juice', name: 'some juice', lo: 80, hi: 300 }, { id: 'milk', name: 'some milk', lo: 100, hi: 250 },
    { id: 'bread', name: 'some bread', lo: 100, hi: 350 }, { id: 'notebook', name: 'a notebook', lo: 150, hi: 600 },
    { id: 'car', name: 'a toy car', lo: 180, hi: 900 }, { id: 'ball', name: 'a ball', lo: 200, hi: 1200 },
    { id: 'socks', name: 'some socks', lo: 200, hi: 900 }, { id: 'book', name: 'a book', lo: 300, hi: 1500 },
    { id: 'paints', name: 'some paints', lo: 300, hi: 1500 }, { id: 'kite', name: 'a kite', lo: 500, hi: 2500 },
    { id: 'teddy', name: 'a teddy', lo: 600, hi: 3000 }, { id: 'headphones', name: 'some headphones', lo: 1000, hi: 6000 }
  ];

  function coinByValue(v) { return COINS.concat(NOTES).filter(function (c) { return c.value === v; })[0] || COINS[0]; }
  function formatMoney(p) {
    p = Math.max(0, Math.round(p));
    if (p < 100) return p + 'p';
    var rem = p % 100;
    return '£' + Math.floor(p / 100) + (rem ? '.' + (rem < 10 ? '0' : '') + rem : '');
  }
  var fm = formatMoney;
  function itemFor(price, r, not) {
    var l = ITEMS.filter(function (i) { return price >= i.lo && price <= i.hi && (!not || not.indexOf(i.id) < 0); });
    return pick(l.length ? l : ITEMS.slice(-3), r);
  }
  /* The fewest coins that make an amount from these (each coin as often as needed). */
  function fewest(target, from) {
    var best = [[]];
    for (var a = 1; a <= target; a++) {
      best[a] = null;
      for (var i = 0; i < from.length; i++) {
        var b = a >= from[i] ? best[a - from[i]] : null;
        if (b && (!best[a] || b.length + 1 < best[a].length)) best[a] = b.concat(from[i]);
      }
    }
    return (best[target] || []).slice().sort(function (x, y) { return y - x; });
  }

  /* ---------- The ladder. Ids never change (kit/curriculum.js has the same ones). ---------- */
  var STAGES = [
    /* ---- Reception: know the coins ---- */
    { id: 'match-coin', name: 'Put the coin in its place', skill: 'Matching coins', kind: 'match',
      intro: 'Every coin has its own shape, size and colour.',
      show: [{ t: 'row', c: [1, 50, 100], say: 'Coins look different from each other.' }, { t: 'holes', c: [1, 50, 100], say: 'Each coin fits in its own place.' }],
      steps: [{ note: '3 very different coins', sets: [[1, 50, 100], [2, 20, 200], [1, 10, 50], [5, 2, 100]] },
              { note: '4 coins', sets: [[1, 5, 50, 100], [2, 10, 20, 200], [1, 10, 20, 200], [2, 5, 50, 100]] },
              { note: 'coins that look alike', sets: [[1, 2, 5, 10], [10, 20, 50, 5], [5, 20, 10, 50], [100, 200, 2, 1]] }] },
    { id: 'spot-coin', name: 'Find the coin', skill: 'Recognising UK coins', kind: 'find',
      intro: 'Every coin has a number and a name.',
      show: [{ t: 'names', c: [1, 2, 5, 10], say: '' }],
      steps: [{ note: '1p, 2p, 5p and 10p', pool: [1, 2, 5, 10], n: 3 },
              { note: '20p, 50p, £1 and £2 as well', pool: [1, 2, 5, 10, 20, 50, 100, 200], n: 3 },
              { note: 'all 8 coins, 5 to choose from', pool: [1, 2, 5, 10, 20, 50, 100, 200], n: 5 }] },
    { id: 'sort-coin', name: 'Sort the coins', skill: 'Sorting coins', kind: 'sort', sidetrackable: true,
      intro: 'You can sort coins by colour or by shape.',
      show: [{ t: 'row', c: [1, 2], say: 'These coins are copper. Copper is brown.' }, { t: 'row', c: [5, 10, 20, 50], say: 'These coins are silver.' }, { t: 'row', c: [100, 200], say: 'These coins have gold round the edge.' }],
      steps: [{ note: 'copper or silver', by: 'metal', pots: ['copper', 'silver'], pool: [1, 2, 5, 10, 20, 50], n: 4 },
              { note: 'copper, silver or gold', by: 'metal', pots: ['copper', 'silver', 'gold'], pool: [1, 2, 5, 10, 20, 50, 100, 200], n: 5 },
              { note: 'round, or with corners', by: 'shape', pots: ['round', 'corners'], pool: [1, 2, 5, 10, 20, 50, 100, 200], n: 5 }] },
    /* ---- Year 1: what coins are worth ---- */
    { id: 'coin-worth', name: 'What is it worth?', skill: 'What coins are worth', kind: 'scale',
      intro: 'One coin can be worth lots of pennies.',
      show: [{ t: 'break', c: 2, say: 'This 2p is worth 2 pennies.' }, { t: 'break', c: 5, say: 'This 5p is worth 5 pennies.' }],
      steps: [{ note: '2p and 5p, in pennies', left: [2, 5], tray: [1] },
              { note: '10p, in pennies and 2ps', left: [5, 10], tray: [1, 2] },
              { note: '10p and 20p, in any small coins', left: [10, 20], tray: [2, 5, 10] }] },
    { id: 'which-more', name: 'Which is worth more?', skill: 'Comparing coins', kind: 'more', gateNeed: 9,
      intro: 'A small coin can be worth more than a big one.',
      show: [{ t: 'break', c: 2, say: 'This 2p is a big coin. It is worth 2 pennies.' }, { t: 'break', c: 5, say: 'This 5p is a small coin. It is worth 5 pennies.' }, { t: 'row', c: [2, 5], win: 5, say: 'So 5p is worth more.' }],
      steps: [{ note: 'far apart', pairs: [[1, 10], [2, 50], [1, 100], [5, 50], [2, 200], [1, 20]] },
              { note: 'the smaller coin is worth more', pairs: [[2, 5], [10, 20], [50, 100], [2, 20], [1, 5], [2, 100], [10, 100]] },
              { note: 'all mixed up', pairs: [[2, 5], [10, 20], [50, 100], [5, 10], [20, 50], [1, 2], [100, 200], [5, 20], [2, 10]] }] },
    { id: 'coin-heads', name: 'Coins with no number', skill: 'Recognising UK coins', kind: 'find', sidetrackable: true, noJump: true,
      intro: 'Turn a coin over and the number goes. The colour, shape and size stay the same.',
      show: [{ t: 'flip', c: [2, 50], say: 'Every coin has two sides.' }, { t: 'flipped', c: [2, 50], say: 'The colour, the shape and the size stay the same.' }],
      steps: [{ note: 'coins with words, not numbers', face: 'w', pool: [1, 2, 5, 10, 20, 50], n: 3 },
              { note: 'the head side, very different coins', face: 'h', sets: [[1, 50, 100], [2, 5, 200], [2, 20, 100], [1, 10, 50]] },
              { note: 'the head side, coins that look alike', face: 'h', sets: [[1, 2, 10], [5, 10, 20], [20, 50, 10], [100, 200, 50]] }] },
    { id: 'count-same', name: 'Count in 2s, 5s and 10s', skill: 'Counting coins', kind: 'count', branch: 'coin-count',
      intro: 'Each coin is a jump. Jump and count.',
      show: [{ t: 'track', c: [2, 2, 2], say: 'Each 2p is a jump of 2.', count: true }, { t: 'track', c: [10, 10, 10], say: 'Each 10p is a jump of 10.', count: true }],
      steps: [{ note: 'jumps shown', same: [2, 5, 10], lo: 2, hi: 4, help: 2 }, { note: 'coins only', same: [2, 5, 10], lo: 3, hi: 5, help: 0 }, { note: '20ps too', same: [2, 5, 10, 20], lo: 3, hi: 6, help: 0 }] },
    { id: 'count-small', name: 'Count coins to 20p', skill: 'Counting coins', kind: 'count', encompasses: ['count-same'],
      intro: 'Start with the biggest coin and count on.',
      show: [{ t: 'track', c: [10, 5, 2], say: 'I start with the biggest coin. Then I count on.', count: true }],
      steps: [{ note: 'up to 10p, jumps shown', pool: [1, 2, 5], lo: 4, hi: 10, max: 3, help: 2 },
              { note: 'up to 20p, coins in order', pool: [1, 2, 5, 10], lo: 8, hi: 20, max: 4, help: 0 },
              { note: 'up to 20p, coins mixed up', pool: [1, 2, 5, 10], lo: 8, hi: 20, max: 5, help: 0, mixed: true }] },
    { id: 'pay-exact', name: 'Pay the price', skill: 'Paying exact amounts', kind: 'pay', encompasses: ['coin-worth'],
      intro: 'The price tag tells you how much money to give.',
      show: [{ t: 'tag', price: 7, item: 'sticker', say: 'The price tag says 7p.' }, { t: 'track', c: [5, 2], say: 'A 5p and a 2p make 7p.', count: true }],
      steps: [{ note: 'up to 10p, total shown', tray: [1, 2, 5], lo: 3, hi: 10, total: true },
              { note: 'up to 20p, total shown', tray: [1, 2, 5, 10], lo: 6, hi: 20, total: true },
              { note: 'up to 20p, he keeps count', tray: [1, 2, 5, 10], lo: 6, hi: 20 }] },
    /* ---- Year 2: up to a pound and past it ---- */
    { id: 'same-amount', name: 'Make it another way', skill: 'Making the same amount', kind: 'same', noJump: true,
      intro: 'Different coins can make the same money.',
      show: [{ t: 'track', c: [10], say: 'Here is 10p.' }, { t: 'tracks', a: [10], b: [5, 5], say: 'Two 5ps are the same as one 10p.' }],
      steps: [{ note: '5p and 10p', targets: [5, 10], tray: [1, 2, 5, 10], total: true }, { note: '20p', targets: [10, 20], tray: [2, 5, 10, 20], total: true }, { note: '50p', targets: [20, 50], tray: [5, 10, 20, 50] }] },
    { id: 'make-pound', name: 'Make £1', skill: 'Making £1', kind: 'pound', noJump: true,
      intro: '100 pennies make one pound.',
      show: [{ t: 'track', c: [100], say: 'One pound is the same as 100p.' }, { t: 'tracks', a: [100], b: [50, 50], say: 'Two 50ps make one pound.' }, { t: 'tracks', a: [100], b: [20, 20, 20, 20, 20], say: 'Five 20ps make one pound.' }],
      steps: [{ note: 'finish it with 10ps and 20ps', start: [[50, 20], [50, 20, 20], [50, 10], [50, 10, 20]], tray: [10, 20], total: true },
              { note: '10p, 20p and 50p', start: [[20], [50], [20, 20], [10, 20], [10]], tray: [10, 20, 50], total: true },
              { note: 'with 5ps, he keeps count', start: [[50, 5], [20, 5], [20, 20, 5], [50, 20, 5]], tray: [5, 10, 20, 50] }] },
    { id: 'count-pound', name: 'Count up to £2', skill: 'Counting to £2', kind: 'count', encompasses: ['count-small', 'make-pound'], noJump: true,
      intro: 'Remember: 100p is the same as £1.',
      show: [{ t: 'track', c: [50, 20, 10], say: 'I start with the biggest coin. Then I count on.', count: true }, { t: 'track', c: [100, 20, 5], say: 'Pounds first, then the pence.', count: true }],
      steps: [{ note: 'silver coins up to £1', pool: [10, 20, 50], lo: 30, hi: 100, max: 4, help: 2 }, { note: 'up to £1.50', pool: [5, 10, 20, 50, 100], lo: 60, hi: 150, max: 4, help: 0 }, { note: 'up to £2, mixed up', pool: [5, 10, 20, 50, 100], lo: 105, hi: 195, max: 5, help: 0, mixed: true }] },
    { id: 'pay-pound', name: 'Shop up to £2', skill: 'Shopping to £2', kind: 'pay', encompasses: ['pay-exact'], noJump: true,
      intro: 'Use £1 and pence coins to pay for the item.',
      show: [{ t: 'tag', price: 130, item: 'juice', say: 'This costs one pound and 30p.' }, { t: 'track', c: [100, 20, 10], say: 'One pound, then 30p more.', count: true }],
      steps: [{ note: 'up to 95p', tray: [5, 10, 20, 50], lo: 30, hi: 95, by: 5, total: true }, { note: 'up to £1.50', tray: [5, 10, 20, 50, 100], lo: 105, hi: 150, by: 5, total: true }, { note: 'up to £2, he keeps count', tray: [5, 10, 20, 50, 100], lo: 105, hi: 195, by: 5 }] },
    { id: 'enough', name: 'Have I got enough?', skill: 'Having enough money', kind: 'enough', gateNeed: 9, sidetrackable: true,
      intro: 'You can buy it if you have enough money.',
      show: [{ t: 'reach', c: [10, 10], price: 15, say: 'My coins go past the price. I have enough.' }, { t: 'reach', c: [10, 5], price: 25, say: 'My coins stop before the price. Not enough.' }],
      steps: [{ note: 'up to 50p, far apart', pool: [5, 10, 20], price: [10, 50], by: 5, gap: [15, 25] }, { note: 'up to £2, closer', pool: [10, 20, 50, 100], price: [50, 195], by: 5, gap: [10, 25] }, { note: 'very close, or exactly enough', pool: [5, 10, 20, 50, 100], price: [40, 195], by: 5, gap: [0, 5] }] },
    { id: 'meet-notes', name: 'Meet the notes', skill: 'Recognising UK notes', kind: 'find', sidetrackable: true, noJump: true,
      intro: 'Paper money is called notes. Notes are worth more than coins.',
      show: [{ t: 'names', c: [500, 1000, 2000], say: '' }],
      steps: [{ note: '£5, £10 and £20', pool: [500, 1000, 2000], n: 3 }, { note: 'the £50 as well', pool: [500, 1000, 2000, 5000], n: 4 }, { note: 'which note is enough?', pool: [500, 1000, 2000], n: 3, cover: true }] },
    /* ---- Year 3: change ---- */
    { id: 'next-pound', name: 'Give the next pound', skill: 'Paying with the next pound', kind: 'next', noJump: true,
      intro: 'No exact coins? Give enough pounds, and you get change.',
      show: [{ t: 'reach', c: [100, 100], price: 240, say: '£2 is not enough for £2.40.' }, { t: 'reach', c: [100, 100, 100], price: 240, say: '£3 is enough. The shop gives you change.' }],
      steps: [{ note: 'up to £3', lo: 1, hi: 2, tray: [100] }, { note: 'up to £5', lo: 2, hi: 4, tray: [100, 200] }, { note: 'up to £10, with a £5 note', lo: 4, hi: 9, tray: [100, 200, 500] }] },
    { id: 'change', name: 'Give the right change', skill: 'Giving change', kind: 'change', fluent: true, noJump: true,
      intro: 'Count up from the price to the money you gave.',
      show: [{ t: 'gap', price: 15, paid: 20, say: 'It costs 15p. I gave 20p.' }, { t: 'gap', price: 15, paid: 20, c: [5], say: 'From 15 up to 20 is 5p. That is my change.' }],
      steps: [{ note: 'from 20p, bar shown', paid: [10, 20], tray: [1, 2, 5], by: 1, bar: true, total: true }, { note: 'from 50p or £1, bar shown', paid: [50, 100], tray: [5, 10, 20], by: 5, bar: true, total: true }, { note: 'from £1 or £2, no bar', paid: [100, 200], tray: [5, 10, 20, 50], by: 5 }] },
    /* ---- Year 4: £ and p together ---- */
    { id: 'price-tags', name: 'Read the price tag', skill: 'Reading £ and p', kind: 'pay', noJump: true, encompasses: ['pay-pound'],
      intro: 'Before the dot is pounds. After the dot is pence.',
      show: [{ t: 'tag', price: 250, item: 'notebook', part: 'pounds', say: 'Before the dot: 2 pounds.' }, { t: 'tag', price: 250, item: 'notebook', part: 'pence', say: 'After the dot: 50 pence.' }, { t: 'tag', price: 205, item: 'notebook', part: 'pence', say: 'Zero five is only 5 pence.' }],
      steps: [{ note: 'like £2.50', list: [220, 250, 310, 350, 420, 270, 330], tray: [10, 20, 50, 100, 200], total: true }, { note: 'like £2.05', list: [205, 305, 402, 201, 105, 310, 250], tray: [1, 2, 5, 10, 50, 100, 200], total: true }, { note: 'any price up to £10, he keeps count', list: [625, 705, 550, 810, 995, 460, 304, 865], tray: [2, 5, 10, 20, 50, 100, 200, 500] }] },
    { id: 'basket', name: 'Two things in the basket', skill: 'Adding prices', kind: 'basket', noJump: true,
      intro: 'Add the prices to find the total.',
      show: [{ t: 'basket', prices: [120, 50], say: 'I add the pounds. Then I add the pence.' }],
      steps: [{ note: 'pence stay under £1', n: 2, lo: 100, hi: 350, by: 10, cross: false }, { note: 'pence make another pound', n: 2, lo: 120, hi: 480, by: 10, cross: true }, { note: '3 things', n: 3, lo: 50, hi: 350, by: 10 }] },
    { id: 'change-note', name: 'Change from a note', skill: 'Giving change', kind: 'change', fluent: true, noJump: true, encompasses: ['change'],
      intro: 'Count up to the next pound first, then count the pounds.',
      show: [{ t: 'gap', price: 380, paid: 500, c: [20], say: 'First I count up to the next pound: 20p.' }, { t: 'gap', price: 380, paid: 500, c: [20, 100], say: 'Then the pounds: one pound more. £1.20 change.' }],
      steps: [{ note: 'from £5, bar shown', paid: [500], tray: [10, 20, 50, 100, 200], by: 10, bar: true, total: true }, { note: 'from £10, bar shown', paid: [1000], tray: [10, 20, 50, 100, 200, 500], by: 10, bar: true, total: true }, { note: 'from £5, £10 or £20, no bar', paid: [500, 1000, 2000], tray: [5, 10, 20, 50, 100, 200, 500, 1000], by: 5 }] },
    /* ---- Year 5 and 6: money in real life ---- */
    { id: 'budget', name: 'Shop with a budget', skill: 'Keeping to a budget', kind: 'budget', noJump: true,
      intro: 'A budget is the most you can spend.',
      show: [{ t: 'budget', max: 500, prices: [200, 150], say: 'I have £5. £2 and £1.50 is £3.50. That is fine.' }],
      steps: [{ note: 'choose 2, till shown', max: [500], need: 2, by: 50, till: true }, { note: 'choose 3, till shown', max: [1000], need: 3, by: 50, till: true }, { note: 'choose 3, he keeps count', max: [1000, 1500], need: 3, by: 50 }] },
    { id: 'card', name: 'Pay by card', skill: 'Paying by card', kind: 'card', noJump: true, sidetrackable: true,
      intro: 'A card spends the real money in your bank. Every tap takes some away.',
      show: [{ t: 'card', from: 2000, price: 500, say: 'There is £20 in the bank. I tap and pay £5.' }, { t: 'card', from: 2000, price: 500, done: true, say: 'Now there is £15 left.' }],
      steps: [{ note: 'whole pounds', from: [1000, 2000], by: 100 }, { note: 'pounds and 50p', from: [1000, 2000], by: 50 }, { note: 'any 10p, up to £50', from: [2000, 3000, 5000], by: 10 }] },
    { id: 'best-buy', name: 'Which is the better buy?', skill: 'Better value', kind: 'deal', gateNeed: 9, noJump: true, sidetrackable: true,
      intro: 'Find the price of just one. The lower price is better value.',
      show: [{ t: 'deal', n: 2, price: 200, item: 'apple', say: 'Two apples for £2. That is £1 for each one.' }],
      steps: [{ note: 'packs of 2', packs: [2], unit: [40, 200], by: 10 }, { note: 'packs of 2, 5 and 10', packs: [2, 5, 10], unit: [20, 150], by: 10 }, { note: 'two packs to compare', packs: [2, 4, 5, 10], unit: [20, 150], by: 5, both: true }] },
    { id: 'percent-off', name: 'Money off in a sale', skill: 'Money off', kind: 'off', fluent: true, noJump: true,
      intro: 'In a sale, you pay less. 50% off means half price.',
      show: [{ t: 'off', price: 1000, pct: 50, say: '50% off £10. Half of £10 is £5.' }, { t: 'off', price: 1000, pct: 10, say: '10% off £10. One tenth of £10 is £1. So it costs £9.' }],
      steps: [{ note: '50% off', pct: [50], by: 200 }, { note: '10% and 50% off', pct: [10, 50], by: 200 }, { note: '10%, 20%, 25% and 50% off', pct: [10, 20, 25, 50], by: 400 }] }
  ];

  /* ---------- helpers for the makers ---------- */
  function hand(sp, r) {
    for (var t = 0; t < 200; t++) {
      var n = int(2, sp.max, r), h = [];
      for (var i = 0; i < n; i++) h.push(pick(sp.pool, r));
      var s = sum(h);
      if (s >= sp.lo && s <= sp.hi && new Set(h).size > 1) return h.sort(function (a, b) { return b - a; });
    }
    return fewest(sp.hi, sp.pool);
  }
  function choices(answer, wrong, n, r) {
    var out = [answer], step = answer >= 1000 ? 100 : (answer >= 40 ? 10 : (answer > 5 ? 2 : 1));
    shuffle(wrong, r).concat([answer + step, answer - step, answer + 2 * step, answer - 2 * step, answer + 3 * step]).forEach(function (v) {
      if (out.length < n && v > 0 && out.indexOf(v) < 0) out.push(v);
    });
    return shuffle(out, r);
  }
  function price(lo, hi, by, r) { return Math.ceil(lo / by) * by + by * int(0, Math.floor(hi / by) - Math.ceil(lo / by), r); }

  var MAKE = {
    match: function (sp, r) {
      var set = shuffle(pick(sp.sets, r), r), c = pick(set, r), k = coinByValue(c);
      return { coin: c, holes: set, answer: c, prompt: 'Put this coin in its place.', tip: k.desc };
    },
    find: function (sp, r) {
      var c, set, face = sp.face || 'n';
      if (sp.sets) { set = shuffle(pick(sp.sets, r), r); c = pick(set, r); }
      else { c = pick(sp.pool, r); set = shuffle([c].concat(shuffle(sp.pool.filter(function (v) { return v !== c; }), r).slice(0, sp.n - 1)), r); }
      var k = coinByValue(c);
      if (sp.cover) {
        var below = c === 500 ? 100 : c / 2, p = price(below + 50, c - 50, 50, r);
        set = sp.pool.slice();
        return { coins: set, answer: c, face: face, item: itemFor(p, r), price: p, prompt: 'It costs ' + fm(p) + '. Which note is just enough?', tip: 'Find the smallest note that is more than ' + fm(p) + '.' };
      }
      return { coins: set, answer: c, face: face, queen: face === 'h' && rnd(r) < 0.5, prompt: 'Find the ' + k.label + (c >= 500 ? ' note.' : ' coin.'), tip: c >= 500 ? 'Look for the ' + k.colour + ' note.' : k.desc };
    },
    sort: function (sp, r) {
      var cs = [], key = function (v) { return coinByValue(v)[sp.by]; };
      sp.pots.forEach(function (p) { cs.push(pick(sp.pool.filter(function (v) { return key(v) === p; }), r)); });
      while (cs.length < sp.n) { var c = pick(sp.pool, r); if (cs.indexOf(c) < 0 || rnd(r) < 0.2) cs.push(c); }
      cs = shuffle(cs, r);
      return { coins: cs, by: sp.by, pots: sp.pots, answer: cs.length, keys: cs.map(key),
        prompt: sp.by === 'metal' ? 'What colour is this coin?' : 'Is it round, or does it have corners?',
        tip: sp.by === 'metal' ? 'Look at the colour round the edge.' : 'Follow the edge with your finger. Can you feel corners?' };
    },
    scale: function (sp, r) {
      var c = pick(sp.left, r), tray = sp.tray.filter(function (v) { return v < c; });
      return { left: c, target: c, answer: c, trayCoins: tray, start: [], prompt: 'Make the scales level.', tip: 'The coin is worth ' + fm(c) + '. Put ' + fm(c) + ' on the other side.' };
    },
    more: function (sp, r) {
      var p = shuffle(pick(sp.pairs, r), r);
      return { coins: p, answer: Math.max(p[0], p[1]), prompt: 'Which coin is worth more?', tip: 'Read the number on each coin. Think of the pennies.' };
    },
    count: function (sp, r) {
      var h;
      if (sp.same) { var v = pick(sp.same, r), n = int(sp.lo, sp.hi, r); h = []; for (var i = 0; i < n; i++) h.push(v); }
      else h = hand(sp, r);
      var s = sum(h), small = h[h.length - 1], show = h.slice();
      if (sp.mixed) { show = shuffle(h, r); }
      return { coins: show, order: h, answer: s, help: sp.help,
        choices: choices(s, [s <= 20 ? h.length : 0, s + small, s - small, s + (s > 40 ? 10 : 1), s - (s > 40 ? 10 : 1)].filter(function (x) { return x > 0; }), 4, r),
        prompt: 'How much money is this?', tip: sp.same ? 'Count in ' + fm(h[0]) + 's. Touch each coin once.' : 'Start with the biggest coin: ' + fm(h[0]) + '. Then count on.' };
    },
    pay: function (sp, r) {
      var p = sp.list ? pick(sp.list, r) : price(sp.lo, sp.hi, sp.by || 1, r), it = itemFor(p, r);
      return { target: p, answer: p, item: it, price: p, trayCoins: sp.tray, start: [], showTotal: !!sp.total, world: pick(['shop', 'machine'], r),
        prompt: 'Pay ' + fm(p) + ' for ' + it.name + '.', tip: 'Start with the biggest coin that fits in ' + fm(p) + '.' };
    },
    same: function (sp, r) {
      var t = pick(sp.targets, r), first = rnd(r) < 0.6 ? [t] : fewest(t, sp.tray.filter(function (v) { return v < t; }));
      return { target: t, answer: t, trayCoins: sp.tray.filter(function (v) { return v <= t; }), start: [], other: first, showTotal: !!sp.total,
        prompt: 'Make ' + fm(t) + ' with different coins.', tip: 'Fill the empty bar. It must be just as long.' };
    },
    pound: function (sp, r) {
      var st = pick(sp.start, r);
      return { target: 100, answer: 100, start: st, trayCoins: sp.tray, showTotal: !!sp.total, prompt: 'Add coins to make £1.', tip: 'You have ' + fm(sum(st)) + '. Count on to 100p.' };
    },
    enough: function (sp, r) {
      var yes = rnd(r) < 0.5, p = price(sp.price[0], sp.price[1], sp.by, r), g = price(Math.max(yes ? 0 : sp.by, sp.gap[0]), sp.gap[1], sp.by, r);
      var have = yes ? p + g : p - g;
      if (have < sp.by) { have = p + g; yes = true; }
      return { coins: fewest(have, sp.pool.indexOf(5) < 0 ? sp.pool.concat(5) : sp.pool), have: have, price: p, item: itemFor(p, r), answer: yes ? 1 : 0,
        prompt: 'It costs ' + fm(p) + '. Have you got enough?', tip: 'Count your coins. Is it ' + fm(p) + ' or more?' };
    },
    next: function (sp, r) {
      var w = int(sp.lo, sp.hi, r), p = w * 100 + pick([20, 35, 40, 50, 60, 75, 80, 99], r);
      return { target: (w + 1) * 100, answer: (w + 1) * 100, price: p, item: itemFor(p, r), trayCoins: sp.tray, start: [], showTotal: true, world: 'shop',
        prompt: 'It costs ' + fm(p) + '. Give just enough pounds.', tip: fm(w * 100) + ' is not enough. One more pound is.' };
    },
    change: function (sp, r) {
      var paid = pick(sp.paid, r), p = sp.by === 1 ? int(paid === 10 ? 3 : 11, paid - 2, r) : price(paid * 0.3, paid - sp.by * 2, sp.by, r);
      return { target: paid - p, answer: paid - p, price: p, paid: paid, item: itemFor(p, r), trayCoins: sp.tray.filter(function (v) { return v < paid; }), start: [], bar: !!sp.bar, showTotal: !!sp.total,
        prompt: 'It costs ' + fm(p) + '. They gave ' + fm(paid) + '. Give the change.', tip: 'Count up from ' + fm(p) + ' to ' + fm(paid) + '.' };
    },
    basket: function (sp, r) {
      var ps, s, t = 0;
      do {
        ps = []; for (var i = 0; i < sp.n; i++) ps.push(price(sp.lo, sp.hi, sp.by, r));
        s = sum(ps); t++;
        var pen = sum(ps.map(function (p) { return p % 100; }));
      } while (t < 200 && ((sp.cross === false && pen >= 100) || (sp.cross === true && pen < 100) || (pen === 0)));
      var used = [], its = ps.map(function (p) { var x = itemFor(p, r, used); used.push(x.id); return x; });
      return { prices: ps, items: its, answer: s, choices: choices(s, [s + 100, s - 100, s + 10, s - 10], 4, r), prompt: 'How much is it all together?', tip: 'Add the pounds first. Then add the pence.' };
    },
    budget: function (sp, r) {
      var max = pick(sp.max, r), n = 5, avg = max / sp.need, ps = [], used = [];
      for (var i = 0; i < n; i++) ps.push(i < sp.need ? price(avg * 0.4, avg * 0.95, sp.by, r) : price(avg * 1.05, avg * 1.7, sp.by, r));
      ps = shuffle(ps, r);
      return { max: max, need: sp.need, till: !!sp.till, answer: max, shelf: ps.map(function (p) { var x = itemFor(p, r, used); used.push(x.id); return { item: x, price: p }; }),
        prompt: 'You have ' + fm(max) + '. Choose ' + sp.need + ' things you can buy.', tip: 'Add up the prices. Stay at ' + fm(max) + ' or less.' };
    },
    card: function (sp, r) {
      var from = pick(sp.from, r), p = price(from * 0.15, from * 0.85, sp.by, r), left = from - p;
      return { from: from, price: p, item: itemFor(p, r), answer: left, choices: choices(left, [left + 100, left - 100, p, left + (sp.by < 100 ? sp.by : 200)], 4, r),
        prompt: 'You had ' + fm(from) + '. You paid ' + fm(p) + ' by card. How much is left?', tip: 'Take ' + fm(p) + ' away from ' + fm(from) + '.' };
    },
    deal: function (sp, r) {
      var it = pick(ITEMS.filter(function (i) { return /apple|banana|cookie|pencil|balloon|juice/.test(i.id); }), r), n = pick(sp.packs, r), u = price(sp.unit[0], sp.unit[1], sp.by, r);
      var d = Math.max(sp.by, Math.round(u * 0.25 / sp.by) * sp.by), packBetter = rnd(r) < 0.5, n2 = 1, u2 = packBetter ? u + d : Math.max(sp.by, u - d);
      if (sp.both) { do { n2 = pick(sp.packs, r); } while (n2 === n); }
      if (u2 === u) u2 = u + sp.by;
      var deals = [{ n: n, price: n * u, unit: u }, { n: n2, price: n2 * u2, unit: u2 }];
      if (rnd(r) < 0.5) deals.reverse();
      return { item: it, deals: deals, answer: deals[0].unit < deals[1].unit ? 0 : 1, prompt: 'Which is the better buy?', tip: 'Find the price of one. Share the price by how many there are.' };
    },
    off: function (sp, r) {
      var pc = pick(sp.pct, r), p = price(400, 4000, sp.by, r), cut = p * pc / 100, now = p - cut;
      return { price: p, pct: pc, item: itemFor(p, r), answer: now, choices: choices(now, [cut, p - pc, now + 100, now - 100].filter(function (v) { return v > 0 && v < p; }), 4, r),
        prompt: 'It was ' + fm(p) + '. Now ' + pc + '% off. What do you pay?',
        tip: pc === 50 ? '50% is half.' : (pc === 25 ? '25% is a quarter. Halve it, then halve it again.' : (pc === 10 ? '10% is one tenth. Share it by 10.' : '20% is two tenths. Find 10%, then double it.')) };
    }
  };

  function makeItem(si, step, r) {
    var st = STAGES[Math.max(0, Math.min(STAGES.length - 1, si | 0))], sp = st.steps[Math.max(0, Math.min(st.steps.length - 1, step | 0))];
    var it = MAKE[st.kind](sp, r);
    it.stageId = st.id; it.kind = st.kind; it.skill = st.skill;
    it.key = JSON.stringify([it.answer, it.coins, it.coin, it.price, it.left, it.start, it.prices, it.other, it.shelf, it.deals]);
    return it;
  }

  var api = { COINS: COINS, NOTES: NOTES, ITEMS: ITEMS, STAGES: STAGES, coinByValue: coinByValue, formatMoney: formatMoney, fewest: fewest, makeItem: makeItem, sum: sum, shuffle: shuffle, pick: pick, int: int };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CoinsData = api;
})(typeof window !== 'undefined' ? window : globalThis);
