// One paper stage. Coordinates are relative to the soil surface at (0, 0).
const LivingScene = { lessons: {} };
LivingScene.world = function(canvas) {
  let ctx = canvas.getContext('2d');
  const extras = ['tit-head','tit-body','tit-wing','tit-upper','tit-lower',
    ...['sunflower','marigold','poppy'].flatMap(name=>[name+'-dry',name+'-open']),
    'wind','soil-lid','lady-body','lady-cover','lady-leg','lady-wing'];
  const ART = Object.fromEntries('sun rays moon star drop can grain'.split(' ')
    .map(n => [n, 'living-things/art/scene/' + n + '.webp']));
  ART.acorn = 'living-things/art/plants/acorn.webp';
  const parts = 'seed caseL caseR left right stem leafA leafB sepal petal disc seeded'.split(' ');
  for (const name of [...extras, 'sky', 'near', 'far', 'soil', 'album', 'book',
    ...Object.keys(LivingScene.species).flatMap(n => parts.map(part => n + '-' + part))]) {
    ART[name] = 'living-things/art/scene/' + name + '.svg';
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const part = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const pop = t => { t = clamp(t); return 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2); };       // lands a little past, then settles
  const blend = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(mix(v, b[i], t))) + ')';
  const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
  const COLLAR = 104;

  /* ---------- the state: every picture on the screen is worked out from these numbers ---------- */
  let S, run = 0, clock = 0;
  const fresh = () => ({ species: 'sunflower', acorn: false, follow: false, fallen: 0, top: null, hole: 1, seed: null, planted: 0, fill: 0, wet: 0, swell: 0, split: 0, root: 0, len: 0, hook: 0, fall: 0, open: 0,
    G: 0, Gto: 0, day: 0, sun: -.2, sunTo: -.2, night: 0, moon: 0, trail: 0, threads: 0, nudge: 0, react: { root: 0, stem: 0, leaf: 0, flower: 0 } });
  S = fresh();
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
    g.shadowColor = 'transparent';
    g.globalCompositeOperation = 'source-atop';
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .06;
    g.fillStyle = ctx.createPattern(art.grain, 'repeat'); g.fillRect(0, 0, c.width, c.height);
    g.restore(); g.globalAlpha = 1;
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
  // Cache the paper and its edge shadow once, independently of the camera.
  function layer(im) {
    const w = im.width / 2, h = im.height / 2, c = sheet(im.width, im.height), g = c.getContext('2d');
    g.scale(2, 2);
    g.save(); g.shadowColor = 'rgba(40,45,20,.38)'; g.shadowBlur = 19; g.shadowOffsetY = -4;
    g.drawImage(im, 0, 1.6, w, h);
    g.shadowColor = 'transparent'; g.globalCompositeOperation = 'source-over';
    g.globalAlpha = .94; g.drawImage(im, 0, 0, w, h);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .085; g.fillStyle = ctx.createPattern(art.grain, 'repeat'); g.fillRect(0, 0, w, h);
    g.restore();
    return { c, g, w, h };
  }
  function prepare() {
    for (const species of Object.keys(LivingScene.species)) {
      for (const part of parts) {
        const name = species + '-' + part;
        cutout(name, art[name], part.startsWith('leaf') ? 420 : 320);
        if (part === 'sepal' || part === 'petal') cutout(name + 'In', art[name], 320, 'rgba(83,54,8,.28)');
      }
      ink[species] = ctx.createPattern(art[species + '-stem'], 'repeat');
    }
    for (const name of extras) cutout(name,art[name],360);
    cutout('acorn',art.acorn,300);
    cutout('sun', art.sun, 220); cutout('rays', art.rays, 300); cutout('moon', art.moon, 200); cutout('star', art.star, 60); cutout('drop', art.drop, 64);
    ink.kernel = paper('#f3e6bd', art.grain, .35);
    ink.soil = paper('#905a3c', art.grain, .25);
    far = layer(art.far); near = layer(art.near); ground = layer(art.soil);
    const W = ground.w, r = seeded(11), soilTop = x => 40 + wob(x, 2, 2.4);
    const g = ground.g;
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
    if (S.follow) { const top = -(plant.height(S.G, S.species) + mix(95, 225, part(S.G, .5, .8))), h = Math.max(380, 105 - top); look((top + 105) / 2, 330, h); }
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
    ctx.save(); ctx.globalAlpha = (1 - S.night) * (1 - low);
    ctx.drawImage(art.sky, 0, 0, W, Hh);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .24; ctx.fillStyle = ink.sky; ctx.fillRect(0, 0, W, Hh); ctx.restore();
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

  function paint(printing = false) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (S.outside) {
      if (!S.skyPaper || S.skyPaper.width !== Math.ceil(W*dpr) || S.skyPaper.height !== Math.ceil(Hh*dpr)) {
        const screen = ctx;
        S.skyPaper = sheet(W*dpr,Hh*dpr);
        ctx = S.skyPaper.getContext('2d');
        ctx.scale(dpr,dpr); drawSky(); ctx = screen;
      }
      ctx.drawImage(S.skyPaper,0,0,W,Hh);
      ctx.save(); ctx.translate(W/2,Hh/2-cam.y*cam.s); ctx.scale(cam.s,cam.s);
      S.outside(ctx,draw,S,still?0:clock,W/cam.s,Hh/cam.s);
      if (!printing && S.surfaceBits) drawBits();
      if (!printing) frame.threads?.(ctx);
      ctx.restore(); return;
    }
    if (S.sample) {
      const [span,cy] = {stem:[S.len+20,-S.len/2],leaf:[152,0],flower:[238,-S.len],root:[236,82]}[S.sample];
      ctx.translate(W/2,Hh/2); ctx.scale(W/span,W/span); ctx.translate(0,-cy);
      plant.paint(ctx,S,clock); return;
    }
    drawSky(); drawLayer(far, .3, -260); drawLayer(near, .62, -150);
    ctx.save(); ctx.translate(W / 2, Hh / 2 - cam.y * cam.s); ctx.scale(cam.s, cam.s);
    ctx.drawImage(ground.c, -ground.w / 2, -40, ground.w, ground.h);
    drawWet(); drawHole();
    for (const state of [S,...(S.neighbours || [])]) {
      ctx.save(); ctx.translate(state.x || 0,0); plant.paint(ctx,state,clock); ctx.restore();
    }
    if (S.bird) LivingScene.tit(ctx,draw,S.bird,clock,ink.kernel);
    if (S.lid != null) draw('soil-lid',0,0,335,{ay:0,sy:Math.cos(S.lid*Math.PI)});
    if (S.cloud != null) {
      const x = mix(-440,365,S.cloud);
      draw('wind',x,-609,216);
      ctx.strokeStyle = '#fffcdf'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i=0;i<3;i++) {
        const a = x+50-i*19, y = -557+i*28;
        ctx.beginPath(); ctx.moveTo(a,y); ctx.quadraticCurveTo(a+62,y+14,a+118,y-6); ctx.stroke();
      }
    }
    if (!printing) { drawBits(); frame.threads?.(ctx); }
    ctx.restore();
    const low = S.day ? clamp(1 - Math.sin(clamp(S.sun) * Math.PI) * 2.1) * (1 - S.night) : 0;
    if (S.night > .01 || low > .01) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = blend([255, mix(255, 236, low), mix(255, 208, low)], [128, 142, 206], S.night); ctx.fillRect(0, 0, W, Hh); ctx.restore(); }
  }

  // Print a copy of the numbers through the same renderer, at the requested size.
  // Keep the camera height in world units so a square print keeps the whole plant.
  function photo() {
    return { ...S, react: { ...S.react }, y: cam.y, span: Hh / cam.s, time: clock };
  }
  function print(target, shot) {
    const saved = [ctx, S, clock, cam.y, cam.s, W, Hh, dpr];
    try {
      ctx = target.getContext('2d'); S = shot; clock = shot.time;
      W = target.width; Hh = target.height; dpr = 1;
      cam.y = shot.y; cam.s = Math.min(Hh / shot.span,shot.wide ? W/shot.wide : Infinity);
      paint(true);
    } finally {
      [ctx, S, clock, cam.y, cam.s, W, Hh, dpr] = saved;
    }
  }

  /* ---------- sounds ---------- */
  let ac = null, pourGain = null;
  const audio = () => { if (!Kit.soundsOn()) return null; try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
  function note(f, when = 0, long = .5, vol = .08, type = 'sine') { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + long); o.connect(g).connect(a.destination); o.start(t); o.stop(t + long + .05); }
  const noise = a => { const b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; s.loop = true; return s; };
  function rustle(f = 900, long = .3, vol = .07) { const a = audio(); if (!a) return; const s = noise(a), q = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .7; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + long); s.connect(q).connect(g).connect(a.destination); s.start(t); s.stop(t + long); }
  function pour(on) { const a = audio(); if (!a) { if (pourGain) pourGain.gain.value = 0; return; } if (!pourGain) { const s = noise(a), q = a.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = 2600; q.Q.value = .5; pourGain = a.createGain(); pourGain.gain.value = 0; s.connect(q).connect(pourGain).connect(a.destination); s.start(); } pourGain.gain.setTargetAtTime(on ? .035 : 0, a.currentTime, .08); }
  /* ---------- time ---------- */
  const jobs = new Set();
  let speed = 1;
  const never = new Promise(() => {}), live = tok => v => tok === run ? v : never;
  const tween = (sec, fn, ease = t => t * t * (3 - 2 * t)) => new Promise(done => { const j = { tok: run, t: 0, f: dt => { j.t += dt; const p = clamp(j.t / sec); fn(ease(p), p); if (p >= 1) { jobs.delete(j); done(); } } }; jobs.add(j); }).then(live(run));
  const until = (test, max = 1e9) => new Promise(done => { const j = { t: 0, tok: run, f: dt => { j.t += dt * 1000; if (test() || j.t > max) { jobs.delete(j); done(); } } }; jobs.add(j); }).then(live(run));
  const wait = sec => tween(sec, () => {});
  let last = 0, wetting = false, spill = 0;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000 || 0) * speed; last = now; step(dt); paint();
  }
  function step(dt) {
    clock += dt;
    for (const j of [...jobs]) j.tok === run ? j.f(dt) : jobs.delete(j);
    S.sun = mix(S.sun, S.sunTo, 1 - Math.exp(-dt * 12)); S.G = mix(S.G, S.Gto, 1 - Math.exp(-dt * 3.4)); if (S.Gto - S.G < .0008) S.G = S.Gto;
    if (S.day && S.base == null) S.len = COLLAR + plant.height(S.G, S.species);
    for (const n in S.react) S.react[n] = Math.max(0, S.react[n] - dt * .75);
    S.nudge = Math.max(0, S.nudge - dt * .8);
    const can = frame.can?.(); wetting = false;
    if (can && S.planted && S.wet < 1) {
      const a = can.rot * Math.PI / 180, dx = -.42 * can.w, dy = -.15 * can.h, m = toWorld(can.x + dx * Math.cos(a) - dy * Math.sin(a), can.y + dx * Math.sin(a) + dy * Math.cos(a));
      const over = (can.held || can.pouring) && Math.abs(m.x) < 125 && m.y < -8; can.trot = over ? -36 : 0;
      if (over && can.rot < -22) { wetting = true; S.wet = Math.min(1, S.wet + dt / 3); for (spill += dt * 95; spill > 1; spill--) bits.push({ k: 'water', x: m.x + (Math.random() - .5) * 20, y: m.y + (Math.random() - .5) * 10, vx: -34 + Math.random() * 26, vy: 40, end: -6 }); }
    } else if (can) can.trot = 0;
    if (wetting !== step.was) { pour(wetting); step.was = wetting; }
    S.walker?.step(dt); for (const p of S.neighbours || []) p.walker?.step(dt); moveBits(dt); moveCam(dt); frame.step?.(dt);
  }
  const frame = {};
  const plant = LivingScene.plant({ TAU, COLLAR, part, clamp, pop, mix, blend, seeded, draw, spr, ink, still });
  let raf, loaded;
  function size() {
    W = canvas.clientWidth; Hh = canvas.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = Hh * dpr;
    cam.s = aimS();
  }
  const observer = new ResizeObserver(size);
  function stop() {
    run++; jobs.clear(); bits = []; step.was = false;
    observer.disconnect(); cancelAnimationFrame(raf);
    if (pourGain) pour(false);
  }
  const ready = () => loaded ||= load().then(() => { prepare(); ink.sky = ctx.createPattern(art.grain, 'repeat'); });
  async function start() {
    stop();
    await ready().then(live(run));
    for (const key of Object.keys(S)) delete S[key];
    Object.assign(S, fresh());
    look(-26, 330, 400); size(); moveCam(0, true);
    observer.observe(canvas);
    last = performance.now(); raf = requestAnimationFrame(tick);
  }
  function adult(species = 'sunflower') {
    const len = plant.height(1,species);
    return {...fresh(),species,len,base:0,open:1,root:1,G:1,Gto:1,hole:0,sun:.5,sunTo:.5,
      y:-len/2,span:len+266,time:0};
  }
  // Only the animal lessons load this second box of cut-outs.
  let loadedPaper;
  const loadedSets = new Map();
  function outdoors(set) {
    if (typeof set === 'string') {
      if (!loadedSets.has(set)) loadedSets.set(set,ready().then(async()=>{
        const {files,prepare} = LivingScene.paper[set];
        await Promise.all(Object.entries(files).map(async ([id,path])=>{
          if (spr[id]) return;
          const im = art[id] || new Image();
          if (!art[id]) im.src = ART[id] = 'living-things/art/'+path;
          await im.decode(); art[id] = im;
          cutout(id,im,im.width);
        }));
        LivingScene.animals.bind(art);
        prepare?.({sheet,cutout,art,paper,seeded});
      }));
      return loadedSets.get(set);
    }
    return loadedPaper ||= ready().then(()=>Promise.all(Object.entries(LivingScene.places.art()).map(async ([name,path])=>{
      const im = new Image();
      im.src = ART[name] = 'living-things/art/'+path;
      await im.decode(); art[name] = im;
      cutout(name,im,Math.min(1650,Math.max(200,im.width)));
    })).then(()=>LivingScene.animals.bind(art)));
  }
  function stamp(g,raw=false) {
    return (name,x,y,width,o={})=>{
      if (raw) {
        const im = art[name], h = width*im.height/im.width;
        g.save(); g.translate(x,y); g.rotate(o.rot||0); g.scale(o.sx??1,o.sy??1);
        g.drawImage(im,-width*(o.ax??.5),-h*(o.ay??.5),width,h); g.restore();
      }
      const saved = ctx; ctx = g; draw(name,x,y,width,o); ctx = saved;
    };
  }
  return { outdoors, stamp, sheet, adult, start, stop, ready, photo, print, S, fresh, frame, cam, plant, ART, COLLAR, TAU, still, part, clamp, mix, pop,
    tween, until, wait, live, note, rustle, crumb, look, moveCam, toWorld, toPic, sunAt, sunSize,
    get run() { return run; }, get clock() { return clock; }, get width() { return W; },
    get speed() { return speed; }, set speed(v) { speed = v; } };
};
