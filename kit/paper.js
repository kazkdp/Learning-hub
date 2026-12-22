/* Learning Hub – paper helpers (kit/paper.js, goes with kit/paper.css; how to use them: PAPER-LOOK.md).
     Paper.label({ word, pin: [x, y], at: [x, y], size, width, state })   svg text for a name on a card tag, tied by a thread to a
        brass pin. "at" is the middle of the tag; the hole and thread are on the side nearest the pin. state: '' | 'is-empty' | 'is-right' | 'is-hint'.
        In one question give every empty tag the same width, so its length doesn't give the word away: Paper.widest(words, size).
     Paper.glide(el, target, { scale, ms })   a piece lifts, slides to the middle of target and settles there; a promise. With extra calm or
        reduce motion it is simply there. It only moves the element with a transform: afterwards put the piece in its place yourself.
     Paper.calm()   true when nothing should move. */
(function (root) {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const n = (v) => Math.round(v * 10) / 10;
  const widthOf = (word, size) => Math.max(size * 3.4, String(word || '').length * size * 0.6 + size * 2.1);
  const widest = (words, size) => Math.max.apply(null, words.map((w) => widthOf(w, size || 22)));

  function label(o) {
    const size = o.size || 22, w = o.width || widthOf(o.word, size), h = size * 1.85, u = size / 27;
    const x = o.at[0] - w / 2, y = o.at[1], left = o.pin[0] > o.at[0];   // left: the tag is to the left of its pin, so its hole is on the right
    const a = n(x), b = n(x + w), t = n(y - h / 2), d = n(y + h / 2), c = 13 * u, r = 6 * u, hx = left ? x + w - 16 * u : x + 16 * u;
    const card = left
      ? 'M' + (a + r) + ' ' + t + 'H' + (b - c) + 'L' + b + ' ' + (t + c) + 'V' + (d - c) + 'L' + (b - c) + ' ' + d + 'H' + (a + r) + 'Q' + a + ' ' + d + ' ' + a + ' ' + (d - r) + 'V' + (t + r) + 'Q' + a + ' ' + t + ' ' + (a + r) + ' ' + t + 'Z'
      : 'M' + (b - r) + ' ' + t + 'H' + (a + c) + 'L' + a + ' ' + (t + c) + 'V' + (d - c) + 'L' + (a + c) + ' ' + d + 'H' + (b - r) + 'Q' + b + ' ' + d + ' ' + b + ' ' + (d - r) + 'V' + (t + r) + 'Q' + b + ' ' + t + ' ' + (b - r) + ' ' + t + 'Z';
    const mx = (hx + o.pin[0]) / 2, my = Math.max(y, o.pin[1]) + Math.min(16 * u, Math.abs(hx - o.pin[0]) * 0.07);   // the thread hangs a little
    return '<g class="pp-label ' + (o.state || '') + '"' + (o.id ? ' data-id="' + esc(o.id) + '"' : '') + '>' +
      '<path class="pp-thread" d="M' + n(hx) + ' ' + n(y) + 'Q' + n(mx) + ' ' + n(my) + ' ' + n(o.pin[0]) + ' ' + n(o.pin[1]) + '"/>' +
      '<path class="pp-tag-shade" d="' + card + '" transform="translate(2 4)"/>' +
      '<g class="pp-tag"><path d="' + card + '"/><circle cx="' + n(hx) + '" cy="' + n(y) + '" r="' + n(5 * u) + '"/>' +
      '<text x="' + n(o.at[0] + (left ? -7 : 7) * u) + '" y="' + n(y + size * 0.35) + '" font-size="' + size + '">' + esc(o.word || '') + '</text></g>' +
      '<circle class="pp-tack" cx="' + n(o.pin[0]) + '" cy="' + n(o.pin[1]) + '" r="' + n(8 * u) + '"/><circle class="pp-tack-shine" cx="' + n(o.pin[0] - 2.4 * u) + '" cy="' + n(o.pin[1] - 2.4 * u) + '" r="' + n(2.3 * u) + '"/></g>';
  }

  const calm = () => document.body.dataset.calm === 'true' || document.documentElement.dataset.calm === '1' ||
    !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function glide(el, target, o) {
    o = o || {};
    const f = el.getBoundingClientRect(), t = target.getBoundingClientRect(), k = o.scale || 1;
    const dx = t.left + t.width / 2 - f.left - f.width / 2, dy = t.top + t.height / 2 - f.top - f.height / 2;
    const there = 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')';
    if (calm() || !el.animate) { el.style.transform = there; return Promise.resolve(); }
    const ms = o.ms || Math.min(1100, 520 + Math.hypot(dx, dy) * 0.7);
    return el.animate([
      { transform: 'none', easing: 'ease-out' },
      { transform: 'translateY(-10px) scale(1.07)', offset: 0.18, easing: 'ease-in-out' },                                      // it lifts
      { transform: 'translate(' + dx + 'px,' + (dy - 8) + 'px) scale(' + k * 1.06 + ')', offset: 0.84, easing: 'ease-in' },     // it slides
      { transform: there }                                                                                                      // it settles
    ], { duration: ms, fill: 'none' }).finished.then(() => { el.style.transform = there; }, () => {});
  }
  root.Paper = { label, widthOf, widest, glide, calm };
})(window);
