/* My Body – the bones and muscles pictures (frame-art.js). Added to BodyArt with BodyArt.addView.

   'skeleton'     the same body (front view, faded) with the skeleton drawn inside it, science-book style.
                  Each bone is its own <g class="organ" data-organ="id">, so a puzzle can take it out ('place').
   'muscles'      the body from the front with the big muscles you can feel (shoulder, chest, biceps, tummy, thigh, shin).
   'musclesBack'  the body from behind (back muscles, triceps, bottom, back of the thigh, calf).
   'arm'          a close-up of one arm from the side, straight: the bones, the biceps on top, the triceps underneath,
                  the tendons that join them to the bones, and the elbow (a hinge joint).
   'armBent'      the same arm, bent: the biceps is now short and fat, the triceps long and thin.
   Coordinates for the body views are the body's own (500 x 920, centre x = 250). In the front view the body's
   left is on the viewer's right. In the back view the body's left is on the viewer's left. */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit, smooth = K.smooth;
  const mirror = (pts) => pts.map(([x, y]) => [500 - x, y]);
  const BONE = '#f3ebdb', BONE_LINE = '#a8946f', BONE_SHADE = '#e2d5bb', HOLE = '#6b5a47';
  const MUS = '#c8655d', MUS_LINE = '#8a3b35', MUS_LIGHT = '#e08b80';

  const organ = (id, inner) => '<g class="organ" data-organ="' + id + '">' + inner + '</g>';
  const pathOf = (pts, fill, line, w) => '<path d="' + smooth(pts, true) + '" fill="' + fill + '" stroke="' + line + '" stroke-width="' + (w || 2.2) + '" stroke-linejoin="round"/>';
  // A long bone: a rod with rounded knobbly ends (drawn outline first, then the bone on top).
  function rod(a, b, w) {
    const r = w * 0.78;
    return '<g>' + K.seg(a, b, w + 3.6, BONE_LINE) + '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + (r + 1.8) + '" fill="' + BONE_LINE + '"/>' +
      '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + (r + 1.8) + '" fill="' + BONE_LINE + '"/>' +
      K.seg(a, b, w, BONE) + '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + r + '" fill="' + BONE + '"/>' +
      '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + r + '" fill="' + BONE + '"/></g>';
  }
  // draw for the viewer's right (1) and left (-1), each in its own group: one arm can bend, one bone can lift out
  const side = (s, inner) => '<g data-half="' + s + '">' + inner + '</g>';
  const both = (fn) => side(1, fn(1)) + side(-1, fn(-1));
  const mx = (s, x) => s > 0 ? x : 500 - x;                // mirror an x for side s
  const mp = (s, pts) => s > 0 ? pts : mirror(pts);
  // The faded body every inside picture sits in.
  function fadedBody(T, back) {
    return K.bodySkin(T, back) + (back ? '' : K.face(T)) + '<rect x="0" y="0" width="500" height="920" fill="#F6F0E4" opacity="0.66"/>';
  }

  /* ======================================================================
     THE SKELETON (front)
     ====================================================================== */
  const RIB_R = [40, 54, 63, 69, 73, 75, 74, 71, 66, 60];
  function ribPts(i, s) {
    const y = 192 + i * 12.5, r = RIB_R[i], d = 18 + i * 1.5, x0 = i < 7 ? 257 : 262;
    return mp(s, [[x0, y + (i < 7 ? 0 : 10)], [250 + r * 0.55, y - 1 + (i < 7 ? 0 : 6)], [250 + r * 0.92, y + d * 0.45], [250 + r, y + d], [250 + r * 0.93, y + d + 12]]);
  }
  function skull() {
    const cran = [[250, 26], [280, 31], [296, 54], [298, 84], [291, 103], [279, 112], [270, 120], [262, 123], [238, 123], [230, 120], [221, 112], [209, 103], [202, 84], [204, 54], [220, 31]];
    let s = pathOf(cran, BONE, BONE_LINE, 2.6);
    s += '<ellipse cx="233" cy="86" rx="12.5" ry="11" fill="' + HOLE + '" opacity="0.8"/><ellipse cx="267" cy="86" rx="12.5" ry="11" fill="' + HOLE + '" opacity="0.8"/>';
    s += '<path d="M250,97 L243.5,112 L256.5,112 Z" fill="' + HOLE + '" opacity="0.75"/>';
    s += K.line([[212, 100], [222, 104], [232, 103]], 1.6, BONE_LINE) + K.line([[288, 100], [278, 104], [268, 103]], 1.6, BONE_LINE);
    for (let x = 238; x <= 262; x += 6) s += '<rect x="' + (x - 2.4) + '" y="115" width="4.8" height="8" rx="1.5" fill="#fffdf7" stroke="' + BONE_LINE + '" stroke-width="0.9"/>';
    return s;
  }
  function jaw() {
    let s = pathOf([[213, 106], [222, 116], [234, 124], [266, 124], [278, 116], [287, 106], [285, 124], [273, 139], [250, 147], [227, 139], [215, 124]], BONE, BONE_LINE, 2.4);
    for (let x = 238; x <= 262; x += 6) s += '<rect x="' + (x - 2.4) + '" y="124" width="4.8" height="7" rx="1.5" fill="#fffdf7" stroke="' + BONE_LINE + '" stroke-width="0.9"/>';
    return s;
  }
  function backbone() {
    let s = '';
    for (let i = 0; i < 4; i++) s += '<rect x="243" y="' + (130 + i * 11) + '" width="14" height="8" rx="3" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.6"/>';
    for (let y = 178; y < 470; y += 13) {
      const w = y < 330 ? 18 : 24;
      s += '<rect x="' + (250 - w / 2) + '" y="' + y + '" width="' + w + '" height="10" rx="3.5" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.6"/>';
    }
    return s;
  }
  const sternum = () => pathOf([[250, 184], [258, 190], [257, 250], [254, 288], [250, 294], [246, 288], [243, 250], [242, 190]], BONE, BONE_LINE, 2);
  const ribs = () => {
    let s = '';
    for (let i = 0; i < 10; i++) [1, -1].forEach((side) => { s += K.line(ribPts(i, side), 7.6, BONE_LINE) + K.line(ribPts(i, side), 5, BONE); });
    return s;
  };
  const clavicle = () => both((s) => K.line(mp(s, [[256, 183], [280, 176], [304, 183], [330, 180]]), 9.6, BONE_LINE) + K.line(mp(s, [[256, 183], [280, 176], [304, 183], [330, 180]]), 6.4, BONE));
  const scapula = () => both((s) => pathOf(mp(s, [[300, 188], [334, 190], [329, 214], [313, 262], [302, 228]]), BONE_SHADE, BONE_LINE, 1.8));
  const humerus = () => both((s) => rod([mx(s, 336), 200], [mx(s, 360), 344], 12));
  const forearm = () => both((s) => rod([mx(s, 357), 360], [mx(s, 378), 466], 6.5) + rod([mx(s, 366), 358], [mx(s, 390), 462], 6));
  function handBones() {
    return both((s) => {
      let h = '';
      [[380, 474], [388, 472], [384, 481], [392, 480], [376, 482]].forEach(([x, y]) => { h += '<circle cx="' + mx(s, x) + '" cy="' + y + '" r="4.6" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.2"/>'; });
      const rays = [[[386, 486], [397, 513], [399, 532], [400, 545], [400, 556]], [[382, 488], [389, 516], [390, 537], [390, 552], [390, 563]],
        [[378, 488], [380, 516], [380, 535], [379, 548], [379, 558]], [[374, 486], [371, 513], [369, 530], [368, 540], [368, 547]],
        [[390, 484], [400, 492], [408, 508], [415, 524]]];
      rays.forEach((r) => { for (let i = 0; i < r.length - 1; i++) h += K.seg([mx(s, r[i][0]), r[i][1]], [mx(s, r[i + 1][0]), r[i + 1][1] - 1.5], 5.2, BONE_LINE) + K.seg([mx(s, r[i][0]), r[i][1]], [mx(s, r[i + 1][0]), r[i + 1][1] - 1.5], 3.2, BONE); });
      return h;
    });
  }
  function pelvis() {
    let p = both((s) => pathOf(mp(s, [[257, 440], [290, 423], [322, 427], [331, 450], [318, 476], [297, 486], [277, 476], [263, 461]]), BONE, BONE_LINE, 2.2) +
      K.line(mp(s, [[298, 487], [282, 500], [257, 503]]), 11, BONE_LINE) + K.line(mp(s, [[298, 487], [282, 500], [257, 503]]), 8, BONE) +
      '<ellipse cx="' + mx(s, 306) + '" cy="484" rx="7" ry="6" fill="' + HOLE + '" opacity="0.35"/>');
    p += pathOf([[236, 438], [264, 438], [257, 478], [250, 488], [243, 478]], BONE, BONE_LINE, 2);
    return p;
  }
  const femur = () => both((s) => rod([mx(s, 306), 486], [mx(s, 322), 500], 10) + rod([mx(s, 320), 502], [mx(s, 291), 628], 13) +
    '<circle cx="' + mx(s, 284) + '" cy="634" r="9" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.8"/><circle cx="' + mx(s, 298) + '" cy="634" r="9" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.8"/>');
  const patella = () => both((s) => '<ellipse cx="' + mx(s, 289) + '" cy="650" rx="11" ry="13" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="2"/>');
  const tibia = () => both((s) => '<circle cx="' + mx(s, 280) + '" cy="666" r="8.5" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.8"/><circle cx="' + mx(s, 294) + '" cy="666" r="8.5" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.8"/>' + rod([mx(s, 286), 668], [mx(s, 284), 812], 12));
  const fibula = () => both((s) => rod([mx(s, 305), 674], [mx(s, 299), 812], 5));
  function footBones() {
    return both((s) => {
      let f = '<ellipse cx="' + mx(s, 290) + '" cy="828" rx="11" ry="8" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.6"/>' +
        '<ellipse cx="' + mx(s, 286) + '" cy="843" rx="13" ry="7" fill="' + BONE + '" stroke="' + BONE_LINE + '" stroke-width="1.6"/>';
      [[268, 885], [278, 887], [288, 887], [297, 884], [304, 878]].forEach(([x, y]) => { f += K.seg([mx(s, 286 + (x - 286) * 0.35), 850], [mx(s, x), y], 6, BONE_LINE) + K.seg([mx(s, 286 + (x - 286) * 0.35), 850], [mx(s, x), y], 4, BONE); });
      return f;
    });
  }

  // The bones, in drawing order (behind first). Some bones have a plain name (Year 3) and a science name (KS3):
  // both ids point at the same drawing.
  const BONES = [
    ['scapula', scapula], ['backbone', backbone], ['ribs', ribs], ['sternum', sternum], ['clavicle', clavicle], ['skull', skull], ['jaw', jaw],
    ['humerus', humerus], ['forearm', forearm], ['handBones', handBones], ['pelvis', pelvis], ['femur', femur], ['tibia', tibia], ['fibula', fibula],
    ['patella', patella], ['footBones', footBones]];
  // Which drawing each id hides (for 'place'): the plain name and the science name hide the same bone.
  const DRAWING = { collarbone: 'clavicle', shoulderBlade: 'scapula', breastbone: 'sternum', upperArmBone: 'humerus', forearmBones: 'forearm',
    radius: 'forearm', ulna: 'forearm', thighBone: 'femur', kneecap: 'patella', shinBones: ['tibia', 'fibula'], vertebrae: 'backbone' };

  function drawSkeleton(T, opts) {
    // which drawing each hidden part takes away, and the part's own id on it (so a tap on the gap names the part)
    const asked = {};
    (opts.hide || []).forEach((id) => { [].concat(DRAWING[id] || id).forEach((d) => { asked[d] = id; }); });
    let s = fadedBody(T, false);
    BONES.forEach(([id, fn]) => {
      const g = organ(id, fn());
      s += asked[id] ? g.replace('class="organ"', 'class="organ ghost" data-part="' + asked[id] + '"') : g;
    });
    return s;
  }
  const poly = (pts) => ({ p: pts });
  const sides = (pts) => [poly(pts), poly(mirror(pts))];
  const H = {
    skull: [poly([[250, 24], [290, 36], [300, 80], [292, 106], [208, 106], [200, 80], [210, 36]])],
    jaw: [poly([[212, 108], [288, 108], [284, 130], [250, 150], [216, 130]])],
    backbone: [poly([[238, 296], [262, 296], [264, 472], [236, 472]])],
    ribs: sides([[257, 188], [300, 190], [322, 220], [328, 300], [318, 350], [262, 330]]),
    sternum: [poly([[240, 184], [260, 184], [259, 294], [241, 294]])],
    clavicle: sides([[254, 171], [334, 169], [336, 191], [254, 193]]),
    scapula: sides([[300, 192], [338, 193], [320, 264], [301, 230]]),
    humerus: sides([[326, 205], [347, 198], [371, 341], [350, 348]]),
    forearm: sides([[350, 358], [372, 352], [399, 462], [372, 471]]),
    handBones: [{ c: [388, 514], r: 40 }, { c: [112, 514], r: 40 }],
    pelvis: [poly([[236, 422], [264, 422], [324, 422], [334, 452], [314, 488], [262, 508], [238, 508], [186, 488], [166, 452], [176, 422]])],
    femur: sides([[300, 478], [335, 494], [303, 636], [277, 634]]),
    patella: [{ c: [289, 650], r: 21 }, { c: [211, 650], r: 21 }],   // a little bigger than the bone, for small fingers
    shinBones: sides([[272, 662], [313, 662], [307, 816], [273, 816]]),
    tibia: sides([[272, 662], [297, 662], [293, 816], [275, 816]]),
    fibula: sides([[298, 668], [313, 668], [306, 816], [295, 816]]),
    footBones: [{ c: [286, 860], r: 30 }, { c: [214, 860], r: 30 }],
    // the joints
    shoulder: [{ c: [336, 196], r: 22 }, { c: [164, 196], r: 22 }],
    elbow: [{ c: [361, 352], r: 19 }, { c: [139, 352], r: 19 }],
    hip: [{ c: [308, 486], r: 17 }, { c: [192, 486], r: 17 }],
    knee: [{ c: [289, 648], r: 27 }, { c: [211, 648], r: 27 }],
  };
  // plain names share the shapes of the science names
  Object.assign(H, { collarbone: H.clavicle, shoulderBlade: H.scapula, breastbone: H.sternum, upperArmBone: H.humerus, forearmBones: H.forearm,
    thighBone: H.femur, kneecap: H.patella, vertebrae: H.backbone });
  A.addView('skeleton', {
    box: [70, 8, 360, 900], hits: H, draw: drawSkeleton,
    anchors: { skull: [262, 46], jaw: [272, 132], backbone: [250, 400], vertebrae: [250, 400], ribs: [312, 262], sternum: [250, 236], breastbone: [250, 236],
      clavicle: [306, 182], collarbone: [306, 182], scapula: [318, 230], shoulderBlade: [318, 230], humerus: [350, 280], upperArmBone: [350, 280],
      forearm: [378, 410], forearmBones: [378, 410], handBones: [392, 530], pelvis: [310, 446], femur: [306, 560], thighBone: [306, 560],
      patella: [289, 650], kneecap: [289, 650], shinBones: [288, 740], tibia: [283, 770], fibula: [304, 700], footBones: [290, 870],
      shoulder: [336, 196], elbow: [361, 352], hip: [308, 486], knee: [296, 646] },
  });

  /* ======================================================================
     THE MUSCLES (front and back)
     ====================================================================== */
  function muscle(pts) {
    // the muscle, then a lighter middle (the belly), so it looks round
    const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length;
    const inner = pts.map(([x, y]) => [cx + (x - cx) * 0.55, cy + (y - cy) * 0.72]);
    return pathOf(pts, MUS, MUS_LINE, 2) + '<path d="' + smooth(inner, true) + '" fill="' + MUS_LIGHT + '" opacity="0.45"/>';
  }
  const FRONT = {
    shoulderMuscle: [[318, 178], [338, 182], [352, 200], [357, 228], [345, 236], [334, 214], [322, 196]],
    chestMuscle: [[255, 190], [290, 184], [322, 190], [334, 207], [322, 231], [296, 241], [264, 237], [255, 222]],
    biceps: [[339, 236], [351, 239], [361, 282], [364, 320], [358, 341], [350, 322], [344, 283]],
    forearmMuscles: [[353, 360], [369, 357], [384, 420], [387, 461], [377, 463], [364, 420]],
    thighMuscle: [[262, 487], [322, 483], [327, 530], [315, 600], [299, 630], [279, 628], [266, 580], [258, 530]],
    shinMuscle: [[296, 680], [311, 684], [307, 760], [300, 802], [292, 770]],
  };
  const TUMMY = [[229, 292], [271, 292], [275, 400], [268, 442], [232, 442], [225, 400]];
  const BACK = {
    trapezius: [[250, 148], [276, 164], [316, 182], [300, 197], [264, 236], [250, 262], [236, 236], [200, 197], [184, 182], [224, 164]],
    backMuscles: [[262, 242], [302, 214], [329, 238], [325, 300], [301, 350], [262, 362]],
    triceps: [[340, 214], [354, 220], [364, 270], [367, 330], [358, 343], [348, 300], [342, 250]],
    bottomMuscle: [[254, 440], [300, 430], [331, 452], [333, 490], [311, 511], [276, 513], [256, 500]],
    hamstrings: [[262, 520], [318, 516], [316, 580], [300, 630], [278, 630], [266, 580]],
    calfMuscle: [[266, 676], [312, 676], [318, 720], [306, 770], [284, 780], [268, 740]],
  };
  function drawMuscles(T, back) {
    let s = fadedBody(T, back);
    const set = back ? BACK : FRONT;
    Object.keys(set).forEach((id) => {
      const pts = set[id];
      s += organ(id, id === 'trapezius' ? muscle(pts) : side(1, muscle(pts)) + side(-1, muscle(mirror(pts))));
    });
    if (!back) {
      let t = muscle(TUMMY);
      for (let y = 318; y < 440; y += 34) t += K.line([[230, y], [250, y + 3], [270, y]], 1.6, MUS_LINE);
      t += K.line([[250, 294], [250, 440]], 1.6, MUS_LINE);
      s += organ('tummyMuscles', t);
    }
    return s;
  }
  const mh = (set) => { const h = {}; Object.keys(set).forEach((id) => { h[id] = id === 'trapezius' ? [poly(set[id])] : sides(set[id]); }); return h; };
  const centre = (pts) => [Math.round(pts.reduce((t, p) => t + p[0], 0) / pts.length), Math.round(pts.reduce((t, p) => t + p[1], 0) / pts.length)];
  const ma = (set) => { const a = {}; Object.keys(set).forEach((id) => { a[id] = centre(set[id]); }); return a; };
  const fh = Object.assign(mh(FRONT), { tummyMuscles: [poly(TUMMY)] }); fh.quadriceps = fh.thighMuscle;
  const fa = Object.assign(ma(FRONT), { tummyMuscles: [250, 370] }); fa.quadriceps = fa.thighMuscle;
  A.addView('muscles', { box: [70, 8, 360, 900], hits: fh, anchors: fa, draw: (T) => drawMuscles(T, false) });
  // the back view: the body's left is on the viewer's left, so the parts we have two of are the same shapes
  const bh = mh(BACK);
  const ba = Object.assign(ma(BACK), { trapezius: [282, 182] });
  A.addView('musclesBack', { box: [70, 8, 360, 900], hits: bh, anchors: ba, draw: (T) => drawMuscles(T, true) });

  /* ======================================================================
     THE ARM, from the side (straight and bent)
     ====================================================================== */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  function armGeom(bent) {
    const S = [64, 182], E = [212, 196];
    const ang = bent ? -78 * Math.PI / 180 : 2 * Math.PI / 180;
    const dir = [Math.cos(ang), Math.sin(ang)], nrm = [dir[1], -dir[0]];     // nrm points to the top (thumb) side
    const W = add(E, mul(dir, 136));
    const up = [0, -1];
    // biceps: from a tendon at the shoulder to a tendon on the radius, just past the elbow, on the top side
    const b1 = [90, 166], b0 = [70, 160];
    const ins = add(add(E, mul(dir, 26)), mul(nrm, 9));                       // where the lower biceps tendon joins the radius
    const b2 = add(ins, mul(sub(ins, b1), -0.13));
    const mid = mul(add(b1, b2), 0.5), len = Math.hypot(b2[0] - b1[0], b2[1] - b1[1]);
    const bn = norm([-(b2[1] - b1[1]), b2[0] - b1[0]]); const bnUp = bn[1] < 0 ? bn : mul(bn, -1);
    const thick = bent ? 40 : 19;
    const biceps = [b1, add(add(b1, mul(sub(b2, b1), 0.3)), mul(bnUp, thick * 0.9)), add(mid, mul(bnUp, thick)), add(add(b1, mul(sub(b2, b1), 0.72)), mul(bnUp, thick * 0.85)), b2,
      add(add(b1, mul(sub(b2, b1), 0.65)), mul(bnUp, -4)), add(add(b1, mul(sub(b2, b1), 0.3)), mul(bnUp, -4))];
    // triceps: underneath, from the shoulder to the point of the elbow (on the ulna)
    const t1 = [92, 210], olec = add(add(E, mul(dir, -10)), mul(nrm, -14));
    const t2 = add(olec, [-6, bent ? -2 : -4]);
    const tm = mul(add(t1, t2), 0.5), tn = norm([-(t2[1] - t1[1]), t2[0] - t1[0]]); const tnDown = tn[1] > 0 ? tn : mul(tn, -1);
    const tthick = bent ? 14 : 30;
    const triceps = [t1, add(add(t1, mul(sub(t2, t1), 0.3)), mul(tnDown, tthick * 0.85)), add(tm, mul(tnDown, tthick)), add(add(t1, mul(sub(t2, t1), 0.75)), mul(tnDown, tthick * 0.7)), t2,
      add(add(t1, mul(sub(t2, t1), 0.6)), mul(tnDown, -3)), add(add(t1, mul(sub(t2, t1), 0.3)), mul(tnDown, -3))];
    return { S, E, W, dir, nrm, up, ins, b0, b1, b2, biceps, triceps, t1, t2, olec, len };
  }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }
  function drawArm(T, bent, cup) {
    const g = armGeom(bent);
    let s = '';
    // the skin, very faint, so the arm reads as an arm
    const skin = (a, b, w) => K.seg(a, b, w + 4, T.line) + K.seg(a, b, w, T.skin);
    s += '<g opacity="0.32">' + skin([20, 186], g.E, 92) + skin(g.E, g.W, 66) + '<circle cx="' + g.E[0] + '" cy="' + g.E[1] + '" r="' + 37 + '" fill="' + T.skin + '"/>' +
      '<circle cx="' + add(g.W, mul(g.dir, 24))[0].toFixed(1) + '" cy="' + add(g.W, mul(g.dir, 24))[1].toFixed(1) + '" r="36" fill="' + T.skin + '" stroke="' + T.line + '" stroke-width="3"/></g>';
    // the shoulder blade at the left edge
    s += organ('scapula', pathOf([[16, 132], [70, 148], [74, 218], [36, 250], [12, 210]], BONE_SHADE, BONE_LINE, 2));
    // the bones
    s += organ('humerus', rod(g.S, add(g.E, mul(g.dir, -6)), 17));
    const r1 = add(add(g.E, mul(g.dir, 10)), mul(g.nrm, 7)), r2 = add(g.W, mul(g.nrm, 7));
    const u1 = add(add(g.E, mul(g.dir, -6)), mul(g.nrm, -9)), u2 = add(g.W, mul(g.nrm, -6));
    s += organ('ulna', rod(u1, u2, 9.5));
    s += organ('radius', rod(r1, r2, 8.5));
    // the hand bones, simple
    s += '<g>' + [-10, 0, 10].map((o) => { const a = add(g.W, mul(g.nrm, o)), b = add(add(g.W, mul(g.dir, 46)), mul(g.nrm, o * 1.2)); return K.seg(a, b, 6, BONE_LINE) + K.seg(a, b, 4, BONE); }).join('') + '</g>';
    // the elbow joint: a soft ring round where the bones meet
    s += organ('elbowJoint', '<circle cx="' + g.E[0] + '" cy="' + g.E[1] + '" r="17" fill="none" stroke="#7d8fa6" stroke-width="2.4" stroke-dasharray="5 4"/>');
    // the muscles and their tendons
    const tendon = (a, b) => K.seg(a, b, 6.5, '#9aa0a6') + K.seg(a, b, 4, '#eef0f2');
    s += organ('triceps', muscle(g.triceps) + tendon(g.t2, g.olec));
    s += organ('biceps', muscle(g.biceps));
    s += organ('tendon', tendon(g.b0, g.b1) + tendon(g.b2, g.ins));
    if (cup) {   // a cup held in the hand: the load
      const h = add(g.W, mul(g.dir, 24)), x = h[0] + 16, y = h[1] - 20;
      s += '<g class="cup"><path d="M' + x + ',' + y + ' h44 l-5,46 h-34 Z" fill="#7fa7c9" stroke="#4d7497" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M' + (x + 43) + ',' + (y + 10) + ' c16,0 16,22 -2,22" fill="none" stroke="#4d7497" stroke-width="4"/></g>';
    }
    return s;
  }
  function armHits(bent) {
    const g = armGeom(bent);
    const band = (a, b, w) => { const n = norm([-(b[1] - a[1]), b[0] - a[0]]); return poly([add(a, mul(n, w)), add(b, mul(n, w)), add(b, mul(n, -w)), add(a, mul(n, -w))]); };
    const r1 = add(add(g.E, mul(g.dir, 10)), mul(g.nrm, 7)), r2 = add(g.W, mul(g.nrm, 7));
    const u1 = add(add(g.E, mul(g.dir, -6)), mul(g.nrm, -9)), u2 = add(g.W, mul(g.nrm, -6));
    const fa = band(add(g.E, mul(g.dir, 18)), g.W, 18);
    return {
      biceps: [poly(g.biceps)], triceps: [poly(g.triceps)],
      tendon: [{ c: g.ins.map((v) => +v.toFixed(1)), r: 15 }],
      humerus: [band(g.S, g.E, 13)], upperArmBone: [band(g.S, g.E, 13)],
      radius: [band(add(r1, mul(g.dir, 14)), r2, 7)], ulna: [band(add(u1, mul(g.dir, 30)), u2, 7)], forearmBones: [fa],
      elbowJoint: [{ c: g.E, r: 20 }], elbow: [{ c: g.E, r: 20 }],
      scapula: [poly([[14, 130], [72, 146], [76, 220], [36, 252], [10, 210]])], shoulderBlade: [poly([[14, 130], [72, 146], [76, 220], [36, 252], [10, 210]])],
    };
  }
  function armAnchors(bent) {
    const g = armGeom(bent);
    const r = add(add(g.E, mul(g.dir, 90)), mul(g.nrm, 7)), u = add(add(g.E, mul(g.dir, 100)), mul(g.nrm, -6));
    const bc = centre(g.biceps), tc = centre(g.triceps);
    return { biceps: bc, triceps: tc, tendon: g.ins.map(Math.round), humerus: [104, 184], upperArmBone: [104, 184], radius: r.map(Math.round), ulna: u.map(Math.round),
      forearmBones: add(g.E, mul(g.dir, 80)).map(Math.round), elbowJoint: g.E, elbow: g.E, scapula: [40, 196], shoulderBlade: [40, 196] };
  }
  A.addView('arm', { box: [0, 60, 420, 260], hits: armHits(false), anchors: armAnchors(false), draw: (T) => drawArm(T, false) });
  A.addView('armBent', { box: [0, 0, 420, 300], hits: armHits(true), anchors: armAnchors(true), draw: (T) => drawArm(T, true) });
  // the bent arm holding a cup (the arm as a lever: pivot, effort, load)
  A.addView('armCup', { box: [0, 0, 420, 300], hits: armHits(true), anchors: armAnchors(true), draw: (T) => drawArm(T, true, true) });
})();
