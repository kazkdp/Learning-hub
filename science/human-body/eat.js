/* My Body – eating (eat.js), for the Year 4 lessons on food's jobs inside me, on teeth, and on keeping teeth strong. The tools are moving.js.
   Close-ups he works himself, and the numbers each is drawn from:
     'chewing'      jaw (0 shut, 1 wide open), bits (0 one big bite, 1 smaller, 2 smallest)
     'swallowing'   down (0 to 1: the squeeze goes down my oesophagus, with the lump just ahead of it)
     'churning'     stir (0 to 1: bits turn into soup)
     'soaking'      along (0 to 1: soup goes along my small intestine; the goodness goes through its wall into the blood)
     'drying'       along (0 to 1: what is left goes along my large intestine; water goes back into me), loo, out (0 to 1: it goes out)
     'cutTeeth'     cut (0 to 1)      'tearTeeth'  tear (0 to 1)      'grindTeeth'  grind, grindPre (0 to 1)
     'toothDays'    days (0 to 1: a long row of days), care (1 brushed every day), clean (0 to 1: how far along the gum the brush has been),
                    sugar, germs, acid, strip (0 or 1: they show). The film and the hole follow from days, and brushing never mends a hole
   For the questions:
     'gutBread', 'gutApple'   the inside of me; when he is right the part does its job there: chewIt, squeezeIt, churnIt, goodnessIt, waterIt
     'toothJobs'              one tooth of each kind with room above it: a food comes down on to its biting edge ('eat-carrot' …)
     'filmTooth', 'germTooth', 'kidTeeth'   a tooth to brush, germs with nothing to eat, a child's teeth at bedtime
     'insideKid'              the inside of the child */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, M = root.BodyMoving, C = root.BodyCutouts || {};
  if (!A || !BP || !M || !C['bread-bits'] || !C['tooth-film']) return;
  const { on01, lerp, tall, pic, mid, see, put, named, wrap, add, stay, wait, sound, ready } = M, N = BP.numbers;
  const part = (v, a, b) => on01((v - a) / (b - a)), lit = (h) => '<g data-bright="all">' + h + '</g>', snap = () => { if (root.BodyFeel) BodyFeel.snap(); };
  const m = (n, inner, more) => '<g data-m="' + n + '"' + (more || '') + '>' + inner + '</g>';
  // a point part of the way along a line of points, at an even speed
  const line = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return (v) => { const d = on01(v) * L[L.length - 1]; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; }; };
  const tag = (word, x, y, w) => '<rect x="' + (x - w / 2) + '" y="' + (y - 25) + '" width="' + w + '" height="46" rx="8" fill="#F4E6C6" stroke="#D9C08F" stroke-width="2"/><text x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" font-family="Lexend, sans-serif" font-size="26" font-weight="600" fill="#4A3B28">' + word + '</text>';
  // done: what is true at the end stays true (rest goes back to base)
  const ends = (o, ms, then) => async (K) => { K.base = Object.assign({}, K.base, o); const ok = await K.to(o, ms || 300); if (then) then(); return ok; };

  /* ---------- 1. my mouth chews: a jaw above and a jaw below ---------- */
  const TK = 0.56, ROW = [['premolar', -88], ['molar', 80]], cw = (n) => C[n].px[0] * TK, ch = (n) => C[n].px[1] * TK;
  const jawRow = () => ROW.map(([n, x]) => pic(n, x - cw(n) / 2, -ch(n), cw(n))).join('');
  add('chewer', (g) => {
    const e = named(g);
    return N(g, (a) => {
      const j = on01(a.jaw), b = a.bits || 0; put(e.low, 300, 640 + 96 * j); put(e.food, 300, 366 + 60 * j, [1, 1 - 0.12 * (1 - j)]);
      see(e.big, 1 - on01(b)); see(e.some, on01(b) - on01(b - 1)); see(e.small, on01(b - 1));
    }, {}, { point: () => [300, 560], PULLS: { jawDown: { from: 0, to: 1, goal: 0.6, at: (v) => [300, 590 + 96 * v], hang: [1.7, 0.2], set: (v) => ({ jaw: v }), after: async (K) => {
      const b = Math.min(2, (K.a.bits || 0) + 1); K.base = { bits: b }; if (!await K.to({ jaw: 1 }, 160) || !await K.to({ jaw: 0 }, 260)) return false; sound('stamp', 0.25);
      return await K.to({ bits: b, jaw: 0.3 }, 240) && await K.to({ jaw: 0 }, 220) && await K.to({ jaw: 0.25 }, 220) && K.to({ jaw: 0 }, 200); } } } });
  });
  A.addView('chewing', { box: [0, 0, 600, 760], hits: { teeth: [{ p: [[80, 200], [520, 200], [520, 520], [80, 520]] }] }, anchors: { teeth: [300, 300] }, draw: () => ready(wrap('chewer', {}, '<rect x="24" y="20" width="552" height="720" rx="120" fill="#A9524F"/><rect x="24" y="20" width="552" height="720" rx="120" fill="none" stroke="#E3A79C" stroke-width="26"/>' +
    '<g transform="translate(300 100) scale(1 -1)">' + jawRow() + '</g>' + m('low', jawRow()) + m('food', m('big', mid('bread-bite', 0, 0, 200)) + m('some', mid('bread-bits', -56, 6, 124) + mid('bread-bits', 62, 12, 110)) + m('small', mid('bread-bits', -70, 16, 92) + mid('bread-bits', 8, 20, 88) + mid('bread-bits', 82, 16, 84)))) , { chews: 1 }) });

  /* ---------- 2. my oesophagus squeezes: narrow just above the lump, wide round it ---------- */
  const OX = 260, TOP = 110, END = 560, SQ = (v) => lerp(TOP + 6, END - 70, v);
  add('swallower', (g) => {
    const e = named(g);
    return N(g, (a) => {
      const v = on01(a.down), y0 = SQ(v), lump = y0 + 74, w = (y) => { const f = part(y, 400, END); return lerp(44, 24, f) + 30 * Math.exp(-Math.pow((y - lump) / 44, 2)) * (1 - part(v, 0.86, 1)) - 26 * (1 - 0.4 * f) * Math.exp(-Math.pow((y - y0) / 26, 2)); };
      const L = [], R = []; for (let y = TOP; y <= END; y += 10) { L.push((OX - w(y)).toFixed(1) + ' ' + y); R.unshift((OX + w(y)).toFixed(1) + ' ' + y); }
      e.tube.setAttribute('d', 'M' + L.concat(R).join('L') + 'Z'); e.gap.setAttribute('d', 'M' + L.concat(R).map((p) => { const [x, y] = p.split(' ').map(Number); return (OX + (x - OX) * 0.66).toFixed(1) + ' ' + y; }).join('L') + 'Z');
      put(e.lump, OX, lump + 60 * part(v, 0.9, 1), lerp(1, 0.75, part(v, 0.75, 1))); see(e.lump, 1 - part(v, 0.94, 1)); put(e.ring, OX, y0); e.bag.setAttribute('transform', 'translate(0 ' + 5 * part(v, 0.92, 1) + ')');
    }, {}, { point: () => [OX, SQ(0)], PULLS: { squeezeDown: { from: 0, to: 1, goal: 0.8, at: (v) => [OX, SQ(v)], hang: [1.2, 0], set: (v) => ({ down: v }), after: ends({ down: 1 }, 500) } } });
  });
  A.addView('swallowing', { box: [0, 0, 520, 920], hits: {}, anchors: {}, draw: () => ready(wrap('swallower', {}, mid('teeth-adult', OX, 60, 210) + m('bag', pic('stomach', OX - 0.44 * 300, END - 14, 300)) +
    '<path data-m="tube" fill="#E79A94" stroke="#FBE9E2" stroke-width="7" stroke-linejoin="round"/><path data-m="gap" fill="#C9716D"/>' + m('lump', mid('bread-bits', 0, 0, 92)) + m('ring', '<path d="M-58 -12Q-34 -2 -34 0T-58 12M58 -12Q34 -2 34 0T58 12" fill="none" stroke="#8C3F3C" stroke-width="9" stroke-linecap="round"/>'))) });

  /* ---------- 3. my stomach churns ---------- */
  const SW = 500, SC = [334, 372], turnAt = (v) => { const r = (-90 + 380 * v) * Math.PI / 180; return [SC[0] + 84 * Math.cos(r), SC[1] + 96 * Math.sin(r)]; };
  add('churner', (g) => {
    const e = named(g);
    return N(g, (a) => {
      const v = on01(a.stir), s = Math.sin(v * 25); put(e.all, 250, 320, [1 + 0.022 * s, 1 - 0.022 * s]);
      put(e.bits, SC[0], SC[1], 1 - 0.2 * v, 420 * v); see(e.bits, 1 - part(v, 0.35, 0.9)); put(e.soup, SC[0], SC[1] + 4, [1 + 0.05 * s, 1 - 0.05 * s], 6 * Math.sin(v * 12)); see(e.soup, part(v, 0.25, 0.8));
      e.swirl.setAttribute('transform', 'rotate(' + (380 * v).toFixed(1) + ' ' + SC.join(' ') + ')'); see(e.swirl, 0.7 * part(v, 0.02, 0.1) * (1 - part(v, 0.96, 1)));
    }, {}, { point: () => turnAt(0), PULLS: { stirRound: { from: 0, to: 1, goal: 0.75, at: turnAt, hang: [1.4, -0.6], set: (v) => ({ stir: v }), after: ends({ stir: 1 }, 700) } } });
  });
  A.addView('churning', { box: [-10, 0, 540, 660], hits: {}, anchors: {}, draw: () => ready(wrap('churner', {}, m('all', '<g transform="translate(-250 -320)">' + pic('stomach', 0, 6, SW) + '<ellipse cx="' + SC[0] + '" cy="' + SC[1] + '" rx="118" ry="140" transform="rotate(12 ' + SC.join(' ') + ')" fill="#C9716D"/>' +
    m('soup', mid('food-soup', 0, 0, 214)) + m('bits', mid('bread-bits', -50, -44, 104) + mid('bread-bits', 46, -20, 92) + mid('bread-bits', -18, 52, 104)) +
    '<path data-m="swirl" d="M' + turnAt(0.02).join(' ') + 'A84 96 0 0 1 ' + turnAt(0.3).join(' ') + 'M' + turnAt(0.5).join(' ') + 'A84 96 0 0 1 ' + turnAt(0.78).join(' ') + '" fill="none" stroke="#FFF6E0" stroke-width="7" stroke-linecap="round"/></g>'))) });

  /* ---------- 4. my small intestine: the goodness goes through the wall into the blood ---------- */
  const GW = 430, GH = tall('smallIntestine', GW), VX = 580, SMALL = line([[0.17, 0.04], [0.17, 0.17], [0.28, 0.27], [0.83, 0.27], [0.91, 0.36], [0.83, 0.45], [0.16, 0.45], [0.08, 0.54], [0.16, 0.635], [0.84, 0.64], [0.92, 0.73], [0.84, 0.81], [0.16, 0.815], [0.1, 0.95]].map(([x, y]) => [30 + GW * x, 40 + GH * y]));
  const DOTS = [0.2, 0.27, 0.34, 0.41, 0.58, 0.64, 0.7, 0.76, 0.88].map((v, i) => ({ v, at: SMALL(v), i }));
  add('soaker', (g) => {
    const e = named(g);
    return N(g, (a) => {
      const v = on01(a.along), p = SMALL(v); put(e.soup, p[0], p[1], 1 - 0.3 * v); see(e.soup, 1 - part(v, 0.4, 1) * 0.9); see(e.rest, part(v, 0.4, 1)); put(e.rest, p[0], p[1], 0.8);
      DOTS.forEach((d) => { const k = part(v, d.v, d.v + 0.11), up = part(v, d.v + 0.11, d.v + 0.5), x = lerp(d.at[0], VX + (d.i % 3 - 1) * 11, k), y = lerp(d.at[1], d.at[1] - 10, k) - (60 + d.i * 12) * up; put(e['d' + d.i], x, y, lerp(0.75, 1, k)); see(e['d' + d.i], v > d.v ? 1 : 0); });
    }, {}, { point: () => SMALL(0), PULLS: { soupAlong: { from: 0, to: 1, goal: 0.75, at: SMALL, hang: [-1.1, 0.6], set: (v) => ({ along: v }), after: ends({ along: 1 }, 900) } } });
  });
  A.addView('soaking', { box: [0, 0, 680, 620], hits: {}, anchors: {}, draw: () => ready(wrap('soaker', {}, '<path d="M' + VX + ' 20V590" stroke="#FBE3DC" stroke-width="66" stroke-linecap="round"/><path d="M' + VX + ' 20V590" stroke="#B9382F" stroke-width="54" stroke-linecap="round"/><path d="M' + (VX - 14) + ' 26V584" stroke="#D2564A" stroke-width="9" stroke-linecap="round"/>' + pic('smallIntestine', 30, 40, GW) +
    m('rest', mid('food-left', 0, 0, 74)) + m('soup', mid('food-soup', 0, 0, 84)) + DOTS.map((d) => m('d' + d.i, '<circle r="13" fill="#F2B632" stroke="#FFF3CC" stroke-width="4"/>')).join('') + tag('my blood', VX, 596, 150))) });

  /* ---------- 5. my large intestine takes water back; then what is left goes out ---------- */
  const LW = 440, LH = tall('largeIntestine', LW), LX = 90, LARGE = line([[0.14, 0.68], [0.1, 0.42], [0.1, 0.17], [0.2, 0.1], [0.5, 0.105], [0.8, 0.1], [0.9, 0.17], [0.9, 0.45], [0.87, 0.68], [0.75, 0.74], [0.56, 0.75], [0.47, 0.82], [0.46, 0.93]].map(([x, y]) => [LX + LW * x, 60 + LH * y])), EXIT = LARGE(1), BOWL = [EXIT[0], 704];
  const DROPS = [[0.1, -1, 0], [0.2, -1, 0], [0.32, 0, -1], [0.42, 0, -1], [0.54, 0, -1], [0.66, 1, 0], [0.75, 1, 0], [0.85, 1, 0.3]].map(([v, x, y], i) => ({ v, x, y, at: LARGE(v), i }));
  add('drier', (g) => {
    const e = named(g);
    return N(g, (a) => {
      const v = on01(a.along), o = on01(a.out), p = o ? [EXIT[0], lerp(EXIT[1], BOWL[1], o)] : LARGE(v); put(e.wet, p[0], p[1], 1); put(e.left, p[0], p[1], 1); see(e.wet, 1 - part(v, 0.3, 0.9)); see(e.left, part(v, 0.15, 0.7) * (1 - part(o, 0.94, 1)));
      DROPS.forEach((d) => { const k = part(v, d.v, d.v + 0.14); put(e['w' + d.i], d.at[0] + d.x * 78 * k, d.at[1] + d.y * 62 * k, 0.6 + 0.4 * k); see(e['w' + d.i], k * 5 * (1 - part(v, d.v + 0.32, d.v + 0.5))); });
      see(e.loo, a.loo); see(e.rim, a.loo);
    }, { looComes: () => stay([[{ loo: 1 }, 700]]) }, { point: () => LARGE(0), PULLS: {
      leftAlong: { from: 0, to: 1, goal: 0.75, at: LARGE, hang: [-0.9, 0.5], set: (v) => ({ along: v }), after: ends({ along: 1 }, 900) },
      letGo: { from: 0, to: 1, goal: 0.6, at: (v) => [EXIT[0], lerp(EXIT[1], BOWL[1], v)], hang: [1.5, 0], set: (v) => ({ along: 1, loo: 1, out: v }), after: ends({ along: 1, loo: 1, out: 1 }, 350) } } });
  });
  const LOO = () => { const T = A.props.toilet; return '<svg x="' + (EXIT[0] - 105) + '" y="592" width="210" height="245" viewBox="0 0 240 280">'; };
  A.addView('drying', { box: [0, -20, 620, 870], hits: {}, anchors: {}, draw: () => ready(wrap('drier', {}, m('loo', LOO() + A.props.toilet[2] + '</svg>') + pic('largeIntestine', LX, 60, LW) + DROPS.map((d) => m('w' + d.i, mid('water-drop', 0, 0, 34))).join('') + m('wet', mid('food-soup', 0, 0, 82)) + m('left', mid('food-left', 0, 0, 78)) +
    m('rim', LOO() + '<path d="M62 127a58 13 0 0 0 116 0L208 126a88 24 0 0 1 -176 0Z" fill="#E9E0CF"/><path d="M40 118h0" /></svg>'))) });
  [['chewing', [250, 118], 34], ['swallowing', [252, 200], 70], ['churning', [282, 300], 56], ['soaking', [250, 392], 58], ['drying', [250, 400], 84]].forEach(([v, at, r]) => A.addWhere(v, at, r));

  /* ---------- the inside of me in a question: the right part does its job, on the picture he tapped ---------- */
  const AT = A.foodAt, GUT = ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine'].map((id) => AT[id]);
  const ring = (n, dot, r) => Array.from({ length: n }, (_, i) => { const t = 2 * Math.PI * (i + 0.5) / n; return { x: r[0] * Math.cos(t), y: r[1] * Math.sin(t), h: dot }; });
  const GOLD = ring(8, '<circle r="5.5" fill="#F2B632" stroke="#FFF3CC" stroke-width="2"/>', [66, 60]), BLUE = ring(8, mid('water-drop', 0, 0, 13), [84, 78]);
  const insideOf = () => A.svg('inside', { tone: 0 }).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<g class="(glows|marks)"><\/g>/g, '');
  add('gut-works', (g) => {
    const e = named(g), start = (at, kind) => [{ at, kind, on: 0 }, 10];
    return N(g, (a) => {
      const i = Math.min(3, Math.floor(a.at || 0)), t = (a.at || 0) - i, P = GUT[i], Q = GUT[i + 1], x = lerp(P[0], Q[0], t), y = lerp(P[1], Q[1], t), k = a.kind || 0;
      ['k0', 'k1', 'k2', 'k3'].forEach((n, j) => { put(e[n], x, y, 1 + 0.12 * Math.sin((a.spin || 0) * 9), 360 * (a.spin || 0)); see(e[n], (a.on || 0) * on01(1 - Math.abs(k - j))); });
      put(e.pinch, x, y - 22); see(e.pinch, a.pinch);
      const c = [250, 400]; GOLD.forEach((d, j) => { put(e['g' + j], c[0] + d.x * on01(a.gold), c[1] + d.y * on01(a.gold)); see(e['g' + j], on01(a.gold) * 6 * (1 - (a.gone || 0))); }); BLUE.forEach((d, j) => { const w = 0.62 + 0.38 * on01(a.blue); put(e['b' + j], c[0] + d.x * w, c[1] + d.y * w); see(e['b' + j], on01(a.blue) * 6 * (1 - (a.gone || 0))); });
    }, {
      chewIt: () => stay([start(0, 0), [{ on: 1 }, 400], [{ kind: 1, spin: 0.1 }, 900], [{ spin: 0 }, 300]]),
      squeezeIt: () => stay([start(0, 1), [{ on: 1 }, 300], [{ pinch: 1 }, 250], [{ at: 1 }, 900], [{ at: 1.75 }, 900], [{ pinch: 0, at: 2 }, 300]]),
      churnIt: () => stay([start(2, 1), [{ on: 1, spin: 0 }, 400], [{ spin: 1.2, kind: 2 }, 2000]]),
      goodnessIt: () => stay([start(3, 2), [{ on: 1, gold: 0.02 }, 400], [{ gold: 1 }, 1800], [{ gone: 1, kind: 3 }, 1200]]),
      waterIt: () => stay([start(4, 2), [{ on: 1, blue: 0.02 }, 400], [{ blue: 1, kind: 3 }, 1800], [{ gone: 1 }, 1200]]),
    }, { point: () => GUT[0] });
  });
  // small bits of apple, and one more tooth each for two clean ones
  const wedge = (x, y, r, s) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + (s || 1) + ')"><path d="M-40 14Q-30 -28 8 -30Q40 -22 42 12Q4 34 -40 14Z" fill="#F6E8BF" stroke="#FFF9E6" stroke-width="4"/><path d="M-40 14Q-30 -28 8 -30L2 -21Q-22 -16 -30 14Z" fill="#CF4B38"/></g>';
  const P = A.props = A.props || {};
  P['apple-bits'] = [260, 180, [[60, 126, 0], [128, 136, 40], [200, 124, 200], [92, 74, 110], [164, 72, 320]].map((q) => wedge(...q)).join('')];
  P.sugar = [260, 190, [[24, 96], [102, 100], [178, 92], [62, 30], [140, 34]].map(([x, y], i) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + [-6, 5, 9, 8, -7][i] + ' 34 34)"><rect width="68" height="64" rx="9" fill="#FFFFFF" stroke="#D8CDB8" stroke-width="4"/><path d="M10 12h48M12 24h3M28 34h3M46 26h3M20 48h3M40 50h3" stroke="#E3DACA" stroke-width="5" stroke-linecap="round"/></g>').join('')];
  const small = (n, w) => (C[n] ? mid(n, 0, 0, w) : A.propSvg(n, -w / 2, -w * P[n][1] / P[n][0] / 2, w));
  const gut = (food) => wrap('gut-works', {}, insideOf() + GOLD.map((d, j) => m('g' + j, d.h)).join('') + BLUE.map((d, j) => m('b' + j, d.h)).join('') + [food === 'apple' ? 'apple-bitten' : 'bread-bite', food === 'apple' ? 'apple-bits' : 'bread-bits', 'food-soup', 'food-left'].map((n, j) => m('k' + j, small(n, [30, 30, 36, 30][j]))).join('') + m('pinch', '<path d="M-26 -5L-13 0L-26 5M26 -5L13 0L26 5" fill="none" stroke="#7E3532" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'));
  const inAt = Object.fromEntries(Object.keys(A.hits('inside')).map((id) => [id, A.anchor('inside', id)]));
  ['Bread', 'Apple'].forEach((f) => { A.addView('gut' + f, { box: A.box('inside'), hits: A.hits('inside'), anchors: inAt, draw: () => ready(gut(f.toLowerCase())) }); A.addWhere('gut' + f, [250, 320], 150); });
  // before and after, for "Which part did this?"
  const then = (a, b) => [760, 330, '<g transform="translate(170 165)">' + a + '</g><path d="M340 165h64M382 141l26 24l-26 24" fill="none" stroke="#8A6A45" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(590 165)">' + b + '</g>'];
  P['bite-then-bits'] = then(small('bread-bite', 290), small('bread-bits', 300)); P['bits-then-soup'] = then(small('bread-bits', 300), small('food-soup', 320));
  P['apple-then-bits'] = then(small('apple-bitten', 240), small('apple-bits', 300)); P['apple-then-soup'] = then(small('apple-bits', 300), small('food-soup', 320));

  /* ---------- the inside of the child ---------- */
  const KS = 0.42, KX = 94 - 250 * KS, KY = 62 - 124 * KS, kp = ([x, y]) => [KX + x * KS, KY + y * KS], IN = ['stomach', 'liver', 'smallIntestine', 'largeIntestine', 'oesophagus', 'mouth'];
  const kidHits = Object.fromEntries(IN.map((id) => [id, A.hits('inside')[id].map((s) => (s.c ? { c: kp(s.c), r: s.r * KS } : { p: s.p.map(kp) }))])), kidBox = [14, -12, 160, 246];
  A.addView('insideKid', { box: kidBox, hits: kidHits, anchors: Object.fromEntries(IN.map((id) => [id, kp(A.anchor('inside', id))])), draw: (T, o) => BP.svg('child') + '<path d="M58 88H130L136 232H52Z" fill="#F6F0E4" opacity=".55"/><g data-bright="all" transform="translate(' + KX + ' ' + KY + ') scale(' + KS + ')">' + A.partsSvg('inside', o).replace(/^<image[^>]*>/, '') + '</g>' });

  /* ---------- teeth at work: the food always lies on the biting edge or on the top ---------- */
  const tooth = (n, x, y, up) => '<g transform="translate(' + x + ' ' + y + (up ? ') scale(1 -1)' : ')') + '">' + pic(n, -cw(n) / 2, 0, cw(n)) + '</g>';
  // a picture in two halves, cut at x (part of its width); jag: how rough the edge is
  function halves(n, w, x, jag) {
    const h = tall(n, w), id = M.id('half'), at = w * (x - 0.5), edge = Array.from({ length: 11 }, (_, i) => (at + (jag || 0) * (i % 2 ? 1 : -1) * (0.6 + 0.4 * Math.sin(i * 5))).toFixed(1) + ' ' + (-h / 2 - 4 + (h + 8) * i / 10).toFixed(1));
    const clip = (k) => '<clipPath id="' + id + k + '"><path' + (k ? '' : ' transform="translate(1.2 0)"') + ' d="M' + edge.join('L') + 'L' + (k ? w : -w) + ' ' + h + 'V' + -h + 'Z"/></clipPath>', side = (k) => clip(k) + '<g clip-path="url(#' + id + k + ')">' + mid(n, 0, 0, w) + '</g>';
    return [side(0), side(1), at, h, edge];
  }
  const KN = 340, YB = 400, CARROT = halves('carrot', 470, 0.5), face = (x, r) => '<ellipse cx="' + x + '" cy="2" rx="' + r + '" ry="58" fill="#F6A45A" stroke="#FFD9AE" stroke-width="4"/>';
  add('cutter', (g) => {
    const e = named(g);
    return N(g, (a) => {
      const v = on01(a.cut), s = part(v, 0.35, 1); put(e.up, KN, lerp(192, YB - 8, v)); put(e.L, KN - 52 * s, YB - 84 + 8 * s, 1, -6 * s); put(e.R, KN + 52 * s, YB - 84 + 8 * s, 1, 7 * s); see(e.faceL, s * 4); see(e.faceR, s * 4);
    }, {}, { point: () => [KN, 120], PULLS: { biteDown: { from: 0, to: 1, goal: 0.8, at: (v) => [KN, lerp(150, 350, v)], hang: [1.5, -0.4], set: (v) => ({ cut: v }), after: ends({ cut: 1 }, 260, snap) } } });
  });
  const TB = [0, -60, 680, 730];
  const toothAt = (id) => ({ hits: { [id]: [{ p: [[KN - 60, YB - 6], [KN + 60, YB - 6], [KN + 60, YB + 130], [KN - 60, YB + 130]] }] }, anchors: { [id]: [KN, YB + 60] } });
  A.addView('cutTeeth', Object.assign({ box: TB, draw: () => ready(wrap('cutter', {}, tooth('incisor', KN, YB) + m('L', CARROT[0] + m('faceL', face(CARROT[2], 13))) + m('R', CARROT[1] + m('faceR', face(CARROT[2], 13))) + m('up', tooth('incisor', 0, 0, 1)))) }, toothAt('incisor')));

  const CK = 250, CH = halves('chicken', 440, 0.38, 13), rough = (dx) => '<path d="M' + CH[4].slice(2, 9).join('L') + 'L' + CH[4].slice(2, 9).reverse().map((q) => { const [x, y] = q.split(' ').map(Number); return (x + dx).toFixed(1) + ' ' + y; }).join('L') + 'Z" fill="#F3DFC0" stroke="#FFF4DF" stroke-width="3" stroke-linejoin="round"/>';
  add('tearer', (g) => {
    const e = named(g), X = CK + 60;
    return N(g, (a) => {
      const v = on01(a.tear), s = part(v, 0.3, 1), pull = 24 * part(v, 0, 0.3); put(e.L, X + pull * 0.4 * (1 - s), 300, 1); put(e.R, X + pull + 150 * s, 300 - 10 * s, 1, 5 * s); see(e.inL, s * 5); see(e.inR, s * 5);
      const x0 = X + CH[2], x1 = x0 + pull + 150 * s, k = 1 - part(s, 0.35, 0.62); see(e.strings, s > 0 ? k * 1.5 : 0);
      e.strings.setAttribute('d', [-58, -30, 0, 26, 52].map((y, i) => 'M' + (x0 - 6) + ' ' + (300 + y) + 'Q' + (x0 + x1) / 2 + ' ' + (300 + y + (i % 2 ? 9 : -7)) + ' ' + (x1 + 6) + ' ' + (296 + y)).join(''));
    }, {}, { point: () => [X + 200, 300], PULLS: { tearAway: { from: 0, to: 1, goal: 0.75, at: (v) => [X + 190 + 165 * v, 296 - 10 * v], hang: [0, -1.4], set: (v) => ({ tear: v }), after: ends({ tear: 1 }, 260) } } });
  });
  A.addView('tearTeeth', { box: [60, -40, 660, 700], hits: { canine: [{ p: [[CK - 60, 360], [CK + 60, 360], [CK + 60, 480], [CK - 60, 480]] }] }, anchors: { canine: [CK, 420] }, draw: () => ready(wrap('tearer', {}, '<path data-m="strings" fill="none" stroke="#EBCFA5" stroke-width="7" stroke-linecap="round"/>' + m('L', CH[0] + m('inL', rough(-24))) + m('R', CH[1] + m('inR', rough(24))) + tooth('canine', CK, 344) + tooth('canine', CK, 252, 1))) });

  const GX = { molar: 180, premolar: 470 }, GY = 390, turnOf = (v) => { const t = 2 * Math.PI * v; return [Math.sin(t), Math.cos(t)]; };
  add('grinder', (g) => {
    const e = named(g), one = (n, name, w) => ({ from: 0, to: 1, goal: 0.75, at: (v) => { const t = turnOf(v); return [GX[n] + 86 * t[0], 130 - 30 * t[1]]; }, hang: n === 'molar' ? [1.4, -0.5] : [-1.4, -0.5], set: (v) => ({ [name]: v }), after: ends({ [name]: 1 }, 300) });
    return N(g, (a) => [['molar', 'grind', 'M'], ['premolar', 'grindPre', 'P']].forEach(([n, k, s]) => {
      const v = on01(a[k]), t = turnOf(v), near = part(v, 0, 0.08); put(e['up' + s], GX[n] + 44 * t[0], lerp(GY - 128, GY - 50, near) + 26 * (1 - v) * (1 - Math.abs(t[0])) * near - 4 * v); put(e['nut' + s], GX[n] + 12 * t[0], GY - 34, [1 + 0.1 * v, 1 - 0.35 * near]); see(e['nut' + s], 1 - part(v, 0.3, 0.75)); put(e['crumb' + s], GX[n] + 8 * t[0], GY - 22); see(e['crumb' + s], part(v, 0.2, 0.6));
    }), {}, { point: () => [GX.molar, 100], PULLS: { grindRound: one('molar', 'grind'), grindNext: one('premolar', 'grindPre') } });
  });
  A.addView('grindTeeth', { box: [0, -60, 640, 720], hits: { molar: [{ p: [[92, GY], [268, GY], [268, GY + 100], [92, GY + 100]] }], premolar: [{ p: [[405, GY], [535, GY], [535, GY + 100], [405, GY + 100]] }] }, anchors: { molar: [180, GY + 50], premolar: [470, GY + 50] }, draw: () => ready(wrap('grinder', {},
    [['molar', 'M', 128], ['premolar', 'P', 104]].map(([n, s, w]) => tooth(n, GX[n], GY) + m('crumb' + s, mid('nuts-ground', 0, 0, w * 1.15)) + m('nut' + s, mid('nuts', 0, -12, w)) + m('up' + s, tooth(n, 0, 0, 1))).join(''))) });
  A.addWhere('cutTeeth tearTeeth grindTeeth toothJobs', [251, 118], 26);

  /* ---------- one tooth of each kind, with a food that comes down on to it ---------- */
  const TX = { incisor: 50, canine: 150, premolar: 250, molar: 350 }, TT = Object.fromEntries(Object.keys(TX).map((id) => [id, 154 - C[id].px[1] * 92 / C.molar.px[0]]));
  const MEALS = { apple: ['incisor', 0.5, 0, 60], carrot: ['incisor', 0.5, 0, 92], cheese: ['incisor', 0.4, 0, 72], corn: ['incisor', 0.5, 0, 92], meat: ['canine', 0.45, 5, 84], chicken: ['canine', 0.38, 5, 92], nuts: ['molar'], seeds: ['molar'], nutsP: ['premolar'] };
  const src = (n) => (n === 'nutsP' ? 'nuts' : n), foodH = (n) => tall(src(n), MEALS[n][3] || 60);
  add('tooth-meals', (g) => {
    const e = named(g), moves = {};
    Object.keys(MEALS).forEach((n) => {
      const fill = () => { const [, x, jag, w] = MEALS[n]; if (e.L.dataset.of === n) return; e.L.dataset.of = n; if (w) { const H = halves(n, w, x, jag); e.L.innerHTML = H[0]; e.R.innerHTML = H[1]; e.crumbs.innerHTML = ''; } else { e.L.innerHTML = mid(src(n), 0, 0, 60); e.R.innerHTML = ''; e.crumbs.innerHTML = n === 'seeds' ? P['seed-crumbs'][2] : mid('nuts-ground', 0, 0, 74); } };
      const i = Object.keys(MEALS).indexOf(n), w = MEALS[n][3];
      moves['show-' + n] = () => { fill(); return stay([[{ meal: i, drop: 0, done: 0, on: 0 }, 10], [{ on: 1 }, 500]]); };
      moves['eat-' + n] = () => { fill(); return stay([[{ meal: i, done: 0 }, 10], [{ on: 1 }, 250], [{ drop: 1 }, 800], ...(w ? [[{ done: 0.12 }, 250], [{ done: 1 }, 700]] : [[{ done: 0.3 }, 350], [{ done: 0.6 }, 350], [{ done: 1 }, 350]]), [{ done: 1 }, 300]]); };
    });
    return N(g, (a) => {
      const n = Object.keys(MEALS)[Math.round(a.meal || 0)], [id, , jag, w] = MEALS[n], h = foodH(n), d = on01(a.done), k = on01(a.drop), x = lerp(200, TX[id], k), y = lerp(-26, TT[id] - h / 2 + (jag ? 9 : 2), k);
      see(e.meal, a.on);
      if (w) { const s = d * (jag ? 13 : 9); put(e.L, x - s, y + d * 2, 1, -7 * d); put(e.R, x + s, y + d * 2, 1, 8 * d); see(e.L, 1); see(e.crumbs, 0); } else { const t = 7 * Math.sin(d * 18) * (1 - d * 0.6); put(e.L, x + t, y + 12 * d, [1 + 0.1 * d, 1 - 0.4 * d]); see(e.L, 1 - part(d, 0.35, 0.9)); put(e.crumbs, x + t * 0.5, TT[id] - 14); see(e.crumbs, part(d, 0.3, 0.8)); }
    }, moves, { point: () => [200, -26] });
  });
  P['seed-crumbs'] = [100, 60, Array.from({ length: 34 }, (_, i) => { const t = i * 2.4, r = 5.4 * Math.sqrt(i); return '<path transform="translate(' + (r * Math.cos(t)).toFixed(1) + ' ' + (r * 0.42 * Math.sin(t) + 4).toFixed(1) + ') rotate(' + i * 47 + ')" d="M-4 2L0 -4L5 1Z" fill="' + ['#8D8375', '#D9CDB4', '#6E665B', '#EFE4CB'][i % 4] + '"/>'; }).join('')];
  P['seeds-crushed'] = [260, 170, '<g transform="translate(130 84) scale(2.9)">' + P['seed-crumbs'][2] + '</g>' + mid('seeds', 130, 60, 96)];
  const TJ = [-10, -74, 420, 232], kindsOf = () => A.svg('toothkinds', { tone: 0 }).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<g class="(glows|marks)"><\/g>/g, '');
  A.addView('toothJobs', { box: TJ, hits: A.hits('toothkinds'), anchors: Object.fromEntries(Object.keys(TX).map((id) => [id, A.anchor('toothkinds', id)])), draw: () => ready(wrap('tooth-meals', {}, kindsOf() + m('meal', m('crumbs', '') + m('L', '') + m('R', '')))) });

  /* ---------- keeping a tooth strong ---------- */
  const TW = 440, S = TW / 375, X0 = 160, Y0 = 20, GUM = line([[70, 238], [92, 286], [118, 306], [150, 276], [196, 250], [240, 272], [268, 276], [296, 250], [314, 214]].map(([x, y]) => [X0 + x * S, Y0 + y * S]));
  const DAYX = (v) => 90 + 580 * on01(v), DY = 588, SPOTS = [[150, 235], [98, 262], [205, 236], [262, 258], [300, 226], [125, 288]];
  const brush = () => '<g transform="scale(1 -1)">' + pic('toothbrush', -46, -52, 330) + '</g>' + '<g fill="#FFFFFF" stroke="#DDEBEF" stroke-width="2"><circle cx="-34" cy="-20" r="12"/><circle cx="-10" cy="-34" r="9"/><circle cx="26" cy="-26" r="13"/><circle cx="50" cy="-14" r="8"/></g>';
  const cube = (s) => '<g transform="scale(' + s + ')"><rect x="-12" y="-12" width="24" height="24" rx="4" fill="#fff" stroke="#CFC4B0" stroke-width="2.5"/></g>';
  const germ = (c) => '<path d="M-17 2C-20 -14 -4 -20 6 -16C20 -14 20 4 14 12C4 20 -14 16 -17 2Z" fill="' + c + '" stroke="#5F7D43" stroke-width="3"/><path d="M-10 -16l-5 -9M8 -18l5 -8M17 4l10 2M-18 6l-9 4M2 17l1 10" stroke="#5F7D43" stroke-width="3.5" stroke-linecap="round"/>';
  const toothSvg = (set, strip) => { const id = M.id('film'), im = (n) => pic(n, X0, Y0, TW); return wrap('tooth-days', set, im('tooth-clean') + '<clipPath id="' + id + 'h"><rect width="700" height="' + (Y0 + 120 * S) + '"/></clipPath><g clip-path="url(#' + id + 'h)">' + m('hole', im('tooth-hole')) + '</g><clipPath id="' + id + '"><rect data-m="left" y="' + (Y0 + 150 * S) + '" width="700" height="600"/></clipPath><g clip-path="url(#' + id + ')">' + m('film', im('tooth-film')) + '</g>' +
    SPOTS.map(([x, y], i) => m('s' + i, cube(1.1))).join('') + SPOTS.map(([x, y], i) => m('m' + i, germ(i % 2 ? '#A9BF7C' : '#8FAE62'))).join('') + m('acid', [[222, 62], [262, 84], [296, 60], [244, 116]].map(([x, y], i) => '<path transform="translate(' + (X0 + x * S) + ' ' + (Y0 + y * S) + ')" d="M0 -18C12 -2 14 6 10 13A12 12 0 0 1 -10 13C-14 6 -12 -2 0 -18Z" fill="#D7C63A" stroke="#F6EFB4" stroke-width="3"/>').join('')) +
    m('shine', '<path d="M' + (X0 + 108) + ' ' + (Y0 + 104) + 'q34 -44 80 -48M' + (X0 + 96) + ' ' + (Y0 + 140) + 'q3 -12 8 -20" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>') + m('brush', brush()) +
    (strip ? m('strip', '<path d="M60 ' + DY + 'H700" stroke="#FBF4E2" stroke-width="58" stroke-linecap="round"/><path d="M60 ' + DY + 'H700" stroke="#EADBB6" stroke-width="50" stroke-linecap="round"/>' + Array.from({ length: 30 }, (_, i) => '<circle cx="' + DAYX(i / 29).toFixed(1) + '" cy="' + DY + '" r="6" fill="#C2A878"/>').join('') + '<path data-m="gone" stroke="#C98A2E" stroke-width="10" stroke-linecap="round"/>' + m('knob', '<circle r="25" fill="#FFF6E0" stroke="#D9921A" stroke-width="5"/><circle r="11" fill="#EBB83A"/>') + '<text x="380" y="' + (DY + 62) + '" text-anchor="middle" font-family="Lexend, sans-serif" font-size="28" font-weight="600" fill="#4A3B28">many days</text>') : '')); };
  add('tooth-days', (g) => {
    const e = named(g);
    const days = (from, to, care, end) => ({ from, to, goal: Math.abs(to - from) * 0.8, at: (v) => [DAYX(v), DY], hang: [0, -1], set: (v) => ({ days: v, care, strip: 1 }), after: async (K) => { const o = Object.assign({ days: to, care, strip: 1 }, end); K.base = Object.assign({}, K.base, o, { scrub: 0 }); return K.to(o, 350); } });
    const along = { from: 0, to: 1, goal: 0.8, at: (v) => GUM(v), hang: [-0.9, -1], set: (v) => ({ clean: Math.max(g.bodyMoving ? g.bodyMoving.a.clean || 0 : 0, v), brushAt: v, brush: 1 }), after: async (K) => { K.base = Object.assign({}, K.base, { clean: 1, brush: 0 }); await K.to({ clean: 1, brushAt: 1 }, 300); return K.to({ brush: 0, shine: 1 }, 500); } };
    return N(g, (a) => {
      const d = on01(a.days), c = on01(a.care), film = Math.max(on01(a.film), part(d, 0.05, 0.55) * (1 - c)); see(e.film, film); see(e.hole, part(d, 0.78, 0.96) * (1 - c));
      const cx = c ? 0 : a.clean || 0; e.left.setAttribute('x', cx > 0.995 ? 2000 : cx ? GUM(cx)[0] : 0);
      const auto = c && d < 0.99 && d > 0.01, at = auto ? 0.5 + 0.42 * Math.sin(d * 60) : a.brushAt || 0, p = GUM(at); put(e.brush, p[0], p[1] + 6); see(e.brush, auto ? 1 : a.brush);
      SPOTS.forEach(([x, y], i) => { const px = X0 + x * S, py = Y0 + y * S, u = on01(a.sugar); put(e['s' + i], px + 18, py - 26 - 150 * (1 - u), 1, i * 23); see(e['s' + i], u * (1 - on01(a.eaten))); put(e['m' + i], px - 8, py, 0.7 + 0.35 * on01(a.eaten)); see(e['m' + i], a.germs); });
      see(e.acid, a.acid); see(e.shine, 0.85 * on01(a.shine)); if (e.strip) { see(e.strip, a.strip); put(e.knob, DAYX(d), DY); e.gone.setAttribute('d', 'M' + DAYX(0) + ' ' + DY + 'H' + DAYX(d)); }
    }, {
      sugarComes: () => stay([[{ sugar: 1 }, 1000]]), filmGrows: () => stay([[{ film: 1 }, 1200]]), germsCome: () => stay([[{ germs: 1 }, 700], [{ eaten: 1 }, 1100], [{ acid: 1 }, 700]]), holeComes: () => stay([[{ acid: 1 }, 200], [{ days: 1, film: 1 }, 1400]]),
      freshTooth: (still, K) => { K.base = {}; return stay([[{ sugar: 0, germs: 0, acid: 0, eaten: 0, film: 0, days: 0 }, 700], [{ strip: 1 }, 500]]); },
      brushIt: () => stay([[{ brush: 1, brushAt: 0 }, 300], [{ brushAt: 1, clean: 1 }, 1600], [{ brush: 0, shine: 1 }, 500]]),
      acidIt: () => stay([[{ sugar: 1 }, 800], [{ eaten: 1 }, 800], [{ acid: 1 }, 600]]), shines: () => stay([[{ shine: 1 }, 700]]),
    }, { point: () => GUM(0), PULLS: { daysOn: days(0, 1, 0), daysBack: days(1, 0.5, 0), brushGum: along, daysCare: days(0.5, 1, 1) } });
  });
  A.addView('toothDays', { box: [30, 0, 700, 670], hits: {}, anchors: {}, draw: () => ready(toothSvg({}, 1)) }); A.addWhere('toothDays', [251, 118], 26);
  A.addView('toothHole', { box: [30, 0, 700, 670], hits: {}, anchors: {}, draw: () => ready(toothSvg({ days: 1 })) });
  const TV = [120, 0, 520, 520]; [['filmTooth', { film: 1 }], ['germTooth', { film: 1, germs: 1 }], ['cleanTooth', {}]].forEach(([n, set]) => { A.addView(n, { box: TV, hits: {}, anchors: {}, draw: () => lit(ready(toothSvg(set))) }); A.addWhere(n, [251, 118], 26); });

  /* ---------- a child's teeth at bedtime ---------- */
  const GUMK = [[62, 70, 26], [92, 68, 34], [126, 67, 38], [168, 66, 56], [232, 64, 60], [292, 66, 40], [330, 68, 34], [360, 70, 24]], filmK = (more) => '<g' + (more || '') + '>' + GUMK.map(([x, y, w]) => '<path d="M' + (x - w / 2 + 2) + ' ' + (y + 2) + 'Q' + x + ' ' + (y - 6) + ' ' + (x + w / 2 - 2) + ' ' + (y + 2) + 'L' + (x + w / 2 - 4) + ' ' + (y + 13) + 'Q' + x + ' ' + (y + 5) + ' ' + (x - w / 2 + 4) + ' ' + (y + 14) + 'Z" fill="#DDBB3C" fill-opacity=".92" stroke="#E8D58A" stroke-opacity=".6" stroke-width="2" stroke-linejoin="round"/>').join('') + '</g>';
  add('kid-teeth', (g) => { const e = named(g); return N(g, (a) => { const v = a.clean || 0, x = 44 + 340 * v; e.left.setAttribute('x', x); put(e.brush, x, 92); see(e.brush, a.brush); }, { brushIt: () => stay([[{ brush: 1 }, 300], [{ clean: 1 }, 1600], [{ brush: 0 }, 400]]) }, { point: () => [214, 80] }); });
  A.addView('kidTeeth', { box: [-10, -120, 450, 390], hits: {}, anchors: {}, draw: () => { const id = M.id('kidfilm'); return lit(ready(wrap('kid-teeth', {}, mid('moon', 372, -64, 88) + pic('mouth-child', 0, 0, 428) + '<clipPath id="' + id + '"><rect data-m="left" y="0" width="500" height="300"/></clipPath>' + filmK(' clip-path="url(#' + id + ')"') + m('brush', '<g transform="scale(.42 -.42)">' + pic('toothbrush', -46, -52, 330) + '</g>')))); } });

  /* ---------- answer cards ---------- */
  P['tooth-clean-b'] = [375, 404, '<g transform="translate(375 0) scale(-1 1)">' + pic('tooth-clean', 0, 0, 375) + '</g>'];
  // (close to, so that the film can be seen on a card)
  const near = (h, back) => [220, 236, '<svg width="220" height="236" viewBox="' + (back ? 118 : 100) + ' 22 220 236">' + h + '</svg>'], mouthK = pic('mouth-child', 0, 0, 428);
  P['kid-clean'] = near(mouthK); P['kid-film'] = near(mouthK + filmK()); P['kid-clean-b'] = near('<g transform="translate(428 0) scale(-1 1)">' + mouthK + '</g>', 1);
  const day = (x, y, w, on) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" rx="8" fill="#FBF4E2" stroke="#CDB68C" stroke-width="3"/>' + (on ? mid('toothbrush', x + w / 2, y + w / 2, w * 0.86) : '');
  P['twice-a-day'] = [340, 200, '<rect x="6" y="6" width="160" height="188" rx="14" fill="#FBF0CF" stroke="#CDB68C" stroke-width="3"/><rect x="174" y="6" width="160" height="188" rx="14" fill="#CBD3DE" stroke="#A3AEBD" stroke-width="3"/>' + mid('sun', 86, 68, 92) + mid('moon', 254, 68, 84) + mid('toothbrush', 86, 154, 128) + mid('toothbrush', 254, 154, 128)];
  P['once-a-week'] = [340, 200, [0, 1, 2, 3, 4, 5, 6].map((i) => day(8 + (i % 4) * 82 + (i > 3 ? 41 : 0), i > 3 ? 104 : 18, 76, i === 3)).join('')];
  const ST = { pasteOn: ['paste-on', [300, 300, pic('toothpaste', 14, 40, 200) + '<g transform="translate(0 0)">' + pic('toothbrush', 30, 176, 250) + '</g><path d="M36 176q10 -20 24 -8q10 -16 24 -2q14 -12 26 4q4 10 -6 12H44q-12 0 -8 -6z" fill="#CFE6EC" stroke="#fff" stroke-width="4"/>']],
    brushing: ['brushing', [300, 300, mid('teeth-adult', 150, 130, 270) + pic('toothbrush', 92, 118, 200) + '<g fill="#fff" stroke="#DDEBEF" stroke-width="2"><circle cx="92" cy="146" r="13"/><circle cx="116" cy="160" r="10"/><circle cx="74" cy="162" r="9"/><circle cx="132" cy="140" r="8"/></g>']],
    spitOut: ['spit-out', [300, 300, mid('mouth-child', 118, 62, 180) + '<path d="M126 92q34 30 32 92" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M126 92q34 30 32 92" fill="none" stroke="#CFE6EC" stroke-width="12" stroke-linecap="round"/>' + mid('sink', 160, 226, 230) + mid('foam', 160, 190, 60)]] }, STEPS = Object.keys(ST);
  STEPS.forEach((id) => { P[ST[id][0]] = ST[id][1]; });
  A.addView('brushSteps', { box: [0, 0, 930, 400], hits: {}, anchors: {}, draw: (T, o) => STEPS.map((id, i) => '<rect x="' + (10 + i * 310) + '" y="10" width="290" height="320" rx="18" fill="#EFE5D0" stroke="#CDBB98" stroke-width="3" stroke-dasharray="10 9"/><text x="' + (155 + i * 310) + '" y="380" font-size="40" font-weight="700" text-anchor="middle" fill="#8a7d6b">' + (i + 1) + '</text>' +
    '<g class="organ' + (o && (o.hide || []).indexOf(id) >= 0 ? ' unseen' : '') + '" data-organ="' + id + '"><g transform="translate(' + (20 + i * 310) + ' 28) scale(.9)">' + ST[id][1][2] + '</g></g>').join('') });
})(window);
