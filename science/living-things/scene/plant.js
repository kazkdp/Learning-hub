// Each leaf and petal has its own hinge. The only geometry kept between frames is
// the branching root path. All above-ground positions come from the current stem.
LivingScene.species = {
  sunflower: { tall: 430, disc: 44, petals: 13, seed: .66, pairs: [{ g: .16, r: .23, w: 128 }, { g: .34, r: .44, w: 116 }, { g: .5, r: .64, w: 88 }] },
  marigold: { tall: 302, disc: 30, petals: 16, seed: .235, pairs: [{ g: .16, r: .23, w: 123 }, { g: .31, r: .46, w: 106 }, { g: .49, r: .68, w: 77 }] },
  poppy: { tall: 370, disc: 24, petals: 4, seed: .9, pairs: [{ g:.16, r:.23, w:115 }, { g:.33, r:.47, w:97 }, { g:.5, r:.68, w:72 }] },
  bean: { tall: 381, disc: 16, petals: 5, seed: .79, pairs: [{ g: .16, r: .28, w: 110 }, { g: .36, r: .6, w: 100 }] }
};
LivingScene.plant = function({ TAU, COLLAR, part, clamp, pop, mix, blend, seeded, draw, spr, ink, calm }) {
  let S, ctx, clock;
  let species;
  const height = (g, name = S.species) => mix(64, LivingScene.species[name].tall, 1 - Math.pow(1 - g, 1.25));
  const piece = (name, ...args) => draw(S.species + '-' + name, ...args);
  /* ---------- the roots: grown once, then shown as far as they have come ---------- */
  const roots = (() => {
    const r = seeded(77), out = [];
    const grow = (x, y, a, long, w, t0, t1, deep) => {
      const pts = [[x, y]], n = Math.max(6, Math.round(long / 8)); let lean = (r() - .5) * .1;
      for (let i = 0; i < n; i++) { lean += (r() - .5) * .16; a += lean * .35; a = mix(a, deep ? a * .96 : 0, .06); x += Math.sin(a) * long / n; y += Math.cos(a) * long / n; pts.push([x, y]); }
      const b = { pts, w, t0, t1 }; out.push(b); return b;
    };
    const tap = grow(0, COLLAR, 0, 168, 9, 0, .5, 0);
    for (let i = 0; i < 13; i++) {
      const f = .06 + i * .068, p = tap.pts[Math.round(f * (tap.pts.length - 1))], side = i % 2 ? 1 : -1, t = .24 + f * .4;
      const b = grow(p[0], p[1], side * (1.25 - f * .45), mix(118, 48, f) * (.8 + r() * .35), 4.4, t, t + .34, 1);
      for (let j = 0; j < 3; j++) { const q = b.pts[Math.round((.3 + j * .22) * (b.pts.length - 1))]; grow(q[0], q[1], side * (j % 2 ? .25 : 1.5), 20 + r() * 22, 2, t + .16 + j * .06, Math.min(1, t + .42 + j * .06), 1); }
    }
    return out;
  })();
  function drawRoots() {
    if (S.root <= 0) return;
    const thick = .62 + .38 * part(S.G, 0, .7), shake = S.react.root;
    const pass = (color, dx, dy, k) => {
      ctx.strokeStyle = color; ctx.lineCap = ctx.lineJoin = 'round';
      for (const b of roots) {
        const f = clamp((S.root - b.t0) / (b.t1 - b.t0)) * (b.pts.length - 1); if (f <= 0) continue;
        const parts = 3, end = Math.ceil(f);
        for (let c = 0; c < parts; c++) {
          const i0 = Math.floor(end * c / parts), i1 = Math.floor(end * (c + 1) / parts); if (i1 <= i0) continue;
          ctx.lineWidth = Math.max(1, b.w * thick * k * (1 - .27 * c)); ctx.beginPath();
          for (let i = i0; i <= i1; i++) {
            let [x, y] = b.pts[i]; if (i > f) { const q = b.pts[i - 1], z = f - i + 1; x = mix(q[0], x, z); y = mix(q[1], y, z); }
            const m = shake * Math.sin(clock * 9 + y * .05) * (y - COLLAR) * .05; i === i0 ? ctx.moveTo(x + dx + m, y + dy) : ctx.lineTo(x + dx + m, y + dy);
          }
          ctx.stroke();
        }
      }
    };
    pass('rgba(25,8,0,.42)', 1.5, 3.5, 1.15); pass(shake > .02 ? blend([226, 204, 150], [255, 240, 190], clamp(shake)) : '#e2cc96', 0, 0, 1); pass('rgba(255,249,224,.65)', -.7, -.5, .38);
  }

  /* ---------- the stem: a line of points from the collar to the tip ---------- */
  function stemLine(age = S.age) {
    const L = Math.max(.01, S.len), n = 44, ds = L / n, hl = Math.min(L, 74), pts = [];
    const lean = age != null ? 0 : (S.bend || 0) + (S.sway || 0) + part(S.G, .02, .3) * (S.night ? 0 : clamp(S.sun, 0, 1) - .5) * .2 + (calm ? 0 : Math.sin(clock * .9) * .012 * part(S.G, 0, .4)) + S.react.stem * Math.sin(clock * 8) * .09;
    let x = 0, y = S.base ?? COLLAR;
    for (let i = 0; i <= n; i++) {
      const s = i * ds, a = (S.tilt || 0) + lean * Math.pow(s / L, 1.6) + .035 * Math.sin(s / 62) * part(L, 60, 200) + S.hook * 2.75 * part(s, L - hl, L);
      const tilt = age == null ? a : a + 2.21*part(age,.07,1)*part(s,L-145,L);
      pts.push({ x, y, a:tilt, s }); x += Math.sin(tilt) * ds; y -= Math.cos(tilt) * ds;
    }
    return pts;
  }
  const at = (line, s) => { const L = line[line.length - 1].s || 1, f = clamp(s / L) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)), k = f - i, p = line[i], q = line[i + 1]; return { x: mix(p.x, q.x, k), y: mix(p.y, q.y, k), a: mix(p.a, q.a, k) }; };
  function drawStem(line) {
    if (S.hiddenParts?.stem || S.len < 2) return;
    if (S.growing?.stem < 1) line = line.map(p=>at(line,p.s*S.growing.stem)).map((p,i)=>({...p,s:line[i].s}));
    const w0 = mix(8.5, 17, part(S.G, 0, .9)), shape = (k, off) => {
      const p = new Path2D(), W = i => w0 * (1 - .32 * i / line.length) * mix(.58, 1, part(line[i].s, 0, 34)) * k / 2;
      line.forEach((q, i) => { const c = Math.cos(q.a), s = Math.sin(q.a), w = W(i) - off; p[i ? 'lineTo' : 'moveTo'](q.x - c * w, q.y - s * w); });
      for (let i = line.length - 1; i >= 0; i--) { const q = line[i], w = W(i) + off; p.lineTo(q.x + Math.cos(q.a) * w, q.y + Math.sin(q.a) * w); }
      p.closePath(); return p;
    };
    ctx.save(); ctx.translate(2.5, 3.5); ctx.fillStyle = 'rgba(40,32,8,.28)'; ctx.fill(shape(1.12, 0)); ctx.restore();
    const body = shape(1, 0); ctx.fillStyle = ink[S.species]; ctx.fill(body);
    ctx.fillStyle = 'rgba(58,78,12,.3)'; ctx.fill(shape(.42, w0 * .26)); ctx.fillStyle = 'rgba(236,244,160,.32)'; ctx.fill(shape(.26, -w0 * .2));
    const pale = ctx.createLinearGradient(0, -14, 0, 62); pale.addColorStop(0, 'rgba(240,228,186,0)'); pale.addColorStop(1, 'rgba(240,228,186,.92)'); ctx.fillStyle = pale; ctx.fill(body);   // white under the ground, green in the light
    if (S.react.stem > .02) { ctx.fillStyle = `rgba(255,245,150,${.5 * S.react.stem})`; ctx.fill(body); }
    ctx.strokeStyle = 'rgba(228,238,170,.75)'; ctx.lineWidth = .9; ctx.stroke(body);
  }

  /* ---------- the leaves: each pair starts at the tip, then the stem below it stretches ---------- */
  function leavesOn(line) {
    const leaves = [], base = S.base ?? COLLAR;
    const flap = S.react.leaf * Math.sin(clock * 9) * .2, breathe = (i,d) => calm ? 0 : Math.sin(clock * 1.1 + i * 1.7 + d) * .018;
    function pair(i, place, size, tilt, first = false) {
      for (const d of [-1,1]) {
        const s = place - (!first && d < 0 ? 11 : 0), q = at(line,s);
        const name = first ? (d < 0 ? 'left':'right') : i === 2 ? 'leafB':'leafA';
        const dip = S.dips?.[leaves.length]?.x || 0;
        const rot = q.a + d * (tilt + breathe(i,d) + flap*(first ? .6:1) + dip);
        const x = q.x + (first ? 0:d*1.5), y = q.y + (first ? 2:0);
        const leaf = {s,x,y,size,name,opts:{ax:first?.02:.012,ay:first?.96:.8,sx:d,rot}};
        if (S.base != null) {
          // Trace the central vein in the cut-out's coordinates, then turn it about its hinge.
          const rib = first ? [[0,0],[.19,-.33],[.42,-.51],[.72,-.6]]
            : S.species === 'sunflower' ? [[0,0],[.03,-.24],[.15,-.44],[.36,-.43],[.58,-.31],[.77,-.14],[.94,.1]]
            : [[0,0],[.12,-.27],[.29,-.39],[.52,-.46],[.73,-.48],[.94,-.54]];
          const sprite = spr[S.species+'-'+name];
          leaf.path = rib.map(([u,v]) => {
            const a = size*u*d, b = size*v*sprite.h/sprite.w;
            return {x:x+a*Math.cos(rot)-b*Math.sin(rot), y:y+a*Math.sin(rot)+b*Math.cos(rot)};
          });
          leaf.length = size*(first ? 1:1.35);
        }
        leaves.push(leaf);
      }
    }
    species.pairs.forEach((p,i) => {
      const t = clamp((S.G-p.g)/.3); if (t <= 0) return;
      const place = base + height(S.G)*mix(1,p.r,part(S.G,p.g,p.g+.5));
      pair(i,place,p.w*(pop(t)+part(t,0,1))*.5,mix(-1.2,[-.3,-.34,-.42][i],part(t,.1,1)));
    });
    if (S.open > 0) pair(5,S.G > .16 ? base + height(S.G)*mix(1,.11,part(S.G,.1,.5)):S.len,
      mix(40,70,S.open)*mix(1,.7,part(S.G,.5,.9)),mix(-.95,.1,pop(S.open)),true);
    return leaves;
  }
  function drawLeaves(line) {
    if (S.hiddenParts?.leaf) return;
    for (const leaf of leavesOn(line)) piece(leaf.name,leaf.x,leaf.y,leaf.size*(S.growing?.leaf ?? 1),leaf.opts);
  }
  function geometry(state,time) {
    S = state; clock = time; species = LivingScene.species[S.species];
    const line = stemLine();
    return {line,leaves:leavesOn(line)};
  }

  /* ---------- the flower: green covers, then yellow petals, fold out from the rim like paper ---------- */
  // The petal starts falling from its hinge at the instant it lets go, even
  // when the Sun is pulled a whole day in one pointer move.
  const departures = new Map();
  function drying(p,tip,r) {
    const count = species.petals*2;
    const index = Math.round(p.a/TAU*count);
    const release = .19+.57*((index*7)%count)/(count-1);
    const curl = part(S.age,release-.19,release);
    if (!curl) return false;
    const fall = clamp((S.age-release)/.24), key = S.species+index;
    if (fall && !departures.has(key)) departures.set(key,stemLine(release).at(-1));
    const joint = fall ? departures.get(key) : tip;
    const a = p.a+joint.a;
    const x = joint.x+Math.sin(a)*r*.86, y = joint.y-Math.cos(a)*r*.86;
    const side = Math.cos(index*2.4), flutter = Math.sin(fall*10)*Math.sin(fall*Math.PI);
    const landing = side*164+index%3*17;
    const turn = a+Math.atan2(Math.sin(Math.PI/2-a),Math.cos(Math.PI/2-a))*fall;
    ctx.save();
    ctx.translate(mix(x,landing,fall)+flutter*31,mix(y,-9,fall*fall));
    ctx.rotate(turn+flutter*.7+curl*side*.43*(1-fall));
    ctx.transform(1,0,curl*.22*Math.sin(index),1,0,0);
    const sprite = spr[S.species+'-petal'], width = p.long*sprite.w/sprite.h*1.12;
    const opts = {ay:1,sx:1-curl*.39,sy:(1-.36*curl)/1.12};
    // Roll the dry edge down the blade, keeping the bottom fixed to the rim.
    const fold = -p.long*(1-curl);
    if (curl<1) {
      ctx.save(); ctx.beginPath(); ctx.rect(-width,fold,width*2,-fold+4); ctx.clip();
      piece('petal',0,0,width,opts); ctx.restore();
    }
    ctx.beginPath(); ctx.rect(-width,-p.long*1.2,width*2,p.long*1.2+fold+.5); ctx.clip();
    piece('dry',0,0,width,opts); ctx.restore();
    return true;
  }
  function seedHead(r) {
    const open = S.reveal || 0, w = r*2.06;
    if (!open) { piece('disc',0,0,w); return; }
    piece('open',0,0,w);
    const thin = S.species==='marigold', n = thin ? 23:55;
    for (let i=0;i<n;i++) {
      const a = i*2.39996, d = Math.sqrt(i/n)*r*(thin ? .68:.79);
      piece('seed',d*Math.cos(a),d*Math.sin(a),r*(thin?.112:.143),{rot:a-Math.PI/2});
    }
    // Fold the two halves away about opposite edges, exposing the actual seeds.
    for (const side of [-1,1]) {
      ctx.save(); ctx.translate(side*w*.445,0); ctx.scale(Math.cos(open*2.35),1);
      ctx.translate(-side*w*.445,0);
      ctx.beginPath(); ctx.rect(side<0?-w:0,-w,w,w*2); ctx.clip();
      piece('disc',0,0,w); ctx.restore();
    }
  }

  function drawFlower(line) {
    if (S.hiddenParts?.flower) return;
    const bud = part(S.G, .56, .8); if (bud <= 0) return;
    const q = line[line.length - 1], B = clamp((S.G - .8) / .2), r = mix(7, species.disc, mix(bud * .72, 1, B)), wave = S.react.flower, list = [];
    for (let i = 0; i < 12; i++) list.push({ n: 'sepal', a: (i + .5) / 12 * TAU, k: 1, long: r * mix(1.05, 1.3, B), z: 3 });      // the green star behind the bud
    for (let i = 0; i < 9; i++) list.push({ n: 'sepal', a: i / 9 * TAU + .1, k: mix(-1, 1, part(B, i * .014, .22 + i * .014)), long: r * mix(1.2, 1.4, B), z: 2, slim: .86 });
    for (const [ring, count] of [[0, species.petals], [1, species.petals]]) for (let i = 0; i < count; i++) {
      const go = .16 + (i / count) * .56 + (1 - ring) * .06, t = clamp((B - go) / .2);
      list.push({ n: 'petal', a: (i + (ring ? 0 : .5)) / count * TAU, k: mix(-1, 1, t < 1 ? part(t, 0, 1) : 1) * (t >= 1 ? 1 : 1), long: mix(r * .9, ring ? 62 : 68, part(t, .3, 1)) * (1 + wave * .1 * Math.sin(clock * 10 - i)), z: ring });
    }
    if (S.age) {
      for (let i=list.length-1;i>=0;i--) {
        if (list[i].n === 'petal' && drying(list[i],q,r)) list.splice(i,1);
      }
      for (const p of list) if (p.n==='sepal') p.long *= 1-.66*S.age;
    }
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a + (wave ? Math.sin(clock * 6) * .08 * wave : 0));
    if (S.growing?.flower != null) ctx.scale(S.growing.flower,S.growing.flower);
    const one = p => {
      if (Math.abs(p.k) < .02) return;
      ctx.save(); ctx.rotate(p.a); ctx.translate(0, -r * (p.k > 0 ? .86 : p.z === 2 ? 1.04 : .9));
      const s = spr[S.species + '-' + p.n], w = p.long * s.w / s.h * (p.slim || 1.12); piece(p.k > 0 ? p.n : p.n + 'In', 0, 0, w, { ay: 1, sy: p.k * p.long / (w * s.h / s.w) }); ctx.restore();
    };
    list.filter(p => p.k > 0).sort((a, b) => (b.z > 1) - (a.z > 1) || a.z - b.z).forEach(one);
    seedHead(r);
    list.filter(p => p.k <= 0).sort((a, b) => a.z - b.z).forEach(one);
    ctx.restore();
  }

  /* ---------- the seed ---------- */
  function drawSeed(line) {
    const H = 56 * (1 + .14 * S.swell);
    if (S.acorn) {
      if (S.seed || S.planted) draw('acorn',S.seed?.x ?? 0,S.seed?.y ?? COLLAR,(S.seed?.h ?? 56)*.9,{ay:1, rot:S.seed?.rot});
      return;
    }
    if (S.seed) { piece('seed', S.seed.x, S.seed.y, S.seed.h * species.seed, { ay: 0, rot: Math.PI + (S.seed.rot || 0) }); return; }
    if (!S.planted) return;
    const q = line[line.length - 1], w = H * species.seed, base = q.a + Math.PI;
    if (S.fall <= 0) {
      if (S.split > 0) {                                            // the pale inside shows as the case opens at its point
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(base); ctx.fillStyle = ink.kernel; ctx.beginPath(); ctx.ellipse(0, H * .5, w * .33, H * .42, 0, 0, TAU); ctx.fill();
        for (const d of [-1, 1]) { ctx.save(); ctx.translate(0, H); ctx.rotate(d * S.split * .24); piece(d < 0 ? 'caseL' : 'caseR', 0, 0, w / 2, { ax: d < 0 ? 1 : 0, ay: 1 }); ctx.restore(); }
        ctx.restore();
      } else piece('seed', q.x, q.y, w, { ay: 0, rot: base });
      return;
    }
    // the two halves drop off and lie on the grass
    for (const d of [-1, 1]) {
      const t = S.fall, x0 = q.x + Math.sin(q.a) * H * .6, y0 = q.y - Math.cos(q.a) * H * .6;
      const X = d * 66, y = mix(Math.min(y0, S.top ?? y0), -7, t * t) - Math.sin(t * Math.PI) * 16;
      piece(d < 0 ? 'caseL' : 'caseR', mix(x0, X, t), y, w / 2, { rot: mix(base, Math.PI + d * 1.9, t) });
    }
  }

  function paint(context, state, time) {
    ctx = context; S = state; clock = time; species = LivingScene.species[S.species];
    const line = stemLine();
    if (S.sample) {
      if (S.sample === 'root') { ctx.translate(0,-COLLAR); drawRoots(); }
      if (S.sample === 'stem') drawStem(line);
      if (S.sample === 'flower') drawFlower(line);
      if (S.sample === 'leaf') {
        const l = leavesOn(line)[1];
        piece(l.name,0,0,l.size);
      }
      return;
    }
    ctx.save(); ctx.translate(0,(S.base ?? COLLAR)-COLLAR); drawRoots(); ctx.restore();
    if (S.len > 0 && S.fall <= 0) { drawStem(line); drawLeaves(line); drawSeed(line); } else { drawSeed(line); drawLeaves(line); drawStem(line); }
    if (S.tab) {
      const p = line.at(-1), length = (species.disc+20+78*S.reveal)*S.tab;
      ctx.fillStyle = '#c89646'; ctx.fillRect(p.x-6,p.y,14,length);
      ctx.fillStyle = '#ffdf87'; ctx.fillRect(p.x-7,p.y,12,length);
    }
    drawFlower(line);
    if (S.bug) {
      const b = S.bug;
      const p = b.air || (b.branch == null ? at(line,b.s) : S.walker.point(b));
      LivingScene.drawLady(ctx,draw,b,p,b.size || 47);
    }
  }
  return { paint, height, geometry, at, tip: () => stemLine().pop() };
};
