/* My Body – the pictures the Year 3 and 4 scenes and games need besides the body itself (play-art.js):

   'signals'   the figure with its brain showing: a message runs from the brain, down the arm, to the hand.
   'eyeBrain'  an apple in front of a head seen from the side, with the brain showing: a message runs from the eye.
   BodyArt.piece(id)  one part cut out on its own (a bone, a muscle, an organ), to lift out, drag and put back:
               { svg, w, h, box } from its drawing, or a small picture of it where it is painted (a foot, an ear).
   BodyArt.props      loose paper things: animals, food, everyday things. { name: [w, h, svg] }

   All of these are plain paper stand-ins. Painted cut-outs (art/manifest.js: BodyCutouts, made by
   art-brief/prepare.py) take their place by name as soon as they arrive. Loaded after every other *-art.js. */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit;
  const poly = (p) => ({ p }), circ = (c, r) => ({ c, r });
  const organ = (id, inner) => '<g class="organ" data-organ="' + id + '">' + inner + '</g>';
  const flip = (pts) => pts.map(([x, y]) => [500 - x, y]);

  /* ---------- painted pictures that are cut into parts (art/parts.js) take over their views ----------
     Their tap areas and label points come from the same shapes they were cut with. The inside of the tummy keeps its
     own tap areas (its picture was painted on them) and its food dot. */
  const CUT = window.BodyParts || {};
  Object.keys(CUT).forEach((view) => {
    const P = CUT[view], old = { hits: A.hits(view), draw: (id) => A.anchor(view, id) }, keep = view === 'inside', anchors = {};
    Object.keys(old.hits).concat(Object.keys(P.hits)).forEach((id) => { anchors[id] = (!keep && P.anchors[id]) || old.draw(id) || P.anchors[id]; });
    A.addView(view, {
      box: P.box, anchors, hits: keep ? old.hits : Object.assign({}, old.hits, P.hits), flaps: A.flaps(view),
      draw: (T, o) => A.partsSvg(view, o) + (o && o.food ? '<circle class="food-dot" cx="' + o.food[0] + '" cy="' + o.food[1] + '" r="8" fill="#D98A3D" stroke="#FFF8EA" stroke-width="2.5"/>' : ''),
    });
  });
  // The painted eye in bright and in dim light: the same picture with its pupil small, or wide open.
  if ((window.BodyPlates || {}).eye) {
    const eyeWith = (r) => {
      let s = '<image href="' + window.BodyPlates.eye.src + '" x="0" y="0" width="400" height="260" preserveAspectRatio="none"/>';
      if (r < 24) {
        s += '<circle cx="200" cy="146" r="28" fill="#7A4E30"/>';
        for (let i = 0; i < 18; i++) { const w = i * Math.PI / 9; s += K.line([[200 + Math.cos(w) * (r + 3), 146 + Math.sin(w) * (r + 3)], [200 + Math.cos(w) * 30, 146 + Math.sin(w) * 30]], 1.3, '#9E7350'); }
      }
      return s + '<circle cx="200.5" cy="147.5" r="' + (r + 1.6) + '" fill="#4A2D1A" opacity=".55"/><circle cx="200" cy="146" r="' + r + '" fill="#211D1B"/><circle cx="222" cy="126" r="9" fill="#F4EFE6"/>';
    };
    [['eyeBright', 11], ['eyeDim', 42]].forEach(([v, r]) => {
      const anchors = {}; Object.keys(A.hits(v)).forEach((id) => { anchors[id] = A.anchor(v, id); });
      A.addView(v, { box: A.box(v), hits: A.hits(v), anchors, draw: () => eyeWith(r) });
    });
  }
  // One tooth of each kind, from the painted cut-outs: standing on one line, all to the same scale.
  if ((window.BodyCutouts || {}).incisor) {
    const X = { incisor: 50, canine: 150, premolar: 250, molar: 350 }, anchors = {};
    Object.keys(X).forEach((id) => { anchors[id] = A.anchor('toothkinds', id); });
    A.addView('toothkinds', { box: A.box('toothkinds'), hits: A.hits('toothkinds'), anchors, draw: () => {
      const C = window.BodyCutouts, k = 92 / C.molar.px[0];
      return Object.keys(X).map((id) => { const w = C[id].px[0] * k, h = C[id].px[1] * k; return organ(id, '<image href="' + C[id].src + '" x="' + (X[id] - w / 2) + '" y="' + (154 - h) + '" width="' + w + '" height="' + h + '"/>'); }).join('');
    } });
  }

  /* ---------- the brain, seen from the front (two halves) and from the side ---------- */
  const BRAIN = '#D9A29A', BRAIN_LINE = '#A8675F';
  const squiggles = (list) => list.map((d) => '<path d="' + d + '" fill="none" stroke="' + BRAIN_LINE + '" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>').join('');
  const brainFront = () => {
    const C = (window.BodyCutouts || {}).brainFront;
    if (C && C.src) { const w = 72, h = w * C.px[1] / C.px[0]; return '<image href="' + C.src + '" x="' + (250 - w / 2) + '" y="' + (42 - h / 2) + '" width="' + w + '" height="' + h + '"/>'; }
    const half = '<path d="M250 17c-10-7-26-4-31 5-10 1-16 11-13 20-5 9 0 20 10 22 7 7 24 8 34 1z" fill="' + BRAIN + '" stroke="' + BRAIN_LINE + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      squiggles(['M240 24c-7-2-10 3-8 8', 'M221 29c6-1 10 3 9 8', 'M212 46c5-4 11-2 12 4', 'M241 41c-6 1-8 6-5 11', 'M224 58c4-4 9-4 12 0']);
    return half + '<g transform="translate(500 0) scale(-1 1)">' + half + '</g>';
  };
  const brainSide = '<path d="M20 74c-12-14-8-34 8-40 4-18 26-26 42-19 14-12 38-11 48 1 18-4 34 8 35 24 14 8 16 27 4 37-3 13-18 19-30 14-8 6-22 7-31 2-14 9-33 8-42-3-14 2-28-4-34-16z" fill="' + BRAIN + '" stroke="' + BRAIN_LINE + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M104 92c2 10 0 18-4 26l16 2c4-9 6-18 4-29z" fill="#C98F87" stroke="' + BRAIN_LINE + '" stroke-width="3" stroke-linejoin="round"/>' +
    squiggles(['M34 40c10-6 20 0 20 9', 'M66 20c-6 8 0 18 10 17', 'M92 24c8 2 11 11 5 18', 'M28 64c10-6 20-3 25 5', 'M60 60c8-8 21-6 24 4', 'M98 58c4-9 16-12 24-5', 'M134 34c-8 3-10 12-4 18', 'M122 76c8 2 17-2 20-9', 'M80 82c6-6 14-6 19 0']);

  /* ---------- 'signals': the brain, the arm and the hand on the figure ---------- */
  const NERVE = [[250, 142], [251, 160], [264, 178], [318, 192], [350, 216], [357, 280], [359, 333], [376, 400], [394, 456], [406, 496]];
  function drawSignals(T, opts) {
    const poses = (window.BodyPoses || {}).front || {};
    const P = (opts.pose && poses[opts.pose]) || (window.BodyPlates || {}).front;
    let s = P && P.src ? '<image href="' + P.src + '" x="' + (40 - 420 * (P.wide || 0)) + '" y="8" width="' + 420 * (1 + 2 * (P.wide || 0)) + '" height="900" preserveAspectRatio="none"/>' : K.bodySkin(T, false) + K.face(T);
    if (!opts.pose || opts.pose === 'rest') s += '<g class="nerve" opacity=".55">' + K.line(flip(NERVE), 3.5, '#C99A2E') + '</g>';
    return s + organ('brain', brainFront());
  }
  const ARM = [[330, 196], [372, 206], [380, 330], [404, 440], [420, 462], [378, 470], [344, 340], [326, 260]];
  A.addView('signals', {
    box: [26, 2, 448, 560], draw: drawSignals,
    hits: { brain: [circ([250, 40], 46)], arm: [poly(ARM), poly(flip(ARM))], hand: [circ([408, 506], 44), circ([92, 506], 44)],
      eye: [circ([229, 86], 15), circ([271, 86], 15)], mouth: [circ([250, 122], 20)], tummy: [poly([[196, 300], [304, 300], [308, 400], [192, 400]])], neck: [circ([250, 158], 20)] },
    anchors: { head: [290, 40], brain: [250, 40], arm: [143, 300], hand: [92, 506], eye: [271, 86], mouth: [250, 122], tummy: [250, 350], neck: [250, 150] },
  });

  /* ---------- 'eyeBrain': the apple, the eye, the brain ---------- */
  const ink3 = (T) => 'stroke="' + T.line + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  // The head from the side, looking left: also in 'seeing' (flow-art.js), without its brain.
  const SIDE_EYE = (T) => organ('eye', '<path d="M350 142 Q366 124 390 138 Q378 160 354 154 Z" fill="#FFFDF8" ' + ink3(T) + '/><path d="M355 137c7 0 11 5 11 11 0 5-3 8-8 8-6-5-7-13-3-19z" fill="#6E4A2E"/><path d="M355 142c3 0 5 3 5 6 0 2-1 4-4 4-2-3-2-7-1-10z" fill="#241c18"/><path d="M344 122 Q364 106 392 120" fill="none" stroke="#8b6b52" stroke-width="5" stroke-linecap="round"/>');
  const SIDE_HEAD = (T) => '<path d="M586 372 C 580 330 584 306 594 280 C 626 190 606 86 536 44 C 478 12 392 20 358 74 C 344 98 344 118 344 140 C 342 158 326 178 316 196 C 313 203 322 207 334 208 C 338 214 332 220 330 226 C 334 230 334 234 330 240 C 332 248 340 250 340 262 C 340 284 352 294 374 294 C 398 294 420 290 436 290 C 446 316 444 346 440 372 Z" fill="' + T.skin + '" ' + ink3(T) + '/>' +
    '<path d="M494 150c20-10 40 4 38 26-2 24-20 26-24 44-4 12-20 10-20-4" fill="' + T.shade + '" ' + ink3(T) + '/>';               // the ear
  // The painted head (art/head-side.webp). The view draws itself, because the apple is laid beside the head here.
  const SIDE = (window.BodyPlates || {}).eyeBrain;
  if (SIDE) delete window.BodyPlates.eyeBrain;
  const sideHead = (x) => '<svg x="' + x + '" y="0" width="' + (640 - x) + '" height="372" viewBox="' + x + ' 0 ' + (640 - x) + ' 372"><image href="' + SIDE.src + '" x="0" y="0" width="640" height="372" preserveAspectRatio="none"/></svg>';
  A.headSide = (T) => SIDE ? sideHead(300) : SIDE_HEAD(T) + SIDE_EYE(T);
  function drawEyeBrain(T) {
    if (SIDE) return sideHead(0) + organ('apple', A.propSvg('apple', 58, 106, 118));
    let s = SIDE_HEAD(T);
    s += '<g class="nerve">' + K.line([[384, 148], [416, 150], [440, 128], [452, 106]], 7, '#C99A2E') + K.line([[384, 148], [416, 150], [440, 128], [452, 106]], 3.5, '#EBCB74') + '</g>';
    s += organ('brain', '<g transform="translate(388 28) scale(1.06)">' + brainSide + '</g>') + SIDE_EYE(T);
    return s + organ('apple', A.propSvg('apple', 58, 106, 118));
  }
  A.addView('eyeBrain', {
    box: [0, 0, 640, 372], draw: drawEyeBrain,
    hits: { apple: [circ([117, 172], 78)], eye: [circ([368, 146], 34)], brain: [circ([436, 74], 48), circ([486, 74], 52), circ([526, 84], 42)] },
    anchors: { apple: [117, 172], eye: [364, 146], brain: [478, 84] },
  });

  /* ---------- 'earSound': a drum, then the cut-away ear: the shake travels in ---------- */
  A.addView('earSound', {
    box: [-300, 0, 820, 320],
    draw: (T) => {
      const P = (window.BodyPlates || {}).earSection;
      const wave = (x, h) => '<path d="M' + x + ' ' + (150 - h) + 'q' + h * 0.4 + ' ' + h + ' 0 ' + 2 * h + '" fill="none" stroke="#7E9CAB" stroke-width="6" stroke-linecap="round"/>';
      return organ('drum', A.propSvg('drum', -292, 66, 170)) + '<g class="waves" opacity=".8">' + wave(-104, 26) + wave(-74, 36) + wave(-44, 46) + '</g>' +
        (P ? '<image href="' + P.src + '" x="0" y="0" width="520" height="320" preserveAspectRatio="none"/>' : A.drawing('earSection').replace(/^<svg[^>]*>|<\/svg>$/g, ''));
    },
    hits: Object.assign({ drum: [poly([[-296, 60], [-118, 60], [-118, 222], [-296, 222]])] }, A.hits('earSection')),
    anchors: Object.assign({ drum: [-207, 140] }, (() => { const a = {}; ['outerEar', 'earCanal', 'eardrum'].forEach((k) => { a[k] = A.anchor('earSection', k); }); return a; })()),
  });

  /* ======================================================================
     LOOSE THINGS
     ====================================================================== */
  const eye = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 6) + '" fill="#2b2622"/><circle cx="' + (x - 2) + '" cy="' + (y - 2) + '" r="' + (r || 6) * 0.3 + '" fill="#fff"/>';
  const L = (d, c, w, more) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" ' + (more || '') + '/>';
  const F = (d, c, more) => '<path d="' + d + '" fill="' + c + '" ' + (more || '') + '/>';
  const E = (x, y, rx, ry, c, more) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '" ' + (more || '') + '/>';
  const BONEC = '#FBF4E4';
  const FISH = 'M20 70c30-46 106-56 156-8 10-14 28-26 46-28-8 24-8 50 0 74-18-2-36-14-46-28-50 48-126 38-156-10z';
  // An animal's head from the front: ears, face, muzzle, eyes, nose.
  const mouthLine = (x, y, c) => L('M' + x + ' ' + y + 'v10m0 0c-6 8-14 8-18 3m18-3c6 8 14 8 18 3', c, 4);
  const PROPS = {
    // animals, whole
    fish: [230, 140, F(FISH, '#7FA3B5') + F('M92 26c14-18 36-22 52-14-8 8-10 14-10 20z', '#678A9C') + L('M66 46c10 14 10 34 0 48', '#5F8293', 4) + eye(44, 62, 6)],
    'fish-bones': [230, 140, F(FISH, '#C6D6DC') + L('M48 70h140', BONEC, 9) + L('M84 46l8 24-8 24M108 40l8 30-8 30M132 42l8 28-8 28M156 50l6 20-6 20', BONEC, 6) + F('M186 70l28-24M186 70l28 24', BONEC, 'stroke="' + BONEC + '" stroke-width="6" stroke-linecap="round"') + E(48, 68, 22, 20, BONEC) + eye(44, 64, 6)],
    dog: [230, 180, F('M52 78h110c20 0 30 16 28 36l-2 58h-22l-4-44H92l-6 44H62l-4-50c-10-10-14-26-6-44z', '#B98A5A') + F('M168 82c10-28 24-44 34-52l8 10c-6 12-20 28-24 48z', '#B98A5A') + F('M20 30c12-16 40-20 58-6 14 10 16 30 10 46-8 22-36 26-54 16-14-2-26-8-28-18-2-8 6-14 14-16z', '#C89A6A') + F('M62 20c16-4 28 8 30 26 2 16-4 28-12 28-10-10-20-32-18-54z', '#8C6238') + eye(42, 44, 6) + E(10, 62, 8, 7, '#3A2C22')],
    'dog-bones': [230, 180, F('M52 78h110c20 0 30 16 28 36l-2 58h-22l-4-44H92l-6 44H62l-4-50c-10-10-14-26-6-44z', '#E6D3BA') + F('M168 82c10-28 24-44 34-52l8 10c-6 12-20 28-24 48z', '#E6D3BA') + F('M20 30c12-16 40-20 58-6 14 10 16 30 10 46-8 22-36 26-54 16-14-2-26-8-28-18-2-8 6-14 14-16z', '#E6D3BA') +
      L('M70 74c30 14 70 14 100 14l32-46', BONEC, 9) + L('M96 86c-6 14-4 26 2 32M116 88c-6 14-4 28 2 34M136 90c-6 12-4 24 2 30', BONEC, 6) + L('M72 92l4 76M176 96l2 70', BONEC, 9) + E(48, 48, 32, 26, BONEC) + E(40, 46, 8, 8, '#7C6A56')],
    bird: [210, 170, F('M40 60c10-28 46-34 66-14 34 6 62 30 90 34-14 18-40 24-58 20-14 26-48 36-74 20-24-14-34-38-24-60z', '#6E93B0') + F('M84 74c26-6 50 6 66 26-24 12-52 6-66-26z', '#547890') + F('M40 60L12 70l30 10z', '#D9A441') + L('M84 128v28m-10 0h20M108 128v28m-10 0h20', '#B07F2E', 6) + eye(60, 58, 6)],
    crab: [250, 160, L('M62 96L26 118M70 110L38 142M188 96l36 22M180 110l32 32', '#A8432F', 12) + L('M64 78C40 70 34 54 38 40M186 78c24-8 30-24 26-38', '#A8432F', 14) + F('M38 44C16 40 10 18 24 6c2 12 8 16 14 16 0-8 6-16 14-18 10 14 4 36-14 40z', '#C8553D') + F('M212 44c22-4 28-26 14-38-2 12-8 16-14 16 0-8-6-16-14-18-10 14-4 36 14 40z', '#C8553D') +
      L('M106 58V38M144 58V38', '#A8432F', 7) + F('M52 92c0-32 34-46 73-46s73 14 73 46-34 44-73 44-73-12-73-44z', '#C8553D') + L('M78 78c12-14 32-18 48-18', '#E58A72', 8) + eye(106, 36, 8) + eye(144, 36, 8)],
    beetle: [190, 170, L('M44 66L16 50M40 92H10M46 118l-28 20M146 66l28-16M150 92h30M144 118l28 20', '#2F3B33', 8) + E(95, 36, 26, 20, '#3E4C42') + F('M95 48c36 0 54 26 54 56 0 34-24 56-54 56s-54-22-54-56c0-30 18-56 54-56z', '#5B7A5E') + L('M95 50v108', '#3E5642', 5) + L('M64 78c4-10 10-14 18-16', '#8FAE8E', 7) + L('M82 20L68 6M108 20l14-14', '#2F3B33', 5)],
    worm: [240, 110, L('M22 82c22-46 50-46 74-14s50 32 74-4c12-18 28-28 46-26', '#B9776B', 34) + L('M22 82c22-46 50-46 74-14s50 32 74-4c12-18 28-28 46-26', '#D9988B', 28) + L('M58 44l8 24M92 58l-14 18M126 76l4 24M162 62l18 16', '#C0806F', 4) + eye(216, 34, 4)],
    jellyfish: [170, 200, L('M46 92c-12 24 10 40-2 68M72 98c-8 28 10 48 0 84M100 98c10 28-10 48 0 84M126 92c12 24-10 40 2 68', '#B798B8', 9, 'opacity=".85"') + F('M18 88C18 40 48 12 85 12s67 28 67 76c-10 14-20 4-28 10-10 8-18-4-28 2-8 6-14 6-22 0-10-6-18 6-28-2-8-6-18 4-28-10z', '#CBAECB') + L('M42 58c6-14 16-22 28-24', '#E7D8E7', 8)],
    // animals' heads (which teeth do they have?)
    lion: [200, 200, F('M100 6l22 14 26-6 10 24 26 10-4 26 14 22-16 22 2 26-26 8-12 24-26-4-16 18-16-18-26 4-12-24-26-8 2-26L6 96l14-22-4-26 26-10 10-24 26 6z', '#A8692F') + F('M100 40c34 0 56 24 56 56 0 36-26 62-56 62s-56-26-56-62c0-32 22-56 56-56z', '#DDAF62') + E(100, 124, 32, 26, '#F1DDB4') + F('M86 104h28l-14 16z', '#6A4326') + mouthLine(100, 118, '#6A4326') + eye(78, 88) + eye(122, 88)],
    wolf: [200, 200, F('M34 12c22 8 36 26 42 46l-46 22c-8-24-6-46 4-68zM166 12c-22 8-36 26-42 46l46 22c8-24 6-46-4-68z', '#6E7880') + F('M100 44c42 0 66 22 74 50-12 10-24 14-32 34-8 24-22 56-42 56s-34-32-42-56c-8-20-20-24-32-34 8-28 32-50 74-50z', '#8C969E') + F('M100 96c14 0 26 20 24 44-2 22-12 38-24 38s-22-16-24-38c-2-24 10-44 24-44z', '#E9E6DE') + F('M84 128h32l-16 18z', '#2E2A28') + mouthLine(100, 144, '#2E2A28') + eye(70, 96) + eye(130, 96)],
    sheep: [200, 190, [[60, 44], [100, 30], [140, 44], [44, 78], [156, 78]].map(([x, y]) => E(x, y, 34, 30, '#F3EDE0', 'stroke="#DDD3C0" stroke-width="3"')).join('') + F('M40 84C16 78 4 92 6 106c18 6 34 2 44-8zM160 84c24-6 36 8 34 22-18 6-34 2-44-8z', '#5B4E45') + F('M100 58c32 0 46 24 46 54 0 36-20 66-46 66s-46-30-46-66c0-30 14-54 46-54z', '#6E5F54') + F('M88 136h24l-12 12z', '#2E2622') + mouthLine(100, 146, '#2E2622') + E(78, 102, 9, 9, '#fff') + E(122, 102, 9, 9, '#fff') + eye(78, 102, 5) + eye(122, 102, 5)],
    cow: [210, 200, L('M52 40C36 34 34 18 40 8M158 40c16-6 18-22 12-32', '#D9CBB0', 13) + F('M44 62C20 50 6 62 6 78c16 12 36 10 48-2zM166 62c24-12 38 0 38 16-16 12-36 10-48-2z', '#8A5F42') + F('M105 34c38 0 56 24 54 58-2 26-8 40-8 58H59c0-18-6-32-8-58-2-34 16-58 54-58z', '#FBF7EE', 'stroke="#CDBFA8" stroke-width="4"') + F('M105 34c-38 0-56 24-54 58 14 8 38 0 42-22 2-14 6-26 12-36z', '#8A5F42') + F('M58 146c0-20 20-30 47-30s47 10 47 30-20 42-47 42-47-22-47-42z', '#E3B7A6') + E(88, 146, 6, 9, '#8A5F52') + E(122, 146, 6, 9, '#8A5F52') + eye(78, 92) + eye(132, 92)],
    // food
    carrot: [220, 120, F('M14 104C40 60 110 22 156 30c14 4 18 20 10 32C140 94 60 112 14 104z', '#D9853B') + L('M60 78l10 14M92 58l12 16M124 44l12 14', '#B96A26', 4) + L('M158 38C172 20 190 10 208 8M164 48c16-8 32-10 48-6M160 32c4-12 10-20 18-26', '#7C9A5C', 9)],
    meat: [220, 160, F('M18 88C16 42 62 14 116 18c54 2 90 30 88 68-2 36-42 58-92 58-52 0-92-18-94-56z', '#9C4A3E') + F('M36 88c0-32 36-52 80-48 42 2 70 22 68 46-2 26-34 40-72 40-42 0-76-12-76-38z', '#C2675A') + E(72, 82, 17, 14, BONEC) + E(72, 82, 7, 6, '#D9A29A') + L('M112 58c14 6 24 6 38 2M108 100c16-6 32-6 46 2', '#E3A79C', 6)],
    chicken: [220, 150, L('M150 92l44 32', BONEC, 16) + E(196, 118, 13, 11, BONEC) + E(190, 132, 12, 10, BONEC) + F('M14 66C14 28 54 8 94 16c44 8 74 44 70 76-24 20-64 26-98 14C36 98 14 88 14 66z', '#B9743A') + L('M40 58c8-14 22-20 38-20', '#DDA468', 9)],
    nuts: [220, 140, [[58, 84, -20], [118, 66, 12], [166, 92, 30], [96, 104, 70]].map(([x, y, r]) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')">' + F('M-34 0c0-16 14-22 26-16 6 3 10 3 16 0 14-6 28 2 28 16S22 22 8 16c-6-3-10-3-16 0-12 6-26 0-26-16z', '#C99A5B') + L('M-22-4c4-5 8-6 12-5M10-4c4-5 9-6 13-4', '#A67A3E', 3) + '</g>').join('')],
    cereal: [220, 150, F('M14 62h192c0 44-36 78-96 78s-96-34-96-78z', '#7E9CAB') + E(110, 62, 96, 26, '#F6F0E4') + [[60, 58], [86, 68], [112, 54], [138, 68], [162, 56], [100, 74], [128, 78]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="9" fill="none" stroke="#C99A5B" stroke-width="7"/>').join('')],
    // things
    drum: [230, 200, F('M22 56v92c0 24 40 40 93 40s93-16 93-40V56z', '#B5523F') + L('M34 80l36 88 34-78 34 80 34-88 24 60', '#F0D9A8', 6) + E(115, 54, 93, 34, '#F6EDDA', 'stroke="#D9C49A" stroke-width="7"') + L('M150 48L212 10', '#8C6238', 9) + '<circle cx="148" cy="50" r="11" fill="#8C6238"/>'],
    shoe: [220, 130, F('M20 30c18 10 42 8 56-6 24 30 50 42 92 48 26 4 38 18 38 36H20c-8-24-8-52 0-78z', '#5E7FA8') + F('M16 104h192v14c0 5-4 8-9 8H24c-5 0-8-3-8-8z', '#EFE7D6') + L('M84 40l-16 14M100 54L84 68M118 64l-14 16', '#F6F0E4', 6)],
    spoon: [70, 220, F('M35 6c20 0 28 24 26 44-2 18-14 28-18 32l4 118c0 18-24 18-24 0l4-118C23 78 11 68 9 50 7 30 15 6 35 6z', '#A9B4BC') + L('M24 26c-4 10-4 22 0 32', '#D5DDE2', 6)],
    teapot: [250, 180, F('M58 72c-30-4-44-22-50-40 18-4 36 4 48 20z', '#C99B36') + L('M190 70c40-16 56 24 14 60', '#C99B36', 14) + F('M50 100c0-38 32-58 74-58s74 20 74 58-30 68-74 68-74-30-74-68z', '#E2B94E') + F('M84 46c4-14 20-20 40-20s36 6 40 20z', '#C99B36') + '<circle cx="124" cy="18" r="10" fill="#C99B36"/>' + L('M76 84c6-12 16-18 28-20', '#F3DC97', 9)],
    umbrella: [220, 220, L('M110 30v154c0 28-34 28-34 4', '#7A5A3A', 9) + F('M10 116C14 56 60 20 110 20s96 36 100 96c-14-12-34-12-48 0-14-12-38-12-52 0-14-12-38-12-52 0-14-12-34-12-48 0z', '#B5523F') + L('M110 22C84 48 62 78 58 114M110 22c26 26 48 56 52 92', '#8F3D2E', 4)],
    sock: [170, 200, F('M52 10h64v96c22 14 44 28 44 52 0 26-26 34-48 28C78 176 52 156 52 122z', '#D9A441') + F('M52 10h64v24H52zM52 54h64v20H52zM54 94h62v14l6 6-66 6c-2-8-2-16-2-26z', '#F1DEB2')],
    ball: [170, 170, '<circle cx="85" cy="85" r="75" fill="#5E8C8A"/>' + F('M85 10c-26 40-26 110 0 150M85 10c26 40 26 110 0 150', '#F1E6CC') + L('M36 50c6-10 14-16 24-20', '#A9C9C6', 9)],
    key: [230, 110, '<circle cx="48" cy="55" r="32" fill="none" stroke="#C09232" stroke-width="17"/>' + F('M78 46h138v18h-10v24h-18V64h-14v18h-16V64H78z', '#C09232')],
    // the message that runs along a nerve
    spark: [60, 60, '<circle cx="30" cy="30" r="27" fill="#F3D67A" opacity=".45"/><circle cx="30" cy="30" r="17" fill="#EBB83A"/><circle cx="26" cy="26" r="6" fill="#FFF3CC"/>'],
    brain: [176, 124, brainSide],
  };
  A.props = Object.assign(PROPS, A.props);   // (person.js, loaded before this, has two answer cards of its own)
  // A loose thing drawn inside another picture (x, y: its top left; w: how wide).
  A.propSvg = (name, x, y, w) => {
    const C = (window.BodyCutouts || {})[name], P = PROPS[name] || (A.moreProps || {})[name];
    if (C && C.src) return '<image href="' + C.src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + w * C.px[1] / C.px[0] + '"/>';
    return P ? '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + w * P[1] / P[0] + '" viewBox="0 0 ' + P[0] + ' ' + P[1] + '">' + P[2] + '</svg>' : '';
  };

  /* ======================================================================
     ONE PART ON ITS OWN
     ====================================================================== */
  // Which drawing holds each part, and the drawing's own name for it where that is a science name.
  const DRAWN = { skeleton: ['skull', 'jaw', 'backbone', 'ribs', 'collarbone', 'pelvis', 'upperArmBone', 'forearmBones', 'handBones', 'thighBone', 'kneecap', 'shinBones', 'footBones'],
    inside: ['stomach', 'liver', 'smallIntestine', 'largeIntestine', 'oesophagus'], chestIn: ['lungs', 'heart'], arm: ['triceps'], armBent: ['biceps'], muscles: ['thighMuscle', 'tummyMuscles'],
    earSection: ['eardrum'] };
  const NAMED = { skull: ['skull', 'jaw'], collarbone: ['clavicle'], upperArmBone: ['humerus'], forearmBones: ['forearm'], thighBone: ['femur'], kneecap: ['patella'], shinBones: ['tibia', 'fibula'] };
  // Parts that are painted: a small picture from a painted view.
  const CROP = { foot: ['foot', [84, 6, 396, 274]], hand: ['hand', [70, 40, 280, 420]], ear: ['face', [281, 64, 38, 50]], eye: ['face', [246, 64, 46, 40]], mouth: ['face', [226, 108, 48, 32]], nose: ['face', [230, 82, 40, 36]],
    teeth: ['mouth', [96, 104, 208, 112]], tongue: ['mouth', [128, 150, 144, 118]], pupil: ['eye', [140, 86, 120, 120]], windpipe: ['openChest', [214, 128, 72, 100]], arm: ['front', [318, 196, 118, 350]], incisor: ['toothkinds', [18, 14, 64, 116]], canine: ['toothkinds', [118, 14, 64, 116]], premolar: ['toothkinds', [218, 14, 64, 116]], molar: ['toothkinds', [312, 14, 76, 116]], eardrum: ['earSection', [250, 90, 100, 120]] };
  const VIEW_OF = {};
  Object.keys(DRAWN).forEach((v) => DRAWN[v].forEach((id) => { VIEW_OF[id] = v; }));
  const made = {};
  // half: 1 or -1 for one of a pair (1: the viewer's right). box: where it sits in its view, so it can lift off that very place.
  A.piece = (id, half) => {
    const key = id + (half || '');
    if (key in made) return made[key];
    if (CROP[id]) {
      const [v, box] = CROP[id];
      if (!A.box(v)) return null;
      const s = A.svg(v, {}).replace(/viewBox="[^"]*"/, 'viewBox="' + box.join(' ') + '"').replace('class="body-svg"', 'class="part-crop"');
      return (made[key] = { svg: s, w: box[2], h: box[3], box, view: v, crop: true });
    }
    const view = VIEW_OF[id];
    if (!view || !A.box(view) || !document.body) return null;
    const holder = document.createElement('div');
    holder.style.cssText = 'position:absolute;left:-9999px;top:0;width:500px;height:920px;visibility:hidden';
    holder.innerHTML = A.drawing(view);   // (cut out of the painting where there is one)
    document.body.appendChild(holder);
    let inner = '', x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    (NAMED[id] || [id]).forEach((o) => holder.querySelectorAll('[data-organ="' + o + '"]').forEach((g) => {
      const parts = half ? [...g.querySelectorAll('[data-half="' + half + '"]')] : [g];
      (parts.length ? parts : [g]).forEach((q) => {
        const b = q.getBBox();
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
        inner += q.outerHTML;
      });
    }));
    holder.remove();
    if (!inner) return (made[key] = null);
    const m = 5, box = [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m];
    return (made[key] = { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + box.join(' ') + '">' + inner.replace(/class="organ"/g, '').replace(/data-organ=/g, 'data-cut=') + '</svg>', w: box[2], h: box[3], box, view });
  };
})();
