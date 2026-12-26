/* My Body – my whole life (ages.js), for the Year 5 lessons on the stages of life, how fast I grow and how my body changes. The tools are
   moving.js; the person who grows is grow.js.
     'lifeSix'      six people on the ribbon of years: n (0 to 6: how many have come), at (0 to 5: the knob). 'lifeSixEmpty' none yet
     'doorMarks'    a door frame and one person: years (0 to 30). Every birthday leaves a mark, and the height comes from the UK's own growth
                    chart (HEIGHT, the middle line), so the gaps are real. For the questions: 'doorAll', 'doorGapOne', 'doorGapTwo', 'doorEnd',
                    'doorTwo', 'doorMissing', 'doorOther' (another person's), 'twoFriends'
     'lifeLens'     a person on the ribbon (life: 0 baby, 1 toddler, 2 child, 3 teenager, 4 adult, 5 older adult) and a big lens. look: 0 the
                    hand, 1 the teeth, 2 the bone and muscle of the arm, 3 the eye. Everything in the lens follows from life
     'lifeStay'     the same person with two small lenses and a height line; he slides it himself in the question
   For the teenager it only says that the body slowly changes into an adult's body (Kas, 21 Dec 2026). */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, M = root.BodyMoving, G = root.BodyGrow, C = root.BodyCutouts || {};
  if (!A || !BP || !M || !G || !C.doorframe || !C['person-older']) return;
  const { on01, lerp, tall, pic, mid, see, put, named, wrap, add, stay, ready } = M, N = BP.numbers;
  const part = (v, a, b) => on01((v - a) / (b - a)), lit = (h) => '<g data-bright="all">' + h + '</g>', m = (n, inner, more) => '<g data-m="' + n + '"' + (more || '') + '>' + inner + '</g>';
  const words = (t, x, y, s, more) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Lexend, sans-serif" font-size="' + (s || 26) + '" font-weight="600" fill="#4A3B28"' + (more || '') + '>' + t + '</text>';
  const tag = (t, x, y, w, s) => '<rect x="' + (x - w / 2) + '" y="' + (y - 23) + '" width="' + w + '" height="46" rx="8" fill="#F4E6C6" stroke="#D9C08F" stroke-width="2"/>' + words(t, x, y + 9, s);
  const KNOB = '<circle r="46" fill="#fff" fill-opacity="0"/><circle cy="3" r="25" fill="#5a4630" opacity=".2"/><circle r="25" fill="#FBF3E2" stroke="#D9A441" stroke-width="6"/><path d="M-5 -8l-7 8 7 8M5 -8l7 8 -7 8" fill="none" stroke="#7A5C22" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
  const ribbon = (x0, x1, y, stops) => '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="#8FA383" stroke-width="30" stroke-linecap="round"/>' + stops.map((x) => '<path d="M' + x.toFixed(1) + ' ' + (y - 9) + 'v18" stroke="#FBF7EE" stroke-width="3" stroke-linecap="round" opacity=".8"/>').join('');
  const done = (o, ms) => async (K) => { K.base = Object.assign({}, K.base, o); return K.to(o, ms || 350); };

  /* ---------- six ages in a row ---------- */
  const SIX = [['baby', 'baby', 70], ['toddler', 'toddler', 87], ['child', 'child', 128], ['teenager', 'teen', 163], ['adult', 'grown', 175], ['olderAdult', 'older', 170]];
  const S3 = 3, SX = [90, 246, 424, 630, 868, 1118], SG = 556, SY = 636;
  const six = (set, o) => {
    const hide = (o && o.hide) || [];
    return wrap('life-six', set, '<rect x="14" y="' + (SG - 8) + '" width="1222" height="20" rx="10" fill="#E3D6BC"/>' + SIX.map(([id, art, cm], i) => '<g class="organ' + (hide.includes(id) ? ' unseen' : '') + '" data-organ="' + id + '">' + m('p' + i, (id === 'baby' ? G.mat(SX[i], SG - 226, 156, 240) : '') + G.personAt(art, SX[i], SG, cm * S3)) + '</g>' + (hide.length ? words(i + 1, SX[i], SY + 12, 40) : '')).join('') +
      (hide.length ? '' : ribbon(SX[0], SX[5], SY, SX) + m('knob', KNOB)));
  };
  add('life-six', (g) => {
    const e = named(g), come = (i) => () => stay([[{ at: i }, i ? 700 : 10], [{ n: i + 1 }, 600]]);
    return N(g, (a) => { SIX.forEach((q, i) => { const v = on01((a.n || 0) - i); see(e['p' + i], v); put(e['p' + i], 0, 26 * (1 - v)); }); const s = Math.max(0, Math.min(5, a.at || 0)), i = Math.min(4, Math.floor(s)); if (e.knob) put(e.knob, lerp(SX[i], SX[i + 1], s - i), SY); },
      Object.fromEntries(SIX.map(([id], i) => ['come-' + id, come(i)])), { point: () => [SX[0], SY] });
  });
  const sixHits = Object.fromEntries(SIX.map(([id, , cm], i) => { const w = [74, 74, 88, 104, 122, 116][i], top = SG - cm * S3 - 6; return [id, [{ p: [[SX[i] - w, top], [SX[i] + w, top], [SX[i] + w, SG + 8], [SX[i] - w, SG + 8]] }]]; }));
  const sixAt = Object.assign({ head: [620, 30] }, Object.fromEntries(SIX.map(([id, , cm], i) => [id, [SX[i], SG - cm * S3 * 0.55]]))), sixBox = [0, 10, 1250, 666];
  A.addView('lifeSix', { box: sixBox, hits: sixHits, anchors: sixAt, draw: (T, o) => ready(six({ n: 6 }, o)) });
  A.addView('lifeSixEmpty', { box: sixBox, hits: sixHits, anchors: sixAt, draw: () => ready(six({})) });

  /* ---------- a mark on the door every birthday ---------- */
  // about how tall, in cm, at each birthday: the middle line of the UK charts (0 to 4: UK-WHO; 4 to 18: UK90, boys)
  const HEIGHT = [51, 76, 87, 96, 103, 110, 116, 122, 128, 133, 138, 143, 148, 155, 162, 169, 173, 176, 177];
  const cmAt = (y) => { const i = Math.min(17, Math.floor(y)); return y >= 18 ? 177 : lerp(HEIGHT[i], HEIGHT[i + 1], y - i); };
  const U = 3.4, DG = 690, PX = 330, POST = 512, STRIP = 566, SW = 64, yOf = (cm) => DG - cm * U, RX = (v) => 110 + 21.6 * v, RY = 762;
  const bracket = (a, b, t, k) => { const y0 = yOf(k * HEIGHT[a]), y1 = yOf(k * HEIGHT[b]), y = (y0 + y1) / 2, x = STRIP + SW + 10; return '<path d="M' + x + ' ' + y0 + 'H' + (x + 18) + 'V' + y1 + 'H' + x + 'M' + (x + 18) + ' ' + y + 'H' + (x + 34) + '" fill="none" stroke="#7A5C22" stroke-width="5" stroke-linejoin="round"/>' + tag(t, x + 92, y, 112); };
  const SHOWN = [0, 1, 2, 4, 6, 8, 10, 12, 14];
  function door(set, o) {
    o = o || {}; const k = o.k || 1, w = 200 * U * C.doorframe.px[0] / C.doorframe.px[1], only = o.only, ys = HEIGHT.map((h) => yOf(h * k));
    const line = (i) => '<path d="M' + POST + ' ' + ys[i].toFixed(1) + 'H' + (STRIP + SW) + '" stroke="#6B5A44" stroke-width="' + (only ? 6 : 4) + '" stroke-linecap="round"/>';
    return wrap('door-marks', Object.assign({}, set, { k, own: o.other ? 1 : 0 }), '<rect x="60" y="' + (DG - 4) + '" width="700" height="22" rx="11" fill="#E3D6BC"/>' + pic('doorframe', PX - w / 2, DG - 200 * U, w) +
      '<rect x="' + STRIP + '" y="' + yOf(196) + '" width="' + SW + '" height="' + 196 * U + '" rx="8" fill="#FBF6EA" stroke="#D9CDB6" stroke-width="3"/>' +
      HEIGHT.map((h, i) => m('b' + i, (i && !only ? '<rect x="' + (STRIP + 3) + '" y="' + ys[i].toFixed(1) + '" width="' + (SW - 6) + '" height="' + (ys[i - 1] - ys[i]).toFixed(1) + '" fill="' + (i % 2 ? '#B9C7A6' : '#EBCB88') + '"/>' : '') + (!only || only.includes(i) ? line(i) : ''))).join('') +
      (o.brackets || only ? '' : SHOWN.map((i) => m('w' + i, words(i, STRIP + SW + 28, ys[i] + 9, 25))).join('') + m('w18', words('18', STRIP + SW + 28, ys[18] + 7, 25)) + m('w30', words('and 30', STRIP + SW + 92, ys[18] + 7, 25))) +
      (o.brackets || []).map(([a, b, t]) => bracket(a, b, t, k)).join('') + (o.more || '') +
      (o.other ? (() => { const h = 177 * k * U, P = C.adult; return pic('adult', PX - h * P.px[0] / P.px[1] / 2, DG - h, h * P.px[0] / P.px[1]); })() : o.alone ? '' : m('mat', G.mat(PX, 0, 150, 200)) + '<g data-m="who">' + G.html() + '</g>' + m('level', '<path d="M0 0H' + (POST - PX) + '" stroke="#7A6A52" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>')) +
      (o.quiet ? '' : ribbon(RX(0), RX(30), RY, Array.from({ length: 31 }, (_, i) => RX(i))) + [0, 10, 18, 30].map((i) => words(i, RX(i), RY + 50, 25)).join('') + m('knob', KNOB)));
  }
  add('door-marks', (g) => {
    const e = named(g), paint = e.who && G.painter(e.who);
    const years = (a, b) => ({ from: a, to: b, goal: (b - a) * 0.85, at: (v) => [RX(v), RY], hang: [b > 20 ? -0.4 : 0.6, -1], set: (v) => ({ years: v }), after: done({ years: b }, 400) });
    return N(g, (a) => {
      const y = Math.max(0, Math.min(30, a.years || 0)), h = cmAt(y) * U;
      HEIGHT.forEach((q, i) => { see(e['b' + i], part(y, i - 0.02, i + 0.05)); if (e['w' + i]) see(e['w' + i], part(y, i - 0.02, i + 0.05)); }); see(e.w30, part(y, 29, 30));
      if (paint) { paint(y, PX, DG, U, cmAt(y)); const up = part(y, 0.9, 2); e.mat.setAttribute('transform', 'translate(0 ' + (DG - h - 14) + ') scale(1 ' + ((h + 26) / 200).toFixed(3) + ')'); see(e.mat, 1 - up); put(e.level, PX, DG - h); }
      if (e.knob) put(e.knob, RX(y), RY); ['two', 'seven'].forEach((n) => see(e[n], a[n]));
    }, { nameTwo: () => stay([[{ two: 1 }, 600]]), sevenComes: () => stay([[{ seven: 1 }, 600]]) }, { point: () => [RX(0), RY], PULLS: { toOne: years(0, 1.001), toTen: years(1, 10.001), toTeen: years(10, 18.001), toEnd: years(18, 30) } });
  }, true);
  const DB = [50, -50, 800, 880], CLOSE = [90, 0, 760, 716], dv = (n, box, set, o) => A.addView(n, { box, hits: {}, anchors: { head: [PX, 90] }, draw: () => lit(ready(door(set, o))) });
  A.addView('doorMarks', { box: DB, hits: {}, anchors: { head: [PX, 90] }, draw: () => ready(door({})) });
  dv('doorAll', CLOSE, { years: 30 }, { quiet: 1 });
  dv('doorGapOne', CLOSE, { years: 30 }, { quiet: 1, brackets: [[0, 1, '0 to 1'], [7, 8, '7 to 8']] });
  dv('doorGapTwo', CLOSE, { years: 30 }, { quiet: 1, brackets: [[0, 2, '0 to 2'], [8, 10, '8 to 10']] });
  dv('doorOther', CLOSE, { years: 30 }, { quiet: 1, other: 1, k: 0.955, brackets: [[0, 1, '0 to 1'], [9, 10, '9 to 10']] });
  dv('doorOtherEnd', CLOSE, { years: 30 }, { quiet: 1, other: 1, k: 0.955 });
  const at = (i, t) => tag(t, STRIP + SW + 80, yOf(HEIGHT[i]), 130);
  dv('doorTwo', [250, 240, 560, 470], { years: 30 }, { quiet: 1, alone: 1, only: [2, 6], more: m('two', at(2, 'age 2') + at(6, 'age 6')) });
  dv('doorMissing', [390, 170, 420, 220], { years: 30 }, { quiet: 1, alone: 1, only: [6, 8], more: tag('6', STRIP + SW + 46, yOf(116), 60) + tag('8', STRIP + SW + 46, yOf(128) - 8, 60) + m('seven', '<path d="M' + POST + ' ' + yOf(122) + 'H' + (STRIP + SW) + '" stroke="#C0762B" stroke-width="7" stroke-linecap="round"/>' + words('7', STRIP - 90, yOf(122) + 9, 30)) });
  A.addView('twoFriends', { box: [0, 0, 700, 600], hits: {}, anchors: {}, draw: () => lit('<rect x="40" y="520" width="620" height="22" rx="11" fill="#E3D6BC"/>' + G.personAt('child', 200, 526, 400) + '<g transform="translate(1000 0) scale(-1 1)">' + G.personAt('child', 510, 526, 466) + '</g>' + tag('9 years old', 200, 572, 170, 23) + tag('9 years old', 490, 572, 170, 23)) });

  /* ---------- a big lens that looks closely at one part of me, at every age ---------- */
  const YEARS = [0.6, 2.5, 8, 15, 35, 75], CM = [70, 90, 128, 168, 177, 172], yearOf = (v) => { const i = Math.min(4, Math.floor(v)); return [lerp(YEARS[i], YEARS[i + 1], v - i), lerp(CM[i], CM[i + 1], v - i)]; };
  const LX = 220, LG = 640, LU = 3.1, LR = 190, LC = [720, 262], ROUND = (v) => [90 + 168 * v, 736], NAMES = ['baby', 'toddler', 'child', 'teenager', 'adult', 'older adult'];
  const eyeArt = (r) => { const p = (root.BodyPlates || {}).eye, w = r * 2.9; return p ? '<image href="' + p.src + '" x="' + -w / 2 + '" y="' + -w * 0.325 + '" width="' + w + '" height="' + w * 0.65 + '" preserveAspectRatio="xMidYMid slice"/>' : ''; };
  const wrinkles = (r) => '<path d="M' + r * 0.62 + ' ' + -r * 0.02 + 'q' + r * 0.18 + ' ' + -r * 0.08 + ' ' + r * 0.3 + ' ' + -r * 0.2 + 'M' + r * 0.64 + ' ' + r * 0.06 + 'q' + r * 0.2 + ' 0 ' + r * 0.32 + ' ' + -r * 0.02 + 'M' + r * 0.6 + ' ' + r * 0.13 + 'q' + r * 0.16 + ' ' + r * 0.08 + ' ' + r * 0.3 + ' ' + r * 0.14 + 'M' + -r * 0.4 + ' ' + r * 0.42 + 'q' + r * 0.36 + ' ' + r * 0.18 + ' ' + r * 0.76 + ' ' + -r * 0.02 + '" fill="none" stroke="#A97F62" stroke-width="' + r * 0.026 + '" stroke-linecap="round"/>';
  const milk = (x) => '<path d="M' + (x - 15) + ' -18Q' + x + ' -26 ' + (x + 15) + ' -18L' + (x + 12) + ' 16Q' + x + ' 24 ' + (x - 12) + ' 16Z" fill="#FFFDF6" stroke="#D9CDB6" stroke-width="3"/>';
  const glass = (inner, id, r) => '<clipPath id="' + id + '"><circle r="' + (r + 2) + '"/></clipPath><circle r="' + (r + 2) + '" fill="#F6EFE0"/><g clip-path="url(#' + id + ')">' + inner + '</g>';
  const HANDW = 226;
  const looks = (k) => m('l0' + (k || ''), m('hand' + (k || ''), mid('hand-young', 0, 0, HANDW) + m('oldHand' + (k || ''), mid('hand-old', 0, 0, HANDW)))) + (k ? '' : m('l1', m('kidTeeth', mid('teeth-child', 0, 0, 310)) + m('bigTeeth', mid('teeth-adult', 0, 0, 330)) + m('milk1', milk(-44)) + m('milk2', milk(52)))
    + m('l2', m('bone', m('boneYoung', mid('bone-child', 0, 0, 84)) + m('boneOld', mid('bone-adult', 0, 0, 78))) + m('muscle', m('strong', mid('muscle-strong', 0, 0, 130)) + m('weak', mid('muscle-weak', 0, 0, 74))) + words('bone', -72, 146, 24) + words('muscle', 66, 146, 24)))
    + m('l3' + (k || ''), eyeArt(k ? 96 : LR) + m('lines' + (k || ''), wrinkles(k ? 96 : LR)));
  const track = () => ribbon(90, 930, 736, [0, 1, 2, 3, 4, 5].map((v) => ROUND(v)[0])) + NAMES.map((n, i) => words(n, ROUND(i)[0], 790, 23)).join('') + m('knob', KNOB, ' style="cursor:grab"');
  const life = (set) => { const id = M.id('lens'), W = LR * 2 / 0.655; return wrap('life-lens', set, '<rect x="60" y="' + (LG - 8) + '" width="330" height="20" rx="10" fill="#E3D6BC"/><g data-m="who">' + G.html() + '</g>' + m('thread', '') + '<g transform="translate(' + LC.join(' ') + ')">' + glass(looks(), id, LR) + '</g>' + pic('lens', LC[0] - W * 0.383, LC[1] - tall('lens', W) * 0.352, W) + track()); };
  function aged(e, v, k) {   // what is seen in a lens at this age
    const old = part(v, 4.05, 5), q = k || '', put1 = (n, ...a) => { if (e[n + q]) put(e[n + q], ...a); }; put1('hand', 0, 10, lerp(0.7, 1, part(v, 2, 4)) * (k ? 0.5 : 1)); see(e['oldHand' + q], old); see(e['lines' + q], old);
    if (k) return; const t = part(v, 2, 2.8);
    see(e.kidTeeth, 1 - part(t, 0.4, 0.8)); see(e.bigTeeth, part(t, 0.35, 0.8)); ['milk1', 'milk2'].forEach((n, i) => { const f = part(t, 0.1 + i * 0.12, 0.7 + i * 0.12); put(e[n], 0, 20 + 190 * f * f, 1, (i ? 40 : -34) * f); see(e[n], t > 0.02 && f < 0.98 ? 1 : 0); });
    const long = part(v, 1, 4), h = lerp(0.36, 0.8, long); put(e.bone, -72, -26, h); see(e.boneYoung, 1 - part(v, 2, 3.4)); see(e.boneOld, part(v, 1.8, 3)); put(e.muscle, 66, -26, [h * lerp(1, 0.86, old), h]); see(e.strong, 1 - part(old, 0.35, 0.95)); see(e.weak, part(old, 0.1, 0.7));
  }
  const HOLD = [['handL', 1], ['mouth', 1], ['elbowL', 1], ['headTop', 1]];
  function lensControl(g) {
    const e = named(g), paint = G.painter(e.who), stays = g.dataset.stays;
    const spotOf = (l, y, cm) => { const w = cm * LU; return [[LX + w * 0.2, LG - w * 0.45], [LX, LG - w * 0.88], [LX + w * 0.16, LG - w * 0.66], [LX + w * 0.025, LG - w * 0.93]][l]; };
    const K = N(g, (a) => {
      const v = Math.max(0, Math.min(5, a.life || 0)), [y, cm] = yearOf(v), l = Math.round(a.look || 0); paint(y, LX, LG, LU, cm); put(e.knob, ...ROUND(v));
      if (stays) { aged(e, v, 'S'); const top = LG - cm * LU; e.high.setAttribute('d', 'M380 ' + LG + 'V' + top + 'M366 ' + top + 'H394M366 ' + LG + 'H394'); return; }
      aged(e, v); [0, 1, 2, 3].forEach((i) => see(e['l' + i], 1 - Math.abs((a.look || 0) - i) * 2.2));
      const p = spotOf(l, y, cm); e.thread.innerHTML = '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (l === 2 ? 34 : 24) + '" fill="none" stroke="#7A6A52" stroke-width="4"/><path d="M' + (p[0] + 26).toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + (LC[0] - LR - 16) + ' ' + LC[1] + '" stroke="#7A6A52" stroke-width="4" stroke-dasharray="4 11" stroke-linecap="round"/>';
    }, Object.assign({ hands: () => stay([[{ look: 0 }, 500]]), teeth: () => stay([[{ look: 1 }, 10], [{ look: 1 }, 400]]), arm: () => stay([[{ look: 2 }, 10], [{ look: 2 }, 400]]), eye: () => stay([[{ look: 3 }, 10], [{ look: 3 }, 400]]), slideOld: () => stay([[{ life: 2 }, 700], [{ life: 5 }, 2600]]) }, Object.fromEntries(NAMES.map((n, i) => ['to' + i, () => stay([[{ life: i }, 1300]])]))),
    { point: () => ROUND(K.a.life || 0), PULLS: { years: (P, b) => ({ from: b.a, to: b.z, goal: Math.abs(b.z - b.a) * 0.85, at: ROUND, hang: [0.5, -1], set: (v) => ({ life: v }), after: done({ life: b.z }, 400) }) } });
    if (stays) {   // in the question he slides it himself, as often as he likes
      let d = null; const to = (ev) => { const q = g.getScreenCTM(); K.set({ life: Math.max(2, Math.min(5, ((ev.clientX - q.e) / q.a - 90) / 168)) }); K.base = { life: K.a.life }; };
      e.knob.addEventListener('pointerdown', (ev) => { d = ev.pointerId; e.knob.setPointerCapture(d); ev.preventDefault(); }); e.knob.addEventListener('pointermove', (ev) => { if (ev.pointerId === d) to(ev); }); ['pointerup', 'pointercancel'].forEach((n) => e.knob.addEventListener(n, () => { d = null; }));
    }
    return K;
  }
  add('life-lens', lensControl, true);
  A.addView('lifeLens', { box: [40, -80, 1040, 890], hits: {}, anchors: { head: [LX, 90] }, draw: () => ready(life({ life: 2 })) });
  const small = (inner, x, y, t) => { const id = M.id('small'); return '<g transform="translate(' + x + ' ' + y + ')">' + glass(inner, id, 110) + '<circle r="113" fill="none" stroke="#7F9170" stroke-width="13"/></g>' + tag(t, x, y + 146, t.length * 16 + 36); };
  const both = looks('S').split('<g data-m="l3S"');
  A.addView('lifeStay', { box: [40, 60, 960, 750], hits: {}, anchors: {}, draw: () => lit(ready(wrap('life-lens', { life: 5 }, '<rect x="60" y="' + (LG - 8) + '" width="360" height="20" rx="10" fill="#E3D6BC"/><g data-m="who">' + G.html() + '</g><path data-m="high" fill="none" stroke="#7A5C22" stroke-width="6" stroke-linecap="round"/>' + tag('height', 452, 560, 120) + small(both[0], 570, 260, 'skin') + small('<g data-m="l3S"' + both[1], 840, 260, 'eye colour') + track(), ' data-stays="1"'))) });

  /* ---------- answer pictures ---------- */
  const P = A.props = A.props || {}, hw = 255, hh = tall('hand-young', hw);
  [['hand-one', 0], ['hand-two', 0.42], ['hand-three', 1]].forEach(([n, o]) => { P[n] = [hw, hh, pic('hand-young', 0, 0, hw) + '<g opacity="' + o + '" style="filter:brightness(' + (1 - 0.12 * o) + ') contrast(' + (1 + 0.35 * o) + ')">' + pic('hand-old', 0, 0, hw) + '</g>']; });
  // two marks on a door, and one of them picked out; the marks for 6 and 8, and where 7 could go
  const post = (L) => [190, 260, '<rect x="60" y="8" width="70" height="244" rx="8" fill="#FBF6EA" stroke="#D9CDB6" stroke-width="4"/>' + L.map(([y, on, t]) => '<path d="M' + (on ? 40 : 52) + ' ' + y + 'H' + (on ? 150 : 138) + '" stroke="' + (on ? '#C0762B' : '#6B5A44') + '" stroke-width="' + (on ? 12 : 6) + '" stroke-linecap="round"/>' + (t ? words(t, 168, y + 10, 30) : '')).join('')];
  P['mark-low'] = post([[70, 0], [190, 1]]); P['mark-high'] = post([[70, 1], [190, 0]]); P['mark-between'] = post([[80, 0, '8'], [140, 1], [200, 0, '6']]); P['mark-above'] = post([[36, 1], [110, 0, '8'], [200, 0, '6']]);
  P['eye-colour'] = [240, 160, '<g transform="translate(120 80)">' + glass(eyeArt(74), M.id('eyep'), 74) + '<circle r="76" fill="none" stroke="#7F9170" stroke-width="7"/></g>'];
  P['my-height'] = [200, 260, (() => { const c = C['person-adult'], h = 240; return pic('person-adult', 20, 12, h * c.px[0] / c.px[1]); })() + '<path d="M168 14V250M152 14h32M152 250h32" stroke="#7A5C22" stroke-width="7" stroke-linecap="round"/>'];
  P['older-walks'] = [280, 260, pic('person-older', 10, 8, 244 * C['person-older'].px[0] / C['person-older'].px[1]) + '<path d="M160 190h84M222 166l24 24-24 24" fill="none" stroke="#7C9A5C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'];
  P['sitting-day'] = [300, 300, pic('resting', 20, 10, 260)];
  const eye2 = (x, c) => '<circle cx="' + x + '" cy="296" r="38" fill="#F6EFE0" stroke="#7F9170" stroke-width="6"/><path d="M' + (x - 28) + ' 296Q' + x + ' 270 ' + (x + 28) + ' 296Q' + x + ' 322 ' + (x - 28) + ' 296Z" fill="#fff" stroke="#8C6E55" stroke-width="3"/><circle cx="' + x + '" cy="296" r="12" fill="' + c + '"/><circle cx="' + x + '" cy="296" r="5" fill="#2a2420"/>';
  const print = (n, h, x) => '<rect x="' + (x - 104) + '" y="8" width="208" height="244" rx="6" fill="#FDFAF3" stroke="#DDD0B8" stroke-width="2"/><rect x="' + (x - 92) + '" y="20" width="184" height="212" rx="3" fill="#DDE3CF"/>' + pic(n, x - h * C[n].px[0] / C[n].px[1] / 2, 230 - h, h * C[n].px[0] / C[n].px[1]);
  P['three-photos'] = [700, 344, print('child', 138, 116) + print('adult', 200, 350) + print('olderAdult', 188, 584) + [116, 350, 584].map((x) => eye2(x, '#5F8F5A')).join('')];
  const upTo = (n, m2) => [260, 320, pic(n[0], 6, 316 - n[1], n[1] * C[n[0]].px[0] / C[n[0]].px[1]) + '<path d="M112 160h36M134 144l16 16-16 16" fill="none" stroke="#7C9A5C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' + pic(m2[0], 156, 316 - m2[1], m2[1] * C[m2[0]].px[0] / C[m2[0]].px[1])];
  P['same-height'] = upTo(['person-adult', 220], ['person-adult', 220]); P['much-taller'] = upTo(['person-adult', 180], ['person-adult', 312]);
  root.BodyAges = { HEIGHT, SIX: Object.fromEntries(SIX.map(([id]) => [id, 'person-' + (id === 'olderAdult' ? 'older' : id)])) };
})(window);
