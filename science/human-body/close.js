/* My Body – close-ups that move (close.js): my hand and its wrist, the hand that holds a cup, and my foot taking a step.
   They work like person.js: one small set of numbers is the truth and everything is drawn from it.
     'myHand', 'myPalm'   bend (degrees at the wrist), over (0 the back of the hand, 1 the palm)
     'grip', 'gripSlip'   lift (0 on the table, 1 up), thumb (0 tucked away, 1 round the cup), cup (how high the cup is), tilt (degrees)
     'myFoot'             x, y, up (toes up, turning on the heel), push (heel up, turning on the ball of the foot; the toes stay flat),
                          flex (the foot bends at the ankle), lean (the leg, forwards)
   Still pictures for another day: 'youngHand', 'oldHand', 'footprint', 'footprintSide', 'footprintDown', 'mouthChild'.
     BodyClose.of(root)  { set, to, rest, play, point }   BodyClose.PULLS (theatre.js { pull })
   The pieces are cut by art-brief/cut-close.py; close-art.js says where they are. Taps and labels are those of body-art.js. */
(function (root) {
  'use strict';
  const A = root.BodyArt, ART = root.BodyCloseArt, C = root.BodyCutouts || {}, N = root.BodyPerson && BodyPerson.numbers;
  if (!A || !ART || !N) return;
  const D = Math.PI / 180, clamp = (v) => Math.max(0, Math.min(1, v)), part = (v, a, b) => clamp((v - a) / (b - a));
  const img = (src, x, y, w, h, more) => '<image href="' + src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"' + (more || '') + '/>';
  const cut = (n, w, more) => { const c = C[n], h = w * c.px[1] / c.px[0]; return img(c.src, 0, 0, w, h, more); };
  const shade = (o) => img(o.shade, o.x - o.pad, o.y - o.pad, o.w + 2 * o.pad, o.h + 2 * o.pad), skin = (o) => img(o.src, o.x, o.y, o.w, o.h);
 
  // the same joint drawn over the piece under it: its shadow must not fall on the skin, so all the shadows lie at the bottom
  const pieces = (P, order) => order.map((n) => '<g data-c="' + n + '">' + shade(P[n]) + '</g>').join('') + order.map((n) => '<g data-c="' + n + '">' + skin(P[n]) + '</g>').join('');
  const turn = (deg, c) => 'rotate(' + deg.toFixed(2) + ' ' + c[0] + ' ' + c[1] + ')', move = (x, y) => 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')';
  const spin = (p, deg, c) => { const a = Math.cos(deg * D), b = Math.sin(deg * D), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + a * x - b * y, c[1] + b * x + a * y]; };
  const wrap = (kind, set, s) => '<g class="closeup" data-close="' + kind + '" data-set=\'' + JSON.stringify(set || {}) + "'>" + s + '</g>';

  /* ---------- the drawings, each with what makes it true to its numbers ---------- */
  const WRIST = ART.back.parts.hand.at;
  const handSvg = (set) => wrap('hand', set, ['back', 'palm'].map((s) => '<g data-c="' + s + '">' + pieces(ART[s].parts, ['arm', 'hand']) + '</g>').join(''));
  function drawHand(e, a) {
    const o = clamp(a.over || 0), k = Math.max(0.03, Math.abs(Math.cos(Math.PI * o))), flip = 'translate(210 0) scale(' + k.toFixed(3) + ' 1) translate(-210 0)';
    e.back.forEach((g) => { g.style.display = o < 0.5 ? '' : 'none'; g.setAttribute('transform', flip); });
    e.palm.forEach((g) => { g.style.display = o < 0.5 ? 'none' : ''; g.setAttribute('transform', flip); });
    e.hand.forEach((g) => g.setAttribute('transform', turn(a.bend || 0, WRIST)));
  }

  const G = { k: 0.95, x: 118, y: 392, rise: 232, table: 600, cup: { w: 172, x: 318 }, thumb: { base: [150, 288], own: [44, 124], w: 128 } };
  const cupH = G.cup.w * (C.cup ? C.cup.px[1] / C.cup.px[0] : 1.17), thumbDeg = (t) => -72 + 106 * t;
  const gripSvg = (set) => wrap('grip', set, '<rect x="30" y="' + G.table + '" width="580" height="30" rx="8" fill="#C9AE7E"/><rect x="30" y="' + G.table + '" width="580" height="9" rx="4" fill="#DEC79C"/>' +
    '<g data-c="fingers"><g opacity=".22" transform="translate(6 12)">' + cut('grip-fingers', 336 * G.k, ' style="filter:brightness(0) blur(5px)"') + '</g>' + cut('grip-fingers', 336 * G.k) + '</g>' +
    '<g data-c="cup">' + cut('cup', G.cup.w) + '</g><g data-c="thumb"><g opacity=".3" transform="translate(5 9)">' + cut('grip-thumb', G.thumb.w, ' style="filter:brightness(0) blur(4px)"') + '</g>' + cut('grip-thumb', G.thumb.w) + '</g>');
  const gripAt = (a) => [G.x, G.y - G.rise * (a.lift || 0)];
  function drawGrip(e, a) {
    const p = gripAt(a), t = G.thumb, base = [p[0] + t.base[0] * G.k, p[1] + t.base[1] * G.k], s = t.w / 114;
    e.fingers.forEach((g) => g.setAttribute('transform', move(...p)));
    e.cup.forEach((g) => g.setAttribute('transform', move(G.cup.x, G.table - cupH + 3 - G.rise * (a.cup || 0)) + ' ' + turn(a.tilt || 0, [G.cup.w / 2, cupH])));
    e.thumb.forEach((g) => g.setAttribute('transform', move(base[0] - t.own[0] * s, base[1] - t.own[1] * s) + ' ' + turn(thumbDeg(clamp(a.thumb || 0)), [t.own[0] * s, t.own[1] * s])));
  }

  const F = ART.foot.parts, ANKLE = F.leg.at, HEEL = [104, 256], BALL = [380, 256], TOE = F.toes.at, FLOOR = 259;
  const footSvg = (set) => wrap('foot', set, '<rect x="-60" y="' + FLOOR + '" width="640" height="60" fill="#D8C39A"/><rect x="-60" y="' + FLOOR + '" width="640" height="7" fill="#E9D9B8"/>' + pieces(F, ['leg', 'foot', 'toes']));
  // where a point of the foot goes
  const footPoint = (a, p) => { let q = spin(p, -(a.flex || 0), ANKLE); q = spin(q, -(a.up || 0), HEEL); q = spin(q, a.push || 0, BALL); return [q[0] + (a.x || 0), q[1] + (a.y || 0)]; };
  function drawFoot(e, a) {
    const foot = move(a.x || 0, a.y || 0) + turn(a.push || 0, BALL) + turn(-(a.up || 0), HEEL) + turn(-(a.flex || 0), ANKLE), k = footPoint(a, ANKLE);
    e.foot.forEach((g) => g.setAttribute('transform', foot));
    e.toes.forEach((g) => g.setAttribute('transform', foot + turn(-(a.push || 0), TOE)));
    e.leg.forEach((g) => g.setAttribute('transform', move(k[0] - ANKLE[0], k[1] - ANKLE[1]) + turn(a.lean || 0, ANKLE)));
  }

  const KIND = {
    hand: { draw: drawHand, point: (n, a) => (n === 'edge' ? [210 + 118 * Math.cos(Math.PI * (a.over || 0)), 300] : spin([210, 200], a.bend || 0, WRIST)) },
    grip: { draw: drawGrip, point: (n, a) => { const p = gripAt(a); if (n !== 'thumb') return [p[0] + 60 * G.k, p[1] + 330 * G.k]; const t = G.thumb, r = thumbDeg(clamp(a.thumb || 0)) + 25; return [p[0] + t.base[0] * G.k + 104 * Math.sin(r * D), p[1] + t.base[1] * G.k - 104 * Math.cos(r * D)]; } },
    foot: { draw: drawFoot, point: (n, a) => footPoint(a, n === 'toe' ? [436, 234] : n === 'heel' ? HEEL : ANKLE) },
  };
  function control(g) {
    const K = KIND[g.dataset.close], e = {};
    g.querySelectorAll('[data-c]').forEach((x) => (e[x.dataset.c] = e[x.dataset.c] || []).push(x));
    K.draw(e, {});
    return N(g, (a) => K.draw(e, a), MOVES, { close: true, PULLS, point(n, o) { return K.point(n, Object.assign({}, this.a, o)); } });
  }
  // the picture, already true to its first numbers
  const drawn = (s) => { const t = document.createElementNS('http://www.w3.org/2000/svg', 'g'); t.innerHTML = s; control(t.firstChild); return t.innerHTML; };
  function of(el) { const g = el && el.querySelector && el.querySelector('.closeup'); return g ? g.bodyClose || (g.bodyClose = control(g)) : null; }

  /* ---------- moves that play by themselves, and what he can pull ---------- */
  const again = (still, n, list) => (still ? list.slice(0, 1) : Array.from({ length: n }, () => list).flat()), stay = (L) => Object.assign(L, { stay: true });
  const knock = () => { if (root.BodySounds) BodySounds.play('stamp'); };
  // a step, from the foot in the air to flat on the ground: first the heel, then the sole rolls down
  const landing = (v) => { const u = part(v, 0, 0.62), r = part(v, 0.62, 1); return { x: -120 * (1 - u), y: -66 * (1 - u), up: 6 + 17 * u - 23 * r, lean: -17 + 6 * u + 11 * r }; };
  // and on: the heel comes up, the ankle bends, and the toes push
  const pushing = (v) => ({ push: 33 * v, lean: 25 * v });
  const lifting = (v) => ({ lift: v, cup: v < 0.22 ? v : Math.max(0, 0.22 - (v - 0.22) * 1.6), tilt: v < 0.22 ? 0 : v < 0.36 ? 7 * (v - 0.22) / 0.14 : Math.max(0, 7 - (v - 0.36) * 60) });
  const MOVES = {
    wave: (still) => again(still, 3, [[{ bend: 17 }, 260], [{ bend: -17 }, 320]]),
    bend: (still) => again(still, 2, [[{ bend: 17 }, 420], [{ bend: -17 }, 560]]),
    down: () => stay([[{ lift: 0 }, 520]]),
    // the thumb goes round, and now the cup comes up with the hand
    hold: () => stay([[{ lift: 0 }, 620], [{ thumb: 1 }, 520], [{ lift: 1, cup: 1 }, 900]]),
    flex: (still) => again(still, 2, [[{ flex: 15, y: -34 }, 460], [{ flex: -13, y: -34 }, 520]]),
    land: (still) => (still ? [[landing(0.62), 200]] : [[landing(0), 420], [landing(0.62), 620], [landing(0.62), 450], [landing(1), 420]]),
    push: (still) => (still ? [[pushing(1), 200]] : [[pushing(1), 760], [pushing(1), 450]]),
    step: (still) => (still ? [[landing(0.62), 200]] : [[landing(0), 420], [landing(0.62), 560], [landing(1), 380], [pushing(1), 700]]),
  };
  const PULLS = {
    liftCup: { from: 0, to: 1, goal: 0.75, point: 'hand', hang: [-0.2, -1.2], set: lifting, after: async (P) => { knock(); await P.to({ lift: 1, cup: 0, tilt: 0 }, 260); P.base = { lift: 1 }; return P.to({ lift: 1 }, 700); } },
    thumbRound: { from: 0, to: 1, goal: 0.75, point: 'thumb', hang: [0.3, -1], set: (v) => ({ lift: 0, thumb: v }), after: async (P) => { P.base = { thumb: 1 }; return P.to({ thumb: 1 }, 260); } },
    liftHeld: { from: 0, to: 1, goal: 0.75, point: 'hand', hang: [-0.2, -1.2], set: (v) => ({ thumb: 1, lift: v, cup: v }), after: async (P) => { P.base = { thumb: 1, lift: 1, cup: 1 }; return P.to({ lift: 1, cup: 1 }, 300); } },
    turnOver: { from: 0, to: 1, goal: 0.7, point: 'edge', hang: [0.9, 0.3], set: (v) => ({ over: v }), at: (v) => [210 + 118 * Math.cos(Math.PI * v), 300 - 46 * Math.sin(Math.PI * v)], after: async (P) => { await P.to({ over: 1 }, 260); return P.to({ over: 1 }, 1500); } },
    footDown: { from: 0, to: 1, goal: 0.86, point: 'ankle', hang: [-0.9, -0.5], set: landing, after: async (P) => { P.base = {}; if (P.a.up > 0.5) await P.to(landing(1), 260); knock(); return true; } },
    footPush: { from: 0, to: 1, goal: 0.75, point: 'ankle', hang: [-1, 0.4], set: pushing, after: async (P) => { await P.to(pushing(1), 200); return P.to(pushing(1), 700); } },
  };

  /* ---------- the pictures ---------- */
  const same = (view, box, draw, from) => A.addView(view, { box, hits: A.hits(from), anchors: Object.fromEntries(Object.keys(A.hits(from)).map((id) => [id, A.anchor(from, id)])), draw });
  same('myHand', [24, 14, 372, 472], () => drawn(handSvg()), 'hand');
  same('myPalm', [24, 14, 372, 472], () => drawn(handSvg({ over: 1 })), 'palm');
  same('myFoot', [-60, -80, 590, 380], () => drawn(footSvg()), 'foot');
  const nails = (a) => [[295, 32], [313, 91], [303, 180], [284, 248]].map(([x, y]) => { const p = gripAt(a); return { c: [p[0] + x * G.k, p[1] + y * G.k], r: 25 }; });
  const grip = (view, set) => { const t = KIND.grip.point('thumb', set), b = [gripAt(set)[0] + G.thumb.base[0] * G.k, gripAt(set)[1] + G.thumb.base[1] * G.k], mid = [(t[0] + b[0]) / 2, (t[1] + b[1]) / 2];
    A.addView(view, { box: [0, 60, 640, 720], draw: () => drawn(gripSvg(set)), hits: { nail: nails(set), thumb: [{ c: mid, r: 52 }] }, anchors: { thumb: mid, nail: nails(set)[1].c } }); };
  if (C['grip-fingers'] && C['grip-thumb'] && C.cup) { grip('grip', { lift: 0, thumb: 0, cup: 0 }); grip('gripSlip', { lift: 1, thumb: 0, cup: 0 }); }
  A.addWhere('myHand myPalm grip gripSlip', [408, 502], 52); A.addWhere('myFoot', [312, 866], 46);

  // somebody else's hand, the child's mouth and a footprint: one painted picture each, in its own pixels
  const still = (view, name, o) => { const c = C[name]; if (c) A.addView(view, Object.assign({ box: [-14, -14, c.px[0] + 28, c.px[1] + 28], draw: () => cut(name, c.px[0]) }, o)); };
  const HAND = { finger: [{ p: [[64, 44], [84, 24], [140, 0], [196, 24], [256, 84], [250, 130], [216, 190], [78, 184]] }], thumb: [{ p: [[2, 138], [30, 138], [84, 214], [66, 252], [8, 170]] }], nail: [[86, 44], [142, 22], [192, 45], [240, 98], [18, 156]].map((c) => ({ c, r: 17 })), wrist: [{ p: [[88, 318], [200, 318], [198, 392], [90, 392]] }] };
  ['young', 'old'].forEach((n) => still(n + 'Hand', 'hand-' + n, { hits: HAND, anchors: { finger: [140, 110], thumb: [46, 190], nail: [142, 22], wrist: [144, 352] } }));
  still('mouthChild', 'mouth-child', { hits: { teeth: [{ p: [[56, 66], [214, 54], [372, 66], [360, 104], [214, 118], [70, 104]] }, { p: [[68, 112], [100, 116], [188, 140], [187, 184], [142, 176], [92, 144]] }, { p: [[226, 142], [330, 122], [362, 114], [340, 146], [300, 174], [226, 186]] }], lips: [{ p: [[4, 70], [110, 6], [214, 12], [318, 6], [424, 70], [330, 44], [214, 40], [98, 44]] }, { p: [[40, 130], [100, 180], [214, 196], [328, 180], [388, 130], [340, 220], [214, 256], [88, 220]] }], gap: [{ c: [207, 160], r: 30 }] }, anchors: { teeth: [214, 86], lips: [214, 226], gap: [207, 160] } });
  const print = C.footprint, W = print && print.px[0], H = print && print.px[1];
  // a footprint lying in the sand, turned another way each time: only the shapes say which end is which
  if (print) [['footprint', 0], ['footprintSide', 90], ['footprintDown', 160]].forEach(([view, deg]) => {
    const mid = [W / 2, H / 2], toe = spin([170, 78], deg, mid), heel = spin([158, 350], deg, mid);
    A.addView(view, { box: [W / 2 - 240, H / 2 - 240, 480, 480], draw: () => '<g transform="' + turn(deg, mid) + '">' + cut('footprint', W) + '</g>', hits: { toe: [{ c: toe, r: 74 }], heel: [{ c: heel, r: 60 }] }, anchors: { toe, heel } });
  });
  root.BodyClose = { of, MOVES, PULLS };
})(window);
