/* Calculator Studio – the paper pictures (maths/calculator/scenes.js, colours and edges from kit/paper.css). The dots (dots.js)
   show + − × ÷ and squares; everything else is a real thing cut out of paper:
     door · bus · card (longer numbers)   bars (tenths)   receipt (prices, the shop, change)   penny (rounding)
     pizzas · eggs · cars (what is left over)   line (below zero)   expr (which part first)   twin (two calculators)   percent
   const scene = Scenes.create(element, { still: () => bool, pads: (el, options) => a calculator });
     scene.set({ type, … })   draw it          scene.typing(view)   after every key: the picture follows what he types
     scene.equals(ev)         after =          scene.answered(phase) a card or a number was right.   Both return a promise.
   Every picture is drawn on the same 640 × 380 sheet, made to fit the window; each piece is its own cut-out, so it can move. */
(function () {
  'use strict';
  const W = 640, H = 380, F = 'font-family="Lexend, system-ui, sans-serif" font-weight="600"';
  const C = { blue: '#4E8DC4', blueD: '#2F6796', orange: '#EE9C50', orangeD: '#BE6C22', ink: '#22303A', cream: '#FFF6E2', card: '#F6E3BF', edge: '#D3B989', green: '#8DB38A', greenD: '#5F8A62', red: '#D9776A', brown: '#A9764C', sky: '#CFE3EA', road: '#8C8F92', lemon: '#F2D27A' };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const svg = (x, y, w, h, inner, cls, id) => '<svg class="' + (cls === undefined ? 'pp-cut' : cls) + '"' + (id ? ' data-id="' + id + '"' : '') + ' style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>';
  const rect = (x, y, w, h, r, fill, more) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + fill + '" ' + (more || '') + '/>';
  const circ = (x, y, r, fill, more) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" ' + (more || '') + '/>';
  const text = (x, y, size, t, fill, anchor) => '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="' + (anchor || 'middle') + '" fill="' + (fill || C.ink) + '" ' + F + '>' + t + '</text>';
  const minus = (n) => String(n).replace('-', '−');
  const money = (n) => '£' + n.toFixed(2);

  /* the things in the shop, one cut-out each */
  const G = {
    apple: '<path d="M32 20c-6-5-20-3-20 13 0 13 9 23 15 23 2 0 3-1 5-1s3 1 5 1c6 0 15-10 15-23 0-16-14-18-20-13z" fill="#CE6A5C"/><path d="M32 20c0-6 2-9 5-12" stroke="#7a5038" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M36 14c4-6 10-6 13-5-1 5-7 8-13 5z" fill="#7FA577"/>',
    banana: '<path d="M14 14c0 22 14 36 38 34 3 0 4-5 1-6C36 38 25 28 21 12c-1-3-7-2-7 2z" fill="#E9C35B"/><path d="M18 20c5 14 15 23 30 26" stroke="#C99F3B" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M14 13l1-5 5 0 1 4z" fill="#7a5a2b"/>',
    juice: '<path d="M18 20h28v34a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z" fill="#E99A56"/><path d="M18 20l5-8h18l5 8z" fill="#C97A38"/><circle cx="32" cy="38" r="9" fill="#FFF1DA"/><circle cx="32" cy="38" r="5.500" fill="#EFB777"/><path d="M36 12l3-8 6 0" stroke="#6C8DAF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    bread: '<path d="M10 26c0-9 9-13 22-13s22 4 22 13c0 4-2 6-4 7v16a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V33c-2-1-4-3-4-7z" fill="#C98F54"/><path d="M16 27c0-6 7-8 16-8s16 2 16 8c0 3-2 4-4 5v13a2 2 0 0 1-2 2H22a2 2 0 0 1-2-2V32c-2-1-4-2-4-5z" fill="#F1D9AE"/>',
    book: '<path d="M14 10h32a4 4 0 0 1 4 4v36H18a4 4 0 0 0-4 4z" fill="#5C88B0"/><path d="M14 54a4 4 0 0 1 4-4h32v6H18a4 4 0 0 1-4-2z" fill="#F6EEDC"/><path d="M14 10v44" stroke="#3C6388" stroke-width="4"/><rect x="24" y="19" width="18" height="10" rx="2" fill="#F6EEDC"/>',
    ball: '<circle cx="32" cy="33" r="23" fill="#D9776A"/><path d="M32 10a23 23 0 0 1 20 12c-8 6-30 7-41 2a23 23 0 0 1 21-14z" fill="#F6EEDC"/><path d="M12 44c10 4 30 4 40-1a23 23 0 0 1-40 1z" fill="#5C93BF"/>',
    pencil: '<g transform="rotate(42 32 32)"><rect x="26" y="6" width="12" height="38" fill="#E9C35B"/><rect x="30" y="6" width="4" height="38" fill="#CFA642"/><rect x="26" y="2" width="12" height="6" rx="2" fill="#D98F85"/><path d="M26 44h12l-6 14z" fill="#F1D9AE"/><path d="M30 53h4l-2 5z" fill="#33415c"/></g>',
    milk: '<path d="M22 24l3-8V8h14v8l3 8v30a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill="#FBF6EA"/><rect x="24" y="5" width="16" height="7" rx="2" fill="#5C93BF"/><rect x="22" y="32" width="20" height="13" fill="#A8C7DD"/>',
    hat: '<path d="M14 40c0-18 8-27 18-27s18 9 18 27z" fill="#9484B8"/><rect x="10" y="38" width="44" height="12" rx="6" fill="#BBAED8"/><circle cx="32" cy="11" r="6" fill="#E6DDF0"/><path d="M24 37c0-10 2-17 5-22M40 37c0-10-2-17-5-22" stroke="#786A9C" stroke-width="2.500" fill="none"/>',
    cake: '<path d="M8 32h48v18a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#CF9A62"/><path d="M8 32c0-7 10-12 24-12s24 5 24 12c0 5-5 6-7 2-2 5-8 5-10 0-2 5-10 5-12 0-2 5-8 5-10 0-3 4-9 3-9-2z" fill="#F1CBCB"/><path d="M32 20v-9" stroke="#5C93BF" stroke-width="4" stroke-linecap="round"/><path d="M32 9c-3-3 0-6 0-8 2 2 3 5 0 8z" fill="#E9A84C"/>',
    kite: '<path d="M34 4l16 20-18 24-16-22z" fill="#6FA889"/><path d="M34 4l-2 44M16 26l34-2" stroke="#FBF6EA" stroke-width="2"/><path d="M34 4l16 20-17 1z" fill="#EBB777"/><path d="M32 48c-6 4 4 7-3 12" stroke="#5B4B38" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
    cup: '<path d="M44 24h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#3E739F" stroke-width="5"/><path d="M12 18h32v20a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14z" fill="#5C93BF"/><ellipse cx="28" cy="18" rx="16" ry="4" fill="#DDE8EC"/><rect x="12" y="29" width="32" height="5" fill="#EAF0EE"/>'
  };
  const goods = (name, x, y, s, id) => '<svg class="pp-cut" ' + (id ? 'data-id="' + id + '" ' : '') + 'style="left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px" viewBox="0 0 64 64" role="img" aria-label="' + name + '">' + G[name] + '</svg>';
  const priceTag = (x, y, t) => svg(x, y, 92, 40, '<path d="M16 1H86a5 5 0 0 1 5 5V34a5 5 0 0 1-5 5H16L1 20z" fill="' + C.card + '"/>' + circ(17, 20, 4, '#CDB07C') + text(56, 28, 22, t), 'pp-cut');
  const ground = (y, h, fill, cls) => '<div class="pp-cut ' + (cls || '') + '" style="left:-900px;top:' + y + 'px;width:2440px;height:' + h + 'px;background:' + fill + '"></div>';

  const pizza = (r) => circ(r, r, r, '#D29A56') + circ(r, r, r * 0.84, '#F3D98C') + [[0.62, 0.6], [1.35, 0.66], [1.0, 1.05], [0.6, 1.36], [1.36, 1.38]].map((p) => circ(p[0] * r, p[1] * r, r * 0.16, '#C96555')).join('');
  const egg = '<path d="M17 2c8 0 14 12 14 21 0 10-6 15-14 15S3 33 3 23C3 14 9 2 17 2z" fill="#F0D3AE"/>';
  const eggBox = rect(0, 20, 150, 88, 12, '#A3AF98') + rect(6, 8, 138, 92, 12, '#B8C3AC') + [0, 1, 2, 3, 4, 5].map((i) => circ(31 + (i % 3) * 44, 33 + Math.floor(i / 3) * 42, 17, '#98A48C')).join('');
  const SHIRT = ['#D9776A', '#5C93BF', '#E9B75B', '#7FA577', '#9484B8'], HAIR = ['#5A3C28', '#2F2620', '#B5793F', '#3C2C22', '#8A5A34'], SKIN = ['#F0C9A4', '#B57B52', '#E3B086', '#8A5B3C', '#F3D3B4'];
  const child = (i) => '<path d="M4 62c0-17 6-24 16-24s16 7 16 24z" fill="' + SHIRT[i % 5] + '"/>' + circ(20, 21, 14, SKIN[(i * 2) % 5]) + '<path d="M5 21C4 8 12 3 20 3s16 5 15 18c-4-7-9-9-15-9s-11 2-15 9z" fill="' + HAIR[(i * 3) % 5] + '"/>';
  const SEAT = 46;
  const car = (n, fill, dark) => { const w = n * SEAT + 46; return '<path d="M4 92V74q0-10 10-12l10-40q3-12 16-12h' + (w - 64) + 'q12 0 14 12l6 38q10 2 10 12v18q0 6-6 6H10q-6 0-6-4z" fill="' + fill + '"/>' + rect(30, 20, w - 56, 40, 8, '#EAF1EE') + rect(4, 74, w - 8, 6, 3, dark) + circ(44, 96, 15, '#4A4C50') + circ(44, 96, 6, '#D9D3C4') + circ(w - 44, 96, 15, '#4A4C50') + circ(w - 44, 96, 6, '#D9D3C4'); };

  /* one whole = a strip of ten pieces */
  function strips(v, y0, fill, dark, id) {
    if (!v || v <= 0 || v > 9.95) return '';
    const tenths = Math.round(v * 10), n = Math.ceil(tenths / 10), out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(10, tenths - i * 10), col = n > 3 || id !== 'r' ? i % 3 : 1, w = 190, x = n <= 3 && id === 'r' ? 225 : 20 + col * 205, y = y0 + (n <= 3 && id === 'r' ? i : Math.floor(i / 3)) * 52;
      out.push(svg(x, y, w, 40, rect(0, 0, w, 40, 6, 'none', 'stroke="#A3927A" stroke-width="2" stroke-dasharray="5 5"'), ''));
      out.push(svg(x, y, k * 19, 40, rect(0, 0, k * 19, 40, 6, fill) + Array.from({ length: k - 1 }, (_, j) => '<path d="M' + (j + 1) * 19 + ' 6v28" stroke="' + dark + '" stroke-width="1.600"/>').join(''), 'pp-cut', id + i));
    }
    return out.join('');
  }

  const SC = {
    /* ---------- longer numbers ---------- */
    door: {
      sky: '#E6D3B8',
      draw: (s) => ground(-300, 640, '#D8A78B', 'is-far') + ground(334, 300, '#A9BC95') +
        svg(196, 22, 248, 318, rect(0, 0, 248, 318, 10, '#F2E4CB')) + '<div class="hall" style="left:216px;top:42px;width:208px;height:298px"></div>' + svg(276, 176, 88, 164, '<path d="M22 164V104h44v60z" fill="#C9835F"/><path d="M44 108C40 70 22 62 10 44c22 2 30 18 34 34 2-26 0-48 18-72 8 26-8 48-12 70 8-16 18-22 32-22-10 20-34 24-38 54z" fill="#7FA577"/>') +
        '<div class="leaf" data-id="leaf" style="left:216px;top:42px;width:208px;height:298px">' + svg(0, 0, 208, 298, rect(0, 0, 208, 298, 6, '#4F8395') + rect(24, 128, 160, 60, 5, '#457587') + rect(24, 206, 160, 70, 5, '#457587') + circ(184, 196, 0, C.lemon)) + svg(34, 26, 140, 82, rect(0, 0, 140, 82, 8, C.cream) + text(70, 59, 54, s.n)) + '<i class="pp-pin" style="left:172px;top:150px;width:22px;height:22px"></i></div>' +
        svg(20, 236, 130, 110, '<path d="M8 110C-6 70 18 58 28 62 26 30 66 14 80 44c26-10 48 16 34 38 12 6 12 20 8 28z" fill="#7FA577"/>', 'pp-cut is-near') + svg(496, 254, 120, 92, '<path d="M8 92C-6 60 18 46 30 52 30 22 70 12 80 40c24-6 42 16 30 34 8 4 8 12 6 18z" fill="#6D9668"/>', 'pp-cut is-near'),
      answered(el) { el.classList.add('is-open'); return wait(700); }
    },
    bus: {
      sky: C.sky,
      draw: (s) => '<div class="pp-cut is-far" style="left:-80px;top:120px;width:460px;height:460px;border-radius:50%;background:#A9C6A0"></div><div class="pp-cut is-far" style="left:300px;top:160px;width:620px;height:560px;border-radius:50%;background:#93B58C"></div>' + ground(300, 300, '#9A9A96') + ground(348, 6, '#F2E4CB') +
        '<div class="bus" data-id="bus" style="left:88px;top:70px;width:464px;height:270px">' + svg(0, 0, 464, 262, rect(0, 10, 464, 220, 26, '#CB6455') + rect(0, 168, 464, 14, 0, '#F2E4CB') + [0, 1, 2, 3].map((i) => rect(24 + i * 76, 94, 62, 58, 6, '#E8F0EC')).join('') + rect(336, 94, 60, 136, 6, '#E8F0EC') + '<path d="M366 94v136" stroke="#CB6455" stroke-width="5"/>' + rect(410, 94, 54, 58, 6, '#E8F0EC') + circ(98, 230, 30, '#45474B') + circ(98, 230, 12, '#D9D3C4') + circ(300, 230, 30, '#45474B') + circ(300, 230, 12, '#D9D3C4')) + svg(136, 20, 192, 66, rect(0, 0, 192, 66, 8, '#33383D') + text(96, 50, 48, s.n, '#F4D277')) + '</div>',
      start(el) { el.classList.add('is-in'); },
      answered(el) { el.classList.add('is-off'); return wait(900); }
    },
    card: {
      sky: '#EAD9E2',
      draw: (s) => ground(286, 300, '#C9A9BA', 'is-far') + svg(150, 52, 340, 250, rect(0, 0, 340, 250, 14, C.cream) + text(170, 168, 128, s.n)) + '<i class="pp-pin" style="left:307px;top:38px;width:28px;height:28px"></i>',
      answered: () => wait(300)
    },
    /* ---------- tenths: a strip is one whole, cut into ten ---------- */
    bars: {
      sky: '#EFE3CB',
      draw: () => '<div class="live"></div>',
      typing(el, s, v) {
        const y = v.op ? (v.a > 3 ? 40 : 60) : 130;
        el.querySelector('.live').innerHTML = v.empty ? '' : strips(v.a, y, C.blue, C.blueD, 'a') + (v.b ? strips(v.b, 220, C.orange, C.orangeD, 'b') : '');
      },
      async equals(el, s, ev) {
        if (ev.plain || !(ev.result > 0) || ev.result > 9.9) return;
        const t1 = Math.round(ev.a * 10), t = Math.round(ev.result * 10), n = Math.ceil(t / 10), out = []; if (ev.op !== '+') return;
        el.querySelector('.live').classList.add('is-gone'); await wait(420);
        for (let i = 0; i < n; i++) {
          const k = Math.min(10, t - i * 10), x = 130, w = 38, y = 24 + i * 56;
          out.push(svg(x, y, 380, 44, rect(0, 0, 380, 44, 6, 'none', 'stroke="#A3927A" stroke-width="2" stroke-dasharray="5 5"'), ''));
          const first = Math.max(0, Math.min(k, t1 - i * 10)), cut = (from, m, fill, dark) => (m > 0 ? svg(x + from * w, y, m * w, 44, rect(0, 0, m * w, 44, 6, fill) + Array.from({ length: m - 1 }, (_, j) => '<path d="M' + (j + 1) * w + ' 7v30" stroke="' + dark + '" stroke-width="2"/>').join('')) : '');
          out.push(cut(0, first, C.blue, C.blueD) + cut(first, k - first, C.orange, C.orangeD));
        }
        const L = el.querySelector('.live'); L.innerHTML = out.join('') + '<b class="count" style="left:220px;top:' + Math.min(326, 34 + n * 56) + 'px;width:200px">' + CalcLogic.format(ev.result) + '</b>'; L.classList.remove('is-gone');
        return wait(700);
      },
      answered: () => wait(350)
    },
    /* ---------- the till: what he types comes out as money ---------- */
    receipt: {
      sky: '#DCE5DA',
      draw(s) {
        const list = s.items || [], big = !list.length, x = big ? 200 : 372;
        let shelf = '';
        if (list.length) {
          shelf = svg(12, 0, 332, 380, rect(0, 0, 332, 380, 10, '#C99B6B') + rect(16, 16, 300, 348, 6, '#E8C99C'));
          const rows = list.length === 1 ? [[104, 92]] : list.length === 2 ? [[104, 16], [104, 196]] : [[34, 16], [190, 16], [112, 196]], size = list.length === 1 ? 150 : 112;
          rows.filter((p, i) => !i || p[1] !== rows[i - 1][1]).forEach((p) => { shelf += svg(28, p[1] + size, 300, 14, rect(0, 0, 300, 14, 3, '#B98755')); });
          list.forEach((g, i) => { const p = rows[i]; shelf += goods(g[0], p[0] + (size > 120 ? -4 : 6), p[1] + 2, size) + priceTag(p[0] + size / 2 - 40, p[1] + size + 4, CalcPuzzles.tag(g[1])); });
        }
        const share = s.share ? svg(40, 120, 130, 130, circ(65, 65, 62, C.lemon) + text(65, 80, 38, '£' + s.share[0])) + svg(470, 120, 130, 130, '<g transform="translate(24 20) scale(1.5)">' + child(1) + '</g>') + svg(488, 262, 92, 44, rect(0, 0, 92, 44, 6, C.card) + text(46, 31, 24, '÷ ' + s.share[1])) : '';
        return ground(330, 300, '#B7A58C') + shelf + share + '<div class="paper" style="left:' + x + 'px;width:' + (big ? 240 : 224) + 'px">' + '<div class="roll"></div></div>' +
          svg(x - 22, 268, big ? 284 : 268, 104, rect(0, 14, big ? 284 : 268, 90, 14, '#B65E4B') + rect(14, 0, big ? 256 : 240, 34, 10, '#CB7461') + rect(22, 12, big ? 240 : 224, 8, 4, '#7E3A2C') + [0, 1, 2, 3, 4, 5].map((i) => rect(34 + i * 36, 54, 26, 16, 4, '#F2E0C2')).join('') + rect(34, 78, 206, 10, 5, '#8F4636'), 'pp-cut is-near');
      },
      lines(el, rows) { el.querySelector('.roll').innerHTML = rows.map((r) => '<p class="' + (r[2] || '') + '"><span>' + r[0] + '</span><b>' + r[1] + '</b></p>').join('') || '<p class="empty"><span></span><b>£ – . – –</b></p>'; },
      typing(el, s, v) {
        if (s.read !== undefined || v.empty) { SC.receipt.lines(el, []); return; }
        const nums = v.parts.filter((p) => p.n !== undefined).map((p) => p.v), rows = nums.filter((n) => n >= 0 && n < 1000).map((n, i) => [s.pay ? (i ? 'Price' : 'You pay') : s.share ? (i ? '' : 'Money') : 'Price ' + (i + 1), s.share && i ? '÷ ' + n : (s.pay && i ? '− ' : '') + money(n)]);
        SC.receipt.lines(el, rows);
      },
      equals(el, s, ev) {
        if (s.share) { el.querySelector('.roll').insertAdjacentHTML('beforeend', '<p class="total"><span>Each</span><b>£' + CalcLogic.format(ev.result) + '</b></p>'); return wait(600); }
        if (ev.plain || !isFinite(ev.result)) return wait(300);
        el.querySelector('.roll').insertAdjacentHTML('beforeend', '<p class="total"><span>' + (s.pay ? 'Change' : 'Total') + '</span><b>' + (ev.result < 0 ? '−' : '') + money(Math.abs(ev.result)) + '</b></p>');
        return wait(700);
      },
      answered(el, s) { if (s.read === undefined) return wait(200); SC.receipt.lines(el, [['Price', money(s.read), 'total']]); return wait(800); }
    },
    /* ---------- between two pennies ---------- */
    penny: {
      sky: '#EFE3CB',
      draw(s) {
        const show = CalcLogic.format(s.v), d = show.indexOf('.'), lo = Math.floor(s.v * 100 + 1e-9) / 100, k = (s.v - lo) * 100, x = 110 + 420 * k;
        return ground(276, 300, '#C7B08A', 'is-far') + svg(80, 26, 480, 104, rect(0, 0, 480, 104, 8, C.cream) + '<text x="36" y="70" font-size="54" fill="' + C.ink + '" ' + F + '>£' + show.slice(0, d + 3) + '<tspan dx="9" fill="' + C.orangeD + '">' + show.charAt(d + 3) + '</tspan><tspan dx="9" font-size="34" fill="#8D7C64">' + show.slice(d + 4) + '</tspan></text>') + '<i class="ring" data-id="ring"></i>' +
          svg(70, 192, 500, 40, rect(0, 12, 500, 16, 8, '#A9835A') + '<path d="M40 2v36M460 2v36" stroke="#6B4F33" stroke-width="5" stroke-linecap="round"/><path d="M250 0v40" stroke="#6B4F33" stroke-width="3" stroke-dasharray="5 5"/>') +
          svg(40, 246, 140, 52, rect(0, 0, 140, 52, 7, C.card) + text(70, 36, 26, money(lo)), 'pp-cut', 'lo') + svg(460, 246, 140, 52, rect(0, 0, 140, 52, 7, C.card) + text(70, 36, 26, money(lo + 0.01)), 'pp-cut', 'hi') + '<span class="note" style="left:270px;top:246px;width:100px">halfway</span>' +
          '<i class="pp-pin slide" data-id="pin" style="left:' + (x - 21) + 'px;top:188px;width:42px;height:42px"></i>';
      },
      start(el) { const t = el.querySelector('tspan'), b = t.getBoundingClientRect(), s = el.getBoundingClientRect(), k = s.width / W || 1, r = el.querySelector('.ring'); r.style.left = (b.left - s.left) / k - 7 + 'px'; r.style.width = b.width / k + 14 + 'px'; r.style.top = '40px'; },
      answered(el, s) { const third = Math.floor(s.v * 1000 + 1e-9) % 10; el.querySelector('[data-id="pin"]').style.left = (third >= 5 ? 530 : 110) - 21 + 'px'; return wait(900); }
    },
    /* ---------- what is left over ---------- */
    pizzas: {
      sky: '#E7D3C6',
      draw(s) {
        const n = s.a, r = n > 7 ? 44 : 50, gap = Math.min(2 * r + 14, 600 / n), x0 = (W - gap * (n - 1)) / 2;
        let out = ground(-300, 1200, '#D6B79C', 'is-far') + [0, 1].map((p) => svg(24 + p * 302, 168, 290, 200, '<ellipse cx="145" cy="100" rx="142" ry="96" fill="#F6EFDF"/><ellipse cx="145" cy="100" rx="112" ry="74" fill="#EBE1CB"/>')).join('');
        for (let i = 0; i < n; i++) {
          const x = x0 + i * gap - r;
          if (i < n - 1) out += svg(x, 30, 2 * r, 2 * r, pizza(r), 'pp-cut go', 'p' + i);
          else out += [0, 1].map((h) => svg(x, 30, 2 * r, 2 * r, '<clipPath id="half' + h + '"><rect x="' + (h ? r : 0) + '" y="0" width="' + r + '" height="' + 2 * r + '"/></clipPath><g clip-path="url(#half' + h + ')">' + pizza(r) + '</g>', 'pp-cut go', 'h' + h)).join('');
        }
        return out;
      },
      async equals(el, s, ev) {
        if (Math.abs(ev.result - s.a / s.b) > 1e-6) return;
        const q = (s.a - 1) / 2, r = s.a > 7 ? 44 : 50, spots = q === 1 ? [[0, 0]] : q === 2 ? [[-46, 0], [46, 0]] : q === 3 ? [[-52, -30], [52, -30], [0, 34]] : [[-52, -34], [52, -34], [-52, 38], [52, 38]], put = (id, p, dx, dy) => { const e = el.querySelector('[data-id="' + id + '"]'); e.style.left = 24 + p * 302 + 145 + dx - r + 'px'; e.style.top = 268 + dy - r + 'px'; };
        for (let i = 0; i < s.a - 1; i++) { const p = i % 2, k = Math.floor(i / 2); put('p' + i, p, spots[k][0] * 0.95 + (q > 2 ? 0 : -18), spots[k][1]); await wait(330); }
        await wait(450); put('h0', 0, q > 2 ? 116 : 112, 0); put('h1', 1, q > 2 ? 60 : 62, 0); return wait(900);
      },
      answered: () => wait(200)
    },
    eggs: {
      sky: '#DCE3CF',
      draw(s) {
        const boxes = Math.ceil(s.a / s.b), gap = boxes > 3 ? 156 : 190, bx = (i) => (W - gap * (boxes - 1)) / 2 + i * gap - 75;
        let out = ground(150, 500, '#C4A47E', 'is-far');
        for (let i = 0; i < boxes; i++) out += svg(bx(i), 222, 150, 112, eggBox, 'pp-cut', 'box' + i);
        for (let i = 0; i < s.a; i++) out += svg(40 + (i % 12) * 47, 26 + Math.floor(i / 12) * 52, 34, 40, egg, 'pp-cut go', 'e' + i);
        return out;
      },
      async equals(el, s, ev) {
        if (Math.abs(ev.result - s.a / s.b) > 1e-6) return;
        const boxes = Math.ceil(s.a / s.b), gap = boxes > 3 ? 156 : 190;
        for (let i = 0; i < s.a; i++) { const b = Math.floor(i / 6), k = i % 6, e = el.querySelector('[data-id="e' + i + '"]'); e.style.left = (W - gap * (boxes - 1)) / 2 + b * gap - 75 + 31 + (k % 3) * 44 - 17 + 'px'; e.style.top = 222 + 33 + Math.floor(k / 3) * 42 - 24 + 'px'; await wait(90); }
        return wait(900);
      },
      answered(el, s) { for (let i = 0; i < Math.floor(s.a / s.b); i++) el.querySelector('[data-id="box' + i + '"]').classList.add('is-ringed'); return wait(700); }
    },
    cars: {
      sky: C.sky,
      place(s) { const cars = Math.ceil(s.a / s.b), w = s.b * SEAT + 46, k = Math.min(1, 612 / (Math.min(2, cars) * (w + 12))); return { cars: cars, w: w, k: k, at: (i) => [14 + (i % 2) * (w + 14) * k + (i === cars - 1 && cars % 2 ? 0 : 0), i < 2 ? 122 : 238] }; },
      draw(s) {
        const P = SC.cars.place(s), full = Math.floor(s.a / s.b), step = Math.min(44, 600 / s.a);
        let out = '<div class="pp-cut is-far" style="left:-60px;top:52px;width:560px;height:420px;border-radius:50%;background:#A9C6A0"></div>' + ground(86, 20, '#D8CBB2') + ground(104, 500, '#8F9294');
        const seat = (x, y, k, inner, w, h, cls, id) => '<svg class="' + cls + '" data-id="' + id + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w * k + 'px;height:' + h * k + 'px" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>';
        for (let i = 0; i < full + 1; i++) { const p = P.at(i); out += seat(p[0], p[1], P.k, car(s.b, ['#D9A548', '#6B9AA8', '#C97B6A', '#93A97F'][i % 4], ['#B3832E', '#4C7885', '#A25A4A', '#6E865B'][i % 4]), P.w, 112, 'pp-cut go' + (i === full ? ' is-coming' : ''), 'car' + i); }
        for (let i = 0; i < s.a; i++) out += seat(20 + i * step, 34, 1, child(i), 40, 62, 'pp-cut go kid', 'k' + i);
        return out;
      },
      sit(el, s, i) { const P = SC.cars.place(s), c = Math.floor(i / s.b), p = P.at(c), e = el.querySelector('[data-id="k' + i + '"]'); e.classList.add('is-in'); e.style.width = 40 * P.k * 0.86 + 'px'; e.style.height = 62 * P.k * 0.86 + 'px'; e.style.left = p[0] + (30 + (i % s.b) * SEAT) * P.k + 'px'; e.style.top = p[1] + 14 * P.k + 'px'; },
      async equals(el, s, ev) {
        if (Math.abs(ev.result - s.a / s.b) > 1e-6) return;
        for (let i = 0; i < Math.floor(s.a / s.b) * s.b; i++) { SC.cars.sit(el, s, i); await wait(150); }
        return wait(800);
      },
      async answered(el, s) { const full = Math.floor(s.a / s.b); el.querySelector('[data-id="car' + full + '"]').classList.remove('is-coming'); await wait(800); for (let i = full * s.b; i < s.a; i++) SC.cars.sit(el, s, i); return wait(900); }
    },
    /* ---------- above and below zero ---------- */
    line: {
      sky: '#F3DDC4', X: (n) => W / 2 + n * 29,
      draw(s) {
        const X = SC.line.X;
        let out = '<div class="pp-cut is-far" style="left:-900px;top:-300px;width:' + (900 + X(0)) + 'px;height:1200px;background:#BFD6E2"></div>' + svg(14, 196, 612, 40, rect(0, 10, 612, 18, 9, '#A9835A'));
        for (let n = -10; n <= 10; n++) out += '<b class="tick' + (n ? '' : ' zero') + (n % 5 ? '' : ' five') + '" style="left:' + (X(n) - 20) + 'px;top:' + (n ? 240 : 236) + 'px">' + minus(n) + (s.cold && n % 5 === 0 ? '°' : '') + '</b><i class="notch" style="left:' + (X(n) - 1.5) + 'px;top:206px"></i>';
        return out + '<span class="note" style="left:60px;top:300px;width:200px">below zero</span><span class="note" style="left:380px;top:300px;width:200px">above zero</span>' +
          (s.cold ? svg(520, 24, 84, 84, circ(42, 42, 38, C.lemon)) + svg(44, 26, 92, 92, '<path d="M46 4v84M10 25l72 42M82 25L10 67M46 18l-10-9M46 18l10-9M46 74l-10 9M46 74l10 9" stroke="#F8F4E8" stroke-width="7" stroke-linecap="round" fill="none"/>') : '') + '<i class="was" data-id="was" hidden></i><i class="pp-pin slide" data-id="pin"></i>';
      },
      put(el, n, was) { const p = el.querySelector('[data-id="pin"]'), w = el.querySelector('[data-id="was"]'); n = Math.max(-10.7, Math.min(10.7, n)); p.style.left = SC.line.X(n) - 24 + 'px'; if (was !== undefined) { w.hidden = false; w.style.left = SC.line.X(Math.min(n, was)) + 'px'; w.style.width = Math.abs(was - n) * 29 + 'px'; } else w.hidden = true; },
      start(el, s) { SC.line.put(el, s.start === undefined ? 0 : s.start); },
      typing(el, s, v) { SC.line.put(el, v.empty ? (s.start === undefined ? 0 : s.start) : v.a); },
      equals(el, s, ev) { if (!isFinite(ev.result)) return; SC.line.put(el, ev.result, ev.op ? ev.a : undefined); return wait(1000); },
      answered: () => wait(700)
    },
    /* ---------- which part first ---------- */
    expr: {
      sky: '#E3DAE8',
      draw: (s) => ground(318, 300, '#BFAFCB', 'is-far') + '<div class="sheets"><p class="pp-card">' + SC.expr.mark(s.text, s.hot) + '</p></div>',
      mark: (t, hot) => (hot ? t.replace(hot, '<mark>' + hot + '</mark>') : t),
      async equals(el, s, ev) {
        const box = el.querySelector('.sheets'), ok = s.steps.length && Math.abs(Number(s.steps[s.steps.length - 1]) - ev.result) < 1e-6;
        if (s.first && ok) box.innerHTML = '<p class="pp-card">' + SC.expr.mark(s.first, s.first.match(/\([^)]*\)/)[0]) + '</p>';
        if (!ok) { box.insertAdjacentHTML('beforeend', '<p class="pp-card">' + CalcLogic.format(ev.result) + '</p>'); return wait(700); }
        for (const t of s.steps) { await wait(550); box.insertAdjacentHTML('beforeend', '<p class="pp-card">' + t + '</p>'); }
        return wait(700);
      },
      typing(el, s, v) { if (v.empty) { const b = el.querySelector('.sheets'); while (b.children.length > 1) b.lastChild.remove(); } },
      answered: () => wait(200)
    },
    /* ---------- two calculators ---------- */
    twin: {
      sky: '#D9E2DE',
      draw: () => ground(300, 300, '#A9B9AE', 'is-far') + '<div class="two" data-id="basic"></div><div class="two" data-id="phone"></div><b class="who" style="left:32px">The old one</b><b class="who" style="left:310px">The phone</b>',
      start(el, s, self) { self.pads = ['basic', 'phone'].map((m) => { const p = self.o.pads(el.querySelector('[data-id="' + m + '"]'), { mode: m, skin: m === 'phone' ? 'phone' : 'classic', extra: s.keys && s.keys.indexOf('%') >= 0 ? ['%', '', '', ''] : null }); p.el.setAttribute('aria-hidden', 'true'); p.el.querySelectorAll('button').forEach((b) => { b.tabIndex = -1; }); return p; }); },
      typing(el, s, v, self) { self.pads.forEach((p) => { const now = p.view(); if (v.empty) p.reset(); else if (v.typed.length === now.typed.length + 1 && now.result === null) p.press(v.typed[v.typed.length - 1]); else if (v.result === null) p.load(v.typed); }); },
      equals(el, s, ev, self) { self.pads.forEach((p) => { if (p.view().result === null) p.press('='); }); return wait(900); },
      answered: () => wait(300),
      async play(el, s, self) { for (const k of s.keys) { self.pads.forEach((p) => p.press(k)); await wait(620); } }
    },
    /* ---------- a hundred percent, cut into ten ---------- */
    percent: {
      sky: '#F0DFC9',
      draw(s) {
        let out = ground(292, 300, '#CDB08C', 'is-far') + svg(30, 54, 580, 54, '<path d="M6 48V26H574V48" fill="none" stroke="#8D7C64" stroke-width="3"/>', '') + svg(196, 26, 248, 50, rect(0, 0, 248, 50, 7, C.card) + text(124, 34, 24, '100% is ' + s.a));
        for (let i = 0; i < 10; i++) out += svg(36 + i * 57, 122, 52, 96, rect(0, 0, 52, 96, 5, C.blue) + text(26, 56, 17, '10%', '#fff'), 'pp-cut bit', 'b' + i);
        return out + '<div class="part" data-id="part"></div>';
      },
      typing(el, s, v) { if (!v.empty) return; el.querySelectorAll('.bit.is-out').forEach((b) => b.classList.remove('is-out')); el.querySelector('.part').innerHTML = ''; },
      async equals(el, s, ev) {
        const part = s.a * s.p / 100;
        if (ev.op === '×' && Math.abs(ev.result - part) < 1e-6) {
          for (let i = 0; i < s.p / 10; i++) { el.querySelector('[data-id="b' + i + '"]').classList.add('is-out'); await wait(230); }
          el.querySelector('.part').innerHTML = svg(196, 282, 248, 58, rect(0, 0, 248, 58, 7, C.cream) + text(124, 39, 27, s.p + '% is ' + part));
          return wait(700);
        }
        if (ev.op === '−' && Math.abs(ev.result - (s.a - part)) < 1e-6) for (let i = 0; i < s.p / 10; i++) el.querySelector('[data-id="b' + i + '"]').classList.add('is-out');
        if (ev.op === '−' && Math.abs(ev.result - (s.a - part)) < 1e-6) el.querySelector('.part').innerHTML = svg(176, 282, 288, 58, rect(0, 0, 288, 58, 7, C.cream) + text(144, 39, 27, s.a + ' − ' + part + ' is ' + (s.a - part)));
        return wait(500);
      },
      answered: () => wait(200)
    }
  };

  function create(el, o) {
    const self = { o: o || {}, pads: null };
    let spec = null, sheet = null, S = null;
    function fit() {
      if (!sheet) return;
      const w = el.clientWidth, h = el.clientHeight, k = Math.min(w / (W + 24), h / (H + 8));
      sheet.style.transform = 'translate(' + (w - W * k) / 2 + 'px,' + (h - H * k) / 2 + 'px) scale(' + k + ')';
    }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(el); else window.addEventListener('resize', fit);
    const api = {
      set(sp) {
        spec = sp || null; S = spec ? SC[spec.type] : null; self.pads = null; sheet = null;
        el.hidden = !spec; el.innerHTML = '';
        if (!S) return;
        el.style.backgroundColor = S.sky;
        el.innerHTML = '<div class="sheet-of sc-' + spec.type + '" style="width:' + W + 'px;height:' + H + 'px">' + S.draw(spec) + '</div>';
        sheet = el.firstChild; fit(); void sheet.offsetWidth;
        if (S.start) S.start(sheet, spec, self);
      },
      typing(v) { if (S && S.typing) S.typing(sheet, spec, v, self); },
      equals(ev) { return Promise.resolve(S && S.equals ? S.equals(sheet, spec, ev, self) : null); },
      answered() { return Promise.resolve(S && S.answered ? S.answered(sheet, spec, self) : null); },
      play() { return Promise.resolve(S && S.play ? S.play(sheet, spec, self) : null); },
      get spec() { return spec; }
    };
    return api;
  }
  window.Scenes = { create: create, goods: goods, C: C };
})();
