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
   Two pictures are made here: 'me' (the grown-up, the same frame, taps and labels as 'front') and 'kid' (the child). */
(function (root) {
  'use strict';
  const ART = root.BodyPersonArt || {}, A = root.BodyArt;
  const SIDES = ['R', 'L'], ARM = ['upperArm', 'lowerArm', 'hand'], LEG = ['upperLeg', 'lowerLeg', 'foot'];
  const JOINT = { upperArm: 'arm', lowerArm: 'elbow', hand: 'wrist', upperLeg: 'hip', lowerLeg: 'knee', foot: 'ankle' };
  const PARENT = { upperArm: 'body', lowerArm: 'upperArm', hand: 'lowerArm', upperLeg: 'body', lowerLeg: 'upperLeg', foot: 'lowerLeg' };
  const calm = () => document.documentElement.dataset.calm === '1' || document.body.dataset.calm === 'true' || !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const order = (who) => {
    const both = (list) => SIDES.flatMap((s) => list.map((p) => p + s)), legs = both(LEG);
    return (who.under ? [...legs, 'body'] : ['body', ...legs]).concat('head', both(ARM));
  };
  const img = (o, src, pad, cls) => '<image' + (cls ? ' class="' + cls + '"' : '') + ' href="' + src + '" x="' + (o.x - pad) + '" y="' + (o.y - pad) + '" width="' + (o.w + 2 * pad) + '" height="' + (o.h + 2 * pad) + '" preserveAspectRatio="none"/>';

  function svg(name, layers) {
    const who = ART[name], list = order(who), on = layers || ['skin'];
    const drawn = (p) => on.map((l) => { const W = l === 'skin' ? who : ART[l]; return W ? '<g data-layer="' + l + '">' + img(W.parts[p], W.parts[p].src, 0) + '</g>' : ''; }).join('');
    return '<g class="person" data-person="' + name + '"><g>' + list.map((p) => '<g data-shade="' + p + '">' + img(who.parts[p], who.parts[p].shade, who.pad) + '</g>').join('') + '</g>' +
      list.map((p) => '<g data-piece="' + p + '">' + drawn(p) + (who.parts[p].edge ? img(who.parts[p], who.parts[p].edge, 0, 'person-edge').replace('<image', '<image opacity="0"') : '') + '</g>').join('') + '</g>';
  }

  /* ---------- where every piece is, from the numbers ---------- */
  const times = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  function turn(deg, c, sy) {
    const r = deg * Math.PI / 180, a = Math.cos(r), b = Math.sin(r), k = sy || 1;
    return [a, b, -b * k, a * k, c[0] - a * c[0] + b * k * c[1], c[1] - b * c[0] - a * k * c[1]];
  }
  const through = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  function places(who, a) {
    const T = { body: [1, 0, 0, 1, a.x || 0, a.y || 0] }, P = who.parts, nod = a.nod || 0;
    T.head = times(T.body, times([1, 0, 0, 1, 0, who.box[3] * 0.008 * nod], turn(a.head || 0, P.head.at, 1 - 0.05 * nod)));
    SIDES.forEach((s) => [...ARM, ...LEG].forEach((p) => {
      const parent = PARENT[p] === 'body' ? 'body' : PARENT[p] + s;
      T[p + s] = times(T[parent], turn((s === 'R' ? 1 : -1) * (a[JOINT[p] + s] || 0), P[p + s].at));
    }));
    return T;
  }
  // points of the person to hold or look at: [piece, x, y] as parts of that piece's own picture
  const POINTS = { headTop: ['head', 0.5, 0.12], handR: ['handR', 0.45, 0.55], handL: ['handL', 0.55, 0.55], footR: ['footR', 0.42, 0.62], footL: ['footL', 0.58, 0.62], elbowR: ['lowerArmR'], elbowL: ['lowerArmL'], kneeR: ['lowerLegR'], kneeL: ['lowerLegL'], tummy: ['body', 0.5, 0.6] };

  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const back = (t) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);   // a little past, then home
  function control(g) {
    const who = ART[g.dataset.person], a = {}, piece = {}, shade = {}; let run = 0;
    g.querySelectorAll('[data-piece]').forEach((e) => { piece[e.dataset.piece] = e; });
    g.querySelectorAll('[data-shade]').forEach((e) => { shade[e.dataset.shade] = e; });
    const edge = {}; Object.keys(piece).forEach((p) => { edge[p] = piece[p].querySelector('.person-edge'); });
    function draw() {
      const T = places(who, a);
      for (const p in piece) {
        const m = 'matrix(' + T[p].map((v) => v.toFixed(4)).join(' ') + ')';
        piece[p].setAttribute('transform', m); shade[p].setAttribute('transform', m);
        if (!edge[p]) continue;
        const bent = p === 'head' ? Math.abs(a.head || 0) + 4 * (a.nod || 0) : Math.abs(a[JOINT[p.slice(0, -1)] + p.slice(-1)] || 0);
        edge[p].setAttribute('opacity', Math.min(1, bent / 9).toFixed(2));
      }
    }
    const C = { a, who: g.dataset.person,
      set(o) { run++; Object.assign(a, o); draw(); },
      to(o, ms, ez) {
        const my = ++run, from = {}; for (const k in o) from[k] = a[k] || 0;
        if (calm()) { ms = Math.min(ms, 220); ez = ease; }
        return new Promise((res) => {
          const t0 = performance.now();
          const step = (now) => {
            if (my !== run || !g.isConnected) return res(false);
            const t = Math.max(0, Math.min(1, (now - t0) / ms)), k = (ez || ease)(t);
            for (const n in o) a[n] = from[n] + (o[n] - from[n]) * k;
            draw();
            if (t < 1) requestAnimationFrame(step); else res(true);
          };
          requestAnimationFrame(step);
        });
      },
      rest(ms, ez) { const o = {}; for (const k in a) if (a[k]) o[k] = 0; return Object.keys(o).length ? C.to(o, ms || 450, ez) : Promise.resolve(true); },
      async play(name) {
        const M = MOVES[name], still = calm();
        if (!M) return true;
        for (const [o, ms, ez, sound] of M(still)) { if (sound && root.BodySounds) BodySounds.play(sound); if (!await C.to(o, ms, ez)) return false; }
        if (still) { const my = run; await new Promise((r) => setTimeout(r, 900)); if (my !== run) return false; }   // calm: one quick change, held long enough to see
        return C.rest(420);
      },
      // where a point of the person is, in the picture's units (o: with these numbers instead of the ones now)
      point(name, o) {
        const q = POINTS[name], b = who.parts[q[0]], p = q.length > 1 ? [b.x + b.w * q[1], b.y + b.h * q[2]] : b.at;
        return through(places(who, o ? Object.assign({}, a, o) : a)[q[0]], p);
      },
      layer(name, k) { g.querySelectorAll('[data-layer="' + name + '"]').forEach((e) => e.setAttribute('opacity', k)); },
    };
    return C;
  }
  function of(el) {
    const g = el && (el.matches && el.matches('.person') ? el : el.querySelector('.person'));
    return g ? g.bodyPerson || (g.bodyPerson = control(g)) : null;
  }

  // each step: [the numbers, how long, how it eases, a sound as it starts]. In calm mode (still) nothing goes to and fro.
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
    stamp: (still) => (still ? [[{ hipR: 20, kneeR: 34 }, 200, ease, 'stamp']] : [[{ hipR: 20, kneeR: 34, ankleR: -10 }, 460], [{ hipR: 0, kneeR: 0, ankleR: 0 }, 150, ease], [{ y: 3 }, 60, ease, 'stamp'], [{ y: 0 }, 160]]),
  };
  /* What he can pull. set(v): the numbers when he has pulled this far; point: the place he holds; goal: far enough (generous);
     after: what happens when he lets go. */
  const PULLS = {
    armUp: { from: 0, to: 128, goal: 62, point: 'handR', set: (v) => ({ armR: v }), hang: [-0.4, 1.1] },
    headTip: { from: -26, to: 26, goal: 11, start: 0, point: 'headTop', set: (v) => ({ head: v }), hang: [-1.1, -0.2], after: (P) => P.rest(700) },
    footOut: { from: 0, to: 36, goal: 13, point: 'footR', set: (v) => ({ hipR: v }), hang: [-1, -1.2], after: async (P) => await P.to({ hipR: 0 }, 260, (t) => t * t) && (root.BodySounds && BodySounds.play('stamp'), P.to({ y: 3 }, 60)) && P.to({ y: 0 }, 160) },
  };

  /* ---------- the two pictures ---------- */
  if (A && ART.body) A.addView('me', { box: A.box('front'), hits: A.hits('front'), anchors: Object.fromEntries(Object.keys(A.hits('front')).map((id) => [id, A.anchor('front', id)]).filter((x) => x[1])), draw: (T, o) => svg('body', o.layers) });
  if (A && ART.child) {
    const flip = (p) => p.map(([x, y]) => [164 - x, y]), poly = (p) => [{ p }, { p: flip(p) }];
    A.addView('kid', { box: [-10, -8, 184, 380], draw: () => svg('child'),
      hits: {
        head: [{ p: [[82, 0], [106, 12], [110, 36], [116, 44], [106, 58], [94, 74], [82, 77], [70, 74], [58, 58], [48, 44], [54, 36], [58, 12]] }],
        arm: poly([[50, 86], [36, 90], [26, 126], [22, 160], [18, 186], [34, 190], [46, 160], [48, 128], [50, 110]]),
        hand: poly([[18, 186], [2, 206], [8, 224], [20, 230], [32, 218], [34, 190]]),
        tummy: [{ p: [[52, 134], [112, 134], [115, 190], [49, 190]] }],
        leg: poly([[46, 196], [81, 212], [79, 262], [76, 300], [74, 328], [57, 328], [50, 290], [43, 240]]),
        foot: poly([[57, 328], [74, 328], [76, 342], [66, 360], [42, 360], [42, 350]]),
      },
      anchors: { head: [82, 12], arm: [36, 132], hand: [22, 206], tummy: [82, 162], leg: [64, 270], foot: [58, 348] } });
  }
  root.BodyPerson = { svg, of, MOVES, PULLS, back };
})(window);
