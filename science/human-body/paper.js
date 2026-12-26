/* My Body – the paper look (paper.js, with paper.css).
   Kas, 22 Dec 2026: the paper cut-out theme everywhere, the question beside the picture, "minimal but premium".
   The app decides what happens (game.js); this file only draws it as paper:
     - names are card tags, tied by a thread to a brass pin on the body; an empty place is a pencil outline
       (all the same width in one question, so the length of a gap never gives the word away);
     - the light: when some parts can be chosen, only those stay bright and the rest of the body fades to the page;
     - a right answer puts its name on the body, so every part he finds ends up with its word beside it.
   Calm (RULES.md §3): one thing moves at a time, once, and nothing moves if the device asks for reduced motion. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const n1 = (v) => Math.round(v * 10) / 10;

  /* ---------- tags ---------- */
  const widthOf = (word, u) => Math.max(92 * u, word.length * 15.4 * u + 58 * u);
  // Where the tags go: down each side of the body, close to it, never on top of each other.
  // l.tx is the tag's outer edge; it.tagW is the one width every tag in this question has.
  function place(labels, words, vb, box, u) {
    const mid = box[0] + box[2] / 2, w = Math.max.apply(null, words.map((x) => widthOf(x, u)));
    const gap = 26 * u, edge = 8 * u;
    const outL = Math.max(vb[0] + edge, box[0] - gap - w), outR = Math.min(vb[0] + vb[2] - edge, box[0] + box[2] + gap + w);
    ['L', 'R'].forEach((k) => {
      const list = labels.filter((l) => (l.side = l.at[0] < mid ? 'L' : 'R') === k).sort((a, b) => a.at[1] - b.at[1]);
      let y = vb[1] + 30 * u - 60 * u;
      list.forEach((l) => { l.ty = Math.max(l.at[1], y + 60 * u); y = l.ty; });
      let low = vb[1] + vb[3] - 30 * u;                       // pushed off the bottom: move up only as far as needed
      for (let i = list.length - 1; i >= 0 && list[i].ty > low; i--) { list[i].ty = low; low -= 60 * u; }
      list.forEach((l) => { l.tx = k === 'L' ? outL : outR; });
    });
    return w;
  }
  // The card: cut corners at the end that holds the hole, like a luggage label.
  function shape(x, y, w, h, left, u) {
    const c = 13 * u, r = 6 * u, a = n1(x), b = n1(x + w), t = n1(y - h / 2), d = n1(y + h / 2);
    return left
      ? 'M' + (a + r) + ' ' + t + 'H' + (b - c) + 'L' + b + ' ' + (t + c) + 'V' + (d - c) + 'L' + (b - c) + ' ' + d + 'H' + (a + r) + 'Q' + a + ' ' + d + ' ' + a + ' ' + (d - r) + 'V' + (t + r) + 'Q' + a + ' ' + t + ' ' + (a + r) + ' ' + t + 'Z'
      : 'M' + (b - r) + ' ' + t + 'H' + (a + c) + 'L' + a + ' ' + (t + c) + 'V' + (d - c) + 'L' + (a + c) + ' ' + d + 'H' + (b - r) + 'Q' + b + ' ' + d + ' ' + b + ' ' + (d - r) + 'V' + (t + r) + 'Q' + b + ' ' + t + ' ' + (b - r) + ' ' + t + 'Z';
  }
  function parts(l, w, u) {
    const left = l.side === 'L', h = 48 * u, x = left ? l.tx : l.tx - w, hx = left ? x + w - 16 * u : x + 16 * u;
    const mx = (hx + l.at[0]) / 2, my = Math.max(l.ty, l.at[1]) + Math.min(16 * u, Math.abs(hx - l.at[0]) * 0.07);   // the thread hangs a little
    return { x, h, hx, d: shape(x, l.ty, w, h, left, u), thread: 'M' + n1(hx) + ' ' + n1(l.ty) + 'Q' + n1(mx) + ' ' + n1(my) + ' ' + n1(l.at[0]) + ' ' + n1(l.at[1]), tx: x + w / 2 + (left ? -9 * u : 9 * u) };
  }
  function tag(l, word, u, w, cls) {
    w = w || widthOf(word, u);
    const p = parts(l, w, u), fs = 27 * u;
    return '<g class="tag ' + (cls || '') + '" data-part="' + l.id + '">' +
      '<path d="' + p.thread + '" class="tag-line" pathLength="1" vector-effect="non-scaling-stroke"/>' +
      '<g class="tag-card"><path d="' + p.d + '" class="tag-box" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="' + p.hx + '" cy="' + l.ty + '" r="' + 5 * u + '" class="tag-hole"/>' +
      '<text x="' + p.tx + '" y="' + (l.ty + fs * 0.35) + '" font-size="' + fs + '" text-anchor="middle">' + esc(word) + '</text></g></g>';
  }
  // A name's empty place: the tag's outline in pencil and a faint thread. It can be tapped or dropped on, like the pin.
  function slot(l, u, w) {
    const p = parts(l, w, u);
    return '<g class="slot" data-part="' + l.id + '"><path d="' + p.thread + '" class="slot-line" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + p.d + '" class="slot-box" vector-effect="non-scaling-stroke"/></g>';
  }
  const slotAt = (l, w) => [l.side === 'L' ? l.tx + w / 2 : l.tx - w / 2, l.ty];
  // The pin: a brass paper fastener, the kind that joins paper bodies together.
  function pin(l, u, cls) {
    const c = 'cx="' + l.at[0] + '" cy="' + l.at[1] + '"';
    return '<g class="dot ' + (cls || '') + '" data-part="' + l.id + '"><circle ' + c + ' r="' + 34 * u + '" class="dot-hit"/>' +
      '<circle ' + c + ' r="' + 19 * u + '" class="dot-halo"/><circle ' + c + ' r="' + 9.5 * u + '" class="dot-mark" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="' + (l.at[0] - 3 * u) + '" cy="' + (l.at[1] - 3 * u) + '" r="' + 2.6 * u + '" class="dot-shine"/></g>';
  }

  /* ---------- one name beside one part ---------- */
  // Room for one tag beside the picture, on the side of the part (the other side when a small body sits in that corner).
  // null when the picture fills the box: then nothing is drawn, never a tag on top of the picture.
  function single(svg, fig, id, at, box, u, word) {
    const m = svg.getScreenCTM(); if (!m || !at) return null;
    const f = fig.getBoundingClientRect(), w = widthOf(word, u), gap = 14 * u;
    const px = (x, y) => [m.a * x + m.e - f.left, m.d * y + m.f - f.top];
    const where = fig.querySelector('.where'), wr = where && where.getBoundingClientRect();
    const mid = box[0] + box[2] / 2, first = at[0] < mid ? 'L' : 'R';
    for (const side of [first, first === 'L' ? 'R' : 'L']) {
      const tx = side === 'L' ? box[0] - gap - w : box[0] + box[2] + gap + w;
      const ty = Math.max(box[1] + 32 * u, Math.min(box[1] + box[3] - 32 * u, at[1]));
      const a = px(side === 'L' ? tx : tx - w, ty - 24 * u), b = px(side === 'L' ? tx + w : tx, ty + 24 * u);
      if (a[0] < 4 || b[0] > f.width - 4) continue;
      if (wr && a[0] < wr.right - f.left + 6 && b[0] > wr.left - f.left - 6 && a[1] < wr.bottom - f.top + 6 && b[1] > wr.top - f.top - 6) continue;
      return { l: { id, at, side, tx, ty }, w };
    }
    return null;
  }

  /* ---------- the light ---------- */
  // Follows the app's own glows: any part marked choice, target, hint or found stays bright; the rest fades to the page.
  // A picture can keep more of itself bright: data-bright="x y w h" (the thing the question is about), or "all".
  let seq = 0;
  function light(svg) {
    const glows = svg.querySelector('.glows'); if (!glows) return;
    const vb = svg.viewBox.baseVal, id = 'lit' + (++seq), b = Math.max(vb.width, vb.height) / 900;
    const pad = Math.max(vb.width, vb.height) * 2;
    const box = 'x="' + (vb.x - pad) + '" y="' + (vb.y - pad) + '" width="' + (vb.width + 2 * pad) + '" height="' + (vb.height + 2 * pad) + '"';
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'light');
    g.innerHTML = '<defs><filter id="' + id + 'f"><feGaussianBlur stdDeviation="' + 5 * b + '"/></filter><mask id="' + id + '" maskUnits="userSpaceOnUse" ' + box + '><rect ' + box + ' fill="#fff"/><g class="holes" filter="url(#' + id + 'f)" fill="#000" stroke="#000" stroke-width="' + 10 * b + '"></g></mask></defs>' +
      '<rect ' + box + ' class="veil" mask="url(#' + id + ')"/>';
    svg.insertBefore(g, glows);
    const holes = g.querySelector('.holes'), more = (svg.querySelector('[data-bright]') || { dataset: {} }).dataset.bright || '';
    if (more === 'all') g.querySelector('.veil').remove();
    const q = more.split(' '), keep = q.length === 4 ? '<rect x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '"/>' : '';
    const draw = () => {
      const all = Array.from(glows.children).filter((x) => x.classList.contains('glow'));
      const has = (x, c) => x.classList.contains(c);
      const one = all.filter((x) => has(x, 'found') || has(x, 'hint'));
      const lit = one.length ? one : all.filter((x) => has(x, 'choice') || has(x, 'target'));
      g.classList.toggle('on', lit.length > 0);
      if (lit.length) holes.innerHTML = lit.map((x) => x.innerHTML.replace(/ (class|vector-effect)="[^"]*"/g, '')).join('') + keep;
    };
    new MutationObserver(draw).observe(glows, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    draw();
  }

  // A word card glides from the answers to its place on the body.
  function glide(card, to, ms) {
    if (!card || !to || !card.animate) return Promise.resolve();
    const a = card.getBoundingClientRect(), b = to.getBoundingClientRect(), c = card.cloneNode(true);
    c.removeAttribute('data-id');
    const k = Math.min(1, b.height * 1.1 / a.height);        // the whole card shrinks evenly, so its word is never squashed
    c.classList.add('is-flying');
    c.style.cssText = 'position:fixed;margin:0;left:' + a.left + 'px;top:' + a.top + 'px;width:' + b.width / k + 'px;height:' + a.height + 'px;';
    document.body.appendChild(c);
    const go = 'translate(' + (b.left + b.width / 2 - a.left - b.width / k / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(' + k + ')';
    const end = () => c.remove();
    return c.animate([{ transform: 'none' }, { transform: go }], { duration: ms || 620, easing: 'cubic-bezier(.35,.05,.2,1)' }).finished.then(end, end);
  }

  window.BodyPaper = { place, tag, slot, slotAt, pin, single, light, glide, widthOf };
})();
