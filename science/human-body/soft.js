/* My Body: a person who bends with no cuts (Kas, 26 Dec 2026: "simple, slow, tiny movements that add so much more").
   ------------------------------------------------------------------
   person.js turns stiff pieces. Here the person is ONE whole painting (arms held out) with a fine net over it. Every knot of the
   net knows how much it follows each joint: a hand follows the shoulder fully, the chest not at all, and the skin between them a
   little less with every step. So a shoulder or a hip stretches and folds, and there is no edge anywhere.

     A picture uses it with data-soft on the person: BodyPerson.svg(name, layers, set, true). The views meSoft, kidSoft, babeSoft,
     elderSoft and threeSoft are me, kid, babe, elder and three drawn this way (person.js). Every front-facing person has a
     painting: body, child, toddler, baby, teen, grown, older. The bones and the muscles are painted over the body, on its net.
     The numbers are person.js's own (armR, elbowR, hipR, head, nod …), and so are play, to, set, rest, point, reach and PULLS.
     BodySoft.MOVES, BodySoft.PULLS   the moves that are slower or smaller here than in person.js
     soft-art.js                      the net, made by art-brief/soft-net.py from art-brief/arms-out/

   What makes it look alive, and has to stay that way:
     - nothing starts or stops together: each joint follows its number on a spring of its own, the shoulder before the elbow,
       the elbow before the hand;
     - one part moving is answered by the rest: a lifted foot sends the body over the other foot, a lifted arm brings the collar
       bone up with it;
     - it always breathes, very little.
   Until its painting has loaded, or where the browser can't draw it (no WebGL), the person made of pieces is shown instead. */
