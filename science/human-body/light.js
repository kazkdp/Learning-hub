/* My Body – light, my eyes and the Sun (light.js), for the Year 3 lessons My eye, No light, no seeing and Sun and my eyes and skin.
   The tools are moving.js. Pictures, and the numbers each is drawn from:
     'eyeBlink'     shut (0 to 1), dust (0 or 1)
     'lightRoom'    lamp (1 bright, 0 off), torch (0 or 1) with torchX, torchY (where its light falls). 'lightDark' starts with the lamp off
     'blanketDen'   the same, under a blanket: a torch, a book, a sock and a ball
     'beach'        sun (0 morning, 1 the middle of the day), pink (0 to 1), shade (0 on the sand, 1 under the tree), and what I wear: hat,
                    glasses, sleeves, cream (0 waiting beside me, 1 on; no number: not there). 'match' is a child on a sunny field
   The pink stops only where something covers me. Nobody looks at the Sun, not even for a moment. It never goes dark by itself: he turns the lamp. */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, M = root.BodyMoving, C = root.BodyCutouts || {};
  if (!A || !BP || !M || !C.torch || !C['long-sleeves']) return;
  const { on01, lerp, tall, pic, mid, see, put, named, wrap, add, stay, wait, ready } = M, N = BP.numbers;
  const lit = (h) => '<g data-bright="all">' + h + '</g>', inner = (svg) => svg.replace(/^[^<]*<svg [^>]*>/, '').replace(/<g class="glows">[\s\S]*$/, '');

  /* ---------- my eyelid, up and down ---------- */
  const lidAt = (v) => lerp(96, 197, v), lash = (v) => { const y = lidAt(v), q = 2 * y - 148; return Array.from({ length: 11 }, (_, i) => { const t = 0.12 + i * 0.076, u = 1 - t, x = u * u * 68 + 2 * u * t * 200 + t * t * 332, k = u * u * 148 + 2 * u * t * q + t * t * 148; return 'M' + x.toFixed(1) + ' ' + k.toFixed(1) + 'q' + ((t - 0.5) * 14).toFixed(1) + ' ' + lerp(-10, 12, v).toFixed(1) + ' ' + ((t - 0.5) * 34).toFixed(1) + ' ' + lerp(-16, 20, v).toFixed(1); }).join(''); };
  add('eye-blink', (g) => {
    const e = named(g), pull = (from, to) => ({ from, to, goal: 0.75, at: (v) => [200, lidAt(v)], hang: [1.5, -0.5], set: (v) => ({ shut: v }), after: (K) => { K.base = { shut: to, dust: 0 }; return K.to({ shut: to }, 200); } });
    return N(g, (a) => {
      const v = on01(a.shut), q = 2 * lidAt(v) - 150; if (v > 0.8) a.dust = 0;
      e.lid.setAttribute('d', 'M64 150Q200 -40 336 150Q200 ' + q + ' 64 150Z'); e.edge.setAttribute('d', 'M64 150Q200 ' + q + ' 336 150'); e.lash.setAttribute('d', lash(v)); see(e.lidding, v * 12); see(e.dust, a.dust);
    }, {
      dusty: () => stay([[{ dust: 0 }, 10], [{ dust: 1 }, 700]]),
      blink: (still) => (still ? [[{ shut: 1 }, 220]] : [[{ dust: 1 }, 350], [{ shut: 1 }, 380], [{ shut: 1 }, 220], [{ shut: 0 }, 420], [{ shut: 1 }, 300], [{ shut: 0 }, 380]]),
    }, { point: () => [200, 90], PULLS: { lidDown: pull(0, 1), lidUp: pull(1, 0) } });
  });
  A.addView('eyeBlink', { box: A.box('eye'), hits: A.hits('eye'), anchors: Object.fromEntries(Object.keys(A.hits('eye')).map((id) => [id, A.anchor('eye', id)])),
    draw: () => ready(wrap('eye-blink', {}, inner(A.svg('eye', { tone: 0 })) + '<g data-m="dust"><path d="M284 142l9 -5 8 5 -2 9 -9 4 -8 -5z" fill="#6B5D4A"/></g><g data-m="lidding"><path data-m="lid" fill="#F1CFB6"/><path data-m="edge" fill="none" stroke="#B98566" stroke-width="3.5" stroke-linecap="round"/><path data-m="lash" fill="none" stroke="#4A3527" stroke-width="3.4" stroke-linecap="round"/></g>')) });
  A.addWhere('eyeBlink', [270, 78], 24);

  /* ---------- a room with one lamp, and a torch ---------- */
  const LAMP = [250, 330], KNOB = [214, 452], BALL = [560, 392], SHOE = [780, 560], HOLE = 118;
  const darkness = (id, w, h) => '<radialGradient id="' + id + 'g"><stop offset=".72" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="' + w + '" height="' + h + '"><rect width="' + w + '" height="' + h + '" fill="#fff"/><circle data-m="hole" r="' + HOLE + '" fill="url(#' + id + 'g)"/></mask>' +
    '<rect data-m="dark" width="' + w + '" height="' + h + '" rx="20" fill="#1B2636" mask="url(#' + id + ')"/><path data-m="beam" fill="#FFE9A8"/>';
  function room(set) {
    const id = M.id('dark');
    return wrap('light-room', set, '<rect width="1000" height="640" rx="20" fill="#F1E3C8"/><path d="M0 470H1000V620Q1000 640 980 640H20Q0 640 0 620Z" fill="#D9BF95"/><path d="M0 470H1000" stroke="#BC9C6B" stroke-width="6"/><rect data-m="glow" width="1000" height="640" rx="20" fill="#FFE08A"/>' +
      '<path d="M130 520V600M650 520V600" stroke="#A47C50" stroke-width="22" stroke-linecap="round"/><path d="M96 474H690L712 520H74Z" fill="#C79E6B" stroke="#A47C50" stroke-width="5" stroke-linejoin="round"/>' +
      mid('ball', BALL[0], BALL[1], 168) + mid('shoe', SHOE[0], SHOE[1], 170) + darkness(id, 1000, 640) +
      '<g data-m="on">' + pic('lamp-on', 142, 262, 206) + '</g><g data-m="off" style="filter:brightness(.8)">' + pic('lamp-off', 142, 262, 206 * C['lamp-off'].px[0] / C['lamp-on'].px[0]) + '</g>' +
      '<circle cx="' + KNOB[0] + '" cy="' + KNOB[1] + '" r="27" fill="#E9D3A4" stroke="#8A6A45" stroke-width="5"/><path data-m="knob" d="M0 -6V-20" stroke="#8A6A45" stroke-width="7" stroke-linecap="round"/><g data-m="torch"><g transform="rotate(-38)">' + mid('torch', 0, 0, 150) + '</g></g>');
  }
  // the torch is held low, and points at the place where its light falls
  function shine(e, a, deep, from) {
    const on = on01(a.torch), x = a.torchX || 0, y = a.torchY || 0, dark = (1 - on01(a.lamp)) * deep;
    see(e.dark, dark); e.hole.setAttribute('cx', x); e.hole.setAttribute('cy', y); e.hole.setAttribute('r', HOLE * on + 0.01);
    see(e.beam, on * dark * 0.16); see(e.torch, a.torch); const dx = x - from[0], dy = y - from[1], d = Math.max(1, Math.hypot(dx, dy)), nx = -dy / d, ny = dx / d;
    e.beam.setAttribute('d', 'M' + (from[0] + nx * 26) + ' ' + (from[1] + ny * 26) + 'L' + (x + nx * HOLE * 0.9) + ' ' + (y + ny * HOLE * 0.9) + 'A' + HOLE + ' ' + HOLE + ' 0 0 0 ' + (x - nx * HOLE * 0.9) + ' ' + (y - ny * HOLE * 0.9) + 'L' + (from[0] - nx * 26) + ' ' + (from[1] - ny * 26) + 'Z');
    put(e.torch, from[0] - dx / d * 60, from[1] - dy / d * 60, 1, Math.atan2(dy, dx) * 180 / Math.PI + 38);
  }
  const TORCH = [470, 572], SPOT = [330, 180], turned = (v) => (-140 + 250 * v) * Math.PI / 180, sweep = (v) => [lerp(SPOT[0], SHOE[0], v), lerp(SPOT[1], SHOE[1], v * v)];
  add('light-room', (g) => {
    const e = named(g), dial = (from, to) => ({ from, to, goal: 0.7, at: (v) => [KNOB[0] + 62 * Math.sin(turned(v)), KNOB[1] - 62 * Math.cos(turned(v))], hang: [-1.4, 0.3], set: (v) => ({ lamp: v }), after: (K) => { K.base = { lamp: to }; return K.to({ lamp: to }, 250); } });
    return N(g, (a) => { shine(e, a, 0.95, TORCH); see(e.glow, on01(a.lamp) * 0.22); see(e.on, a.lamp); see(e.off, 1 - on01(a.lamp)); e.knob.setAttribute('transform', 'translate(' + KNOB.join(' ') + ') rotate(' + turned(on01(a.lamp)) * 180 / Math.PI + ')'); }, {
      lampOn: () => stay([[{ lamp: 1 }, 1200]]), torchComes: (still, K) => { K.base = { lamp: 0 }; return stay([[{ torchX: SPOT[0], torchY: SPOT[1] }, 10], [{ torch: 1 }, 600]]); },
      toBall: () => stay([[{ torchX: SPOT[0], torchY: SPOT[1], torch: 1 }, 500], [{ torchX: BALL[0], torchY: BALL[1] - 20 }, 1300]]),
    }, { point: () => [500, 300], PULLS: { lampDown: dial(1, 0), lampUp: dial(0, 1), torchFind: { from: 0, to: 1, goal: 0.88, at: sweep, hang: [1, -1.1], set: (v) => ({ torch: 1, torchX: sweep(v)[0], torchY: sweep(v)[1] }), after: (K) => { K.base = { lamp: 0, torch: 1, torchX: SHOE[0], torchY: SHOE[1] }; return K.to({ torchX: SHOE[0], torchY: SHOE[1] }, 250); } } } });
  });
  const RB = [0, 0, 1000, 640], roomView = (n, set) => A.addView(n, { box: RB, hits: {}, anchors: { head: [70, 40], ball: BALL }, draw: () => lit(ready(room(set))) });
  roomView('lightRoom', { lamp: 1 }); roomView('lightDark', { lamp: 0 });
  // under a blanket: only what the torch's light touches can be seen
  function den(set) {
    const id = M.id('den');
    return wrap('den', set, '<path d="M20 620Q60 210 300 90Q480 10 680 90Q930 210 980 620Z" fill="#A9C6D3" stroke="#86A7B6" stroke-width="6" stroke-linejoin="round"/><path d="M300 90Q250 330 220 610M680 90Q740 330 790 610M490 40V240" fill="none" stroke="#86A7B6" stroke-width="5" stroke-linecap="round"/><path d="M10 612H990" stroke="#C9B48F" stroke-width="12" stroke-linecap="round"/>' +
      mid('book', 300, 470, 190) + mid('ball', 510, 380, 130) + mid('sock', 740, 470, 150) + '<clipPath id="' + id + 'c"><path d="M20 620Q60 210 300 90Q480 10 680 90Q930 210 980 620Z"/></clipPath><g clip-path="url(#' + id + 'c)">' + darkness(id, 1000, 640) + '</g><g data-m="torch"><g transform="rotate(-38)">' + mid('torch', 0, 0, 140) + '</g></g>');
  }
  add('den', (g) => { const e = named(g); return N(g, (a) => shine(e, a, 0.93, [510, 566]), { moves: () => stay([[{ torchX: 740, torchY: 460 }, 1500], [{ torchX: 740 }, 700], [{ torchX: 300, torchY: 460 }, 1500]]) }, { point: () => [500, 300] }); });
  A.addView('blanketDen', { box: RB, hits: {}, anchors: { head: [70, 40] }, draw: () => lit(ready(den({ torch: 1, torchX: 300, torchY: 460 }))) });

  /* ---------- the Sun, and what keeps it off me ---------- */
  const WHO = {
    body: { s: 0.56, y: 88, art: 'body', hat: [250, -2, 186], glasses: [250, 68, 86], sleeves: [250, 304, 372], cream: 90 },
    child: { s: 1.22, y: 116, art: 'child', hat: [0.5, 0.04, 1.16], glasses: [0.5, 0.6, 0.62], sleeves: null, cream: 80 },
  };
  const AREA = { head: ['head'], arms: ['upperArm', 'lowerArm', 'hand'], chest: ['body'], legs: ['upperLeg', 'lowerLeg', 'foot'] }, areaOf = (p) => Object.keys(AREA).find((k) => AREA[k].includes(p.replace(/[RL]$/, '')));
  function wear(who) {
    const Q = WHO[who], ART = root.BodyPersonArt[who], h = ART.parts.head, at = (v) => (who === 'body' ? v : [h.x + h.w * v[0], h.y + h.h * v[1], h.w * v[2]]);
    return { hat: at(Q.hat), glasses: at(Q.glasses), sleeves: Q.sleeves };
  }
  const HOME = { body: 330, child: 330 }, TREE = 770, WAIT = [96, 400];
  function sunny(set, who) {
    const P = root.BodyPersonArt[who], W = wear(who), id = M.id('sky'), field = who === 'child', grass = field ? ['#B9CC93', '#9DB574'] : ['#EBD5A3', '#D8BC82'];
    // the same painting again, tinted: it is pink exactly where skin is
    const tint = '<filter id="' + id + 'p" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0.02 0 .72 0 0 0 0 0 .7 0 0 0 0 0 1 0"/></filter><g data-m="tint" filter="url(#' + id + 'p)"><clipPath id="' + id + 's"><rect width="600" height="398"/></clipPath><clipPath id="' + id + 'l"><rect y="592" width="600" height="400"/></clipPath>' + Object.keys(P.parts).flatMap((p) => { const q = P.parts[p], a = areaOf(p); return !a || (field && (a === 'chest' || /^upper/.test(p))) ? [] : ['<g data-area="' + a + '"' + (a === 'chest' ? ' clip-path="url(#' + id + 's)"' : a === 'legs' && !field ? ' clip-path="url(#' + id + 'l)"' : '') + '><image href="' + q.src + '" x="' + q.x + '" y="' + q.y + '" width="' + q.w + '" height="' + q.h + '" preserveAspectRatio="none"/></g>']; }).join('') + '</g>';
    return wrap('sunny', set, '<clipPath id="' + id + '"><rect width="1000" height="640" rx="20"/></clipPath><g clip-path="url(#' + id + ')"><rect width="1000" height="640" fill="#CFE3E6"/><path d="M0 430Q300 396 560 424T1000 410V640H0Z" fill="' + grass[0] + '"/><path d="M0 560Q400 530 1000 566V640H0Z" fill="' + grass[1] + '" opacity=".5"/><g data-m="sun">' + mid('sun', 0, 0, 150) + '</g>' +
      (field ? '<path d="M800 420V250H980V420M800 290H980M830 250V420M870 250V420M910 250V420M950 250V420M800 330H980M800 370H980" fill="none" stroke="#F7F3E8" stroke-width="5"/>' + mid('ball', 520, 560, 84) : '<ellipse cx="' + TREE + '" cy="592" rx="200" ry="30" fill="#7B6A45" opacity=".32"/>' + pic('tree', TREE - 225, 592 - tall('tree', 450), 450)) +
      '<g data-m="who">' + BP.svg(P === root.BodyPersonArt.body ? 'body' : who) + tint + '<g data-m="shadow" opacity="0"></g></g>' +
      ['sleeves', 'glasses', 'hat', 'cream'].map((n) => '<g data-m="' + n + '">' + (n === 'cream' ? mid('suncream', 0, 0, 100) : W[n] ? mid({ sleeves: 'long-sleeves', glasses: 'sunglasses', hat: 'sunhat' }[n], 0, 0, 100) : '') + '</g>').join('') + '</g>', ' data-who="' + who + '"');
  }
  add('sunny', (g) => {
    const who = g.dataset.who, e = named(g), Q = WHO[who], W = wear(who), areas = [...g.querySelectorAll('[data-area]')], k = Q.s;
    const x0 = (a) => lerp(HOME[who], TREE + 40, a.shade), P0 = root.BodyPersonArt[who], cx = who === 'body' ? 250 : P0.parts.head.x + P0.parts.head.w / 2;
    const place = (a, p) => [x0(a) + (p[0] - cx) * k, Q.y + p[1] * k], leg = (a) => place(a, [who === 'body' ? 300 : cx + 40, who === 'body' ? 640 : P0.box[3] * 0.72]);
    const spot = (n, a) => (n === 'cream' ? leg(a) : place(a, W[n])), size = (n) => (n === 'cream' ? 0.78 : W[n][2] * k / 100), small = { hat: 1.3, glasses: 1.2, sleeves: 1.5, cream: 0.9 };
    const at = (n, v, a) => { const q = spot(n, a); return [lerp(WAIT[0], q[0], v), lerp(WAIT[1], q[1], v) - 60 * Math.sin(Math.PI * on01(v))]; };
    const give = (n, extra) => (K) => ({ from: 0, to: 1, goal: 0.82, at: (v) => at(n, v, K.a), hang: [-0.2, 1.3], set: (v) => ({ [n]: v }), after: async (R) => { const b = Object.assign({}, R.base, { [n]: 1 }); R.base = b; if (!await R.to({ [n]: 1 }, 200)) return false; if (root.BodyFeel) BodyFeel.snap(); return extra ? extra(R) : true; } });
    const sunAt = (v) => [lerp(70, 470, v), lerp(330, 84, Math.sin(on01(v) * Math.PI / 2))];
    const wears = (n) => () => stay([[{ [n]: 0 }, 350], [{ [n]: 1 }, 1100]]);
    return N(g, (a) => {
      const s = sunAt(a.sun || 0); put(e.sun, s[0], s[1], 1 + 0.14 * on01(a.sun)); put(e.who, x0(a) - cx * k, Q.y, k);
      const cover = { head: a.hat, arms: a.sleeves, chest: a.sleeves, legs: a.cream };
      areas.forEach((t) => see(t, 0.45 * on01(a.pink) * (1 - Math.max(on01(cover[t.dataset.area]), on01(a.shade), on01(a.creamed)))));
      ['hat', 'glasses', 'sleeves', 'cream'].forEach((n) => { const v = a[n]; if (v == null || (n !== 'cream' && !W[n])) { see(e[n], 0); return; } const p = at(n, v, a), z = lerp(small[n], size(n), v); put(e[n], p[0], p[1], z, n === 'cream' ? 150 * on01(v * 1.2) : 0); see(e[n], n === 'cream' && a.creamGone ? 1 - a.creamGone : a[n + 'In'] == null ? 1 : a[n + 'In']); });
    }, {
      hatWaits: () => stay([[{ hat: 0, hatIn: 0 }, 10], [{ hatIn: 1 }, 500]]), glassesWait: () => stay([[{ glasses: 0, glassesIn: 0 }, 10], [{ glassesIn: 1 }, 500]]),
      sleevesWait: () => stay([[{ sleeves: 0, sleevesIn: 0 }, 10], [{ sleevesIn: 1 }, 500]]), creamWaits: () => stay([[{ cream: 0, creamIn: 0, creamGone: 0 }, 10], [{ creamIn: 1 }, 500]]),
      hatOn: wears('hat'), glassesOn: wears('glasses'), creamOn: () => stay([[{ cream: 0 }, 350], [{ cream: 1, creamed: 1 }, 1300], [{ creamGone: 1 }, 400]]),
      pinks: () => stay([[{ pink: 1 }, 1400]]),
    }, { point: () => place(g.bodyMoving.a, [cx, 200]), PULLS: {
      sunUp: { from: 0, to: 1, goal: 0.8, at: sunAt, hang: [0.9, 0.8], set: (v) => ({ sun: v }), after: (K) => { K.base = { sun: 1, pink: 1 }; return K.to({ sun: 1, pink: 1 }, 1500); } },
      giveHat: give('hat'), giveGlasses: give('glasses'), giveSleeves: give('sleeves'), giveCream: give('cream', (R) => { R.base = Object.assign({}, R.base, { creamGone: 1 }); return R.to({ creamGone: 1 }, 400); }),
      toShade: { from: 0, to: 1, goal: 0.8, at: (v) => [lerp(HOME[who], TREE + 40, v), Q.y + 330 * k], hang: [-1.3, 0.2], set: (v) => ({ shade: v }), after: (K) => { K.base = Object.assign({}, K.base, { shade: 1 }); return K.to({ shade: 1 }, 250); } },
    } });
  });
  const headAt = [HOME.body, 130], sunView = (n, set, who) => A.addView(n, { box: RB, hits: {}, anchors: { head: headAt }, draw: () => lit(ready(sunny(set, who || 'body'))) });
  const NOON = { sun: 1, pink: 1 }, ALLON = { sun: 1, pink: 1, hat: 1, sleeves: 1, glasses: 1 };
  // (for my eyes: everything else is covered already, so that nobody stands and burns)
  const COVERED = { sun: 1, pink: 1, hat: 1, sleeves: 1, cream: 1, creamed: 1, creamGone: 1 };
  sunView('beach', {}); sunView('beachReady', COVERED); sunView('beachNoon', NOON); sunView('beachGlasses', { ...COVERED, glasses: 1 }); sunView('match', NOON, 'child');

  /* ---------- answer cards ---------- */
  const P = A.props = A.props || {}, card = (n, html, b) => { P[n] = [b[2], b[3], '<svg x="0" y="0" width="' + b[2] + '" height="' + b[3] + '" viewBox="' + b.join(' ') + '">' + ready(html) + '</svg>']; };
  const NEAR = [100, 190, 520, 450], SAND = [60, 0, 560, 640], SHADY = [420, 0, 560, 640];
  P['desk-lamp'] = [313, 354, pic('lamp-on', 0, 0, 313)]; P['the-sun'] = [433, 435, pic('sun', 0, 0, 433)];
  card('room-bright', room({ lamp: 1 }), NEAR); card('room-dark', room({ lamp: 0 }), NEAR);
  card('den-spot', den({ torch: 1, torchX: 300, torchY: 460 }), RB); card('den-all', den({ lamp: 1 }), RB);
  card('in-shade', sunny({ sun: 1, shade: 1 }, 'body'), SHADY); card('on-sand', sunny({ sun: 1 }, 'body'), SAND);
  card('sun-ready', sunny(Object.assign({}, ALLON, { shade: 1 }), 'body'), SHADY); card('sun-not', sunny(NOON, 'body'), SAND);
})(window);
