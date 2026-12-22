/* My Body – the heart, blood and breathing pictures (heart-art.js). Added to BodyArt with BodyArt.addView.

   'chest'        the head and chest (front, faded skin): nose, mouth, windpipe, bronchi, lungs, heart, diaphragm, ribs.
   'chestIn'      the same while breathing in: the lungs bigger, the diaphragm lower and flatter, an arrow of air going in.
   'circulation'  the whole body (front, faded) with the heart, the arteries (red) and the veins (blue).
   'loops'        the blood's journey as a diagram: lungs at the top, the heart (its two sides) in the middle, the body
                  at the bottom, with arrows (the double loop of KS3).
   'heart'        a close-up of the heart cut open: the four chambers, the valves and the big blood vessels.
   'blood'        a drop of blood under a microscope: red blood cells, white blood cells, platelets, plasma.
   'alveoli'      the end of an airway: a bronchiole, the air sacs (alveoli) and the capillaries round them.
   'belljar'      the bell-jar model of breathing; 'belljarIn' the same with the rubber sheet pulled down.
   Front views: the body's left is on the viewer's right, so the heart sits a little to the right of the picture. */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit, smooth = K.smooth;
  const mirror = (pts) => pts.map(([x, y]) => [500 - x, y]);
  const organ = (id, inner) => '<g class="organ" data-organ="' + id + '">' + inner + '</g>';
  const pathOf = (pts, fill, line, w) => '<path d="' + smooth(pts, true) + '" fill="' + fill + '" stroke="' + line + '" stroke-width="' + (w || 2.2) + '" stroke-linejoin="round"/>';
  const poly = (p) => ({ p });
  const RED = '#cf4a43', RED_LINE = '#8f2a26', BLUE = '#5d7fc4', BLUE_LINE = '#34508a';
  const LUNG = '#eeaaa9', LUNG_LINE = '#b0646a', HEART = '#c6524b', HEART_LINE = '#86302b';
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const norm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  // a band round a line of points (a tap area for a tube)
  function bandOf(pts, w) {
    const L = [], R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const n = norm([-(b[1] - a[1]), b[0] - a[0]]);
      L.push(add(p, mul(n, w))); R.push(add(p, mul(n, -w)));
    });
    return poly(L.concat(R.reverse()));
  }
  const tube = (pts, w, fill, edge) => K.line(pts, w + 3.4, edge) + K.line(pts, w, fill);
  function arrowHead(at, dir, col, size) {
    const d = norm(dir), n = [-d[1], d[0]], s = size || 9;
    const tip = add(at, mul(d, s)), l = add(add(at, mul(d, -s * 0.6)), mul(n, s * 0.8)), r = add(add(at, mul(d, -s * 0.6)), mul(n, -s * 0.8));
    return '<path d="M' + tip.join(',') + ' L' + l.join(',') + ' L' + r.join(',') + ' Z" fill="' + col + '"/>';
  }
  function fadedBody(T) {
    return K.bodySkin(T, false) + K.face(T) + '<rect x="0" y="0" width="500" height="920" fill="#F6F0E4" opacity="0.64"/>';
  }

  /* ======================================================================
     THE CHEST: lungs, windpipe, heart, diaphragm
     ====================================================================== */
  const LUNG_R = [[244, 208], [236, 201], [220, 205], [204, 219], [192, 245], [186, 281], [184, 316], [193, 334], [214, 339], [236, 331], [246, 312], [247, 250]];
  const LUNG_L = [[256, 208], [264, 201], [280, 205], [296, 219], [308, 245], [314, 281], [316, 316], [308, 334], [290, 339], [276, 335], [270, 321], [279, 301], [272, 283], [258, 271], [255, 240]];
  const HEART_PTS = [[244, 271], [258, 263], [276, 267], [290, 281], [292, 301], [280, 321], [262, 337], [250, 327], [238, 307], [236, 287]];
  const DIA = [[178, 350], [200, 337], [230, 327], [250, 325], [270, 327], [300, 337], [322, 350]];
  const DIA_IN = [[178, 362], [210, 353], [250, 349], [290, 353], [322, 362]];
  const WINDPIPE = [[250, 140], [250, 214]];
  const BRONCHI = [[[250, 214], [238, 224], [226, 238]], [[250, 214], [262, 224], [274, 238]]];
  // stretch the lungs down a little (breathing in)
  const grow = (pts) => pts.map(([x, y]) => [250 + (x - 250) * 1.05, 202 + (y - 202) * 1.1]);
  function drawChest(T, opts, inhale) {
    const hide = opts.hide || [];
    const g = (id, inner) => { const o = organ(id, inner); return hide.indexOf(id) >= 0 ? o.replace('class="organ"', 'class="organ ghost" data-part="' + id + '"') : o; };
    let s = fadedBody(T);
    // faint ribs behind everything
    let ribs = '';
    for (let i = 0; i < 9; i++) {
      const y = 200 + i * 15, r = [44, 56, 64, 70, 73, 75, 74, 71, 66][i];
      [1, -1].forEach((sd) => { const p = [[250 + 7 * sd, y], [250 + r * 0.6 * sd, y], [250 + r * 0.95 * sd, y + 14], [250 + r * sd, y + 26]]; ribs += K.line(p, 3.4, '#ddd1c2'); });
    }
    s += g('ribs', '<g opacity="0.9">' + ribs + '</g>');
    const lungs = (inhale ? [grow(LUNG_R), grow(LUNG_L)] : [LUNG_R, LUNG_L]);
    let lu = lungs.map((p) => pathOf(p, LUNG, LUNG_LINE, 2.2)).join('');
    // the airways inside the lungs, light
    [[[226, 238], [214, 262], [204, 296]], [[226, 238], [222, 276], [226, 316]], [[274, 238], [288, 262], [298, 294]], [[274, 238], [282, 270]]].forEach((p) => { lu += K.line(inhale ? grow(p) : p, 2.2, '#f7d3d1'); });
    s += g('lungs', lu);
    s += g('windpipe', tube(WINDPIPE, 11, '#ecc3bc', '#b07b74') + [150, 160, 170, 180, 190, 200].map((y) => K.line([[245, y], [255, y]], 1.6, '#c99a93')).join(''));
    s += g('bronchi', BRONCHI.map((p) => tube(p, 8, '#ecc3bc', '#b07b74')).join(''));
    s += g('heart', pathOf(HEART_PTS, HEART, HEART_LINE, 2.4) + tube([[257, 268], [257, 252], [266, 244], [276, 252]], 7, RED, RED_LINE) + tube([[244, 250], [245, 274]], 6, BLUE, BLUE_LINE) +
      K.line([[262, 280], [266, 302], [258, 326]], 1.6, '#e7837c'));
    s += g('diaphragm', K.line(inhale ? DIA_IN : DIA, 8.5, '#a9665d') + K.line(inhale ? DIA_IN : DIA, 5.5, '#d58f84'));
    // the air: an arrow at the nose, in or out (only when a question asks for it: opts.air)
    if (opts.air) {
      const a = inhale ? [[214, 126], [236, 110]] : [[236, 110], [214, 126]];
      s += '<g class="air">' + K.line(a, 3, '#5b8fd1') + arrowHead(a[1], [a[1][0] - a[0][0], a[1][1] - a[0][1]], '#5b8fd1', 8) + '</g>';
    }
    return s;
  }
  const CHEST_HITS = {
    nose: [{ c: [250, 103], r: 13 }], mouth: [{ c: [250, 126], r: 12 }],
    windpipe: [poly([[242, 138], [258, 138], [258, 214], [242, 214]])],
    bronchi: [bandOf(BRONCHI[0], 8), bandOf(BRONCHI[1], 8)],
    lungs: [poly(LUNG_R), poly(LUNG_L)],
    heart: [poly(HEART_PTS)],
    diaphragm: [bandOf(DIA, 9)],
    ribs: [poly([[312, 206], [330, 222], [334, 300], [327, 342], [317, 338], [322, 300], [318, 232]]), poly(mirror([[312, 206], [330, 222], [334, 300], [327, 342], [317, 338], [322, 300], [318, 232]]))],
  };
  const CHEST_ANCHORS = { nose: [250, 103], mouth: [250, 126], windpipe: [250, 178], bronchi: [268, 230], lungs: [206, 276], heart: [268, 302], diaphragm: [300, 337], ribs: [326, 268] };
  A.addView('chest', { box: [140, 22, 220, 350], hits: CHEST_HITS, anchors: CHEST_ANCHORS, draw: (T, o) => drawChest(T, o, false) });
  const IN_HITS = Object.assign({}, CHEST_HITS, { lungs: [poly(grow(LUNG_R)), poly(grow(LUNG_L))], diaphragm: [bandOf(DIA_IN, 9)] });
  A.addView('chestIn', { box: [140, 22, 220, 350], hits: IN_HITS, anchors: Object.assign({}, CHEST_ANCHORS, { diaphragm: [300, 353], lungs: [204, 284] }), draw: (T, o) => drawChest(T, o, true) });

  /* ======================================================================
     THE CIRCULATION: heart, arteries, veins in the whole body
     ====================================================================== */
  // The whole-body picture shows where blood vessels go. The tubes are too close together to tap one kind, so the
  // arteries and veins are tapped and labelled on 'loops'; here they are only looked at.
  // the arteries on the viewer's right half (mirrored for the left); the veins run beside them
  const ART = [
    [[258, 252], [262, 300], [262, 440], [286, 470], [296, 560], [290, 650], [286, 760], [287, 850]],   // down the body and a leg
    [[262, 246], [300, 214], [332, 202], [350, 280], [362, 352], [380, 440], [388, 500]],             // an arm
    [[256, 244], [256, 160], [262, 90]],                                                                // the neck and head
  ];
  const shiftOut = (pts, d) => pts.map(([x, y]) => [x + (x >= 250 ? d : -d), y]);
  const VEIN = ART.map((p) => shiftOut(p, 7));
  function drawCirculation(T) {
    let s = fadedBody(T);
    s += '<g opacity="0.55">' + pathOf(LUNG_R, LUNG, LUNG_LINE, 1.6) + pathOf(LUNG_L, LUNG, LUNG_LINE, 1.6) + '</g>';
    const art = ART.map((p) => tube(p, 4.6, RED, RED_LINE) + tube(mirror(p), 4.6, RED, RED_LINE)).join('');
    const vein = VEIN.map((p) => tube(p, 4.6, BLUE, BLUE_LINE) + tube(mirror(p), 4.6, BLUE, BLUE_LINE)).join('');
    s += organ('veins', vein) + organ('arteries', art);
    s += organ('heart', pathOf(HEART_PTS, HEART, HEART_LINE, 2.4));
    return s;
  }
  const bands = (list, w) => list.map((p) => bandOf(p, w));
  A.addView('circulation', {
    box: [70, 8, 360, 900],
    hits: { heart: [poly(HEART_PTS)], lungs: [poly(LUNG_R), poly(LUNG_L)], arteries: bands(ART, 6).concat(bands(ART.map(mirror), 6)), veins: bands(VEIN, 6).concat(bands(VEIN.map(mirror), 6)) },
    anchors: { heart: [268, 302], lungs: [210, 262], arteries: [350, 280], veins: [303, 560] },
    draw: drawCirculation,
  });

  /* ======================================================================
     THE BLOOD'S JOURNEY (the double loop)
     ====================================================================== */
  const LOOP = {
    pa: [[150, 262], [128, 262], [128, 112]], pv: [[272, 112], [272, 212], [250, 212]],
    ao: [[250, 262], [312, 262], [312, 410], [292, 410]], vc: [[108, 410], [88, 410], [88, 170], [174, 170], [174, 190]],
  };
  function drawLoops() {
    let s = '<rect x="0" y="0" width="400" height="470" fill="#F6F0E4"/>';
    // lungs at the top, the body at the bottom
    let lu = '<rect x="108" y="24" width="184" height="88" rx="30" fill="' + LUNG + '" stroke="' + LUNG_LINE + '" stroke-width="2.4"/>';
    for (let x = 130; x < 290; x += 26) lu += '<circle cx="' + x + '" cy="68" r="10" fill="#f7cfcd" stroke="#c98a8d" stroke-width="1.2"/>';
    s += organ('lungs', lu);
    let bo = '<rect x="108" y="370" width="184" height="80" rx="24" fill="#ead5c3" stroke="#a98468" stroke-width="2.4"/>';
    for (let x = 128; x < 290; x += 22) for (let y = 388; y < 440; y += 20) bo += '<circle cx="' + x + '" cy="' + y + '" r="6.5" fill="#f3e5d8" stroke="#c7a990" stroke-width="1"/>';
    s += organ('bodyBox', bo);
    // the blood vessels, with arrows the way the blood flows
    const flow = (pts, col, edge) => tube(pts, 9, col, edge) + pts.slice(1).map((p, i) => { const a = pts[i], m = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; return Math.hypot(p[0] - a[0], p[1] - a[1]) > 40 ? arrowHead(m, [p[0] - a[0], p[1] - a[1]], '#fff', 7) : ''; }).join('');
    s += organ('veinsL', flow(LOOP.vc, BLUE, BLUE_LINE) + flow(LOOP.pv, RED, RED_LINE));
    s += organ('arteriesL', flow(LOOP.pa, BLUE, BLUE_LINE) + flow(LOOP.ao, RED, RED_LINE));
    // the heart: two sides, each with a top and a bottom chamber
    let h = '<rect x="146" y="186" width="108" height="110" rx="22" fill="' + HEART + '" stroke="' + HEART_LINE + '" stroke-width="2.6"/>';
    h += '<rect x="154" y="194" width="42" height="38" rx="9" fill="#93a6da"/><rect x="154" y="238" width="42" height="50" rx="10" fill="#7f93cf"/>';
    h += '<rect x="204" y="194" width="42" height="38" rx="9" fill="#e9877f"/><rect x="204" y="238" width="42" height="50" rx="10" fill="#dc6b62"/>';
    h += K.line([[200, 190], [200, 292]], 3, HEART_LINE);
    s += organ('heart', h);
    return s;
  }
  A.addView('loops', {
    box: [0, 0, 400, 470],
    hits: {
      lungs: [poly([[108, 24], [292, 24], [292, 112], [108, 112]])], bodyBox: [poly([[108, 370], [292, 370], [292, 450], [108, 450]])],
      heart: [poly([[146, 186], [254, 186], [254, 296], [146, 296]])],
      rightSide: [poly([[146, 186], [199, 186], [199, 296], [146, 296]])], leftSide: [poly([[201, 186], [254, 186], [254, 296], [201, 296]])],
      // the arteries to the body (red) and the veins back from the body (blue); the tubes to and from the lungs are
      // named only inside the heart (KS3), so "arteries are red, veins are blue" stays true in this picture
      arteries: [bandOf(LOOP.ao, 20)], veins: [bandOf(LOOP.vc, 20)],
    },
    anchors: { lungs: [200, 50], bodyBox: [200, 420], heart: [200, 300], rightSide: [174, 262], leftSide: [226, 262], arteries: [312, 340], veins: [88, 300] },
    draw: drawLoops,
  });

  /* ======================================================================
     INSIDE THE HEART (KS3)
     ====================================================================== */
  const H4 = {
    outer: [[66, 128], [108, 100], [180, 108], [252, 100], [294, 128], [302, 192], [272, 264], [222, 314], [182, 338], [150, 314], [96, 258], [64, 192]],
    rightAtrium: [[88, 130], [158, 120], [166, 184], [100, 194]], rightVentricle: [[102, 204], [168, 196], [176, 300], [148, 294], [108, 250]],
    leftAtrium: [[194, 120], [266, 126], [272, 180], [198, 186]], leftVentricle: [[198, 196], [276, 192], [266, 250], [218, 300], [186, 316]],
  };
  const VC = [[100, 16], [104, 70], [110, 126]], AO = [[222, 196], [210, 120], [208, 66], [234, 30], [272, 34], [292, 72], [294, 104]];
  const PA = [[158, 204], [154, 132], [146, 86], [108, 66]], PV = [[340, 132], [296, 140], [266, 150]];
  function drawHeart() {
    let s = '<rect x="0" y="0" width="360" height="360" fill="#F6F0E4"/>';
    s += organ('venaCava', tube(VC, 26, BLUE, BLUE_LINE));
    s += organ('aorta', tube(AO, 26, RED, RED_LINE));
    s += pathOf(H4.outer, HEART, HEART_LINE, 3);
    s += organ('rightAtrium', pathOf(H4.rightAtrium, '#9aaedd', '#5f73a8', 2));
    s += organ('rightVentricle', pathOf(H4.rightVentricle, '#8599d2', '#5f73a8', 2));
    s += organ('leftAtrium', pathOf(H4.leftAtrium, '#ec918a', '#a8433d', 2));
    s += organ('leftVentricle', pathOf(H4.leftVentricle, '#e0756c', '#a8433d', 2));
    // the valves: small white flaps between the top and bottom chambers
    s += organ('valves', ['M112,196 L132,206 L128,192 Z', 'M144,190 L136,206 L158,198 Z', 'M206,188 L224,202 L222,186 Z', 'M240,186 L230,202 L258,192 Z'].map((d) => '<path d="' + d + '" fill="#fffaf2" stroke="#b9a48f" stroke-width="1.2"/>').join(''));
    s += organ('pulmonaryArtery', tube(PA, 22, '#7b6fb6', '#4f4685'));
    s += organ('pulmonaryVein', tube(PV, 18, RED, RED_LINE));
    return s;
  }
  A.addView('heart', {
    box: [0, 0, 360, 360],
    hits: {
      rightAtrium: [poly(H4.rightAtrium)], rightVentricle: [poly(H4.rightVentricle)], leftAtrium: [poly(H4.leftAtrium)], leftVentricle: [poly(H4.leftVentricle)],
      aorta: [bandOf(AO.slice(1), 15)], venaCava: [bandOf(VC, 15)], pulmonaryArtery: [bandOf(PA.slice(1), 13)], pulmonaryVein: [bandOf(PV, 11)],
      valves: [{ c: [130, 200], r: 16 }, { c: [232, 196], r: 16 }],
    },
    anchors: { rightAtrium: [128, 160], rightVentricle: [140, 250], leftAtrium: [234, 152], leftVentricle: [236, 248], aorta: [272, 36], venaCava: [102, 50],
      pulmonaryArtery: [126, 76], pulmonaryVein: [318, 136], valves: [232, 196] },
    draw: drawHeart,
  });

  /* ======================================================================
     A DROP OF BLOOD (KS3)
     ====================================================================== */
  const REDS = [[46, 50], [112, 34], [178, 62], [250, 40], [330, 58], [70, 130], [150, 140], [300, 136], [44, 210], [118, 214], [214, 206], [292, 214], [362, 196]];
  const WHITES = [[232, 128], [370, 120]], PLATES = [[96, 88], [206, 100], [270, 92], [178, 176], [338, 176], [252, 172], [70, 172]];
  function drawBlood() {
    let s = '<rect x="0" y="0" width="400" height="260" rx="18" fill="#f5e6b4"/>';
    s += organ('redBloodCell', REDS.map(([x, y]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="23" ry="20" fill="#cf3f3a" stroke="#962522" stroke-width="1.6"/><ellipse cx="' + x + '" cy="' + y + '" rx="10" ry="8.5" fill="#e3746c"/>').join(''));
    s += organ('whiteBloodCell', WHITES.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="29" fill="#efe9f4" stroke="#9a8ab8" stroke-width="2"/>' +
      '<path d="M' + (x - 14) + ',' + (y - 4) + ' c4,-12 14,-10 14,-2 c2,-10 14,-10 14,2 c0,10 -12,14 -14,6 c-4,10 -16,6 -14,-6 Z" fill="#7c5ea8"/>').join(''));
    s += organ('platelet', PLATES.map(([x, y]) => '<path d="M' + (x - 6) + ',' + y + ' q3,-7 8,-4 q6,1 4,6 q-2,6 -8,4 q-5,-1 -4,-6 Z" fill="#9b73b6" stroke="#6c4a8a" stroke-width="1"/>').join(''));
    return s;
  }
  A.addView('blood', {
    box: [0, 0, 400, 260],
    hits: { redBloodCell: REDS.map((c) => ({ c, r: 25 })), whiteBloodCell: WHITES.map((c) => ({ c, r: 32 })), platelet: PLATES.map((c) => ({ c, r: 13 })), plasma: [poly([[0, 0], [400, 0], [400, 260], [0, 260]])] },
    anchors: { redBloodCell: [150, 140], whiteBloodCell: [232, 128], platelet: [206, 100], plasma: [196, 236] },
    draw: drawBlood,
  });

  /* ======================================================================
     THE AIR SACS (KS3)
     ====================================================================== */
  const SACS = [[206, 128], [256, 116], [298, 148], [278, 200], [226, 206], [186, 174], [244, 162]];
  const BRONCHIOLE = [[14, 34], [70, 66], [128, 104], [176, 142]];
  const CAP_IN = [[150, 250], [178, 222], [198, 236], [222, 238], [246, 228]], CAP_OUT = [[246, 228], [270, 226], [300, 208], [322, 172], [324, 128], [300, 96], [262, 80], [244, 60]];
  function drawAlveoli() {
    let s = '<rect x="0" y="0" width="400" height="300" fill="#F6F0E4"/>';
    s += organ('bronchiole', tube(BRONCHIOLE, 20, '#ecc3bc', '#b07b74'));
    s += organ('airSacs', SACS.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="31" fill="#f5cfcd" stroke="#bf7f82" stroke-width="2"/><circle cx="' + (x - 8) + '" cy="' + (y - 8) + '" r="9" fill="#fbe5e3"/>').join(''));
    s += organ('capillaries', tube(CAP_IN, 6, BLUE, BLUE_LINE) + tube(CAP_OUT, 6, RED, RED_LINE) + tube([[226, 238], [214, 196], [232, 170], [262, 172], [282, 196]], 4, '#9c64a6', '#6c3f78'));
    return s;
  }
  A.addView('alveoli', {
    box: [0, 0, 400, 300],
    hits: { bronchiole: [bandOf(BRONCHIOLE, 14)], airSacs: SACS.map((c) => ({ c, r: 30 })), alveoli: SACS.map((c) => ({ c, r: 30 })), capillaries: [bandOf(CAP_IN, 9), bandOf(CAP_OUT, 9)] },
    anchors: { bronchiole: [80, 72], airSacs: [298, 148], alveoli: [298, 148], capillaries: [322, 172] },
    draw: drawAlveoli,
  });

  /* ======================================================================
     THE BELL-JAR MODEL (KS3)
     ====================================================================== */
  const JAR = [[60, 84], [60, 330], [240, 330], [240, 84], [204, 52], [96, 52]];
  function drawJar(pulled) {
    let s = '<rect x="0" y="0" width="300" height="400" fill="#F6F0E4"/>';
    s += organ('jar', '<path d="M58,330 L60,96 Q62,70 84,62 L110,52 L190,52 L216,62 Q238,70 240,96 L242,330 Z" fill="rgba(198,224,240,0.45)" stroke="none"/>' +
      '<path d="M58,330 L60,96 Q62,70 84,62 L110,52 L190,52 L216,62 Q238,70 240,96 L242,330" fill="none" stroke="#7fa6c4" stroke-width="3" stroke-linejoin="round"/>');
    s += '<rect x="128" y="34" width="44" height="24" rx="5" fill="#a07a58" stroke="#6f5238" stroke-width="2"/>';
    s += organ('tube', tube([[150, 4], [150, 140]], 9, '#d9dde2', '#8b939c'));
    s += organ('yTube', tube([[150, 140], [120, 168]], 8, '#d9dde2', '#8b939c') + tube([[150, 140], [180, 168]], 8, '#d9dde2', '#8b939c'));
    const rx = pulled ? 37 : 30, ry = pulled ? 52 : 38;
    s += organ('balloons', [[112, 168 + ry], [188, 168 + ry]].map(([x, y]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#e9868a" stroke="#a24d53" stroke-width="2"/>').join(''));
    const ctl = pulled ? 420 : 346, mid = 165 + ctl / 2;
    s += organ('sheet', '<path d="M58,330 Q150,' + ctl + ' 242,330" fill="#c96a5c" stroke="#8c4237" stroke-width="2.4"/>' +
      K.line([[150, mid], [150, mid + 16]], 3, '#8c4237') + '<circle cx="150" cy="' + (mid + 18) + '" r="6" fill="#8c4237"/>');
    return s;
  }
  function jarHits(pulled) {
    const rx = pulled ? 37 : 30, ry = pulled ? 52 : 38;
    return {
      jar: [poly([[56, 80], [56, 334], [72, 334], [72, 90], [100, 62], [200, 62], [228, 90], [228, 334], [244, 334], [244, 80], [206, 46], [94, 46]])],
      tube: [poly([[142, 0], [158, 0], [158, 136], [142, 136]])], yTube: [bandOf([[120, 168], [150, 140], [180, 168]], 9)],
      balloons: [{ c: [112, 168 + ry], r: Math.max(rx, ry) }, { c: [188, 168 + ry], r: Math.max(rx, ry) }],
      sheet: [poly([[56, 326], [244, 326], [244, 342], [150, pulled ? 400 : 362], [56, 342]])],
    };
  }
  A.addView('belljar', { box: [0, 0, 300, 400], hits: jarHits(false), anchors: { jar: [64, 200], tube: [150, 20], yTube: [134, 156], balloons: [112, 208], sheet: [150, 340] }, draw: () => drawJar(false) });
  A.addView('belljarIn', { box: [0, 0, 300, 400], hits: jarHits(true), anchors: { jar: [64, 200], tube: [150, 20], yTube: [134, 156], balloons: [112, 222], sheet: [150, 372] }, draw: () => drawJar(true) });
})();
