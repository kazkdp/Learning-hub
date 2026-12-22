/* My Body – the body pictures (body-art.js).
   One adult body, drawn once in SVG, science-book style (Kas, 21 Dec 2026): no hair and no private parts,
   so it can't be told apart as a man or a woman. Front and back views, plus close-ups of the hand and foot.
   The face close-up is the same drawing zoomed in, so the body is always the same body.

   Coordinates: the body is drawn in a 500 x 920 box, centre line x = 250. In the front view the body's
   LEFT side is on the viewer's RIGHT (x > 250), as in every science book.
   Each part the app asks about has a name (atlas.js) and, per view, a tap area and a label point here.

   BodyArt.svg(view, opts) -> an <svg> string. view: 'front' | 'back' | 'face' | 'hand' | 'palm' | 'foot', or a view
   another file added with BodyArt.addView ('inside', 'mouth', 'teeth', 'toothkinds', 'jaws', 'villi': inside-art.js).
   opts: { tone: 0..3 (skin tone), glow: [partIds], dim: bool, extra: svg string drawn on top }
   BodyArt.hits(view)   -> { partId: [shapes] } shapes are {c:[x,y],r} circles or {p:[[x,y]...]} polygons
   BodyArt.anchor(view, partId) -> [x, y] where a label line points
   BodyArt.box(view)    -> the viewBox for that view, [x, y, w, h] */
