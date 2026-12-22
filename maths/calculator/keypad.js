/* Calculator Studio – the calculator itself (maths/calculator/keypad.js, with keypad.css and calc.js).
   A calculator to put in any page. It knows nothing about lessons, the ladder, stars or the tap guard (Kas, 22 Dec 2026):
   every key works the moment it is touched, so 55, 100 or 14 + 9 = can be typed as fast as he likes. That is also why
   kit/guard.js must never be used in here. It can move to kit/ as it is (these three files together).

     const pad = Keypad.create(element, {
       skin: 'school',              // Keypad.SKINS: school, phone, green, classic (classic has the square numbers of an old screen)
       mode: 'basic',               // 'basic' works left to right, 'phone' does × ÷ first and has brackets (see calc.js)
       keyboard: true,              // the computer's number keys work too
       sound: (key) => {},          // a click, if the page wants one
       accept: (key) => true,       // false = the key wobbles and nothing is typed; null = nothing happens at all
       onChange: (view, ev) => {},  // after every key that did something. view = { display, tape, typed, a, op, b, result … }
       onEquals: (ev, view) => {},  // after = (or x² and √). ev = { a, op, b, result, typed … }
       onBlocked: (key, why) => {}  // a key that did not work: 'refused', 'broken' or 'locked'
     });
     pad.press('7')                 press a key from the page (skips accept)     pad.load(['1', '2'])   start with these keys pressed
     pad.reset()                    empty screen                                pad.view() · pad.value()
     pad.keys(['0', '1', …])        show only these keys (the others leave an empty place); null = all of them
     pad.extra(['(', ')', 'x²', '√'])  one more row on top; null = none          pad.sign(true)         a ± key beside =
     pad.broken(['7'])              these keys have a plaster on                pad.lock(true)         rest: no key works
     pad.glow('7') · pad.wobble('7') · pad.show('45', '4 + 5')                  pad.skin('phone') · pad.mode('phone')
     pad.keyEl('7')                 the button, for a pointing hand */
