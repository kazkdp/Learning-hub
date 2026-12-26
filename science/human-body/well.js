/* My Body – keeping well (well.js), for the Year 2 lessons of "Keeping my body well": what I need, food's jobs, moving, germs and sleep.
   It works like person.js: in every picture one small set of numbers is the truth, and everything is drawn from it each frame.
     On the person from the side (BodyPerson.EXTRA): graze (1 fresh, 0 mended, with a round close-up beside the knee), lights (0 to 1: small
     soft lights at my eyes, my skin and my tummy), sneeze (0 to 1). Pull 'feed': { food: 'bread' | 'egg' | 'orange' | 'sandwich', gives:
     'energy' | 'mend' | 'well' }.
     'dryFace'       dry (1 dry lips, 0 not), sip (0 to 1: the glass comes to my mouth)
     'runner'        speed (0 standing, 0.3 walking, 1 running). The heart and the breathing follow it a little later, as they really do.
                     'runnerFast' runs already; 'runnerRests' sits, and its heart slows down
     'germsRoom'     a hand, a door handle, a tap and an apple: x, y (the hand), kid (0 my hand, 1 the child's), germs, onHandle, onApple,
                     tap, foam. Germs are plain dots, and go only where the hand has really been
     'sleepRoom'     night: 0 evening, 1 the Moon is up, 2 the end of the night, 3 morning. Eyes, light, graze and bone all follow it.
                     lamp (1 bright, 0.35 dim), heart (0 to 1: shown), arms (0 to 1: a stretch), awake (1: the eyes stay open)
     'babyNoon'      a baby asleep in the day
   Bones grow only in a child, so the sleeper is the child. No food is ever good or bad (plan/HOW-LESSONS-RUN.md). */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, C = root.BodyCutouts || {}, F = root.BodyFace, FA = root.BodyFaceArt || {}, PA = root.BodyPersonArt || {};
  if (!A || !BP || !PA.side || !C['door-handle']) return;
  const N = BP.numbers, MOVES = BP.MOVES, PULLS = BP.PULLS, mix = BP.mix, on01 = (v) => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * on01(t), ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const tall = (n, w) => w * C[n].px[1] / C[n].px[0], wait = (ms) => new Promise((r) => setTimeout(r, ms)), stay = (L) => Object.assign(L, { stay: true });
  const pic = (n, x, y, w, h, more) => '<image href="' + C[n].src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || tall(n, w)) + '" preserveAspectRatio="none"' + (more || '') + '/>';
  const mid = (n, x, y, w) => pic(n, x - w / 2, y - tall(n, w) / 2, w);
  const see = (e, v) => { if (e) e.setAttribute('opacity', on01(v || 0).toFixed(2)); };
  const move = (e, x, y, s, r) => e.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + (r ? ' rotate(' + r.toFixed(1) + ')' : '') + (s != null ? ' scale(' + s.toFixed(4) + ')' : ''));
  const named = (g, k) => { const e = {}; g.querySelectorAll('[data-' + k + ']').forEach((x) => { e[x.getAttribute('data-' + k)] = x; }); return e; };
  const sound = (n, v) => { if (root.BodySounds) BodySounds.play(n, v); }, water = (v) => { if (root.BodySounds) BodySounds.level('water', v); };
  // every frame for as long as the picture is on the page: step(seconds since the last one)
  const each = (g, step) => { let last = 0; const go = (now) => { if (last && !g.isConnected) return; step(last ? Math.min(0.1, (now - last) / 1000) : 0); last = now; requestAnimationFrame(go); }; requestAnimationFrame(go); };
  let count = 0;

  /* ---------- on the person: a graze, soft lights, a sneeze ---------- */
  const scab = (k, s) => '<g transform="scale(' + (s * (0.35 + 0.65 * k)).toFixed(3) + ')" opacity="' + on01(k * 3).toFixed(2) + '"><path d="M-30 -8C-34 -22 -14 -30 2 -26 20 -28 34 -14 30 2 34 16 16 26 0 22-18 28-34 12-30 -8Z" fill="#D98A7B"/><path d="M-18 -10L-6 8M-4 -16L8 6M10 -12L18 4" stroke="#B4564A" stroke-width="5" stroke-linecap="round" fill="none"/></g>';
  const kneeLens = (k, r) => '<circle r="' + r + '" fill="#F1D5BC"/><path d="M' + -r * 0.62 + ' ' + -r * 0.42 + 'Q0 ' + -r * 0.86 + ' ' + r * 0.62 + ' ' + -r * 0.42 + 'M' + -r * 0.5 + ' ' + r * 0.56 + 'Q0 ' + r * 0.8 + ' ' + r * 0.5 + ' ' + r * 0.56 + '" fill="none" stroke="#D9AE8E" stroke-width="' + r * 0.06 + '" stroke-linecap="round"/>' + scab(k, r / 58) + '<circle r="' + r + '" fill="none" stroke="#FFFAF0" stroke-width="' + r * 0.11 + '"/><circle r="' + r * 1.06 + '" fill="none" stroke="#C9B48F" stroke-width="2.5"/>';
  BP.EXTRA.graze = (k, o) => {
    const K = o.keep, at = o.part('lowerLegR').at;
    if (!K.small) {
      K.small = o.node('g', {}); o.piece.lowerLegR.appendChild(K.small);
      K.lens = o.node('g', {}, '<path d="M' + (at[0] + 34) + ' ' + at[1] + 'L' + (at[0] + 112) + ' ' + at[1] + '" stroke="#8A7A62" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 10"/><g transform="translate(' + (at[0] + 192) + ' ' + at[1] + ')"></g>'); o.g.querySelector('[data-things="front"]').appendChild(K.lens);
    }
    K.small.innerHTML = '<g transform="translate(' + (at[0] + 18) + ' ' + (at[1] + 4) + ')">' + scab(k, 0.52) + '</g>'; K.lens.lastChild.innerHTML = kneeLens(k, 78);
    see(K.lens, o.a.lens);
  };
  BP.EXTRA.lights = (k, o) => {
    const K = o.keep;
    if (!K.all) {
      const h = o.part('head'), b = o.part('body'), a = o.part('lowerArmR');
      K.all = [['head', h.x + h.w * 0.84, h.y + h.h * 0.38, 0], ['lowerArmR', a.at[0], a.at[1] + 50, 0.25], ['body', b.x + b.w * 0.84, b.y + b.h * 0.6, 0.5]].map(([p, x, y, t]) => {
        const e = o.node('g', { opacity: 0 }, [[34, 0.22], [24, 0.35], [14, 0.95]].map(([r, v]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (r === 14 ? '#FFF6D2' : '#F3C95C') + '" fill-opacity="' + v + '"/>').join('')); o.piece[p].appendChild(e); return [t, e]; });
    }
    K.all.forEach(([t, e]) => see(e, (k - t) / 0.4));
  };
  const DOTS = [[0, 0], [26, -16], [34, 10], [58, -4], [54, -30], [76, 18], [90, -16], [48, 30]];
  const dot = ([x, y], r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#7D5F93" stroke="#F6EFE2" stroke-width="' + r * 0.22 + '"/>';
  BP.EXTRA.sneeze = (k, o) => {
    const K = o.keep, h = o.part('head');
    if (!K.e) { K.e = o.node('g', {}); o.g.querySelector('[data-things="front"]').appendChild(K.e); }
    const far = o.a.tissue ? 0.35 : 1, x = h.x + h.w * 1.02, y = h.y + h.h * 0.62;
    K.e.innerHTML = DOTS.map(([a, b]) => dot([x + a * far * k * 1.3, y + b * far * k], 6)).join(''); see(K.e, k < 0.05 ? 0 : 1.4 - k * 0.4);
  };
  const GIVE = {
    energy: async (P) => { P.base = Object.assign({}, P.base, { energy: 1 }); return await P.to({ energy: 1 }, 1300) && await P.play('run') && (P.base = {}, true); },
    mend: async (P) => { P.base = { lens: 1 }; return await P.to({ graze: 0 }, 2400) && wait(900).then(() => { P.base = {}; return true; }); },
    party: async (P) => (P.base = {}, await P.play('nod')) && wait(500).then(() => true),   // one party: nothing changes
    well: async (P) => await P.to({ lights: 1 }, 1500) && wait(1300).then(() => true),
  };
  const FOOD = { bread: 50, egg: 40, orange: 40, sandwich: 50, cake: 40 };
  const feedAt = (P, f) => { const m = P.point('mouth', {}), z = P.size; return [P.reach('handR', [m[0] + 100 * z, m[1] + 200 * z]), P.reach('handR', [m[0] + 28 * z, m[1] + FOOD[f] * z])]; };
  const eaten = async (P, f, up) => { await P.to(up, 140); await P.to({ nod: 1 }, 180); await P.to({ nod: 0, [f + 'Bite']: 0.45 }, 200); await P.to({ nod: 1 }, 180); await P.to({ nod: 0, [f]: 0 }, 260); return P.to({ armR: P.base.armR || 0, elbowR: P.base.elbowR || 0 }, 500); };
  PULLS.feed = (P, b) => { const f = b.food, [low, up] = feedAt(P, f);
    return { from: 0, to: 1, goal: 0.8, point: 'handR', hang: [1.2, 0.4], set: (v) => Object.assign(mix(low, up, v), { [f]: 1, [f + 'Bite']: 0 }), after: async (q) => await eaten(q, f, up) && GIVE[b.gives](q) }; };
  Object.assign(MOVES, {
    grazed: (still, P) => { P.base = { graze: 1, lens: 1 }; return stay([[{ graze: 1, lens: 1 }, 600]]); },
    mended: (still, P) => { P.base = { lens: 1 }; return [[{ graze: 0 }, 2200], [{ graze: 0 }, 900]]; },
    lit: () => [[{ lights: 1 }, 1500], [{ lights: 1 }, 1500]],
    // out into the air; into a tissue; and then into the bin
    sneeze: () => [[{ head: -5 }, 420], [{ head: 7, sneeze: 1 }, 260], [{ sneeze: 1 }, 1000]],
    tissue: (still, P) => { const m = P.point('mouth', {}), up = P.reach('handR', [m[0] + 34, m[1] + 24]); return [[{ tissue: 1 }, 260], [up, 700], [Object.assign({ head: 6, sneeze: 1 }, up), 260], [Object.assign({ sneeze: 1 }, up), 900], [{ sneeze: 0, head: 0 }, 200]]; },
    binIt: (still, P) => { const low = P.reach('handR', [410, 640]), up = P.reach('handR', [440, 600]); P.base = {}; return [[{ tissue: 1, bin: 1 }, 400], [up, 800], [low, 250], [{ tissueY: 120 }, 420, (t) => t * t], [{ tissue: 0 }, 60], [{ bin: 1 }, 700]]; },
  });
  const side = (name, set, o) => A.addView(name, Object.assign({ box: A.box('side'), hits: A.hits('side'), anchors: Object.fromEntries(Object.keys(A.hits('side')).map((id) => [id, A.anchor('side', id)])), draw: () => BP.svg('side', null, set) }, o));
  side('grazed', { graze: 1, lens: 1 }, { box: [-60, 0, 640, 900] }); side('sideRoom', {}, { box: [-60, 0, 660, 900] }); side('tissueUsed', { tissue: 1, armR: 20, elbowR: 60 }, { box: [-60, 0, 660, 900] });

  /* ---------- dry lips, and a glass of water ---------- */
  const ME = FA.me;
  if (ME && F) {
    const b = ME.box, [mx, my] = ME.mouth.at, w = ME.mouth.w, G = w * 1.9, GH = tall('glass-water', G), way = (v) => [lerp(b[0] + b[2] * 0.93, mx + w * 0.25, v), lerp(b[1] + b[3] * 0.9, my + GH * 0.44, v)];
    A.addView('dryFace', { box: [b[0] - b[2] * 0.06, b[1], b[2] * 1.2, b[3]], hits: A.hits('myFace'), anchors: { head: [b[0] + b[2] / 2, b[1]], mouth: [mx, my] }, draw: () => '<g class="dry-face" data-set=\'{"dry":1}\'>' + F.svg('me') +
      '<g data-d="dry"><radialGradient id="dryVeil"><stop offset=".4" stop-color="#A89F92" stop-opacity=".26"/><stop offset="1" stop-color="#A89F92" stop-opacity="0"/></radialGradient><ellipse cx="' + mx + '" cy="' + (my - b[3] * 0.12) + '" rx="' + b[2] * 0.42 + '" ry="' + b[3] * 0.44 + '" fill="url(#dryVeil)"/><path d="M' + (mx - w) + ' ' + my + 'Q' + (mx - w * 0.4) + ' ' + (my - w * 0.36) + ' ' + mx + ' ' + (my - w * 0.22) + 'Q' + (mx + w * 0.4) + ' ' + (my - w * 0.36) + ' ' + (mx + w) + ' ' + my + 'Q' + mx + ' ' + (my + w * 0.72) + ' ' + (mx - w) + ' ' + my + 'Z" fill="#E2CDBD" opacity=".72"/>' +
      // small pale flakes, and the line between the lips
      [[-0.46, 0.17, 0.1], [-0.1, 0.25, 0.13], [0.34, 0.2, 0.1], [0.16, -0.12, 0.08], [-0.34, -0.13, 0.08]].map(([x, y, r]) => '<ellipse cx="' + (mx + w * x) + '" cy="' + (my + w * y) + '" rx="' + w * r + '" ry="' + w * r * 0.5 + '" fill="#EFDCCB" stroke="#BF9A87" stroke-width="' + w * 0.015 + '"/>').join('') + '<path d="M' + (mx - w * 0.92) + ' ' + my + 'Q' + mx + ' ' + (my + w * 0.08) + ' ' + (mx + w * 0.92) + ' ' + my + '" fill="none" stroke="#A9796A" stroke-width="' + w * 0.045 + '" stroke-linecap="round"/></g><g data-d="glass">' + mid('glass-water', 0, 0, G) + '</g></g>' });
    const dryControl = (g) => {
      const e = named(g, 'd'), face = F.of(g.querySelector('.face'));
      const drink = [[{ sip: 1 }, 700], [{ sip: 1, dry: 0 }, 1300], [{ sip: 0, smile: 1 }, 700], [{ out: 1, smile: 1 }, 900]];
      const K = N(g, (a) => { see(e.dry, a.dry); const p = way(a.sip || 0); move(e.glass, p[0], p[1], 1, -8 * (a.sip || 0)); see(e.glass, a.out ? 0 : 1); face.set({ smile: a.smile || 0 }); },
        { sipIt: () => stay(drink.slice()) }, { point: () => way(K.a.sip || 0), PULLS: { sipWater: { from: 0, to: 1, goal: 0.8, at: way, hang: [0.9, -0.5], set: (v) => ({ sip: v }), after: async (P) => { P.base = { smile: 1, out: 1 }; for (const [o, ms] of drink) if (!await P.to(o, ms)) return false; return true; } } } });
      return K;
    };
    BP.more.push((el) => { const g = find(el, '.dry-face'); return g ? g.bodyDry || (g.bodyDry = dryControl(g)) : null; });
  }
  function find(el, c) { return el && el.querySelector && (el.matches(c) ? el : el.querySelector(c)); }

  /* ---------- running: the heart and the breathing get faster, and slow down again ---------- */
  const runner = (set) => '<g class="runner" data-set=\'' + JSON.stringify(set) + "'><path d=\"M-90 884H610\" stroke=\"#C9B48F\" stroke-width=\"8\" stroke-linecap=\"round\"/><path data-r=\"road\" d=\"M-90 905H610\" stroke=\"#C9B48F\" stroke-width=\"7\" stroke-linecap=\"round\" stroke-dasharray=\"46 54\"/>" + BP.svg('side') +
    '<g data-r="chest"><circle r="56" fill="#FFFAF0" stroke="#C9B48F" stroke-width="2.5"/><circle r="50" fill="#EBD0BE"/><g data-r="heart">' + mid('heart', 0, 0, 60) + '</g></g><g data-r="rings" fill="none" stroke="#C8503F" stroke-width="5"><circle r="60"/></g>' +
    '<g data-r="air" fill="none" stroke="#5E9DBB" stroke-width="7" stroke-linecap="round" stroke-dasharray="16 13"><path d="M0 0C24 -8 34 -22 62 -20"/><path d="M0 8C26 8 40 6 70 10"/><path d="M0 16C22 22 34 36 58 40"/></g></g>';
  const RB = [-100, 0, 720, 945];
  [['runner', {}], ['runnerFast', { speed: 1 }], ['runnerRests', { sit: 1, was: 1 }]].forEach(([n, set]) => A.addView(n, { box: RB, hits: {}, anchors: { head: [222, 30] }, draw: () => runner(set) }));
  const runnerControl = (g) => {
    const e = named(g, 'r'), inner = BP.of(g.querySelector('.person')), quiet = !!g.closest('#figure'), seat = BP.SIT(inner); let phase = 0.25, beat = 0, breath = 0, road = 0, h = null, beats = 0;
    const pose = (s) => {
      if (s < 0.02) return {};
      const k = on01(s / 0.12), p = phase * 2 * Math.PI, A1 = (17 + 25 * s) * k, knee = (30 + 62 * s) * k, sw = Math.sin(p), up = Math.cos(p), o = { lean: 7 * s, armR: -(12 + 26 * s) * sw * k, armL: (12 + 26 * s) * sw * k, elbowR: (14 + 66 * s) * k, elbowL: (14 + 66 * s) * k,
        hipR: A1 * sw + 6 * s, hipL: -A1 * sw + 6 * s, kneeR: -(5 * k + knee * Math.max(0, up)), kneeL: -(5 * k + knee * Math.max(0, -up)) };
      o.ankleR = -(o.hipR + o.kneeR) * 0.5; o.ankleL = -(o.hipL + o.kneeL) * 0.5;
      const q = inner.ground(o); q.y -= 16 * s * Math.abs(sw); return q;
    };
    const blank = { lean: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0, ankleR: 0, ankleL: 0, y: 0, chair: 0, head: 0 };
    function draw(a) {
      const s = on01(a.speed || 0); if (h == null) h = a.was || s;
      inner.set(Object.assign({}, blank, a.sit ? seat : pose(s)));
      const c = inner.point('chest'), m = inner.point('mouth'); move(e.chest, c[0] + 10, c[1] + 42);
      const t = beat, thump = t < 0.16 ? Math.sin(t / 0.16 * Math.PI) : t > 0.24 && t < 0.4 ? 0.6 * Math.sin((t - 0.24) / 0.16 * Math.PI) : 0;
      move(e.heart, 0, 0, 1 + 0.2 * thump); move(e.rings, c[0] + 10, c[1] + 42, 1 + t * 0.35); see(e.rings, 0.7 - t);
      const inn = breath < 0.5, v = inn ? breath * 2 : 2 - breath * 2; move(e.air, m[0] + 18, m[1] - 14); e.air.setAttribute('stroke-dashoffset', (v * 58).toFixed(1)); see(e.air, 0.25 + 0.75 * Math.sin(Math.PI * (breath * 2 % 1)));
      e.road.setAttribute('stroke-dashoffset', road.toFixed(1));
    }
    const K = N(g, draw, {
      runNow: () => [[{ speed: 1 }, 1500], [{ speed: 1 }, 3200]], march: () => [[{ speed: 0.22 }, 400], [{ speed: 0.22 }, 6500]],
      calm: () => stay([[{ speed: 0 }, 1200], [{ speed: 0 }, 1500]]), on: () => stay([[{ speed: 1 }, 1800]]),
    }, { point: () => [240, 360], PULLS: {
      run: { from: 0, to: 1, goal: 0.8, at: (v) => [250 + 250 * v, 420], hang: [1.1, -0.2], set: (v) => ({ speed: v }), after: async (P) => { P.base = { speed: 1 }; await P.to({ speed: 1 }, 400); return wait(2600).then(() => true); } },
      slow: { from: 1, to: 0, goal: 0.8, at: (v) => [250 + 250 * v, 420], hang: [1.1, -0.2], set: (v) => ({ speed: v }), after: async (P) => { P.base = {}; await P.to({ speed: 0 }, 400); return wait(3000).then(() => true); } },
    } });
    if (h == null) draw(K.a);
    each(g, (dt) => {
      const s = on01(K.a.speed || 0), still = BP.lessMotion();
      h += (s - h) * Math.min(1, dt / (s > h ? 0.9 : 1.5));   // the heart comes after, and takes longer to slow down
      if (!still) { phase = (phase + dt * (s < 0.02 ? 0 : 0.62 + 1.05 * s)) % 1; road += dt * s * 420; }
      const was = beat; beat = (beat + dt / lerp(1.08, 0.47, h)) % 1; breath = (breath + dt / lerp(3.6, 1.1, h)) % 1;
      if (beat < was && (!quiet || beats++ < 9)) sound('heartbeat', 0.45 + 0.35 * h);
      draw(K.a);
    });
    return K;
  };
  BP.more.push((el) => { const g = find(el, '.runner'); return g ? g.bodyRunner || (g.bodyRunner = runnerControl(g)) : null; });

  /* ---------- germs: from a hand to a thing, and on ---------- */
  const HOME = [470, 700], AT = { handle: [262, 452], cup: [250, 470], tap: [640, 452], apple: [1010, 560] }, GD = [[-34, -52], [-8, -70], [20, -58], [-26, -14], [6, -22], [30, -6], [-10, 24], [18, 34], [-36, 20]];
  const ON_LEVER = [[-62, 12], [-40, -2], [-30, 14], [-10, 2], [8, -8], [22, 6], [44, -10], [62, 4], [80, -14]];
  const spots = (r, k) => GD.map(([x, y]) => dot([x * (k || 1), y * (k || 1)], r || 7)).join('');
  function germs(set, cup) {
    const id = 'germ' + ++count, w = 380, h = tall('hands-open', w), HW = 176;
    return '<g class="germ-room" data-cup="' + (cup ? 1 : '') + '" data-set=\'' + JSON.stringify(set) + "'>" + (cup ? pic('cup', 140, 330, 210) + '<rect x="70" y="572" width="350" height="22" rx="9" fill="#D9C6A2" stroke="#BFA97F" stroke-width="2"/>' : pic('door-handle', 70, 130, 330)) +
      '<g data-g="onHandle" transform="' + (cup ? 'translate(245 460)' : 'translate(228 392)') + '">' + (cup ? spots() : ON_LEVER.map((p) => dot(p, 6)).join('')) + '</g>' +
      pic('sink', 480, 470, 330) + '<g data-g="stream"><path d="M602 300h20l6 236q-16 12 -32 0z" fill="#A9D3E8"/><path data-g="run" d="M612 306V530" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="26 40"/></g><g transform="translate(1250 0) scale(-1 1)">' + pic('tap', 610, 130, 250) + '</g>' + pic('soap', 800, 330, 92) + '<rect x="784" y="478" width="124" height="16" rx="7" fill="#D9C6A2"/>' +
      '<ellipse cx="1050" cy="672" rx="160" ry="30" fill="#EFE6D4" stroke="#CDBB98" stroke-width="3"/>' + pic('apple', 955, 672 - tall('apple', 190), 190) + '<g data-g="onApple" transform="translate(1050 580)">' + spots() + '</g>' +
      '<g data-g="hand"><g data-g="mine"><clipPath id="' + id + '"><rect x="0" y="' + -h / 2 + '" width="' + w / 2 + '" height="' + h + '"/></clipPath><g transform="translate(' + -w / 4 + ' 0)"><g clip-path="url(#' + id + ')">' + pic('hands-open', -w / 2, -h / 2, w) + '</g></g></g><g data-g="kid">' + mid('hand-young', 0, 0, HW) + '</g><g data-g="germs" transform="translate(0 36)">' + spots() + '</g><g data-g="foam">' + [[-40, -60], [30, -50], [-30, 20], [36, 30]].map(([x, y]) => mid('foam', x, y, 100)).join('') + '</g></g></g>';
  }
  const germControl = (g) => {
    const e = named(g, 'g'), first = g.dataset.cup ? 'cup' : 'handle', to = (p) => ({ x: AT[p][0], y: AT[p][1] }), home = { x: HOME[0], y: HOME[1] };
    const K = N(g, (a) => {
      move(e.hand, a.x == null ? HOME[0] : a.x, a.y == null ? HOME[1] : a.y); see(e.mine, 1 - (a.kid || 0)); see(e.kid, a.kid);
      ['germs', 'onHandle', 'onApple', 'foam'].forEach((n) => see(e[n], a[n])); see(e.stream, a.tap * 0.9); e.run.setAttribute('stroke-dashoffset', -(a.flow || 0) * 1320);
    }, {
      // somebody else: the child's hand, with nothing on it yet
      kidComes: () => stay([[{ y: 1150 }, 600], [{ kid: 1, germs: 0 }, 30], [home, 700]]), again: () => stay([[{ onApple: 0 }, 700], [home, 100]]),
      left: () => stay([[to(first), 800], [{ onHandle: 1 }, 300], [home, 800]]), washIt: () => stay(washed()), eatClean: () => stay([[to('apple'), 1000], [to('apple'), 600], [home, 800]]),
    }, { point: () => [K.a.x == null ? HOME[0] : K.a.x, K.a.y == null ? HOME[1] : K.a.y] });
    const washed = () => [[to('tap'), 800], [{ foam: 1 }, 400], [{ tap: 1, flow: 0.12 }, 300, undefined, 'water'], [{ foam: 0, germs: 0, flow: 1 }, 1700, (t) => t], [{ tap: 0 }, 300], [home, 800]];
    const reach = (p, after) => () => { const s = K.point(), q = AT[p], at = (v) => [lerp(s[0], q[0], v), lerp(s[1], q[1], v)]; return { from: 0, to: 1, goal: 0.8, at, hang: [1.2, 0], set: (v) => { const u = at(v); return { x: u[0], y: u[1] }; }, after: async () => { for (const [o, ms, ez, n] of after(K.a)) { if (n) sound(n); if (!await K.to(o, ms, ez)) return false; } K.base = Object.assign({}, K.a); return true; } }; };
    K.PULLS = {
      toHandle: reach(first, (a) => [[to(first), 200], [{ onHandle: 1, germs: 1 }, 500], [home, 800]]),
      toApple: reach('apple', (a) => [[to('apple'), 200], [{ onApple: a.germs || 0 }, 600], [home, 800]]),
      toTap: reach('tap', () => washed()),
    };
    return K;
  };
  const GH = { hand: [{ c: HOME, r: 130 }] };
  [['germsRoom', { germs: 1 }], ['germsTouched', { germs: 1 }], ['germsKid', { germs: 1, kid: 1 }], ['germsClean', { kid: 1 }], ['germsCup', { germs: 1, kid: 1 }, 1]].forEach(([n, set, cup]) => A.addView(n, { box: [40, 90, 1200, 830], hits: GH, anchors: { head: [600, -60], hand: HOME }, draw: () => germs(set, cup) }));
  BP.more.push((el) => { const g = find(el, '.germ-room'); return g ? g.bodyGerms || (g.bodyGerms = germControl(g)) : null; });

  /* ---------- asleep: a night, from the evening to the morning ---------- */
  // a person whose head can shut its eyes: the body without its head, and the moving face in the head's place
  const headless = (art) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.innerHTML = BP.svg(art); p.querySelectorAll('[data-piece="head"], [data-shade="head"]').forEach((x) => x.remove()); return p.innerHTML; };
  const HEAD = { child: 'kid', baby: 'babe' };
  function sleeper(art) { const h = PA[art].parts.head, f = FA[HEAD[art]].box, k = h.h / f[3] * 1.02; return headless(art) + '<g data-s="face" transform="translate(' + (h.x + h.w / 2 - (f[0] + f[2] / 2) * k) + ' ' + (h.y - f[1] * k) + ') scale(' + k + ')">' + F.svg(HEAD[art]) + '</g>'; }
  const between = (c, d, t) => 'rgb(' + c.map((v, i) => Math.round(lerp(v, d[i], t))).join(',') + ')', DUSK = [233, 205, 168], DARK = [58, 78, 100], DAWN = [188, 220, 232];
  const S0 = { x: 416, y: 74, k: 1.76 }, DOWN = 90, SKY = [872, 78 + DOWN, 312, 274], BONE = 150;
  const windowAt = (id) => '<clipPath id="' + id + 'k"><rect x="' + SKY[0] + '" y="' + SKY[1] + '" width="' + SKY[2] + '" height="' + SKY[3] + '"/></clipPath><g clip-path="url(#' + id + 'k)"><rect data-s="sky" x="' + SKY[0] + '" y="' + SKY[1] + '" width="' + SKY[2] + '" height="' + SKY[3] + '" fill="#BCDCE8"/><g data-s="stars" fill="#F3E7C6">' + [[905, 120], [968, 212], [1010, 110], [1092, 230], [1140, 118], [930, 300], [1160, 300]].map(([x, y]) => '<circle cx="' + x + '" cy="' + (y + DOWN) + '" r="4"/>').join('') + '</g><g data-s="moon">' + mid('moon', 0, 0, 104) + '</g><g data-s="sun">' + mid('sun', 0, 0, 150) + '</g></g>' + pic('window', 850, 50 + DOWN, 356);
  const room = (set) => { const id = 'sleep' + ++count, k = S0.k;
    return '<g class="sleep-room" data-set=\'' + JSON.stringify(set) + "'><rect x=\"10\" y=\"10\" width=\"1220\" height=\"880\" rx=\"30\" fill=\"#EFE5D0\"/>" + windowAt(id) +
      '<rect x="820" y="790" width="290" height="22" rx="9" fill="#C9A97E"/><g data-s="dimlamp">' + pic('lamp-off', 850, 792 - tall('lamp-off', 170), 170) + '</g><g data-s="lamp">' + pic('lamp-on', 850, 792 - tall('lamp-off', 170), 170 * C['lamp-on'].px[0] / C['lamp-off'].px[0], tall('lamp-off', 170)) + '</g>' +
      '<rect x="374" y="36" width="414" height="846" rx="26" fill="#D8B98C"/><rect x="390" y="50" width="382" height="818" rx="20" fill="#FBF5EA"/><rect x="430" y="66" width="302" height="178" rx="46" fill="#fff" stroke="#E4D9C4" stroke-width="4"/>' +
      '<g transform="translate(' + S0.x + ' ' + S0.y + ') scale(' + k + ')">' + sleeper('child') + '<g data-s="heart">' + '<circle cx="104" cy="126" r="19" fill="#FFFAF0"/><g data-s="beat">' + mid('heart', 0, 0, 21) + '</g></g></g>' +
      '<g data-s="blanket"><rect x="384" y="360" width="394" height="502" rx="22" fill="#8FB0C2"/><rect x="384" y="360" width="394" height="60" rx="22" fill="#B9D0DB"/><path d="M400 440H762M400 850H762" stroke="#F4EEDD" stroke-width="3" stroke-dasharray="9 8"/></g>' +
      '<rect data-s="dark" x="10" y="10" width="1220" height="880" rx="30" fill="#2B3B52"/><g data-s="moonlit" clip-path="url(#' + id + 'k)"></g>' +
      '<g data-s="lens"><path d="M306 330Q420 420 528 596M306 660Q420 690 540 700" fill="none" stroke="#FFFAF0" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 11"/><g transform="translate(190 300)" data-s="knee"></g><g transform="translate(190 650)"><circle r="122" fill="#EFE5D0"/><path d="M-52 ' + (76 - BONE) + 'H52" stroke="#8A7A62" stroke-width="3" stroke-dasharray="7 7"/><g data-s="bone">' + pic('bone-child', -BONE * C['bone-child'].px[0] / C['bone-child'].px[1] / 2, -BONE, BONE * C['bone-child'].px[0] / C['bone-child'].px[1], BONE) + '</g><circle r="122" fill="none" stroke="#FFFAF0" stroke-width="13"/><circle r="129" fill="none" stroke="#C9B48F" stroke-width="2.5"/></g></g></g>'; };
  const moonAt = (n) => { const v = on01(n / 2); return [lerp(908, 1166, v), 236 + DOWN - 112 * Math.sin(Math.PI * v)]; }, sunAt = (n) => [1028, lerp(352, 214, n - 2) + DOWN];
  function sleepControl(g) {
    const e = named(g, 's'), p = BP.of(g.querySelector('.person')), face = F.of(g.querySelector('.face')); let t = 0, b = 0, up = 0;
    const slow = (n) => on01(n) * (1 - on01((n - 2.4) / 0.6));   // how deep the sleep is
    function draw(a) {
      const n = a.night || 0, deep = slow(n);
      if (e.sky) e.sky.setAttribute('fill', n < 1 ? between(DUSK, DARK, n) : between(DARK, DAWN, n - 2)); see(e.stars, Math.min(n, 3 - n) * 1.4 - 0.4);
      const m = moonAt(n), s = sunAt(n); move(e.moon, m[0], m[1]); see(e.moon, 1.6 - Math.max(0, n - 1) * 1.6 + (n < 1.7 ? 1 : 0)); move(e.sun, s[0], s[1]); see(e.sun, n >= 1.98 ? 1 : 0);
      if (e.dark) see(e.dark, 0.42 * deep);
      const lamp = a.lamp == null ? 1 : a.lamp; see(e.lamp, lamp * (1 - on01(n * 1.6)) * (n > 1 ? 0 : 1));
      face.set({ eyes: a.awake ? 0 : Math.max(0.75 * (a.yawn || 0), on01(n / 0.6) * (1 - on01((n - 2.7) / 0.3))), mouth: a.yawn || 0 });
      p.set({ armR: 150 * (a.arms || 0), armL: 150 * (a.arms || 0) });
      see(e.heart, a.heart); move(e.beat, 104, 126, 1 + 0.18 * (b < 0.16 ? Math.sin(b / 0.16 * Math.PI) : b > 0.24 && b < 0.4 ? 0.6 * Math.sin((b - 0.24) / 0.16 * Math.PI) : 0));
      e.blanket.setAttribute('transform', 'translate(581 862) scale(' + (1 + 0.014 * up).toFixed(4) + ' ' + ((1 + 0.03 * up) * (1 - 0.45 * (a.arms || 0))).toFixed(4) + ') translate(-581 -862)');
      see(e.lens, a.lens == null ? on01((n - 0.7) / 0.3) * (1 - on01((n - 2.3) / 0.4)) : a.lens);
      const done = a.graze == null ? on01(n - 1) : 1 - a.graze; e.knee.innerHTML = kneeLens(1 - done, 122); e.bone.setAttribute('transform', 'translate(0 76) scale(1 ' + (1 + 0.07 * on01(n - 1)).toFixed(4) + ')');
    }
    const night = (from, to, at) => ({ from, to, goal: 0.8, at, hang: [-0.2, 1], set: (v) => ({ night: v }), after: async (P) => { P.base = Object.assign({}, P.base, { night: to }); return await P.to({ night: to }, 500) && wait(1100).then(() => true); } });
    const K = N(g, draw, {
      yawn: () => [[{ yawn: 0.9 }, 600], [{ yawn: 0.9 }, 700], [{ yawn: 0 }, 500]], dim: (still, P) => { P.base = Object.assign({}, P.base, { lamp: 0.35 }); return stay([[{ lamp: 0.35 }, 1200]]); },
      hearts: (still, P) => { P.base = Object.assign({}, P.base, { heart: 1 }); return stay([[{ heart: 1 }, 700], [{ heart: 1 }, 2400]]); }, mending: () => stay([[{ graze: 0 }, 2200]]),
      stretch: (still, P) => { P.base = { night: 3 }; return stay([[{ arms: 1, heart: 0 }, 900], [{ arms: 1 }, 700], [{ arms: 0 }, 700]]); }, morning: () => stay([[{ night: 3 }, 1500]]),
    }, { point: () => moonAt(K.a.night || 0), PULLS: { moonIn: night(0, 1, moonAt), nightOn: night(1, 2, moonAt), sunUp: night(2, 3, sunAt) } });
    each(g, (dt) => {
      const deep = slow(K.a.night || 0); t = (t + dt / lerp(2.6, 4.4, deep)) % 1; up = BP.lessMotion() ? 0.5 : (1 - Math.cos(2 * Math.PI * t)) / 2;
      const was = b; b = (b + dt / lerp(0.85, 1.15, deep)) % 1; if (b < was && K.a.heart > 0.5 && !g.closest('#figure')) sound('heartbeat', 0.4);
      draw(K.a);
    });
    return K;
  }
  if (F && FA.kid && FA.babe) {
    const see0 = { heart: 0 }, AN = { head: [600, 60], heart: [S0.x + 104 * S0.k, S0.y + 126 * S0.k] };
    [['sleepRoom', { lens: undefined }], ['sleepNight', { night: 1, lens: 0 }], ['sleepGraze', { night: 1, graze: 1, lens: 1 }], ['sleepLittle', { night: 1, awake: 1, lens: 0 }], ['sleepMorning', { night: 3 }], ['sleepEvening', { night: 0 }]].forEach(([n, set]) => A.addView(n, { box: [0, 0, 1240, 900], hits: {}, anchors: AN, draw: () => room(Object.assign({}, see0, set)) }));
    // a baby asleep in the day: it breathes, and grows a little
    const BB = { x: 380, y: 300, k: 1.3 };
    A.addView('babyNoon', { box: [230, 30, 990, 860], hits: {}, anchors: { head: [540, 320] }, draw: () => { const id = 'noon' + ++count; return '<g class="sleep-baby" data-set=\'{"night":3}\'>' + windowAt(id) + '<rect x="330" y="280" width="440" height="590" rx="40" fill="#C9D3BC"/><rect x="346" y="296" width="408" height="558" rx="30" fill="none" stroke="#F4EEDD" stroke-width="3" stroke-dasharray="9 8"/><g data-s="baby">' + sleeper('baby') + '</g></g>'; } });
    const babyControl = (g) => {
      const e = named(g, 's'), face = F.of(g.querySelector('.face')); let t = 0; BP.of(g.querySelector('.person'));
      const K = N(g, (a) => { face.set({ eyes: 1 }); see(e.stars, 0); see(e.moon, 0); const s = sunAt(3); move(e.sun, s[0], s[1]); const k = BB.k * (1 + 0.1 * (a.grow || 0) + 0.008 * Math.sin(2 * Math.PI * t)); e.baby.setAttribute('transform', 'translate(550 ' + 846 + ') scale(' + k.toFixed(4) + ') translate(-129.9 -420)'); }, { babyGrow: () => stay([[{ grow: 1 }, 2400]]) }, { point: () => [550, 400] });
      each(g, (dt) => { t = BP.lessMotion() ? 0 : (t + dt / 2.6) % 1; K.set({}); }); return K;
    };
    BP.more.push((el) => { let g = find(el, '.sleep-room'); if (g) return g.bodySleepRoom || (g.bodySleepRoom = sleepControl(g)); g = find(el, '.sleep-baby'); return g ? g.bodySleepBaby || (g.bodySleepBaby = babyControl(g)) : null; });
  }

  /* ---------- the pictures on the answer cards, and the rows of food ---------- */
  const M = A.props = A.props || {};
  const row = (names, w, gap, wide) => { const h = Math.max(...names.map((n) => tall(n, w))); return [names.length * (w + gap) - gap, h, names.map((n, i) => pic(n, i * (w + gap), h - tall(n, w), w)).join('')]; };
  const grid = (names, w) => [w * 2 + 24, w * 2 * 0.9, names.map((n, i) => mid(n, w / 2 + (i % 2) * (w + 24), w * 0.45 + Math.floor(i / 2) * w * 0.9, n === 'broccoli' ? w * 0.72 : w * 0.86)).join('')];
  M['need-food'] = [446, 338, pic('sandwich', 0, 0, 446)];
  M['foods-energy'] = grid(['bread', 'rice', 'pasta', 'potato'], 230); M['foods-mend'] = grid(['egg', 'beans', 'fish-food', 'chicken'], 230); M['foods-well'] = grid(['orange', 'strawberry', 'carrot', 'broccoli'], 230);
  M['egg-carrot'] = [300, 200, mid('egg', 86, 100, 150) + mid('carrot', 220, 104, 150)]; M['more-bread'] = [300, 200, mid('bread', 86, 100, 150) + mid('bread', 216, 104, 150)];
  M['everybody'] = [400, 240, [['person-older', 40, 200], ['person-adult', 128, 226], ['person-child', 222, 160], ['person-baby', 316, 112]].map(([n, x, h]) => pic(n, x, 234 - h, h * C[n].px[0] / C[n].px[1], h)).join('')];
  M['only-babies'] = [400, 240, [40, 150, 260].map((x) => pic('person-baby', x, 74, 160 * C['person-baby'].px[0] / C['person-baby'].px[1], 160)).join('')];
  M['muscles-heart'] = [300, 220, pic('muscle-strong', 6, 20, 180 * C['muscle-strong'].px[0] / C['muscle-strong'].px[1] > 170 ? 170 : 180 * C['muscle-strong'].px[0] / C['muscle-strong'].px[1]) + pic('heart', 180, 34, 106)];
  // two hearts that beat, one fast and one slow (paper.css: they stand still with reduce motion on)
  const beats = (n, k) => [220, 220, '<g class="' + k + '">' + mid('heart', 110, 114, 104) + '</g><g fill="none" stroke="#C8503F" stroke-width="7" stroke-linecap="round">' + Array.from({ length: n }, (_, i) => '<path d="M' + (44 - i * 16) + ' ' + (78 - i * 9) + 'q' + (-14 - i * 4) + ' ' + (36 + i * 9) + ' 0 ' + (72 + i * 18) + 'M' + (176 + i * 16) + ' ' + (78 - i * 9) + 'q' + (14 + i * 4) + ' ' + (36 + i * 9) + ' 0 ' + (72 + i * 18) + '"/>').join('') + '</g>'];
  M['heart-fast'] = beats(3, 'beats-quick'); M['heart-slow'] = beats(1, 'beats-slowly');
  M['table'] = [280, 200, '<rect x="14" y="60" width="252" height="26" rx="8" fill="#D8B98C" stroke="#BFA06F" stroke-width="3"/><path d="M40 86h22v104H40zM218 86h22v104h-22z" fill="#C9A97E" stroke="#BFA06F" stroke-width="3"/>'];
  const knee = (k) => [260, 260, '<g transform="translate(130 130)">' + kneeLens(1, 112).replace(scab(1, 112 / 58), k ? scab(1, k) : '<path d="M-20 4L-6 18 22 -14" fill="none" stroke="#7C9A5C" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>') + '</g>'];
  M['knee-mended'] = knee(0); M['knee-bigger'] = knee(3); M['knee-graze'] = knee(1.6);
  // the dim lamp: the same lamp, with a small soft light
  M['lamp-dim'] = [313, 354, pic('lamp-off', 0, 0, 268) + '<ellipse cx="208" cy="112" rx="30" ry="18" transform="rotate(-32 208 112)" fill="#F6E2A0" opacity=".75"/>'];
  M['grows'] = [260, 220, pic('person-baby', 20, 104, 108 * C['person-baby'].px[0] / C['person-baby'].px[1], 108) + '<path d="M104 160h36M126 146l16 14-16 14" fill="none" stroke="#7C9A5C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' + pic('person-baby', 150, 26, 186 * C['person-baby'].px[0] / C['person-baby'].px[1], 186)];
  M['foot-card'] = [240, 200, '<svg x="0" y="0" width="240" height="200" viewBox="' + [100, 760, 300, 140].join(' ') + '">' + BP.svg('body') + '</svg>'];
  M['well-lights'] = (() => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.innerHTML = BP.svg('side'); BP.of(p.firstChild).set({ lights: 1 }); return [420, 480, p.innerHTML]; })();
  M['nothing'] = [260, 220, '<rect x="60" y="40" width="140" height="140" rx="20" fill="none" stroke="#A89878" stroke-width="6" stroke-dasharray="14 12"/>'];
  if (F && FA.kid) {
    // the same child, full of energy (arms up, with the warm light) and tired (yawning, with heavy eyes)
    const card = (set, eyes, mouth, y) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.innerHTML = sleeper('child'); document.body.appendChild(p); BP.of(p.querySelector('.person')).set(set); F.of(p.querySelector('.face')).set({ eyes, mouth }); p.remove(); if (mouth) { const f = p.querySelector('[data-s="face"]'); f.setAttribute('transform', 'rotate(11 94 88) ' + f.getAttribute('transform')); } return [420, 340, '<g transform="translate(97 ' + y + ') scale(1.2)">' + p.innerHTML + '</g>']; };
    M['kid-energy'] = card({ armR: 122, armL: 122, elbowR: 10, elbowL: 10, hipR: 12, hipL: 12, energy: 1 }, 0, 0, 44); M['kid-tired'] = card({ armR: 2, armL: 2, elbowR: -6, elbowL: -6 }, 0.8, 0.6, 26);
  }
  // I wash, I dry, I eat: each in its place when it is tapped (the order puzzle)
  const ROW = [['wash', 'clean-hands'], ['dryHands', 'step-towel'], ['eatApple', 'apple']];
  A.addView('cleanSteps', { box: [0, 0, 930, 400], hits: {}, anchors: {}, draw: (T, o) => ROW.map(([id, p], i) => '<rect x="' + (10 + i * 310) + '" y="10" width="290" height="320" rx="18" fill="#EFE5D0" stroke="#CDBB98" stroke-width="3" stroke-dasharray="10 9"/><text x="' + (155 + i * 310) + '" y="380" font-size="40" font-weight="700" text-anchor="middle" fill="#8a7d6b">' + (i + 1) + '</text><g class="organ' + (o && (o.hide || []).indexOf(id) >= 0 ? ' unseen' : '') + '" data-organ="' + id + '"><g transform="translate(' + (20 + i * 310) + ' 28) scale(.9)">' + (M[p] ? M[p][2] : mid(p, 150, 160, 210)) + '</g></g>').join('') });
})(window);
