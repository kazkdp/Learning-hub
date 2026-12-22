/* Calculator Studio – how the calculator thinks (maths/calculator/calc.js). No screen code here, so it can be tested in Node.
   It behaves like an ordinary four-function calculator: it works a sum out in the order the keys are pressed
   (2 + 3 × 4 = gives 20), and pressing = again repeats the last step (2 + 2 = = = counts in twos).
   With { sci: true } it behaves like a school scientific calculator: brackets, and × ÷ before + −.
   Keys: 0-9 . + − × ÷ = C ⌫ % ( ) x² √ */
(function (root) {
  'use strict';
  var OPS = ['+', '−', '×', '÷'];
  var MAX = 8;

  function tidy(n) { return isFinite(n) ? Number(Number(n).toPrecision(12)) : NaN; }
  function sum(a, op, b) {
    if (op === '+') return tidy(a + b);
    if (op === '−') return tidy(a - b);
    if (op === '×') return tidy(a * b);
    if (op === '÷') return b === 0 ? NaN : tidy(a / b);
    return NaN;
  }
  /* What fits on the screen: 8 digits, like a real one. */
  function format(n) {
    if (typeof n === 'string') return n;
    if (!isFinite(n)) return 'Error';
    if (Math.abs(n) >= 1e8) return 'Error';
    var whole = String(Math.floor(Math.abs(n))).length;
    var s = Number(n.toFixed(Math.max(0, MAX - whole)));
    s = s.toFixed(Math.max(0, MAX - whole));
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    if (s === '-0') s = '0';
    return s.replace('-', '−');
  }

  /* Works out a list like ['(', 2, '+', 3, ')', '×', 4] with × ÷ before + −. */
  function evaluate(tokens) {
    var i = 0;
    function atom() {
      var t = tokens[i++];
      if (t === '(') { var v = add(); if (tokens[i] === ')') i++; return v; }
      return typeof t === 'number' ? t : NaN;
    }
    function mul() {
      var v = atom();
      while (tokens[i] === '×' || tokens[i] === '÷') { var o = tokens[i++]; v = sum(v, o, atom()); }
      return v;
    }
    function add() {
      var v = mul();
      while (tokens[i] === '+' || tokens[i] === '−') { var o = tokens[i++]; v = sum(v, o, mul()); }
      return v;
    }
    var out = add();
    return i < tokens.length ? NaN : out;
  }

  function create(opts) {
    opts = opts || {};
    var s;
    function reset() {
      s = { entry: '', acc: 0, op: '', result: null, lastOp: '', lastB: 0, repeat: 0, trail: '', tokens: [], keys: [], pct: '' };
    }
    reset();

    function current() { return s.entry === '' ? s.acc : Number(s.entry); }
    function display() {
      if (s.entry !== '') return s.entry;
      return format(s.acc);
    }
    function view() {
      return {
        display: display(), trail: s.trail, op: s.op, repeat: s.repeat, result: s.result,
        a: s.op ? s.acc : current(), aText: s.op ? format(s.acc) : display(),
        b: s.op && s.entry !== '' ? Number(s.entry) : null,
        empty: !s.op && s.entry === '' && s.result === null, keys: s.keys.slice(), sci: !!opts.sci, tokens: s.tokens.slice()
      };
    }
    function digit(d) {
      if (s.result !== null && !s.op) { var k = s.keys; reset(); s.keys = k; }
      if (s.pct) { s.entry = ''; s.pct = ''; }
      if (d === '.') { if (s.entry.indexOf('.') >= 0) return false; s.entry = (s.entry || '0') + '.'; }
      else {
        if (s.entry.replace(/\D/g, '').length >= MAX) return false;
        s.entry = s.entry === '0' ? d : s.entry + d;
      }
      return true;
    }
    function trailNow() {
      if (opts.sci) {
        return s.tokens.map(function (t) { return typeof t === 'number' ? format(t) : t; }).join(' ') + (s.entry !== '' ? ' ' + s.entry : '');
      }
      return s.op ? format(s.acc) + ' ' + s.op + (s.entry !== '' ? ' ' + (s.pct || s.entry) : '') : '';
    }

    function pressSci(k) {
      var ev = { type: 'none', key: k };
      if (/^[0-9.]$/.test(k)) { ev.type = digit(k) ? 'digit' : 'none'; if (ev.type === 'digit' && s.result !== null) { s.result = null; s.tokens = []; } }
      else if (OPS.indexOf(k) >= 0 || k === '(' || k === ')') {
        if (s.result !== null) { s.tokens = k === '(' ? [] : [s.result]; s.result = null; s.entry = ''; }
        if (s.entry !== '') { s.tokens.push(Number(s.entry)); s.entry = ''; }
        var last = s.tokens[s.tokens.length - 1];
        if (OPS.indexOf(k) >= 0 && OPS.indexOf(last) >= 0) s.tokens.pop();
        if (k !== '(' && !s.tokens.length) s.tokens.push(0);
        s.tokens.push(k);
        ev.type = 'op';
      } else if (k === '=') {
        if (s.entry !== '') { s.tokens.push(Number(s.entry)); s.entry = ''; }
        if (!s.tokens.length) return ev;
        ev.type = 'eq'; ev.tokens = s.tokens.slice();
        ev.result = s.result = tidy(evaluate(s.tokens));
        s.acc = s.result;
        s.trail = trailNow() + ' =';
        return ev;
      } else if (k === 'C') { var kk = s.keys; reset(); s.keys = kk; ev.type = 'clear'; }
      else if (k === '⌫') {
        if (s.result !== null) { reset(); }
        else if (s.entry !== '') s.entry = s.entry.slice(0, -1);
        else {
          var t = s.tokens.pop();
          if (typeof t === 'number') { s.entry = format(t).slice(0, -1); }
        }
        ev.type = 'back';
      }
      s.trail = trailNow();
      return ev;
    }

    function press(k) {
      s.keys.push(k);
      if (opts.sci) return pressSci(k);
      var ev = { type: 'none', key: k };
      if (/^[0-9.]$/.test(k)) {
        if (digit(k)) ev.type = 'digit';
      } else if (OPS.indexOf(k) >= 0) {
        if (s.op && s.entry !== '') {            // 2 + 3 × … works out 2 + 3 first
          ev.a = s.acc; ev.op = s.op; ev.b = Number(s.entry);
          s.acc = sum(s.acc, s.op, ev.b); ev.result = s.acc; ev.chained = true;
        } else if (!s.op) s.acc = current();
        s.entry = ''; s.op = k; s.result = null; s.repeat = 0; s.pct = '';
        ev.type = 'op';
      } else if (k === '=') {
        var a, op, b;
        if (s.op) {
          a = s.acc; op = s.op; b = s.entry === '' ? s.acc : Number(s.entry);
          s.repeat = 1;
        } else if (s.lastOp && s.result !== null) {   // = again: the same step once more
          a = s.acc; op = s.lastOp; b = s.lastB;
          s.repeat++;
        } else { s.acc = current(); s.entry = ''; s.result = s.acc; ev.type = 'eq'; ev.plain = true; ev.result = s.acc; return ev; }
        var r = sum(a, op, b);
        s.trail = format(a) + ' ' + op + ' ' + (s.pct || format(b)) + ' =';
        s.acc = r; s.result = r; s.entry = ''; s.op = ''; s.lastOp = op; s.lastB = b; s.pct = '';
        ev.type = 'eq'; ev.a = a; ev.op = op; ev.b = b; ev.result = r; ev.repeat = s.repeat;
        return ev;
      } else if (k === 'C') { var kk = s.keys; reset(); s.keys = kk; ev.type = 'clear'; }
      else if (k === '⌫') {
        if (s.entry !== '') { s.entry = s.entry.slice(0, -1); s.pct = ''; }
        else if (s.op) { s.op = ''; s.entry = format(s.acc).replace('−', '-'); s.acc = 0; }
        else { var k2 = s.keys; reset(); s.keys = k2; }
        ev.type = 'back';
      } else if (k === '%') {
        if (s.op && s.entry !== '') { s.pct = s.entry + '%'; s.entry = String(tidy(Number(s.entry) / 100)); ev.type = 'pct'; }
      } else if (k === 'x²' || k === '√') {
        var n = current(), out = k === 'x²' ? tidy(n * n) : tidy(Math.sqrt(n));
        ev.type = 'fn'; ev.fn = k; ev.a = n; ev.result = out;
        if (s.op) { s.entry = format(out).replace('−', '-'); }
        else { s.trail = k === 'x²' ? format(n) + '² =' : '√' + format(n) + ' ='; s.acc = out; s.result = out; s.entry = ''; s.lastOp = ''; }
        return ev;
      }
      s.trail = trailNow();
      return ev;
    }

    return { press: press, view: view, display: display, reset: reset, options: opts, get state() { return s; } };
  }

  var api = { create: create, format: format, sum: sum, evaluate: evaluate, OPS: OPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CalcLogic = api;
})(typeof window !== 'undefined' ? window : null);
