/* Calculator Studio – the pieces every chapter's puzzles are made from (maths/calculator/puzzles.js).
   Each chapter (ch-keys.js, ch-sums.js, ch-money.js, ch-power.js) has a STAGE_LIST for kit/ladder.js (the ids never change)
   and one maker per stage. CalcPuzzles.make(chapter, id, step) makes a puzzle, .demo(chapter, id) Ollie's fixed example.

   A puzzle is { key, phases, look, scene, pre, pad, off, extra, sign, mode, noClear }:
     look = what the dots do (dots.js) · scene = a paper picture in place of the dots (scenes.js) · pre = keys pressed already
     pad = the keys that are there · off = keys with a plaster on · extra / sign / mode = more keys, or the phone's way of working
   A phase is one thing to do:
     { t: 'keys', keys }            exactly these keys; a wrong one wobbles and stays out (the first three stages only)
     { t: 'type', keys, text }      make the screen say this; wrong keys go in, ⌫ takes them out
     { t: 'sum', model, value, op } get this answer with =; any slip plays out, then he tries again. fn: 'x²' or '√' = that key ends it
     { t: 'choose', options, right } pick one of 2 or 3 cards; the calculator rests
     { t: 'show', twin }            only in "Watch me": something to look at
   caps = the keys drawn as pictures (null = a gap), glow = the next key glows. Tips say where to look, never the answer. */
(function (root) {
  'use strict';
  let rnd = Math.random;
  const R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chance = (p) => rnd() < p;
  const D = (n) => String(n).split('');                      // 47 → ['4','7'], 2.5 → ['2','.','5']
  const calc = (a, op, b) => root.CalcLogic.sum(a, op, b);
  const WORD = { '+': 'plus', '−': 'take away', '×': 'times', '÷': 'divided by' };
  const say = (a, op, b) => a + ' ' + WORD[op] + ' ' + b;
  const T = (a, op, b) => a + ' ' + op + ' ' + b;
  const K = (a, op, b) => D(a).concat([op], D(b), ['=']);
  const pounds = (n) => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
  const tag = (n) => (n < 1 ? Math.round(n * 100) + 'p' : pounds(n));
  const sayMoney = (n) => { const p = Math.round(n * 100), l = Math.floor(p / 100), q = p % 100; return l && q ? l + (l === 1 ? ' pound ' : ' pounds ') + q : l ? l + (l === 1 ? ' pound' : ' pounds') : q + ' pence'; };
  function options(right, wrong, show) {
    const all = shuffle([right].concat(wrong.filter((x, i, a) => x !== right && a.indexOf(x) === i)));
    return { t: 'choose', options: all.map((v) => ({ v: v, h: show ? show(v) : String(v) })), right: all.indexOf(right) };
  }
  const SUM_TIP = 'Look at the sum again. One key at a time.';
  /* A written sum: = must give the answer. */
  const sum = (a, op, b, more) => Object.assign({ t: 'sum', value: calc(a, op, b), op: op, text: T(a, op, b), model: K(a, op, b), ask: 'Press this sum.', say: 'Press ' + say(a, op, b) + '. Then equals.', tip: SUM_TIP }, more || {});
  /* The same sum with its keys drawn: glow = the next key glows too. */
  const copy = (a, op, b, glow, more) => sum(a, op, b, Object.assign({ text: '', caps: K(a, op, b), glow: !!glow, ask: glow ? 'Press the glowing key.' : 'Press the keys in order.', tip: 'Look for the same key.' }, more || {}));
  const one = (key, phases, more) => Object.assign({ key: key, phases: Array.isArray(phases) ? phases : [phases], look: {} }, more || {});
  /* two-digit sums; hard = a new ten is made (or a ten is opened), null = either */
  function bigSum(op, hard) {
    for (;;) {
      const a = op === '+' ? R(12, 68) : R(25, 98), b = op === '+' ? R(11, 40) : R(11, a - 4);
      const h = op === '+' ? (a % 10) + (b % 10) > 9 : a % 10 < b % 10;
      if (a % 10 && b % 10 && (op === '−' || a + b <= 99) && (hard === null || h === hard)) return [a, op, b];
    }
  }
  function seeded(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }

  const chapters = {};
  let last = '';
  function make(ch, id, step) {
    let it, n = 0;
    do { it = chapters[ch].make[id](step); n++; } while (id + it.key === last && n < 12);
    last = id + it.key;
    it.pad = it.pad || padOf(ch, id);
    return it;
  }
  function padOf(ch, id) { const s = chapters[ch].STAGE_LIST.find((x) => x.id === id); return s.pad ? s.pad.split('') : null; }
  // Ollie's example: small, easy and always the same (a seeded puzzle at the first step, or the chapter's own)
  function demo(ch, id) {
    const c = chapters[ch], keep = rnd, seeds = c.demoSeed || {};
    rnd = seeded(seeds[id] || 3);
    try { const it = c.demo && c.demo[id] ? c.demo[id]() : c.make[id](0); it.pad = it.pad || padOf(ch, id); return it; } finally { rnd = keep; }
  }

  const api = { chapters: chapters, make: make, demo: demo, setRandom: (f) => { rnd = f; }, R: R, pick: pick, shuffle: shuffle, chance: chance, D: D, calc: calc, say: say, T: T, K: K, options: options, sum: sum, copy: copy, one: one, bigSum: bigSum, pounds: pounds, tag: tag, sayMoney: sayMoney, SUM_TIP: SUM_TIP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CalcPuzzles = api;
})(typeof window !== 'undefined' ? window : globalThis);
