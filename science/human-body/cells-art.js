/* My Body – cells (cells-art.js). Adds views to BodyArt (body-art.js loads first). KS3.
   'cell'     one animal (human) cell, as under a microscope: cell membrane, cytoplasm, nucleus, mitochondria.
   'special'  four special cells from the body: a red blood cell, a nerve cell, a muscle cell, a ciliated cell.
   'levels'   cell, tissue, organ, organ system, organism, from the smallest to the biggest.
   Body only (Kas, 21 Dec 2026): human cells only, so no plant cells. */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit, smooth = K.smooth;
  const organ = (id, inner) => '<g class="organ" data-organ="' + id + '">' + inner + '</g>';
  const poly = (p) => ({ p });
  const circ = (c, r) => ({ c, r });
  const BG = '#F6F0E4';

  /* ---------- one cell ---------- */
  const OUTLINE = [[70, 150], [86, 92], [140, 52], [212, 40], [284, 56], [334, 100], [346, 160], [322, 218], [262, 254], [190, 260], [120, 238], [80, 200]];
  const MITO = [[124, 118, -30], [286, 112, 24], [274, 206, -18], [146, 204, 30]];
  function mito(x, y, a) {
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + a + ')"><ellipse cx="0" cy="0" rx="26" ry="12" fill="#e9a36b" stroke="#a8622f" stroke-width="2"/>' +
      '<path d="M-18,0 Q-14,-8 -10,0 Q-6,8 -2,0 Q2,-8 6,0 Q10,8 14,0 Q18,-8 20,0" fill="none" stroke="#a8622f" stroke-width="1.6"/></g>';
  }
  function drawCell() {
    let s = '<rect x="0" y="0" width="420" height="300" fill="' + BG + '"/>';
    s += organ('cytoplasm', '<path d="' + smooth(OUTLINE, true) + '" fill="#f3e8c8"/>' +
      [[110, 160], [180, 90], [240, 230], [310, 160], [200, 200], [250, 90]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.4" fill="#d9c79a"/>').join(''));
    s += organ('cellMembrane', '<path d="' + smooth(OUTLINE, true) + '" fill="none" stroke="#b8863e" stroke-width="5"/>');
    s += organ('mitochondria', MITO.map(([x, y, a]) => mito(x, y, a)).join(''));
    s += organ('nucleus', '<circle cx="212" cy="152" r="44" fill="#b9a3d6" stroke="#6f5598" stroke-width="2.6"/><circle cx="222" cy="142" r="12" fill="#8f74b8"/>');
    return s;
  }
  const bandAround = (pts, w) => {   // a ring round the outline, w inside and outside
    const cx = 208, cy = 150, outer = [], inner = [];
    pts.forEach(([x, y]) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy); outer.push([x + dx / l * w, y + dy / l * w]); inner.push([x - dx / l * w, y - dy / l * w]); });
    // two halves (top and bottom), so each is a simple shape with no seam
    const half = (a, b) => poly(outer.slice(a, b + 1).concat(inner.slice(a, b + 1).reverse()));
    return [half(0, 6), poly(outer.slice(6).concat([outer[0]], [inner[0]], inner.slice(6).reverse()))];
  };
  A.addView('cell', {
    box: [0, 0, 420, 300],
    hits: {
      cellMembrane: bandAround(OUTLINE, 12),
      cytoplasm: [poly([[104, 150], [118, 100], [160, 76], [212, 70], [270, 84], [312, 116], [316, 160], [298, 204], [254, 230], [190, 234], [134, 214], [108, 186]])],
      nucleus: [circ([212, 152], 48)],
      mitochondria: MITO.map(([x, y]) => circ([x, y], 26)),
    },
    anchors: { cellMembrane: [334, 100], cytoplasm: [178, 226], nucleus: [212, 152], mitochondria: [124, 118] },
    draw: drawCell,
  });

  /* ---------- four special cells ---------- */
  function drawSpecial() {
    let s = '<rect x="0" y="0" width="680" height="240" fill="' + BG + '"/>';
    // a red blood cell: a disc with a dip in the middle, no nucleus
    s += organ('redBloodCell', '<ellipse cx="80" cy="120" rx="50" ry="46" fill="#c94a4f" stroke="#8a2a30" stroke-width="2.4"/><ellipse cx="80" cy="120" rx="24" ry="21" fill="#de7a7d"/>');
    // a nerve cell: a body with branches and one long fibre
    s += organ('nerveCell', '<circle cx="206" cy="120" r="22" fill="#f0d58a" stroke="#a88c3c" stroke-width="2.2"/><circle cx="206" cy="120" r="8" fill="#b9a3d6"/>' +
      K.line([[188, 108], [168, 86], [156, 70]], 3, '#a88c3c') + K.line([[192, 136], [170, 156], [160, 176]], 3, '#a88c3c') + K.line([[204, 98], [200, 70]], 3, '#a88c3c') +
      K.line([[228, 120], [262, 118], [296, 124], [318, 120]], 4, '#a88c3c') + K.line([[318, 120], [330, 104]], 2.4, '#a88c3c') + K.line([[318, 120], [332, 136]], 2.4, '#a88c3c'));
    // a muscle cell: long, with stripes
    s += organ('muscleCell', '<path d="M372,120 Q380,92 440,90 Q500,92 508,120 Q500,148 440,150 Q380,148 372,120 Z" fill="#d97b74" stroke="#93413b" stroke-width="2.4"/>' +
      [396, 412, 428, 444, 460, 476, 492].map((x) => K.line([[x, 98], [x, 142]], 1.6, '#b85c55')).join('') + '<ellipse cx="440" cy="120" rx="10" ry="6" fill="#b9a3d6"/>');
    // a ciliated cell: a box with tiny hairs (cilia) on top
    let ci = '<rect x="572" y="96" width="64" height="80" rx="10" fill="#f2c9b4" stroke="#a5655a" stroke-width="2.4"/><circle cx="604" cy="146" r="12" fill="#b9a3d6"/>';
    for (let x = 578; x <= 630; x += 7) ci += K.line([[x, 96], [x + 3, 76], [x + 1, 64]], 2, '#a5655a');
    s += organ('ciliatedCell', ci);
    return s;
  }
  A.addView('special', {
    box: [0, 0, 680, 240],
    hits: {
      redBloodCell: [circ([80, 120], 56)],
      nerveCell: [poly([[146, 60], [214, 60], [236, 104], [340, 100], [340, 142], [236, 140], [216, 150], [152, 186]])],
      muscleCell: [poly([[364, 84], [516, 84], [516, 156], [364, 156]])],
      ciliatedCell: [poly([[564, 56], [644, 56], [644, 184], [564, 184]])],
    },
    anchors: { redBloodCell: [80, 120], nerveCell: [206, 120], muscleCell: [440, 120], ciliatedCell: [604, 130] },
    draw: drawSpecial,
  });

  /* ---------- from a cell to a person ---------- */
  function drawLevels(T) {
    let s = '<rect x="0" y="0" width="700" height="240" fill="' + BG + '"/>';
    const box = (x) => '<rect x="' + x + '" y="40" width="120" height="160" rx="16" fill="#fff" stroke="#e1d7ca" stroke-width="2"/>';
    // 1 a cell
    s += organ('cellL', box(10) + '<circle cx="70" cy="120" r="34" fill="#f3e8c8" stroke="#b8863e" stroke-width="3"/><circle cx="72" cy="118" r="12" fill="#b9a3d6"/>');
    // 2 a tissue: many cells together
    let ti = box(150);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) ti += '<rect x="' + (168 + c * 22) + '" y="' + (78 + r * 22) + '" width="20" height="20" rx="4" fill="#f3e8c8" stroke="#b8863e" stroke-width="1.4"/><circle cx="' + (178 + c * 22) + '" cy="' + (88 + r * 22) + '" r="3.4" fill="#b9a3d6"/>';
    s += organ('tissue', ti);
    // 3 an organ: the stomach
    s += organ('organL', box(290) + '<path d="M330,78 Q356,74 360,96 Q372,92 384,104 Q400,132 380,160 Q356,182 330,170 Q316,160 330,146 Q350,140 344,116 Q326,110 330,78 Z" fill="#e8a0a0" stroke="#a65a5d" stroke-width="2.4"/>');
    // 4 an organ system: the digestive system
    s += organ('system', box(430) + K.line([[490, 58], [490, 92]], 5, '#c98a80') +
      '<path d="M490,92 Q514,90 516,108 Q514,124 494,122 Z" fill="#e8a0a0" stroke="#a65a5d" stroke-width="2"/>' +
      '<rect x="462" y="128" width="58" height="46" rx="14" fill="#f2b9a0" stroke="#b06a55" stroke-width="2"/>' + K.line([[468, 142], [514, 142]], 2, '#b06a55') + K.line([[468, 158], [514, 158]], 2, '#b06a55'));
    // 5 an organism: a whole person
    s += organ('organism', box(570) + '<circle cx="630" cy="70" r="16" fill="' + T.skin + '" stroke="' + T.line + '" stroke-width="2"/>' +
      '<path d="M606,92 Q630,84 654,92 L660,148 L646,150 L644,186 L634,186 L630,152 L626,186 L616,186 L614,150 L600,148 Z" fill="' + T.skin + '" stroke="' + T.line + '" stroke-width="2" stroke-linejoin="round"/>');
    return s;
  }
  const B = (x) => [poly([[x, 40], [x + 120, 40], [x + 120, 200], [x, 200]])];
  A.addView('levels', {
    box: [0, 0, 700, 240],
    hits: { cellL: B(10), tissue: B(150), organL: B(290), system: B(430), organism: B(570) },
    anchors: { cellL: [70, 120], tissue: [210, 120], organL: [350, 124], system: [490, 120], organism: [630, 120] },
    draw: drawLevels,
  });
})();
