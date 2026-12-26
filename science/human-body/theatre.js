/* My Body – the paper theatre (theatre.js).
   Kas, 21 Dec 2026: every stage starts with a short scene that plays by itself. The figure speaks ("This is my
   head."), paper close-ups lift off the body, glide across and grow, pencil labels draw themselves on, paper
   props move to the part that uses them. Nothing can be pressed until the "your turn" chime.

   Theatre.play(scene, opts) plays one scene (a list of beats, from scenes.js) on its own page over the app and
   resolves true when it has played to the end (false if it was stopped). Theatre.stop() stops it.
   opts: { clothed: true } uses the dressed figure (views frontClothed / backClothed) when it has been painted.

   The stage is 1600 x 1000 units, scaled to fit, so the scene looks the same on a laptop and an iPad.
   Taps, glows and labels are placed from the same parts and anchors as the puzzles (body-art.js), so they
   stay right when new paintings arrive. Until a prop or pose is painted (art/manifest.js: BodyCutouts,
   BodyPoses), a simple paper placeholder drawn here stands in, or the beat is left out.

   Autism first: one thing moves at a time; every line is short and spoken; nothing flashes; calm settings
   (or reduced motion) make every move nearly instant.

   Telling and asking look different (Kas, 22 Dec 2026: he could not tell when it was his turn). When the figure talks,
   it is a sand speech card with a tail, by its head. When it is his turn it is a sage card with the paper hand, always
   at the top right, where the puzzles ask their questions too, and a chime. Then there is one thing to do (tap a part,
   pick a word, drag a name): only that can be pressed, a miss is never "wrong", and after a miss or a pause the answer
   glows. A way of answering he has never met ({ watch: true }) is Ollie's to show first, with the curtains and the hand
   (opts.demo, game.js); then the child does the same one. Once he knows it (opts.knows) that beat is left out.
   opts also takes keep: true (stay on the last picture until finish() or leave()) and did(way), called when he has done one. */
