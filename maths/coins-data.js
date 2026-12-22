/* ============================================================
   Learning Hub – UK Coins & Shopping: the lesson ladder, the facts and the puzzle makers.
   Pure module (window.CoinsData in the browser, require() in Node). No drawing here:
   pictures are in uk-coins/art.js, the screens in uk-coins/game.js.

   One app that grows with the child, Reception to Year 6. Two paths (Kas, 22 Dec 2026): most children know the coins but
   can't do the sums in their head, so nothing on the MAIN path needs a sum; the total is always shown, and counting to ten
   is enough. The stages marked side: true are COIN SUMS: they come in small helpings and never hold the main path up.
   uk-coins/route.js mixes the two. Main stages come first in the list, then the side path. Each stage has:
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
    /* ---- Main path 1. Know the money ---- */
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
    { id: 'coin-worth', name: 'What is it worth?', skill: 'What coins are worth', kind: 'scale', sidetrackable: true,
      intro: 'One coin can be worth lots of pennies.',
      show: [{ t: 'break', c: 2, say: 'This 2p is worth 2 pennies.' }, { t: 'break', c: 5, say: 'This 5p is worth 5 pennies.' }],
      steps: [{ note: '2p and 5p, in pennies', left: [2, 5], tray: [1] },
              { note: '5p and 10p, in pennies and 2ps', left: [5, 10], tray: [1, 2] },
              { note: '10p and 20p, in any small coins', left: [10, 20], tray: [2, 5, 10] }] },
    { id: 'which-more', name: 'Which is worth more?', skill: 'Comparing coins', kind: 'more', gateNeed: 9, sidetrackable: true,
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
    { id: 'meet-notes', name: 'Meet the notes', skill: 'Recognising UK notes', kind: 'find', sidetrackable: true, noJump: true,
      intro: 'Paper money is called notes. Notes are worth more than coins.',
      show: [{ t: 'names', c: [500, 1000, 2000], say: '' }],
      steps: [{ note: '£5, £10 and £20', pool: [500, 1000, 2000], n: 3 }, { note: 'the £50 as well', pool: [500, 1000, 2000, 5000], n: 4 }, { note: 'notes and coins mixed up', pool: [100, 200, 500, 1000, 2000, 5000], n: 4 }] },
    { id: 'meet-card', name: 'Meet the bank card', skill: 'Using a bank card', kind: 'place', sidetrackable: true, noJump: true,
      intro: 'A bank card pays too. You touch it on the card reader.',
      show: [{ t: 'cardpic', say: 'This is a bank card. It can pay, just like coins.' }, { t: 'tapin', say: 'I touch the card on the reader. It says Approved. That means it has paid.' }],
      steps: [{ note: 'card or coin: where does it go?', places: ['reader', 'moneybox'] }, { note: 'card, coin or note', places: ['reader', 'moneybox', 'till'] }, { note: 'has the card paid?', kind: 'paid' }] },
    /* ---- Main path 2. Is it enough? Counting to ten is all he needs ---- */
    { id: 'whole-pounds', name: 'Pay in pounds', skill: 'Paying in pounds', kind: 'next',
      intro: 'Count out one pound coin for each pound.',
      show: [{ t: 'tag', price: 300, item: 'juice', say: 'This costs £3.' }, { t: 'pounds', c: [100, 100, 100], say: 'So I count three pound coins.', count: true }],
      steps: [{ note: 'up to £3, places shown', whole: true, slots: true, lo: 1, hi: 3, tray: [100] }, { note: 'up to £5', whole: true, lo: 2, hi: 5, tray: [100] }, { note: 'up to £10', whole: true, lo: 4, hi: 10, tray: [100] }] },
    { id: 'enough', name: 'Have I got enough?', skill: 'Having enough money', kind: 'enough', gateNeed: 9, sidetrackable: true, noJump: true,
      intro: 'You can buy it if you have enough money.',
      show: [{ t: 'reach', c: [100, 100, 100], price: 200, say: 'My money goes past the price. I have enough.' }, { t: 'reach', c: [100, 100], price: 300, say: 'My money stops before the price. Not enough.' }],
      steps: [{ note: 'whole pounds', have: [1, 5], pence: false }, { note: 'prices like £2.40', have: [1, 6], pence: true }, { note: 'with notes, up to £25', notes: true, pence: true }] },
    { id: 'next-pound', name: 'Give the next pound', skill: 'Paying with the next pound', kind: 'next', noJump: true, encompasses: ['whole-pounds', 'enough'],
      intro: 'Count the pounds, then give one more. You get change.',
      show: [{ t: 'tag', price: 240, item: 'bread', part: 'pence', say: 'This costs £2 and a bit more.' }, { t: 'reach', c: [100, 100], price: 240, say: '£2 is not enough.' }, { t: 'reach', c: [100, 100, 100], price: 240, say: 'So I give one more pound. £3 is enough, and the shop gives me change.' }],
      steps: [{ note: 'up to £4, places shown', slots: true, lo: 1, hi: 3, tray: [100] }, { note: 'up to £6', lo: 2, hi: 5, tray: [100] }, { note: 'up to £10', lo: 3, hi: 9, tray: [100] }] },
    { id: 'note-enough', name: 'Which note is enough?', skill: 'Choosing a note', kind: 'find', sidetrackable: true, noJump: true,
      intro: 'Give a note that is more than the price. You get change.',
      show: [{ t: 'reach', c: [500], price: 640, say: 'This costs more than £5. A £5 note is not enough.' }, { t: 'reach', c: [1000], price: 640, say: 'A £10 note is enough.' }],
      steps: [{ note: '£5 or £10, whole pounds', pool: [500, 1000], n: 2, cover: true, by: 100 }, { note: '£5, £10 or £20', pool: [500, 1000, 2000], n: 3, cover: true, by: 50 }, { note: 'the £50 as well', pool: [500, 1000, 2000, 5000], n: 4, cover: true, by: 5 }] },
    /* ---- Main path 3. Pay in a shop ---- */
    { id: 'price-tags', name: 'Read the price tag', skill: 'Reading £ and p', kind: 'pay', noJump: true, sidetrackable: true,
      intro: 'Before the dot is pounds. After the dot is pence.',
      show: [{ t: 'tag', price: 250, item: 'notebook', part: 'pounds', say: 'Before the dot: 2 pounds.' }, { t: 'tag', price: 250, item: 'notebook', part: 'pence', say: 'After the dot: 50 pence.' }, { t: 'tag', price: 205, item: 'notebook', part: 'pence', say: 'Zero five is only 5 pence.' }],
      steps: [{ note: 'like £2.50: one coin for each part', list: [110, 120, 150, 210, 220, 250], tray: [10, 20, 50, 100, 200], total: true, parts: true }, { note: 'like £2.05: look out for the zero', list: [101, 102, 105, 201, 202, 205, 220, 150], tray: [1, 2, 5, 10, 20, 50, 100, 200], total: true, parts: true }, { note: 'up to £7.50, with a £5 note', list: [320, 350, 305, 520, 550, 505, 610, 650, 720, 750], tray: [5, 10, 20, 50, 100, 200, 500], total: true, parts: true }] },
    { id: 'basket', name: 'Pay for your basket', skill: 'Paying for a basket', kind: 'till', noJump: true, encompasses: ['next-pound'],
      intro: 'The till adds the prices for you. Look at the total, then pay.',
      show: [{ t: 'receipt', prices: [120, 250], items: ['apple', 'milk'], upto: 1, say: 'I scan my things. Each price goes on the list.' }, { t: 'receipt', prices: [120, 250], items: ['apple', 'milk'], say: 'The till adds them up. I look at the total.' }],
      steps: [{ note: '2 things, pay with pounds', n: 2, lo: 70, hi: 330, by: 10, max: 650 }, { note: '2 things, choose a note', n: 2, lo: 150, hi: 900, by: 10, max: 1950, notes: [500, 1000, 2000] }, { note: '3 things, choose a note', n: 3, lo: 100, hi: 1100, by: 5, max: 4900, notes: [1000, 2000, 5000] }] },
    { id: 'budget', name: 'Shop with a budget', skill: 'Keeping to a budget', kind: 'budget', noJump: true,
      intro: 'A budget is the most you can spend.',
      show: [{ t: 'budget', max: 500, prices: [200, 150], say: 'I have £5. £2 and £1.50 is £3.50. That is fine.' }],
      steps: [{ note: 'choose 2, till shown', max: [500], need: 2, by: 50, till: true }, { note: 'choose 3, till shown', max: [1000], need: 3, by: 50, till: true }, { note: 'choose 3, prices like £2.85', max: [1000, 1500], need: 3, by: 5, till: true }] },
    { id: 'best-buy', name: 'Which is the better buy?', skill: 'Better value', kind: 'deal', gateNeed: 9, noJump: true, sidetrackable: true,
      intro: 'The shelf label tells you the price for just one. The lower one is better value.',
      show: [{ t: 'deal', n: 2, price: 200, item: 'apple', say: 'Two apples for £2. The label says £1 each.' }],
      steps: [{ note: 'packs of 2', packs: [2], unit: [40, 200], by: 10 }, { note: 'packs of 2, 5 and 10', packs: [2, 5, 10], unit: [20, 150], by: 10 }, { note: 'two packs to compare', packs: [2, 4, 5, 10], unit: [20, 150], by: 5, both: true }] },
    /* ---- Main path 4. Money you can't see. One idea all the way: the bank is a see-through jar, and its coins fade until only the number is left (see: 0 coins, 1 faint, 2 only the number) ---- */
    { id: 'bank-in', name: 'Into the bank', skill: 'Money in the bank', kind: 'bankin', noJump: true, sidetrackable: true,
      intro: 'Put money in the bank and it turns into a number. It is still yours.',
      show: [{ t: 'jar', from: 300, see: 0, say: 'This is my bank. The number says how much is in it.' }, { t: 'jar', from: 300, see: 2, say: 'Now I can’t see the coins. The number is still there, so my money is still there.' }],
      steps: [{ note: 'the coins can be seen', see: 0, start: [0, 3], put: [2, 4] }, { note: 'the coins are faint', see: 1, start: [1, 4], put: [2, 4] }, { note: 'only the number', see: 2, start: [2, 5], put: [2, 4] }] },
    { id: 'card-jar', name: 'What a card does', skill: 'What a bank card does', kind: 'whichjar', noJump: true, sidetrackable: true, encompasses: ['meet-card'],
      intro: 'A bank card has no money inside it. It opens the bank it belongs to.',
      show: [{ t: 'jarpay', from: 500, spend: 200, say: 'I tap my card. The money goes from my bank to the shop.' }],
      steps: [{ note: 'tap, then say whose money paid', tapfirst: true, see: 0, who: ['me'], jars: ['me', 'shop'] }, { note: 'whose card is it?', see: 1, who: ['me', 'adult'], jars: ['me', 'adult'] }, { note: 'three cards, only numbers', see: 2, who: ['me', 'adult', 'sam'], jars: ['me', 'adult', 'sam'] }] },
    { id: 'card', name: 'Pay by card', skill: 'Paying by card', kind: 'card', noJump: true, sidetrackable: true, encompasses: ['card-jar'],
      intro: 'A card spends the real money in your bank. Every tap takes some away.',
      show: [{ t: 'blocks', from: 500, spent: 0, say: 'There is £5 in the bank.' }, { t: 'blocks', from: 500, spent: 200, say: 'I tap and pay £2. That money has gone from the bank.' }],
      steps: [{ note: 'up to £5 in the bank', from: [300, 400, 500] }, { note: 'up to £10 in the bank', from: [700, 800, 900, 1000] }, { note: 'up to £10, the coins are faint', from: [600, 700, 800, 900, 1000], see: 1 }] },
    { id: 'card-no', name: 'When the card says no', skill: 'When a card is declined', kind: 'cardok', noJump: true, sidetrackable: true, gateNeed: 9,
      intro: 'If there is not enough in the bank, the card says no. That is OK.',
      show: [{ t: 'nocard', from: 200, price: 500, say: 'There is not enough in my bank. The card reader says Declined. That means no.' }, { t: 'nocard', from: 200, price: 500, say: 'That is OK. I can put something back, or pay with coins, or ask for help.' }],
      steps: [{ note: 'is there enough? the coins can be seen', small: true, see: 0 }, { note: 'is there enough? only the number', see: 2 }, { note: 'what can he do when it says no?', kind: 'ask', about: 'declined' }] },
    { id: 'card-pin', name: 'My secret number', skill: 'Using a PIN', kind: 'pin', noJump: true, sidetrackable: true,
      intro: 'A PIN is a secret number for your card. Only you know it.',
      show: [{ t: 'slip', say: 'A PIN has four numbers. This is a pretend one, for practice.' }],
      steps: [{ note: 'type it, with the number shown' }, { note: 'the number is covered once he starts', cover: true }, { note: 'who can know it?', kind: 'ask', about: 'secret' }] },
    { id: 'pay-phone', name: 'Pay with a phone or a watch', skill: 'Paying with a phone', kind: 'payway', noJump: true, sidetrackable: true, encompasses: ['card-jar'],
      intro: 'A phone or a watch can have a bank card inside it.',
      show: [{ t: 'phonejar', from: 500, spend: 200, say: 'My card is inside my phone. I tap the phone, and it spends the money in my bank.' }],
      steps: [{ note: 'which thing can pay?' }, { note: 'whose money does it spend?', kind: 'whichjar', see: 2, by: ['phone', 'watch'], who: ['me', 'adult'], jars: ['me', 'adult'] }, { note: 'can he pay here? read the sign', kind: 'ask', about: 'sign' }] },
    { id: 'pay-online', name: 'Buying on a screen', skill: 'Buying online', kind: 'ask', noJump: true, sidetrackable: true,
      intro: 'A button with a price spends real money. Ask a grown-up first.',
      show: [{ t: 'screen', btn: 'Buy £2.99', say: 'This button has a price. If I press it, it spends real money.' }, { t: 'screen', btn: 'Buy £2.99', say: 'So I ask a grown-up first.' }],
      steps: [{ note: 'does this button spend real money?', about: 'button' }, { note: 'what to do first', about: 'first' }, { note: 'one time, or every month?', about: 'often' }] },
    { id: 'bank-check', name: 'Check my money', skill: 'Checking a bank list', kind: 'ask', noJump: true, sidetrackable: true,
      intro: 'The bank keeps a list of everything you buy.',
      show: [{ t: 'banklist', say: 'This is my bank on a phone. The big number is what I have now. The list is what I bought.' }],
      steps: [{ note: 'read the list', about: 'list', n: 2 }, { note: 'a longer list', about: 'list', n: 3 }, { note: 'find the one that is wrong', kind: 'oddline', n: 3 }] },
    /* ---- Main path 5. Money in my life ---- */
    { id: 'life-earn', name: 'Where money comes from', skill: 'Where money comes from', kind: 'inout', noJump: true, sidetrackable: true, gateNeed: 9,
      intro: 'Money comes in, and money goes out.',
      show: [{ t: 'inout', id: 'carwash', from: 200, to: 500, say: 'I wash the car and get £3. Money comes in.' }, { t: 'inout', id: 'ball', from: 500, to: 100, say: 'I buy a ball. Money goes out.' }],
      steps: [{ note: 'his own money', who: 'me', see: 0 }, { note: 'a home’s money', who: 'home', see: 2 }, { note: 'where does money come from?', kind: 'ask', about: 'source' }] },
    { id: 'life-save', name: 'Save for something', skill: 'Saving up', kind: 'save', noJump: true, sidetrackable: true,
      intro: 'Some things cost a lot. Save a little each week, and wait.',
      show: [{ t: 'savepic', id: 'kite', price: 400, from: 200, say: 'I want the kite. I do not have enough yet, so I save.' }],
      steps: [{ note: 'save £1 a week, up to £5', price: [300, 400, 500], from: [0, 1] }, { note: 'save £1 a week, up to £8', price: [600, 700, 800], from: [2, 4] }, { note: 'can he buy it yet? only the number', kind: 'yet' }] },
    { id: 'life-needs', name: 'Needs and wants', skill: 'Needs and wants', kind: 'ask', noJump: true, sidetrackable: true, gateNeed: 9,
      intro: 'Some things we need. Some things are just nice to have.',
      show: [{ t: 'thing', id: 'coat', say: 'We need a coat when it is cold. That is a need.' }, { t: 'thing', id: 'kite', say: 'A kite is fun. It is nice to have. That is a want.' }],
      steps: [{ note: 'one thing: need or want?', about: 'needs' }, { note: 'which one do we need?', kind: 'payway', need: 2 }, { note: 'three things, one need', kind: 'payway', need: 3 }] },
    { id: 'life-bills', name: 'Bills for the home', skill: 'Bills', kind: 'ask', noJump: true, sidetrackable: true,
      intro: 'A home costs money every month. That is what a bill is.',
      show: [{ t: 'letter', name: 'Electricity', id: 'bulb', price: 7000, say: 'This is a bill. It pays for the lights and the plugs at home.' }],
      steps: [{ note: 'what is this bill for?', about: 'billfor' }, { note: 'what to pay first', about: 'billfirst' }, { note: 'pay it, then see if there is enough for something else', kind: 'bill' }] },
    { id: 'life-tricks', name: 'Is it a trick?', skill: 'Spotting money tricks', kind: 'ask', noJump: true, sidetrackable: true, gateNeed: 9,
      intro: 'Some messages are tricks to take your money. Stop, and show a grown-up.',
      show: [{ t: 'phone', says: 'You won £1000! Send your card number now!', say: 'This message wants my card number. It is a trick.' }, { t: 'phone', says: 'You won £1000! Send your card number now!', say: 'I do not answer it. I show a grown-up.' }],
      steps: [{ note: 'is this message a trick?', about: 'trick' }, { note: 'what to do about it', about: 'trickdo' }, { note: 'harder ones, mixed', about: 'trick2' }] },
    /* ---- Side path: coin sums, to a pound and past it ---- */
    { id: 'count-same', name: 'Count in 2s, 5s and 10s', skill: 'Counting coins', side: true, kind: 'count', branch: 'coin-count',
      intro: 'Each coin is a jump. Jump and count.',
      show: [{ t: 'track', c: [2, 2, 2], say: 'Each 2p is a jump of 2.', count: true }, { t: 'track', c: [10, 10, 10], say: 'Each 10p is a jump of 10.', count: true }],
      steps: [{ note: 'jumps shown', same: [2, 5, 10], lo: 2, hi: 4, help: 2 }, { note: 'coins only', same: [2, 5, 10], lo: 3, hi: 5, help: 0 }, { note: '20ps too', same: [2, 5, 10, 20], lo: 3, hi: 6, help: 0 }] },
    { id: 'count-small', name: 'Count coins to 20p', skill: 'Counting coins', side: true, kind: 'count', encompasses: ['count-same'],
      intro: 'Start with the biggest coin and count on.',
      show: [{ t: 'track', c: [10, 5, 2], say: 'I start with the biggest coin. Then I count on.', count: true }],
      steps: [{ note: 'up to 10p, jumps shown', pool: [1, 2, 5], lo: 4, hi: 10, max: 3, help: 2 },
              { note: 'up to 20p, coins in order', pool: [1, 2, 5, 10], lo: 8, hi: 20, max: 4, help: 0 },
              { note: 'up to 20p, coins mixed up', pool: [1, 2, 5, 10], lo: 8, hi: 20, max: 5, help: 0, mixed: true }] },
    { id: 'pay-exact', name: 'Pay the price', skill: 'Paying exact amounts', side: true, kind: 'pay', encompasses: ['coin-worth'],
      intro: 'The price tag tells you how much money to give.',
      show: [{ t: 'tag', price: 7, item: 'sticker', say: 'The price tag says 7p.' }, { t: 'track', c: [5, 2], say: 'A 5p and a 2p make 7p.', count: true }],
      steps: [{ note: 'up to 10p, total shown', tray: [1, 2, 5], lo: 3, hi: 10, total: true },
              { note: 'up to 20p, total shown', tray: [1, 2, 5, 10], lo: 6, hi: 20, total: true },
              { note: 'up to 20p, he keeps count', tray: [1, 2, 5, 10], lo: 6, hi: 20 }] },
    { id: 'same-amount', name: 'Make it another way', skill: 'Making the same amount', side: true, kind: 'same', noJump: true,
      intro: 'Different coins can make the same money.',
      show: [{ t: 'track', c: [10], say: 'Here is 10p.' }, { t: 'tracks', a: [10], b: [5, 5], say: 'Two 5ps are the same as one 10p.' }],
      steps: [{ note: '5p and 10p', targets: [5, 10], tray: [1, 2, 5, 10], total: true }, { note: '20p', targets: [10, 20], tray: [2, 5, 10, 20], total: true }, { note: '50p', targets: [20, 50], tray: [5, 10, 20, 50] }] },
    { id: 'make-pound', name: 'Make £1', skill: 'Making £1', side: true, kind: 'pound', noJump: true,
      intro: '100 pennies make one pound.',
      show: [{ t: 'track', c: [100], say: 'One pound is the same as 100p.' }, { t: 'tracks', a: [100], b: [50, 50], say: 'Two 50ps make one pound.' }, { t: 'tracks', a: [100], b: [20, 20, 20, 20, 20], say: 'Five 20ps make one pound.' }],
      steps: [{ note: 'finish it with 10ps and 20ps', start: [[50, 20], [50, 20, 20], [50, 10], [50, 10, 20]], tray: [10, 20], total: true },
              { note: '10p, 20p and 50p', start: [[20], [50], [20, 20], [10, 20], [10]], tray: [10, 20, 50], total: true },
              { note: 'with 5ps, he keeps count', start: [[50, 5], [20, 5], [20, 20, 5], [50, 20, 5]], tray: [5, 10, 20, 50] }] },
    { id: 'count-pound', name: 'Count up to £2', skill: 'Counting to £2', side: true, kind: 'count', encompasses: ['count-small', 'make-pound'], noJump: true,
      intro: 'Remember: 100p is the same as £1.',
      show: [{ t: 'track', c: [50, 20, 10], say: 'I start with the biggest coin. Then I count on.', count: true }, { t: 'track', c: [100, 20, 5], say: 'Pounds first, then the pence.', count: true }],
      steps: [{ note: 'silver coins up to £1', pool: [10, 20, 50], lo: 30, hi: 100, max: 4, help: 2 }, { note: 'up to £1.50', pool: [5, 10, 20, 50, 100], lo: 60, hi: 150, max: 4, help: 0 }, { note: 'up to £2, mixed up', pool: [5, 10, 20, 50, 100], lo: 105, hi: 195, max: 5, help: 0, mixed: true }] },
    { id: 'pay-pound', name: 'Shop up to £2', skill: 'Shopping to £2', side: true, kind: 'pay', encompasses: ['pay-exact'], noJump: true,
      intro: 'Use £1 and pence coins to pay for the item.',
      show: [{ t: 'tag', price: 130, item: 'juice', say: 'This costs one pound and 30p.' }, { t: 'track', c: [100, 20, 10], say: 'One pound, then 30p more.', count: true }],
      steps: [{ note: 'up to 95p', tray: [5, 10, 20, 50], lo: 30, hi: 95, by: 5, total: true }, { note: 'up to £1.50', tray: [5, 10, 20, 50, 100], lo: 105, hi: 150, by: 5, total: true }, { note: 'up to £2, he keeps count', tray: [5, 10, 20, 50, 100], lo: 105, hi: 195, by: 5 }] },
    /* ---- Side path: change, totals and sales ---- */
    { id: 'change', name: 'Give the right change', skill: 'Giving change', side: true, kind: 'change', fluent: true, noJump: true,
      intro: 'Count up from the price to the money you gave.',
      show: [{ t: 'gap', price: 15, paid: 20, say: 'It costs 15p. I gave 20p.' }, { t: 'gap', price: 15, paid: 20, c: [5], say: 'From 15 up to 20 is 5p. That is my change.' }],
      steps: [{ note: 'from 20p, bar shown', paid: [10, 20], tray: [1, 2, 5], by: 1, bar: true, total: true }, { note: 'from 50p or £1, bar shown', paid: [50, 100], tray: [5, 10, 20], by: 5, bar: true, total: true }, { note: 'from £1 or £2, no bar', paid: [100, 200], tray: [5, 10, 20, 50], by: 5 }] },
    { id: 'add-prices', name: 'Add the prices', skill: 'Adding prices', side: true, kind: 'basket', noJump: true,
      intro: 'Add the prices to find the total.',
      show: [{ t: 'basket', prices: [120, 50], say: 'I add the pounds. Then I add the pence.' }],
      steps: [{ note: 'pence stay under £1', n: 2, lo: 100, hi: 350, by: 10, cross: false }, { note: 'pence make another pound', n: 2, lo: 120, hi: 480, by: 10, cross: true }, { note: '3 things', n: 3, lo: 50, hi: 350, by: 10 }] },
    { id: 'change-note', name: 'Change from a note', skill: 'Giving change', side: true, kind: 'change', fluent: true, noJump: true, encompasses: ['change'],
      intro: 'Count up to the next pound first, then count the pounds.',
      show: [{ t: 'gap', price: 380, paid: 500, c: [20], say: 'First I count up to the next pound: 20p.' }, { t: 'gap', price: 380, paid: 500, c: [20, 100], say: 'Then the pounds: one pound more. £1.20 change.' }],
      steps: [{ note: 'from £5, bar shown', paid: [500], tray: [10, 20, 50, 100, 200], by: 10, bar: true, total: true }, { note: 'from £10, bar shown', paid: [1000], tray: [10, 20, 50, 100, 200, 500], by: 10, bar: true, total: true }, { note: 'from £5, £10 or £20, no bar', paid: [500, 1000, 2000], tray: [5, 10, 20, 50, 100, 200, 500, 1000], by: 5 }] },
    { id: 'percent-off', name: 'Money off in a sale', skill: 'Money off', side: true, kind: 'off', fluent: true, noJump: true,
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

  /* Whose card, and the name on the bank. */
  var WHO = { me: ['your', 'My bank'], adult: ['a grown-up’s', 'Grown-up’s bank'], sam: ['Sam’s', 'Sam’s bank'], shop: ['the shop’s', 'Shop’s bank'] };
  function bankList(n, r) {
    var used = [], lines = shuffle([['Corner shop', 'milk', 130, 480], ['Bakery', 'bun', 120, 390], ['Toy shop', 'ball', 250, 900], ['Bookshop', 'book', 350, 950], ['Swimming', 'swim', 300, 650], ['Bus', 'bus', 150, 300]], r).slice(0, n).map(function (s) {
      var p; do { p = price(s[2], s[3], 10, r); } while (used.indexOf(p) >= 0); used.push(p); return { shop: s[0], pic: s[1], price: p };
    });
    var left; do { left = price(500, 4000, 10, r); } while (used.indexOf(left) >= 0);
    return { left: left, lines: lines };
  }
  /* What everybody needs, and what is only nice to have (pictures in uk-coins/life-art.js and art.js) */
  var NEEDS = ['coat', 'medicine', 'bed', 'dinner', 'water', 'house'], WANTS = ['kite', 'doughnut', 'gamepad', 'train', 'ball', 'teddy'];
  function need(id, yes) {
    return { q: 'Is this a need or a want?', yes: yes, words: ['A need', 'A want'], pic: { t: 'thing', id: id }, tip: 'Could you be safe and well without it?', why: yes ? 'Yes. We need this to be safe and well.' : 'Yes. It is nice to have, but we can wait for it.' };
  }
  function trick(says, yes, why) { return { q: 'Is this message a trick?', yes: yes, words: ['Yes, a trick', 'No, it is fine'], pic: { t: 'phone', says: says }, tip: 'Does it ask for money, or for something secret?', why: why }; }
  var IN = { me: [['pocket', 'You get £2 pocket money.', 200], ['gift', 'You get £5 for your birthday.', 500], ['carwash', 'You wash the car and get £3.', 300], ['teddy', 'You sell an old toy for £1.', 100]],
    home: [['worker', 'A grown-up goes to work and gets paid £90.', 9000], ['stall', 'They sell cakes at a fair and get £15.', 1500], ['parcel', 'They take something back to the shop. They get £20 back.', 2000]] };
  var OUT = { me: [['ball', 'You buy a ball for £3.', 300], ['doughnut', 'You buy a doughnut for £1.', 100], ['bus', 'You pay £2 for the bus.', 200], ['book', 'You buy a book for £4.', 400]],
    home: [['bulb', 'They pay £70 for the lights at home.', 7000], ['dinner', 'They buy food for £45.', 4500], ['watertap', 'They pay £50 for the water at home.', 5000]] };

  /* Thinking questions: pic = what digital.js draws; yes: true or false, or right / wrong answers. No sums in any of them. */
  var ASK = {
    declined: [
      { q: 'The card says no. What can you do?', right: ['Put something back', 'Pay with coins', 'Ask for help'], wrong: ['Keep on tapping', 'Take it without paying'], pic: { t: 'reader', says: 'Declined' }, tip: 'Stay calm. What would help?', why: 'That is OK. It happens to everyone.' }],
    secret: [
      { q: 'The card reader asks for your PIN. Do you type it?', yes: true, pic: { t: 'reader', says: 'Enter PIN' }, tip: 'You type your PIN on the machine, and nowhere else.', why: 'Yes. This is where your PIN goes.' },
      { q: 'The cash machine asks for your PIN. Do you type it?', yes: true, pic: { t: 'cash', says: 'Enter PIN' }, tip: 'You type your PIN on the machine, and nowhere else.', why: 'Yes. This is where your PIN goes.' },
      { q: 'You type your PIN. Do you cover the keys with your hand?', yes: true, pic: { t: 'cover' }, tip: 'If you cover the keys, nobody can see your PIN.', why: 'Yes. Then nobody can see it.' },
      { q: 'A friend asks for your PIN. Do you tell them?', yes: false, pic: { t: 'person', says: 'What’s your PIN?' }, tip: 'Your PIN is a secret, even from friends.', why: 'No. Your PIN is a secret.' },
      { q: 'Someone phones you and asks for your PIN. Do you tell them?', yes: false, pic: { t: 'phone', says: 'What’s your PIN?', call: true }, tip: 'A real bank never asks for your PIN.', why: 'No. A real bank never asks for your PIN.' },
      { q: 'A message asks for your PIN. Do you send it?', yes: false, pic: { t: 'phone', says: 'Send us your PIN now!' }, tip: 'A real bank never asks for your PIN.', why: 'No. Show the message to a grown-up.' }],
    sign: [
      { q: 'You have a phone that can pay. Can you pay here?', yes: true, pic: { t: 'sign', says: 'Card, phone or watch', has: 'phone' }, tip: 'Read the sign. Does it say phone?', why: 'Yes. The sign says phone.' },
      { q: 'You have a phone that can pay. Can you pay here?', yes: false, pic: { t: 'sign', says: 'Cash only', has: 'phone' }, tip: 'Cash means coins and notes.', why: 'No. Cash only means coins and notes.' },
      { q: 'You have a bank card. Can you pay here?', yes: false, pic: { t: 'sign', says: 'Cash only', has: 'card' }, tip: 'Cash means coins and notes.', why: 'No. Cash only means coins and notes.' },
      { q: 'You have a bank card. Can you pay here?', yes: true, pic: { t: 'sign', says: 'Cards only', has: 'card' }, tip: 'Read the sign. Does it say cards?', why: 'Yes. The sign says cards.' },
      { q: 'You have some coins. Can you pay here?', yes: false, pic: { t: 'sign', says: 'Cards only', has: 'coins' }, tip: 'Cards only means no coins and no notes.', why: 'No. Cards only means no coins and no notes.' },
      { q: 'You have some coins. Can you pay here?', yes: true, pic: { t: 'sign', says: 'Cash only', has: 'coins' }, tip: 'Cash means coins and notes.', why: 'Yes. Coins are cash.' }],
    button: [['Buy £2.99', 1], ['New hat £1.50', 1], ['100 gems £4.99', 1], ['Get it now £0.99', 1], ['Play', 0], ['Next level', 0], ['Try again', 0], ['Free', 0]].map(function (b) {
      return { q: 'Does this button spend real money?', yes: !!b[1], pic: { t: 'screen', btn: b[0] }, tip: 'Look for a price. A price has a £ in it.', why: b[1] ? 'Yes. It has a price, so it spends real money.' : 'No. There is no price on it.' };
    }),
    source: [
      { q: 'A cash machine gives you £10. Where did it come from?', right: 'From your bank', wrong: ['It is free money', 'From the shop'], pic: { t: 'cash', says: '£10' }, tip: 'You put your card in first. What does your card open?', why: 'It was your money, in your bank.' },
      { q: 'You tap your card to pay. Where does the money come from?', right: 'From your bank', wrong: ['From the card reader', 'It is free'], pic: { t: 'reader', says: 'Approved' }, tip: 'What does your card open?', why: 'The card spends the money in your bank.' },
      { q: 'How do many grown-ups get money?', right: 'They work for it', wrong: ['The card makes it', 'The shop gives it away'], pic: { t: 'thing', id: 'worker' }, tip: 'Look at the picture. What is this person doing?', why: 'Many grown-ups go to work, and they get paid.' },
      { q: 'What happens if you spend all your money?', right: 'There is none left', wrong: ['The card makes more', 'You can still buy things'], pic: { t: 'jar', from: 500, spent: 500 }, tip: 'Look at the bank. What is in it?', why: 'When it is gone, you wait until more comes in.' }],
    needs: NEEDS.map(function (id) { return need(id, true); }).concat(WANTS.map(function (id) { return need(id, false); })),
    billfor: [['Electricity', 'bulb', 'The lights', 7000], ['Water', 'watertap', 'The taps and the bath', 5000], ['Internet', 'router', 'Games and films online', 3000], ['Rent', 'house', 'A home to live in', 70000], ['Phone', 'mobile', 'Calls and messages', 1500]].map(function (b, i, all) {
      return { q: 'What does this bill pay for?', right: b[2], wrong: all.filter(function (x) { return x !== b && !(b[0] === 'Phone' && x[0] === 'Internet') && !(b[0] === 'Internet' && x[0] === 'Phone'); }).map(function (x) { return x[2]; }), pic: { t: 'letter', name: b[0], id: b[1], price: b[3] }, tip: 'Look at the picture on the bill.', why: 'Yes. This bill comes every month.' };
    }),
    billfirst: [['Electricity', 'bulb', 'ball', 7000], ['Water', 'watertap', 'kite', 5000], ['Rent', 'house', 'train', 70000], ['Internet', 'router', 'teddy', 3000]].map(function (b) {
      return { q: 'A bill has come. What does the grown-up pay first?', right: 'The bill', wrong: ['The ' + b[2]], pic: { t: 'letter', name: b[0], id: b[1], price: b[3], and: b[2] }, tip: 'Which one does the home need?', why: 'Bills first. Then you see what is left.' };
    }),
    trick: [
      trick('You won £1000! Send your card number now!', true, 'It asks for a card number. That is a trick.'), trick('Send us your PIN to stay safe.', true, 'It asks for your PIN. That is a trick.'),
      trick('Free phone! Just type in your card number.', true, 'It asks for a card number. That is a trick.'), trick('Send me £50 today. Don’t tell anyone.', true, 'It says do not tell. That is a trick.'),
      trick('Swimming is at 4 o’clock today.', false, 'It does not ask for money or secrets.'), trick('Your library book is ready.', false, 'It does not ask for money or secrets.'),
      trick('Dinner is at 6. See you soon!', false, 'It does not ask for money or secrets.'), trick('Happy birthday! Have a lovely day.', false, 'It does not ask for money or secrets.')],
    trickdo: ['You won £1000! Send your card number now!', 'Send us your PIN to stay safe.', 'Free phone! Just type in your card number.', 'Send me £50 today. Don’t tell anyone.'].map(function (m) {
      return { q: 'This is a trick. What do you do?', right: 'Show a grown-up', wrong: ['Send what it asks for', 'Keep it a secret', 'Press the link'], pic: { t: 'phone', says: m }, tip: 'Who can help you?', why: 'Yes. Do not answer it. Show a grown-up.' };
    }),
    trick2: [
      trick('Your parcel is stuck. Pay £2 now with your card.', true, 'It wants you to pay in a hurry. That is a trick.'), trick('Buy me a gift card and send me the code.', true, 'It asks for a gift card. That is a trick.'),
      trick('Free gems! Tell me your password.', true, 'It asks for your password. That is a trick.'), trick('Hurry! Pay in 5 minutes or lose your game.', true, 'It wants you to pay in a hurry. That is a trick.'),
      trick('Your parcel is coming on Tuesday.', false, 'It does not ask for money or secrets.'), trick('The shop closes at 5 o’clock today.', false, 'It does not ask for money or secrets.'),
      trick('Thank you for buying a book. You paid £4.', false, 'It only tells you what you bought.'), trick('Your game has a new level. Have fun!', false, 'It does not ask for money or secrets.')],
    first: ['Buy £2.99', '100 gems £4.99', 'New hat £1.50', 'Buy £9.99'].map(function (b) {
      return { q: 'You want this. What do you do first?', right: 'Ask a grown-up', wrong: ['Press the button', 'Type in a card number', 'Press it lots of times'], pic: { t: 'screen', btn: b }, tip: 'It spends real money. Who can help you decide?', why: 'Yes. Ask first, every time.' };
    }),
    often: ['£3.99', '£5.99', '£8.99'].map(function (p) { return { q: 'How many times will you pay?', right: 'Every month', wrong: ['One time', 'It is free'], pic: { t: 'screen', btn: p + ' every month' }, tip: 'Read all the words on the button.', why: 'Every month means you pay again and again, until you stop it.' }; })
      .concat(['£2.99', '£4.99'].map(function (p) { return { q: 'How many times will you pay?', right: 'One time', wrong: ['Every month', 'It is free'], pic: { t: 'screen', btn: 'Buy ' + p }, tip: 'Read all the words on the button.', why: 'One price, one time.' }; }))
      .concat([{ q: 'How many times will you pay?', right: 'Every month, after 7 days', wrong: ['One time', 'It is always free'], pic: { t: 'screen', btn: 'Free for 7 days, then £4.99 every month' }, tip: 'Read all the words on the button.', why: 'It is only free at the start. Then you pay every month.' }])
  };

  var WISH = ['kite', 'train', 'ball', 'teddy', 'book', 'paints', 'car'];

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
        var g = sp.by || 50, lower = sp.pool.filter(function (v) { return v < c; }), p = price(lower.length ? Math.max.apply(null, lower) + g : 200, c - g, g, r);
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
      return { target: p, answer: p, item: it, price: p, trayCoins: sp.tray, start: [], showTotal: !!sp.total, world: sp.parts ? 'shop' : pick(['shop', 'machine'], r),
        prompt: 'Pay ' + fm(p) + ' for ' + it.name + '.', tip: sp.parts ? 'First the pounds, before the dot. Then the pence, after the dot.' : 'Start with the biggest coin that fits in ' + fm(p) + '.' };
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
    // what he has is always shown as a number too, so this is about "is it enough?", never about adding
    enough: function (sp, r) {
      var yes = rnd(r) < 0.5, cs, have, p, bit = sp.pence ? pick([20, 40, 50, 60, 80, 99], r) : 0;
      if (sp.notes) { cs = pick([[500], [1000], [2000], [500, 200], [1000, 200], [1000, 500], [2000, 500]], r); have = sum(cs); }
      else { var n = int(yes ? Math.max(2, sp.have[0]) : sp.have[0], sp.have[1], r); cs = []; while (cs.length < n) cs.push(100); have = n * 100; }
      if (yes) p = bit ? have - 100 * int(1, Math.min(2, have / 100), r) + bit : have - 100 * int(0, Math.min(2, have / 100 - 1), r);
      else p = have + (bit ? bit + 100 * int(0, 1, r) : 100 * int(1, 2, r));
      return { coins: cs, have: have, price: p, item: itemFor(p, r), answer: yes ? 1 : 0,
        prompt: 'It costs ' + fm(p) + '. Have you got enough?', tip: 'You have ' + fm(have) + '. Is that ' + fm(p) + ' or more?' };
    },
    // whole: a price like £3, one coin for each pound. Otherwise the next pound: count the pounds, then one more.
    next: function (sp, r) {
      var w = int(sp.lo, sp.hi, r), p = w * 100 + (sp.whole ? 0 : pick([20, 35, 40, 50, 60, 75, 80, 99], r)), t = (sp.whole ? w : w + 1) * 100;
      return { target: t, answer: t, price: p, whole: !!sp.whole, slots: !!sp.slots, item: itemFor(p, r), trayCoins: sp.tray, start: [], showTotal: true, world: 'shop',
        prompt: 'It costs ' + fm(p) + (sp.whole ? '. Count out the pounds.' : '. Give the next pound.'), tip: sp.whole ? 'Count one coin for each pound. Stop at ' + fm(p) + '.' : 'Count ' + fm(w * 100) + '. Then give one more pound.' };
    },
    // a bank card, a coin or a note: where does it go?
    place: function (sp, r) {
      var a = pick(sp.places, r), held = { reader: 'card', moneybox: 'coin', till: 'note' }[a], v = held === 'coin' ? pick([10, 20, 50, 100, 200], r) : (held === 'note' ? pick([500, 1000, 2000], r) : 0);
      return { answer: a, held: held, coin: v, places: shuffle(sp.places, r), prompt: 'Where does the ' + held + ' go?',
        tip: held === 'card' ? 'You touch a card on the card reader.' : (held === 'coin' ? 'A coin drops into the slot of the money box.' : 'You give a note to the shop. It goes in the till.') };
    },
    paid: function (sp, r) {
      var k = pick(['Approved', 'Approved', 'Declined', 'Tap card'], r), p = 100 * int(2, 12, r);
      return { screen: k, price: p, answer: k === 'Approved' ? 1 : 0, prompt: 'Look at the card reader. Has it paid?', tip: k === 'Approved' ? 'Approved with a tick means yes, it has paid.' : (k === 'Declined' ? 'Declined with a cross means no. It has not paid.' : 'It is still waiting for the card.') };
    },
    // things from the basket: he scans each one, the till adds them up, he pays the total
    till: function (sp, r) {
      var ps, s, t = 0;
      do { ps = []; for (var i = 0; i < sp.n; i++) ps.push(price(sp.lo, sp.hi, sp.by, r)); s = sum(ps); } while (++t < 300 && (s > sp.max || s < 150 || s % 100 === 0));
      var used = [], its = ps.map(function (p) { var x = itemFor(p, r, used); used.push(x.id); return x; });
      var o = { prices: ps, items: its, price: s, prompt: 'Scan your things.' };
      if (sp.notes) { o.notes = sp.notes; o.answer = sp.notes.filter(function (v) { return v > s; })[0]; o.pay = 'It is ' + fm(s) + ' altogether. Which note is just enough?'; o.tip = 'Find the smallest note that is more than ' + fm(s) + '.'; }
      else { o.target = o.answer = Math.ceil(s / 100) * 100; o.trayCoins = [100]; o.start = []; o.showTotal = true; o.pay = 'It is ' + fm(s) + ' altogether. Give the next pound.'; o.tip = 'Count ' + fm(o.target - 100) + '. Then give one more pound.'; }
      return o;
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
    /* ---- money you can't see (drawn by uk-coins/digital.js) ---- */
    bankin: function (sp, r) {
      var start = int(sp.start[0], sp.start[1], r), put = [], n = int(sp.put[0], sp.put[1], r), i, t, where = rnd(r) < 0.5;
      if (sp.see === 2 && rnd(r) < 0.5) put = [pick([500, 1000], r)]; else for (i = 0; i < n; i++) put.push(100);
      t = start * 100 + sum(put);
      var o = { look: 'digital', from: start * 100, put: put, total: t, see: sp.see, prompt: put[0] > 100 ? 'Put the note in your bank.' : 'Put your coins in the bank.', ask: where ? 'where' : 'much' };
      if (where) { o.then = 'Where is your money now?'; o.answer = 1; o.options = shuffle([[1, 'In the bank'], [2, 'In my purse'], [3, 'It has gone']], r); o.tip = 'Look at the bank. The number is your money.'; }
      else { o.then = 'How much is in your bank now?'; o.answer = t; o.options = shuffle([t].concat(shuffle([t + 100, t - 100, t + 200, sum(put) + 300, t + 500].filter(function (v, k, a) { return v > 0 && v !== t && a.indexOf(v) === k; }), r).slice(0, 2)), r).map(function (v) { return [v, fm(v)]; }); o.tip = 'Read the number on the bank.'; }
      return o;
    },
    // whose bank does this card (or phone, or watch) open?
    whichjar: function (sp, r) {
      var who = pick(sp.who, r), by = sp.by ? pick(sp.by, r) : 'card', p = 100 * int(1, 3, r), much = shuffle([4, 5, 6, 7, 8, 9], r);
      var mine = by === 'card' ? 'This is ' + WHO[who][0] + ' card.' : 'This is ' + WHO[who][0] + ' ' + by + '.';
      return { look: 'digital', by: by, who: who, price: p, item: itemFor(p, r), see: sp.see, tapfirst: !!sp.tapfirst, answer: who,
        jars: (sp.jars.length > 2 || !sp.tapfirst ? shuffle(sp.jars, r) : sp.jars).map(function (id, i) { return { id: id, name: WHO[id][1], amount: much[i] * 100 }; }),
        prompt: sp.tapfirst ? 'Tap the card to pay.' : mine + ' Whose money will it spend?', then: 'Whose money paid?', tip: sp.tapfirst ? 'Look for the bank that has less money now.' : 'A card spends the money of the person it belongs to.' };
    },
    pin: function (sp, r) {
      var d = [], i; while (d.length < 4) { i = int(1, 9, r); if (d.indexOf(i) < 0) d.push(i); }
      return { look: 'digital', pin: d.join(''), cover: !!sp.cover, price: 100 * int(3, 9, r), answer: d.join(''), prompt: 'Type your PIN. Then press OK.', tip: 'Look at your number. Type it one number at a time.' };
    },
    // does this bring money in, or does it take money out? The bank shows it
    inout: function (sp, r) {
      var yes = rnd(r) < 0.5, e = pick((yes ? IN : OUT)[sp.who], r), big = sp.who === 'home', from = 100 * (big ? int(yes ? 10 : e[2] / 100, 150, r) : int(yes ? 1 : e[2] / 100, yes ? 10 - e[2] / 100 : 10, r));
      return { look: 'digital', event: e[0], from: from, to: from + (yes ? e[2] : -e[2]), see: sp.see, bank: sp.who === 'me' ? 'My bank' : 'Bank for the home', answer: yes ? 1 : 0, options: [[1, 'Money comes in'], [0, 'Money goes out']],
        prompt: e[1], tip: 'Is there more money after this, or less?', why: yes ? 'Money comes in. The number goes up.' : 'Money goes out. The number goes down.' };
    },
    // £1 every week until there is enough. No sum: the empty places show how many are still to come
    save: function (sp, r) {
      var p = pick(sp.price, r), from = 100 * int(sp.from[0], sp.from[1], r);
      return { look: 'digital', price: p, from: from, answer: p, item: pick(WISH, r), prompt: 'Save £1 each week. Buy it when you have enough.', tip: 'Put in one pound for each week. Is the number the same as the price?', why: 'You waited, and now it is yours.' };
    },
    yet: function (sp, r) {
      var p = 100 * int(4, 12, r), yes = rnd(r) < 0.5, from = yes ? p + 100 * int(0, 3, r) : p - 100 * int(1, 3, r);
      return { look: 'digital', price: p, from: from, item: pick(WISH, r), answer: yes ? 1 : 0, options: [[1, 'Yes, buy it'], [0, 'Not yet, keep saving']], prompt: 'You are saving for this. Can you buy it yet?', tip: 'Look at the price. Then look at the number on the bank.', why: yes ? 'You have enough. You can buy it.' : 'Not yet. Keep saving.' };
    },
    // the bill is paid first, and then the number on the bank says if there is enough for something else
    bill: function (sp, r) {
      var b = pick([['Electricity', 'bulb', 7000], ['Water', 'watertap', 5000], ['Internet', 'router', 3000], ['Phone', 'mobile', 1500]], r), yes = rnd(r) < 0.5, want = pick([['train', 'train'], ['kite', 'kite'], ['paints', 'paints'], ['book', 'book']], r);
      var p = 500 * int(2, 5, r), left = yes ? p + 500 * int(0, 6, r) : p - 500 * int(1, p / 500 - 1, r);
      return { look: 'digital', bill: b, from: b[2] + left, price: b[2], after: left, want: want[0], wants: p, answer: yes ? 1 : 0, options: [[1, 'Yes, enough'], [0, 'No, not enough']],
        prompt: 'Pay the bill first.', then: 'Now is there enough for the ' + want[1] + '?', tip: 'Look at the price. Then look at the number on the bank.', why: yes ? 'The bill is paid, and there is enough left.' : 'The bill is paid. This can wait until next month.' };
    },
    payway: function (sp, r) {
      if (sp.need) {
        var must = pick(NEEDS, r), some = shuffle([must].concat(shuffle(WANTS, r).slice(0, sp.need - 1)), r);
        return { look: 'digital', ways: some, need: true, answer: some.indexOf(must), prompt: 'You can only pay for one. Which one do you need?', tip: 'Which one keeps you safe and well?', why: 'Needs first. The rest can wait.' };
      }
      var a = pick(['card', 'phone', 'watch'], r), all = shuffle([a].concat(shuffle(['teddy', 'book', 'apple', 'ball', 'pencil', 'socks'], r).slice(0, 2)), r);
      return { look: 'digital', ways: all, way: a, answer: all.indexOf(a), prompt: 'Which one can pay in a shop?', tip: 'You can tap a card, a phone or a watch.' };
    },
    // a picture, a question and two or three answers. The questions are in ASK.
    ask: function (sp, r) {
      if (sp.about === 'list') {
        var l = bankList(sp.n, r), q = pick(l.lines.concat([null]), r), all = l.lines.map(function (x) { return x.price; }).concat(l.left);
        var right = q ? q.price : l.left;
        return { look: 'digital', list: l, pic: { t: 'banklist' }, answer: right, options: shuffle([right].concat(shuffle(all.filter(function (v) { return v !== right; }), r).slice(0, 2)), r).map(function (v) { return [v, fm(v)]; }),
          prompt: q ? 'How much did you spend at the ' + q.shop.toLowerCase() + '?' : 'How much money do you have now?', tip: q ? 'Find the name in the list. Then read across.' : 'The big number at the top is what you have now.' };
      }
      var a = pick(ASK[sp.about], r), opts = a.yes != null ? [[1, a.words ? a.words[0] : 'Yes'], [0, a.words ? a.words[1] : 'No']] : shuffle([[1, pick([].concat(a.right), r)]].concat(shuffle(a.wrong, r).slice(0, 2).map(function (w, i) { return [i + 2, w]; })), r);
      return { look: 'digital', pic: a.pic, answer: a.yes != null ? (a.yes ? 1 : 0) : 1, options: opts, prompt: a.q, tip: a.tip, why: a.why };
    },
    // three things on the bank's list, a receipt for all but one
    oddline: function (sp, r) {
      var l = bankList(sp.n, r), k = int(0, sp.n - 1, r);
      return { look: 'digital', list: l, answer: k, receipts: shuffle(l.lines.filter(function (x, i) { return i !== k; }), r), prompt: 'Which one did you not buy?', tip: 'Look for the one that has no receipt.', why: 'Something wrong on the list? Tell a grown-up, and tell the bank.' };
    },
    // the bank is shown as pound coins: a tap takes some away, and he counts what is left
    card: function (sp, r) {
      var from = pick(sp.from, r), p = 100 * int(1, Math.min(6, from / 100 - 1), r), left = from - p;
      return { from: from, see: sp.see || 0, price: p, item: itemFor(p, r), answer: left, choices: shuffle([left].concat(shuffle([left + 100, left - 100, left + 200, left - 200, left + 300, from].filter(function (v, i, a) { return v > 0 && a.indexOf(v) === i; }), r).slice(0, 3)), r),
        prompt: 'It costs ' + fm(p) + '. Tap the card to pay.', then: 'How much is left in the bank?', tip: 'Count the pounds that are still in the bank.' };
    },
    cardok: function (sp, r) {
      var yes = rnd(r) < 0.5, from = pick(sp.small ? [300, 400, 500, 600, 700] : [500, 800, 1000, 1200, 1500, 2000], r), by = sp.small ? 100 : 50, p = yes ? price(200, from - by, by, r) : price(from + by, from + (sp.small ? 400 : 800), by, r);
      return { from: from, see: sp.see, price: p, item: itemFor(p, r), answer: yes ? 1 : 0, prompt: 'It costs ' + fm(p) + '. Is there enough in the bank?', tip: 'There is ' + fm(from) + ' in the bank. Is that ' + fm(p) + ' or more?' };
    },
    deal: function (sp, r) {
      var it = pick(ITEMS.filter(function (i) { return /apple|banana|cookie|pencil|balloon|juice/.test(i.id); }), r), n = pick(sp.packs, r), u = price(sp.unit[0], sp.unit[1], sp.by, r);
      var d = Math.max(sp.by, Math.round(u * 0.25 / sp.by) * sp.by), packBetter = rnd(r) < 0.5, n2 = 1, u2 = packBetter ? u + d : Math.max(sp.by, u - d);
      if (sp.both) { do { n2 = pick(sp.packs, r); } while (n2 === n); }
      if (u2 === u) u2 = u + sp.by;
      var deals = [{ n: n, price: n * u, unit: u }, { n: n2, price: n2 * u2, unit: u2 }];
      if (rnd(r) < 0.5) deals.reverse();
      return { item: it, deals: deals, answer: deals[0].unit < deals[1].unit ? 0 : 1, prompt: 'Which is the better buy?', tip: 'Look at the price for one. Lower is better.' };
    },
    off: function (sp, r) {
      var pc = pick(sp.pct, r), p = price(400, 4000, sp.by, r), cut = p * pc / 100, now = p - cut;
      return { price: p, pct: pc, item: itemFor(p, r), answer: now, choices: choices(now, [cut, p - pc, now + 100, now - 100].filter(function (v) { return v > 0 && v < p; }), 4, r),
        prompt: 'It was ' + fm(p) + '. Now ' + pc + '% off. What do you pay?',
        tip: pc === 50 ? '50% is half.' : (pc === 25 ? '25% is a quarter. Halve it, then halve it again.' : (pc === 10 ? '10% is one tenth. Share it by 10.' : '20% is two tenths. Find 10%, then double it.')) };
    }
  };

  function make(si, step, r) {
    var st = STAGES[Math.max(0, Math.min(STAGES.length - 1, si | 0))], sp = st.steps[Math.max(0, Math.min(st.steps.length - 1, step | 0))];
    var kind = sp.kind || st.kind, it = MAKE[kind](sp, r);
    it.stageId = st.id; it.kind = kind; it.skill = st.skill;
    it.key = JSON.stringify([it.answer, it.coins, it.coin, it.price, it.left, it.start, it.prices, it.other, it.shelf, it.deals, it.screen, it.from, it.put, it.pin, it.ways, it.pic, it.list, it.who, it.options, it.event, it.want]);
    return it;
  }
  /* Grown-up choice: coins and notes that should not appear. A puzzle is made again until it does without them; the few that are about them stay. */
  var hidden = [];
  function hiddenNow() { return hidden.slice(); }
  function hide(list) { hidden = (list || []).slice(); }
  function shows(it) {
    if (it.trayCoins && it.target != null) {
      var fewer = it.trayCoins.filter(function (v) { return hidden.indexOf(v) < 0; }), want = it.target - sum(it.start || []);
      if (fewer.length && sum(fewest(want, fewer)) === want) it.trayCoins = fewer;
    }
    var all = [].concat(it.trayCoins || [], it.coins || [], it.holes || [], it.start || [], it.other || [], it.order || [], it.left || [], it.coin || [], it.paid || []);
    return all.some(function (v) { return hidden.indexOf(v) >= 0; });
  }
  function makeItem(si, step, r) {
    var it = make(si, step, r), n = 0;
    while (hidden.length && shows(it) && ++n < 60) it = make(si, step, r);
    return it;
  }

  var api = { COINS: COINS, NOTES: NOTES, ITEMS: ITEMS, STAGES: STAGES, coinByValue: coinByValue, formatMoney: formatMoney, fewest: fewest, makeItem: makeItem, hide: hide, hidden: hiddenNow, sum: sum, shuffle: shuffle, pick: pick, int: int };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CoinsData = api;
})(typeof window !== 'undefined' ? window : globalThis);
