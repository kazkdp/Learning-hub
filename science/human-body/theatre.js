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
   (or reduced motion) make every move nearly instant; the scene never asks for anything before its end. */
(function () {
  'use strict';
  const A = window.BodyArt, AT = window.BodyAtlas;
  const NS = 'http://www.w3.org/2000/svg';
  // Two stages: wide (laptops, iPads on their side) and tall (an iPad held upright). The scene's moves read
  // their places from LAY, so the same scene fills either screen.
  let W = 1600, H = 1000, LAY = null;
  const WIDE = { W: 1600, H: 1000, bodyH: 900, bodyY: 50, aside: { x: 330, s: 1 }, card: { x: 1040, top: 150, maxW: 540, maxH: 740 }, say: null };
  const TALL = { W: 1000, H: 1500, bodyH: 1200, bodyY: 140, aside: { x: 500, y: 290, s: 0.4 }, card: { x: 500, top: 560, maxW: 560, maxH: 760 }, say: { x: 20, y: 20 } };
  let root = null, stage = null, ink = null, K = 1, run = 0, opts = {};
  let body = null, close = null, props = [], labels = [], sayEl = null;

  const calm = () => document.body.dataset.calm === 'true' || document.documentElement.dataset.calm === '1' ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- time: everything waits on the scene's own run, so Stop ends it at once ---------- */
  function tween(ms, fn, ez) {
    const my = run; ez = ez || ease;
    if (calm()) ms = Math.min(ms, 90);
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
    body = close = sayEl = null; props = []; labels = [];
    fit();
  }
  function fit() {
    if (!root || !stage) return;
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    K = Math.min(w / W, h / H);
    stage.style.transform = 'translate(' + (w - W * K) / 2 + 'px,' + (h - H * K) / 2 + 'px) scale(' + K + ')';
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
    if (opts.clothed && (view === 'front' || view === 'back') && PLATE(view + 'Clothed')) return PLATE(view + 'Clothed');
    return PLATE(view);
  }
  function figureInner(view, pose, bare) {
    const poses = (window.BodyPoses || {})[(opts.clothed ? view + 'Clothed' : view)] || {};
    const P = (pose && poses[pose]) || plateOf(view);
    if (P && P.src) return '<img class="th-plate" alt="" src="' + P.src + '" draggable="false">';
    let svg = A.svg(view, { tone: 0 }).replace('class="body-svg"', 'class="body-svg th-plate"');
    // an organ on its own (bare): the drawing's own page is left out, so only the organ lifts off
    if (bare) svg = svg.replace(/<rect x="0" y="0" width="\d+" height="\d+"( rx="\d+")? fill="#fbf8f4"\/>/, '');
    return svg;
  }
  // the whole body, standing in the middle of the page
  function makeBody(view) {
    const b = A.box(view), h = LAY.bodyH, k = h / b[3], w = b[2] * k;
    const d = el('div', 'th-fig'); d.innerHTML = figureInner(view);
    const f = mover(d, w, h);
    Object.assign(f, { view, b, k, kind: 'body', home: W / 2, homeY: LAY.bodyY + h / 2 });
    f.set({ x: W / 2, y: f.homeY });
    return f;
  }
  // a close-up as a paper card (it lifts off the body, glides across and grows)
  function makeClose(view, bare) {
    const b = A.box(view), maxW = LAY.card.maxW, maxH = LAY.card.maxH;
    const k = Math.min(maxW / b[2], maxH / b[3]), w = b[2] * k, h = b[3] * k;
    const d = el('div', 'th-card' + (bare ? ' bare' : ''));
    const sh = bare ? null : el('div', 'th-card-shadow', d);
    const face = el('div', 'th-card-face', d); face.innerHTML = figureInner(view, null, bare);
    const c = mover(d, w, h, sh);
    Object.assign(c, { view, b, k, kind: 'close', face, bare });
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
    if (!p) return null;
    const left = f.x - f.w * f.s / 2, top = f.y - f.h * f.s / 2;
    return [left + (p[0] - f.b[0]) * f.k * f.s, top + (p[1] - f.b[1]) * f.k * f.s];
  }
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
      const voiceOn = !(window.Kit && Kit.setting && Kit.setting('readAloud') === false);
      if (!voiceOn || !window.Kit || !Kit.speak) { setTimeout(end, min); return; }
      Kit.speak(text, { onend: () => setTimeout(end, Math.max(250, Math.min(min, 1400) - (Date.now() - t0))) });
    });
  }
  async function say(text) {
    if (!sayEl) sayEl = el('div', 'th-say');
    const f = body;
    const head = f ? partPoint(f, 'head') : [W / 2, 120];
    sayEl.textContent = text;
    if (LAY.say) {   // the tall stage: the words sit top left, clear of the small figure
      sayEl.style.left = LAY.say.x + 'px'; sayEl.style.top = LAY.say.y + 'px'; sayEl.style.maxWidth = (W / 2 - 100) + 'px';
      sayEl.classList.remove('tail-left');
    } else {
      const x = head ? head[0] + 70 : W / 2, y = 26;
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
  function tagPlace(f, p, text, side) {
    const left = f.x - f.w * f.s / 2, right = f.x + f.w * f.s / 2;
    side = side || (p[0] < f.x ? 'left' : 'right');
    const tw = 40 + text.length * 19;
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
    const p = partPoint(f, id, beat.side);
    if (!p) return true;
    const text = beat.tag || (AT.BY[id] ? AT.BY[id].name : id);
    const at = tagPlace(f, p, text, beat.place);
    const t = tagEl(text, at.x, at.y);
    const L = { id, el: t, x: at.x, y: at.y, tw: at.tw, side: at.side };
    labels.push(L);
    if (beat.glow !== false) glow(f, id, beat.side);
    await tween(300, (k) => { t.style.opacity = k; t.style.transform = 'translate(-50%,-50%) rotate(' + t.dataset.r + 'deg) scale(' + lerp(0.86, 1, k) + ')'; }, easeOut);
    const sx = at.side === 'left' ? at.x + at.tw / 2 + 6 : at.x - at.tw / 2 - 6;
    const ptr = pointer(sx, at.y, p[0], p[1]); L.g = ptr.g;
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
    food: [90, 80, '<path d="M14 44c-2-18 14-34 34-32 20-2 34 12 30 30-2 18-18 30-36 28-16-2-27-12-28-26z" fill="#C99A5B"/><path d="M26 32c8-8 20-10 30-6" stroke="#E2BE86" stroke-width="7" fill="none" stroke-linecap="round"/>'],
    chain: [300, 90, [0, 1, 2, 3, 4, 5].map((i) => '<circle cx="' + (30 + i * 48) + '" cy="45" r="22" fill="' + ['#D9A441', '#C87B54', '#8FA36A'][i % 3] + '"/>').join('') + '<path d="M52 45h4M100 45h4M148 45h4M196 45h4M244 45h4" stroke="#7a5a3a" stroke-width="8" stroke-linecap="round"/>'],
    beads: [340, 120, [0, 1, 2, 3, 4, 5].map((i) => '<circle cx="' + (30 + i * 56) + '" cy="' + (i % 2 ? 80 : 40) + '" r="22" fill="' + ['#D9A441', '#C87B54', '#8FA36A'][i % 3] + '"/>').join('')],
    scissors: [160, 110, '<circle cx="34" cy="30" r="20" fill="none" stroke="#5E7C93" stroke-width="10"/><circle cx="34" cy="82" r="20" fill="none" stroke="#5E7C93" stroke-width="10"/><path d="M50 40l100 40M50 72l100-40" stroke="#A9B4BC" stroke-width="10" stroke-linecap="round"/>'],
    'lamp-on': [300, 280, '<g transform="translate(20 20)"><path d="M44 124l-40 120M100 128l-10 130M160 128l14 130M216 124l44 120" stroke="#F3DE9A" stroke-width="22" stroke-linecap="round" opacity=".75"/><rect x="60" y="214" width="140" height="18" rx="9" fill="#7E8B92"/><path d="M130 214V120" stroke="#7E8B92" stroke-width="12" stroke-linecap="round"/><path d="M70 40h120l26 84H44z" fill="#9FB3BE"/><ellipse cx="130" cy="124" rx="78" ry="12" fill="#FFF1B8"/></g>'],
  };
  function propImage(name) {
    const C = (window.BodyCutouts || {})[name];
    if (C && C.src) return { src: C.src, shadow: C.shadow, w: (C.size && C.size.w) || 180, nat: C.px, pad: C.shadowPad };
    const ph = PH[name];
    if (!ph) return null;
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + ph[0] + ' ' + ph[1] + '">' + ph[2] + '</svg>';
    return { svg, w: ph[0], nat: [ph[0], ph[1]], placeholder: true };
  }
  function makeProp(name) {
    const P = propImage(name);
    if (!P) return null;
    const w = P.w, h = w * P.nat[1] / P.nat[0];
    const d = el('div', 'th-prop');
    let sh = null;
    if (P.shadow) { sh = el('img', 'th-prop-shadow', d); sh.src = P.shadow; const pad = (P.pad || 0) * w / P.nat[0]; Object.assign(sh.style, { left: -pad + 'px', top: -pad + 'px', width: (w + 2 * pad) + 'px', height: (h + 2 * pad) + 'px' }); }
    else { sh = el('div', 'th-prop-shadow soft', d); sh.innerHTML = P.svg; }
    const face = el('div', 'th-prop-face', d);
    face.innerHTML = P.src ? '<img alt="" src="' + P.src + '" draggable="false">' : P.svg;
    const m = mover(d, w, h, sh);
    m.name = name; m.face = face; m.shadowEl = sh;
    m.swap = (n2) => { const Q = propImage(n2); if (!Q) return; face.innerHTML = Q.src ? '<img alt="" src="' + Q.src + '" draggable="false">' : Q.svg; if (!Q.src && sh.classList.contains('soft')) sh.innerHTML = Q.svg; m.name = n2; };
    return m;
  }
  // A prop comes onto the page, lifts, and glides to the part that uses it (just beside it, never over it).
  async function prop(beat) {
    const f = current();
    const m = makeProp(beat.prop);
    if (!m || !f) return true;
    props.push(m);
    const onCard = beat.at === 'card';   // on the open page beside the figure (after { aside: true })
    const p = onCard ? [LAY.card.x, LAY.card.top + 200 + (beat.dy || 0)] :
      (beat.to && partPoint(f, beat.to, beat.side)) || (beat.at ? [beat.at[0] * W, beat.at[1] * H] : [f.x, f.y]);
    const off = onCard ? [0, 0] : beat.off || [beat.from === 'left' ? -1 : 1, 0];
    const tx = p[0] + off[0] * (m.w * 0.55 + 20), ty = p[1] + off[1] * (m.h * 0.55 + 20);
    m.set({ x: beat.from === 'left' ? 120 : W - 150, y: H - 120, s: 0.9, o: 0, lift: 0 });
    await m.to({ o: 1 }, 250);
    await m.to({ lift: 1, s: 1 }, 260);
    if (!await m.to({ x: tx, y: ty }, 900, ease, 90)) return false;
    await m.to({ lift: 0.25 }, 220);
    return true;
  }
  async function act(kind) {
    if (kind === 'beat') {   // the close-up beats: three soft squeezes
      const c = close; if (!c) return true;
      for (let i = 0; i < 3; i++) { if (!await c.to({ s: 1.07 }, 170, easeOut)) return false; await c.to({ s: 1 }, 330); await wait(160); }
      return true;
    }
    const m = props[props.length - 1];
    if (!m) return true;
    if (kind === 'ring') { for (let i = 0; i < 3; i++) { await m.to({ r: 14 }, 140); await m.to({ r: -14 }, 220); } return m.to({ r: 0 }, 140); }
    if (kind === 'bite') { await m.to({ x: m.x - 18 }, 160); m.swap(m.name + '-bitten'); return m.to({ x: m.x + 18 }, 220); }
    if (kind === 'sniff') { for (let i = 0; i < 2; i++) { await m.to({ y: m.y - 10 }, 260); await m.to({ y: m.y + 10 }, 260); } return true; }
    if (kind === 'land') { await m.to({ r: -8, y: m.y + 14 }, 420, easeOut); return m.to({ lift: 0, r: -4 }, 300); }
    if (kind === 'shine') { m.swap('lamp-on'); return wait(200); }
    if (kind === 'split') { const c = props.find((q) => q.name === 'chain') || m; await c.to({ s: 1.06 }, 200); c.swap('beads'); return c.to({ s: 1 }, 300, easeOut); }
    if (kind === 'cut') { await m.to({ x: m.x - 60 }, 300); return m.to({ x: m.x + 60 }, 300); }
    return true;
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
    const c = makeClose(view, bare);
    const from = (body && partPoint(body, fromId || 'head')) || [W / 2, H / 2];
    const small = Math.max(0.12, 120 / c.w);
    c.set({ x: from[0], y: from[1], s: small, o: 0, lift: 0 });
    await c.to({ o: 1, lift: 1 }, 260);
    close = c;
    const aside = Object.assign({ y: body ? body.y : 0 }, LAY.aside);
    const bodyGo = body ? body.to(aside, 900) : Promise.resolve(true);
    const cardGo = c.to({ x: LAY.card.x, y: LAY.card.top + c.h / 2, s: 1 }, 900, ease, 60);
    const ok = (await Promise.all([bodyGo, cardGo])).every(Boolean);
    await c.to({ lift: 0 }, 260, easeOut);
    return ok;
  }
  // The close-up shrinks back into the body, which steps back to the middle.
  async function closeBack(to) {
    const c = close; if (!c) return true;
    await clearLabels();
    close = null;
    await c.to({ lift: 1 }, 200);
    const back = (body && partPoint(body, to || 'head')) || [W / 2, H / 2];
    const ok = await c.to({ x: back[0], y: back[1], s: Math.max(0.12, 120 / c.w), o: 0 }, 700, ease, 50);
    c.el.remove();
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
  // A pose: the figure swaps to another painted pose (stop-motion). Left out until it is painted.
  function pose(name) {
    if (!body) return;
    const poses = (window.BodyPoses || {})[(opts.clothed ? body.view + 'Clothed' : body.view)] || {};
    if (name === 'rest' || poses[name]) body.el.innerHTML = figureInner(body.view, name === 'rest' ? null : name);
  }
  async function enter(view) {
    body = makeBody(view || 'front');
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
  function placeBack(b) {
    const c = close, f = body;
    if (!c || !f) return Promise.resolve(true);
    const my = run;
    hush();
    const target = partPoint(f, b.putBack) || [f.x, f.y];
    const ring = ringAt(target[0], target[1], 46);
    const t = el('div', 'th-turn'); t.innerHTML = HAND + '<span>' + esc(b.say) + '</span>';
    if (window.Kit && Kit.chime) Kit.chime();
    tween(300, (k) => { t.style.opacity = k; }, easeOut);
    speak(b.say);
    const home = { x: c.x, y: c.y, s: c.s };
    const toStage = (e) => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / K, (e.clientY - r.top) / K]; };
    c.el.classList.add('grab');
    return new Promise((res) => {
      let drag = null, done = false;
      const finish = (ok) => { if (done) return; done = true; c.el.classList.remove('grab'); c.el.onpointerdown = null; t.remove(); ring.remove(); res(ok); };
      const check = setInterval(() => { if (!live(my)) { clearInterval(check); finish(false); } }, 300);
      c.el.onpointerdown = (e) => {
        if (drag || done) return;
        e.preventDefault();
        const p = toStage(e);
        drag = { dx: c.x - p[0], dy: c.y - p[1], id: e.pointerId };
        try { c.el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
        c.to({ s: Math.max(0.35, 150 / c.w), lift: 1 }, 180);
      };
      c.el.onpointermove = (e) => { if (!drag || e.pointerId !== drag.id) return; const p = toStage(e); c.set({ x: p[0] + drag.dx * c.s, y: p[1] + drag.dy * c.s }); };
      c.el.onpointerup = c.el.onpointercancel = async (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        if (Math.hypot(c.x - target[0], c.y - target[1]) < 110) {
          clearInterval(check);
          if (window.Kit && Kit.chime) Kit.chime(true);
          await c.to({ x: target[0], y: target[1], s: Math.max(0.1, 70 / c.w), lift: 0 }, 420, easeOut);
          await c.to({ o: 0 }, 300);
          c.el.remove(); close = null;
          if (f) await f.to({ x: f.home, y: f.homeY, s: 1 }, 600);
          finish(live(my));
        } else {
          await c.to(Object.assign({ lift: 0 }, home), 520, ease, 40);
          ring.classList.add('glow');
        }
      };
    });
  }

  /* ---------- a journey: a piece of food travels part to part (on the close-up); with tap: true the child moves it
     on by tapping the part that glows next. Only that part works; every other tap does nothing. ---------- */
  function partHit(f, id, e) {
    const r = stage.getBoundingClientRect(), sx = (e.clientX - r.left) / K, sy = (e.clientY - r.top) / K;
    const left = f.x - f.w * f.s / 2, top = f.y - f.h * f.s / 2, k = f.k * f.s;
    const vx = f.b[0] + (sx - left) / k, vy = f.b[1] + (sy - top) / k;
    return (A.hits(f.view)[id] || []).some((sh) => A.inShape(sh, vx, vy));
  }
  function waitTap(f, id) {
    const my = run;
    return new Promise((res) => {
      const done = (ok) => { root.onpointerdown = null; clearInterval(chk); res(ok); };
      const chk = setInterval(() => { if (!live(my)) done(false); }, 300);
      root.onpointerdown = (e) => { if (partHit(f, id, e)) done(true); };
    });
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
        if (!turn) {
          hush();
          turn = el('div', 'th-turn'); turn.innerHTML = HAND + '<span>' + esc(b.ask || 'Tap where it goes next.') + '</span>';
          if (window.Kit && Kit.chime) Kit.chime();
          tween(300, (k) => { turn.style.opacity = k; }, easeOut);
          speak(b.ask || 'Tap where it goes next.');
        }
        if (!await waitTap(f, id)) { if (turn) turn.remove(); return false; }
      }
      const q = pt(id);
      if (!await m.to({ x: q[0], y: q[1], lift: 0.4 }, 800, ease, 20)) return false;
      await m.to({ lift: 0 }, 160);
      if (!b.tap) glow(f, id);
      if (says[id]) { if (!await say(says[id])) return false; } else await wait(400);
    }
    if (turn) turn.remove();
    if (b.out) { await m.to({ y: m.y + 60, o: 0 }, 700); if (!await say(b.out)) return false; }
    return true;
  }

  /* ---------- your turn: a chime and a glowing card; nothing can be pressed before it ---------- */
  const HAND = '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M18 24V9.5a3 3 0 0 1 6 0V22m0-2.5a3 3 0 0 1 6 0V23m0-1.5a3 3 0 0 1 6 0V25m0-1a3 3 0 0 1 6 0v8c0 7-5 12-12 12h-2c-5 0-8-3-11-7l-5-7a3 3 0 0 1 4.5-4l3.5 3.5" fill="#FBF7EF" stroke="#2b2622" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  async function yourTurn(text) {
    const t = el('div', 'th-turn');
    t.innerHTML = HAND + '<span>' + esc(text || 'Your turn!') + '</span>';
    if (window.Kit && Kit.chime) Kit.chime();
    await tween(300, (k) => { t.style.opacity = k; }, easeOut);
    return speak(text || 'Your turn!');
  }

  /* ---------- one scene: its beats in order ---------- */
  async function beat(b) {
    if (b.enter) return enter(b.enter);
    if (b.close) { const ok = await closeUp(b.close, b.from, b.bare); if (b.say) return say(b.say); return ok; }
    if (b.back) return closeBack(b.back === true ? null : b.back);
    if (b.turn) { const ok = await turnTo(b.turn, b.which); if (b.say) return say(b.say); return ok; }
    if (b.pose) { pose(b.pose); if (b.say) return say(b.say); return wait(350); }
    if (b.prop) { const ok = await prop(b); if (!ok) return false; if (b.say) return say(b.say); return true; }
    if (b.act) { const ok = await act(b.act); if (b.say) return say(b.say); return ok; }
    if (b.label) {
      const ids = [].concat(b.label);
      const sayP = b.say ? say(b.say) : null;
      for (const id of ids) if (!await label(id, b)) return false;
      return sayP ? sayP : wait(400);
    }
    if (b.putBack) return placeBack(b);
    if (b.journey) return journey(b);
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
    if (b.move) {   // the figure moves itself: say it, then a moment to copy it
      const ok = await say(b.move);
      return ok && wait(b.hold || 1400);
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
    document.body.classList.add('th-on');
    root.classList.add('show');
    await wait(60); fit();
    for (const b of scene.beats || scene) {
      if (!live(my)) return false;
      const ok = await beat(b);
      if (ok === false || !live(my)) return false;
    }
    if (!live(my)) return false;
    hush();
    await yourTurn(scene.turn);
    if (!live(my)) return false;
    await wait(500);
    await hide();
    return live(my);
  }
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
    if (root) { root.classList.remove('show'); root.style.opacity = ''; }
    document.body.classList.remove('th-on');
  }

  // every line the figure says, in one list (for the voice: one recording per line, made later)
  function lines(scenes) {
    const out = [];
    Object.keys(scenes || {}).forEach((ch) => Object.keys(scenes[ch]).forEach((st) => {
      const s = scenes[ch][st];
      (s.beats || []).forEach((b) => { ['say', 'move'].forEach((k) => { if (b[k]) out.push(b[k]); }); });
      out.push(s.turn || 'Your turn!');
    }));
    return out.filter((x, i) => out.indexOf(x) === i);
  }

  window.Theatre = { play, stop, lines, get playing() { return !!(root && root.classList.contains('show')); } };
})();
