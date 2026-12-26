/* My Body – the tools the moving pictures share (moving.js), so that a new picture is only its drawing and its numbers.
   In every picture one small set of numbers is the truth, and everything is drawn from it (person.js, numbers()).
     BodyMoving.wrap(cls, set, inner)     the picture's own <g>; set: the numbers it starts with
     BodyMoving.add(cls, control)         control(g) gives back its BodyPerson.numbers; then does, pull and a question's do work on it.
                                          first: true for a picture that has other moving pictures inside it
     named(g)                             { name: element } for every data-m in it, but not for those of a picture inside it
     pic, mid                             a cut-out by its corner, or by its middle; tall: its height at that width
     see, put                             how clear a thing is (0 to 1); where it is, how big, how far round
     ready(html, set)                     the drawing made true to its first numbers (a new picture needs it: it is seen before it is set)
     each(g, step)                        every frame for as long as the picture is on the page (seconds since the last one) */
(function (root) {
  'use strict';
  const BP = root.BodyPerson, C = root.BodyCutouts || {};
  if (!BP) return;
  const on01 = (v) => Math.max(0, Math.min(1, v || 0)), lerp = (a, b, t) => a + (b - a) * on01(t);
  const tall = (n, w) => w * C[n].px[1] / C[n].px[0];
  const pic = (n, x, y, w, more) => (C[n] ? '<image href="' + C[n].src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + tall(n, w) + '"' + (more || '') + '/>' : '');
  const mid = (n, x, y, w, more) => (C[n] ? pic(n, x - w / 2, y - tall(n, w) / 2, w, more) : '');
  const see = (e, v) => { if (e) e.setAttribute('opacity', on01(v).toFixed(2)); };
  const put = (e, x, y, s, r) => e.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + (r ? ' rotate(' + r.toFixed(1) + ')' : '') + (s != null ? ' scale(' + [].concat(s).map((v) => v.toFixed(4)).join(' ') + ')' : ''));
  const named = (g) => { const e = {}; g.querySelectorAll('[data-m]').forEach((x) => { if (x.closest('.moving') === g) e[x.dataset.m] = x; }); return e; };
  const wrap = (cls, set, inner, more) => '<g class="moving ' + cls + '"' + (more || '') + " data-set='" + JSON.stringify(set || {}) + "'>" + inner + '</g>';
  const add = (cls, control, first) => BP.more[first ? 'unshift' : 'push']((el) => { const g = el && el.querySelector && (el.matches('.' + cls) ? el : el.querySelector('.' + cls)); return g ? g.bodyMoving || (g.bodyMoving = control(g)) : null; });
  const each = (g, step) => { let last = 0; const go = (now) => { if (last && !g.isConnected) return; step(last ? Math.min(0.1, (now - last) / 1000) : 0); last = now; requestAnimationFrame(go); }; requestAnimationFrame(go); };
  const stay = (L) => Object.assign(L, { stay: true }), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const sound = (n, v) => { if (root.BodySounds) BodySounds.play(n, v); };
  // the drawing true to its first numbers: a picture is on the page before anything moves it
  function ready(html, set) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.style.display = 'none'; s.innerHTML = html; document.body.appendChild(s);
    const c = BP.of(s); if (c && set) c.set(set); s.remove(); return s.innerHTML;
  }
  let count = 0;
  root.BodyMoving = { on01, lerp, tall, pic, mid, see, put, named, wrap, add, each, stay, wait, sound, ready, id: (n) => n + ++count };
})(window);
