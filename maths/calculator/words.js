/* Calculator Studio – what Ollie says out loud (maths/calculator/words.js).
   The screen shows the whole instruction. Out loud it is short, and never made of numbers we haven't recorded:
     CalcWords.spoken(text)      the words to say for an instruction or a tip ('' = say nothing)
     CalcWords.demo(id, phase, n)  what Ollie says about himself in "Watch me", for part n of the example
     CalcWords.key(k)            the name of a key
   The recorded lines are listed in tools/voice-lines/calculator.json; see VOICE.md for how to record new ones. */
(function (root) {
  'use strict';
  const SHORT = [
    // sums: small ones are read out, bigger ones are there to read
    [/^Press (\d+) (plus|take away|times|divided by) (\d+)\. Then equals\.$/, (m, a, op, b) => (+a < 10 && +b < 10 && (op === 'plus' || op === 'take away') ? m : 'Press this sum. Then equals.')],
    [/^(\d+ rows of \d+)\..*$/, '$1. Press the sum.'],
    [/^Share \d+ into \d+ cups\..*$/, 'Share the dots into the cups.'],
    [/^The last number is a slip\. Rub.*$/, 'The last number is a slip. Rub it out.'],
    [/^Now go back to .*$/, 'Now go back to the start. Which key does the opposite?'],
    [/^(.*(?:holds|shared between|can go in).*\.) Press .*$/, '$1 Press the sum.'],
    // tips
    [/^That made .*$|^That makes .*$/, 'Not that one. Look at the sum again.'],
    [/^.* is nearly .*$/, 'Think of the nearest tens.'],
    [/^Adding makes more\..*$/, 'Adding makes more. Does that look right?'],
    [/^Taking away makes less.*$/, 'Taking away makes less. Does that look right?'],
    [/^Colder means take away\..*$/, 'Colder means take away.'],
    [/^You start at .*$/, 'Do you take away more than you have?'],
    [/^\d+ × \d+ first is .*$|^Start with \d+ × \d+\..*$/, 'Start with the times part. Then add.'],
    [/^\d+ \+ \d+ is \d+\. .*$/, 'Try each part. Which one helps?'],
    [/^\d+% is .*$/, 'Start with the total. Then times.'], [/^10% is 0\.1\..*$/, 'Ten percent is zero point one.'],
    [/^Take the £.*$/, 'Take the money off away from the price.'],
    [/^Start with £(\d+)\..*$/, 'Start with $1 pounds. Take away the price.'],
    [/^Type each price in pounds\..*$/, 'Type each price in pounds.'],
    [/^\.5 means half.*$/, 'Point five means a half.'],
    [/^Pounds first: 0\..*$/, 'Pounds first. Then the dot. Then zero. Then the pennies.'],
    [/^The \. key is next to 0\.$/, 'The dot key is next to zero.'],
    [/^Money has 2 numbers.*$/, 'Money has two numbers after the dot.'], [/^Read it from the dot.*$/, 'Read it from the dot. First the tens, then the pennies.'],
    [/^Look at the ringed number\..*$/, 'Look at the ringed number. Is it 5 or more?'],
    [/^\+ put dots in\..*$/, 'Plus put dots in. Which key takes them out?'],
    [/^− took dots out\..*$/, 'Take away took dots out. Which key puts them back?'],
    [/^× made rows\..*$/, 'Times made rows. Which key shares them out again?'],
    [/^Press the number first\. Then x²\.$/, 'Press the number first. Then the squared key.'],
    [/^Press the number first\. Then √\.$/, 'Press the number first. Then the square root key.'],
    [/^Press the number first\. Then \+\/−\.$/, 'Press the number first. Then plus or minus.'],
    [/^Press the whole sum\..*$/, 'Press the whole sum. Then press equals.'],
    [/^Press a smaller number\..*$/, 'Press a smaller number. Then count the empty rings.'],
    [/^That is £.*$|^That is \d+p\.$/, 'Well done!']
  ];
  function spoken(text) {
    let t = String(text == null ? '' : text).trim();
    for (const r of SHORT) if (r[0].test(t)) { t = t.replace(r[0], r[1]); break; }
    if (/^−?[\d.]+$/.test(t)) {   // an answer: whole numbers up to 100 and a little below zero; others are there to read
      const n = Number(t.replace('−', '-'));
      if (!Number.isInteger(n) || n > 100 || n < -12) return '';
      return n < 0 ? 'Minus ' + -n + '.' : n + '.';
    }
    return t.replace(/^⌫|\. ⌫/g, (m) => m.replace('⌫', 'The rub out key')).replace(/⌫/g, 'the rub out key').replace(/ ?− ?/g, ' take away ').replace(/ ?\+ ?/g, ' plus ').replace(/ ?× ?/g, ' times ').replace(/ ?÷ ?/g, ' divide ').replace(/ ?= ?/g, ' equals ').replace(/ +([.?!,])/g, '$1').trim();
  }

  const KEYS = { 'C': 'Clear.', '⌫': 'Rub out.', '÷': 'Divide.', '×': 'Times.', '−': 'Take away.', '+': 'Plus.', '=': 'Equals.', '.': 'Dot.', 'x²': 'Squared.', '√': 'Square root.', '±': 'Plus or minus.', '%': 'Percent.', '(': 'Open bracket.', ')': 'Close bracket.' };
  const key = (k) => KEYS[k] || k + '.';

  const DEMO = {
    find: ['I look for the same key.'], count: ['I count the dots.'], clear: ['I press a number. Then C clears it.'], rub: ['The last number is wrong. I rub it out.'], digits: ['I start on the left.'],
    add: ['I press one key at a time.'], take: ['I press one key at a time.'], times: ['I press the rows. Then times. Then how many in a row.'], share: ['The big number goes first.'],
    fix: ['The last number is wrong. I rub it out.'], about: ['I think of the nearest tens.', 'Now I check.'], slip: ['That can’t be right. A key slipped.', 'I press it again, carefully.'],
    back: ['First I press the sum.', 'Now I do the opposite, to get back.'], broken: ['That key is broken. I make the number another way.'],
    point: ['I press the dot too.'], money: ['I look at the pounds. Then the pence.'], shop: ['I add the prices.'], round: ['I look at the ringed number. It is less than 5, so it stays.'], left: ['I share them out.', 'Point five means a half.'],
    zero: ['I take away more than I have.'], order: ['I press the same sum on both.', 'Two answers! The phone did the times part first.'], brackets: ['The brackets are keys too.'], squares: ['I press the number. Then the squared key.'],
    percent: ['I press the percent key on two calculators.', 'I press times instead. That always works.']
  };
  function demo(id, ph, n) {
    if (n === 'after') return 'Two answers! So I don’t trust that key.';
    if (id === 'head') return n ? (ph.t === 'choose' ? 'I use my head.' : 'Now I press it.') : (ph.right === 0 ? 'I know this one already.' : 'That is a lot to keep in my head.');
    return (DEMO[id] || [])[n] || '';
  }

  const api = { spoken: spoken, key: key, demo: demo, DEMO: DEMO, KEYS: KEYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CalcWords = api;
})(typeof window !== 'undefined' ? window : globalThis);
