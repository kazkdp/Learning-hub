/* ============================================================
   Learning Hub – UK Coins & Shopping data, SVG coins & generators
   Pure module (works in browser as window.CoinsData and in Node via require).
   Covers EYFS–Y3 British money: recognising 1p–£2, counting totals,
   building exact amounts in a calm shop tray, and simple change.
   ============================================================ */
(function (root) {
  'use strict';

  function defaultRng() { return Math.random(); }
  function randInt(min, max, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    return min + Math.floor(r() * (max - min + 1));
  }
  function pick(arr, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    return arr[Math.floor(r() * arr.length)];
  }
  function shuffle(arr, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var COINS = [
    { value: 1,   label: '1p',  spoken: 'one penny',    metal: 'bronze',  shape: 'round', size: 54, desc: 'Small round copper coin' },
    { value: 2,   label: '2p',  spoken: 'two pence',    metal: 'bronze',  shape: 'round', size: 64, desc: 'Big round copper coin' },
    { value: 5,   label: '5p',  spoken: 'five pence',   metal: 'silver',  shape: 'round', size: 50, desc: 'Small round silver coin' },
    { value: 10,  label: '10p', spoken: 'ten pence',    metal: 'silver',  shape: 'round', size: 62, desc: 'Big round silver coin' },
    { value: 20,  label: '20p', spoken: 'twenty pence', metal: 'silver',  shape: 'hept',  size: 58, desc: 'Small seven-sided silver coin' },
    { value: 50,  label: '50p', spoken: 'fifty pence',  metal: 'silver',  shape: 'hept',  size: 68, desc: 'Big seven-sided silver coin' },
    { value: 100, label: '£1',  spoken: 'one pound',    metal: 'bi-gold', shape: 'dodec', size: 62, desc: 'Twelve-sided gold and silver coin' },
    { value: 200, label: '£2',  spoken: 'two pounds',   metal: 'bi-gold', shape: 'round', size: 70, desc: 'Large gold-ring and silver coin' }
  ];

  var SHOP_ITEMS = [
    { name: 'an apple',       emoji: '🍎' },
    { name: 'a banana',       emoji: '🍌' },
    { name: 'a pencil',       emoji: '✏️' },
    { name: 'some stickers',  emoji: '⭐' },
    { name: 'an orange',      emoji: '🍊' },
    { name: 'a notebook',     emoji: '📓' },
    { name: 'a paintbrush',   emoji: '🖌️' },
    { name: 'a rubber duck',  emoji: '🦆' },
    { name: 'a bottle',       emoji: '🍼' },
    { name: 'a kite',         emoji: '🪁' },
    { name: 'a magnifying glass', emoji: '🔍' },
    { name: 'a storybook',    emoji: '📘' },
    { name: 'a football',     emoji: '⚽' },
    { name: 'a muffin',       emoji: '🧁' }
  ];

  function coinByValue(v) {
    for (var i = 0; i < COINS.length; i++) if (COINS[i].value === v) return COINS[i];
    return COINS[0];
  }

  function formatMoney(pence) {
    var p = Math.max(0, Math.round(pence));
    if (p < 100) return p + 'p';
    var pounds = Math.floor(p / 100);
    var rem = p % 100;
    if (rem === 0) return '£' + pounds;
    return '£' + pounds + '.' + (rem < 10 ? '0' + rem : String(rem));
  }

  function polygonPoints(sides, cx, cy, r, rotDeg) {
    var pts = [];
    var rot = (rotDeg || -90) * Math.PI / 180;
    for (var i = 0; i < sides; i++) {
      var ang = rot + (i * 2 * Math.PI) / sides;
      pts.push((cx + r * Math.cos(ang)).toFixed(1) + ',' + (cy + r * Math.sin(ang)).toFixed(1));
    }
    return pts.join(' ');
  }

  function coinSVG(value, px) {
    var c = coinByValue(value);
    var size = px || c.size;
    var outerFill, outerStroke, innerFill, textFill;
    if (c.metal === 'bronze') {
      outerFill = '#d68c58'; outerStroke = '#9a5429'; innerFill = '#e2a173'; textFill = '#4a230b';
    } else if (c.metal === 'silver') {
      outerFill = '#d7dee7'; outerStroke = '#7b8a9b'; innerFill = '#eef2f6'; textFill = '#1e293b';
    } else {
      outerFill = '#e6bd4f'; outerStroke = '#9c7316'; innerFill = '#e5eaf0'; textFill = '#1e293b';
    }

    var outerEl, innerEl;
    if (c.shape === 'hept') {
      outerEl = '<polygon points="' + polygonPoints(7, 40, 40, 36, -90) + '" fill="' + outerFill + '" stroke="' + outerStroke + '" stroke-width="3.2" stroke-linejoin="round"/>';
      innerEl = '<polygon points="' + polygonPoints(7, 40, 40, 29, -90) + '" fill="' + innerFill + '" stroke="' + outerStroke + '" stroke-width="1.2" opacity="0.9"/>';
    } else if (c.shape === 'dodec') {
      outerEl = '<polygon points="' + polygonPoints(12, 40, 40, 36, -75) + '" fill="' + outerFill + '" stroke="' + outerStroke + '" stroke-width="3.2" stroke-linejoin="round"/>';
      innerEl = '<circle cx="40" cy="40" r="24" fill="' + innerFill + '" stroke="#94a3b8" stroke-width="1.5"/>';
    } else {
      outerEl = '<circle cx="40" cy="40" r="36" fill="' + outerFill + '" stroke="' + outerStroke + '" stroke-width="3.2"/>';
      innerEl = c.metal === 'bi-gold'
        ? '<circle cx="40" cy="40" r="25" fill="' + innerFill + '" stroke="#94a3b8" stroke-width="1.6"/>'
        : '<circle cx="40" cy="40" r="29" fill="' + innerFill + '" stroke="' + outerStroke + '" stroke-width="1.2" opacity="0.88"/>';
    }

    var fontSize = c.label.length >= 3 ? 20 : 23;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 80 80" class="coin-svg" role="img" aria-label="' + c.label + ' coin">' +
      outerEl + innerEl +
      '<text x="40" y="48" text-anchor="middle" font-size="' + fontSize + '" font-weight="800" fill="' + textFill + '">' + c.label + '</text>' +
    '</svg>';
  }

  /* ---------- Stages (exact IDs match kit/curriculum.js) ---------- */
  var STAGES = [
    {
      id: 'spot-coin',
      name: 'Meet UK coins',
      skill: 'Recognising UK coins',
      kind: 'spot-coin',
      intro: 'Look at the coin colour, shape and number. Which coin is it?',
      effort: 50,
      steps: [
        { note: '1p, 2p, 5p and 10p', pool: [1, 2, 5, 10] },
        { note: 'adding 20p and 50p', pool: [1, 2, 5, 10, 20, 50] },
        { note: 'all UK coins up to £2', pool: [1, 2, 5, 10, 20, 50, 100, 200] }
      ]
    },
    {
      id: 'count-small',
      name: 'Count coins to 20p',
      skill: 'Counting coins',
      kind: 'count-coins',
      intro: 'Start with the biggest coin and count on.',
      effort: 65,
      steps: [
        { note: '1p and 2p coins up to 8p', pool: [1, 2], min: 3, max: 8, maxCoins: 4 },
        { note: '1p, 2p and 5p up to 15p', pool: [1, 2, 5], min: 6, max: 15, maxCoins: 4 },
        { note: 'mixed coins up to 20p', pool: [1, 2, 5, 10], min: 8, max: 20, maxCoins: 4 }
      ]
    },
    {
      id: 'pay-exact',
      name: 'Pay the exact price',
      skill: 'Paying exact amounts',
      kind: 'pay-exact',
      intro: 'Tap coins into the shop tray to match the exact price.',
      effort: 75,
      steps: [
        { note: 'prices 3p to 10p', tray: [1, 2, 5, 10], min: 3, max: 10, step: 1 },
        { note: 'prices 11p to 25p', tray: [1, 2, 5, 10, 20], min: 11, max: 25, step: 1 },
        { note: 'prices 25p to 50p', tray: [1, 2, 5, 10, 20, 50], min: 25, max: 50, step: 5 }
      ]
    },
    {
      id: 'count-pound',
      name: 'Count up to £2',
      skill: 'Counting to £2',
      kind: 'count-coins',
      intro: 'Remember: 100p is the same as £1.',
      noJump: true,
      effort: 80,
      steps: [
        { note: 'silver coins up to £1', pool: [10, 20, 50], min: 30, max: 100, maxCoins: 4 },
        { note: 'mixed coins up to £1.50', pool: [5, 10, 20, 50, 100], min: 60, max: 150, maxCoins: 4 },
        { note: 'pounds and pence up to £2', pool: [5, 10, 20, 50, 100], min: 105, max: 195, maxCoins: 5 }
      ]
    },
    {
      id: 'pay-pound',
      name: 'Shop up to £2',
      skill: 'Shopping to £2',
      kind: 'pay-exact',
      intro: 'Use £1 and pence coins to pay for the item.',
      noJump: true,
      effort: 90,
      steps: [
        { note: 'prices 60p to 95p', tray: [5, 10, 20, 50], min: 60, max: 95, step: 5 },
        { note: 'prices £1.05 to £1.50', tray: [5, 10, 20, 50, 100], min: 105, max: 150, step: 5 },
        { note: 'prices £1.55 to £1.95', tray: [5, 10, 20, 50, 100], min: 155, max: 195, step: 5 }
      ]
    },
    {
      id: 'change',
      name: 'Give the right change',
      skill: 'Giving change',
      kind: 'change',
      intro: 'Count up from the price to the coin paid to find the change.',
      fluent: true,
      noJump: true,
      effort: 100,
      steps: [
        { note: 'change from 20p', paid: 20, prices: [5, 8, 10, 12, 14, 15, 16, 17, 18] },
        { note: 'change from 50p', paid: 50, prices: [10, 15, 20, 25, 30, 35, 40, 45] },
        { note: 'change from £1',  paid: 100, prices: [20, 30, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90] }
      ]
    }
  ];

  function buildCoinHand(pool, minTotal, maxTotal, maxCoins, rng) {
    var sorted = pool.slice().sort(function (a, b) { return b - a; });
    for (var tries = 0; tries < 40; tries++) {
      var count = randInt(2, maxCoins, rng);
      var hand = [];
      var sum = 0;
      for (var i = 0; i < count; i++) {
        var c = pick(sorted, rng);
        hand.push(c);
        sum += c;
      }
      if (sum >= minTotal && sum <= maxTotal) {
        hand.sort(function (a, b) { return b - a; });
        return { coins: hand, total: sum };
      }
    }
    // Deterministic fallback
    var fb = [sorted[0], sorted[sorted.length - 1]];
    return { coins: fb, total: fb[0] + fb[1] };
  }

  function uniqueChoices(answer, candidates, count, rng) {
    var seen = {};
    seen[String(answer)] = true;
    var out = [answer];
    var list = shuffle(candidates, rng);
    for (var i = 0; i < list.length && out.length < count; i++) {
      var v = list[i];
      if (typeof v !== 'number' || v <= 0) continue;
      if (seen[String(v)]) continue;
      seen[String(v)] = true;
      out.push(v);
    }
    var step = answer >= 50 ? 5 : 1;
    var mult = 1;
    while (out.length < count) {
      var cand = answer + step * mult;
      if (cand > 0 && !seen[String(cand)]) { seen[String(cand)] = true; out.push(cand); }
      mult = mult > 0 ? -mult : -mult + 1;
    }
    return shuffle(out, rng);
  }

  function makeItem(stageIndex, stepIndex, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    var st = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex | 0))];
    var sp = st.steps[Math.max(0, Math.min(st.steps.length - 1, stepIndex | 0))];

    if (st.kind === 'spot-coin') {
      var val = pick(sp.pool, r);
      var c = coinByValue(val);
      var choices = uniqueChoices(val, sp.pool, Math.min(4, sp.pool.length), r);
      return {
        stageId: st.id,
        kind: 'spot-coin',
        skill: st.skill,
        effort: st.effort,
        coin: val,
        answer: val,
        choices: choices,
        prompt: 'Which coin is this?',
        tip: 'Look at the coin: ' + c.desc + ' (' + c.label + ').',
        id: 'coin-spot-' + val
      };
    }

    if (st.kind === 'count-coins') {
      var hand = buildCoinHand(sp.pool, sp.min, sp.max, sp.maxCoins, r);
      var gap = hand.total >= 50 ? 10 : 2;
      var cands = [
        hand.total + gap, hand.total - gap,
        hand.total + 5, hand.total - 5,
        hand.total + 1, hand.total - 1,
        hand.total + 20, hand.total - 20
      ].filter(function (v) { return v > 0 && v !== hand.total; });
      return {
        stageId: st.id,
        kind: 'count-coins',
        skill: st.skill,
        effort: st.effort,
        coins: hand.coins,
        answer: hand.total,
        choices: uniqueChoices(hand.total, cands, 4, r),
        prompt: 'How much money is here altogether?',
        tip: 'Count the biggest coin first (' + formatMoney(hand.coins[0]) + '), then add each coin one by one.',
        id: 'coin-cnt-' + hand.coins.join('-')
      };
    }

    if (st.kind === 'pay-exact') {
      var stepsCount = Math.floor((sp.max - sp.min) / sp.step);
      var target = sp.min + randInt(0, stepsCount, r) * sp.step;
      var shopItem = pick(SHOP_ITEMS, r);
      return {
        stageId: st.id,
        kind: 'pay-exact',
        skill: st.skill,
        effort: st.effort,
        item: shopItem,
        target: target,
        answer: target,
        trayCoins: sp.tray.slice(),
        prompt: 'Pay ' + formatMoney(target) + ' for ' + shopItem.name + '.',
        tip: 'Tap the biggest coin that fits under ' + formatMoney(target) + ', then add the rest.',
        id: 'coin-pay-' + target
      };
    }

    // change
    var paid = sp.paid;
    var price = pick(sp.prices, r);
    var change = paid - price;
    var shop = pick(SHOP_ITEMS, r);
    var ccands = [change + 5, change - 5, change + 10, change - 10, change + 2, change - 2, price].filter(function (v) { return v > 0 && v !== change; });
    return {
      stageId: st.id,
      kind: 'change',
      skill: st.skill,
      effort: st.effort,
      item: shop,
      price: price,
      paid: paid,
      answer: change,
      choices: uniqueChoices(change, ccands, 4, r),
      prompt: 'It costs ' + formatMoney(price) + '. You pay with ' + formatMoney(paid) + '. How much change?',
      tip: 'Count up from ' + formatMoney(price) + ' to ' + formatMoney(paid) + '.',
      id: 'coin-chg-' + paid + '-' + price
    };
  }

  var api = {
    COINS: COINS,
    SHOP_ITEMS: SHOP_ITEMS,
    STAGES: STAGES,
    coinByValue: coinByValue,
    formatMoney: formatMoney,
    coinSVG: coinSVG,
    makeItem: makeItem
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CoinsData = api;
})(typeof window !== 'undefined' ? window : globalThis);
