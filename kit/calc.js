/* Learning Hub – how the calculator thinks (kit/calc.js, for kit/keypad.js). No screen code here, so it can be tested in Node.
   It keeps the list of keys pressed (`typed`) and works everything out from that list, so ⌫ always takes back exactly one key.
     CalcLogic.create({ mode: 'basic' })   an ordinary four-function calculator: works a sum out in the order the keys are
                                           pressed (2 + 3 × 4 = gives 20); = again repeats the last step
     CalcLogic.create({ mode: 'phone' })   a phone or school calculator: brackets, and × ÷ before + − (gives 14)
   Keys: 0-9 . + − × ÷ = C ⌫ ± % ( ) x² √
   % differs on purpose, as it does on real ones: on 'basic' 40 − 20 % takes 20% off (32), on 'phone' it takes 0.2 off (39.8). */
(function (root) {
  'use strict';
  var OPS = ['+', '−', '×', '÷'];
  var MAX = 8;
  var isOp = function (k) { return OPS.indexOf(k) >= 0; };
  var isNum = function (k) { return /^[0-9.]$/.test(k); };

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
    if (!isFinite(n) || Math.abs(n) >= 1e8) return 'Error';
    var whole = String(Math.floor(Math.abs(n))).length;
    var s = n.toFixed(Math.max(0, MAX - whole));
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

  /* The keys pressed as words: ['1','2','+','5'] is [{ n: '12' }, { op: '+' }, { n: '5' }]. `base` is an answer he carries on from. */
  function words(typed, base) {
    var out = base === null ? [] : [{ n: format(base), v: base }];
    typed.forEach(function (k) {
      var last = out[out.length - 1];
      if (isNum(k)) {
        if (last && last.n !== undefined && last.v === undefined && !last.shut) last.n += k; else out.push({ n: k });
      } else if (k === '±') {
        if (last && last.n !== undefined) { last.n = last.n.charAt(0) === '−' ? last.n.slice(1) : '−' + last.n; if (last.v !== undefined) last.v = -last.v; }
      } else if (k === '%') { if (last && last.n !== undefined) { last.pct = true; last.shut = true; } } else out.push({ op: k });
    });
    return out;
  }
  var valueOf = function (w) { var v = w.v !== undefined ? w.v : Number(w.n.replace('−', '-')); return w.pct ? tidy(v / 100) : v; };

  function create(opts) {
    opts = opts || {};
    var phone = opts.mode === 'phone', s;
    function reset() { s = { typed: [], base: null, result: null, tape: '', lastOp: '', lastB: 0, repeat: 0 }; }
    reset();

    // the sum so far, worked out from left to right: a = everything before the last sign
    function left() {
      var W = words(s.typed, s.base), a = null, op = '', b = null, aText = '';
      W.forEach(function (w) {
        if (w.op) { if (b !== null) { a = sum(a, op, b.v); aText = format(a); b = null; } if (a === null) { a = 0; aText = '0'; } op = w.op; } else {
          var v = valueOf(w);
          if (!op) { a = v; aText = w.n; } else { if (w.pct && !phone && (op === '+' || op === '−')) v = tidy(a * v); b = { v: v, n: w.n + (w.pct ? '%' : '') }; }
        }
      });
      return { a: a, aText: aText, op: op, b: b, words: W };
    }
    function tokens() { return words(s.typed, s.base).map(function (w) { return w.op || valueOf(w); }); }
    function display() {
      if (s.result !== null) return format(s.result);
      var W = words(s.typed, s.base);
      for (var i = W.length - 1; i >= 0; i--) if (W[i].n !== undefined) return W[i].n + (W[i].pct ? '%' : '');
      return '0';
    }
    function tapeOf(W) {
      return W.map(function (w, i) { var t = w.op || w.n + (w.pct ? '%' : ''); return (i && W[i - 1].op !== '(' && t !== ')' ? ' ' : '') + t; }).join('');
    }
    function view() {
      var L = left(), done = s.result !== null;
      return {
        display: display(), typed: s.typed.slice(), result: s.result, repeat: s.repeat, mode: phone ? 'phone' : 'basic',
        tape: done ? s.tape : L.words.length > 1 || (L.words[0] && L.words[0].op) ? tapeOf(L.words) : '',
        parts: L.words.map(function (w) { return w.op ? w.op : { n: w.n, v: valueOf(w) }; }),
        a: done ? s.result : L.a === null ? 0 : L.a, op: done ? '' : L.op, b: done || !L.b ? null : L.b.v, empty: !done && !s.typed.length && s.base === null
      };
    }
    // An answer is on the screen: a number starts a new sum, a sign carries on from the answer.
    function open(k) {
      if (s.result === null) return;
      var r = s.result, keep = !isNum(k) && k !== '(' && isFinite(r);
      reset();
      if (keep) s.base = r;
    }
    function endsWithNumber() { var W = words(s.typed, s.base), w = W[W.length - 1]; return !!w && w.n !== undefined; }

    function press(k) {
      var ev = { type: 'none', key: k }, W, last;
      if (k === 'C') { reset(); ev.type = 'clear'; return ev; }
      if (k === '⌫') {
        if (s.result !== null || !s.typed.length) reset(); else s.typed.pop();
        ev.type = 'back'; return ev;
      }
      if (k === '=') return equals(ev);
      if (k === 'x²' || k === '√') return square(k, ev);
      open(k);
      W = words(s.typed, s.base); last = W[W.length - 1];
      if (isNum(k)) {
        var cur = last && last.n !== undefined && last.v === undefined ? last.n : '';
        if (last && (last.pct || last.v !== undefined || last.op === ')')) return ev;
        if (k === '.' && cur.indexOf('.') >= 0) return ev;
        if (k !== '.' && cur.replace(/\D/g, '').length >= MAX) return ev;
        if (k === '.' && !cur) s.typed.push('0');
        else if (k !== '.' && cur === '0') s.typed.pop();          // 0 then 5 is 5
        s.typed.push(k); ev.type = 'digit'; return ev;
      }
      if (isOp(k)) {
        if (!W.length || (last.op === '(')) { s.typed.push('0'); } else if (isOp(last.op)) s.typed.pop();   // + then × : he changed his mind
        s.typed.push(k); ev.type = 'op'; return ev;
      }
      if (k === '(' && phone && (!last || (last.op && last.op !== ')'))) { s.typed.push(k); ev.type = 'op'; return ev; }
      if (k === ')' && phone && last && (last.n !== undefined || last.op === ')') && s.typed.filter(function (x) { return x === '('; }).length > s.typed.filter(function (x) { return x === ')'; }).length) { s.typed.push(k); ev.type = 'op'; return ev; }
      if (k === '±' && endsWithNumber()) { if (s.typed[s.typed.length - 1] === '±') s.typed.pop(); else s.typed.push(k); ev.type = 'sign'; return ev; }
      if (k === '%' && endsWithNumber() && !last.pct) { s.typed.push(k); ev.type = 'pct'; return ev; }
      return ev;
    }
    function equals(ev) {
      var L, a, op, b, r, tape;
      if (s.result !== null) {                                     // = again: the same step once more
        if (!s.lastOp) return ev;
        a = s.result; op = s.lastOp; b = s.lastB; r = sum(a, op, b); s.repeat++;
        s.tape = format(a) + ' ' + op + ' ' + format(b); s.result = r;
        return Object.assign(ev, { type: 'eq', a: a, op: op, b: b, result: r, repeat: s.repeat });
      }
      L = left();
      if (L.a === null) return ev;
      tape = tapeOf(L.words); ev.type = 'eq'; ev.typed = s.typed.slice();
      if (!L.op) { r = L.a; ev.plain = true; ev.result = r; } else {
        b = L.b ? L.b.v : L.a; if (!L.b && isOp(L.words[L.words.length - 1].op)) tape += ' ' + format(b);
        r = sum(L.a, L.op, b); ev.a = L.a; ev.op = L.op; ev.b = b;
        ev.chained = L.words.filter(function (w) { return isOp(w.op); }).length > 1;
        if (phone) { var t = tokens(); if (isOp(t[t.length - 1])) t.pop(); r = tidy(evaluate(t)); ev.tokens = t; }
        ev.result = r;
      }
      reset(); s.result = r; s.tape = tape; s.repeat = 1;
      if (ev.op) { s.lastOp = ev.op; s.lastB = ev.b; }
      return ev;
    }
    function square(k, ev) {                                       // works on the number on the screen, on its own
      var L = left(), n = s.result !== null ? s.result : L.op ? null : L.a;
      if (n === null || n === undefined) return ev;
      var r = k === 'x²' ? tidy(n * n) : tidy(Math.sqrt(n));
      reset(); s.result = r; s.tape = k === 'x²' ? format(n) + '²' : '√' + format(n); s.repeat = 1;
      return Object.assign(ev, { type: 'fn', fn: k, a: n, result: r });
    }
    return { press: press, view: view, display: display, reset: reset, mode: phone ? 'phone' : 'basic' };
  }

  var api = { create: create, format: format, sum: sum, evaluate: evaluate, OPS: OPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CalcLogic = api;
})(typeof window !== 'undefined' ? window : null);
