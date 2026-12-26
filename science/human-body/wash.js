/* My Body – washing my hands (wash.js): two hands, a tap, soap, a sink and a towel, for the lesson "Clean hands".
   It works like person.js and face.js: one small set of numbers is the truth and everything is drawn from it (0 to 1 each):
     tap (how far it is turned: the water runs as fast), pump (the soap is pressed), blob (a blob of soap falls on to the hand), hands (0 beside the
     sink, 1 under the water), towel (0 folded in its place, 1 round the hands), lens (0 away, 1 over a hand)
     mud, paint (what is on the hands), germs (the dots; dirt and dots are also gone where he has rubbed), foam, drops, small (a child's hands)
     BodyWash.of(root)  { set, to, rest, play, point, rub(x, y, r), rubDone() }
   Pictures made here: 'wash' (the scene) and the ones the questions start from: washWet, washSoapy, washRinsed, paintWet and so on.
   Germs are plain dots. One good wash takes them all off (plan/HOW-LESSONS-RUN.md: they are never said to be everywhere). */
(function (root) {
  'use strict';
  const A = root.BodyArt, C = root.BodyCutouts || {}, N = root.BodyPerson && BodyPerson.numbers, NS = 'http://www.w3.org/2000/svg';
  if (!A || !N || !C['hands-open']) return;
  const BOX = [0, -60, 1240, 980], HANDS = { w: 400, h: 386, x: 410, y: 450, to: [700, 480] }, SPOUT = [702, 284], TAP = { x: 677, y: 40, w: 330, h: 246 }, SOAP = { x: 110, y: 108, w: 150, h: 252 }, TOWEL = { x: 150, y: 770, w: 250, h: 169 };
  const pic = (n, x, y, w, h, more) => '<image href="' + C[n].src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || w * C[n].px[1] / C[n].px[0]) + '"' + (more || '') + '/>';
  // where the dots are on the two palms, from the middle of the hands
  const DOTS = [[-140, -120], [-98, -150], [-60, -110], [-128, -40], [-88, -62], [-50, -30], [-112, 10], [-70, 28], [-138, 52], [-96, 74], [-58, 92], [140, -118], [100, -146], [58, -108], [126, -44], [90, -60], [50, -26], [112, 14], [68, 34], [138, 50], [94, 78], [60, 96]];
  const DROPS = [[-130, -80], [-84, -118], [-104, -10], [-62, 52], [-124, 92], [126, -84], [82, -112], [106, -6], [60, 48], [120, 96]];
  const PUFFS = [[-120, -96], [-72, -76], [-116, -20], [-66, 0], [-110, 62], [-64, 88], [118, -96], [70, -78], [114, -22], [64, 0], [108, 60], [62, 90]];
  let count = 0;
  const dot = ([x, y], r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#7D5F93" stroke="#F6EFE2" stroke-width="' + r * 0.22 + '"/>';
  const tear = ([x, y], s) => '<path d="M' + x + ' ' + (y - 13 * s) + 'c' + 5 * s + ' ' + 8 * s + ' ' + 9 * s + ' ' + 12 * s + ' ' + 9 * s + ' ' + 18 * s + 'a' + 9 * s + ' ' + 9 * s + ' 0 0 1 ' + -18 * s + ' 0c0 ' + -6 * s + ' ' + 4 * s + ' ' + -10 * s + ' ' + 9 * s + ' ' + -18 * s + 'z" fill="#8CC0DC" stroke="#F4FAFC" stroke-width="' + 1.6 * s + '"/>';

  function svg(set) {
    const id = 'wash' + ++count, H = HANDS, cut = TAP.h * 0.235, pump = SOAP.h * 0.19;
    return '<defs><clipPath id="' + id + 'a"><rect x="' + TAP.x + '" y="' + TAP.y + '" width="' + TAP.w + '" height="' + cut + '"/></clipPath><clipPath id="' + id + 'b"><rect x="' + TAP.x + '" y="' + (TAP.y + cut) + '" width="' + TAP.w + '" height="' + TAP.h + '"/></clipPath>' +
      '<clipPath id="' + id + 'c"><rect x="' + SOAP.x + '" y="' + SOAP.y + '" width="' + (SOAP.w + 20) + '" height="' + pump + '"/></clipPath><clipPath id="' + id + 'd"><rect x="' + SOAP.x + '" y="' + (SOAP.y + pump) + '" width="' + SOAP.w + '" height="' + SOAP.h + '"/></clipPath>' +
      '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="600"><rect x="-300" y="-300" width="600" height="600" fill="#fff"/><g filter="url(#' + id + 'f)" data-w="holes"></g></mask><filter id="' + id + 'f"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<clipPath id="' + id + 'l"><circle cx="0" cy="0" r="77"/></clipPath><linearGradient id="' + id + 'w"><stop offset="0" stop-color="#7FB4D2"/><stop offset=".45" stop-color="#CBE6F2"/><stop offset="1" stop-color="#8ABBD6"/></linearGradient></defs>' +
      '<g class="wash"' + (set ? " data-set='" + JSON.stringify(set) + "'" : '') + '>' +
      pic('sink', 402, 520, 600) + '<path data-w="stream" fill="url(#' + id + 'w)" opacity=".85"/><path data-w="run" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="26 40" opacity=".7"/>' +
      '<g transform="translate(' + (2 * TAP.x + TAP.w) + ' 0) scale(-1 1)"><g data-w="handle">' + pic('tap', TAP.x, TAP.y, TAP.w, TAP.h, ' clip-path="url(#' + id + 'a)"') + '</g>' + pic('tap', TAP.x, TAP.y, TAP.w, TAP.h, ' clip-path="url(#' + id + 'b)"') + '</g>' +
      '<rect x="76" y="' + (SOAP.y + SOAP.h - 6) + '" width="190" height="20" rx="8" fill="#D9C6A2" stroke="#BFA97F" stroke-width="2"/>' + pic('soap', SOAP.x, SOAP.y, SOAP.w, SOAP.h, ' clip-path="url(#' + id + 'd)"') + '<g data-w="pump">' + pic('soap', SOAP.x, SOAP.y, SOAP.w, SOAP.h, ' clip-path="url(#' + id + 'c)"') + '</g>' +
      '<g data-w="hands">' + pic('hands-open', -H.w / 2, -H.h / 2, H.w, H.h) + '<g mask="url(#' + id + 'm)"><g data-w="mud">' + pic('mud', -172, -80, 150) + pic('mud', 26, -96, 156) + '</g><g data-w="paint">' + pic('paint-marks', -178, -84, 158) + pic('paint-marks', 24, -78, 152) + '</g></g>' +
      '<g data-w="germs">' + DOTS.map((p) => dot(p, 5.5)).join('') + '</g><g data-w="foam"></g><g data-w="fan"><path d="M-14 -210C-20 -120 -150 -70 -140 40Q-130 130 -70 170L70 170Q130 130 140 40C150 -70 20 -120 14 -210Z" fill="#A9D3E8" opacity=".5"/><path d="M-6 -200C-10 -110 -110 -60 -100 60M6 -200C10 -110 110 -60 100 60M0 -190V120" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="22 30" opacity=".8"/></g><g data-w="drops">' + DROPS.map((p) => tear(p, 1)).join('') + '</g></g>' +
      '<g data-w="blob"><path d="M-22 6C-24 -10 -8 -20 0 -20S24 -10 22 6 10 18 0 18-20 18-22 6Z" fill="#BFE0EA" stroke="#fff" stroke-width="3"/></g><g data-w="towel">' + pic('towel', -TOWEL.w / 2, -TOWEL.h / 2, TOWEL.w) + '</g>' +
      '<g data-w="lens"><g clip-path="url(#' + id + 'l)"><circle r="77" fill="#F1DCC4"/><g data-w="big">' + [[-34, -30], [22, -42], [44, 8], [-8, 4], [-46, 26], [14, 44]].map((p) => dot(p, 12)).join('') + '</g></g>' + pic('lens', -93, -88, 252) + '</g></g>';
  }

  function control(g) {
    const e = {}; g.parentNode.querySelectorAll('[data-w]').forEach((x) => { e[x.dataset.w] = x; });
    const dots = [...e.germs.children], see = (x, v) => { x.setAttribute('opacity', Math.max(0, Math.min(1, v || 0)).toFixed(2)); };
    const handsAt = (a) => [HANDS.x + (HANDS.to[0] - HANDS.x) * (a.hands || 0), HANDS.y + (HANDS.to[1] - HANDS.y) * (a.hands || 0)], size = (a) => 1 - 0.22 * (a.small || 0);
    const put = (x, p, r, s) => x.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')' + (r ? ' rotate(' + r.toFixed(1) + ')' : '') + (s != null ? ' scale(' + s + ')' : ''));
    let t = 0, last = 0, K = null, rubbed = false;
    const puff = ([x, y], s) => { const p = document.createElementNS(NS, 'g'); p.innerHTML = pic('foam', -52 * s, -37 * s, 104 * s); put(p, [x, y]); e.foam.appendChild(p); };
    function draw(a) {
      const h = handsAt(a), w = a.tap || 0;
      put(e.hands, h, 0, size(a));
      ['mud', 'paint', 'germs', 'foam', 'drops'].forEach((n) => see(e[n], a[n]));
      if (a.foam > 0 && !e.foam.children.length) PUFFS.forEach((p) => puff(p, 1));
      // the handle goes round, seen from the side: it gets narrow and wide again
      e.handle.setAttribute('transform', 'translate(' + (TAP.x + TAP.w * 0.5) + ' 0) scale(' + (1 - 0.62 * Math.sin(Math.PI * Math.min(1, w))).toFixed(3) + ' 1) translate(' + -(TAP.x + TAP.w * 0.5) + ' 0)');
      const wide = 6 + 13 * w, end = 655; e.stream.setAttribute('d', 'M' + (SPOUT[0] - wide) + ' ' + SPOUT[1] + 'h' + 2 * wide + 'L' + (SPOUT[0] + wide * 0.8) + ' ' + end + 'q' + -wide * 0.8 + ' 12 ' + -wide * 1.6 + ' 0Z');
      e.run.setAttribute('d', 'M' + (SPOUT[0] - 2) + ' ' + (SPOUT[1] + 6) + 'V' + end); see(e.stream, w > 0.03 ? 0.85 : 0); see(e.run, w > 0.03 ? 0.7 : 0);
      see(e.fan, w > 0.03 && a.hands > 0.75 ? (a.hands - 0.75) * 4 * Math.min(1, w * 2) : 0);
      put(e.pump, [0, 20 * (a.pump || 0)]);
      const b = a.blob || 0; put(e.blob, [SOAP.x + SOAP.w - 6 + 40 * b, SOAP.y + 34 + (h[1] - SOAP.y - 40) * b * b]); see(e.blob, b > 0.02 && b < 1.01 ? (a.foam > 0.5 ? 0 : 1) : 0);
      const v = a.towel || 0; put(e.towel, [TOWEL.x + (h[0] - TOWEL.x) * v, TOWEL.y + (h[1] + 30 - TOWEL.y) * v], -6 * v, 1 + 0.35 * v);
      const l = a.lens || 0; put(e.lens, [h[0] - 96 + 520 * (1 - l), h[1] + 10 + 420 * (1 - l)]); see(e.lens, l * 3); see(e.big, a.germs);
      if (w > 0.03 && !t) flow();
    }
    // the water runs for as long as the tap is on
    function flow() {
      t = requestAnimationFrame(function step(now) {
        t = 0; if (!g.isConnected || !(K && K.a.tap > 0.03)) return;
        if (!BodyPerson.lessMotion()) { const v = -(now * 0.32 % 1320); e.run.setAttribute('stroke-dashoffset', v); e.fan.lastChild.setAttribute('stroke-dashoffset', v); }
        t = requestAnimationFrame(step);
      });
    }
    const POINT = { tap: () => [TAP.x + TAP.w * 0.5, TAP.y + 26], pump: (a) => [SOAP.x + SOAP.w * 0.55, SOAP.y + 12 + 20 * (a.pump || 0)], hands: handsAt, towel: (a) => { const h = handsAt(a), v = a.towel || 0; return [TOWEL.x + (h[0] - TOWEL.x) * v, TOWEL.y + (h[1] + 30 - TOWEL.y) * v]; } };
    K = N(g, draw, MOVES, { wash: true, PULLS, point(n, o) { return (POINT[n] || handsAt)(Object.assign({}, this.a, o)); },
      // he rubs here: the soap foams, and what was under it lifts off
      rub(x, y, r) {
        rubbed = true; const h = handsAt(K.a), s = size(K.a), p = [(x - h[0]) / s, (y - h[1]) / s], q = r / s;
        const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', q * 1.1); e.holes.appendChild(c);
        DOTS.forEach((d, i) => { if (Math.hypot(d[0] - p[0], d[1] - p[1]) < q * 1.15) dots[i].style.opacity = 0; });
        if (Math.abs(p[0]) < 190 && Math.abs(p[1]) < 180 && (!last || Math.hypot(last[0] - p[0], last[1] - p[1]) > 46) && e.foam.children.length < 34) { last = p; puff([p[0] * 0.92, p[1]], 0.8 + (e.foam.children.length % 3) * 0.15); K.set({ foam: 1, blob: 0 }); }
      },
      async rubDone() { K.base = { hands: K.a.hands || 0, tap: K.a.tap || 0, foam: 1 }; await K.to({ mud: 0, paint: 0, germs: 0 }, 400); return true; } });
    return K;
  }
  function of(el) { const g = el && el.querySelector && el.querySelector('.wash'); return g ? g.bodyWash || (g.bodyWash = control(g)) : null; }

  const water = (v) => { if (root.BodySounds) BodySounds.level('water', v); }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const stay = (L) => Object.assign(L, { stay: true });
  const MOVES = {
    lens: () => stay([[{ germs: 1 }, 10], [{ lens: 1 }, 900]]), away: () => stay([[{ lens: 0 }, 700]]),
    // the right answer to "What comes next?" happens
    soap: () => stay([[{ pump: 1 }, 260], [{ pump: 0, blob: 1 }, 520], [{ foam: 1, blob: 0, mud: 0, paint: 0, germs: 0 }, 900]]),
    rinse: () => stay([[{ tap: 1 }, 400, undefined, 'water'], [{ hands: 1 }, 900], [{ foam: 0, drops: 1 }, 1100], [{ tap: 0 }, 300]]),
    dry: () => stay([[{ towel: 1 }, 900], [{ drops: 0 }, 500], [{ towel: 0 }, 800]]),
  };
  const PULLS = {
    tap: { from: 0, to: 1, goal: 0.6, point: 'tap', hang: [-1.5, 0], at: (v) => { const a = Math.PI * v; return [TAP.x + TAP.w * 0.5 + 72 * Math.cos(a), TAP.y + 26 + 26 * Math.sin(a)]; }, set: (v) => { water(v); return { tap: v }; },
      after: async (P) => { P.base = { ...P.base, tap: 0.8 }; await P.to({ tap: 0.8 }, 200); if (!P.a.drops) { await P.to({ hands: 1 }, 900); await wait(500); await P.to({ drops: 1 }, 300); await P.to({ hands: 0 }, 900); P.base = { ...P.base, drops: 1 }; } } },
    pump: { from: 0, to: 1, goal: 0.6, point: 'pump', hang: [-0.3, -0.7], at: (v) => [SOAP.x + SOAP.w * 0.55, SOAP.y + 12 + 70 * v], set: (v) => ({ pump: v }),
      after: async (P) => { await P.to({ pump: 0, blob: 1 }, 620); P.base = { ...P.base, blob: 1 }; } },
    under: { from: 0, to: 1, goal: 0.8, point: 'hands', hang: [-1.6, 0.9], set: (v) => { water(0.8); return { hands: v, foam: 1 - Math.max(0, v - 0.7) * 1.6 }; },
      after: async (P) => { P.base = { hands: 1, drops: 1 }; await P.to({ hands: 1, foam: 0, drops: 1 }, 1300); water(0); await P.to({ tap: 0 }, 400); } },
    towel: { from: 0, to: 1, goal: 0.8, point: 'towel', hang: [0.8, -0.8], set: (v) => ({ towel: v }),
      after: async (P) => { P.base = { hands: 1 }; await P.to({ towel: 1, drops: 0 }, 700); await P.to({ towel: 0 }, 800); } },
  };

  const hand = (x, y, r) => [{ c: [x, y], r }];
  const view = (name, set, h) => A.addView(name, { box: BOX, draw: () => svg(set), hits: { hand: hand(h ? 700 : 410, 460, 190) }, anchors: { head: [-160, 0], hand: [h ? 700 : 410, 460] } });
  view('wash', { mud: 1 });
  [['wash', 'mud', 0], ['paint', 'paint', 1]].forEach(([n, dirt, small]) => {
    view(n + 'Wet', { [dirt]: 1, drops: 1, small }); view(n + 'Soapy', { foam: 1, small }); view(n + 'Rinsed', { drops: 1, hands: 1, small }, true); view(n + 'Dirty', { [dirt]: 1, germs: 1, small });
  });

  /* The pictures on the answer cards, and the two hands to look at with the lens. */
  const M = A.props = A.props || {}, both = (y) => pic('hands-open', 60, y, 180);
  M['step-wet'] = [300, 300, both(116) + pic('mud', 86, 176, 54) + pic('mud', 164, 172, 54) + '<path d="M141 0h18l-3 150h-12z" fill="#9CCAE1"/>' + [[90, 160], [212, 160], [120, 250], [186, 250]].map((p) => tear(p, 1)).join('')];
  M['step-soap'] = [300, 300, pic('soap', 0, 0, 96) + both(116) + pic('foam', 66, 160, 88) + pic('foam', 146, 176, 92)];
  M['step-rinse'] = [300, 300, pic('tap', 60, 0, 172) + both(126) + '<path d="M216 122h16l-2 150h-12z" fill="#9CCAE1"/>' + '<path d="M110 150q50 -30 116 -6 24 60 -8 120h-104q-34 -60 -4 -114z" fill="#A9D3E8" opacity=".6"/>' + pic('foam', 170, 250, 70)];
  M['step-towel'] = [300, 300, both(20) + pic('towel', 40, 130, 226)];
  const look = (n) => [300, 400, pic('hand-young', 38, 40, 220) + '<g transform="translate(150 214)"><circle r="66" fill="#F1DCC4"/>' + n + '<g transform="scale(.86)">' + pic('lens', -93, -88, 252) + '</g></g>'];
  M['lens-germs'] = look([[-34, -24], [18, -34], [38, 10], [-6, 6], [-38, 24], [12, 38]].map((p) => dot(p, 9)).join('')); M['lens-clean'] = look('');
  // a hand filling a round picture, like the foot and the ear beside it
  ['old', 'young'].forEach((n) => { M['hand-close-' + n] = [400, 400, '<rect width="400" height="400" fill="#F6F0E4"/>' + pic('hand-' + n, 92, 30, 216)]; });
  M['toilet'] = [240, 280, '<rect x="34" y="10" width="172" height="104" rx="14" fill="#F3EEE4" stroke="#CFC4B0" stroke-width="4"/><circle cx="120" cy="34" r="11" fill="#C9D3BC" stroke="#A9B59A" stroke-width="3"/><path d="M40 118h160c10 56-14 92-46 102l8 48H78l8-48c-32-10-56-46-46-102z" fill="#FAF6EE" stroke="#CFC4B0" stroke-width="4"/><ellipse cx="120" cy="126" rx="88" ry="24" fill="#E9E0CF" stroke="#CFC4B0" stroke-width="4"/><ellipse cx="120" cy="127" rx="58" ry="13" fill="#CFE2EA"/>'];
  M['clean-hands'] = [300, 300, both(60) + pic('foam', 70, 130, 90) + pic('foam', 150, 120, 90)];
  // the four steps in a row, each one in its place when it is tapped (the order puzzle)
  const ROW = ['wetIt', 'soapIt', 'rinseIt', 'towelIt'], CARD = ['step-wet', 'step-soap', 'step-rinse', 'step-towel'];
  A.addView('washSteps', { box: [0, 0, 1240, 400], hits: {}, anchors: {}, draw: (T, o) => ROW.map((id, i) => '<rect x="' + (10 + i * 310) + '" y="10" width="290" height="320" rx="18" fill="#EFE5D0" stroke="#CDBB98" stroke-width="3" stroke-dasharray="10 9"/><text x="' + (155 + i * 310) + '" y="380" font-size="40" font-weight="700" text-anchor="middle" fill="#8a7d6b">' + (i + 1) + '</text>' +
    '<g class="organ' + (o && (o.hide || []).indexOf(id) >= 0 ? ' unseen' : '') + '" data-organ="' + id + '"><g transform="translate(' + (20 + i * 310) + ' 28) scale(.9)">' + M[CARD[i]][2] + '</g></g>').join('') });
  root.BodyWash = { of, svg, MOVES, PULLS };
})(window);
