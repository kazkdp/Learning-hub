/* My Body – the inside pictures (inside-art.js): the digestive system, the mouth, the teeth.
   Added to BodyArt with BodyArt.addView, so the app draws them like every other view.

   'inside'     the same body (front view, faded) with the organs food goes through, drawn science-book style:
                mouth, oesophagus, stomach, liver, small intestine, large intestine, rectum and anus (KS3 only).
                Positions as in every anatomy book: the stomach on the body's left (the viewer's right), the liver
                on its right under the ribs, the large intestine round the small intestine like a frame.
                Each organ is its own <g data-organ="id">, so a puzzle can hide it ('place') or move food along it.
   'mouth'      an open mouth: lips, gums, teeth, tongue.
   'teeth'      the bottom teeth seen from above, as on a dentist's chart: incisors, canines, premolars, molars.
   'toothkinds' one tooth of each kind from the side (the shapes show the job: chisel, point, crusher).
   'jaws'       a meat-eater's teeth and a plant-eater's teeth, side by side.
   'villi'      a close-up of the lining of the small intestine: villi with blood vessels inside (KS3).
   Coordinates for 'inside' are the body's own (500 x 920, centre x = 250). */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit, smooth = K.smooth;
  let uid = 0;   // clip-path ids must be unique on the page (several small pictures can be on screen)

  /* ======================================================================
     INSIDE: the digestive system
     ====================================================================== */
  const ORG = {
    tube: '#d98a86', tubeLine: '#a65a58',
    stomach: '#e58f8c', stomachLine: '#a9504f',
    liver: '#9c4a3e', liverLine: '#6b2d25',
    small: '#f2b7a6', smallLine: '#c27e6e',
    large: '#d9a27c', largeLine: '#9c6a47',
  };
  // Centre lines of the tubes.
  const OESO = [[250, 134], [251, 152], [252, 178], [253, 206], [255, 234], [259, 252], [268, 265]];
  const DUO = [[230, 324], [222, 334], [219, 348], [222, 362], [230, 372]];
  const SMALL = [[230, 372], [276, 374], [284, 384], [276, 392], [226, 392], [218, 402], [226, 410], [278, 410], [286, 420], [276, 428], [228, 428], [220, 436]];
  const LARGE = [[206, 440], [199, 420], [197, 395], [198, 372], [203, 358], [216, 352], [250, 351], [284, 352], [298, 358], [303, 374], [304, 400], [304, 424], [298, 440], [282, 450], [264, 454]];
  const RECTUM = [[264, 454], [255, 462], [251, 474], [250, 486]];
  const STOMACH = [[268, 262], [279, 253], [297, 251], [314, 260], [323, 280], [322, 304], [312, 325], [294, 339], [270, 345], [248, 342],
    [234, 334], [229, 322], [239, 317], [253, 321], [268, 316], [281, 302], [286, 285], [280, 270]];
  const LIVER = [[176, 264], [196, 251], [236, 247], [274, 250], [300, 257], [292, 266], [266, 276], [238, 290], [210, 303], [188, 307], [177, 296], [173, 279]];

  const tube = (pts, w, fill, edge) => '<path d="' + smooth(pts, false) + '" fill="none" stroke="' + edge + '" stroke-width="' + (w + 3.5) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="' + smooth(pts, false) + '" fill="none" stroke="' + fill + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const organ = (id, inner) => '<g class="organ" data-organ="' + id + '">' + inner + '</g>';

  function drawInside(T, opts) {
    const hide = opts.hide || [];
    let s = K.bodySkin(T, false) + K.face(T);
    // the skin made pale, like a see-through page in a science book
    s += '<rect x="0" y="0" width="500" height="920" fill="#fbf8f4" opacity="0.62"/>';
    // a faint outline of the ribs, so the organs have somewhere to sit
    let ribs = '';
    for (let i = 0; i < 5; i++) {
      const y = 214 + i * 15;
      ribs += K.line([[252, y - 6], [282, y - 2], [314, y + 10], [326, y + 26]], 2, '#d9cfc5') + K.line([[248, y - 6], [218, y - 2], [186, y + 10], [174, y + 26]], 2, '#d9cfc5');
    }
    s += '<g class="ribs" opacity="0.8">' + ribs + '</g>';
    const o = {};
    o.liver = organ('liver', '<path d="' + smooth(LIVER, true) + '" fill="' + ORG.liver + '" stroke="' + ORG.liverLine + '" stroke-width="2.5"/>' +
      K.line([[236, 254], [244, 272], [238, 288]], 1.5, ORG.liverLine));
    o.smallIntestine = organ('smallIntestine', tube(DUO, 9, ORG.small, ORG.smallLine) +
      '<path d="' + smooth([[214, 368], [290, 368], [292, 440], [212, 440]], true) + '" fill="#f7d5ca"/>' + tube(SMALL, 10, ORG.small, ORG.smallLine));
    o.largeIntestine = organ('largeIntestine', tube(LARGE, 17, ORG.large, ORG.largeLine) +
      [[198, 382], [198, 410], [228, 351], [272, 351], [304, 386], [304, 414]].map(([x, y]) => {   // the pouches along the large intestine
        const across = y === 351;
        return across ? K.line([[x, y - 7], [x, y + 7]], 1.4, ORG.largeLine) : K.line([[x - 7, y], [x + 7, y]], 1.4, ORG.largeLine);
      }).join(''));
    o.rectum = organ('rectum', tube(RECTUM, 13, ORG.large, ORG.largeLine));
    o.anus = organ('anus', '<ellipse cx="250" cy="489" rx="6.5" ry="3" fill="' + ORG.largeLine + '"/>');
    o.oesophagus = organ('oesophagus', tube(OESO, 8, ORG.tube, ORG.tubeLine));
    o.stomach = organ('stomach', '<path d="' + smooth(STOMACH, true) + '" fill="' + ORG.stomach + '" stroke="' + ORG.stomachLine + '" stroke-width="2.5"/>' +
      K.line([[290, 268], [306, 284], [308, 306]], 1.4, ORG.stomachLine) + K.line([[272, 330], [292, 324], [304, 312]], 1.4, ORG.stomachLine));
    o.mouth = organ('mouth', '<path d="M236,121 C243,118 257,118 264,121 C259,130 241,130 236,121 Z" fill="#7a3a36" stroke="' + ORG.tubeLine + '" stroke-width="1.6"/>');
    // drawing order: behind first
    ['liver', 'largeIntestine', 'smallIntestine', 'rectum', 'anus', 'oesophagus', 'stomach', 'mouth'].forEach((id) => {
      if (hide.indexOf(id) >= 0) s += o[id].replace('class="organ"', 'class="organ ghost"');
      else s += o[id];
    });
    // optional: where the food is now (the 'next' puzzle)
    if (opts.food) s += '<g class="food-dot"><circle cx="' + opts.food[0] + '" cy="' + opts.food[1] + '" r="7.5" fill="#6aa84f" stroke="#2f5d22" stroke-width="2"/></g>';
    return s;
  }
  // Tap areas: rough outlines a little bigger than each organ, so a small finger finds them.
  const band = (pts, r) => {   // a polygon round a centre line, r either side
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
      L.push([pts[i][0] - dy / n * r, pts[i][1] + dx / n * r]); R.push([pts[i][0] + dy / n * r, pts[i][1] - dx / n * r]);
    }
    return { p: L.concat(R.reverse()) };
  };
  A.addView('inside', {
    box: [136, 12, 228, 496],
    // the skin of the chest and tummy, as a paper flap to lift (placeholder until the painted flap arrives)
    flaps: [{ id: 'skin', label: 'Lift the skin to see inside', d: K.TORSO }],
    draw: drawInside,
    hits: {
      mouth: [{ c: [250, 124], r: 15 }],
      oesophagus: [band(OESO.slice(0, 6), 11)],
      stomach: [{ p: STOMACH.slice(0, 12) }],
      liver: [{ p: LIVER.slice(0, 5).concat([[262, 278], [232, 293], [206, 306], [186, 309], [174, 294], [171, 276]]) }],
      smallIntestine: [{ p: [[212, 364], [292, 364], [294, 442], [210, 442]] }],
      largeIntestine: [band(LARGE.slice(0, 5), 13), band(LARGE.slice(4, 10), 13), band(LARGE.slice(9), 13)],
      rectum: [band(RECTUM, 11)],
      anus: [{ c: [250, 490], r: 10 }],
    },
    anchors: {
      mouth: [250, 124], oesophagus: [254, 205], stomach: [304, 296], liver: [204, 282], smallIntestine: [252, 401],
      largeIntestine: [198, 400], rectum: [252, 470], anus: [250, 490],
    },
  });
  // Where the food sits in each organ (the 'next' puzzle draws it there).
  A.foodAt = { mouth: [250, 124], oesophagus: [253, 206], stomach: [292, 300], smallIntestine: [256, 392], largeIntestine: [304, 400], rectum: [252, 472] };

  /* ======================================================================
     THE MOUTH, open
     ====================================================================== */
  const OPEN = [[88, 150], [136, 117], [200, 111], [264, 117], [312, 150], [264, 205], [200, 218], [136, 205]];
  const toothSvg = (x, y, w, h, up, pointed) => {   // one front tooth seen from the front
    const t = up ? y + h : y - h, r = Math.min(4, w / 3);
    const tip = pointed ? 'L' + (x + w / 2) + ',' + (up ? t + 4 : t - 4) : '';
    return '<path d="M' + x + ',' + y + ' L' + (x + w) + ',' + y + ' L' + (x + w) + ',' + (up ? t - r : t + r) + ' Q' + (x + w) + ',' + t + ' ' + (x + w - r) + ',' + t + ' ' + tip +
      ' L' + (x + r) + ',' + t + ' Q' + x + ',' + t + ' ' + x + ',' + (up ? t - r : t + r) + ' Z" fill="#fbf8f1" stroke="#cfc6b6" stroke-width="1.6" stroke-linejoin="round"/>';
  };
  function drawMouth(T) {
    const id = 'mclip' + (++uid);
    let s = '<rect x="0" y="0" width="400" height="300" rx="40" fill="' + T.skin + '"/>';
    s += '<path d="M150,40 C170,58 230,58 250,40" fill="none" stroke="' + T.shade + '" stroke-width="3" stroke-linecap="round"/>';   // the bottom of the nose
    s += '<path d="' + smooth([[56, 150], [118, 90], [184, 80], [200, 90], [216, 80], [282, 90], [344, 150], [282, 236], [200, 254], [118, 236]], true) + '" fill="' + T.lip + '" stroke="' + T.line + '" stroke-width="2"/>';
    s += '<clipPath id="' + id + '"><path d="' + smooth(OPEN, true) + '"/></clipPath>';
    s += '<path d="' + smooth(OPEN, true) + '" fill="#4a1a1e"/>';
    let inner = '';
    inner += '<path d="M60,100 L340,100 L340,134 C280,128 120,128 60,134 Z" fill="#e7979e"/>';                              // top gums
    inner += '<ellipse cx="200" cy="184" rx="86" ry="34" fill="#d86f7b"/>' + K.line([[200, 160], [200, 190]], 2, '#b9545f');  // tongue
    // top teeth: canine, two incisors each side, canine (and a premolar at each end)
    const top = [[118, 18, 22, false], [138, 20, 26, true], [160, 19, 30, false], [180, 20, 33, false], [200, 20, 33, false], [220, 19, 30, false], [240, 20, 26, true], [262, 18, 22, false]];
    top.forEach(([x, w, h, p]) => { inner += toothSvg(x, 128, w, h, true, p); });
    inner += '<path d="M60,222 L340,222 L340,202 C280,208 120,208 60,202 Z" fill="#e7979e"/>';                              // bottom gums
    const bot = [[124, 18, 18, false], [142, 19, 22, true], [162, 18, 24, false], [181, 19, 25, false], [200, 19, 25, false], [219, 18, 24, false], [237, 19, 22, true], [258, 18, 18, false]];
    bot.forEach(([x, w, h, p]) => { inner += toothSvg(x, 207, w, h, false, p); });
    s += '<g clip-path="url(#' + id + ')">' + inner + '</g>';
    s += '<path d="' + smooth(OPEN, true) + '" fill="none" stroke="#7d3a3e" stroke-width="2"/>';
    return s;
  }
  A.addView('mouth', {
    box: [20, 20, 360, 260],
    draw: drawMouth,
    hits: {
      teeth: [{ p: [[116, 128], [284, 128], [284, 160], [116, 160]] }, { p: [[122, 184], [278, 184], [278, 207], [122, 207]] }],
      tongue: [{ p: [[128, 172], [168, 160], [232, 160], [272, 172], [262, 186], [200, 192], [138, 186]] }],
      gums: [{ p: [[92, 140], [138, 108], [200, 102], [262, 108], [308, 140], [284, 133], [200, 129], [116, 133]] }, { p: [[106, 194], [294, 194], [268, 216], [200, 226], [132, 216]] }],   // a little bigger than the drawn gums, so small fingers can hit them
      lips: [{ p: [[58, 150], [118, 90], [200, 86], [282, 90], [342, 150], [264, 117], [200, 110], [136, 117]] }, { p: [[58, 150], [136, 205], [200, 218], [264, 205], [342, 150], [282, 236], [200, 252], [118, 236]] }],
    },
    anchors: { teeth: [190, 146], tongue: [222, 176], gums: [252, 120], lips: [296, 204] },
  });

  /* ======================================================================
     THE TEETH from above (bottom jaw), as on a dentist's chart
     ====================================================================== */
  // Walk along a U-shaped curve and put the teeth on it, each as wide as its kind.
  const KINDS = [['incisor', 26], ['incisor', 27], ['canine', 30], ['premolar', 31], ['premolar', 32], ['molar', 44], ['molar', 44], ['molar', 40]];
  const curve = (t) => [200 + 122 * Math.sin(t), 66 + 240 * (1 - Math.cos(t))];
  const TEETH = [];
  (function place() {
    [1, -1].forEach((side) => {
      let t = 0, s = 2;   // start just off the middle
      const step = 0.002;
      const len = (a, b) => { const p = curve(a), q = curve(b); return Math.hypot(q[0] - p[0], q[1] - p[1]); };
      // move along by distance d
      const walk = (d) => { let got = 0; while (got < d) { got += len(t, t + step); t += step; } };
      walk(s);
      KINDS.forEach(([kind, w]) => {
        walk(w / 2); const c = curve(t * side);
        const a = curve(t * side + 0.01 * side), ang = Math.atan2(a[1] - c[1], a[0] - c[0]) * 180 / Math.PI;
        TEETH.push({ kind, w, c: [c[0], c[1]], ang });
        walk(w / 2 + 3.5);
      });
    });
  })();
  function toothTop(t) {
    const { kind, w } = t, h = kind === 'incisor' ? 15 : kind === 'canine' ? 25 : kind === 'premolar' ? 30 : 40;
    let shape, marks = '';
    if (kind === 'incisor') shape = '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="5"/>';
    else if (kind === 'canine') shape = '<path d="M' + (-w / 2) + ',0 Q' + (-w / 2) + ',' + (-h / 2) + ' 0,' + (-h / 2 - 3) + ' Q' + (w / 2) + ',' + (-h / 2) + ' ' + (w / 2) + ',0 Q' + (w / 2) + ',' + (h / 2) + ' 0,' + (h / 2 + 3) + ' Q' + (-w / 2) + ',' + (h / 2) + ' ' + (-w / 2) + ',0 Z"/>';
    else shape = '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (kind === 'molar' ? 9 : 8) + '"/>';
    if (kind === 'canine') marks = '<circle cx="0" cy="0" r="2.2" fill="#d8cfbf"/>';
    if (kind === 'premolar') marks = '<path d="M' + (-w / 2 + 6) + ',0 L' + (w / 2 - 6) + ',0" stroke="#cfc4b2" stroke-width="1.8" stroke-linecap="round"/>';
    if (kind === 'molar') marks = '<path d="M' + (-w / 2 + 6) + ',0 L' + (w / 2 - 6) + ',0 M0,' + (-h / 2 + 6) + ' L0,' + (h / 2 - 6) + '" stroke="#cfc4b2" stroke-width="1.8" stroke-linecap="round"/>';
    return '<g transform="translate(' + t.c[0].toFixed(1) + ',' + t.c[1].toFixed(1) + ') rotate(' + t.ang.toFixed(1) + ')" fill="#fbf8f1" stroke="#c9bfae" stroke-width="1.8">' + shape + marks + '</g>';
  }
  function drawTeeth() {
    let s = '<rect x="0" y="0" width="400" height="380" rx="30" fill="#fbf3ef"/>';
    const arch = []; for (let t = -1.62; t <= 1.62; t += 0.06) arch.push(curve(t));
    s += '<path d="' + smooth(arch, false) + '" fill="none" stroke="#c9787f" stroke-width="78" stroke-linecap="round"/>';
    s += '<path d="' + smooth(arch, false) + '" fill="none" stroke="#eda6ab" stroke-width="73" stroke-linecap="round"/>';
    s += '<ellipse cx="200" cy="236" rx="52" ry="92" fill="#dc7480" opacity="0.55"/>';   // the tongue, inside the arch
    TEETH.forEach((t) => { s += toothTop(t); });
    return s;
  }
  const teethHits = {};
  TEETH.forEach((t) => { (teethHits[t.kind] = teethHits[t.kind] || []).push({ c: t.c, r: t.w / 2 + 5 }); });
  const firstOf = (k, side) => TEETH.filter((t) => t.kind === k && (side > 0 ? t.c[0] >= 200 : t.c[0] < 200))[0].c;
  A.addView('teeth', {
    box: [30, 30, 340, 330],
    draw: drawTeeth,
    hits: teethHits,
    anchors: { incisor: firstOf('incisor', 1), canine: firstOf('canine', -1), premolar: firstOf('premolar', 1), molar: TEETH.filter((t) => t.kind === 'molar' && t.c[0] < 200)[1].c },
  });

  /* ======================================================================
     ONE TOOTH OF EACH KIND, from the side (crown up, roots down)
     ====================================================================== */
  const KIND_SHAPES = {
    // the crown's outline, then the roots
    incisor: { crown: [[-13, 0], [-12, -30], [-9, -44], [9, -44], [12, -30], [13, 0]], roots: [[[-9, 0], [-5, 46], [0, 52], [5, 46], [9, 0]]] },
    canine: { crown: [[-14, 0], [-13, -22], [-6, -40], [0, -50], [6, -40], [13, -22], [14, 0]], roots: [[[-10, 0], [-6, 54], [0, 60], [6, 54], [10, 0]]] },
    premolar: { crown: [[-17, 0], [-18, -22], [-12, -38], [-6, -32], [0, -30], [6, -32], [12, -38], [18, -22], [17, 0]], roots: [[[-12, 0], [-8, 44], [0, 50], [8, 44], [12, 0]]] },
    molar: { crown: [[-25, 0], [-26, -24], [-21, -36], [-14, -30], [-7, -36], [0, -31], [7, -36], [14, -30], [21, -36], [26, -24], [25, 0]],
      roots: [[[-21, 0], [-21, 34], [-15, 44], [-9, 30], [-7, 0]], [[7, 0], [9, 30], [15, 44], [21, 34], [21, 0]]] },
  };
  const KIND_X = { incisor: 50, canine: 150, premolar: 250, molar: 350 };
  function drawKinds() {
    let s = '';
    Object.keys(KIND_SHAPES).forEach((k) => {
      const x0 = KIND_X[k], y0 = 80, sh = KIND_SHAPES[k];
      const mv = (pts) => pts.map(([x, y]) => [x0 + x, y0 + y]);
      s += '<rect x="' + (x0 - 40) + '" y="' + (y0 - 2) + '" width="80" height="72" rx="16" fill="#eda6ab" opacity="0.45"/>';   // the gum
      sh.roots.forEach((r) => { s += '<path d="' + smooth(mv(r), false) + 'Z" fill="#efe4cf" stroke="#c9bfae" stroke-width="2"/>'; });
      s += '<path d="' + smooth(mv(sh.crown), false) + 'Z" fill="#fbf8f1" stroke="#bfb4a2" stroke-width="2.2" stroke-linejoin="round"/>';
    });
    return s;
  }
  A.addView('toothkinds', {
    box: [0, 0, 400, 160],
    draw: drawKinds,
    hits: { incisor: [{ c: [50, 70], r: 40 }], canine: [{ c: [150, 70], r: 40 }], premolar: [{ c: [250, 70], r: 40 }], molar: [{ c: [350, 70], r: 44 }] },
    anchors: { incisor: [50, 40], canine: [150, 34], premolar: [250, 46], molar: [350, 48] },
  });

  /* ======================================================================
     A MEAT-EATER'S AND A PLANT-EATER'S TEETH (side view of a jaw)
     ====================================================================== */
  function jaw(x0, meat) {
    let s = '<path d="M' + (x0 + 10) + ',120 C' + (x0 + 10) + ',100 ' + (x0 + 30) + ',92 ' + (x0 + 60) + ',92 L' + (x0 + 190) + ',92 C' + (x0 + 196) + ',110 ' + (x0 + 196) + ',140 ' + (x0 + 180) + ',150 L' + (x0 + 40) + ',150 C' + (x0 + 20) + ',150 ' + (x0 + 10) + ',140 ' + (x0 + 10) + ',120 Z" fill="#efe6d2" stroke="#b9ad93" stroke-width="2.2"/>';
    const t = (pts) => '<path d="' + smooth(pts.map(([x, y]) => [x0 + x, y]), false) + 'Z" fill="#fbf8f1" stroke="#b9ad93" stroke-width="2" stroke-linejoin="round"/>';
    if (meat) {
      s += t([[30, 96], [36, 74], [42, 96]]) + t([[46, 96], [56, 40], [68, 96]]);   // small front teeth, a long pointed canine
      [[82, 30], [112, 28], [142, 30], [170, 22]].forEach(([x, h]) => { s += t([[x, 94], [x + 8, 94 - h], [x + 14, 80], [x + 20, 94 - h * 0.8], [x + 26, 94]]); });   // sharp, jagged cheek teeth
    } else {
      s += t([[22, 100], [24, 76], [40, 74], [44, 98]]);   // front teeth for biting off grass
      [[100, 26], [126, 26], [152, 26]].forEach(([x, w]) => { s += t([[x, 94], [x, 76], [x + w / 2, 74], [x + w, 76], [x + w, 94]]) + K.line([[x0 + x + 4, 78], [x0 + x + w - 4, 78]], 1.4, '#d4c9b3'); });   // broad, flat grinding teeth
    }
    return s;
  }
  A.addView('jaws', {
    box: [0, 20, 420, 150],
    draw: () => jaw(5, true) + jaw(215, false),
    hits: { meat: [{ p: [[5, 30], [205, 30], [205, 160], [5, 160]] }], plant: [{ p: [[215, 30], [415, 30], [415, 160], [215, 160]] }] },
    anchors: { meat: [61, 60], plant: [255, 80] },
  });

  /* ======================================================================
     VILLI: the folded lining of the small intestine, close up
     ====================================================================== */
  function drawVilli() {
    let s = '<rect x="0" y="0" width="400" height="260" rx="24" fill="#fdf2ec"/>';
    // the food side (top): small pieces of digested food
    [[60, 30], [140, 22], [220, 36], [300, 26], [350, 44], [96, 52], [262, 58], [180, 60]].forEach(([x, y]) => { s += '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#7fb069"/>'; });
    // the villi: finger shapes standing up from the wall
    for (let i = 0; i < 6; i++) {
      const x = 46 + i * 62;
      const finger = smooth([[x - 22, 230], [x - 22, 120], [x - 14, 92], [x, 84], [x + 14, 92], [x + 22, 120], [x + 22, 230]], false) + 'Z';
      s += '<path d="' + finger + '" fill="#f2b7a6" stroke="#c27e6e" stroke-width="2.2"/>';
      s += '<path d="M' + (x - 8) + ',230 L' + (x - 8) + ',116 Q' + x + ',100 ' + (x + 8) + ',116 L' + (x + 8) + ',230" fill="none" stroke="#c8423f" stroke-width="3.2"/>';   // a tiny blood vessel inside
    }
    s += '<rect x="0" y="226" width="400" height="34" fill="#e7a08f"/>';
    s += '<path d="M0,244 L400,244" stroke="#c8423f" stroke-width="5"/>';   // the blood vessel in the wall
    return s;
  }
  A.addView('villi', {
    box: [0, 0, 400, 260],
    draw: drawVilli,
    hits: { villus: [0, 1, 2, 3, 4, 5].map((i) => ({ p: [[24 + i * 62, 228], [24 + i * 62, 110], [46 + i * 62, 80], [68 + i * 62, 110], [68 + i * 62, 228]] })), bloodVessel: [{ p: [[0, 236], [400, 236], [400, 254], [0, 254]] }] },
    anchors: { villus: [108, 140], bloodVessel: [340, 244] },
  });
})();