(function () {
  'use strict';
  const A = window.BodyArt, AT = window.BodyAtlas;
  const NS = 'http://www.w3.org/2000/svg';
  // Two stages: wide (laptops, iPads on their side) and tall (an iPad held upright). The scene's moves read
  // their places from LAY, so the same scene fills either screen.
  let W = 1600, H = 1000, LAY = null;
  const WIDE = { W: 1600, H: 1000, ground: 850, bodyH: 900, bodyY: 50, aside: { x: 330, s: 1 }, card: { x: 1040, top: 150, maxW: 540, maxH: 740 }, wide: { x: 1080, top: 236, maxW: 940, maxH: 560 }, say: null };
  const TALL = { W: 1000, H: 1500, ground: 1150, bodyH: 1200, bodyY: 140, aside: { x: 500, y: 290, s: 0.4 }, card: { x: 500, top: 560, maxW: 560, maxH: 760 }, wide: { x: 500, top: 660, maxW: 900, maxH: 640 }, say: { x: 20, y: 20 } };
  let root = null, stage = null, ink = null, K = 1, run = 0, opts = {};
  let body = null, close = null, props = [], labels = [], sayEl = null;

  const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- time: everything waits on the scene's own run, so Stop ends it at once ---------- */
  function tween(ms, fn, ez) {
    const my = run; ez = ez || ease;
    if (still()) ms = Math.min(ms, 90);
    return new Promise((res) => {
      const t0 = performance.now();
      const step = (now) => {
        if (my !== run) return res(false);
        const t = Math.min(1, (now - t0) / ms);
        fn(ez(t), t);
        if (t < 1) requestAnimationFrame(step); else res(true);
      };
      requestAnimationFrame(step);
    });
  }
  const wait = (ms) => { const my = run; return new Promise((r) => setTimeout(() => r(my === run), ms)); };
  const live = (my) => my === run;

  /* ---------- the page ---------- */
  function build() {
    root = document.getElementById('theatre');
    if (!root) { root = document.createElement('div'); root.id = 'theatre'; (document.querySelector('.app-shell') || document.body).appendChild(root); }
    LAY = root.clientWidth && root.clientHeight && root.clientWidth / root.clientHeight < 0.95 ? TALL : WIDE;
    W = LAY.W; H = LAY.H;
    root.innerHTML = '<div class="th-stage" style="width:' + W + 'px;height:' + H + 'px"></div>';
    root.setAttribute('aria-live', 'polite');
    stage = root.firstChild;
    ink = document.createElementNS(NS, 'svg');
    ink.setAttribute('class', 'th-ink'); ink.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    ink.style.width = W + 'px'; ink.style.height = H + 'px';
    ink.innerHTML = '<defs><filter id="thPencil" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></defs>';
    stage.appendChild(ink);
    body = close = sayEl = null; props = []; labels = []; zones = [];
    fit();
  }
  function fit() {
    if (!root || !stage) return;
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    // while Ollie has the hand the page is a small stage: curtains at the sides, a board above, beads below (kit/turn.css)
    const on = document.body.classList.contains('turn-on'), px = (v) => (on && parseFloat(document.documentElement.style.getPropertyValue(v))) || 0;
    const side = px('--turn-side'), top = px('--turn-top-h'), low = on ? 74 : 0;
    K = Math.min((w - 2 * side) / W, (h - top - low) / H);
    stage.style.transform = 'translate(' + (w - W * K) / 2 + 'px,' + (top + (h - top - low - H * K) / 2) + 'px) scale(' + K + ')';
  }
  addEventListener('resize', fit);
  function el(tag, cls, parent) { const e = document.createElement(tag); if (cls) e.className = cls; (parent || stage).appendChild(e); return e; }

  /* ---------- a thing on the page that moves: its centre x, y, size s, turn r, lift (0 flat, 1 held up) ---------- */
  function mover(d, w, h, shadow) {
    const m = { el: d, w, h, x: 0, y: 0, s: 1, r: 0, lift: 0, o: 1, sx: 1,
      set(o) {
        Object.assign(m, o || {});
        d.style.transform = 'translate(' + (m.x - w / 2) + 'px,' + (m.y - h / 2 - 12 * m.lift) + 'px) scale(' + (m.s * m.sx) + ',' + m.s + ') rotate(' + m.r + 'deg)';
        d.style.opacity = m.o;
        if (shadow) { shadow.style.transform = 'translate(' + (4 + 12 * m.lift) + 'px,' + (6 + 26 * m.lift) + 'px)'; shadow.style.opacity = 0.75 - 0.3 * m.lift; }
      },
      to(o, ms, ez, arc) {
        const from = { x: m.x, y: m.y, s: m.s, r: m.r, lift: m.lift, o: m.o, sx: m.sx };
        return tween(ms, (t) => {
          const n = {};
          for (const k in o) n[k] = lerp(from[k], o[k], t);
          if (arc && 'y' in o) n.y -= arc * Math.sin(Math.PI * t);
          m.set(n);
        }, ez);
      },
    };
    d.style.width = w + 'px'; d.style.height = h + 'px';
    m.set();
    return m;
  }

  /* ---------- the figure (the whole body, or a close-up card) ---------- */
  const PLATE = (v) => (window.BodyPlates || {})[v];
  function plateOf(view) {
    if ((window.BodyParts || {})[view]) return null;     // cut into its parts: drawn part by part, so they can lift off
    if (opts.clothed && (view === 'front' || view === 'back') && PLATE(view + 'Clothed')) return PLATE(view + 'Clothed');
    return PLATE(view);
  }
  const posesOf = (view) => { const all = window.BodyPoses || {}; return (opts.clothed && all[view + 'Clothed']) || all[view] || {}; };
  function figureInner(view, pose, bare) {
    if (view === 'signals') return A.svg(view, { pose }).replace('class="body-svg"', 'class="body-svg th-plate"');
    const P = (pose && posesOf(view)[pose]) || plateOf(view);
    // (wide: extra paper at each side, for a pose whose hand reaches past the frame)
    const wide = P && P.wide ? ' style="position:relative;left:' + (-100 * P.wide) + '%;width:' + (100 + 200 * P.wide) + '%;max-width:none"' : '';
    if (P && P.src) return '<img class="th-plate" alt="" src="' + P.src + '"' + wide + ' draggable="false">';
    let svg = A.svg(view, { tone: 0 }).replace('class="body-svg"', 'class="body-svg th-plate"');
    // an organ on its own (bare): the drawing's own page is left out, so only the organ lifts off
    if (bare) svg = svg.replace(/<rect x="0" y="0" width="\d+" height="\d+"( rx="\d+")? fill="#F6F0E4"\/>/, '');
    return svg;
  }
  // the whole body, standing in the middle of the page
  function makeBody(view) {
    // (a wide picture, like the ear from the side, is as wide as the page allows, a little below the speech card)
    const b = A.box(view), across = LAY === TALL && b[2] / b[3] >= 1.15 ? Math.max(W * 0.86, root.clientWidth / K * 0.94) : W * 0.86,   // a wide picture uses the tall page's side margins too
      k = Math.min(LAY.bodyH / b[3], across / b[2]), w = b[2] * k, h = b[3] * k, low = h < LAY.bodyH * 0.9;
    const d = el('div', 'th-fig'); d.innerHTML = figureInner(view); if (window.BodyPerson) BodyPerson.of(d);   // (a pose of its own is put on)
    if (view === 'threeSoft' && window.BodyPerson) d.querySelectorAll('[data-who]').forEach((e) => BodyPerson.of(e));
    const f = mover(d, w, h);
    Object.assign(f, { view, b, k, kind: 'body', home: W / 2, homeY: LAY.bodyY + LAY.bodyH / 2 + (low ? 30 : 0) });
    f.set({ x: W / 2, y: f.homeY });
    return f;
  }
  // a wide picture (the arm, the ear from the inside) gets a wider card, lower down, with its labels above and below it
  const cardFor = (b) => (b[2] / b[3] >= 1.4 && LAY.wide) || LAY.card;
  // a close-up as a paper card (it lifts off the body, glides across and grows)
  function makeClose(view, bare) {
    const b = A.box(view), at = cardFor(b), maxW = at.maxW, maxH = at.maxH;
    const k = Math.min(maxW / b[2], maxH / b[3]), w = b[2] * k, h = b[3] * k;
    const d = el('div', 'th-card' + (bare ? ' bare' : ''));
    const sh = bare ? null : el('div', 'th-card-shadow', d);
    const face = el('div', 'th-card-face', d); face.innerHTML = figureInner(view, null, bare);
    const c = mover(d, w, h, sh);
    Object.assign(c, { view, b, k, kind: 'close', face, bare, at });
    return c;
  }
  // a point of a part, in stage units, on a figure: its anchor, else the middle of its tap area
  function partPoint(f, id, side) {
    let p = A.anchor(f.view, id);
    const shapes = (A.hits(f.view)[id] || []).filter((sh) => {
      if (!side) return true;
      const cx = sh.c ? sh.c[0] : sh.p.reduce((t, q) => t + q[0], 0) / sh.p.length;
      return A.sideOf(f.view, cx) === side;
    });
    if (!p || side) {
      const sh = shapes[0];
      if (sh) p = sh.c ? sh.c : [sh.p.reduce((t, q) => t + q[0], 0) / sh.p.length, sh.p.reduce((t, q) => t + q[1], 0) / sh.p.length];
    }
    return p ? figPoint(f, p) : null;
  }
  // does a front, back or face picture have this part on both sides?
  function pairOf(f, id) {
    if (!/^(front|back|face|myFace|kidFace|babeFace|elderFace|me$|kid$|babe$|elder$|chairKid$|skeletonFig|muscles)/.test(f.view)) return false;
    const mid = f.b[0] + f.b[2] / 2, far = f.b[2] * 0.03;
    const xs = (A.hits(f.view)[id] || []).map((sh) => (sh.c ? sh.c[0] : sh.p.reduce((t, q) => t + q[0], 0) / sh.p.length) - mid);
    return xs.some((x) => x < -far) && xs.some((x) => x > far);
  }
  // a point of a figure's own picture, in stage units
  const figPoint = (f, p) => [f.x - f.w * f.s / 2 + (p[0] - f.b[0]) * f.k * f.s, f.y - f.h * f.s / 2 + (p[1] - f.b[1]) * f.k * f.s];
  const current = () => close || body;

  /* ---------- the voice: the figure speaks, in a paper speech card by its head ---------- */
  function speak(text) {
    const my = run;
    return new Promise((res) => {
      const min = 700 + text.length * 55;
      let done = false;
      const end = () => { if (!done) { done = true; res(live(my)); } };
      const t0 = Date.now();
      setTimeout(end, min + 6000);   // never stuck if the voice never says it has finished
      const voiceOn = !(window.Kit && Kit.setting && Kit.setting('voice') === false);
      if (!voiceOn || !window.Kit || !Kit.speak) { setTimeout(end, min); return; }
      Kit.speak(text, { onend: () => setTimeout(end, Math.max(250, Math.min(min, 1400) - (Date.now() - t0))) });
    });
  }
  async function say(text) {
    if (!sayEl) sayEl = el('div', 'th-say');
    const f = body;
    const head = f ? partPoint(f, 'head') : [W / 2, 120], P = head && whoOf(f);
    if (P && P.side && P.a.walk) head[0] = figPoint(f, P.point('headTop'))[0];   // he has walked along the page
    sayEl.textContent = text;
    if (LAY.say) {   // the tall stage: the words sit top left, clear of the small figure
      sayEl.style.left = LAY.say.x + 'px'; sayEl.style.top = LAY.say.y + 'px'; sayEl.style.maxWidth = (W / 2 - 100) + 'px';
      sayEl.classList.remove('tail-left');
    } else {
      const x = head ? head[0] + 70 : f ? f.x + 70 : W / 2, y = 26;
      sayEl.style.left = Math.min(x, W - 620) + 'px'; sayEl.style.top = y + 'px';
      sayEl.classList.toggle('tail-left', x < W - 620);
    }
    sayEl.style.opacity = 1;
    return speak(text);
  }
  function hush() { if (sayEl) sayEl.style.opacity = 0; }

  /* ---------- pencil labels ---------- */
  function pathEl(d, parent) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('class', 'th-line'); p.setAttribute('filter', 'url(#thPencil)');
    (parent || ink).appendChild(p); return p;
  }
  async function drawOn(p, ms) {
    const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    const ok = await tween(ms, (t) => { p.style.strokeDashoffset = L * (1 - t); }, easeOut);
    p.style.strokeDasharray = ''; p.style.strokeDashoffset = '';
    return ok;
  }
  // a hand-drawn pointer from the tag to the part: a slight curve and a small open arrowhead at the part
  function pointer(tx, ty, px, py) {
    const mx = (tx + px) / 2, my = (ty + py) / 2, dx = px - tx, dy = py - ty, len = Math.max(1, Math.hypot(dx, dy));
    const bend = Math.min(50, len * 0.12), cx = mx - dy / len * bend, cy = my + dx / len * bend;
    const g = document.createElementNS(NS, 'g'); ink.appendChild(g);
    const line = pathEl('M' + tx + ' ' + ty + ' Q' + cx + ' ' + cy + ' ' + px + ' ' + py, g);
    const a = Math.atan2(py - cy, px - cx), h = 16;
    const head = pathEl('M' + (px - h * Math.cos(a - 0.45)) + ' ' + (py - h * Math.sin(a - 0.45)) + ' L' + px + ' ' + py +
      ' L' + (px - h * Math.cos(a + 0.45)) + ' ' + (py - h * Math.sin(a + 0.45)), g);
    head.style.opacity = 0;
    return { g, async draw() { if (!await drawOn(line, 560)) return false; head.style.opacity = 1; return drawOn(head, 140); } };
  }
  function tagEl(text, x, y) {
    const t = el('div', 'th-tag'); t.textContent = text;
    t.style.left = x + 'px'; t.style.top = y + 'px';
    const r = (labels.length % 3 - 1) * 1.2;   // a tag is never quite straight, like one put down by hand
    t.dataset.r = r;
    t.style.transform = 'translate(-50%,-50%) rotate(' + r + 'deg) scale(.86)';
    return t;
  }
  // Put a tag beside the figure, on the side of the part, clear of the tags already there.
  function tagPlace(f, p, text, side, dx) {
    const left = f.x - f.w * f.s / 2, right = f.x + f.w * f.s / 2;
    // the speech card is on the right of the head, so the head's own tag goes on the left
    side = side || (p[0] < f.x || (LAY === WIDE && f === body && p[1] < 170 && p[0] < f.x + 40) ? 'left' : 'right');
    const tw = 40 + text.length * 19;
    if (f.w >= f.h * 1.39 && f.w * f.s > W * 0.5) {        // a wide picture: above it or below it, whichever is nearer
      const low = p[1] > f.y, top = f.y - f.h * f.s / 2;
      const y = low ? Math.min(H - 60, f.y + f.h * f.s / 2 + 62) : Math.max(150, top - 46);
      // the free place nearest to the part: over it, or just beside a tag that is already in the row
      const row = labels.filter((l) => Math.abs(l.y - y) < 64), gap = (l) => (l.tw + tw) / 2 + 16;
      const want = Math.max(tw / 2 + 12, Math.min(W - tw / 2 - 12, p[0] + (dx != null ? dx : p[0] < f.x ? -40 : 40)));
      const x = [want].concat(...row.map((l) => [l.x - gap(l), l.x + gap(l)]))
        .filter((v) => v >= tw / 2 + 12 && v <= W - tw / 2 - 12 && row.every((l) => Math.abs(l.x - v) >= gap(l) - 1))
        .sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
      return { x: x == null ? want : x, y, tw, side: low ? 'below' : 'above' };
    }
    let x = side === 'left' ? left - 34 - tw / 2 : right + 34 + tw / 2;
    x = Math.max(tw / 2 + 12, Math.min(W - tw / 2 - 12, x));
    let y = Math.max(140, Math.min(H - 50, p[1]));
    for (let n = 0; n < 12; n++) {
      const clash = labels.find((l) => Math.abs(l.x - x) < (l.tw + tw) / 2 + 10 && Math.abs(l.y - y) < 64);
      if (!clash) break;
      y = clash.y + (y >= clash.y ? 66 : -66);
    }
    return { x, y, tw, side };
  }
  async function label(id, beat) {
    const f = beat.on === 'body' ? body : current();
    if (!f) return true;
    let p = partPoint(f, id, beat.side);
    if (!p) return true;
    // a part he has two of (hips, thighs, eyebrows): the pointer goes to the one on the tag's side, not across the body
    if (beat.place && !beat.side && (p[0] < f.x) !== (beat.place === 'left') && pairOf(f, id)) p = [2 * f.x - p[0], p[1]];
    const text = beat.tag || (AT.BY[id] ? AT.BY[id].name : id);
    // tied: the tag hangs from the part on a short thread (one of several people, so that nobody else is in the way)
    const at = beat.tie ? { x: p[0], y: Math.min(H - 40, p[1] + 92), tw: 40 + text.length * 19, side: 'below' } : tagPlace(f, p, text, beat.place, beat.dx);
    const t = tagEl(text, at.x, at.y);
    const L = { id, el: t, x: at.x, y: at.y, tw: at.tw, side: at.side };
    labels.push(L);
    if (beat.glow !== false) glow(f, id, beat.side);
    await tween(300, (k) => { t.style.opacity = k; t.style.transform = 'translate(-50%,-50%) rotate(' + t.dataset.r + 'deg) scale(' + lerp(0.86, 1, k) + ')'; }, easeOut);
    const up = { above: 34, below: -34 }[at.side] || 0;
    const sx = up ? at.x : at.side === 'left' ? at.x + at.tw / 2 + 6 : at.x - at.tw / 2 - 6;
    if (beat.tie) { L.g = pathEl('M' + sx + ' ' + (at.y - 30) + 'L' + p[0] + ' ' + (p[1] + 14)); return drawOn(L.g, 220); }
    const ptr = pointer(sx, at.y + up, p[0], p[1]); L.g = ptr.g;
    return ptr.draw();
  }
  // a soft paper glow round a part (its own tap area, drawn in stage units)
  function glow(f, id, side) {
    ink.querySelectorAll('.th-glow').forEach((o) => { o.style.opacity = 0; });   // one part glows at a time
    const g = document.createElementNS(NS, 'g');
    const left = f.x - f.w * f.s / 2, top = f.y - f.h * f.s / 2, k = f.k * f.s;
    g.setAttribute('transform', 'translate(' + left + ' ' + top + ') scale(' + k + ') translate(' + (-f.b[0]) + ' ' + (-f.b[1]) + ')');
    g.setAttribute('class', 'th-glow');
    g.innerHTML = A.shapeSvg(f.view, id, 'vector-effect="non-scaling-stroke"', side);
    ink.insertBefore(g, ink.firstChild.nextSibling);
    labels.push({ id: '_glow', el: null, g, x: -999, y: -999, tw: 0 });
    return g;
  }
  async function clearLabels() {
    const L = labels; labels = [];
    const nodes = L.map((l) => l.el).filter(Boolean), gs = L.map((l) => l.g).filter(Boolean);
    await tween(320, (k) => { nodes.forEach((n) => { n.style.opacity = 1 - k; }); gs.forEach((g) => { g.style.opacity = 1 - k; }); });
    nodes.forEach((n) => n.remove()); gs.forEach((g) => g.remove());
  }

  /* ---------- paper props (painted cut-outs when they arrive; simple paper placeholders until then) ---------- */
  const PH = {
    apple: [190, 200, '<path d="M95 52c-22-18-66-14-78 24-12 40 10 98 44 112 14 6 24 2 34-2 10 4 20 8 34 2 34-14 56-72 44-112-12-38-56-42-78-24z" fill="#C8503F"/><path d="M60 70c-14 6-22 22-22 40" stroke="#E58A72" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/><path d="M95 52c0-14 4-28 12-38" stroke="#6E4A2E" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M104 30c12-16 34-20 50-14-6 18-28 28-50 14z" fill="#7C9A5C"/>'],
    'apple-bitten': [190, 200, '<path d="M95 52c-22-18-66-14-78 24-12 40 10 98 44 112 14 6 24 2 34-2 10 4 20 8 34 2 34-14 56-72 44-112-12-38-56-42-78-24z" fill="#C8503F"/><path d="M26 86c18 4 30 20 26 38-4 16 4 30 18 36-24 8-44-6-52-28-6-16-4-34 8-46z" fill="#F4E7C9"/><ellipse cx="44" cy="118" rx="4" ry="7" fill="#5B3B24"/><ellipse cx="54" cy="134" rx="4" ry="7" fill="#5B3B24"/><path d="M95 52c0-14 4-28 12-38" stroke="#6E4A2E" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M104 30c12-16 34-20 50-14-6 18-28 28-50 14z" fill="#7C9A5C"/>'],
    flower: [150, 220, '<path d="M75 110c-2 40 0 70 2 104" stroke="#6F8F52" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M77 170c18-20 42-22 56-14-12 18-36 24-56 14z" fill="#86A666"/>' +
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => '<ellipse cx="75" cy="62" rx="14" ry="34" fill="#FBF6EC" transform="rotate(' + a + ' 75 82) translate(0 -14)"/>').join('') + '<circle cx="75" cy="82" r="18" fill="#E2B03E"/>'],
    bell: [150, 170, '<path d="M75 22c-34 0-50 30-50 66 0 20-8 34-18 44h136c-10-10-18-24-18-44 0-36-16-66-50-66z" fill="#C9A24A"/><path d="M48 60c-6 12-8 26-8 40" stroke="#E6CB86" stroke-width="9" stroke-linecap="round" fill="none"/><rect x="6" y="130" width="138" height="14" rx="7" fill="#A9853A"/><circle cx="75" cy="156" r="12" fill="#8C6D2E"/><rect x="66" y="4" width="18" height="22" rx="8" fill="#8C6D2E"/>'],
    feather: [210, 120, '<path d="M14 104C60 56 130 18 198 12c-22 52-82 92-160 92z" fill="#ECE7DE"/><path d="M14 104C70 72 130 40 196 14" stroke="#B8AE9E" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M60 80l10-22M90 64l12-22M120 48l12-20M150 34l10-16M76 88l20 2M108 76l22 0M138 60l22-4" stroke="#D6CEC0" stroke-width="3" stroke-linecap="round"/>'],
    'lamp-off': [260, 240, '<rect x="60" y="214" width="140" height="18" rx="9" fill="#7E8B92"/><path d="M130 214V120" stroke="#7E8B92" stroke-width="12" stroke-linecap="round"/><path d="M70 40h120l26 84H44z" fill="#9FB3BE"/><path d="M80 52h40" stroke="#C6D5DC" stroke-width="8" stroke-linecap="round"/>'],
    water: [130, 170, '<path d="M18 16h94l-12 142H30z" fill="#EAF1F3"/><path d="M23 62h84l-8 90H31z" fill="#8FB6C9"/><path d="M23 62c14-8 28 8 42 0s28 8 42 0v12H24z" fill="#A9CBDA"/><path d="M18 16h94l-12 142H30z" fill="none" stroke="#B9CDD4" stroke-width="5" stroke-linejoin="round"/>'],
    air: [200, 140, '<g fill="none" stroke="#7E9CAB" stroke-width="11" stroke-linecap="round"><path d="M14 52h104c28 0 28-38 2-36-14 1-18 14-12 22"/><path d="M34 80h128c30 0 30 40 2 38-14-1-18-14-10-22"/><path d="M14 106h72"/></g>'],
    food: [90, 80, '<path d="M14 44c-2-18 14-34 34-32 20-2 34 12 30 30-2 18-18 30-36 28-16-2-27-12-28-26z" fill="#C99A5B"/><path d="M26 32c8-8 20-10 30-6" stroke="#E2BE86" stroke-width="7" fill="none" stroke-linecap="round"/>'],
    chain: [300, 90, [0, 1, 2, 3, 4, 5].map((i) => '<circle cx="' + (30 + i * 48) + '" cy="45" r="22" fill="' + ['#D9A441', '#C87B54', '#8FA36A'][i % 3] + '"/>').join('') + '<path d="M52 45h4M100 45h4M148 45h4M196 45h4M244 45h4" stroke="#7a5a3a" stroke-width="8" stroke-linecap="round"/>'],
    beads: [340, 120, [0, 1, 2, 3, 4, 5].map((i) => '<circle cx="' + (30 + i * 56) + '" cy="' + (i % 2 ? 80 : 40) + '" r="22" fill="' + ['#D9A441', '#C87B54', '#8FA36A'][i % 3] + '"/>').join('')],
    scissors: [160, 110, '<circle cx="34" cy="30" r="20" fill="none" stroke="#5E7C93" stroke-width="10"/><circle cx="34" cy="82" r="20" fill="none" stroke="#5E7C93" stroke-width="10"/><path d="M50 40l100 40M50 72l100-40" stroke="#A9B4BC" stroke-width="10" stroke-linecap="round"/>'],
    'lamp-on': [300, 280, '<g transform="translate(20 20)"><path d="M44 124l-40 120M100 128l-10 130M160 128l14 130M216 124l44 120" stroke="#F3DE9A" stroke-width="22" stroke-linecap="round" opacity=".75"/><rect x="60" y="214" width="140" height="18" rx="9" fill="#7E8B92"/><path d="M130 214V120" stroke="#7E8B92" stroke-width="12" stroke-linecap="round"/><path d="M70 40h120l26 84H44z" fill="#9FB3BE"/><ellipse cx="130" cy="124" rx="78" ry="12" fill="#FFF1B8"/></g>'],
  };
  A.moreProps = PH;
  function propImage(name) {
    const C = (window.BodyCutouts || {})[name];
    if (C && C.src) return { src: C.src, shadow: C.shadow, w: (C.size && C.size.w) || 180, nat: C.px, pad: C.shadowPad };
    const person = A.person && A.person(name);   // people of every age, until sheet-life is painted
    const ph = person ? [person.w, person.h, person.svg] : PH[name] || (A.props || {})[name];
    if (!ph) {   // one part of the body, cut out of its drawing (play-art.js)
      const part = A.piece && A.piece(name, name === 'kneecap' ? 1 : 0);   // one kneecap, not two small dots
      return part ? { svg: part.svg, w: Math.min(260, 260 * part.w / part.h), nat: [part.w, part.h], placeholder: true, crop: part.crop } : null;
    }
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + ph[0] + ' ' + ph[1] + '">' + ph[2] + '</svg>';
    return { svg, w: ph[0], nat: [ph[0], ph[1]], placeholder: true };
  }
  // A paper picture for a question or an answer card in the app (game.js): the same props as in the scenes.
  function picture(name) {
    const P = propImage(name);
    if (!P) return '';
    return P.src ? '<img class="paper-pic" alt="" src="' + P.src + '" draggable="false">' : P.svg.replace('<svg ', '<svg class="paper-pic' + (P.crop || /^hand-/.test(name) ? ' is-die' : '') + '" aria-hidden="true" ');
  }
  function makeProp(name, o) {
    const P = propImage(name);
    if (!P) return null;
    const w = P.w, h = w * P.nat[1] / P.nat[0];
    const d = el('div', 'th-prop'), sh = el('div', 'th-prop-shadow', d), face = el('div', 'th-prop-face', d);
    const flip = o && o.flip;
    // The picture, and its shadow, in a box x to x + bw wide (as tall as the prop).
    const dress = (Q, x, bw) => {
      face.innerHTML = Q.src ? '<img alt="" src="' + Q.src + '" draggable="false">' : Q.svg;
      Object.assign(face.style, { left: x + 'px', width: bw + 'px', right: 'auto', transform: flip ? 'scaleX(-1)' : '' });
      const pad = Q.shadow ? (Q.pad || 0) * bw / Q.nat[0] : 0;
      sh.classList.toggle('soft', !Q.shadow);
      sh.innerHTML = Q.shadow ? '<img alt="" src="' + Q.shadow + '" draggable="false" style="width:100%;height:100%;display:block' + (flip ? ';transform:scaleX(-1)' : '') + '">' : Q.svg;
      Object.assign(sh.style, { inset: 'auto', left: x - pad + 'px', top: -pad + 'px', width: bw + 2 * pad + 'px', height: h + 2 * pad + 'px' });
    };
    dress(P, 0, w);
    const m = mover(d, w, h, sh);
    m.name = name; m.face = face; m.shadowEl = sh;
    // Change the picture for another of the same height (bitten apple, lit lamp). keep: the edge that stays still.
    m.swap = (n2, keep) => {
      const Q = propImage(n2); if (!Q) return;
      const bw = Q.src ? h * Q.nat[0] / Q.nat[1] : w, atRight = (keep === 'right') !== !!flip;
      dress(Q, keep && atRight ? w - bw : keep ? 0 : (w - bw) / 2, bw); m.name = n2;
    };
    return m;
  }
  // A prop comes onto the page, lifts, and glides to the part that uses it (just beside it, never over it).
  async function prop(beat) {
    const f = current();
    const m = makeProp(beat.prop, beat);
    if (!m || (!f && !beat.at)) return true;
    props.push(m);
    const b0 = beat.h ? beat.h / m.h : 1;   // h: how tall, in page units
    if (beat.tallAt && LAY === TALL) beat = { ...beat, at: beat.tallAt };   // its own place on an iPad held upright
    const onCard = beat.at === 'card';   // on the open page beside the figure (after { aside: true })
    const p = onCard ? [LAY.card.x, LAY.card.top + 200 + (beat.dy || 0)] :
      (beat.to && partPoint(f, beat.to, beat.side)) || (beat.at ? [beat.at[0] * W, beat.at[1] * H] : [f.x, f.y]);
    const off = onCard ? [0, 0] : beat.off || [beat.from === 'left' ? -1 : 1, 0];
    const half = m.w * b0 / 2 + 14;   // (a wide thing stays on a narrow page)
    const tx = Math.max(Math.min(half, W / 2), Math.min(Math.max(W - half, W / 2), p[0] + off[0] * (m.w * 0.55 + 20))), ty = p[1] + off[1] * (m.h * 0.55 + 20);
    // out: a part of the body, or a thing on the page, that it comes out of (an organ always comes out of the body)
    const q = beat.out && propOf(beat.out), o = beat.out && (q ? [q.x, q.y] : f && partPoint(f, beat.out));
    m.set(o ? { x: o[0], y: o[1], s: b0 * 0.25, o: 0, lift: 0 } : { x: beat.from === 'left' ? 120 : W - 150, y: H - 120, s: 0.9, o: 0, lift: 0 });
    await m.to({ o: 1 }, 250);
    if (o) { if (!await m.to({ x: tx, y: ty, s: b0, lift: 1 }, 1000, ease, 60)) return false; await m.to({ lift: 0.25 }, 220); return true; }
    await m.to({ lift: 1, s: b0 }, 260);
    if (!await m.to({ x: tx, y: ty }, 900, ease, 90)) return false;
    await m.to({ lift: 0.25 }, 220);
    return true;
  }
  // A part of the picture shakes, squeezes or beats, where it is (a painted picture has no loose parts: its glow does it).
  async function partAct(id, kind) {
    const f = current(); if (!f) return true;
    const list = [...f.el.querySelectorAll('[data-organ="' + id + '"]')], g = list.length ? list : [...glow(f, id).children];   // (not the glow itself: its transform puts it in its place)
    g.forEach((e) => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; });
    const ok = await tween(kind === 'shake' ? 1500 : kind === 'breathe' ? 5200 : 2200, (t, raw) => {
      if (kind === 'breathe') { const k = 1 + 0.045 * (1 - Math.cos(raw * Math.PI * 4)); g.forEach((e) => { e.style.transform = 'scale(' + k + ')'; }); return; }
      const w = Math.sin(raw * Math.PI * (kind === 'shake' ? 16 : 6));
      const tr = kind === 'shake' ? 'translateX(' + 5 * w * (1 - raw * 0.5) + 'px)' : 'scale(' + (1 + 0.05 * w) + ',' + (1 - 0.05 * w) + ')';
      g.forEach((e) => { e.style.transform = tr; });
    }, (t) => t);
    g.forEach((e) => { e.style.transform = ''; });
    return ok;
  }
  async function act(kind, on, fast) {
    if (kind === 'beat') {   // the close-up (or the loose heart) beats: three soft squeezes
      const c = on || close, s0 = c && c.s; if (!c) return true;
      const q = fast ? [6, 120, 190, 40] : [3, 170, 330, 160];
      for (let i = 0; i < q[0]; i++) { BodySounds.play('heartbeat'); if (!await c.to({ s: 1.07 * s0 }, q[1], easeOut)) return false; await c.to({ s: s0 }, q[2]); await wait(q[3]); }
      return true;
    }
    const m = on || props[props.length - 1];
    if (!m) return true;
    if (kind === 'knock' && /drum/.test(m.name)) BodySounds.play('drum');
    if (kind === 'grind') { for (let i = 0; i < 3; i++) { if (!await m.to({ x: m.x - 14, s: m.s * 0.92 }, 190)) return false; await m.to({ x: m.x + 14 }, 190); } return true; }
    if (kind === 'tear') { for (let i = 0; i < 2; i++) { if (!await m.to({ y: m.y + 20, r: 10 }, 220)) return false; await m.to({ y: m.y - 20, r: -8 }, 160); } return m.to({ r: 0 }, 160); }
    if (kind === 'knock') { for (let i = 0; i < 2; i++) { if (!await m.to({ s: m.s * 0.94 }, 110)) return false; await m.to({ s: m.s / 0.94 }, 140); await wait(120); } return true; }
    if (kind === 'wiggle') { for (let i = 0; i < 3; i++) { if (!await m.to({ r: 7, sx: 0.93 }, 200)) return false; await m.to({ r: -7, sx: 1.05 }, 200); } return m.to({ r: 0, sx: 1 }, 160); }
    if (kind === 'ring') { BodySounds.play('bell'); for (let i = 0; i < 3; i++) { await m.to({ r: 14 }, 140); await m.to({ r: -14 }, 220); } return m.to({ r: 0 }, 140); }
    if (kind === 'bite') { await m.to({ x: m.x - 18 }, 160); m.swap(m.name + '-bitten', 'right'); return m.to({ x: m.x + 18 }, 220); }
    if (kind === 'sniff') { for (let i = 0; i < 2; i++) { await m.to({ y: m.y - 10 }, 260); await m.to({ y: m.y + 10 }, 260); } return true; }
    if (kind === 'land') { await m.to({ r: -8, y: m.y + 14 }, 420, easeOut); return m.to({ lift: 0, r: -4 }, 300); }
    if (kind === 'shine') { m.swap('lamp-on', 'left'); return wait(200); }
    if (kind === 'split') { const c = props.find((q) => q.name === 'chain') || m; await c.to({ s: 1.06 }, 200); c.swap('beads'); return c.to({ s: 1 }, 300, easeOut); }
    if (kind === 'cut') { await m.to({ x: m.x - 60 }, 300); return m.to({ x: m.x + 60 }, 300); }
    return true;
  }
  const propOf = (name) => props.find((q) => q.name === name || q.id === name);
  const placeOf = (to) => {   // [x, y] as parts of the page, the name of a prop, or a part of the picture
    if (Array.isArray(to)) return [to[0] * W, to[1] * H];
    const m = propOf(to);
    return m ? [m.x, m.y] : partPoint(current(), to);
  };
  // A thing already on the page glides somewhere (h: how tall it ends up, in page units).
  async function send(b) {
    const m = propOf(b.send), p = placeOf(b.to);
    if (!m || !p) return true;
    if (b.front) m.el.style.zIndex = 9;
    const s = b.h ? b.h / m.h : m.s;
    if (!await m.to({ lift: 0.8 }, 200)) return false;
    return await m.to({ x: p[0], y: p[1], s }, 800, ease, 40) && m.to({ lift: 0 }, 220);
  }
  /* ---------- lift a part out of the picture, and put it back ----------
     The part is cut out of its drawing (BodyArt.piece), or it is the painted cut-out; its place stays as a dashed
     pencil shape. { lift: id, to: [x, y], h } then { home: id } (it glides back) or { home: id, ask } (he drags it). */
  async function lift(b) {
    const f = current(), id = b.lift, own = f && A.spotIn && A.spotIn(f.view, id), q = own ? { box: own } : A.piece && A.piece(id);
    const m = f && makeProp(id);
    if (!m || !q) return true;
    props.push(m); m.id = id;
    const left = f.x - f.w * f.s / 2, top = f.y - f.h * f.s / 2, k = f.k * f.s;
    m.from = { x: left + (q.box[0] + q.box[2] / 2 - f.b[0]) * k, y: top + (q.box[1] + q.box[3] / 2 - f.b[1]) * k, s: q.box[2] * k / m.w };
    m.gap = f.el.querySelectorAll((['skull', 'ribs', 'backbone', 'pelvis', 'stomach', 'liver', 'smallIntestine', 'largeIntestine', 'lungs', 'heart'].indexOf(id) >= 0 ? '[data-organ="' + id + '"]' + (id === 'skull' ? ', [data-organ="jaw"]' : '') : '[data-none]'));
    m.set(Object.assign({ o: 1, lift: 0 }, m.from));
    m.gap.forEach((g) => { g.style.opacity = 0.16; });
    if (!await m.to({ lift: 1 }, 320)) return false;
    const p = placeOf(b.to || [0.8, 0.45]);
    return await m.to({ x: p[0], y: p[1], s: b.h ? b.h / m.h : m.from.s }, 900, ease, 50) && m.to({ lift: 0.3 }, 200);
  }
  async function home(b) {
    const m = propOf(b.home);
    if (!m || !m.from) return true;
    const put = async () => {
      await m.to(Object.assign({ lift: 0 }, m.from), 420, easeOut);
      m.gap.forEach((g) => { g.style.opacity = ''; });
      m.el.remove(); props = props.filter((q) => q !== m);
    };
    if (!b.ask) { const ok = await m.to(Object.assign({ lift: 0.6 }, m.from), 900, ease, 50); await put(); return ok; }
    return dragBeat(b, m, [m.from.x, m.from.y], { held: m.from.s, near: 130, placed: put });
  }
  // One drag, his to do (with watch: true Ollie does it first).
  async function dragBeat(b, m, target, o) {
    const was = { x: m.x, y: m.y, s: m.s, lift: 0 };
    if (b.watch && !await olliesGo(b, { at: [m.x, m.y], to: target, move: (x, y) => m.set({ x, y, s: o.held || was.s, lift: 1 }), done: () => { m.to({ x: target[0], y: target[1], lift: 0 }, 260, easeOut); good(); }, undo: () => m.set(was) })) return false;
    const t = turnCard(b.ask);
    speak(b.ask);
    const ok = await dragTo(m, target, o);
    t.remove();
    return did(b, ok) && (b.then ? say(b.then) : wait(600));
  }
  // Paper mats to sort things onto: { zones: [[id, words], ...] }, then { sort: thing, zone: id, ask } (or watch, or neither).
  let zones = [];
  async function layZones(b) {
    const n = b.zones.length, w = Math.min(460, (W - 80) / n - 30), tall = LAY === TALL;
    zones = b.zones.map(([id, word], i) => {
      const d = el('div', 'th-zone');
      d.innerHTML = '<span>' + esc(word) + '</span>';
      const x = W / 2 + (i - (n - 1) / 2) * (w + 34), h = tall ? 420 : 300, y = tall ? 1130 : 735;
      Object.assign(d.style, { width: w + 'px', height: h + 'px', left: x - w / 2 + 'px', top: y - h / 2 + 'px' });
      tween(400, (k) => { d.style.opacity = k; });
      return { id, x, y, w, h, held: 0, el: d };
    });
    if (b.say) return say(b.say);
    return wait(500);
  }
  async function sortBeat(b) {
    const m = propOf(b.sort), z = zones.find((q) => q.id === b.zone);
    if (!m || !z) return true;
    const s = Math.min(1, 150 / m.h, 200 / m.w), put = () => m.to({ x: z.x + (z.held++ - 0.5) * 60 * (b.wide ? 1 : 0), y: z.y + 30, s, lift: 0 }, 420, easeOut);
    if (!b.ask) { const ok = await put(); return ok && (b.say ? say(b.say) : wait(300)); }
    return dragBeat(b, m, [z.x, z.y + 30], { near: Math.max(z.w, z.h) / 2, ring: false, zone: z.el, placed: put });
  }
  /* ---------- people on the page (growing up): each stands on the ground line, as tall as it really looks ---------- */
  const TALLNESS = { baby: 0.24, toddler: 0.27, child: 0.41, teenager: 0.54, adult: 0.62, olderAdult: 0.59, asleep: 0.22 };
  async function person(b) {
    let m = props.find((q) => q.name === b.person);
    const x = b.at * W;
    if (!m) {
      m = makeProp(b.person);
      if (!m) return true;
      props.push(m);
      const s = (TALLNESS[b.person] || 0.5) * (b.row && LAY === TALL ? 620 : 1000) / m.h;   // row: six in a line, smaller on the tall page
      m.set({ x: W - 60, y: LAY.ground - m.h * s / 2, s, o: 0 });
      if (!await m.to({ o: 1, x }, 800, ease)) return false;
    } else if (!await m.to({ x }, 900, ease, 40)) return false;
    return b.say ? say(b.say) : wait(200);
  }
  /* ---------- the line of life: six stops, from a baby to an older adult; the person above it changes as the handle slides ----------
     lifeLine(host, { ids, start, names, pics, stop }) is used here and by the "slide" puzzle (games.js). stop(id, from) is called
     when he lets go. It returns { go(id, ms), at(), knob, stopEl(id), open, off }. */
  function lifeLine(host, o) {
    const ids = o.ids, n = ids.length, L0 = 9, LW = 81, pct = (k) => L0 + LW * k / (n - 1);   // room for a whole person at each end
    host.innerHTML = '<div class="life' + (o.names ? ' with-names' : '') + '"><div class="life-people">' + ids.map((id) => '<span data-who="' + id + '" style="left:' + pct(ids.indexOf(id)) + '%;height:' + Math.round((TALLNESS[id] || 0.5) / 0.62 * 100) + '%">' + picture((o.pics || {})[id] || id) + '</span>').join('') +
      '</div><div class="life-track">' + ids.map((id, k) => '<i data-stop="' + id + '" style="left:' + pct(k) + '%"></i>').join('') + '<b class="life-knob"></b></div><div class="life-name"></div></div>';
    const track = host.querySelector('.life-track'), knob = host.querySelector('.life-knob'), name = host.querySelector('.life-name');
    let k = ids.indexOf(o.start), x = k, from = k, held = null;
    const L = { open: false, knob, at: () => ids[k], stopEl: (id) => track.querySelector('[data-stop="' + id + '"]') };
    const set = (v) => {
      x = Math.max(0, Math.min(n - 1, v)); k = Math.round(x);
      knob.style.left = pct(x) + '%'; name.style.left = pct(k) + '%';
      host.querySelectorAll('[data-who]').forEach((e, i) => e.classList.toggle('is-on', i === k));
      name.textContent = cap(AT.word(ids[k]));
    };
    L.names = (on) => host.firstChild.classList.toggle('with-names', on);
    L.go = (id, ms) => new Promise((res) => {
      const a = x, z = ids.indexOf(id), t0 = performance.now();
      if (still()) ms = Math.min(ms, 90);
      const step = (t) => { if (!host.isConnected) { res(false); return; } const q = Math.min(1, (t - t0) / ms); set(a + (z - a) * ease(Math.max(0, q))); if (q < 1) requestAnimationFrame(step); else res(true); };
      requestAnimationFrame(step);
    });
    const where = (e) => { const r = track.getBoundingClientRect(); return ((e.clientX - r.left) / r.width * 100 - L0) / LW * (n - 1); };
    track.addEventListener('pointerdown', (e) => { if (!L.open || held !== null) return; held = e.pointerId; from = k; track.setPointerCapture(held); track.classList.add('is-held'); set(where(e)); });
    track.addEventListener('pointermove', (e) => { if (e.pointerId === held) set(where(e)); });
    const up = (e) => { if (e.pointerId !== held) return; held = null; track.classList.remove('is-held'); if (e.type === 'pointercancel') { set(from); return; } set(k); if (o.stop) o.stop(ids[k], ids[from]); };
    track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
    set(k);
    return L;
  }
  let life = null;
  // { life: [ids], start } puts it on the page; { slideTo: id } slides it; { slideTo: id, ask } is his to slide.
  async function layLife(b) {
    const d = el('div', 'th-life'), at = LAY === TALL ? [40, 640, 920, 760] : [60, 130, 960, 720];
    Object.assign(d.style, { left: at[0] + 'px', top: at[1] + 'px', width: at[2] + 'px', height: at[3] + 'px', opacity: 0 });
    life = lifeLine(d, { ids: b.life, start: b.start, names: true, stop: (id) => life.let && life.let(id) });
    if (!await tween(500, (t) => { d.style.opacity = t; })) return false;
    return b.say ? say(b.say) : wait(300);
  }
  async function slideTo(b) {
    if (!life) return true;
    if (!b.ask) { const said = b.say ? say(b.say) : null; const ok = await life.go(b.slideTo, b.ms || 1300); return ok && said ? said : ok; }
    const mid = (e) => { const r = e.getBoundingClientRect(); return spot({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); };
    const goal = life.stopEl(b.slideTo), t = turnCard(b.ask), my = run;
    turnAt = { from: mid(life.knob), to: mid(goal) };
    speak(b.ask);
    const ok = await new Promise((res) => {
      const idle = BodyPacing.watch(root, [{ ms: 12000, run: () => goal.classList.add('hint') }]);
      const finish = ok => { clearInterval(chk); idle.stop(); res(ok); };
      const chk = setInterval(() => { if (!live(my)) finish(false); }, 300);
      life.open = true;
      life.let = id => {
        if (id !== b.slideTo) { goal.classList.add('hint'); return; }
        life.open = false; goal.classList.remove('hint'); good(); finish(live(my));
      };
    });
    t.remove();
    return did(b, ok) && (b.then ? say(b.then) : wait(600));
  }
  /* ---------- air: a pencil arrow through the parts, from the nose down to the lungs ---------- */
  async function airWay(b) {
    const f = current(), P = b.air.map((id) => partPoint(f, id)).filter(Boolean);
    if (P.length < 2) return true;
    let d = 'M' + P[0].join(' ');
    for (let i = 1; i < P.length; i++) d += ' Q' + P[i - 1][0] + ' ' + (P[i - 1][1] + P[i][1]) / 2 + ' ' + P[i][0] + ' ' + P[i][1];
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'th-air'); ink.appendChild(g);
    labels.push({ id: '_air', el: null, g, x: -999, y: -999, tw: 0 });
    const said = b.say ? say(b.say) : null;
    if (!await drawOn(pathEl(d, g), 1600)) return false;
    const a = P[P.length - 1], z = P[P.length - 2], w = Math.atan2(a[1] - (z[1] + a[1]) / 2, a[0] - z[0]);
    pathEl('M' + (a[0] - 26 * Math.cos(w - 0.5)) + ' ' + (a[1] - 26 * Math.sin(w - 0.5)) + ' L' + a[0] + ' ' + a[1] + ' L' + (a[0] - 26 * Math.cos(w + 0.5)) + ' ' + (a[1] - 26 * Math.sin(w + 0.5)), g);
    return said ? said : wait(400);
  }
  async function clearProps() {
    const P = props; props = [];
    await tween(320, (k) => P.forEach((m) => { m.el.style.opacity = 1 - k; }));
    P.forEach((m) => m.el.remove());
  }

  /* ---------- the moves ---------- */
  // A close-up lifts off the body at the part, the body steps aside, and the card glides across and grows.
  async function closeUp(view, fromId, bare) {
    if (close) await closeBack();
    await clearLabels();
    const c = makeClose(view, bare), P = whereOn(body, view, fromId);
    c.set({ o: 0 });   // not seen until it lifts off the body
    // first a pencil ring shows where on the body it is; the ring stays there while the close-up is on the page
    if (P) { ringOn(body, P); if (!await wait(650)) return false; }
    const from = (P && figPoint(body, P.at)) || (body && partPoint(body, fromId || 'head')) || [W / 2, H / 2];
    const small = P ? Math.max(0.08, 2 * P.r * body.k / c.w) : Math.max(0.12, 120 / c.w);
    c.set({ x: from[0], y: from[1], s: small, o: 0, lift: 0 });
    await c.to({ o: 1, lift: 1 }, 260);
    close = c;
    const aside = Object.assign({ y: body ? body.y : 0 }, LAY.aside);
    const bodyGo = body ? body.to(aside, 900) : Promise.resolve(true);
    const cardGo = c.to({ x: c.at.x, y: c.at.top + c.h / 2, s: 1 }, 1000, ease, 60);
    const ok = (await Promise.all([bodyGo, cardGo])).every(Boolean);
    await c.to({ lift: 0 }, 260, easeOut);
    return ok;
  }
  // Where on this body the close-up belongs. The places are measured on the figure from the front; from the side it is the part itself.
  function whereOn(f, view, id) {
    const P = f && A.where(view), at = P && f.view === 'side' && A.anchor('side', id || (/foot/i.test(view) ? 'foot' : 'hand'));
    return at ? { at, r: P.r } : P;
  }
  // Somebody else's picture, on its own card: it comes in from the side of the page, never out of my body.
  async function guest(b) {
    if (close) await closeBack();
    await clearLabels();
    const c = makeClose(b.guest); c.guest = true; close = c;
    const P = window.BodyPerson && BodyPerson.of(c.el); if (P && b.set) P.set(b.set);
    c.set({ x: W + c.w / 2 + 40, y: c.at.top + c.h / 2 });
    return (await Promise.all([body ? body.to(Object.assign({ y: body.y }, LAY.aside), 800) : true, c.to({ x: c.at.x }, 900, easeOut)])).every(Boolean);
  }
  // The pencil ring round a place on the body. It is part of the figure, so it moves with it.
  function ringOn(f, P) {
    unring(f);
    const d = document.createElement('div');
    d.className = 'th-where';
    d.innerHTML = '<svg viewBox="' + f.b.join(' ') + '"><circle cx="' + P.at[0] + '" cy="' + P.at[1] + '" r="' + P.r + '" vector-effect="non-scaling-stroke"/></svg>';
    f.el.appendChild(d);
  }
  const unring = (f) => { const o = f && f.el.querySelector('.th-where'); if (o) o.remove(); };
  // The close-up shrinks back into the body, which steps back to the middle.
  async function closeBack(to) {
    const c = close; if (!c) return true;
    await clearLabels();
    close = null;
    if (c.guest) { const ok = await c.to({ x: W + c.w / 2 + 40 }, 600); c.el.remove(); return ok; }
    await c.to({ lift: 1 }, 200);
    const P = whereOn(body, c.view, to);
    const back = (P && figPoint(body, P.at)) || (body && partPoint(body, to || 'head')) || [W / 2, H / 2];
    const ok = await c.to({ x: back[0], y: back[1], s: Math.max(0.08, (P ? 2 * P.r * body.k * body.s : 120) / c.w), o: 0.2 }, 700, ease, 50);
    c.el.remove(); unring(body);
    if (body) await body.to({ x: body.home, y: body.homeY, s: 1 }, 600);
    return ok;
  }
  // Turn over: the card or the body squashes to its edge, shows its other side, and opens again (front → back, hand → palm).
  async function turnTo(view, which) {
    const f = which === 'body' ? body : current();
    if (!f) return true;
    await clearLabels();
    await f.to({ sx: 0 }, 260, (t) => t * t);
    f.view = view; f.b = A.box(view);
    if (f.kind === 'close') f.face.innerHTML = figureInner(view); else f.el.innerHTML = figureInner(view);
    return f.to({ sx: 1 }, 300, easeOut);
  }
  // The figure (or the close-up) becomes another picture of itself: the skeleton shows through, the arm bends. Both
  // are drawn to the same measure, so the new one starts exactly on top of the old one and then takes its own size.
  async function become(view, which) {
    const f = which === 'body' ? body : current();
    if (!f) return true;
    await clearLabels();
    const n = f.kind === 'close' ? makeClose(view, f.bare) : makeBody(view);
    const k0 = f.k * f.s, mid = [n.b[0] + n.b[2] / 2, n.b[1] + n.b[3] / 2];
    n.set({ x: f.x - f.w * f.s / 2 + (mid[0] - f.b[0]) * k0, y: f.y - f.h * f.s / 2 + (mid[1] - f.b[1]) * k0, s: k0 / n.k, o: 0, lift: 0 });
    if (f.kind === 'close') close = n; else body = n;
    if (!await n.to({ o: 1 }, 520)) return false;
    f.to({ o: 0 }, 240).then(() => f.el.remove());
    const home = f.kind === 'close' ? { x: f.x, y: n.at.top + Math.max(n.h, f.h) / 2, s: 1 } : close || Math.abs(f.x - f.home) > 200 ? { x: f.x, y: f.y, s: f.s * f.h / n.h } : { x: n.home, y: n.homeY, s: 1 };
    return n.to(home, Math.abs(home.s - n.s) < 0.02 ? 200 : 700);
  }
  // A pose: the figure swaps to another painted pose (stop-motion). Left out until it is painted.
  // The new picture is loaded first and laid over the old one, so the figure never blinks out.
  async function pose(name) {
    const f = body, P = f && (f.view === 'signals' ? posesOf('front')[name] || plateOf('front') : name === 'rest' ? plateOf(f.view) : posesOf(f.view)[name]);
    if (!P || !P.src) return true;
    const my = run, img = new Image();
    img.src = P.src;
    try { await img.decode(); } catch (e) { return my === run; }
    if (my !== run) return false;
    f.el.innerHTML = figureInner(f.view, name === 'rest' ? null : name);
    return true;
  }
  // The scene's poses are fetched while it starts, so each one is ready in time.
  function fetchPoses(scene) {
    scene.beats.forEach((b) => { const P = b.pose && posesOf('front')[b.pose]; if (P) new Image().src = P.src; });
    // the pictures of every room and close-up in the scene, so that none is empty when he gets there
    scene.beats.forEach((b) => { const v = b.enter || b.close; if (v && A.box(v)) for (const m of A.svg(v).matchAll(/href="([^"]+\.webp[^"]*)"/g)) new Image().src = m[1]; });
  }
  async function enter(view, out) {
    const was = body;
    if (was) { await clearLabels(); await was.to({ o: 0 }, 350); was.el.remove(); }   // somebody else, or another place
    body = makeBody(view || 'front');
    if (out && propOf(out[0])) {                         // it comes out of the things on the page (an animal's jaw, out of the animal)
      const P = out.map(propOf).filter(Boolean), mid = (k) => P.reduce((t, m) => t + m[k], 0) / P.length, y = body.y;
      body.set({ x: mid('x'), y: mid('y'), s: 0.35, o: 0 });
      return body.to({ x: body.home, y, s: 1, o: 1 }, 1000, easeOut);
    }
    body.set({ o: 0, y: body.y + 30 });
    return body.to({ o: 1, y: body.y - 30 }, 700, easeOut);
  }

  /* ---------- put it back: the child drags the close-up back into the body (it only goes where it belongs) ----------
     The scene's one hands-on moment. A dashed pencil ring shows the place; a miss glides the piece back (never
     "wrong"); after a miss the ring glows. Nothing else on the page can be pressed. */
  function ringAt(x, y, r) {
    const p = pathEl('M' + (x - r) + ' ' + y + ' a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0 a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0');
    p.setAttribute('class', 'th-line th-ring');
    return p;
  }
  async function placeBack(b) {
    const c = close, f = body;
    if (!c || !f) return true;
    const target = partPoint(f, b.putBack) || [f.x, f.y];
    const t = turnCard(b.say);
    speak(b.say);
    const ok = await dragTo(c, target, { held: Math.max(0.35, 150 / c.w), placed: async () => {
      await c.to({ x: target[0], y: target[1], s: Math.max(0.1, 70 / c.w), lift: 0 }, 420, easeOut);
      await c.to({ o: 0 }, 300);
      c.el.remove(); close = null; unring(f);
      await f.to({ x: f.home, y: f.homeY, s: 1 }, 600);
    } });
    t.remove();
    return did(b, ok);
  }

  /* ---------- a journey: a piece of food travels part to part (on the close-up); with tap: true the child moves it
     on by tapping the part that glows next. Only that part works; every other tap does nothing. ---------- */
  function partHit(f, id, e, side) {
    const [sx, sy] = spot(e);
    const left = f.x - f.w * f.s / 2, top = f.y - f.h * f.s / 2, k = f.k * f.s;
    const vx = f.b[0] + (sx - left) / k, vy = f.b[1] + (sy - top) / k;
    return (A.hits(f.view)[id] || []).some((sh) => A.inShape(sh, vx, vy)) && (!side || A.sideOf(f.view, vx) === side);
  }
  // A thing goes along a tube, point to point, at one steady speed.
  async function along(m, pts) {
    for (const p of pts) if (!await m.to({ x: p[0], y: p[1] }, Math.max(60, Math.hypot(p[0] - m.x, p[1] - m.y) * 1.9), (t) => t)) return false;
    return true;
  }
  async function journey(b) {
    const f = current();
    const m = makeProp(b.prop || 'food');
    if (!f || !m) return true;
    props.push(m);
    const ids = b.journey, says = b.says || {};
    const pt = (id) => partPoint(f, id) || [f.x, f.y];
    const p0 = pt(ids[0]);
    m.set({ x: p0[0], y: p0[1], s: 0.4, o: 0 });
    await m.to({ o: 1, s: b.size || 0.6 }, 300, easeOut);
    if (says[ids[0]]) { glow(f, ids[0]); await say(says[ids[0]]); }
    let turn = null;
    for (let i = 1; i < ids.length; i++) {
      const id = ids[i];
      if (b.tap) {
        glow(f, id);
        if (!turn) { turn = turnCard(b.ask || 'Tap where it goes next.'); speak(b.ask || 'Tap where it goes next.'); }
        turnAt = { to: pt(id) };
        if (!await waitFor((e) => partHit(f, id, e), () => glow(f, id))) { if (turn) turn.remove(); return false; }
      }
      const q = pt(id);
      const way = A.way ? A.way(f.view, ids[i - 1], id) : [];
      if (way.length) { if (!await along(m, way.map((w) => figPoint(f, w)).concat([q]))) return false; }
      else if (!await m.to({ x: q[0], y: q[1], lift: 0.4 }, 800, ease, 20)) return false;
      await m.to({ lift: 0 }, 160);
      if (!b.tap) glow(f, id);
      if (says[id]) { if (!await say(says[id])) return false; } else await wait(400);
    }
    if (turn) { turn.remove(); did(b, true); }
    if (b.out) { await m.to({ y: m.y + 60, o: 0 }, 700); if (!await say(b.out)) return false; }
    return true;
  }

  let turnAt = null;   // where his turn is on the page, for the test scripts (Theatre.turnAt)
  /* ---------- your turn: a chime, and the sage card with the paper hand; nothing can be pressed before it ----------
     Always in the same place, the top right, wherever the picture is. */
  const HAND = '<i class="turn-mark" aria-hidden="true"><img src="../kit/art/turn/hand.webp" alt=""></i>';
  function turnCard(text) {
    hush();
    const t = el('div', 'th-turn' + (LAY === TALL ? ' is-tall' : ''));
    t.innerHTML = HAND + '<span>' + esc(text) + '</span>';
    if (window.Kit && Kit.chime) Kit.chime();
    tween(300, (k) => { t.style.opacity = k; }, easeOut);
    return t;
  }
  function yourTurn(text) { turnCard(text || 'Your turn!'); return speak(text || 'Your turn!'); }

  /* ---------- his turn: one thing to do, and only that can be pressed ----------
     Every kind has the same shape: the hand's card and the chime; the right tap (or drag) is followed by a chime and a
     green glow. Offer the words once after a pause, then a visual clue. */
  const spot = (e) => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / K, (e.clientY - r.top) / K]; };
  function waitFor(test, help, options) {
    const my = run;
    return new Promise(res => {
      const steps = [];
      if (options) steps.push({ ms: 5000, run: () => { if (live(my)) BodyPacing.say(options); } });
      steps.push({ ms: 10000, run: () => { if (live(my)) help(); } });
      const idle = BodyPacing.watch(root, steps);
      const done = v => {
        if (root.onpointerdown === tap) root.onpointerdown = null;
        clearInterval(chk); idle.stop(); res(v);
      };
      const chk = setInterval(() => { if (!live(my)) done(false); }, 300);
      function tap(e) {
        if (!live(my)) return;
        const v = test(e);
        if (v) { BodyPacing.hush(); done(v); }
        else { idle.stop(); help(); }
      }
      root.onpointerdown = tap;
    });
  }
  const good = (g) => { if (g) g.classList.add('good'); if (window.Kit && Kit.chime) Kit.chime(); };
  /* ---------- Ollie's go, inside the scene ----------
     a: { at: [x, y], to: [x, y] (a drag), move(x, y), done(), undo() (put back, behind the curtain, for the child's go) } */
  const wayOf = (b) => b.pull || b.slide || b.twist || b.brush ? 'pull' : b.tap || b.touch ? 'tap' : b.words ? 'card' : b.dragTag ? 'label' : b.home || b.putBack ? 'place' : b.sort ? 'sort' : b.tapTag ? 'wrong' : b.journey ? 'follow' : b.slideTo ? 'slide' : '';
  const did = (b, ok) => { if (ok && opts.did) opts.did(wayOf(b)); return ok; };
  async function olliesGo(b, a) {
    const my = run;
    hush();
    await opts.demo({ way: wayOf(b), line: b.say, at: () => onScreen(a.at), to: a.to && (() => onScreen(a.to)),
      move: a.move && ((x, y) => { const p = spot({ clientX: x, clientY: y }); a.move(p[0], p[1]); }), done: a.done, yours: a.undo });
    return live(my);
  }
  // One action of his. a: { at: [x, y] where it is, test(e), help(), done(), undo() }
  async function doOne(b, a, after) {
    if (b.watch && !await olliesGo(b, a)) return false;
    const t = turnCard(b.ask);
    turnAt = { to: a.at };
    speak(b.ask);
    const ok = await waitFor(a.test, a.help, a.options);
    t.remove();
    if (!did(b, ok)) return false;
    a.done();
    if (after && (!await wait(400) || !await after())) return false;
    return b.then ? say(b.then) : wait(900);
  }
  // Tap a part of the picture (side: the body's own left or right).
  function tapPart(b) {
    const f = current(), id = b.tap;
    return doOne(b, { undo: () => stage.querySelectorAll('.th-glow').forEach((g) => g.remove()), at: partPoint(f, id, b.side), test: (e) => partHit(f, id, e, b.side), help: () => glow(f, id, b.side), done: () => good(glow(f, id, b.side)) }, b.becomes && (() => become(b.becomes)));
  }
  // Tap a prop or a person on the page; then it can glide somewhere ({ to: [x, y] }) or do something ({ act }).
  async function tapThing(b) {
    const m = propOf(b.touch);
    if (!m) return true;
    const near = (e) => { const p = spot(e); return Math.abs(p[0] - m.x) < m.w * m.s / 2 + 24 && Math.abs(p[1] - m.y) < m.h * m.s / 2 + 24; };
    const ok = await doOne(Object.assign({}, b, { then: null }), { at: [m.x, m.y], test: near, help: () => m.to({ lift: 1 }, 250).then(() => m.to({ lift: 0 }, 350)), done: () => good() });
    if (!ok) return false;
    if (b.with) { m.swap(b.with); if (!await wait(350)) return false; }
    if (b.act && !await act(b.act, m)) return false;
    if (b.over && !await send({ send: b.touch, to: b.over, h: b.h, front: true })) return false;
    if (b.at != null) await m.to({ x: b.at * W }, 900, ease, 40);
    return b.then ? say(b.then) : true;
  }
  // Pick a word: two or three paper words, read after a pause; the wrong one greys out.
  async function pickWord(b) {
    const x = LAY === TALL ? W - 130 : W * 0.8, last = (b.words.length - 1) * 120;
    // clear of the name tags on that side, as near the middle of the page as it can be
    const free = (y) => labels.every((l) => Math.abs(l.x - x) > l.tw / 2 + 200 || l.y < y - 90 || l.y > y + last + 90);
    const y0 = [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => [H * 0.4 - n * 50, H * 0.4 + n * 50])
      .find((y) => y > 200 && y + last < H - 260 && free(y)) || H * 0.4;
    const tags = b.words.map((w, i) => {
      const d = el('div', 'th-word'); d.textContent = w; d.dataset.word = w;
      d.style.left = x + 'px'; d.style.top = (y0 + i * 120) + 'px';
      tween(300, (k) => { d.style.opacity = k; }, easeOut);
      return d;
    });
    const right = tags.find((d) => d.dataset.word === b.answer);
    const ok = await doOne(b, {
      at: [x, y0 + b.words.indexOf(b.answer) * 120], options: b.words.map((w) => cap(w) + '.'), undo: () => right.classList.remove('right'),
      test: (e) => { const d = e.target.closest && e.target.closest('.th-word'); if (d && d !== right) d.classList.add('greyed'); return d === right; },
      help: () => right.classList.add('hint'), done: () => { right.classList.add('right'); good(); },
    });
    tags.forEach((d) => d.remove());
    return ok;
  }
  // Tap the label that is wrong.
  function tapTag(b) {
    const L = labels.find((l) => l.id === b.tapTag && l.el);
    if (!L) return Promise.resolve(true);
    return doOne(b, { at: [L.x, L.y], undo: () => {}, test: (e) => e.target === L.el, help: () => L.el.classList.add('hint'), done: () => { L.el.classList.remove('hint'); good(); } });
  }
  // Drag a thing to its place, marked with a pencil ring. A miss glides it back, and then the ring glows.
  function dragTo(m, target, o) {
    const my = run, home = { x: m.x, y: m.y, s: m.s };
    turnAt = { from: [m.x, m.y], to: target };
    const ring = o.zone || ringAt(target[0], target[1], 46);
    m.el.classList.add('grab');
    return new Promise((res) => {
      let drag = null, done = false, selected = false, placing = false;
      async function place() {
        if (done || placing || !live(my)) return;
        placing = true;
        window.BodyFeel?.snap();
        if (window.Kit && Kit.chime) Kit.chime();
        await o.placed();
        finish(live(my));
      }
      const tapToPlace = e => {
        if (!selected || drag || placing || !live(my)) return;
        const [x, y] = spot(e);
        if (Math.hypot(x - target[0], y - target[1]) < (o.near || 110)) place();
      };
      root.addEventListener('pointerdown', tapToPlace);
      const finish = (ok) => { if (done) return; done = true; root.removeEventListener('pointerdown', tapToPlace); clearInterval(check); m.el.classList.remove('grab'); m.el.onpointerdown = m.el.onpointermove = m.el.onpointerup = m.el.onpointercancel = null; if (o.zone) ring.classList.remove('glow'); else ring.remove(); res(ok); };
      const check = setInterval(() => { if (!live(my)) finish(false); }, 300);
      m.el.onpointerdown = (e) => {
        if (drag || done || placing) return;
        e.preventDefault();
        const p = spot(e);
        drag = { dx: m.x - p[0], dy: m.y - p[1], id: e.pointerId };
        try { m.el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
        m.to({ s: o.held || m.s, lift: 1 }, 180);
      };
      m.el.onpointermove = (e) => { if (!drag || e.pointerId !== drag.id) return; const p = spot(e); m.set({ x: p[0] + drag.dx * m.s, y: p[1] + drag.dy * m.s }); };
      m.el.onpointerup = m.el.onpointercancel = async (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        selected = e.type !== 'pointercancel';
        if (selected && Math.hypot(m.x - target[0], m.y - target[1]) < (o.near || 110)) {
          await place();
        } else {
          await m.to(Object.assign({ lift: 0 }, home), 300, ease, 40);
          if (!placing && !done && selected) ring.classList.add('glow');
        }
      };
    });
  }
  // Put a name on the picture: he drags the paper word to its part (the same as in the puzzles).
  async function dragTag(b) {
    const f = current(), id = b.dragTag, word = b.word || AT.BY[id].name, target = partPoint(f, id);
    const d = el('div', 'th-prop th-loose'); d.innerHTML = '<div class="th-word">' + esc(word) + '</div>';
    const m = mover(d, 60 + word.length * 22, 84);
    const from = b.start && (LAY === TALL ? b.start[1] : b.start[0]);
    m.set({ x: from ? W * from[0] : LAY === TALL ? W - 140 : W * 0.8, y: H * (from ? from[1] : 0.5), o: 0 });
    await m.to({ o: 1 }, 300);
    const put = async () => { await m.to({ o: 0 }, 160); d.remove(); const P = b.does && whoOf(f, b.who); await label(id, { glow: false, tie: b.tie, tag: b.word }); if (P) P.play(b.does); };
    return dragBeat(b, m, target, { placed: put });
  }

  /* ---------- his hand moves it (hands.js) ----------
     { pull: 'armUp', tag, ask, then }        the person: BodyPerson.PULLS says what follows his hand
     { slide: thing, to: [x, y], tag, … }     a thing on the page along a straight line
     { twist: thing, to: degrees, tag, … }    a thing turns (a tap, a lamp's knob): up to three quarters of the way round
     { brush: thing, on: part or thing, rub: thing, … }   a tool goes over a place; what it rubs away (rub) goes only where it was
     A pull inside a close-up can have body: 'no', what the whole figure beside it does; a brush can have does, what the figure does after.
     drives: a name in Theatre.drives: drives[name](0 to 1, the beat) makes something else follow it. rest: false leaves it there. */
  // the person in a picture (who: one of several)
  const whoOf = (f, who) => f && window.BodyPerson && BodyPerson.of(who ? f.el.querySelector('[data-who="' + who + '"]') : f.el);
  const drives = { water: (v) => BodySounds.level('water', v) };
  const HOST = () => { const my = run; return { root, W, H, el, spot, live: () => live(my), ink: (d) => pathEl(d) }; };
  async function byHand(b, act) {
    const t = turnCard(b.ask); speak(b.ask);
    const ok = await act();
    t.remove(); turnAt = null;
    if (!did(b, ok)) return false;
    good();
    return true;
  }
  const pull = (b, o) => byHand(b, () => {
    const way = { from: o.from, to: o.to, start: o.start, goal: o.goal, at: o.at, set: o.set, tag: b.tag, hang: b.hang || o.hang, way: b.twist ? 'turn' : '' };
    const s = o.start == null ? o.from : o.start, all = [0, 0.3, 0.6, 0.9, 1.2, 1.5].map((k) => o.at(Math.min(Math.max(o.from, o.to), s + Math.sign(o.to - o.from) * o.goal * k)));
    turnAt = { from: all[0], via: all.slice(1, -1), to: all[5] };
    return BodyHands.follow(HOST(), way);
  });
  async function pullPerson(b) {
    const f = current(), P = whoOf(f); let M = P && (P.PULLS || BodyPerson.PULLS)[b.pull || b.auto], far = 0;
    if (typeof M === 'function') M = M(P, b);
    if (!P || !M) return true;
    // Follow the same path and finish in the same state, without asking for a turn.
    if (b.auto) {
      far = M.to;
      if (!await tween(b.ms || 1500, (t) => P.set(M.set(M.from + (M.to - M.from) * t)))) return false;
    } else if (!await pull(b, Object.assign({}, M, { at: (v) => figPoint(f, M.at ? M.at(v) : P.point(M.point, M.set(v))), set: (v) => { far = v; P.set(M.set(v)); } }))) return false;
    // (late: how long until his words come, when what happens has to be seen first, such as food reaching my mouth)
    const said = b.then ? (b.late ? wait(b.late).then((ok) => ok && say(b.then)) : say(b.then)) : wait(700), whole = b.body && body && BodyPerson.of(body.el);
    if (whole) whole.play(b.body);   // the whole of me, beside the close-up, does something too
    if (M.after) await M.after(P, far);
    if (!await said) return false;
    return b.rest === false || P.rest(700);
  }
  async function pullThing(b) {
    const m = propOf(b.slide || b.twist); if (!m) return true;
    const x0 = m.x, y0 = m.y, r0 = m.r, drive = drives[b.drives] || (() => {});
    const to = b.slide ? placeOf(b.to) : null, turned = b.twist ? b.to || 200 : 1, R = Math.max(m.w, m.h) * m.s / 2 + 34;
    const ok = await pull(b, { from: 0, to: turned, goal: turned * (b.goal || 0.6), hang: b.slide ? [0, -1] : [1, 0],
      at: (v) => { if (b.slide) return [lerp(x0, to[0], v), lerp(y0, to[1], v)]; const a = (v - 90) * Math.PI / 180; return [x0 + R * Math.cos(a), y0 + R * Math.sin(a)]; },
      set: (v) => { m.set(b.slide ? { x: lerp(x0, to[0], v), y: lerp(y0, to[1], v) } : { r: r0 + v }); drive(v / turned, b); } });
    return ok && (b.then ? say(b.then) : wait(700));
  }
  // a thing whose picture can be rubbed away, bit by bit
  async function rubber(m) {
    const im = new Image(), pic = m.face.querySelector('img'), svg = m.face.querySelector('svg');
    im.src = pic ? pic.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML);
    try { await im.decode(); } catch (e) { return null; }
    const c = document.createElement('canvas'), g = c.getContext('2d'), k = 2; c.width = m.w * k; c.height = m.h * k; c.style.cssText = 'width:100%;height:100%;display:block';
    g.drawImage(im, 0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-out';
    m.face.innerHTML = ''; m.face.appendChild(c); m.shadowEl.style.display = 'none';
    return (x, y, r) => { const px = ((x - m.x) / m.s + m.w / 2) * k, py = ((y - m.y) / m.s + m.h / 2) * k, q = r / m.s * k, s = g.createRadialGradient(px, py, q * 0.55, px, py, q); s.addColorStop(0, '#000'); s.addColorStop(1, 'transparent'); g.fillStyle = s; g.beginPath(); g.arc(px, py, q, 0, 7); g.fill(); };
  }
  async function brushBeat(b) {
    const tool = propOf(b.brush), on = propOf(b.on), rub = b.rub && propOf(b.rub), f = current();
    if (!tool) return true;
    const p = on ? [on.x, on.y] : partPoint(f, b.on), w = on ? on.w * on.s * 0.7 : b.w || 160, h = on ? on.h * on.s * 0.6 : b.h || 90, r = b.r || 62;
    const n = Math.max(1, Math.round(h / (r * 1.1))), rows = Array.from({ length: n + 1 }, (_, i) => [p[0] - w / 2, p[0] + w / 2, p[1] - h / 2 + h * i / n]);
    // what it changes, only where it has been: a loose thing that is rubbed away, or the figure's own way (comb: hair; rub: soap on hands)
    const P = whoOf(f), own = b.own && P && P[b.own], stagePoint = (x, y) => [f.b[0] + (x - f.x + f.w * f.s / 2) / (f.k * f.s), f.b[1] + (y - f.y + f.h * f.s / 2) / (f.k * f.s)];
    const wipe = own ? (x, y, q) => own(...stagePoint(x, y), q / (f.k * f.s)) : rub && await rubber(rub), drive = drives[b.drives] || (() => {});
    tool.el.style.zIndex = 8;
    const ok = await byHand(b, () => {
      turnAt = { from: [tool.x, tool.y], via: rows.flatMap(([x0, x1, y], i) => (i % 2 ? [[x1, y], [x0, y]] : [[x0, y], [x1, y]])), to: [rows[n][0], rows[n][2]] };
      return BodyHands.brush(HOST(), { rows, r, tool, tag: b.tag, hang: b.hang || [1, 0], need: b.need, wipe, done: (v) => drive(v, b) });
    });
    if (!ok) return false;
    if (rub) { await rub.to({ o: 0 }, 350); rub.el.remove(); props = props.filter((q) => q !== rub); }   // the last crumbs
    if (own && P[b.own + 'Done']) await P[b.own + 'Done']();
    if (P && b.does) P.play(b.does);
    if (b.putAway) { await tool.to({ o: 0 }, 300); tool.el.remove(); props = props.filter((q) => q !== tool); }
    return b.then ? say(b.then) : wait(700);
  }
  /* The figure asks him to move his own body. He takes as long as he likes, and then says so himself. */
  async function yourBody(b) {
    const t = turnCard(b.move), my = run, P = b.does && BodyPerson.of(current().el);
    const f = P && LAY === WIDE && !close ? body : null;
    if (f) await f.to({ x: W * 0.4 }, 500);   // room for its arms beside the card
    if (P) P.play(b.does);   // the figure does it too
    if (!await speak(b.move)) return false;
    const k = el('button', 'th-did'); k.type = 'button'; k.textContent = 'I did it';
    k.style.left = (LAY === TALL ? W / 2 : W * (close ? 0.91 : 0.8)) + 'px'; k.style.top = (LAY === TALL ? H - 190 : H * 0.46) + 'px';
    tween(250, (v) => { k.style.opacity = v; }, easeOut);
    turnAt = { to: [parseFloat(k.style.left), parseFloat(k.style.top) + 45] };
    const ok = await new Promise((res) => {
      const chk = setInterval(() => { if (!live(my)) { clearInterval(chk); res(false); } }, 300);
      k.onclick = () => { clearInterval(chk); if (window.BodyFeel) BodyFeel.press(); res(live(my)); };
    });
    turnAt = null; t.remove(); k.remove();
    if (ok) good();
    if (ok && f) await f.to({ x: f.home }, 500);
    return ok && wait(350);
  }

  /* ---------- one scene: its beats in order ---------- */
  async function beat(b) {
    // Ollie's example is only for a way of answering he has not met: after that the thing just happens, or is left out
    if (b.watch && (!opts.demo || opts.knows(wayOf(b)))) {
      if (!b.home && !b.sort) return true;
      b = Object.assign({}, b, { watch: false, ask: '', say: b.tell || '' });
    }
    if (b.enter) { const ok = await enter(b.enter, b.out); return ok && b.say ? say(b.say) : ok; }
    if (b.guest) { const ok = await guest(b); return ok && b.say ? say(b.say) : ok; }
    if (b.close) { const ok = await closeUp(b.close, b.from, b.bare); if (b.say) return say(b.say); return ok; }
    if (b.back) return closeBack(b.back === true ? null : b.back);
    if (b.turn) { const ok = await turnTo(b.turn, b.which); if (b.say) return say(b.say); return ok; }
    if (b.pose) { if (!await pose(b.pose)) return false; return b.say ? say(b.say) : wait(350); }
    if (b.journey) return journey(b);   // (before prop and tap: a journey has its own thing, and tap: true when he moves it)
    if (b.prop) { const ok = await prop(b); if (!ok) return false; if (b.say) return say(b.say); return true; }
    if (b.touch) return tapThing(b);   // (before act: the thing moves when he taps it)
    if (b.act) { const said = b.act !== 'shine' && b.say && b.on ? say(b.say) : null; const ok = await act(b.act, b.on && propOf(b.on), b.fast); if (said) return said; if (b.say) return say(b.say); return ok; }
    if (b.label) {
      const ids = [].concat(b.label), P = b.does && whoOf(current(), b.who);
      const sayP = b.say ? say(b.say) : null;
      if (P && !await P.play(b.does)) return false;   // the part moves as it is named; its tag comes when it is still again
      for (const id of ids) if (!await label(id, b)) return false;
      if (P) return await sayP !== false && wait(900);   // it came late: time to read it
      return sayP ? sayP : wait(400);
    }
    if (b.tap) return tapPart(b);
    if (b.become) { const ok = await become(b.become, b.which); return ok && b.say ? say(b.say) : ok; }
    if (b.shake || b.squeeze || b.breathe) { const said = b.say ? say(b.say) : null; const ok = await partAct(b.shake || b.squeeze || b.breathe, b.shake ? 'shake' : b.squeeze ? 'squeeze' : 'breathe'); return ok && said ? said : ok; }
    if (b.lift) { const ok = await lift(b); return ok && b.say ? say(b.say) : ok; }
    if (b.home) return home(b);
    if (b.send) { const ok = await send(b); return ok && b.say ? say(b.say) : ok; }
    if (b.pull || b.auto) return pullPerson(b);
    if (b.slide || b.twist) return pullThing(b);
    if (b.brush) return brushBeat(b);
    if (b.zones) return layZones(b);
    if (b.sort) return sortBeat(b);
    if (b.swap) { const m = propOf(b.swap); if (m) { m.id = m.id || b.swap; m.swap(b.with); } return b.say ? say(b.say) : wait(400); }
    if (b.words) return pickWord(b);
    if (b.tapTag) return tapTag(b);
    if (b.dragTag) return dragTag(b);
    if (b.person) return person(b);
    if (b.life) return layLife(b);
    if (b.slideTo) return slideTo(b);
    if (b.air) return airWay(b);
    if (b.putBack) return placeBack(b);
    if (b.stand) {   // the figure stands somewhere else, or smaller, with its feet on the same ground ([across, size]; tall: on an iPad held upright)
      const [x, s] = (LAY === TALL && b.tall) || b.stand; if (!body) return true;
      hush();
      const ok = await body.to({ x: x * W, s, y: LAY.bodyY + LAY.bodyH - body.h * s / 2 }, 700); return ok && b.say ? say(b.say) : ok;
    }
    if (b.aside) { if (!body) return true; const ok = await body.to(Object.assign({ y: body.y }, LAY.aside), 800); if (b.say) return say(b.say); return ok; }
    if (b.fix) {   // a label's word changes: a missing word arrives, a wrong one is put right
      const L = labels.find((l) => l.id === b.fix && l.el);
      if (L) {
        await tween(160, (k) => { L.el.style.transform = 'translate(-50%,-50%) rotate(' + L.el.dataset.r + 'deg) scale(' + lerp(1, 0.6, k) + ',1)'; });
        L.el.textContent = b.tag; L.el.classList.add('fixed');
        await tween(220, (k) => { L.el.style.transform = 'translate(-50%,-50%) rotate(' + L.el.dataset.r + 'deg) scale(' + lerp(0.6, 1, k) + ',1)'; }, easeOut);
      }
      if (b.say) return say(b.say);
      return wait(400);
    }
    if (b.glow) { const f = current(); if (f) glow(f, b.glow, b.side); if (b.say) return say(b.say); return wait(500); }
    if (b.clear) { hush(); await Promise.all([clearLabels(), b.clear === 'all' ? clearProps() : Promise.resolve()]); return true; }
    if (b.move) return yourBody(b);
    if (b.does) {   // the figure does it while it says so (who: one, or 'all', of several people)
      const f = current(), P = b.who === 'all' ? [...f.el.querySelectorAll('[data-who]')].map((e) => BodyPerson.of(e)) : [whoOf(f, b.who)], said = b.say ? say(b.say) : null;
      const ok = (await Promise.all(P.filter(Boolean).map((q) => q.play(b.does)))).every((x) => x !== false);
      return ok && (said || wait(300));
    }
    if (b.say) return say(b.say);
    if (b.pause) return wait(b.pause);
    return true;
  }

  async function play(scene, o) {
    stop();
    opts = o || {};
    const my = run;
    root = document.getElementById('theatre') || root;
    if (root) root.classList.add('show');   // shown first, so build() can measure the screen and pick the stage
    build();
    fetchPoses(scene);
    document.body.classList.add('th-on');
    root.classList.add('show');
    await wait(60); fit();
    for (const b of scene.beats || scene) {
      if (!live(my)) return false;
      const ok = await beat(b);
      if (ok === false || !live(my)) return false;
    }
    if (!live(my)) return false;
    last = scene;
    return opts.keep ? true : finish();
  }
  // The end: he has had his turn in the scene, so a few warm words; if not, the chime and "Your turn". Then the page clears.
  let last = null;
  async function finish() {
    const my = run, scene = last || {};
    if (scene.end) await say(scene.end); else { hush(); await yourTurn(scene.turn); }
    if (!live(my)) return false;
    await wait(500);
    await hide();
    return live(my);
  }
  // Taken away at once (behind the curtains, or under a card).
  function leave() { if (root && root.classList.contains('show')) stop(); }
  async function hide() {
    if (!root) return;
    await tween(300, (k) => { root.style.opacity = 1 - k; });
    root.classList.remove('show'); root.style.opacity = '';
    document.body.classList.remove('th-on');
    if (stage) stage.innerHTML = '';
  }
  function stop() {
    run++;
    if (window.Kit && Kit.stopSpeaking) try { Kit.stopSpeaking(); } catch (e) {}
    if (root) { root.classList.remove('show'); root.style.opacity = ''; root.onpointerdown = null; }
    document.body.classList.remove('th-on');
  }

  // every line the figure says, in one list (for the voice: one recording per line, made later)
  function lines(scenes) {
    const out = [];
    Object.keys(scenes || {}).forEach((ch) => Object.keys(scenes[ch]).forEach((st) => {
      const s = scenes[ch][st];
      [s].concat(Object.values(s.before || {})).flatMap((x) => x.beats || []).forEach((b) => {
        ['say', 'move', 'then', 'out'].forEach((k) => { if (b[k]) out.push(b[k]); });
        if (b.ask) out.push(b.ask);
        if (b.tell) out.push(b.tell);
        if (b.words) b.words.forEach((w) => out.push(cap(w) + '.'));
        Object.keys(b.says || {}).forEach((k) => out.push(b.says[k]));
      });
      out.push(s.end || s.turn || 'Your turn!'); Object.values(s.before || {}).forEach((x) => out.push(x.end));
    }));
    return out.filter((x, i) => /[.!?]$/.test(x) && out.indexOf(x) === i);   // (a beat's `move` can also be the name of a piece)
  }

  const onScreen = (p) => { const r = stage.getBoundingClientRect(); return p && [r.left + p[0] * K, r.top + p[1] * K]; };
  window.Theatre = { play, stop, finish, leave, lines, picture, lifeLine, drives, get turnAt() { return turnAt && { from: onScreen(turnAt.from), to: onScreen(turnAt.to), via: turnAt.via && turnAt.via.map(onScreen) }; }, get playing() { return !!(root && root.classList.contains('show')); } };
})();