(function () {
  'use strict';

  /* ---------- skin tones: fill, shadow, outline, lips ---------- */
  const TONES = [
    { skin: '#f1d5c0', shade: '#e4bfa6', line: '#b48a70', lip: '#d39a8c', cheek: '#eebcab' },
    { skin: '#dcb08b', shade: '#ca9b75', line: '#93684a', lip: '#b77a68', cheek: '#d79f84' },
    { skin: '#a9734d', shade: '#93603d', line: '#673f27', lip: '#8a5340', cheek: '#a46a4a' },
    { skin: '#6f4a33', shade: '#5d3c29', line: '#3a2418', lip: '#5a3426', cheek: '#6c4430' }
  ];

  /* ---------- a smooth closed shape through points (Catmull-Rom made into Bezier curves) ---------- */
  function smooth(pts, closed) {
    const n = pts.length;
    const P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + c1[0].toFixed(1) + ',' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ',' + c2[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d + (closed ? 'Z' : '');
  }
  const mirror = pts => pts.map(([x, y]) => [500 - x, y]);
  // A closed outline from one side's points (top to bottom), mirrored to make the other side.
  function both(right) { return smooth(right.concat(mirror(right).reverse()), true); }

  /* ---------- the outline of the body (one side; mirrored) ---------- */
  // Head: an egg shape, the chin a little narrower.
  const HEAD = smooth([[250, 22], [282, 28], [299, 56], [301, 88], [295, 116], [279, 136], [262, 145], [250, 147],
    [238, 145], [221, 136], [205, 116], [199, 88], [201, 56], [218, 28]], true);
  const NECK = 'M229,124 L271,124 C272,140 274,156 280,168 L220,168 C226,156 228,140 229,124 Z';
  // Torso from the base of the neck to the hips (the legs overlap its bottom edge).
  const TORSO = both([[262, 160], [294, 166], [326, 177], [342, 192], [340, 214], [332, 240], [328, 290],
    [325, 335], [317, 378], [320, 414], [332, 448], [338, 480], [328, 506], [292, 516]]);
  // One leg (the body's left, viewer's right), outer edge down, inner edge up.
  const LEG_R = smooth([[300, 470], [336, 470], [337, 520], [330, 580], [317, 636], [311, 664], [314, 716],
    [307, 776], [294, 832], [266, 834], [260, 778], [257, 722], [262, 676], [264, 640], [260, 585], [253, 530], [252, 500]], true);
  const LEG_L = smooth(mirror([[300, 470], [336, 470], [337, 520], [330, 580], [317, 636], [311, 664], [314, 716],
    [307, 776], [294, 832], [266, 834], [260, 778], [257, 722], [262, 676], [264, 640], [260, 585], [253, 530], [252, 500]]), true);
  // One arm, hanging a little away from the body, palm forward.
  const ARM_PTS = [[328, 186], [350, 192], [362, 226], [369, 274], [375, 322], [379, 352], [385, 400], [391, 446],
    [395, 474], [372, 478], [366, 448], [357, 404], [349, 360], [344, 322], [341, 282], [338, 238], [330, 210]];
  const ARM_R = smooth(ARM_PTS, true), ARM_L = smooth(mirror(ARM_PTS), true);
  // Foot seen from the front: the toes spread a little outwards.
  const FOOT_PTS = [[266, 826], [292, 826], [298, 850], [308, 868], [309, 882], [298, 890], [276, 891], [260, 887], [256, 874], [262, 852]];
  const FOOT_R = smooth(FOOT_PTS, true), FOOT_L = smooth(mirror(FOOT_PTS), true);

  // Hand (front view: the palm faces us, the thumb points away from the body).
  function handShapes(side) {   // side 1 = viewer's right, -1 = viewer's left
    const m = (x) => side > 0 ? x : 500 - x;
    const palm = smooth([[m(372), 470], [m(395), 470], [m(401), 492], [m(402), 516], [m(386), 524], [m(368), 520], [m(366), 496]].map(p => p), true);
    const fingers = [   // [from, to] centre lines, then width
      [[m(397), 515], [m(400), 556], 8.5],   // index finger (next to the thumb)
      [[m(389), 518], [m(390), 564], 9],     // middle finger
      [[m(380), 518], [m(379), 559], 8.5],   // ring finger
      [[m(371), 515], [m(368), 548], 7.5],   // little finger
    ];
    const thumb = [[m(399), 488], [m(415), 526], 9.5];
    return { palm, fingers, thumb };
  }

  /* ---------- helpers that draw ---------- */
  const line = (pts, w, col) => '<path d="' + smooth(pts, false) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const seg = (a, b, w, col) => '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';

  // Everything that is skin, drawn twice: a wider outline first, then the skin on top, so all the
  // pieces join into one smooth body with one outline round it.
  function bodySkin(T, back) {
    const fills = [NECK, TORSO, ARM_R, ARM_L, LEG_R, LEG_L, FOOT_R, FOOT_L];
    const hands = [handShapes(1), handShapes(-1)];
    let outline = '', skin = '';
    fills.forEach(d => { outline += '<path d="' + d + '" fill="' + T.line + '" stroke="' + T.line + '" stroke-width="5" stroke-linejoin="round"/>'; });
    hands.forEach(h => {
      outline += '<path d="' + h.palm + '" fill="' + T.line + '" stroke="' + T.line + '" stroke-width="5" stroke-linejoin="round"/>';
      h.fingers.concat([h.thumb]).forEach(f => { outline += seg(f[0], f[1], f[2] + 5, T.line); });
    });
    outline += '<ellipse cx="200" cy="90" rx="10" ry="17" fill="' + T.line + '"/><ellipse cx="300" cy="90" rx="10" ry="17" fill="' + T.line + '"/>';
    outline += '<path d="' + HEAD + '" fill="' + T.line + '" stroke="' + T.line + '" stroke-width="5"/>';
    fills.forEach(d => { skin += '<path d="' + d + '" fill="' + T.skin + '"/>'; });
    hands.forEach(h => {
      skin += '<path d="' + h.palm + '" fill="' + T.skin + '"/>';
      h.fingers.concat([h.thumb]).forEach(f => { skin += seg(f[0], f[1], f[2], T.skin); });
    });
    // ears (drawn before the head so the head covers their inner edge)
    skin += '<ellipse cx="200" cy="90" rx="8" ry="15" fill="' + T.skin + '"/><ellipse cx="300" cy="90" rx="8" ry="15" fill="' + T.skin + '"/>';
    if (!back) {
      skin += '<path d="M202,82 C197,88 198,98 203,102" fill="none" stroke="' + T.shade + '" stroke-width="2.2" stroke-linecap="round"/>';
      skin += '<path d="M298,82 C303,88 302,98 297,102" fill="none" stroke="' + T.shade + '" stroke-width="2.2" stroke-linecap="round"/>';
    }
    skin += '<path d="' + HEAD + '" fill="' + T.skin + '"/>';
    return outline + skin;
  }

  // Soft shading and the few lines that show where parts are (no muscles, no private parts).
  function frontDetails(T) {
    let s = '';
    const sh = T.shade;
    // a soft shadow under the chin and down the sides of the body
    s += '<path d="M232,146 C242,152 258,152 268,146 L272,160 C258,166 242,166 228,160 Z" fill="' + sh + '" opacity="0.55"/>';
    s += '<path d="M333,290 C328,330 320,360 318,380 C312,360 318,320 324,290 Z" fill="' + sh + '" opacity="0.45"/>';
    s += '<path d="M167,290 C172,330 180,360 182,380 C188,360 182,320 176,290 Z" fill="' + sh + '" opacity="0.45"/>';
    // collarbones, very soft
    s += line([[226, 178], [244, 184], [250, 183]], 2, sh) + line([[274, 178], [256, 184], [250, 183]], 2, sh);
    // a soft line between the legs at the top, where they meet (smooth, nothing drawn there)
    s += line([[250, 498], [251, 512], [252, 530]], 2.2, T.line);
    // belly button
    s += '<ellipse cx="250" cy="392" rx="3.2" ry="4.4" fill="' + sh + '"/><path d="M247,390 Q250,387 253,390" fill="none" stroke="' + T.line + '" stroke-width="1.4"/>';
    // elbow creases (palms forward: the inside of the elbow faces us)
    s += line([[352, 352], [360, 356], [368, 354]], 2, sh) + line([[148, 352], [140, 356], [132, 354]], 2, sh);
    // wrist lines
    s += line([[373, 472], [384, 474], [393, 472]], 1.8, sh) + line([[127, 472], [116, 474], [107, 472]], 1.8, sh);
    // knees: a soft round kneecap
    s += '<path d="M272,650 C276,636 300,636 304,650 C300,666 276,666 272,650 Z" fill="none" stroke="' + sh + '" stroke-width="2.2"/>';
    s += '<path d="M228,650 C224,636 200,636 196,650 C200,666 224,666 228,650 Z" fill="none" stroke="' + sh + '" stroke-width="2.2"/>';
    // ankle bumps
    s += line([[294, 822], [296, 830]], 2, sh) + line([[206, 822], [204, 830]], 2, sh);
    // toes on each foot
    [[276, 880], [286, 881], [295, 879], [302, 875]].forEach(([x, y]) => { s += line([[x, y - 9], [x + 1, y]], 1.6, sh); s += line([[500 - x, y - 9], [500 - x - 1, y]], 1.6, sh); });
    // palm lines and finger joints (we see the palm)
    s += line([[370, 500], [384, 506], [398, 500]], 1.4, sh) + line([[130, 500], [116, 506], [102, 500]], 1.4, sh);
    return s + face(T);
  }

  // The face: calm, kind, a small smile showing the top teeth.
  function face(T) {
    let s = '';
    const ink = '#3b2a22';
    // cheeks (very soft)
    s += '<ellipse cx="226" cy="110" rx="11" ry="7" fill="' + T.cheek + '" opacity="0.45"/><ellipse cx="274" cy="110" rx="11" ry="7" fill="' + T.cheek + '" opacity="0.45"/>';
    // eyebrows
    s += '<path d="M220,72 C226,66 238,65 244,69" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round" opacity="0.8"/>';
    s += '<path d="M280,72 C274,66 262,65 256,69" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round" opacity="0.8"/>';
    // eyes: white, iris, pupil, a small light; the upper lid line with short eyelashes
    [[232, 1], [268, -1]].forEach(([cx, sgn]) => {
      s += '<path d="M' + (cx - 11) + ',86 C' + (cx - 5) + ',79 ' + (cx + 5) + ',79 ' + (cx + 11) + ',86 C' + (cx + 5) + ',92 ' + (cx - 5) + ',92 ' + (cx - 11) + ',86 Z" fill="#fbf8f4"/>';
      s += '<circle cx="' + cx + '" cy="86" r="5" fill="#5a3d2b"/><circle cx="' + cx + '" cy="86" r="2.3" fill="#1d1410"/><circle cx="' + (cx + 1.6) + '" cy="84.4" r="1.1" fill="#fff"/>';
      s += '<path d="M' + (cx - 11.5) + ',86 C' + (cx - 5) + ',78.5 ' + (cx + 5) + ',78.5 ' + (cx + 11.5) + ',86" fill="none" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round"/>';
      [-5, 0, 5].forEach((dx) => {
        const y0 = 86 - Math.sqrt(Math.max(0, 1 - (dx / 11.5) * (dx / 11.5))) * 7.2;
        s += seg([cx + dx, y0], [cx + dx * 1.12, y0 - 2], 0.7, ink);
      });
      s += '<path d="M' + (cx - 9) + ',89.5 C' + (cx - 4) + ',92.5 ' + (cx + 4) + ',92.5 ' + (cx + 9) + ',89.5" fill="none" stroke="' + T.shade + '" stroke-width="1.2"/>';
    });
    // nose: the side of the bridge and two nostrils
    s += '<path d="M246,96 C245,101 243,105 242,108" fill="none" stroke="' + T.shade + '" stroke-width="1.6" stroke-linecap="round"/>';
    s += '<path d="M242,108 C241,112 245,113 248,112 M252,112 C255,113 259,112 258,108" fill="none" stroke="' + T.line + '" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>';
    s += '<ellipse cx="245.5" cy="110.5" rx="2" ry="1.3" fill="' + T.line + '" opacity="0.7"/><ellipse cx="254.5" cy="110.5" rx="2" ry="1.3" fill="' + T.line + '" opacity="0.7"/>';
    // mouth: lips, a dark inside, the top teeth
    s += '<path d="M233,122 C240,119 246,119 250,120.5 C254,119 260,119 267,122 C262,131 238,131 233,122 Z" fill="' + T.lip + '"/>';
    s += '<path d="M237,122.5 C244,121.5 256,121.5 263,122.5 C258,128 242,128 237,122.5 Z" fill="#6b3b33"/>';
    s += '<path d="M239,122.6 C245,122 255,122 261,122.6 L260,125 C254,125.8 246,125.8 240,125 Z" fill="#fbfaf6"/>';
    [244, 248, 252, 256].forEach(x => { s += seg([x, 122.4], [x, 125.2], 0.6, '#ddd6cc'); });
    // chin, a soft line
    s += '<path d="M243,137 C247,139 253,139 257,137" fill="none" stroke="' + T.shade + '" stroke-width="1.6" stroke-linecap="round"/>';
    return s;
  }

  function backDetails(T) {
    let s = '';
    const sh = T.shade;
    // back of the neck and the spine, soft
    s += line([[250, 150], [250, 230], [250, 330], [250, 400]], 2, sh);
    // shoulder blades
    s += line([[214, 214], [222, 244], [234, 262]], 2, sh) + line([[286, 214], [278, 244], [266, 262]], 2, sh);
    // waist shading
    s += '<path d="M333,290 C328,330 320,360 318,380 C312,360 318,320 324,290 Z" fill="' + sh + '" opacity="0.45"/>';
    s += '<path d="M167,290 C172,330 180,360 182,380 C188,360 182,320 176,290 Z" fill="' + sh + '" opacity="0.45"/>';
    // bottom: one soft line down the middle and a soft curve under each side (nothing else)
    s += line([[250, 440], [250, 480], [251, 506]], 2.2, T.line);
    s += line([[254, 506], [276, 512], [300, 510], [318, 500]], 2, sh) + line([[246, 506], [224, 512], [200, 510], [182, 500]], 2, sh);
    // elbows (the point of the elbow faces us)
    s += line([[366, 346], [372, 352]], 2.2, sh) + line([[134, 346], [128, 352]], 2.2, sh);
    // backs of the knees
    s += line([[272, 660], [288, 664], [304, 660]], 2, sh) + line([[228, 660], [212, 664], [196, 660]], 2, sh);
    // calves
    s += line([[306, 700], [309, 730], [305, 760]], 1.8, sh) + line([[194, 700], [191, 730], [195, 760]], 1.8, sh);
    // heels, a rounded shade
    s += '<path d="M266,868 C268,886 290,888 294,868" fill="' + sh + '" opacity="0.6"/><path d="M234,868 C232,886 210,888 206,868" fill="' + sh + '" opacity="0.6"/>';
    // backs of the hands: knuckles and nails
    const hands = [handShapes(1), handShapes(-1)];
    hands.forEach(h => {
      h.fingers.forEach(f => {
        const [a, b] = f; const k = [a[0] + (b[0] - a[0]) * 0.12, a[1] + (b[1] - a[1]) * 0.12];
        s += '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="1.6" fill="' + sh + '"/>';
        s += '<ellipse cx="' + b[0] + '" cy="' + (b[1] - 3) + '" rx="' + (f[2] * 0.32) + '" ry="3.4" fill="#f6e6dc" opacity="0.7"/>';
      });
    });
    // back of the head: a little shine, and the ears
    s += '<path d="M226,44 C236,34 258,32 270,38" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.18"/>';
    return s;
  }

  /* ---------- the hand close-up (back of the hand, or the palm) ---------- */
  function handClose(T, palmSide) {
    // A big right hand, fingers up, in a 400 x 460 box.
    // The back of a right hand: little finger on the left, thumb on the right. The palm side is its mirror.
    const BACK_F = [[[152, 254], [124, 146], 27], [[186, 238], [174, 96], 30], [[221, 232], [222, 72], 31], [[257, 240], [272, 96], 30]];
    const BACK_T = [[262, 334], [330, 254], 35];
    const flip = ([a, b, w]) => [[420 - a[0], a[1]], [420 - b[0], b[1]], w];
    const F = palmSide ? BACK_F.map(flip).reverse() : BACK_F;
    const thumb = palmSide ? flip(BACK_T) : BACK_T;
    const palm = smooth([[138, 254], [186, 228], [236, 226], [278, 244], [290, 300], [284, 368], [268, 420], [152, 420], [134, 364], [128, 300]], true);
    const wrist = 'M150,410 L268,410 L276,460 L142,460 Z';
    let s = '';
    s += '<path d="' + wrist + '" fill="' + T.line + '" stroke="' + T.line + '" stroke-width="6"/>';
    s += '<path d="' + palm + '" fill="' + T.line + '" stroke="' + T.line + '" stroke-width="6"/>';
    F.concat([thumb]).forEach(f => { s += seg(f[0], f[1], f[2] + 6, T.line); });
    s += '<path d="' + wrist + '" fill="' + T.skin + '"/><path d="' + palm + '" fill="' + T.skin + '"/>';
    F.concat([thumb]).forEach(f => { s += seg(f[0], f[1], f[2], T.skin); });
    const sh = T.shade;
    if (palmSide) {
      s += line([[150, 300], [200, 318], [262, 296]], 3, sh) + line([[160, 340], [210, 336], [250, 318]], 3, sh) + line([[178, 410], [170, 360], [148, 330]], 3, sh);
      F.forEach(([a, b]) => { [0.42, 0.7].forEach(t => { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += seg([p[0] - 12, p[1] + 1], [p[0] + 12, p[1] - 1], 2.4, sh); }); });
      s += line([[150, 412], [210, 418], [268, 412]], 3, sh);
    } else {
      // knuckles: soft bumps; nails at the tips; wrist line
      F.forEach(([a, b, w]) => {
        const k = [a[0] + (b[0] - a[0]) * 0.06, a[1] + (b[1] - a[1]) * 0.06];
        s += '<ellipse cx="' + k[0] + '" cy="' + k[1] + '" rx="10" ry="6" fill="' + sh + '" opacity="0.8"/>';
        [0.45, 0.72].forEach(t => { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += line([[p[0] - 7, p[1] + 1], [p[0], p[1] - 1.5], [p[0] + 7, p[1] + 1]], 2, sh); });
        const tipDir = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(tipDir[0], tipDir[1]);
        const nc = [b[0] - tipDir[0] / L * 14, b[1] - tipDir[1] / L * 14], ang = Math.atan2(tipDir[1], tipDir[0]) * 180 / Math.PI + 90;
        s += '<ellipse cx="' + nc[0] + '" cy="' + nc[1] + '" rx="' + (w * 0.34) + '" ry="' + (w * 0.42) + '" transform="rotate(' + ang + ' ' + nc[0] + ' ' + nc[1] + ')" fill="#fff" fill-opacity="0.35" stroke="' + sh + '" stroke-width="1.5"/>';
      });
      {
        const [a, b, w] = thumb, d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]);
        const nc = [b[0] - d[0] / L * 15, b[1] - d[1] / L * 15], ang = Math.atan2(d[1], d[0]) * 180 / Math.PI + 90;
        s += '<ellipse cx="' + nc[0] + '" cy="' + nc[1] + '" rx="' + (w * 0.34) + '" ry="' + (w * 0.4) + '" transform="rotate(' + ang + ' ' + nc[0] + ' ' + nc[1] + ')" fill="#f7e9df" stroke="' + sh + '" stroke-width="1.5"/>';
      }
      s += line([[150, 414], [210, 420], [268, 414]], 2.4, sh);
      s += line([[176, 300], [200, 360]], 2, sh) + line([[214, 290], [216, 360]], 2, sh) + line([[250, 296], [234, 360]], 2, sh);
    }
    return s;
  }

  /* ---------- the foot close-up, seen from the side ---------- */
  function footClose(T) {
    // A left foot from the inside, toes to the right, in a 500 x 300 box.
    const leg = 'M120,0 L196,0 C196,60 194,110 200,140 L118,150 C122,110 120,60 120,0 Z';
    const foot = smooth([[118, 140], [200, 136], [262, 168], [340, 196], [410, 206], [452, 214], [470, 232], [462, 252], [420, 258], [330, 256], [220, 258], [140, 260], [100, 250], [86, 222], [96, 182]], true);
    let s = '';
    s += '<path d="' + leg + '" fill="' + T.line + '" stroke="' + T.line + '" stroke-width="6"/><path d="' + foot + '" fill="' + T.line + '" stroke="' + T.line + '" stroke-width="6"/>';
    s += '<path d="' + leg + '" fill="' + T.skin + '"/><path d="' + foot + '" fill="' + T.skin + '"/>';
    const sh = T.shade;
    s += '<ellipse cx="160" cy="160" rx="16" ry="12" fill="' + sh + '" opacity="0.8"/>';           // ankle bone
    s += line([[100, 254], [200, 262], [330, 260], [440, 258]], 3, sh);                             // sole edge
    s += '<path d="M96,200 C86,226 96,252 128,258 C110,240 104,222 110,200 Z" fill="' + sh + '" opacity="0.5"/>';   // heel shade
    // the big toe and its nail
    s += line([[410, 208], [416, 230], [412, 254]], 2.4, sh);
    s += '<path d="M440,212 C454,214 462,222 460,232 C452,232 440,228 434,220 Z" fill="#f7e9df" stroke="' + sh + '" stroke-width="1.5"/>';
    s += line([[300, 210], [320, 214]], 2, sh) + line([[262, 188], [270, 204]], 2, sh);
    return s;
  }

  /* ---------- where each part is: tap areas and label points ---------- */
  // Circles {c, r} or polygons {p}. Small parts come before the bigger part round them.
  const HITS = {
    // Kas's chosen figure (21 Dec 2026): top bare, sage shorts, palms forward (art/body-front-clothed.webp)
    front: {
      head: [{ c: [250, 64], r: 47 }], neck: [{ c: [250, 136], r: 22 }],
      shoulder: [{ c: [350, 214], r: 30 }, { c: [150, 214], r: 30 }],
      elbow: [{ c: [359, 333], r: 28 }, { c: [141, 333], r: 28 }],
      hand: [{ c: [408, 500], r: 46 }, { c: [92, 500], r: 46 }],
      wrist: [{ c: [392, 452], r: 19 }, { c: [108, 452], r: 19 }],
      arm: [{ p: [[326, 212], [364, 212], [373, 305], [390, 349], [397, 402], [403, 440], [369, 440], [360, 402], [342, 349], [332, 305]] },
        { p: [[174, 212], [136, 212], [127, 305], [110, 349], [103, 402], [97, 440], [131, 440], [140, 402], [158, 349], [168, 305]] }],
      chest: [{ p: [[196, 216], [304, 216], [320, 300], [180, 300]] }],
      tummy: [{ p: [[184, 316], [316, 316], [320, 392], [180, 392]] }],
      hip: [{ c: [322, 414], r: 24 }, { c: [178, 414], r: 24 }],
      knee: [{ c: [296, 641], r: 30 }, { c: [204, 641], r: 30 }],
      ankle: [{ c: [300, 818], r: 17 }, { c: [200, 818], r: 17 }],
      foot: [{ c: [312, 866], r: 32 }, { c: [188, 866], r: 32 }],
      thigh: [{ p: [[256, 440], [326, 430], [324, 600], [266, 608]] }, { p: [[244, 440], [174, 430], [176, 600], [234, 608]] }],
      shin: [{ p: [[272, 680], [322, 680], [312, 795], [280, 795]] }, { p: [[228, 680], [178, 680], [188, 795], [220, 795]] }],
      leg: [{ p: [[252, 405], [330, 400], [326, 600], [324, 700], [312, 836], [280, 836], [270, 700], [262, 600]] },
        { p: [[248, 405], [170, 400], [174, 600], [176, 700], [188, 836], [220, 836], [230, 700], [238, 600]] }],
    },
    // the same figure from behind (art/body-back-clothed.webp, 21 Dec 2026)
    back: {
      head: [{ c: [250, 64], r: 47 }],
      neck: [{ c: [250, 142], r: 22 }],
      shoulder: [{ c: [348, 205], r: 30 }, { c: [152, 205], r: 30 }],
      elbow: [{ c: [376, 350], r: 28 }, { c: [124, 350], r: 28 }],
      hand: [{ c: [418, 512], r: 46 }, { c: [82, 512], r: 46 }],
      wrist: [{ c: [398, 462], r: 19 }, { c: [102, 462], r: 19 }],
      arm: [{ p: [[330, 205], [368, 210], [384, 300], [398, 360], [410, 420], [414, 450], [384, 455], [372, 420], [356, 360], [344, 300]] }, { p: [[170, 205], [132, 210], [116, 300], [102, 360], [90, 420], [86, 450], [116, 455], [128, 420], [144, 360], [156, 300]] }],
      back: [{ p: [[186, 205], [314, 205], [330, 300], [322, 396], [178, 396], [170, 300]] }],
      bottom: [{ p: [[160, 420], [340, 420], [344, 540], [156, 540]] }],
      knee: [{ c: [296, 668], r: 28 }, { c: [206, 668], r: 28 }],
      calf: [{ p: [[274, 692], [322, 692], [314, 790], [278, 790]] }, { p: [[226, 692], [178, 692], [186, 790], [222, 790]] }],
      heel: [{ c: [302, 876], r: 22 }, { c: [198, 876], r: 22 }],
      foot: [{ c: [304, 868], r: 30 }, { c: [196, 868], r: 30 }],
      leg: [{ p: [[252, 560], [336, 560], [326, 700], [314, 846], [284, 846], [266, 700]] }, { p: [[248, 560], [164, 560], [174, 700], [186, 846], [216, 846], [234, 700]] }],
    },
    face: {
      eyebrow: [{ c: [232, 73], r: 8 }, { c: [268, 73], r: 8 }],
      eyelash: [{ c: [232, 81], r: 5 }, { c: [268, 81], r: 5 }],
      eye: [{ c: [232, 86], r: 11 }, { c: [268, 86], r: 11 }],
      nose: [{ c: [250, 103], r: 11 }],
      teeth: [{ c: [250, 124], r: 5 }],
      lips: [{ c: [241, 125], r: 5 }, { c: [259, 125], r: 5 }],
      mouth: [{ c: [250, 124], r: 13 }],
      ear: [{ c: [199, 90], r: 12 }, { c: [301, 90], r: 12 }],
      chin: [{ c: [250, 140], r: 9 }],
      cheek: [{ c: [224, 110], r: 10 }, { c: [276, 110], r: 10 }],
      forehead: [{ c: [250, 48], r: 18 }],
      neck: [{ c: [250, 160], r: 14 }],
    },
    hand: {
      nail: [{ c: [128, 160], r: 17 }, { c: [176, 110], r: 17 }, { c: [222, 86], r: 17 }, { c: [268, 110], r: 17 }, { c: [318, 264], r: 17 }],
      knuckle: [{ c: [150, 248], r: 17 }, { c: [185, 230], r: 17 }, { c: [221, 222], r: 17 }, { c: [258, 231], r: 17 }],
      thumb: [{ p: [[250, 330], [272, 350], [345, 262], [320, 240]] }],
      finger: [{ p: [[110, 110], [300, 60], [300, 230], [134, 250]] }],
      wrist: [{ p: [[142, 410], [276, 410], [278, 460], [140, 460]] }],
    },
    palm: {
      palm: [{ c: [210, 330], r: 70 }],
      thumb: [{ p: [[170, 330], [148, 350], [75, 262], [100, 240]] }],
      finger: [{ p: [[110, 110], [300, 60], [300, 230], [134, 250]] }],
      wrist: [{ p: [[142, 410], [276, 410], [278, 460], [140, 460]] }],
    },
    foot: {
      toenail: [{ c: [448, 222], r: 16 }],
      toe: [{ c: [436, 234], r: 34 }],
      heel: [{ c: [108, 226], r: 34 }],
      ankle: [{ c: [160, 160], r: 30 }],
      sole: [{ p: [[150, 246], [400, 244], [400, 268], [150, 270]] }],
      leg: [{ p: [[118, 0], [198, 0], [198, 120], [118, 128]] }],
    },
  };
  const ANCHORS = {
    front: { head: [250, 46], neck: [250, 140], shoulder: [350, 212], elbow: [359, 333], hand: [408, 506], wrist: [392, 452], arm: [356, 280],
      chest: [282, 256], tummy: [250, 362], hip: [322, 414], knee: [296, 641], ankle: [300, 818], foot: [312, 868], thigh: [296, 520], shin: [298, 740], leg: [300, 560] },
    back: { head: [250, 46], neck: [250, 142], shoulder: [348, 205], elbow: [376, 350], hand: [418, 516], wrist: [398, 462], arm: [364, 290], back: [250, 300],
      bottom: [290, 480], knee: [296, 668], calf: [298, 740], heel: [302, 880], foot: [304, 870], leg: [300, 620] },
    face: { eyebrow: [268, 73], eyelash: [268, 81], eye: [268, 86], nose: [250, 104], teeth: [250, 124], lips: [259, 125], mouth: [250, 124],
      ear: [301, 92], chin: [250, 141], cheek: [276, 110], forehead: [250, 46], neck: [250, 160] },
    hand: { nail: [222, 86], knuckle: [221, 222], thumb: [304, 282], finger: [176, 150], wrist: [210, 436] },
    palm: { palm: [210, 330], thumb: [116, 282], finger: [176, 150], wrist: [210, 436] },
    foot: { toenail: [450, 222], toe: [420, 240], heel: [100, 228], ankle: [160, 160], sole: [280, 258], leg: [158, 60] },
  };
  // Left and right: the body's own left and right. Front view: its left is on the viewer's right (x > 250).
  function sideOf(view, x) {
    if (view === 'back') return x < 250 ? 'left' : 'right';
    return x > 250 ? 'left' : 'right';
  }

  const BOX = { front: [40, 8, 420, 900], back: [40, 8, 420, 900], face: [186, 22, 128, 150], hand: [40, 30, 340, 440], palm: [40, 30, 340, 440], foot: [60, -20, 440, 300] };

  function svg(view, opts) {
    opts = opts || {};
    const T = TONES[(opts.tone || 0) % TONES.length];
    const b = BOX[view] || BOX.front;
    let inner = '';
    if (view === 'front' || view === 'back' || view === 'face') inner = bodySkin(T, view === 'back') + (view === 'back' ? backDetails(T) : frontDetails(T));
    else if (view === 'hand') inner = handClose(T, false);
    else if (view === 'palm') inner = handClose(T, true);
    else if (view === 'foot') inner = footClose(T);
    else if (EXTRA[view]) inner = EXTRA[view](T, opts);
    // A painted plate (human-body/art/manifest.js, made by art-brief/prepare.py) takes the place of the drawing.
    // It fills the picture's own frame, so taps, glows and labels stay where they are.
    // (a view that is cut into its parts draws itself: partsSvg)
    const plate = (window.BodyParts || {})[view] ? '' : plateSvg(view, b);
    if (plate) inner = plate;
    inner += piecesSvg(view);
    return '<svg class="body-svg" viewBox="' + b.join(' ') + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A drawing of a body">' +
      '<g class="skin">' + inner + '</g>' + (opts.flaps ? '<g class="flaps">' + flapsSvg(view, T) + '</g>' : '') +
      '<g class="glows"></g><g class="marks"></g>' + (opts.extra || '') + '</svg>';
  }

  // The drawing of a view, whether it has been painted or not (single parts are cut out of it: play-art.js).
  const drawing = (view) => '<svg viewBox="' + BOX[view].join(' ') + '">' + (EXTRA[view] ? EXTRA[view](TONES[0], {}) : '') + '</svg>';

  // Is a point inside one of the part's shapes?
  function inShape(sh, x, y) {
    if (sh.c) return Math.hypot(x - sh.c[0], y - sh.c[1]) <= sh.r;
    const p = sh.p; let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  // Which of these parts is at (x, y)? The order of `parts` decides: the first one that contains it.
  function partAt(view, x, y, parts) {
    const H = HITS[view] || {};
    for (const id of parts) for (const sh of (H[id] || [])) if (inShape(sh, x, y)) return id;
    return null;
  }
  // The shapes of one part, as SVG (used for the soft glow round a part).
  function shapeSvg(view, id, attrs, side) {
    return (HITS[view][id] || []).filter(sh => !side || sideOf(view, sh.c ? sh.c[0] : sh.p.reduce((a, q) => a + q[0], 0) / sh.p.length) === side).map(sh => sh.c
      ? '<circle cx="' + sh.c[0] + '" cy="' + sh.c[1] + '" r="' + sh.r + '" ' + attrs + '/>'
      : '<path d="' + smooth(sh.p, true) + '" ' + attrs + '/>').join('');
  }

  /* ---------- painted art (Kas's papercraft pictures, made by Antigravity) ----------
     human-body/art/manifest.js is written by art-brief/prepare.py, never by hand:
       window.BodyPlates[view] = { src }: a plate fills the view's whole frame (its pixels are the frame at a fixed scale).
       window.BodyPieces[view] = [{ part, src, x, y, w, h, z }]: separate painted parts on top, in the view's own units,
       each in its own <g data-art-part> so a later animation can move it.
     Until a view has a plate, the drawing above is used. Taps, glows and labels never depend on the art. */
  const PAPER_SHADOW = '<defs><filter id="paperShadow" x="-5%" y="-5%" width="110%" height="110%">' +
    '<feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-color="#3c2814" flood-opacity="0.18"/></filter></defs>';
  function plateSvg(view, b) {
    const P = (window.BodyPlates || {})[view];
    if (!P || !P.src) return '';
    // A plate painted on the paper page (P.page) carries its own paper shadows; a cut-out plate gets one soft shadow.
    return (P.page ? '' : PAPER_SHADOW) + '<image href="' + P.src + '" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] +
      '" preserveAspectRatio="none"' + (P.page ? '' : ' filter="url(#paperShadow)"') + '/>';
  }
  /* A finished plate cut into its parts (human-body/art/parts.js, made by art-brief/cut-parts.py): the body with nothing
     on it, then every bone, muscle or organ in its own <g class="organ">, so each can hide, lift off or bend.
     opts.hide: the ids that are missing; their places show faintly and carry the asked part's id. */
  function partsSvg(view, opts) {
    const P = window.BodyParts[view], b = P.box, asked = {}, img = (o) => '<image href="' + o.src + '" x="' + o.x + '" y="' + o.y +
      '" width="' + o.w + '" height="' + o.h + '" preserveAspectRatio="none"/>';
    ((opts && opts.hide) || []).forEach((id) => { [].concat(P.same[id] || id).forEach((d) => { asked[d] = id; }); });
    let s = img({ src: P.base, x: b[0], y: b[1], w: b[2], h: b[3] }), at = '';
    P.parts.forEach((q, i) => {
      if (q.id !== at) { s += (at ? '</g>' : '') + '<g class="organ' + (asked[q.id] ? ' ghost" data-part="' + asked[q.id] : '') + '" data-organ="' + q.id + '">'; at = q.id; }
      s += '<g' + (q.half ? ' data-half="' + q.half + '"' : '') + '>' + img(q) + '</g>';
      if (i === P.parts.length - 1) s += '</g>';
    });
    return s;
  }
  function piecesSvg(view) {
    const L = ((window.BodyPieces || {})[view] || []).slice().sort((p, q) => (p.z || 0) - (q.z || 0));
    return L.map((p) => '<g data-art-part="' + p.part + '"><image href="' + p.src + '" x="' + p.x + '" y="' + p.y +
      '" width="' + p.w + '" height="' + p.h + '" preserveAspectRatio="none"/></g>').join('');
  }

  /* ---------- lift-the-flap pieces ----------
     A flap is a paper piece over part of a view, hinged on its top edge. It folds up in 2D (no CSS 3D, which is
     unreliable inside SVG): it squashes to its hinge, shows its plain paper back, and settles as a thin folded
     strip. game.js does the folding; this draws it. Its own soft shadow moves with it (no filter on anything moving). */
  const FLAPS = {};
  function flapsSvg(view, T) {
    return (FLAPS[view] || []).map((f) => {
      const d = typeof f.d === 'function' ? f.d(T) : f.d;
      return '<g class="flap" data-flap="' + f.id + '" role="button" aria-label="' + (f.label || 'Lift the flap') + '">' +
        '<path d="' + d + '" fill="rgba(60,40,20,0.13)" transform="translate(3 5)"/>' +
        '<path class="flap-face" d="' + d + '" fill="' + (f.fill ? f.fill(T) : T.skin) + '" data-back="' + (f.back || '#efe5d3') + '" stroke="#fffaf2" stroke-width="3" stroke-linejoin="round"/>' +
        '</g>';
    }).join('');
  }

  // More pictures (the inside of the body, the mouth, the teeth…) are added by other files in this folder:
  // BodyArt.addView(name, { box, hits, anchors, draw(T, opts) -> svg string }).
  const EXTRA = {};
  function addView(name, v) {
    BOX[name] = v.box; HITS[name] = v.hits || {}; ANCHORS[name] = v.anchors || {}; EXTRA[name] = v.draw;
    if (v.flaps) FLAPS[name] = v.flaps;
    window.BodyArt.views = Object.keys(BOX);
  }

  /* Where on the whole body each close-up comes from (Kas, 22 Dec 2026: a close-up always comes out of the main body, so
     the child always knows what it is): a point on the figure, and how big a ring to draw round it. */
  const WHERE = {};
  const from = (views, at, r) => views.split(' ').forEach((v) => { WHERE[v] = { at, r }; });
  from('face eyeBrain', [250, 80], 78); from('eye eyeBright eyeDim eyeSection', [270, 78], 24); from('earSection earSound', [297, 88], 26);
  from('mouth teeth toothkinds', [251, 118], 26); from('hand palm', [408, 502], 52); from('foot', [312, 866], 46);
  from('arm armBent armCup', [366, 310], 92); from('inside', [250, 320], 150); from('villi', [250, 390], 48);
  from('chest chestIn loops', [250, 250], 92); from('heart', [256, 256], 46); from('alveoli', [292, 250], 32); from('blood', [372, 390], 26);

  window.BodyArt = {
    TONES, svg, drawing, partsSvg, partAt, shapeSvg, sideOf, inShape, addView,
    where: v => WHERE[v], addWhere: from, hits: v => HITS[v] || {}, anchor: (v, id) => (ANCHORS[v] || {})[id], box: v => BOX[v],
    flaps: v => FLAPS[v] || [],
    views: Object.keys(BOX),
    // the drawing helpers, for the files that add views
    kit: { smooth, line, seg, bodySkin, face, TORSO }
  };
})();
