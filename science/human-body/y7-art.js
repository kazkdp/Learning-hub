/* My Body – the pictures for Year 7 (y7-art.js; the lesson plan, stages 58 to 73).

   Views     'leg', 'legBent'   a leg from the side, sitting: the thigh muscles straighten and bend the knee
             'jointKinds'       a ball and socket joint (shoulder) and a hinge joint (elbow), cut open, side by side
             'boneOpen'         a thigh bone cut open: the hard bone and the marrow
             'special'          four special cells (from the painted cut-outs, when they are there)
             'levels'           heart muscle cell, tissue, organ, organ system, organism
             'cellGas'          a cell with oxygen outside it, and 'cellGasIn': the oxygen has spread in
             'armCup', 'seesaw' two levers: a pivot, an effort and a load
             'meterArm', 'meterLeg'   a force meter pulled by an arm, and by a leg
             'cellBlur', 'cellSharp'  what the microscope shows, before and after its wheel is turned
   Props     loose things for the scenes, added to BodyArt.props. Painted cut-outs take their place by name.
   The plain drawings are also the outlines ChatGPT paints from (art-brief/guides/). Loaded after play-art.js. */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit, smooth = K.smooth;
  const poly = (p) => ({ p }), circ = (c, r) => ({ c, r });
  // A picture used inside another one leaves its own glow and label layers behind: a view has just one of each.
  const LAYERS = '<g class="glows"></g><g class="marks"></g>';
  const addView = (name, v) => A.addView(name, Object.assign({}, v, { draw: (T, o) => v.draw(T, o).split(LAYERS).join('') }));
  const organ = (id, inner) => '<g class="organ" data-organ="' + id + '">' + inner + '</g>';
  const has = (name) => !!((window.BodyCutouts || {})[name] || {}).src;
  const path = (pts, fill, line, w, more) => '<path d="' + smooth(pts, true) + '" fill="' + fill + '" stroke="' + line + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round" ' + (more || '') + '/>';
  const BONE = '#FBF1DC', BONE_L = '#B79F77', RED = '#C9685C', RED_L = '#8E3F38', BLUE = '#A9C6D2', BLUE_L = '#6C93A4', SKIN = '#EFDAC2', SKIN_L = '#D3B493', BAND = '#EDE7DA', BAND_L = '#A79C88';
  const rot = (o, a, x, y) => [o[0] + x * Math.cos(a) - y * Math.sin(a), o[1] + x * Math.sin(a) + y * Math.cos(a)];
  const mid = (pts) => [Math.round(pts.reduce((t, p) => t + p[0], 0) / pts.length), Math.round(pts.reduce((t, p) => t + p[1], 0) / pts.length)];

  /* ======================================================================
     THE LEG from the side, sitting: the knee straightens (kick) and bends
     ====================================================================== */
  const HIP = [52, 112], KNEE = [238, 120];
  function leg(bent) {
    const a = (bent ? 84 : 3) * Math.PI / 180, S = (x, y) => rot(KNEE, a, x, y);   // S: a point of the lower leg, x down the shin, y behind it when straight
    // the top muscle runs over the kneecap to the front of the shin; the back muscle runs under the knee to the back of the shin
    const cap = bent ? [262, 104] : [246, 97];
    const top = bent ? [[74, 92], [120, 76], [176, 74], [226, 86], [252, 98], [214, 101], [150, 98], [96, 100]]
      : [[74, 90], [110, 62], [158, 52], [204, 64], [234, 90], [204, 100], [150, 99], [96, 100]];
    const back = bent ? [[74, 132], [110, 136], [160, 136], [206, 140], S(30, 10), S(18, 16), [204, 168], [156, 180], [106, 164]]
      : [[74, 134], [120, 138], [176, 140], [226, 143], S(26, 15), S(24, 20), [220, 156], [160, 160], [104, 152]];
    return { a, S, cap, top, back };
  }
  function drawLeg(T, bent) {
    const g = leg(bent), S = g.S, ankle = S(142, 2);
    const seg = (a, b, w) => K.seg(a, b, w + 4, SKIN_L) + K.seg(a, b, w, SKIN);
    const foot = [S(134, 14), S(164, 18), S(172, 4), S(170, -40), S(160, -54), S(148, -44), S(136, -14)];
    let s = seg([80, 118], [226, 122], 136) + path(foot, SKIN, SKIN_L, 3) + seg(S(-4, 0), ankle, 62) + '<circle cx="226" cy="122" r="68" fill="' + SKIN + '"/>' + K.seg(S(20, 0), ankle, 62, SKIN);
    // the shin bones, the thigh bone, the kneecap
    s += organ('shinBones', K.seg(S(20, 13), S(136, 10), 9, BONE_L) + K.seg(S(20, 13), S(136, 10), 5.5, BONE) + K.seg(S(14, -2), S(142, -2), 18, BONE_L) + K.seg(S(14, -2), S(142, -2), 13.5, BONE));
    s += organ('footBones', path([S(142, 10), S(162, 12), S(166, 0), S(165, -34), S(156, -46), S(150, -36), S(142, -10)], BONE, BONE_L, 2.4));
    s += organ('thighBone', K.seg(HIP, [228, 118], 23, BONE_L) + K.seg(HIP, [228, 118], 18.5, BONE) + '<circle cx="' + HIP[0] + '" cy="' + HIP[1] + '" r="17" fill="' + BONE + '" stroke="' + BONE_L + '" stroke-width="2.4"/><circle cx="230" cy="119" r="17" fill="' + BONE + '" stroke="' + BONE_L + '" stroke-width="2.4"/>');
    const tendon = (list) => K.line(list, 8, BAND_L) + K.line(list, 5, BAND);
    s += organ('hamstrings', tendon([g.back[3], g.S(28, 12)]) + path(g.back, RED, RED_L));
    s += organ('quadriceps', tendon([g.top[4], g.cap, S(30, -11)]) + path(g.top, RED, RED_L));
    s += organ('kneecap', '<ellipse cx="' + g.cap[0] + '" cy="' + g.cap[1] + '" rx="12" ry="8.5" fill="' + BONE + '" stroke="' + BONE_L + '" stroke-width="2.4" transform="rotate(' + (bent ? 44 : 4) + ' ' + g.cap[0] + ' ' + g.cap[1] + ')"/>');
    return s;
  }
  [['leg', false], ['legBent', true]].forEach(([name, bent]) => {
    const g = leg(bent), S = g.S;
    const shin = [S(26, -14), S(136, -14), S(136, 16), S(26, 20)], thigh = [[60, 104], [226, 108], [226, 130], [60, 124]];
    addView(name, {
      box: [0, 40, 440, 300], draw: (T) => drawLeg(T, bent),
      hits: { quadriceps: [poly(g.top)], hamstrings: [poly(g.back)], thighBone: [poly(thigh)], femur: [poly(thigh)], kneecap: [circ(g.cap, 14)], shinBones: [poly(shin)], knee: [circ(KNEE, 26)] },
      anchors: { quadriceps: mid(g.top), hamstrings: mid(g.back), thighBone: [130, 113], femur: [130, 113], kneecap: g.cap, shinBones: S(90, 0).map(Math.round), knee: KNEE, footBones: S(150, -10).map(Math.round) },
    });
  });

  /* ======================================================================
     TWO KINDS OF JOINT, cut open
     ====================================================================== */
  const BALL = [168, 118];
  function drawJoints() {
    let s = '';
    // ball and socket: a cup in the shoulder blade, and the round top of the arm bone
    s += organ('socketBone', path([[60, 34], [112, 26], [132, 58], [120, 92], [116, 126], [126, 158], [140, 178], [112, 214], [70, 206], [46, 150], [42, 84]], BONE, BONE_L, 3));
    s += organ('ballBone', path([[176, 78], [208, 96], [212, 130], [226, 178], [262, 268], [224, 284], [190, 200], [168, 160], [140, 146], [128, 116], [142, 84]], BONE, BONE_L, 3));
    // hinge: a rounded end that sits in a hollow
    s += organ('hingeTop', path([[404, 18], [452, 18], [450, 88], [480, 112], [482, 142], [452, 160], [404, 160], [376, 142], [378, 112], [406, 88]], BONE, BONE_L, 3));
    s += organ('hingeBottom', path([[362, 158], [384, 164], [404, 180], [430, 184], [456, 180], [476, 164], [498, 156], [496, 190], [460, 214], [456, 286], [406, 286], [402, 214], [366, 194]], BONE, BONE_L, 3));
    // cartilage: a smooth blue layer where the bones meet
    const arc = (d) => '<path d="' + d + '" fill="none" stroke="' + BLUE_L + '" stroke-width="13" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + BLUE + '" stroke-width="9" stroke-linecap="round"/>';
    s += organ('cartilage', arc('M158 78 Q126 92 128 124 Q132 148 156 158') + arc('M382 142 Q398 168 430 169 Q462 168 478 142'));
    // ligaments: strong straps from bone to bone
    const strap = (l) => K.line(l, 17, BAND_L) + K.line(l, 12.5, BAND);
    s += organ('ligament', strap([[104, 40], [150, 48], [196, 84]]) + strap([[492, 104], [506, 148], [482, 206]]));
    return s;
  }
  // a band along some points, w to each side (the tap area of a strap or a thin layer)
  const strip = (pts, w) => {
    const side = (s) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * w * s, p[1] + (b[0] - a[0]) / l * w * s]; });
    return poly(side(1).concat(side(-1).reverse()));
  };
  addView('jointKinds', {
    box: [0, 0, 560, 300], draw: drawJoints,
    hits: { ballSocket: [poly([[36, 20], [240, 20], [280, 290], [36, 290]])], hingeJoint: [poly([[340, 8], [530, 8], [530, 292], [340, 292]])],
      cartilage: [strip([[158, 76], [136, 92], [127, 118], [134, 144], [156, 160]], 13), strip([[382, 142], [402, 160], [430, 168], [458, 160], [478, 142]], 13)],
      ligament: [strip([[104, 40], [150, 48], [196, 84]], 13), strip([[492, 104], [505, 146], [483, 206]], 13)] },
    anchors: { ballSocket: BALL, hingeJoint: [430, 122], cartilage: [402, 160], ligament: [500, 140] },
  });

  /* ======================================================================
     A THIGH BONE, cut open
     ====================================================================== */
  function drawBoneOpen() {
    let s = organ('hardBone', path([[36, 96], [70, 74], [104, 92], [132, 118], [330, 122], [372, 92], [418, 82], [446, 112], [436, 148], [450, 184], [424, 214], [378, 206], [334, 186], [134, 188], [108, 212], [72, 222], [48, 196], [56, 160], [34, 132]], BONE, BONE_L, 3.4));
    s += '<rect x="126" y="130" width="214" height="46" rx="23" fill="#EBD8B2" stroke="' + BONE_L + '" stroke-width="2.6"/>';
    s += organ('marrow', '<rect x="136" y="137" width="194" height="32" rx="16" fill="#B9544B" stroke="#8E3F38" stroke-width="2.4"/>' +
      [[158, 148], [178, 158], [200, 146], [222, 157], [246, 148], [268, 158], [290, 147], [310, 156]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="4.6" fill="#D98A7D"/>').join(''));
    return s;
  }
  addView('boneOpen', {
    box: [0, 0, 480, 320], draw: drawBoneOpen,
    hits: { marrow: [poly([[132, 134], [334, 134], [334, 172], [132, 172]])], hardBone: [circ([80, 148], 50), circ([410, 148], 48)] },
    anchors: { marrow: [233, 153], hardBone: [82, 146] },
  });

  /* ======================================================================
     LOOSE THINGS
     ====================================================================== */
  const P = A.props, C = window.BodyCutouts || {};
  const L = (d, c, w, more) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" ' + (more || '') + '/>';
  const F = (d, c, more) => '<path d="' + d + '" fill="' + c + '" ' + (more || '') + '/>';
  const nucleus = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#A48FC0" stroke="#75608F" stroke-width="2"/>';
  const muscleCell = (x, y, w, h) => {
    let s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="#D98679" stroke="' + RED_L + '" stroke-width="2.6"/>';
    for (let i = x + h * 0.7; i < x + w - h * 0.5; i += 15) s += L('M' + i + ' ' + (y + 5) + 'v' + (h - 10), '#BC6459', 3.4);
    return s + '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" rx="' + Math.min(15, h * 0.42) + '" ry="' + h * 0.24 + '" fill="#A48FC0" stroke="#75608F" stroke-width="2"/>';
  };
  let skin = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    const x = 8 + c * 42 + (r % 2 ? 20 : 0), y = 8 + r * 42, j = (r * 7 + c * 5) % 7 - 3;
    skin += path([[x + 3, y + 4], [x + 22 + j, y], [x + 40, y + 5], [x + 41, y + 22 - j], [x + 38, y + 39], [x + 18 - j, y + 41], [x + 1, y + 37], [x, y + 20 + j]], '#EBC9AE', '#B98A6A', 2.4) + nucleus(x + 21 + j, y + 21, 6.5);
  }
  Object.assign(P, {
    'cell-red': [170, 150, '<ellipse cx="85" cy="75" rx="78" ry="67" fill="#C2554F" stroke="#8A342F" stroke-width="3"/><ellipse cx="85" cy="72" rx="37" ry="29" fill="#D98079"/>'],
    'cell-nerve': [330, 170, L('M66 62L40 22M62 88L18 92M74 108L52 150M92 58L104 18', '#C79B45', 9) + L('M98 84C160 70 200 104 268 82', '#C79B45', 11) + L('M268 82L306 46M268 82L318 86M268 82L302 124', '#C79B45', 7) + '<circle cx="78" cy="84" r="31" fill="#EBCB74" stroke="#A97F2E" stroke-width="3"/>' + nucleus(78, 84, 11)],
    'cell-muscle': [330, 80, muscleCell(6, 12, 318, 56)],
    'cell-cilia': [150, 210, [28, 42, 56, 70, 84, 98, 112, 124].map((x, i) => L('M' + x + ' 70q' + (i % 2 ? 7 : -5) + ' -28 4 -54', '#A5655A', 5)).join('') + '<rect x="18" y="66" width="116" height="134" rx="18" fill="#EDC3AE" stroke="#A5655A" stroke-width="3"/>' + nucleus(76, 146, 22)],
    'muscle-tissue': [260, 180, [0, 1, 2, 3, 4].map((r) => muscleCell(6 + (r % 2) * 10, 6 + r * 34, 236, 30)).join('')],
    'skin-cells': [286, 184, skin],
    microscope: [200, 250, F('M22 214h156v22c0 6-4 10-10 10H32c-6 0-10-4-10-10z', '#4F6672') + F('M118 70c50 8 66 64 34 106l-24 38h-34c30-24 50-52 48-84-2-18-14-28-34-32z', '#6C8794') + F('M52 34l34-16 54 112-34 16z', '#8FA8B3') + F('M42 14l40-10 8 22-36 16z', '#4F6672') + F('M88 140l34-16 8 18-32 16z', '#4F6672') + F('M36 172h98v14H36z', '#4F6672') + '<circle cx="148" cy="172" r="19" fill="#D9A441" stroke="#A97B28" stroke-width="4"/>'],
    mug: [150, 120, L('M104 36c42-8 44 52-4 48', '#5B86A5', 13) + F('M12 12h98l-8 92c-1 8-6 12-14 12H34c-8 0-13-4-14-12z', '#7FA7C9') + '<ellipse cx="61" cy="14" rx="49" ry="9" fill="#5B86A5"/>'],
    'force-meter': [90, 320, '<circle cx="45" cy="20" r="14" fill="none" stroke="#8C979D" stroke-width="7"/>' + F('M22 38h46c6 0 10 4 10 10v186c0 6-4 10-10 10H22c-6 0-10-4-10-10V48c0-6 4-10 10-10z', '#D9A441') + '<rect x="24" y="52" width="42" height="178" rx="5" fill="#FBF6EA"/>' + [0, 1, 2, 3, 4, 5].map((i) => L('M28 ' + (68 + i * 29) + 'h16', '#7A6A52', 3.4)).join('') + L('M45 244v26c26 0 26 40 0 40-14 0-18-10-14-18', '#8C979D', 7)],
    seesaw: [380, 130, F('M190 52l44 70h-88z', '#6C8794') + '<rect x="8" y="38" width="364" height="18" rx="9" fill="#C99B5C" stroke="#94683A" stroke-width="3"/><circle cx="190" cy="50" r="8" fill="#4F6672"/>'],
    dropper: [70, 220, F('M20 8c0-10 30-10 30 0v44H20z', '#5B86A5') + F('M16 50h38v14H16z', '#46708E') + F('M22 64h26v90L38 196h-6L22 154z', '#E4EDF0', 'stroke="#8FA8B3" stroke-width="3"') + F('M25 118h20v34l-8 34h-4l-8-34z', '#5E7FB0')],
    'ball-red': [90, 90, '<circle cx="45" cy="45" r="42" fill="#C2655A"/>' + L('M20 34c4-10 12-16 22-18', '#E09A90', 6)],
  });
  // The glass of water: clear, with a drop of colour just in, and with the colour spread all through it.
  const GLASS = F('M14 8h142l-13 172c-1 8-6 12-13 12H40c-7 0-12-4-13-12z', '#DCE9ED', 'stroke="#8FA8B3" stroke-width="4"');
  const glass = has('glass') ? () => A.propSvg('glass', 0, 0, 170) : () => GLASS + F('M21 44h128l-10 134c-1 6-4 8-9 8H40c-5 0-8-2-9-8z', '#C4DBE3');
  const dots = (list, r) => list.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 5) + '" fill="#4E70A6"/>').join('');
  const NEAR = [[74, 62], [86, 58], [98, 64], [80, 72], [92, 72], [70, 74], [104, 74], [86, 82], [76, 86], [97, 85], [88, 94], [80, 66], [92, 64], [84, 76]];
  const FAR = [[38, 66], [66, 58], [98, 64], [130, 62], [48, 92], [82, 86], [116, 94], [44, 120], [74, 118], [102, 126], [128, 122], [54, 150], [86, 152], [116, 154]];
  const GH = has('glass') ? 170 * C.glass.px[1] / C.glass.px[0] : 196;
  P['water-clear'] = [170, GH, glass()];
  P['water-near'] = [170, GH, glass() + dots(NEAR)];
  P['water-far'] = [170, GH, glass() + dots(FAR)];

  // the special cells by their own names, for the cards
  [['redBloodCell', 'cell-red'], ['nerveCell', 'cell-nerve'], ['muscleCell', 'cell-muscle'], ['ciliatedCell', 'cell-cilia']].forEach(([id, name]) => { P[id] = P[name]; if (C[name]) C[id] = C[name]; });

  /* ======================================================================
     PICTURES MADE FROM THE LOOSE THINGS
     ====================================================================== */
  const size = (name, w) => { const c = C[name], p = P[name]; return c && c.src ? w * c.px[1] / c.px[0] : w * p[1] / p[0]; };
  const inside = (name, cx, cy, w) => A.propSvg(name, cx - w / 2, cy - size(name, w) / 2, w);

  // four special cells
  const SP = { redBloodCell: ['cell-red', 82, 120, 118], nerveCell: ['cell-nerve', 270, 120, 206], muscleCell: ['cell-muscle', 490, 120, 190], ciliatedCell: ['cell-cilia', 652, 120, 106] };
  const spHits = {}, spAt = {};
  Object.keys(SP).forEach((id) => { const [n, x, y, w] = SP[id], h = Math.max(70, size(n, w)); spHits[id] = [poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]])]; spAt[id] = [x, y]; });
  addView('special', { box: [0, 0, 730, 240], hits: spHits, anchors: spAt, draw: () => Object.keys(SP).map((id) => organ(id, inside(...SP[id]))).join('') });

  // from a heart muscle cell to a person: five sand cards in a row
  const X5 = { cellL: 10, tissue: 150, organL: 290, system: 430, organism: 570 };
  const mini = (view, x, y, w, h) => '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="' + A.box(view).join(' ') + '">' + A.svg(view).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>';
  addView('levels', {
    box: [0, 24, 700, 192],
    hits: Object.keys(X5).reduce((h, id) => { h[id] = [poly([[X5[id] + 10, 44], [X5[id] + 110, 44], [X5[id] + 110, 196], [X5[id] + 10, 196]])]; return h; }, {}),
    anchors: Object.keys(X5).reduce((h, id) => { h[id] = [X5[id] + 60, 120]; return h; }, {}),
    draw: () => Object.keys(X5).map((id) => organ(id, '<rect x="' + X5[id] + '" y="34" width="120" height="172" rx="12" fill="#F6F0E4" stroke="#D8C7A4" stroke-width="2"/>' + ({
      cellL: () => inside('cell-muscle', 70, 120, 100), tissue: () => inside('muscle-tissue', 210, 120, 104),
      organL: () => (has('heart') ? inside('heart', 350, 120, 96) : '<g transform="translate(290 60) scale(.33)">' + A.drawing('heart') + '</g>'),
      system: () => mini('bloodFig', 436, 40, 108, 160), organism: () => mini('front', 576, 40, 108, 160),
    })[id]())).join(''),
  });

  // oxygen spreading into a cell
  const CP = (window.BodyPlates || {}).cell;
  const cellAt = (x) => '<svg x="' + x + '" y="0" width="420" height="300" viewBox="0 0 420 300">' + (CP ? '<image href="' + CP.src + '" x="0" y="0" width="420" height="300" preserveAspectRatio="none"/>' : A.drawing('cell').replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<rect[^>]*fill="#F6F0E4"\/>/, '')) + '</svg>';
  const o2 = (list) => list.map(([x, y]) => A.propSvg('oxygen', x - 13, y - 13, 26)).join('');
  const OUT = [[36, 60], [76, 40], [112, 74], [52, 104], [98, 122], [34, 150], [78, 166], [122, 172], [44, 206], [92, 222], [130, 250], [60, 260]];
  const IN = [[44, 70], [92, 110], [50, 190], [104, 236], [252, 104], [300, 84], [276, 214], [330, 232], [420, 90], [452, 150], [408, 218], [240, 160]];
  const gas = { outsideCell: [poly([[14, 20], [146, 20], [176, 110], [170, 200], [146, 284], [14, 284]])], insideCell: [circ([348, 152], 106)] };
  [['cellGas', OUT], ['cellGasIn', IN]].forEach(([v, list]) => addView(v, { box: [-70, 0, 630, 300], hits: gas, anchors: { outsideCell: [76, 150], insideCell: [400, 230] }, draw: () => cellAt(140) + organ('oxygen', o2(list)) }));

  // (and the other way round: the cell on the left, the oxygen on the right)
  const flip = (list) => list.map(([x, y]) => [560 - x, y]);
  const gasR = { outsideCell: [poly(flip(gas.outsideCell[0].p))], insideCell: [circ([212, 152], 106)] };
  [['cellGasR', OUT], ['cellGasRIn', IN]].forEach(([v, list]) => addView(v, { box: [-50, 0, 610, 300], hits: gasR, anchors: { outsideCell: [484, 150], insideCell: [160, 230] }, draw: () => cellAt(0) + organ('oxygen', o2(flip(list))) }));
  // a drop of colour in water, before and after it has spread
  const water = { dropSpot: [circ([87, 72], 32)], restWater: [poly([[28, 112], [142, 112], [134, 184], [36, 184]])] };
  [['waterNear', 'water-near'], ['waterFar', 'water-far']].forEach(([v, name]) => addView(v, { box: [-20, -6, 210, 212], hits: water, anchors: { dropSpot: [87, 72], restWater: [87, 150] }, draw: () => A.propSvg(name, 0, 0, 170) }));

  // the food tube and the lungs, each on the whole body
  const onBody = (view, box, ids) => () => A.svg('front').replace(/^<svg[^>]*>|<\/svg>$/g, '') + ids.map((q) => (has(q[0]) ? A.propSvg(q[0], q[1] - q[3] / 2, q[2] - q[3] * C[q[0]].px[1] / C[q[0]].px[0] / 2, q[3]) : '')).join('');
  const TUBE = (d, w) => '<path d="' + d + '" fill="none" stroke="#B06A5E" stroke-width="' + (w + 4) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#E3A899" stroke-width="' + w + '" stroke-linecap="round"/>';
  const digest = onBody('front', null, [['liver', 226, 338, 74], ['stomach', 272, 346, 56], ['largeIntestine', 250, 424, 98], ['smallIntestine', 250, 424, 62]]);
  const breathe = onBody('front', null, [['lungs', 250, 262, 112]]);
  addView('digestFig', { box: A.box('front'), hits: {}, anchors: { head: [250, 60] }, draw: () => digest().replace('</g><g class="glows">', TUBE('M251 126C252 200 256 270 268 322', 9) + '</g><g class="glows">') });
  addView('breatheFig', { box: A.box('front'), hits: {}, anchors: { head: [250, 60] }, draw: () => breathe().replace('</g><g class="glows">', TUBE('M251 104V226', 11) + '</g><g class="glows">') });

  // the brain, and the nerves that go from it to every part (one side is drawn, and the other is its mirror)
  const NERVES = ['M250 90V430', 'M250 190C290 188 330 196 344 230C356 300 372 380 398 480', 'M250 260C276 268 296 282 306 302', 'M250 320C274 328 290 342 300 360', 'M250 430C276 450 292 480 296 540C300 640 300 740 306 850'];
  const nerves = NERVES.map((d) => '<path d="' + d + '"/>').join('');
  addView('nerveFig', { box: A.box('front'), hits: {}, anchors: { head: [250, 60] }, draw: () => onBody('front', null, [['brain', 250, 41, 60]])().replace('</g><g class="glows">',
    [['#A97F2E', 9], ['#EBCB74', 5.5]].map(([c, w]) => '<g fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round">' + nerves + '<g transform="translate(500 0) scale(-1 1)">' + nerves + '</g></g>').join('') + '</g><g class="glows">') });

  // three organ systems at a time, each on the same whole body
  const X3 = [10, 200, 390];
  const systems = (view, ids, draw) => addView(view, {
    box: [-90, 0, 664, 360],
    hits: ids.reduce((h, id, i) => { h[id] = [poly([[X3[i] + 16, 26], [X3[i] + 154, 26], [X3[i] + 154, 334], [X3[i] + 16, 334]])]; return h; }, {}),
    anchors: ids.reduce((h, id, i) => { h[id] = [X3[i] + 85, 180]; return h; }, {}),
    draw: () => ids.map((id, i) => organ(id, '<rect x="' + X3[i] + '" y="10" width="170" height="340" rx="14" fill="#F6F0E4" stroke="#D8C7A4" stroke-width="2"/>' + mini(draw[i], X3[i] + 8, 18, 154, 324))).join(''),
  });
  systems('systemsA', ['digestiveS', 'breathingS', 'circulatoryS'], ['digestFig', 'breatheFig', 'bloodFig']);
  systems('systemsB', ['skeletalS', 'muscularS', 'nervousS'], ['skeleton', 'muscles', 'nerveFig']);

  // the straight arm again, with its two forearm bones pointed at in two places, so their names never sit together
  const ARMP = (window.BodyPlates || {}).arm, E0 = A.anchor('arm', 'elbow'), rad = A.anchor('arm', 'radius'), uln = A.anchor('arm', 'ulna');
  addView('armNames', { box: A.box('arm'), hits: A.hits('arm'), anchors: { humerus: A.anchor('arm', 'humerus'), radius: [Math.round(E0[0] + 48), Math.round(rad[1] + (E0[1] - rad[1]) * 0.05 - 1)], ulna: [Math.round(uln[0] + 14), uln[1]] },
    draw: () => (ARMP ? '<image href="' + ARMP.src + '" x="0" y="60" width="420" height="260" preserveAspectRatio="none"/>' : A.drawing('arm').replace(/^<svg[^>]*>|<\/svg>$/g, '')) });

  // the skeleton, closer: the legs, and the chest
  const SKH = A.hits('skeleton'), SKA = (id) => A.anchor('skeleton', id);
  const skeleton = () => A.svg('skeleton').replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const closer = (view, box, ids, at) => addView(view, { box, draw: skeleton, hits: ids.reduce((h, id) => { h[id] = SKH[id]; return h; }, {}), anchors: ids.reduce((h, id) => { h[id] = (at || {})[id] || SKA(id); return h; }, {}) });
  closer('skeletonLegs', [140, 462, 220, 396], ['femur', 'tibia', 'fibula', 'kneecap']);
  closer('skeletonChest', [110, 140, 280, 300], ['clavicle', 'sternum', 'scapula', 'vertebrae', 'ribs', 'humerus'], { vertebrae: [250, 370] });

  // the arm and a seesaw, each a lever
  const BENT = (window.BodyPlates || {}).armBent, oldCup = { hits: A.hits('armCup') };
  addView('armCup', {
    box: [0, -40, 420, 340],
    hits: Object.assign({}, oldCup.hits, { pivot: [circ([212, 196], 26)], effort: oldCup.hits.biceps, load: [circ([268, 14], 44)] }),
    anchors: { pivot: [212, 196], effort: A.anchor('armBent', 'biceps'), load: [268, 14], biceps: A.anchor('armBent', 'biceps'), elbow: [212, 196] },
    draw: () => (BENT ? '<image href="' + BENT.src + '" x="0" y="0" width="420" height="300" preserveAspectRatio="none"/>' : A.drawing('armBent').replace(/^<svg[^>]*>|<\/svg>$/g, '')) + organ('load', inside('mug', 276, 14, 82)),
  });
  addView('seesaw', {
    box: [0, 0, 460, 240],
    draw: () => organ('pivot', inside('seesaw', 230, 160, 380)) + organ('load', inside('mug', 82, 82, 96)) +
      organ('effort', '<path d="M378 26v70m-24-26l24 28 24-28" fill="none" stroke="#4F7A5B" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'),
    hits: { pivot: [circ([230, 170], 46)], load: [circ([82, 82], 58)], effort: [circ([378, 66], 56)] },
    anchors: { pivot: [230, 160], load: [82, 90], effort: [378, 70] },
  });

  // reading a force meter: the scale goes from 0 to 100 newtons, and the pointer stops at one of its marks
  const meter = (n, who) => {
    const k = 300 / 320, x = 210, top = 10, y = (v) => top + (68 + v / 20 * 29) * k;
    let s = A.propSvg('force-meter', x, top, 90 * k);
    if (!has('force-meter')) s = '<svg x="' + x + '" y="' + top + '" width="' + 90 * k + '" height="300" viewBox="0 0 90 320">' + P['force-meter'][2] + '</svg>';
    for (let v = 0; v <= 100; v += 20) s += '<text x="' + (x - 14) + '" y="' + (y(v) + 7) + '" text-anchor="end" font-family="Lexend, sans-serif" font-size="20" fill="#5B4E3C">' + v + '</text>';
    s += organ('pointer', '<path d="M' + (x + 78) + ' ' + y(n) + 'l22 -12v24z" fill="#B5523F"/><path d="M' + (x + 26) + ' ' + y(n) + 'h52" stroke="#B5523F" stroke-width="5"/>');
    return s + '<text x="' + (x + 42) + '" y="332" text-anchor="middle" font-family="Lexend, sans-serif" font-size="20" fill="#5B4E3C">newtons (N)</text>' + mini(who === 'arm' ? 'armBent' : 'leg', 6, 100, 150, 104);
  };
  [20, 40, 60, 80].forEach((n) => ['arm', 'leg'].forEach((who) => addView('meter-' + who + n, { box: [0, 0, 360, 344], draw: () => meter(n, who), hits: {}, anchors: {} })));

  // the arm's meter and the leg's meter, side by side: which muscle pulled harder?
  const pull = { forceMeter: [poly([[150, 0], [340, 0], [340, 320], [150, 320]])] };
  ['arm', 'leg'].forEach((who) => [20, 40, 60, 80].forEach((n) => { const v = 'meter-' + who + n; A.hits(v).forceMeter = pull.forceMeter; }));
  [[40, 80], [60, 20], [20, 60], [80, 40]].forEach(([a, l]) => addView('meters-' + a + '-' + l, {
    box: [0, 0, 730, 344], draw: () => '<g>' + meter(a, 'arm') + '</g><g transform="translate(370 0)">' + meter(l, 'leg') + '</g>',
    hits: { biceps: [poly([[0, 0], [355, 0], [355, 344], [0, 344]])], quadriceps: [poly([[375, 0], [730, 0], [730, 344], [375, 344]])] },
    anchors: { biceps: [80, 150], quadriceps: [450, 150] },
  }));

  // what the microscope shows
  [['cellBlur', 7], ['cellSharp', 0]].forEach(([v, blur]) => addView(v, {
    box: [-70, 0, 530, 320],
    draw: () => '<defs><clipPath id="eyepiece"><circle cx="300" cy="160" r="142"/></clipPath><filter id="soft"><feGaussianBlur stdDeviation="' + blur + '"/></filter></defs>' +
      '<circle cx="300" cy="160" r="150" fill="#4F6672"/><g clip-path="url(#eyepiece)"><rect x="150" y="10" width="300" height="300" fill="#F3E3CF"/><g' + (blur ? ' filter="url(#soft)"' : '') + '>' + inside('skin-cells', 300, 160, 470) + '</g></g>' + organ('microscope', inside('microscope', 78, 190, 150)),
    hits: { wheel: [circ([114, 200], 34)], cells: [circ([300, 160], 140)], microscope: [poly([[14, 100], [60, 92], [126, 164], [134, 236], [140, 284], [6, 284], [12, 236], [66, 220]])] },
    anchors: { wheel: [114, 207], cells: [300, 160], microscope: [60, 150] },
  }));

  /* ======================================================================
     ONE PART OF A CELL, AND ONE JOINT, as a small picture for the cards
     ====================================================================== */
  const cellInner = () => (CP ? '<image href="' + CP.src + '" x="0" y="0" width="420" height="300" preserveAspectRatio="none"/>' : A.drawing('cell').replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<rect[^>]*fill="#F6F0E4"\/>/, ''));
  const shape = (sh) => (sh.c ? '<circle cx="' + sh.c[0] + '" cy="' + sh.c[1] + '" r="' + sh.r + '"/>' : '<polygon points="' + sh.p.map((q) => q.join(',')).join(' ') + '"/>');
  const cellBit = (id) => '<defs><clipPath id="bit-' + id + '">' + A.hits('cell')[id].map(shape).join('') + '</clipPath></defs>';
  // the whole cell, pale, with this part in full colour
  ['cellMembrane', 'cytoplasm', 'nucleus', 'mitochondria'].forEach((id) => { P[id] = [420, 300, cellBit(id) + '<g opacity=".28">' + cellInner() + '</g><g clip-path="url(#bit-' + id + ')">' + cellInner() + '</g>' +
    (id === 'cytoplasm' ? A.hits('cell').nucleus.concat(A.hits('cell').mitochondria).map((sh) => shape(sh).replace('/>', ' fill="#F7F0DD" opacity=".72"/>')).join('') : '')]; });
  // the nucleus and the mitochondria can also come out of the cell and go back (BodyArt.piece)
  const pieceOf = A.piece, bits = { nucleus: [158, 98, 108, 108], mitochondria: null };
  const one = A.hits('cell').mitochondria[0]; bits.mitochondria = [one.c[0] - 30, one.c[1] - 30, 60, 60];
  const onlyFirst = { nucleus: A.hits('cell').nucleus, mitochondria: [one] };
  A.piece = (id, half) => {
    const b = bits[id]; if (!b) return pieceOf(id, half);
    return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + b.join(' ') + '"><defs><clipPath id="cut-' + id + '">' + onlyFirst[id].map(shape).join('') + '</clipPath></defs><g clip-path="url(#cut-' + id + ')">' + cellInner() + '</g></svg>', w: b[2], h: b[3], box: b, view: 'cell' };
  };
  // the joints, each cut out of the skeleton
  const jointPic = (view, x, y, r) => [2 * r, 2 * r, '<defs><clipPath id="jp' + x + '-' + y + '"><circle cx="' + r + '" cy="' + r + '" r="' + r + '"/></clipPath></defs><g clip-path="url(#jp' + x + '-' + y + ')"><rect width="' + 2 * r + '" height="' + 2 * r + '" fill="#EFE3CB"/>' +
    '<g transform="translate(' + (r - x) + ' ' + (r - y) + ')">' + A.svg(view).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(LAYERS, '') + '</g></g>'];
  ['shoulder', 'elbow', 'hip', 'knee'].forEach((id) => { const q = SKA(id); P['joint-' + id] = jointPic('skeleton', q[0], q[1], 52); });
  P.marrow = [214, 78, '<g transform="translate(-126 -114)">' + drawBoneOpen() + '</g>'];
  if ((window.BodyPlates || {}).boneOpen) P.marrow[2] = '<image href="' + BodyPlates.boneOpen.src + '" x="-126" y="-114" width="480" height="320" preserveAspectRatio="none"/>';

  A.addWhere('armNames', [366, 310], 92); A.addWhere('systemsA systemsB', [250, 300], 150); A.addWhere('levels', [256, 256], 60);
  A.addWhere('skeletonLegs', [250, 660], 190); A.addWhere('skeletonChest', [250, 260], 120);
  A.addWhere('cellGasR cellGasRIn', [92, 500], 26);
  A.addWhere('meter-arm20 meter-arm40 meter-arm60 meter-arm80', [366, 310], 92); A.addWhere('meter-leg20 meter-leg40 meter-leg60 meter-leg80', [312, 620], 110);
  A.addWhere('leg legBent', [312, 620], 110); A.addWhere('jointKinds', [340, 212], 46); A.addWhere('boneOpen', [290, 560], 60);
  A.addWhere('cell cellGas cellGasIn cellBlur cellSharp', [92, 500], 26); A.addWhere('armCup', [366, 310], 92);
  // these pictures fill the top left corner, so the small whole body sits in the bottom one
  ['leg', 'legBent', 'boneOpen', 'jointKinds', 'levels', 'meter-leg20', 'meter-leg40', 'meter-leg60', 'meter-leg80'].forEach((v) => { A.where(v).low = true; });
})();
