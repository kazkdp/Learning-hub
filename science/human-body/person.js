/* My Body – the moving paper person (person.js). A person is 14 paper pieces joined at the neck, shoulders, elbows, wrists, hips,
   knees and ankles (art-brief/cut-person.py cuts them; person-art.js says where they are).

   One small set of numbers is the truth, and every piece is drawn from it:
     head (degrees, + to the right of the page), nod (0 to 1)
     armR, armL, elbowR, wristR, hipR, kneeR, ankleR and so on (degrees; 0 is standing still, + goes out to the side and up)
     x, y (the whole person, in the picture's own units)
   R and L are the person's OWN right and left: their right is on the left of the page.
   Standing still the pieces are exactly the painting; a cut edge and its shadow show only while that joint is bent.

     BodyPerson.svg(name, layers)   the pieces, as SVG for a picture with that person's box. layers: ['skin'], or with 'bones'
                                    and 'muscles' on top (the grown-up only)
     BodyPerson.of(root)            the person drawn inside root: { a, set(o), to(o, ms), rest(ms), play(move), point(name, o), layer(name, k) }
     BodyPerson.MOVES               small moves that play by themselves: nod, tip, lift, wave, pat, kick, stamp
     BodyPerson.PULLS               what a child can pull (theatre.js { pull }): which numbers follow his hand
   Pictures made here: 'me' (the grown-up, the same frame, taps and labels as 'front'), 'side' (the grown-up from the side, facing the
   right of the page), 'kid', 'babe', 'elder' (the same person as a child, a baby, an older person) and 'chairKid' (a child in a
   wheelchair, one still picture).
   From the side every number means "forwards": hipR 40 swings the near leg forwards, kneeR -40 bends it as a knee bends. R is near us.
   lean tips the body at the hips. Moves and pulls can be a function of the person, C: C.reach(hand, [x, y]) gives the arm's numbers that
   put a hand there, C.ground(numbers) adds the y that keeps the feet on the ground.
   Things (THINGS) are numbers too: { ball: 1 } shows the ball, { apple: 1 } puts an apple in the near hand. drink and energy (0 to 1)
   are the water going down and the warm light that spreads from the tummy.
   walk (from the side only): how many steps have been walked. The hips, knees, ankles and arms follow from it, a foot on the ground stays
   where it is, and prints (0 to 1) shows the footprints left behind. */