(function (root) {
  'use strict';
  const ART = root.BodySoftArt || {}, D = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const still = () => !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- the net of one person, unpacked once ---------- */
  const nets = {};
  function net(name) {
    if (nets[name]) return nets[name];
    const Q = ART[name]; if (!Q) return null;
    const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), raw = bytes(Q.knots), n = Q.n, at = new Float32Array(n * 2), w = new Float32Array(n * 7);
    for (let i = 0; i < n; i++) {
      at[i * 2] = raw[i * 9] * Q.grid; at[i * 2 + 1] = raw[i * 9 + 1] * Q.grid;
      for (let k = 0; k < 7; k++) w[i * 7 + k] = raw[i * 9 + 2 + k] / 255;
    }
    const flip = (p) => [2 * Q.mid - p[0], p[1]], J = Q.J;
    const side = [1, -1].map((f) => { const q = (p) => (f > 0 ? J[p] : flip(J[p])); return { f, sh: q('shoulder'), el: q('elbow'), wr: q('wrist'), hip: q('hip'), kn: q('knee'), an: q('ankle'), col: [Q.mid - f * 0.24 * (Q.mid - J.shoulder[0]), J.shoulder[1] - 0.15 * (J.shoulder[1] - J.neck[1]) * 2] }; });
    return (nets[name] = { Q, n, at, w, side, J, mid: Q.mid, u: Q.W / 2048, tris: new Uint16Array(bytes(Q.tris).buffer),
      spare: [Q.to[0] - 0.52 * Q.W * Q.to[2], Q.to[1] - 0.065 * Q.W * Q.to[2], 1.04 * Q.W * Q.to[2], 1.1 * Q.W * Q.to[2]],   // the room round the person, in the picture's units: arms go wide
      out: ([x, y]) => [Q.to[0] + (x - Q.mid) * Q.to[2], Q.to[1] + y * Q.to[2]], into: ([x, y]) => [(x - Q.to[0]) / Q.to[2] + Q.mid, (y - Q.to[1]) / Q.to[2]] });
  }

  /* ---------- the numbers: person.js's, and what the rest of the body does about them ---------- */
  const KEYS = ['armR', 'elbowR', 'wristR', 'armL', 'elbowL', 'wristL', 'hipR', 'kneeR', 'ankleR', 'hipL', 'kneeL', 'ankleL', 'head', 'nod', 'lean', 'sway', 'dip', 'x', 'y'];
  // how quickly each one follows (a spring), and how fast a move has to be before its spring hurries too
  const SPEED = { armR: 7.5, armL: 7, elbowR: 6.2, elbowL: 5.8, wristR: 5.4, wristL: 5, hipR: 7.5, hipL: 7.5, kneeR: 6.5, kneeL: 6.5, ankleR: 6, ankleL: 6, head: 6, nod: 8, lean: 5, sway: 7, dip: 16, x: 12, y: 14 };
  const HURRY = { nod: 3, dip: 20, sway: 60, x: 200, y: 160, hipR: 45, hipL: 45, kneeR: 90, kneeL: 90, ankleR: 60, ankleL: 60, head: 60, lean: 20 };
  function goals(a, o) {
    for (const k of KEYS) o[k] = a[k] || 0;
    const legs = Math.abs(o.hipR) > Math.abs(o.hipL) ? o.hipR : -o.hipL, one = clamp(o.hipR - o.hipL, -30, 30), up = Math.abs(one);
    o.sway += 1.15 * one + 0.05 * (o.armR - o.armL);                          // over the foot that stands
    o.lean += 0.09 * one + 0.022 * (o.armR - o.armL) + 0.06 * o.head;
    o.head += 0.035 * (o.armR - o.armL) - 0.05 * one;
    if (up) {                                                                 // the arms keep the balance, if they are free
      const free = (s) => 1 - ease(Math.abs(a['arm' + s] || 0) / 20);
      o.armR += up * 0.44 * free('R'); o.elbowR += up * 0.2 * free('R'); o.armL += up * 0.44 * free('L'); o.elbowL += up * 0.2 * free('L');
    }
    if (!a.elbowR) o.elbowR += Math.max(0, a.armR || 0) * 0.09;               // an arm that is lifted is never quite straight
    if (!a.elbowL) o.elbowL += Math.max(0, a.armL || 0) * 0.09;
    o.leg = legs;
    return o;
  }

  /* ---------- where one knot of the net is now ---------- */
  const turn = (p, c, deg) => { if (!deg) return; const a = deg * D, x = p[0] - c[0], y = p[1] - c[1], m = Math.cos(a), n = Math.sin(a); p[0] = c[0] + x * m - y * n; p[1] = c[1] + x * n + y * m; };
  // 0 before a joint, 1 past it, and a soft bend in between (band: how long the bend is)
  const past = (x, y, a, bx, by, band) => { const dx = bx - a[0], dy = by - a[1]; return ease((((x - a[0]) * dx + (y - a[1]) * dy) / Math.hypot(dx, dy) + band) / (2 * band)); };
  const collar = (a) => 0.03 * a + 0.26 * Math.max(0, a - 28) * ease((a - 20) / 60);   // the collar bone's share of a lift, as in a real shoulder
  // w, i: where this knot's weights start; g: the numbers; b: the breath, -1 to 1
  function place(N, x, y, w, i, g, b, p) {
    const u = N.u, J = N.J, OUT = N.Q.out;
    p[0] = x; p[1] = y;
    for (let s = 0; s < 2; s++) {
      const q = N.side[s], f = q.f, L = s ? 'L' : 'R', arm = w[i + (s ? 4 : 0)], col = w[i + (s ? 5 : 1)], hip = w[i + (s ? 6 : 2)];
      if (arm + col > 0) {
        const all = g['arm' + L], up = collar(all) - collar(OUT);
        if (arm > 0.9) {
          turn(p, q.wr, f * g['wrist' + L] * past(x, y, q.wr, q.wr[0] * 2 - q.el[0], q.wr[1] * 2 - q.el[1], 34 * u));
          turn(p, q.el, f * g['elbow' + L] * past(x, y, q.el, q.wr[0], q.wr[1], 62 * u));
        }
        turn(p, q.sh, f * (all - OUT - up) * arm); turn(p, q.col, f * up * col);
      }
      if (hip > 0) {
        turn(p, q.an, f * g['ankle' + L] * past(x, y, q.an, q.an[0], q.an[1] + 90, 30 * u));
        turn(p, q.kn, f * g['knee' + L] * past(x, y, q.kn, q.an[0], q.an[1], 60 * u));
        turn(p, q.hip, f * g['hip' + L] * hip);
      }
    }
    const hd = w[i + 3];
    if (hd > 0) { p[1] = J.neck[1] + (p[1] - J.neck[1]) * (1 - 0.05 * g.nod * hd) + 16 * u * g.nod * hd; turn(p, J.neck, (g.head + 0.4 * b) * hd); }
    // breathing: the chest fills and the shoulders come up a little
    if (b) { p[0] += (x - N.mid) * 0.011 * b * ease((y - 330 * u) / (160 * u)) * ease((930 * u - y) / (260 * u)) * (1 - w[i]) * (1 - w[i + 4]); p[1] -= 4.2 * u * b * ease((880 * u - y) / (420 * u)); }
    // the upper body tips from the waist, and the body goes over the foot that stands; the lifted leg goes with it
    turn(p, [N.mid, J.hip[1]], g.lean * ease((J.hip[1] - y) / (260 * u)));
    const high = clamp((J.ankle[1] - y) / (J.ankle[1] - J.hip[1]), 0, 1), lifted = w[i + (g.leg > 0 ? 2 : 6)] * clamp(Math.abs(g.leg) / 5, 0, 1);
    p[0] += g.sway * u * mix(high, 1, lifted); p[1] += g.dip * 7 * u * high;
    return p;
  }

  /* ---------- drawing: one shared WebGL canvas, copied to each person's own ---------- */
  const SOFT = [[2, 12], [10, 8], [18, 12], [6, 18], [14, 18], [2, 25], [10, 28], [18, 25], [10, 35]];   // the shadow: the same shape, small and faint, laid down a few times
  let gl = null, G = null, sheet = null, shade = null, ink = null, broken = false, fine = false;   // fine: the painting can be shrunk smoothly for a small person
  function start() {
    if (gl || broken) return !broken;
    sheet = document.createElement('canvas'); shade = document.createElement('canvas'); ink = shade.getContext('2d');
    const how = { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true };
    gl = sheet.getContext('webgl2', how); fine = !!gl; gl = gl || sheet.getContext('webgl', how);
    if (!gl) { broken = true; return false; }
    sheet.addEventListener('webglcontextlost', () => { broken = true; });
    const shader = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, 'attribute vec2 a,u;uniform vec4 k;uniform vec2 o;varying vec2 v;void main(){v=u;vec2 q=(a+o)*k.xy+k.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}'));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D c,m;uniform vec3 l;uniform vec4 s;uniform float q;void main(){float a=dot(texture2D(m,v).rgb,l)*q;gl_FragColor=s.a>0.?vec4(s.rgb,1.)*(a*s.a):vec4(texture2D(c,v).rgb,1.)*a;}'));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { broken = true; return false; }
    gl.useProgram(p); G = { a: gl.getAttribLocation(p, 'a'), u: gl.getAttribLocation(p, 'u') };
    for (const n of 'kolscmq') G[n] = gl.getUniformLocation(p, n);
    gl.uniform1i(G.c, 0); gl.uniform1i(G.m, 1); gl.enableVertexAttribArray(G.a); gl.enableVertexAttribArray(G.u);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }
  function texture(src) {
    const i = new Image(); i.src = src;
    return i.decode().then(() => {
      if (broken) throw new Error('no WebGL');
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      if (fine) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    });
  }
  // the paintings that lie on this net (skin, bones, muscles) and its outline, each fetched once
  function load(N, layers) {
    N.tex = N.tex || {};
    for (const [n, src] of layers.flatMap((l) => { const Q = l === 'skin' ? N.Q : ART[l]; return [[l, Q.src], [l + ' edge', Q.mask]]; })) {
      if (!src || N.tex[n]) continue;
      N.tex[n] = { t: null }; texture(src).then((t) => { N.tex[n].t = t; }).catch(() => {});
    }
    if (N.ix) return;
    const buf = (kind, data) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; };
    N.uv = buf(gl.ARRAY_BUFFER, N.at.map((v) => v / N.Q.W)); N.ix = buf(gl.ELEMENT_ARRAY_BUFFER, N.tris);
    N.pos = gl.createBuffer(); N.now = new Float32Array(N.n * 2);
  }
  // a bone doesn't bend: under the skin the thigh turns at the hip and nowhere else
  const bony = (N) => N.bony || (N.bony = N.w.map((v, i) => (i % 7 === 2 || i % 7 === 6 ? ease((v - 0.08) / 0.38) : v)));
  const tmp = [0, 0];
  function drawNet(N, layers, g, b, pen, w, h, friend) {   // layers: [which painting, how solid]
    const SPARE = N.spare;
    if (sheet.width < w || sheet.height < h) { sheet.width = Math.max(w, sheet.width); sheet.height = Math.max(h, sheet.height); }
    gl.bindBuffer(gl.ARRAY_BUFFER, N.uv); gl.vertexAttribPointer(G.u, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, N.pos); gl.vertexAttribPointer(G.a, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, N.ix);
    const [x0, y0, k] = N.Q.to; gl.uniform4f(G.k, k / SPARE[2], k / SPARE[3], (x0 + g.x - N.mid * k - SPARE[0]) / SPARE[2], (y0 + g.y - SPARE[1]) / SPARE[3]);
    gl.uniform2f(G.o, 0, 0); gl.clearColor(0, 0, 0, 0);
    const use = (n) => {      // this painting, and where its knots are now
      const w = n === 'bones' ? bony(N) : N.w;
      for (let i = 0; i < N.n; i++) { place(N, N.at[i * 2], N.at[i * 2 + 1], w, i * 7, g, b, tmp); N.now[i * 2] = tmp[0]; N.now[i * 2 + 1] = tmp[1]; }
      gl.bufferData(gl.ARRAY_BUFFER, N.now, gl.DYNAMIC_DRAW);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, N.tex[n + ' edge'].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, N.tex[n].t);
    };
    // as one layer turns solid, the ones under it go: wider shorts don't stick out round the bones
    const seen = layers.map(([n, k], i) => [n, k * layers.slice(i + 1).reduce((v, l) => v * (1 - ease((l[1] - 0.6) / 0.4)), 1)]).filter((l) => l[1] > 0);
    const draw = (W, H, tint, solid) => {
      gl.viewport(0, sheet.height - H, W, H); gl.clear(gl.COLOR_BUFFER_BIT);      // (the top left corner, so that it can be copied from there)
      gl.uniform4f(G.s, 0.16, 0.14, 0.08, tint); gl.uniform1f(G.q, solid);
      N.Q.layers.forEach(([from, n], i) => { gl.uniform3f(G.l, i ? 0 : 1, i ? 1 : 0, 0); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, from * 2); });
    };
    // its shadow, drawn small so that it comes out soft
    const sw = Math.round(w / 2.5), sh = Math.round(h / 2.5), z = w / SPARE[2] * k * N.u;
    if (shade.width !== sw || shade.height !== sh) { shade.width = sw; shade.height = sh; }
    pen.globalAlpha = 1; pen.clearRect(0, 0, w, h); if (!seen.length) return;
    use(seen[0][0]); draw(sw, sh, 1, Math.max(...seen.map((l) => l[1]))); ink.clearRect(0, 0, sw, sh); ink.drawImage(sheet, 0, 0, sw, sh, 0, 0, sw, sh);
    pen.globalAlpha = 0.058; for (const [x, y] of SOFT) pen.drawImage(shade, x * z, y * z, w, h);
    pen.globalAlpha = 1;
    seen.forEach(([n, solid], i) => { if (i) use(n); draw(w, h, 0, 1); pen.globalAlpha = solid; pen.drawImage(sheet, 0, 0, w, h, 0, 0, w, h); });
    pen.globalAlpha = 1;
    // The child goes between the body and the arms. The net stores the arms last.
    if (friend) {
      const { image, x, y, width, height, opacity } = friend;
      pen.globalAlpha = opacity;
      pen.drawImage(image, (x - width / 2 - SPARE[0]) * w / SPARE[2], (y - height / 2 - SPARE[1]) * h / SPARE[3], width * w / SPARE[2], height * h / SPARE[3]);
      pen.globalAlpha = 1;
      if (N.arms == null) {
        let start = N.tris.length;
        while (start > 0) {
          const i = N.tris[start - 1] * 7;
          if (N.w[i] + N.w[i + 4] < 0.9) break;
          start -= 6;
        }
        N.arms = start;
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, N.tris.length - N.arms, gl.UNSIGNED_SHORT, N.arms * 2);
      pen.drawImage(sheet, 0, 0, w, h, 0, 0, w, h);
    }
  }

  /* ---------- one person on the page ----------
     g: the <g class="person" data-soft>; spot(n): the piece and the place of a named point, on the person made of pieces */
  function join(g, name, spot) {
    const N = net(name);
    if (!N || !N.Q.knots || !start()) return null;
    const list = [...new Set([...g.querySelectorAll('[data-layer]')].map((e) => e.dataset.layer))].filter((l) => l === 'skin' || (ART[l] && ART[l].over === name));
    if (!list.length) return null;
    // By itself in a picture, its canvas lies under the picture's svg, which is the lightest to draw. With other things in the
    // picture (a room, a mat, more people) it lies inside the svg, in its own place among them; Safari can't do that, and keeps the pieces.
    const alone = !g.previousElementSibling && !g.nextElementSibling && !g.closest('[transform]');
    if (!alone && /^((?!chrom|android).)*safari/i.test(navigator.userAgent)) return null;
    load(N, list);
    const SPARE = N.spare, sample = {}; for (const l of list) sample[l] = g.querySelector('[data-layer="' + l + '"]');
    const layers = () => list.map((l) => [l, sample[l].hasAttribute('opacity') ? +sample[l].getAttribute('opacity') : 1]);
    const now = goals({}, {}), want = goals({}, {}), speed = {}, last = {}, hurry = {}, calm = still(), scratch = {}, held = {};
    for (const k of KEYS) { speed[k] = 0; last[k] = now[k]; hurry[k] = 1; }
    let canvas = null, holder = null, looks = '', pen = null, then = 0, clock = 0, first = true, drawn = 0;
    // the named point, on the painting, with the weights of the knot nearest to it
    function hold(n) {
      if (held[n]) return held[n];
      const { piece, at } = spot(n), s = piece.slice(-1), q = N.side[s === 'L' ? 1 : 0], beyond = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      const p = /^hand/.test(piece) ? beyond(q.el, q.wr, 1.4) : /^lowerArm/.test(piece) ? q.el : /^upperArm/.test(piece) ? q.sh : N.into(at);
      let best = 0, d = 1e12;
      for (let i = 0; i < N.n; i++) { const e = (N.at[i * 2] - p[0]) ** 2 + (N.at[i * 2 + 1] - p[1]) ** 2; if (e < d) { d = e; best = i; } }
      return (held[n] = [p[0], p[1], best * 7]);
    }
    function position(n, o) { const [x, y, i] = hold(n), p = N.out(place(N, x, y, N.w, i, o, 0, [0, 0])); return [p[0] + o.x, p[1] + o.y]; }
    const point = (n, a) => position(n, goals(a, scratch));
    let carry, friend;
    // the canvas lies under the picture's own svg, so taps, glows, names and things in the hand stay as they are
    function lay() {
      const svg = g.ownerSVGElement, page = svg && svg.parentElement; if (!page) return false;
      if (!alone) {
        if (!canvas) {
          canvas = document.createElement('canvas'); pen = canvas.getContext('2d'); canvas.style.cssText = 'display:block;width:' + SPARE[2] + 'px;height:' + SPARE[3] + 'px';
          holder = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject'); ['x', 'y', 'width', 'height'].forEach((k, i) => holder.setAttribute(k, SPARE[i])); holder.style.pointerEvents = 'none';
          holder.appendChild(canvas); g.querySelector('[data-piece]').before(holder);
        }
        const m = g.getScreenCTM(); if (!m || !m.a) return false;
        size(Math.hypot(m.a, m.b)); return true;
      }
      if (!canvas) {
        canvas = document.createElement('canvas'); canvas.className = 'soft-person'; canvas.setAttribute('aria-hidden', 'true'); pen = canvas.getContext('2d');
        svg.before(canvas); if (getComputedStyle(svg).position === 'static') svg.style.position = 'relative';
      }
      const v = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), q = page.getBoundingClientRect(), z = q.width / page.offsetWidth || 1, k = Math.min(r.width / v.width, r.height / v.height);
      if (!k) return false;
      const left = (r.left - q.left + (r.width - v.width * k) / 2 + (SPARE[0] - v.x) * k) / z - page.clientLeft, top = (r.top - q.top + (r.height - v.height * k) / 2 + (SPARE[1] - v.y) * k) / z - page.clientTop;
      const at = [left, top, SPARE[2] * k / z, SPARE[3] * k / z].map((n) => n.toFixed(1) + 'px').join(' ');
      if (canvas.at !== at) { canvas.at = at; [canvas.style.left, canvas.style.top, canvas.style.width, canvas.style.height] = at.split(' '); }
      size(k); return true;
    }
    function size(k) {
      const w = Math.max(40, Math.min(1800, Math.round(SPARE[2] * k * Math.min(2, root.devicePixelRatio || 1))));
      if (Math.abs(canvas.width - w) > w * 0.06) { canvas.width = w; canvas.height = Math.round(w * SPARE[3] / SPARE[2]); }   // (not at every step while it grows)
    }
    function follow(dt) {
      for (const k of KEYS) {
        const rate = Math.abs(want[k] - last[k]) / Math.max(dt, 0.004) / (HURRY[k] || 110); last[k] = want[k];
        hurry[k] = clamp(rate, Math.max(1, hurry[k] * Math.exp(-dt * 2.5)), 3);
        const w = SPEED[k] * hurry[k] * (calm ? 3 : 1);
        for (let i = 0; i < 4; i++) { speed[k] += ((want[k] - now[k]) * w * w - 2 * w * 0.86 * speed[k]) * dt / 4; now[k] += speed[k] * dt / 4; }
      }
      now.leg = Math.abs(now.hipR) > Math.abs(now.hipL) ? now.hipR : -now.hipL;
    }
    function frame(t) {
      if (!g.isConnected) { if (canvas) (holder || canvas).remove(); return; }
      if (broken) { g.classList.remove('is-soft'); if (canvas) (holder || canvas).remove(); return; }   // the pieces take over
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - (then || t)) / 1000); then = t;
      if (first) { Object.assign(now, want); for (const k of KEYS) last[k] = want[k]; } else follow(dt);
      clock += dt;
      if (!list.every((l) => N.tex[l].t && N.tex[l + ' edge'].t)) return;
      const L = layers(), look = L.join() + (friend?.opacity || 0), busy = look !== looks || KEYS.some((k) => Math.abs(speed[k]) > 0.05);
      if (!first && !busy && t - drawn < (calm ? 200 : 45)) return;   // only breathing: fewer drawings do
      if (!lay()) return;
      drawn = t; looks = look;
      drawNet(N, L, now, calm ? 0 : Math.sin(clock * 1.6), pen, canvas.width, canvas.height, friend?.opacity ? friend : null);
      if (carry) carry();
      if (first) { first = false; g.classList.add('is-soft'); }
    }
    requestAnimationFrame(frame);
    // when it has come to rest: names and rings wait for this (never longer than a second)
    const settled = async () => { for (let i = 0; i < 20 && !first && !broken; i++) { if (KEYS.every((k) => Math.abs(want[k] - now[k]) < 0.7)) return; await new Promise((r) => setTimeout(r, 50)); } };
    return {
      goal(a, followHand) { goals(a, want); carry = followHand; if (friend) friend.opacity = a.friend || 0; },
      current: (n) => first || broken ? position(n, want) : position(n, now),
      hug(image, x, y, width, height) { friend = { image, x, y, width, height }; },
      point, settled,
    };
  }

  /* ---------- its own moves: slow, small, and one thing at a time ---------- */
  const again = (n, list) => (still() ? list.slice(0, 1) : Array.from({ length: n }, () => list).flat());
  const drop = (t) => t * t;
  const rise = (t) => 1 - drop(1 - t);
  const crouch = (C, v) => C.ground({ hipR: v, hipL: v, kneeR: -2 * v, kneeL: -2 * v, ankleR: v, ankleL: v });
  // Keep the handle travel independent of the small, flat-footed bend.
  const ready = (C, v) => ({ ...crouch(C, v * 5), dip: v });
  const jump = (C, v) => [[{ ...ready(C, 0), y: -(24 + v) * C.size }, 450, rise], [crouch(C, 0), 420, drop], [{ dip: 1 }, 120, ease, 'stamp'], [{ dip: 0 }, 300]];
  function clap(C) {
    const y = C.point('chest')[1] + 144 * C.size;
    const hands = (gap) => C.both([C.mid() - gap * C.size, y]);
    const out = hands(72), shut = hands(C.who === 'child' ? 22 : 0);
    return { from: 0, to: 1, goal: 0.75, point: 'handR', hang: [-1.2, 0.4],
      set: (v) => Object.fromEntries(Object.keys(out).map((k) => [k, mix(out[k], shut[k], v)])),
      after: async (P) => {
        if (!await P.to(shut, 300)) return false;
        await P.settled(); root.BodySounds?.play('clap');
        return P.to(shut, 450);
      } };
  }
  function felt(C, part) {
    const [x, y] = BodyArt.anchor('meSoft', part);
    if (!C.a.feather) {
      Object.assign(C.base, { featherX: x + 24, featherY: y });
      Object.assign(C.a, C.base);
    }
    C.touched(part);
    return [[{ feather: 1, featherX: x + 18, featherY: y }, 750], [{ featherX: x + 6 }, 750]];
  }
  const MOVES = {
    muddy: () => Object.assign([[{ mudR: 1, mudL: 1 }, 350], [{ armR: 14, armL: 14, elbowR: 48, elbowL: 48 }, 1200]], { stay: true }),
    sip: (_, C) => {
      const [x, y] = C.point('mouth'), up = C.reach('handR', [x - 12 * C.size, y + 36 * C.size]);
      return [[{ glass: 1 }, 400], [up, 1550], [{ glassR: 32, drink: 1 }, 1150]];
    },
    munch: (_, C) => {
      const [x, y] = C.point('mouth'), up = C.reach('handR', [x - 6 * C.size, y + 52 * C.size]);
      return [[{ sandwich: 1 }, 400], [up, 1550], [up, 500], [{ sandwichBite: 0.4 }, 350]];
    },
    armFelt: (_, C) => felt(C, 'arm'),
    footFelt: (_, C) => felt(C, 'foot'),
    tummyFelt: (_, C) => felt(C, 'tummy'),
    allFelt: (still, C) => {
      ['cheek', 'shoulder', 'arm', 'tummy', 'hand', 'leg', 'knee', 'foot'].forEach((n, i) => setTimeout(() => C.touched(n, 74), still ? 0 : i * 360));
      return [[{}, 3200]];
    },
    armMoves: () => [[{ armL: 9, elbowL: 6 }, 750], [{ armL: 9 }, 450]],
    footMoves: () => [[{ hipL: 8 }, 750], [{ hipL: 8 }, 450]],
    no: () => again(1, [[{ head: 6 }, 650], [{ head: -6 }, 800]]),
    elbows: () => [[{ armR: 12, armL: 12, elbowR: 88, elbowL: 88 }, 1100], [{ elbowR: 88, elbowL: 88 }, 700]],
    knees: (_, C) => [[crouch(C, 18), 1000], [crouch(C, 18), 700]],
    swing: () => [[{ armR: 62 }, 1250], [{ armR: 62 }, 650]],
    eat: (_, C) => {
      const [x, y] = C.point('mouth'), bite = C.reach('handR', [x - 4, y + 42]);
      return [[{ apple: 1 }, 400], [bite, 1550], [bite, 650], [{ appleBite: 0.42 }, 300]];
    },
    cup: () => {
      const up = { armR: 29, elbowR: -110 };
      return [[{ cup: 1 }, 400], [up, 1250], [up, 800]];
    },
    hug: (_, C) => {
      const around = C.both([C.mid() - 52, C.point('tummy')[1] + 98]);
      return [[{ friend: 1 }, 600], [around, 1250], [around, 900]];
    },
    clap: (_, C) => {
      const hands = clap(C), shut = hands.set(1);
      return [[hands.set(0), 1100], [shut, 650], [shut, 240], [shut, 450, ease, 'clap']];
    },
    jump: (still, C) => [[ready(C, 1), 800], ...(still ? [[ready(C, 0), 220]] : jump(C, 18))],
    punt: (_, C) => [[{ ball: 1 }, 450], [{ hipR: 10 }, 650], [{ hipR: 18, ballX: -104 * C.size, ballR: -120 }, 900, rise]],

    nod: () => again(2, [[{ nod: 1 }, 520], [{ nod: 0 }, 560]]),
    tip: () => again(1, [[{ head: 13 }, 800], [{ head: -13 }, 1200]]),
    lift: () => [[{ armR: 91, armL: 91, elbowR: 6, elbowL: 6 }, 1300], [{ armR: 93, armL: 93 }, 800]],   // (higher, and the hands would leave the picture)
    arms: () => [[{ armR: 80, armL: 80 }, 1300], [{ armR: 80, armL: 80 }, 700]],
    hands: () => [[{ armR: 30, armL: 30, elbowR: 62, elbowL: 62 }, 1000], ...again(2, [[{ wristR: 9, wristL: 9 }, 420], [{ wristR: -7, wristL: -7 }, 460]])],
    wave: () => [[{ armR: 28, elbowR: 104 }, 1250], ...again(1, [[{ elbowR: 119, wristR: 8 }, 540], [{ elbowR: 104, wristR: -5 }, 560]])],
    pat: () => [[{ armR: 10, elbowR: -88, wristR: -6 }, 1000], ...again(2, [[{ elbowR: -78 }, 340], [{ elbowR: -89 }, 320]])],
    kick: () => [[{ hipR: 22 }, 1000], [{ hipR: 22 }, 600]],
    legs: () => (still() ? [[{ hipR: 15 }, 400]] : [[{ hipR: 15 }, 850], [{ hipR: 0 }, 850], [{ hipL: 15 }, 850]]),
    stamp: () => [[{ hipR: 20, ankleR: -5 }, 850], [{ hipR: 20 }, 180], [{ hipR: 0, ankleR: 0 }, 230, drop], [{ dip: 1 }, 100, ease, 'stamp'], [{ dip: 0 }, 260]],
  };
  const PULLS = {
    handsIn: clap,
    down: (C) => ({ from: 0, to: 23, goal: 11, at: (v) => C.point('tummy', crouch(C, v)),
      set: (v) => ready(C, v / 23), hang: [1.6, 0],
      after: async (P, v) => {
        for (const [pose, ms, curve, sound] of jump(P, v)) {
          if (sound) root.BodySounds?.play(sound);
          if (!await P.to(pose, ms, curve)) return false;
        }
        return true;
      } }),
    armUp: { from: 0, to: 120, goal: 62, point: 'handR', set: (v) => ({ armR: v }), hang: [-0.4, 1.1] },
    headTip: { from: -22, to: 22, goal: 11, start: 0, point: 'headTop', set: (v) => ({ head: v }), hang: [-1.1, -0.2], after: (P) => P.rest(1000) },
    footOut: { from: 0, to: 30, goal: 13, point: 'footR', set: (v) => ({ hipR: v, kneeR: -v * 0.1, ankleR: -v * 0.25 }), hang: [-1, -1.2],
      after: async (P) => await P.to({ hipR: 0, kneeR: 0, ankleR: 0 }, 260, drop) && (root.BodySounds && BodySounds.play('stamp'), P.to({ dip: 1 }, 100)) && P.to({ dip: 0 }, 260) },
  };
  root.BodySoft = { join, MOVES, PULLS };
})(window);
