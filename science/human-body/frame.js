/* My Body – what holds me up and moves me (frame.js), for the Year 3 lessons on bones, joints and big muscles. The tools are moving.js.
   Pictures, and the numbers each is drawn from:
     'flop'         up (0 a soft heap, 1 standing), bones (1 the skeleton is beside me, 0 it is in me), lens (0 or 1) with lensX, lensY
     'skullCase'    shut (0 open, 1 closed round the brain), leaf (0 none, 0 to 1 it falls, 1 to 2 it slides off), helmet (0 above, 1 on)
     'ribCase'      shut, inside (0 what is in there is not shown). The heart and the lungs always work
     'tentUp'       poles (0 not shown, 1 shown through the cloth)
     'hingeDoor'    door (0 shut, 1 open)
     'dogBones'     a dog's skeleton, to find its skull and its ribs
     'boneMe'       me with my bones showing
   On the person from the side (BodyPerson.EXTRA): legBones (0 to 1: my leg's own bones), longBone (0 to 1: one long bone, with no knee),
     joint (0 far away, 1 in my knee), steps (0 or 1). Views 'legSide' (bones showing), 'stiffSide' (one long bone), 'climbSide' (on the stairs).
   Muscles (EXTRA.muscles, 0 or 1: they show): shoulderM, thighM, calfM, tummyM, bottomM, backM, chestM (0 long and thin, 1 short, fat and
     red). Views 'muscleMe' (from the front), 'muscleSide', 'muscleSquat', 'muscleMat' (lying down) and 'muscleStairs'. */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, M = root.BodyMoving, C = root.BodyCutouts || {}, PA = root.BodyPersonArt || {}, CUT = root.BodyParts || {};
  if (!A || !BP || !M || !PA.bones || !PA.side || !CUT.skeleton || !CUT.muscles || !C['side-leg-bones']) return;
  const { on01, lerp, tall, pic, mid, see, put, named, wrap, add, each, stay, wait, ready } = M, N = BP.numbers, mix = BP.mix, MOVES = BP.MOVES, PULLS = BP.PULLS;
  const img = (p, x, y, w, h, more) => '<image href="' + p.src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"' + (more || '') + '/>';
  const part = (view, id, half) => CUT[view].parts.find((p) => p.id === id && (!half || p.half === half));
  const SOFT = { chest: [250, 240], head: [250, 60] };

  /* ---------- no bones: a soft heap; the skeleton slides in, and I stand ---------- */
  const HEAP = { hipR: 78, hipL: 66, kneeR: -128, kneeL: -112, ankleR: 34, ankleL: 30, armR: 26, armL: 20, elbowR: -26, elbowL: 24, head: 30 };
  const skeleton = () => Object.values(PA.bones.parts).map((p) => img(p, p.x, p.y, p.w, p.h)).join('');
  function flop(set, who) {
    const id = M.id('flop'), kid = who === 'child', k = kid ? 2.08 : 1;
    return wrap('flopper', set, '<path d="M-40 893H880" stroke="#C9B48F" stroke-width="8" stroke-linecap="round"/><g transform="translate(' + (kid ? 60 : 0) + ' ' + (kid ? 16 : 0) + ') scale(' + k + ')">' + BP.svg(who || 'body') + '</g>' +
      (kid ? '' : '<g data-m="bones">' + skeleton() + '</g><clipPath id="' + id + '"><circle data-m="hole" r="74"/></clipPath><g data-m="lens"><g clip-path="url(#' + id + ')"><circle data-m="glass" r="74" fill="#F6E9D3"/>' + skeleton() + '</g><g data-m="ring"><path d="M50 50L104 104" stroke="#8A6A45" stroke-width="20" stroke-linecap="round"/><circle r="76" fill="none" stroke="#C9A66B" stroke-width="11"/><circle r="76" fill="none" stroke="#F4E6C6" stroke-width="3"/></g></g>'), ' data-who="' + (who || 'body') + '"');
  }
  const FAR = 455, ARMAT = [128, 330], LEGAT = [207, 640], AWAY = [470, 250];
  add('flopper', (g) => {
    const e = named(g), P = BP.of(g.querySelector('.person')), z = P.size, blank = Object.fromEntries(Object.keys(HEAP).map((k) => [k, 0]));
    const low = (o) => Math.max(P.point('footR', o)[1] + 24 * z, P.point('footL', o)[1] + 24 * z, P.point('kneeR', o)[1] + 44 * z, P.point('kneeL', o)[1] + 44 * z, P.point('tummy', o)[1] + 128 * z), base = P.point('footR', blank)[1] + 24 * z;
    const slide = (from, to) => ({ from, to, goal: 0.8, at: (v) => [250 + FAR * v, 300], hang: [1, -0.3], set: (v) => ({ bones: v, up: 1 - on01((v - 0.04) / 0.62) }), after: async (K) => { K.base = { bones: to, up: 1 - to }; return K.to({ bones: to, up: 1 - to }, 500); } });
    const lens = (a, b) => ({ from: 0, to: 1, goal: 0.8, at: (v) => [lerp(a[0], b[0], v) + 88, lerp(a[1], b[1], v) + 88], hang: [1, 0], set: (v) => ({ lens: 1, lensX: lerp(a[0], b[0], v), lensY: lerp(a[1], b[1], v) }), after: (K) => { K.base = Object.assign({}, K.base, { lens: 1, lensX: b[0], lensY: b[1] }); return K.to({ lensX: b[0], lensY: b[1] }, 300); } });
    return N(g, (a) => {
      const u = on01(a.up), o = Object.assign({}, blank, mix(HEAP, {}, u)); P.set(Object.assign({}, o, { y: 0 })); o.y = base - low(Object.assign({}, o, { y: 0, x: 0 })); P.set(o);
      if (!e.bones) return;
      const b = a.bones || 0; e.bones.setAttribute('transform', 'translate(' + FAR * b + ' 0)'); see(e.bones, a.shown || Math.min(b * 5, 1 - (a.hide || 0)));
      see(e.lens, a.lens); [e.hole, e.glass].forEach((c) => { c.setAttribute('cx', a.lensX || 0); c.setAttribute('cy', a.lensY || 0); }); put(e.ring, a.lensX || 0, a.lensY || 0);
    }, {
      flops: () => stay([[{ up: 0 }, 1700]]), stands: () => stay([[{ up: 1 }, 1400]]), skeletonComes: (still, K) => { K.base = { bones: 1, up: 0 }; return stay([[{ hide: 1, bones: 1 }, 10], [{ hide: 0 }, 900]]); }, lensComes: (still, K) => { K.base = { up: 1 }; return stay([[{ lensX: AWAY[0], lensY: AWAY[1] }, 10], [{ lens: 1 }, 500]]); }, lensAway: (still, K) => { K.base = { up: 1 }; return stay([[{ lens: 0 }, 400]]); },
      showBones: () => stay([[{ shown: 1 }, 700]]), wiggle: () => [[{ up: 0.9 }, 300], [{ up: 1 }, 300]],
    }, { point: (n) => P.point(n), PULLS: { bonesIn: slide(1, 0), bonesOut: slide(0, 1), lensArm: lens(AWAY, ARMAT), lensLeg: lens(ARMAT, LEGAT) } });
  });
  A.addView('flop', { box: [-60, -90, 960, 1010], hits: {}, anchors: Object.assign({ skeleton: [250 + FAR, 300] }, SOFT), draw: () => ready(flop({ up: 1, hide: 1 })) });
  A.addView('standsMe', { box: [-60, -20, 620, 935], hits: {}, anchors: SOFT, draw: () => ready(flop({ up: 1 })) });

  /* ---------- the skull closes round the brain ---------- */
  const SK = part('skeleton', 'skull'), JAW = part('skeleton', 'jaw'), K4 = 4.3, SX = (x) => 320 + (x - 250) * K4, SY = (y) => 210 + (y - 12) * K4, CUTY = 0.41;
  const bone = (p) => img(p, SX(p.x), SY(p.y), p.w * K4, p.h * K4);
  function skullCase(set) {
    const a = M.id('skull'), cut = SY(SK.y) + SK.h * K4 * CUTY, zig = Array.from({ length: 13 }, (_, i) => (90 + i * 40) + ' ' + (cut + (i % 2 ? 9 : -5))).join('L');
    return wrap('skull-case', set, '<clipPath id="' + a + 't"><path d="M90 -200H570V' + cut + 'L' + zig.split('L').reverse().join('L') + 'Z"/></clipPath><clipPath id="' + a + 'b"><path d="M' + zig + 'V900H90Z"/></clipPath>' +
      bone(JAW) + '<g data-m="brain">' + mid('brain', 324, cut - 44, 236) + '</g><g clip-path="url(#' + a + 'b)">' + bone(SK) + '</g><g data-m="dome"><g clip-path="url(#' + a + 't)">' + bone(SK) + '</g></g>' +
      '<g data-m="leaf"><path d="M-62 14C-40 -34 22 -44 66 -20C50 26 -10 44 -62 14Z" fill="#8BA765"/><path d="M-84 22Q-10 10 56 -16M-24 8L-14 -20M4 2L18 -26M-12 6L6 26M16 -4L34 10" fill="none" stroke="#5F7D43" stroke-width="5" stroke-linecap="round"/></g><g data-m="helmet">' + mid('helmet', 0, 0, 500) + '</g>');
  }
  const DOME = -150;
  add('skull-case', (g) => {
    const e = named(g), top = SY(SK.y);
    const leafAt = (v) => (v <= 1 ? [lerp(520, 330, v) + 26 * Math.sin(v * 9) * (1 - v), lerp(60, top - 14, v)] : [330 + 300 * (v - 1) + 20 * (v - 1), top - 14 + 560 * (v - 1) * (v - 1)]);
    return N(g, (a) => {
      put(e.dome, 0, DOME * (1 - on01(a.shut))); see(e.dome, 1 - 0.16 * on01(a.shut) * (a.helmet == null ? 1 : 0));
      const l = a.leaf || 0, p = leafAt(l); put(e.leaf, p[0], p[1], 1, l <= 1 ? 14 * Math.sin(l * 9) : 60 * (l - 1)); see(e.leaf, l && l < 1.98 ? (2 - l) * 4 : 0);
      see(e.helmet, a.helmet == null ? 0 : 1); put(e.helmet, 322, lerp(-150, 392, a.helmet || 0));
    }, {
      leafComes: () => stay([[{ leaf: 0.02 }, 10]]), helmetOn: () => stay([[{ helmet: 0 }, 10], [{ helmet: 1 }, 1200]]), helmetWaits: () => stay([[{ helmet: 0 }, 10]]),
    }, { point: () => [320, 260], PULLS: {
      shutSkull: { from: 0, to: 1, goal: 0.8, at: (v) => [320, top + 30 + DOME * (1 - v)], hang: [1.6, 0], set: (v) => ({ shut: v }), after: (K) => { K.base = { shut: 1 }; return K.to({ shut: 1 }, 220).then(() => { if (root.BodyFeel) BodyFeel.snap(); return true; }); } },
      leafDown: { from: 0.02, to: 1, goal: 0.85, at: leafAt, hang: [1.1, -0.4], set: (v) => ({ leaf: v }), after: async (K) => await K.to({ leaf: 1 }, 250) && await K.to({ leaf: 1 }, 700) && K.to({ leaf: 2 }, 1300, (t) => t * t) },
    } });
  });
  const SB = [40, -40, 560, 820];
  A.addView('skullCase', { box: SB, hits: {}, anchors: {}, draw: () => ready(skullCase({})) }); A.addView('skullShut', { box: SB, hits: {}, anchors: {}, draw: () => ready(skullCase({ shut: 1 })) });
  A.addWhere('skullCase skullShut', [250, 70], 74);

  /* ---------- the ribs close round the heart and the lungs, which go on working ---------- */
  const RX = (x) => 400 + (x - 250) * 3.1, RY = (y) => 60 + (y - 182) * 3.1, rib = (id, h) => { const p = part('skeleton', id, h); return img(p, RX(p.x), RY(p.y), p.w * 3.1, p.h * 3.1); };
  const ribCase = (set) => { const id = M.id('spine'); return wrap('rib-case', set, '<clipPath id="' + id + '"><rect x="200" y="20" width="400" height="620"/></clipPath><g clip-path="url(#' + id + ')">' + rib('backbone') + '</g><g data-m="organs"><g data-m="lungs">' + mid('lungs', 0, 0, 380) + '</g><g data-m="heart">' + mid('heart', 0, 0, 118) + '</g></g><g data-m="L">' + rib('ribs', -1) + '</g><g data-m="R">' + rib('ribs', 1) + '</g><g data-m="breast">' + rib('sternum') + '</g>'); };
  add('rib-case', (g) => {
    const e = named(g), quiet = !!g.closest('#figure'); let beat = 0, air = 0, n = 0;
    const draw = (a) => {
      const s = 1 - on01(a.shut), b = beat < 0.2 ? Math.sin(beat / 0.2 * Math.PI) : 0; e.L.setAttribute('transform', 'translate(' + -170 * s + ' 0)'); e.R.setAttribute('transform', 'translate(' + 170 * s + ' 0)'); see(e.breast, 1 - s * 2);
      see(e.organs, a.inside == null ? 1 : a.inside); put(e.lungs, 400, 316, 1 + 0.035 * Math.sin(2 * Math.PI * air)); put(e.heart, 414, 360, 1 + 0.13 * b);
    };
    const K = N(g, draw, { reveal: () => stay([[{ inside: 1 }, 900]]) },
    { point: () => [400, 300], PULLS: { shutRibs: { from: 0, to: 1, goal: 0.8, at: (v) => [600 + 170 * (1 - v), 330], hang: [1.1, 0.2], set: (v) => ({ shut: v }), after: (Q) => { Q.base = { shut: 1 }; return Q.to({ shut: 1 }, 220).then(() => { if (root.BodyFeel) BodyFeel.snap(); return true; }); } } } });
    each(g, (dt) => { const was = beat; beat = (beat + dt / 1.05) % 1; if (!BP.lessMotion()) air = (air + dt / 3.6) % 1; if (beat < was && !quiet && n++ < 14) M.sound('heartbeat', 0.35); draw(K.a); });   // (set would stop a move that is on its way)
    return K;
  });
  const RB = [-62, 0, 924, 660];
  A.addView('ribCase', { box: RB, hits: {}, anchors: {}, draw: () => ready(ribCase({})) }); A.addView('ribShut', { box: RB, hits: {}, anchors: {}, draw: () => ready(ribCase({ shut: 1, inside: 0 })) });
  A.addWhere('ribCase ribShut', [250, 270], 104);

  /* ---------- a tent and an umbrella: something hard holds up something soft; a door on its hinge ---------- */
  const tentIn = (set) => wrap('tent-up', set, '<path d="M10 392H520" stroke="#C9B48F" stroke-width="8" stroke-linecap="round"/><g data-m="cloth">' + pic('tent', 22, 26, 486) + '</g><g data-m="poles">' + pic('tent-poles', 35.5, 26, 459) + '</g>');
  add('tent-up', (g) => { const e = named(g); return N(g, (a) => { see(e.cloth, 1 - 0.62 * on01(a.poles)); see(e.poles, a.poles); }, { showPoles: () => stay([[{ poles: 1 }, 900]]) }, { point: () => [265, 40] }); });
  A.addView('tentUp', { box: [0, 0, 530, 420], hits: {}, anchors: {}, draw: () => ready(tentIn({})) }); A.addView('tentPoles', { box: [0, 0, 530, 420], hits: {}, anchors: {}, draw: () => ready(tentIn({ poles: 1 })) });
  const RODS = [[-170, 96], [-88, 104], [0, 108], [88, 104], [170, 96]], canopy = 'M-190 100C-178 -26 -84 -92 0 -92S178 -26 190 100Q152 74 118 104Q60 74 0 108Q-60 74 -118 104Q-152 74 -190 100Z';
  const umbrella = (cloth, rods) => '<g transform="translate(210 118)"><path d="M0 -108V240q0 34 32 34t32 -30" fill="none" stroke="#C9A66B" stroke-width="13" stroke-linecap="round"/>' + (cloth ? '<path d="' + canopy + '" fill="#C8503F" fill-opacity="' + cloth + '" stroke="#A93E31" stroke-width="4" stroke-linejoin="round"/>' : '') +
    (rods ? RODS.map(([x, y]) => '<path d="M0 -90Q' + x * 0.8 + ' -78 ' + x + ' ' + y + '" fill="none" stroke="#7E8B92" stroke-width="9" stroke-linecap="round"/>').join('') : '') + '</g>';
  A.addView('umbrellaUp', { box: [0, 0, 420, 420], hits: {}, anchors: {}, draw: () => ready(wrap('brolly', {}, '<g data-m="on">' + umbrella(1) + '</g><g data-m="rods">' + umbrella(0.3, 1) + '</g>')) });
  add('brolly', (g) => { const e = named(g); return N(g, (a) => { see(e.on, 1 - on01(a.rods)); see(e.rods, a.rods); }, { showRods: () => stay([[{ rods: 1 }, 900]]) }, { point: () => [210, 30] }); });
  add('hinge-door', (g) => { const e = named(g); return N(g, (a) => { const k = Math.cos(on01(a.door) * 1.15), y = 60 * Math.sin(on01(a.door) * 1.15); e.leaf.setAttribute('d', 'M120 60L' + (120 + 300 * k) + ' ' + (60 - y) + 'V' + (620 + y) + 'L120 620Z'); e.knob.setAttribute('cx', 120 + 262 * k); }, { swings: (still) => (still ? [[{ door: 1 }, 200]] : [[{ door: 1 }, 1100], [{ door: 0 }, 1100], [{ door: 1 }, 1100]]) }, { point: () => [300, 300] }); });
  A.addView('hingeDoor', { box: [0, 0, 560, 680], hits: {}, anchors: {}, draw: () => ready(wrap('hinge-door', {}, '<path d="M100 640V40H440V640" fill="#E9DDC3" stroke="#B08B5C" stroke-width="22" stroke-linejoin="round"/><path data-m="leaf" fill="#D2AE7E" stroke="#B08B5C" stroke-width="4" stroke-linejoin="round"/><circle data-m="knob" cy="350" r="13" fill="#8A6A45" stroke="#F0E0BE" stroke-width="3"/>' + [170, 510].map((y) => mid('door-hinge', 120, y, 96)).join(''))) });
  A.addView('dogBones', { box: [-10, -10, 354, 296], draw: () => '<g data-bright="all">' + pic('dog-bones', 0, 0, 334) + '</g>',
    hits: { skull: [{ p: [[4, 26], [34, 2], [74, 4], [92, 28], [86, 54], [60, 60], [22, 52]] }], ribs: [{ p: [[128, 92], [218, 84], [236, 104], [220, 142], [180, 158], [138, 156], [122, 128]] }], legBones: [{ p: [[238, 150], [292, 128], [300, 180], [296, 258], [262, 262], [252, 206]] }] },
    anchors: { skull: [48, 30], ribs: [178, 122], legBones: [276, 200] } });
  const bb = A.box('front'); A.addView('boneMe', { box: bb, hits: A.hits('skeleton'), anchors: SOFT, draw: () => BP.svg('body', ['skin', 'bones']) });

  /* ---------- on the person from the side: my leg's bones, one long bone, and the joint ---------- */
  const LB = { w: 138, y: 412, x: 139 }, LH = tall('side-leg-bones', LB.w);
  BP.EXTRA.legBones = (k, o) => {
    const K = o.keep, kn = o.part('lowerLegR').at;
    if (!K.a) {
      const id = M.id('leg'), im = pic('side-leg-bones', LB.x, LB.y, LB.w), cut = (n, y, h) => '<clipPath id="' + id + n + '"><rect x="60" y="' + y + '" width="320" height="' + h + '"/></clipPath><g clip-path="url(#' + id + n + ')">' + im + '</g>';
      K.a = [['upperLegR', cut('u', 380, kn[1] - 380 + 2)], ['lowerLegR', cut('l', kn[1] - 2, 212)], ['footR', cut('f', kn[1] + 208, 90)]].map(([p, h]) => { const e = o.node('g', {}, h); o.piece[p].appendChild(e); return e; });
    }
    K.a.forEach((e) => see(e, k));
  };
  BP.EXTRA.longBone = (k, o) => {
    const K = o.keep, h = o.part('upperLegR').at, f = o.part('footR').at;
    if (!K.e) { K.e = o.node('g', {}, '<path d="M' + (h[0] - 16) + ' ' + (h[1] - 22) + 'a19 19 0 0 1 32 4 19 19 0 0 1 2 30L' + (f[0] + 28) + ' ' + (f[1] - 34) + 'a17 17 0 0 1 4 30 17 17 0 0 1 -30 6 17 17 0 0 1 -22 -30L' + (h[0] - 18) + ' ' + (h[1] + 12) + 'a19 19 0 0 1 2 -34Z" fill="#F0E2C6" stroke="#CDB68C" stroke-width="4" stroke-linejoin="round"/>'); o.piece.footR.appendChild(K.e); }   // (the foot is drawn last, and this leg never bends)
    see(K.e, k);
  };
  BP.EXTRA.joint = (k, o) => {
    const K = o.keep, n = o.part('lowerLegR').at;
    if (!K.e) { K.e = o.node('g', {}, '<circle r="34" fill="#FFF6E0" fill-opacity=".55" stroke="#D9921A" stroke-width="9"/><circle r="11" fill="#D9921A"/>'); o.g.querySelector('[data-things="front"]').appendChild(K.e); }
    put(K.e, n[0] + 240 * (1 - k), n[1] - 60 * (1 - k)); see(K.e, o.a.jointOn);
  };
  const FIT = { x: 330, w: 300 };
  BP.EXTRA.steps = (k, o) => {
    const K = o.keep; if (!K.e) { K.e = o.node('g', {}, pic('stairs', 176, 890 - tall('stairs', 420), 420)); o.g.querySelector('[data-things="back"]').appendChild(K.e); }
    see(K.e, k);
  };
  // the edge of a heavy door, which my hands push
  BP.EXTRA.door = (k, o) => { const K = o.keep; if (!K.e) { K.e = o.node('g', {}, '<path d="M0 150H26V884H0Z" fill="#D2AE7E" stroke="#B08B5C" stroke-width="5" stroke-linejoin="round"/><circle cx="-8" cy="500" r="13" fill="#8A6A45"/>'); o.g.querySelector('[data-things="back"]').appendChild(K.e); } put(K.e, 438 + (o.a.doorX || 0), 0); see(K.e, k); };
  Object.assign(PULLS, {
    // one long bone: the heel hardly moves, and all of me tips a little
    stiffHeel: { from: 0, to: 1, goal: 0.5, point: 'footR', hang: [-1.1, -0.6], set: (v) => ({ longBone: 1, hipR: -13 * v, lean: 7 * v, armR: 10 * v, armL: 16 * v }), after: async (P) => { P.base = { longBone: 1 }; await P.to({ hipR: -15, lean: 8 }, 200); return P.rest(700); } },
    jointIn: (P) => ({ from: 0, to: 1, goal: 0.8, hang: [0.9, -0.7], at: (v) => { const n = P.point('kneeR'); return [n[0] + 240 * (1 - v), n[1] - 60 * (1 - v)]; }, set: (v) => ({ longBone: 1, joint: v, jointOn: 1 }), after: async (Q) => { await Q.to({ joint: 1 }, 200); if (root.BodyFeel) BodyFeel.snap(); Q.base = { legBones: 1, joint: 1 }; return Q.to({ longBone: 0, legBones: 1, jointOn: 0 }, 1300); } }),
    liftLeg: { from: 0, to: 74, goal: 44, point: 'kneeR', hang: [1, -0.6], set: (v) => ({ hipR: v, kneeR: -v * 0.35, legBones: 1 }) },
  });
  Object.assign(MOVES, {
    jointWaits: () => stay([[{ jointOn: 1, joint: 0 }, 500]]),
    bendKnee: (still) => MOVES.knees(still, { side: 1 }).slice(0, 3), bendElbow: (still) => MOVES.elbows(still, { side: 1 }).slice(0, 3),
    hipLifts: () => [[{ hipR: 68, kneeR: -24 }, 800], [{ hipR: 68 }, 500]],
    armRound: (still) => (still ? [[{ armR: 100 }, 200]] : [[{ armR: 360 }, 2200], [{ armR: 0 }, 1]]),
    // up one step: the front leg is on it, and then straightens
    stepUp: () => [[{ hipR: 58, kneeR: -74, ankleR: 14, armL: 24, armR: -18, elbowL: 20 }, 800], [{ hipR: 58 }, 300], [{ hipR: 12, kneeR: -14, ankleR: 2, hipL: -10, x: 74, y: -72, lean: 6, bottomM: 1, thighM: 1 }, 1100], [{ y: -72 }, 700]],
  });
  const S = A.hits('side'), SA = Object.fromEntries(Object.keys(S).map((id) => [id, A.anchor('side', id)]));
  // (all of me stays bright in a question: the joint or the muscle is found on the whole of me)
  const lit = (h) => '<g data-bright="all">' + h + '</g>';
  const JH = { shoulder: S.shoulder, elbow: S.elbow, knee: S.knee, hip: [{ c: [208, 452], r: 36 }] }, JA = Object.assign({}, SA, { hip: [208, 452] });
  A.addView('legSide', { box: [-60, 0, 560, 900], hits: JH, anchors: JA, draw: () => lit(BP.svg('side', null, { legBones: 1 })) });
  A.addView('stiffSide', { box: [-60, 0, 560, 900], hits: JH, anchors: JA, draw: () => lit(BP.svg('side', null, { longBone: 1 })) });
  A.addView('climbSide', { box: [-60, -84, 680, 986], hits: JH, anchors: JA, draw: () => lit(BP.svg('side', null, { steps: 1, legBones: 1 })) });

  /* ---------- my big muscles: long and thin, or short, fat and red ----------
     [the picture's own piece, the side it is on, the person's piece it lies on, middle, width, height, turned] */
  const FELT = { shoulderM: ['muscles', 'shoulderMuscle', 1], chestM: ['muscles', 'chestMuscle', 1], tummyM: ['muscles', 'tummyMuscles', 0], thighM: ['muscles', 'thighMuscle', 1], calfM: ['musclesBack', 'calfMuscle', 1], bottomM: ['musclesBack', 'bottomMuscle', 1], backM: ['musclesBack', 'backMuscles', 1] };
  const ON_SIDE = [['shoulderM', 'upperArmR', 196, 240, 58, 92, 0], ['chestM', 'body', 246, 250, 44, 92, 0], ['tummyM', 'body', 244, 356, 40, 142, 0], ['backM', 'body', 158, 290, 42, 178, 0], ['bottomM', 'upperLegR', 168, 470, 60, 88, 0], ['thighM', 'upperLegR', 224, 552, 58, 168, 0], ['calfM', 'lowerLegR', 172, 706, 44, 134, 0]];
  const box = (p) => [p.x + p.w / 2, p.y + p.h / 2, p.w, p.h], of = (n, h) => part(FELT[n][0], FELT[n][1], FELT[n][2] ? h : 0);
  const ON_FRONT = [['chestM', 'body', -1], ['chestM', 'body', 1], ['tummyM', 'body', 0], ['thighM', 'upperLegR', -1], ['thighM', 'upperLegL', 1], ['shoulderM', 'upperArmR', -1], ['shoulderM', 'upperArmL', 1]].map(([n, p, h]) => [n, p, ...box(of(n, h)), 0, h]);
  const drawn = (P) => Math.max(0, Math.min(1, P || 0));
  BP.EXTRA.muscles = (k, o) => {
    const K = o.keep;
    if (!K.list) K.list = (o.who.side ? ON_SIDE : ON_FRONT).map(([n, p, x, y, w, h, r, half]) => { const q = of(n, half || 1), e = o.node('g', {}, '<g transform="scale(' + w / q.w + ' ' + h / q.h + ')">' + img(q, -q.w / 2, -q.h / 2, q.w, q.h) + '</g>'); o.piece[p].appendChild(e); return { n, x, y, r, e, half }; });
    K.list.forEach(({ n, x, y, r, e, half }) => { const v = n === 'shoulderM' && half === 1 ? 0 : drawn(o.a[n]);   // (only the arm that lifts has its shoulder muscle at work)
      see(e, k); put(e, x, y, [1 + 0.42 * v, 1 - 0.2 * v], r); e.style.filter = 'saturate(' + (0.5 + 0.75 * v).toFixed(2) + ') brightness(' + (1.16 - 0.14 * v).toFixed(2) + ')'; });
  };
  const SHOW = { muscles: 1 }, tip = (v) => { const p = 34 * v * Math.PI / 180; return { ankleR: -34 * v, ankleL: -34 * v, y: -74 * Math.sin(p), x: 12 * v, calfM: v }; };
  const SQ = { hipR: 88, hipL: 88, kneeR: -112, kneeL: -112, ankleR: 24, ankleL: 24, lean: 28, armR: 22, armL: 22, elbowR: 30, elbowL: 30 };
  const LIE = { hipR: 126, hipL: 118, kneeR: -78, kneeL: -84, lean: -88, armR: 4, armL: 4, y: 386 }, SAT = { hipR: 126, hipL: 118, kneeR: -78, kneeL: -84, lean: -2, armR: 72, armL: 72, elbowR: 10, elbowL: 10, y: 386, tummyM: 1 };
  Object.assign(PULLS, {
    armOut: { from: 0, to: 92, goal: 52, point: 'handR', hang: [-0.2, 2], set: (v) => ({ muscles: 1, armR: v, shoulderM: v / 80 }) },
    upFromSquat: (P) => { const low = P.ground(SQ); return { from: 0, to: 1, goal: 0.75, point: 'headTop', hang: [1.3, 0.2], set: (v) => Object.assign(P.ground(mix(SQ, {}, v)), { muscles: 1, thighM: v }), start: 0, after: async (Q) => { Q.base = { muscles: 1 }; await Q.to(Object.assign(Object.fromEntries(Object.keys(low).map((n) => [n, 0])), { thighM: 1 }), 300); return wait(600).then(() => true); } }; },
    toTiptoe: { from: 0, to: 1, goal: 0.7, point: 'headTop', hang: [1.3, 0.2], set: (v) => Object.assign({ muscles: 1 }, tip(v)), after: (P) => P.to(tip(1), 250).then(() => wait(900)).then(() => true) },
    sitUp: { from: 0, to: 1, goal: 0.75, point: 'headTop', hang: [0.4, 1.3], set: (v) => Object.assign({ muscles: 1 }, mix(LIE, SAT, v)), after: (P) => { P.base = Object.assign({ muscles: 1 }, SAT); return P.to(SAT, 300); } },
  });
  Object.assign(MOVES, {
    armSide: () => [[{ armR: 88, shoulderM: 1 }, 900], [{ armR: 88 }, 900]], tiptoe: () => [[tip(1), 800], [tip(1), 1300]],
    squatUp: (still, P) => { P.base = SHOW; const low = P.ground(SQ); return [[Object.assign(Object.fromEntries(Object.keys(low).map((n) => [n, 0])), { thighM: 1 }), 1300], [{ thighM: 1 }, 900]]; },
    sitsUp: (still, P) => { P.base = Object.assign({}, SHOW, SAT); return stay([[SAT, 1500]]); },
    pushes: () => [[{ door: 1 }, 400], [{ armR: 62, armL: 62, elbowR: 44, elbowL: 44, lean: 2 }, 600], [{ armR: 84, armL: 84, elbowR: 6, elbowL: 6, lean: 12, chestM: 1, doorX: 70 }, 1100], [{ chestM: 1 }, 1100]],
    upStraight: () => [[{ lean: 26, head: 10 }, 700], [{ lean: 0, head: 0, backM: 1 }, 900], [{ backM: 1 }, 900]],
  });
  const mh = (list) => Object.fromEntries(list.map(([n, , x, y, w, h]) => [FELT[n][1], [{ p: [[x, y - h / 2], [x + w / 2, y - h * 0.25], [x + w / 2, y + h * 0.25], [x, y + h / 2], [x - w / 2, y + h * 0.25], [x - w / 2, y - h * 0.25]] }]])), ma = (list) => Object.fromEntries(list.map(([n, , x, y]) => [FELT[n][1], [x, y]]));
  const sideHits = mh(ON_SIDE), sideAt = Object.assign({ head: [222, 30] }, ma(ON_SIDE)), view = (n, b, set, hits, at) => A.addView(n, { box: b, hits, anchors: at, draw: () => lit(BP.svg('side', null, Object.assign({}, SHOW, set))) });
  view('muscleSide', [-60, -56, 560, 960], {}, sideHits, sideAt);
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g'); probe.innerHTML = BP.svg('side'); const Q = BP.of(probe.firstChild), sq = Q.ground(SQ);
  // where a muscle is when I sit low, or lie down: its tap area moves with the piece it lies on
  function posed(set) {
    const T = BP.places(PA.side, set), at = (p, x, y) => { const m = T[p]; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }, hits = {}, an = {};
    ON_SIDE.forEach(([n, p, x, y]) => { hits[FELT[n][1]] = sideHits[FELT[n][1]].map((s) => ({ p: s.p.map((q) => at(p, ...q)) })); an[FELT[n][1]] = at(p, x, y); });
    an.head = at('head', 222, 60); return [hits, an];
  }
  view('muscleSquat', [-60, -56, 560, 960], sq, ...posed(sq));
  view('muscleMat', [-300, 330, 900, 640], LIE, ...posed(LIE));
  view('tipSide', [-60, -56, 560, 960], Object.assign(tip(1), { muscles: 0 }), sideHits, sideAt);
  { const kid = A.box('kid'); A.addView('kidReach', { box: [kid[0] - 20, kid[1] - 40, kid[2] + 40, kid[3] + 40], hits: {}, anchors: {}, draw: () => BP.svg('child', null, { armR: 150, armL: 14 }) }); }
  A.addView('muscleStairs', { box: [-60, -84, 680, 986], hits: sideHits, anchors: sideAt, draw: () => lit(BP.svg('side', null, { muscles: 1, steps: 1 })) });
  const frontAt = Object.assign({}, Object.fromEntries(Object.keys(A.hits('muscles')).map((id) => [id, A.anchor('muscles', id)])), { head: [288, 40], hand: A.anchor('front', 'hand') });
  A.addView('muscleMe', { box: bb, hits: A.hits('muscles'), anchors: frontAt, draw: () => lit(BP.svg('body', null, SHOW)) });

  // Whole-body labels only. Keep the separate pieces for placement and individual muscle lights.
  const boneHits = A.hits('skeleton');
  BP.softView('boneMe', 'body', {
    box: bb, hits: boneHits, layers: ['skin', 'bones'],
    anchors: Object.fromEntries(Object.keys(boneHits).map(id => [id, A.anchor('skeleton', id)])),
    arms: ['shoulder', 'humerus', 'upperArmBone', 'elbow', 'forearm', 'forearmBones', 'handBones'],
  });
  BP.softView('muscleMe', 'body', {
    box: bb, hits: A.hits('muscles'), anchors: frontAt, layers: ['skin', 'muscles'],
    arms: ['shoulderMuscle', 'biceps', 'forearmMuscles', 'hand'],
  });

  /* ---------- answer cards ---------- */
  const P = A.props = A.props || {}, still = ready;
  const card = (w, h, x, y, inner) => [w, h, '<svg x="0" y="0" width="' + w + '" height="' + h + '" viewBox="' + [x, y, w, h].join(' ') + '">' + inner + '</svg>'];
  P['me-stands'] = card(700, 930, -100, -20, still(flop({ up: 1 }))); P['me-flops'] = card(700, 930, -100, -20, still(flop({ up: 0 })));
  P['kid-stands'] = card(700, 930, -100, -20, still(flop({ up: 1 }, 'child'))); P['kid-flops'] = card(700, 930, -100, -20, still(flop({ up: 0 }, 'child')));
  const skel = (legs) => card(420, 900, 40, 8, '<g opacity=".9">' + BP.svg('body') + '</g>' + Object.entries(PA.bones.parts).filter(([n]) => !legs || /Leg|foot/.test(n)).map(([, p]) => img(p, p.x, p.y, p.w, p.h)).join(''));
  P['bones-all'] = skel(false); P['bones-legs'] = skel(true); P['my-bones'] = card(420, 900, 40, 8, skeleton());
  P['tent-cloth'] = [260, 220, '<path d="M24 62Q74 30 128 52T238 44Q246 116 228 186Q172 206 126 188T30 190Q12 126 24 62Z" fill="#8FA36A" stroke="#6F8551" stroke-width="5" stroke-linejoin="round"/><path d="M62 70Q80 126 64 176M128 66Q144 124 130 176M190 62Q202 118 188 176" fill="none" stroke="#7B9059" stroke-width="7" stroke-linecap="round"/>'];
  P['red-cloth'] = [260, 220, P['tent-cloth'][2].replace(/#8FA36A/, '#C8503F').replace(/#6F8551|#7B9059/g, '#A93E31')];
  P['metal-rods'] = [420, 260, '<g transform="translate(0 6)">' + umbrella(0, 1).replace(/<path d="M0 -108V240[^>]*>/, '') + '</g>'];
  // the two bones that meet at the knee, with a pencil ring where they meet, or half way along one
  const legAt = (y) => card(290, 400, -130, 130, pic('side-leg-bones', -60, 0, 242) + '<circle cx="' + (y > 400 ? 16 : 2) + '" cy="' + y + '" r="58" fill="none" stroke="#C98A2E" stroke-width="11"/>');
  P['heart-lungs'] = [400, 340, mid('lungs', 200, 160, 360) + mid('heart', 214, 200, 116)];
  P['ring-joint'] = legAt(410); P['ring-bone'] = legAt(225);
  ['shoulderMuscle', 'tummyMuscles', 'thighMuscle', 'calfMuscle', 'chestMuscle', 'bottomMuscle'].forEach((id) => { const where = { shoulderMuscle: [90, 130, 160, 190], tummyMuscles: [150, 260, 200, 220], thighMuscle: [140, 440, 200, 220], calfMuscle: [150, 620, 200, 220], chestMuscle: [150, 160, 200, 170], bottomMuscle: [150, 390, 200, 160] }[id];
    P['card-' + id] = card(where[2], where[3], where[0], where[1], (/calf|bottom/.test(id) ? A.svg('musclesBack', { tone: 0 }) : A.svg('muscles', { tone: 0 })).replace(/<svg [^>]*>/, '').replace(/<\/svg>\s*$/, '')); });
})(window);
