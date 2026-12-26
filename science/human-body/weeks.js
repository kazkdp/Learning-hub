/* My Body – weeks and habits (weeks.js), for the last Year 6 lessons: weeks of moving, food and sleep over time, medicines and things that harm.
   The tools are moving.js; the runner is well.js, the person person.js, the tooth over many days eat.js.
     'weeksRoom'    weeks (0 to 8): I run most days, and my muscles and heart get stronger; at rest the heart then beats more slowly and strongly
     'stairsRoom'   up (0 to 1): I climb four stairs, and each foot lands on a stair
     'castArms'     two arms, one in a cast: off (0 to 6 weeks in the cast: the arm inside gets thinner), away (1: the cast is gone),
                    back (0 to 8 weeks of moving: it is strong again)
     'twoHearts'    two hearts at rest, each with its own beat, heard and seen one after the other
     'nights'       a child and seven nights: n (0 to 7), long (0 short sleep, 1 long sleep). Tired, and the dropped things, follow from it. 'teenNights'
     'jarDays'      day (0 to 7): different foods each day keep the three jars full
     'medRoom'      a child, a tablet on the floor, a grown-up and a high cupboard: go (0 to 1: the child walks to the grown-up), then the grown-up
                    puts the tablet away
     'lungYears'    years (0 to 1) for two lungs: clean air, and smoke
     'glassRoom'    away (0 to 1): the wine glass goes back to the adults' shelf
   Nothing here is about weight or looks, no food is good or bad, and nothing shows how to smoke or drink (plan/HOW-LESSONS-RUN.md). */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, M = root.BodyMoving, G = root.BodyGrow, PA = root.BodyPersonArt || {}, C = root.BodyCutouts || {};
  if (!A || !BP || !M || !G || !A.box('runner') || !C.stairs || !C['arm-cast']) return;
  const { on01, lerp, tall, pic, mid, see, put, named, wrap, add, each, stay, wait, sound, ready } = M, N = BP.numbers;
  const part = (v, a, b) => on01((v - a) / (b - a)), lit = (h) => '<g data-bright="all">' + h + '</g>', m = (n, inner, more) => '<g data-m="' + n + '"' + (more || '') + '>' + inner + '</g>';
  const words = (t, x, y, s) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Lexend, sans-serif" font-size="' + (s || 26) + '" font-weight="600" fill="#4A3B28">' + t + '</text>';
  const tag = (t, x, y, w) => { w = w || t.length * 15 + 40; return '<rect x="' + (x - w / 2) + '" y="' + (y - 23) + '" width="' + w + '" height="46" rx="8" fill="#F4E6C6" stroke="#D9C08F" stroke-width="2"/>' + words(t, x, y + 9); };
  const inner = (view) => A.svg(view, { tone: 0 }).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<g class="(glows|marks)"><\/g>/g, '');
  const KNOB = '<circle cy="3" r="25" fill="#5a4630" opacity=".2"/><circle r="25" fill="#FBF3E2" stroke="#D9A441" stroke-width="6"/><path d="M-5 -8l-7 8 7 8M5 -8l7 8 -7 8" fill="none" stroke="#7A5C22" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
  const ring = (r) => '<circle r="' + r + '" fill="#F6EFE0" stroke="#7F9170" stroke-width="13"/>', keep = (K, o) => { K.base = Object.assign({}, K.base, o); };
  const floor = (x, y, w) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="22" rx="11" fill="#E3D6BC"/>';
  // a row of small paper squares, one for each week (or night), that fill up as time goes on
  const cells = (n, x, y, w, h, k, mark) => Array.from({ length: n }, (_, i) => '<g transform="translate(' + (x + i * w) + ' ' + y + ')"><rect x="4" width="' + (w - 8) + '" height="' + h + '" rx="9" fill="#FBF6EA" stroke="#CDBE9E" stroke-width="3"/>' + m(k + i, mark ? mark(w, h, i) : '<rect x="4" width="' + (w - 8) + '" height="' + h + '" rx="9" fill="#A9B98F"/><path d="M' + (w / 2 - 12) + ' ' + h / 2 + 'l9 10 17 -20" fill="none" stroke="#FFFDF6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>') + '</g>').join('');
  const fill = (e, k, n, v) => { for (let i = 0; i < n; i++) see(e[k + i], v - i); };
  const slide = (name, a, b, X, y, o) => ({ from: a, to: b, goal: Math.abs(b - a) * 0.85, at: (v) => [X(v), y], hang: (o && o.hang) || [-1.4, -0.2], set: (v) => Object.assign({ [name]: v }, (o && o.set) || {}), after: async (K) => { const q = Object.assign({ [name]: b }, (o && o.set) || {}); keep(K, q); return await K.to(q, 350) && (!o || !o.then || o.then(K)); } });

  /* ---------- weeks of moving ---------- */
  const WX = (v) => 664 + 66 * v, WY = 700, lubdub = (t) => (t < 0.16 ? Math.sin(t / 0.16 * Math.PI) : t > 0.24 && t < 0.4 ? 0.6 * Math.sin((t - 0.24) / 0.16 * Math.PI) : 0);
  add('weeks-room', (g) => {
    const e = named(g), run = BP.of(e.run); let beat = 0, last = -1, seen = 0, moving = 0; const quiet = !!g.closest('#figure');
    const K = N(g, (a) => {
      const v = on01((a.weeks || 0) / 8); fill(e, 'w', 8, a.weeks || 0); if (e.knob) put(e.knob, WX(a.weeks || 0), WY + 104);
      [['arm', -20], ['leg', -20]].forEach(([n]) => { const s = part(v, 0.1, 1); see(e[n + 'Strong'], part(s, 0.1, 0.7)); see(e[n + 'Weak'], 1 - part(s, 0.45, 1)); e[n].setAttribute('transform', 'scale(' + lerp(0.86, 1, s).toFixed(3) + ' 1)'); });
      if (last < 0) last = a.weeks || 0;
    }, { showRun: () => [[{ quick: 1 }, 1500], [{ quick: 1 }, 900], [{ quick: 0 }, 400]] }, { point: () => [WX(0), WY + 104], PULLS: { weeksOn: slide('weeks', 0, 8, WX, WY + 104, { then: () => wait(3200).then(() => true) }) } });
    each(g, (dt) => {
      const a = K.a, w = a.weeks || 0; if (Math.abs(w - last) > 0.002) moving = 0.9; last = w; moving = Math.max(0, moving - dt); const s = moving > 0 || a.quick ? 1 : 0;
      seen += (s - seen) * Math.min(1, dt * 4); if (run) run.set({ speed: seen < 0.03 ? 0 : seen });
      const v = on01(w / 8), was = beat; beat = (beat + dt / (seen > 0.3 ? 0.5 : lerp(0.82, 1.25, v))) % 1; if (beat < was && !quiet && seen < 0.3) sound('heartbeat', lerp(0.32, 0.55, v));
      put(e.heart, 0, 0, 1 + lerp(0.08, 0.2, v) * (BP.lessMotion() ? 0 : lubdub(beat)));
    });
    return K;
  }, true);
  const twin = (n) => m(n, m(n + 'Weak', mid('muscle-weak', 0, 0, 57)) + m(n + 'Strong', mid('muscle-strong', 0, 0, 102)));
  A.addView('weeksRoom', { box: [-60, -40, 1300, 910], hits: {}, anchors: { head: [222, 40] }, draw: () => ready(wrap('weeks-room', {}, '<g data-m="run">' + inner('runner') + '</g><g transform="translate(720 300)">' + ring(136) + twin('arm') + '</g>' + tag('arm muscle', 720, 478) + '<g transform="translate(1040 300)">' + ring(136) + m('heart', mid('heart', 0, 4, 138)) + '</g>' + tag('heart at rest', 1040, 478) + m('leg', m('legWeak', '') + m('legStrong', '')) +
    words('8 weeks', 928, WY - 24, 30) + cells(8, 664, WY, 66, 60, 'w') + '<path d="M664 ' + (WY + 104) + 'H1192" stroke="#8FA383" stroke-width="26" stroke-linecap="round"/>' + m('knob', KNOB))) });

  /* ---------- up the stairs: the hips and feet follow the stairs, and the knees are worked out from them ---------- */
  const SIDE = PA.side, spot = (p) => (SIDE.parts[p + 'R'] || SIDE.parts[p]).at, ST = { x: 420, w: 640, y: 1380 }, SH = tall('stairs', ST.w), TREAD = ST.w * 0.236, RISE = SH * 0.236, D = Math.PI / 180;
  const legTo = (S, dx, dy) => { const h = spot('upperLeg'), k = spot('lowerLeg'), f = spot('foot'), t = [k[0] - h[0], k[1] - h[1]], s = [f[0] - k[0], f[1] - k[1]], l1 = Math.hypot(...t), l2 = Math.hypot(...s), d = Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.9995), q = Math.atan2(dy, dx), thigh = q - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), shin = Math.atan2(d * Math.sin(q) - l1 * Math.sin(thigh), d * Math.cos(q) - l1 * Math.cos(thigh)), a = (Math.atan2(t[1], t[0]) - thigh) / D, b = (Math.atan2(s[1], s[0]) - shin) / D - a; return { ['hip' + S]: a, ['knee' + S]: b, ['ankle' + S]: -a - b }; };
  const smooth = (t) => t * t * (3 - 2 * t);
  add('stairs-room', (g) => {
    const e = named(g), who = BP.of(e.who), X0 = 190, hip = spot('upperLeg'), foot = spot('foot');
    // where a foot is on the stairs, in steps: right on 1 and 3, left on 2 and 4, then both on 4
    const step = (S, w) => { const L = S === 'R' ? [[0, 0, 1], [2, 1, 3], [4, 3, 4]] : [[1, 0, 2], [3, 2, 4]]; let at = 0, up = 0; for (const [t, a, b] of L) { if (w <= t) break; const k = on01(w - t); at = lerp(a, b, smooth(k)); up = Math.sin(Math.PI * k) * (k < 1 ? 70 : 0); } return [at, up]; };
    const high = (n) => { const i = Math.floor(n + 0.0001), f = n - i; return -RISE * (i + smooth(part(f, 0.05, 0.6))); };
    const K = N(g, (a) => {
      const w = 5 * on01(a.up), h = Math.min(4, w * 0.86), hx = X0 + TREAD * h, hy = -RISE * h + 10 * Math.sin(Math.PI * (w % 1)), o = { x: hx, y: ST.y - 884 + hy, armR: -20 * Math.sin(w * Math.PI), armL: 20 * Math.sin(w * Math.PI), elbowR: 24, elbowL: 24, lean: 5 * Math.sin(Math.PI * on01(w / 5)) };
      ['R', 'L'].forEach((S) => { const [n, up] = step(S, w); Object.assign(o, legTo(S, foot[0] - hip[0] + TREAD * (n - h), foot[1] - hip[1] + high(n) - hy - up)); }); if (w >= 5 || w <= 0) { ['armR', 'armL', 'elbowR', 'elbowL', 'lean'].forEach((n) => { o[n] = 0; }); }
      who.set(o);
    }, { goUp: () => stay([[{ up: 1 }, 3200]]) }, { point: () => [X0 + 200, 900], PULLS: { climb: { from: 0, to: 1, goal: 0.85, at: (v) => [X0 + 230 + 3.9 * TREAD * v, ST.y - 520 - 3.9 * RISE * v], hang: [-1.3, 0.2], set: (v) => ({ up: v }), after: async (P) => { keep(P, { up: 1 }); return P.to({ up: 1 }, 600); } } } });
    return K;
  }, true);
  A.addView('stairsRoom', { box: [80, -190, 1180, 1600], hits: {}, anchors: { head: [420, 520] }, draw: () => ready(wrap('stairs-room', {}, floor(120, ST.y - 4, 1100) + pic('stairs', ST.x, ST.y - SH, ST.w) + '<rect x="' + (ST.x + ST.w - 4) + '" y="' + (ST.y - SH + 4) + '" width="150" height="' + (SH - 4) + '" fill="#E7D3B2"/><rect x="' + (ST.x + ST.w - 40) + '" y="' + (ST.y - SH) + '" width="196" height="20" rx="4" fill="#EBD9BA"/><g data-m="who">' + BP.svg('side') + '</g>')) });

  /* ---------- an arm in a cast ---------- */
  const CX = (v) => 560 + 66 * v, CY = 720, AH = 690, AW = AH * C['side-arm'].px[0] / C['side-arm'].px[1], armPic = (x, y, k) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ' 1)">' + pic('side-arm', -AW / 2, 0, AW) + '</g>';
  add('cast-arms', (g) => {
    const e = named(g);
    return N(g, (a) => {
      const thin = part(a.off || 0, 0, 6) * (1 - part(a.back || 0, 0, 8)), gone = on01(a.away); e.arm.setAttribute('transform', 'translate(330 20) scale(' + lerp(1, 0.68, thin).toFixed(3) + ' 1)');
      put(e.cast, 330 + 210 * gone, 256 + 40 * gone, 1, 26 * gone); see(e.cast, a.cast === 0 ? 0 : (1 - 0.42 * part(a.off || 0, 0.2, 2) * (1 - gone)) * (1 - part(gone, 0.75, 1))); see(e.rowA, 1 - on01(a.next)); see(e.rowB, a.next); fill(e, 'c', 6, a.off || 0); fill(e, 'd', 8, a.back || 0);
      put(e.knob, CX(a.next > 0.5 ? a.back || 0 : a.off || 0), CY + 100); see(e.knob, 1);
    }, { newRow: () => stay([[{ next: 1 }, 500]]), growsBack: () => stay([[{ next: 1 }, 300], [{ back: 8 }, 2200]]) }, { point: () => [CX(0), CY + 100], PULLS: {
      sixWeeks: slide('off', 0, 6, CX, CY + 100), eightWeeks: slide('back', 0, 8, CX, CY + 100, { set: { next: 1 } }),
      castOff: { from: 0, to: 1, goal: 0.75, at: (v) => [360 + 210 * v, 480 + 40 * v], hang: [0.9, -0.8], set: (v) => ({ away: v }), after: async (K) => { keep(K, { away: 1 }); return K.to({ away: 1 }, 300); } },
    } });
  });
  const castW = 176;
  const cast = (set) => ready(wrap('cast-arms', set, armPic(130, 20, 1) + m('arm', pic('side-arm', -AW / 2, 0, AW)) + m('cast', pic('arm-cast', -castW / 2, 0, castW)) + m('rowA', words('6 weeks in the cast', CX(3), CY - 26, 28) + cells(6, 560, CY, 66, 56, 'c', (w, h) => '<rect x="4" width="' + (w - 8) + '" height="' + h + '" rx="9" fill="#D9CBB0"/>')) + m('rowB', words('8 weeks of moving', CX(4), CY - 26, 28) + cells(8, 560, CY, 66, 56, 'd')) + '<path d="M560 ' + (CY + 100) + 'H1088" stroke="#8FA383" stroke-width="26" stroke-linecap="round"/>' + m('knob', KNOB)));
  A.addView('castArms', { box: [0, 0, 1130, 860], hits: {}, anchors: { head: [330, 40] }, draw: () => cast({}) });
  A.addView('castWeak', { box: [0, 0, 1130, 860], hits: {}, anchors: {}, draw: () => lit(cast({ off: 6, away: 1 }).replace(/<path d="M560[^>]*>/, '').replace('data-m="knob"', 'data-m="knob" display="none"')) });

  A.addView('castBack', { box: [0, 0, 1130, 860], hits: {}, anchors: { head: [330, 40] }, draw: () => cast({ off: 6, away: 1, next: 1 }) });

  /* ---------- two hearts at rest ---------- */
  add('two-hearts', (g) => {
    const e = named(g), T = [1.3, 0.62]; let t = [0, 0], clock = 0;
    const K = N(g, () => {}, {}, { point: () => [180, 200] });
    each(g, (dt) => { clock += dt; const on = Math.floor(clock / 4) % 2; [0, 1].forEach((i) => { const was = t[i]; t[i] = (t[i] + dt / T[i]) % 1; if (t[i] < was && i === on && clock < 16) sound('heartbeat', i ? 0.35 : 0.65); e['h' + i].setAttribute('transform', 'scale(' + (1 + (i ? 0.07 : 0.2) * lubdub(t[i])).toFixed(3) + ')'); see(e['r' + i], i === on && clock < 16 ? 1 : 0); }); });
    return K;
  });
  A.addView('twoHearts', { box: [0, 0, 720, 380], hits: {}, anchors: {}, draw: () => lit(wrap('two-hearts', {}, [180, 540].map((x, i) => '<g transform="translate(' + x + ' 180)">' + m('r' + i, '<circle r="164" fill="none" stroke="#D9A441" stroke-width="9"/>') + '<circle r="150" fill="#F6EFE0" stroke="#7F9170" stroke-width="12"/>' + m('h' + i, mid('heart', 0, 2, 146)) + '</g>').join(''))) });

  /* ---------- seven nights ---------- */
  const NX = (v) => 520 + 88 * v, NY = 120, MOONH = 210, ZZ = '<path d="M-9 -9H8L-9 9H8" fill="none" stroke="#FFF6E0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
  const DROPPED = [['ball', 610, 640, 84, 0], ['book', 720, 660, 104, -8], ['cup', 836, 650, 66, 84], ['shoe', 930, 664, 108, 6], ['spoon', 1030, 672, 34, 70], ['orange', 1106, 660, 62, 0]];
  add('nights', (g) => {
    const e = named(g), who = BP.of(e.who);
    return N(g, (a) => {
      const n = a.n || 0, long = on01(a.long), tired = part(n, 0.5, 6) * (1 - long) + (1 - part(n, 0.5, 6)) * long * on01(a.was);
      for (let i = 0; i < 7; i++) { const v = on01(n - i), h = lerp(MOONH * 0.36, MOONH * 0.92, long) * v, r = e['m' + i]; r.firstChild.setAttribute('y', MOONH - h); r.firstChild.setAttribute('height', h); see(r, v * 3); r.lastChild.setAttribute('transform', 'translate(39 ' + (MOONH - h / 2) + ') scale(' + lerp(0.6, 1.1, long) + ')'); }
      DROPPED.forEach(([, x, y, , r], i) => { const v = part(n, i + 1, i + 1.7) * (1 - long); put(e['x' + i], lerp(330, x, v), lerp(430, y, v * v), 1, r * v); see(e['x' + i], v * 4); });
      if (who) who.set({ head: 12 * tired, armR: -4 * tired, armL: -4 * tired, y: 6 * tired, ...(a.pose || a.up ? { armR: 24 * on01(a.up), armL: 24 * on01(a.up), elbowR: -96 * on01(a.up), elbowL: -96 * on01(a.up) } : {}) });
      const f = e.lids; if (f) see(f, tired * 2);
      if (e.knob) put(e.knob, NX(n), NY + MOONH + 60); const c = on01(a.ball); put(e.ball, lerp(1100, KX, c), lerp(330, 420, c) - 150 * Math.sin(Math.PI * c), 1, 300 * c); see(e.ball, c > 0.01 ? 1 : 0);
    }, {
      again: (still, K) => { K.base = { was: 1, long: 1 }; return stay([[{ n: 0, was: 1, long: 1 }, 700]]); },
      catchIt: (still, K) => { keep(K, { ball: 1, up: 1 }); return stay([[{ up: 0.4 }, 300], [{ ball: 1, up: 1 }, 900]]); },
    }, { point: () => [NX(0), NY + MOONH + 60], PULLS: { shortNights: slide('n', 0, 7, NX, NY + MOONH + 60, { set: { long: 0 }, hang: [-1.4, 0.2] }), longNights: slide('n', 0, 7, NX, NY + MOONH + 60, { set: { long: 1 }, hang: [-1.4, 0.2] }) } });
  }, true);
  const KX = 250, KID = 1.66, kidAt = (art, h) => { const P = PA[art], k = h / P.box[3]; return { k, x: KX - P.parts.head.at[0] * k, y: 800 - h }; };
  const nights = (set, art, h, plain) => { const q = kidAt(art, h); return wrap('nights', set, floor(60, 790, 1100) + '<g data-m="who" transform="translate(' + q.x + ' ' + q.y + ') scale(' + q.k + ')">' + BP.svg(art) + '</g>' +
    words('7 nights', NX(3.5), NY - 26, 30) + Array.from({ length: 7 }, (_, i) => '<g transform="translate(' + (NX(i) + 5) + ' ' + NY + ')"><rect width="78" height="' + MOONH + '" rx="12" fill="#FBF6EA" stroke="#CDBE9E" stroke-width="3"/>' + m('m' + i, '<rect x="5" width="68" rx="10" fill="#54688A"/><g>' + ZZ + '</g>') + '</g>').join('') +
    DROPPED.map(([n, , , w], i) => m('x' + i, mid(n, 0, 0, w))).join('') + m('ball', mid('ball', 0, 0, 92)) + (plain ? '' : '<path d="M520 ' + (NY + MOONH + 60) + 'H1136" stroke="#8FA383" stroke-width="26" stroke-linecap="round"/>' + m('knob', KNOB))); };
  A.addView('nights', { box: [40, -60, 1140, 890], hits: {}, anchors: { head: [KX, 90] }, draw: () => ready(nights({}, 'child', 700)) });
  A.addView('nightsShort', { box: [40, 40, 1140, 790], hits: {}, anchors: {}, draw: () => lit(ready(nights({ n: 7 }, 'child', 700, 1))) });
  if (PA.teen) A.addView('teenNights', { box: [40, 40, 1140, 790], hits: {}, anchors: {}, draw: () => lit(ready(nights({ n: 7 }, 'teen', 730, 1))) });

  /* ---------- different foods, day after day ---------- */
  const JARS = [['energy', '#E9B44C', 'energy', ['bread', 'pasta', 'rice', 'potato', 'bread', 'pasta', 'rice']], ['grow', '#C9744F', 'grow', ['egg', 'beans', 'fish-food', 'chicken', 'cheese', 'egg', 'beans']], ['well', '#8FAE62', 'keep well', ['orange', 'carrot', 'broccoli', 'strawberry', 'orange', 'carrot', 'broccoli']]], JX = [210, 480, 750], JW = 176, JH = tall('jars', JW), JY = 200, DX = (v) => 172 + 88 * v;
  add('jar-days', (g) => {
    const e = named(g);
    return N(g, (a) => {
      const d = Math.max(0, Math.min(7, a.day || 0)), i = Math.min(6, Math.floor(d)), f = d >= 7 ? 1 : d - i; fill(e, 'w', 7, d); put(e.knob, DX(d), 712);
      JARS.forEach(([n, , , L], j) => { const level = 0.92 - 0.34 * (f < 0.6 ? f / 0.6 : 1 - part(f, 0.6, 0.95)) * (d > 0 ? 1 : 0), y = JY + JH - 16 - (JH - 92) * level; e['f' + n].setAttribute('y', y); L.forEach((x, k) => { const on = k === i && f > 0.25 && f < 0.92 && d > 0; put(e[n + k], JX[j], lerp(JY - 90, y, part(f, 0.35, 0.85)), 1); see(e[n + k], on ? 1 : 0); }); });
    }, {}, { point: () => [DX(0), 712], PULLS: { daysOfFood: slide('day', 0, 7, DX, 712) } });
  });
  A.addView('jarDays', { box: [60, 40, 840, 720], hits: {}, anchors: { head: [480, 60] }, draw: () => { const id = M.id('jd'); return ready(wrap('jar-days', {}, JARS.map(([n, c, w], j) => '<clipPath id="' + id + n + '"><path d="M' + (JX[j] - 72) + ' ' + (JY + 56) + 'h144v' + (JH - 88) + 'q0 20 -22 20h-100q-22 0 -22 -20z"/></clipPath>' + mid('jars', JX[j], JY + JH / 2, JW) + '<g opacity=".78" clip-path="url(#' + id + n + ')"><rect data-m="f' + n + '" x="' + (JX[j] - 80) + '" width="160" height="' + JH + '" fill="' + c + '"/></g>' + JARS[j][3].map((x, k) => m(n + k, mid(x, 0, 0, 108))).join('') + tag(w, JX[j], JY + JH + 34, 160)).join('') + cells(7, 172, 606, 88, 50, 'w') + '<path d="M172 712H788" stroke="#8FA383" stroke-width="26" stroke-linecap="round"/>' + m('knob', KNOB))); } });

  /* ---------- a tablet on the floor ---------- */
  const TAB = [330, 772], CUP = [905, 60, 230], GX = 760;
  add('med-room', (g) => {
    const e = named(g), kid = BP.of(e.kid), big = BP.of(e.big), shelf = [CUP[0] + 84, CUP[1] + 116];
    const K = N(g, (a) => {
      const v = on01(a.go), w = Math.sin(v * Math.PI * 6) * (v > 0 && v < 1 ? 1 : 0), t = on01(a.tab), u = on01(a.store), b = on01(a.walk);
      e.kid.setAttribute('transform', kidT(180 + 330 * v, Math.abs(w) * 6)); if (kid) kid.set({ armL: 40 * v, elbowL: 0, head: a.shake || 0, hipR: Math.max(0, w) * 12, hipL: Math.max(0, -w) * 12 });
      e.big.setAttribute('transform', bigT(GX + 0 * b)); const hold = [GX - 130, 470];
      if (big) big.set({ armR: lerp(10, 26, t) * (a.tab ? 1 : 0), armL: 128 * part(u, 0.3, 1), elbowL: 10 * u, y: 0 });
      const p = u > 0 ? [lerp(hold[0], GX + 130, part(u, 0, 0.35)) + (shelf[0] - GX - 130) * part(u, 0.35, 1), lerp(hold[1], shelf[1], part(u, 0.35, 1))] : [lerp(TAB[0], hold[0], t), lerp(TAB[1], hold[1], t) - 60 * Math.sin(Math.PI * t)]; put(e.tab, p[0], p[1], lerp(1, 0.8, u)); see(e.tab, 1 - on01(a.shut) * 1); see(e.halo, 1 - on01(a.tab) * 3); see(e.door, a.shut);
    }, { shake: (still) => (still ? [[{ shake: 8 }, 200]] : [[{ shake: 9 }, 200], [{ shake: -9 }, 280], [{ shake: 9 }, 280], [{ shake: 0 }, 200]]), tellThem: (still, C) => { keep(C, { go: 1, tab: 1, store: 1, shut: 1 }); return stay(tidy([[{ go: 1 }, 1300]])); } }, { point: () => [230, 520], PULLS: {
      toGrownup: { from: 0, to: 1, goal: 0.85, at: (v) => [230 + 330 * v, 600], hang: [-1.4, -0.3], set: (v) => ({ go: v }), after: async (C) => { keep(C, { go: 1, tab: 1, store: 1, shut: 1 }); for (const [o, ms] of tidy([[{ go: 1 }, 250]])) if (!await C.to(o, ms)) return false; return true; } } } });
    return K;
  }, true);
  const tidy = (L) => L.concat([[{ tab: 1 }, 1000], [{ tab: 1 }, 250], [{ store: 1 }, 1200], [{ shut: 1 }, 400]]);
  const stand = (art, h) => { const P = PA[art], k = h / P.box[3]; return (x, up) => 'translate(' + (x - P.parts.head.at[0] * k).toFixed(1) + ' ' + (800 - h - (up || 0)).toFixed(1) + ') scale(' + k.toFixed(4) + ')'; }, kidT = stand('child', 500), bigT = stand('grown', 690);
  const cupH = tall('cupboard', CUP[2]);
  A.addView('medRoom', { box: [40, -90, 1120, 920], hits: {}, anchors: { head: [180, 290] }, draw: () => ready(wrap('med-room', {}, floor(60, 790, 1080) + pic('cupboard', CUP[0], CUP[1], CUP[2]) + mid('medicine-bottle', CUP[0] + 84, CUP[1] + 56, 32) + '<g data-m="big">' + BP.svg('grown') + '</g>' + m('halo', '<ellipse cx="' + TAB[0] + '" cy="' + TAB[1] + '" rx="66" ry="34" fill="none" stroke="#D9A441" stroke-width="5" stroke-dasharray="10 9"/>') + m('tab', mid('tablet', 0, 0, 78)) + m('door', '<rect x="' + (CUP[0] + 2) + '" y="' + (CUP[1] + 12) + '" width="' + CUP[2] * 0.66 + '" height="' + (cupH - 14) + '" rx="5" fill="#EAD8B9" stroke="#CDB58C" stroke-width="4"/><circle cx="' + (CUP[0] + 24) + '" cy="' + (CUP[1] + cupH / 2) + '" r="9" fill="#A97E4A"/>') + '<g data-m="kid">' + BP.svg('child') + '</g>')) });

  /* ---------- two lungs over many years ---------- */
  const YX = (v) => 140 + 520 * v, LW = 250;
  add('lung-years', (g) => { const e = named(g); let t = 0;
    const K = N(g, (a) => { see(e.dark, part(a.years || 0, 0.08, 0.95)); if (e.knob) put(e.knob, YX(on01(a.years)), 620); }, {}, { point: () => [YX(0), 620], PULLS: { yearsOn: slide('years', 0, 1, YX, 620) } });
    each(g, (dt) => { t += dt; const s = 1 + (BP.lessMotion() ? 0 : 0.012 * Math.sin(t * 1.7)); put(e.a, 200, 270, s); put(e.b, 600, 270, s); }); return K; });
  A.addView('lungYears', { box: [20, -60, 760, 760], hits: {}, anchors: { head: [400, 30] }, draw: () => ready(wrap('lung-years', {}, m('a', mid('lung-clean', 0, 0, LW)) + m('b', mid('lung-clean', 0, 0, LW) + m('dark', mid('lung-smoky', 0, 0, LW))) + tag('clean air', 200, 520, 170) + tag('smoke', 600, 520, 150) + '<path d="M140 620H660" stroke="#8FA383" stroke-width="28" stroke-linecap="round"/>' + m('knob', KNOB) + words('many years', 400, 684, 27))) });

  /* ---------- the adults' glass ---------- */
  const GA = [470, 520], GB = [900, 214], GW = 92;
  add('glass-room', (g) => { const e = named(g), kid = BP.of(e.kid);
    return N(g, (a) => { const v = on01(a.away); put(e.glass, lerp(GA[0], GB[0], v), lerp(GA[1], GB[1], v) - 60 * Math.sin(Math.PI * v)); if (kid) kid.set({ head: a.shake || 0 }); }, { shake: (still) => (still ? [[{ shake: 8 }, 200]] : [[{ shake: 9 }, 200], [{ shake: -9 }, 280], [{ shake: 9 }, 280], [{ shake: 0 }, 200]]), putBack: () => stay([[{ away: 1 }, 1400]]) },
      { point: () => GA, PULLS: { glassAway: { from: 0, to: 1, goal: 0.8, at: (v) => [lerp(GA[0], GB[0], v), lerp(GA[1], GB[1], v) - 60 * Math.sin(Math.PI * v)], hang: [0.2, 1.3], set: (v) => ({ away: v }), after: async (K) => { keep(K, { away: 1 }); return K.to({ away: 1 }, 300); } } } }); }, true);
  const gh = tall('wine-glass', GW);
  A.addView('glassRoom', { box: [40, -40, 1100, 870], hits: {}, anchors: { head: [230, 290] }, draw: () => ready(wrap('glass-room', {}, floor(60, 790, 1060) + '<rect x="380" y="' + (GA[1] + gh / 2 - 4) + '" width="300" height="24" rx="8" fill="#D2B283"/><path d="M400 ' + (GA[1] + gh / 2 + 18) + 'h24v' + (790 - GA[1] - gh / 2 - 18) + 'h-24zM636 ' + (GA[1] + gh / 2 + 18) + 'h24v' + (790 - GA[1] - gh / 2 - 18) + 'h-24z" fill="#C09D6A"/><rect x="770" y="' + (GB[1] + gh / 2 - 4) + '" width="330" height="24" rx="8" fill="#D2B283"/><path d="M810 ' + (GB[1] + gh / 2 + 20) + 'v30h22zM1060 ' + (GB[1] + gh / 2 + 20) + 'v30h-22z" fill="#C09D6A"/>' + tag('for adults', 935, GB[1] + gh / 2 + 76, 190) + mid('wine-glass', 1030, GB[1], GW) + '<g data-m="kid" transform="' + kidT(220) + '">' + BP.svg('child') + '</g>' + m('glass', mid('wine-glass', 0, 0, GW)))) });

  /* ---------- a mouthful of cake at a party ---------- */
  if (C.cake) BP.THINGS.cake = { w: 104, at: 'handR', off: [6, -34] };

  /* ---------- answer pictures ---------- */
  const P = A.props = A.props || {};
  // my arm below the elbow, large enough to see that one is thinner
  const slim = (k) => { const id = M.id('slim'), h = 470, w = h * AW / AH; return [230, 290, '<clipPath id="' + id + '"><rect width="230" height="290"/></clipPath><g clip-path="url(#' + id + ')"><g transform="translate(115 ' + (284 - h) + ') scale(' + k + ' 1)">' + pic('side-arm', -w / 2, 0, w) + '</g></g>']; };
  P['arm-thin'] = slim(0.62); P['arm-thick'] = slim(1);
  const three = (on) => [250, 560, [['dancing', 0], ['bed', 1], ['foods-well', 2]].map(([n, i]) => { const y = 94 + i * 186, p = P[n], c = C[n], x = 125; return '<circle cx="' + x + '" cy="' + y + '" r="88" fill="' + (on.includes(i) ? '#FBF6EA' : 'none') + '" stroke="#CDBE9E" stroke-width="4"' + (on.includes(i) ? '' : ' stroke-dasharray="10 9"') + '/>' + (!on.includes(i) ? '' : c ? mid(n, x, y, Math.min(140, 142 * c.px[0] / c.px[1])) : '<svg x="' + (x - 62) + '" y="' + (y - 62 * p[1] / p[0]) + '" width="124" height="' + 124 * p[1] / p[0] + '" viewBox="0 0 ' + p[0] + ' ' + p[1] + '">' + p[2] + '</svg>'); }).join('')];
  P['week-all'] = three([0, 1, 2]); P['week-sleep'] = three([1]); P['week-food'] = three([2]);
  const hugOf = (list, w) => [w, 260, list.map(([n, x, h]) => pic(n, x - h * C[n].px[0] / C[n].px[1] / 2, 254 - h, h * C[n].px[0] / C[n].px[1])).join('')];
  P['tell-adult'] = hugOf([['person-child', 78, 170], ['person-adult', 186, 246]], 270); P['school-friend'] = hugOf([['person-child', 80, 170], ['person-child', 186, 176]], 270);
  P['gran-table'] = [420, 300, '<rect x="20" y="196" width="380" height="20" rx="6" fill="#D2B283"/><path d="M44 216h22v80h-22zM354 216h22v80h-22z" fill="#C09D6A"/>' + pic('medicine-bottle', 66, 34, 98) + mid('tablet', 244, 176, 76) + mid('tablet', 322, 180, 76)];
  P['sweet-bottle'] = [300, 330, pic('medicine-bottle', 10, 40, 160) + [['#D98A7B', 200, 270], ['#8FAE62', 246, 292], ['#E9B44C', 214, 306], ['#8FC0DC', 262, 254]].map(([c, x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="21" fill="' + c + '" stroke="#FFF8EA" stroke-width="4"/>').join('')];
  const moon = (h) => '<rect width="78" height="96" rx="10" fill="#FBF6EA" stroke="#CDBE9E" stroke-width="3"/><rect x="5" y="' + (92 - h) + '" width="68" height="' + h + '" rx="8" fill="#54688A"/><g transform="translate(39 ' + (92 - h / 2) + ') scale(' + (h > 50 ? 1 : 0.7) + ')">' + ZZ + '</g>';
  P['night-long'] = [78, 96, moon(84)]; P['night-short'] = [78, 96, moon(28)];
  const face = (n, y) => { const p = P[n]; return p ? '<svg x="640" y="' + y + '" width="150" height="150" viewBox="0 0 ' + p[0] + ' ' + p[1] + '">' + p[2] + '</svg>' : ''; };
  P['two-weeks'] = [800, 330, [28, 84].map((h, r) => Array.from({ length: 7 }, (_, i) => '<g transform="translate(' + (10 + i * 88) + ' ' + (34 + r * 170) + ')">' + moon(h) + '</g>').join('')).join('') + face('kid-tired', 6) + face('kid-energy', 176)];
  P['under-book'] = [260, 240, mid('vape', 150, 100, 60) + mid('book', 130, 160, 210)];
  P['too-cold'] = [240, 240, '<g stroke="#8FB9D2" stroke-width="11" stroke-linecap="round" fill="none">' + [0, 60, 120, 180, 240, 300].map((r) => '<path transform="rotate(' + r + ' 120 120)" d="M120 120V24M120 60l-22-20M120 60l22-20"/>').join('') + '</g>'];
  P['strange-drink'] = [260, 280, mid('cup', 130, 186, 150) + '<path d="M96 96q-20-22 0-42t0-40M136 90q-20-22 0-42t0-40M176 96q-20-22 0-42t0-40" fill="none" stroke="#A8A76B" stroke-width="8" stroke-linecap="round" opacity=".8"/>'];
})(window);
