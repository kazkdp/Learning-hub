/* My Body – the eye and the ear (senses-art.js). Adds views to BodyArt (body-art.js loads first).
   'eye'          one eye from the front, big: eyebrow, eyelid, eyelashes, the white of the eye, iris, pupil.
   'eyeBright'    the same eye in bright light (a small pupil); 'eyeDim' in dim light (a big pupil).
   'seeing'       how we see: light from a lamp bounces off a ball into the eye (Year 6).
   'eyeSection'   the eye cut in half, from the side (KS3): cornea, iris, pupil, lens, retina, optic nerve.
   'earSection'   the ear cut open, from the front (Year 4 names the outside; KS3 the inside): outer ear, ear canal,
                  eardrum, ear bones, cochlea, hearing nerve.
   Body only, no hair (Kas, 21 Dec 2026): the eyebrow and eyelashes are drawn lightly, as on the face view. */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit, smooth = K.smooth;
  const organ = (id, inner) => '<g class="organ" data-organ="' + id + '">' + inner + '</g>';
  const poly = (p) => ({ p });
  const circ = (c, r) => ({ c, r });
  const tube = (pts, w, fill, edge) => K.line(pts, w + 3.4, edge) + K.line(pts, w, fill);
  let clipNo = 0;   // each drawing gets its own clip id (several pictures can be on the page at once)
  const IRIS = '#7d5a3c', IRIS_LINE = '#4e3624';

  /* ======================================================================
     ONE EYE FROM THE FRONT
     ====================================================================== */
  // the eye opening: from the corner on the left to the corner on the right
  const UPPER = 'M70,150 Q200,42 330,150', LOWER = 'Q200,228 70,150';
  function drawEye(T, pupil) {
    const cid = 'eyeOpen' + (++clipNo);
    let s = '<rect x="0" y="0" width="400" height="260" fill="' + T.skin + '"/>';
    s += '<defs><clipPath id="' + cid + '"><path d="' + UPPER + ' ' + LOWER + ' Z"/></clipPath></defs>';
    // the eyelid: the skin above the eye, with its fold
    s += organ('eyelid', '<path d="M62,150 Q200,8 338,150 Q200,42 62,150 Z" fill="' + T.shade + '"/>' +
      '<path d="M84,124 Q200,30 316,124" fill="none" stroke="' + T.line + '" stroke-width="2.4" stroke-linecap="round"/>');
    s += organ('eyebrow', '<path d="M86,52 Q200,0 318,48 Q200,18 86,52 Z" fill="' + T.line + '" opacity="0.75"/>');
    s += organ('eyeWhite', '<path d="' + UPPER + ' ' + LOWER + ' Z" fill="#fbfaf7" stroke="' + T.line + '" stroke-width="2.6"/>');
    s += '<g clip-path="url(#' + cid + ')">' +
      organ('iris', '<circle cx="200" cy="146" r="60" fill="' + IRIS + '" stroke="' + IRIS_LINE + '" stroke-width="2.5"/>' +
        Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9, r1 = pupil + 4, r2 = 54; return K.line([[200 + Math.cos(a) * r1, 146 + Math.sin(a) * r1], [200 + Math.cos(a) * r2, 146 + Math.sin(a) * r2]], 1.4, '#9b7553'); }).join('')) +
      organ('pupil', '<circle cx="200" cy="146" r="' + pupil + '" fill="#1d1a18"/>') +
      '<circle cx="222" cy="126" r="9" fill="#fff" opacity="0.85"/></g>';
    // eyelashes along the top of the eye (drawn lightly)
    let la = '';
    for (let i = 0; i <= 10; i++) {
      const t = 0.1 + i * 0.08, x = (1 - t) * (1 - t) * 70 + 2 * (1 - t) * t * 200 + t * t * 330, y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 42 + t * t * 150;
      const dx = (x - 200) * 0.08;
      la += K.line([[x, y + 2], [x + dx, y - 16]], 2.2, T.line);
    }
    s += '<g class="lashes">' + la + '</g>';   // drawn, not a part to tap here (the face picture has them)
    return s;
  }
  const EYE_HITS = (pupil) => ({
    eyebrow: [poly([[80, 58], [140, 22], [200, 14], [262, 20], [324, 50], [262, 40], [200, 34], [140, 40]])],
    eyelid: [poly([[66, 140], [130, 82], [200, 60], [270, 82], [334, 140], [290, 112], [200, 92], [110, 112]])],
    eyeWhite: [poly([[74, 150], [112, 124], [138, 130], [140, 170], [112, 178]]), poly([[326, 150], [288, 124], [262, 130], [260, 170], [288, 178]])],
    iris: [circ([200, 146], 60)],
    pupil: [circ([200, 146], Math.max(pupil, 16))],
  });
  const EYE_ANCHORS = { eyebrow: [200, 26], eyelid: [262, 84], eyeWhite: [110, 152], iris: [242, 170], pupil: [200, 146] };
  A.addView('eye', { box: [0, 0, 400, 260], hits: EYE_HITS(24), anchors: EYE_ANCHORS, draw: (T) => drawEye(T, 24) });
  A.addView('eyeBright', { box: [0, 0, 400, 260], hits: EYE_HITS(11), anchors: EYE_ANCHORS, draw: (T) => drawEye(T, 11) });
  A.addView('eyeDim', { box: [0, 0, 400, 260], hits: EYE_HITS(42), anchors: EYE_ANCHORS, draw: (T) => drawEye(T, 42) });

  /* ======================================================================
     HOW WE SEE: lamp, ball, eye (Year 6: "objects are seen because they give out or reflect light into the eye")
     ====================================================================== */
  function arrow(a, b, col) {
    const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]];
    const tip = b, l1 = [b[0] - u[0] * 16 + n[0] * 9, b[1] - u[1] * 16 + n[1] * 9], r1 = [b[0] - u[0] * 16 - n[0] * 9, b[1] - u[1] * 16 - n[1] * 9];
    return K.line([a, [b[0] - u[0] * 10, b[1] - u[1] * 10]], 4, col) + '<path d="M' + tip.join(',') + ' L' + l1.join(',') + ' L' + r1.join(',') + ' Z" fill="' + col + '"/>';
  }
  function drawSeeing(T, opts) {
    let s = '<rect x="0" y="0" width="600" height="320" fill="#fbf8f4"/>';
    // the lamp, top left
    s += organ('lamp', '<path d="M60,40 L130,40 L150,92 L40,92 Z" fill="#e7c86a" stroke="#a8862c" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<circle cx="95" cy="104" r="16" fill="#fff3b0" stroke="#d9b43c" stroke-width="2"/>' + K.line([[95, 12], [95, 40]], 3, '#8b8f96'));
    // the ball on the floor
    s += K.line([[20, 292], [580, 292]], 2, '#d8cdbf');
    s += organ('ball', '<circle cx="300" cy="252" r="38" fill="#e0675a" stroke="#9c3a31" stroke-width="2.4"/>' +
      '<path d="M266,240 Q300,222 334,240" fill="none" stroke="#f3b1a8" stroke-width="3"/>');
    // a face from the side, looking at the ball
    s += organ('eye', '<path d="M590,70 Q520,62 512,120 Q506,140 494,156 Q506,162 510,170 Q506,184 516,196 Q512,212 528,224 Q560,236 590,234 Z" fill="' + T.skin + '" stroke="' + T.line + '" stroke-width="2.2"/>' +
      '<path d="M520,124 Q532,116 544,124 Q532,132 520,124 Z" fill="#fff" stroke="' + T.line + '" stroke-width="1.6"/><circle cx="528" cy="125" r="4" fill="#2a2420"/>');
    if (opts.light !== false) {
      s += '<g class="light">' + arrow([114, 118], [266, 224], '#e2b22c') + arrow([336, 232], [512, 132], '#e2b22c') + '</g>';
    }
    return s;
  }
  A.addView('seeing', {
    box: [0, 0, 600, 320],
    hits: { lamp: [poly([[36, 8], [154, 8], [154, 124], [36, 124]])], ball: [circ([300, 252], 46)], eye: [poly([[496, 64], [592, 64], [592, 236], [496, 236]])] },
    anchors: { lamp: [95, 66], ball: [300, 252], eye: [530, 125] },
    draw: drawSeeing,
  });

  /* ======================================================================
     THE EYE CUT IN HALF, FROM THE SIDE (KS3). Light comes in from the left.
     ====================================================================== */
  function drawEyeSection() {
    let s = '<rect x="0" y="0" width="440" height="300" fill="#fbf8f4"/>';
    // the eyeball wall (white), with the retina lining the back
    s += '<circle cx="230" cy="150" r="112" fill="#f6ecdf" stroke="#b9a58c" stroke-width="3"/>';
    s += '<circle cx="230" cy="150" r="98" fill="#fbf6ef"/>';
    s += organ('retina', '<path d="M196,56 A98,98 0 1,1 196,244" fill="none" stroke="#d98a7c" stroke-width="9" stroke-linecap="round"/>');
    s += organ('opticNerve', tube([[336, 150], [372, 160], [420, 176]], 16, '#f0d58a', '#b39443'));
    // the cornea: the clear bulge at the front
    s += organ('cornea', '<path d="M126,98 Q86,150 126,202" fill="rgba(190,222,240,0.55)" stroke="#6f9bbd" stroke-width="3.2"/>');
    // the iris: two flaps either side of the pupil (the gap)
    s += organ('iris', '<path d="M131,86 L141,86 L141,128 L131,128 Z" fill="' + IRIS + '" stroke="' + IRIS_LINE + '" stroke-width="1.6"/>' +
      '<path d="M131,172 L141,172 L141,214 L131,214 Z" fill="' + IRIS + '" stroke="' + IRIS_LINE + '" stroke-width="1.6"/>');
    s += organ('pupil', '<rect x="130" y="130" width="12" height="40" fill="rgba(40,36,32,0.12)" stroke="#8b7d70" stroke-width="1" stroke-dasharray="3 3"/>');
    s += organ('lens', '<ellipse cx="166" cy="150" rx="20" ry="40" fill="rgba(214,232,246,0.9)" stroke="#6f9bbd" stroke-width="2.6"/>');
    return s;
  }
  A.addView('eyeSection', {
    box: [0, 0, 440, 300],
    hits: {
      cornea: [poly([[90, 98], [128, 92], [128, 208], [90, 202], [98, 150]])],
      iris: [poly([[128, 82], [144, 82], [144, 128], [128, 128]]), poly([[128, 172], [144, 172], [144, 218], [128, 218]])],
      pupil: [poly([[127, 130], [145, 130], [145, 170], [127, 170]])],
      lens: [{ c: [166, 150], r: 30 }],
      retina: [poly([[230, 42], [300, 62], [338, 112], [338, 188], [300, 238], [230, 258], [224, 238], [290, 222], [320, 150], [290, 78], [224, 62]])],
      opticNerve: [poly([[338, 136], [424, 160], [418, 196], [334, 168]])],
    },
    anchors: { cornea: [100, 120], iris: [136, 100], pupil: [136, 150], lens: [170, 176], retina: [306, 92], opticNerve: [392, 170] },
    draw: drawEyeSection,
  });

  /* ======================================================================
     THE EAR CUT OPEN, FROM THE FRONT. Sound comes in from the left.
     ====================================================================== */
  function drawEarSection(T) {
    let s = '<rect x="0" y="0" width="520" height="320" fill="#fbf8f4"/>';
    // the head round the ear, faint
    s += '<rect x="150" y="20" width="370" height="290" rx="30" fill="' + T.skin + '" opacity="0.32"/>';
    // the outer ear (the part you can see)
    s += organ('outerEar', '<path d="M162,92 Q86,40 52,110 Q30,170 70,220 Q100,262 150,250 Q170,244 166,222 Q120,226 102,190 Q84,150 112,118 Q132,96 160,124 Z" fill="' + T.skin + '" stroke="' + T.line + '" stroke-width="2.6"/>' +
      '<path d="M90,170 Q96,128 130,122" fill="none" stroke="' + T.line + '" stroke-width="2" opacity="0.7"/>');
    s += organ('earCanal', '<path d="M156,140 L282,148 L282,188 L156,196 Q146,168 156,140 Z" fill="#f2c9b4" stroke="' + T.line + '" stroke-width="2"/>');
    s += organ('eardrum', '<path d="M284,142 Q296,168 284,194" fill="none" stroke="#a5655a" stroke-width="6" stroke-linecap="round"/>');
    // the three tiny ear bones, in a chain
    s += organ('earBones', '<path d="M292,160 Q306,140 320,150 Q312,166 296,170 Z" fill="#efe6d6" stroke="#9c8a6e" stroke-width="1.8"/>' +
      '<path d="M318,148 Q334,134 344,146 Q336,160 322,158 Z" fill="#efe6d6" stroke="#9c8a6e" stroke-width="1.8"/>' +
      '<path d="M342,146 L360,138 L366,162 L346,160 Z" fill="#efe6d6" stroke="#9c8a6e" stroke-width="1.8"/>');
    // the cochlea: the snail-shaped tube
    let sp = '';
    for (let a = 0; a <= Math.PI * 5; a += 0.2) { const r = 34 - a * 2; sp += (sp ? ' L' : 'M') + (408 + Math.cos(a) * r).toFixed(1) + ',' + (168 + Math.sin(a) * r).toFixed(1); }
    s += organ('cochlea', '<circle cx="408" cy="168" r="40" fill="#f3d9cf" stroke="#b57a6c" stroke-width="2"/><path d="' + sp + '" fill="none" stroke="#b57a6c" stroke-width="5" stroke-linecap="round"/>');
    s += organ('hearingNerve', tube([[444, 150], [464, 128], [486, 116]], 12, '#f0d58a', '#b39443'));
    return s;
  }
  A.addView('earSection', {
    box: [0, 0, 520, 320],
    hits: {
      outerEar: [poly([[166, 92], [100, 40], [44, 100], [30, 176], [70, 236], [150, 258], [176, 222], [120, 220], [92, 160], [130, 110], [164, 126]])],
      earCanal: [poly([[150, 136], [280, 144], [280, 192], [150, 200]])],
      eardrum: [poly([[278, 136], [298, 136], [302, 168], [298, 200], [278, 200]])],
      earBones: [poly([[290, 132], [370, 128], [372, 172], [290, 178]])],
      cochlea: [{ c: [408, 168], r: 42 }],
      hearingNerve: [poly([[438, 140], [458, 112], [490, 98], [496, 128], [472, 140], [452, 166]])],
    },
    anchors: { outerEar: [70, 180], earCanal: [220, 168], eardrum: [288, 196], earBones: [330, 140], cochlea: [408, 200], hearingNerve: [474, 124] },
    draw: drawEarSection,
  });
})();
