/* Calculator Studio – the dots (maths/calculator/dots.js).
   One canvas. Every number is real dots: ones, long tens (10 dots) and hundreds (10 × 10), or £1 / 10p / 1p coins.
   The first number is always blue and the second always orange.

   const dots = Dots.create(canvas, { calm: () => bool, onCount: (n) => {} });
     dots.look({ money, rowsOf, wells, groups, mix, percent })   how this puzzle is drawn
     dots.follow(calc.view())        after every key: show the numbers typed so far (returns a promise)
     dots.equals(ev)                 after = : act the sum out (returns a promise)
     dots.show(n | [rows, inRow] | { a, op, b })   a picture to count or think about
     dots.play(a, op, b)             act out a whole sum with no numbers
     dots.clear() · dots.pulse() · dots.picture(fn)
   Pieces glide from where they are to where they belong; a new call simply carries on from there. */
(function () {
  'use strict';

  const INK = '#33415c', BLUE = 'blue', ORANGE = 'orange', GREEN = '#2f8f6b';
  const PAINT = {
    blue: ['#8fc0ea', '#4a8fd0', '#2c6aa8'], orange: ['#ffcf94', '#f09a48', '#cf7424'],
    gold: ['#ffe9a6', '#e9b93c', '#b98516'], silver: ['#f6f8fa', '#bfc8d2', '#8f9ba8'], copper: ['#f3b992', '#c97a49', '#99532b']
  };
  const COIN = { gold: '£1', silver: '10p', copper: '1p' };
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const isInt = (n) => Math.abs(n - Math.round(n)) < 1e-9;

  function create(canvas, o) {
    o = o || {};
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, raf = 0, run = 0, uid = 0, look = {}, last = null, custom = null, busy = null, speed = 1;
    let pieces = new Map();
    const sprites = new Map(), waiting = [];
    const calm = () => !!(o.calm && o.calm());

    /* ---------- painting ---------- */
    function sprite(color, d) {
      const px = Math.max(4, Math.round(d * dpr)), key = color + px;
      if (sprites.has(key)) return sprites.get(key);
      const c = document.createElement('canvas'), pad = Math.ceil(px * 0.22);
      c.width = c.height = px + pad * 2;
      const g = c.getContext('2d'), r = px / 2, m = pad + r, p = PAINT[color];
      // a counter punched out of thick card: its cut edge below, the light catching the top left (kit/paper.css)
      const thick = px > 10 ? px * 0.038 : 0;
      if (px > 10) { g.shadowColor = 'rgba(74,52,28,.34)'; g.shadowBlur = px * 0.12; g.shadowOffsetX = px * 0.04; g.shadowOffsetY = px * 0.07; }
      g.fillStyle = p[2]; g.beginPath(); g.arc(m, m + thick, r - thick, 0, 7); g.fill();
      g.shadowColor = 'transparent';
      g.fillStyle = p[1]; g.beginPath(); g.arc(m, m - thick, r - thick, 0, 7); g.fill();
      if (px > 16) { g.strokeStyle = p[0]; g.lineWidth = px * 0.035; g.beginPath(); g.arc(m, m - thick, r - thick - px * 0.018, Math.PI * 0.95, Math.PI * 1.75); g.stroke(); }
      if (COIN[color]) {
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = px * 0.045; g.beginPath(); g.arc(m, m, r * 0.8, 0, 7); g.stroke();
        g.fillStyle = 'rgba(52,38,16,.82)'; g.font = '700 ' + px * 0.33 + 'px Quicksand, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(COIN[color], m, m + px * 0.02);
      }
      const s = { c: c, k: (px + pad * 2) / px };
      if (sprites.size > 160) sprites.clear();
      sprites.set(key, s);
      return s;
    }
    function bead(x, y, d, color) { const s = sprite(color, d), w = d * s.k; ctx.drawImage(s.c, x - w / 2, y - w / 2, w, w); }
    function rounded(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }

    function draw(p) {
      if (p.alpha < 0.01) return;
      ctx.globalAlpha = Math.min(1, p.alpha);
      const u = p.u, d = u * 0.88 * p.scale;
      if (p.type === 'text') {
        ctx.fillStyle = p.color === BLUE ? '#2563a8' : p.color === ORANGE ? '#b85c14' : p.color || INK; ctx.font = '700 ' + p.size * u + 'px Quicksand, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (p.pill) { const w = ctx.measureText(p.text).width + p.size * u * 0.9, h = p.size * u * 1.45; ctx.fillStyle = GREEN; rounded(p.x - w / 2, p.y - h / 2, w, h, h); ctx.fill(); ctx.fillStyle = '#fff'; }
        ctx.fillText(p.text, p.x, p.y + p.size * u * 0.05);
      } else if (p.type === 'box') {
        rounded(p.x, p.y, p.w * u, p.h * u, u * 0.6);
        if (p.fill) { ctx.fillStyle = p.fill; ctx.fill(); }
        if (p.color) { ctx.strokeStyle = p.color; ctx.lineWidth = p.line || 2.5; ctx.stroke(); }
      } else if (p.type === 'pie') {
        ctx.save(); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, d * 0.7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.frac); ctx.closePath(); ctx.clip();
        bead(p.x, p.y, d, p.color); ctx.restore();
        ctx.strokeStyle = 'rgba(51,65,92,.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(p.x, p.y, d / 2, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      } else if (p.hollow > 0.98) {
        ring(p, u, d);
      } else {
        const rows = p.rows, cols = p.cols, nr = rows > 1.01 ? 10 : 1, nc = cols > 1.01 ? 10 : 1;
        const sy = nr > 1 ? (rows - 1) / 9 : 0, sx = nc > 1 ? (cols - 1) / 9 : 0;
        if (nr > 1) {
          rounded(p.x - u * 0.5, p.y - u * (0.5 + 9 * sy), u * (1 + 9 * sx), u * (1 + 9 * sy), u * 0.5);
          ctx.fillStyle = nc > 1 ? '#f7f9fc' : 'rgba(74,104,150,.10)'; ctx.fill();
          if (nc > 1) { ctx.strokeStyle = 'rgba(51,65,92,.16)'; ctx.lineWidth = 1; ctx.stroke(); }
        }
        for (let c = 0; c < nc; c++) for (let r = 0; r < nr; r++) bead(p.x + c * u * sx, p.y - r * u * sy, d, p.colors ? p.colors[r] : p.color);
      }
      ctx.globalAlpha = 1;
    }
    function ring(p, u, d) {
      ctx.strokeStyle = p.color === ORANGE ? 'rgba(207,116,36,.75)' : p.color === BLUE ? 'rgba(44,106,168,.6)' : p.color || 'rgba(51,65,92,.3)';
      ctx.lineWidth = Math.max(1.4, u * 0.055); ctx.setLineDash([u * 0.13, u * 0.11]);
      const nr = p.rows > 1.01 ? 10 : 1, nc = p.cols > 1.01 ? 10 : 1;
      if (nc > 1) { rounded(p.x - u * 0.5, p.y - u * 9.5, u * 10, u * 10, u * 0.5); ctx.stroke(); }
      else if (nr > 1) { rounded(p.x - u * 0.44, p.y - u * 9.44, u * 0.88, u * 9.88, u * 0.5); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, d * 0.46, 0, 7); ctx.stroke(); }
      ctx.setLineDash([]);
    }

    /* ---------- movement ---------- */
    const PROPS = ['x', 'y', 'u', 'rows', 'cols', 'alpha', 'scale', 'frac', 'w', 'h'];
    function frame(now) {
      raf = 0;
      let moving = false;
      pieces.forEach((p, id) => {
        const m = p.m;
        if (!m) return;
        if (!m.t0) m.t0 = now;
        const k = (now - m.t0 - m.delay) / m.dur;
        if (k < 0) { moving = true; return; }
        const e = ease(Math.min(1, k));
        for (const q of PROPS) if (m.to[q] !== undefined) p[q] = m.from[q] + (m.to[q] - m.from[q]) * e;
        if (m.arc && k < 1) p.y -= Math.sin(Math.PI * e) * m.arc;
        if (k >= 1) { p.m = null; if (m.done) m.done(); if (p.dead) pieces.delete(id); } else moving = true;
      });
      paint();
      if (moving) kick(); else { waiting.splice(0).forEach((f) => f()); }
    }
    function paint() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (custom) custom(ctx, W, H);
      const list = [...pieces.values()];
      list.filter((p) => p.type === 'box').forEach(draw);
      list.filter((p) => p.type !== 'box' && p.type !== 'text').sort((a, b) => a.z - b.z).forEach(draw);
      list.filter((p) => p.type === 'text').forEach(draw);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    function go(p, to, dur, delay, more) {
      const from = {};
      for (const q of PROPS) if (to[q] !== undefined) from[q] = p[q];
      const fast = calm();
      p.m = Object.assign({ from: from, to: to, dur: fast ? 1 : Math.max(1, dur / speed), delay: fast ? 0 : (delay || 0) / speed, t0: 0 }, more || {});
      kick();
    }
    const settle = () => new Promise((res) => { if (!raf) return res(); waiting.push(res); });
    const wait = (ms) => new Promise((res) => setTimeout(res, calm() ? Math.min(ms, 350) : ms / speed));
    function add(id, props) {
      const p = Object.assign({ id: id, type: 'dot', x: 0, y: 0, u: 20, rows: 1, cols: 1, alpha: 1, scale: 1, frac: 1, w: 1, h: 1, color: BLUE, hollow: 0, z: 0, m: null }, props);
      pieces.set(id, p);
      return p;
    }
    function beadsOf(p) {
      const out = [];
      if (p.type !== 'dot' || p.hollow) return out;
      const nr = p.rows > 5 ? 10 : 1, nc = p.cols > 5 ? 10 : 1;
      for (let c = 0; c < nc; c++) for (let r = 0; r < nr; r++) out.push({ x: p.x + c * p.u, y: p.y - r * p.u, u: p.u });
      return out;
    }
    /* Make the screen match `list` (already in pixels). Same id = glide; new dots come out of any piece that is
       leaving (a ten opening into ten ones), or in from the calculator. */
    function sync(list, t) {
      t = Object.assign({ dur: 520, stagger: 45, from: 'calc' }, t || {});
      const want = new Set(list.map((q) => q.id)), pool = [];
      pieces.forEach((p, id) => {
        if (want.has(id) && !p.dead) return;
        if (p.dead) return;
        const bs = beadsOf(p);
        if (bs.length > 1 && list.some((q) => !pieces.has(q.id) && (q.rows || 1) < 2 && q.type !== 'text')) { pool.push(...bs); pieces.delete(id); return; }
        p.dead = true; pieces.delete(id); pieces.set('~' + (++uid) + id, p);
        go(p, { alpha: 0, scale: p.scale * 0.7 }, 260);
      });
      let n = 0;
      list.forEach((q) => {
        let p = pieces.get(q.id);
        const to = {};
        for (const k of PROPS) if (q[k] !== undefined) to[k] = q[k];
        if (p) {
          ['color', 'colors', 'hollow', 'text', 'fill', 'pill', 'type', 'z', 'size'].forEach((k) => { if (q[k] !== undefined) p[k] = q[k]; });
          if (q.colors === undefined) p.colors = undefined;
          if (q.hollow === undefined) p.hollow = 0;
          go(p, Object.assign({ alpha: 1, scale: 1 }, to), t.dur, 0);
          return;
        }
        p = add(q.id, Object.assign({}, q, { alpha: 0 }));
        const born = (q.type === undefined || q.type === 'dot') && !q.hollow && pool.length ? pool.shift() : null;
        if (born) { p.x = born.x; p.y = born.y; p.u = born.u; p.alpha = 1; go(p, Object.assign({ alpha: 1 }, to), t.dur, 0); }
        else if (t.from === 'calc' && (p.type === 'dot' || p.type === 'pie') && !p.hollow) {
          p.x = W + p.u; p.y = Math.min(H * 0.3, 90);
          go(p, Object.assign({ alpha: 1 }, to), t.dur + 120, n++ * t.stagger, { arc: 14 });
        } else { p.scale = 0.85; go(p, { alpha: q.alpha === undefined ? 1 : q.alpha, scale: 1 }, 300, 120); }
      });
      return settle();
    }

    /* ---------- where things go: everything below is in dot-widths, y down ---------- */
    // a whole number as hundreds, tens and ones (and a part of a dot). All pieces sit on the same base line.
    function block(n, pre, color, extra) {
      const out = [], neg = n < 0; n = Math.abs(n);
      if (look.money) return coins(n, pre);
      const whole = Math.floor(n + 1e-9), part = n - whole > 1e-6 ? n - whole : 0;
      const h = Math.floor(whole / 100), t = Math.floor(whole / 10) % 10, ones = whole % 10;
      const base = h || t ? 9 : (ones + (part ? 1 : 0) > 5 ? 1 : 0);
      let x = 0;
      for (let i = 0; i < h; i++) out.push(Object.assign({ id: pre + 'H' + i, x: x + i * (h > 4 ? 1.7 : 2.6), y: base, rows: 10, cols: 10, color: color, z: i }, extra));
      if (h) x += 10 + (h - 1) * (h > 4 ? 1.7 : 2.6) + 0.7;
      for (let i = 0; i < t; i++) out.push(Object.assign({ id: pre + 'T' + i, x: x + i * 1.18 + (i > 4 ? 0.5 : 0), y: base, rows: 10, cols: 1, color: color, z: 20 + i }, extra));
      if (t) x += t * 1.18 + (t > 5 ? 0.5 : 0) + 0.5;
      const spot = (i) => (h || t ? [x + Math.floor(i / 5) * 1.05, base - (i % 5)] : [i % 5, Math.floor(i / 5)]);
      for (let i = 0; i < ones; i++) { const s = spot(i); out.push(Object.assign({ id: pre + 'o' + i, x: s[0], y: s[1], rows: 1, cols: 1, color: neg ? 'rgba(190,74,64,.85)' : color, hollow: neg ? 1 : 0, z: 40 + i }, extra)); }
      if (part) { const s = spot(ones); out.push({ id: pre + 'part', type: 'pie', x: s[0], y: s[1], frac: part, color: color, z: 60 }); }
      const cells = ones + (part ? 1 : 0);
      const w = h || t ? x + (cells ? Math.ceil(cells / 5) * 1.05 : -0.5) : Math.max(1, Math.min(5, cells));
      return { items: out, w: w, h: base + 1, n: n };
    }
    function coins(n, pre) {
      const p = Math.round(n * 100), l = Math.floor(p / 100), t = Math.floor(p / 10) % 10, c = p % 10, out = [];
      let x = 0, deep = 1;
      const pile = (count, id, color, size) => {
        if (!count) return;
        const wide = count > 10 ? Math.ceil(count / 4) : Math.min(5, count);
        for (let i = 0; i < count; i++) out.push({ id: pre + id + i, x: x + (i % wide) * 1.08, y: Math.floor(i / wide) * 1.08, color: color, z: i, scale: size });
        deep = Math.max(deep, Math.ceil(count / wide) * 1.08); x += wide * 1.08 + 0.55;
      };
      pile(l, 'L', 'gold', 1); pile(t, 't', 'silver', 1); pile(c, 'c', 'copper', 0.9);
      return { items: out, w: Math.max(1, x - 0.55), h: deep, n: n };
    }
    const frameSpot = (i) => [Math.floor(i / 10) * 5.7 + (i % 5), Math.floor((i % 10) / 5)];
    const frameSize = (n) => ({ w: n <= 5 ? Math.max(n, 1) : Math.floor((n - 1) / 10) * 5.7 + (n % 10 === 0 || n % 10 > 4 || n < 10 ? 5 : n % 10), h: n > 5 ? 2 : 1 });
    function frames(n, from, id, color, more) { const out = []; for (let i = 0; i < n; i++) { const s = frameSpot(from + i); out.push(Object.assign({ id: id + i, x: s[0], y: s[1], color: color, z: i }, more)); } return out; }

    /* put a layout in the middle of the tray and turn it into pixels */
    function place(L, big) {
      const padX = Math.max(18, W * 0.05), padY = Math.max(14, H * 0.09);
      const u = Math.min((W - padX * 2) / (L.w + 0.2), (H - padY * 2) / (L.h + 0.2), big || Math.min(62, H * 0.2));
      const ox = (W - (L.w - 1) * u) / 2, oy = (H - (L.h - 1) * u) / 2;
      return L.items.map((q) => Object.assign({}, q, { x: ox + q.x * u, y: oy + q.y * u, u: u }));
    }
    const shift = (items, dx, dy) => items.map((q) => Object.assign({}, q, { x: q.x + dx, y: q.y + dy }));
    function beside(A, B, glyph) {
      const h = Math.max(A.h, B.h), gap = 2.1;
      return { w: A.w + gap + B.w, h: h, items: shift(A.items, 0, (h - A.h) / 2).concat(
        [{ id: 'glyph', type: 'text', text: glyph, x: A.w + gap / 2 - 0.5, y: (h - 1) / 2, size: h > 5 ? 1.5 : 0.85, color: 'rgba(51,65,92,.55)' }], shift(B.items, A.w + gap, (h - B.h) / 2)) };
    }
    let hideLabel = false;   // while a sum is acted out for a puzzle, the answer is not written underneath
    function under(L, text, dy) { if (hideLabel) return L; return { w: L.w, h: L.h + 1.7, items: L.items.concat([{ id: 'label', type: 'text', pill: true, text: text, x: (L.w - 1) / 2, y: L.h + 0.45 + (dy || 0), size: L.h > 5 ? 0.95 : 0.62 }]) }; }

    function rowsLayout(r, c, color, onlyMarks) {
      const items = [];
      for (let i = 0; i < r; i++) {
        items.push({ id: 'mark' + i, x: -1.35, y: i, color: BLUE, scale: 0.55, z: i });
        if (!onlyMarks) for (let j = 0; j < c; j++) items.push({ id: 'g' + i + '_' + j, x: j, y: i, color: color || ORANGE, z: j });
      }
      return { items: shift(items, 1.35, 0), w: c + 1.35, h: r };
    }
    const cupShape = (q) => { const k = Math.max(1, Math.ceil(q)); return { c: k <= 3 ? k : k <= 4 ? 2 : k <= 9 ? 3 : 5, k: k }; };
    function cupLayout(a, b, dealt) {
      const q = a / b, s = cupShape(q), rows = Math.ceil(s.k / s.c), cw = Math.max(s.c, 1.6) + 0.9, ch = Math.max(rows, 1) + 0.9;
      const perRow = b > 6 ? Math.ceil(b / 2) : b, lines = Math.ceil(b / perRow), pileW = Math.min(a, a > 24 ? 12 : 10), pileH = dealt ? 0 : Math.ceil(a / pileW) + 0.8;
      const w = Math.max(perRow * (cw + 0.5) - 0.5, dealt ? 0 : pileW), items = [], cx0 = (w - (perRow * (cw + 0.5) - 0.5)) / 2;
      const cup = (j) => [cx0 + (j % perRow) * (cw + 0.5), pileH + Math.floor(j / perRow) * (ch + 0.4)];
      for (let j = 0; j < b; j++) { const c = cup(j); items.push({ id: 'cup' + j, type: 'box', x: c[0] - 0.5, y: c[1] - 0.5, w: cw, h: ch, color: '#e39a55', fill: 'rgba(240,154,72,.09)' }); }
      const each = Math.floor(a / b);
      for (let i = 0; i < a; i++) {
        if (!dealt) { items.push({ id: 'd' + i, x: (w - pileW) / 2 + (i % pileW), y: Math.floor(i / pileW), color: BLUE, z: i }); continue; }
        if (i >= each * b) continue;
        const j = i % b, k = Math.floor(i / b), c = cup(j);
        items.push({ id: 'd' + i, x: c[0] + (cw - s.c) / 2 + (k % s.c), y: c[1] + 0.45 + Math.floor(k / s.c), color: BLUE, z: i });
      }
      if (dealt && a % b) for (let j = 0; j < b; j++) { const c = cup(j); items.push({ id: 'cut' + j, type: 'pie', x: c[0] + (cw - s.c) / 2 + (each % s.c), y: c[1] + 0.45 + Math.floor(each / s.c), frac: (a % b) / b, color: BLUE, z: 90 }); }
      return { items: items, w: w, h: pileH + lines * (ch + 0.4) - 0.4 };
    }

    // "16 children, 5 in each car": full groups of 5, and the last one with empty places
    function groupLayout(a, b, sorted) {
      const items = [];
      if (!sorted) { const w = Math.min(a, 10); for (let i = 0; i < a; i++) items.push({ id: 'd' + i, x: i % w, y: Math.floor(i / w), color: BLUE, z: i }); return { items: items, w: w, h: Math.ceil(a / w) }; }
      const n = Math.ceil(a / b), c = b > 4 ? 3 : 2, rows = Math.ceil(b / c), cw = c + 0.5, per = n > 5 ? Math.ceil(n / 2) : n;
      for (let g = 0; g < n; g++) {
        const x = (g % per) * (cw + 0.6), y = Math.floor(g / per) * (rows + 1.1);
        items.push({ id: 'cup' + g, type: 'box', x: x - 0.75, y: y - 0.75, w: cw, h: rows + 0.5, color: '#e39a55', fill: 'rgba(240,154,72,.09)' });
        for (let k = 0; k < b; k++) { const i = g * b + k; items.push(Object.assign({ x: x + (k % c), y: y + Math.floor(k / c), z: i }, i < a ? { id: 'd' + i, color: BLUE } : { id: 'gap' + i, color: ORANGE, hollow: 1 })); }
      }
      return { items: items, w: per * (cw + 0.6) - 1.1, h: Math.ceil(n / per) * (rows + 1.1) - 1.1 };
    }

    const okRows = (a, b) => isInt(a) && isInt(b) && a > 0 && b > 0 && a <= 12 && b <= 12;
    const okCups = (a, b) => isInt(a) && isInt(b) && a > 0 && a <= 60 && b > 0 && b <= 12;
    const small = (n) => isInt(n) && n >= 0 && n <= 20;
    const drawable = (n) => isFinite(n) && Math.abs(n) < 1000 && (n >= 0 || n >= -9) && (!look.money || (n >= 0 && n <= 40));

    /* ---------- the numbers typed so far ---------- */
    function layoutFor(v) {
      const a = v.a, b = v.b, op = v.op;
      if (v.empty) return { items: [], w: 1, h: 1 };
      if (!drawable(a) || (b !== null && !drawable(b))) return { items: [], w: 1, h: 1 };
      if (look.wells) {
        const N = look.wells, wells = frames(N, 0, 'well', 'rgba(51,65,92,.34)', { hollow: 1, z: -1 }), size = Math.max(N, op === '+' ? a + (b || 0) : a);
        if (size <= 30 && isInt(a) && (b === null || isInt(b))) {
          let items = wells.concat(frames(a, 0, 'ao', BLUE));
          if (op === '+' && b) items = items.concat(frames(b, a, 'bo', ORANGE));
          if (op === '−' && b) items = items.map((q, i) => (i >= N + a - b && i < N + a ? Object.assign({}, q, { color: ORANGE }) : q));
          const f = frameSize(size);
          return { items: items, w: f.w, h: f.h };
        }
      }
      if (look.groups && isInt(a) && a > 0 && a <= 40) return groupLayout(a, b, false);
      if (!op) return block(a, 'a', BLUE);
      if (op === '×' && !look.money && isInt(a) && a > 0 && a <= 12 && (b === null || okRows(a, b))) return rowsLayout(a, b || 0, ORANGE, b === null);
      if (op === '÷' && !look.money && b !== null && okCups(a, b)) return cupLayout(a, b, false);
      if (op === '−' && !look.money && small(a) && b !== null && small(b)) {
        const items = [];
        for (let i = 0; i < Math.max(a, b); i++) { const s = frameSpot(i), out = i >= a - b; items.push({ id: i < a ? 'ao' + i : 'owe' + i, x: s[0], y: s[1], z: i, color: i >= a ? 'rgba(190,74,64,.85)' : out ? ORANGE : BLUE, hollow: i >= a ? 1 : 0 }); }
        const f = frameSize(Math.max(a, b));
        return { items: items, w: f.w, h: f.h };
      }
      const A = block(a, 'a', BLUE);
      if (b === null) return beside(A, { items: [], w: 1.4, h: 1 }, op);
      return beside(A, block(b, 'b', ORANGE, op === '−' && !look.money ? { hollow: 1 } : null), op);
    }
    // 4 then 7: the four ones each stretch into a ten before the seven ones come in
    function shiftDigits(pre) {
      const moved = [];
      pieces.forEach((p, id) => { if (!p.dead && id.indexOf(pre) === 0 && /^[THo]\d+$/.test(id.slice(1))) moved.push([id, p]); });
      moved.forEach((m) => pieces.delete(m[0]));
      moved.forEach((m) => {
        const k = m[0].charAt(1), nid = k === 'o' ? pre + 'T' + m[0].slice(2) : k === 'T' ? pre + 'H' + m[0].slice(2) : '';
        if (nid) { m[1].id = nid; pieces.set(nid, m[1]); }
      });
    }
    function follow(v) {
      const prev = last;
      last = { v: v };
      run++;
      if (v.sci) return Promise.resolve();
      custom = null;
      if (prev && prev.v && !look.money && !look.wells) {
        const p = prev.v;
        if (v.op && p.op === v.op && v.b !== null && p.b !== null && v.b >= 10 && isInt(v.b) && isInt(p.b) && Math.floor(v.b / 10) === p.b) shiftDigits('b');
        else if (!v.op && !p.op && !p.empty && v.a >= 10 && isInt(v.a) && isInt(p.a) && Math.floor(v.a / 10) === p.a) shiftDigits('a');
      }
      return sync(place(layoutFor(v)), { dur: 480 });
    }

    /* ---------- = : the sum happens ---------- */
    async function equals(ev) {
      const me = ++run, on = () => me === run, a = ev.a, b = ev.b, op = ev.op, r = ev.result;
      last = { v: { a: r, op: '', b: null, empty: false }, done: true };
      const text = (n) => (look.money ? CalcStages.tag(n) : CalcLogic.format(n));
      custom = null;
      if (ev.type === 'fn') return squares(ev, on);
      if (look.percent) return percent(on);
      if (look.mix) return mix(on);
      if (ev.plain || !isFinite(r)) return;
      if (look.rowsOf && isInt(r / look.rowsOf) && r / look.rowsOf <= 12) {
        const k = look.rowsOf, n = r / k, L = rowsLayout(n, k, BLUE);
        L.items = L.items.filter((q) => q.id.indexOf('mark') < 0);
        L.items.forEach((q) => { if (q.id.indexOf('g' + (n - 1) + '_') === 0) q.color = ORANGE; });
        await sync(place(under(L, text(r))), { stagger: 30 });
        return;
      }
      if (look.groups && op === '÷' && okCups(a, b)) return sync(place(groupLayout(a, b, true)), { dur: 900, from: 'here' });
      if (look.wells) {
        if (op === '−' && small(a) && b <= a) { for (let i = 0; i < b; i++) { const p = pieces.get('ao' + (a - 1 - i)); if (p) { p.dead = true; go(p, { y: p.y - p.u * 1.4, alpha: 0 }, 520, i * 70); } } await settle(); }
        else await wait(250);
        return;
      }
      if (![a, b, r].every((n) => drawable(n))) { if (on()) await sync([]); if (on() && drawable(r)) await sync(place(block(r, 'a', BLUE))); return; }
      if (op === '+' && !look.money && isInt(a) && isInt(b)) {
        if (a < 10 && b < 10) {
          const n = a + b, f = frameSize(n);
          const items = frames(a, 0, 'ao', BLUE).concat(frames(b, a, 'bo', ORANGE));
          if (n > 10) items.unshift({ id: 'ten', type: 'box', x: -0.55, y: -0.55, w: 5.1, h: 2.1, color: 'rgba(47,143,107,.55)' });
          await sync(place(under({ items: items, w: f.w, h: f.h }, text(n))), { dur: 760 });
          return;
        }
        return addTens(a, b, r, on, text);
      }
      if (op === '−' && !look.money && isInt(a) && isInt(b)) {
        if (small(a) && small(b)) {
          for (let i = 0; i < Math.min(a, b); i++) {
            const p = pieces.get('ao' + (a - 1 - i)); if (!p) continue;
            add('gone' + i, { x: p.x, y: p.y, u: p.u, color: ORANGE, hollow: 1, alpha: 0.75, z: -1 });
            p.dead = true; pieces.delete('ao' + (a - 1 - i)); pieces.set('~' + (++uid) + 'g', p);
            go(p, { y: p.y - p.u * 1.5, alpha: 0 }, 640, 150 + i * 130);
          }
          await settle(); if (!on()) return;
          const f = frameSize(Math.max(a, b)), items = [];
          if (r >= 0) { for (let i = 0; i < a; i++) { const s = frameSpot(i); items.push(i < r ? { id: 'ao' + i, x: s[0], y: s[1], color: BLUE, z: i } : { id: 'gone' + (a - 1 - i), x: s[0], y: s[1], color: ORANGE, hollow: 1, z: -1 }); } } else {
            const left = -r, g = frameSize(left);
            for (let i = 0; i < left; i++) { const s = frameSpot(i); items.push({ id: 'owe' + (a + i), x: s[0], y: s[1], color: 'rgba(190,74,64,.85)', hollow: 1, z: i }); }
            await sync(place(under({ items: items, w: g.w, h: g.h }, text(r)))); return;
          }
          await sync(place(under({ items: items, w: f.w, h: f.h }, text(r))));
          return;
        }
        if (r >= 0) return takeTens(a, b, r, on, text);
      }
      if (op === '×' && !look.money && okRows(a, b)) {
        const L = rowsLayout(a, b, ORANGE);
        await sync(place(under(L, text(r))), { dur: 420, stagger: 20 });
        const lab = pieces.get('label');
        for (let i = 0; i < a && on(); i++) {
          const from = pieces.get('g' + i + '_0'); if (!from) break;
          if (lab) lab.text = text((i + 1) * b);
          for (let j = 0; j < b; j++) { const p = pieces.get('g' + i + '_' + j); if (p) { p.scale = 1.22; go(p, { scale: 1 }, 520); } }
          if (o.onCount) o.onCount(i);
          await wait(430);
        }
        return;
      }
      if (op === '÷' && !look.money && okCups(a, b)) {
        const L = cupLayout(a, b, true), P = place(under(L, text(r))), me2 = P.filter((q) => q.id !== 'label');
        const boxes = me2.filter((q) => q.type === 'box');
        const rest = me2.filter((q) => q.type !== 'box' && q.type !== 'pie');
        boxes.forEach((q) => { const p = pieces.get(q.id); if (p) go(p, { x: q.x, y: q.y, u: q.u, w: q.w, h: q.h }, 420); });
        if (boxes.length && pieces.has(boxes[0].id)) await settle();
        if (!on()) return;
        const gap = Math.max(35, Math.min(150, 2600 / a));
        rest.forEach((q, i) => { const p = pieces.get(q.id); if (p) go(p, { x: q.x, y: q.y, u: q.u }, 420, i * gap, { arc: 16 }); });
        await settle(); if (!on()) return;
        await sync(P, { from: 'here' });
        const c = pieces.get('cup0'); if (c && on()) { c.color = GREEN; c.fill = 'rgba(47,143,107,.10)'; paint(); }
        const lab = pieces.get('label'); if (lab && c && on()) { go(lab, { x: c.x + c.w * c.u / 2 }, 350); }
        await settle();
        return;
      }
      // anything else (decimals, money, big rows): the two parts come together and become the answer
      const R0 = block(Math.abs(r) > 999 ? 0 : r, 'a', BLUE);
      pieces.forEach((p) => { if (!p.dead && p.type !== 'text') go(p, { x: W / 2 + (p.x - W / 2) * 0.35 }, 480); });
      await settle(); if (!on()) return;
      pieces.clear();
      const list = place(under(R0, text(r)));
      list.forEach((q) => { const p = add(q.id, Object.assign({}, q, { alpha: 0.2 })); if (q.type !== 'text') p.x = W / 2 + (q.x - W / 2) * 0.35; go(p, { x: q.x, alpha: 1 }, 520); });
      await settle();
    }

    // 38 + 25: tens join tens, ones join ones, and ten ones turn into a new ten
    function pile(h, t, ones, n) {   // lists of {id,color,colors}
      const items = [], base = h.length || t.length ? 9 : 1; let x = 0;
      h.forEach((q, i) => items.push(Object.assign({}, q, { x: x + i * (h.length > 4 ? 1.7 : 2.6), y: base, rows: 10, cols: 10, z: i })));
      if (h.length) x += 10 + (h.length - 1) * (h.length > 4 ? 1.7 : 2.6) + 0.7;
      t.forEach((q, i) => items.push(Object.assign({}, q, { x: x + i * 1.18 + Math.floor(i / 5) * 0.5, y: base, rows: 10, cols: 1, z: 20 + i })));
      if (t.length) x += t.length * 1.18 + Math.floor((t.length - 1) / 5) * 0.5 + 0.5;
      const tall = n || 5;
      ones.forEach((q, i) => items.push(Object.assign({}, q, { x: x + Math.floor(i / tall) * 1.05, y: base - (i % tall), rows: 1, cols: 1, z: 40 + i })));
      return { items: items, w: Math.max(1, x + (ones.length ? Math.ceil(ones.length / tall) * 1.05 : -0.5)), h: base + 1 };
    }
    const parts = (n, pre, color) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10].map((c, k) => Array.from({ length: c }, (_, i) => ({ id: pre + 'HTo'.charAt(k) + i, color: color })));
    async function addTens(a, b, r, on, text) {
      const A = parts(a, 'a', BLUE), B = parts(b, 'b', ORANGE);
      let h = A[0].concat(B[0]), t = A[1].concat(B[1]), ones = A[2].concat(B[2]);
      await sync(place(pile(h, t, ones, ones.length > 9 ? 10 : 5)), { dur: 820 }); if (!on()) return;
      if (ones.length > 9) {
        await wait(260); if (!on()) return;
        const ten = ones.slice(0, 10), first = pieces.get(ten[0].id), colors = ten.map((q) => q.color);
        const spot = { x: first.x, y: first.y, u: first.u };
        ten.forEach((q) => pieces.delete(q.id));
        add('newten', { x: spot.x, y: spot.y, u: spot.u, rows: 10, colors: colors, scale: 1.12 });
        ones = ones.slice(10); t = t.concat([{ id: 'newten', colors: colors }]);
        if (o.onCount) o.onCount(2);
        await sync(place(pile(h, t, ones)), { dur: 720 }); if (!on()) return;
      }
      if (t.length > 9) {
        const gone = t.slice(0, 10); t = t.slice(10); h = h.concat([{ id: 'newhundred', color: BLUE }]);
        gone.forEach((q) => pieces.delete(q.id));
        await sync(place(pile(h, t, ones)), { dur: 720, from: 'here' }); if (!on()) return;
      }
      await sync(place(under(pile(h, t, ones), text(r))), { dur: 420 });
    }
    // 52 − 27: a ten opens into ten ones when there are not enough; then the orange amount leaves
    async function takeTens(a, b, r, on, text) {
      let P = parts(a, 'a', BLUE), h = P[0], t = P[1], ones = P[2];
      const need = [Math.floor(b / 100), Math.floor(b / 10) % 10, b % 10];
      await sync(place(pile(h, t, ones)), { dur: 560 }); if (!on()) return;
      if (ones.length < need[2]) {
        if (!t.length) { h = h.slice(0, -1); t = Array.from({ length: 10 }, (_, i) => ({ id: 'openT' + i, color: BLUE })); await sync(place(pile(h, t, ones)), { from: 'here' }); if (!on()) return; }
        t = t.slice(0, -1);
        ones = ones.concat(Array.from({ length: 10 }, (_, i) => ({ id: 'open' + i, color: BLUE })));
        if (o.onCount) o.onCount(2);
        await sync(place(pile(h, t, ones)), { dur: 760 }); if (!on()) return;
      }
      if (t.length < need[1]) { h = h.slice(0, -1); t = t.concat(Array.from({ length: 10 }, (_, i) => ({ id: 'openT' + i, color: BLUE }))); await sync(place(pile(h, t, ones)), { from: 'here' }); if (!on()) return; }
      const gone = h.slice(h.length - need[0]).concat(t.slice(t.length - need[1]), ones.slice(ones.length - need[2]));
      gone.forEach((q) => { const p = pieces.get(q.id); if (p) { p.color = ORANGE; p.colors = undefined; } });
      paint(); await wait(520); if (!on()) return;
      gone.forEach((q, i) => { const p = pieces.get(q.id); if (p) { p.dead = true; pieces.delete(q.id); pieces.set('~' + (++uid) + q.id, p); go(p, { y: p.y - 60, alpha: 0 }, 620, i * 60); } });
      await settle(); if (!on()) return;
      await sync(place(under(pile(h.slice(0, h.length - need[0]), t.slice(0, t.length - need[1]), ones.slice(0, ones.length - need[2])), text(r))), { dur: 560 });
    }
    async function squares(ev, on) {
      const n = ev.fn === 'x²' ? ev.a : ev.result;
      if (!isInt(n) || n < 1 || n > 12) { if (drawable(ev.result)) await sync(place(block(ev.result, 'a', BLUE))); return; }
      const items = [];
      if (ev.fn === '√') {
        const N = n * n, pileUp = []; for (let i = 0; i < N; i++) pileUp.push({ id: 's' + i, x: i % 12, y: Math.floor(i / 12), color: BLUE, z: i });
        await sync(place({ items: pileUp, w: Math.min(12, N), h: Math.ceil(N / 12) }), { from: 'here', dur: 420 }); if (!on()) return;
        await wait(350); if (!on()) return;
      }
      for (let i = 0; i < n * n; i++) items.push({ id: 's' + i, x: i % n, y: Math.floor(i / n), color: BLUE, z: i });
      const L = { items: items.concat([{ id: 'side', type: 'text', text: String(n), x: -1.1, y: (n - 1) / 2, size: 0.75 }, { id: 'top', type: 'text', text: String(n), x: (n - 1) / 2, y: -1.05, size: 0.75 }]), w: n, h: n };
      const S = { items: shift(L.items, 1.1, 1.05), w: n + 1.1, h: n + 1.05 };
      await sync(place(ev.fn === 'x²' ? under(S, CalcLogic.format(ev.result)) : S), { stagger: 18, dur: 640 });
    }
    // 30% of 40: all of it is 10 columns, each one is 10%
    async function percent(on) {
      const a = look.percent[0], p = look.percent[1], col = a / 10, items = [];
      const tall = col <= 5 ? col : Math.ceil(col / 2), two = col > 5 ? 2 : 1;
      for (let c = 0; c < 10; c++) for (let i = 0; i < col; i++) items.push({ id: 'k' + c + '_' + i, x: c * (two + 0.45) + (two === 2 ? i % 2 : 0), y: two === 2 ? Math.floor(i / 2) : i, color: BLUE, z: i });
      const L = { items: items, w: 10 * (two + 0.45) - 0.45, h: tall };
      await sync(place(under(L, '100% is ' + a)), { stagger: 12 }); if (!on()) return;
      await wait(500); if (!on()) return;
      for (let c = 0; c < p / 10 && on(); c++) {
        for (let i = 0; i < col; i++) { const q = pieces.get('k' + c + '_' + i); if (q) { q.color = ORANGE; q.scale = 1.2; go(q, { scale: 1 }, 420); } }
        const lab = pieces.get('label'); if (lab) lab.text = (c + 1) * 10 + '% is ' + (c + 1) * col;
        if (o.onCount) o.onCount(c);
        await wait(330);
      }
    }
    // (2 + 3) × 4: one row is 2 blue and 3 orange; there are 4 of those rows
    async function mix(on) {
      const a = look.mix[0], b = look.mix[1], c = look.mix[2], row = (i) => { const out = []; for (let j = 0; j < a + b; j++) out.push({ id: 'm' + i + '_' + j, x: j, y: i, color: j < a ? BLUE : ORANGE, z: j }); return out; };
      let items = [];
      for (let i = 0; i < c && on(); i++) { items = items.concat(row(i)); await sync(place(under({ items: items, w: a + b, h: c }, String((a + b) * (i + 1)))), { stagger: i ? 12 : 70, dur: i ? 360 : 520 }); if (o.onCount) o.onCount(i); await wait(i ? 160 : 420); }
    }

    /* ---------- pictures ---------- */
    function show(what, spread) {
      run++; custom = null; last = { shown: what, spread: spread };
      let L;
      if (Array.isArray(what)) { L = rowsLayout(what[0], what[1], ORANGE); L.items = shift(L.items.filter((q) => q.id.indexOf('mark') < 0), -1.35, 0); L.w = what[1]; }
      else if (typeof what === 'object') L = layoutFor({ a: what.a, op: what.op, b: what.b, empty: false });
      else if (spread) {
        const cells = []; for (let i = 0; i < 15; i++) cells.push(i);
        const pick = []; let x = what * 37 + 11 + (spread === true ? 0 : spread); while (pick.length < what) { x = (x * 73 + 41) % 1009; pick.push(cells.splice(x % cells.length, 1)[0]); }
        L = { w: 7, h: 4.2, items: pick.map((c, i) => ({ id: 'ao' + i, x: (c % 5) * 1.5 + ((c * 7) % 3) * 0.14, y: Math.floor(c / 5) * 1.5 + ((c * 5) % 3) * 0.12, color: BLUE, z: i })) };
      } else L = block(what, 'a', BLUE);
      return sync(place(L), { stagger: 60 });
    }
    async function play(a, op, b) {
      const key = (busy = {}), mine = () => busy === key, view = (x, y) => ({ a: a, op: x, b: y, empty: false });
      run++; custom = null;
      pieces.clear(); paint();
      const step = async (v) => { if (!mine()) return; run++; await sync(place(layoutFor(v)), { dur: 620, stagger: 90 }); };
      await step(view('', null)); await wait(650);
      if (op === '+') await step(view('+', null));
      await step(view(op, b)); await wait(op === '−' ? 500 : 700);
      if (!mine()) return;
      const keep = look; look = Object.assign({}, look, { wells: 0, rowsOf: 0 });
      hideLabel = true;
      try { await equals({ type: 'eq', a: a, op: op, b: b, result: CalcLogic.sum(a, op, b) }); } finally { hideLabel = false; if (mine()) look = keep; }
    }

    function clear() { run++; busy = null; custom = null; last = null; return sync([], {}); }
    function reset(l) { run++; busy = null; look = l || {}; custom = null; last = null; pieces.forEach((p) => { p.dead = true; go(p, { alpha: 0 }, 180); }); const old = [...pieces.values()]; pieces.clear(); old.forEach((p) => pieces.set('~' + (++uid) + 'r', p)); kick(); }
    function pulse(only) { let i = 0; pieces.forEach((p) => { if (p.type === 'dot' && !p.dead && !p.hollow && !p.m && (!only || p.color === only)) { p.scale = 1.18; go(p, { scale: 1 }, 520, 70 * i++); } }); return settle(); }
    function picture(fn) { run++; busy = null; pieces.clear(); custom = fn; paint(); }
    function resize() {
      const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
      const nw = Math.round(r.width), nh = Math.round(r.height), nd = Math.min(2.5, window.devicePixelRatio || 1);
      if (nw === W && nh === H && nd === dpr) return;
      const ow = W, oh = H; W = nw; H = nh; dpr = nd; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      if (ow) { const k = Math.min(W / ow, H / oh); const fit = (q) => { if (q.x !== undefined) q.x = W / 2 + (q.x - ow / 2) * k; if (q.y !== undefined) q.y = H / 2 + (q.y - oh / 2) * k; if (q.u !== undefined) q.u *= k; }; pieces.forEach((p) => { fit(p); if (p.m) { fit(p.m.from); fit(p.m.to); } }); if (last && last.v && !last.done && !custom) sync(place(layoutFor(last.v)), { dur: 1 }); }
      paint(); kick();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas); else window.addEventListener('resize', resize);
    resize();
    return { look: (l) => { look = l || {}; }, reset: reset, follow: follow, equals: equals, show: show, play: play, clear: clear, pulse: pulse, picture: picture, resize: resize, settle: settle, paint: paint, PAINT: PAINT,
      set speed(v) { speed = v; }, get pieces() { return pieces; } };
  }
  window.Dots = { create: create };
})();
