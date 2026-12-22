/* Calculator Studio – the lesson plan as code (maths/calculator/stages.js).
   STAGE_LIST: 28 stages in school order, one new idea each, for kit/ladder.js (the ids never change).
   CalcStages.make(id, step) makes one puzzle; CalcStages.demo(id) is the fixed example Ollie plays.

   A puzzle is { key, look, phases: [...] }. A phase is one thing to do:
     { t: 'keys', keys, caps, glow }     press exactly these keys (caps = shown as key pictures, null = a gap to fill)
     { t: 'sum', value, text, model }    get this answer with any sum that works (wrong presses can be rubbed out)
     { t: 'choose', options, right }     pick one of 2–4 cards
   `look` tells the dots what to do: numbers (default), rows, money, rowsOf, wells, groups, mix, percent.
   Tips say where to look; they never give the answer. */
(function (root) {
  'use strict';

  const STAGE_LIST = [
    // A. Meeting the keys
    { id: 'find', name: 'Find the key', skill: 'Finding the keys', line: 'Look at the number. Press the same key.',
      steps: [{ note: 'keys 1 to 5' }, { note: 'keys 0 to 9' }, { note: 'numbers drawn the way a calculator screen draws them' }] },
    { id: 'count', name: 'How many dots?', skill: 'Counting', line: 'Count the dots. Press that number.',
      steps: [{ note: '1 to 5 dots' }, { note: '1 to 9 dots in rows' }, { note: '3 to 9 dots, spread out' }] },
    { id: 'clear', name: 'Clear the screen', skill: 'Clearing the screen', line: 'C makes the screen empty again.',
      steps: [{ note: 'press a number, then C, with the next key glowing' }, { note: 'no glow' }, { note: 'clear an old number, then press a new one' }] },
    { id: 'add', name: 'Add with +', skill: 'Adding on a calculator', line: 'Press the sum. Then = shows how many altogether.',
      steps: [{ note: 'up to 5, the next key glows' }, { note: 'up to 10, key pictures' }, { note: 'up to 10, written as a sum' }, { note: 'up to 18, written as a sum' }] },
    { id: 'take', name: 'Take away with −', skill: 'Taking away on a calculator', line: '− takes dots away. Then = shows how many are left.',
      steps: [{ note: 'up to 5, the next key glows' }, { note: 'up to 9, key pictures' }, { note: 'up to 9, written as a sum' }] },
    { id: 'story', name: 'What happened?', skill: 'Choosing + or −', line: 'Watch the dots. Did more come, or did some go?', noJump: true,
      steps: [{ note: 'only the + or − is missing' }, { note: 'press the whole sum, first number given' }, { note: 'press the whole sum by yourself' }] },
    // B. Bigger numbers and fixing slips
    { id: 'digits', name: 'Two-digit numbers', skill: 'Two-digit numbers', line: 'Press the tens first, then the ones.', noJump: true,
      steps: [{ note: '11 to 19, key pictures' }, { note: 'up to 99, written as a number' }, { note: 'shown as tens and ones, no number to copy' }] },
    { id: 'big', name: 'Bigger sums', skill: 'Bigger sums', line: 'Two-digit sums, one key at a time.',
      steps: [{ note: 'key pictures' }, { note: 'written, no new ten made' }, { note: 'written, a new ten made or a ten opened' }] },
    { id: 'rub', name: 'Rub out a slip', skill: 'Fixing a slip', line: '⌫ rubs out only the last key. You don’t need to start again.', noJump: true, sidetrackable: true,
      steps: [{ note: 'the last digit is wrong' }, { note: 'a three-digit number' }, { note: 'a slip inside a sum' }] },
    { id: 'steps', name: 'Count in steps', skill: 'Counting in steps', line: 'Press = again and again. It adds the same number each time.', noJump: true, sidetrackable: true,
      steps: [{ note: 'twos, fives and tens, key pictures' }, { note: 'stop at the right number' }, { note: 'say what comes next, then check' }] },
    // C. Rows and sharing
    { id: 'times', name: 'Rows with ×', skill: 'Multiplying on a calculator', line: '3 × 4 is 3 rows of 4.', noJump: true,
      steps: [{ note: 'up to 5 rows of 5, key pictures' }, { note: 'written as a sum' }, { note: 'from the picture of the rows' }] },
    { id: 'share', name: 'Share with ÷', skill: 'Dividing on a calculator', line: '12 ÷ 3 shares 12 into 3 fair groups. Press the big number first.', noJump: true,
      steps: [{ note: 'up to 12, key pictures' }, { note: 'written as a sum' }, { note: 'from words: share 12 between 3' }] },
    { id: 'which', name: 'Which key?', skill: 'Choosing + − × ÷', line: 'Work out what is happening. Then choose + − × or ÷.', noJump: true,
      steps: [{ note: '+ − or ×, from the dots' }, { note: 'all four, from the dots' }, { note: 'all four, from a short story' }] },
    // D. Thinking with a calculator
    { id: 'broken', name: 'Broken key', skill: 'Making numbers another way', line: 'One key is broken. Make the number another way.', noJump: true, sidetrackable: true,
      steps: [{ note: 'make 3 to 9' }, { note: 'make 11 to 20' }, { note: 'two broken keys' }] },
    { id: 'about', name: 'About how many?', skill: 'Estimating first', line: 'First say about how many. Then let the calculator check.', noJump: true,
      steps: [{ note: 'answers far apart' }, { note: 'answers closer together' }, { note: 'with × too' }] },
    { id: 'slip', name: 'Can that be right?', skill: 'Spotting a wrong answer', line: 'A calculator only knows the keys you pressed. Does the answer make sense?', noJump: true, sidetrackable: true, gateNeed: 9,
      steps: [{ note: 'very wrong answers' }, { note: 'the wrong + or − key' }, { note: 'a missing or extra digit' }] },
    { id: 'back', name: 'Check it backwards', skill: 'Checking with the opposite sum', line: 'Do the opposite. If you get back to the start, it was right.', noJump: true,
      steps: [{ note: '− checks +' }, { note: '+ checks −' }, { note: '÷ checks ×' }] },
    // E. Parts and money
    { id: 'point', name: 'The dot key', skill: 'Decimals on a calculator', line: 'After the dot come the parts smaller than one.', noJump: true,
      steps: [{ note: 'halves: 2.5' }, { note: 'any tenths' }, { note: 'adding with the dot' }] },
    { id: 'money', name: 'Money on the screen', skill: 'Reading money on the screen', line: '4.5 on the screen means £4.50.', noJump: true,
      steps: [{ note: 'pounds and tens of pence' }, { note: 'less than a pound' }, { note: 'type pence as pounds: 8p is 0.08' }] },
    { id: 'shop', name: 'At the shop', skill: 'Shopping sums', line: 'Add the prices, or work out the change.',
      steps: [{ note: 'two things' }, { note: 'three things' }, { note: 'change from £10 or £20' }] },
    { id: 'left', name: 'What’s left over?', skill: 'Left-over parts', line: '3.25 is more than 3. Think about what it means in the story.', noJump: true,
      steps: [{ note: 'sharing with a half: 2.5 pizzas' }, { note: 'how many full boxes' }, { note: 'how many cars are needed' }] },
    // F. Being in charge of it
    { id: 'head', name: 'Head or calculator?', skill: 'Choosing head or calculator', line: 'Some sums are quicker in your head. Some need the calculator.', noJump: true, sidetrackable: true, gateNeed: 9,
      steps: [{ note: 'very easy or very big' }, { note: 'closer: 50 + 50 or 58 + 67' }] },
    { id: 'zero', name: 'Below zero', skill: 'Numbers below zero', line: 'A little − in front means below zero.', fluent: true,
      steps: [{ note: 'small numbers, press and see' }, { note: 'temperatures' }, { note: 'say it first, then check' }] },
    { id: 'order', name: 'Which part first?', skill: 'Order of operations', line: 'In 2 + 3 × 4, do the × part first.', noJump: true,
      steps: [{ note: 'key pictures, × first' }, { note: 'choose the first part, then press' }, { note: '÷ first too' }] },
    { id: 'brackets', name: 'Brackets', skill: 'Brackets', line: 'The part inside ( ) is done first.', fluent: true,
      steps: [{ note: 'key pictures' }, { note: 'written as a sum' }, { note: 'brackets at the end' }] },
    { id: 'squares', name: 'Squares and roots', skill: 'Squares and square roots', line: '5² is a square with 5 rows of 5. √ goes back again.', noJump: true,
      steps: [{ note: 'x²' }, { note: '√' }, { note: 'mixed, written' }] },
    { id: 'round', name: 'Too many digits', skill: 'Rounding money', line: 'Money needs only 2 numbers after the dot. The next one tells you: 5 or more, go up.', noJump: true,
      steps: [{ note: 'the next digit is small' }, { note: 'the next digit is 5 or more' }, { note: 'mixed, the calculator first' }] },
    { id: 'percent', name: 'The % key', skill: 'Percentages', line: '100% is all of it. 50% is half of it.', fluent: true,
      steps: [{ note: '10% and 50%' }, { note: 'other tens' }, { note: 'money off a price' }] }
  ];

  /* ---------- little helpers ---------- */
  let rnd = Math.random;
  const R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const D = (n) => String(n).split('');                      // 47 → ['4','7'], 2.5 → ['2','.','5']
  const calc = (a, op, b) => root.CalcLogic.sum(a, op, b);
  const WORD = { '+': 'plus', '−': 'take away', '×': 'times', '÷': 'divided by' };
  const say = (a, op, b) => a + ' ' + WORD[op] + ' ' + b;
  const T = (a, op, b) => a + ' ' + op + ' ' + b;
  const K = (a, op, b) => D(a).concat([op], D(b), ['=']);
  const pounds = (n) => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
  const tag = (n) => (n < 1 ? Math.round(n * 100) + 'p' : pounds(n));
  const sayMoney = (n) => { const p = Math.round(n * 100), l = Math.floor(p / 100), q = p % 100; return l && q ? l + ' pounds ' + q : l ? l + (l === 1 ? ' pound' : ' pounds') : q + ' pence'; };
  function options(right, wrong, show) {
    const all = shuffle([right].concat(wrong.filter((x, i, a) => x !== right && a.indexOf(x) === i)));
    return { options: all.map((v) => ({ v: v, h: show ? show(v) : String(v) })), right: all.indexOf(right) };
  }
  const SUM_TIP = 'Look at the sum again. One key at a time.';
  /* A written sum: pressed however he likes, slips and all; = must give the answer. */
  const written = (a, op, b, more) => Object.assign({ t: 'sum', value: calc(a, op, b), text: T(a, op, b), model: K(a, op, b), ask: 'Press this sum.', say: 'Press ' + say(a, op, b) + '. Then equals.', tip: SUM_TIP }, more || {});
  const caps = (keys, more) => Object.assign({ t: 'keys', keys: keys, caps: keys, ask: 'Press the keys in order.', tip: 'Look for the same key.' }, more || {});
  const one = (key, phases, look, more) => Object.assign({ key: key, phases: Array.isArray(phases) ? phases : [phases], look: look || {} }, more || {});

  /* two-digit sums; hard = a new ten is made (or a ten is opened) */
  function bigSum(hard) {
    if (rnd() < 0.55) {
      for (;;) { const a = R(12, 68), b = R(11, 89 - a > 11 ? 99 - a : 12); if (a + b <= 99 && ((a % 10) + (b % 10) > 9) === hard && b % 10 && a % 10) return [a, '+', b]; }
    }
    for (;;) { const a = R(25, 98), b = R(11, a - 4); if ((a % 10 < b % 10) === hard && b % 10 && a % 10) return [a, '−', b]; }
  }

  /* short stories for "Which key?" (step 3) and "What's left over?" */
  const STORIES = {
    '+': [(a, b) => a + ' red cars and ' + b + ' blue cars. How many cars altogether?', (a, b) => a + ' books. Then ' + b + ' more books. How many books now?', (a, b) => a + ' birds in a tree. ' + b + ' more come. How many birds now?'],
    '−': [(a, b) => a + ' cakes. ' + b + ' are eaten. How many cakes are left?', (a, b) => a + ' balloons. ' + b + ' pop. How many balloons are left?', (a, b) => a + ' people on a bus. ' + b + ' get off. How many are still on?'],
    '×': [(a, b) => a + ' bags. ' + b + ' apples in each bag. How many apples?', (a, b) => a + ' boxes. ' + b + ' pencils in each box. How many pencils?', (a, b) => a + ' tables. ' + b + ' chairs at each table. How many chairs?'],
    '÷': [(a, b) => a + ' sweets shared fairly between ' + b + ' children. How many each?', (a, b) => a + ' cards dealt fairly to ' + b + ' players. How many each?', (a, b) => a + ' eggs put equally into ' + b + ' nests. How many in each nest?']
  };
  /* the story numbers come from a short list, so every story can be recorded (see words.js) */
  const STORY_SUMS = { '+': [[3, 2], [6, 3], [5, 7], [8, 6], [9, 4]], '−': [[7, 3], [9, 5], [12, 4], [14, 5], [15, 2]], '×': [[2, 6], [3, 4], [4, 5], [5, 3], [3, 6]], '÷': [[6, 2], [8, 4], [12, 3], [15, 5], [20, 4]] };
  const GOODS = [['apple', 0.45], ['banana', 0.35], ['juice', 1.2], ['bread', 1.35], ['book', 4.5], ['ball', 3.25], ['pencil', 0.6], ['milk', 1.45], ['hat', 6.5], ['cake', 2.75], ['kite', 5.99], ['cup', 2.4]];

  /* ---------- the puzzles ---------- */
  const MAKE = {
    find(s) {
      const n = s === 0 ? R(1, 5) : R(0, 9);
      return one('f' + n, caps([String(n)], { ask: 'Find this key. Press it.', say: 'Find the ' + n + '. Press it.', screen: s === 2, big: true, noGlowTip: true }));
    },
    count(s) {
      const n = s === 0 ? R(1, 5) : s === 1 ? R(2, 9) : R(3, 9);
      return one('c' + n, { t: 'keys', keys: [String(n)], ask: 'How many dots?', say: 'How many dots?', tip: 'Count the dots one at a time.', countTip: true }, { show: n, spread: s === 2 });
    },
    clear(s) {
      const n = R(1, 9); let m = R(1, 9); if (m === n) m = n % 9 + 1;
      if (s < 2) return one('k' + n, caps([String(n), 'C'], { glow: s === 0, ask: s === 0 ? 'Press the glowing key.' : 'Press the number. Then clear it.', say: 'Press ' + n + '. Then press C to clear it.' }));
      return one('k' + n + m, caps(['C', String(m)], { ask: 'Clear the old number. Then press ' + m + '.', say: 'Clear the old number. Then press ' + m + '.', tip: 'C clears the screen.' }), {}, { pre: [String(n)] });
    },
    add(s) {
      let a, b;
      if (s === 0) { a = R(1, 4); b = R(1, 5 - a); } else if (s < 3) { a = R(2, 8); b = R(1, 10 - a); } else { a = R(4, 9); b = R(Math.max(2, 11 - a), 9); }
      return one(T(a, '+', b), s < 2 ? caps(K(a, '+', b), { glow: s === 0, ask: s === 0 ? 'Press the glowing key.' : 'Press the keys in order.', say: 'Press ' + a + ' plus ' + b + '. Then equals.' })
        : { t: 'keys', keys: K(a, '+', b), text: T(a, '+', b), ask: 'Press this sum.', say: 'Press ' + say(a, '+', b) + '. Then equals.', tip: SUM_TIP });
    },
    take(s) {
      const a = s === 0 ? R(2, 5) : R(4, 9), b = R(1, a - 1);
      return one(T(a, '−', b), s < 2 ? caps(K(a, '−', b), { glow: s === 0, ask: s === 0 ? 'Press the glowing key.' : 'Press the keys in order.', say: 'Press ' + say(a, '−', b) + '. Then equals.' })
        : { t: 'keys', keys: K(a, '−', b), text: T(a, '−', b), ask: 'Press this sum.', say: 'Press ' + say(a, '−', b) + '. Then equals.', tip: SUM_TIP });
    },
    story(s) {
      const op = pick(['+', '−']); let a, b;
      if (op === '+') { a = R(2, 6); b = R(1, Math.min(9 - a, 5)); } else { a = R(4, 9); b = R(1, Math.min(a - 1, 5)); }
      const keys = K(a, op, b);
      const c = s === 0 ? [String(a), null, String(b), '='] : s === 1 ? [String(a), null, null, '='] : [null, null, null, '='];
      return one(T(a, op, b), caps(keys, { caps: c, ask: 'What happened? Press the sum.', say: 'What happened to the dots? Press the sum.', tip: 'Did more dots come? That is +. Did some go? That is −.' }), { play: [a, op, b] });
    },
    digits(s) {
      const n = s === 0 ? R(11, 19) : R(2, 9) * 10 + R(1, 9);
      if (s === 0) return one('d' + n, caps(D(n), { say: 'Press ' + n + '. Tens first, then ones.', tip: 'Tens first, then ones.' }));
      if (s === 1) return one('d' + n, { t: 'keys', keys: D(n), text: String(n), ask: 'Press this number.', say: 'Press ' + n + '.', tip: 'Start on the left. Tens first, then ones.' });
      return one('d' + n, { t: 'keys', keys: D(n), ask: 'What number is this? Press it.', say: 'What number is this? Press it.', tip: 'Count the long tens first. Then count the ones.', countTip: true }, { show: n });
    },
    big(s) {
      const q = bigSum(s === 2), a = q[0], op = q[1], b = q[2];
      return one(T(a, op, b), s === 0 ? caps(K(a, op, b), { say: 'Press ' + say(a, op, b) + '. Then equals.' })
        : { t: 'keys', keys: K(a, op, b), text: T(a, op, b), ask: 'Press this sum.', say: 'Press ' + say(a, op, b) + '. Then equals.', tip: SUM_TIP });
    },
    rub(s) {
      const x = R(1, 9); let y = R(1, 9); if (y === x) y = x % 9 + 1;
      const head = s === 1 ? D(R(11, 99)) : D(R(1, 9));
      if (s < 2) {
        const want = head.concat(String(y)).join('');
        return one('r' + want + x, { t: 'keys', keys: ['⌫', String(y)], text: want, ask: 'Make the screen say ' + want + '.', say: 'The last number is a slip. Rub it out, and make ' + want + '.', tip: 'Only the last number is wrong. ⌫ rubs it out.' }, {}, { pre: head.concat(String(x)) });
      }
      const a = R(11, 39), b1 = R(1, 4), want = b1 * 10 + y;
      return one('r' + a + want + x, { t: 'keys', keys: ['⌫', String(y), '='], text: T(a, '+', want), ask: 'Fix the last number. Then press =.', say: 'The sum should be ' + a + ' plus ' + want + '. Fix the last number, then press equals.', tip: 'Only the last number is wrong. ⌫ rubs it out.' }, {}, { pre: D(a).concat(['+'], [String(b1), String(x)]) });
    },
    steps(s) {
      const k = pick(s === 0 ? [2, 5, 10] : [2, 3, 4, 5, 10]), n = R(3, s === 0 ? 5 : 6), eq = Array(n - 1).fill('=');
      const look = { rowsOf: k };
      if (s === 0) return one('s' + k + n, caps(D(k).concat(['+'], D(k), eq), { ask: 'Press the keys. Keep pressing =.', say: 'Press ' + say(k, '+', k) + '. Then keep pressing equals.', countUp: true }), look);
      if (s === 1) return one('s' + k + n, { t: 'keys', keys: D(k).concat(['+'], D(k), eq), text: T(k, '+', k) + ' = = =', ask: 'Count in ' + k + 's. Stop at ' + k * n + '.', say: 'Count in ' + k + 's. Keep pressing equals. Stop at ' + k * n + '.', tip: 'Look at the screen each time you press =.', countUp: true }, look);
      const now = k * (n - 1), next = k * n;
      return one('s' + k + n, [Object.assign({ t: 'choose', ask: 'Counting in ' + k + 's. What comes after ' + now + '?', say: 'Counting in ' + k + 's. What comes next, after ' + now + '?', tip: 'One more row of ' + k + '.' }, options(next, [now + 1, next + k])),
        { t: 'keys', keys: ['='], caps: ['='], ask: 'Now press = to check.', say: 'Now press equals to check.', tip: 'Press =.', countUp: true }], look, { pre: D(k).concat(['+'], D(k), eq.slice(1)) });
    },
    times(s) {
      const a = R(2, 5), b = R(2, s === 0 ? 5 : 6);
      if (s === 0) return one(T(a, '×', b), caps(K(a, '×', b), { say: a + ' rows of ' + b + '. Press ' + say(a, '×', b) + '. Then equals.', ask: a + ' rows of ' + b + '. Press the keys.' }));
      if (s === 1) return one(T(a, '×', b), { t: 'keys', keys: K(a, '×', b), text: T(a, '×', b), ask: a + ' rows of ' + b + '. Press this sum.', say: a + ' rows of ' + b + '. Press ' + say(a, '×', b) + '.', tip: SUM_TIP });
      return one(T(a, '×', b), { t: 'sum', value: a * b, model: K(a, '×', b), needOp: '×', caps: [null, '×', null, '='], ask: 'How many dots? Press rows × dots in a row.', say: 'How many dots? Press how many rows, times how many in a row.', tip: 'Count the rows. Then count the dots in one row.', countTip: true }, { show: [a, b] });
    },
    share(s) {
      const b = R(2, s === 0 ? 4 : 6), q = R(2, s === 0 ? 4 : 6), a = b * q;
      if (s === 0) return one(T(a, '÷', b), caps(K(a, '÷', b), { ask: 'Share ' + a + ' into ' + b + ' groups. Press the keys.', say: 'Share ' + a + ' into ' + b + ' fair groups. Press ' + say(a, '÷', b) + '.' }));
      if (s === 1) return one(T(a, '÷', b), { t: 'keys', keys: K(a, '÷', b), text: T(a, '÷', b), ask: 'Press this sum.', say: 'Press ' + say(a, '÷', b) + '. Then equals.', tip: 'The number being shared goes first.' });
      return one(T(a, '÷', b), { t: 'sum', value: q, model: K(a, '÷', b), needOp: '÷', words: 'Share ' + a + ' dots between ' + b + ' cups.', ask: 'How many in each cup?', say: 'Share ' + a + ' dots between ' + b + ' cups. How many in each cup?', tip: 'The number being shared goes first. Then ÷.' });
    },
    which(s) {
      const op = pick(s === 0 ? ['+', '−', '×'] : ['+', '−', '×', '÷']); let a, b;
      if (op === '+') { a = R(3, 9); b = R(2, 8); if (a === b) b++; } else if (op === '−') { a = R(6, 15); b = R(2, 5); } else if (op === '×') { a = R(2, 5); b = R(3, 6); } else { b = R(2, 5); a = b * R(2, 5); }
      if (s < 2) return one(T(a, op, b), { t: 'sum', value: calc(a, op, b), needOp: op, model: K(a, op, b), caps: D(a).concat([null], D(b), ['=']), ask: 'What are the dots doing? Press the sum.', say: 'What are the dots doing? Press the sum.', tip: 'More come: +. Some go: −. The same rows: ×. Shared out: ÷.' }, { play: [a, op, b] });
      [a, b] = pick(STORY_SUMS[op]);
      const words = pick(STORIES[op])(a, b);
      return one(T(a, op, b), { t: 'sum', value: calc(a, op, b), needOp: op, model: K(a, op, b), words: words, ask: 'Press the sum for this story.', say: words, tip: 'Is it joining, taking away, the same again and again, or sharing?' });
    },
    broken(s) {
      const n = s === 0 ? R(3, 9) : R(11, 20);
      const digits = D(n).filter((d) => d !== '0');
      let off = s === 0 ? [String(n)] : [pick(digits)];
      if (s === 2) off.push(pick(['1', '2', '3', '4', '5', '6', '7', '8', '9'].filter((d) => off.indexOf(d) < 0)));
      const usable = (k) => D(k).every((d) => off.indexOf(d) < 0);
      const ways = [];
      for (let a = 1; a < n; a++) if (usable(a) && usable(n - a)) ways.push([a, '+', n - a]);
      for (let b = 1; b < 10; b++) if (usable(n + b) && usable(b)) ways.push([n + b, '−', b]);
      if (!ways.length) return MAKE.broken(s);
      const adds = ways.filter((w) => w[1] === '+'), w = pick(adds.length ? adds : ways);
      return one('b' + n + off.join(''), { t: 'sum', value: n, needOp: true, model: K(w[0], w[1], w[2]), target: n, ask: 'Make ' + n + ' without the broken ' + (off.length > 1 ? 'keys' : 'key') + '. Then press =.', say: 'Make ' + n + ' without the broken ' + (off.length > 1 ? 'keys' : 'key') + '. Then press equals.', tip: 'Press a smaller number. Count the empty rings: how many more?' }, { wells: n }, { off: off });
    },
    about(s) {
      let a, b, op = '+';
      if (s === 2) { a = R(2, 5); b = R(1, 4) * 10 + pick([-1, 1]); op = '×'; if (b < 9) b = 11; }
      else { a = R(2, 5) * 10 + pick([-2, -1, 1, 2]); b = R(1, 4) * 10 + pick([-1, 1]); }
      const near = op === '+' ? Math.round(a / 10) * 10 + Math.round(b / 10) * 10 : a * Math.round(b / 10) * 10;
      const wrong = s === 1 ? [near + 20, near > 40 ? near - 20 : near + 40] : [near * 10, near > 40 ? Math.max(5, Math.round(near / 100) * 10) : near * 5];
      return one(T(a, op, b), [Object.assign({ t: 'choose', big: T(a, op, b), ask: 'About how many will it be?', say: say(a, op, b) + '. About how many will it be?', tip: op === '+' ? a + ' is nearly ' + Math.round(a / 10) * 10 + '. ' + b + ' is nearly ' + Math.round(b / 10) * 10 + '.' : b + ' is nearly ' + Math.round(b / 10) * 10 + '.' }, options(near, wrong, (v) => '<small>about</small> ' + v)),
        written(a, op, b, { ask: 'Now check. Press the sum.', say: 'Now check it. Press the sum.' })]);
    },
    slip(s) {
      let a, op, b; do { const q = bigSum(false); a = q[0]; op = q[1]; b = q[2]; } while (calc(a, op, b) < 10);
      const right = calc(a, op, b), ok = rnd() < 0.45; let shown = right;
      if (!ok) {
        if (s === 0) shown = op === '+' ? pick([right * 10, Math.floor(a / 10)]) : a * b;
        else if (s === 1) shown = op === '+' ? Math.abs(a - b) || 1 : a + b;
        else shown = op === '+' ? pick([a + Math.floor(b / 10), a * 10 + b]) : pick([a * 10 - b, Math.abs(a - Math.floor(b / 10))]);
        if (Math.abs(shown - right) < 8) shown = right * 10;
      }
      const why = op === '+' ? 'Adding makes more. Is ' + shown + ' a bit like ' + Math.round(a / 10) * 10 + ' and ' + Math.round(b / 10) * 10 + ' together?' : 'Taking away makes less than ' + a + '. Is ' + shown + ' about right?';
      const ph = [{ t: 'choose', big: T(a, op, b) + ' = ' + shown, ask: 'Can that be right?', say: 'The screen says ' + shown + '. Can that be right?', tip: why, options: [{ v: 1, h: 'Yes, it makes sense' }, { v: 0, h: 'No, something slipped' }], right: ok ? 0 : 1 }];
      if (!ok) ph.push(written(a, op, b, { ask: 'Press it again, carefully.', say: 'Press it again, carefully.', fresh: true }));
      return one('p' + a + op + b + ok, ph, {}, { screen: String(shown) });
    },
    back(s) {
      let a, op, b;
      if (s === 2) { a = R(3, 9); b = R(3, 9); op = '×'; } else { do { const q = bigSum(rnd() < 0.5); a = q[0]; op = q[1]; b = q[2]; } while (op !== (s === 0 ? '+' : '−')); }
      const inv = { '+': '−', '−': '+', '×': '÷' }[op], r = calc(a, op, b);
      return one(T(a, op, b), [{ t: 'keys', keys: K(a, op, b), text: T(a, op, b), ask: 'First press this sum.', say: 'First press ' + say(a, op, b) + '.', tip: SUM_TIP },
        { t: 'keys', keys: [inv].concat(D(b), ['=']), caps: [null].concat(D(b), ['=']), goal: a, ask: 'Now go back to ' + a + '. Which key does the opposite?', say: 'Now go back to ' + a + '. Which key does the opposite?', tip: inv === '−' ? '+ put dots in. Which key takes them out?' : inv === '+' ? '− took dots out. Which key puts them back?' : '× made rows. Which key shares them out again?' }]);
    },
    point(s) {
      const n = s === 0 ? R(1, 9) + 0.5 : R(1, 6) + R(1, 9) / 10;
      if (s < 2) return one('p' + n, s === 0 ? caps(D(n), { ask: 'Press the keys. Look at the last dot.', say: 'Press ' + String(n).replace('.', ' point ') + '.', }) : { t: 'keys', keys: D(n), text: String(n), ask: 'Press this number.', say: 'Press ' + String(n).replace('.', ' point ') + '.', tip: 'The . key is next to 0.' });
      let a, b; do { a = R(11, 45) / 10; b = R(11, 45) / 10; } while (a % 1 === 0 || b % 1 === 0);
      return one(T(a, '+', b), written(a, '+', b, { say: 'Press this sum. Don’t miss the dots.', tip: 'Don’t miss the dot in each number.' }));
    },
    money(s) {
      const look = { money: true };
      if (s === 2) {
        const p = rnd() < 0.6 ? R(1, 9) : R(2, 9) * 10 + R(0, 9), v = p / 100;
        return one('m' + p, { t: 'keys', keys: D(v.toFixed(2)), big: p + 'p', ask: 'Type ' + p + 'p in pounds.', say: 'Type ' + p + ' pence in pounds. Start with zero, dot.', tip: p < 10 ? 'Pounds first: 0. Then the dot. Then 0 tens. Then the pennies.' : 'Pounds first: 0. Then the dot. Then the pence.' }, look);
      }
      const l = s === 0 ? R(1, 9) : 0, t = R(1, 9), v = l + t / 10;
      const right = l ? pounds(v) : t * 10 + 'p';
      const opt = l ? options(right, ['£' + l + '.0' + t, '£' + l + t]) : options(right, [t + 'p', '£' + t]);
      return one('m' + v, [Object.assign({ t: 'choose', ask: 'The screen says ' + v + '. How much money is it?', say: 'How much money is this?', tip: 'Count the coins. Each silver coin is 10p.' }, opt)], look, { pre: D(v) });
    },
    shop(s) {
      const g = shuffle(GOODS).slice(0, s === 1 ? 3 : 2), look = { money: true };
      if (s === 2) {
        const item = pick(GOODS), note = item[1] > 9 ? 20 : pick([10, 10, 20]);
        const v = calc(note, '−', item[1]);
        return one('g' + item[0] + note, { t: 'sum', value: v, goods: [item], pay: note, model: K(note, '−', item[1]), after: 'money', ask: 'You pay with £' + note + '. How much change?', say: 'You pay with ' + note + ' pounds. How much change?', tip: 'Start with £' + note + '. Take away the price.' }, look);
      }
      const v = g.reduce((t, x) => calc(t, '+', x[1]), 0), model = [];
      g.forEach((x, i) => { if (i) model.push('+'); model.push(...D(x[1])); }); model.push('=');
      return one('g' + g.map((x) => x[0]).join(''), { t: 'sum', value: v, goods: g, model: model, after: 'money', ask: 'How much altogether?', say: 'How much do they cost altogether?', tip: 'Type each price in pounds. 45p is 0.45.' }, look);
    },
    left(s) {
      const b = s === 0 ? 2 : pick([4, 5]), q = R(2, 5), rem = s === 0 ? 1 : R(1, b - 1), a = b * q + rem, v = a / b;
      let words, ask, right, tip;
      if (s === 0) { words = a + ' pizzas shared between ' + b + ' people.'; ask = 'How much does each person get?'; right = q + ' and a half'; tip = '.5 means half of one more.'; }
      else if (s === 1) { words = a + ' eggs. Each box holds ' + b + ' eggs.'; ask = 'How many boxes can you fill right up?'; right = q; tip = 'The last box is not full. Does it count?'; }
      else { words = a + ' children. ' + b + ' can go in each car.'; ask = 'How many cars do they need, so nobody is left behind?'; right = q + 1; tip = 'Do the last few children need a car too?'; }
      const opt = s === 0 ? options(right, [String(q), (q + 1) + ' and a half']) : options(right, [q + (s === 1 ? 1 : 0), q + 2]);
      return one('l' + a + '/' + b + s, [{ t: 'sum', value: v, model: K(a, '÷', b), needOp: '÷', words: words, ask: 'Press ' + a + ' ÷ ' + b + '.', say: words + ' Press ' + say(a, '÷', b) + '.', tip: 'The number being shared goes first.' },
        Object.assign({ t: 'choose', words: words, ask: ask, say: ask, tip: tip }, opt)], { groups: s > 0 });
    },
    head(s) {
      const easy = rnd() < 0.5; let a, op, b;
      if (easy) { const q = s === 0 ? pick([[2, '+', 3], [5, '+', 5], [10, '+', 4], [6, '−', 1], [8, '+', 2], [9, '−', 9], [7, '+', 0], [4, '+', 1]]) : pick([[50, '+', 50], [20, '+', 30], [100, '−', 1], [40, '+', 7], [10, '×', 3], [60, '−', 10], [25, '+', 25], [99, '+', 1]]); a = q[0]; op = q[1]; b = q[2]; }
      else if (s === 0) { a = R(231, 688); b = R(123, 299); if (a % 10 === 0) a += 7; if (b % 10 === 0) b += 6; op = pick(['+', '−']); if (op === '−' && b >= a) a += 200; }
      else { const q = pick([[58, '+', 67], [83, '−', 47], [17, '×', 6], [76, '+', 48], [94, '−', 38], [23, '×', 7], [89, '+', 56], [91, '÷', 7]]); a = q[0]; op = q[1]; b = q[2]; }
      const r = calc(a, op, b), t = T(a, op, b);
      const first = { t: 'choose', big: t, ask: 'What is quicker for this one?', say: say(a, op, b) + '. What is quicker, your head or the calculator?', tip: easy ? 'Do you know this one already?' : 'That is a lot to keep in your head.', options: [{ v: 'h', h: 'My head' }, { v: 'c', h: 'The calculator' }], right: easy ? 0 : 1 };
      return one('h' + t, [first, easy ? Object.assign({ t: 'choose', big: t, ask: 'Use your head. How many?', say: 'Use your head.', tip: 'Think of the dots.' }, options(r, [r + 1 + (s ? 9 : 0), Math.abs(r - (s ? 10 : 2)) === r ? r + 3 : Math.abs(r - (s ? 10 : 2))])) : written(a, op, b, { ask: 'Now press it.', say: 'Now press it.' })], { quiet: true });
    },
    zero(s) {
      const a = R(1, 6), b = a + R(1, 5), v = a - b, minus = '−' + (b - a);
      if (s === 0) return one(T(a, '−', b), written(a, '−', b, { ask: 'Take away more than you have.', say: 'Press ' + say(a, '−', b) + '. That is more than you have.' }));
      if (s === 1) { const w = 'It is ' + a + '°. It gets ' + b + '° colder.'; return one('t' + a + b, { t: 'sum', value: v, words: w, model: K(a, '−', b), thermo: [a, v], ask: 'How cold is it now? Press the sum.', say: 'It is ' + a + ' degrees. It gets ' + b + ' degrees colder. How cold is it now?', tip: 'Colder means take away. Start at ' + a + '.' }, { quiet: true }); }
      return one(T(a, '−', b) + 's', [Object.assign({ t: 'choose', big: T(a, '−', b), ask: 'What will the screen say?', say: say(a, '−', b) + '. What will the screen say?', tip: 'You take away ' + a + ' and get to 0. How many more to go?' }, options(minus, [String(b - a), '0'])), written(a, '−', b, { ask: 'Now check. Press the sum.', say: 'Now check it. Press the sum.' })]);
    },
    order(s) {
      const div = s === 2 && rnd() < 0.6, op = div ? '÷' : '×'; const c = R(2, 5), q = R(2, 5), b = div ? c * q : R(2, 5), a = R(1, 9);
      const first = calc(b, op, c), v = a + first, text = a + ' + ' + b + ' ' + op + ' ' + c;
      const keys = D(b).concat([op], D(c), ['+'], D(a), ['=']);
      const press = { t: 'sum', value: v, text: text, hot: T(b, op, c), model: keys, ask: 'Press the ' + op + ' part first. Then + ' + a + '.', say: 'Press the ' + (div ? 'divide' : 'times') + ' part first. Then plus ' + a + '.', tip: 'Start with ' + T(b, op, c) + '. Then add ' + a + '.' };
      if (s === 0) return one(text, Object.assign({}, press, { t: 'keys', keys: keys, caps: keys }));
      return one(text, [Object.assign({ t: 'choose', big: text, ask: 'Which part comes first?', say: 'Which part comes first?', tip: '× and ÷ come before + and −.' }, options(T(b, op, c), [T(a, '+', b)])), press]);
    },
    brackets(s) {
      let a, b; do { a = R(2, 4); b = R(1, 4); } while (a === b); const c = R(2, 5), v = (a + b) * c;
      const end = s === 2, inner = ['(', String(a), '+', String(b), ')'], keys = end ? [String(c), '×'].concat(inner, ['=']) : inner.concat(['×', String(c), '=']);
      const text = end ? c + ' × (' + a + ' + ' + b + ')' : '(' + a + ' + ' + b + ') × ' + c, sp = end ? c + ' times, open bracket, ' + a + ' plus ' + b + ', close bracket.' : 'Open bracket, ' + a + ' plus ' + b + ', close bracket, times ' + c + '.';
      return one(text, s === 0 ? caps(keys, { say: sp }) : { t: 'keys', keys: keys, text: text, ask: 'Press this sum.', say: sp, tip: 'The brackets are keys too.' }, { mix: [a, b, c] }, { sci: true });
    },
    squares(s) {
      const n = R(2, s === 0 ? 7 : 9), root2 = s === 1 || (s === 2 && rnd() < 0.5);
      const keys = root2 ? D(n * n).concat('√') : [String(n), 'x²'];
      const more = root2 ? { ask: 'What square does it make?', say: n * n + ' dots make a square. Press ' + n * n + ', then the square root key.', tip: 'Press the number first. Then √.' } : { ask: n + ' rows of ' + n + '.', say: n + ' squared. Press ' + n + ', then the squared key.', tip: 'Press the number first. Then x².' };
      return one((root2 ? 'q' : 'x') + n, s < 2 ? caps(keys, more) : Object.assign({ t: 'keys', keys: keys, text: root2 ? '√' + n * n : n + '²' }, more), {}, { extra: true });
    },
    round(s) {
      let a, b, v, third;
      do { a = R(5, 40); b = pick([3, 6, 7, 9]); v = a / b; third = Math.floor(v * 1000 + 1e-9) % 10; } while (Number.isInteger(v * 100) || (s === 0 && third > 4) || (s === 1 && third < 5) || v > 19);
      const down = Math.floor(v * 100 + 1e-9) / 100, up = Math.round((down + 0.01) * 100) / 100, right = third >= 5 ? up : down, other = third >= 5 ? down : up;
      const show = root.CalcLogic.format(v);
      const w = pounds(a) + ' shared between ' + b + ' people.';
      const choose = Object.assign({ t: 'choose', big: '£' + show.slice(0, show.indexOf('.') + 3) + '<i class="next">' + show.charAt(show.indexOf('.') + 3) + '</i><i class="rest">' + show.slice(show.indexOf('.') + 4) + '</i>', ask: 'How much is that, to the nearest penny?', say: 'How much is that, to the nearest penny?', tip: 'Look at the ringed number. 5 or more goes up. Less than 5 stays.' }, options('£' + right.toFixed(2), ['£' + other.toFixed(2), '£' + (right * 10).toFixed(2)]));
      return s === 2 ? one('o' + a + b, [{ t: 'sum', value: v, words: w, needOp: '÷', model: K(a, '÷', b), ask: 'Press ' + a + ' ÷ ' + b + '.', say: w + ' Press ' + say(a, '÷', b) + '.', tip: 'The money being shared goes first.' }, choose], { quiet: true }) : one('o' + a + b, choose, { quiet: true }, { pre: K(a, '÷', b) });
    },
    percent(s) {
      const p = s === 0 ? pick([10, 50]) : pick([20, 30, 40, 60, 70, 80, 90]), a = R(2, 9) * 10;
      if (s < 2) return one('%' + p + a, { t: 'keys', keys: D(a).concat(['×'], D(p), ['%', '=']), caps: s === 0 ? D(a).concat(['×'], D(p), ['%', '=']) : undefined, text: s === 0 ? undefined : p + '% of ' + a, ask: s === 0 ? p + '% of ' + a + '. Press the keys.' : 'Press the total, × and then the %.', say: p + ' percent of ' + a + '.', tip: 'Start with ' + a + '. Then ×.' }, { percent: [a, p] }, { extra: true });
      const q = pick([10, 20, 30, 50]), cut = a * q / 100;
      return one('%' + q + a, [{ t: 'keys', keys: D(a).concat(['×'], D(q), ['%', '=']), words: 'A game costs £' + a + '. Today it is ' + q + '% off.', ask: 'First find ' + q + '% of ' + a + '.', say: 'A game costs ' + a + ' pounds. Today it is ' + q + ' percent off. First find ' + q + ' percent of ' + a + '.', tip: 'Start with ' + a + '. Then ×.' },
        Object.assign({ t: 'choose', words: '£' + a + ', with £' + cut + ' off.', ask: 'What do you pay?', say: 'So what do you pay?', tip: 'Take the £' + cut + ' away from £' + a + '.' }, options('£' + (a - cut), ['£' + cut, '£' + (a + cut)].concat(cut === a - cut ? ['£' + (a - 1)] : [])))], { percent: [a, q] }, { extra: true });
    }
  };

  /* Ollie's example for each stage: small, easy and always the same (a seeded puzzle at the first step). */
  const DEMO_SEED = { story: 5, which: 8, head: 2, slip: 1 };
  function seeded(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  function demo(id) {
    const keep = rnd; rnd = seeded(DEMO_SEED[id] || 3);
    try { const it = MAKE[id](0); if (id === 'slip') { let n = 1; while (it.phases.length < 2 && n < 40) { rnd = seeded(n++); const t = MAKE[id](0); if (t.phases.length > 1) return t; } } return it; } finally { rnd = keep; }
  }
  let last = '';
  function make(id, step) {
    let it, n = 0;
    do { it = MAKE[id](step); n++; } while (id + it.key === last && n < 12);
    last = id + it.key;
    return it;
  }

  const api = { STAGE_LIST: STAGE_LIST, make: make, demo: demo, setRandom: (f) => { rnd = f; }, pounds: pounds, tag: tag, sayMoney: sayMoney };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CalcStages = api;
})(typeof window !== 'undefined' ? window : globalThis);