(function () {
  'use strict';
  const SKINS = {
    school: { name: 'School blue', id: 'school' }, phone: { name: 'Phone', id: 'phone' },
    green: { name: 'Soft green', id: 'green' }, classic: { name: 'Old-style', id: 'classic' }
  };
  const ROWS = [['C', '⌫', '÷'], ['7', '8', '9', '×'], ['4', '5', '6', '−'], ['1', '2', '3', '+'], ['0', '.', '=']];
  const NAMES = { 'C': 'Clear', '⌫': 'Rub out', '÷': 'Divide', '×': 'Times', '−': 'Take away', '+': 'Plus', '=': 'Equals', '.': 'Dot', '±': 'Plus or minus', 'x²': 'Squared', '√': 'Square root', '%': 'Percent', '(': 'Open bracket', ')': 'Close bracket' };
  const TYPED = { '+': '+', '-': '−', '*': '×', 'x': '×', '/': '÷', '=': '=', 'Enter': '=', '.': '.', ',': '.', 'Backspace': '⌫', 'Delete': 'C', 'c': 'C', '%': '%', '(': '(', ')': ')' };
  const BACK = '<svg class="kp-ic" viewBox="0 0 40 30" aria-hidden="true"><path d="M13 3h20a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H13L3 15z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/><path d="M18 10l10 10M28 10L18 20" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
  const isOp = (k) => CalcLogic.OPS.indexOf(k) >= 0;
  const kind = (k) => (isOp(k) ? 'op' : k === '=' ? 'eq' : k === 'C' || k === '⌫' ? 'wipe' : /^[0-9.]$/.test(k) ? 'num' : 'fn');
  const face = (k) => (k === '⌫' ? BACK : k === 'x²' ? '<span>x<sup>2</sup></span>' : k === '±' ? '<span class="kp-pm">+/−</span>' : k);

  /* the square numbers of an old calculator screen */
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '−': 'g' };
  const BAR = { a: '6,2 30,2 25,8 11,8', g: '9,31 27,31 31,34.500 27,38 9,38 5,34.500', d: '11,61 25,61 30,67 6,67', f: '3,5 9,11 9,28 5,32 3,30', b: '33,5 27,11 27,28 31,32 33,30', e: '3,39 5,37 9,41 9,58 3,64', c: '33,39 31,37 27,41 27,58 33,64' };
  function segments(t) {
    let out = '';
    for (const ch of String(t)) {
      if (ch === '.') { out += '<svg viewBox="0 0 10 69"><circle class="on" cx="5" cy="64" r="4.200"/></svg>'; continue; }
      const on = SEG[ch] || '';
      out += '<svg viewBox="0 0 36 69">' + Object.keys(BAR).map((s) => '<polygon class="' + (on.indexOf(s) >= 0 ? 'on' : 'off') + '" points="' + BAR[s] + '"/>').join('') + '</svg>';
    }
    return '<span class="kp-seg" role="img" aria-label="' + t + '">' + out + '</span>';
  }
  /* the sum on the top line: the first number blue, the second orange */
  function tapeHtml(view) {
    if (!view.tape) return '';
    const m = view.tape.match(/^(−?[\d.]+) ([+−×÷])(?: (−?[\d.]+%?))?$/);
    return (m ? '<b class="a">' + m[1] + '</b> ' + m[2] + (m[3] ? ' <b class="b">' + m[3] + '</b>' : '') : view.tape) + (view.result !== null ? ' =' : '');
  }

  function create(el, o) {
    o = o || {};
    let calc = CalcLogic.create({ mode: o.mode }), skin = SKINS[o.skin] ? o.skin : 'school';
    let only = null, more = null, sign = false, off = [], locked = false, touched = 0;
    el.classList.add('kp');
    el.innerHTML = '<div class="kp-top" aria-hidden="true"><span class="kp-solar"><i></i><i></i><i></i><i></i></span></div>' +
      '<div class="kp-screen" role="status"><div class="kp-tape"></div><div class="kp-digits">0</div></div><div class="kp-keys" role="group" aria-label="Calculator keys"></div>';
    const tape = el.querySelector('.kp-tape'), digits = el.querySelector('.kp-digits'), keys = el.querySelector('.kp-keys');
    const keyEl = (k) => keys.querySelector('[data-key="' + k + '"]');

    function drawKeys() {
      const rows = (more ? [more] : []).concat(sign ? ROWS.slice(0, 4).concat([['0', '.', '±', '=']]) : ROWS);
      el.classList.toggle('has-extra', !!more);
      keys.innerHTML = rows.map((r) => r.map((k) => {
        const wide = (k === 'C' || k === '=') && r.length < 4 ? ' is-wide' : '';
        if (!k || (only && only.indexOf(k) < 0)) return '<span class="kp-blank' + wide + '" aria-hidden="true"></span>';
        return '<button type="button" class="kp-key ' + kind(k) + wide + (off.indexOf(k) >= 0 ? ' is-off" aria-disabled="true' : '') + '" data-key="' + k + '" aria-label="' + (NAMES[k] || k) + '">' + face(k) + '</button>';
      }).join('')).join('');
    }
    function draw(text, sum) {
      const v = calc.view(), t = text === undefined ? v.display : String(text);
      tape.innerHTML = sum === undefined ? tapeHtml(v) : sum;
      digits.innerHTML = skin === 'classic' && t !== 'Error' && t.indexOf('%') < 0 ? segments(t) : t;
      digits.dataset.value = t;
      digits.classList.toggle('is-long', t.length > 8);
      tape.classList.toggle('is-long', tape.textContent.length > 17);
    }
    function again(e, name) { e.classList.remove(name); void e.offsetWidth; e.classList.add(name); }
    function wobble(k) { const e = keyEl(k); if (e) again(e, 'is-no'); }
    function dip(k) { const e = keyEl(k); if (!e) return; e.classList.add('is-down'); setTimeout(() => e.classList.remove('is-down'), 120); }

    function press(k) {
      dip(k);
      if (o.sound) o.sound(k);
      const ev = calc.press(k), v = calc.view();
      if (ev.type === 'none') return ev;
      draw();
      if (o.onChange) o.onChange(v, ev);
      if (ev.type === 'eq' || ev.type === 'fn') { again(digits, 'is-new'); if (o.onEquals) o.onEquals(ev, v); }
      return ev;
    }
    function tap(k) {   // a finger, a mouse or the keyboard
      const blocked = (why) => { if (o.onBlocked) o.onBlocked(k, why); };
      if (locked) return blocked('locked');
      if (off.indexOf(k) >= 0) { wobble(k); return blocked('broken'); }
      const ok = o.accept ? o.accept(k) : true;
      if (ok === null) return;
      if (!ok) { wobble(k); return blocked('refused'); }
      press(k);
    }
    keys.addEventListener('pointerdown', (e) => { const b = e.target.closest('.kp-key'); if (b && e.button === 0) { e.preventDefault(); touched = Date.now(); tap(b.dataset.key); } });
    keys.addEventListener('click', (e) => { const b = e.target.closest('.kp-key'); if (b && (e.detail === 0 || Date.now() - touched > 1000)) tap(b.dataset.key); });   // Enter, or a switch, on a focused key
    if (o.keyboard) {
      window.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented || !el.offsetParent || /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) return;
        if (e.key === 'Enter' && document.activeElement && document.activeElement.tagName === 'BUTTON') return;
        const k = /^[0-9]$/.test(e.key) ? e.key : TYPED[e.key];
        if (k && keyEl(k) && (!o.keysLive || o.keysLive())) { e.preventDefault(); tap(k); }
      });
    }

    const pad = {
      el: el, press: press, tap: tap, keyEl: keyEl, wobble: wobble,
      view: () => calc.view(), value: () => Number(calc.display().replace('−', '-')),
      reset: () => { calc.reset(); draw(); }, load: (list) => { calc.reset(); (list || []).forEach((k) => calc.press(k)); draw(); },
      show: (text, sum) => draw(text, sum || ''), redraw: () => draw(),
      keys: (list) => { only = list || null; drawKeys(); }, extra: (row) => { more = row || null; drawKeys(); }, sign: (on) => { sign = !!on; drawKeys(); },
      broken: (list) => { off = list || []; drawKeys(); },
      lock: (on) => { locked = !!on; el.classList.toggle('is-resting', locked); },
      glow: (k) => { keys.querySelectorAll('.is-glow').forEach((e) => e.classList.remove('is-glow')); const e = k && keyEl(k); if (e) e.classList.add('is-glow'); },
      mode: (m) => { if (m === undefined) return calc.mode; calc = CalcLogic.create({ mode: m }); draw(); },
      skin: (name) => { if (name === undefined) return skin; skin = SKINS[name] ? name : 'school'; el.dataset.skin = skin; draw(); }
    };
    drawKeys(); pad.skin(skin);
    return pad;
  }

  window.Keypad = { create: create, SKINS: SKINS, NAMES: NAMES, kind: kind, face: face, segments: segments };
})();
