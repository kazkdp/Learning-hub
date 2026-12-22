/* Calculator Studio – chapter 2: Basic Sums & Sense (ch-sums.js). Pressing + − × ÷ cleanly, then looking hard at what the
   screen says. Every puzzle is about working the calculator (copy a sum, watch the dots, catch a slip): the sum is always
   written down for him. How the puzzles are written: puzzles.js. */
(function (root) {
  'use strict';
  const { R, pick, chance, D, calc, say, T, K, options, sum, copy, one, bigSum } = root.CalcPuzzles;
  const STAGE_LIST = [
    { id: 'add', name: 'Add with +', skill: 'Adding on a calculator', line: 'Press the sum. Then = shows how many altogether.', pad: '0123456789C⌫+=',
      steps: [{ note: 'up to 5, the next key glows' }, { note: 'up to 10, key pictures' }, { note: 'up to 18, written as a sum' }] },
    { id: 'take', name: 'Take away with −', skill: 'Taking away on a calculator', line: '− takes dots away. Then = shows how many are left.', pad: '0123456789C⌫+−=',
      steps: [{ note: 'up to 5, the next key glows' }, { note: 'up to 10, key pictures' }, { note: 'up to 20, written as a sum' }] },
    { id: 'times', name: 'Rows with ×', skill: 'Multiplying on a calculator', line: '3 × 4 is 3 rows of 4.', pad: '0123456789C⌫+−×=', noJump: true,
      steps: [{ note: 'up to 5 rows of 5, key pictures' }, { note: 'the same, written as a sum' }, { note: 'bigger × sums to copy' }] },
    { id: 'share', name: 'Share with ÷', skill: 'Dividing on a calculator', line: '12 ÷ 3 shares 12 into 3 cups. The number you share goes first.', pad: '0123456789C⌫+−×÷=', noJump: true,
      steps: [{ note: 'small shares, key pictures' }, { note: 'small shares, written as a sum' }, { note: 'bigger ÷ sums to copy' }] },
    { id: 'fix', name: 'Fix a slip in a sum', skill: 'Fixing a sum', line: '⌫ works in a sum too. Rub out the slip and keep the rest.', pad: '0123456789C⌫+−×÷=', noJump: true, sidetrackable: true,
      steps: [{ note: 'the last digit is wrong' }, { note: 'the wrong sign' }, { note: 'a whole number to rub out' }] },
    { id: 'about', name: 'About how many?', skill: 'Estimating first', line: 'First say about how many. Then let the calculator check.', pad: '0123456789C⌫+−×÷=', noJump: true, sidetrackable: true, gateNeed: 9,
      steps: [{ note: 'answers far apart' }, { note: 'answers closer together' }, { note: 'with × too' }] },
    { id: 'slip', name: 'Can that be right?', skill: 'Spotting a wrong answer', line: 'A calculator only knows the keys you pressed. Does the answer make sense?', pad: '0123456789C⌫+−×÷=', noJump: true, sidetrackable: true, gateNeed: 9,
      steps: [{ note: 'the + was missed: 4 + 5 = 45' }, { note: 'the wrong sign' }, { note: 'a number pressed twice' }] },
    { id: 'back', name: 'Check it backwards', skill: 'Checking with the opposite sum', line: 'Do the opposite. If you get back to the start, it was right.', pad: '0123456789C⌫+−×÷=', noJump: true, sidetrackable: true,
      steps: [{ note: '− checks +' }, { note: '+ checks −' }, { note: '÷ checks ×' }] },
    { id: 'head', name: 'Head or calculator?', skill: 'Choosing head or calculator', line: 'Some sums are quicker in your head. Some need the calculator.', pad: '0123456789C⌫+−×÷=', noJump: true, sidetrackable: true, gateNeed: 9,
      steps: [{ note: 'very easy or very big' }, { note: 'closer: 50 + 50 or 58 + 67' }] },
    { id: 'broken', name: 'Broken key', skill: 'Making numbers another way', line: 'One key is broken. Make the number another way.', pad: '0123456789C⌫+−×÷=', noJump: true, sidetrackable: true,
      steps: [{ note: 'make 3 to 9' }, { note: 'make 11 to 20' }, { note: 'two broken keys' }] }
  ];

  const MAKE = {
    add(s) {
      let a, b;
      if (s === 0) { a = R(1, 4); b = R(1, 5 - a); } else if (s === 1) { a = R(2, 8); b = R(1, 10 - a); } else { a = R(3, 9); b = R(Math.max(2, 9 - a), 9); }
      return one(T(a, '+', b), s < 2 ? copy(a, '+', b, s === 0) : sum(a, '+', b));
    },
    take(s) {
      const a = s === 0 ? R(2, 5) : s === 1 ? R(4, 10) : R(11, 20), b = s === 2 ? R(2, 9) : R(1, a - 1);
      return one(T(a, '−', b), s < 2 ? copy(a, '−', b, s === 0) : sum(a, '−', b));
    },
    times(s) {
      if (s === 2) { const a = R(6, 9), b = R(11, 29); return one(T(a, '×', b), sum(a, '×', b)); }
      const a = R(2, 5), b = R(2, 5), rows = a + ' rows of ' + b + '. ';
      return one(T(a, '×', b), s === 0 ? copy(a, '×', b, false, { ask: rows + 'Press the keys.', say: rows + 'Press ' + say(a, '×', b) + '.' }) : sum(a, '×', b, { ask: rows + 'Press this sum.', say: rows + 'Press ' + say(a, '×', b) + '.' }));
    },
    share(s) {
      const tip = 'The number being shared goes first.';
      if (s === 2) { const b = R(3, 9), a = b * R(11, 24); return one(T(a, '÷', b), sum(a, '÷', b, { tip: tip })); }
      const b = R(2, s === 0 ? 4 : 6), q = R(2, s === 0 ? 4 : 5), a = b * q;
      return one(T(a, '÷', b), s === 0 ? copy(a, '÷', b, false, { ask: 'Share ' + a + ' into ' + b + ' cups. Press the keys.', say: 'Share ' + a + ' into ' + b + ' cups.' }) : sum(a, '÷', b, { tip: tip }));
    },
    fix(s) {
      const op = pick(['+', '−']), q = bigSum(op, false), a = q[0], b = q[2];
      if (s === 1) { const other = op === '+' ? '−' : '+'; return one('x' + a + op + b, sum(a, op, b, { ask: 'The sign is wrong. Fix it, then finish the sum.', say: 'The sign is a slip. Fix it, then finish the sum.', tip: 'Look at the sign. ⌫ rubs it out.' }), { pre: D(a).concat(other), noClear: true }); }
      let x = R(1, 9); if (x === b % 10) x = x % 9 + 1;
      const first = Math.floor(b / 10), slip = s === 0 ? [String(first), String(x)] : [String(first % 9 + 1), String(x)];
      return one('x' + a + op + b + x, sum(a, op, b, s === 0 ? { ask: 'Fix the last number. Then press =.', say: 'The last number is a slip. Fix it, then press equals.', tip: 'Only the last number is wrong. ⌫ rubs it out.' }
        : { ask: 'The second number is wrong. Fix it, then press =.', say: 'The second number is a slip. Fix it, then press equals.', tip: 'Keep pressing ⌫ until the wrong number has gone.' }), { pre: D(a).concat(op, slip), noClear: true });
    },
    about(s) {
      let a, b, op = '+';
      if (s === 2) { a = R(2, 5); b = R(2, 4) * 10 + pick([-1, 1]); op = '×'; } else { a = R(2, 5) * 10 + pick([-2, -1, 1, 2]); b = R(1, 4) * 10 + pick([-1, 1]); }
      const ten = (n) => Math.round(n / 10) * 10, near = op === '+' ? ten(a) + ten(b) : a * ten(b);
      const wrong = s === 1 ? [near + 20, near > 40 ? near - 20 : near + 40] : [near * 10, near > 40 ? Math.max(5, Math.round(near / 100) * 10) : near * 5];
      return one(T(a, op, b), [Object.assign(options(near, wrong, (v) => '<small>about</small> ' + v), { big: T(a, op, b), ask: 'About how many will it be?', tip: op === '+' ? a + ' is nearly ' + ten(a) + '. ' + b + ' is nearly ' + ten(b) + '.' : b + ' is nearly ' + ten(b) + '.' }),
        sum(a, op, b, { ask: 'Now check. Press the sum.', say: 'Now check it. Press the sum.' })]);
    },
    slip(s) {
      let a, op = '+', b, shown, pressed;
      if (s === 0) { if (chance(0.5)) { a = R(3, 9); b = R(2, 9); } else { a = R(11, 29); b = R(2, 9); } shown = Number('' + a + b); pressed = a + '' + b; }
      else if (s === 1) { op = pick(['+', '−']); const q = bigSum(op, null); a = q[0]; b = q[2]; const o2 = op === '+' ? (a > b ? '−' : '×') : '+'; shown = calc(a, o2, b); pressed = T(a, o2, b); }
      else { op = pick(['+', '−']); a = R(21, 69); b = R(3, 9); const twice = op === '+' ? Number('' + b + b) : 0; if (op === '+') { shown = a + twice; pressed = T(a, '+', twice); } else { const a2 = Number(D(a)[0] + a); shown = a2 - b; pressed = T(a2, '−', b); } }
      const right = calc(a, op, b), ok = shown === right || chance(0.42);
      if (ok) shown = right;
      const near = (n) => (n > 10 ? Math.round(n / 10) * 10 : n);
      const why = op === '+' ? 'Adding makes more. Is ' + shown + ' a bit like ' + near(a) + ' and ' + near(b) + ' together?' : 'Taking away makes less than ' + a + '. Is ' + shown + ' about right?';
      const ph = [{ t: 'choose', big: T(a, op, b) + ' = ' + shown, ask: 'Can that be right?', say: 'Can that be right?', tip: why, options: [{ v: 1, h: 'Yes, it makes sense' }, { v: 0, h: 'No, a key slipped' }], right: ok ? 0 : 1, reveal: ok ? '' : pressed }];
      if (!ok) ph.push(sum(a, op, b, { ask: 'Press it again, carefully.', say: 'Press it again, carefully.' }));
      return one('p' + a + op + b + ok, ph, { screen: String(shown) });
    },
    back(s) {
      let a, op, b;
      if (s === 2) { a = R(3, 9); b = R(3, 9); op = '×'; } else { op = s === 0 ? '+' : '−'; const q = bigSum(op, null); a = q[0]; b = q[2]; }
      const inv = { '+': '−', '−': '+', '×': '÷' }[op];
      return one(T(a, op, b), [sum(a, op, b, { ask: 'First press this sum.', say: 'First press this sum.' }),
        { t: 'sum', value: a, op: inv, keep: true, model: [inv].concat(D(b), ['=']), caps: [null].concat(D(b), ['=']), ask: 'Now go back to ' + a + '. Which key does the opposite?', tip: inv === '−' ? '+ put dots in. Which key takes them out?' : inv === '+' ? '− took dots out. Which key puts them back?' : '× made rows. Which key shares them out again?' }]);
    },
    head(s) {
      const easy = chance(0.5); let a, op, b;
      if (easy) { const q = s === 0 ? pick([[2, '+', 3], [5, '+', 5], [10, '+', 5], [6, '−', 1], [8, '+', 2], [9, '−', 9], [7, '+', 0], [4, '+', 1]]) : pick([[50, '+', 50], [20, '+', 30], [100, '−', 1], [40, '+', 7], [10, '×', 3], [60, '−', 10], [25, '+', 25], [99, '+', 1]]); a = q[0]; op = q[1]; b = q[2]; }
      else if (s === 0) { a = R(431, 688); b = R(123, 299); if (a % 10 === 0) a += 7; if (b % 10 === 0) b += 6; op = pick(['+', '−']); }
      else { const q = pick([[58, '+', 67], [83, '−', 47], [17, '×', 6], [76, '+', 48], [94, '−', 38], [23, '×', 7], [89, '+', 56], [91, '÷', 7]]); a = q[0]; op = q[1]; b = q[2]; }
      const r = calc(a, op, b), t = T(a, op, b), less = Math.abs(r - (s ? 10 : 2));
      const first = { t: 'choose', big: t, ask: 'What is quicker, your head or the calculator?', tip: easy ? 'Do you know this one already?' : 'That is a lot to keep in your head.', options: [{ v: 'h', h: 'My head' }, { v: 'c', h: 'The calculator' }], right: easy ? 0 : 1 };
      return one('h' + t, [first, easy ? Object.assign(options(r, [r + 1 + (s ? 9 : 0), less === r ? r + 3 : less]), { big: t, ask: 'Use your head. How many?', say: 'Use your head.', tip: 'Think of the dots.' }) : sum(a, op, b, { ask: 'Now press it.', say: 'Now press it.' })], { look: { quiet: true } });
    },
    broken(s) {
      const n = s === 0 ? R(3, 9) : R(11, 20), digits = D(n).filter((d) => d !== '0'), off = s === 0 ? [String(n)] : [pick(digits)];
      if (s === 2) off.push(pick(D('123456789').filter((d) => off.indexOf(d) < 0)));
      const usable = (k) => D(k).every((d) => off.indexOf(d) < 0), ways = [];
      for (let a = 1; a < n; a++) if (usable(a) && usable(n - a)) ways.push([a, '+', n - a]);
      for (let b = 1; b < 10; b++) if (usable(n + b) && usable(b)) ways.push([n + b, '−', b]);
      if (!ways.length) return MAKE.broken(s);
      const adds = ways.filter((w) => w[1] === '+'), w = pick(adds.length ? adds : ways), keys = off.length > 1 ? 'keys' : 'key';
      return one('b' + n + off.join(''), { t: 'sum', value: n, op: true, model: K(w[0], w[1], w[2]), ask: 'Make ' + n + ' without the broken ' + keys + '. Then press =.', say: 'Make ' + n + ' without the broken ' + keys + '. Then press equals.', tip: 'Press a smaller number. Count the empty rings: how many more?' }, { look: { wells: n }, off: off });
    }
  };
  // Ollie always shows a slip that is wrong, and a sum that is quick in his head
  const DEMO = {
    slip() { return one('demo', [{ t: 'choose', big: '4 + 5 = 45', ask: 'Can that be right?', tip: '', options: [{ v: 1, h: 'Yes, it makes sense' }, { v: 0, h: 'No, a key slipped' }], right: 1, reveal: '45' }, sum(4, '+', 5, { ask: 'Press it again, carefully.' })], { screen: '45' }); }
  };
  root.CalcPuzzles.chapters.sums = { STAGE_LIST: STAGE_LIST, make: MAKE, demo: DEMO, demoSeed: { head: 2 }, title: 'Basic Sums & Sense' };
})(typeof window !== 'undefined' ? window : globalThis);
