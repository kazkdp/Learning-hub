/* My Body – the pictures the Year 5 and 6 scenes and questions need (flow-art.js): blood, air, light, growing up.

   'openChest'  the figure from the head to the waist, with a paper window in the chest: windpipe, lungs and heart,
                each a loose paper piece that can lift out, breathe or beat.
   'bloodFig'   the whole figure with its heart, lungs, small intestine, arteries (red) and veins (blue).
   'bloodLoop'  once round: the heart, the arteries to the body, the veins back. The tubes are wide enough to tap.
   'seeing'     a lamp, a ball and a head from the side, with the light going from one to the next;
   'seeingDark' the same room with the lamp off.
   BodyArt.way(view, from, to)  the points between two parts, where a thing must follow a tube.
   BodyArt.spotIn(view, id)     where a loose piece sits in one of these pictures: [x, y, w, h].

   Everything is made from Kas's painted cut-outs where there is one. The rest are plain paper stand-ins under the names
   that art-brief/REQUEST.md part 4 asks for, so the painted ones take their places by themselves.
   Loaded after play-art.js. */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit;
  const poly = (p) => ({ p }), circ = (c, r) => ({ c, r });
  const flip = (pts) => pts.map(([x, y]) => [500 - x, y]);
  const RED = '#C4544A', RED_EDGE = '#9A3A31', BLUE = '#6F97BC', BLUE_EDGE = '#48708F', PAPER = '#F6F0E4', EDGE = '#FBF7EE';

  // One organ of a picture; opts.hide leaves only its faint place (Put it back).
  const organ = (id, inner, o) => '<g class="organ' + (o && (o.hide || []).indexOf(id) >= 0 ? ' ghost" data-part="' + id : '') + '" data-organ="' + id + '">' + inner + '</g>';
  // A painted cut-out inside a picture, with its own paper shadow.
  function cut(name, x, y, w) {
    const C = (window.BodyCutouts || {})[name];
    if (!C) return A.propSvg(name, x, y, w);
    const k = w / C.px[0], h = C.px[1] * k, pad = (C.shadowPad || 0) * k;
    return (C.shadow ? '<image href="' + C.shadow + '" x="' + (x - pad + 1) + '" y="' + (y - pad + 2) + '" width="' + (w + 2 * pad) + '" height="' + (h + 2 * pad) + '" preserveAspectRatio="none"/>' : '') +
      '<image href="' + C.src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"/>';
  }
  // The painted figure, in its own frame or in another box.
  const figure = (x, y, w, h) => '<image href="' + ((window.BodyPlates || {}).front || {}).src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"/>';
  // A paper tube: its shadow, its cut edge, its colour and a soft light along it.
  const shift = (pts, d) => pts.map(([x, y]) => [x + d * 0.4, y + d]);
  const tube = (pts, w, fill, edge) => K.line(shift(pts, w * 0.28), w + 1, 'rgba(70,45,25,.20)') + K.line(pts, w + 2.4, EDGE) + K.line(pts, w, edge) + K.line(pts, w * 0.8, fill);
  const arrow = (at, a, s, col) => '<path transform="translate(' + at.join(' ') + ') rotate(' + a + ')" d="M' + -s * 0.55 + ' ' + -s * 0.7 + 'L' + s * 0.6 + ' 0L' + -s * 0.55 + ' ' + s * 0.7 + '" fill="none" stroke="' + (col || EDGE) + '" stroke-width="' + s * 0.34 + '" stroke-linecap="round" stroke-linejoin="round"/>';
  function bandOf(pts, w) {
    const L = [], R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w];
      L.push([p[0] + n[0], p[1] + n[1]]); R.push([p[0] - n[0], p[1] - n[1]]);
    });
    return poly(L.concat(R.reverse()));
  }
  const SPOT = {};
  A.spotIn = (view, id) => (SPOT[view] || {})[id];

  /* ---------- the chest, open ---------- */
  const LUNGS = [188, 172, 124, 137], HEART = [235, 239, 53, 77];
  SPOT.openChest = { lungs: LUNGS, heart: HEART };
  const LUNG_R = [[232, 218], [214, 213], [199, 228], [191, 262], [188, 296], [198, 309], [222, 302], [241, 290], [243, 240]];
  const HEART_P = [[240, 258], [262, 244], [284, 262], [287, 288], [264, 316], [243, 298]];
  const at = (id) => A.anchor('front', id);
  A.addView('openChest', {
    box: [125, 0, 250, 340],
    draw: (T, o) => figure(40, 8, 420, 900) +
      '<path d="M206 192C186 198 180 232 179 268C178 296 182 322 200 325C234 330 266 330 300 325C318 322 322 296 321 268C320 232 314 198 294 192C266 186 234 186 206 192Z" fill="' + EDGE + '"/>' +
      '<path d="M208 196C190 202 184 234 183 268C182 294 186 318 202 321C234 326 266 326 298 321C314 318 318 294 317 268C316 234 310 202 292 196C266 190 234 190 208 196Z" fill="#DDBFA3"/>' +
      '<path d="M208 196C190 202 184 234 183 268C190 234 196 210 212 204C236 197 264 197 288 204C304 210 310 234 317 268C316 234 310 202 292 196C266 190 234 190 208 196Z" fill="rgba(80,50,30,.22)"/>' +
      organ('lungs', cut('lungs', LUNGS[0], LUNGS[1], LUNGS[2]), o) +
      organ('windpipe', K.line([[250, 138], [250, 181]], 15, EDGE) + K.line([[250, 138], [250, 183]], 12.6, '#EC6F66') + [147, 156, 165, 174].map((y) => K.line([[246, y], [254, y]], 1.5, '#C9574E')).join('')) + organ('heart', cut('heart', HEART[0], HEART[1], HEART[2]), o),
    hits: { nose: [circ([250, 103], 13)], mouth: [circ([250, 119], 11)], windpipe: [poly([[239, 134], [261, 134], [261, 220], [239, 220]])],
      lungs: [poly(LUNG_R), poly(flip(LUNG_R))], heart: [poly(HEART_P)], chest: [poly([[184, 192], [316, 192], [320, 324], [180, 324]])] },
    anchors: { nose: [250, 103], mouth: [250, 119], windpipe: [250, 172], lungs: [207, 268], heart: [264, 286], chest: [250, 258] },
  });

  /* ---------- where the blood goes: the whole figure ---------- */
  // Drawn over Kas's own figure on purpose. ChatGPT's painted `blood-path` wore a long-sleeved shirt and had no small intestine
  // (the questions need it), so it isn't used (22 Dec 2026).
  const ART = [
    [[256, 128], [255, 192], [256, 254], [257, 440], [278, 472], [288, 535], [290, 590], [284, 691], [283, 753], [290, 816]],
    [[262, 250], [285, 218], [308, 208], [328, 212], [338, 230], [344, 254], [353, 316], [368, 379], [389, 441], [401, 490]],
  ];
  const VEIN = [
    [[270, 128], [264, 192], [264, 254], [266, 441], [287, 472], [298, 535], [299, 590], [293, 691], [292, 753], [299, 816]],
    [[262, 256], [290, 224], [310, 218], [322, 222], [328, 236], [336, 260], [343, 316], [357, 379], [378, 441], [391, 494]],
  ];
  const FIG_LUNGS = [190, 176, 120, 132], FIG_HEART = [237, 238, 52, 75], GUT = [214, 340, 72, 79];
  SPOT.bloodFig = { lungs: FIG_LUNGS, heart: FIG_HEART, smallIntestine: GUT };
  const both = (L, w, c, e) => L.map((p) => tube(p, w, c, e) + tube(flip(p), w, c, e)).join('');
  A.addView('bloodFig', {
    box: [40, 8, 420, 900],
    draw: (T, o) => figure(40, 8, 420, 900) + '<rect x="40" y="8" width="420" height="900" fill="' + PAPER + '" opacity=".34"/>' +
      organ('lungs', cut('lungs', FIG_LUNGS[0], FIG_LUNGS[1], FIG_LUNGS[2])) + organ('veins', both(VEIN, 5.4, BLUE, BLUE_EDGE)) + organ('arteries', both(ART, 5.4, RED, RED_EDGE)) +
      organ('smallIntestine', cut('smallIntestine', GUT[0], GUT[1], GUT[2])) + organ('heart', cut('heart', FIG_HEART[0], FIG_HEART[1], FIG_HEART[2])),
    hits: { lungs: [poly(LUNG_R), poly(flip(LUNG_R))], heart: [poly(HEART_P)], smallIntestine: [poly([[210, 336], [290, 336], [290, 424], [210, 424]])],
      arteries: ART.concat(ART.map(flip)).map((p) => bandOf(p, 5)), veins: VEIN.concat(VEIN.map(flip)).map((p) => bandOf(p, 5)),
      wrist: A.hits('front').wrist, neck: A.hits('front').neck, head: A.hits('front').head },
    anchors: { lungs: [205, 268], heart: [264, 284], smallIntestine: [250, 380], arteries: [289, 590], veins: [299, 640], wrist: at('wrist'), neck: at('neck'), head: at('head') },
  });

  /* ---------- once round ---------- */
  const GO = [[124, 132], [136, 78], [196, 50], [300, 46], [400, 52], [462, 84], [500, 122]];
  const BACK = [[508, 262], [470, 318], [402, 348], [300, 354], [196, 350], [132, 326], [110, 272]];
  A.addView('bloodLoop', {
    box: [0, 0, 640, 400],
    draw: () => figure(455, 24, 163, 350) + organ('veins', tube(BACK, 22, BLUE, BLUE_EDGE) + arrow([436, 336], 158, 13) + arrow([300, 354], 180, 13) + arrow([160, 341], 204, 13)) +
      organ('arteries', tube(GO, 22, RED, RED_EDGE) + arrow([164, 62], -28, 13) + arrow([300, 46], 0, 13) + arrow([434, 66], 27, 13)) +
      organ('heart', cut('heart', 56, 118, 112)),
    hits: { heart: [poly([[62, 172], [88, 128], [136, 124], [166, 170], [160, 228], [120, 280], [76, 246]])], arteries: [bandOf(GO.slice(1), 24)], veins: [bandOf(BACK.slice(0, 6), 24)],
      bodyBox: [poly([[500, 24], [572, 24], [600, 190], [580, 374], [492, 374], [472, 190]])] },
    anchors: { heart: [112, 200], arteries: [290, 46], veins: [290, 354], bodyBox: [536, 190] },
  });
  const WAY = { bloodLoop: { 'heart>arteries': GO.slice(0, 3), 'arteries>bodyBox': GO.slice(4), 'bodyBox>veins': BACK.slice(0, 3), 'veins>heart': BACK.slice(4) } };
  A.way = (view, a, b) => ((WAY[view] || {})[a + '>' + b]) || [];

  /* ---------- how I see ---------- */
  const EYE_AT = [515, 147], BALL = [330, 326], BULB = [150, 124];
  function beam(a, b) {
    const w = Math.atan2(b[1] - a[1], b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return K.line([a, b], 17, 'rgba(240,205,95,.34)') + K.line([a, b], 6, '#E3B53C') + arrow(m, w * 180 / Math.PI, 13, '#C08F1E') + arrow([b[0] - 9 * Math.cos(w), b[1] - 9 * Math.sin(w)], w * 180 / Math.PI, 13, '#C08F1E');
  }
  const room = (T, on) => {
    const shelf = '<rect x="14" y="231" width="172" height="13" rx="5" fill="#C9A67C"/><rect x="14" y="241" width="172" height="5" rx="2" fill="rgba(70,45,25,.25)"/>';
    const things = K.line([[16, 372], [704, 372]], 3, '#D8CCB4') + shelf + '<g transform="translate(224 30) scale(.8)">' + A.headSide(T) + '</g>' + organ('ball', cut('ball', BALL[0] - 44, BALL[1] - 45, 88));
    if (on) return organ('lamp', cut('lamp-on', 34, 42, 168)) + things + '<g class="beams">' + beam([168, 146], [297, 294]) + beam([366, 298], [502, 162]) + '</g>';
    return things + '<rect x="0" y="0" width="720" height="400" rx="26" fill="#39434F" opacity=".9"/>' + '<g opacity=".62">' + organ('lamp', cut('lamp-off', 34, 42, 144)) + '</g>';
  };
  [['seeing', true], ['seeingDark', false]].forEach(([v, on]) => A.addView(v, {
    box: [0, 0, 720, 400], draw: (T) => room(T, on),
    hits: { lamp: [poly([[30, 38], [196, 38], [196, 234], [30, 234]])], ball: [circ(BALL, 52)], eye: [circ(EYE_AT, 42)] },
    anchors: { lamp: [112, 100], ball: BALL, eye: EYE_AT },
  }));

  /* ---------- loose things ---------- */
  const F = (d, c, more) => '<path d="' + d + '" fill="' + c + '" ' + (more || '') + '/>';
  const L = (d, c, w) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const E = (x, y, rx, ry, c) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>';
  const drop = (c, light) => [120, 160, F('M60 8C74 44 112 74 112 106a52 48 0 0 1-104 0C8 74 46 44 60 8z', c) + L('M32 108c2 14 10 22 22 26', light, 8)];
  const SKIN = '#EBD6BC', SAGE = '#7F8F68', SAGE_D = '#6C7B57', BONE = '#F4EAD3', BONE_L = '#D9C7A2';
  const bone = (h) => [90, h, F('M30 44C8 46 2 22 18 12c12-8 24 0 27 8 3-8 15-16 27-8 16 10 10 34-12 32l-3 ' + (h - 88) + 'c22-2 28 22 12 32-12 8-21 0-24-8-3 8-15 16-27 8-16-10-10-34 12-32z', BONE, 'stroke="' + BONE_L + '" stroke-width="4"') + L('M38 56v' + (h - 112), '#FFFBF0', 6)];
  const lips = (inner) => '<path d="M8 60C40 14 76 22 100 32c24-10 60-18 92 28-28 58-60 72-92 72S36 118 8 60z" fill="#D08F82"/><path d="M26 60c30-16 52-16 74-14 22-2 44-2 74 14-20 38-46 50-74 50S46 98 26 60z" fill="#7C3F3B"/>' + inner;
  const tooth = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + w * 0.3 + '" fill="#FFFDF6" stroke="#E0D6C2" stroke-width="2"/>';
  const hand = (more) => {
    const P = (window.BodyPlates || {}).hand, b = [70, 40, 280, 420], q = A.box('hand');
    return [b[2], b[3], (P ? '<svg x="0" y="0" width="280" height="420" viewBox="' + b.join(' ') + '"><image href="' + P.src + '" x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '" preserveAspectRatio="none"/></svg>' : '') + more];
  };
  const muscle = (fat) => [230, 110, F('M4 55c20-10 34-8 52-' + (10 + fat * 0.2) + 'C84 ' + (55 - fat) + ' 146 ' + (55 - fat) + ' 174 45c18-2 32 0 52 10-20 10-34 12-52 10-28 ' + fat + '-90 ' + fat + '-118 0-18 2-32 0-52-10z', '#F1E4CB') +
    F('M44 55C72 ' + (55 - fat * 1.15) + ' 158 ' + (55 - fat * 1.15) + ' 186 55 158 ' + (55 + fat * 1.15) + ' 72 ' + (55 + fat * 1.15) + ' 44 55z', '#B9574B') + [-0.45, 0, 0.45].map((k) => L('M66 ' + (55 + fat * k * 0.6) + 'Q115 ' + (55 + fat * k * 1.5) + ' 164 ' + (55 + fat * k * 0.6), '#D07F72', 4)).join('')];
  // Two sizes side by side, for a card: on its own, a long bone and a short one look the same size.
  const pair = (a, b) => [260, 330, a() + '<path d="M104 165h48M136 146l20 19-20 19" fill="none" stroke="#5F8CA3" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' + b()];
  Object.assign(A.props, {
    'blood-drop': drop('#B9483E', '#E08A7F'), 'drop-blue': drop('#5F88B5', '#A9C4DE'), 'drop-green': drop('#7E9A5C', '#B8CB9C'), 'water-drop': drop('#A9D0E2', '#F2FAFD'),
    light: [120, 120, '<circle cx="60" cy="60" r="56" fill="#F6DF8E" opacity=".55"/><circle cx="60" cy="60" r="34" fill="#E3B53C"/>' + L('M44 50c3-6 8-10 14-11', '#FBEFC4', 7)],
    oxygen: [120, 120, '<circle cx="60" cy="60" r="52" fill="#8FC0DC"/><circle cx="60" cy="60" r="52" fill="none" stroke="#6FA3C2" stroke-width="5"/>' + L('M30 56c2-14 12-24 26-26', '#E8F5FB', 9)],
    'food-bit': [140, 120, F('M16 62C10 34 38 10 66 16c26-10 56 8 56 36 10 24-10 50-36 50C56 114 18 98 16 62z', '#C99A5B') + E(48, 50, 9, 7, '#A87A3E') + E(84, 40, 7, 6, '#A87A3E') + E(92, 76, 9, 7, '#A87A3E') + E(56, 82, 7, 6, '#E2BE86')],
    'line-straight': [220, 90, L('M14 45h176', '#E3B53C', 11) + L('M166 22l26 23-26 23', '#C08F1E', 9)],
    'line-curly': [220, 90, L('M14 56c12-40 38-40 44-8 6 34 34 34 40 0 6-32 34-32 40 0 5 26 30 24 46-2', '#E3B53C', 11) + L('M166 22l24 22-30 12', '#C08F1E', 9)],
    // the child, running and sitting down
    running: [250, 330, L('M120 214L66 246 28 222', SKIN, 26) + L('M28 222l-14 14', SKIN, 18) + L('M106 118L66 146l-10 40', SKIN, 19) + F('M96 96c24-10 50-4 56 14l-16 84-54-8z', SAGE) + F('M80 182l58 10 48 24-14 30-60-22-46 26-18-30z', SAGE_D) +
      L('M168 232l26 12-12 60', SKIN, 25) + L('M182 306l26 6', SKIN, 17) + L('M136 118l34 34 38-20', SKIN, 19) + F('M118 92l26 2-2 18-28-4z', SKIN) + '<circle cx="142" cy="54" r="43" fill="' + SKIN + '"/>' + E(108, 60, 8, 11, '#DDC3A4') +
      '<circle cx="166" cy="50" r="4" fill="#4A3527"/>' + L('M160 72c6 4 12 3 16-1', '#A8705A', 4) + L('M158 38c5-4 11-4 15-1', '#A98C6D', 4)],
    resting: [250, 270, F('M80 104c14-12 76-12 90 0l10 92H70z', SAGE) + F('M62 186h126l14 34H48z', SAGE_D) + L('M66 224c30 20 78 20 116 2', SKIN, 28) + L('M184 224c-30 26-84 26-118 6', SKIN, 26) + L('M80 122l-24 50 20 38M170 122l24 50-20 38', SKIN, 19) + F('M112 88h26v22h-26z', SKIN) +
      '<circle cx="125" cy="54" r="44" fill="' + SKIN + '"/>' + E(80, 60, 7, 11, '#DDC3A4') + E(170, 60, 7, 11, '#DDC3A4') + '<circle cx="109" cy="54" r="4" fill="#4A3527"/><circle cx="141" cy="54" r="4" fill="#4A3527"/>' + L('M115 76c6 4 14 4 20 0', '#A8705A', 4) + L('M101 41c5-3 10-3 14 0M135 41c5-3 10-3 14 0', '#A98C6D', 4)],
    // growing up, growing old
    'bone-child': bone(170), 'bone-adult': bone(330),
    'teeth-child': [200, 140, lips([44, 66, 118, 140].map((x) => tooth(x, 56, 18, 20)).join(''))],
    'teeth-none': [200, 140, lips('<path d="M34 56c22-10 44-14 66-12 22-2 44 2 66 12-20 4-42 10-66 10S54 60 34 56z" fill="#E3A79A"/><path d="M44 82c18 14 36 19 56 19s38-5 56-19c-18 4-36 6-56 6s-38-2-56-6z" fill="#E3A79A"/>')],   // only gums
    'teeth-adult': [200, 140, lips([34, 56, 78, 100, 122, 144].map((x) => tooth(x, 52, 21, 32)).join(''))],
    'hand-young': hand(''),
    'hand-old': hand([['M96 250c26-10 60-10 88 2', 4], ['M104 276c24-8 56-8 76 2', 4], ['M118 224c14-5 34-5 50 1', 3.5], ['M92 150c8-4 14-4 20-1M94 162c7-3 12-3 17 0', 3], ['M134 128c8-3 15-3 21 0M135 140c7-3 13-3 19 0', 3], ['M178 146c8-3 14-2 20 2M177 158c7-3 13-2 18 2', 3], ['M112 312c20-6 44-6 62 2', 3.5]].map(([d, w]) => L(d, '#B08A67', w)).join('')),
    'muscle-strong': muscle(44), 'muscle-weak': muscle(20),
  });

  const small = () => cut('bone-child', 26, 110, 58), tall = () => cut('bone-adult', 168, 8, 86);
  A.props['bones-longer'] = pair(small, tall);
  A.props['bones-shorter'] = pair(() => cut('bone-adult', 8, 8, 86), () => cut('bone-child', 178, 110, 58));

  A.addWhere('openChest', [250, 250], 92);   // (the others show the whole figure, or a room)
})();
