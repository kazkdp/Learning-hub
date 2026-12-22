/* Calculator Studio – chapter 3: Money & Real Life (ch-money.js). The dot key, money on the screen, the shop, long answers,
   and what a left-over means. No dots here: price tags, a till receipt and whole things (scenes.js).
   How the puzzles are written: puzzles.js. */
(function (root) {
  'use strict';
  const { R, pick, shuffle, chance, D, calc, say, T, K, options, sum, one, pounds, tag } = root.CalcPuzzles;
  const STAGE_LIST = [
    { id: 'point', name: 'The dot key', skill: 'Decimals on a calculator', line: 'After the dot come the parts smaller than one.', noJump: true,
      steps: [{ note: 'halves: 2.5' }, { note: 'any tenths: 1.4' }, { note: 'adding with the dot' }] },
    { id: 'money', name: 'Money on the screen', skill: 'Reading money on the screen', line: '4.5 on the screen means £4.50.', noJump: true, sidetrackable: true,
      steps: [{ note: 'pounds and tens of pence: £2.30' }, { note: 'less than a pound: £0.60' }, { note: 'single pennies: 8p is 0.08, £1.05' }] },
    { id: 'shop', name: 'At the shop', skill: 'Shopping sums', line: 'Add the prices, or work out the change.', noJump: true,
      steps: [{ note: 'two things' }, { note: 'three things' }, { note: 'change from £5, £10 or £20' }] },
    { id: 'round', name: 'Too many digits', skill: 'Rounding money', line: 'Money needs only 2 numbers after the dot. Then look at the next one: 5 or more goes up.', noJump: true, sidetrackable: true,
      steps: [{ note: 'the next digit is small: it stays' }, { note: 'the next digit is 5 or more: it goes up' }, { note: 'mixed, the calculator first' }] },
    { id: 'left', name: 'What’s left over?', skill: 'Left-over parts', line: '3.25 is more than 3. Think about what it means in the story.', noJump: true, sidetrackable: true,
      steps: [{ note: 'sharing food: a half each' }, { note: 'full egg boxes: round down' }, { note: 'cars needed: round up' }] }
  ];
  const GOODS = [['apple', 0.45], ['banana', 0.35], ['juice', 1.2], ['bread', 1.35], ['book', 4.5], ['ball', 3.25], ['pencil', 0.6], ['milk', 1.45], ['hat', 6.5], ['cake', 2.75], ['kite', 5.99], ['cup', 2.4]];

  const MAKE = {
    point(s) {
      const n = s === 0 ? R(1, 5) + 0.5 : R(1, 4) + R(1, 9) / 10;
      if (s < 2) return one('p' + n, Object.assign({ t: 'type', keys: D(n), ask: s === 0 ? 'Press the keys. Don’t miss the dot.' : 'Press this number.', say: 'Press this number. Don’t miss the dot.', tip: 'The . key is next to 0.' }, s === 0 ? { caps: D(n) } : { text: String(n) }), { scene: { type: 'bars' } });
      let a, b; do { a = R(11, 29) / 10; b = R(11, 29) / 10; } while (a % 1 === 0 || b % 1 === 0);
      return one(T(a, '+', b), sum(a, '+', b, { say: 'Press this sum. Don’t miss the dots.', tip: 'Don’t miss the dot in each number.' }), { scene: { type: 'bars' } });
    },
    money(s) {
      if (s === 2 && chance(0.6)) {
        const p = R(1, 9);
        return one('m' + p, { t: 'type', keys: D((p / 100).toFixed(2)), big: p + 'p', ask: 'Type ' + p + 'p in pounds.', say: 'Type this in pounds. Start with zero, dot.', tip: 'Pounds first: 0. Then the dot. Then 0 tens. Then the pennies.' }, { scene: { type: 'receipt', read: p / 100 } });
      }
      const l = s === 1 ? 0 : R(1, 9), t = s === 2 ? 0 : R(1, 9), p = s === 2 ? R(1, 9) : 0, v = Math.round(l * 100 + t * 10 + p) / 100;
      const right = '£' + v.toFixed(2), wrong = s === 0 ? ['£' + l + '.0' + t, '£' + l + t] : s === 1 ? ['£0.0' + t, '£' + t + '.00'] : ['£' + l + '.' + p + '0', '£' + l + p];
      return one('m' + v, Object.assign(options(right, wrong), { ask: 'The screen says ' + v + '. How much money is it?', say: 'How much money is this?', tip: s === 2 ? 'Read it from the dot: 0 tens, then the pennies.' : 'Money has 2 numbers after the dot. Put a 0 on the end.' }), { pre: D(v), scene: { type: 'receipt', read: v } });
    },
    shop(s) {
      if (s === 2) {
        const item = pick(GOODS), note = item[1] < 4.6 ? pick([5, 5, 10, 20]) : pick([10, 20]), v = calc(note, '−', item[1]);
        return one('g' + item[0] + note, { t: 'sum', value: v, op: '−', goods: [item], model: K(note, '−', item[1]), after: 'money', ask: 'You pay with £' + note + '. How much change?', say: 'You pay with ' + note + ' pounds. How much change?', tip: 'Start with £' + note + '. Take away the price.' }, { scene: { type: 'receipt', items: [item], pay: note } });
      }
      const g = shuffle(GOODS).slice(0, s + 2), v = g.reduce((t, x) => calc(t, '+', x[1]), 0), model = [];
      g.forEach((x, i) => { if (i) model.push('+'); model.push(...D(x[1])); }); model.push('=');
      return one('g' + g.map((x) => x[0]).join(''), { t: 'sum', value: v, op: '+', goods: g, model: model, after: 'money', ask: 'How much altogether?', say: 'How much do they cost altogether?', tip: 'Type each price in pounds. 45p is 0.45.' }, { scene: { type: 'receipt', items: g } });
    },
    round(s) {
      let a, b, v, third;
      do { a = R(5, 40); b = pick([3, 6, 7, 9]); v = a / b; third = Math.floor(v * 1000 + 1e-9) % 10; } while (Number.isInteger(Math.round(v * 1e6) / 1e4) || (s === 0 && third > 4) || (s === 1 && third < 5) || v > 19);
      const down = Math.floor(v * 100 + 1e-9) / 100, up = Math.round((down + 0.01) * 100) / 100, right = third >= 5 ? up : down, other = third >= 5 ? down : up;
      const scene = { type: 'penny', v: v }, story = pounds(a) + ' shared between ' + b + ' people.';
      const choose = Object.assign(options('£' + right.toFixed(2), ['£' + other.toFixed(2), '£' + (right * 10).toFixed(2)]), { ask: 'How much is that, to the nearest penny?', tip: 'Look at the ringed number. 5 or more goes up. Less than 5 stays.', scene: scene });
      return s === 2 ? one('o' + a + b, [{ t: 'sum', value: v, words: story, op: '÷', model: K(a, '÷', b), ask: 'Press ' + a + ' ÷ ' + b + '.', say: 'Share the money. Press this sum.', tip: 'The money being shared goes first.' }, choose], { scene: { type: 'receipt', share: [a, b] } }) : one('o' + a + b, choose, { pre: K(a, '÷', b), scene: scene });
    },
    left(s) {
      const b = s === 0 ? 2 : s === 1 ? 6 : pick([4, 5]), q = R(2, s === 0 ? 4 : 3), rem = s === 0 ? 1 : R(1, b - 1), a = b * q + rem;
      let words, ask, right, tip, opt;
      if (s === 0) { words = a + ' pizzas shared between 2 people.'; ask = 'How much does each person get?'; right = q + ' and a half'; tip = '.5 means half of one more.'; opt = options(right, [String(q), (q + 1) + ' and a half']); }
      else if (s === 1) { words = a + ' eggs. Each box holds ' + b + ' eggs.'; ask = 'How many boxes can you fill right up?'; right = q; tip = 'The last box is not full. Does it count?'; opt = options(right, [q + 1, q + 2]); }
      else { words = a + ' children. ' + b + ' can go in each car.'; ask = 'How many cars do they need, so nobody is left behind?'; right = q + 1; tip = 'Somebody is still waiting. Do they need a car too?'; opt = options(right, [q, q + 2]); }
      return one('l' + a + '/' + b + s, [{ t: 'sum', value: a / b, op: '÷', model: K(a, '÷', b), words: words, ask: 'Press ' + a + ' ÷ ' + b + '.', say: words + ' Press ' + say(a, '÷', b) + '.', tip: 'The number being shared goes first.' },
        Object.assign(opt, { words: words, ask: ask, tip: tip })], { scene: { type: ['pizzas', 'eggs', 'cars'][s], a: a, b: b } });
    }
  };
  root.CalcPuzzles.chapters.money = { STAGE_LIST: STAGE_LIST, make: MAKE, title: 'Money & Real Life' };
})(typeof window !== 'undefined' ? window : globalThis);