(function (root) {
  'use strict';
  const ART = root.BodyPersonArt || {}, A = root.BodyArt;
  const SIDES = ['R', 'L'], ARM = ['upperArm', 'lowerArm', 'hand'], LEG = ['upperLeg', 'lowerLeg', 'foot'];
  const JOINT = { upperArm: 'arm', lowerArm: 'elbow', hand: 'wrist', upperLeg: 'hip', lowerLeg: 'knee', foot: 'ankle' };
  const PARENT = { upperArm: 'body', lowerArm: 'upperArm', hand: 'lowerArm', upperLeg: 'root', lowerLeg: 'upperLeg', foot: 'lowerLeg' };
  const lessMotion = () => !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const order = (who) => {
    const both = (list) => SIDES.flatMap((s) => list.map((p) => p + s)), legs = both(LEG), of = (list, s) => list.map((p) => p + s);
    if (who.side) return [...of(ARM, 'L'), ...of(LEG, 'L'), 'head', 'body', ...of(LEG, 'R'), ...of(ARM, 'R')];
    return (who.under ? [...legs, 'body'] : ['body', ...legs]).concat('head', both(ARM));
  };
  const part = (who, p) => who.parts[p] || who.parts[p.slice(0, -1)];   // (from the side both arms and both legs are one picture)
  const img = (o, src, pad, cls) => '<image' + (cls ? ' class="' + cls + '"' : '') + ' href="' + src + '" x="' + (o.x - pad) + '" y="' + (o.y - pad) + '" width="' + (o.w + 2 * pad) + '" height="' + (o.h + 2 * pad) + '" preserveAspectRatio="none"/>';

  function svg(name, layers, set, soft) {
    const who = ART[name], list = order(who), on = layers || ['skin'];
    const drawn = (p) => on.map((l) => { const W = l === 'skin' ? who : ART[l]; return W ? '<g data-layer="' + l + '">' + img(part(W, p), part(W, p).src, 0) + '</g>' : ''; }).join('');
    const far = (p) => (who.side && p.endsWith('L') ? ' style="filter:brightness(.9)"' : '');
    return '<g class="person" data-person="' + name + '"' + (soft ? ' data-soft' : '') + (set ? " data-set='" + JSON.stringify(set) + "'" : '') + '><g data-things="back"></g><g>' + list.map((p) => '<g data-shade="' + p + '">' + img(part(who, p), part(who, p).shade, who.pad) + '</g>').join('') + '</g>' +
      list.map((p) => '<g data-piece="' + p + '"' + far(p) + '>' + drawn(p) + (part(who, p).edge ? img(part(who, p), part(who, p).edge, 0, 'person-edge').replace('<image', '<image opacity="0"') : '') + '</g>').join('') + '<g data-things="front"></g></g>';
  }

  /* ---------- where every piece is, from the numbers ---------- */
  const times = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  function turn(deg, c, sy) {
    const r = deg * Math.PI / 180, a = Math.cos(r), b = Math.sin(r), k = sy || 1;
    return [a, b, -b * k, a * k, c[0] - a * c[0] + b * k * c[1], c[1] - b * c[0] - a * k * c[1]];
  }
  const through = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  /* Walking: the hips go along, each foot is either on the ground or swinging to its next place, and the knees and ankles are worked out
     from that (two bones between the hip and the ankle). STEPS: when each foot swings, and where to, in steps. */
  const STEP = 126, STEPS = { R: [[0, 1.5], [2, 3.3]], L: [[1, 2.5], [3, 3.3]] };
  function gait(who, w) {
    const o = { walk: w }, hipX = w < 3 ? w : 3 + (Math.min(w, 4) - 3) * 0.3, along = Math.min(1, w / 0.3, Math.max(0, (4 - w) / 0.3)), R = Math.PI / 180;
    const hip = part(who, 'upperLegR').at, knee = part(who, 'lowerLegR').at, ankle = part(who, 'footR').at, t = [knee[0] - hip[0], knee[1] - hip[1]], s = [ankle[0] - knee[0], ankle[1] - knee[1]], l1 = Math.hypot(...t), l2 = Math.hypot(...s);
    o.x = hipX * STEP; o.y = 7 * along + 5 * along * Math.cos(2 * Math.PI * w);
    SIDES.forEach((S) => {
      let at = 0, pitch = 0, up = 0;   // where the foot is, in steps; toes up (+) or heel up (-); off the ground
      for (const [from, to] of STEPS[S]) {
        const k = w - from;
        if (k <= 0) { pitch = Math.min(pitch, -26 * Math.max(0, (hipX - at - 0.42) / 0.6)); break; }   // about to leave: the heel comes up
        if (k < 1) { const e = ease(k); pitch = k < 0.25 ? -26 - 12 * k * 4 : -38 + 54 * Math.min(1, (k - 0.25) / 0.6); up = Math.sin(Math.PI * k) * 30; at += (to - at) * e; if (from === 0) pitch = pitch * Math.min(1, k * 4); break; }
        at = to; pitch = k < 1.25 ? 16 * (1 - (k - 1) * 4) : 0;
      }
      // turning on the heel or on the ball of the foot lifts the ankle a little
      const p = pitch * R, lift = up + (pitch < 0 ? 74 * Math.sin(-p) : 22 * Math.sin(p)), fwd = pitch < 0 ? 74 * (1 - Math.cos(p)) + 40 * Math.sin(-p) * 0.4 : 0;
      const dx = ankle[0] - hip[0] + (at - hipX) * STEP + fwd, dy = ankle[1] - hip[1] - o.y - lift, d = Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.9995);
      const thigh = Math.atan2(dy, dx) - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), q = Math.atan2(dy, dx), shin = Math.atan2(d * Math.sin(q) - l1 * Math.sin(thigh), d * Math.cos(q) - l1 * Math.cos(thigh));
      const h = (Math.atan2(t[1], t[0]) - thigh) / R, n = (Math.atan2(s[1], s[0]) - shin) / R - h;
      o['hip' + S] = h; o['knee' + S] = n; o['ankle' + S] = pitch - h - n;
    });
    const swing = 24 * along * Math.sin(Math.PI * (w - 0.5)); o.armR = swing; o.armL = -swing; o.elbowR = 16 * along + Math.max(0, swing) * 0.5; o.elbowL = 16 * along + Math.max(0, -swing) * 0.5; o.lean = 2.5 * along;
    return o;
  }
  const walked = (who, a) => (a.walk && who.side ? Object.assign({}, a, gait(who, a.walk)) : a);
  function places(who, a) {
    a = walked(who, a);
    const root = [1, 0, 0, 1, a.x || 0, a.y || 0], nod = a.nod || 0, hip = part(who, 'upperLegR').at;
    const T = { root, body: a.lean ? times(root, turn(a.lean, hip)) : root };
    T.head = times(T.body, times([1, 0, 0, 1, 0, who.box[3] * 0.008 * nod], turn(a.head || 0, who.parts.head.at, 1 - 0.05 * nod)));
    SIDES.forEach((s) => [...ARM, ...LEG].forEach((p) => {
      const parent = PARENT[p] === 'body' || PARENT[p] === 'root' ? PARENT[p] : PARENT[p] + s;
      T[p + s] = times(T[parent], turn((who.side || s === 'L' ? -1 : 1) * (a[JOINT[p] + s] || 0), part(who, p + s).at));
    }));
    return T;
  }
  // points of the person to hold or look at: [piece, x, y] as parts of that piece's own picture
  const POINTS = { headTop: ['head', 0.5, 0.12], handR: ['handR', 0.45, 0.55], handL: ['handL', 0.55, 0.55], footR: ['footR', 0.42, 0.62], footL: ['footL', 0.58, 0.62], elbowR: ['lowerArmR'], elbowL: ['lowerArmL'], kneeR: ['lowerLegR'], kneeL: ['lowerLegL'], tummy: ['body', 0.5, 0.6], chest: ['body', 0.5, 0.3], mouth: ['head', 0.5, 0.63], ear: ['head', 0.06, 0.5] };
  const FROM_SIDE = { mouth: ['head', 0.93, 0.53], tummy: ['body', 0.6, 0.62], headTop: ['head', 0.5, 0.06], handR: ['handR', 0.45, 0.45], handL: ['handL', 0.45, 0.45], footR: ['footR', 0.6, 0.6] };
  const MOUTH = { child: ['head', 0.5, 0.77], baby: ['head', 0.5, 0.8], older: ['head', 0.5, 0.74] };

  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const back = (t) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);   // a little past, then home
  /* The things a person can hold or meet. w: how wide, in units of a grown-up; at: the piece it goes with (a hand: it is drawn under the
     fingers), or none: it stands on the page at x, y (+ the numbers ballX, ballY). back: behind the person. */
  const THINGS = {
    ball: { w: 92, x: 372, y: 846, own: true }, chair: { w: 330, x: 188, y: 690, back: true },
    apple: { w: 70, at: 'handR', off: [4, -14] }, cup: { w: 66, at: 'handR', off: [0, 0], side: [-22, -34] },
    glass: { src: 'glass-water', w: 74, at: 'handR', off: [0, 0], turns: true }, banana: { w: 98, at: 'handR', off: [2, -46] }, sandwich: { w: 104, at: 'handR', off: [6, -30] },
    mudR: { src: 'mud', w: 50, at: 'handR', off: [0, 0] }, mudL: { src: 'mud', w: 50, at: 'handL', off: [0, 0] },
    feather: { w: 104, x: 0, y: 0, front: true },   // (its place is featherX, featherY)
    friend: { src: 'person-child', w: 268, x: 250, y: 600 },
    bread: { w: 104, at: 'handR', off: [6, -30] }, egg: { w: 92, at: 'handR', off: [4, -28] }, orange: { w: 84, at: 'handR', off: [4, -26] }, tissue: { w: 132, at: 'handR', off: [14, -50], turns: true }, bin: { w: 170, x: 470, y: 790 },
  };
  /* More that can be drawn on a person, by other files (well.js): EXTRA.graze(k, tools) and so on. k is the number of that name; tools: what is
     needed to draw it (the pieces, where they are, and keep: an object of its own for this person). */
  const EXTRA = {};
  // a control: the numbers of one drawing (a), and draw() that makes the drawing true to them. face.js uses it too.
  function numbers(g, draw, moves, extra) {
    const a = {}; let run = 0;
    const C = Object.assign({ a, base: {},   // base: the numbers it goes back to (sitting on a chair, for one)
      set(o) { run++; Object.assign(a, o); draw(a); },
      to(o, ms, ez) {
        const my = ++run, from = {}; for (const k in o) from[k] = a[k] || 0;
        if (lessMotion()) { ms = Math.min(ms, 220); ez = ease; }
        return new Promise((res) => {
          const t0 = performance.now();
          const step = (now) => {
            if (my !== run || !g.isConnected) return res(false);
            const t = Math.max(0, Math.min(1, (now - t0) / ms)), k = (ez || ease)(t);
            for (const n in o) a[n] = from[n] + (o[n] - from[n]) * k;
            draw(a);
            if (t < 1) requestAnimationFrame(step); else res(true);
          };
          requestAnimationFrame(step);
        });
      },
      rest(ms, ez) { const o = {}; for (const k in Object.assign({}, a, C.base)) if ((a[k] || 0) !== (C.base[k] || 0)) o[k] = C.base[k] || 0; return Object.keys(o).length ? C.to(o, ms || 450, ez) : Promise.resolve(true); },
      async play(name) {
        const M = moves[name], still = lessMotion();
        if (!M) return true;
        const L = M(still, C);
        for (const [o, ms, ez, sound] of L) { if (sound && root.BodySounds) BodySounds.play(sound); if (!await C.to(o, ms, ez)) return false; }
        if (still) { const my = run; await new Promise((r) => setTimeout(r, 900)); if (my !== run) return false; }   // reduce motion: one quick change, held long enough to see
        const ok = L.stay ? true : await C.rest(C.home || 420);
        if (ok && C.settled) await C.settled();
        return ok;
      },
    }, extra);
    // a picture that starts in its own pose: data-set holds its numbers
    if (g.dataset.set) { C.base = JSON.parse(g.dataset.set); Object.assign(a, C.base); draw(a); }
    return C;
  }
  const NSVG = 'http://www.w3.org/2000/svg';
  const node = (tag, at, html) => { const e = document.createElementNS(NSVG, tag); for (const k in at) e.setAttribute(k, at[k]); if (html) e.innerHTML = html; return e; };
  function control(g) {
    const name = g.dataset.person, who = ART[name], piece = {}, shade = {}, edge = {}, things = {}, size = who.box[3] / 900;
    let soft = null;   // the same person as one whole painting that bends (soft.js): it follows the same numbers, and says where its points are
    g.querySelectorAll('[data-piece]').forEach((e) => { piece[e.dataset.piece] = e; edge[e.dataset.piece] = e.querySelector('.person-edge'); });
    g.querySelectorAll('[data-shade]').forEach((e) => { shade[e.dataset.shade] = e; });
    const matrix = (m) => 'matrix(' + m.map((v) => v.toFixed(4)).join(' ') + ')';
    function where(name, q) {
      const b = part(who, q[0]);
      return q.length > 1 ? [b.x + b.w * q[1], b.y + b.h * q[2]] : b.at;
    }
    const spotOf = (n) => (who.side && FROM_SIDE[n]) || (n === 'mouth' && MOUTH[name]) || POINTS[n];
    function thing(n, k, T, a) {
      const Q = THINGS[n]; let e = things[n];
      if (!e) {
        if (!k) return;
        const cut = (root.BodyCutouts || {})[Q.src || n]; if (!cut) return;
        const w = Q.w * size, h = w * cut.px[1] / cut.px[0];
        e = things[n] = node('g', {}, '<image href="' + cut.src + '" x="' + -w / 2 + '" y="' + -h / 2 + '" width="' + w + '" height="' + h + '"/>'); e.big = h;
        // in a hand it is under the fingers from the side, and on the open palm from the front; a friend stands inside the arms
        if (soft && n === 'friend') { e.setAttribute('data-layer', 'friend'); soft.hug(e.firstChild, Q.x, Q.y, w, h); }
        const before = Q.back ? null : n === 'friend' ? piece.upperArmR : Q.at && who.side ? piece[Q.at] : null;
        if (before) before.before(e); else g.querySelector('[data-things="' + (Q.back ? 'back' : 'front') + '"]').appendChild(e);
      }
      let x = n === 'ball' && !who.side ? who.parts.head.at[0] - 150 * size : Q.x * size + who.box[0] * (who.side ? 1 : 0), y = Q.y * size, r = 0;
      if (Q.at) { const m = T[Q.at], p = soft ? soft.current(Q.at) : through(m, where(n, spotOf(Q.at))); const off = (who.side && Q.side) || Q.off; x = p[0] + off[0] * size; y = p[1] + off[1] * size + (a[n + 'Y'] || 0); if (Q.turns) r = a[n + 'R'] || 0; } else { x += a[n + 'X'] || 0; y += a[n + 'Y'] || 0; r = a[n + 'R'] || 0; }
      e.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + r.toFixed(1) + ')'); e.setAttribute('opacity', Math.max(0, Math.min(1, k)));
      if (e.bite !== (a[n + 'Bite'] || 0)) {   // eaten from the top, a bite at a time
        e.bite = a[n + 'Bite'] || 0; const im = e.firstChild, w = Q.w * size, h = e.big, y0 = -h / 2 + h * e.bite;
        im.style.clipPath = ''; let c = e.querySelector('clipPath'); if (c) c.remove();
        if (e.bite) { const id = 'bite' + Math.random().toString(36).slice(2), u = w / 6; e.prepend(node('clipPath', { id }, '<path d="M' + -w / 2 + ' ' + y0 + [0, 1, 2, 3, 4, 5].map(() => 'q' + u / 2 + ' ' + u * 0.9 + ' ' + u + ' 0').join('') + 'V' + h / 2 + 'H' + -w / 2 + 'Z"/>')); im.setAttribute('clip-path', 'url(#' + id + ')'); }
      }
    }
    /* The warm light: a soft gold line inside each piece, from joint to joint; it reaches the tummy first and the hands and feet last. */
    let light = null, water = null; const extra = {};
    const NEXT = { upperArm: 'lowerArm', lowerArm: 'hand', upperLeg: 'lowerLeg', lowerLeg: 'foot' }, WHEN = { body: 0, upperArm: 0.3, upperLeg: 0.3, head: 0.45, lowerArm: 0.5, lowerLeg: 0.5, hand: 0.75, foot: 0.75 };
    function energy(k) {
      if (!light) {
        if (!k) return;
        light = Object.keys(piece).map((p) => {
          const base = p.replace(/[RL]$/, ''), b = part(who, p), s = p.slice(base.length), end = NEXT[base] ? part(who, NEXT[base] + s).at : [b.x + b.w / 2, b.y + b.h * 0.6], from = base === 'body' ? where('', spotOf('tummy')) : base === 'head' ? [b.x + b.w / 2, b.y + b.h * 0.7] : b.at;
          const to = base === 'body' ? where('', spotOf('chest')) : base === 'head' ? [b.x + b.w / 2, b.y + b.h * 0.35] : end, d = 'M' + from.join(' ') + 'L' + to.join(' ');
          const e = node('g', { opacity: 0, fill: 'none', stroke: '#F2A93B', 'stroke-linecap': 'round' }, [[58, 0.12], [44, 0.14], [30, 0.18], [16, 0.24]].map(([w, o]) => '<path d="' + d + '" stroke-width="' + w * size * (base === 'body' ? 1.7 : 1) + '" stroke-opacity="' + o + '"/>').join(''));
          piece[p].appendChild(e); return [WHEN[base], e];
        });
      }
      light.forEach(([t, e]) => e.setAttribute('opacity', Math.max(0, Math.min(1, (k - t) / 0.25)).toFixed(2)));
    }
    // the footprints he leaves, lying on the sand: each one shows when its foot has gone on
    let sand = null;
    function footprints(w) {
      if (!sand) {
        const P = (root.BodyCutouts || {}).footprint; if (!P || !who.side) return;
        const y = part(who, 'footR').y + part(who, 'footR').h - 6, x0 = part(who, 'footR').x + part(who, 'footR').w * 0.52, h = 116, long = h * 0.94;
        const all = [['R', 0, 0], ['L', 0, 1], ['R', 1.5, 2], ['L', 2.5, 3]].map(([s, at, gone]) => [gone, x0 + at * STEP, y + (s === 'R' ? 15 : 3)]);
        sand = node('g', {}, '<path d="M-150 ' + (y - 9) + 'q420 -16 860 -2 20 26 -6 40 -420 18 -850 2 -26 -16 -4 -40z" fill="#DEBF85"/>' +
          all.map(([, x, v]) => '<g opacity="0" transform="translate(' + x.toFixed(1) + ' ' + v.toFixed(1) + ') scale(1 .3) rotate(90)"><image href="' + P.src + '" x="' + -h / 2 * P.px[0] / P.px[1] + '" y="' + -long / 2 + '" width="' + h * P.px[0] / P.px[1] + '" height="' + long + '"/></g>').join(''));
        sand.gone = all.map((q) => q[0]); g.querySelector('[data-things="back"]').appendChild(sand);
      }
      [...sand.children].slice(1).forEach((e, i) => e.setAttribute('opacity', Math.max(0, Math.min(1, (w - sand.gone[i]) * 4)).toFixed(2)));
    }
    function drink(k, T) {
      if (!water) {
        if (!k) return;
        water = node('g', { fill: 'none', stroke: '#5E9DBB', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, '<path stroke-width="' + 15 * size + '" stroke-opacity=".4"/><path stroke-width="' + 7 * size + '"/><ellipse stroke="none" fill="#5E9DBB" fill-opacity=".75"/>');
        g.querySelector('[data-things="front"]').appendChild(water);
      }
      const m = through(T.head, where('', spotOf('mouth'))), n = through(T.body, who.parts.head.at), c = through(T.body, where('', spotOf('tummy'))), side = who.side ? 22 * size : 0;
      const d = 'M' + m.join(' ') + 'Q' + (n[0] + side) + ' ' + m[1] + ' ' + (n[0] + side) + ' ' + n[1] + 'L' + c.join(' '), [p, q, e] = water.children;
      [p, q].forEach((x) => { x.setAttribute('d', d); const L = x.getTotalLength(), v = Math.min(1, k / 0.75); x.setAttribute('stroke-dasharray', L + ' ' + L); x.setAttribute('stroke-dashoffset', L * (1 - v)); });
      const v = Math.max(0, (k - 0.6) / 0.4); e.setAttribute('cx', c[0]); e.setAttribute('cy', c[1]); e.setAttribute('rx', 34 * size * v); e.setAttribute('ry', 20 * size * v);
      water.setAttribute('opacity', k > 0.02 ? 1 : 0);
    }
    function draw(a) {
      a = walked(who, a);
      const T = places(who, a);
      for (const p in piece) {
        const m = matrix(T[p]);
        piece[p].setAttribute('transform', m); shade[p].setAttribute('transform', m);
        if (!edge[p]) continue;
        const bent = p === 'head' ? Math.abs(a.head || 0) + 4 * (a.nod || 0) : Math.abs(a[JOINT[p.slice(0, -1)] + p.slice(-1)] || 0);
        edge[p].setAttribute('opacity', Math.min(1, bent / 9).toFixed(2));
      }
      for (const n in THINGS) if (n in a || things[n]) thing(n, a[n] || 0, T, a);
      if ('energy' in a) energy(a.energy);
      if ('drink' in a) drink(a.drink, T);
      for (const n in EXTRA) if (n in a) EXTRA[n](a[n] || 0, { g, a, T, piece, who, size, part: (p) => part(who, p), node, keep: extra[n] = extra[n] || {} });
      if ('prints' in a) footprints(a.prints ? a.walk || 0 : 0);
      if (soft) soft.goal(a, () => {
        for (const n in things) if (THINGS[n].at && a[n]) thing(n, a[n], T, a);
      });
    }
    /* My skin feels it: soft rings go out from the place on it that is touched, and are gone. */
    function feel(x, y, r) {
      const e = node('circle', { cx: x, cy: y, r: (r || 40) * 0.5, fill: 'none', stroke: '#C98A5E', 'stroke-width': 5 * size, opacity: 0 }); g.querySelector('[data-things="front"]').before(e);
      const a = e.animate([{ opacity: 0.75, r: (r || 40) * 0.4 + 'px' }, { opacity: 0, r: (r || 40) * (lessMotion() ? 0.5 : 1.5) + 'px' }], { duration: 1100, easing: 'ease-out' }); a.onfinish = a.oncancel = () => e.remove();
    }
    let lastFelt = null;
    const known = {};
    if (root.BodySoft && g.hasAttribute('data-soft')) soft = BodySoft.join(g, name, (n) => { const q = spotOf(n); return { piece: q[0], at: where(n, q) }; });
    const C = numbers(g, draw, soft ? Object.assign({}, MOVES, BodySoft.MOVES) : MOVES, { who: name, side: !!who.side, home: soft ? 900 : 420, settled: soft ? soft.settled : null, PULLS: soft ? Object.assign({}, PULLS, BodySoft.PULLS) : undefined,
      // where a point of the person is, in the picture's units (o: with these numbers instead of the ones now)
      point(n, o) { if (soft) return soft.point(n, o ? Object.assign({}, C.a, o) : C.a); const q = spotOf(n); return through(places(who, o ? Object.assign({}, C.a, o) : C.a)[q[0]], where(n, q)); },
      // the arm's numbers that put a hand at a place: { armR, elbowR }. Tried in steps, so it always looks like an arm; o: with these numbers
      reach(hand, at, o) {
        const key = hand + at.map(Math.round) + JSON.stringify([o || 0, C.base]); if (known[key]) return known[key];
        const s = hand.slice(-1), base = Object.assign({ x: 0, y: 0, head: 0, lean: 0 }, C.base, o); let best = null, d = 1e9;
        const tryAt = (u, v) => { const p = C.point(hand, Object.assign({}, base, { ['arm' + s]: u, ['elbow' + s]: v })), k = Math.hypot(p[0] - at[0], p[1] - at[1]) + Math.abs(u) * (who.side ? 0.12 : 0.3) * size; if (k < d) { d = k; best = [u, v]; } };
        for (let u = who.side ? -30 : -35; u <= 150; u += 6) for (let v = who.side ? 0 : -165; v <= (who.side ? 155 : 165); v += 6) tryAt(u, v);
        const [u0, v0] = best; for (let u = u0 - 5; u <= u0 + 5; u++) for (let v = v0 - 5; v <= v0 + 5; v++) tryAt(u, v);
        return (known[key] = { ['arm' + s]: best[0], ['elbow' + s]: best[1] });
      },
      both(at, o) { const mid = 2 * who.parts.head.at[0]; return Object.assign({}, C.reach('handR', at, o), C.reach('handL', [mid - at[0], at[1]], o)); },
      mid: () => who.parts.head.at[0], size,
      ground(o) { const low = (q) => Math.max(...SIDES.map((s) => through(places(who, q)['lowerLeg' + s], part(who, 'foot' + s).at)[1])); return Object.assign({}, o, { y: low({}) - low(Object.assign({}, o, { y: 0 })) }); },
      feel(x, y, r) { if (lastFelt && Math.hypot(lastFelt[0] - x, lastFelt[1] - y) < 26 * size) return; lastFelt = [x, y]; feel(x, y, 52 * size); },   // where the feather goes (theatre.js { brush, own: 'feel' })
      touched: (n, r) => { const p = n === 'hand' ? C.point('handL') : A.anchor(soft ? 'meSoft' : 'me', n); feel(p[0], p[1], r || 60); },
      layer(n, k) { g.querySelectorAll('[data-layer="' + n + '"]').forEach((e) => e.setAttribute('opacity', k)); },
    });
    return C;
  }
  const more = [];   // other files' moving pictures (grow.js, breath.js): each a function that finds its own in a page
  function of(el) {
    if (el && el.querySelector && el.querySelector('.moving, .turner, .mender, .family, .album, .breather, .runner, .dry-face, .sleep-room, .sleep-baby, .germ-room')) return more.reduce((C, f) => C || f(el), null);   // a person inside another moving picture
    const g = el && (el.matches && el.matches('.person') ? el : el.querySelector('.person'));
    if (g) return g.bodyPerson || (g.bodyPerson = control(g));
    return (root.BodySense && BodySense.of(el)) || (root.BodyFace && BodyFace.of(el)) || (root.BodyWash && BodyWash.of(el)) || (root.BodyClose && BodyClose.of(el)) || more.reduce((C, f) => C || f(el), null);
  }

  // each step: [the numbers, how long, how it eases, a sound as it starts]. With the device's reduce motion on (still) nothing goes to and fro.
  const again = (still, n, list) => (still ? list.slice(0, 1) : Array.from({ length: n }, () => list).flat());
  const MOVES = {
    nod: (still) => again(still, 2, [[{ nod: 1 }, 260], [{ nod: 0 }, 260]]),
    tip: (still) => again(still, 2, [[{ head: 15 }, 380], [{ head: -15 }, 480]]),
    lift: () => [[{ armR: 104, armL: 104, elbowR: 14, elbowL: 14 }, 800], [{ armR: 106, armL: 106 }, 700]],
    hands: (still) => [[{ armR: 34, armL: 34, elbowR: 64, elbowL: 64 }, 600], ...again(still, 2, [[{ wristR: 14, wristL: 14 }, 220], [{ wristR: -10, wristL: -10 }, 260]])],
    wave: (still) => [[{ armR: 74, elbowR: 62 }, 600], ...again(still, 3, [[{ elbowR: 84, wristR: 10 }, 230], [{ elbowR: 52, wristR: -10 }, 260]])],
    pat: (still) => [[{ armR: 8, elbowR: -88, wristR: -8 }, 560], ...again(still, 3, [[{ elbowR: -76 }, 190], [{ elbowR: -88 }, 190]]), [{ elbowR: -88 }, 250]],
    kick: () => [[{ hipR: 32 }, 620], [{ hipR: 32 }, 350]],
    legs: (still) => (still ? [[{ hipR: 20 }, 400]] : [[{ hipR: 20 }, 380], [{ hipR: 0 }, 360], [{ hipL: 20 }, 380]]),
    // the hands start apart, meet, and part again
    clap: (still, C) => { const y = C.point('chest', {})[1] + 85 * C.size, n = C.mid(), out = C.both([n - 105 * C.size, y]), shut = C.both([n - 26 * C.size, y]);
      return [[out, 520], ...again(still, 3, [[shut, 170, ease, 'clap'], [out, 230]])]; },
    jump: (still, C) => { const low = C.ground(C.side ? { hipR: 52, hipL: 52, kneeR: -104, kneeL: -104, ankleR: 52, ankleL: 52, armR: -28, armL: -28, lean: 16 } : { hipR: 26, hipL: 26, kneeR: -50, kneeL: -50, ankleR: 24, ankleL: 24, armR: 12, armL: 12 });
      const flat = Object.fromEntries(Object.keys(low).map((k) => [k, 0])), up = Object.assign({}, flat, { y: -80 * C.size, armR: C.side ? 70 : 60, armL: C.side ? 70 : 60 });
      return still ? [[low, 220], [flat, 220]] : [[low, 420], [up, 330, (t) => 1 - (1 - t) * (1 - t)], [flat, 300, (t) => t * t], [{ y: 5 * C.size }, 70, ease, 'stamp'], [{ y: 0 }, 160]]; },
    // it comes to the mouth, and goes in a bite at a time
    eat: (still, C) => bring(still, C, 'apple'), munch: (still, C) => bring(still, C, 'sandwich'), banana: (still, C) => bring(still, C, 'banana'),
    sip: (still, C) => { const m = C.point('mouth', {}), to = C.reach('handR', [m[0] + (C.side ? 34 : -8) * C.size, m[1] + 14 * C.size]);
      return [[{ glass: 1 }, 260], [Object.assign({ glassR: C.side ? -20 : 12 }, to), 700], [{ glassR: C.side ? -62 : 50, drink: 1, head: C.side ? -8 : 0 }, 1300], [{ drink: 1 }, 700]]; },
    cup: (still, C) => { const c = C.point('chest', {}), up = C.reach('handR', [C.side ? c[0] + 150 * C.size : c[0] - 150 * C.size, c[1]]); return [[{ cup: 1 }, 280], [up, 700], [up, 700]]; },
    // the parts that bend (Year 1)
    elbows: (still, C) => again(still, 2, C.side ? [[{ elbowR: 138, armR: 14 }, 620], [{ elbowR: 0, armR: 0 }, 560]] : [[{ armR: 22, armL: 22, elbowR: 138, elbowL: 138 }, 620], [{ armR: 0, armL: 0, elbowR: 0, elbowL: 0 }, 560]]),
    knees: (still, C) => again(still, 2, C.side ? [[{ kneeR: -96, hipR: 6 }, 620], [{ kneeR: 0, hipR: 0 }, 560]] : [[C.ground({ hipR: 24, hipL: 24, kneeR: -47, kneeL: -47, ankleR: 23, ankleL: 23 }), 600], [{ hipR: 0, hipL: 0, kneeR: 0, kneeL: 0, ankleR: 0, ankleL: 0, y: 0 }, 520]]),
    // (never over the head: there the hand would go behind the bar at the top of the page)
    swing: (still, C) => (still ? [[{ armR: 100 }, 220]] : C.side ? [[{ armR: 100 }, 560], [{ armR: -45 }, 760], [{ armR: 100 }, 760], [{ armR: 0 }, 560]] : [[{ armR: 105 }, 700], [{ armR: 0 }, 620], [{ armR: 105 }, 700]]),
    // the cup comes to the mouth: only the elbow folds much
    cupUp: (still, C) => { const m = C.point('mouth', {}), to = C.reach('handR', [m[0] + (C.side ? 58 : -10) * C.size, m[1] + (C.side ? 48 : 34) * C.size]); return [[{ cup: 1 }, 280], [to, 900], [to, 900]]; },
    // round somebody: a child comes, and the arms go round them
    hug: (still, C) => { const y = C.point('tummy', {})[1] + 112 * C.size; return [[Object.assign({ friend: 1 }, C.both([C.mid() - 150 * C.size, y])), 600], [C.both([C.mid() - 46 * C.size, y]), 650], [C.both([C.mid() - 46 * C.size, y]), 900]]; },
    // the ball is there first; the leg swings back, then through it
    shoot: (still) => (still ? [[{ ball: 1, hipR: 40 }, 220], [{ ballX: 200 }, 220]] : [[{ ball: 1, hipR: -34, kneeR: -46, armR: 22, armL: -18 }, 520], [{ hipR: 26, kneeR: -8 }, 170, (t) => t * t], [{ hipR: 52, kneeR: 0, ballX: 60, ballR: 60 }, 110, (t) => t, 'stamp'], [{ ballX: 300, ballR: 330 }, 800, (t) => 1 - (1 - t) * (1 - t)]]),
    punt: (still) => [[{ ball: 1, hipR: -8, kneeR: -10 }, 420], [{ hipR: 30, kneeR: 0, ballX: -20 }, 200, ease, 'stamp'], [{ ballX: -170, ballR: -260 }, 700, (t) => 1 - (1 - t) * (1 - t)]],
    run: (still) => (still ? [[{ hipR: 44, kneeR: -60, hipL: -22, kneeL: -30, armR: -30, armL: 34, elbowR: 70, elbowL: 70, lean: 6 }, 300]] : again(still, 4, [stride(1), stride(-1)])),
    // sits down slowly, shoulders low, and stays there
    sit: (still, C) => { C.base = SIT(C); return Object.assign([[C.base, 1700]], { stay: true }); },
    tummy: (still, C) => { const p = C.point('tummy', {}), to = C.reach('handR', [p[0] + 6, p[1] + 4]); return [[to, 700], ...again(still, 2, [[{ nod: 0.6 }, 260], [{ nod: 0 }, 260]]), [to, 500]]; },
    muddy: () => Object.assign([[{ mudR: 1, mudL: 1 }, 10], [{ mudR: 1, mudL: 1, armR: 34, armL: 34, elbowR: 64, elbowL: 64 }, 700]], { stay: true }),
    glow: () => [[{ energy: 1 }, 1500], [{ energy: 1 }, 700]],
    perk: (still, C) => [[{ energy: 1 }, 1100], ...(C.side ? MOVES.run(still, C) : MOVES.jump(still, C))],
    // both arms and both legs, from side to side (the mended paper person)
    dance: (still) => again(still, 2, [[{ armR: 100, elbowR: 40, armL: 24, elbowL: 50, hipL: 20, head: -10 }, 420], [{ armR: 24, elbowR: 50, armL: 100, elbowL: 40, hipL: 0, hipR: 20, head: 10 }, 520], [{ hipR: 0 }, 260]]),
    armOnR: () => [[{ armR: 30 }, 260]], armOnL: () => [[{ armL: 30 }, 260]], legOnR: () => [[{ hipR: 16 }, 260]], legOnL: () => [[{ hipL: 16 }, 260]],
    handOnR: () => [[{ wristR: 22 }, 220], [{ wristR: -16 }, 260]], handOnL: () => [[{ wristL: 22 }, 220], [{ wristL: -16 }, 260]], footOnR: () => [[{ ankleR: 16 }, 260]], footOnL: () => [[{ ankleL: 16 }, 260]],
    // no, thank you
    no: (still) => again(still, 3, [[{ head: 9 }, 190], [{ head: -9 }, 260]]),
    // what the feather touches moves a little (Year 1, my skin)
    armFelt: (still, C) => felt(still, C, 'arm', { armL: 22, elbowL: 20 }), footFelt: (still, C) => felt(still, C, 'foot', { hipL: 12, kneeL: 16 }), tummyFelt: (still, C) => felt(still, C, 'tummy', { nod: 1 }), cheekFelt: (still, C) => felt(still, C, 'cheek', { head: -12 }),
    armMoves: () => [[{ armL: 22, elbowL: 20 }, 420], [{ armL: 22 }, 300]], footMoves: () => [[{ hipL: 12, kneeL: 16 }, 420], [{ hipL: 12 }, 300]], cheekMoves: () => [[{ head: -12 }, 420], [{ head: -12 }, 300]],
    // all of me: from my face down to my feet
    allFelt: (still, C) => { C.a.head = C.a.head || 0; const list = ['cheek', 'shoulder', 'arm', 'tummy', 'hand', 'leg', 'knee', 'foot']; list.forEach((n, i) => setTimeout(() => C.touched(n, 74), still ? 0 : i * 230)); return [[{ armR: 24, armL: 24 }, 700], [{ armR: 24, armL: 24 }, 1500]]; },
    stamp: (still) => (still ? [[{ hipR: 20, kneeR: 34 }, 200, ease, 'stamp']] : [[{ hipR: 20, kneeR: 34, ankleR: -10 }, 460], [{ hipR: 0, kneeR: 0, ankleR: 0 }, 150, ease], [{ y: 3 }, 60, ease, 'stamp'], [{ y: 0 }, 160]]),
  };
  function felt(still, C, n, o) {
    const p = A.anchor('me', n), at = { featherX: p[0] + 26, featherY: p[1] };
    [0, 420, 840].forEach((t) => setTimeout(() => C.touched(n), t));
    return [[Object.assign({ feather: 1 }, at), 240], [Object.assign({}, at, { featherX: p[0] - 4 }, o), 420], [Object.assign({}, at, o), 460], [Object.assign({}, at, o), 300]];
  }
  const stride = (s) => { const [f, b] = s > 0 ? ['R', 'L'] : ['L', 'R']; return [{ ['hip' + f]: 46, ['knee' + f]: -62, ['hip' + b]: -20, ['knee' + b]: -34, ['arm' + f]: -32, ['arm' + b]: 36, elbowR: 74, elbowL: 74, lean: 7, y: -8 }, 260]; };
  function bring(still, C, what) {
    const m = C.point('mouth', {}), to = C.reach('handR', [m[0] + (C.side ? 26 : -6) * C.size, m[1] + (what === 'banana' ? 100 : what === 'sandwich' ? 50 : 34) * C.size]);
    return [[{ [what]: 1 }, 260], [to, 720], ...again(still, 2, [[{ nod: 1 }, 200], [{ nod: 0 }, 200]]), [{ [what + 'Bite']: 0.42 }, 60], [{ nod: 1 }, 200], [{ nod: 0 }, 260]];
  }
  const SIT = (C) => C.ground({ hipR: 88, kneeR: -88, hipL: 80, kneeL: -80, armR: 26, elbowR: 20, armL: 26, elbowL: 20, head: 14, chair: 1 });
  const mix = (from, to, k) => { const o = {}; for (const n in Object.assign({}, from, to)) o[n] = (from[n] || 0) + ((to[n] || 0) - (from[n] || 0)) * k; return o; };
  const jumpFrom = (C, v) => C.ground({ hipR: v, hipL: v, kneeR: -v * 1.92, kneeL: -v * 1.92, ankleR: v * 0.92, ankleL: v * 0.92, armR: v * 0.5, armL: v * 0.5 });
  // dancing: one number, from side to side. The hand he holds goes up or down, and everything else goes with it
  const danceAt = (v) => ({ armR: 55 + 50 * v, elbowR: 30, armL: 55 - 50 * v, elbowL: 30, hipR: Math.max(0, -v) * 20, hipL: Math.max(0, v) * 20, head: -9 * v });
  /* What he can pull. set(v): the numbers when he has pulled this far; point: the place he holds; goal: far enough (generous);
     after: what happens when he lets go (P, how far he pulled). A function gets the person, and the lesson's beat, first. */
  const PULLS = {
    armUp: { from: 0, to: 128, goal: 62, point: 'handR', set: (v) => ({ armR: v }), hang: [-0.4, 1.1] },
    headTip: { from: -26, to: 26, goal: 11, start: 0, point: 'headTop', set: (v) => ({ head: v }), hang: [-1.1, -0.2], after: (P) => P.rest(700) },
    footOut: { from: 0, to: 36, goal: 13, point: 'footR', set: (v) => ({ hipR: v }), hang: [-1, -1.2], after: async (P) => await P.to({ hipR: 0 }, 260, (t) => t * t) && (root.BodySounds && BodySounds.play('stamp'), P.to({ y: 3 }, 60)) && P.to({ y: 0 }, 160) },
    // the parts that bend, from the side: the hand to the shoulder, the heel back, the whole arm round
    bendArm: { from: 0, to: 146, goal: 82, point: 'handR', set: (v) => ({ elbowR: v, armR: v * 0.1 }), hang: [1.2, 0.2], after: async (P) => { await P.to({ elbowR: 140, armR: 14 }, 220); return P.to({ elbowR: 140 }, 500); } },
    bendLeg: { from: 0, to: 112, goal: 58, point: 'footR', set: (v) => ({ kneeR: -v, hipR: v * 0.06 }), hang: [-1, -0.6] },
    swingArm: { from: 0, to: 350, goal: 210, point: 'handR', set: (v) => ({ armR: v }), hang: [0.9, 0.4], after: async (P, v) => { await P.to({ armR: 360 }, 260 + (360 - v) * 3.5); P.set({ armR: 0 }); return true; } },
    // three steps along the sand: he pulls the person, and the feet do the walking
    walk: { from: 0, to: 3, goal: 2.6, point: 'tummy', set: (v) => ({ walk: v, prints: 1 }), hang: [1.2, 0.2], after: async (P, v) => { P.base = { walk: 4.3, prints: 1 }; return P.to({ walk: 4.3 }, 600 + (4 - v) * 450, (t) => t); } },
    // he moves my hand, and all of me dances with it
    dance: { from: -1, to: 1, start: 0, goal: 0.55, point: 'handR', set: (v) => danceAt(v), hang: [-1.1, 0], after: (P) => P.play('dance') },
    // from the side: the foot goes back, and the ball rolls as far as he pulled it
    kickBall: { from: 0, to: 60, goal: 22, point: 'footR', set: (v) => ({ ball: 1, hipR: -v * 0.7, kneeR: -v * 0.8, armR: v * 0.4, armL: -v * 0.3 }), hang: [-1, -1],
      after: async (P, v) => await P.to({ hipR: 24, kneeR: -8 }, 150, (t) => t * t) && (root.BodySounds && BodySounds.play('stamp'), P.to({ hipR: 44, kneeR: 0, ballX: 50, ballR: 40 }, 110, (t) => t)) && P.to({ hipR: 0, armR: 0, armL: 0, ballX: 60 + v * 8, ballR: 60 + v * 8 }, 700 + v * 14, (t) => 1 - (1 - t) * (1 - t)) },
    // both hands come together: he moves one, the other does the same
    handsIn: (C) => { const y = C.point('chest', {})[1] + 85 * C.size, n = C.mid(), out = C.both([n - 125 * C.size, y]), shut = C.both([n - 26 * C.size, y]);
      return { from: 0, to: 1, goal: 0.75, point: 'handR', set: (v) => mix(out, shut, v), hang: [-1.2, 0.4],
        after: async (P) => { await P.to(shut, 120); if (root.BodySounds) BodySounds.play('clap'); await P.to(mix(out, shut, 0.4), 220); await P.to(shut, 150); if (root.BodySounds) BodySounds.play('clap'); return P.to(shut, 500); } }; },
    // down, and let go: the lower he pulls, the higher the jump
    down: (C) => ({ from: 0, to: 34, goal: 13, point: 'tummy', set: (v) => jumpFrom(C, v), hang: [1.6, 0],
      after: async (P, v) => { const flat = Object.fromEntries(Object.keys(jumpFrom(P, v)).map((k) => [k, 0]));
        return await P.to(Object.assign({}, flat, { y: -(30 + v * 1.7) * P.size, armR: 60, armL: 60 }), 330, (t) => 1 - (1 - t) * (1 - t)) && await P.to(flat, 300, (t) => t * t) && (root.BodySounds && BodySounds.play('stamp'), P.to({ y: 4 }, 70)) && P.to({ y: 0 }, 160); } }),
    // the glass comes up and tips: the water goes down as far as he tips it, and the head comes up
    tipGlass: (C) => { const m = C.point('mouth', Object.assign({}, C.base, { head: 0 })), low = C.reach('handR', [m[0] + 90, m[1] + 210]), up = C.reach('handR', [m[0] + 34, m[1] + 14]), k = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
      return { from: 0, to: 1, goal: 0.85, point: 'handR', hang: [1.2, 0.4], set: (v) => Object.assign(mix(low, up, k(v, 0, 0.55)), { glass: 1, glassR: -62 * k(v, 0.5, 1), drink: k(v, 0.55, 1), head: 14 - 22 * k(v, 0.4, 1) }),
        at: (v) => { const p = C.point('handR', mix(low, up, k(v, 0, 0.55))); return [p[0] + 20, p[1] - 70 * k(v, 0.5, 1)]; },
        after: async (P) => { P.base = Object.assign({}, P.base, { head: 0 }); await P.to({ drink: 1 }, 700); return P.to(Object.assign({ glass: 0, glassR: 0, head: 0 }, { armR: P.base.armR, elbowR: P.base.elbowR }), 700); } }; },
    // one bite of the banana (bite: which one, of three): the warm light spreads a little further each time
    bite: (C, b) => { const n = b.bite || 1, m = C.point('mouth', {}), low = C.reach('handR', [m[0] + 100, m[1] + 200]), up = C.reach('handR', [m[0] + 26, m[1] + 118 - n * 20]);
      return { from: 0, to: 1, goal: 0.8, point: 'handR', hang: [1.2, 0.4], set: (v) => Object.assign(mix(low, up, v), { banana: 1, bananaBite: (n - 1) * 0.17, energy: (n - 1) * 0.34 }),
        after: async (P) => { await P.to(up, 140); await P.to({ bananaBite: n * 0.17 }, 80); await P.to({ nod: 1 }, 180); await P.to({ nod: 0 }, 220); await P.to({ energy: n * 0.34 }, 900); P.base = Object.assign({}, P.base, { energy: n * 0.34 });
          return n < 3 ? P.to(low, 420) : P.to({ banana: 0, armR: P.base.armR, elbowR: P.base.elbowR }, 500); } }; },
    // up off the chair, and then a run on the spot
    standUp: (C) => { const sat = Object.assign({}, C.base), up = Object.fromEntries(Object.keys(sat).map((k) => [k, k === 'chair' ? 1 : 0]));
      return { from: 0, to: 1, goal: 0.7, point: 'headTop', hang: [1.3, 0], set: (v) => { const o = mix(sat, up, v); delete o.y; return Object.assign(C.ground(o), { energy: 1 }); },
        after: async (P) => { P.base = {}; await P.to(Object.assign({}, up, { energy: 1 }), 300); await P.to({ chair: 0 }, 300); await P.play('run'); return true; } }; },
  };

  /* ---------- the two pictures ---------- */
  /* The same view with the person as one whole painting that bends (soft.js): its name with Soft at the end. The arms hang a little
     further out there, so the taps and names of the arm and the hand are turned out about the shoulder. */
  function softView(view, name, o) {
    const S = (root.BodySoftArt || {})[name], who = ART[name]; if (!S || !who) return;
    const sh = who.parts.upperArmR.at, mid = who.parts.head.at[0], ARMS = ['arm', 'hand', 'elbow', 'wrist', 'finger', 'thumb'];
    const outward = ([x, y]) => { const left = x > mid, p = through(turn(S.wider, sh), [left ? 2 * mid - x : x, y]); return [left ? 2 * mid - p[0] : p[0], p[1]]; };
    const each = (all, f) => Object.fromEntries(Object.entries(all).map(([id, v]) => [id, ARMS.includes(id) ? f(v) : v]));
    A.addView(view + 'Soft', { box: o.box, anchors: each(o.anchors, outward), draw: () => (o.under || '') + svg(name, null, null, true),
      hits: each(o.hits, (L) => L.map((q) => Object.assign({}, q, q.c ? { c: outward(q.c) } : { p: q.p.map(outward) }))) });
  }
  if (A && ART.body) {   // 'front', and its ears can be tapped too
    const hits = Object.assign({}, A.hits('front'), { ear: [{ c: [197, 91], r: 17 }, { c: [304, 91], r: 17 }] });
    const anchors = Object.fromEntries(Object.keys(hits).map((id) => [id, id === 'ear' ? [304, 91] : A.anchor('front', id)]).filter((x) => x[1]));
    anchors.cheek = [272, 112];
    A.addView('me', { box: A.box('front'), hits, anchors, draw: (T, o) => svg('body', o.layers) });
    softView('me', 'body', { box: A.box('front'), hits, anchors });
    const [x, y, w, h] = A.box('front');   // the same person with room to jump: the head stays on the page
    A.addView('meRoom', { box: [x, y - 100, w, h + 100], hits, anchors, draw: () => svg('body') });
    softView('meRoom', 'body', { box: [x, y - 100, w, h + 100], hits, anchors });
    // the feather is on one place (my skin, Year 1)
    [['meFeather', 'arm', 20, 0], ['footFeather', 'foot', 26, -30], ['tummyFeather', 'tummy', 150, 10]].forEach(([v, n, dx, dy]) => {
      const [x, y] = A.anchor('meSoft', n), set = { feather: 1, featherX: x + dx, featherY: y + dy };
      A.addView(v, { box: A.box('front'), hits: A.hits('meSoft'), anchors: Object.fromEntries(Object.keys(anchors).map((id) => [id, A.anchor('meSoft', id)])),
        draw: () => '<g data-bright="' + (set.featherX - 30) + ' ' + (set.featherY - 70) + ' 90 100">' + svg('body', null, set, true) + '</g>' });
    });
  }
  /* The figure as a card that turns over (Year 2, front and back): turn is 0 (my front) to 1 (my back). The card narrows to its edge,
     and its other side opens out. */
  const BACK = (root.BodyPlates || {}).back;
  if (A && ART.body && BACK) {
    const b = A.box('front'), m = b[0] + b[2] / 2;
    const turned = (set) => '<g class="turner" data-set=\'' + JSON.stringify(set || {}) + "'><g data-side=\"front\">" + svg('body') + '</g><g data-side="back"><image href="' + BACK.src + '" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" preserveAspectRatio="none"/></g><rect data-side="edge" x="' + (m - 3) + '" y="30" width="6" height="850" rx="3" fill="#E9D3B6"/></g>';
    const at = (v) => [m + 172 * Math.cos(Math.PI * v), 500 + 46 * Math.sin(Math.PI * v)];
    const flip = (from, to) => ({ from, to, goal: 0.62, point: 'edge', hang: [0.9, 0.5], at, set: (v) => ({ turn: v }), after: async (P) => { P.base = { turn: to }; return P.to({ turn: to }, 420); } });
    const turnControl = (g) => {
      const e = {}; g.querySelectorAll('[data-side]').forEach((x) => { e[x.dataset.side] = x; });
      return numbers(g, (a) => {
        const k = Math.cos(Math.PI * (a.turn || 0)), w = Math.max(0.012, Math.abs(k)), t = 'translate(' + m * (1 - w) + ' 0) scale(' + w.toFixed(4) + ' 1)';
        ['front', 'back'].forEach((n) => { e[n].setAttribute('display', (n === 'front') === k >= 0 ? '' : 'none'); e[n].setAttribute('transform', t); });
        e.edge.setAttribute('opacity', w < 0.05 ? 1 : 0);
      }, { toBack: () => Object.assign([[{ turn: 1 }, 900]], { stay: true }) }, { PULLS: { turnRound: flip(0, 1), turnFront: flip(1, 0) }, point: () => at(0) });
    };
    A.addView('meTurn', { box: b, draw: () => turned(), hits: A.hits('front'), anchors: { head: [288, 40] } });
    more.push((el) => { const g = el && (el.matches && el.matches('.turner') ? el : el.querySelector('.turner')); return g ? g.bodyTurn || (g.bodyTurn = turnControl(g)) : null; });
  }
  /* Taps on people of other ages: [left, top, width, height] of the picture's parts are too rough, so each has its own outlines, on the
     side at the left of the page; the other side is the mirror image. m: twice the middle. */
  const pairs = (m, L) => Object.fromEntries(Object.entries(L).map(([id, p]) => [id, p.c ? [{ c: p.c, r: p.r }, { c: [m - p.c[0], p.c[1]], r: p.r }] : [{ p }, { p: p.map(([x, y]) => [m - x, y]) }]]));
  const one = (p) => [{ p }];
  const VIEWS = {
    kid: { art: 'child', box: [-14, -10, 217, 440], m: 187.8, hits: { arm: [[40, 88], [58, 104], [57, 146], [46, 182], [36, 210], [18, 208], [22, 176], [28, 142], [24, 134]], hand: { c: [16, 234], r: 23 }, leg: [[50, 226], [90, 226], [86, 268], [80, 330], [74, 376], [56, 376], [54, 330], [54, 290], [50, 262]], foot: { c: [58, 402], r: 21 }, shoulder: { c: [50, 106], r: 17 }, elbow: { c: [38, 166], r: 17 }, knee: { c: [69, 302], r: 19 } },
      own: { neck: [{ c: [94, 86], r: 14 }], chest: [{ c: [94, 120], r: 22 }], head: one([[94, 0], [120, 14], [128, 46], [118, 76], [94, 84], [70, 76], [60, 46], [68, 14]]), tummy: one([[60, 140], [128, 140], [131, 200], [57, 200]]) },
      at: { head: [94, 22], arm: [34, 160], hand: [18, 228], tummy: [94, 172], leg: [66, 320], foot: [58, 402], neck: [94, 86], shoulder: [50, 106], elbow: [38, 166], knee: [69, 302], chest: [104, 122] } },
    babe: { art: 'baby', box: [-30, -24, 320, 468], m: 259.8, hits: { arm: [[74, 124], [84, 150], [76, 176], [48, 206], [30, 194], [50, 160], [58, 146]], hand: { c: [22, 220], r: 26 }, leg: [[60, 276], [108, 292], [98, 326], [84, 368], [56, 372], [52, 324]], foot: { c: [58, 396], r: 25 } },
      own: { head: one([[130, 0], [168, 14], [184, 60], [170, 108], [130, 118], [90, 108], [76, 60], [92, 14]]), tummy: one([[82, 160], [178, 160], [182, 220], [78, 220]]) },
      at: { head: [130, 24], arm: [58, 176], hand: [24, 216], tummy: [130, 190], leg: [74, 330], foot: [58, 396] },
      under: '<rect x="-22" y="-14" width="304" height="450" rx="34" fill="#C9D3BC"/><rect x="-12" y="-4" width="284" height="430" rx="27" fill="none" stroke="#F4EEDD" stroke-width="3" stroke-dasharray="9 8"/>' },   // a soft mat: the baby lies on it, seen from above
    elder: { art: 'older', box: [-12, -10, 221, 440], m: 196.2, hits: { arm: [[42, 88], [60, 104], [58, 150], [46, 184], [36, 210], [18, 208], [22, 176], [28, 142], [24, 134]], hand: { c: [18, 234], r: 23 }, leg: [[52, 226], [94, 226], [88, 268], [82, 330], [78, 376], [60, 376], [56, 330], [56, 290], [52, 262]], foot: { c: [62, 402], r: 21 } },
      own: { head: one([[98, 0], [122, 14], [130, 42], [120, 72], [98, 80], [76, 72], [66, 42], [74, 14]]), tummy: one([[62, 140], [134, 140], [137, 200], [59, 200]]) },
      at: { head: [98, 20], arm: [36, 160], hand: [20, 228], tummy: [98, 172], leg: [68, 320], foot: [62, 402] } },
  };
  VIEWS.kidRoom = Object.assign({}, VIEWS.kid, { box: [-14, -58, 217, 488] });   // with room to jump
  if (A) for (const [v, o] of Object.entries(VIEWS)) if (ART[o.art]) {
    const hits = Object.assign(pairs(o.m, o.hits), o.own);
    A.addView(v, { box: o.box, draw: () => (o.under || '') + svg(o.art), hits, anchors: o.at }); softView(v, o.art, { box: o.box, under: o.under, hits, anchors: o.at });
  }
  if (A && ART.side) {
    A.addView('side', { box: [-60, 0, 560, 900], draw: () => svg('side'),
      hits: {
        head: one([[215, 8], [262, 22], [282, 70], [296, 104], [282, 150], [240, 152], [180, 130], [158, 74], [176, 24]]),
        mouth: [{ c: [288, 122], r: 14 }], ear: [{ c: [212, 90], r: 19 }],
        arm: one([[172, 206], [204, 192], [222, 222], [212, 300], [210, 420], [206, 462], [180, 462], [174, 370], [168, 290]]), hand: [{ c: [196, 498], r: 40 }],
        leg: one([[158, 448], [252, 448], [246, 570], [234, 660], [214, 780], [212, 836], [172, 836], [158, 730], [164, 620]]), foot: one([[160, 838], [214, 832], [282, 880], [276, 902], [160, 902]]),
        tummy: one([[214, 320], [256, 320], [258, 400], [214, 400]]),
        neck: [{ c: [214, 172], r: 26 }], shoulder: [{ c: [198, 218], r: 32 }], elbow: [{ c: [190, 345], r: 31 }], knee: [{ c: [208, 640], r: 36 }],
      },
      anchors: { head: [222, 30], mouth: [288, 122], ear: [212, 90], arm: [192, 320], hand: [196, 498], leg: [204, 640], foot: [230, 876], tummy: [246, 360], neck: [214, 172], shoulder: [198, 218], elbow: [190, 345], knee: [212, 640] } });
  }
  if (A && ART.side) {
    // the same picture, sitting on the chair, tired (the questions about food and water)
    const probe = document.createElementNS(NSVG, 'g'); probe.innerHTML = svg('side'); const seat = SIT(control(probe.firstChild));
    A.addView('seated', { box: [-60, 0, 560, 900], draw: () => svg('side', null, seat), hits: {}, anchors: {} });
    // two answer cards, the same person in both: still hungry (sitting, a hand on the tummy) and full of energy (running, with the warm light)
    const card = (set, at) => { const g = document.createElementNS(NSVG, 'g'); g.innerHTML = svg('side'); const P = control(g.firstChild); P.set(set(P)); return [700, 700, '<g transform="' + at + '">' + g.innerHTML + '</g>']; };
    A.props = A.props || {};
    A.props['still-hungry'] = card((P) => { P.base = seat; const p = P.point('tummy', seat); return Object.assign({}, seat, P.reach('handR', [p[0] + 6, p[1] + 4])); }, 'translate(150 -215)');
    A.props['full-of-energy'] = card(() => Object.assign({ energy: 1 }, stride(1)[0]), 'translate(175 12) scale(.75)');
  }
  // three people together: an older person, me, and a baby on a mat. hand, handElder and handBabe are the hands on the page's left
  if (A && ART.baby && ART.older) {
    // (soft: the same three as whole paintings that bend, soft.js)
    const three = (soft) => {
      const G = { elder: [0, 8, 2.1], me: [soft ? 450 : 420, 0, 1], babe: [soft ? 960 : 905, 356, 1.17] }, at = (who, p) => [G[who][0] + p[0] * G[who][2], G[who][1] + p[1] * G[who][2]];
      const handOf = (w, p) => at(w, soft ? A.hits(w + 'Soft').hand.map((h) => h.c).reduce((a, b) => a[0] < b[0] ? a : b) : p);
      const spot = { hand: handOf('me', [500 - A.anchor('front', 'hand')[0], A.anchor('front', 'hand')[1]]), handElder: handOf('elder', [20, 230]), handBabe: handOf('babe', [24, 218]) };
      A.addView(soft ? 'threeSoft' : 'three', { box: [-20, 0, soft ? 1320 : 1240, 916], draw: () => Object.keys(G).map((w) => '<g data-who="' + w + '" transform="translate(' + G[w][0] + ' ' + G[w][1] + ') scale(' + G[w][2] + ')">' + (w === 'babe' ? VIEWS.babe.under : '') + svg({ me: 'body', elder: 'older', babe: 'baby' }[w], null, null, soft) + '</g>').join(''),
        hits: { hand: [{ c: spot.hand, r: 46 }], handElder: [{ c: spot.handElder, r: 46 }], handBabe: [{ c: spot.handBabe, r: 38 }] }, anchors: Object.assign({ head: at('me', [250, 40]) }, spot) });
    };
    three(false); if (['body', 'older', 'baby'].every((n) => (root.BodySoftArt || {})[n])) three(true);
  }
  // a child who uses a wheelchair: one still picture
  const chair = (root.BodyCutouts || {})['person-chair'];
  if (A && chair) A.addView('chairKid', { box: [-10, -10, 261.2, 440], draw: () => '<image href="' + chair.src + '" x="0" y="0" width="241.2" height="420"/>',
    hits: Object.assign(pairs(238.8, { arm: [[56, 122], [78, 146], [56, 176], [34, 204], [22, 200], [30, 178], [50, 150]], hand: { c: [21, 214], r: 21 }, leg: [[74, 240], [106, 240], [104, 346], [82, 346], [76, 290]], foot: { c: [93, 364], r: 19 } }),
      { head: one([[120, 0], [152, 14], [160, 50], [146, 82], [120, 93], [94, 82], [80, 50], [88, 14]]), tummy: one([[80, 150], [160, 150], [160, 206], [80, 206]]) }),
    anchors: { head: [120, 20], arm: [40, 180], hand: [21, 212], leg: [90, 290], foot: [93, 364], tummy: [120, 180] } });
  root.BodyPerson = { svg, of, EXTRA, mix, SIT, places, order, more, numbers, lessMotion, MOVES, PULLS, THINGS, back, ARTS: { me: 'body', side: 'side', kid: 'child', babe: 'baby', elder: 'older' } };
})(window);
