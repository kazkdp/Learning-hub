/* My Body – the paper person with loose arms, hands, legs and feet (mend.js), for the game "Mend the paper person" (Year 2).
   The pieces are the person's own (person.js); here they can lie on a mat beside the person and click on at their joint.
     BodyMend.SLOTS          armR, armL, legR, legL, handR, handL, footR, footL: { kind, pieces, needs (what must be on first) }
     BodyMend.of(root)       { off(ids), on(id), isOn(id), joint(id), middle(id), rings(ids), loose(id, where), … } and everything person.js can do
   Pictures: 'mendMe' (the grown-up), 'mendKid' (the child), 'mendStart' (the scene: one arm lies on the mat). The game itself is in games.js. */
(function (root) {
  'use strict';
  const A = root.BodyArt, ART = root.BodyPersonArt || {}, BP = root.BodyPerson;
  if (!A || !BP || !ART.child) return;
  const SLOTS = {};
  ['R', 'L'].forEach((s) => {
    SLOTS['arm' + s] = { kind: 'arm', pieces: ['upperArm' + s, 'lowerArm' + s] };
    SLOTS['leg' + s] = { kind: 'leg', pieces: ['upperLeg' + s, 'lowerLeg' + s] };
    SLOTS['hand' + s] = { kind: 'hand', pieces: ['hand' + s], needs: 'arm' + s };
    SLOTS['foot' + s] = { kind: 'foot', pieces: ['foot' + s], needs: 'leg' + s };
  });
  // where each kind lies on its mat, from the middle of the person, in a grown-up's units: [across, down]
  const LIES = { arm: [305, 300], leg: [440, 430], hand: [305, 545], foot: [305, 690] }, SIZE = (P) => P.box[3] / 900;
  const boxOf = (P, pieces) => { const b = pieces.map((p) => P.parts[p]), x = Math.min(...b.map((q) => q.x)), y = Math.min(...b.map((q) => q.y)); return [x, y, Math.max(...b.map((q) => q.x + q.w)) - x, Math.max(...b.map((q) => q.y + q.h)) - y]; };
  const NS = 'http://www.w3.org/2000/svg';

  function control(g) {
    const name = g.dataset.mend, P = ART[name], k = SIZE(P), mid = P.parts.head.at[0], person = g.querySelector('.person'), bits = g.querySelector('[data-m="loose"]'), ringsAt = g.querySelector('[data-m="rings"]');
    const inner = (() => { const h = document.createElementNS(NS, 'g'); person.before(h); h.appendChild(person); return BP.of(h); })();   // the person itself, moved by person.js
    const gone = {}, loose = {}, S = JSON.parse(JSON.stringify(SLOTS));
    const M = BP.numbers(g, (a) => { const o = Object.assign({}, a); delete o.go; inner.set(o); if (loose.armR && 'go' in a) { const f = M.lie('armR'), v = a.go; loose.armR.put([f[0] * (1 - v), f[1] * (1 - v)]); } }, BP.MOVES, {
      SLOTS: S, size: k, mid: () => mid, reach: inner.reach, both: inner.both, ground: inner.ground,
      point: (n, o) => (n === 'armR' ? M.held(o && 'go' in o ? o.go : M.a.go || 0) : inner.point(n, o)),
      // the hands stay on the arms and the feet on the legs (when only arms and legs are loose)
      whole() { ['R', 'L'].forEach((s) => { S['arm' + s].pieces.push('hand' + s); S['leg' + s].pieces.push('foot' + s); }); },
      isOn: (id) => !gone[id],
      off(ids) { ids.forEach((id) => { gone[id] = true; paint(id); }); },
      on(id) {
        delete gone[id]; paint(id);
        if (Object.keys(gone).length || BP.lessMotion()) return;
        // The pieces stay at their joints. Only the chest rises a little.
        const chest = person.querySelector('[data-piece="body"] [data-layer="skin"]');
        chest.style.transformBox = 'fill-box'; chest.style.transformOrigin = 'center bottom';
        chest.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.008, 1.006)' }],
          { duration: 2000, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
      },
      joint: (id) => P.parts[S[id].pieces[0]].at,
      middle: (id) => { const b = boxOf(P, S[id].pieces); return [b[0] + b[2] / 2, b[1] + b[3] / 2]; },
      // how far a piece is from its place when it lies on the mat (side: which mat)
      lie(id, side) { const at = LIES[S[id].kind], m = M.middle(id), s = (side || id.slice(-1)) === 'R' ? -1 : 1; return [mid + s * at[0] * k - m[0], at[1] * k + P.box[1] - m[1]]; },
      held(v) { const f = M.lie('armR'), m = M.middle('armR'); return [m[0] + f[0] * (1 - v), m[1] + f[1] * (1 - v)]; },
      loose(id, at) {
        const e = document.createElementNS(NS, 'g'), b = boxOf(P, S[id].pieces), pad = 10 * k; e.setAttribute('class', 'mix-piece'); e.dataset.part = id;
        e.innerHTML = '<rect class="mix-hit" x="' + (b[0] - pad) + '" y="' + (b[1] - pad) + '" width="' + (b[2] + 2 * pad) + '" height="' + (b[3] + 2 * pad) + '" rx="' + 14 * k + '"/>' + S[id].pieces.map((p) => { const q = P.parts[p]; return '<image href="' + q.src + '" x="' + q.x + '" y="' + q.y + '" width="' + q.w + '" height="' + q.h + '" preserveAspectRatio="none"/>'; }).join('');
        bits.appendChild(e);
        const L = loose[id] = { id, el: e, xy: at, put(xy) { L.xy = xy; e.setAttribute('transform', 'translate(' + xy[0].toFixed(1) + ' ' + xy[1].toFixed(1) + ')'); }, gone() { delete loose[id]; e.remove(); } };
        L.put(at); return L;
      },
      // a pencil ring at each joint that waits for its piece (glow: the one to look at)
      rings(glow) {
        ringsAt.innerHTML = Object.keys(S).filter((id) => gone[id] && (!S[id].needs || !gone[S[id].needs])).map((id) => { const j = M.joint(id), on = S[id].kind === glow; return '<circle cx="' + j[0] + '" cy="' + j[1] + '" r="' + (on ? 34 : 26) * k + '" fill="' + (on ? '#F3D98A' : '#FBF7EE') + '" fill-opacity="' + (on ? 0.75 : 0.55) + '" stroke="#6E6252" stroke-width="' + 3.4 * k + '" stroke-dasharray="' + 10 * k + ' ' + 8 * k + '"/>'; }).join('');
      },
      PULLS: {
        armOn: { from: 0, to: 1, goal: 0.7, hang: [-0.9, 0.9], at: (v) => M.held(v), set: (v) => ({ go: v }), after: async () => { await M.to({ go: 1 }, 240); loose.armR.gone(); M.on('armR'); M.rings(); if (root.BodyFeel) BodyFeel.snap(); } },
      },
    });
    function paint(id) { S[id].pieces.forEach((p) => person.querySelectorAll('[data-piece="' + p + '"], [data-shade="' + p + '"]').forEach((e) => { if (gone[id]) e.setAttribute('display', 'none'); else e.removeAttribute('display'); })); }
    if (g.dataset.start) { M.whole(); M.off(['armR']); M.loose('armR', M.lie('armR')); M.rings(); }
    return M;
  }
  BP.more.push((el) => { const g = el && el.querySelector && (el.matches('.mender') ? el : el.querySelector('.mender')); return g ? g.bodyMend || (g.bodyMend = control(g)) : null; });

  const view = (name, start) => {
    const P = ART[name], k = SIZE(P), mid = P.parts.head.at[0], y0 = P.box[1], b = [mid - 540 * k, y0 - 8 * k, 1080 * k, 916 * k];
    const mat = (s) => '<rect x="' + (s < 0 ? mid - 528 * k : mid + 226 * k) + '" y="' + (y0 + 120 * k) + '" width="' + 302 * k + '" height="' + 640 * k + '" rx="' + 30 * k + '" fill="#C9D3BC"/><rect x="' + ((s < 0 ? mid - 528 * k : mid + 226 * k) + 9 * k) + '" y="' + (y0 + 129 * k) + '" width="' + 284 * k + '" height="' + 622 * k + '" rx="' + 23 * k + '" fill="none" stroke="#F4EEDD" stroke-width="' + 3 * k + '" stroke-dasharray="' + 9 * k + ' ' + 8 * k + '"/>';
    return { box: b, hits: {}, anchors: { head: [mid + 40 * k, y0 + 40 * k] }, draw: () => '<g class="mender" data-mend="' + name + '"' + (start ? ' data-start="1"' : '') + '>' + mat(-1) + (start ? '' : mat(1)) + BP.svg(name) + '<g data-m="rings"></g><g data-m="loose"></g></g>' };
  };
  A.addView('mendMe', view('body')); A.addView('mendKid', view('child')); A.addView('mendStart', view('body', true));
  root.BodyMend = { SLOTS, of: BP.of };
})(window);
