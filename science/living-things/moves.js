// A rail is a polyline in painting coordinates, with one point per stop.
// Wheels measure a continuous angle instead, including across the join.
const Moves = (() => {
  const clamp = (v, max = 1) => Math.max(0, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function along(points, t) {
    const i = Math.min(Math.floor(t), points.length - 2);
    return points[i].map((a, j) => lerp(a, points[i + 1][j], t - i));
  }

  function mount(w, kind, options) {
    const {
      rail,
      layers = [],
      center,
      radius,
      paint,
      settle,
      label = kind
    } = options;
    const wheel = kind === 'wheel';
    const end = wheel ? 4 : rail.length - 1;
    let value = options.start || 0,
      stop = value,
      direction = 1,
      gesture, run = 0, moving = false;
    const b = document.createElement('button');
    b.className = 'thumb';
    b.dataset.move = kind;
    b.setAttribute('aria-label', label);
    w.targets.append(b);

    const norm = t => wheel ? ((t % 4) + 4) % 4 : clamp(t, end);

    function draw(t) {
      value = t;
      const n = norm(t),
        theta = t * Math.PI / 2;
      const [x, y] = wheel ? [center[0] + radius * Math.cos(theta), center[1] + radius * Math.sin(
        theta)] : along(rail, n);
      b.style.left = 'clamp(max(40px,6%),' + x / 9 + '%,min(94%,100% - 40px))';
      b.style.top = 'clamp(max(40px,9%),' + y / 6 + '%,min(91%,100% - 40px))';
      b.dataset.value = n.toFixed(3);
      const [front, other] = layers;
      switch (kind) {
        case 'wheel':
          front.style.rotate = t * 90 + 'deg';
          break;
        case 'flap':
          front.classList.add('fold');
          front.style.transform = 'perspective(900px) rotateX(' + (-172 * n) + 'deg)';
          break;
        case 'swing':
          front.classList.add('swing');
          front.style.rotate = (options.angle ?? -74) * n + 'deg';
          break;
        case 'doors':
        case 'halves': {
          const distance = n * (options.travel ?? 100);
          front.style.translate = -distance + '% 0';
          other.style.translate = distance + '% 0';
          break;
        }
        case 'tab':
          front.style.translate = '0 ' + (n * (options.travel ?? -100)) + '%';
          break;
        case 'path': {
          const [px, py] = along(options.path, n);
          front.style.left = px / 9 + '%';
          front.style.top = py / 6 + '%';
          front.style.translate = '-50% -50%';
        }
      }
      paint?.(n);
    }
    async function go(to, demo = false) {
      moving = true;
      const id = ++run,
        from = value;
      if (demo === true) {
        const hand = new Image();
        hand.src = Garden.url('hand');
        hand.className = 'guide';
        b.append(hand);
        await Garden.wait(350);
      }
      if (Paper.calm()) {
        draw(to);
        await Garden.motion(w.pieces, []);
      } else if (from !== to) {
        const start = performance.now(),
          duration = options.ms || (demo ? 1250 : 360);
        await new Promise(resolve => {
          function tick(now) {
            if (id !== run || !b.isConnected) return resolve();
            const f = clamp((now - start) / duration);
            draw(lerp(from, to, f * f * (3 - 2 * f)));
            if (f < 1) requestAnimationFrame(tick);
            else resolve();
          }
          requestAnimationFrame(tick);
        });
      }
      if (run !== id || !b.isConnected) return;
      draw(to);
      b.replaceChildren();
      moving = false;
      if (to !== stop) {
        stop = to;
        if (!wheel && (stop === end || stop === 0)) direction = stop ? -1 : 1;
        Feel.snap();
        await settle?.(norm(stop));
        await control.onChange?.(norm(stop));
      }
    }

    function point(e) {
      const r = w.frame.getBoundingClientRect();
      return [(e.clientX - r.x) * 900 / r.width, (e.clientY - r.y) * 600 / r.height];
    }
    const angle = ([x, y]) => Math.atan2(y - center[1], x - center[0]) * 2 / Math.PI;

    function nearest(x, y) {
      let best = Infinity,
        at = 0;
      rail.slice(1).forEach(([u, v], i) => {
        const [a, b] = rail[i], dx = u - a, dy = v - b;
        const f = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy));
        const d = Math.hypot(x - a - f * dx, y - b - f * dy);
        if (d < best) {
          best = d;
          at = i + f
        }
      });
      return at;
    }

    function next() {
      return go(stop + direction)
    }
    b.onclick = e => {
      if (!moving && !e.detail && (!options.can || options.can())) return next()
    };
    b.onkeydown = e => {
      if (!wheel || moving || (options.can && !options.can())) return;
      const delta = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1}[e.key];
      if (!delta) return;
      e.preventDefault();
      go(stop + delta);
    };
    b.onpointerdown = e => {
      if (options.can && !options.can()) return;
      if (moving || e.button || gesture) return;
      ++run;
      b.setPointerCapture(e.pointerId);
      const start = point(e);
      gesture = {
        id: e.pointerId,
        start,
        source: wheel ? angle(start) : along(rail, value),
        to: value
      };
    };
    b.onpointermove = e => {
      const g = gesture;
      if (g?.id !== e.pointerId) return;
      const p = point(e),
        dx = p[0] - g.start[0],
        dy = p[1] - g.start[1];
      if (!g.drag && Math.hypot(dx, dy) < 9) return;
      g.drag = true;
      if (wheel) {
        const a = angle(p);
        g.to += ((a - g.source + 6) % 4) - 2;
        g.source = a;
      } else g.to = nearest(g.source[0] + dx, g.source[1] + dy);
      if (!Paper.calm()) draw(g.to);
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => {
      if (gesture?.id !== e.pointerId) return;
      const g = gesture;
      gesture = null;
      if (e.type !== 'pointerup') go(stop);
      else if (g.drag) go(Math.round(g.to));
      else next();
    };
    draw(value);
    const control = {
      button: b,
      go,
      next,
      demo: to => go(to, true),
      get position() { return stop; },
      get stop() {
        return norm(stop)
      }
    };
    return control;
  }
  return {
    mount
  };
})();
