/* My Body – the moving paper face (face.js): eyelids that close, a mouth that opens, a nose and ears that show themselves, hair to brush.
   art-brief/cut-face.py makes the pieces; face-art.js says where they are. It works like person.js: one small set of numbers is the
   truth and everything is drawn from it:
     eyes (0 open, 1 shut), mouth (0 shut, 1 wide open), nose, ears (0 to 1: how far they come forward), messy (the child: 1 is messy
     hair), brush (0 to 1: the hairbrush goes over the hair)
     the grown-up only: tongue (0 in, 1 out over the lip), lick (-1 to 1: the tongue goes from side to side), smile, sour (0 to 1)
     BodyFace.svg(name)   BodyFace.of(root): { a, set, to, rest, play, point }   BodyFace.PULLS (theatre.js { pull })
   Pictures made here: 'myFace' (the grown-up), 'kidFace', 'babeFace' and 'elderFace'. */
(function (root) {
  'use strict';
  const ART = root.BodyFaceArt || {}, A = root.BodyArt, N = root.BodyPerson && BodyPerson.numbers;
  const img = (p, cls) => '<image' + (cls ? ' data-face="' + cls + '"' : '') + ' href="' + p.src + '" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" preserveAspectRatio="none"/>';
  let count = 0;
  function svg(name) {
    const F = ART[name], P = F.parts, id = 'face' + ++count, lids = F.eyes.map((e, i) => '<linearGradient id="' + id + 'l' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + e.lid + '"/><stop offset="1" stop-color="' + e.low + '"/></linearGradient>').join('');
    return '<defs><filter id="' + id + 'b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + (F.eyes[0].w * 0.07).toFixed(2) + '"/></filter><clipPath id="' + id + 'm"><path/></clipPath>' + lids + '</defs><g class="face" data-face-of="' + name + '">' + img(P.base) + ['smile', 'sour'].map((n) => (P[n] ? img(P[n], n).replace('<image', '<image display="none"') : '')).join('') +
      '<g data-face="open" display="none">' + img(P.skin) + '<g clip-path="url(#' + id + 'm)"><path data-face="dark" fill="#7A332F"/><path data-face="tongue" fill="#D98282"/><path data-face="teeth" fill="#FFFBF0"/></g>' + img(P.jaw, 'jaw') + '</g>' + (F.tongue ? '<clipPath id="' + id + 't"><rect x="' + n2(F.mouth.at[0] - F.mouth.w * 2) + '" y="' + n2(F.mouth.at[1] + F.mouth.w * 0.1) + '" width="' + n2(F.mouth.w * 4) + '" height="60"/></clipPath><g clip-path="url(#' + id + 't)"><g data-face="out" display="none">' + img({ src: F.tongue.src, x: -F.tongue.w / 2, y: 0, w: F.tongue.w, h: F.tongue.h }) + '</g></g>' : '') +
      F.eyes.map((e, i) => '<path data-face="lid" fill="url(#' + id + 'l' + i + ')" filter="url(#' + id + 'b)" display="none"/><path data-face="lash" fill="none" stroke="#4A3526" stroke-linecap="round" display="none"/>').join('') +
      ['nose', 'earR', 'earL'].map((p) => img(P[p], p).replace('<image', '<image display="none"')).join('') + (P.messy ? img(P.messy, 'messy').replace('<image', '<image display="none"') : '') + '<g data-face="brush" display="none"></g></g>';
  }
  const n2 = (v) => v.toFixed(2);
  function control(g) {
    const F = ART[g.dataset.faceOf], all = (n) => [...g.querySelectorAll('[data-face="' + n + '"]')], one = (n) => all(n)[0], M = F.mouth, clip = g.parentNode.querySelector('clipPath[id$="m"] path'), base = g.querySelector('image');
    const lids = all('lid'), lash = all('lash'), show = (e, on) => { if (e) { if (on) e.removeAttribute('display'); else e.setAttribute('display', 'none'); } };
    let holes = null, C = null;
    const drop = (a) => (a.mouth || 0) * M.w * 0.62;
    function draw(a) {
      F.eyes.forEach((e, i) => {
        const v = Math.max(0, Math.min(1, a.eyes || 0)), [x, y] = e.at, l = x - e.w * 1.06, r = x + e.w * 1.06, cy = y + e.down * 0.15, edge = cy - e.up * 1.9 + v * (e.up * 1.9 + e.down * 2.1);
        lids[i].setAttribute('d', 'M' + [l, cy].map(n2) + 'C' + [l - e.w * 0.12, cy - e.up * 2.1].map(n2) + ' ' + [r + e.w * 0.12, cy - e.up * 2.1].map(n2) + ' ' + [r, cy].map(n2) + 'Q' + [x, edge].map(n2) + ' ' + [l, cy].map(n2) + 'Z');
        lash[i].setAttribute('d', 'M' + [l, cy].map(n2) + 'Q' + [x, edge].map(n2) + ' ' + [r, cy].map(n2)); lash[i].setAttribute('stroke-width', n2(e.w * 0.09));
        show(lids[i], v > 0.02); show(lash[i], v > 0.02);
      });
      const d = drop(a), [x, y] = M.at, w = M.w * (1 - 0.1 * (a.mouth || 0));
      show(one('open'), d > 0.05);
      if (d > 0.05) {
        // (its corners stay where the lips meet; the bottom goes down with the jaw)
        const shape = 'M' + [x - w, y].map(n2) + 'Q' + [x, y - w * 0.09].map(n2) + ' ' + [x + w, y].map(n2) + 'C' + [x + w * 0.96, y + d * 1.05].map(n2) + ' ' + [x + w * 0.5, y + d * 1.12].map(n2) + ' ' + [x, y + d * 1.12].map(n2) + 'S' + [x - w * 0.96, y + d * 1.05].map(n2) + ' ' + [x - w, y].map(n2) + 'Z';
        clip.setAttribute('d', shape); one('dark').setAttribute('d', shape);
        one('teeth').setAttribute('d', 'M' + [x - w * 0.8, y - w * 0.1].map(n2) + 'H' + n2(x + w * 0.8) + 'Q' + [x + w * 0.7, y + w * 0.19].map(n2) + ' ' + [x, y + w * 0.2].map(n2) + 'Q' + [x - w * 0.7, y + w * 0.19].map(n2) + ' ' + [x - w * 0.8, y - w * 0.1].map(n2) + 'Z');
        const ty = y + d * 1.15; one('tongue').setAttribute('d', 'M' + [x - w * 0.62, ty].map(n2) + 'Q' + [x - w * 0.5, ty - w * 0.42].map(n2) + ' ' + [x, ty - w * 0.34].map(n2) + 'Q' + [x + w * 0.5, ty - w * 0.42].map(n2) + ' ' + [x + w * 0.62, ty].map(n2) + 'Z');
        one('jaw').setAttribute('transform', 'translate(0 ' + n2(d) + ')');
      }
      const out = one('out');
      if (out) {   // it slides out from under the top teeth, over the bottom lip
        const t = Math.min(a.tongue || 0, 1), high = F.tongue.h; show(out, t > 0.02);
        out.setAttribute('transform', 'translate(' + n2(x + (a.lick || 0) * w * 0.5) + ' ' + n2(y + w * 0.12 - high * (1 - t) * 0.75) + ')');
        ['smile', 'sour'].forEach((n) => { show(one(n), a[n] > 0.01); one(n).setAttribute('opacity', Math.min(1, a[n] || 0)); });
      }
      [['nose', a.nose], ['earR', a.ears], ['earL', a.ears]].forEach(([p, v]) => {
        const e = one(p), at = F.parts[p].at, k = 1 + 0.22 * (v || 0); show(e, v > 0.01);
        e.setAttribute('transform', 'translate(' + n2(at[0] * (1 - k)) + ' ' + n2(at[1] * (1 - k)) + ') scale(' + k.toFixed(3) + ')');
      });
      const messy = one('messy'); if (messy) { show(messy, a.messy > 0.01); messy.setAttribute('opacity', Math.min(1, a.messy || 0)); if (base) base.style.opacity = a.messy > 0.98 && !holes ? 0 : 1; }
      const b = one('brush'), cut = (root.BodyCutouts || {}).hairbrush;
      show(b, a.brush > 0.01 && a.brush < 0.99);
      if (a.brush && cut && F.hair) {
        const bw = F.box[2] * 0.42, h = bw * cut.px[1] / cut.px[0];
        if (!b.firstChild) b.innerHTML = '<image href="' + cut.src + '" x="' + -bw * 0.74 + '" y="' + -h * 0.25 + '" width="' + bw + '" height="' + h + '"/>';
        const t = a.brush * 3, i = Math.min(2, Math.floor(t)), f = t - i, x0 = F.box[0] + F.box[2] * [0.68, 0.45, 0.26][i], y0 = F.box[1] + F.box[3] * 0.06;
        b.setAttribute('transform', 'translate(' + n2(x0 + (i - 1) * -f * 8) + ' ' + n2(y0 + F.box[3] * 0.24 * f) + ')');
      }
    }
    // the brush goes over it: the hair is tidy only where it has been
    function comb(x, y, r) {
      if (!holes) {
        const id = 'comb' + ++count, messy = one('messy'); if (!messy) return;
        const m = document.createElementNS('http://www.w3.org/2000/svg', 'mask'), b = F.box, big = 'x="' + (b[0] - b[2]) + '" y="' + (b[1] - b[3]) + '" width="' + b[2] * 3 + '" height="' + b[3] * 3 + '"';
        m.id = id; m.setAttribute('maskUnits', 'userSpaceOnUse'); ['x', 'y', 'width', 'height'].forEach((k, i) => m.setAttribute(k, [b[0] - b[2], b[1] - b[3], b[2] * 3, b[3] * 3][i]));
        m.innerHTML = '<rect ' + big + ' fill="#fff"/><g filter="url(#' + id + 'f)"></g><filter id="' + id + 'f"><feGaussianBlur stdDeviation="3"/></filter>'; g.prepend(m);
        messy.setAttribute('mask', 'url(#' + id + ')'); holes = m.querySelector('g'); draw(C.a);
      }
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r); holes.appendChild(c);
    }
    const POINT = { tongue: (a) => [M.at[0], M.at[1] + (F.tongue ? F.tongue.h * (a.tongue || 0) * 0.6 : 0)],  eyes: (a) => { const e = F.eyes[0]; return [e.at[0], e.at[1] - e.up + (a.eyes || 0) * (e.up + e.down)]; }, chin: (a) => [M.chin[0], M.chin[1] + drop(a) - M.w * 0.12] };
    C = N(g, draw, MOVES, { who: g.dataset.faceOf, face: true, PULLS, comb, combDone: () => C.to({ messy: 0 }, 400), point(n, o) { return (POINT[n] || POINT.chin)(Object.assign({}, this.a, o)); } });
    return C;
  }
  function of(el) { const g = el && (el.matches && el.matches('.face') ? el : el.querySelector('.face')); return g ? g.bodyFace || (g.bodyFace = control(g)) : null; }

  const twice = (still, on, off) => (still ? [on] : [on, off, on, off]);
  const MOVES = {
    blink: (still) => twice(still, [{ eyes: 1 }, 260], [{ eyes: 0 }, 300]),
    shut: () => [[{ eyes: 1 }, 380], [{ eyes: 1 }, 800]],
    open: () => [[{ mouth: 1 }, 420], [{ mouth: 1 }, 700]],
    nose: (still) => twice(still, [{ nose: 1 }, 260], [{ nose: 0 }, 260]), ears: (still) => twice(still, [{ ears: 1 }, 260], [{ ears: 0 }, 260]),
    hair: (still, C) => [[{ brush: 0.02 }, 10], [{ brush: 1, messy: 0 }, still ? 220 : 2100, (t) => t]],
    chew: (still) => twice(still, [{ mouth: 0.6 }, 220], [{ mouth: 0 }, 220]),
  };
  const PULLS = {
    eyelids: { from: 0, to: 1, goal: 0.7, point: 'eyes', set: (v) => ({ eyes: v }), hang: [-1.1, 0], after: async (P) => { await P.to({ eyes: 1 }, 160); await new Promise((r) => setTimeout(r, 600)); return P.to({ eyes: 0 }, 420); } },
    chin: { from: 0, to: 1, goal: 0.6, point: 'chin', set: (v) => ({ mouth: v }), hang: [1.1, 0.3], after: async (P) => { await new Promise((r) => setTimeout(r, 700)); return P.to({ mouth: 0 }, 420); } },
  };
  /* ---------- the pictures ---------- */
  const oval = ([x, y], w, h) => ({ p: Array.from({ length: 18 }, (_, i) => [x + w * Math.cos(i * Math.PI / 9), y + h * Math.sin(i * Math.PI / 9)]) });
  if (A) for (const [name, F] of Object.entries(ART)) {
    const c = (p, k) => ({ c: p.at, r: Math.max(p.r[0], p.r[1]) * (k || 1) }), P = F.parts, view = name === 'me' ? 'myFace' : name + 'Face', b = F.box;
    const hits = Object.assign(name === 'me' ? Object.assign({}, A.hits('face')) : {}, {
      eye: F.eyes.map((e) => ({ c: e.at, r: e.w * 1.2 })), nose: [c(P.nose, 0.95)], mouth: [oval([F.mouth.at[0], F.mouth.at[1] + F.mouth.lip * 0.35], F.mouth.w * 1.08, F.mouth.w * 0.5)], ear: [c(P.earR, 0.95), c(P.earL, 0.95)],
    });
    if (F.hair) hits.hair = [{ p: F.hair }];
    const anchors = { eye: F.eyes[1].at, nose: P.nose.at, mouth: F.mouth.at, ear: P.earL.at }; if (F.hair) anchors.hair = [b[0] + b[2] * 0.42, b[1] + b[3] * 0.12];
    if (name === 'me') Object.keys(hits).forEach((id) => { anchors[id] = anchors[id] || A.anchor('face', id); });
    A.addView(view, { box: name === 'me' ? b : [b[0] - 14, b[1] - 12, b[2] + 28, b[3] + 14], draw: () => svg(name), hits, anchors });
  }
  if (A && A.addWhere) A.addWhere('myFace', [250, 80], 78);
  root.BodyFace = { svg, of, MOVES, PULLS };
})(window);
