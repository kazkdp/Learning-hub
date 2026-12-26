/* Grow a sunflower: one minute from seed to flower.
   The whole plant is one stem with fixed joints. Everything on it grows out of its joint, so nothing can sit in the wrong place.
   World points: x = 0 is the plant, y = 0 is the top of the soil, up is minus. */
{
  const $ = s => document.querySelector(s), pic = $('#pic'), canvas = $('#c'), ctx = canvas.getContext('2d'), tray = $('#tray'), ask = $('#ask p');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const part = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const pop = t => { t = clamp(t); return 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2); };       // lands a little past, then settles
  const blend = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(mix(v, b[i], t))) + ')';
  const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
  const COLLAR = 104, TALL = 430, DISC = 44;

  /* ---------- the state: every picture on the screen is worked out from these numbers ---------- */
  let S, run = 0, mode = 'off', clock = 0;
  const fresh = () => ({ hole: 1, seed: null, planted: 0, fill: 0, wet: 0, swell: 0, split: 0, root: 0, len: 0, hook: 0, fall: 0, open: 0,
    G: 0, Gto: 0, day: 0, sun: -.2, sunTo: -.2, night: 0, moon: 0, trail: 0, threads: 0, bee: 0, nudge: 0, react: { root: 0, stem: 0, leaf: 0, flower: 0 } });
  S = fresh();
  const height = () => mix(64, TALL, 1 - Math.pow(1 - S.G, 1.25));

  /* ---------- pictures ---------- */
  const art = {};
  const load = () => Promise.all(Object.entries(ART).map(([n, src]) => { const i = new Image(); i.src = src; return i.decode().then(() => { art[n] = i; }); }));
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const spr = {};
  // a cut-out with its soft shadow already under it (drawing shadows live is slow on a Chromebook)
  function cutout(name, im, big, tint) {
    const k = big / Math.max(im.width, im.height), w = im.width * k, h = im.height * k, pad = big * .07, c = sheet(w + pad * 2, h + pad * 2), g = c.getContext('2d');
    g.shadowColor = 'rgba(44,34,12,.42)'; g.shadowBlur = pad * .55; g.shadowOffsetX = pad * .12; g.shadowOffsetY = pad * .36;
    g.drawImage(im, pad, pad, w, h);
    if (tint) { g.shadowColor = 'transparent'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); }
    spr[name] = { c, w, h, pad };
  }
  // x, y = where the joint goes · ax, ay = where the joint is in the picture (0 to 1)
  function draw(name, x, y, w, o = {}) {
    const s = spr[name], k = w / s.w;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(k * (o.sx ?? 1), k * (o.sy ?? 1));
    if (o.a != null) ctx.globalAlpha *= o.a;
    ctx.drawImage(s.c, -s.pad - s.w * (o.ax ?? .5), -s.pad - s.h * (o.ay ?? .5)); ctx.restore();
  }
  const ink = {};                                                   // coloured paper, as patterns
  function paper(color, grain, strength = .55, mode2 = 'overlay') {
    const c = sheet(grain.width, grain.height), g = c.getContext('2d');
    g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = mode2; g.globalAlpha = strength; g.drawImage(grain, 0, 0);
    return ctx.createPattern(c, 'repeat');
  }
  let far, near, ground, clouds;
  const wob = (x, n, a) => Math.sin(x * .011 + n) * a + Math.sin(x * .031 + n * 2.3) * a * .45 + Math.sin(x * .083 + n * 5) * a * .18;
  // one cut paper layer: its top edge, its paper, a pale cut edge and a shadow on what is behind
  function layer(w, top, h, dens, fill, edge) {
    const c = sheet(w * dens, h * dens), g = c.getContext('2d'), p = new Path2D();
    g.scale(dens, dens); p.moveTo(-20, h + 20);
    for (let x = -20; x <= w + 20; x += 3) p.lineTo(x, top(x));
    p.lineTo(w + 20, h + 20); p.closePath();
    g.save(); g.shadowColor = 'rgba(40,45,20,.4)'; g.shadowBlur = 12 * dens; g.shadowOffsetY = -3 * dens; g.fillStyle = '#888'; g.fill(p); g.restore();
    g.fillStyle = fill; g.fill(p); g.strokeStyle = edge; g.lineWidth = 2.4; g.stroke(p);
    return { c, g, w, h };
  }
  function prepare() {
    cutout('seed', art.seed, 300); cutout('baby', art.baby, 260); cutout('leafA', art.leafA, 330); cutout('leafB', art.leafB, 330);
    cutout('petal', art.petal, 260); cutout('petalIn', art.petal, 260, 'rgba(120,70,0,.34)'); cutout('sepal', art.sepal, 220); cutout('sepalIn', art.sepal, 220, 'rgba(20,50,10,.12)');
    cutout('disc', art.disc, 260); cutout('sun', art.sun, 220); cutout('rays', art.rays, 300); cutout('moon', art.moon, 200); cutout('star', art.star, 60); cutout('bee', art.bee, 300); cutout('drop', art.drop, 64);
    // the seed case comes apart down the middle
    const im = art.seed, half = (n, x) => { const c = sheet(im.width / 2, im.height); c.getContext('2d').drawImage(im, x, 0); cutout(n, c, 300); };
    half('caseL', 0); half('caseR', -im.width / 2);
    ink.stem = paper('#8aa53a', art.grain, .42); ink.cream = paper('#efe0b8', art.grain, .7); ink.kernel = paper('#f3e6bd', art.grain, .6);
    ink.soil = ctx.createPattern(art.soil, 'repeat');
    far = layer(1700, x => 60 + wob(x, 1, 26), 520, 1, paper('#a9c3a0', art.grain, .5), '#d9e4c8');
    near = layer(1900, x => 50 + wob(x, 4, 20), 560, 1, paper('#bccf7c', art.grain, .55), '#e6eebd');
    // the ground: cut-open soil, pebbles, and a strip of grass along the top
    const W = 2300, r = seeded(11), soilTop = x => 40 + wob(x, 2, 2.4);
    ground = layer(W, soilTop, 620, 1.35, ink.soil, '#c79a6a');
    const g = ground.g, deep = g.createLinearGradient(0, 40, 0, 620); deep.addColorStop(0, 'rgba(40,18,8,0)'); deep.addColorStop(1, 'rgba(40,18,8,.5)');
    g.fillStyle = deep; g.fillRect(0, 60, W, 560);
    for (let i = 0; i < 46; i++) {
      const x = r() * W, y = 95 + r() * 420, s = 7 + r() * 12; if (Math.abs(x - W / 2) < 130 && y < 330) continue;
      g.save(); g.translate(x, y); g.rotate(r() * 3); g.shadowColor = 'rgba(20,8,0,.6)'; g.shadowBlur = 6; g.shadowOffsetY = 4; g.fillStyle = blend([150, 128, 104], [196, 176, 146], r());
      g.beginPath(); g.ellipse(0, 0, s, s * (.6 + r() * .25), 0, 0, TAU); g.fill(); g.restore();
    }
    const strip = (lo, hi, color, tooth) => {
      const p = new Path2D(); p.moveTo(-5, soilTop(0) - hi);
      for (let x = 0; x <= W; x += 6) p.lineTo(x, soilTop(x) - hi - r() * tooth);
      for (let x = W; x >= 0; x -= 7) p.lineTo(x, soilTop(x) + lo + r() * 5);
      p.closePath(); g.save(); g.shadowColor = 'rgba(30,25,5,.45)'; g.shadowBlur = 7; g.shadowOffsetY = 4; g.fillStyle = paper(color, art.grain, .7); g.fill(p); g.restore(); g.strokeStyle = 'rgba(235,242,190,.6)'; g.lineWidth = 1.1; g.stroke(p);
    };
    strip(9, 9, '#7f9f3b', 9); strip(5, 3, '#96b44a', 6);
    clouds = [[200, 1], [150, 2]].map(([w, n]) => {
      const c = sheet(w + 40, w * .5 + 40), k = c.getContext('2d'), p = new Path2D(); k.translate(20, 20);
      [[.2, .32, .15], [.42, .2, .2], [.66, .26, .17], [.83, .34, .12]].forEach(([x, y, q]) => { p.moveTo((x + q) * w, y * w); p.arc(x * w, y * w, q * w, 0, TAU); }); p.rect(w * .2, w * .3, w * .63, w * .165);
      k.shadowColor = 'rgba(50,70,80,.3)'; k.shadowBlur = 9; k.shadowOffsetY = 5; k.fillStyle = paper('#fdfaf0', art.grain, .4); k.fill(p); return c;
    });
  }

  /* ---------- the roots: grown once, then shown as far as they have come ---------- */
  const roots = (() => {
    const r = seeded(77), out = [];
    const grow = (x, y, a, long, w, t0, t1, deep) => {
      const pts = [[x, y]], n = Math.max(6, Math.round(long / 8)); let lean = (r() - .5) * .1;
      for (let i = 0; i < n; i++) { lean += (r() - .5) * .16; a += lean * .35; a = mix(a, deep ? a * .96 : 0, .06); x += Math.sin(a) * long / n; y += Math.cos(a) * long / n; pts.push([x, y]); }
      const b = { pts, w, t0, t1 }; out.push(b); return b;
    };
    const tap = grow(0, COLLAR, 0, 168, 9, 0, .5, 0);
    for (let i = 0; i < 13; i++) {
      const f = .06 + i * .068, p = tap.pts[Math.round(f * (tap.pts.length - 1))], side = i % 2 ? 1 : -1, t = .24 + f * .4;
      const b = grow(p[0], p[1], side * (1.25 - f * .45), mix(118, 48, f) * (.8 + r() * .35), 4.4, t, t + .34, 1);
      for (let j = 0; j < 3; j++) { const q = b.pts[Math.round((.3 + j * .22) * (b.pts.length - 1))]; grow(q[0], q[1], side * (j % 2 ? .25 : 1.5), 20 + r() * 22, 2, t + .16 + j * .06, Math.min(1, t + .42 + j * .06), 1); }
    }
    return out;
  })();
  function drawRoots() {
    if (S.root <= 0) return;
    const thick = .62 + .38 * part(S.G, 0, .7), shake = S.react.root;
    const pass = (color, dx, dy, k) => {
      ctx.strokeStyle = color; ctx.lineCap = ctx.lineJoin = 'round';
      for (const b of roots) {
        const f = clamp((S.root - b.t0) / (b.t1 - b.t0)) * (b.pts.length - 1); if (f <= 0) continue;
        const parts = 3, end = Math.ceil(f);
        for (let c = 0; c < parts; c++) {
          const i0 = Math.floor(end * c / parts), i1 = Math.floor(end * (c + 1) / parts); if (i1 <= i0) continue;
          ctx.lineWidth = Math.max(1, b.w * thick * k * (1 - .27 * c)); ctx.beginPath();
          for (let i = i0; i <= i1; i++) {
            let [x, y] = b.pts[i]; if (i > f) { const q = b.pts[i - 1], z = f - i + 1; x = mix(q[0], x, z); y = mix(q[1], y, z); }
            const m = shake * Math.sin(clock * 9 + y * .05) * (y - COLLAR) * .05; i === i0 ? ctx.moveTo(x + dx + m, y + dy) : ctx.lineTo(x + dx + m, y + dy);
          }
          ctx.stroke();
        }
      }
    };
    pass('rgba(25,8,0,.42)', 1.5, 3.5, 1.15); pass(shake > .02 ? blend([226, 204, 150], [255, 240, 190], clamp(shake)) : '#e2cc96', 0, 0, 1); pass('rgba(255,249,224,.65)', -.7, -.5, .38);
  }

  /* ---------- the stem: a line of points from the collar to the tip ---------- */
  function stemLine() {
    const L = Math.max(.01, S.len), n = 44, ds = L / n, hl = Math.min(L, 74), pts = [];
    const lean = part(S.G, .02, .3) * (S.night ? 0 : clamp(S.sun, 0, 1) - .5) * .2 + (still ? 0 : Math.sin(clock * .9) * .012 * part(S.G, 0, .4)) + S.react.stem * Math.sin(clock * 8) * .09;
    let x = 0, y = COLLAR;
    for (let i = 0; i <= n; i++) {
      const s = i * ds, a = lean * Math.pow(s / L, 1.6) + .035 * Math.sin(s / 62) * part(L, 60, 200) + S.hook * 2.75 * part(s, L - hl, L);
      pts.push({ x, y, a, s }); x += Math.sin(a) * ds; y -= Math.cos(a) * ds;
    }
    return pts;
  }
  const at = (line, s) => { const L = line[line.length - 1].s || 1, f = clamp(s / L) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)), k = f - i, p = line[i], q = line[i + 1]; return { x: mix(p.x, q.x, k), y: mix(p.y, q.y, k), a: mix(p.a, q.a, k) }; };
  function drawStem(line) {
    if (S.len < 2) return;
    const w0 = mix(8.5, 17, part(S.G, 0, .9)), shape = (k, off) => {
      const p = new Path2D(), W = i => w0 * (1 - .32 * i / line.length) * mix(.58, 1, part(line[i].s, 0, 34)) * k / 2;
      line.forEach((q, i) => { const c = Math.cos(q.a), s = Math.sin(q.a), w = W(i) - off; p[i ? 'lineTo' : 'moveTo'](q.x - c * w, q.y - s * w); });
      for (let i = line.length - 1; i >= 0; i--) { const q = line[i], w = W(i) + off; p.lineTo(q.x + Math.cos(q.a) * w, q.y + Math.sin(q.a) * w); }
      p.closePath(); return p;
    };
    ctx.save(); ctx.translate(2.5, 3.5); ctx.fillStyle = 'rgba(40,32,8,.28)'; ctx.fill(shape(1.12, 0)); ctx.restore();
    const body = shape(1, 0); ctx.fillStyle = ink.stem; ctx.fill(body);
    ctx.fillStyle = 'rgba(58,78,12,.3)'; ctx.fill(shape(.42, w0 * .26)); ctx.fillStyle = 'rgba(236,244,160,.32)'; ctx.fill(shape(.26, -w0 * .2));
    const pale = ctx.createLinearGradient(0, -14, 0, 62); pale.addColorStop(0, 'rgba(240,228,186,0)'); pale.addColorStop(1, 'rgba(240,228,186,.92)'); ctx.fillStyle = pale; ctx.fill(body);   // white under the ground, green in the light
    if (S.react.stem > .02) { ctx.fillStyle = `rgba(255,245,150,${.5 * S.react.stem})`; ctx.fill(body); }
    ctx.strokeStyle = 'rgba(228,238,170,.75)'; ctx.lineWidth = .9; ctx.stroke(body);
  }

  /* ---------- the leaves: each pair starts at the tip, then the stem below it stretches ---------- */
  const PAIRS = [{ g: .16, r: .23, w: 128 }, { g: .34, r: .44, w: 116 }, { g: .5, r: .64, w: 88 }];
  function drawLeaves(line) {
    const flap = S.react.leaf * Math.sin(clock * 9) * .2, breathe = (i, d) => still ? 0 : Math.sin(clock * 1.1 + i * 1.7 + d) * .018;
    PAIRS.forEach((p, i) => {
      const t = clamp((S.G - p.g) / .3); if (t <= 0) return;
      const place = COLLAR + height() * mix(1, p.r, part(S.G, p.g, p.g + .5)), size = p.w * pop(t) * .5 + p.w * part(t, 0, 1) * .5, open = part(t, .1, 1);
      for (const d of [-1, 1]) {
        const q = at(line, place - (d < 0 ? 11 : 0)), rot = mix(-1.2, [-.3, -.34, -.42][i], open) + breathe(i, d) + flap;
        draw(i % 2 ? 'leafB' : 'leafA', q.x + d * 1.5, q.y, size, { ax: .012, ay: .8, sx: d, rot: d * rot + q.a });
      }
    });
    if (S.open > 0) {                                               // the two smooth first leaves
      const q = at(line, S.G > .16 ? COLLAR + height() * mix(1, .11, part(S.G, .1, .5)) : S.len), size = mix(40, 70, S.open) * mix(1, .7, part(S.G, .5, .9));
      for (const d of [-1, 1]) draw('baby', q.x, q.y + 2, size, { ax: .02, ay: .96, sx: d, rot: q.a + d * (mix(-.95, .1, pop(S.open)) + breathe(5, d) + flap * .6) });
    }
  }

  /* ---------- the flower: green covers, then yellow petals, fold out from the rim like paper ---------- */
  function drawFlower(line) {
    const bud = part(S.G, .56, .8); if (bud <= 0) return;
    const q = line[line.length - 1], B = clamp((S.G - .8) / .2), r = mix(7, DISC, mix(bud * .72, 1, B)), wave = S.react.flower, list = [];
    for (let i = 0; i < 12; i++) list.push({ n: 'sepal', a: (i + .5) / 12 * TAU, k: 1, long: r * mix(1.05, 1.3, B), z: 3 });      // the green star behind the bud
    for (let i = 0; i < 9; i++) list.push({ n: 'sepal', a: i / 9 * TAU + .1, k: mix(-1, 1, part(B, i * .014, .22 + i * .014)), long: r * mix(1.2, 1.4, B), z: 2, slim: .86 });
    for (const [ring, count] of [[0, 13], [1, 13]]) for (let i = 0; i < count; i++) {
      const go = .16 + (i / count) * .56 + (1 - ring) * .06, t = clamp((B - go) / .2);
      list.push({ n: 'petal', a: (i + (ring ? 0 : .5)) / count * TAU, k: mix(-1, 1, t < 1 ? part(t, 0, 1) : 1) * (t >= 1 ? 1 : 1), long: mix(r * .9, ring ? 62 : 68, part(t, .3, 1)) * (1 + wave * .1 * Math.sin(clock * 10 - i)), z: ring });
    }
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a + (wave ? Math.sin(clock * 6) * .08 * wave : 0));
    const one = p => {
      if (Math.abs(p.k) < .02) return;
      ctx.save(); ctx.rotate(p.a); ctx.translate(0, -r * (p.k > 0 ? .86 : p.z === 2 ? 1.04 : .9));
      const s = spr[p.n], w = p.long * s.w / s.h * (p.slim || 1.12); draw(p.k > 0 ? p.n : p.n + 'In', 0, 0, w, { ay: 1, sy: p.k * p.long / (w * s.h / s.w) }); ctx.restore();
    };
    list.filter(p => p.k > 0).sort((a, b) => (b.z > 1) - (a.z > 1) || a.z - b.z).forEach(one);
    draw('disc', 0, 0, r * 2.06);
    list.filter(p => p.k <= 0).sort((a, b) => a.z - b.z).forEach(one);
    ctx.restore();
  }

  /* ---------- the seed ---------- */
  function drawSeed(line) {
    const H = 56 * (1 + .14 * S.swell);
    if (S.seed) { draw('seed', S.seed.x, S.seed.y, S.seed.h * .657, { ay: 0, rot: Math.PI + (S.seed.rot || 0) }); return; }
    if (!S.planted) return;
    const q = line[line.length - 1], w = H * .657, base = q.a + Math.PI;
    if (S.fall <= 0) {
      if (S.split > 0) {                                            // the pale inside shows as the case opens at its point
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(base); ctx.fillStyle = ink.kernel; ctx.beginPath(); ctx.ellipse(0, H * .5, w * .33, H * .42, 0, 0, TAU); ctx.fill();
        for (const d of [-1, 1]) { ctx.save(); ctx.translate(0, H); ctx.rotate(d * S.split * .24); draw(d < 0 ? 'caseL' : 'caseR', 0, 0, w / 2, { ax: d < 0 ? 1 : 0, ay: 1 }); ctx.restore(); }
        ctx.restore();
      } else draw('seed', q.x, q.y, w, { ay: 0, rot: base });
      return;
    }
    // the two halves drop off and lie on the grass
    for (const d of [-1, 1]) {
      const t = S.fall, x0 = q.x + Math.sin(q.a) * H * .6, y0 = q.y - Math.cos(q.a) * H * .6;
      const X = d * 66, y = mix(Math.min(y0, S.top ?? y0), -7, t * t) - Math.sin(t * Math.PI) * 16;
      draw(d < 0 ? 'caseL' : 'caseR', mix(x0, X, t), y, w / 2, { rot: mix(base, Math.PI + d * 1.9, t) });
    }
  }

  /* ---------- soil: the hole, the water going down ---------- */
  function drawHole() {
    const down = mix(COLLAR + 8, -4, S.fill);
    if (S.hole > 0 && down > -3) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(-34, -13);
      for (let y = -13; y <= down; y += 6) ctx.lineTo(-27 + Math.sin(y * .23) * 2.5, y);
      ctx.quadraticCurveTo(0, down + 12 * (1 - S.fill), 27, down);
      for (let y = down; y >= -13; y -= 6) ctx.lineTo(27 + Math.sin(y * .19 + 1) * 2.5, y);
      ctx.lineTo(34, -13); ctx.closePath();
      const g = ctx.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#24110a'); g.addColorStop(.4, '#3b2014'); g.addColorStop(1, '#4a2a1a'); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#c79a6a'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
    }
    if (S.fill > .5) {                                              // a little heap where the soil went back
      const k = part(S.fill, .5, 1); ctx.save(); ctx.translate(0, -3); ctx.beginPath(); ctx.moveTo(-46, 7);
      for (let x = -46; x <= 46; x += 4) ctx.lineTo(x, 7 - k * 18 * Math.pow(Math.cos(x / 46 * Math.PI / 2), .8) - Math.sin(x * 1.7) * 1.3 * k);
      ctx.closePath(); ctx.fillStyle = ink.soil; ctx.fill(); ctx.strokeStyle = '#a87a50'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    }
  }
  function drawWet() {
    if (S.wet <= 0) return;
    const dry = 1 - .45 * part(S.G, .1, .8);
    for (const [k, a] of [[1, .3], [.74, .26]]) {
      const w = (64 + 120 * S.wet) * k, d = (30 + 172 * S.wet) * k * part(S.wet, 0, .25); ctx.beginPath(); ctx.moveTo(-w, 9);
      for (let i = 0; i <= 44; i++) { const t = Math.PI * (1 - i / 44), wv = 1 + .045 * Math.sin(t * 9 + k * 9) + .025 * Math.sin(t * 19); ctx.lineTo(Math.cos(t) * w * wv, 10 + Math.pow(Math.sin(t), .8) * d * wv); }
      ctx.lineTo(w, 9); ctx.closePath(); ctx.fillStyle = `rgba(28,12,14,${a * dry})`; ctx.fill();
    }
  }

  /* ---------- little moving bits: water, crumbs ---------- */
  let bits = [];
  const crumb = (x, y, vx, vy, end) => bits.push({ k: 'crumb', x, y, vx, vy, end, r: 2 + Math.random() * 3.2, a: Math.random() * 6 });
  function moveBits(dt) {
    for (const b of bits) {
      b.t = (b.t || 0) + dt;
      if (b.k === 'soak') { b.y += b.v * dt; b.x += (Math.sin(b.t * 5 + b.s) * 16 - b.x * .35) * dt; if (b.y > b.end || b.t > 2.2) b.dead = 1; continue; }
      b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > b.end && b.vy > 0) {
        b.dead = 1;
        if (b.k === 'water') {
          if (Math.random() < .4) bits.push({ k: 'splash', x: b.x, y: b.end, vx: (Math.random() - .5) * 130, vy: -90 - Math.random() * 70, end: b.end + 1 });
          if (Math.random() < .34) bits.push({ k: 'soak', x: b.x, y: 6, v: 46 + Math.random() * 34, s: Math.random() * 6, end: 14 + 150 * S.wet });
        }
      }
    }
    bits = bits.filter(b => !b.dead);
  }
  function drawBits() {
    for (const b of bits) {
      if (b.k === 'crumb') { ctx.fillStyle = '#5b3420'; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * .75, b.a, 0, TAU); ctx.fill(); }
      else draw('drop', b.x, b.y, b.k === 'splash' ? 4.5 : b.k === 'soak' ? 8.5 : 8, { rot: b.k === 'water' ? -Math.atan2(b.vx, b.vy) : 0, a: b.k === 'soak' ? clamp((2.2 - b.t) * 1.5) * .95 : 1 });
    }
  }

  /* ---------- the camera ---------- */
  let W = 800, Hh = 500, dpr = 1;
  const cam = { x: 0, y: -40, s: 1 }, aim = { y: -40, w: 560, h: 420 };
  const look = (y, w, h) => { aim.y = y; aim.w = w; aim.h = h; };
  const aimS = () => Math.min(W / aim.w, Hh / aim.h);
  function moveCam(dt, now) {
    if (mode === 'grow') { const top = -(height() + mix(95, 225, part(S.G, .5, .8))), h = Math.max(380, 105 - top); look((top + 105) / 2, 330, h); }
    const k = now ? 1 : 1 - Math.exp(-dt * (still ? 6 : 2.7)); cam.y = mix(cam.y, aim.y, k); cam.s = Math.exp(mix(Math.log(cam.s), Math.log(aimS()), k));
  }
  const toWorld = (x, y) => { const b = canvas.getBoundingClientRect(); return { x: (x - b.left - W / 2) / cam.s, y: (y - b.top - Hh / 2) / cam.s + cam.y }; };
  const toPic = (x, y) => ({ x: W / 2 + x * cam.s, y: Hh / 2 + (y - cam.y) * cam.s });

  /* ---------- the sky ---------- */
  const SKY = { day: [[133, 190, 214], [224, 239, 232]], warm: [[214, 178, 170], [252, 219, 168]], night: [[32, 42, 86], [84, 98, 148]] };
  const sunSize = () => clamp(Math.min(W, Hh) * .085, 30, 54);
  const sunAt = p => ({ x: W * mix(.13, .87, p), y: Hh * (.47 - .34 * Math.sin(clamp(p, -.3, 1.3) * Math.PI)) });
  function drawSky() {
    const low = clamp(1 - Math.sin(clamp(S.sun) * Math.PI) * 2.1) * (S.day ? 1 : 0), c = i => SKY.day[i].map((v, j) => mix(mix(v, SKY.warm[i][j], low * .85), SKY.night[i][j], S.night));
    const g = ctx.createLinearGradient(0, 0, 0, Hh * .75); g.addColorStop(0, blend(c(0), c(0), 0)); g.addColorStop(1, blend(c(1), c(1), 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .5; ctx.fillStyle = ink.sky; ctx.fillRect(0, 0, W, Hh); ctx.restore();
    if (S.night > .02) {
      const r = seeded(5); for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * Hh * .42, s = 7 + r() * 11; draw('star', x, y, s, { a: clamp(S.night * 1.6 - r() * .6) * (still ? 1 : .75 + .25 * Math.sin(clock * 2 + i)), rot: r() }); }
      const m = S.moon; draw('moon', W * mix(.2, .8, m), Hh * (.4 - .24 * Math.sin(m * Math.PI)), sunSize() * 1.6, { a: clamp(S.night * 1.5) });
    }
    clouds.forEach((c2, i) => { const span = W + 300, k = clamp(W / 900, .55, 1), x = ((i * .55 + .3) * span + clock * (still ? 0 : 5 + i * 3)) % span - 200; ctx.globalAlpha = 1 - S.night * .93; ctx.drawImage(c2, x, Hh * (.06 + i * .13), c2.width * k, c2.height * k); }); ctx.globalAlpha = 1;
    if (S.day) {
      const p = sunAt(S.sun), r = sunSize() * (1 + S.nudge * .12 * Math.sin(clock * 9));
      if (S.trail > .02) for (let i = 1; i < 15; i++) { const t = i / 15; if (t < S.sun + .06) continue; const q = sunAt(t), lit = .5 + .5 * Math.sin(clock * 4 - i * .7); ctx.globalAlpha = S.trail * (.5 + .5 * lit); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(q.x, q.y, 3.4 + lit * 1.8, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
      const h = ctx.createRadialGradient(p.x, p.y, r * .6, p.x, p.y, r * 5); h.addColorStop(0, 'rgba(255,240,170,.75)'); h.addColorStop(.35, 'rgba(255,232,150,.24)'); h.addColorStop(1, 'rgba(255,232,150,0)'); ctx.fillStyle = h; ctx.fillRect(p.x - r * 5, p.y - r * 5, r * 10, r * 10);
      draw('rays', p.x, p.y, r * 2.9, { rot: still ? 0 : clock * .16 + S.sun * 2.4 }); draw('sun', p.x, p.y, r * 1.92);
    }
  }
  function drawLayer(l, f, y0) { const s = Math.exp(mix(Math.log(Hh / 760), Math.log(cam.s), f)); ctx.save(); ctx.translate(W / 2, Hh / 2 - (cam.y * f + -150 * (1 - f)) * s); ctx.scale(s, s); ctx.drawImage(l.c, -l.w / 2, y0, l.w, l.h); ctx.restore(); }

  /* ---------- the threads to the four words, and the bee ---------- */
  const SLOTS = { flower: { x: 250, y: -455, px: 84, py: -440 }, leaf: { x: 250, y: -235, px: 98, py: -168 }, stem: { x: -250, y: -110, px: -5, py: -30 }, root: { x: -250, y: 110, px: -42, py: 160 } };
  function drawThreads() {
    if (S.threads <= 0) return;
    for (const n in SLOTS) {
      const s = SLOTS[n], t = part(S.threads, 0, 1), x = mix(s.px, slotX(s) - Math.sign(s.x) * tagSize().w / 2 / cam.s, t), y = mix(s.py, s.y, t);
      for (const [c, w, d] of [['rgba(40,30,8,.32)', 4, 3], ['#fff8e4', 3, 0]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s.px, s.py + d); ctx.quadraticCurveTo((s.px + x) / 2, (s.py + y) / 2 + 12 + d, x, y + d); ctx.stroke(); }
      ctx.fillStyle = '#d9822b'; ctx.beginPath(); ctx.arc(s.px, s.py, 6.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff8e4'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  const slotX = s => Math.sign(s.x) * Math.min(Math.abs(s.x), W / 2 / cam.s - tagSize().w / 2 / cam.s - 10 / cam.s);
  function drawBee(line) {
    if (S.bee <= 0) return;
    const q = line[line.length - 1], t = part(S.bee, 0, 1), x = mix(W / 2 / cam.s + 90, q.x + 12, t), y = mix(q.y - 170, q.y - 20, t) - Math.sin(t * Math.PI * 2) * 40;
    draw('bee', x, y + (S.bee < 1 && !still ? Math.sin(clock * 22) * 2.5 : 0), 78);
  }

  function paint() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawSky(); drawLayer(far, .3, -260); drawLayer(near, .62, -150);
    ctx.save(); ctx.translate(W / 2, Hh / 2 - cam.y * cam.s); ctx.scale(cam.s, cam.s);
    const line = stemLine();
    ctx.drawImage(ground.c, -ground.w / 2, -40, ground.w, ground.h); drawWet(); drawHole(); drawRoots();
    if (S.len > 0 && S.fall <= 0) { drawStem(line); drawLeaves(line); drawSeed(line); } else { drawSeed(line); drawLeaves(line); drawStem(line); }
    drawFlower(line); drawBits(); drawBee(line); drawThreads(); ctx.restore();
    const low = S.day ? clamp(1 - Math.sin(clamp(S.sun) * Math.PI) * 2.1) * (1 - S.night) : 0;
    if (S.night > .01 || low > .01) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = blend([255, mix(255, 236, low), mix(255, 208, low)], [128, 142, 206], S.night); ctx.fillRect(0, 0, W, Hh); ctx.restore(); }
  }

  /* ---------- sounds ---------- */
  let ac = null, pourGain = null;
  const audio = () => { if (!Kit.sound) return null; try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
  function note(f, when = 0, long = .5, vol = .08, type = 'sine') { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + long); o.connect(g).connect(a.destination); o.start(t); o.stop(t + long + .05); }
  const noise = a => { const b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; s.loop = true; return s; };
  function rustle(f = 900, long = .3, vol = .07) { const a = audio(); if (!a) return; const s = noise(a), q = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .7; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + long); s.connect(q).connect(g).connect(a.destination); s.start(t); s.stop(t + long); }
  function pour(on) { const a = audio(); if (!a) { if (pourGain) pourGain.gain.value = 0; return; } if (!pourGain) { const s = noise(a), q = a.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = 2600; q.Q.value = .5; pourGain = a.createGain(); pourGain.gain.value = 0; s.connect(q).connect(pourGain).connect(a.destination); s.start(); } pourGain.gain.setTargetAtTime(on ? .035 : 0, a.currentTime, .08); }
  const happy = () => { note(523.25); note(659.25, .1); note(783.99, .2, .8); };

  /* ---------- things to pick up ---------- */
  let things = [];
  const small = () => innerWidth <= 760, tagSize = () => small() ? { w: 104, h: 50 } : { w: 132, h: 58 };
  function thing(name, w, h, inner, o) {
    const home = document.createElement('div'), el = document.createElement('button');
    home.className = 'home' + (o.tag ? ' is-tag' : ''); home.style.cssText = `--w:${w}px;--h:${h}px`; tray.append(home);
    el.type = 'button'; el.className = 'thing' + (o.tag ? ' is-tag' : ''); el.style.cssText = `width:${w}px;height:${h}px`; el.innerHTML = inner; el.setAttribute('aria-label', name); document.body.append(el);
    const t = { name, el, home, w, h, x: 0, y: 0, tx: 0, ty: 0, rot: 0, trot: 0, held: false, away: null, ...o };
    const h0 = homeOf(t); t.x = t.tx = h0.x; t.y = t.ty = h0.y;
    let start = null;
    el.addEventListener('pointerdown', e => { if (t.locked || show.on) return; el.setPointerCapture(e.pointerId); start = { x: e.clientX, y: e.clientY, dx: t.x - e.clientX, dy: t.y - e.clientY, far: false }; t.held = true; t.away = null; el.style.zIndex = 60; stir(); });
    el.addEventListener('pointermove', e => { if (!start) return; if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) start.far = true; t.tx = e.clientX + start.dx; t.ty = e.clientY + start.dy; stir(); });
    const end = e => { if (!start) return; const f = start.far; start = null; t.held = false; el.style.zIndex = ''; if (e.type === 'pointercancel') return; f ? t.drop?.(t) : t.tap?.(t); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (e.detail === 0 && !t.locked && !show.on) t.tap?.(t); });     // the keyboard
    things.push(t); return t;
  }
  const homeOf = t => { const b = t.home.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
  const clearTray = () => { things.forEach(t => t.el.remove()); things = []; tray.textContent = ''; };
  function moveThings(dt) {
    for (const t of things) {
      if (!t.held) { const p = t.away ? t.away() : homeOf(t); t.tx = p.x; t.ty = p.y; }
      const k = 1 - Math.exp(-dt * (t.held ? 26 : 9)); t.x = mix(t.x, t.tx, k); t.y = mix(t.y, t.ty, k); t.rot = mix(t.rot, t.trot, 1 - Math.exp(-dt * 9));
      const wig = S.nudge && t.nudge ? Math.sin(clock * 9) * S.nudge : 0;
      t.el.style.transform = `translate(${(t.x - t.w / 2).toFixed(1)}px,${(t.y - t.h / 2 - Math.abs(wig) * 8).toFixed(1)}px) rotate(${(t.rot + wig * 5).toFixed(1)}deg)`;
    }
  }
  const settle = (t, near = 5, max = 1500) => until(() => Math.hypot(t.x - t.tx, t.y - t.ty) < near, max);

  /* ---------- time ---------- */
  const jobs = new Set();
  let speed = 1;
  const never = new Promise(() => {}), live = tok => v => tok === run ? v : never;
  const tween = (sec, fn, ease = t => t * t * (3 - 2 * t)) => new Promise(done => { const j = { tok: run, t: 0, f: dt => { j.t += dt; const p = clamp(j.t / sec); fn(ease(p), p); if (p >= 1) { jobs.delete(j); done(); } } }; jobs.add(j); }).then(live(run));
  const until = (test, max = 1e9) => new Promise(done => { const j = { t: 0, tok: run, f: dt => { j.t += dt * 1000; if (test() || j.t > max) { jobs.delete(j); done(); } } }; jobs.add(j); }).then(live(run));
  const wait = sec => tween(sec, () => {});
  const say = text => { const t = 600 + text.length * 60, tok = run; if (speed > 1 || !Kit.sound) { Kit.speak(text); return wait(t / 1000); } return Kit.speakThen(text, t * 1.8 + 1500).then(live(tok)); };
  const write = html => { ask.innerHTML = html; };

  let last = 0, wetting = false, spill = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000 || 0) * speed; last = now; step(dt); paint();
  }
  function step(dt) {
    clock += dt;
    for (const j of [...jobs]) j.tok === run ? j.f(dt) : jobs.delete(j);
    S.sun = mix(S.sun, S.sunTo, 1 - Math.exp(-dt * 12)); S.G = mix(S.G, S.Gto, 1 - Math.exp(-dt * 3.4)); if (S.Gto - S.G < .0008) S.G = S.Gto;
    if (S.day) S.len = COLLAR + height();
    for (const n in S.react) S.react[n] = Math.max(0, S.react[n] - dt * .75);
    S.nudge = Math.max(0, S.nudge - dt * .8);
    const can = things.find(t => t.name === 'watering can'); wetting = false;
    if (can && S.planted && S.wet < 1) {
      const a = can.rot * Math.PI / 180, dx = -.42 * can.w, dy = -.15 * can.h, m = toWorld(can.x + dx * Math.cos(a) - dy * Math.sin(a), can.y + dx * Math.sin(a) + dy * Math.cos(a));
      const over = (can.held || can.pouring) && Math.abs(m.x) < 125 && m.y < -8; can.trot = over ? -36 : 0;
      if (over && can.rot < -22) { wetting = true; S.wet = Math.min(1, S.wet + dt / 3); for (spill += dt * 95; spill > 1; spill--) bits.push({ k: 'water', x: m.x + (Math.random() - .5) * 20, y: m.y + (Math.random() - .5) * 10, vx: -34 + Math.random() * 26, vy: 40, end: -6 }); }
    } else if (can) can.trot = 0;
    if (wetting !== step.was) { pour(wetting); step.was = wetting; }
    moveBits(dt); moveCam(dt); moveThings(dt); placeSlots();
    const h = toPic(0, -36); $('#holeSpot').style.cssText = `left:${h.x}px;top:${h.y}px`; const c = canAim(); $('#canSpot').style.cssText = `left:${c.x}px;top:${c.y}px`;
  }
  const canSize = () => small() ? 124 : 176;
  const canAim = () => { const p = toPic(0, -20), w = canSize(); return { x: p.x + w * .46, y: Math.max(w * .55, p.y - w * .95) }; };
  const inPage = p => { const b = canvas.getBoundingClientRect(); return { x: p.x + b.left, y: p.y + b.top }; };

  /* ---------- a quiet reminder when nothing happens ---------- */
  let idle = 0, hint = null;
  const stir = () => { idle = clock; };
  const ready = text => { hint = text; stir(); };
  setInterval(() => { if (hint && !show.on && clock - idle > 9) { stir(); S.nudge = 1; Kit.speak(hint); } }, 500);

  /* ---------- the story ---------- */
  function begin() { run++; hint = null; pulling = null; hold = null; canvas.style.cursor = ''; jobs.clear(); bits = []; clearTray(); clearSlots(); S = fresh(); mode = 'start'; look(-26, 330, 400); moveCam(0, true); step.was = false; pour(false); }
  const seedThing = o => { const k = clamp(cam.s, .9, 1.6), t = thing('seed', 37 * k * 1.6, 56 * k * 1.6, `<img alt="" src="${ART.seed}" style="transform:rotate(180deg)">`, { nudge: true, ...o }); return t; };
  const canThing = o => { const w = canSize(); return thing('watering can', w, w * .935, `<img alt="" src="${ART.can}">`, { nudge: true, ...o }); };

  async function plant(t) {                                         // the seed leaves the hand and goes down its hole
    hint = null; t.locked = true; const p = toWorld(t.x, t.y - 0), h = t.h / cam.s; t.el.remove(); things = things.filter(x => x !== t); t.home.style.visibility = 'hidden';
    const from = { x: p.x, y: p.y + h / 2, h }; S.seed = { ...from };
    await tween(.55, k => { S.seed.x = mix(from.x, 0, k); S.seed.y = mix(from.y, -26, k) - Math.sin(k * Math.PI) * 26; S.seed.h = mix(from.h, 56, k); });
    look(62, 250, 300);
    await tween(.62, k => { S.seed.y = mix(-26, COLLAR, k); S.seed.rot = Math.sin(k * 9) * .09 * (1 - k); }, t2 => t2 * t2);
    S.seed = null; S.planted = 1; tray.textContent = ''; note(130, 0, .18, .16); rustle(420, .16, .1);
    for (let i = 0; i < 6; i++) crumb((Math.random() - .5) * 30, COLLAR - 4, (Math.random() - .5) * 90, -90, COLLAR);
    await wait(.35); rustle(600, .8, .05);
    await tween(1, (k, p2) => { S.fill = k; if (Math.random() < .7) crumb((Math.random() - .5) * 44, -46 - Math.random() * 20, 0, 40, mix(COLLAR, -4, p2)); });
    await wait(.3);
  }
  async function wake() {                                           // the seed drinks, swells and opens; the root comes out of its point
    look(96, 210, 250); await tween(1.1, k => { S.swell = k; }); note(260, 0, .12, .1, 'triangle'); rustle(1500, .12, .08);
    await tween(.8, k => { S.split = k * .6; }, pop);
  }

  const show = Turn.show({ curtain: '#42705c', top: '#f3dfb6' });
  const again = show.againButton(document.body, () => demo(true));
  function demo(seen) {
    hint = null; again.hidden = true; let seed, can; begin(); clearTray();
    return show.run({
      again: seen, parts: 3,
      set() { $('#go').hidden = true; write('Watch me.'); begin(); seed = seedThing({}); },
      async act(s) {
        const carry = t => (x, y) => { t.held = true; t.tx = x; t.ty = y; t.x = x; t.y = y; };
        await s.go(() => seed.el, { low: .5 }); s.hold(true); s.tell('I drop my seed in the soil.');
        await s.go(() => $('#holeSpot'), { ms: 1300, move: carry(seed) }); s.hold(false); seed.held = false; await plant(seed); s.bead();
        look(20, 330, 400); can = canThing({}); await s.wait(700);
        await s.go(() => can.el, { low: .5 }); s.hold(true); s.tell('I pour some water.');
        await s.go(() => $('#canSpot'), { ms: 1200, move: carry(can) });
        await until(() => S.wet >= 1, 6000); s.hold(false); can.held = false; s.bead(); await s.wait(500);
        s.tell('My seed opens, and a root grows down.'); await wake(); await tween(2.2, k => { S.root = k * .3; }); s.bead(); await s.wait(500);
      },
      yours() { child(); }
    });
  }

  async function child() {
    begin(); again.hidden = false;
    // 1. plant
    write('Drop the <b>seed</b> in the soil.');
    const over = t => { const p = toWorld(t.x, t.y), b = pic.getBoundingClientRect(); return t.x > b.left && t.x < b.right && t.y > b.top && t.y < b.bottom && p.y < 150; };
    await new Promise(done => {
      const go = async t => { t.locked = true; hint = null; t.away = () => inPage(toPic(0, -100)); await settle(t, 14, 900); done(t); };
      seedThing({ tap: go, drop: t => over(t) ? (hint = null, done(t)) : note(220, 0, .15, .05) }); say('Drop the seed in the soil.').then(() => ready('Drop the seed in the soil.'));
    }).then(t => { Kit.stop(); return plant(t); });
    // 2. water
    look(20, 330, 400); tray.textContent = ''; write('<b>Water</b> the seed.'); await wait(.5);
    const can = canThing({ drop: t => { if (S.wet < 1) t.away = null; }, tap: t => { if (S.wet < 1) { t.pouring = true; t.away = () => inPage(canAim()); } } });
    say('Water the seed.').then(() => ready('Water the seed.'));
    await until(() => { if (wetting) stir(); return S.wet >= 1; });
    hint = null; can.locked = true; can.pouring = false; can.held = false; can.away = null; await wait(.7); can.away = () => ({ x: innerWidth + 260, y: can.y });
    // 3. root, then shoot
    write('The seed <b>opens</b>.'); await Promise.all([say('The seed drinks the water. It opens!'), wake()]); clearTray();
    look(150, 260, 300); write('The <b>root</b> grows down.'); rustle(500, 1.6, .035);
    await Promise.all([say('The root grows down.'), tween(3, k => { S.root = k * .42; })]); await wait(.3);
    write('The <b>stem</b> grows up.'); look(30, 270, 320); const voice = say('The stem grows up, to the light.');
    await tween(1.5, k => { S.len = 52 * k; S.hook = k; }); rustle(700, .5, .06);
    let out = false; look(-32, 300, 340);
    await tween(2.3, k => { S.len = mix(52, COLLAR + 64, k); S.root = mix(.42, .5, k); if (!out && S.len > COLLAR + 6) { out = true; rustle(500, .3, .09); for (let i = 0; i < 14; i++) crumb((Math.random() - .5) * 26, -14, (Math.random() - .5) * 150, -130 - Math.random() * 90, -4); } });
    await voice;
    // 4 and 5. three days of sun
    await sunrise(1); write('Pull the <b>Sun</b> across the sky.'); await pull(1, 'Pull the Sun across the sky.', { at: .55, text: 'The leaves open.', html: 'The <b>leaves</b> open.' });
    write('The <b>Sun</b> helps the plant grow.'); await say('The Sun helps the plant grow.'); await wait(.4);
    await nightfall(); await sunrise(2); write('Pull the <b>Sun</b> again.'); await pull(2, 'A new day. Pull the Sun again.', { at: .5, text: 'More leaves grow.', html: 'More <b>leaves</b> grow.' });
    await nightfall(); await sunrise(3); write('A <b>bud</b>! Pull the Sun again.'); await pull(3, 'A bud! Pull the Sun again.', { at: .5, text: 'The flower opens!', html: 'The <b>flower</b> opens!' });
    S.Gto = 1; happy(); await until(() => S.G > .995, 5000); await wait(.8);
    // 6. the four words
    await words();
    write('You grew a <b>sunflower</b>!'); happy(); say('You grew a sunflower!'); await tween(2.8, (k, p) => { S.bee = p; }); S.react.flower = .5;
    await wait(.6); things.forEach(t => { t.home.remove(); }); const b = document.createElement('button'); b.id = 'go'; b.type = 'button'; b.style.cssText = 'position:static;transform:none'; b.textContent = 'Play again'; b.onclick = child; tray.append(b);
  }

  /* ---------- the Sun: the plant grows exactly as far as he pulls it ---------- */
  const DAYS = { 1: [0, .16], 2: [.16, .64], 3: [.64, .985] };
  let pulling = null;
  async function sunrise(day) {
    mode = 'grow'; if (!S.day) S.top = -90; S.sun = S.sunTo = -.22; S.day = day;
    await tween(1.3, k => { S.night = Math.min(S.night, 1 - k); S.sunTo = mix(-.22, .02, k); }); S.night = 0;
  }
  function pull(day, line, news) {
    const [g0, g1] = DAYS[day]; let best = 0, told = false, tok = run;
    return new Promise(done => {
      const move = p => {
        p = clamp(p, .02, 1); S.sunTo = p; best = Math.max(best, p); stir();
        S.Gto = Math.max(S.Gto, mix(g0, g1, best)); if (S.root < 1) S.root = Math.max(S.root, mix(.5, 1, (day - 1 + best) / 2.4));
        if (day === 1) { S.hook = Math.min(S.hook, 1 - part(best, .02, .36)); S.split = Math.max(S.split, mix(.6, 1.5, part(best, .2, .4))); if (best > .38 && !S.fallen) { S.fallen = 1; const q = stemLine().pop(); S.top = q.y - 34; rustle(1300, .15, .08); tween(.8, k => { S.fall = Math.max(.001, k); }, t => t).then(() => rustle(700, .12, .06)); } S.open = Math.max(S.open, part(best, .36, .92)); }
        if (best > news.at && !told) { told = true; hint = null; write(news.html); say(news.text); note(587, 0, .4, .05); }
        if (p > .93 && pulling) { pulling = null; S.trail = 0; hint = null; canvas.style.cursor = ''; tween(.9, k => { S.sunTo = mix(p, 1, k); }).then(async () => { S.Gto = Math.max(S.Gto, g1); if (day === 1) { S.hook = 0; S.open = 1; } await until(() => !Kit.isSpeaking(), 2500); await wait(.5); done(); }); }
      };
      pulling = { move, drag: false, tap: () => { const from = S.sunTo; tween(4.4 * (1 - from), k => pulling && move(mix(from, 1, k)), t => t); } };
      tween(.5, k => { S.trail = k; }); say(line).then(() => { if (pulling) ready(line); });
    }).then(live(tok));
  }
  async function nightfall() {
    write('<b>Night</b> time.'); say('Night time.'); S.moon = 0;
    await tween(.9, k => { S.night = k; S.sunTo = 1 + .28 * k; }); await tween(1.7, k => { S.moon = k; });
  }
  async function morning() {                                        // one quick night, so the words hang in full daylight
    S.moon = .5; await tween(.8, k => { S.night = k; S.sunTo = 1 + .28 * k; }); await wait(.25); S.sun = S.sunTo = -.2;
    await tween(1.5, k => { S.night = 1 - k; S.sunTo = mix(-.2, .15, k); });
  }
  let hold = null;
  const hitSun = e => { const b = canvas.getBoundingClientRect(), p = sunAt(S.sun); return Math.hypot(e.clientX - b.left - p.x, e.clientY - b.top - p.y) < Math.max(62, sunSize() * 1.7); };
  canvas.addEventListener('pointerdown', e => { if (!pulling || show.on || !hitSun(e)) return; canvas.setPointerCapture(e.pointerId); hold = { x: e.clientX, from: S.sun, far: false }; stir(); });
  canvas.addEventListener('pointermove', e => { if (hold && pulling) { if (Math.abs(e.clientX - hold.x) > 9) hold.far = true; if (hold.far) pulling.move(hold.from + (e.clientX - hold.x) / (W * .74)); } canvas.style.cursor = pulling && !show.on ? hold ? 'grabbing' : hitSun(e) ? 'grab' : '' : ''; });
  canvas.addEventListener('pointerup', () => { if (hold && !hold.far && pulling) pulling.tap(); hold = null; }); canvas.addEventListener('pointercancel', () => { hold = null; });

  /* ---------- hang up the words: all four are there, in any order ---------- */
  const slots = {}, CLUE = { root: 'The root is under the ground.', stem: 'The stem is long and straight.', leaf: 'The leaf is flat and green.', flower: 'The flower is at the top.' };
  const FACT = { root: 'Root. The root drinks the water.', stem: 'Stem. The stem holds the plant up.', leaf: 'Leaf. The leaves catch the sunlight.', flower: 'Flower. Bees come to the flower.' };
  const clearSlots = () => { for (const n in slots) { slots[n].remove(); delete slots[n]; } };
  function placeSlots() { for (const n in slots) { const p = toPic(slotX(SLOTS[n]), SLOTS[n].y); slots[n].style.left = p.x + 'px'; slots[n].style.top = p.y + 'px'; } }
  async function words() {
    mode = 'words'; clearTray(); look(-139, 560, 880); write('Hang up the <b>words</b>.'); await morning();
    const z = tagSize(); let picked = null, left = 4, finish; const all = new Promise(r => { finish = r; });
    for (const n in SLOTS) { const b = document.createElement('button'); b.type = 'button'; b.className = 'slot'; b.style.width = z.w + 'px'; b.style.height = z.h + 'px'; b.setAttribute('aria-label', 'Empty tag'); b.onclick = () => { if (picked && !show.on) hang(picked, n); }; pic.append(b); slots[n] = b; }
    await tween(.8, k => { S.threads = k; }); for (const n in slots) slots[n].classList.add('is-on');
    const choose = t => { things.forEach(x => x.el.classList.toggle('is-picked', x === t)); picked = t; };
    const slotAt = n => inPage(toPic(slotX(SLOTS[n]), SLOTS[n].y));
    function hang(t, n) {
      choose(null); stir();
      if (n !== t.name) { t.away = () => slotAt(n); note(196, 0, .25, .07, 'triangle'); hint = null; S.react[t.name] = 1; write('Look for the <b>' + t.name + '</b>.'); say(CLUE[t.name]).then(() => ready('Hang up the words.')); setTimeout(() => { if (!t.locked && !t.held) t.away = null; }, 650); return; }
      t.locked = true; t.nudge = false; t.away = () => slotAt(n); t.el.classList.add('is-hung'); slots[n].classList.add('is-full'); note(880, .08, .12, .07, 'square'); note(660, .12, .5, .07); S.react[n] = 1; left--; hint = null;
      write('<b>' + n[0].toUpperCase() + n.slice(1) + '</b>.'); say(FACT[n]).then(() => { if (left) ready('Hang up the words.'); else finish(); });
    }
    const drop = t => {
      let best = null, d = small() ? 90 : 120; for (const n in slots) { if (slots[n].classList.contains('is-full')) continue; const p = slotAt(n), q = inPage(toPic(SLOTS[n].px, SLOTS[n].py)), k = Math.min(Math.hypot(p.x - t.tx, p.y - t.ty), Math.hypot(q.x - t.tx, q.y - t.ty) * 1.5); if (k < d) { d = k; best = n; } }
      if (best) hang(t, best);
    };
    for (const n of ['leaf', 'root', 'flower', 'stem']) thing(n, z.w, z.h, `<span>${n}</span>`, { tag: true, nudge: true, drop, tap: t => { choose(t); hint = null; say(n).then(() => ready('Hang up the words.')); } });
    say('Hang up the words.').then(() => { if (left) ready('Hang up the words.'); }); await all; await wait(.3);
  }

  /* ---------- start ---------- */
  function size() {
    const b = pic.getBoundingClientRect(); W = pic.clientWidth; Hh = pic.clientHeight; if (!W || !Hh || !b.width) return; dpr = Math.min(2, devicePixelRatio || 1); canvas.width = W * dpr; canvas.height = Hh * dpr;
    for (const t of things) if (t.tag) { const z = tagSize(); t.w = z.w; t.h = z.h; t.el.style.width = t.home.style.width = z.w + 'px'; t.el.style.height = t.home.style.height = z.h + 'px'; }
    cam.s = aimS();
  }
  new ResizeObserver(size).observe(pic);
  $('#sound').onclick = e => { Kit.sound = !Kit.sound; if (!Kit.sound) pour(false); e.target.textContent = Kit.sound ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', Kit.sound); };
  again.hidden = true;
  load().then(() => { prepare(); ink.sky = ctx.createPattern(art.grain, 'repeat'); size(); begin(); requestAnimationFrame(tick); $('#go').onclick = () => { audio(); demo(false); }; });
  window.Minute = { get S() { return S; }, get mode() { return mode; }, get pulling() { return !!pulling; }, get things() { return things; }, sunAt: () => inPage(sunAt(S.sun)), slot: n => slots[n], child, set speed(v) { speed = show.speed = v; } };   // for the test
}
