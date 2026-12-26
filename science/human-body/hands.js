/* My Body – what his hand can do (hands.js): pull, turn and slide a thing along its own way, or brush over a place.
   Used by theatre.js; the lessons only write beats (scenes.js).

   Pulling, turning and sliding are one thing: a place to hold that goes along a path. at(v) says where on the page the handle is
   when he has gone as far as v, and set(v) makes that true, so what he moves is the real cause. It stays where he leaves it.
     BodyHands.follow(H, { from, to, start, goal, at(v), set(v), tag, hang: [dx, dy] })
     BodyHands.brush(H, { rows: [[x0, x1, y], ...], r, tool, tag, wipe(x, y), done(part of 1) })
   H, the stage it is on: { root, el(tag, cls), ink(d), spot(e), live() }. Both give a promise: true when he has done it, false when
   the scene was stopped.

   He can be early, late or rough: he may hold the tag or anywhere near the place; a tap, or Enter, does the whole thing for him; the
   arrow keys move it a little at a time. The paper hand goes along the way once, and again after ten quiet seconds. */
(function (root) {
  'use strict';
  const calm = () => document.documentElement.dataset.calm === '1' || document.body.dataset.calm === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const swing = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const mark = { turn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13a7 7 0 1 1 3 5M5 13l-3-3M5 13l4-2"/></svg>' };

  // step(t, seconds) every frame until it says stop, or the scene is over
  function frames(H, step) {
    return new Promise((res) => {
      let t0 = 0;
      const go = (now) => { if (!H.live()) return res(false); t0 = t0 || now; if (step(now - t0) === false) return res(true); requestAnimationFrame(go); };
      requestAnimationFrame(go);
    });
  }
  // The paper hand goes along the way once (at(t): 0 to 1), then fades. It touches nothing: only he moves things.
  function showWay(H, at, ms) {
    const h = H.el('div', 'th-hand'); let gone = false;
    h.innerHTML = '<img src="../kit/art/turn/hand.webp" alt="">'; h.setAttribute('aria-hidden', 'true');
    const all = calm() ? 1200 : ms || 1700;
    frames(H, (t) => {
      if (gone || t > all + 700) { h.remove(); return false; }
      const p = at(calm() ? (t < 600 ? 0 : 1) : swing(clamp((t - 350) / all, 0, 1)));
      h.classList.toggle('from-side', p[1] > H.H - 190);   // near the bottom of the page it comes from the side, so it is all there
      h.style.left = p[0] + 'px'; h.style.top = p[1] + 'px';
      h.style.opacity = Math.min(1, t / 250, (all + 700 - t) / 300);
    }).then(() => h.remove());
    return () => { gone = true; };
  }
  function handle(H, o) {
    const b = H.el('button', 'th-pull'); b.type = 'button';
    b.innerHTML = '<svg class="th-string" aria-hidden="true"><path/></svg><i class="th-hold"></i><span class="th-pull-tag">' + (mark[o.way] || '') + '<b></b></span>';
    b.querySelector('b').textContent = o.tag;
    const [dx, dy] = o.hang || [-1, 0], tag = b.querySelector('.th-pull-tag'), string = b.querySelector('path');
    b.put = (p) => {
      // the tag hangs beside the place he holds, on a short thread, and never leaves the page
      const w = tag.offsetWidth / 2 + 14, h = 44, far = dx * (w + 66), out = p[0] + far < w || p[0] + far > H.W - w;
      const x = clamp(p[0] + (out ? -far : far), w, H.W - w), y = clamp(p[1] + dy * 110, h, H.H - h);
      b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px';
      tag.style.left = x - p[0] + 'px'; tag.style.top = y - p[1] + 'px';
      string.setAttribute('d', 'M0 0Q' + (x - p[0]) / 2 + ' ' + ((y - p[1]) / 2 + 22) + ' ' + (x - p[0]) + ' ' + (y - p[1]));
    };
    b.near = (e) => { if (e.target.closest && e.target.closest('.th-pull') === b) return true; const q = H.spot(e); return Math.hypot(q[0] - parseFloat(b.style.left), q[1] - parseFloat(b.style.top)) < 120; };
    return b;
  }

  function follow(H, o) {
    const span = o.to - o.from, start = o.start == null ? o.from : o.start, twoWay = start > o.from;
    let v = start, drag = null, busy = false, hide = null, best = 0;
    const far = (x) => Math.abs(x - start), there = () => far(v) >= o.goal, end = (k) => clamp(start + (twoWay ? 1 : Math.sign(span)) * o.goal * k, Math.min(o.from, o.to), Math.max(o.from, o.to));
    const b = handle(H, o), N = 24;
    // the way, in pencil, so he can see where it goes
    const path = [], a = twoWay ? o.from : start; for (let i = 0; i <= N; i++) path.push(o.at(a + (o.to - a) * i / N));
    const line = H.ink('M' + path.map((p) => p.map((q) => q.toFixed(1)).join(' ')).join('L'));
    line.setAttribute('class', 'th-line th-way');
    const put = (x) => { v = x; o.set(v); b.put(o.at(v)); b.setAttribute('aria-valuenow', Math.round(100 * far(v) / o.goal)); };
    b.setAttribute('role', 'slider'); b.setAttribute('aria-label', o.tag); b.setAttribute('aria-valuemin', 0); b.setAttribute('aria-valuemax', 100);
    put(v);
    return new Promise((res) => {
      const ev = new AbortController(), on = (t, n, f) => t.addEventListener(n, f, { signal: ev.signal });
      const show = () => { if (!drag && !busy) hide = showWay(H, (t) => o.at(start + (end(1.35) - start) * t)); };
      const idle = root.BodyPacing ? BodyPacing.watch(H.root, [{ ms: 10000, run: show }, { ms: 12000, run: show }]) : { stop() {} };
      const chk = setInterval(() => { if (!H.live()) finish(false); }, 300);
      function finish(ok) { ev.abort(); clearInterval(chk); idle.stop(); if (hide) hide(); b.remove(); line.remove(); res(ok); }
      async function byItself() {   // a tap or Enter: it goes all the way, slowly enough to see
        if (busy) return; busy = true; if (hide) hide();
        const v0 = v, v1 = there() ? v : end(1.35), ms = calm() ? 250 : 1100;
        if (!await frames(H, (t) => { put(v0 + (v1 - v0) * swing(Math.min(1, t / ms))); return t < ms; })) return finish(false);
        finish(true);
      }
      on(H.root, 'pointerdown', (e) => {
        if (busy || drag) return;
        if (!b.near(e)) { show(); return; }
        e.preventDefault(); if (hide) hide();
        const p = H.spot(e), q = o.at(v);
        drag = { id: e.pointerId, dx: q[0] - p[0], dy: q[1] - p[1], x: p[0], y: p[1], moved: false };
        try { b.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
        b.classList.add('held'); if (root.BodyFeel) BodyFeel.press();
      });
      const move = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const p = H.spot(e), x = p[0] + drag.dx, y = p[1] + drag.dy;
        if (!drag.moved && Math.hypot(p[0] - drag.x, p[1] - drag.y) < 12) return;
        drag.moved = true;
        // the nearest place on the way; not a far end of it, so it never jumps
        let k = v, d = 1e9;
        for (let i = -40; i <= 40; i++) { const u = clamp(v + span * i / 100, Math.min(o.from, o.to), Math.max(o.from, o.to)), q = o.at(u), g = Math.hypot(q[0] - x, q[1] - y) + Math.abs(i) * 0.02; if (g < d) { d = g; k = u; } }
        put(k); best = Math.max(best, far(k));
      };
      const drop = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const was = drag; drag = null; b.classList.remove('held');
        if (e.type === 'pointercancel') return;
        if (!was.moved) { byItself(); return; }
        if (there() || best >= o.goal * 1.2) finish(true);   // far enough once is enough, even if he came back a little
      };
      on(root, 'pointermove', move); on(root, 'pointerup', drop); on(root, 'pointercancel', drop);
      on(b, 'keydown', (e) => {
        const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); byItself(); return; }
        if (!d || busy) return;
        e.preventDefault(); put(clamp(v + d * span * 0.06, Math.min(o.from, o.to), Math.max(o.from, o.to)));
        if (there()) { busy = true; setTimeout(() => finish(H.live()), 350); }
      });
      if (o.show !== false) show();
    });
  }

  // Brush over a place, stroke by stroke: only what the tool touches changes.
  function brush(H, o) {
    const left = [], r = o.r || 60, step = r * 0.8; let drag = null, busy = false, hide = null;
    o.rows.forEach(([x0, x1, y]) => { const n = Math.max(1, Math.round((x1 - x0) / step)); for (let i = 0; i <= n; i++) left.push([x0 + (x1 - x0) * i / n, y]); });
    const all = left.length, need = o.need || 0.75, zig = o.rows.flatMap(([x0, x1, y], i) => (i % 2 ? [[x1, y], [x0, y]] : [[x0, y], [x1, y]]));
    const along = (t) => { const k = t * (zig.length - 1), i = Math.min(zig.length - 2, Math.floor(k)), f = k - i; return [zig[i][0] + (zig[i + 1][0] - zig[i][0]) * f, zig[i][1] + (zig[i + 1][1] - zig[i][1]) * f]; };
    const b = handle(H, o); let at = [o.tool.x, o.tool.y];
    const put = (p) => { at = p; o.tool.set({ x: p[0], y: p[1] }); b.put(p); };
    const touch = (p) => {
      for (let i = left.length - 1; i >= 0; i--) if (Math.hypot(left[i][0] - p[0], left[i][1] - p[1]) < r) left.splice(i, 1);
      if (o.wipe) o.wipe(p[0], p[1], r);
      if (o.done) o.done(1 - left.length / all);
    };
    const go = (p) => { const n = Math.max(1, Math.ceil(Math.hypot(p[0] - at[0], p[1] - at[1]) / (r * 0.4))), q = at; for (let i = 1; i <= n; i++) touch([q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n]); put(p); };
    b.setAttribute('aria-label', o.tag); put(at);
    return new Promise((res) => {
      const ev = new AbortController(), on = (t, n, f) => t.addEventListener(n, f, { signal: ev.signal });
      const show = () => { if (!drag && !busy) hide = showWay(H, along, 2200); };
      const idle = root.BodyPacing ? BodyPacing.watch(H.root, [{ ms: 10000, run: show }, { ms: 12000, run: show }]) : { stop() {} };
      const chk = setInterval(() => { if (!H.live()) finish(false); }, 300);
      const enough = () => 1 - left.length / all >= need;
      function finish(ok) { ev.abort(); clearInterval(chk); idle.stop(); if (hide) hide(); b.remove(); res(ok); }
      async function byItself() {
        if (busy) return; busy = true; if (hide) hide();
        const p0 = at, ms = calm() ? 500 : 2400;
        if (!await frames(H, (t) => { const k = t / ms; go(k < 0.15 ? [p0[0] + (zig[0][0] - p0[0]) * k / 0.15, p0[1] + (zig[0][1] - p0[1]) * k / 0.15] : along(Math.min(1, (k - 0.15) / 0.85))); return t < ms; })) return finish(false);
        finish(true);
      }
      on(H.root, 'pointerdown', (e) => {
        if (busy || drag) return;
        if (!b.near(e)) { show(); return; }
        e.preventDefault(); if (hide) hide();
        const p = H.spot(e); drag = { id: e.pointerId, dx: at[0] - p[0], dy: at[1] - p[1], x: p[0], y: p[1], moved: false };
        try { b.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
        b.classList.add('held'); if (root.BodyFeel) BodyFeel.press();
      });
      on(root, 'pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const p = H.spot(e);
        if (!drag.moved && Math.hypot(p[0] - drag.x, p[1] - drag.y) < 12) return;
        drag.moved = true; go([p[0] + drag.dx, p[1] + drag.dy]);
      });
      const drop = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const was = drag; drag = null; b.classList.remove('held');
        if (e.type === 'pointercancel') return;
        if (!was.moved) byItself(); else if (enough()) finish(true);
      };
      on(root, 'pointerup', drop); on(root, 'pointercancel', drop);
      on(b, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); byItself(); } });
      show();
    });
  }
  root.BodyHands = { follow, brush };
})(window);
