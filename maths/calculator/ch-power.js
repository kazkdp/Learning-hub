/* Calculator Studio – chapter 4: Power Keys (ch-power.js). Extra, for later: hidden until a grown-up turns it on
   (Parent Report, "Show or hide games", or the 👪 panel on the app's front page). Below zero, why two calculators can give
   two answers, brackets, squares and roots, and percentages with decimals, which work on every calculator.
   How the puzzles are written: puzzles.js. */
(function (root) {
  'use strict';
  const { R, pick, chance, D, calc, T, K, options, sum, one } = root.CalcPuzzles;
  const STAGE_LIST = [
    { id: 'zero', name: 'Below zero', skill: 'Numbers below zero', line: 'A little − in front means below zero.', noJump: true,
      steps: [{ note: 'it gets colder: 3 − 8' }, { note: 'typing a number below zero with +/−' }, { note: 'say it first: above or below zero?' }] },
    { id: 'order', name: 'The 2 + 3 × 4 test', skill: 'Testing a calculator', line: 'Two calculators can give two answers. Test a new one first.', noJump: true, sidetrackable: true, gateNeed: 9,
      steps: [{ note: 'two calculators side by side' }, { note: 'say what a phone will show' }, { note: 'test a calculator he doesn’t know' }] },
    { id: 'brackets', name: 'Brackets ( )', skill: 'Brackets', line: 'The part inside ( ) is done first.', noJump: true,
      steps: [{ note: 'brackets at the start' }, { note: 'brackets at the end' }, { note: 'put the brackets in' }] },
    { id: 'squares', name: 'Squares and roots', skill: 'Squares and square roots', line: '5² is a square with 5 rows of 5. √ goes back again.', noJump: true,
      steps: [{ note: 'x²' }, { note: '√' }, { note: 'mixed, written' }] },
    { id: 'percent', name: 'Percentages safely', skill: 'Percentages', line: 'The % key is not the same on every calculator. Times always works.', noJump: true,
      steps: [{ note: '10% is × 0.1 and 50% is × 0.5' }, { note: 'other tens: 20% is × 0.2' }, { note: 'money off a price' }] }
  ];
  const PHONE = { mode: 'phone', extra: ['(', ')', 'x²', '√'] };

  const MAKE = {
    zero(s) {
      const a = R(1, 6), b = a + R(1, 6), v = a - b;
      if (s === 0) return one('t' + a + b, sum(a, '−', b, { words: 'It is ' + a + '°. It gets ' + b + '° colder.', text: '', ask: 'How cold is it now? Press the sum.', tip: 'Colder means take away. Start at ' + a + '.', say: 'How cold is it now? Press the sum.' }), { scene: { type: 'line', start: a, cold: true }, sign: true });
      if (s === 1) { const n = R(1, 9); return one('n' + n, { t: 'type', keys: [String(n), '±'], text: '−' + n, ask: 'Make the screen say −' + n + '.', say: 'Make this number. It is below zero.', tip: 'Press the number first. Then +/−.' }, { scene: { type: 'line' }, sign: true }); }
      const below = chance(0.5), c = below ? b : R(1, Math.max(1, a - 1)), a2 = a === 1 && !below ? 5 : a;
      return one(T(a2, '−', c), [{ t: 'choose', big: T(a2, '−', c), ask: 'Will it be above zero or below zero?', tip: 'You start at ' + a2 + '. Do you take away more than ' + a2 + '?', options: [{ v: 1, h: 'Above zero' }, { v: 0, h: 'Below zero' }], right: calc(a2, '−', c) < 0 ? 1 : 0 }, sum(a2, '−', c, { ask: 'Now check. Press the sum.', say: 'Now check it. Press the sum.' })], { scene: { type: 'line', start: a2 }, sign: true });
    },
    order(s) {
      const a = R(1, 6), b = R(2, 5), c = R(2, 5), first = a + b * c, straight = (a + b) * c, text = a + ' + ' + b + ' × ' + c, keys = [a, '+', b, '×', c, '='].map(String);
      const press = (v, more) => Object.assign({ t: 'sum', value: v, op: true, model: keys, text: text, ask: 'Press this sum.', say: 'Press this sum.', tip: 'Look at the sum again. One key at a time.' }, more);
      const why = b + ' × ' + c + ' first is ' + b * c + '. Then + ' + a + ' is ' + first + '.';
      if (s === 0) return one(text, [press(straight, { ask: 'Press this sum. Watch both calculators.', say: 'Press this sum. Watch both calculators.' }), { t: 'choose', ask: 'Which one did the × part first?', say: 'Which one did the times part first?', tip: why, options: [{ v: 0, h: 'The old one: ' + straight }, { v: 1, h: 'The phone: ' + first }], right: 1 }], { scene: { type: 'twin', live: true } });
      const steps = { scene: { type: 'expr', text: text, hot: b + ' × ' + c, steps: [a + ' + ' + b * c, String(first)] } };
      if (s === 1) return one(text, [Object.assign(options(first, [straight]), { big: text, ask: 'A phone does × first. What will it show?', say: 'A phone does times first. What will it show?', tip: 'Start with ' + b + ' × ' + c + '. Then add ' + a + '.' }), press(first, { ask: 'Now check. This is a phone calculator.', say: 'Now check it. Press the sum.' })], Object.assign({}, PHONE, steps, { skin: 'phone' }));
      const phone = chance(0.5);
      return one(text + phone, [press(phone ? first : straight, { any: true, ask: 'Test this calculator. Press the sum.', say: 'Test this calculator. Press the sum.' }), { t: 'choose', ask: 'It says ' + (phone ? first : straight) + '. How does this one work?', say: 'How does this one work?', tip: why, options: [{ v: 1, h: 'It does × first' }, { v: 0, h: 'It goes left to right' }], right: phone ? 0 : 1 }], { mode: phone ? 'phone' : 'basic', skin: pick(['phone', 'green', 'classic', 'school']), scene: { type: 'expr', text: text, hot: '', steps: [] } });
    },
    brackets(s) {
      let a, b; do { a = R(2, 4); b = R(1, 4); } while (a === b);
      const c = R(2, 5), v = (a + b) * c, inner = ['(', a, '+', b, ')'], end = s === 1;
      const keys = (end ? [c, '×'].concat(inner, '=') : inner.concat('×', c, '=')).map(String), group = '(' + a + ' + ' + b + ')', text = end ? c + ' × ' + group : group + ' × ' + c;
      const scene = { type: 'expr', text: text, hot: group, steps: [end ? c + ' × ' + (a + b) : a + b + ' × ' + c, String(v)] };
      const press = Object.assign({ t: 'sum', value: v, op: true, brackets: true, model: keys, ask: 'Press this sum.', say: 'Press this sum. The brackets are keys too.', tip: 'The brackets are keys too.' }, s === 0 ? { caps: keys } : { text: text });
      if (s < 2) return one(text, press, Object.assign({ scene: scene }, PHONE));
      const bare = a + ' + ' + b + ' × ' + c;
      return one('f' + text, [Object.assign(options(a + ' + ' + b, [b + ' × ' + c]), { big: bare, ask: 'It should make ' + v + '. Which part must be done first?', say: 'Which part must be done first?', tip: a + ' + ' + b + ' is ' + (a + b) + '. ' + b + ' × ' + c + ' is ' + b * c + '. Which one helps to make ' + v + '?' }),
        Object.assign(press, { text: '', ask: 'Now press it, with brackets round ' + a + ' + ' + b + '.', say: 'Now press it. Put brackets round that part.' })], Object.assign({ scene: Object.assign({}, scene, { text: bare, hot: '', first: text }) }, PHONE));
    },
    squares(s) {
      const n = R(2, s === 0 ? 7 : 9), root2 = s === 1 || (s === 2 && chance(0.5)), key = root2 ? '√' : 'x²', keys = root2 ? D(n * n).concat(key) : [String(n), key];
      const more = root2 ? { ask: 'How long is the side of this square?', say: n * n + ' dots make a square. How long is its side?', tip: 'Press the number first. Then √.' } : { ask: n + ' rows of ' + n + '. Press the keys.', say: n + ' squared.', tip: 'Press the number first. Then x².' };
      return one((root2 ? 'q' : 'x') + n, Object.assign({ t: 'sum', value: root2 ? n : n * n, fn: key, model: keys }, more, s < 2 ? { caps: keys } : { text: root2 ? '√' + n * n : n + '²' }), { extra: PHONE.extra });
    },
    percent(s) {
      const p = s === 0 ? pick([10, 50]) : s === 1 ? pick([20, 30, 40, 60, 70, 80, 90]) : pick([10, 20, 30]), a = R(2, 9) * 10, part = calc(a, '×', p / 100), scene = { type: 'percent', a: a, p: p };
      const press = sum(a, '×', p / 100, { text: '', ask: p + '% of ' + a + '. Press the keys.', say: 'Find ' + p + ' percent.', tip: p + '% is ' + p / 100 + '. Start with ' + a + '. Then ×.' });
      if (s === 0) return one('%' + p + a, Object.assign(press, { caps: press.model }), { scene: scene });
      if (s === 1) return one('%' + p + a, [Object.assign(options(String(p / 100), [String(p / 1000), String(p / 10)]), { big: p + '%', ask: 'Which number means ' + p + '%?', say: 'Which number means the same?', tip: '10% is 0.1. So 20% is 0.2.' }), Object.assign(press, { text: T(a, '×', p / 100), ask: 'Now find ' + p + '% of ' + a + '.' })], { scene: scene });
      return one('%o' + p + a, [Object.assign(press, { words: 'A game costs £' + a + '. Today it is ' + p + '% off.', ask: 'First find ' + p + '% of ' + a + '.', say: 'Today it costs less. First find ' + p + ' percent.' }),
        sum(a, '−', part, { words: '£' + a + ', with £' + part + ' off.', text: '', after: 'money', ask: 'What do you pay? Press the sum.', say: 'So what do you pay?', tip: 'Take the £' + part + ' away from £' + a + '.' })], { scene: scene });
    }
  };
  // Ollie's 2 + 3 × 4, and why he doesn't trust the % key
  const DEMO = {
    order() { return one('demo', [{ t: 'sum', value: 20, op: true, model: D('2+3×4='), text: '2 + 3 × 4', ask: 'Press this sum. Watch both calculators.', say: 'Press this sum. Watch both calculators.', tip: 'Look at the sum again. One key at a time.' }, { t: 'choose', ask: 'Which one did the × part first?', say: 'Which one did the times part first?', tip: '3 × 4 first is 12. Then + 2 is 14.', options: [{ v: 0, h: 'The old one: 20' }, { v: 1, h: 'The phone: 14' }], right: 1 }], { scene: { type: 'twin', live: true } }); },
    percent() { const it = MAKE.percent(0); it.phases.unshift({ t: 'show', ask: '40 − 20% on two calculators', scene: { type: 'twin', keys: D('40−20%=') } }); return it; }
  };
  root.CalcPuzzles.chapters.power = { STAGE_LIST: STAGE_LIST, make: MAKE, demo: DEMO, title: 'Power Keys' };
})(typeof window !== 'undefined' ? window : globalThis);
