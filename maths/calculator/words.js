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
    [/^First press .*$/, 'First press this sum.'],
    [/^Press \d+ point \d+\.$/, 'Press this number. Don’t miss the dot.'],
    [/^(\d+ rows of \d+)\..*$/, '$1. Press the sum.'],
    [/^(Share \d+ into \d+ fair groups)\..*$/, '$1.'],
    [/^The last number is a slip\..*$/, 'The last number is a slip. Rub it out.'],
    [/^The sum should be .*$/, 'The last number is a slip. Fix it, then press equals.'],
    [/^.*About how many will it be\?$/, 'About how many will it be?'],
    [/^The screen says .* Can that be right\?$/, 'Can that be right?'],
    [/^Now go back to .*$/, 'Now go back to the start. Which key does the opposite?'],
    [/^Type \d+ pence in pounds\..*$/, 'Type this in pounds. Start with zero, dot.'],
    [/^.*What is quicker, your head or the calculator\?$/, 'What is quicker, your head or the calculator?'],
    [/^Press .* That is more than you have\.$/, 'Take away more than you have.'],
    [/^.*What will the screen say\?$/, 'What will the screen say?'],
    [/^Press the (times|divide) part first\. Then plus .*$/, 'Press the $1 part first. Then the plus part.'],
    [/^.*open bracket, .*$/i, 'Press this sum. The brackets are keys too.'],
    [/^£.* shared between .*$/, 'Share the money. Press this sum.'],
    [/^A game costs .* First find (\d+) percent.*$/, 'Today it costs less. First find $1 percent.'],
    [/^(\d+) percent of \d+\.$/, 'Find $1 percent.'],
    [/^(.*(?:holds|shared between|can go in).*\.) Press .*$/, '$1 Press the sum.'],
    // tips
    [/^.* is nearly .*$/, 'Think of the nearest tens.'],
    [/^Adding makes more\..*$/, 'Adding makes more. Does that look right?'],
    [/^Taking away makes less.*$/, 'Taking away makes less. Does that look right?'],
    [/^Colder means take away\..*$/, 'Colder means take away.'],
    [/^You take away \d+ and get to 0\..*$/, 'You get to zero. How many more to go?'],
    [/^Start with \d+ × \d+\..*$/, 'Start with the times part. Then add.'],
    [/^Start with \d+ ÷ \d+\..*$/, 'Start with the divide part. Then add.'],
    [/^Start with \d+\. Then ×\.$/, 'Start with the total. Then times.'],
    [/^Take the £.*$/, 'Take the money off away from the price.'],
    [/^Start with £(\d+)\..*$/, 'Start with $1 pounds. Take away the price.'],
    [/^Type each price in pounds\..*$/, 'Type each price in pounds.'],
    [/^\.5 means half.*$/, 'Point five means a half.'],
    [/^Pounds first: 0\. Then the dot\. Then 0 tens\..*$/, 'Pounds first. Then the dot. Then zero. Then the pennies.'],
    [/^Pounds first: 0\. Then the dot\. Then the pence\.$/, 'Pounds first. Then the dot. Then the pence.'],
    [/^The \. key is next to 0\.$/, 'The dot key is next to zero.'],
    [/^Look at the ringed number\..*$/, 'Look at the ringed number. Is it 5 or more?'],
    [/^\+ put dots in\..*$/, 'Plus put dots in. Which key takes them out?'],
    [/^− took dots out\..*$/, 'Take away took dots out. Which key puts them back?'],
    [/^× made rows\..*$/, 'Times made rows. Which key shares them out again?'],
    [/^Did more dots come\?.*$/, 'Did more dots come? Or did some go?'],
    [/^More come: \+.*$/, 'Do more come, or do some go? Are they in rows, or shared out?'],
    [/^× and ÷ come before.*$/, 'Times and divide come first.'],
    [/^Press the number first\. Then x²\.$/, 'Press the number first. Then the squared key.'],
    [/^Press the number first\. Then √\.$/, 'Press the number first. Then the square root key.'],
    [/^Count the coins\..*$/, 'Count the coins. Each silver coin is ten pence.'],
    [/^Press =\.$/, 'Press equals.'], [/^Look at the screen each time.*$/, 'Look at the screen each time.'],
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
    return t.replace(/⌫/g, 'The rub out key').replace(/ ?− ?/g, ' take away ').replace(/ ?\+ ?/g, ' plus ').replace(/ ?× ?/g, ' times ').replace(/ ?÷ ?/g, ' divide ').replace(/ ?= ?/g, ' equals ').replace(/ +([.?!,])/g, '$1').trim();
  }

  const KEYS = { 'C': 'Clear.', '⌫': 'Rub out.', '÷': 'Divide.', '×': 'Times.', '−': 'Take away.', '+': 'Plus.', '=': 'Equals.', '.': 'Dot.', 'x²': 'Squared.', '√': 'Square root.', '%': 'Percent.', '(': 'Open bracket.', ')': 'Close bracket.' };
  const key = (k) => KEYS[k] || k + '.';

  const HAPPENED = { '+': 'More dots came. That is plus.', '−': 'Some dots went. That is take away.', '×': 'I see the same rows. That is times.', '÷': 'They are shared out. That is divide.' };
  const DEMO = {
    find: ['I look for the same key.'], count: ['I count the dots.'], clear: ['I press a number. Then C clears it.'],
    add: ['I press one key at a time.'], take: ['I press one key at a time.'], digits: ['I press the tens first. Then the ones.'], big: ['I press one key at a time.'],
    rub: ['The last number is wrong. I rub it out.'], steps: ['I keep pressing equals.'], times: ['I press the rows. Then times. Then how many in a row.'],
    share: ['The big number goes first.'], broken: ['That key is broken. I make the number another way.'], about: ['I think of the nearest tens.', 'Now I check.'],
    slip: ['That can’t be right. A key slipped.', 'I press it again, carefully.'], back: ['First I press the sum.', 'Now I do the opposite, to get back.'],
    point: ['I press the dot too.'], money: ['I look at the pounds. Then the pence.'], shop: ['I add the prices.'], left: ['I share them out.', 'Point five means a half.'],
    zero: ['I take away more than I have.'], order: ['I press the times part first.'], brackets: ['The brackets are keys too.'], squares: ['I press the number. Then the squared key.'],
    round: ['I look at the ringed number. It is less than 5, so it stays.'], percent: ['I press the total. Then times. Then the percent.']
  };
  function demo(id, ph, n) {
    if (id === 'story' || id === 'which') return HAPPENED[(ph.keys || ph.model).find((k) => HAPPENED[k])];
    if (id === 'head') return n ? (ph.t === 'choose' ? 'I use my head.' : 'Now I press it.') : (ph.right === 0 ? 'I know this one already.' : 'That is a lot to keep in my head.');
    return (DEMO[id] || [])[n] || '';
  }

  const api = { spoken: spoken, key: key, demo: demo, DEMO: DEMO, HAPPENED: HAPPENED, KEYS: KEYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CalcWords = api;
})(typeof window !== 'undefined' ? window : globalThis);
